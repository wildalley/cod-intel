import { Link } from 'react-router-dom';
import { SectionTitle } from '../../components/PageHead';
import { DATA_CHECKED, SOURCES } from '../../data/sources';
import counts from '../../data/dmz/overview-counts';
import { DOG_TAG_LEVELS, PRESTIGE, GUNSMITH_LEVEL, DOG_TAG_ZH } from '../../data/dmz/progression';
import { DMZ_MAX_LEVEL, STARTING_STASH, PRESTIGE_SLOTS } from '../../data/dmz/limits';
import { DEPLOYMENTS, FAILED_EXFIL, X01_RULE } from '../../data/dmz/season';
import { DMZ_LOADOUTS } from '../../lib/loadoutMode';
import { useT } from '../../lib/i18n';
import './quick-facts.css';

type Fact = {label:string; text:string; to?:string};
type Group = {title:string; facts:Fact[]};

export function QuickFacts() {
  const tr = useT();
  const [neutral,contested] = DEPLOYMENTS;
  const topTag = DOG_TAG_LEVELS.at(-1)!;
  const groups:Group[] = [
    {title:tr('部署与撤离'), facts:[
      {label:tr(neutral.title)+' · '+neutral.type, text:tr('河津可做剧情任务。玩家之间不能交战，敌方 AI 仍会攻击。'),to:'/dmz/missions'},
      {label:tr(contested.title)+' · '+contested.type, text:tr(contested.reward),to:'/dmz/deployments'},
      {label:'X01 · '+contested.type,text:tr(X01_RULE),to:'/dmz/x01'},
      {label:tr('撤离失败'),text:tr(FAILED_EXFIL)},
      {label:tr('评级'),text:tr('撤离报告按目标、战斗、搜刮综合评 F 到 S++')},
    ]},
    {title:tr('等级与特性'), facts:[
      {label:tr('DMZ 等级'),text:tr('1–{max} 级。DMZ 经验也计入玩家等级，多人和战区经验不计入 DMZ 等级。',{max:DMZ_MAX_LEVEL}),to:'/dmz/progression'},
      {label:tr('兵牌'),text:tr('共 {n} 级，每升一级获得 1 点特性点数，最高为 {tag}。',{n:DOG_TAG_LEVELS.length,tag:tr(DOG_TAG_ZH[topTag.tier])+' '+topTag.step})},
      {label:tr('特性与加点'),text:tr('{trees} 棵技能树共 {traits} 个特性。每名特遣队员最多 {points} 点，可点满两棵树。',counts),to:'/dmz/traits'},
      {label:tr('推荐加点'),text:tr('站内收录 {pve} 套 PvE 和 {pvp} 套 PvP 方案，可查看每层推荐的小技能。',counts),to:'/dmz/traits?mode=pve'},
      {label:tr('巅峰要求'),text:tr('兵牌满级且未失踪时可申请。首次需 {cash} 现金及指定装备、材料，最多保留 {max} 个永久特性。',{max:PRESTIGE_SLOTS,cash:PRESTIGE[0]!.cash.toLocaleString('en-US')}),to:'/dmz/progression#prestige'},
    ]},
    {title:tr('出战准备'),facts:[
      {label:tr('储物箱')+' / '+tr('基础背包'),text:tr('初始可存 {items} 件物品和 {weapons} 把武器。基础背包 8 格，基础资源不占格。',STARTING_STASH)},
      {label:tr('3D 打印'),text:tr('站内收录基地配方 {fob} 个、X01 场内配方 {x01} 个，可查 {materials} 种资源和材料的获取方式。',counts),to:'/dmz/crafting'},
      {label:tr('配方 / 武器手册'),text:tr('成功带出后自动解锁，每份还会获得 5,000 DMZ 现金。')},
      {label:tr('军械改造'),text:tr('DMZ {level} 级解锁。最多装 5 个普通配件，另有 1 个超限配件槽。河津拾取的武器最多有 8 个配件槽。',{level:GUNSMITH_LEVEL}),to:DMZ_LOADOUTS},
      {label:tr('武器一览'),text:tr('站内武器库共 {weapons} 件，含 {melee} 件近战武器。可按类别查配件与解锁条件。',counts),to:'/mp/weapons'},
    ]},
  ];
  return <>
    <SectionTitle meta={tr('核对于 {date}',{date:DATA_CHECKED})}>{tr('速查')}</SectionTitle>
    <div className="dmz-facts">
      {groups.map(group=><section key={group.title}>
        <h3>{group.title}</h3>
        {group.facts.map(({label,text,to})=><div key={label}>
          {to ? <Link to={to}>{label}<span aria-hidden>→</span></Link> : <strong>{label}</strong>}
          <p>{text}</p>
        </div>)}
      </section>)}
    </div>
    <div className="row note dmz-fact-sources">
      <a href={SOURCES.codFob.url} target="_blank" rel="noreferrer">{tr('前线基地指南')} ↗</a>
      <a href={SOURCES.codSeasonPatch.url} target="_blank" rel="noreferrer">{tr('赛季更新')} · {SOURCES.codSeasonPatch.date} ↗</a>
      <Link to="/sources">{tr('资料来源')} →</Link>
    </div>
  </>;
}
