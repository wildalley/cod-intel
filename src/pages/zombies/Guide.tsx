import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ZOMBIES_MAPS } from '../../data/zombies/catalog';
import { NotFound } from '../NotFound';
import { LegacyHtml } from './LegacyHtml';

const guides = import.meta.glob<string>('../../data/zombies/guides/*.html', { query: '?raw', import: 'default' });
export const loadGuide = (file: string) => guides[`../../data/zombies/guides/${file}.html`]?.();

export default function Guide() {
  const { slug } = useParams();
  const map = ZOMBIES_MAPS.find(m => m.slug === slug);
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!map) return;
    let alive = true;
    setHtml(null);
    loadGuide(map.file)?.then(text => { if (alive) setHtml(text); });
    document.title = `${map.docTitle} ${map.title} 攻略 · 战术情报站`;
    return () => { alive = false; document.title = 'COD 战术情报站'; };
  }, [map]);

  if (!map) return <NotFound />;
  const index = ZOMBIES_MAPS.indexOf(map);
  const prev = ZOMBIES_MAPS[index - 1];
  const next = ZOMBIES_MAPS[index + 1];
  return (
    <>
      <div className="row note" style={{ marginBottom: 14 }}>
        <Link to="/zombies">僵尸</Link><span>/</span><span>{map.docTitle} {map.title}</span>
      </div>
      {html ? <LegacyHtml html={html} /> : <div className="empty mono">LOADING…</div>}
      <nav className="spread" style={{ maxWidth: 820, margin: '24px auto 0' }} aria-label="其他地图">
        {prev ? <Link className="btn" to={`/zombies/${prev.slug}`}>‹ {prev.docTitle}</Link> : <span />}
        {next ? <Link className="btn" to={`/zombies/${next.slug}`}>{next.docTitle} ›</Link> : <span />}
      </nav>
    </>
  );
}
