import { TextArea } from '../../components/ui/fields';
import { Disclosure } from '../../components/ui/disclosure';
import { Checkbox } from '../../components/ui/checkbox';
import { FilterSwitch } from '../../components/ui/switch';
import { Button } from '../../components/ui/button';
import { useEffect, useState } from 'react';
import { missionPosition } from '../../data/dmz/field-plans';
import { gridOf } from '../../data/dmz/map';
import { IntelTabs } from '../../components/IntelTabs';
import { AreaBanner } from './AreaBanner';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageHead } from '../../components/PageHead';
import { ConfidenceBadge, SourceLinks, ThreatTag } from '../../components/Badges';
import { X01_ORDER_PAGES } from '../../data/dmz/season';
import { useDmz } from '../../data/dmz/useDmz';
import { ACTIVITIES, MISSION_NOTES, STORY_MISSIONS, TIER_RULES } from '../../data/dmz/missions';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

export default function Missions() {
  const { value: dmz, set } = useDmz();
  const tr = useT();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const view = hash === '#x01-orders' ? 'x01-orders' : hash === '#activities' ? 'activities' : 'story';
  const mission = STORY_MISSIONS.find(m=>hash === '#'+m.id) ?? STORY_MISSIONS.find(m=>!dmz.missions[m.id]?.done) ?? STORY_MISSIONS[0]!;
  const [pending, setPending] = useState(false);
  const target = missionPosition(mission);
  const mapUrl = target ? '/dmz/map?mission='+mission.id : '/dmz/map?focus='+mission.poi;
  const nextMission = STORY_MISSIONS.find(m=>m!==mission && !dmz.missions[m.id]?.done);
  useEffect(()=>{
    const button = document.querySelector<HTMLElement>('.mission-index [aria-pressed=true]');
    const list = button?.closest<HTMLElement>('.mission-index');
    if (!list || !button) return;
    const offset = button.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (offset < 0 || offset + button.offsetHeight > list.clientHeight) list.scrollTop += offset - 36;
  }, [mission,view]);
  const ordersDone = X01_ORDER_PAGES.flat().filter(o=>dmz.missions['x01-order-'+o.id]?.done).length;
  const state = dmz.missions[mission.id];
  const { lang } = useLang();
  const tiers = [...new Set(STORY_MISSIONS.map(m=>m.tier))].sort((a,b)=>a-b);
  const tierDone = (tier: number) => STORY_MISSIONS.filter(m => m.tier === tier).every(m => dmz.missions[m.id]?.done);
  const unlocked = (tier: number) => tiers.filter(t=>t<tier).every(tierDone);
  const done = STORY_MISSIONS.filter(m => dmz.missions[m.id]?.done).length;

  const toggle = (id: string) => {
    if (view === 'story' && hash !== '#'+mission.id) navigate('#'+id,{replace:true});
    set(prev => ({ ...prev, missions: { ...prev.missions, [id]: { ...prev.missions[id], done: !prev.missions[id]?.done } } }));
  };
  const note = (id: string, text: string) => set(prev => ({ ...prev, missions: { ...prev.missions, [id]: { done: prev.missions[id]?.done ?? false, note: text } } }));

  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_Cheonwang_Peak_Array.sm.webp" eyebrow="DMZ · Story Missions" title={tr('剧情任务与行动')} actions={<Link to="/dmz/deployments">{tr('查看部署模式')} →</Link>} />
      <IntelTabs current={view} label="剧情任务与行动" onChange={v=>navigate('#'+v,{replace:true})}
        options={[[ 'story','剧情任务',done+'/'+STORY_MISSIONS.length ],['x01-orders','X01 指令',ordersDone+'/'+X01_ORDER_PAGES.flat().length],['activities','行动类型']]} />
      {view === 'story' && <>
        <div className="intel-split">
          <div className="intel-index mission-index">
            {tiers.map(tier=><section key={tier}>
              <h3>{tr('第 {n} 梯队',{n:tier})}　{!unlocked(tier) && tr('未解锁')}</h3>
              {STORY_MISSIONS.filter(m=>m.tier===tier).map(m=>
                <Button variant="plain" key={m.id} aria-pressed={mission===m} onClick={()=>navigate('#'+m.id,{replace:true})}>
                  <span>{tr(m.name)}<small>{tr(m.place)}</small></span>
                  {dmz.missions[m.id]?.done ? <b>✓ {tr('已完成')}</b> : <ThreatTag level={m.threat}/>}
                </Button>)}
            </section>)}
          </div>
          <article className="panel intel-file" key={mission.id}>
            <AreaBanner poi={mission.poi}>
              <div className="row">PvE / {tr('第 {n} 梯队',{n:mission.tier})}<ThreatTag level={mission.threat}/></div>
              {target && <Link className="report-grid" to={mapUrl}>{gridOf(target.x,target.y)} ↗</Link>}
              <h2>{tr(mission.name)}</h2><span>{tr(mission.place)}</span>
            </AreaBanner>
            <div className="row">
              <Button asChild variant="primary"><Link to={mapUrl}>{tr('在地图上看')} ↗</Link></Button>
              <Button asChild><Link to={'/dmz/keys?poi='+mission.poi}>{tr('查看区域钥匙')} ›</Link></Button>
              <span className="note">{tr(TIER_RULES[mission.tier]!)}</span>
            </div>
            <div className="mission-actions">
              <Checkbox checked={Boolean(state?.done)} onChange={() => toggle(mission.id)} >{tr('已完成')}</Checkbox>
              {nextMission && <Button size="sm" onClick={()=>navigate('#'+nextMission.id,{replace:true})}>{tr('下一项未完成任务')} · {tr(nextMission.name)} →</Button>}
            </div>
            <h3 className="report-sub">{tr('奖励')}</h3>
            <ul className="list" style={{ margin: '4px 0 10px' }}>{mission.rewards.map(r => <li key={r}>{tr(r)}</li>)}</ul>
            <div className="note">{tr('建议携带：')}<span className="dim">{mission.gear.map(g => tr(g)).join(lang === 'en' ? ', ' : '、')}</span></div>
            <TextArea aria-label={tr('我的备注（路线、坑点…）')} style={{ marginTop: 12, minHeight: 56 }} placeholder={tr('我的备注（路线、坑点…）')} value={state?.note ?? ''}
              onChange={event => note(mission.id, event.target.value)} maxLength={500} />
            <ConfidenceBadge level={mission.confidence} />
          </article>
        </div>
        <Disclosure className="ops-info" title={<>{tr('使用说明')}</>}>
      <div className="callout" style={{ marginTop: 18 }}>
        <ul className="list" style={{ paddingLeft: 16 }}>{MISSION_NOTES.map(n => <li key={n}>{tr(n)}</li>)}</ul>
        <p style={{ marginTop: 8 }}>{tr('来源：')}<SourceLinks ids={['gamerantMissions']} />{tr('，并与 GamingProMax、DMZTracker 对照。')}</p>
      </div>

        </Disclosure>
      </>}
      {view === 'x01-orders' && <section className="orders-board">
      <Button asChild><Link to="/dmz/x01">{tr('X01 分层地图')} ↗</Link></Button>
      <p className="dim">{tr('X01 指令共 {pages} 页、{total} 项。按下方清单记录进度。',{pages:X01_ORDER_PAGES.length,total:X01_ORDER_PAGES.flat().length})} <SourceLinks ids={['x01Orders', 'codcentralOrders']} /></p>
      <FilterSwitch checked={pending} onChange={setPending} label={tr('只看未完成')}/>
      {pending && ordersDone===X01_ORDER_PAGES.flat().length && <p className="empty">✓ {tr('已完成')}</p>}
      <div className="grid grid-2" style={{ marginTop: 14 }}>
        {X01_ORDER_PAGES.map((orders, i) => pending && orders.every(o=>dmz.missions['x01-order-'+o.id]?.done) ? null : (
          <section className="panel stack order-sheet" key={orders[0].id}>
            <h3 className="spread mono">X01　0{i + 1}<small>{orders.filter(o=>dmz.missions['x01-order-'+o.id]?.done).length}/{orders.length}</small></h3>
            {orders.map(order => {
              const id = `x01-order-${order.id}`;
              if (pending && dmz.missions[id]?.done) return null;
              return (
                <div key={id} className="order-objective">
                  <Checkbox checked={Boolean(dmz.missions[id]?.done)} onChange={() => toggle(id)} ><b>{tr(order.name)}</b></Checkbox>
                  <p className="dim">{tr(order.objective)}</p>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      </section>}
      {view === 'activities' && <>
      <div className="grid grid-2">
        {ACTIVITIES.map(activity => (
          <section key={activity.name} className="panel">
            <div className="panel-title"><b>{lang === 'en' ? activity.name : activity.zh}</b></div>
            <p className="dim" style={{ fontSize: 14 }}>{tr(activity.desc)}</p>
          </section>
        ))}
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('行动类型来自官方 Hajin 深度介绍。')}<ConfidenceBadge level="official" /></p>
      </>}
    </>
  );
}
