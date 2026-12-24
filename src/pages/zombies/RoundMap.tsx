import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LocateFixed, BookOpen, Target, Puzzle, Zap, CupSoda, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ZOMBIES_MAPS } from '../../data/zombies/catalog';
import atlas from '../../data/zombies/atlas.json';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';
import { Button } from '../../components/ui/button';
import { FilterMenu } from '../../components/ui/filter-menu';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { SearchBox } from '../../components/Search';
import { NotFound } from '../NotFound';
import { MapDetail } from './MapDetail';
import './round.css';

export type Point = {
  title: string; room: string; anchor: string; kind: string; x: number; y: number;
  area: boolean; landmark?: boolean; hint?: string; series?: string; scope?: string; photos: string[];
};
type Floor = { key: string; name: string; label: string; points: Point[] };
const sheets: Record<string, Floor[]> = atlas;
const types = [['m', '主线彩蛋', Target], ['s', '支线彩蛋', Puzzle], ['w', '奇迹武器零件', Zap], ['p', '饮料机', CupSoda]] as const;
const position = (p: Point): L.LatLngTuple => [100 - p.y, p.x];
const bounds = L.latLngBounds([0, 0], [100, 100]);
const maps = ZOMBIES_MAPS.filter(m => m.game !== 'MW3');

export default function RoundMap() {
  const { slug } = useParams();
  const entry = maps.find(m => m.slug === slug);
  const floors = slug && sheets[slug];
  if (!entry || !floors) return <NotFound />;
  return <Reader key={slug} entry={entry} floors={floors} />;
}

function Reader({ entry, floors }: { entry: typeof maps[number]; floors: Floor[] }) {
  const tr = useT();
  const { lang } = useLang();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const floor = floors.find(f => f.key === params.get('floor')) ?? floors[0]!;
  const plan = '/img/zombies/atlas/atlas-' + floor.key + '.webp';
  const [query, search] = useState('');
  const [hidden, hide] = useState<string[]>([]);
  const view = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const wasSearching = useRef(false);
  const [picked, pick] = useState<Point[]>([]);
  const open = (items: Point[]) => pick([...items].sort((a, b) => Number(!!b.photos.length) - Number(!!a.photos.length)));

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role="dialog"]')) pick([]); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  const guide = '/zombies/' + entry.slug;
  const stepUrl = (p: Point) => guide + (floors.length > 1 ? '?floor=' + floor.key : '') + '#' + p.anchor;
  const points = useMemo(
    () => floor.points.filter(p => !hidden.includes(p.kind)
      && [p.title, p.room, p.series, tr(p.title), p.hint && tr(p.hint)].join(' ').toLowerCase().includes(query.toLowerCase().trim())),
    [floor, hidden, query, tr],
  );

  useEffect(() => {
    const el = view.current!;
    const m = L.map(el, { crs: L.CRS.Simple, minZoom: 0, maxZoom: 8, zoomSnap: 0.1, attributionControl: false, maxBounds: bounds.pad(0.5) });
    map.current = m;
    L.imageOverlay(plan, bounds).addTo(m);
    m.fitBounds(bounds);
    m.on('click', () => pick([]));
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(el);
    return () => { observer.disconnect(); m.remove(); map.current = null; };
  }, [floor, plan]);

  useEffect(() => {
    const m = map.current!;
    if (query && points.length) {
      const matches = L.latLngBounds(points.map(position));
      m.fitBounds(matches, { maxZoom: 5, padding: [32, 32], animate: false });
    } else if (!query && wasSearching.current) {
      m.fitBounds(bounds, { animate: false });
    }
    wasSearching.current = !!query;
    const pins = L.layerGroup().addTo(m);
    pick([]);
    function draw() {
      pins.clearLayers();
      const groups: Point[][] = [];
      for (const point of points) {
        const pixel = m.latLngToLayerPoint(position(point));
        const group = groups.find(g => pixel.distanceTo(m.latLngToLayerPoint(position(g[0]!))) < 27);
        if (group) group.push(point);
        else groups.push([point]);
      }
      for (const group of groups) {
        const p = group[0]!;
        const kinds = [...new Set(group.map(x => x.kind))];
        const icon = L.divIcon({
          className: 'round-icon',
          iconSize: [26, 26],
          html: '<span data-kind="' + p.kind + '" class="' + (p.landmark ? 'landmark' : p.area ? 'area' : '') + '">' + (group.length > 1 ? group.length : points.indexOf(p) + 1) + '</span>'
            + (group.length > 1 ? '<b>' + kinds.map(k => '<i data-kind="' + k + '"></i>').join('') + '</b>' : ''),
        });
        const label = group.map(q => tr(q.title)).join(' / ');
        L.marker(position(p), { icon, title: label, alt: label }).addTo(pins).on('click', () => {
          open(group);
          m.panTo(position(p));
        });
      }
    }
    draw();
    m.on('zoomend', draw);
    return () => { m.off('zoomend', draw); pins.remove(); };
  }, [points, tr, query]);

  useEffect(() => {
    const m = map.current!;
    function highlight() {
      const positions = picked.map(p => m.latLngToLayerPoint(position(p)));
      m.eachLayer(layer => {
        if (!(layer instanceof L.Marker)) return;
        const xy = m.latLngToLayerPoint(layer.getLatLng());
        layer.getElement()?.classList.toggle('is-picked', positions.some(pt => pt.distanceTo(xy) < 27));
      });
    }
    highlight();
    m.on('zoomend', highlight);
    return () => { m.off('zoomend', highlight); };
  }, [picked, floor]);

  function locate(p: Point) {
    open([p]);
    map.current?.setView(position(p), Math.max(4.7, map.current.getZoom()));
    if (window.innerWidth < 761) view.current?.scrollIntoView({ block: 'center' });
  }

  const ordinals = new Map<Point, number>();
  const counts = new Map<string, number>();
  for (const p of points) {
    if (!p.series) continue;
    const n = (counts.get(p.series) ?? 0) + 1;
    counts.set(p.series, n);
    ordinals.set(p, n);
  }

  const mapOptions = maps.map(m => [m.slug, `${m.game} · ${lang === 'en' ? m.title : m.docTitle}`] as const);
  const floorOptions = floors.map(f => [f.key, `${lang === 'en' ? f.name : tr(f.label)} · ${f.points.length}`] as const);

  const rows = (list: Point[]) => list.map(p => (
    <div className="round-row" key={floor.points.indexOf(p)} data-kind={p.kind} data-picked={picked.includes(p)}>
      <Button variant="plain" title={tr('定位')} aria-label={tr('定位') + ' ' + p.title} onClick={() => locate(p)}>
        {points.indexOf(p) + 1}
      </Button>
      <Button variant="plain" className="pin-locate" onClick={() => locate(p)}>
        <strong>{tr(p.title)}</strong>
        <small>
          {p.series && <em>{tr('同组位置')} {ordinals.get(p)} · </em>}
          {p.landmark ? tr('参照地标') + ' · ' : p.area ? tr('区域') + ' · ' : ''}
          {p.room}
        </small>
      </Button>
      <Link to={stepUrl(p)} aria-label={tr('攻略') + ' ' + p.title}><ArrowUpRight size={16} aria-hidden /></Link>
    </div>
  ));

  return (
    <section className="round">
      <header>
        <Button asChild variant="ghost">
          <Link to={'/zombies?game=' + entry.game + '&map=' + entry.slug}>
            <ArrowLeft size={15} aria-hidden />
            {entry.game}
          </Link>
        </Button>
        <FilterMenu
          label={tr('全部地图')}
          value={entry.slug}
          options={mapOptions}
          onChange={next => navigate('/zombies/' + next + '/map')}
        />
        {floors.length > 1 && (
          <FilterMenu
            label={tr('地图图层')}
            value={floor.key}
            options={floorOptions}
            onChange={next => { setParams({ floor: next }); search(''); hide([]); }}
          />
        )}
        <Button asChild variant="outline" className="round-guide-link">
          <Link to={guide + (floors.length > 1 ? '?floor=' + floor.key : '')}>
            <BookOpen size={15} aria-hidden />
            {tr('图文攻略')}
          </Link>
        </Button>
      </header>
      <div className="round-grid">
        <div className="round-board">
          <div ref={view} className="round-tile" />
          <Button variant="secondary" size="sm" className="round-fit" onClick={() => { pick([]); map.current?.fitBounds(bounds); }}>
            <LocateFixed size={15} aria-hidden />
            {tr('全图')}
          </Button>
          {picked.length > 0 && (
            <MapDetail
              key={floor.key + '-' + picked.map(p => floor.points.indexOf(p)).join('-')}
              file={entry.file}
              plan={plan}
              group={picked}
              visible={points}
              locate={locate}
              url={stepUrl}
              close={() => pick([])}
            />
          )}
        </div>
        <aside>
          <div className="round-filters">
            {types.map(([key, label, Icon]) => {
              const count = floor.points.filter(p => p.kind === key).length;
              return (
                <Button
                  key={key}
                  variant="plain"
                  data-kind={key}
                  disabled={!count}
                  aria-pressed={!hidden.includes(key)}
                  onClick={() => hide(old => old.includes(key) ? old.filter(k => k !== key) : [...old, key])}
                >
                  <Icon size={15} aria-hidden />
                  <span>{tr(label)}</span>
                  <b>{count}</b>
                </Button>
              );
            })}
          </div>
          <SearchBox placeholder={tr('搜索当前图层的点位或房间')} value={query} onChange={search} />
          <small>{tr('虚线为区域，方框为参照地标，色条表示多个目标。')}</small>
          <div className="round-list">
            {rows(points)}
            {!points.length && <FilterEmpty message={tr('重置筛选')} reset={() => { hide([]); search(''); }} />}
          </div>
        </aside>
      </div>
      <small className="muted">© Activision / <a href={'https://www.codzombiesguides.com/maps/' + entry.slug}>COD Zombies Guides ↗</a> · <a href={'https://margwa.net/' + entry.slug.replace(/^the-/, '') + '.html'}>Margwa ↗</a></small>
    </section>
  );
}
