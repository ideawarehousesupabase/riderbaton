import { AlertTriangle, CheckCircle2, Clock, MinusCircle, XCircle, type LucideIcon } from 'lucide-react'
import type { CheckState, ReadinessOutcome } from '@/data/types'
import { cx } from '@/lib/cx'

type Tone = 'good' | 'warn' | 'bad' | 'neutral' | 'info'

const tones: Record<Tone, { className: string; icon: LucideIcon }> = {
  good: { className: 'bg-pass-bg text-pass border-pass-line', icon: CheckCircle2 },
  warn: { className: 'bg-escalate-bg text-escalate border-escalate-line', icon: AlertTriangle },
  bad: { className: 'bg-fail-bg text-fail border-fail-line', icon: XCircle },
  neutral: { className: 'bg-navy-50 text-ink-soft border-line', icon: MinusCircle },
  info: { className: 'bg-teal-50 text-teal-800 border-teal-200', icon: Clock },
}

/** Every status word used in the prototype and the tone it carries. */
const statusTones: Record<string, Tone> = {
  PASS: 'good', ESCALATE: 'warn', FAIL: 'bad', 'Awaiting check': 'neutral',
  Valid: 'good', Expiring: 'warn', Expired: 'bad', 'None recorded': 'neutral', Missing: 'bad',
  Approved: 'good', 'Awaiting approval': 'warn',
  Current: 'good', 'Version mismatch': 'bad', 'Review overdue': 'bad', 'Review due': 'warn',
  Escalated: 'warn', Overridden: 'info', Resolved: 'good',
  Scheduled: 'neutral', 'In progress': 'info', Completed: 'good',
  Pending: 'neutral', Arrived: 'info', 'Not present': 'bad',
  Active: 'good', Inactive: 'neutral', Confirmed: 'good', 'Action needed': 'warn', Ready: 'good',
  High: 'bad', Medium: 'warn', Expires: 'neutral', 'Ready to travel': 'good', 'Needs attention': 'warn',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { className: tone, icon: Icon } = tones[statusTones[status] ?? 'neutral']
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap', tone, className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {status}
    </span>
  )
}

export function OutcomeBadge({ outcome, large }: { outcome: ReadinessOutcome | null; large?: boolean }) {
  return <StatusBadge status={outcome ?? 'Awaiting check'} className={large ? 'px-3 py-1 text-sm' : undefined} />
}

const checkLabels: Record<CheckState, { label: string; tone: Tone }> = {
  ok: { label: 'OK', tone: 'good' },
  issue: { label: 'Issue', tone: 'bad' },
  pending: { label: 'Not scanned', tone: 'neutral' },
  'not-required': { label: 'Not required', tone: 'neutral' },
}

/** Quiet inline status for the plan, competency and medication checks. */
export function CheckLabel({ state }: { state: CheckState }) {
  const { label, tone } = checkLabels[state]
  const Icon = tones[tone].icon
  const colour = { good: 'text-pass', bad: 'text-fail', warn: 'text-escalate', neutral: 'text-ink-soft', info: 'text-teal-700' }[tone]
  return (
    <span className={cx('inline-flex items-center gap-1 text-sm whitespace-nowrap', colour)}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  )
}

export const ReasonTag = ({ code }: { code: string }) => (
  <span className="self-start rounded border border-line bg-white px-1.5 py-0.5 font-mono text-xs font-semibold text-navy-900">{code}</span>
)
