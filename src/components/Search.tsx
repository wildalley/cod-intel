import { Input } from './ui/fields';
import { Button } from './ui/button';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const tr = useT();
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (!composing.current) setDraft(value);
  }, [value]);

  const clear = () => {
    composing.current = false;
    setDraft('');
    onChange('');
    input.current?.focus();
  };

  return (
    <div className="search">
      <Search aria-hidden/>
      <Input ref={input}
        type="search"
        value={draft}
        placeholder={placeholder}
        aria-label={placeholder}
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={event => {
          composing.current = false;
          const next = event.currentTarget.value;
          setDraft(next);
          onChange(next);
        }}
        onChange={event => {
          const next = event.target.value;
          setDraft(next);
          if (!composing.current && !(event.nativeEvent as InputEvent).isComposing) onChange(next);
        }}
        onKeyDown={event => { if (!composing.current && !event.nativeEvent.isComposing && event.key === 'Escape') clear(); }}
      />
      {draft && <Button variant="plain" className="search-clear" aria-label={tr('清空')+' · '+placeholder}
        onClick={clear}><X aria-hidden/></Button>}
    </div>
  );
}
