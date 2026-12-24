import type { ComponentProps } from 'react';
import { clsx } from 'clsx';

export function Kbd({ grid = false, className, ...props }: ComponentProps<'kbd'> & { grid?: boolean }) {
  return <kbd data-slot="kbd" className={clsx(grid ? 'ui-kbd-grid' : 'ui-kbd', className)} {...props} />;
}
