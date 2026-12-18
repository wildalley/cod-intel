import * as Group from '@radix-ui/react-toggle-group';
import type { CSSProperties, ReactNode } from 'react';

type Choice<T> = { value: T; content: ReactNode; style?: CSSProperties; className?: string };

export function ChoiceGroup<T extends string>({label, className, value, options, onChange}: {
  label: string; className: string; value: T; options: readonly Choice<T>[]; onChange: (value:T) => void;
}) {
  // Empty string is a valid "all" filter, while Radix reserves it for deselection.
  return <Group.Root type="single" role="radiogroup" aria-label={label} className={className}
    value={'id:'+value} onValueChange={id => {
      const option = options.find(item => 'id:'+item.value === id);
      if (option) onChange(option.value);
    }}>
    {options.map(item => <Group.Item key={item.value} value={'id:'+item.value}
      className={item.className} style={item.style}>{item.content}</Group.Item>)}
  </Group.Root>;
}
