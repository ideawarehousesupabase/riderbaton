import { addDays } from '@/lib/dates'
import { allocations } from './allocations'
import { children } from './children'
import { routes } from './routes'
import type { ISODate, Journey, JourneyStatus, RunPeriod } from './types'

const timetable: Record<string, Record<RunPeriod, [departs: string, arrives: string]>> = {
  'RT-14': { AM: ['07:50', '08:40'], PM: ['15:30', '16:15'] },
  'RT-07': { AM: ['07:45', '08:35'], PM: ['15:05', '15:50'] },
  'RT-18': { AM: ['07:55', '08:45'], PM: ['15:40', '16:25'] },
  'RT-02': { AM: ['07:40', '08:40'], PM: ['15:45', '16:35'] },
  'RT-09': { AM: ['08:00', '08:45'], PM: ['15:35', '16:20'] },
  'RT-21': { AM: ['08:05', '08:50'], PM: ['15:50', '16:30'] },
}

/** The demonstration starts mid-afternoon: morning runs are done and PM-07 is on the road. */
const statusOf = (routeId: string, period: RunPeriod): JourneyStatus => {
  if (period === 'AM') return 'Completed'
  return routeId === 'RT-07' ? 'In progress' : 'Scheduled'
}

const createJourney = (routeId: string, period: RunPeriod, date: ISODate): Journey => {
  const code = `${period}-${routeId.slice(3)}`
  const [departsAt, arrivesAt] = timetable[routeId][period]
  return {
    id: code,
    code,
    routeId,
    period,
    date,
    assistantId: allocations.find((a) => a.routeId === routeId && a.period === period)!.assistantId,
    vehicleId: routes.find((r) => r.id === routeId)!.vehicleId,
    childIds: children.filter((c) => c.routeId === routeId).map((c) => c.id),
    departsAt,
    arrivesAt,
    status: statusOf(routeId, period),
  }
}

/** Completed run from two days ago that includes a seizure protocol, used for the evidence pack. */
export const INCIDENT_JOURNEY_ID = 'PM-09-INCIDENT'

export const createJourneys = (today: ISODate): Journey[] => [
  ...routes.flatMap((route) => (['AM', 'PM'] as const).map((period) => createJourney(route.id, period, today))),
  { ...createJourney('RT-09', 'PM', addDays(today, -2)), id: INCIDENT_JOURNEY_ID, status: 'Completed' },
]
