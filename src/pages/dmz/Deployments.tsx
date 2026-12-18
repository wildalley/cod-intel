import { Button } from '../../components/ui/button';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ConfidenceBadge, SourceLinks } from '../../components/Badges';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { SOURCES } from '../../data/sources';
import { useSeasonEvents } from '../../data/dmz/useSeasonEvents';
import counts from '../../data/dmz/overview-counts';
import { ANNOUNCED_EVENTS, DEPLOYMENTS, SEASON_LABEL, DMZ_PATCH_UPDATES, X01_RULE, X01_ORDER_PAGES } from '../../data/dmz/season';
import { useT } from '../../lib/i18n';

export default function Deployments() {
  const tr = useT();
  const {current,next,past} = useSeasonEvents();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_Cheonwang_Peak_Array.sm.webp" eyebrow={SEASON_LABEL} title={tr('部署模式与赛季情报')} actions={<ConfidenceBadge level="official" />}>
        {tr('进入河津前可以选择中立 PvE 或争夺 PvPvE。先选部署模式，再选行动。')}
      </PageHead>

      <div className="grid grid-2">
        {DEPLOYMENTS.map(deployment => (
          <section key={tr(deployment.mode)} className="panel stack">
            <div>
              <span className="eyebrow">{tr(deployment.mode)} / {deployment.type}</span>
              <h2>{tr(deployment.title)}</h2>
            </div>
            <p>{tr(deployment.combat)}</p>
            <dl className="deployment-facts">
              <div><dt>{tr('可选行动')}</dt><dd>{tr(deployment.activities)}</dd></div>
              <div><dt>{tr('奖励与规则')}</dt><dd>{tr(deployment.reward)}</dd></div>
              <div><dt>{tr('小队匹配')}</dt><dd>{tr(deployment.fill)}</dd></div>
            </dl>
          </section>
        ))}
      </div>

      <div id="x01" className="route-anchor">
        <SectionTitle meta={tr(DEPLOYMENTS[1].title)+' · '+DEPLOYMENTS[1].type}>X01</SectionTitle>
      </div>
      <section className="panel stack">
        <p className="callout"><strong>{tr(X01_RULE)}</strong></p>
        <p className="dim">{tr('X01 是多层地下设施，包含货运区、实验室和深层金库。进入后可接专属 DMZ 指令，撤离条件会随部署变化。')}</p>
        <div className="row">
          <Button asChild><Link to="/dmz/crafting?station=x01">{tr('场内配方')} · {counts.x01} →</Link></Button>
          <Button asChild><Link to="/dmz/missions#x01-orders">{tr('X01 指令')} · {X01_ORDER_PAGES.flat().length} →</Link></Button>
          <Button asChild><Link to="/dmz/bosses?group=x01">{tr('X01 军官与指挥官')} →</Link></Button>
          <Button asChild variant="primary"><Link to="/dmz/x01">{tr('X01 分层地图')} →</Link></Button>
        </div>
      </section>

      <div id="events" className="route-anchor">
        <SectionTitle meta={<ConfidenceBadge level="reported"/>}>{tr('DMZ 赛季活动')}</SectionTitle>
      </div>
      <div className="grid grid-2">
        {!current.length && !next.length && !ANNOUNCED_EVENTS.length && <p className="note">{tr('暂无进行中或即将开始的活动记录。')}</p>}
        {[...current,...next,...ANNOUNCED_EVENTS,...past].map(event => (
          <article className="panel stack" key={event.name+event.start}>
            <div><strong style={{color:!!event.end && past.some(e=>e===event)?'var(--muted)':'var(--accent)'}}>{tr(!event.end?'结束日期待确认':current.some(e=>e===event)?'进行中':next.some(e=>e===event)?'即将开始':'已结束')}</strong>
              <p className="note mono">{event.end ? event.start+' — '+event.end : tr('公布的开始日期为 {date}',{date:event.start})}</p><h3>{tr(event.name)}</h3></div>
            <p className="dim">{tr(event.details)}</p>
          </article>
        ))}
      </div>

      <p className="note">{tr('按本地日期显示活动首尾日，具体开放时间以游戏内倒计时为准。')}</p>
      <SourceLinks ids={['communityEvents','codReloaded']} />
      <SectionTitle meta={SOURCES.codSeasonPatch.date}>{tr('已核对的规则与修复')}</SectionTitle>
      <section className="panel stack">
        <ul className="list">{DMZ_PATCH_UPDATES.map(update => <li key={update}>{tr(update)}</li>)}</ul>
        <SourceLinks ids={['codSeasonOne', 'codReloaded', 'codSeasonPatch']} />
      </section>
    </>
  );
}
