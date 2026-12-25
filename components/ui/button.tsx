import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import * as React from 'react'
const styles = cva('btn', {
  variants: {
    variant: { default: 'primary', outline: 'outline-btn', ghost: 'ghost', danger: 'danger' },
    size: { default: '', sm: 'small', icon: 'iconbtn' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})
export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof styles> & { asChild?: boolean }) {
  const Component = asChild ? Slot : 'button'
  return <Component className={cn(styles({ variant, size }), className)} {...props} />
}
