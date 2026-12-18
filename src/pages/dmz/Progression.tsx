import { PageHead, SectionTitle } from '../../components/PageHead';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Disclosure } from '../../components/ui/disclosure';
import { DMZ_MAX_LEVEL, STARTING_STASH, PRESTIGE_SLOTS, PRESTIGE_MATERIALS } from '../../data/dmz/limits';
import { STORY_MISSIONS } from '../../data/dmz/missions';
import { RECIPES } from '../../data/dmz/crafting';
import { SourceLinks } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { DOG_TAG_LEVELS, DOG_TAG_TIERS, DOG_TAG_ZH, INFILS, STORAGE_UPGRADES, stashAt, PRESTIGE, PRESTIGE_RULES, RARITY_ZH, STATIONS } from '../../data/dmz/progression';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

const cash = (n: number) => n.toLocaleString('en-US');

const infils = INFILS.map(infil=>({...infil, mission:STORY_MISSIONS.find(m=>m.id===infil.missionId)}));
const recipes = RECIPES.filter(r=>typeof r.unlock==='number').sort((a,b)=>Number(a.unlock)-Number(b.unlock));
const milestones = [...new Set([...recipes.map(r=>Number(r.unlock)),...STORAGE_UPGRADES.map(r=>r.level)])].sort((a,b)=>a-b);

export default function Progression() {
  const { value: dmz } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  const next = milestones.find(level=>level>dmz.level);
  const remaining = DOG_TAG_LEVELS.length-dmz.dogTag;
  const nextPrestige = PRESTIGE[Math.min(dmz.prestige, PRESTIGE.length - 1)]!;

  return (
    <>
      <PageHead cover="/img/official/DMZ_Hajin_POI_Chang-San_Air_Base.sm.webp" eyebrow="DMZ · Progression" title={tr('等级 · 兵牌 · 巅峰')} actions={<Link to="/dmz">{tr('我的进度')} →</Link>}>
        {tr('账号等级 {level}/{max}，当前特遣队员兵牌 {tag}/{total}。勾选表示已达到设施所需等级。', { level:dmz.level,max:DMZ_MAX_LEVEL,tag:dmz.dogTag,total:DOG_TAG_LEVELS.length })}
      </PageHead>

      <SectionTitle meta={tr('{n} 处',{n:STATIONS.length})}>{tr('前线基地设施')}</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>{tr('设施')}</th><th>{tr('解锁')}</th><th>{tr('说明')}</th></tr></thead>
          <tbody>
            {STATIONS.map(station => {
              const open = station.level !== null && station.level <= dmz.level;
              return (
                <tr key={station.name} className={open ? undefined : 'muted'}>
                  <td style={{ minWidth: 170 }}><strong>{lang === 'en' ? station.name : station.zh}</strong></td>
                  <td className="mono" data-label={tr('解锁')} style={{ color: open ? 'var(--accent)' : undefined }}>{open ? '✓ ' : ''}{station.level ? tr('DMZ 等级 {n} 解锁',{n:station.level}) : tr(station.unlock!)}</td>
                  <td className="dim">{tr(station.desc,STARTING_STASH)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <SectionTitle meta={tr('社区记录')}>{tr('等级奖励速查')}</SectionTitle>
      <section className="panel stack">
        <p>{tr('按当前等级计算，储物箱有 {items} 个物品格和 {weapons} 个武器格，不含额外购买的扩容。',stashAt(dmz.level))}</p>
        <Disclosure title={next ? tr('下个配方或扩容奖励在 {n} 级',{n:next}) : tr('查看配方与扩容等级')}>
          <ul className="list">
            {milestones.map(level=>{
              const reward = STORAGE_UPGRADES.find(r=>r.level===level);
              return <li key={level} className="row" style={{paddingBlock:5}}>
                <strong>{level<=dmz.level?'✓ ':''}{tr('DMZ 等级 {n} 解锁',{n:level})}</strong>
                {reward && tr(reward.items?'物品格 +{n}':'武器格 +{n}',{n:reward.items||reward.weapons})}
                {recipes.filter(r=>r.unlock===level).map(r=><Link key={r.id} to={'/dmz/crafting?q='+encodeURIComponent(r.name)}>{lang==='en'?r.name:r.zh} ↗</Link>)}
              </li>;
            })}
          </ul>
        </Disclosure>
        <SourceLinks ids={['levelTrack','x01Crafting']}/>
      </section>

      <SectionTitle meta={dmz.dogTag+' / '+DOG_TAG_LEVELS.length}>{tr('兵牌等级')}</SectionTitle>
      <section className="panel">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: 8 }}>
          {DOG_TAG_TIERS.map(tier => (
            <div key={tier} style={{ display: 'grid', gap: 4 }}>
              <div className="mono muted" style={{ fontSize: 11 }}>{tr(DOG_TAG_ZH[tier])}</div>
              {DOG_TAG_LEVELS.filter(level => level.tier === tier).map(level => {
                const index = DOG_TAG_LEVELS.indexOf(level) + 1;
                const reached = index <= dmz.dogTag;
                return <div key={level.label} className="mono" style={{ padding: '6px 8px', border: `1px solid ${reached ? 'var(--accent)' : 'var(--line)'}`, color: reached ? 'var(--accent)' : 'var(--text-2)', fontSize: 12, borderRadius: 2 }}>{level.step}<span className="muted"> · {index}</span></div>;
              })}
            </div>
          ))}
        </div>
        <p className="note" style={{ marginTop: 10 }}>{tr('每升一级兵牌可获得 1 点特性点数。兵牌和巅峰次数按特遣队员分别计算。')}</p>
      </section>

      <SectionTitle meta={tr('第 {n} 次',{n:dmz.prestige+1})}>{tr('巅峰要求')}</SectionTitle>
      <div id="prestige" className="callout route-anchor">
        {remaining ? tr('兵牌还差 {n} 级满级。',{n:remaining}) : tr('兵牌已满级，请确认特遣队员未失踪。')}
        {' '}{tr('下次巅峰需 {cash} 现金，装备与材料要求见高亮行。',{cash:cash(nextPrestige.cash)})}
      </div>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>{tr('巅峰')}</th><th>{tr('武器')}</th><th>{tr('插板背心')}</th><th>{tr('背包')}</th><th>{tr('打印材料')}</th><th className="num">{tr('现金')}</th></tr></thead>
          <tbody>
            {PRESTIGE.map(tier => (
              <tr key={tier.level} style={tier === nextPrestige ? { outline: '1px solid var(--accent)', outlineOffset: -1 } : undefined}>
                <td><strong>{tr(tier.level)}</strong>{tier === nextPrestige && <div className="note" style={{ color: 'var(--accent)' }}>{tr('你的下一次')}</div>}</td>
                <td className="dim" data-label={tr('武器')}>{tier === PRESTIGE[0] && tr(RARITY_ZH[tier.rarity]) + ' · '}{tr('2 把武器，各 {n} 个配件槽',{n:tier.slots})}</td>
                <td data-label={tr('插板背心')}>{tr(RARITY_ZH[tier.rarity])}</td>
                <td data-label={tr('背包')}>{tr(RARITY_ZH[tier.rarity])}</td>
                <td data-label={tr('打印材料')}>{tr('{n} 个 {rarity}', { n:PRESTIGE_MATERIALS, rarity: tr(RARITY_ZH[tier.rarity]) })}</td>
                <td className="num" data-label={tr('现金')}>{cash(tier.cash)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="list" style={{ marginTop: 12 }}>{PRESTIGE_RULES.map(rule => <li key={rule}>{tr(rule,{max:PRESTIGE_SLOTS})}</li>)}</ul>

      <SourceLinks ids={['codFob']}/>
      <div id="infil" className="route-anchor"><SectionTitle meta={tr('{n} 种',{n:INFILS.length})}>{tr('渗透方式')}</SectionTitle></div>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>{tr('方式')}</th><th className="num">{tr('费用')}</th><th>{tr('说明')}</th><th>{tr('解锁')}</th></tr></thead>
          <tbody>
            {infils.map(infil => (
              <tr key={infil.name}>
                <td><strong>{lang === 'en' ? infil.name : infil.zh}</strong></td>
                <td className="num" data-label={tr('费用')}>{infil.cost ? cash(infil.cost) : tr('免费')}</td>
                <td className="dim">{tr(infil.desc)}</td>
                <td className="note" data-label={tr('解锁')}>{infil.mission ? <Link to={'/dmz/missions#'+infil.mission.id}>{dmz.missions[infil.mission.id]?.done && '✓ '}{tr(infil.mission.name)} ↗</Link> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('费用和说明为官方资料；剧情任务解锁对应渗透方式来自社区（Game Rant）。剧情任务部署不选渗透方式。')} <SourceLinks ids={['codFob','gamerantMissions']}/></p>
    </>
  );
}
