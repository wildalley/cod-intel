import { AsyncTool } from './async-tool';
import { lazy, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from './button';

const warmup = () => { void loadPopup().catch(()=>{}); };
const loadPopup = () => import('./filter-popup');
const FilterPopup = lazy(loadPopup);

export type FilterProps = {
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
  onChange: (value: string) => void;
};

export function FilterMenu({ label, value, options, onChange }: FilterProps) {
  const selected = options.find(([id]) => id === value)?.[1] ?? label;
  const [activated, setActivated] = useState(false);
  const trigger = <Button className="filter-trigger" aria-label={label+' · '+selected}
    aria-haspopup="menu" aria-expanded={false} aria-busy={activated}
    onPointerEnter={warmup} onFocus={warmup}
    onClick={() => setActivated(true)}
    onKeyDown={event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActivated(true);
      }
    }}>
    <span>{selected}</span><ChevronDown size={15} aria-hidden/>
  </Button>;
  return activated ? <AsyncTool onClose={()=>setActivated(false)} fallback={trigger}>
    <FilterPopup label={label} value={value} options={options} onChange={onChange}/>
  </AsyncTool> : trigger;
}
