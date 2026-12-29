import { cx } from '@/lib/cx'

export const LogoMark = ({ className = 'size-8' }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#ffb020" />
    <path d="M16 6l8 3v6.500c0 5-3.400 8.600-8 10.500-4.600-1.900-8-5.500-8-10.500V9z" fill="#14284b" />
    <path d="M12.200 16l2.700 2.700 5-5.200" fill="none" stroke="#ffb020" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Logo = ({ onDark = false, className }: { onDark?: boolean; className?: string }) => (
  <span className={cx('inline-flex items-center gap-2.5 font-brand text-lg font-semibold tracking-tight', onDark ? 'text-white' : 'text-navy-900', className)}>
    <LogoMark />
    RideBaton
  </span>
)
