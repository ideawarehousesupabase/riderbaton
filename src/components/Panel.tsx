import { ArrowLeft } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '@/lib/cx'

interface PanelProps {
  title?: string
  note?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  /** Removes inner padding, for tables that run edge to edge. */
  flush?: boolean
}

export function Panel({ title, note, action, children, className, flush }: PanelProps) {
  const id = useId()
  return (
    <section aria-labelledby={title ? id : undefined} className={cx('min-w-0 rounded-xl border border-line bg-white', className)}>
      {title && (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3">
          <div>
            <h2 id={id} className="font-semibold text-navy-900">{title}</h2>
            {note && <p className="mt-0.5 text-sm text-ink-soft">{note}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cx(!flush && 'px-5 pb-5', !flush && !title && 'pt-5')}>{children}</div>
    </section>
  )
}

interface PageHeaderProps {
  title: string
  description?: ReactNode
  back?: { label: string; to: string }
  action?: ReactNode
}

export const PageHeader = ({ title, description, back, action }: PageHeaderProps) => (
  <header className="mb-6">
    {back && (
      <Link to={back.to} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {back.label}
      </Link>
    )}
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{title}</h1>
        {description && <p className="mt-1 max-w-[70ch] text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  </header>
)

export const Details = ({ items }: { items: [label: string, value: ReactNode][] }) => (
  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
    {items.map(([label, value]) => (
      <div key={label} className="min-w-0">
        <dt className="text-sm text-ink-soft">{label}</dt>
        <dd className="mt-0.5 font-medium break-words">{value}</dd>
      </div>
    ))}
  </dl>
)

export const EmptyState = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="px-5 py-10 text-center">
    <p className="font-medium text-navy-900">{title}</p>
    {children && <div className="mt-1 text-sm text-ink-soft">{children}</div>}
  </div>
)

interface StatProps {
  label: string
  value: ReactNode
  note?: string
  tone?: 'normal' | 'warn' | 'bad'
  to?: string
}

export function Stat({ label, value, note, tone = 'normal', to }: StatProps) {
  const id = useId()
  const colour = { normal: 'text-navy-900', warn: 'text-escalate', bad: 'text-fail' }[tone]
  return (
    <div role="group" aria-labelledby={id} className={cx('relative rounded-xl border border-line bg-white p-4', to && 'transition-colors hover:border-teal-600')}>
      <p id={id} className="text-sm text-ink-soft">
        {to ? <Link to={to} className="after:absolute after:inset-0">{label}</Link> : label}
      </p>
      <p className={cx('mt-1 text-3xl font-semibold tracking-tight', colour)}>{value}</p>
      {note && <p className="mt-1 text-sm text-ink-soft">{note}</p>}
    </div>
  )
}
