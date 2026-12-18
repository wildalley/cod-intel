import * as Switch from '@radix-ui/react-switch';

type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function FilterSwitch({ label, checked, onChange }: Props) {
  return <Switch.Root className="filter-switch" checked={checked} onCheckedChange={onChange}>
    <span className="switch-track"><Switch.Thumb className="switch-thumb"/></span>
    {label}
  </Switch.Root>;
}
