import * as Box from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

export function Checkbox({checked, onChange, children, label, className='check'}: {
  checked: boolean; onChange: (value:boolean) => void; children: ReactNode;
  label?: string; className?: string;
}) {
  return <Box.Root className={'intel-check '+className} aria-label={label} checked={checked}
    onCheckedChange={next=>onChange(next===true)}>
    <span className="check-square"><Box.Indicator><Check size={15} strokeWidth={3} aria-hidden/></Box.Indicator></span>
    {children}
  </Box.Root>;
}
