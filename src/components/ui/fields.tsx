import { useState, type ComponentProps } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from './button';

export function Input({className='', bare=false, ...props}: ComponentProps<'input'> & {bare?:boolean}) {
  return <input data-slot="input" {...props} className={bare ? className : 'input intel-input '+className}/>;
}

export function TextArea({className='', ...props}: ComponentProps<'textarea'>) {
  return <textarea {...props} className={'input intel-input '+className}/>;
}

type QuantityProps = {
  label: string; value: number | undefined; min?: number; max?: number;
  onChange: (value:number) => void; onClear?: () => void;
  minus?: string; plus?: string;
};

export function Quantity({label, value, min=0, max=Number.MAX_SAFE_INTEGER, onChange, onClear, minus, plus}: QuantityProps) {
  const [blank, setBlank] = useState(false);
  const n = value ?? min;
  const update = (v:number) => {
    if (!Number.isFinite(v)) return;
    setBlank(false);
    onChange(Math.min(max,Math.max(min,Math.floor(v))));
  };
  return <span className="plan-stepper" role="group" aria-label={label}>
    <Button variant="plain" disabled={n<=min} aria-label={minus ?? label+' −1'} onClick={()=>update(n-1)}>
      <Minus size={15} aria-hidden/>
    </Button>
    <Input type="number" inputMode="numeric" className="mono" min={min} max={max} placeholder="—"
      aria-label={label} value={blank?'':value ?? ''} onFocus={e=>e.target.select()}
      onBlur={()=>setBlank(false)} onChange={e=>{
        if (!e.target.value) {
          setBlank(true);
          if (onClear) onClear(); else onChange(min);
        } else update(e.target.valueAsNumber);
      }}/>
    <Button variant="plain" disabled={n>=max} aria-label={plus ?? label+' +1'} onClick={()=>update(n+1)}>
      <Plus size={15} aria-hidden/>
    </Button>
  </span>;
}
