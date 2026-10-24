import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { BackupControls } from '../../components/Backup';
import { useDmz } from '../../data/dmz/useDmz';
import { blankDmz, normalizeDmz } from '../../data/dmz/state';
import { STORY_MISSIONS } from '../../data/dmz/missions';
import { KEYS } from '../../data/dmz/keys';
import { BOSSES } from '../../data/dmz/bosses';
import { STATIONS, DOG_TAG_LEVELS, DOG_TAG_ZH, QUICK_FACTS } from '../../data/dmz/progression';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

const pct = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);

export default function Overview() {
  const { value: dmz, set, saved } = useDmz();
  const tr = useT();
  const { lang } = useLang();
  const missionsDone = STORY_MISSIONS.filter(m => dmz.missions[m.id]?.done).length;
  const keysHave = KEYS.filter(k => dmz.keys[k.id]).length;
  const keysUsed = KEYS.filter(k => dmz.keys[k.id] === 'used').length;
  const lts = BOSSES.filter(b => b.kind === 'lieutenant');
  const ltsKilled = lts.filter(b => (dmz.bosses[b.id]?.kills ?? 0) > 0).length;
  const commanders = BOSSES.filter(b => b.kind === 'commander');
  const commandersKilled = commanders.filter(b => (dmz.bosses[b.id]?.kills ?? 0) > 0).length;
  const nextStation = STATIONS.filter(s => s.level !== null && s.level > dmz.level).sort((a, b) => (a.level ?? 0) - (b.level ?? 0))[0];
  const tag = dmz.dogTag > 0 ? DOG_TAG_LEVELS[dmz.dogTag - 1] : null;

  const tiles = [
    { to: '/dmz/missions', label: '剧情任务', value: `${missionsDone}/${STORY_MISSIONS.length}`, pct: pct(missionsDone, STORY_MISSIONS.length) },
    { to: '/dmz/keys', label: '已获得钥匙', value: `${keysHave}`, sub: tr('已开 {used} · 共收录 {total}', { used: keysUsed, total: KEYS.length }), pct: pct(keysUsed, KEYS.length) },
    { to: '/dmz/bosses', label: '击杀军官', value: `${ltsKilled}/${lts.length}`, pct: pct(ltsKilled, lts.length) },
    { to: '/dmz/bosses', label: '击杀指挥官', value: `${commandersKilled}/${commanders.length}`, pct: pct(commandersKilled, commanders.length) },
  ];

  return (
    <>
      <PageHead eyebrow="Modern Warfare 4 · DMZ" title={tr('DMZ 总览')}>
        {tr('记录你的 DMZ 等级、兵牌、剧情任务、钥匙和 Boss 击杀；地图、配方与特性都按官方资料整理，社区资料标注可信度。')}
      </PageHead>

      <div className="grid grid-3">
        <section className="panel">
          <div className="panel-title"><span>{tr('DMZ 等级')}</span><b className="mono">{dmz.level}/70</b></div>
          <input className="input" type="range" min={1} max={70} value={dmz.level} aria-label={tr('DMZ 等级')}
            onChange={event => set(prev => ({ ...prev, level: Number(event.target.value) }))} style={{ padding: 0, border: 0, background: 'none', accentColor: 'var(--accent)' }} />
          <p className="note" style={{ marginTop: 8 }}>
            {nextStation ? <>{tr('下一个设施：')}<b className="dim">{lang === 'en' ? nextStation.name : nextStation.zh}</b>（{tr(nextStation.unlock)}）</> : tr('所有按等级解锁的设施都已开放。')}
          </p>
        </section>
        <section className="panel">
          <div className="panel-title"><span>{tr('当前特遣队员兵牌')}</span><b className="mono">{dmz.dogTag}/18</b></div>
          <input className="input" type="range" min={0} max={18} value={dmz.dogTag} aria-label={tr('兵牌等级')}
            onChange={event => set(prev => ({ ...prev, dogTag: Number(event.target.value) }))} style={{ padding: 0, border: 0, background: 'none', accentColor: 'var(--accent)' }} />
          <p className="note" style={{ marginTop: 8 }}>
            {tag ? <>{tr(DOG_TAG_ZH[tag.tier])} {tag.step} · {tr('已获得 {n} 点特性点数', { n: dmz.dogTag })}</> : tr('新兵：还没有兵牌等级')}
            {dmz.dogTag === 18 && ` · ${tr('可以巅峰')}`}
          </p>
        </section>
        <section className="panel">
          <div className="panel-title"><span>{tr('巅峰次数')}</span><b className="mono">{dmz.prestige}</b></div>
          <div className="row">
            <button className="btn small" type="button" onClick={() => set(prev => ({ ...prev, prestige: Math.max(0, prev.prestige - 1) }))}>−</button>
            <button className="btn small" type="button" onClick={() => set(prev => ({ ...prev, prestige: prev.prestige + 1 }))}>＋</button>
            <Link className="btn small ghost" to="/dmz/progression#prestige">{tr('巅峰要求 ›')}</Link>
          </div>
          <p className="note" style={{ marginTop: 8 }}>{tr('永久巅峰特性 {n}/3', { n: Math.min(3, dmz.prestige) })}</p>
        </section>
      </div>

      <div className="grid grid-4" style={{ marginTop: 14 }}>
        {tiles.map(tile => (
          <Link key={tile.label} className="panel" to={tile.to}>
            <div className="stat"><span>{tr(tile.label)}</span><strong>{tile.value}</strong></div>
            {tile.sub && <p className="note" style={{ marginTop: 4 }}>{tile.sub}</p>}
            <div className="bar thin" style={{ marginTop: 12 }}><i style={{ width: `${tile.pct}%` }} /></div>
          </Link>
        ))}
      </div>

      <SectionTitle>{tr('工具')}</SectionTitle>
      <div className="grid grid-3">
        {[
          ['/dmz/map', 'Hajin 交互地图', '官方底图与 138 个官方标点，叠加钥匙门、军官和你自己的标记。'],
          ['/dmz/crafting', '3D 打印计算器', '填入储物箱里的资源和材料，算出每个配方还能做几个、缺什么。'],
          ['/dmz/progression', '等级 · 兵牌 · 巅峰', '设施解锁等级、渗透费用和三档巅峰的装备与现金要求。'],
          ['/dmz/keys', '钥匙与密室', '40 多把钥匙的门、网格和来源，勾选已拿到 / 已开过。'],
          ['/dmz/bosses', '军官与指挥官', '刷新地点、专属钥匙和击杀记录。'],
          ['/dmz/traits', '特性与加点', '四套加点流派与三棵特性树。'],
        ].map(([to, title, desc]) => (
          <Link key={to} className="panel" to={to!}>
            <h3 style={{ fontSize: 16 }}>{tr(title!)}</h3>
            <p className="dim" style={{ marginTop: 6, fontSize: 13.5 }}>{tr(desc!)}</p>
          </Link>
        ))}
      </div>

      <SectionTitle>{tr('速查')}</SectionTitle>
      <div className="table-wrap">
        <table className="data">
          <tbody>
            {QUICK_FACTS.map(fact => (
              <tr key={fact.label}><th style={{ position: 'static', width: 140 }}>{tr(fact.label)}</th><td>{tr(fact.value)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note" style={{ marginTop: 8 }}>{tr('速查表来自官方 FOB 深度介绍（2026-10-09）。')}</p>

      <SectionTitle>{tr('备份')}</SectionTitle>
      <section className="panel">
        <BackupControls name="dmz-progress" value={dmz} saved={saved} normalize={normalizeDmz} onImport={next => set(next)} onReset={() => set(blankDmz())} />
      </section>
    </>
  );
}
