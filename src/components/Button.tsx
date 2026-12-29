import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cx } from '@/lib/cx'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'accent'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-teal-600 text-white hover:bg-teal-700 border-transparent',
  secondary: 'bg-white text-navy-900 border-navy-200 hover:bg-navy-50',
  danger: 'bg-fail text-white hover:bg-[#84251d] border-transparent',
  ghost: 'text-navy-700 border-transparent hover:bg-navy-50',
  accent: 'bg-baton-400 text-navy-950 hover:bg-baton-500 border-transparent',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-sm gap-1.5',
  md: 'min-h-10 px-4 text-sm gap-2',
  // Large targets for one-handed use on the vehicle.
  lg: 'min-h-14 px-5 text-base gap-2.5',
}

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cx(
    'inline-flex items-center justify-center rounded-lg border font-semibold transition-colors [&_svg]:size-[1.15em] [&_svg]:shrink-0',
    'disabled:cursor-not-allowed disabled:border-line disabled:bg-navy-100 disabled:text-ink-soft',
    variants[variant],
    sizes[size],
    className,
  )

interface StyleProps {
  variant?: Variant
  size?: Size
}

export const Button = ({ variant, size, className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & StyleProps) => (
  <button type={type} className={buttonClass(variant, size, className)} {...props} />
)

export const ButtonLink = ({ variant, size, className, ...props }: LinkProps & StyleProps & { className?: string }) => (
  <Link className={buttonClass(variant, size, className)} {...props} />
)
