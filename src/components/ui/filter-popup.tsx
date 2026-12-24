import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from './button';
import type { FilterProps } from './filter-menu';

export default function FilterPopup({ label, value, options, onChange, className }: FilterProps) {
  const selected = options.find(([id]) => id === value)?.[1] ?? label;
  return (
    <Menu.Root defaultOpen modal={false}>
      <Menu.Trigger asChild>
        <Button className={clsx('filter-trigger', className)} aria-label={label + ' · ' + selected}>
          <span>{selected}</span>
          <ChevronDown size={15} aria-hidden />
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="filter-menu" sideOffset={6} align="start" collisionPadding={12}>
          <Menu.Label>{label}</Menu.Label>
          <Menu.RadioGroup value={value} onValueChange={onChange}>
            {options.map(([id, name]) => (
              <Menu.RadioItem value={id} key={id} textValue={name}>
                {name}
                <Menu.ItemIndicator><Check size={16} aria-hidden /></Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
