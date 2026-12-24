import { Modal } from './ui/lazy-dialog';
import { X } from 'lucide-react';
import { useT } from '../lib/i18n';
import { Button } from './ui/button';

export type LightboxState = { src: string; caption: string; credit?: string } | null;

export function Lightbox({ box, onClose }: { box: NonNullable<LightboxState>; onClose: () => void }) {
  const tr = useT();
  return <Modal overlay="lightbox" className="image-frame" title={box.caption} onClose={onClose}>
    <figure>
      <img src={box.src} alt={box.caption}/>
      <figcaption><span>{box.caption}</span><span className="note">{box.credit ?? <>©/TM/® 2026 Activision Publishing, Inc. · {tr('官方图片')}</>}</span></figcaption>
    </figure>
    <Button size="icon" onClick={onClose} aria-label={tr('关闭')}><X size={18} aria-hidden/></Button>
  </Modal>;
}
