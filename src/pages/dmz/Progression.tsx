import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { useDmz } from '../../data/dmz/useDmz';
import { DOG_TAG_LEVELS, DOG_TAG_TIERS, DOG_TAG_ZH, INFILS, LEVEL_REWARD_TYPES, PRESTIGE, PRESTIGE_RULES, RARITY_ZH, STATIONS } from '../../data/dmz/progression';

const cash = (n: number) => n.toLocaleString('en-US');

export default function Progression() {
  const { value: dmz } = useDmz();
  const nextPrestige = PRESTIGE[Math.min(dmz.prestige, PRESTIGE.length - 1)]!;

  return (
    <>
      <PageHead eyebrow="DMZ · Progression" title="等级 · 兵牌 · 巅峰" actions={<ConfidenceBadge level="official" />}>
        本页全部来自官方 FOB 深度介绍（2026-10-09）。你的 DMZ 等级（{dmz.level}）在总览页设置，已解锁的设施会高亮。
      </PageHead>

      <SectionTitle meta="FOB Stations">前线基地设施</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>设施</th><th>解锁</th><th>说明</th></tr></thead>
          <tbody>
            {STATIONS.map(station => {
              const open = station.level !== null && station.level <= dmz.level;
              return (
                <tr key={station.name} style={open ? undefined : { opacity: station.level === null ? 0.85 : 0.55 }}>
                  <td style={{ minWidth: 170 }}><strong>{station.zh}</strong><div className="note">{station.name}</div></td>
                  <td className="mono" data-label="解锁" style={{ whiteSpace: 'nowrap', color: open ? 'var(--accent)' : undefined }}>{open ? '✓ ' : ''}{station.unlock}</td>
                  <td className="dim">{station.desc}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>每个 DMZ 等级都有奖励，类型包括：{LEVEL_REWARD_TYPES.join('；')}。完整的 1–70 级奖励表官方尚未公布。</p>

      <SectionTitle meta="Dog Tags · 18 levels">兵牌等级</SectionTitle>
      <section className="panel">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }}>
          {DOG_TAG_TIERS.map(tier => (
            <div key={tier} style={{ display: 'grid', gap: 4 }}>
              <div className="mono muted" style={{ fontSize: 11 }}>{DOG_TAG_ZH[tier]}</div>
              {DOG_TAG_LEVELS.filter(level => level.tier === tier).map(level => {
                const index = DOG_TAG_LEVELS.indexOf(level) + 1;
                const reached = index <= dmz.dogTag;
                return <div key={level.label} className="mono" style={{ padding: '6px 8px', border: `1px solid ${reached ? 'var(--accent)' : 'var(--line)'}`, color: reached ? 'var(--accent)' : 'var(--text-2)', fontSize: 12, borderRadius: 2 }}>{level.step}<span className="muted"> · {index}</span></div>;
              })}
            </div>
          ))}
        </div>
        <p className="note" style={{ marginTop: 10 }}>每升一级兵牌得 1 点特性点数，玛瑙 III（18 点）即满级。兵牌等级与 DMZ 等级相互独立；被击杀时兵牌可能被敌人拿走放进他的兵牌收纳箱。</p>
      </section>

      <SectionTitle meta="Operator Prestige">巅峰要求</SectionTitle>
      <div id="prestige" className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>巅峰</th><th>武器</th><th>插板背心</th><th>背包</th><th>打印材料</th><th className="num">现金</th></tr></thead>
          <tbody>
            {PRESTIGE.map(tier => (
              <tr key={tier.level} style={tier === nextPrestige ? { outline: '1px solid var(--accent)', outlineOffset: -1 } : undefined}>
                <td><strong>{tier.level}</strong>{tier === nextPrestige && <div className="note" style={{ color: 'var(--accent)' }}>你的下一次</div>}</td>
                <td className="dim" data-label="武器">{tier.weapons}</td>
                <td data-label="插板背心">{RARITY_ZH[tier.rarity]}</td>
                <td data-label="背包">{RARITY_ZH[tier.rarity]}</td>
                <td data-label="打印材料">4 个 {RARITY_ZH[tier.rarity]}</td>
                <td className="num" data-label="现金">{cash(tier.cash)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="list" style={{ marginTop: 12 }}>{PRESTIGE_RULES.map(rule => <li key={rule}>{rule}</li>)}</ul>

      <SectionTitle meta="Infil">渗透方式</SectionTitle>
      <div className="table-wrap">
        <table className="data stack-sm">
          <thead><tr><th>方式</th><th className="num">费用</th><th>说明</th><th>解锁</th></tr></thead>
          <tbody>
            {INFILS.map(infil => (
              <tr key={infil.name}>
                <td><strong>{infil.zh}</strong><div className="note">{infil.name}</div></td>
                <td className="num" data-label="费用">{infil.cost ? cash(infil.cost) : '免费'}</td>
                <td className="dim">{infil.desc}</td>
                <td className="note" data-label="解锁">{infil.unlock ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>费用和说明为官方资料；剧情任务解锁对应渗透方式来自社区（Game Rant）。剧情任务部署不选渗透方式。</p>
    </>
  );
}
