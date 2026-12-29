import { formatDate, formatTime } from '@/lib/dates'
import { useDemo } from '@/state/store'
import { useClock } from '@/state/useClock'

export function DemoClock() {
  const { today } = useDemo()
  const now = useClock(5000)
  return (
    <span className="text-sm whitespace-nowrap tabular-nums">
      {formatDate(today)}, {formatTime(now)}
    </span>
  )
}
