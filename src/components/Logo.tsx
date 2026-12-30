import mark from '@/assets/logo-mark.png'
import navyLettering from '@/assets/logo-wordmark-navy.png'
import whiteLettering from '@/assets/logo-wordmark-white.png'
import { cx } from '@/lib/cx'

interface LogoProps {
  onDark?: boolean
  /** Shield above the lettering, for large spaces. The default is side by side, for headers. */
  stacked?: boolean
  className?: string
}

export const Logo = ({ onDark = false, stacked = false, className }: LogoProps) => (
  <span className={cx('inline-flex shrink-0 items-center', stacked ? 'flex-col gap-3' : 'gap-2.5', className)}>
    <img src={mark} alt="" width={376} height={400} className={cx('w-auto', stacked ? 'h-36' : 'h-10')} />
    <img
      src={onDark ? whiteLettering : navyLettering}
      alt="RideBaton School Transport"
      width={717}
      height={168}
      className={cx('w-auto', stacked ? 'h-14' : 'h-[1.875rem]')}
    />
  </span>
)
