import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { clsx } from 'clsx';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  title?: string;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  translate,
}: {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  translate?: 'yes' | 'no';
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      translate={translate}
      className={clsx('ui-segmented', className)}
      value={value}
      onValueChange={next => {
        if (next) onChange(next as T);
      }}
    >
      {options.map(option => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          title={option.title}
          className="ui-segmented-item"
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
