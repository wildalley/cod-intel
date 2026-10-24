import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ZOMBIES_MAPS } from '../../data/zombies/catalog';
import { NotFound } from '../NotFound';
import { LegacyHtml } from './LegacyHtml';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

const guides = import.meta.glob<string>('../../data/zombies/guides/*.html', { query: '?raw', import: 'default' });
export const loadGuide = (file: string) => guides[`../../data/zombies/guides/${file}.html`]?.();

export default function Guide() {
  const tr = useT();
  const { lang } = useLang();
  const { slug } = useParams();
  const map = ZOMBIES_MAPS.find(m => m.slug === slug);
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!map) return;
    let alive = true;
    setHtml(null);
    loadGuide(map.file)?.then(text => { if (alive) setHtml(text); });
    document.title = `${lang === 'en' ? map.title : `${map.docTitle} ${map.title}`} ${tr('攻略')} · ${tr('战术情报站')}`;
    return () => { alive = false; document.title = tr('COD 战术情报站'); };
  }, [map, lang, tr]);

  if (!map) return <NotFound />;
  const index = ZOMBIES_MAPS.indexOf(map);
  const prev = ZOMBIES_MAPS[index - 1];
  const next = ZOMBIES_MAPS[index + 1];
  return (
    <>
      <div className="row note" style={{ marginBottom: 14 }}>
        <Link to="/zombies">{tr('僵尸')}</Link><span>/</span><span>{lang === 'en' ? map.title : `${map.docTitle} ${map.title}`}</span>
      </div>
      {lang === 'en' && <p className="callout info" style={{ maxWidth: 820, margin: '0 auto 14px' }}>{tr('这篇攻略目前只有中文。')}</p>}
      {html ? <LegacyHtml html={html} /> : <div className="empty mono">LOADING…</div>}
      <nav className="spread" style={{ maxWidth: 820, margin: '24px auto 0' }} aria-label={tr('其他地图')}>
        {prev ? <Link className="btn" to={`/zombies/${prev.slug}`}>‹ {lang === 'en' ? prev.title : prev.docTitle}</Link> : <span />}
        {next ? <Link className="btn" to={`/zombies/${next.slug}`}>{lang === 'en' ? next.title : next.docTitle} ›</Link> : <span />}
      </nav>
    </>
  );
}
