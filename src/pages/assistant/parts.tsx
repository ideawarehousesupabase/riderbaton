import { Flag } from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge } from '@/components/Badge'
import type { BatonFlag, Journey } from '@/data/types'
import { formatTime } from '@/lib/dates'

export const RunHeading = ({ title, journey, children }: { title: string; journey: Journey; children?: ReactNode }) => (
  <header className="mb-4">
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-xl font-semibold tracking-tight text-navy-900">{title}</h1>
      <StatusBadge status={journey.status} />
    </div>
    <p className="mt-0.5 text-ink-soft">Run {journey.code}. {children}</p>
  </header>
)

export const ChildCard = ({ name, aside, children }: { name: string; aside?: ReactNode; children: ReactNode }) => (
  <section aria-label={name} className="rounded-xl border border-line bg-white p-4">
    <div className="flex items-start justify-between gap-3">
      <h2 className="text-lg font-semibold text-navy-900">{name}</h2>
      {aside}
    </div>
    {children}
  </section>
)

/** School observations for this run. They prompt the assistant and expire when the run ends. */
export const FlagList = ({ flags }: { flags: BatonFlag[] }) =>
  flags.length > 0 && (
    <ul className="mt-3 space-y-2">
      {flags.map((flag) => (
        <li key={flag.id} className="flex gap-2.5 rounded-lg bg-baton-100 px-3 py-2.5">
          <Flag className="mt-0.5 size-4.5 shrink-0 text-escalate" aria-hidden="true" />
          <div>
            <p className="font-semibold text-navy-950">{flag.observation}</p>
            <p className="text-sm text-navy-800">{flag.raisedBy}, {formatTime(flag.raisedAt)}. This run only.</p>
          </div>
        </li>
      ))}
    </ul>
  )

export const StickyAction = ({ children }: { children: ReactNode }) => <div className="mt-5 space-y-3">{children}</div>
