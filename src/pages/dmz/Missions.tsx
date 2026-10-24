import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge, SourceLinks, ThreatTag } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { ACTIVITIES, MISSION_NOTES, STORY_MISSIONS, TIER_RULES } from '../../data/dmz/missions';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Missions() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const tierDone = (tier: number) => STORY_MISSIONS.filter(m => m.tier === tier).every(m => dmz.missions[m.id]?.done);
  const unlocked = (tier: number) => tier === 1 || (tier === 2 && tierDone(1)) || (tier === 3 && tierDone(1) && tierDone(2));
  const done = STORY_MISSIONS.filter(m => dmz.missions[m.id]?.done).length;

  const toggle = (id: string) => set(prev => ({ ...prev, missions: { ...prev.missions, [id]: { ...prev.missions[id], done: !prev.missions[id]?.done } } }));
  const note = (id: string, text: string) => set(prev => ({ ...prev, missions: { ...prev.missions, [id]: { done: prev.missions[id]?.done ?? false, note: text } } }));

  return (
    <>
      <PageHead eyebrow="DMZ · Story Missions" title={tr('剧情任务与行动')} actions={<span className="badge plain mono">{tr('{done}/{total} 完成', { done, total: STORY_MISSIONS.length })}</span>}>
        {tr('6 个剧情任务分三梯队解锁。完成情况和备注只保存在本浏览器；可靠的分步目标还没公开，所以这里不写步骤。')}
      </PageHead>

      {([1, 2, 3] as const).map(tier => (
        <section key={tier}>
          <SectionTitle meta={tr(TIER_RULES[tier]!)}>{tr('第 {n} 梯队', { n: tier })}{!unlocked(tier) && <span className="badge unknown" style={{ marginLeft: 8 }}>{tr('未解锁')}</span>}</SectionTitle>
          <div className="grid grid-3">
            {STORY_MISSIONS.filter(m => m.tier === tier).map(mission => {
              const state = dmz.missions[mission.id];
              return (
                <article key={mission.id} className="panel" style={state?.done ? { borderColor: 'rgba(200,230,90,.45)' } : undefined}>
                  <div className="spread">
                    <span className="mono muted" style={{ fontSize: 11 }}>T{tier} · <Link to={`/dmz/map?focus=${mission.poi}`}>{tr(mission.place)}</Link></span>
                    <ThreatTag level={mission.threat} />
                  </div>
                  <h3 style={{ margin: '8px 0 10px', fontSize: 17 }}>{mission.name}</h3>
                  <div className="note">{tr('奖励')}</div>
                  <ul className="list" style={{ margin: '4px 0 10px' }}>{mission.rewards.map(r => <li key={r}>{tr(r)}</li>)}</ul>
                  <div className="note">{tr('建议携带：')}<span className="dim">{mission.gear.map(g => tr(g)).join(lang === 'en' ? ', ' : '、')}</span></div>
                  <textarea className="input" style={{ marginTop: 12, minHeight: 56 }} placeholder={tr('我的备注（路线、坑点…）')} value={state?.note ?? ''}
                    onChange={event => note(mission.id, event.target.value)} maxLength={500} />
                  <div className="spread" style={{ marginTop: 10 }}>
                    <label className="check"><input type="checkbox" checked={Boolean(state?.done)} onChange={() => toggle(mission.id)} />{tr('已完成')}</label>
                    <ConfidenceBadge level={mission.confidence} />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <div className="callout" style={{ marginTop: 18 }}>
        <ul className="list" style={{ paddingLeft: 16 }}>{MISSION_NOTES.map(n => <li key={n}>{tr(n)}</li>)}</ul>
        <p style={{ marginTop: 8 }}>{tr('来源：')}<SourceLinks ids={['gamerantMissions']} />{tr('，并与 GamingProMax、DMZTracker 对照。')}</p>
      </div>

      <SectionTitle>{tr('行动类型')}</SectionTitle>
      <div className="grid grid-2">
        {ACTIVITIES.map(activity => (
          <section key={activity.name} className="panel">
            <div className="panel-title"><b>{lang === 'en' ? activity.name : activity.zh}</b>{lang !== 'en' && <span>{activity.name}</span>}</div>
            <p className="dim" style={{ fontSize: 14 }}>{tr(activity.desc)}</p>
          </section>
        ))}
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('行动类型来自官方 Hajin 深度介绍。')}<ConfidenceBadge level="official" /></p>
    </>
  );
}
