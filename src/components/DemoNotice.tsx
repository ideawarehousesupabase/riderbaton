import { RotateCcw } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/dates'
import { resetDemo, useDemo } from '@/state/store'
import { useClock } from '@/state/useClock'
import { useToast } from './Toast'

export function DemoClock() {
  const { today } = useDemo()
  const now = useClock(5000)
  return (
    <span className="text-sm whitespace-nowrap tabular-nums" title="The demonstration clock starts at 15:20 so the afternoon runs are ready to show">
      {formatDate(today)}, {formatTime(now)}
      <span className="ml-1.5 opacity-75">demo time</span>
    </span>
  )
}

export function ResetDemoButton({ className }: { className?: string }) {
  const toast = useToast()
  return (
    <button type="button" className={className} onClick={() => { resetDemo(); toast('Demonstration data reset') }}>
      <RotateCcw className="size-4" aria-hidden="true" />
      Reset demo data
    </button>
  )
}
