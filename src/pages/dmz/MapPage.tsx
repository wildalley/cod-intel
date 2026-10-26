import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../../styles/map.css';
import { ConfidenceBadge, GridTag, ThreatTag } from '../../components/Badges';
import { SearchBox } from '../../components/Search';
import { useDmz } from '../../data/dmz/useDmz';
import {
  CATEGORIES, GRID, GRID_LETTERS, GROUP_LABELS, MAJOR_POIS, OFFICIAL_MAP,
  categoryOf, cellCenter, gridOf, officialIcon, officialMarker, type LayerGroup, type OfficialMarker,
} from '../../data/dmz/map';
import { TERMS } from '../../data/dmz/terms';
import { EXFIL_RULES, EXFIL_SOURCES, EXFILS, exfilName, type Exfil } from '../../data/dmz/exfils';
import { SourceLinks } from '../../components/Badges';
import { downloadBlob, today } from '../../lib/storage';
import { useLang } from '../../lib/lang';
import { KEYS, type DmzKey } from '../../data/dmz/keys';
import { BOSSES, type Boss } from '../../data/dmz/bosses';
import { STORY_MISSIONS, type StoryMission } from '../../data/dmz/missions';
import type { MapNote, NoteKind } from '../../data/dmz/state';
import { nameFor, translate, useT } from '../../lib/i18n';
import { toHant } from '../../lib/hant';

const SIZE = OFFICIAL_MAP.size;
// Self-hosted tiles (npm run map:download -- --tiles); a missing tile falls back
// to the official CDN. VITE_MAP_TILES overrides the template at build time.
const TILES = import.meta.env.VITE_MAP_TILES || '/tiles/{z}/{x}/{y}.webp';
const MAX_ZOOM = OFFICIAL_MAP.maxZoom;
const toLatLng = (x: number, y: number) => L.latLng(y, x);

// Overlay layers we add on top of the official categories.
const OVERLAYS = {
  keys: { zh: '钥匙门（社区标注）', color: '#e3a840' },
  bosses: { zh: '军官（社区网格）', color: '#e0564c' },
  missions: { zh: '剧情任务', color: '#6cc4c8' },
  exfils: { zh: '撤离点（社区标注）', color: '#73c08f' },
  notes: { zh: '我的标记', color: '#f26a2e' },
  grid: { zh: '网格线', color: '#74716a' },
} as const;
type OverlayId = keyof typeof OVERLAYS;

type Selection =
  | { kind: 'marker'; marker: OfficialMarker }
  | { kind: 'key'; key: DmzKey; pin?: string; approx?: boolean }
  | { kind: 'boss'; boss: Boss }
  | { kind: 'mission'; mission: StoryMission }
  | { kind: 'note'; note: MapNote }
  | { kind: 'exfil'; exfil: Exfil };

// Personal markers: what the pin means decides its glyph and colour.
const NOTE_KINDS: Record<NoteKind, { label: string; glyph: string; color: string; hint: string }> = {
  note: { label: '备注', glyph: '✎', color: '#f26a2e', hint: '例如：这里有 Rare 背包刷新' },
  exfil: { label: '撤离点', glyph: '↑', color: '#73c08f', hint: '例如：屋顶撤离点，常有人蹲' },
  loot: { label: '物资', glyph: '$', color: '#e3a840', hint: '例如：军械库柜子，常出武器手册' },
  danger: { label: '危险', glyph: '!', color: '#e0564c', hint: '例如：狙击点 / 机器狗巡逻' },
};

const DEFAULT_ON: Record<string, boolean> = {
  poiLabel: true, poiLabelSecondary: true, fortress: true, dmz_compound: true, dmz_lieutenantHunt: true,
  dmz_uavTower: false, dmz_ammoCache: false, dmz_gasStation: false, dmz_marineGasStation: false,
  dmz_fireStation: false, dmz_policeStation: false, dmz_clinic: false,
  keys: false, bosses: true, missions: true, exfils: true, notes: true, grid: true,
};

const layerKey = (marker: OfficialMarker) => (marker.category.startsWith('dmz_fortress') ? 'fortress' : marker.category);

// Spread several pins that share one grid square so they stay clickable.
function spread<T>(items: T[], square: (item: T) => string | undefined) {
  const seen: Record<string, number> = {};
  return items.flatMap(item => {
    const sq = square(item);
    const center = sq ? cellCenter(sq) : null;
    if (!sq || !center) return [];
    const n = (seen[sq] = (seen[sq] ?? 0) + 1) - 1;
    const angle = n * 2.4;
    const radius = n === 0 ? 0 : 38 + n * 10;
    return [{ item, x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius }];
  });
}

function pinIcon(glyph: string, color: string, extra = '') {
  return L.divIcon({
    className: `hud-pin ${extra}`,
    html: `<span style="--c:${color}">${glyph}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

// The official guide's marker: its icon in a black teardrop whose tip is the
// coordinate (the official map anchors pins at the tip, not the centre).
const TEARDROP = 'M17 1C25.85 1 33 8.15 33 17c0 2.32-1.03 5.1-2.45 7.87-1.44 2.79-3.35 5.7-5.24 8.33-1.89 2.63-3.78 5-5.2 6.7-.7.85-1.3 1.54-1.71 2.02L17 43.5l-1.4-1.58c-.41-.48-1-1.17-1.71-2.02-1.42-1.7-3.31-4.07-5.2-6.7-1.89-2.63-3.8-5.54-5.24-8.33C2.03 22.1 1 19.32 1 17 1 8.15 8.15 1 17 1Z';
function officialPin(src: string, width: number, extra = '') {
  const height = Math.round(width * 45 / 34);
  // Icon fills the round head: 24/34 of the width, 5/34 in from the edge (as the official map).
  const size = Math.round(width * 24 / 34);
  const inset = Math.round(width * 5 / 34);
  return L.divIcon({
    className: `hud-icon ${extra}`,
    html: `<svg viewBox="0 0 34 45" width="${width}" height="${height}" aria-hidden="true"><path d="${TEARDROP}" /></svg><img src="${src}" alt="" draggable="false" style="left:${inset}px;top:${inset}px;width:${size}px;height:${size}px">`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
  });
}

// Our own layers have no official icon: simple line icons (Lucide shapes).
const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const OVERLAY_GLYPHS = {
  keys: svg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3m-3 3 3 3m-6 0 2 2"/>'),
  bosses: svg('<path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20Z"/><path d="M8 20v2h8v-2"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/>'),
  missions: svg('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>'),
  done: svg('<path d="M20 6 9 17l-5-5"/>'),
} as const;
const EXFIL_ICON = officialIcon('dmz_exfil');

function labelIcon(text: string, sub: string, primary: boolean) {
  return L.divIcon({
    className: `hud-label${primary ? ' primary' : ''}`,
    html: `<span>${text}</span>${primary ? `<small>${sub}</small>` : ''}`,
    iconSize: [0, 0],
  });
}

export default function MapPage() {
  const { value: dmz, set } = useDmz();
  const { lang, t } = useLang();
  const tr = useT();
  // The map's click handler is bound once; read the current translator through a ref.
  const trRef = useRef(tr);
  trRef.current = tr;
  const [params, setParams] = useSearchParams();
  const [addKind, setAddKind] = useState<NoteKind>('note');
  const addKindRef = useRef(addKind);
  addKindRef.current = addKind;
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groups = useRef<Record<string, L.LayerGroup>>({});
  const [selection, setSelection] = useState<Selection | null>(null);
  const [cursor, setCursor] = useState('—');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  // Correcting a built-in pin: the next map click moves it (stored per browser).
  const [fixing, setFixing] = useState<{ id: string; label: string } | null>(null);
  const fixingRef = useRef(fixing);
  fixingRef.current = fixing;
  const [panelOpen, setPanelOpen] = useState(() => window.matchMedia('(min-width: 861px)').matches);
  const [tilesFailed, setTilesFailed] = useState(false);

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
    L.control.attribution({ position: 'bottomleft', prefix: '' })
      .addAttribution('Map &amp; markers ©/TM/® 2026 Activision Publishing, Inc. · <a href="https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin" target="_blank" rel="noopener">Official Hajin guide</a>')
      .addTo(map);
    const tiles = L.tileLayer(TILES, { bounds, maxNativeZoom: MAX_ZOOM, minZoom: 0, maxZoom: MAX_ZOOM + 1, tileSize: 256, noWrap: true });
    // Warn only when the base map is truly unreachable, not on a few dropped tiles.
    let failures = 0;
    let loaded = 0;
    tiles.on('tileerror', (event: L.TileErrorEvent) => {
      const tile = event.tile as HTMLImageElement;
      if (!tile.dataset.fallback) {
        tile.dataset.fallback = '1';
        const { x, y, z } = event.coords;
        tile.src = OFFICIAL_MAP.tiles.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));
        return;
      }
      failures += 1;
      if (failures > 6 && loaded === 0) setTilesFailed(true);
    });
    tiles.on('tileload', () => { loaded += 1; setTilesFailed(false); });
    tiles.addTo(map);
    // Frame the Tac-Map grid rather than the whole 4096 canvas.
    map.fitBounds(L.latLngBounds(toLatLng(GRID.originX, GRID.originY), toLatLng(GRID.originX + GRID.cols * GRID.cell, GRID.originY + GRID.rows * GRID.cell)));

    // Declutter labels by zoom: secondary names and English captions appear as you zoom in.
    const syncZoom = () => {
      const z = map.getZoom();
      const el = map.getContainer();
      el.classList.toggle('z-lo', z < 2.5);
      el.classList.toggle('z-mid', z >= 2.5 && z < 3.25);
    };
    map.on('zoomend', syncZoom);
    syncZoom();
    map.on('mousemove', event => setCursor(gridOf(event.latlng.lng, event.latlng.lat)));
    map.on('click', event => {
      const fix = fixingRef.current;
      if (fix) {
        const pos = { x: Math.round(event.latlng.lng), y: Math.round(event.latlng.lat) };
        set(prev => ({ ...prev, fixes: { ...prev.fixes, [fix.id]: pos } }));
        setFixing(null);
        return;
      }
      if (!addingRef.current) return;
      const kind = addKindRef.current;
      const tl = trRef.current;
      const text = window.prompt(tl('{kind}标记内容（{hint}）', { kind: tl(NOTE_KINDS[kind].label), hint: tl(NOTE_KINDS[kind].hint) }), kind === 'exfil' ? tl('撤离点') : '');
      setAdding(false);
      if (text === null) return;
      const note: MapNote = { id: `n${Date.now().toString(36)}`, x: Math.round(event.latlng.lng), y: Math.round(event.latlng.lat), text: (text.trim() || tl(NOTE_KINDS[kind].label)).slice(0, 200), kind };
      set(prev => ({ ...prev, notes: [...prev.notes, note] }));
      setSelection({ kind: 'note', note });
    });
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; groups.current = {}; };
    // set is stable; the map is created exactly once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- (Re)draw markers when data or toggles change ----------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const group of Object.values(groups.current)) group.remove();
    const next: Record<string, L.LayerGroup> = {};
    const group = (id: string) => (next[id] ??= L.layerGroup());

    for (const marker of OFFICIAL_MAP.markers) {
      const meta = categoryOf(marker);
      const id = layerKey(marker);
      const name = t(marker.name);
      const src = officialIcon(marker.category) ?? meta.icon;
      const icon = meta.group === 'poi'
        ? labelIcon(name, lang === 'en' ? '' : marker.name, marker.category === 'poiLabel')
        : src
          ? officialPin(src, meta.group === 'fortress' ? 34 : 28, meta.group === 'fortress' ? 'fortress' : '')
          : pinIcon(meta.glyph, meta.color, meta.group === 'fortress' ? 'fortress' : '');
      L.marker(toLatLng(marker.x, marker.y), { icon, title: lang === 'en' ? name : `${name} ${marker.name}`, riseOnHover: true, keyboard: true })
        .on('click', () => setSelection({ kind: 'marker', marker }))
        .addTo(group(id));
    }

    // Exact doors first; keys known only by place sit around that place's marker
    // (dashed), and only by square at the square's centre.
    const keyPins: { item: DmzKey; x: number; y: number; pin: string; approx: boolean }[] = [];
    for (const item of KEYS) {
      [item.pos, ...(item.alsoAt ?? [])].forEach((p, i) => { if (p) keyPins.push({ item, ...p, pin: i ? `key:${item.id}:${i}` : `key:${item.id}`, approx: false }); });
    }
    const around: Record<string, number> = {};
    for (const item of KEYS.filter(k => !k.pos)) {
      const anchor = item.poi ? officialMarker(MAJOR_POIS.find(p => p.slug === item.poi)?.marker ?? '') : undefined;
      if (anchor) {
        const n = (around[item.poi!] = (around[item.poi!] ?? 0) + 1);
        keyPins.push({ item, x: anchor.x + Math.cos(n * 2.4) * 70, y: anchor.y + Math.sin(n * 2.4) * 70, pin: `key:${item.id}`, approx: true });
      }
    }
    for (const p of spread(KEYS.filter(k => !k.pos && !(k.poi && MAJOR_POIS.some(m => m.slug === k.poi))), key => key.grid)) keyPins.push({ ...p, pin: `key:${p.item.id}`, approx: true });
    for (const { item, x: x0, y: y0, pin, approx } of keyPins) {
      const status = dmz.keys[item.id];
      const fixed = dmz.fixes[pin];
      const { x, y } = fixed ?? { x: x0, y: y0 };
      L.marker(toLatLng(x, y), { icon: pinIcon(OVERLAY_GLYPHS.keys, status ? '#73c08f' : OVERLAYS.keys.color, `overlay${status === 'used' ? ' used' : ''}${approx && !fixed ? ' approx' : ''}${fixed ? ' fixed' : ''}`), title: item.name })
        .on('click', () => setSelection({ kind: 'key', key: item, pin, approx: approx && !fixed }))
        .addTo(group('keys'));
    }
    for (const { item, x, y } of spread(BOSSES.filter(b => b.kind === 'lieutenant'), boss => boss.grid)) {
      L.marker(toLatLng(x, y), { icon: pinIcon(OVERLAY_GLYPHS.bosses, OVERLAYS.bosses.color, 'overlay approx'), title: item.name })
        .on('click', () => setSelection({ kind: 'boss', boss: item }))
        .addTo(group('bosses'));
    }
    for (const mission of STORY_MISSIONS) {
      const poi = MAJOR_POIS.find(p => p.slug === mission.poi);
      const marker = poi && OFFICIAL_MAP.markers.find(m => m.name === poi.marker);
      if (!marker) continue;
      const done = dmz.missions[mission.id]?.done;
      L.marker(toLatLng(marker.x - 150, marker.y - 70), { icon: pinIcon(done ? OVERLAY_GLYPHS.done : `${OVERLAY_GLYPHS.missions}<b>${mission.tier}</b>`, OVERLAYS.missions.color, 'overlay mission'), title: mission.name })
        .on('click', () => setSelection({ kind: 'mission', mission }))
        .addTo(group('missions'));
    }
    for (const exfil of EXFILS) {
      const fixed = dmz.fixes[`exfil:${exfil.id}`];
      const { x, y } = fixed ?? exfil;
      const icon = EXFIL_ICON ? officialPin(EXFIL_ICON, 28, `exfil${fixed ? ' fixed' : ''}`) : pinIcon('↑', OVERLAYS.exfils.color, `overlay exfil${fixed ? ' fixed' : ''}`);
      L.marker(toLatLng(x, y), { icon, title: `${exfilName(exfil, t, t('Exfil'), lang === 'en')} ${gridOf(x, y)}` })
        .on('click', () => setSelection({ kind: 'exfil', exfil }))
        .addTo(group('exfils'));
    }
    for (const note of dmz.notes) {
      const kind = NOTE_KINDS[note.kind ?? 'note'];
      L.marker(toLatLng(note.x, note.y), { icon: pinIcon(kind.glyph, kind.color, 'overlay note'), title: note.text })
        .on('click', () => setSelection({ kind: 'note', note }))
        .addTo(group('notes'));
    }

    const grid = group('grid');
    const { originX, originY, cell, cols, rows } = GRID;
    const lineStyle = { color: '#edeae3', weight: 1, opacity: 0.28, interactive: false } as const;
    for (let c = 0; c <= cols; c += 1) L.polyline([toLatLng(originX + c * cell, originY), toLatLng(originX + c * cell, originY + rows * cell)], lineStyle).addTo(grid);
    for (let r = 0; r <= rows; r += 1) L.polyline([toLatLng(originX, originY + r * cell), toLatLng(originX + cols * cell, originY + r * cell)], lineStyle).addTo(grid);
    for (let c = 0; c < cols; c += 1) {
      L.marker(toLatLng(originX + (c + 0.5) * cell, originY + 22), { icon: L.divIcon({ className: 'hud-grid-label', html: GRID_LETTERS[c]!, iconSize: [0, 0] }), interactive: false }).addTo(grid);
    }
    for (let r = 0; r < rows; r += 1) {
      L.marker(toLatLng(originX + 22, originY + (r + 0.5) * cell), { icon: L.divIcon({ className: 'hud-grid-label', html: String(r + 1), iconSize: [0, 0] }), interactive: false }).addTo(grid);
    }

    for (const [id, layer] of Object.entries(next)) if (layers[id] !== false) layer.addTo(map);
    groups.current = next;
  }, [dmz.keys, dmz.missions, dmz.notes, dmz.fixes, layers, lang, t]);

  // --- Deep links: ?key=<id>, ?boss=<id>, ?focus=<poi slug>, ?marker=<id>, ?grid=G6
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const keyId = params.get('key');
    const bossId = params.get('boss');
    const focus = params.get('focus');
    const markerId = params.get('marker');
    const square = params.get('grid');
    const key = keyId ? KEYS.find(k => k.id === keyId) : undefined;
    const boss = bossId ? BOSSES.find(b => b.id === bossId) : undefined;
    // Linked from the key or boss list: show that layer, then fly to the pin.
    const reveal = (layer: OverlayId) => { if (layers[layer] === false) set(prev => ({ ...prev, layers: { ...prev.layers, [layer]: true } })); };
    if (key) {
      reveal('keys');
      const fixed = dmz.fixes[`key:${key.id}`];
      const poi = key.poi ? officialMarker(MAJOR_POIS.find(p => p.slug === key.poi)?.marker ?? '') : undefined;
      const at = fixed ?? key.pos ?? poi ?? cellCenter(key.grid ?? '');
      if (at) map.flyTo(toLatLng(at.x, at.y), 3.5, { duration: 0.6 });
      setSelection({ kind: 'key', key, pin: `key:${key.id}`, approx: !key.pos && !fixed });
    } else if (boss) {
      reveal('bosses');
      const poi = boss.poi ? officialMarker(MAJOR_POIS.find(p => p.slug === boss.poi)?.marker ?? '') : undefined;
      const at = cellCenter(boss.grid ?? '') ?? poi;
      if (at) map.flyTo(toLatLng(at.x, at.y), 3, { duration: 0.6 });
      setSelection({ kind: 'boss', boss });
    } else if (focus) {
      const poi = MAJOR_POIS.find(p => p.slug === focus);
      const marker = poi && OFFICIAL_MAP.markers.find(m => m.name === poi.marker);
      if (marker) { map.flyTo(toLatLng(marker.x, marker.y), 3, { duration: 0.6 }); setSelection({ kind: 'marker', marker }); }
    } else if (markerId) {
      const marker = OFFICIAL_MAP.markers.find(m => String(m.id) === markerId);
      if (marker) { map.flyTo(toLatLng(marker.x, marker.y), 3.5, { duration: 0.6 }); setSelection({ kind: 'marker', marker }); }
    } else if (square) {
      const center = cellCenter(square);
      if (center) map.flyTo(toLatLng(center.x, center.y), 3, { duration: 0.6 });
    }
    // Only re-run for a new link, not for the layer change it causes.
  }, [params]);

  useEffect(() => { mapRef.current?.getContainer().classList.toggle('adding', adding || Boolean(fixing)); }, [adding, fixing]);
  useEffect(() => {
    if (!fixing) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setFixing(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fixing]);

  // Resize Leaflet when the side panel opens or closes.
  useEffect(() => { const t = window.setTimeout(() => mapRef.current?.invalidateSize(), 220); return () => window.clearTimeout(t); }, [panelOpen]);

  const toggle = (id: string) => set(prev => ({ ...prev, layers: { ...prev.layers, [id]: !({ ...DEFAULT_ON, ...prev.layers }[id] ?? true) } }));
  const setLayers = (ids: string[], on: boolean) => set(prev => ({ ...prev, layers: { ...prev.layers, ...Object.fromEntries(ids.map(id => [id, on])) } }));
  // Every pin layer; grid lines stay as they are when clearing icons.
  const iconLayers = [...Object.keys(CATEGORIES), ...(Object.keys(OVERLAYS) as OverlayId[]).filter(id => id !== 'grid')];

  // Search matches every language (English, Simplified, Traditional) whichever is
  // selected, and each result shows the matched text in the current language.
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hit = (...texts: (string | undefined)[]) => texts.some(text => text && [text, translate(text, 'en'), toHant(text)].some(v => v.toLowerCase().includes(q)));
    const go = (param: string, value: string) => setParams({ [param]: value }, { replace: true });
    const square = /^[a-z]\d$/i.test(q) && cellCenter(q.toUpperCase()) ? q.toUpperCase() : '';
    const grid = square ? [{ id: 'grid', label: `${tr('网格')} ${square}`, sub: tr('跳到这一格'), go: () => go('grid', square) }] : [];
    const markers = OFFICIAL_MAP.markers
      .filter(m => (m.category === 'poiLabel' || m.category === 'poiLabelSecondary' || m.category.startsWith('dmz_fortress'))
        && hit(m.name, TERMS[m.name]?.hans, TERMS[m.name]?.hant))
      .map(m => ({ id: `m${m.id}`, label: t(m.name), sub: lang === 'en' ? tr(m.category.startsWith('dmz_fortress') ? '要塞 ·' : '地点 ·').replace(/ ·$/, '') : `${tr(m.category.startsWith('dmz_fortress') ? '要塞 ·' : '地点 ·')} ${m.name}`, go: () => go('marker', String(m.id)) }));
    const keys = KEYS.filter(k => (k.grid || k.poi) && hit(k.name, k.room, k.place))
      .map(k => ({ id: `k${k.id}`, label: k.name, sub: `${tr('钥匙门 ·')} ${tr(k.room)}${k.grid ? ` · ${k.grid}` : ''}`, go: () => go('key', k.id) }));
    const bosses = BOSSES.filter(b => b.kind === 'lieutenant' && b.grid && hit(b.name, b.zh, b.place))
      .map(b => ({ id: `b${b.id}`, label: nameFor(lang, b.zh, b.name), sub: `${tr('军官 ·')} ${tr(b.place)} · ${b.grid}`, go: () => go('boss', b.id) }));
    return [...grid, ...markers, ...keys, ...bosses].slice(0, 12);
  }, [query, t, tr, lang, setParams]);

  const groupsByLayer = (Object.keys(GROUP_LABELS) as LayerGroup[]).map(g => ({
    group: g,
    items: Object.entries(CATEGORIES).filter(([, meta]) => meta.group === g).map(([id, meta]) => ({
      id, meta, count: OFFICIAL_MAP.markers.filter(m => layerKey(m) === id).length,
    })),
  }));

  return (
    <div className={`map-page${panelOpen ? '' : ' collapsed'}`}>
      <aside className="map-panel" aria-label={tr('图层与搜索')}>
        <div className="map-panel-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 2 }}>Hajin · Tac-Map</div>
            <h1 style={{ fontSize: 20 }}>{tr('交互地图')}</h1>
          </div>
          <button className="btn small icon" type="button" onClick={() => setPanelOpen(false)} aria-label={tr('收起面板')}>‹</button>
        </div>
        <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索地点、钥匙或网格（如 G6）')} />
        {results.length > 0 && (
          <ul className="map-results">
            {results.map(r => <li key={r.id}><button type="button" onClick={() => { r.go(); setQuery(''); }}><span>{r.label}</span><small>{r.sub}</small></button></li>)}
          </ul>
        )}

        <div className="map-layer-bulk" role="group" aria-label={tr('批量显示')}>
          <button className="btn small" type="button" onClick={() => setLayers(iconLayers, false)}>{tr('全部隐藏')}</button>
          <button className="btn small" type="button" onClick={() => setLayers(iconLayers, true)}>{tr('全部显示')}</button>
          <button className="btn small ghost" type="button" onClick={() => set(prev => ({ ...prev, layers: {} }))}>{tr('恢复默认')}</button>
        </div>
        {groupsByLayer.map(({ group, items }) => (
          <section key={group} className="map-layers">
            <h2>
              {tr(GROUP_LABELS[group])}
              {groupToggle(items.map(i => i.id))}
            </h2>
            {items.map(({ id, meta, count }) => (
              <label key={id} className="map-layer">
                <input type="checkbox" checked={layers[id] !== false} onChange={() => toggle(id)} />
                <i style={{ color: meta.color }}>{meta.icon ? <img src={meta.icon} alt="" /> : meta.glyph || 'Aa'}</i>
                <span>{tr(t(meta.name))}</span>
                <small>{count}</small>
              </label>
            ))}
          </section>
        ))}
        <section className="map-layers">
          <h2>{tr('本站图层')}{groupToggle(iconLayers.filter(id => id in OVERLAYS))}</h2>
          {(Object.keys(OVERLAYS) as OverlayId[]).map(id => (
            <label key={id} className="map-layer">
              <input type="checkbox" checked={layers[id] !== false} onChange={() => toggle(id)} />
              <i style={{ color: OVERLAYS[id].color }}>
                {id === 'exfils' && EXFIL_ICON ? <img src={EXFIL_ICON} alt="" />
                  : id === 'keys' || id === 'bosses' || id === 'missions' ? <span className="map-layer-svg" dangerouslySetInnerHTML={{ __html: OVERLAY_GLYPHS[id] }} />
                  : { exfils: '↑', notes: '✎', grid: '#' }[id]}
              </i>
              <span>{tr(OVERLAYS[id].zh)}</span>
              <small>{{ keys: KEYS.filter(k => k.grid).length, bosses: BOSSES.filter(b => b.grid).length, missions: STORY_MISSIONS.length, exfils: EXFILS.length, notes: dmz.notes.length, grid: `${GRID.cols}×${GRID.rows}` }[id]}</small>
            </label>
          ))}
        </section>
        <div className="map-add">
          <div className="map-add-kinds" role="radiogroup" aria-label={tr('标记类型')}>
            {(Object.keys(NOTE_KINDS) as NoteKind[]).map(kind => (
              <button key={kind} type="button" role="radio" aria-checked={addKind === kind} onClick={() => setAddKind(kind)} style={{ '--c': NOTE_KINDS[kind].color } as React.CSSProperties}>
                <b>{NOTE_KINDS[kind].glyph}</b>{tr(NOTE_KINDS[kind].label)}
              </button>
            ))}
          </div>
          <button className={`btn${adding ? ' primary' : ''}`} type="button" onClick={() => setAdding(a => !a)} style={{ width: '100%' }}>
            {adding ? tr('点击地图放置「{kind}」…（再点取消）', { kind: tr(NOTE_KINDS[addKind].label) }) : tr('＋ 添加{kind}标记', { kind: tr(NOTE_KINDS[addKind].label) })}
          </button>
        </div>
        {Object.keys(dmz.fixes).length > 0 && (
          <div className="map-fixes">
            <span className="note">{tr('你修正了 {n} 个位置', { n: Object.keys(dmz.fixes).length })}</span>
            <button className="btn small" type="button" onClick={exportFixes}>{tr('导出修正')}</button>
          </div>
        )}
        <p className="note">{tr('官方标点与底图来自')} <a href={OFFICIAL_MAP.source} target="_blank" rel="noopener noreferrer">{tr('官方 Hajin 地图攻略')}</a>{tr('（{date} 同步）。撤离点和大部分钥匙门是社区标注的精确位置（实线图钉）；虚线图钉只知道所在地点或网格，是大致位置。和游戏里看到的不一致时，点开图钉选“修正位置”。', { date: OFFICIAL_MAP.fetched })}</p>
      </aside>

      <div className="map-stage">
        {!panelOpen && <button className="btn map-open" type="button" onClick={() => setPanelOpen(true)}>{tr('☰ 图层')}</button>}
        <div className="map-hud mono"><span>GRID</span><b>{cursor}</b></div>
        {fixing && (
          <div className="map-fixing" role="status">
            <span>{tr('点击地图上「{name}」的实际位置', { name: fixing.label })}</span>
            <button className="btn small ghost" type="button" onClick={() => setFixing(null)}>{tr('取消')}</button>
          </div>
        )}
        {tilesFailed && <div className="map-warning">{tr('官方底图加载失败（可能是网络问题），标点仍可使用。')}</div>}
        <div ref={host} className="map-canvas" />
        {selection && renderInspector(selection, () => setSelection(null))}
      </div>
    </div>
  );

  // Small "all / none" switch for one layer group (plain render helper).
  function groupToggle(ids: string[]) {
    const allOn = ids.every(id => layers[id] !== false);
    return <button type="button" className="map-group-toggle" onClick={() => setLayers(ids, !allOn)}>{tr(allOn ? '全不选' : '全选')}</button>;
  }

  function exportFixes() {
    const text = JSON.stringify({ site: location.host, exported: new Date().toISOString(), fixes: dmz.fixes }, null, 1);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    downloadBlob(new Blob([text], { type: 'application/json' }), `hajin-pin-fixes-${today()}.json`);
  }

  // The inspector's correction row (a plain render function, like renderInspector).
  function fixRow(pin: string, label: string, source: string) {
    const fixed = dmz.fixes[pin];
    return (
      <div className="fix-row">
        {source && <p className="note">{tr(source)}</p>}
        {fixed && <p className="note" style={{ color: 'var(--accent)' }}>{tr('正在显示你的修正位置（{square}）。', { square: gridOf(fixed.x, fixed.y) })}</p>}
        <div className="row">
          <button className="btn small" type="button" onClick={() => { setFixing({ id: pin, label }); setSelection(null); }}>{tr(fixed ? '重新修正' : '位置不对？修正位置')}</button>
          {fixed && <button className="btn small ghost" type="button" onClick={() => set(prev => { const fixes = { ...prev.fixes }; delete fixes[pin]; return { ...prev, fixes }; })}>{tr('恢复默认')}</button>}
        </div>
      </div>
    );
  }

  // A plain render function (not a component) so the panel is not remounted on every render.
  function renderInspector(selection: Selection, onClose: () => void) {
    const body = (() => {
      if (selection.kind === 'marker') {
        const { marker } = selection;
        const meta = categoryOf(marker);
        const square = gridOf(marker.x, marker.y);
        const detail = OFFICIAL_MAP.details[String(marker.id)];
        const poi = MAJOR_POIS.find(p => p.marker === marker.name || p.name === marker.name);
        const keys = KEYS.filter(k => (poi && k.poi === poi.slug) || (!poi && k.grid === square));
        const bosses = BOSSES.filter(b => (poi && b.poi === poi.slug) || b.grid === square);
        const missions = STORY_MISSIONS.filter(m => poi && m.poi === poi.slug);
        return (
          <>
            <div className="note">{tr(t(meta.name))} · <GridTag square={square} /></div>
            <h2>{t(marker.name)}</h2>
            {lang !== 'en' && <div className="dim">{marker.name}{TERMS[marker.name]?.own && <span className="note"> {tr('· 本站译名')}</span>}</div>}
            {detail?.images[0] && <img src={detail.images[0].thumb ?? detail.images[0].src} alt={detail.images[0].alt} loading="lazy" />}
            {poi && (
              <>
                <p className="dim">{tr(poi.summary)}</p>
                <div className="inspector-threats">{poi.threats.map(area => <div key={area.name} className="spread"><span>{t(area.name)}</span><ThreatTag level={area.level} /></div>)}</div>
              </>
            )}
            {!poi && detail?.paragraphs.length ? <p className="dim">{detail.paragraphs.join(' ')}</p> : null}
            {missions.length > 0 && <Related title={tr('剧情任务')}>{missions.map(m => <li key={m.id}><Link to="/dmz/missions">{m.name}</Link>{dmz.missions[m.id]?.done && ' ✓'}</li>)}</Related>}
            {bosses.length > 0 && <Related title={tr('军官')}>{bosses.map(b => <li key={b.id}><Link to="/dmz/bosses">{b.name}</Link> <span className="note">{tr(b.place)}</span></li>)}</Related>}
            {keys.length > 0 && <Related title={tr('钥匙门（{n}）', { n: keys.length })}>{keys.map(k => <li key={k.id}><Link to="/dmz/keys">{k.name}</Link> <span className="note">{k.grid ?? ''} {dmz.keys[k.id] === 'have' ? `· ${tr('已获得')}` : dmz.keys[k.id] === 'used' ? `· ${tr('已开过')}` : ''}</span></li>)}</Related>}
            <div className="row" style={{ marginTop: 6 }}><ConfidenceBadge level="official" /><span className="note">{tr('位置为官方标点')}</span></div>
          </>
        );
      }
      if (selection.kind === 'key') {
        const { key } = selection;
        const status = dmz.keys[key.id];
        return (
          <>
            <div className="note">{tr('钥匙门 ·')} <GridTag square={key.grid} /></div>
            <h2>{key.name}</h2>
            <div className="dim">{tr(key.room)}</div>
            <p className="dim">{tr(key.place)}</p>
            {key.obtain && <p className="note">{tr('获取：{text}', { text: tr(key.obtain) })}</p>}
            {key.contents && <p className="note">{tr('见过：{items}', { items: tr(key.contents) })}</p>}
            {key.note && <p className="note" style={{ color: 'var(--amber)' }}>{tr(key.note)}</p>}
            <div className="row">
              <ConfidenceBadge level={key.confidence} />
              <button className="btn small" type="button" onClick={() => set(prev => {
                const keys = { ...prev.keys };
                const next = !keys[key.id] ? 'have' : keys[key.id] === 'have' ? 'used' : undefined;
                if (next) keys[key.id] = next; else delete keys[key.id];
                return { ...prev, keys };
              })}>{tr(!status ? '标记已获得' : status === 'have' ? '标记已开过' : '清除状态')}</button>
            </div>
            {selection.pin && fixRow(selection.pin, key.name, key.pos ? '位置取自 DMZ Codex 的标点。' : selection.approx ? '只知道所在地点 / 网格，图钉是大致位置，门的确切位置请看描述。' : '')}
          </>
        );
      }
      if (selection.kind === 'boss') {
        const { boss } = selection;
        return (
          <>
            <div className="note">{tr('军官 ·')} <GridTag square={boss.grid} /></div>
            <h2>{boss.name} {boss.zh && lang !== 'en' && <span className="dim" style={{ fontSize: 14 }}>{boss.zh}</span>}</h2>
            <p className="dim">{tr(boss.place)}</p>
            {boss.desc && <p className="dim">{tr(boss.desc)}</p>}
            {boss.key && <p className="note">{tr('专属钥匙：')}{boss.key}</p>}
            {boss.note && <p className="note" style={{ color: 'var(--amber)' }}>{tr(boss.note)}</p>}
            <div className="row"><ConfidenceBadge level={boss.confidence} /><Link className="btn small" to="/dmz/bosses">{tr('击杀记录')}</Link></div>
          </>
        );
      }
      if (selection.kind === 'mission') {
        const { mission } = selection;
        return (
          <>
            <div className="note">{tr('剧情任务')} · {tr('第 {n} 梯队', { n: mission.tier })} · <ThreatTag level={mission.threat} /></div>
            <h2>{mission.name}</h2>
            <p className="dim">{tr(mission.place)}</p>
            <ul className="list">{mission.rewards.map(r => <li key={r}>{tr(r)}</li>)}</ul>
            <div className="row">
              <label className="check"><input type="checkbox" checked={Boolean(dmz.missions[mission.id]?.done)} onChange={() => set(prev => ({ ...prev, missions: { ...prev.missions, [mission.id]: { ...prev.missions[mission.id], done: !prev.missions[mission.id]?.done } } }))} />{tr('已完成')}</label>
              <ConfidenceBadge level={mission.confidence} />
            </div>
          </>
        );
      }
      if (selection.kind === 'exfil') {
        return (
          <>
            <div className="note">{tr('撤离点 ·')} <GridTag square={gridOf(selection.exfil.x, selection.exfil.y)} /></div>
            <h2>{exfilName(selection.exfil, t, t('Exfil'), lang === 'en')}</h2>
            {selection.exfil.seen && <p className="note" style={{ color: 'var(--green)' }}>{tr(selection.exfil.seen)}</p>}
            <p className="dim">{tr('撤离点池中的一个位置，每局不一定开放。位置取自 DMZ Codex 的地图标点（与官方地图同一坐标系；官方深度解析截图里的两个撤离点与之吻合）。')}{selection.exfil.final && tr('“最终撤离点”是 DMZ Codex 的标注，具体机制以游戏内为准。')}</p>
            <ul className="list">{EXFIL_RULES.map(rule => <li key={rule}>{tr(rule)}</li>)}</ul>
            <div className="row"><ConfidenceBadge level="reported" /><SourceLinks ids={EXFIL_SOURCES} /></div>
            {fixRow(`exfil:${selection.exfil.id}`, exfilName(selection.exfil, t, t('Exfil'), lang === 'en'), '')}
          </>
        );
      }
      const { note } = selection;
      const kind = NOTE_KINDS[note.kind ?? 'note'];
      return (
        <>
          <div className="note">{tr('我的标记 ·')} <span style={{ color: kind.color }}>{kind.glyph} {tr(kind.label)}</span> · <GridTag square={gridOf(note.x, note.y)} /></div>
          <div className="map-add-kinds">
            {(Object.keys(NOTE_KINDS) as NoteKind[]).map(k => (
              <button key={k} type="button" aria-pressed={(note.kind ?? 'note') === k} style={{ '--c': NOTE_KINDS[k].color } as React.CSSProperties}
                onClick={() => { set(prev => ({ ...prev, notes: prev.notes.map(n => (n.id === note.id ? { ...n, kind: k } : n)) })); setSelection({ kind: 'note', note: { ...note, kind: k } }); }}>
                <b>{NOTE_KINDS[k].glyph}</b>{tr(NOTE_KINDS[k].label)}
              </button>
            ))}
          </div>
          <textarea key={note.id} className="input" defaultValue={note.text} maxLength={200} onBlur={event => {
            const text = event.target.value.trim();
            set(prev => ({ ...prev, notes: prev.notes.map(n => (n.id === note.id ? { ...n, text } : n)) }));
          }} />
          <div className="row">
            <button className="btn small danger" type="button" onClick={() => { set(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== note.id) })); onClose(); }}>{tr('删除标记')}</button>
            <span className="note">{tr('只保存在本浏览器')}</span>
          </div>
        </>
      );
    })();
    return (
      <aside className="map-inspector">
        <button className="btn small icon map-inspector-close" type="button" onClick={() => { onClose(); if (params.size) setParams({}, { replace: true }); }} aria-label={tr('关闭')}>✕</button>
        {body}
      </aside>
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
