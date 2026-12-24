import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';

export const badgeVariants = cva('ui-badge', {
  variants: {
    variant: {
      default: 'ui-badge-default',
      official: 'ui-badge-official',
      confirmed: 'ui-badge-confirmed',
      reported: 'ui-badge-reported',
      conflict: 'ui-badge-conflict',
      unknown: 'ui-badge-unknown',
      accent: 'ui-badge-accent',
      outline: 'ui-badge-outline',
      tierS: 'ui-badge-tierS',
      tierA: 'ui-badge-tierA',
      tierB: 'ui-badge-tierB',
    },
  },
  defaultVariants: { variant: 'default' },
});

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span data-slot="badge" className={clsx(badgeVariants({ variant }), className)} {...props} />;
}
