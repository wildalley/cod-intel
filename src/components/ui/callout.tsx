import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';

export const calloutVariants = cva('ui-callout', {
  variants: {
    variant: {
      warning: '',
      info: 'ui-callout-info',
      accent: 'ui-callout-accent',
      success: 'ui-callout-success',
    },
  },
  defaultVariants: { variant: 'warning' },
});

export type CalloutProps = ComponentProps<'div'> & VariantProps<typeof calloutVariants>;

export function Callout({ variant, className, children, ...props }: CalloutProps) {
  return (
    <div data-slot="callout" className={clsx(calloutVariants({ variant }), className)} {...props}>
      <div className="ui-callout-body">{children}</div>
    </div>
  );
}
