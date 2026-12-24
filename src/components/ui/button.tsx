// Adapted from shadcn/ui's New York Button. See public/shadcn-license.txt.
import type { ComponentProps } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { clsx } from 'clsx';

export const buttonVariants = cva('btn', {
  variants: {
    variant: {
      default: '',
      plain: '',
      primary: 'primary',
      secondary: 'secondary',
      outline: 'outline',
      ghost: 'ghost',
      danger: 'danger',
    },
    size: {
      default: '',
      sm: 'small',
      lg: 'large',
      icon: 'icon',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

export type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ asChild, variant, size, className, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : 'button'}
      className={clsx(variant !== 'plain' && buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
