import '../../styles/camo.css';
import '../../styles/loadouts.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { CLASSES, slug } from '../../data/mp/camo';
import { officialWeapon, weaponName, pick } from '../../data/mp/arsenal';
import { GEAR, GEAR_CATS, gearItem, gearName, slotName, type GearCat } from '../../data/mp/gear';
import { BUILDS, KITS, META_TIERS, STYLE_NAMES, weaponBuilds, type Build, type Kit } from '../../data/mp/loadouts';
import { useLang } from '../../lib/lang';
import type { Lang } from '../../data/dmz/terms';
import { useT } from '../../lib/i18n';

const tierOf = new Map(META_TIERS.flatMap(t => t.weapons.map(w => [w, t] as const)));

export default function Loadouts() {
  const tr = useT();
  const { lang } = useLang();
  const [mode, setMode] = useState<'mp' | 'dmz'>('mp');
  const [cls, setCls] = useState<string>('all');
  const [gearCat, setGearCat] = useState<GearCat>('perk1');

  // Deep links from the weapons page (#build-<id>) land after this lazy page renders.
  useEffect(() => {
    if (location.hash.startsWith('#build-')) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, []);

  const weapons = CLASSES.filter(c => cls === 'all' || c.id === cls)
    .flatMap(c => c.weapons.map(name => ({ id: slug(name), name, cls: c.id })))
    .filter(w => weaponBuilds(w.id)?.[mode]);

  return (
    <>
      <PageHead eyebrow="Modern Warfare 4 · Loadouts" title={tr('配装推荐')} actions={<ConfidenceBadge level="reported" />}>
        {tr('游戏 2026-10-23 才发售，下面是首周的社区配装，大多基于公测数据，版本更新后可能变化。配件来自 CODMunity，整套配装的特长和装备来自注明的攻略，并按官方“选三”规则逐一核对过槽位；特长、装备的中文名用官方译名，配件暂无官方中文名，保留英文。')}
      </PageHead>

      <SectionTitle meta={tr('{n} 套 · 特长 / 装备 / 连杀', { n: KITS.length })}>{tr('整套配装')}</SectionTitle>
      <div className="kit-grid">
        {KITS.map(kit => <KitCard key={kit.id} kit={kit} lang={lang} />)}
      </div>

      <SectionTitle meta={`CODMunity · ${BUILDS.fetched}`}>{tr('各武器配件')}</SectionTitle>
      <div className="camo-toolbar">
        <div className="camo-seg" role="group" aria-label={tr('模式')}>
          <button type="button" aria-pressed={mode === 'mp'} onClick={() => setMode('mp')}>{tr('多人')}</button>
          <button type="button" aria-pressed={mode === 'dmz'} onClick={() => setMode('dmz')}>DMZ</button>
        </div>
        <div className="tabs">
          <button type="button" className={`tab${cls === 'all' ? ' active' : ''}`} onClick={() => setCls('all')}>{tr('全部')}</button>
          {CLASSES.filter(c => c.weapons.some(n => weaponBuilds(slug(n)))).map(c => (
            <button key={c.id} type="button" className={`tab${cls === c.id ? ' active' : ''}`} onClick={() => setCls(c.id)}>{tr(c.name)}</button>
          ))}
        </div>
      </div>
      <div className="build-grid">
        {weapons.map(w => {
          const build = weaponBuilds(w.id)![mode]!;
          const tier = tierOf.get(w.id);
          const official = officialWeapon(w.id);
          return (
            <article key={w.id} className="panel build-card" id={`build-${w.id}`}>
              <div className="build-card-head">
                {official?.thumb ? <img src={official.thumb} alt="" loading="lazy" /> : <span className="build-noart" />}
                <div>
                  <h3>{weaponName(w.id, w.name, lang)}</h3>
                  <div className="row" style={{ gap: 6 }}>
                    <span className="badge plain">{tr(STYLE_NAMES[build.style] ?? build.style)}</span>
                    {mode === 'mp' && tier && <span className={`badge tier tier-${tier.tier}`}>{tr(tier.label)}</span>}
                    {mode === 'mp' && weaponBuilds(w.id)?.pick && <span className="note">{tr('使用率 {pick}', { pick: weaponBuilds(w.id)!.pick! })}</span>}
                  </div>
                </div>
              </div>
              <AttachmentList build={build} weapon={w.id} lang={lang} />
              <p className="note">{tr('更新于 {date}', { date: build.updated })} · <a href={`https://codmunity.gg/weapon/mw4/${w.id === 'wz-55-striga' ? 'wz55-striga' : w.id === 'oris-8-6' ? 'oris-86' : w.id}`} target="_blank" rel="noopener">CODMunity</a></p>
            </article>
          );
        })}
      </div>
      {weapons.length === 0 && <p className="empty">{tr('这个类别暂时没有 {mode} 配装。', { mode: mode === 'mp' ? tr('多人') : 'DMZ' })}</p>}

      <SectionTitle meta="CODMunity · 2026-10-23">{tr('多人主流梯队')}</SectionTitle>
      <div className="tier-list">
        {META_TIERS.map(t => (
          <div key={t.tier} className="tier-row">
            <div className={`tier-label tier-${t.tier}`}><b>{t.tier}</b><span>{tr(t.label)}</span></div>
            <div className="tier-items">
              {t.weapons.map(id => {
                const official = officialWeapon(id);
                return (
                  <a key={id} className="tier-item" href={`#build-${id}`} onClick={() => { setMode('mp'); setCls('all'); }}>
                    {official?.thumb ? <img src={official.thumb} alt="" loading="lazy" /> : <span className="build-noart" />}
                    <span>{official ? pick(official.name, lang) : id}</span>
                    <small className="mono">{weaponBuilds(id)?.pick ?? ''}</small>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <SectionTitle meta={tr('官方 · 创建作战配置')}>{tr('特长与装备速查')}</SectionTitle>
      <div className="tabs" style={{ marginBottom: 12 }}>
        {GEAR_CATS.map(c => (
          <button key={c.id} type="button" className={`tab${gearCat === c.id ? ' active' : ''}`} onClick={() => setGearCat(c.id)}>
            {tr(c.label)}<small>{GEAR.filter(g => g.cat === c.id).length}</small>
          </button>
        ))}
      </div>
      <div className="gear-grid">
        {GEAR.filter(g => g.cat === gearCat).map(g => (
          <article key={g.name.en} className="gear-card">
            <div className="spread">
              <strong>{gearName(g.name.en, lang)}</strong>
              <span className="note mono">Lv {g.level}</span>
            </div>
            <div className="note">
              {lang !== 'en' && g.name.en}
              {g.alt?.[lang as 'hans' | 'hant'] && ` · ${tr('又作「{name}」', { name: g.alt[lang as 'hans' | 'hant']! })}`}
              {g.kills ? ` · ${tr('{n} 杀', { n: g.kills })}` : ''}
              {g.recharge ? ` · ${tr(`充能${({ Fast: '快', Medium: '中', Slow: '慢' } as Record<string, string>)[g.recharge] ?? g.recharge}`)}` : ''}
            </div>
            <p className="dim">{pick(g.desc, lang)}</p>
          </article>
        ))}
      </div>
      <p className="note" style={{ marginTop: 10 }}>{tr('每套配装从特长 1、2、3 中各选一个，最多 12 套自定义配装；每套配装自带三个连杀奖励。官方简中版同一篇文章的解锁表和详细说明里，有几个特长译名不一致（如 Ghost：幽灵 / 神出鬼没），这里以详细说明为准，另一个写作“又作”。')}</p>
    </>
  );
}

function AttachmentList({ build, weapon, lang }: { build: Build; weapon: string; lang: Lang }) {
  const apex = officialWeapon(weapon)?.apex;
  return (
    <ul className="att-list">
      {build.attachments.map(([slot, name, level]) => (
        <li key={slot} className={slot === 'Apex' ? 'apex' : ''}>
          <span>{slotName(slot, lang)}</span>
          <strong>{slot === 'Apex' && apex ? pick(apex.name, lang) : name}</strong>
          {level != null && <small className="mono">Lv {level}</small>}
        </li>
      ))}
    </ul>
  );
}

function KitCard({ kit, lang }: { kit: Kit; lang: Lang }) {
  const tr = useT();
  const official = officialWeapon(kit.weapon);
  const build = weaponBuilds(kit.weapon)?.mp;
  const tier = tierOf.get(kit.weapon);
  const secondary = officialWeapon(kit.secondary);
  return (
    <article className="panel kit-card">
      <header className="kit-head">
        {official?.thumb && <img src={official.thumb} alt="" loading="lazy" />}
        <div className="kit-title">
          <span className="kit-role">{tr(kit.role)}</span>
          <h3>{official ? pick(official.name, lang) : kit.weapon}</h3>
          {tier && <span className={`badge tier tier-${tier.tier}`}>{tr(tier.label)}</span>}
        </div>
      </header>
      <p className="dim">{tr(kit.summary)}</p>
      {build && <AttachmentList build={build} weapon={kit.weapon} lang={lang} />}
      <dl className="kit-slots">
        {kit.perks.map((perk, i) => (
          <div key={perk} className="perk"><dt>{tr('特长 {n}', { n: i + 1 })}</dt><dd title={gearItem(perk) ? pick(gearItem(perk)!.desc, lang) : ''}>{gearName(perk, lang)}</dd></div>
        ))}
        <div><dt>{tr('战术型')}</dt><dd>{gearName(kit.tactical, lang)}</dd></div>
        <div><dt>{tr('杀伤型')}</dt><dd>{gearName(kit.lethal, lang)}</dd></div>
        <div><dt>{tr('战场升级')}</dt><dd>{gearName(kit.field, lang)}</dd></div>
        <div><dt>{tr('副武器')}</dt><dd>{secondary ? pick(secondary.name, lang) : kit.secondary}</dd></div>
        <div className="wide"><dt>{tr('连杀奖励')}</dt><dd>{kit.streaks.map(s => `${gearName(s, lang)}（${gearItem(s)?.kills ?? '?'}）`).join(' · ')}</dd></div>
      </dl>
      {kit.swaps && <p className="note">{tr(kit.swaps)}</p>}
      <p className="note kit-src">
        {tr('配件：CODMunity {date}', { date: build?.updated ?? '' })} · {tr('特长与装备：')}<a href={kit.kitSource.url} target="_blank" rel="noopener">{kit.kitSource.name}</a> {kit.kitSource.date}
        <span style={{ marginLeft: 'auto' }}><Link to="/mp/camo">{tr('迷彩进度 ›')}</Link></span>
      </p>
    </article>
  );
}
