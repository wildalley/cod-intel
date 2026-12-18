import { Minus, Plus } from 'lucide-react';
import { Button } from './button';

type Props = {
  value: number; max?: number; disabledPlus?: boolean;
  minus: string; plus: string; change: (delta: -1 | 1) => void;
};

export function Counter({value, max, disabledPlus, minus, plus, change}: Props) {
  return <span className="intel-stepper">
    <Button size="icon" disabled={value <= 0} aria-label={minus} onClick={()=>change(-1)}><Minus size={15} aria-hidden/></Button>
    <b className="mono" aria-live="polite" aria-atomic="true">{value}{max != null && '/'+max}</b>
    <Button size="icon" disabled={disabledPlus || (max != null && value >= max)} aria-label={plus} onClick={()=>change(1)}><Plus size={15} aria-hidden/></Button>
  </span>;
}
