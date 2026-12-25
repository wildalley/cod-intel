import { LayerToggle } from '../../components/ui/layer-toggle';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { Button } from '../../components/ui/button';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../../styles/map.css';
import { SearchBox } from '../../components/Search';
import { SourceLinks } from '../../components/Badges';
import { X01_LAYERS, X01_PINS, X01_PIN_HINTS, X01_PLACE_NAMES, type X01Floor, type X01Layer, type X01Pin } from '../../data/dmz/x01-map';
import { BOSSES } from '../../data/dmz/bosses';
import { bindKeyPreview } from './keyPreview';
import { officialIcon } from '../../data/dmz/map';
import { useLang } from '../../lib/lang';
import { nameFor, useT } from '../../lib/i18n';
import { MapSwitcher } from './MapSwitcher';
import { officialPin, OVERLAY_GLYPHS, tacticalIcon } from './mapIcons';

const frame = L.latLngBounds([150, 115], [862, 905]);
const imageBounds = L.latLngBounds([0, 0], [1000, 1000]);
const point = (pin: X01Pin) => L.latLng(1000 - pin.y, pin.x);
const EXFIL_ART = officialIcon('dmz_exfil');
const FLOOR_LABELS: Record<X01Floor, string> = { 1: '1 层 · 深层金库', 2: '2 层 · 货运区' };
const LAYERS = Object.keys(X01_LAYERS) as X01Layer[];
const DEFAULT_VISIBLE: X01Layer[] = ['areas', 'exits', 'rooms', 'services', 'connections', 'threats', 'safes', 'commanders'];
const LAYER_SHORT: Partial<Record<X01Layer, string>> = {
  exits: '撤离点位',
  services: '打印与编码',
  connections: '楼梯与通道',
  supplies: '战利品设施',
};

const GLYPHS: Record<X01Layer, string> = {
  areas: '',
  exits: OVERLAY_GLYPHS.exits,
  rooms: OVERLAY_GLYPHS.keys,
  services: OVERLAY_GLYPHS.services,
  connections: OVERLAY_GLYPHS.connections,
  threats: OVERLAY_GLYPHS.bosses,
  safes: OVERLAY_GLYPHS.safes,
  commanders: OVERLAY_GLYPHS.commanders,
  supplies: OVERLAY_GLYPHS.supplies,
  spawns: OVERLAY_GLYPHS.spawns,
};

function areaIcon(name: string) {
  const label = document.createElement('span');
  label.textContent = name;
  return L.divIcon({ className: 'x01-area-icon', html: label, iconSize: [0, 0] });
}

export default function X01Map() {
  const tr = useT();
  const { lang } = useLang();
  const [params, setParams] = useSearchParams();
  const pinId = params.get('pin');
  const active = X01_PINS.find(pin => pin.id === pinId);
  const floor: X01Floor = active?.floor ?? (params.get('floor') === '2' ? 2 : 1);
  const [panelOpen, setPanelOpen] = useState(() => window.matchMedia('(min-width: 861px)').matches);
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);
  const target = BOSSES.find(b => b.zone === 'x01' && b.id === params.get('target'));
  const [visible, setVisible] = useState<Set<X01Layer>>(() => new Set(DEFAULT_VISIBLE));
  const mapHost = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const openPin = (pin: X01Pin) => {
    setParams({ floor: String(pin.floor), pin: pin.id }, { replace: true });
  };
  const nameOf = (pin: X01Pin) => (X01_PLACE_NAMES[pin.name] ? tr(X01_PLACE_NAMES[pin.name]!) : tr(pin.name));

  useEffect(() => {
    if (!mapHost.current) return;
    const map = L.map(mapHost.current, {
      crs: L.CRS.Simple, minZoom: -3, maxZoom: 3, zoomSnap: 0.25, zoomDelta: 0.5,
      zoomControl: false, attributionControl: false, maxBounds: imageBounds.pad(0.25), maxBoundsViscosity: 0.8,
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.fitBounds(frame, { padding: [12, 15] });
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    setFailed(false);
    const floorMap = L.imageOverlay(`/img/x01/floor-${floor}.webp`, imageBounds, { alt: `X01 — Level ${floor}` });
    floorMap.on('error', () => setFailed(true)).addTo(map);
    return () => { floorMap.remove(); };
  }, [floor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = L.layerGroup().addTo(map);
    for (const pin of X01_PINS) {
      if (pin.floor !== floor || (!visible.has(pin.layer) && pin.id !== pinId)) continue;
      const name = nameOf(pin);
      const selected = pin.id === pinId ? 'x01-selected' : '';
      const icon = pin.layer === 'areas'
        ? areaIcon(name)
        : pin.layer === 'exits' && EXFIL_ART
          ? officialPin(EXFIL_ART, 25, selected)
          : tacticalIcon(GLYPHS[pin.layer], X01_LAYERS[pin.layer].color, 25, selected);
      const title = pin.grid ? `${name} · ${pin.grid}` : name;
      const marker = L.marker(point(pin), { icon, title, riseOnHover: true, zIndexOffset: pin.id === pinId ? 1000 : pin.layer === 'rooms' ? 500 : 0 })
        .on('click', () => openPin(pin));
      if (pin.media) bindKeyPreview(marker, map, {
        name, grid: pin.grid, place: FLOOR_LABELS[pin.floor], media: pin.media,
      }, tr, false);
      marker.addTo(markers);
    }
    return () => { markers.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floor, visible, pinId, tr]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !active) return;
    map.setView(point(active), Math.max(map.getZoom(), active.media ? 2 : 0.5));
  }, [active]);

  useEffect(() => {
    const timer = window.setTimeout(() => mapRef.current?.invalidateSize({ pan: false }), 200);
    return () => window.clearTimeout(timer);
  }, [panelOpen]);

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return [];
    return X01_PINS.filter(pin => [pin.name, nameOf(pin), pin.grid, X01_PLACE_NAMES[pin.name], X01_LAYERS[pin.layer].label]
      .some(value => value?.toLowerCase().includes(search)));
  }, [query, tr]);

  const toggleLayer = (layer: X01Layer) => {
    setVisible(prev => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer); else next.add(layer);
      return next;
    });
  };

  return (
    <div className={`map-page${panelOpen ? '' : ' collapsed'}`}>
      <aside className="map-panel" aria-label={tr('图层与搜索')}>
        <div className="map-dock-top">
          <div className="map-dock-bar">
            <MapSwitcher />
            <Button size="sm" className="icon" onClick={() => setPanelOpen(false)} aria-label={tr('收起面板')}>‹</Button>
          </div>
          <ChoiceGroup className="x01-floors" label={tr('楼层')} value={String(floor)}
            onChange={value => setParams({ floor:value }, { replace:true })}
            options={['1','2'].map(value => ({
              value, className:'x01-floor-btn'+(Number(value)===floor?' active':''),
              content:<><span className="mono">{value}F</span><small>{tr(value === '1' ? '深层金库' : '货运区')}</small></>,
            }))}/>
          <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索房间、设施或网格')} />
          {query.trim() && (
            <ul className="map-results">
              {results.slice(0, 16).map(pin => (
                <li key={pin.id}>
                  <Button variant="plain" onClick={() => {
                    openPin(pin);
                    setQuery('');
                    if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
                  }}>
                    <span>{nameOf(pin)}</span>
                    <small>{pin.floor}F {pin.grid}</small>
                  </Button>
                </li>
              ))}
              {results.length === 0 && <li className="note" style={{ padding: '8px 10px' }}>{tr('没有找到 X01 点位。')}</li>}
            </ul>
          )}
        </div>

        <div className="map-dock-body">
          <div className="map-presets" role="group" aria-label={tr('快捷预设')}>
            <Button variant="plain" className="map-preset-btn" onClick={() => setVisible(new Set(DEFAULT_VISIBLE))}>{tr('默认')}</Button>
            <Button variant="plain" className="map-preset-btn" onClick={() => setVisible(new Set(LAYERS))}>{tr('全部显示')}</Button>
            <Button variant="plain" className="map-preset-btn" onClick={() => setVisible(new Set(['areas']))}>{tr('清空')}</Button>
          </div>

          <section className="map-layers">
            <h2>{tr('图层')}</h2>
            <div className="map-layer-grid">
              {LAYERS.map(layer => {
                const on = visible.has(layer);
                const count = X01_PINS.filter(pin => pin.floor === floor && pin.layer === layer).length;
                return (
                  <LayerToggle key={layer} active={on} title={tr(X01_LAYERS[layer].label)} onToggle={() => toggleLayer(layer)}>
                    <i style={{ color: X01_LAYERS[layer].color }}>
                      {layer === 'areas' ? <span className="layer-chip-glyph">Aa</span>
                        : layer === 'exits' && EXFIL_ART ? <img src={EXFIL_ART} alt="" />
                        : <span className="map-layer-svg" dangerouslySetInnerHTML={{ __html: GLYPHS[layer] }} />}
                    </i>
                    <span>{tr(LAYER_SHORT[layer] ?? X01_LAYERS[layer].label)}</span>
                    <small>{count}</small>
                  </LayerToggle>
                );
              })}
            </div>
          </section>

          <section className="map-layers">
            <h2>{tr('军官与指挥官')}</h2>
            <div className="field-targets">
              {BOSSES.filter(b => b.zone === 'x01').map(b => (
                <Button size="sm" key={b.id} onClick={() => {
                  setParams({ floor: String(floor), target: b.id }, { replace: true });
                  if (window.matchMedia('(max-width: 860px)').matches) setPanelOpen(false);
                }}>{nameFor(lang, b.zh, b.name)}</Button>
              ))}
            </div>
          </section>

          <p className="note map-dock-foot">{tr('点位为社区参考。钥匙房和深层金库内部的实际位置请对照房号。')}</p>
          <SourceLinks ids={['codexX01Map', 'dmzmapX01Map', 'codcentralMap']} />
        </div>
      </aside>

      <div className="map-stage x01-stage">
        {!panelOpen && <Button className="map-open" onClick={() => setPanelOpen(true)}>{tr('☰ 图层与工具')}</Button>}
        <div className="map-telemetry">
          <div className="map-hud mono"><span>X01</span><b>{floor}F</b></div>
          <div className="map-hud-actions">
            <Button variant="plain" onClick={() => setParams({ floor: floor === 1 ? '2' : '1' }, { replace: true })}>{tr('切换楼层')}</Button>
            <Button variant="plain" onClick={() => mapRef.current?.fitBounds(frame, { padding: [12, 15] })}>{tr('重置视野')}</Button>
          </div>
        </div>
        {failed && <p className="map-warning" role="status">{tr('X01 底图加载失败，仍可查看参考点位。')}</p>}
        <div ref={mapHost} className="map-canvas" aria-label={tr(FLOOR_LABELS[floor])} />
        {target && (
          <div className="map-inspector-backdrop" onClick={() => setParams({ floor: String(floor) }, { replace: true })}>
            <aside className="map-inspector" role="dialog" aria-modal="true" aria-label={nameFor(lang, target.zh, target.name)} onClick={e => e.stopPropagation()}>
              <Button size="sm" className="icon map-inspector-close" onClick={() => setParams({ floor: String(floor) }, { replace: true })} aria-label={tr('关闭')}>✕</Button>
              <div className="note">{tr(target.kind === 'commander' ? '指挥官 ·' : '军官 ·')} X01</div>
              <h2>{nameFor(lang, target.zh, target.name)}</h2>
              <p>{tr(target.place)}</p>
              <p className="dim">{tr(target.desc)}</p>
              <p className="note">{tr('刷新与巡逻点不保证，请以本局为准。')}</p>
              <div className="row"><Button asChild size="sm"><Link to={'/dmz/bosses?target='+target.id}>{tr('击杀记录')}</Link></Button>
                <SourceLinks ids={target.sources} /></div>
            </aside>
          </div>
        )}
        {active && (
          <div className="map-inspector-backdrop" onClick={() => setParams({ floor: String(floor) }, { replace: true })}>
            <aside className="map-inspector" role="dialog" aria-modal="true" aria-label={nameOf(active)} onClick={e => e.stopPropagation()}>
              <Button size="sm" className="icon map-inspector-close" onClick={() => setParams({ floor: String(floor) }, { replace: true })} aria-label={tr('关闭')}>✕</Button>
              <p className="note mono">{tr(FLOOR_LABELS[active.floor])} {active.grid && `· ${active.grid}`}</p>
              <h2>{nameOf(active)}</h2>
              {active.media && <img className="key-inspector-image" src={active.media.photo} alt={tr('钥匙门实拍')} />}
              <p className="dim">{X01_PIN_HINTS[active.name] ? tr(X01_PIN_HINTS[active.name]!) : tr(X01_LAYERS[active.layer].label)}</p>
              {active.id === 'x01-2-audit-room' && <p className="note">{tr('实测攻略显示门后储藏区有保险箱；图标标的是门，不是箱子。')}</p>}
              {active.kind === 'safes' && <p className="note">{tr('社区快照，房内数量可能随补丁调整。')}</p>}
              {active.kind === 'x01-wheelson' && <p className="note">{tr('刷新与巡逻点不保证，请以本局为准。')}</p>}
              <div className="row">
                {active.media && <>
                  <Button asChild size="sm"><a href={active.media.video} rel="noopener noreferrer" target="_blank">{tr('查看开门路线视频')} ↗</a></Button>
                  <Button asChild variant="ghost" size="sm"><a href={active.media.guide} rel="noopener noreferrer" target="_blank">{tr('钥匙攻略来源')} ↗</a></Button>
                </>}
                {active.kind === 'x01-printers' && <Button asChild size="sm"><Link to="/dmz/crafting?station=x01">{tr('查看 X01 配方')}</Link></Button>}
                <Button asChild size="sm"><Link to="/dmz/missions#x01-orders">{tr('X01 指令')}</Link></Button>
              </div>
              <SourceLinks ids={active.media ? ['codcentralMap'] : ['codexX01Map']} />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
