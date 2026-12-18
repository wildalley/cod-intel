import { loadoutMode, LOADOUT_MODE_KEY } from '../../lib/loadoutMode';
import { ChoiceGroup } from '../../components/ui/choice-group';
import { FilterEmpty } from '../../components/ui/filter-empty';
import { FilterSwitch } from '../../components/ui/switch';
import { Button } from '../../components/ui/button';
import { FilterMenu } from '../../components/ui/filter-menu';
import { useCatalogPage } from './CatalogPager';
import '../../styles/camo.css';
import '../../styles/loadouts.css';
import { useEffect, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { SearchBox } from '../../components/Search';
import { STORAGE_PREFIX, usePersistentState, writeStored } from '../../lib/storage';
import { IntelTabs } from '../../components/IntelTabs';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { CLASSES, slug } from '../../data/mp/camo';
import { officialWeapon, weaponName, pick } from '../../data/mp/arsenal';
import { attachmentName, GEAR, GEAR_CATS, gearItem, gearName, slotName, type GearCat } from '../../data/mp/gear';
import { BUILDS, KITS, META_TIERS, STYLE_NAMES, weaponBuilds, type Build, type Kit } from '../../data/mp/loadouts';
import { useLang } from '../../lib/lang';
import type { Lang } from '../../data/dmz/terms';
import { useT } from '../../lib/i18n';

const tierOf = new Map(META_TIERS.flatMap(t => t.weapons.map(w => [w, t] as const)));

export default function Loadouts() {
  const tr = useT();
  const { lang } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const views = [['builds','各武器配件'],['tiers','多人主流梯队'],['kits','首发作战配置'],['gear','特长与装备速查']] as const;
  const view = views.find(([id])=>'#'+id === location.hash)?.[0] ?? 'builds';
  const mode = loadoutMode(location.search);
  const changeMode = (next: 'mp'|'dmz') => navigate('?mode='+next,{replace:true});
  useEffect(() => {
    writeStored(LOADOUT_MODE_KEY,mode);
    setStyle('');
  }, [mode]);
  const [query, search] = useState('');
  const [style, setStyle] = useState('');
  const [onlyStars, filterStars] = useState(false);
  const { value: stars, set: favorite } = usePersistentState<string[]>(STORAGE_PREFIX+'weapons', () => [], a => Array.isArray(a) ? a.filter(v => typeof v === 'string') : []);
  const matches = (value: string) => value.toLowerCase().replace(/[^a-z0-9一-龥]/g,'');
  const styles = new Set(Object.values(BUILDS.weapons).map(w => w[mode]?.style).filter(Boolean));
  const [cls, setCls] = useState<string>('all');
  const [gearCat, setGearCat] = useState<GearCat>('perk1');

  // Deep links from the weapons page (#build-<id>) land after this lazy page renders.
  useEffect(() => {
    if (location.hash.startsWith('#build-')) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [location.hash, mode]);

  const weapons = CLASSES.filter(c => cls === 'all' || c.id === cls)
    .flatMap(c => c.weapons.map(name => ({ id: slug(name), name, cls: c.id })))
    .filter(w => {
      const build = weaponBuilds(w.id)?.[mode];
      return build && (!onlyStars || stars.includes(w.id)) && (!style || style === build.style)
        && [w.id,w.name,weaponName(w.id,w.name,lang),build.code ?? ''].some(name => matches(name).includes(matches(query)));
    });

  const catalog = useCatalogPage(weapons.length, JSON.stringify([mode,cls,query,style,onlyStars,location.hash]),
    weapons.findIndex(w=>'#build-'+w.id === location.hash));

  return (
    <>
      <PageHead cover="/img/arsenal/weapon-han-86.webp" eyebrow="Modern Warfare 4 · Loadouts" title={tr('配装推荐')} actions={<ConfidenceBadge level="reported" />}/>
      <IntelTabs label="配装推荐" current={view} options={views} onChange={id=>navigate(location.search+'#'+id,{replace:true})}/>
      {view === 'builds' && <>
      <div className="camo-toolbar attachment-switch">
        <ChoiceGroup className="camo-seg" label={tr('模式')} value={mode} onChange={changeMode}
          options={[{value:'mp',content:tr('多人')},{value:'dmz',content:'DMZ'}]}/>
        <ChoiceGroup className="tabs" label={tr('武器类别')} value={cls} onChange={setCls}
          options={[{value:'all',className:'tab',content:tr('全部')},
            ...CLASSES.filter(c=>c.weapons.some(n=>weaponBuilds(slug(n)))).map(c=>({
              value:c.id,className:'tab',content:tr(c.name),
            }))]}/>
      </div>
      <div className="row armory-filter catalog-start">
        <SearchBox value={query} onChange={search} placeholder={tr('搜索武器或配装代码')} />
        <FilterMenu label={tr('作战风格')} value={style} onChange={setStyle}
          options={[[ '',tr('全部风格') ], ...[...styles].flatMap(id=>id ? [[id,tr(STYLE_NAMES[id] ?? id)] as const] : [])]}/>
        <FilterSwitch checked={onlyStars} onChange={filterStars} label={tr('收藏')+' · '+stars.length}/>
        <span className="note">{tr('{n} 把', {n:weapons.length})}</span>
      </div>
      {!weapons.length && <FilterEmpty message={tr('没有匹配的配装。')} reset={() => {
        search(''); setStyle(''); setCls('all'); filterStars(false);
      }}/>}
      {catalog.controls}
      <div className="build-grid">
        {weapons.slice(catalog.offset,catalog.end).map(w => {
          const build = weaponBuilds(w.id)![mode]!;
          const tier = tierOf.get(w.id);
          const kitText = [weaponName(w.id,w.name,lang), ...build.attachments.map(([slot,name]) =>
            slotName(slot,lang)+' · '+partName(w.id,slot,name,lang))].join('\n');
          const official = officialWeapon(w.id);
          return (
            <article key={w.id} className="panel build-card" aria-current={location.hash === '#build-'+w.id ? 'location' : undefined} id={`build-${w.id}`}>
              <div className="build-card-head">
                {official?.thumb ? <img src={official.thumb} alt="" loading="lazy" /> : <span className="build-noart">{tr('暂无官方图')}</span>}
                <div>
                  <h3>{weaponName(w.id, w.name, lang)} <Button variant="ghost" size="sm" aria-label={tr('收藏') + ' ' + w.name} aria-pressed={stars.includes(w.id)} onClick={() => favorite(prev => prev.includes(w.id) ? prev.filter(id => id !== w.id) : [...prev,w.id])}>
                    {stars.includes(w.id) ? '★' : '☆'}</Button></h3>
                  <div className="row" style={{ gap: 6 }}>
                    <span className="badge plain">{tr(STYLE_NAMES[build.style] ?? build.style)}</span>
                    {mode === 'mp' && tier && <span className={`badge tier tier-${tier.tier}`}>{tr(tier.label)}</span>}
                    {mode === 'mp' && weaponBuilds(w.id)?.pick && <span className="note">{tr('使用率 {pick}', { pick: weaponBuilds(w.id)!.pick! })}</span>}
                  </div>
                </div>
              </div>
              <div className="build-copy">
                <CopyButton value={kitText} label={tr('复制配件')}/>
                {build.code && <><code>{build.code}</code><CopyButton value={build.code} label={tr('复制代码')}/></>}
              </div>
              <AttachmentList build={build} weapon={w.id} lang={lang} />
              <div className="build-links">
                <Link to={'/mp/weapons?q='+encodeURIComponent(w.name)}>{tr('武器一览')} ›</Link>
                <Link to={'/mp/camo?weapon='+w.id}>{tr('迷彩进度 ›')}</Link>
              </div>
              <p className="note">{tr('更新于 {date}', { date: build.updated })} · <a href={`https://codmunity.gg/weapon/mw4/${w.id === 'wz-55-striga' ? 'wz55-striga' : w.id === 'oris-8-6' ? 'oris-86' : w.id}`} target="_blank" rel="noopener">CODMunity</a></p>
            </article>
          );
        })}
      </div>
      {catalog.controls}

      </>}
      {view === 'tiers' && <>
      <SectionTitle meta={`CODMunity · ${BUILDS.rankingUpdated}`}>{tr('多人主流梯队')}</SectionTitle>
      <div className="tier-list">
        {META_TIERS.map(t => (
          <div key={t.tier} className="tier-row">
            <div className={`tier-label tier-${t.tier}`}><b>{t.tier}</b><span>{tr(t.label)}</span></div>
            <div className="tier-items">
              {t.weapons.map(id => {
                const official = officialWeapon(id);
                return (
                  <Link key={id} className="tier-item" to={`?mode=mp#build-${id}`} onClick={() => { setStyle(''); setCls('all'); search(''); filterStars(false); }}>
                    {official?.thumb ? <img src={official.thumb} alt="" loading="lazy" /> : <span className="build-noart">{tr('暂无官方图')}</span>}
                    <span>{official ? pick(official.name, lang) : id}</span>
                    <small className="mono">{weaponBuilds(id)?.pick ?? ''}</small>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      </>}
      {view === 'kits' && <>
      <SectionTitle meta={tr('{n} 套 · 特长 / 装备 / 连杀', { n: KITS.length })}>{tr('首发作战配置')}</SectionTitle>
      <div className="kit-grid">
        {KITS.map(kit => <KitCard key={kit.id} kit={kit} lang={lang} />)}
      </div>

      </>}
      {view === 'gear' && <>
      <p className="callout info">{tr('第 1 赛季第二弹加入专家模式，可在自定义配装的特长界面用它替代连杀奖励。预设特长分别在 2、4、6 次击杀时解锁。')}</p>
      <SectionTitle meta={tr('官方 · 创建作战配置')}>{tr('特长与装备速查')}</SectionTitle>
      <ChoiceGroup<GearCat> className="tabs gear-tabs" label={tr('特长与装备速查')} value={gearCat} onChange={setGearCat}
        options={GEAR_CATS.map(c=>({value:c.id,className:'tab',
          content:<>{tr(c.label)}<small>{GEAR.filter(g=>g.cat===c.id).length}</small></>}))}/>
      <div className="gear-grid">
        {GEAR.filter(g => g.cat === gearCat).map(g => (
          <article key={g.name.en} className="gear-card">
            <div className="spread">
              <strong>{gearName(g.name.en, lang)}</strong>
              <span className="note mono">Lv {g.level}</span>
            </div>
            <div className="note">
              {[
                lang !== 'en' && g.alt?.[lang] && tr('又作「{name}」', { name: g.alt[lang]! }),
                g.kills && tr('{n} 杀', { n: g.kills }),
                g.recharge && tr(`充能${({ Fast: '快', Medium: '中', Slow: '慢' } as Record<string, string>)[g.recharge] ?? g.recharge}`),
              ].filter(Boolean).join(' · ')}
            </div>
            <p className="dim">{pick(g.desc, lang)}</p>
          </article>
        ))}
      </div>
      <p className="note" style={{ marginTop: 10 }}>{tr('每套配装从特长 1、2、3 中各选一个，最多 12 套自定义配装；每套配装自带三个连杀奖励。官方简中版同一篇文章的解锁表和详细说明里，有几个特长译名不一致（如 Ghost：幽灵 / 神出鬼没），这里以详细说明为准，另一个写作“又作”。')}</p>
      </>}
    </>
  );
}

function partName(weapon: string, slot: string, name: string, lang: Lang) {
  const apex = slot === 'Apex' && officialWeapon(weapon)?.apex;
  return apex ? pick(apex.name, lang) : attachmentName(name, lang);
}

function AttachmentList({ build, weapon, lang }: { build: Build; weapon: string; lang: Lang }) {
  return (
    <ul className="att-list">
      {build.attachments.map(([slot, name, level]) => (
        <li key={slot} className={slot === 'Apex' ? 'apex' : ''}>
          <span>{slotName(slot, lang)}</span>
          <strong title={name}>{partName(weapon,slot,name,lang)}</strong>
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
