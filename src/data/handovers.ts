import { atTime } from '@/lib/dates'
import type { Child, Handover, Journey } from './types'

/** PM-07 is part-way through its drop-offs. CH-005 has arrived and is waiting for confirmation. */
const pm07: Record<string, { arrived: string; completed?: string }> = {
  'CH-006': { arrived: '15:12', completed: '15:13' },
  'CH-007': { arrived: '15:15', completed: '15:16' },
  'CH-005': { arrived: '15:19' },
}

export const createHandovers = (journeys: Journey[], children: Child[]): Handover[] =>
  journeys.flatMap((journey) =>
    journey.childIds.map((childId, index): Handover => {
      const child = children.find((c) => c.id === childId)!
      const recipient = journey.period === 'AM' ? child.schoolContact : child.namedAdult
      const base = { id: `HO-${journey.id}-${childId}`, journeyId: journey.id, childId, recipient }
      if (journey.status === 'Completed') {
        const arrived = atTime(journey.date, journey.arrivesAt, (index - journey.childIds.length) * 60)
        return {
          ...base,
          status: 'Completed',
          arrivedAt: arrived,
          completedAt: new Date(Date.parse(arrived) + 40_000).toISOString(),
          confirmedBy: recipient.name,
        }
      }
      const progress = journey.id === 'PM-07' ? pm07[childId] : undefined
      return {
        ...base,
        status: progress ? (progress.completed ? 'Completed' : 'Arrived') : 'Pending',
        arrivedAt: progress ? atTime(journey.date, progress.arrived) : null,
        completedAt: progress?.completed ? atTime(journey.date, progress.completed) : null,
        confirmedBy: progress?.completed ? recipient.name : null,
      }
    }),
  )
