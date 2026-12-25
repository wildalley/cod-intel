import { LOOT, type LootItem } from '../../data/dmz/loot';
import { materialImage } from '../../data/dmz/materials';
import LootGuide, { LootDetails } from './LootGuide';
import { MAP_MARKERS, LANDMARKS, AREA_HINTS, markerById, landmarkFor, landmarkSources } from '../../data/dmz/landmarks';
import { AsyncTool } from '../../components/ui/async-tool';
import { Disclosure } from '../../components/ui/disclosure';
import { NoteField } from '../../components/ui/note-field';
import { FilterSwitch } from '../../components/ui/switch';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { FilterMenu } from '../../components/ui/filter-menu';
import { LayerToggle } from '../../components/ui/layer-toggle';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { Button } from '../../components/ui/button';
import { useEnglishSearch } from '../../lib/english';
import { Modal } from '../../components/ui/dialog';
import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { placeLabels } from './placeLabels';
import { lazy, startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapSwitcher } from './MapSwitcher';
import { biliDoor, biliLabel, keyVideo, keyVideoLabel } from './keyLinks';
import { bindKeyPreview } from './keyPreview';
import { officialPin, OVERLAY_GLYPHS, pinIcon, tacticalIcon } from './mapIcons';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../../styles/map.css';
import { ConfidenceBadge, GridTag, SourceLinks, ThreatTag } from '../../components/Badges';
import { SearchBox } from '../../components/Search';
import { useDmz } from '../../data/dmz/useDmz';
import {
  CATEGORIES, GRID, GRID_LETTERS, MAJOR_POIS, OFFICIAL_MAP, RUSSIAN_ZONE,
  categoryOf, cellCenter, gridOf, officialIcon, type OfficialMarker,
} from '../../data/dmz/map';
import { TERMS } from '../../data/dmz/terms';
import { EXFIL_RULES, EXFIL_SOURCES, EXFILS, HAJIN_EXFILS_CHECKED, exfilName, type Exfil } from '../../data/dmz/exfils';
import { downloadBlob, today, STORAGE_PREFIX, usePersistentState, readStored, writeStored } from '../../lib/storage';
import { useLang } from '../../lib/lang';
import { KEYS, KEY_RARITY_LABELS, keyDoors, doorArea, mapDoors, type DmzKey } from '../../data/dmz/keys';
import {
  HAJIN_SAFES, FIELD_PLANS, SAFE_GUIDE, TANK_GUIDE, TANK_REGIONS,
  missionPosition, nearestRegularExfils, officerPosition, resolvePlanStep, safePosition,
  type HajinSafe, bearing, gridDistance, routeKeys, stepKey, type MapPoint,
} from '../../data/dmz/field-plans';
import { BOSSES, type Boss } from '../../data/dmz/bosses';
import { STORY_MISSIONS, type StoryMission } from '../../data/dmz/missions';
import { isPveBuild } from '../../data/dmz/build-mode';
import { hasKey, toggleFavorite, type MapNote, type NoteKind } from '../../data/dmz/state';
import { nameFor, translate, useT } from '../../lib/i18n';
import { toHant } from '../../lib/hant';

const SIZE = OFFICIAL_MAP.size;
const TILES = import.meta.env.VITE_MAP_TILES || '/tiles/{z}/{x}/{y}.webp';
const MAX_ZOOM = OFFICIAL_MAP.maxZoom;
const toLatLng = (x: number, y: number) => L.latLng(y, x);
const GRID_BOUNDS = () => L.latLngBounds(
  toLatLng(GRID.originX, Math.min(GRID.originY, ...RUSSIAN_ZONE.map(m => m.y - 70))),
  toLatLng(GRID.originX + GRID.cols * GRID.cell, GRID.originY + GRID.rows * GRID.cell),
);

// Unified custom tactical overlay layers (deduplicated exfils live in one clean layer).
const OVERLAYS = {
  exfils: { zh: '撤离点', color: '#7fd49f' },
  keys: { zh: '钥匙门', color: '#f2c14e' },
  safes: { zh: '保险箱', color: '#f5cd23' },
  bosses: { zh: '军官', color: '#f06459' },
  commanders: { zh: '指挥官巡逻区', color: '#f27aa0' },
  missions: { zh: '剧情任务', color: '#6bd1d6' },
  notes: { zh: '我的标记', color: '#f5cd23' },
  grid: { zh: '网格线', color: '#8a9ba0' },
} as const;
type OverlayId = keyof typeof OVERLAYS;
type DockTab = 'layers' | 'routes' | 'notes';

type Selection =
  | { kind:'loot'; item:LootItem; index:number }
  | { kind: 'tank-region'; marker: OfficialMarker }
  | { kind: 'marker'; marker: OfficialMarker }
  | { kind: 'key'; key: DmzKey; pin: string }
  | { kind: 'boss'; boss: Boss }
  | { kind: 'safe'; safe: HajinSafe }
  | { kind: 'mission'; mission: StoryMission }
  | { kind: 'note'; note: MapNote }
  | { kind: 'exfil'; exfil: Exfil };

const NOTE_KINDS: Record<NoteKind, { label: string; glyph: string; color: string; hint: string }> = {
  note: { label: '备注', glyph: '✎', color: '#f5cd23', hint: '例如：这里有 Rare 背包刷新' },
  exfil: { label: '撤离点', glyph: '↑', color: '#7fd49f', hint: '例如：屋顶撤离点，常有人蹲' },
  loot: { label: '物资', glyph: '$', color: '#f2c14e', hint: '例如：军械库柜子，常出武器手册' },
  danger: { label: '危险', glyph: '!', color: '#f06459', hint: '例如：狙击点 / 机器狗巡逻' },
};

const DEFAULT_ON: Record<string, boolean> = {
  poiLabel: true, poiLabelSecondary: true, fortress: true, dmz_compound: true, dmz_lieutenantHunt: true,
  dmz_uavTower: false, dmz_ammoCache: false, dmz_gasStation: false, dmz_marineGasStation: false,
  dmz_fireStation: false, dmz_policeStation: false, dmz_clinic: false,
  keys: true, bosses: true, safes: false, commanders: true, missions: true, exfils: true, notes: true, grid: true,
};

const ALL_LAYER_IDS = [...Object.keys(CATEGORIES), ...(Object.keys(OVERLAYS) as OverlayId[])];
const PIN_LAYER_IDS = ALL_LAYER_IDS.filter(id => id !== 'poiLabel' && id !== 'poiLabelSecondary' && id !== 'grid');

const PRESETS: { id: string; label: string; on: string[] }[] = [
  { id: 'default', label: '默认', on: Object.keys(DEFAULT_ON).filter(k => DEFAULT_ON[k]) },
  { id: 'loot', label: '摸金', on: ['poiLabel', 'poiLabelSecondary', 'grid', 'exfils', 'keys', 'safes', 'notes'] },
  { id: 'hunt', label: '强敌', on: ['poiLabel', 'poiLabelSecondary', 'grid', 'exfils', 'fortress', 'dmz_compound', 'dmz_lieutenantHunt', 'bosses', 'commanders', 'notes'] },
  { id: 'supply', label: '补给', on: ['poiLabel', 'poiLabelSecondary', 'grid', 'exfils', 'dmz_ammoCache', 'dmz_gasStation', 'dmz_marineGasStation', 'dmz_clinic', 'dmz_policeStation', 'dmz_fireStation', 'dmz_uavTower'] },
  { id: 'tasks', label: '任务', on: ['poiLabel','grid','missions','bosses','keys','exfils','notes'] },
  { id: 'run', label: '跑刀', on: ['poiLabel','grid','safes','exfils','dmz_ammoCache','dmz_clinic','notes'] },
  { id: 'escape', label: '撤离', on: ['poiLabel','grid','exfils','dmz_gasStation','dmz_marineGasStation','notes'] },
  { id: 'clean', label: '清空', on: ['poiLabel', 'poiLabelSecondary', 'grid'] },
];

const layerKey = (marker: OfficialMarker) => (marker.category.startsWith('dmz_fortress') ? 'fortress' : marker.category);
const layerCounts = new Map<string, number>();
for (const marker of MAP_MARKERS) {
  const id = layerKey(marker);
  layerCounts.set(id, (layerCounts.get(id) ?? 0) + 1);
}

const HAJIN_OFFICERS = BOSSES.filter(b => !b.zone && b.kind === 'lieutenant');
const HAJIN_COMMANDERS = BOSSES.filter(b => !b.zone && b.kind === 'commander');
const SAFE_POINTS = HAJIN_SAFES.flatMap(item => {
  const pos = safePosition(item);
  return pos ? [{ item, x: pos.x, y: pos.y }] : [];
});
const OFFICER_POINTS = HAJIN_OFFICERS.flatMap(item => {
  const pos = officerPosition(item);
  return pos ? [{ item, x: pos.x, y: pos.y }] : [];
});

const EXFIL_ICON = officialIcon('dmz_exfil');

// Center clicked targets cleanly on the map stage.
function inspectorCenter(_map:L.Map, p:MapPoint, _zoom:number) {
  return toLatLng(p.x, p.y);
}

function labelIcon(text: string, primary: boolean, id:number) {
  const label = document.createElement('span');
  label.textContent = text;
  label.dataset.id = String(id);
  const html = document.createElement('div');
  html.append(label);
  return L.divIcon({ className: 'hud-label' + (primary ? ' primary' : ''), html, iconSize: [0, 0] });
}

const routeGroups = ['', ...new Set(FIELD_PLANS.map(p => p.group))];

const loadPinEditor = () => import('./PinEditor');
const PinEditor = lazy(loadPinEditor);

export default function MapPage() {
  const { value: dmz, set } = useDmz();
  const { lang, t } = useLang();
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const [dockTab, setDockTab] = useState<DockTab>(() => ((params.get('route') || params.has('routes')) ? 'routes' : 'layers'));
  const [addKind, setAddKind] = useState<NoteKind>('note');
  const addKindRef = useRef(addKind);
  addKindRef.current = addKind;
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pendingTiles = useRef<L.TileLayer | null>(null);
  const groups = useRef<Record<string, L.LayerGroup>>({});
  const [selection, setSelection] = useState<Selection | null>(null);
  const cursor = useRef<HTMLElement>(null);
  const activePlan = FIELD_PLANS.find(plan => plan.id === params.get('route'));
  const {value: routeGroup, set:setRouteGroup} = usePersistentState(STORAGE_PREFIX+'route-group', () => '', raw => typeof raw === 'string' && routeGroups.includes(raw) ? raw : '');
  useEffect(() => {
    if ((activePlan && activePlan.group !== routeGroup) || params.has('routes')) setRouteGroup('');
  }, [activePlan]);
  const [routeQuery, setRouteQuery] = useState('');
  const [keyFilter, setKeyFilter] = useState(params.get('routes') === 'held' ? 'held' : '');
  const [team, setTeam] = useState('');
  const [mode, setMode] = useState('');
  const [labelZoom, setLabelZoom] = useState<number | null>(null);
  const [stack, setStack] = useState<L.Marker[]>([]);
  const [photoBox, setPhotoBox] = useState<LightboxState>(null);
  const [keyTab, setKeyTab] = useState<'info' | 'steps'>('info');
  const [keyStep, setKeyStep] = useState(0);
  const [chainMapOnly, setChainMapOnly] = useState(false);
  const selectedPlace = selection?.kind === 'marker' ? selection.marker.id : undefined;
  const doorsOnMap = useMemo(()=>mapDoors(dmz.fixes),[dmz.fixes]);
  const [focusLayer, setFocusLayer] = useState<'stars' | 'held' | 'exfils' | null>(null);
  const heldCount = KEYS.filter(k => hasKey(dmz,k.id)).length;
  const toggleFocus = (id: NonNullable<typeof focusLayer>) => {
    if (selection) setParams(activePlan ? {route:activePlan.id} : {}, {replace:true});
    setFocusLayer(prev => prev === id ? null : id);
    setSelection(null);
    closeMobile();
  };
  const [placing, setPlacing] = useState<'start' | 'stop' | null>(null);
  const placingRef = useRef(placing);
  placingRef.current = placing;
  const { value: trip, set: setTrip } = usePersistentState<{ start?: MapPoint; stops: MapPoint[] }>(
    STORAGE_PREFIX + 'outing', () => ({ stops: [] }));
  const start = trip.start;
  const stops = trip.stops;
  const closeMobile = () => { if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false); };
  const locate = (target: Record<string,string>) => {
    setFocusLayer(null);
    setParams(activePlan ? { route:activePlan.id, ...target } : target, { replace:true });
    closeMobile();
  };
  const focusTrip = (point: MapPoint) => {
    mapRef.current?.flyTo(toLatLng(point.x,point.y),4);
    closeMobile();
  };
  const appendStop = (pt: MapPoint) => {
    setTrip(prev => ({ ...prev, stops: [...prev.stops, { x:pt.x, y:pt.y }] }));
    setPlacing(null);
    if (placingRef.current) setPanelOpen(true);
    setDockTab('routes');
    setSelection(null);
  };
  const leg = (a: MapPoint,b: MapPoint) => bearing(a,b) + ' ' + tr('{n} 格', { n: gridDistance(a,b).toFixed(1) });
  const exits = (end: MapPoint) => nearestRegularExfils(end, dmz.fixes).map((e,i) => (
    <Button size="sm" key={e.id} onClick={() => locate({ exfil:e.id })}>
      {tr('备选撤离')} {i ? 'B' : 'A'} · {gridOf(e.x,e.y)} · {leg(end,e)}
    </Button>
  ));
  const routeList = useRef<HTMLDivElement>(null);
  const activePlanPoints = useMemo(() => activePlan?.steps.map(step => resolvePlanStep(step, dmz.fixes))
    .filter(p=>p !== undefined) ?? [], [activePlan,dmz.fixes]);
  const listRoutes = dockTab === 'routes';
  const routePoints = useMemo(() => new Map((listRoutes ? FIELD_PLANS : []).map(plan => [
    plan.id, plan.steps.map(step => resolvePlanStep(step, dmz.fixes)).filter(p => p !== undefined),
  ])), [dmz.fixes,listRoutes]);
  const kits = (listRoutes ? FIELD_PLANS : []).map(plan => {
    const keys = routeKeys(plan);
    const held = keys.filter(id => hasKey(dmz,id)).length;
    const first = routePoints.get(plan.id)?.[0];
    return { plan, keys, held, distance: start && first ? gridDistance(start,first) : 0 };
  });
  const visiblePlans = kits.filter(({plan,keys,held}) => {
    if (mode && isPveBuild(plan.build) !== (mode === 'pve')) return false;
    if (team && team !== plan.team) return false;
    if (keyFilter === 'held' && !held) return false;
    if (keyFilter === 'ready' && held !== keys.length) return false;
    if (keyFilter === 'free' && keys.length) return false;
    if (keyFilter === 'stars' && !dmz.favorites.includes('route:' + plan.id)) return false;
    if (routeGroup && plan.group !== routeGroup) return false;
    const q = routeQuery.trim().toLowerCase();
    if (!q) return true;
    const stops = routePoints.get(plan.id) ?? [];
    return [tr(plan.label), tr(plan.note), tr(plan.team), tr(plan.risk), ...keys.flatMap(id => { const k = KEYS.find(key => key.id === id); return k ? [k.name,tr(k.name)] : []; }), ...stops.flatMap(p => [
      p.grid, p.label, p.param === 'marker' ? t(p.label) : tr(p.label),
    ])].join(' ').toLowerCase().includes(q);
  }).sort((a, b) => Number(b.plan === activePlan) - Number(a.plan === activePlan)
    || (keyFilter === 'held' ? b.held - a.held : 0) || a.distance - b.distance);
  const currentStop = activePlanPoints.findIndex(point => {
    if (selection?.kind === 'key') {
      return point.param === 'key' && point.id === selection.key.id &&
        keyDoors(selection.key, dmz.fixes)[point.door ?? 0]?.pin === selection.pin;
    }
    if (selection?.kind === 'marker') return point.param === 'marker' && point.id === String(selection.marker.id);
    if (selection?.kind === 'safe') return point.param === 'safe' && point.id === selection.safe.id;
    return false;
  });
  const openStep = (step: typeof activePlanPoints[number]) => {
    if (!activePlan) return;
    const params = new URLSearchParams({ route: activePlan.id, [step.param]: step.id });
    if (step.door !== undefined) params.set('door', String(step.door));
    setFocusLayer(null);
    setParams(params, { replace: true });
    if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
  };
  const [lootGuide,openLoot] = useState<string|null>(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<{x:number; y:number; kind:NoteKind} | null>(null);
  function toggleAdding() {
    if (!adding) {
      void loadPinEditor().catch(()=>{});
      closeMobile();
      setSelection(null);
      setPlacing(null);
      setFixing(null);
    }
    setAdding(!adding);
  }
  const [fixing, setFixing] = useState<{ id: string; label: string } | null>(null);
  const fixingRef = useRef(fixing);
  fixingRef.current = fixing;
  // Keep the drawer off the critical render path. Once mounted, retain scroll and filters.
  const [panelOpen, setPanelOpen] = useState<boolean | null>(() =>
    params.has('routes') || window.matchMedia('(min-width: 861px)').matches ? true : null);
  const [tilesFailed, setTilesFailed] = useState(false);

  const selectedDoor = selection?.kind === 'key' ? selection.pin : undefined;
  useEffect(() => {
    setKeyTab('info');
    setKeyStep(0);
    setChainMapOnly(false);
  }, [selectedDoor]);

  useEffect(() => {
    if (!selection || chainMapOnly || photoBox) return;
    const onKey = (event: KeyboardEvent) => {
      if (!event.defaultPrevented && event.key === 'Escape') {
        setSelection(null);
        setChainMapOnly(false);
        if (params.size) setParams(activePlan ? { route: activePlan.id } : {}, { replace: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, chainMapOnly, photoBox, params, activePlan, setParams]);

  // Resolve map points for the selected key's puzzle/pickup steps so we can draw
  // a live numbered route overlay right on the map canvas.
  const keyChainSteps = useMemo(() => {
    if (selection?.kind !== 'key') return [];
    const doors = keyDoors(selection.key, dmz.fixes);
    const currentDoor = doors.find(d => d.pin === selection.pin);
    const list = selection.key.pickups ?? [];
    return list.map((spot, index) => {
      let point: MapPoint | undefined;
      if (spot.keyId) {
        const targetKey = KEYS.find(k => k.id === spot.keyId);
        const targetDoor = targetKey && keyDoors(targetKey, dmz.fixes)[0];
        if (targetDoor) point = { x: targetDoor.x, y: targetDoor.y };
      } else if (spot.markerId !== undefined) {
        const m = markerById(spot.markerId);
        if (m) point = { x: m.x, y: m.y };
      } else if (currentDoor && (!spot.grid || spot.grid === currentDoor.item.grid)) {
        point = { x: currentDoor.x, y: currentDoor.y };
      }
      return { spot, index, point };
    });
  }, [selection, dmz.fixes]);

  const focusKeyStep = (idx: number) => {
    setKeyStep(idx);
    const target = keyChainSteps[idx]?.point;
    const map = mapRef.current;
    if (!map || !target) return;
    const z = Math.max(map.getZoom(), 3.25);
    map.flyTo(inspectorCenter(map, target, z), z, { duration: 0.35 });
  };
  const layers = useMemo(() => ({ ...DEFAULT_ON, ...dmz.layers }), [dmz.layers]);
  const addingRef = useRef(adding);
  addingRef.current = adding;

  // --- Build the map once -------------------------------------------------
  useEffect(() => {
    if (!host.current || mapRef.current) return;
    const crs = L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(2 ** -MAX_ZOOM, 0, 2 ** -MAX_ZOOM, 0) });
    const bounds = L.latLngBounds(toLatLng(0, SIZE), toLatLng(SIZE, 0));
    const map = L.map(host.current, {
      crs, minZoom: 0, maxZoom: MAX_ZOOM + 1, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90,
      attributionControl: false, zoomControl: false, maxBounds: bounds.pad(0.25), maxBoundsViscosity: 0.8,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const tiles = L.tileLayer(TILES, { bounds, maxNativeZoom: MAX_ZOOM, minZoom: 0, maxZoom: MAX_ZOOM + 1, tileSize: 256, noWrap: true, updateWhenZooming:false, updateWhenIdle:true, keepBuffer:1 });
    let loaded = 0;
    let idle: number | undefined;
    let timer: number | undefined;
    // A user can open the panel before idle time. Never close it when the
    // background transition finishes.
    const prepare = () => startTransition(()=>setPanelOpen(value=>value ?? false));
    if (panelOpen === null) tiles.once('load', () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(prepare);
      else timer = window.setTimeout(prepare, 250);
    });
    tiles.on('tileerror', (event: L.TileErrorEvent) => {
      const tile = event.tile as HTMLImageElement;
      if (!tile.dataset.fallback) {
        tile.dataset.fallback = '1';
        const { x, y, z } = event.coords;
        tile.src = OFFICIAL_MAP.tiles.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));
        return;
      }
      if (loaded === 0) setTilesFailed(true);
    });
    tiles.on('tileload', () => { loaded += 1; setTilesFailed(false); });
    // Direct links settle on a different viewport in the navigation effect.
    // Do not fetch the overview tiles just to discard them in the same frame.
    pendingTiles.current = params.size ? tiles : null;
    if (!params.size) tiles.addTo(map);
    const view = readStored<{ x:number; y:number; z:number } | null>(STORAGE_PREFIX + 'hajin-view',null);
    if (view && !params.size && [view.x,view.y,view.z].every(Number.isFinite)) map.setView(toLatLng(view.x,view.y),view.z);
    else map.fitBounds(GRID_BOUNDS());
    map.on('moveend', () => {
      const pt = map.getCenter();
      writeStored(STORAGE_PREFIX + 'hajin-view',{ x:pt.lng, y:pt.lat, z:map.getZoom() });
    });
    const markStart = (event: L.LeafletMouseEvent) => {
      setTrip(prev => ({ ...prev, start:{ x:event.latlng.lng, y:event.latlng.lat } }));
      setPlacing(null); setDockTab('routes'); setPanelOpen(true); setSelection(null);
    };
    map.on('contextmenu', markStart);

    const syncZoom = () => {
      const z = map.getZoom();
      setLabelZoom(z);
      const el = map.getContainer();
      el.classList.toggle('z-lo', z < 2.5);
      el.classList.toggle('z-mid', z >= 2.5 && z < 3.25);
    };
    map.on('zoomend', syncZoom);
    syncZoom();
    map.on('mousemove', event => {
      const grid = gridOf(event.latlng.lng, event.latlng.lat);
      if (cursor.current && cursor.current.textContent !== grid) cursor.current.textContent = grid;
    });
    map.on('click', event => {
      const fix = fixingRef.current;
      if (fix) {
        const pos = { x: Math.round(event.latlng.lng), y: Math.round(event.latlng.lat) };
        set(prev => ({ ...prev, fixes: { ...prev.fixes, [fix.id]: pos } }));
        setFixing(null);
        return;
      }
      if (placingRef.current === 'start') return markStart(event);
      if (placingRef.current === 'stop') return appendStop({ x:event.latlng.lng, y:event.latlng.lat });
      if (!addingRef.current) return;
      const kind = addKindRef.current;
      setAdding(false);
      setDraft({kind, x:Math.round(event.latlng.lng), y:Math.round(event.latlng.lat)});
    });
    mapRef.current = map;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      groups.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const credit = L.control.attribution({ position: 'bottomleft', prefix: '' })
      .addAttribution(`©/TM/® 2026 Activision Publishing, Inc. · <a href="https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin" target="_blank" rel="noopener">${tr('Official Hajin guide')}</a>`)
      .addTo(map);
    return () => { credit.remove(); };
  }, [tr]);

  // Static symbols stay mounted while editing notes, objectives or coordinates.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const next: Record<string, L.LayerGroup> = {};
    const group = (id: string) => (next[id] ??= L.layerGroup());

    // 1. Official markers
    for (const marker of MAP_MARKERS) {
      const meta = categoryOf(marker);
      const id = layerKey(marker);
      const name = t(marker.name);
      const src = officialIcon(marker.category) ?? meta.icon;
      const icon = meta.group === 'poi'
        ? labelIcon(name, marker.category === 'poiLabel', marker.id)
        : src
          ? officialPin(src, meta.group === 'fortress' ? 32 : 26, meta.group === 'fortress' ? 'fortress' : '')
          : pinIcon(meta.glyph, meta.color, meta.group === 'fortress' ? 'fortress' : '');
      L.marker(toLatLng(marker.x, marker.y), { icon, title: lang === 'en' ? name : `${name} ${marker.name}`, riseOnHover: true, keyboard: true, zIndexOffset:meta.group === 'poi' ? 400 : 0 })
        .on('click', () => setSelection({ kind: 'marker', marker }))
        .addTo(group(id));
    }

    // 3. Officers — anchored to exact buildings/POIs
    for (const { item, x, y } of OFFICER_POINTS) {
      L.marker(toLatLng(x, y), {
        icon: tacticalIcon(OVERLAY_GLYPHS.bosses, OVERLAYS.bosses.color, 26, 'officer'),
        title: nameFor(lang, item.zh, item.name),
        riseOnHover: true,
      })
        .on('click', () => setSelection({ kind: 'boss', boss: item }))
        .addTo(group('bosses'));
    }

    // 4. Commanders — centered on patrol POI with translucent dashed patrol perimeter
    for (const name of TANK_REGIONS) {
      const marker = MAP_MARKERS.find(m => m.category === 'poiLabel' && m.name === name);
      if (!marker) continue;
      const zoneCenter = toLatLng(marker.x, marker.y);
      L.circle(zoneCenter, {
        radius: 112,
        color: OVERLAYS.commanders.color,
        weight: 1.4,
        opacity: 0.55,
        dashArray: '6 5',
        fillColor: OVERLAYS.commanders.color,
        fillOpacity: 0.06,
        interactive: false,
      }).addTo(group('commanders'));
      L.marker(zoneCenter, {
        icon: tacticalIcon(OVERLAY_GLYPHS.commanders, OVERLAYS.commanders.color, 26, 'commander'),
        title: `${t(name)} · ${tr('主战坦克巡逻区域')}`,
        riseOnHover: true,
      })
        .on('click', () => setSelection({ kind: 'tank-region', marker }))
        .addTo(group('commanders'));
    }

    // 5. Safes — anchored directly to each named building / compound / key door
    for (const { item, x, y } of SAFE_POINTS) {
      L.marker(toLatLng(x, y), {
        icon: tacticalIcon(OVERLAY_GLYPHS.safes, OVERLAYS.safes.color, 24, 'safe'),
        title: tr(item.name),
        riseOnHover: true,
      })
        .on('click', () => setSelection({ kind: 'safe', safe: item }))
        .addTo(group('safes'));
    }

    // 9. Tactical grid lines & headers
    const grid = group('grid');
    const gridLetters = group('gridLabels');
    const { originX, originY, cell, cols, rows } = GRID;
    const lineStyle = { color: '#edeae3', weight: 1, opacity: 0.24, interactive: false } as const;
    const lines: L.LatLng[][] = [];
    for (let c = 0; c <= cols; c += 1) lines.push([toLatLng(originX + c * cell, originY), toLatLng(originX + c * cell, originY + rows * cell)]);
    for (let r = 0; r <= rows; r += 1) lines.push([toLatLng(originX, originY + r * cell), toLatLng(originX + cols * cell, originY + r * cell)]);
    L.polyline(lines, lineStyle).addTo(grid);
    for (let c = 0; c < cols; c += 1) {
      L.marker(toLatLng(originX + (c + 0.5) * cell, originY + 22), { icon: L.divIcon({ className: 'hud-grid-label', html: GRID_LETTERS[c]!, iconSize: [0, 0] }), interactive: false, keyboard:false }).addTo(gridLetters);
    }
    for (let r = 0; r < rows; r += 1) {
      L.marker(toLatLng(originX + 22, originY + (r + 0.5) * cell), { icon: L.divIcon({ className: 'hud-grid-label', html: String(r + 1), iconSize: [0, 0] }), interactive: false, keyboard:false }).addTo(gridLetters);
    }

    Object.assign(groups.current, next);
    return () => {
      for (const [id,layer] of Object.entries(next)) {
        layer.remove();
        delete groups.current[id];
      }
    };
  }, [lang,t,tr]);

  useEffect(() => {
    const group = L.layerGroup();
    groups.current.missions = group;
    // 6. Story missions — anchored directly to each target fortress / POI
    for (const mission of STORY_MISSIONS) {
      const pos = missionPosition(mission);
      if (!pos) continue;
      const done = dmz.missions[mission.id]?.done;
      L.marker(toLatLng(pos.x, pos.y), {
        icon: tacticalIcon(
          done ? OVERLAY_GLYPHS.done : OVERLAY_GLYPHS.missions,
          done ? '#7fd49f' : OVERLAYS.missions.color,
          26,
          `mission${done ? ' done' : ''}`,
          done ? undefined : String(mission.tier),
        ),
        title: tr(mission.name),
        riseOnHover: true,
      })
        .on('click', () => setSelection({ kind: 'mission', mission }))
        .addTo(group);
    }
    return () => { group.remove(); };
  }, [dmz.missions,tr]);

  useEffect(() => {
    const group = L.layerGroup();
    groups.current.exfils = group;
    // 7. Exfils — single deduplicated layer (confirmed pins + dashed approx landing zones)
    for (const exfil of EXFILS) {
      const fixed = dmz.fixes[`exfil:${exfil.id}`];
      const { x, y } = fixed ?? exfil;
      const pt = toLatLng(x, y);
      const isApprox = Boolean(exfil.approx && !fixed);
      if (isApprox) {
        L.circle(pt, {
          radius: 56,
          color: exfil.final ? '#f5cd23' : '#7fd49f',
          weight: 1.2,
          opacity: 0.55,
          dashArray: '4 4',
          fillColor: exfil.final ? '#f5cd23' : '#7fd49f',
          fillOpacity: 0.07,
          interactive: false,
        }).addTo(group);
      }
      const state = `exfil${fixed ? ' fixed' : isApprox ? ' approx' : ''}${exfil.final ? ' final' : ''}`;
      const icon = EXFIL_ICON
        ? officialPin(EXFIL_ICON, isApprox ? 21 : 26, state, exfil.final ? 'F' : undefined)
        : tacticalIcon(OVERLAY_GLYPHS.exits, exfil.final ? '#f5cd23' : OVERLAYS.exfils.color, 24, state, exfil.final ? 'F' : undefined);
      L.marker(pt, { icon, title: `${exfilName(exfil, t, t('Exfil'), lang === 'en')} ${gridOf(x, y)}`, riseOnHover: true })
        .on('click', () => setSelection({ kind: 'exfil', exfil }))
        .addTo(group);
    }
    return () => { group.remove(); };
  }, [dmz.fixes,t,lang]);

  useEffect(() => {
    const group = L.layerGroup();
    groups.current.notes = group;
    // 8. Personal notes
    for (const note of dmz.notes) {
      const kind = NOTE_KINDS[note.kind ?? 'note'];
      L.marker(toLatLng(note.x, note.y), { icon: pinIcon(kind.glyph, kind.color, 'note'), title: note.text, riseOnHover: true })
        .on('click', () => setSelection({ kind: 'note', note }))
        .addTo(group);
    }
    return () => { group.remove(); };
  }, [dmz.notes]);

  const showDoors = focusLayer ? focusLayer !== 'exfils' : layers.keys !== false;
  // Do not cluster or attach previews while the door layer is hidden.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!showDoors) return;
    const doors = L.layerGroup();
    groups.current.keys = doors;
    // Anchor every symbol to its own door, even when several share one key.
    const keyPins = doorsOnMap.filter(d => {
      if (focusLayer === 'held') return hasKey(dmz, d.key.id);
      if (focusLayer === 'stars') return dmz.favorites.includes(d.key.id);
      return true;
    });
    for (const {key,item,x,y,pin,approx} of keyPins) {
      const status = dmz.keys[item.id];
      const fixed = dmz.fixes[pin];
      const point = toLatLng(x, y);
      const state = `key${selectedDoor===pin ? ' selected-door' : ''}${status === 'used' ? ' used' : ''}${approx && !fixed ? ' approx' : ''}${fixed ? ' fixed' : ''}`;
      const marker = L.marker(point, {
        icon: tacticalIcon(OVERLAY_GLYPHS.keys, hasKey(dmz,item.id) ? '#7fd49f' : OVERLAYS.keys.color, 24, state),
        title: tr(item.name),
        zIndexOffset: selectedDoor === pin ? 1100 : 500,
        riseOnHover: true,
      });
      bindKeyPreview(marker, map, item, tr, approx && !fixed);
      marker.on('click', () => setSelection({ kind: 'key', key, pin })).addTo(doors);
    }

    return () => { doors.remove(); delete groups.current.keys; };
  }, [dmz.keys, dmz.uses, doorsOnMap, dmz.fixes, tr, selectedDoor, focusLayer, dmz.favorites, showDoors]);

  // Reconcile visibility after either group changes or a layer toggle. A toggle
  // must not recreate unrelated markers, their focus targets or their popups.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const overview = map.getZoom() < 2.5;
    const focused = focusLayer === 'exfils' ? ['exfils','poiLabel','grid'] : ['keys','notes','poiLabel','grid'];
    for (const [id, layer] of Object.entries(groups.current)) {
      const hideSecondary = id === 'poiLabelSecondary' && overview && params.get('region') !== 'ru';
      const toggleId = id === 'gridLabels' ? 'grid' : id;
      const visible = !hideSecondary && (id !== 'gridLabels' || !overview)
        && (focusLayer ? focused.includes(toggleId) : layers[toggleId] !== false);
      if (visible !== map.hasLayer(layer)) {
        if (visible) layer.addTo(map);
        else layer.remove();
      }
    }
  });

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = L.layerGroup().addTo(map);
    const points = start ? [start,...stops] : stops;
    if (points.length > 1) L.polyline(points.map(p => toLatLng(p.x,p.y)), { color:'#ffdb4a', weight:2, dashArray:'4 6',interactive:false }).addTo(group);
    points.forEach((p,i) => L.marker(toLatLng(p.x,p.y), {
      icon:pinIcon(p === start ? '◎' : String.fromCharCode(65+i-Number(!!start)), '#ffdb4a', 'route-step'),
      zIndexOffset:850, title:gridOf(p.x,p.y)
    }).on('click', () => { setDockTab('routes'); setPanelOpen(true); }).addTo(group));
    return () => { group.remove(); };
  }, [start,stops]);
  useEffect(() => {
    if (activePlan) writeStored(STORAGE_PREFIX+'last-route',activePlan.id);
  }, [activePlan]);

  // --- Route polyline -----------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activePlan || activePlanPoints.length < 2) return;
    const graphic = L.layerGroup().addTo(map);
    const points = activePlanPoints.map(p => toLatLng(p.x, p.y));
    L.polyline(points, { color: activePlan.color, weight: 3, opacity: 0.92, dashArray: '7 7', interactive: false }).addTo(graphic);
    points.forEach((point, i) => {
      const step = activePlanPoints[i]!;
      L.marker(point, { icon: pinIcon(String(i + 1), activePlan.color, 'route-step'), title: step.param === 'marker' ? t(step.label) : tr(step.label), zIndexOffset: 700 })
        .on('click', () => openStep(step)).addTo(graphic);
    });
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: MAX_ZOOM + 1 });
    return () => { graphic.remove(); };
  }, [activePlan, activePlanPoints, lang]);

  // --- Key puzzle chain numbered overlay ----------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || selection?.kind !== 'key' || (keyTab !== 'steps' && !chainMapOnly) || !keyChainSteps.length) return;
    const located = keyChainSteps.filter((s): s is typeof s & { point: MapPoint } => Boolean(s.point));
    if (!located.length) return;
    const graphic = L.layerGroup().addTo(map);
    const linePts: L.LatLng[] = [];
    for (const step of located) {
      const ll = toLatLng(step.point.x, step.point.y);
      const prev = linePts[linePts.length - 1];
      if (!prev || Math.hypot(prev.lng - ll.lng, prev.lat - ll.lat) > 6) linePts.push(ll);
    }
    if (linePts.length > 1) {
      L.polyline(linePts, { color: '#ff8e3c', weight: 3, opacity: 0.92, dashArray: '6 7', interactive: false }).addTo(graphic);
    }
    // Offset overlapping step badges slightly so every step number remains clickable.
    const seen = new Map<string, number>();
    for (const step of located) {
      const bucket = `${Math.round(step.point.x / 18)}:${Math.round(step.point.y / 18)}`;
      const dup = seen.get(bucket) ?? 0;
      seen.set(bucket, dup + 1);
      const dx = dup ? ((dup % 2 ? 1 : -1) * Math.ceil(dup / 2) * 20) : 0;
      const active = step.index === keyStep;
      L.marker(toLatLng(step.point.x + dx, step.point.y), {
        icon: pinIcon(String(step.index + 1), active ? '#ff8e3c' : '#f5cd23', active ? 'key-chain-pin active' : 'key-chain-pin'),
        title: `${step.index + 1}. ${tr(step.spot.title)}`,
        zIndexOffset: active ? 1400 : 1200,
      }).on('click', () => focusKeyStep(step.index)).addTo(graphic);
    }
    return () => { graphic.remove(); };
  }, [selection, keyTab, chainMapOnly, keyStep, keyChainSteps, tr]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || selection?.kind !== 'key' || !chainMapOnly) return;
    const pts = keyChainSteps.filter(s => s.point).map(s => toLatLng(s.point!.x, s.point!.y));
    if (pts.length > 1) {
      map.fitBounds(L.latLngBounds(pts), { padding: [70, 90], maxZoom: 3.5 });
    }
  }, [selection, chainMapOnly, keyChainSteps]);

  // --- Deep links ---------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const direct = pendingTiles.current !== null;
    const move = (point:L.LatLng, zoom:number) => {
      if (direct || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        map.setView(point,zoom,{animate:false});
      } else map.flyTo(point,zoom,{duration:.45});
    };
    const focusPin = (p:MapPoint, zoom:number) => move(inspectorCenter(map,p,zoom),zoom);
    const mission = STORY_MISSIONS.find(m => m.id === params.get('mission'));
    const objective = mission && missionPosition(mission);
    const safePin = SAFE_POINTS.find(p => p.item.id === params.get('safe'));
    const keyId = params.get('key');
    const bossId = params.get('boss');
    const exfil = EXFILS.find(item => item.id === params.get('exfil'));
    const focus = params.get('focus');
    const markerId = params.get('marker');
    const square = params.get('grid');
    const key = keyId ? KEYS.find(k => k.id === keyId) : undefined;
    const boss = bossId ? BOSSES.find(b => b.id === bossId) : undefined;
    const reveal = (layer: string) => { if (layers[layer] === false) set(prev => ({ ...prev, layers: { ...prev.layers, [layer]: true } })); };
    map.getContainer().classList.toggle('ru-zone', params.get('region') === 'ru');
    const item = LOOT.find(m=>m.id===params.get('loot'));
    const index = Number(params.get('spot') ?? 0);
    const spot = item?.spots[index];
    if (item && spot) {
      setFocusLayer(null);
      focusPin(spot,spot.container ? MAX_ZOOM+1 : MAX_ZOOM);
      setSelection({kind:'loot', item,index});
      closeMobile();
    } else if (item) {
      setSelection(null);
      openLoot(item.id);
      if (direct) map.fitBounds(GRID_BOUNDS());
    } else if (params.get('region') === 'ru') {
      setFocusLayer(null);
      setLayers([...new Set(RUSSIAN_ZONE.map(layerKey))], true);
      map.fitBounds(L.latLngBounds(RUSSIAN_ZONE.map(m => toLatLng(m.x, m.y))), { padding: [24, 84] });
      setSelection(null);
      if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
    } else if (mission && objective) {
      reveal('missions');
      focusPin(objective, 3.5);
      setSelection({kind:'mission', mission});
    } else if (safePin) {
      reveal('safes');
      focusPin(safePin, 3.5);
      setSelection({ kind: 'safe', safe: safePin.item });
    } else if (key) {
      reveal('keys');
      const doors = keyDoors(key, dmz.fixes);
      const door = doors[Number(params.get('door'))] ?? doors[0];
      if (door) {
        focusPin(door, MAX_ZOOM + 1);
        setSelection({ kind: 'key', key, pin: door.pin });
      }
    } else if (exfil) {
      reveal('exfils');
      const at = dmz.fixes[`exfil:${exfil.id}`] ?? exfil;
      focusPin(at, 3.5);
      setSelection({ kind: 'exfil', exfil });
    } else if (boss) {
      reveal(boss.kind === 'commander' ? 'commanders' : 'bosses');
      const at = officerPosition(boss);
      if (at) focusPin(at, 3.25);
      setSelection({ kind: 'boss', boss });
    } else if (focus === 'exfils') {
      setSelection(null);
      setFocusLayer('exfils');
      map.fitBounds(GRID_BOUNDS());
      closeMobile();
      setParams({}, {replace:true});
    } else if (focus) {
      const poi = MAJOR_POIS.find(p => p.slug === focus);
      const marker = poi && MAP_MARKERS.find(m => m.name === poi.marker);
      if (marker) { focusPin(marker, 3); setSelection({ kind: 'marker', marker }); }
    } else if (markerId) {
      const marker = markerById(Number(markerId));
      if (marker) { reveal(layerKey(marker)); focusPin(marker, marker.id < 0 ? MAX_ZOOM : 3.5); setSelection({ kind: 'marker', marker }); }
    } else if (square) {
      setSelection(null);
      const center = cellCenter(square);
      if (center) move(toLatLng(center.x, center.y), 3);
    }
    pendingTiles.current?.addTo(map);
    pendingTiles.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => { mapRef.current?.getContainer().classList.toggle('adding', adding || Boolean(fixing)); }, [adding, fixing]);
  useEffect(() => {
    if (!fixing && !adding && !placing) return;
    const onKey = (event: KeyboardEvent) => { if (!event.defaultPrevented && event.key === 'Escape') { setFixing(null); setAdding(false); setPlacing(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fixing, adding, placing]);

  useEffect(() => {
    if (window.matchMedia('(min-width:861px)').matches) mapRef.current?.invalidateSize();
  }, [panelOpen]);

  const toggle = (id: string) => {
    setFocusLayer(null);
    set(prev => ({ ...prev, layers: { ...prev.layers, [id]: !({ ...DEFAULT_ON, ...prev.layers }[id] ?? true) } }));
  };
  const setLayers = (ids: string[], on: boolean) => {
    setFocusLayer(null);
    set(prev => ({ ...prev, layers: { ...prev.layers, ...Object.fromEntries(ids.map(id => [id, on])) } }));
  };
  const applyPreset = (onIds: string[]) => {
    setFocusLayer(null);
    if (params.get('region') === 'ru') {
      setParams({}, { replace: true });
      mapRef.current?.fitBounds(GRID_BOUNDS());
    }
    const onSet = new Set(onIds);
    set(prev => ({ ...prev, layers: Object.fromEntries(ALL_LAYER_IDS.map(id => [id, onSet.has(id)])) }));
  };

  const tracked = selection?.kind==='loot' ? selection : null;
  useEffect(()=>{
    const map = mapRef.current;
    if (!tracked || !map) return;
    const {item,index} = tracked;
    const group = L.layerGroup().addTo(map);
    item.spots.forEach((spot,i)=>{
      const point = toLatLng(spot.x,spot.y);
      if (!spot.container) L.circle(point,{radius:78,interactive:false,color:'#ffdb4a',weight:1.5,dashArray:'5 5',fillOpacity:.06}).addTo(group);
      L.marker(point,{
        icon:officialPin(materialImage(item.name),i===index?34:28,'loot-pin'+(i===index?' active':'')),
        title:nameFor(lang,item.zh,item.name)+' · '+t(spot.area),zIndexOffset:i===index?1500:1300,
      }).on('click',()=>locate({loot:item.id,spot:String(i)})).addTo(group);
    });
    return ()=>{group.remove();};
  },[tracked,lang,t,activePlan]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || labelZoom === null) return;
    const container = map.getContainer();
    let stacks = new Map<HTMLElement,L.Marker[]>();
    const layout = () => { stacks = placeLabels(map,selectedPlace); };
    const frame = requestAnimationFrame(layout);
    const openStack = (event:MouseEvent | KeyboardEvent) => {
      if ('key' in event && event.key !== 'Enter' && event.key !== ' ') return;
      const node = event.target instanceof Element && event.target.closest<HTMLElement>('[data-stack]');
      const members = node && stacks.get(node);
      if (!members) return;
      event.stopPropagation();
      event.preventDefault();
      map.closePopup();
      setStack(members);
    };
    container.addEventListener('click',openStack,true);
    container.addEventListener('keydown',openStack,true);
    map.on('resize',layout);
    document.fonts.addEventListener('loadingdone',layout);
    return () => {
      cancelAnimationFrame(frame);
      container.removeEventListener('click',openStack,true);
      container.removeEventListener('keydown',openStack,true);
      map.off('resize',layout);
      document.fonts.removeEventListener('loadingdone',layout);
    };
  }, [tracked,labelZoom, layers, focusLayer, lang, params, dmz, selectedDoor, selectedPlace, activePlan, activePlanPoints, start, stops]);

  const englishReady = useEnglishSearch(query);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hit = (...texts: (string | undefined)[]) => texts.some(text => text && [text, translate(text, 'en'), toHant(text)].some(v => v.toLowerCase().includes(q)));
    const go = (param: string, value: string) => {
      locate({ [param]:value });
      if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
    };
    const square = /^[a-j]\d$/i.test(q) && cellCenter(q.toUpperCase()) ? q.toUpperCase() : '';
    const grid = square ? [{ id: 'grid', label: `${tr('网格')} ${square}`, sub: tr('跳到这一格'), go: () => go('grid', square) }] : [];
    const markers = MAP_MARKERS
      .filter(m => hit(m.name, ...(TERMS[m.name]?.aliases ?? []), TERMS[m.name]?.hans, TERMS[m.name]?.hant, t(categoryOf(m).name)))
      .sort((a, b) => params.get('region') === 'ru' ? Number(RUSSIAN_ZONE.includes(b)) - Number(RUSSIAN_ZONE.includes(a)) : 0)
      .map(m => ({ id: `m${m.id}`, label: t(m.name), sub: [RUSSIAN_ZONE.includes(m) && tr('俄区'), gridOf(m.x, m.y)].filter(Boolean).join(' · '), go: () => go('marker', String(m.id)) }));
    const areas = AREA_HINTS.filter(a=>hit(a.name,t(a.name),...(TERMS[a.name]?.aliases ?? []),TERMS[a.name]?.hans,TERMS[a.name]?.hant))
      .map(a=>({id:'area:'+a.name,label:t(a.name),sub:tr('仅定位到区域')+' · '+t(a.area),go:()=>go('focus',a.slug)}));
    const keys = doorsOnMap
      .filter(({ item }) => hit(item.name, tr(item.name), item.room, item.place, item.grid, item.id === 'rail-depot' ? 'Train Depot Storageroom' : undefined))
      .map(({ item, pin, index }) => ({ id: pin, label: tr(item.name), sub: `${tr('钥匙门 ·')} ${tr(item.room)} · ${item.grid}`, go: () => {
        locate({ key:item.id, door:String(index) });
        if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
      } }));
    const bosses = [...HAJIN_OFFICERS, ...HAJIN_COMMANDERS].filter(b => hit(b.name, nameFor(lang, b.zh, b.name), b.zh, b.alias, b.place))
      .map(b => ({ id: `b${b.id}`, label: nameFor(lang, b.zh, b.name), sub: tr(b.kind === 'commander' ? '指挥官 ·' : '军官 ·') + ' ' + tr(b.place) + (b.grid ? ' · ' + b.grid : ''), go: () => go('boss', b.id) }));
    const exfilWord = t('Exfil');
    const exfils = EXFILS.flatMap(item => {
      const sq = gridOf(item.x, item.y);
      const label = exfilName(item, t, exfilWord, lang === 'en');
      if (!hit(label, item.place, `Exfil ${sq}`, `撤离点 ${sq}`)) return [];
      return [{ id: item.id, label, sub: sq, go: () => go('exfil', item.id) }];
    });
    const safes = HAJIN_SAFES.filter(s => hit(s.name, tr(s.name), t(s.name.split(' · ')[0]!), s.grid, s.hint, '保险箱'))
      .map(s => ({ id: s.id, label: tr(s.name), sub: tr('保险箱 ·') + ' ' + s.grid, go: () => go('safe', s.id) }));
    const loot = LOOT.filter(m=>hit(m.name,m.zh)).map(m=>({id:'loot:'+m.id,label:nameFor(lang,m.zh,m.name),sub:tr('物资图鉴'),go:()=>{closeMobile();openLoot(m.id)}}));
    return [...grid, ...loot, ...markers, ...areas, ...keys, ...safes, ...bosses, ...exfils]
      .sort((a,b)=>Number(b.label.toLowerCase() === q)-Number(a.label.toLowerCase() === q)).slice(0,12);
  }, [englishReady, query, t, tr, lang, setParams, doorsOnMap, params]);

  const overlayCounts: Record<OverlayId, string | number> = {
    exfils: EXFILS.length,
    keys: doorsOnMap.length,
    safes: HAJIN_SAFES.length,
    bosses: OFFICER_POINTS.length,
    commanders: TANK_REGIONS.length,
    missions: STORY_MISSIONS.length,
    notes: dmz.notes.length,
    grid: `${GRID.cols}×${GRID.rows}`,
  };

  const facilityIds = ['fortress', 'dmz_compound', 'dmz_lieutenantHunt', 'dmz_uavTower', 'dmz_ammoCache', 'dmz_gasStation', 'dmz_marineGasStation', 'dmz_fireStation', 'dmz_policeStation', 'dmz_clinic'];
  const mapDisplayIds = ['poiLabel', 'poiLabelSecondary'];
  const tacticalIds = ['exfils', 'keys', 'safes', 'bosses', 'commanders', 'missions', 'notes'] as const;
  const fixCount = Object.keys(dmz.fixes).length;

  // Reuse the prepared layer controls when opening or panning the map.
  const panelReady = panelOpen !== null;
  const layerControls = useMemo(() => panelReady && dockTab === 'layers' && (
    <>
      <Button size="sm" className="loot-open" onClick={()=>openLoot('')}>{tr('物资图鉴')} · {LOOT.length}　{tr('查找搜刮地点')} →</Button>
      <div className="map-presets" role="group" aria-label={tr('快捷预设')}>
        <Button variant="plain" className="map-preset-btn" aria-pressed={params.get('region') === 'ru'} onClick={() => setParams({ region: 'ru' }, { replace: true })}>{tr('俄区')}</Button>
        <Button variant="plain" className="map-preset-btn" aria-pressed={focusLayer==='stars'} onClick={() => toggleFocus('stars')}>★ {tr('收藏')}</Button>
        <Button variant="plain" className="map-preset-btn" aria-pressed={focusLayer==='held'} disabled={!heldCount && focusLayer!=='held'} onClick={()=>toggleFocus('held')}>{tr('持有钥匙')} · {heldCount}</Button>
        <Button variant="plain" className="map-preset-btn" aria-pressed={focusLayer==='exfils'} onClick={()=>toggleFocus('exfils')}>{tr('只看撤离点')}</Button>
        {PRESETS.map(p => (
          <Button variant="plain" key={p.id} className="map-preset-btn" onClick={() => applyPreset(p.on)}>
            {tr(p.label)}
          </Button>
        ))}
        <Button variant="plain" className="map-preset-btn" onClick={() => { setFocusLayer(null); setLayers(PIN_LAYER_IDS, true); }}>
          {tr('全部显示')}
        </Button>
      </div>

      <section className="map-layers">
        <h2>{tr('核心战术')}{groupToggle([...tacticalIds])}</h2>
        <div className="map-layer-grid">
          {tacticalIds.map(id => {
            const active = layers[id] !== false;
            return (
              <LayerToggle key={id} active={active} onToggle={() => toggle(id)}>
                <i style={{ color: OVERLAYS[id].color }}>
                  {id === 'exfils' && EXFIL_ICON ? <img src={EXFIL_ICON} alt="" />
                    : id === 'notes' ? <span className="layer-chip-glyph">✎</span>
                    : <span className="map-layer-svg" dangerouslySetInnerHTML={{ __html: id === 'exfils' ? OVERLAY_GLYPHS.exits : OVERLAY_GLYPHS[id] }} />}
                </i>
                <span>{tr(OVERLAYS[id].zh)}</span>
                <small>{overlayCounts[id]}</small>
              </LayerToggle>
            );
          })}
        </div>
      </section>

      <section className="map-layers">
        <h2>{tr('地图设施')}{groupToggle(facilityIds)}</h2>
        <div className="map-layer-grid">
          {facilityIds.map(id => {
            const meta = CATEGORIES[id]!;
            const count = layerCounts.get(id) ?? 0;
            const active = layers[id] !== false;
            return (
              <LayerToggle key={id} active={active} onToggle={() => toggle(id)}>
                <i style={{ color: meta.color }}>{meta.icon ? <img loading="lazy" decoding="async" src={meta.icon} alt="" /> : meta.glyph}</i>
                <span>{tr(t(meta.name))}</span>
                <small>{count}</small>
              </LayerToggle>
            );
          })}
        </div>
      </section>

      <section className="map-layers">
        <h2>{tr('地名与网格')}{groupToggle([...mapDisplayIds, 'grid'])}</h2>
        <div className="map-layer-grid">
          {mapDisplayIds.map(id => {
            const meta = CATEGORIES[id]!;
            const count = layerCounts.get(id) ?? 0;
            const active = layers[id] !== false;
            return (
              <LayerToggle key={id} active={active} onToggle={() => toggle(id)}>
                <i style={{ color: meta.color }}><span className="layer-chip-glyph">Aa</span></i>
                <span>{tr(t(meta.name))}</span>
                <small>{count}</small>
              </LayerToggle>
            );
          })}
          <LayerToggle active={layers.grid !== false} onToggle={() => toggle('grid')}>
            <i style={{ color: OVERLAYS.grid.color }}><span className="layer-chip-glyph">#</span></i>
            <span>{tr(OVERLAYS.grid.zh)}</span>
            <small>{overlayCounts.grid}</small>
          </LayerToggle>
        </div>
      </section>

      <section className="map-layers">
        <h2>{tr('补充地标')} · {LANDMARKS.length}<span>{tr('大致位置')}</span></h2>
        <div className="map-landmarks">
          {LANDMARKS.map(m=><Button key={m.id} variant="plain" onClick={()=>locate({marker:String(m.id)})}>
            <GridTag square={gridOf(m.x,m.y)}/><span>{t(m.name)}</span>
          </Button>)}
        </div>
        <p className="note">{tr('放大地图可见次要地点，点选地名可直接定位。')}</p>
        <h2>{tr('仅定位到区域')}</h2>
        <div className="map-landmarks">
          {AREA_HINTS.map(area=><Button key={area.name} variant="plain" onClick={()=>locate({focus:area.slug})}>
            <span>{t(area.name)}</span>
          </Button>)}
        </div>
      </section>

      <p className="note map-dock-foot">
        {tr('官方标点与底图来自')} <a href={OFFICIAL_MAP.source} target="_blank" rel="noopener noreferrer">{tr('官方 Hajin 地图攻略')}</a>{tr('（{date} 同步）。虚线圆圈表示大致区域，点击任意图标可查看详情或修正坐标。', { date: OFFICIAL_MAP.fetched })}
      </p>
    </>
  ), [panelReady,dockTab,params,activePlan,selection,focusLayer,dmz,tr,t,setParams,set]);

  return (
    <div className={`map-page${activePlan ? ' navigating' : ''}${panelOpen ? '' : ' collapsed'}`}>
      {draft && <AsyncTool onClose={()=>setDraft(null)}>
        <PinEditor label={tr('{kind}标记内容（{hint}）', {
          kind:tr(NOTE_KINDS[draft.kind].label), hint:tr(NOTE_KINDS[draft.kind].hint),
        })} grid={gridOf(draft.x,draft.y)} initialText={draft.kind==='exfil'?tr('撤离点'):''}
          close={()=>setDraft(null)} save={text=>{
            const note: MapNote = {...draft, id:'n'+Date.now().toString(36), text:text || tr(NOTE_KINDS[draft.kind].label)};
            set(prev=>({...prev,notes:[...prev.notes,note]}));
            setSelection({kind:'note',note});
            setDraft(null);
          }}/>
      </AsyncTool>}
      <aside inert={!panelOpen} className="map-panel hajin-panel" aria-label={tr('图层与搜索')}>
        {panelOpen !== null && <>
        <div className="map-dock-top">
          <div className="map-dock-bar">
            <MapSwitcher />
            <Button size="sm" className="icon" onClick={() => setPanelOpen(false)} aria-label={tr('收起面板')}>‹</Button>
          </div>
          <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索地点、材料、钥匙或网格')} />
          {results.length > 0 && (
            <ul className="map-results">
              {results.map(r => <li key={r.id}><Button variant="plain" onClick={() => { r.go(); setQuery(''); }}><span>{r.label}</span><small>{r.sub}</small></Button></li>)}
            </ul>
          )}
          <ChoiceGroup<DockTab> className="map-dock-tabs" label={tr('地图工具')} value={dockTab} onChange={setDockTab}
            options={[
              {value:'layers', content:tr('图层')},
              {value:'routes', content:<>{tr('推荐线路')}{activePlan && <i className="tab-dot"/>}</>},
              {value:'notes', content:<>{tr('我的标记')}{dmz.notes.length + fixCount > 0 && <small className="mono">{dmz.notes.length + fixCount}</small>}</>},
            ]}/>
        </div>

        <div className="map-dock-body" ref={routeList}>
          {layerControls}

          {dockTab === 'routes' && (
            <>
              <section className="map-layers">
                <h2>
                  {tr('推荐线路')} · {visiblePlans.length}/{FIELD_PLANS.length}
                  {activePlan && (
                    <Button variant="plain" className="map-group-toggle" onClick={() => { setSelection(null); setParams({}, { replace: true }); }}>
                      {tr('不显示线路')}
                    </Button>
                  )}
                </h2>
                <Disclosure className="trip-tools" reveal={Boolean(start || stops.length)}
                  title={<>{tr('本局规划')} · {start ? gridOf(start.x,start.y) : tr('设置出生点')}</>}>
                  <div className="row">
                    <Button size="sm" onClick={() => { setPlacing('start'); setAdding(false); setPanelOpen(false); }}>{tr('设置出生点')}</Button>
                    <Button size="sm" disabled={stops.length >= 26} onClick={() => { setPlacing('stop'); setAdding(false); setPanelOpen(false); }}>{tr('添加途经点')}</Button>
                    <Button variant="ghost" size="sm" onClick={() => setTrip({stops:[]})}>{tr('清空')}</Button>
                  </div>
                  <p>{tr('右键地图设置出生点，按起点距离排序。方向和直线距离仅供参考。')}</p>
                  {start && <Button size="sm" onClick={() => focusTrip(start)}>◎ {gridOf(start.x,start.y)}</Button>}
                  {stops.map((p,i) => {
                    const last = stops[i-1] ?? start;
                    return <div className="row" key={i}>
                      <Button size="sm" onClick={() => focusTrip(p)}>{String.fromCharCode(65+i)} · {gridOf(p.x,p.y)} {last && leg(last,p)}</Button>
                      <Button variant="ghost" size="sm" aria-label={tr('移除')} onClick={() => setTrip(prev => ({ ...prev, stops:prev.stops.filter((_,j) => j !== i) }))}>×</Button>
                    </div>;
                  })}
                  {(stops.length > 0 || start) && <div className="row">{exits(stops.at(-1) ?? start!)}</div>}
                </Disclosure>
                <div className="route-tools">
                  <div className="route-filters">
                    <FilterMenu label={tr('钥匙条件')} value={keyFilter} onChange={setKeyFilter} options={[
                      ['',tr('全部钥匙')],['held',tr('持有相关钥匙')],['ready',tr('不缺钥匙')],
                      ['free',tr('无需钥匙')],['stars','★ '+tr('收藏')],
                    ]}/>
                    <FilterMenu label={tr('队伍')} value={team} onChange={setTeam}
                      options={[['',tr('队伍')],['可单排',tr('可单排')],['建议组队',tr('建议组队')]]}/>
                    <FilterMenu label={tr('推荐模式')} value={mode} onChange={setMode}
                      options={[['',tr('模式')],['pve','PvE'],['pvp','PvP']]}/>
                  </div>
                  {keyFilter && <small>{tr('按线路标出的门和保险箱统计，任务条件与额外锁柜另计。')}</small>}
                  <SearchBox value={routeQuery} placeholder={tr('搜索地点、网格或单排')} onChange={setRouteQuery}/>
                  <ChoiceGroup label={tr('推荐线路')} className="route-groups" value={routeGroup} onChange={setRouteGroup}
                    options={routeGroups.map(value => ({value,content:tr(value || '全部')}))}/>
                  {!visiblePlans.length && <FilterEmpty message={tr('没有匹配的线路。')} reset={() => {
                    setRouteGroup(''); setRouteQuery(''); setKeyFilter(''); setMode(''); setTeam('');
                  }}/>}
                </div>
                <div className="route-cards">
                  {visiblePlans.map(({plan,keys,held}) => {
                    const selected = activePlan?.id === plan.id;
                    return (
                      <div key={plan.id} className={`route-card${selected ? ' active' : ''}`} style={{ '--rc': plan.color } as React.CSSProperties}>
                        <Button variant="plain"
                          className="route-card-head" aria-expanded={selected}
                          onClick={() => {
                            setSelection(null);
                            if (!selected) routeList.current?.scrollTo(0, 0);
                            setParams(selected ? {} : { route: plan.id }, { replace: true });
                          }}
                        >
                          <div>
                            <strong>{dmz.favorites.includes('route:' + plan.id) && '★ '}{tr(plan.label)}</strong>
                            <small>{isPveBuild(plan.build) ? 'PvE' : 'PvP'} · {keys.length ? tr('钥匙') + ' ' + held + '/' + keys.length : tr('无需钥匙')} {start && leg(start,routePoints.get(plan.id)![0]!)}</small><br />
                            <small>{routePoints.get(plan.id)?.[0]?.grid} · {tr(plan.group)} · {tr(plan.risk)} · {tr(plan.team)}</small>
                          </div>
                          <span className="mono">{selected ? '✓' : '→'}</span>
                        </Button>
                        {selected && (
                          <div className="route-card-body">
                            <Button variant="plain" className="map-preset-btn" aria-pressed={dmz.favorites.includes('route:' + plan.id)} onClick={() => set(prev => toggleFavorite(prev,'route:' + plan.id))}>★ {tr('收藏线路')}</Button>
                            <p>{tr(plan.note)}</p>
                            <ol className="route-steps">
                              {activePlanPoints.map((step, i) => {
                                const id = stepKey(plan.steps[i]!);
                                const key = KEYS.find(k => k.id === id);
                                const have = key && hasKey(dmz,key.id);
                                const previous = activePlanPoints[i-1] ?? start;
                                return (
                                <li key={i} aria-current={currentStop === i ? "step" : undefined}>
                                  <Button variant="plain" onClick={() => openStep(step)}>
                                    <b className="mono">{i + 1}</b>
                                    <span>{step.param === 'marker' ? t(step.label) : tr(step.label)}</span>
                                    <small className="mono">{step.grid}</small>
                                  </Button>
                                  {key && <div className={'route-key' + (have ? ' held' : '')}>
                                    {have ? '✓ ' : '○ '}{tr(key.name)}
                                  </div>}
                                  {previous && <small className="route-key">{leg(previous,step)}</small>}
                                </li>
                                );
                              })}
                            </ol>
                            {activePlanPoints.length > 0 && (
                              <div className="row" style={{ gap: 6 }}>
                                {exits(activePlanPoints[activePlanPoints.length - 1]!)}
                                <Button asChild variant="ghost" size="sm"><Link to="/mp/loadouts?mode=dmz">{tr('DMZ 配装')}</Link></Button>
                                <Button asChild variant="ghost" size="sm"><Link to={'/dmz/traits?build=' + plan.build + '&route=' + plan.id}>{tr('查看对应加点')} ›</Link></Button>
                              </div>
                            )}
                            {(plan.guide || plan.video) && <div className="route-links">
                              {plan.video && <a href={plan.video} target="_blank" rel="noreferrer">{tr('B 站参考')} ↗</a>}
                              {plan.guide && <a href={plan.guide} target="_blank" rel="noreferrer">{tr('社区攻略')} ↗</a>}
                            </div>}
                            <p className="note">{tr('虚线仅表示游览顺序，不是可通行路径。备选撤离请以局内为准。')}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="map-layers">
                <h2>{tr('游荡目标与巡逻区域')}</h2>
                <div className="field-targets">
                  {HAJIN_COMMANDERS.map(b => (
                    <Button size="sm" key={b.id} onClick={() => setSelection({ kind: 'boss', boss: b })}>
                      {nameFor(lang, b.zh, b.name)}
                    </Button>
                  ))}
                </div>
              </section>
            </>
          )}

          {dockTab === 'notes' && (
            <>
              <div className="map-add">
                <NoteKinds value={addKind} onChange={setAddKind}/>
                <Button variant={adding ? 'primary' : 'default'} onClick={toggleAdding} style={{ width: '100%' }}>
                  {adding ? tr('点击地图放置「{kind}」…（再点取消）', { kind: tr(NOTE_KINDS[addKind].label) }) : tr('＋ 添加{kind}标记', { kind: tr(NOTE_KINDS[addKind].label) })}
                </Button>
              </div>

              <section className="map-layers">
                <h2>{tr('已保存的标记')} <small className="mono">{dmz.notes.length}</small></h2>
                {dmz.notes.length > 0 ? (
                  <ul className="saved-notes">
                    {dmz.notes.map(note => {
                      const kind = NOTE_KINDS[note.kind ?? 'note'];
                      return (
                        <li key={note.id}>
                          <Button variant="plain" className="saved-note-go" onClick={() => {
                            mapRef.current?.flyTo(toLatLng(note.x, note.y), 3.5, { duration: 0.5 });
                            setSelection({ kind: 'note', note });
                          }}>
                            <b style={{ color: kind.color }}>{kind.glyph}</b>
                            <span>{note.text}</span>
                            <small className="mono">{gridOf(note.x, note.y)}</small>
                          </Button>
                          <Button variant="ghost" size="sm" className="icon" aria-label={tr('删除标记')} onClick={() => set(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== note.id) }))}>✕</Button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="note">{tr('还没有个人标记。选好类型后点上方按钮，再点击地图任意位置即可记录。')}</p>
                )}
              </section>

              {fixCount > 0 && (
                <div className="map-fixes">
                  <span className="note">{tr('你修正了 {n} 个位置', { n: fixCount })}</span>
                  <Button size="sm" onClick={exportFixes}>{tr('导出修正')}</Button>
                </div>
              )}
            </>
          )}
        </div>
        </>}
      </aside>

      <div className="map-stage">
        {!panelOpen && (
          <Button className="map-open" onClick={() => setPanelOpen(true)}>
            {tr('☰ 图层与工具')}
          </Button>
        )}

        {activePlan && !selection && !placing && !adding && <div className="map-quick">
          <Button variant="plain" onClick={()=>openLoot('')}>{tr('找物资')}</Button>
          <Button variant="plain" onClick={()=>{setDockTab('routes');setPanelOpen(true)}}>{tr(activePlan.label)}</Button>
          {activePlanPoints[0] && <Button variant="plain" className="route-start" onClick={()=>openStep(activePlanPoints[0]!)}>
            {tr('首站网格')}　{activePlanPoints[0].grid} →
          </Button>}
        </div>}
        {!activePlan && !panelOpen && !selection && !placing && <div className="map-quick">
          <Button variant="plain" onClick={()=>openLoot('')}>{tr('找物资')}</Button>
          <Button variant="plain" onClick={()=>{setDockTab('routes');setPanelOpen(true)}}>{tr('推荐线路')}</Button>
          <Button variant="plain" aria-pressed={focusLayer==='held'} onClick={()=>toggleFocus('held')} disabled={!heldCount && focusLayer!=='held'}>{tr('持有钥匙')} · {heldCount}</Button>
          <Button variant="plain" aria-pressed={focusLayer==='exfils'} onClick={()=>toggleFocus('exfils')}>{tr('撤离点')}</Button>
          <Button variant="plain" aria-pressed={focusLayer==='stars'} onClick={()=>toggleFocus('stars')}>★ {tr('收藏')}</Button>
        </div>}
        <div className="map-telemetry">
          <div className="map-hud mono"><span>{tr('GRID')}</span><b ref={cursor}>—</b></div>
          <div className="map-hud-actions">
            <Button variant="plain" onClick={() => mapRef.current?.fitBounds(GRID_BOUNDS())} title={tr('查看全图')}>
              {tr('重置视野')}
            </Button>
            <Button variant="plain" className={layers.grid !== false ? 'on' : undefined} onClick={() => toggle('grid')}>
              {tr('网格')}
            </Button>
            <Button variant="plain" className={adding ? 'on' : undefined} onClick={() => { setDockTab('notes'); toggleAdding(); }}>
              {adding ? tr('取消标记') : tr('＋ 标记')}
            </Button>
          </div>
        </div>

        {placing && <div className="map-fixing">{tr(placing === 'start' ? '点击地图设置出生点' : '点击地图添加途经点')}
          <Button size="sm" onClick={() => {setPlacing(null);setPanelOpen(true);}}>{tr('取消')}</Button></div>}
        {fixing && (
          <div className="map-fixing" role="status">
            <span>{tr('点击地图上「{name}」的实际位置', { name: fixing.label })}</span>
            <Button variant="ghost" size="sm" onClick={() => setFixing(null)}>{tr('取消')}</Button>
          </div>
        )}
        {adding && !fixing && (
          <div className="map-fixing" role="status">
            <span>{tr('点击地图放置「{kind}」标记（按 Esc 取消）', { kind: tr(NOTE_KINDS[addKind].label) })}</span>
            <Button variant="ghost" size="sm" onClick={() => setAdding(false)}>{tr('取消')}</Button>
          </div>
        )}
        {tilesFailed && <div className="map-warning">{tr('官方底图加载失败（可能是网络问题），标点仍可使用。')}</div>}
        {lootGuide!==null && <LootGuide initial={lootGuide} close={()=>openLoot(null)}/>}
        <div ref={host} className="map-canvas" />
        {stack.length>0 && <Modal title={tr('附近标记')} overlay="map-stack-overlay" className="map-stack" onClose={()=>setStack([])}>
          <div className="spread"><strong>{tr('附近标记')} · {stack.length}</strong>
            <Button size="sm" onClick={()=>setStack([])}>{tr('关闭')}</Button></div>
          {stack.map((marker,i)=>{
            const {lat,lng} = marker.getLatLng();
            return <Button key={i} variant="ghost" onClick={()=>{
              setStack([]);
              const map = mapRef.current;
              if (!map) return;
              const z = map.getMaxZoom();
              map.setView(inspectorCenter(map,{x:lng,y:lat},z),z,{animate:false});
              marker.fire('click');
            }}><GridTag square={gridOf(lng,lat)} />{marker.options.title}</Button>;
          })}
        </Modal>}
        {selection && chainMapOnly && selection.kind === 'key' && (() => {
          const steps = selection.key.pickups ?? [];
          const step = steps[Math.min(keyStep, Math.max(0, steps.length - 1))];
          if (!step) return null;
          return (
            <div className="map-chain-hud" role="region" aria-label={tr('解谜步骤')}>
              <div className="map-chain-hud-text">
                <strong>{tr(selection.key.name)}</strong>
                <span className="mono">{tr('步骤 {cur}/{total}', { cur: keyStep + 1, total: steps.length })}</span>
                <span>{tr(step.title)}</span>
              </div>
              <div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                <Button size="sm" variant="ghost" disabled={keyStep <= 0} onClick={() => focusKeyStep(keyStep - 1)}>‹</Button>
                <Button size="sm" variant="ghost" disabled={keyStep >= steps.length - 1} onClick={() => focusKeyStep(keyStep + 1)}>›</Button>
                <Button size="sm" variant="primary" onClick={() => { setKeyTab('steps'); setChainMapOnly(false); }}>{tr('展开详情')}</Button>
                <Button size="sm" variant="ghost" onClick={() => { setChainMapOnly(false); setSelection(null); if (params.size) setParams(activePlan ? { route: activePlan.id } : {}, { replace: true }); }} aria-label={tr('退出连线')}>✕</Button>
              </div>
            </div>
          );
        })()}
        {selection && !chainMapOnly && renderInspector(selection, () => { setChainMapOnly(false); setSelection(null); })}
        {photoBox && <Lightbox box={photoBox} onClose={() => setPhotoBox(null)} />}
      </div>
    </div>
  );

  function groupToggle(ids: string[]) {
    const allOn = ids.every(id => layers[id] !== false);
    return <Button variant="plain" className="map-group-toggle" onClick={() => setLayers(ids, !allOn)}>{tr(allOn ? '全不选' : '全选')}</Button>;
  }

  function exportFixes() {
    const text = JSON.stringify({ site: location.host, exported: new Date().toISOString(), fixes: dmz.fixes }, null, 1);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    downloadBlob(new Blob([text], { type: 'application/json' }), `hajin-pin-fixes-${today()}.json`);
  }

  function fixRow(pin: string, label: string, source: string) {
    const fixed = dmz.fixes[pin];
    return (
      <div className="fix-row">
        {source && <p className="note">{tr(source)}</p>}
        {fixed && <p className="note" style={{ color: 'var(--accent)' }}>{tr('正在显示你的修正位置（{square}）。', { square: gridOf(fixed.x, fixed.y) })}</p>}
        <div className="row">
          <Button size="sm" onClick={() => { setFixing({ id: pin, label }); setSelection(null); }}>{tr(fixed ? '重新修正' : '位置不对？修正位置')}</Button>
          {fixed && <Button variant="ghost" size="sm" onClick={() => set(prev => { const fixes = { ...prev.fixes }; delete fixes[pin]; return { ...prev, fixes }; })}>{tr('恢复默认')}</Button>}
        </div>
      </div>
    );
  }

  function renderInspector(selection: Selection, onClose: () => void) {
    const body = (() => {
      if (selection.kind === 'loot') {
        const {item,index} = selection;
        return <>
          <LootDetails item={item} index={index} close={closeMobile}/>
          <div className="row">
            <Button size="sm" onClick={()=>openLoot(item.id)}>{tr('物资图鉴')}</Button>
            <Button size="sm" disabled={stops.length>=26} onClick={()=>{const {x,y}=item.spots[index]!;appendStop({x,y});}}>{tr('加入本局规划')}</Button>
          </div>
        </>;
      }
      if (selection.kind === 'marker') {
        const { marker } = selection;
        const meta = categoryOf(marker);
        const square = gridOf(marker.x, marker.y);
        const landmark = landmarkFor(marker.id);
        const nearby = LOOT.flatMap(item=>{
          const index = item.spots.findIndex(s=>s.area.toLowerCase()===marker.name.toLowerCase());
          return index<0 ? [] : [{item,index}];
        });
        const threat = landmark && MAJOR_POIS.flatMap(p=>p.threats).find(a=>a.name===marker.name);
        const detail = OFFICIAL_MAP.details[String(marker.id)];
        const poi = MAJOR_POIS.find(p => p.marker === marker.name || p.name === marker.name);
        const keys = KEYS.filter(k => landmark ? landmark.doors.includes(k.id) : poi ? k.poi === poi.slug || keyDoors(k).some(d => doorArea(k,d.index) === poi.slug) : k.grid === square);
        const bosses = BOSSES.filter(b => landmark ? b.id===landmark.officer : (poi && b.poi === poi.slug) || b.grid === square);
        const missions = STORY_MISSIONS.filter(m => poi && m.poi === poi.slug);
        return (
          <>
            <div className="note">{tr(t(meta.name))} · <GridTag square={square} /></div>
            <h2>{t(marker.name)}</h2>
            {threat && <ThreatTag level={threat.level}/>}
            <Button size="sm" disabled={stops.length >= 26} onClick={() => appendStop(marker)}>{tr('加入本局规划')}</Button>
            {nearby.length>0 && <div className="nearby-loot">
              <strong>{tr('推荐搜寻物资')}</strong>
              <div className="row">{nearby.map(({item,index})=>
                <Button key={item.id} variant="plain" className="craft-mat" onClick={()=>locate({loot:item.id,spot:String(index)})}>
                  <img src={materialImage(item.name)} alt="" loading="lazy" width="24" height="24"/>{nameFor(lang,item.zh,item.name)}
                </Button>)}</div>
            </div>}
            {lang !== 'en' && TERMS[marker.name]?.own && <span className="note">{tr('（本站译名）')}</span>}
            {detail?.images[0] && <img key={detail.images[0].src} src={detail.images[0].thumb ?? detail.images[0].src} alt={detail.images[0].alt} loading="lazy" onError={event => { event.currentTarget.hidden = true; }} />}
            {poi && (
              <>
                <p className="dim">{tr(poi.summary)}</p>
                <div className="inspector-threats">{poi.threats.map(area => <div key={area.name} className="spread"><span>{t(area.name)}</span><ThreatTag level={area.level} /></div>)}</div>
              </>
            )}
            {!poi && detail?.paragraphs.length ? <p className="dim">{detail.paragraphs.join(' ')}</p> : null}
            {missions.length > 0 && <Related title={tr('剧情任务')}>{missions.map(m => <li key={m.id}><Link to={'/dmz/missions#'+m.id}>{tr(m.name)}</Link>{dmz.missions[m.id]?.done && ' ✓'}</li>)}</Related>}
            {bosses.length > 0 && <Related title={tr('军官')}>{bosses.map(b => <li key={b.id}><Link to={'/dmz/bosses?target='+b.id}>{nameFor(lang, b.zh, b.name)}</Link> <span className="note">{tr(b.place)}</span></li>)}</Related>}
            {keys.length > 0 && <Related title={tr('钥匙门（{n}）', { n: keys.length })}>{keys.map(k => <li key={k.id}><Link to={'/dmz/keys?item='+k.id}>{tr(k.name)}</Link> <span className="note">{k.grid ?? ''} {dmz.keys[k.id] === 'have' ? `· ${tr('已获得')}` : dmz.keys[k.id] === 'used' ? `· ${tr('已开过')}` : ''}</span></li>)}</Related>}
            <div className="row" style={{ marginTop: 6 }}>{landmark ? <>
                <span className="note">{tr(landmark.basis === 'community' ? '社区地图标注，位置仅供参考。'
                  : landmark.basis === 'crosscheck' ? '根据社区点位和官方底图估算。'
                  : landmark.basis === 'terrain' ? '根据官方攻略与底图估算。' : '补充地标，位置按附近钥匙门估算。')}</span>
                <SourceLinks ids={landmarkSources[landmark.basis]}/>
              </>
              : <><ConfidenceBadge level="official" /><span className="note">{tr('位置为官方标点')}</span></>}</div>
          </>
        );
      }
      if (selection.kind === 'key') {
        const doors = keyDoors(selection.key, dmz.fixes);
        const door = doors.find(d => d.pin === selection.pin);
        if (!door) return null;
        const key = door.item;
        const status = dmz.keys[key.id];
        const steps = key.pickups ?? [];
        const activeStep = steps[Math.min(keyStep, Math.max(0, steps.length - 1))];
        const stepKeyIds = new Set(steps.map(s => s.keyId).filter(Boolean));
        const extraRelated = (key.related ?? []).filter(rel => !rel.id || !stepKeyIds.has(rel.id));
        const cycleKeyStatus = () => set(prev => {
          const keys = { ...prev.keys };
          const next = !keys[key.id] ? 'have' : keys[key.id] === 'have' ? 'used' : undefined;
          if (next) keys[key.id] = next; else delete keys[key.id];
          const keyStock = { ...prev.keyStock }; delete keyStock[key.id];
          const uses = { ...prev.uses }; delete uses[key.id];
          return { ...prev, keys, keyStock, uses };
        });
        return (
          <>
            <div className="note row">
              <GridTag square={key.grid} />
              {key.rarity && <span className="key-rarity" data-rarity={key.rarity}>{tr(KEY_RARITY_LABELS[key.rarity])}</span>}
              {key.verified && <span className="key-verified">{tr('实测核实')}</span>}
              <ConfidenceBadge level={key.confidence} />
            </div>
            <h2 title={key.name}>{tr(key.name)}</h2>
            <div className="row">
              <Button size="sm" variant={status === 'have' ? 'primary' : 'default'} onClick={cycleKeyStatus}>
                {tr(!status ? '标记已获得' : status === 'have' ? '标记已开过' : '清除状态')}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => set(prev => toggleFavorite(prev,key.id))}>{dmz.favorites.includes(key.id) ? '★' : '☆'} {tr('收藏')}</Button>
              <Button size="sm" variant="ghost" disabled={stops.length >= 26} onClick={() => appendStop(door)}>{tr('加入规划')}</Button>
            </div>
            {steps.length > 0 && (
              <div className="key-tabs" role="tablist" aria-label={tr('钥匙详情视图')}>
                <button type="button" role="tab" aria-selected={keyTab === 'info'} onClick={() => setKeyTab('info')}>
                  {tr('门位信息')}
                </button>
                <button type="button" role="tab" aria-selected={keyTab === 'steps'} onClick={() => setKeyTab('steps')}>
                  {tr('解谜步骤')} · {steps.length}
                </button>
              </div>
            )}
            {keyTab === 'steps' && activeStep ? (
              <div className="key-walkthrough">
                <div className="key-modal-steps-side">
                  <div className="key-step-list">
                    {steps.map((s, i) => (
                      <button
                        key={s.photo + i}
                        type="button"
                        className="key-step-row"
                        aria-current={i === keyStep ? 'step' : undefined}
                        onClick={() => focusKeyStep(i)}
                      >
                        <span className="key-step-num">{i + 1}</span>
                        <span className="key-step-label">{tr(s.title)}</span>
                        {s.grid && <GridTag square={s.grid} />}
                      </button>
                    ))}
                  </div>
                  {keyChainSteps.some(s => s.point) && (
                    <Button size="sm" variant="default" onClick={() => setChainMapOnly(true)}>
                      {tr('在地图上查看连线')} →
                    </Button>
                  )}
                </div>
                <article className="key-pickup-card">
                  <button
                    type="button"
                    className="key-pickup-img-btn"
                    onClick={() => setPhotoBox({ src: activeStep.photo, caption: tr(activeStep.title), credit: activeStep.grid ? `${activeStep.grid} · ${tr(activeStep.tag)}` : tr(activeStep.tag) })}
                    aria-label={tr('放大查看图片')}
                  >
                    <img src={activeStep.photo} alt={tr(activeStep.title)} />
                    <span className="key-pickup-zoom">{tr('点击放大')}</span>
                  </button>
                  <div className="key-pickup-body">
                    <div className="key-pickup-head">
                      <span className="key-related-tag">{tr(activeStep.tag)}</span>
                      {activeStep.grid && <GridTag square={activeStep.grid} />}
                      {((activeStep.keyId && activeStep.keyId !== key.id) || activeStep.markerId !== undefined) && (
                        <button
                          type="button"
                          className="key-pickup-loc"
                          onClick={() => {
                            if (activeStep.keyId) locate({ key: activeStep.keyId });
                            else if (activeStep.markerId !== undefined) locate({ marker: String(activeStep.markerId) });
                          }}
                        >
                          {tr('打开此点')} ↗
                        </button>
                      )}
                      <span className="key-step-nav">
                        <button type="button" disabled={keyStep <= 0} onClick={() => focusKeyStep(keyStep - 1)}>‹</button>
                        <button type="button" disabled={keyStep >= steps.length - 1} onClick={() => focusKeyStep(keyStep + 1)}>›</button>
                      </span>
                    </div>
                    <strong>{tr(activeStep.title)}</strong>
                    <p>{tr(activeStep.detail)}</p>
                  </div>
                </article>
              </div>
            ) : (
              <>
                <div className="key-modal-overview">
                  <div className="key-modal-media">
                    {key.media?.photo && (
                      <button
                        type="button"
                        className="key-photo-btn"
                        onClick={() => setPhotoBox({ src: key.media!.photo!, caption: tr(key.media!.caption ?? key.name), credit: tr('钥匙门实拍') })}
                        aria-label={tr('放大查看图片')}
                      >
                        <img key={key.media.photo} className="key-inspector-image" src={key.media.photo} alt={tr(key.media.caption ?? '钥匙门实拍')} onError={event => { event.currentTarget.hidden = true; }} />
                      </button>
                    )}
                    <div className="row">
                      <Button asChild size="sm"><a href={biliDoor(key)} target="_blank" rel="noopener noreferrer">{biliLabel(key, tr)} ↗</a></Button>
                      <Button asChild variant="ghost" size="sm"><a href={keyVideo(key)} target="_blank" rel="noopener noreferrer">{keyVideoLabel(key, tr)} ↗</a></Button>
                      {(key.media?.guide || key.catalog) && <Button asChild variant="ghost" size="sm"><a href={key.media?.guide ?? key.catalog} target="_blank" rel="noopener noreferrer">{tr('攻略来源')} ↗</a></Button>}
                    </div>
                  </div>
                  <div className="key-modal-meta">
                    {status === 'have' && <p className="note">{tr('持有数量')} · {dmz.keyStock[key.id] ?? 1}
                      {dmz.uses[key.id] !== undefined && <> · {tr('剩余次数')} {dmz.uses[key.id]}</>}</p>}
                    {doors.length > 1 && <div className="row">{doors.map(d => (
                      <Button key={d.pin} size="sm" variant={d === door ? 'default' : 'ghost'} aria-pressed={d === door} onClick={() => locate({ key:key.id, door:String(d.index) })}>
                        {d.item.grid} · {d.index + 1}
                      </Button>
                    ))}</div>}
                    <div className="dim"><strong>{tr(key.room)}</strong> · {tr(key.place)}</div>
                    {key.obtain && <p className="note">{tr('获取：{text}', { text: tr(key.obtain) })}</p>}
                    {key.contents && <p className="note">{tr('见过：{items}', { items: tr(key.contents) })}</p>}
                    {key.note && <p className="note" style={{ color: 'var(--amber)' }}>{tr(key.note)}</p>}
                    {steps.length > 0 && (
                      <button type="button" className="key-chain-cta" onClick={() => setKeyTab('steps')}>
                        <span>{tr('查看 {n} 步解谜实拍', { n: steps.length })}</span>
                        <span>→</span>
                      </button>
                    )}
                    {extraRelated.length > 0 && (
                      <div className="key-rel-chips">
                        {extraRelated.map((rel, idx) => {
                          const relKey = rel.id ? KEYS.find(k => k.id === rel.id) : undefined;
                          const relMarker = rel.markerId !== undefined ? markerById(rel.markerId) : undefined;
                          const title = relKey ? tr(relKey.name) : relMarker ? t(relMarker.name) : tr(rel.title ?? '');
                          const sq = relKey?.grid ?? (relMarker ? gridOf(relMarker.x, relMarker.y) : rel.grid);
                          return (
                            <button
                              key={rel.id ?? rel.markerId ?? idx}
                              type="button"
                              className="key-rel-chip"
                              title={tr(rel.note)}
                              onClick={() => {
                                if (relKey) locate({ key: relKey.id });
                                else if (relMarker) locate({ marker: String(relMarker.id) });
                              }}
                            >
                              <small>{tr(rel.tag)}</small>
                              <span>{title}</span>
                              {sq && <GridTag square={sq} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                {(() => {
                  const nearby = doorsOnMap.filter(d => d.key.id !== key.id && gridDistance(door,d) < .22);
                  return nearby.length > 0 && <Disclosure title={<>{tr('附近钥匙门')} · {nearby.length}</>}>
                    {nearby.map(d => <Button variant="ghost" size="sm" key={d.pin} onClick={() => locate({key:d.key.id,door:String(d.index)})}>{tr(d.item.room)} · {d.item.grid}</Button>)}
                  </Disclosure>;
                })()}
                {selection.pin && fixRow(selection.pin, tr(key.name), dmz.fixes[door.pin] ? '' : door.approx ? '大致位置，请结合门口描述确认。' : '社区门位，楼层和门牌请对照攻略。')}
              </>
            )}
          </>
        );
      }
      if (selection.kind === 'safe') {
        const { safe } = selection;
        return (
          <>
            <div className="note">{tr('保险箱 ·')} <GridTag square={safe.grid} /></div>
            <h2 title={safe.name}>{tr(safe.name)}</h2>
            <Button size="sm" disabled={!safePosition(safe) || stops.length >= 26} onClick={() => appendStop(safePosition(safe)!)}>{tr('加入本局规划')}</Button>
            <p>{tr(safe.hint)}</p>
            <p className="note">{tr('图标锚定在对应建筑/据点位置，具体室内方位请看上方提示。')}</p>
            {'key' in safe && <Button size="sm" onClick={() => locate({key:safe.key})}>{tr('查看对应钥匙门')}</Button>}
            <div className="row"><ConfidenceBadge level="reported" /><a href={SAFE_GUIDE} target="_blank" rel="noopener noreferrer">DMZ Map ↗</a></div>
          </>
        );
      }
      if (selection.kind === 'tank-region') {
        return (
          <>
            <div className="note">{tr('指挥官 ·')} <ConfidenceBadge level="reported" /></div>
            <h2>{tr('主战坦克巡逻区域')}</h2>
            <p>{t(selection.marker.name)}</p>
            <p className="note">{tr('此处只标示社区观察的巡逻区域，不是固定刷新点或实时位置。')}</p>
            <a href={TANK_GUIDE} target="_blank" rel="noopener noreferrer">DMZ Map ↗</a>
          </>
        );
      }
      if (selection.kind === 'boss') {
        const { boss } = selection;
        return (
          <>
            <div className="note">{tr(boss.kind === 'commander' ? '指挥官 ·' : '军官 ·')} <GridTag square={boss.grid} /></div>
            <h2>{nameFor(lang, boss.zh, boss.name)}</h2>
            <p className="dim">{tr(boss.place)}</p>
            {boss.desc && <p className="dim">{tr(boss.desc)}</p>}
            {boss.key && <p className="note">{tr('专属钥匙：')}{tr(boss.key)}</p>}
            {boss.note && <p className="note" style={{ color: 'var(--amber)' }}>{tr(boss.note)}</p>}
            <SourceLinks ids={boss.sources} />
            <div className="row"><ConfidenceBadge level={boss.confidence} /><Button asChild size="sm"><Link to={'/dmz/bosses?target='+boss.id}>{tr('击杀记录')}</Link></Button></div>
          </>
        );
      }
      if (selection.kind === 'mission') {
        const { mission } = selection;
        return (
          <>
            <div className="note">{tr('剧情任务')} · {tr('第 {n} 梯队', { n: mission.tier })} · <ThreatTag level={mission.threat} /></div>
            <h2 title={mission.name}><Link to={'/dmz/missions#'+mission.id}>{tr(mission.name)} →</Link></h2>
            <p className="dim">{tr(mission.place)}</p>
            <Link to={'/dmz/keys?poi=' + mission.poi}>{tr('查看区域钥匙')} ›</Link>
            <ul className="list">{mission.rewards.map(r => <li key={r}>{tr(r)}</li>)}</ul>
            <div className="row">
              <FilterSwitch label={tr('已完成')} checked={Boolean(dmz.missions[mission.id]?.done)} onChange={() => set(prev => ({ ...prev, missions: { ...prev.missions, [mission.id]: { ...prev.missions[mission.id], done: !prev.missions[mission.id]?.done } } }))} />
              <ConfidenceBadge level={mission.confidence} />
            </div>
          </>
        );
      }
      if (selection.kind === 'exfil') {
        const landing = dmz.fixes['exfil:' + selection.exfil.id] ?? selection.exfil;
        return (
          <>
            <div className="note">{tr('撤离点 ·')} <GridTag square={gridOf(landing.x, landing.y)} /></div>
            <h2>{exfilName(selection.exfil, t, t('Exfil'), lang === 'en')}</h2>
            <Button size="sm" disabled={stops.length >= 26} onClick={() => appendStop(landing)}>{tr('加入本局规划')}</Button>
            {selection.exfil.seen && <p className="note" style={{ color: 'var(--green)' }}>{tr(selection.exfil.seen)}</p>}
            <p className="dim">{tr('此位置为社区记录，本局是否开放以战术地图为准。')}{selection.exfil.approx && tr('此标记表示大致区域。')}{selection.exfil.final && tr('社区标注为最终撤离点。')}</p>
            <ul className="list">{EXFIL_RULES.map(rule => <li key={rule}>{tr(rule)}</li>)}</ul>
            <div className="row"><ConfidenceBadge level="reported" /><SourceLinks ids={EXFIL_SOURCES} /><span className="note mono">{HAJIN_EXFILS_CHECKED}</span></div>
            {fixRow(`exfil:${selection.exfil.id}`, exfilName(selection.exfil, t, t('Exfil'), lang === 'en'), '')}
          </>
        );
      }
      const note = dmz.notes.find(n=>n.id===selection.note.id) ?? selection.note;
      const kind = NOTE_KINDS[note.kind ?? 'note'];
      return (
        <>
          <div className="note">{tr('我的标记 ·')} <span style={{ color: kind.color }}>{kind.glyph} {tr(kind.label)}</span> · <GridTag square={gridOf(note.x, note.y)} /></div>
          <NoteKinds value={note.kind ?? 'note'} onChange={k => {
            set(prev => ({ ...prev, notes: prev.notes.map(n => n.id === note.id ? { ...n, kind:k } : n) }));
          }}/>
          <NoteField key={note.id} label={tr('备注')} initialText={note.text} save={text => {
            set(prev => ({ ...prev, notes: prev.notes.map(n => n.id === note.id ? { ...n, text } : n) }));
          }}/>
          <div className="row">
            <Button variant="danger" size="sm" onClick={() => { set(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== note.id) })); onClose(); }}>{tr('删除标记')}</Button>
            <span className="note">{tr('只保存在本浏览器')}</span>
          </div>
        </>
      );
    })();
    const close = () => {
      onClose();
      if (params.size) setParams(activePlan ? { route: activePlan.id } : {}, { replace: true });
    };
    const wide = selection.kind === 'key';
    return (
      <div className="map-inspector-backdrop" onClick={close}>
        <aside className={`map-inspector${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" key={currentStop} onClick={e => e.stopPropagation()}>
          {activePlan && currentStop >= 0 &&
            <nav className="stop-nav" aria-label={tr(activePlan.label)}>
              <Button variant="plain" disabled={!currentStop} onClick={()=>openStep(activePlanPoints[currentStop-1]!)}>‹ {tr('上一站')}</Button>
              <b>{currentStop+1} / {activePlanPoints.length}</b>
              <Button variant="plain" disabled={currentStop+1===activePlanPoints.length} onClick={()=>openStep(activePlanPoints[currentStop+1]!)}>{tr('下一站')} ›</Button>
            </nav>}
          <Button size="sm" className="icon map-inspector-close" onClick={close} aria-label={tr('关闭')}>✕</Button>
          {body}
        </aside>
      </div>
    );
  }
}

function Related({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="inspector-related">
      <div className="note">{title}</div>
      <ul className="list">{children}</ul>
    </div>
  );
}

function NoteKinds({value, onChange}: { value: NoteKind; onChange: (kind:NoteKind) => void }) {
  const tr = useT();
  return <ChoiceGroup<NoteKind> className="map-add-kinds" label={tr('标记类型')} value={value} onChange={onChange}
    options={(Object.keys(NOTE_KINDS) as NoteKind[]).map(kind => ({
      value:kind, style:{ '--c': NOTE_KINDS[kind].color } as React.CSSProperties,
      content:<><b>{NOTE_KINDS[kind].glyph}</b>{tr(NOTE_KINDS[kind].label)}</>,
    }))}/>;
}
