import type { OutcomeCounts } from '@/state/selectors'

const parts: { key: keyof OutcomeCounts; label: string; fill: string }[] = [
  { key: 'PASS', label: 'Pass', fill: 'bg-chart-pass' },
  { key: 'ESCALATE', label: 'Escalate', fill: 'bg-chart-escalate' },
  { key: 'FAIL', label: 'Fail', fill: 'bg-chart-fail' },
  { key: 'awaiting', label: 'Awaiting check', fill: 'bg-chart-awaiting' },
]

/** One whole split into outcomes. The legend carries every number, so colour is never the only cue. */
export function OutcomeBar({ counts }: { counts: OutcomeCounts }) {
  const shown = parts.filter((p) => counts[p.key] > 0)
  return (
    <div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {shown.map((p) => (
          <div key={p.key} className={p.fill} style={{ flexGrow: counts[p.key] }} title={`${p.label}: ${counts[p.key]}`} />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
        {parts.map((p) => (
          <li key={p.key} className="text-sm">
            <span className="flex items-center gap-1.5 text-ink-soft">
              <span className={`size-2.5 rounded-sm ${p.fill}`} aria-hidden="true" />
              {p.label}
            </span>
            <span className="text-xl font-semibold text-navy-900">{counts[p.key]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
