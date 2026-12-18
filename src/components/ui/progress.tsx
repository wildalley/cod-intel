import * as Progress from '@radix-ui/react-progress';

export function Meter({label, value, max = 100}: {label: string; value: number; max?: number}) {
  const amount = Math.max(0, Math.min(value, max));
  return <Progress.Root className="bar intel-meter" aria-label={label} max={max} value={amount}>
    <Progress.Indicator className="meter-fill" style={{transform:'translateX('+(100*amount/max-100)+'%)'}}/>
  </Progress.Root>;
}
