import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge, GridTag, SourceLinks } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { BOSSES, BOSS_RULES, type Boss } from '../../data/dmz/bosses';
import { KEYS } from '../../data/dmz/keys';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Bosses() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const bump = (id: string, field: 'kills' | 'tags', delta: number) => set(prev => {
    const current = prev.bosses[id] ?? { kills: 0, tags: 0 };
    return { ...prev, bosses: { ...prev.bosses, [id]: { ...current, [field]: Math.max(0, current[field] + delta) } } };
  });

  const card = (boss: Boss) => {
    const record = dmz.bosses[boss.id] ?? { kills: 0, tags: 0 };
    const keyId = boss.key ? KEYS.find(k => k.name === boss.key)?.id : undefined;
    return (
      <article key={boss.id} className="panel" style={record.kills ? { borderColor: 'rgba(200,230,90,.4)' } : undefined}>
        <div className="spread">
          <div>
            <h3 style={{ fontSize: 17 }}>{boss.name} {boss.zh && lang !== 'en' && <span className="dim" style={{ fontWeight: 500, fontSize: 14 }}>{boss.zh}</span>}</h3>
            <div className="note">{boss.poi || boss.grid ? <Link to={`/dmz/map?${boss.kind === 'lieutenant' && boss.grid ? `boss=${boss.id}` : `focus=${boss.poi}`}`}>{tr(boss.place)}</Link> : tr(boss.place)}</div>
          </div>
          <GridTag square={boss.grid} />
        </div>
        {boss.desc && <p className="dim" style={{ marginTop: 10, fontSize: 13.5 }}>{tr(boss.desc)}</p>}
        {boss.key && <p className="note" style={{ marginTop: 6 }}>{tr('专属钥匙：')}<Link to={keyId ? `/dmz/map?key=${keyId}` : '/dmz/keys'}>{boss.key}</Link></p>}
        {boss.note && <p className="note" style={{ marginTop: 6, color: 'var(--amber)' }}>{tr(boss.note)}</p>}
        <div className="spread" style={{ marginTop: 12, flexWrap: 'wrap' }}>
          <div className="row" style={{ gap: 6 }}>
            <span className="note">{tr('击杀')}</span>
            <button className="btn small icon" type="button" aria-label={tr('{name} 击杀减一', { name: boss.name })} onClick={() => bump(boss.id, 'kills', -1)}>−</button>
            <b className="mono" style={{ minWidth: 22, textAlign: 'center' }}>{record.kills}</b>
            <button className="btn small icon" type="button" aria-label={tr('{name} 击杀加一', { name: boss.name })} onClick={() => bump(boss.id, 'kills', 1)}>＋</button>
            {boss.kind === 'lieutenant' && (
              <>
                <span className="note" style={{ marginLeft: 8 }}>{tr('带出兵牌箱')}</span>
                <button className="btn small icon" type="button" aria-label={tr('{name} 兵牌箱减一', { name: boss.name })} onClick={() => bump(boss.id, 'tags', -1)}>−</button>
                <b className="mono" style={{ minWidth: 22, textAlign: 'center' }}>{record.tags}</b>
                <button className="btn small icon" type="button" aria-label={tr('{name} 兵牌箱加一', { name: boss.name })} onClick={() => bump(boss.id, 'tags', 1)}>＋</button>
              </>
            )}
          </div>
          <span className="row" style={{ gap: 6 }}><ConfidenceBadge level={boss.confidence} /><SourceLinks ids={boss.sources} /></span>
        </div>
      </article>
    );
  };

  return (
    <>
      <PageHead eyebrow="DMZ · Boss Board" title={tr('军官与指挥官')}>
        {tr('指挥官三种来自官方介绍；军官名单和刷新点来自社区 Boss 指南的交叉对照，官方故事与社区说法不一致的标为“来源冲突”。')}
      </PageHead>
      <div className="callout info"><ul className="list" style={{ paddingLeft: 16 }}>{BOSS_RULES.map(rule => <li key={rule}>{tr(rule)}</li>)}</ul></div>
      <SectionTitle meta="Commanders">{tr('指挥官')}</SectionTitle>
      <div className="grid grid-3">{BOSSES.filter(b => b.kind === 'commander').map(card)}</div>
      <SectionTitle meta="Lieutenants">{tr('军官')}</SectionTitle>
      <div className="grid grid-2">{BOSSES.filter(b => b.kind === 'lieutenant').map(card)}</div>
    </>
  );
}
