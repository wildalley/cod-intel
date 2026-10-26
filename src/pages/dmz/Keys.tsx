import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, SourceLinks } from '../../components/Badges';
import { SearchBox } from '../../components/Search';
import { useDmz } from '../../data/dmz/useDmz';
import { KEYS } from '../../data/dmz/keys';
import { MAJOR_POIS } from '../../data/dmz/map';
import type { KeyStatus } from '../../data/dmz/state';
import { CONFIDENCE, type Confidence } from '../../data/sources';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

const STATUS_LABEL: Record<KeyStatus | 'none', string> = { none: '未获得', have: '已获得', used: '已开过' };
const NEXT: Record<KeyStatus | 'none', KeyStatus | undefined> = { none: 'have', have: 'used', used: undefined };

export default function Keys() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { t } = useLang();
  const [query, setQuery] = useState('');
  const [poi, setPoi] = useState('');
  const [confidence, setConfidence] = useState<Confidence | ''>('');
  const [mine, setMine] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KEYS.filter(key => {
      if (poi && key.poi !== poi) return false;
      if (confidence && key.confidence !== confidence) return false;
      if (mine && !dmz.keys[key.id]) return false;
      if (!q) return true;
      return [key.name, key.room, key.place, key.obtain, key.grid].flatMap(field => (field ? [field, tr(field)] : [])).some(field => field.toLowerCase().includes(q));
    });
  }, [query, poi, confidence, mine, dmz.keys, tr]);

  const cycle = (id: string) => set(prev => {
    const keys = { ...prev.keys };
    const next = NEXT[keys[id] ?? 'none'];
    if (next) keys[id] = next; else delete keys[id];
    return { ...prev, keys };
  });

  const poiName = (slug?: string) => MAJOR_POIS.find(p => p.slug === slug);

  return (
    <>
      <PageHead eyebrow="DMZ · Keys" title={tr('钥匙与密室')}>
        {tr('官方只说明了规则：每把钥匙的说明里写着门所在的网格。具体门和刷新点来自社区整理，同一把钥匙在不同站点的网格可能不一样，以游戏内卡面为准。点状态按钮循环切换 未获得 → 已获得 → 已开过。')}
      </PageHead>

      <div className="row" style={{ marginBottom: 14 }}>
        <SearchBox value={query} onChange={setQuery} placeholder={tr('搜索钥匙、房间、地点、网格')} />
        <select className="input" style={{ width: 'auto' }} value={poi} onChange={event => setPoi(event.target.value)} aria-label={tr('按地点筛选')}>
          <option value="">{tr('全部地点')}</option>
          {MAJOR_POIS.map(p => <option key={p.slug} value={p.slug}>{t(p.name)}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} value={confidence} onChange={event => setConfidence(event.target.value as Confidence | '')} aria-label={tr('按可信度筛选')}>
          <option value="">{tr('全部可信度')}</option>
          {(Object.keys(CONFIDENCE) as Confidence[]).filter(c => c !== 'official').map(c => <option key={c} value={c}>{tr(CONFIDENCE[c].label)}</option>)}
        </select>
        <label className="check"><input type="checkbox" checked={mine} onChange={event => setMine(event.target.checked)} />{tr('只看我有的')}</label>
      </div>

      <div className="table-wrap">
        <table className="data stack-sm">
          <thead>
            <tr><th>{tr('钥匙')}</th><th>{tr('网格')}</th><th>{tr('门 / 位置')}</th><th>{tr('获取')}</th><th>{tr('可信度')}</th><th>{tr('状态')}</th></tr>
          </thead>
          <tbody>
            {list.map(key => {
              const status = dmz.keys[key.id] ?? 'none';
              const place = poiName(key.poi);
              return (
                <tr key={key.id}>
                  <td style={{ minWidth: 180 }}>
                    <strong>{key.name}</strong>
                    <div className="note">{tr(key.room)}</div>
                  </td>
                  <td data-label={tr('网格')}>
                    <GridTag square={key.grid} />
                    {(key.grid || key.poi) && <div><Link to={`/dmz/map?key=${key.id}`} className="note">{tr('在地图上看')}</Link></div>}
                  </td>
                  <td data-label={tr('门 / 位置')} style={{ minWidth: 220 }}>
                    {place && <Link to={`/dmz/map?focus=${place.slug}`} className="mono" style={{ fontSize: 12 }}>{t(place.name)}</Link>}
                    <div className="dim">{tr(key.place)}</div>
                    {key.contents && <div className="note">{tr('见过：{items}', { items: tr(key.contents) })}</div>}
                    {key.note && <div className="note" style={{ color: 'var(--amber)' }}>{tr(key.note)}</div>}
                  </td>
                  <td data-label={tr('获取')} style={{ minWidth: 160 }} className="dim">{key.obtain ? tr(key.obtain) : <span className="muted">{tr('未知')}</span>}</td>
                  <td data-label={tr('可信度')}><ConfidenceBadge level={key.confidence} /><div style={{ marginTop: 4 }}><SourceLinks ids={key.sources} /></div></td>
                  <td>
                    <button className={`btn small${status === 'none' ? '' : ' primary'}`} type="button" onClick={() => cycle(key.id)} style={status === 'used' ? { background: 'var(--panel-3)', color: 'var(--accent)', borderColor: 'var(--accent)' } : undefined}>
                      {tr(STATUS_LABEL[status])}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <div className="empty">{tr('没有匹配的钥匙。')}</div>}
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('共 {total} 条，当前显示 {shown} 条。网格说明：字母从西到东、数字从北到南。', { total: KEYS.length, shown: list.length })}</p>
    </>
  );
}
