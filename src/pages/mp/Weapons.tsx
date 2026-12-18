import { Button } from '../../components/ui/button';
import { useCatalogPage } from './CatalogPager';
import { SearchBox } from '../../components/Search';
import { IntelTabs } from '../../components/IntelTabs';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { CLASSES, ladder, slug } from '../../data/mp/camo';
import { ARSENAL, camoName, officialWeapon, pick, weaponApex } from '../../data/mp/arsenal';
import { weaponBuilds } from '../../data/mp/loadouts';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function Weapons() {
  const tr = useT();
  const { lang } = useLang();
  const [box, setBox] = useState<LightboxState>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const [params] = useSearchParams();
  const [query, search] = useState(params.get('q') ?? '');
  const [category, choose] = useState('all');
  useEffect(()=>{
    search(params.get('q') ?? '');
    choose('all');
    setOpen(null);
  },[params]);
  const normalize = (name: string) => name.toLowerCase().replace(/[\s.-]/g,'');
  const filtered = CLASSES.map(cls => ({ ...cls, weapons: cls.weapons.filter(name => {
    const w = officialWeapon(slug(name));
    return [name, slug(name), ...Object.values(w?.name ?? {})].some(n => normalize(n).includes(normalize(query)));
  })}));
  const visible = filtered.filter(c => c.weapons.length && (category === 'all' || category === c.id));

  const names = visible.flatMap(c=>c.weapons);
  const catalog = useCatalogPage(names.length,JSON.stringify([query,category]));
  const pageNames = new Set(names.slice(catalog.offset,catalog.end));

  return (
    <>
      <PageHead cover="/img/arsenal/weapon-han-86.webp" eyebrow="Modern Warfare 4 · Arsenal" title={tr('武器一览')} actions={<ConfidenceBadge level="official"/>}/>
      <div className="intel-bar catalog-start">
        <SearchBox value={query} onChange={search} placeholder={tr('搜索武器（中英文都可以）')}/>
        <span className="note mono">{tr('{n} 把',{n:names.length})} · {ARSENAL.fetched}</span>
      </div>
      <IntelTabs current={category} onChange={choose} label="武器类别" options={[[ 'all','全部' ],...filtered.map(c=>[c.id,c.name,c.weapons.length] as const)]}/>
      {!visible.length && <Button onClick={()=>{search('');choose('all')}}>{tr('没有匹配武器，清空筛选')}</Button>}
      {compare.length>0 && <section className="weapon-compare">
        <div className="spread"><h3>{tr('武器对比')} · {compare.length}/3</h3>
          <Button variant="ghost" size="sm" onClick={()=>setCompare([])}>{tr('清空对比')}</Button>
        </div>
        <div className="compare-grid">
          {compare.map(id=>{
            const weapon = officialWeapon(id)!;
            return <article key={id}>
              <Button variant="plain" onClick={()=>setCompare(prev=>prev.filter(i=>i!==id))} aria-label={tr('移出对比')+' '+pick(weapon.name,lang)}>{pick(weapon.name,lang)} ×</Button>
              <dl>{[ [tr('射速'),weapon.rpm], [tr('弹匣'),weapon.rounds], [tr('备弹'),weapon.reserve], [tr('最高等级'),weapon.levels] ].map(([stat,value])=>
                <div key={stat}><dt>{stat}</dt><dd>{value??'—'}</dd></div>)}</dl>
            </article>;
          })}
        </div>
      </section>}
      {catalog.controls}
      {visible.filter(c=>c.weapons.some(n=>pageNames.has(n))).map(cls => (
        <section key={cls.id}>
          <SectionTitle meta={tr('{n} 把', { n: cls.weapons.filter(n=>pageNames.has(n)).length })}>{tr(cls.name)}</SectionTitle>
          <div className="arsenal-grid">
            {cls.weapons.filter(n=>pageNames.has(n)).map(weaponId => {
              const id = slug(weaponId);
              const w = officialWeapon(id);
              const specials = ladder(id, cls.id).filter(item => /^s\d$/.test(item.id));
              const apex = weaponApex(id);
              const expanded = open === id;
              return (
                <article key={id} className={`panel arsenal-card${expanded ? ' open' : ''}`}>
                  <Button variant="plain" className="arsenal-art" onClick={() => w?.image && setBox({ src: w.image, caption: `${w ? pick(w.name, lang) : weaponId} · ${tr('官方武器图')}` })} disabled={!w?.image}>
                    {w?.thumb ? <img src={w.thumb} alt="" loading="lazy" /> : <span className="mono muted">{tr('暂无官方图')}</span>}
                  </Button>
                  <div className="spread">
                    <div>
                      <h3>{w ? pick(w.name, lang) : weaponId}</h3>
                    </div>
                    {w && <Button size="sm" className="compare-toggle" aria-pressed={compare.includes(id)} disabled={!compare.includes(id) && compare.length>=3} onClick={()=>setCompare(prev=>prev.includes(id)?prev.filter(i=>i!==id):[...prev,id])}>
                      {tr(compare.includes(id)?'移出对比':'加入对比')}
                    </Button>}
                    {w?.unlock && <span className="badge plain" title={tr('多人玩家等级解锁')}>Lv {w.unlock}</span>}
                  </div>
                  {w && (
                    <dl className="arsenal-stats">
                      <div><dt>{tr('最高等级')}</dt><dd>{w.levels}</dd></div>
                      <div><dt>{tr('射速')}</dt><dd>{w.rpm ?? '—'}</dd></div>
                      <div><dt>{tr('弹匣')}</dt><dd>{w.rounds ?? '—'}</dd></div>
                      <div><dt>{tr('备弹')}</dt><dd>{w.reserve ?? '—'}</dd></div>
                    </dl>
                  )}
                  {w?.unlockText && <p className="note">{tr(w.unlockText)}</p>}
                  {apex.map(item => <p className="arsenal-apex" key={item.name.en}><span className="mono">{tr('APEX')}</span>{pick(item.name, lang)}</p>)}
                  {expanded && w && (
                    <div className="arsenal-more">
                      <p className="dim">{pick(w.desc, lang)}</p>
                      {apex.map(item => <p className="dim" key={item.name.en}><strong>{pick(item.name, lang)} · </strong>{pick(item.desc, lang)}</p>)}
                      {w.attachments.en.length > 0 && <p className="note">{tr('配件类型：')}{(lang === 'en' ? w.attachments.en : w.attachments[lang]).join(' · ')}</p>}
                      <ul className="list">
                        {specials.map(item => (
                          <li key={item.id}><strong>{camoName(item.name, lang)}</strong>{item.level ? ` · Lv ${item.level}` : ''}{lang === 'en' ? ': ' : '：'}{tr(item.req)}{item.dmz ? ` (${tr(item.dmz)})` : ''}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="row" style={{ marginTop: 'auto' }}>
                    {w && <Button variant="ghost" size="sm" onClick={() => setOpen(expanded ? null : id)}>{tr(expanded ? '收起' : '介绍 · 特殊迷彩')}</Button>}
                    {weaponBuilds(id) && <Button asChild variant="ghost" size="sm"><Link to={`/mp/loadouts?mode=${weaponBuilds(id)?.mp?'mp':'dmz'}#build-${id}`}>{tr('推荐配件 ›')}</Link></Button>}
                    <Button asChild variant="ghost" size="sm"><Link to={'/mp/camo?weapon='+id}>{tr('迷彩进度 ›')}</Link></Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {catalog.controls}
      <p className="note" style={{ marginTop: 12 }}>{tr('Cronen Squall 与 PM-40 Anvil 的官方说明没有附武器图。官方简中 / 繁中版的部分武器名与英文不同（例如 Hyeon Burst：玄铁（点射型）），均按官方译文显示。')}</p>
      {box && <Lightbox box={box} onClose={() => setBox(null)} />}
    </>
  );
}
