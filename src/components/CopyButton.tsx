import { Button } from './ui/button';
import { TextArea } from './ui/fields';
import { Modal } from './ui/lazy-dialog';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../lib/i18n';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const tr = useT();
  const [copied, setCopied] = useState('');
  const [manual, setManual] = useState(false);
  const close = () => setManual(false);
  return <>
    <Button size="sm" aria-live="polite" onClick={async () => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(value);
        window.setTimeout(() => setCopied(''), 1800);
      } catch { setManual(true); }
    }}>
      {copied === value ? <Check size={14} aria-hidden/> : <Copy size={14} aria-hidden/>}
      {copied === value ? tr('已复制') : label}
    </Button>
    {manual && <Modal title={tr('复制以下内容')} overlay="intel-overlay" className="intel-window" onClose={close}>
      <label className="field">{tr('复制以下内容')}
        <TextArea readOnly rows={5} value={value} onFocus={e=>e.currentTarget.select()}/>
      </label>
      <div className="dialog-actions"><Button onClick={close}>{tr('关闭')}</Button></div>
    </Modal>}
  </>;
}
