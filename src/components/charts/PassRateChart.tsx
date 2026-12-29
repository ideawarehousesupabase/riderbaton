import { useState } from 'react'
import type { WeeklyAssurance } from '@/data/types'
import { cx } from '@/lib/cx'
import { formatDate, formatShortDate } from '@/lib/dates'

const rate = (week: WeeklyAssurance) => Math.round((week.passed / week.childChecks) * 100)

const GRID = [100, 75, 50, 25, 0]

/** Eight-week gate pass rate. One series, so the panel title names it and no legend is needed. */
export function PassRateChart({ weeks }: { weeks: WeeklyAssurance[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)

  return (
    <div>
      {asTable ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-ink-soft">
              <th className="py-1.5 font-medium">Week starting</th>
              <th className="py-1.5 text-right font-medium">Runs checked</th>
              <th className="py-1.5 text-right font-medium">Child checks</th>
              <th className="py-1.5 text-right font-medium">Pass rate</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.weekCommencing} className="border-b border-line tabular-nums last:border-0">
                <td className="py-1.5">{formatDate(week.weekCommencing)}</td>
                <td className="py-1.5 text-right">{week.runsChecked} of {week.runsScheduled}</td>
                <td className="py-1.5 text-right">{week.childChecks}</td>
                <td className="py-1.5 text-right">{rate(week)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative h-52 pt-5 pb-6 pl-10">
          <div className="relative h-full">
            {GRID.map((value) => (
              <div key={value} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${value}%` }}>
                <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-xs text-ink-soft tabular-nums">{value}%</span>
              </div>
            ))}
            <div className="absolute inset-0 flex">
              {weeks.map((week, index) => (
                <button
                  key={week.weekCommencing}
                  type="button"
                  aria-label={`Week starting ${formatDate(week.weekCommencing)}: ${rate(week)}% pass rate`}
                  className="relative flex h-full flex-1 cursor-default items-end justify-center rounded"
                  onMouseEnter={() => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                >
                  <span
                    className={cx('relative w-5 rounded-t bg-teal-600 transition-opacity', active !== null && active !== index && 'opacity-50')}
                    style={{ height: `${rate(week)}%` }}
                  >
                    {index === weeks.length - 1 && active === null && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold text-ink">{rate(week)}%</span>
                    )}
                  </span>
                  <span className="absolute -bottom-6 text-xs whitespace-nowrap text-ink-soft">{formatShortDate(week.weekCommencing)}</span>
                  {active === index && (
                    <span className={cx('absolute top-0 z-10 rounded-lg bg-navy-900 px-3 py-2 text-left text-xs whitespace-nowrap text-white shadow-lg', index > weeks.length / 2 ? 'right-1/2' : 'left-1/2')}>
                      <strong className="block text-sm">{rate(week)}%</strong>
                      {week.passed} of {week.childChecks} child checks passed
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <button type="button" onClick={() => setAsTable(!asTable)} className="mt-3 text-sm font-medium text-teal-700 hover:underline">
        {asTable ? 'View as chart' : 'View as table'}
      </button>
    </div>
  )
}
