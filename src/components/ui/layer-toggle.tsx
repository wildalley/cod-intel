import { Button } from './button';
import type { ReactNode } from 'react';

export function LayerToggle({active, onToggle, title, children}: {
  active: boolean; onToggle: () => void; title?: string; children: ReactNode;
}) {
  return <Button variant="plain" className={'layer-chip'+(active ? ' on' : '')} title={title}
    aria-pressed={active} onClick={onToggle}>{children}</Button>;
}
