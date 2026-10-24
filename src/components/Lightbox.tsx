import { useEffect } from 'react';
import { useT } from '../lib/i18n';

export type LightboxState = { src: string; caption: string } | null;

/** Full-size official image over the page; Esc or a click outside closes it. */
export function Lightbox({ box, onClose }: { box: NonNullable<LightboxState>; onClose: () => void }) {
  const tr = useT();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={box.caption} onClick={onClose}>
      <figure onClick={event => event.stopPropagation()}>
        <img src={box.src} alt={box.caption} />
        <figcaption><span>{box.caption}</span><span className="note">©/TM/® 2026 Activision Publishing, Inc. · {tr('官方图片')}</span></figcaption>
      </figure>
      <button className="btn icon" type="button" onClick={onClose} aria-label={tr('关闭')}>✕</button>
    </div>
  );
}
