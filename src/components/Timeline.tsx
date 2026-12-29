import {
  BookOpenCheck, CloudUpload, DoorOpen, Flag, Handshake, MapPin, QrCode, ShieldCheck, Stamp, Timer, Users,
  type LucideIcon,
} from 'lucide-react'
import type { JourneyEvent, JourneyEventType } from '@/data/types'
import { formatTime } from '@/lib/dates'
import { EmptyState } from './Panel'

const icons: Record<JourneyEventType, LucideIcon> = {
  Briefing: BookOpenCheck,
  Boarding: Users,
  'Medication scan': QrCode,
  Gate: ShieldCheck,
  Override: Stamp,
  Departure: DoorOpen,
  'Baton flag': Flag,
  Protocol: Timer,
  Arrival: MapPin,
  Handover: Handshake,
  Sync: CloudUpload,
}

export function Timeline({ events, showRun }: { events: JourneyEvent[]; showRun?: (journeyId: string) => string }) {
  if (!events.length) return <EmptyState title="No events recorded yet" />
  return (
    <ol className="space-y-4">
      {events.map((event) => {
        const Icon = icons[event.type]
        return (
          <li key={event.id} className="grid grid-cols-[2rem_1fr_auto] gap-x-3">
            <span className="grid size-8 place-items-center rounded-full bg-navy-50 text-navy-700">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-navy-900">{event.title}</p>
              <p className="text-sm break-words text-ink-soft">{event.detail}</p>
              <p className="text-xs text-ink-soft">
                {showRun && `${showRun(event.journeyId)} · `}
                {event.actor}
                {event.queued && ' · Queued on device'}
              </p>
            </div>
            <time dateTime={event.at} className="text-sm text-ink-soft tabular-nums">{formatTime(event.at)}</time>
          </li>
        )
      })}
    </ol>
  )
}
