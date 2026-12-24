import { DMZ_MAX_LEVEL, PRESTIGE_SLOTS } from '../../data/dmz/limits';
import { QuickFacts } from './QuickFacts';
import { Meter } from '../../components/ui/progress';
import { Input } from '../../components/ui/fields';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { BackupControls } from '../../components/Backup';
import { useDmz } from '../../data/dmz/useDmz';
import { blankDmz, normalizeDmz } from '../../data/dmz/state';
import { STORY_MISSIONS } from '../../data/dmz/missions';
import { KEYS } from '../../data/dmz/keys';
import { BOSSES } from '../../data/dmz/bosses';
import { STATIONS, DOG_TAG_LEVELS, DOG_TAG_ZH } from '../../data/dmz/progression';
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
      <PageHead cover="/img/official/DMZ_Hajin_POI_Chang-San_Air_Base.sm.webp" eyebrow="Modern Warfare 4 · DMZ" title={tr('我的进度')}>
        {tr('进度只保存在本浏览器')}
      </PageHead>

      <div className="grid grid-3">
        <Card>
          <div className="panel-title"><span>{tr('DMZ 等级')}</span><b className="mono">{dmz.level}/{DMZ_MAX_LEVEL}</b></div>
          <Input
            className="level-slider"
            type="range"
            min={1}
            max={DMZ_MAX_LEVEL}
            value={dmz.level}
            aria-label={tr('DMZ 等级')}
            onChange={event => set(prev => ({ ...prev, level: Number(event.target.value) }))}
          />
          <p className="note" style={{ marginTop: 8 }}>
            {nextStation ? <>{tr('下一个设施：')}<b className="dim">{lang === 'en' ? nextStation.name : nextStation.zh}</b>（{tr('DMZ 等级 {n} 解锁', { n: nextStation.level! })}）</> : tr('所有按等级解锁的设施都已开放。')}
          </p>
        </Card>
        <Card>
          <div className="panel-title"><span>{tr('当前特遣队员兵牌')}</span><b className="mono">{dmz.dogTag}/{DOG_TAG_LEVELS.length}</b></div>
          <Input
            className="level-slider"
            type="range"
            min={0}
            max={DOG_TAG_LEVELS.length}
            value={dmz.dogTag}
            aria-label={tr('兵牌等级')}
            onChange={event => set(prev => ({ ...prev, dogTag: Number(event.target.value) }))}
          />
          <p className="note" style={{ marginTop: 8 }}>
            {tag ? <>{tr(DOG_TAG_ZH[tag.tier])} {tag.step} · {tr('已获得 {n} 点特性点数', { n: dmz.dogTag })}</> : tr('新兵：还没有兵牌等级')}
            {dmz.dogTag === DOG_TAG_LEVELS.length && ` · ${tr('兵牌已满级')}`}
          </p>
        </Card>
        <Card>
          <div className="panel-title"><span>{tr('巅峰次数')}</span><b className="mono">{dmz.prestige}</b></div>
          <div className="row">
            <Button size="sm" onClick={() => set(prev => ({ ...prev, prestige: Math.max(0, prev.prestige - 1) }))}>−</Button>
            <Button size="sm" onClick={() => set(prev => ({ ...prev, prestige: prev.prestige + 1 }))}>＋</Button>
            <Button asChild variant="ghost" size="sm"><Link to="/dmz/progression#prestige">{tr('巅峰要求 ›')}</Link></Button>
          </div>
          <p className="note" style={{ marginTop: 8 }}>{tr('永久巅峰特性 {n}/{max}', { n: Math.min(PRESTIGE_SLOTS, dmz.prestige), max: PRESTIGE_SLOTS })}</p>
        </Card>
      </div>

      <div className="grid grid-4" style={{ marginTop: 16 }}>
        {tiles.map(tile => (
          <Card key={tile.label} asChild variant="interactive">
            <Link to={tile.to}>
              <div className="stat"><span>{tr(tile.label)}</span><strong>{tile.value}</strong></div>
              {tile.sub && <p className="note" style={{ marginTop: 4 }}>{tile.sub}</p>}
              <Meter label={tr(tile.label)} value={tile.pct} />
            </Link>
          </Card>
        ))}
      </div>

      <QuickFacts />

      <SectionTitle>{tr('备份')}</SectionTitle>
      <Card>
        <BackupControls name="dmz-progress" value={dmz} saved={saved} normalize={normalizeDmz} onImport={next => set(next)} onReset={() => set(blankDmz())} />
      </Card>
    </>
  );
}
