import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHead, SectionTitle } from '../../components/PageHead';
import { ConfidenceBadge } from '../../components/Badges';
import { Lightbox, type LightboxState } from '../../components/Lightbox';
import { CLASSES, ladder, slug } from '../../data/mp/camo';
import { ARSENAL, camoName, officialWeapon, pick } from '../../data/mp/arsenal';
import { weaponBuilds } from '../../data/mp/loadouts';
import { useLang } from '../../lib/lang';
import { useT } from '../../lib/i18n';

export default function Weapons() {
  const tr = useT();
  const { lang } = useLang();
  const [box, setBox] = useState<LightboxState>(null);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <PageHead eyebrow="Modern Warfare 4 · Arsenal" title={tr('武器一览')} actions={<ConfidenceBadge level="official" />}>
        {tr('发售时的 32 把武器加近战刀。参数、解锁等级、Apex 配件、介绍和武器图来自官方武器说明（{date} 同步，右上角切换简 / 繁 / 英文）；特殊迷彩条件来自迷彩追踪的数据。', { date: ARSENAL.fetched })}
      </PageHead>
      {CLASSES.map(cls => (
        <section key={cls.id}>
          <SectionTitle meta={tr('{n} 把', { n: cls.weapons.length })}>{tr(cls.name)}</SectionTitle>
          <div className="arsenal-grid">
            {cls.weapons.map(weaponId => {
              const id = slug(weaponId);
              const w = officialWeapon(id);
              const specials = ladder(id, cls.id).filter(item => /^s\d$/.test(item.id));
              const expanded = open === id;
              return (
                <article key={id} className={`panel arsenal-card${expanded ? ' open' : ''}`}>
                  <button type="button" className="arsenal-art" onClick={() => w?.image && setBox({ src: w.image, caption: `${w ? pick(w.name, lang) : weaponId} · ${tr('官方武器图')}` })} disabled={!w?.image}>
                    {w?.thumb ? <img src={w.thumb} alt="" loading="lazy" /> : <span className="mono muted">{tr('暂无官方图')}</span>}
                  </button>
                  <div className="spread">
                    <div>
                      <h3>{w ? pick(w.name, lang) : weaponId}</h3>
                      {lang !== 'en' && w && w.name[lang] !== w.name.en && <div className="note">{w.name.en}</div>}
                    </div>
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
                  {w?.apex && <p className="arsenal-apex"><span className="mono">APEX</span>{pick(w.apex.name, lang)}</p>}
                  {expanded && w && (
                    <div className="arsenal-more">
                      <p className="dim">{pick(w.desc, lang)}</p>
                      {w.apex && <p className="dim"><strong>{pick(w.apex.name, lang)}：</strong>{pick(w.apex.desc, lang)}</p>}
                      {w.attachments.en.length > 0 && <p className="note">{tr('配件类型：')}{(lang === 'en' ? w.attachments.en : w.attachments[lang]).join(' · ')}</p>}
                      <ul className="list">
                        {specials.map(item => (
                          <li key={item.id}><strong>{camoName(item.name, lang)}</strong>{item.level ? ` · Lv ${item.level}` : ''}{lang === 'en' ? ': ' : '：'}{tr(item.req)}{item.dmz ? ` (${tr(item.dmz)})` : ''}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="row" style={{ marginTop: 'auto' }}>
                    {w && <button className="btn small ghost" type="button" onClick={() => setOpen(expanded ? null : id)}>{tr(expanded ? '收起' : '介绍 · 特殊迷彩')}</button>}
                    {weaponBuilds(id) && <Link className="btn small ghost" to={`/mp/loadouts#build-${id}`}>{tr('推荐配件 ›')}</Link>}
                    <Link className="btn small ghost" to="/mp/camo">{tr('迷彩进度 ›')}</Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <p className="note" style={{ marginTop: 12 }}>{tr('Cronen Squall 与 PM-40 Anvil 的官方说明没有附武器图。官方简中 / 繁中版的部分武器名与英文不同（例如 Hyeon Burst：玄铁（点射型）），均按官方译文显示。')}</p>
      {box && <Lightbox box={box} onClose={() => setBox(null)} />}
    </>
  );
}
