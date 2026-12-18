import { ChoiceGroup } from './ui/choice-group';
import { useT } from '../lib/i18n';

export function IntelTabs<T extends string>({ options, current, onChange, label }: {
  options: readonly (readonly [T, string, (string | number)?])[];
  current: T;
  onChange: (id: T) => void;
  label: string;
}) {
  const tr = useT();
  return <ChoiceGroup className="intel-tabs" label={tr(label)} value={current} onChange={onChange}
    options={options.map(([id,name,count]) => ({
      value:id, content:<>{tr(name)}{count != null && <small>{count}</small>}</>,
    }))}/>;
}
