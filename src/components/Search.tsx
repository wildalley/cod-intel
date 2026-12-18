import { Input } from './ui/fields';
import { Button } from './ui/button';
import { Search, X } from 'lucide-react';
import { useRef } from 'react';
import { useT } from '../lib/i18n';

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const tr = useT();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="search">
      <Search aria-hidden/>
      <Input ref={input}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={event => onChange(event.target.value)}
        onKeyDown={event => { if (!event.nativeEvent.isComposing && event.key === 'Escape') onChange(''); }}
      />
      {value && <Button variant="plain" className="search-clear" aria-label={tr('清空')+' · '+placeholder}
        onClick={() => { onChange(''); input.current?.focus(); }}><X aria-hidden/></Button>}
    </div>
  );
}
