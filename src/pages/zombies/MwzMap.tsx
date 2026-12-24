import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, LocateFixed } from 'lucide-react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';
import { Button } from '../../components/ui/button';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { regions, locations, layers, pinGuide, defaults, type Region } from '../../data/zombies/mwz';
import './mwz.css';

const bounds = L.latLngBounds([0, 0], [1000, 1000]);

function Board({ region, visible, en }: { region: Region; visible: string; en: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    const node = host.current!;
    const m = L.map(node, {
      crs: L.CRS.Simple,
      minZoom: -3,
      maxZoom: 3,
      zoomSnap: 0.25,
      maxBounds: bounds.pad(0.4),
      attributionControl: false,
    });
    map.current = m;
    L.imageOverlay('/img/zombies/mwz/' + region + '.webp', bounds).addTo(m);
    m.fitBounds(bounds);
    let width = node.clientWidth;
    const observer = new ResizeObserver(() => {
      m.invalidateSize();
      if (width !== node.clientWidth) {
        width = node.clientWidth;
        m.fitBounds(bounds, { animate: false });
      }
    });
    observer.observe(node);
    return () => { observer.disconnect(); m.remove(); };
  }, [region]);

  useEffect(() => {
    const group = L.layerGroup().addTo(map.current!);
    for (const key of visible.split(',')) {
      const points = locations[region][key];
      if (!points) continue;
      const layer = layers[key]!;
      points.forEach(([x, y, note], i) => {
        const label = layer[en ? 1 : 0] + ' ' + (i + 1) + (note ? ' · ' + note : '');
        const icon = L.divIcon({
          className: 'mwz-pin',
          iconSize: [26, 26],
          html: '<b style="background:' + layer[2] + '">' + (key === 'rift' ? note?.split(' ')[0] : i + 1) + '</b>',
        });
        const popup = document.createElement('strong');
        popup.textContent = label;
        const link = document.createElement('a');
        link.href = pinGuide(region, key, i);
        link.textContent = en ? 'Guide →' : '攻略';
        popup.append(document.createElement('br'), link);
        L.marker([1000 - 10 * y, 10 * x], { icon, title: label, alt: label, riseOnHover: true })
          .bindPopup(popup)
          .addTo(group);
      });
    }
    return () => { group.remove(); };
  }, [region, visible, en]);

  return (
    <div className="mwz-board">
      <div ref={host} className="mwz-canvas" />
      <Button variant="secondary" size="sm" className="mwz-fit" onClick={() => map.current?.fitBounds(bounds)}>
        <LocateFixed size={15} aria-hidden />
        {en ? 'Fit map' : '全图'}
      </Button>
    </div>
  );
}

export default function MwzMap() {
  const [params, setParams] = useSearchParams();
  const en = useLang().lang === 'en';
  const tr = useT();
  const region = regions.find(([id]) => params.get('zone') === id)?.[0] ?? 'mwz';
  const available = Object.keys(layers).filter(id => locations[region][id]);
  const requested = params.get('layers');
  const selected = requested === null ? defaults(region) : available.filter(id => requested.split(',').includes(id));
  const show = (ids: string[]) => setParams({ zone: region, layers: ids.join(',') }, { replace: true });
  const season = regions.findIndex(([id]) => id === region);

  return (
    <section className="mwz">
      <Button asChild variant="ghost" size="sm">
        <Link to="/zombies?game=MW3">
          <ArrowLeft size={15} aria-hidden />
          MW3 · {tr('全部攻略')}
        </Link>
      </Button>
      <h1>{tr('MW3 僵尸地图')}</h1>
      <ChoiceGroup
        className="tabs mwz-regions"
        label={tr('MW3 僵尸地图')}
        value={region}
        onChange={next => setParams({ zone: next })}
        options={regions.map(([id, zh, title]) => ({
          value: id,
          className: 'tab',
          content: en ? title : zh,
        }))}
      />
      <div className="mwz-layout">
        <Board region={region} visible={selected.join(',')} en={en} />
        <aside>
          <div className="spread">
            <b>{tr('地图图层')}</b>
            <Button variant="outline" size="sm" onClick={() => show(selected.length ? [] : defaults(region))}>
              {tr(selected.length ? '清空图层' : '恢复默认')}
            </Button>
          </div>
          <p>{tr('标记含随机候选点，以本局为准。点击编号查看名称。')}</p>
          <div className="mwz-layers">
            {available.map(id => {
              const active = selected.includes(id);
              const layer = layers[id]!;
              return (
                <Button
                  key={id}
                  variant="secondary"
                  size="sm"
                  aria-pressed={active}
                  onClick={() => show(active ? selected.filter(x => x !== id) : [...selected, id])}
                >
                  <i style={{ background: layer[2] }} />
                  <span>{layer[en ? 1 : 0]}</span>
                  <small className="mono">{locations[region][id]!.length}</small>
                </Button>
              );
            })}
          </div>
          <Link to={season ? '/zombies/mwz-rifts#stage-' + (season + 1) : '/zombies/mwz-secrets'}>
            {tr('查看彩蛋攻略')} →
          </Link>
        </aside>
      </div>
      <p className="muted">© Activision · <a href="https://margwa.net/mwz.html" target="_blank" rel="noreferrer">MargwaNetwork ↗</a></p>
    </section>
  );
}
