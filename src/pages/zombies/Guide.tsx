import { Button } from '../../components/ui/button';
import { GuideChapters } from './GuideChapters';
import { STORAGE_PREFIX, writeStored } from '../../lib/storage';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ZOMBIES_MAPS } from '../../data/zombies/catalog';
import { NotFound } from '../NotFound';
import { LegacyHtml } from './LegacyHtml';
import { useT } from '../../lib/i18n';
import { useLang } from '../../lib/lang';

const guides = import.meta.glob<string>('../../data/zombies/guides/*.html', { query: '?raw', import: 'default' });
export function useGuide(file?: string) {
  const [result, setResult] = useState<{file:string; text?:string; error?:unknown}>();
  useEffect(() => {
    if (!file) return;
    const load = guides[`../../data/zombies/guides/${file}.html`];
    if (!load) throw new Error('Missing guide: '+file);
    let alive = true;
    load().then(text=>{ if (alive) setResult({file,text}); },
      error=>{ if (alive) setResult({file,error}); });
    return ()=>{ alive = false; };
  }, [file]);
  if (!result || result.file !== file) return null;
  if (result.error) throw result.error;
  return result.text;
}

export default function Guide() {
  const tr = useT();
  const { lang } = useLang();
  const { slug } = useParams();
  const map = ZOMBIES_MAPS.find(m => m.slug === slug);
  const html = useGuide(map?.file);

  useEffect(() => {
    if (!map) return;
    writeStored(STORAGE_PREFIX+'last-guide', map.slug);
    document.title = `${lang === 'en' ? map.title : map.docTitle} ${tr('攻略')} · ${tr('战术情报站')}`;
    return () => { document.title = tr('COD 战术情报站'); };
  }, [map, lang, tr]);

  if (!map) return <NotFound />;
  const series = ZOMBIES_MAPS.filter(m=>m.game===map.game);
  const index = series.indexOf(map);
  const prev = series[index - 1];
  const next = series[index + 1];
  return (
    <>
      {html && <GuideChapters key={map.slug} map={map}/>}
      {lang === 'en' && <p className="callout info" style={{ maxWidth: 820, margin: '0 auto 14px' }}>{tr('这篇攻略目前只有中文。')}</p>}
      {html ? <LegacyHtml html={html} /> : <div className="empty mono">{tr('LOADING…')}</div>}
      <nav className="spread" style={{ maxWidth: 820, margin: '24px auto 0' }} aria-label={tr('其他地图')}>
        {prev ? <Button asChild><Link to={`/zombies/${prev.slug}`}>‹ {lang === 'en' ? prev.title : prev.docTitle}</Link></Button> : <span />}
        {next ? <Button asChild><Link to={`/zombies/${next.slug}`}>{lang === 'en' ? next.title : next.docTitle} ›</Link></Button> : <span />}
      </nav>
    </>
  );
}
