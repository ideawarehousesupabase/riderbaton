import { atTime } from '@/lib/dates'
import { describeReasons, evaluateFor, REASON_CODES } from '@/lib/readiness'
import { INCIDENT_JOURNEY_ID } from './journeys'
import type {
  CarePlan, Child, Competency, Journey, Medication, Override, ReadinessResult, TransportException,
} from './types'

/** Afternoon runs whose gate check is already recorded when the demonstration starts. */
const checkedAfternoonRuns: Record<string, string> = {
  'PM-07': '14:55',
  'PM-09': '15:12',
  'PM-18': '15:16',
}

/** Children whose bag had no tag to scan. */
const untagged = ['CH-010']

const overrides: Record<string, { time: string; reason: string }> = {
  'AM-14/CH-004': { time: '07:46', reason: 'Parent travelled with the child this morning' },
  'AM-18/CH-010': { time: '07:51', reason: 'Parent travelled with the child this morning' },
}

/** Time the gate was run, or null when the run has not been checked yet. */
export const gateTime = (journey: Journey): string | null => {
  if (journey.id === INCIDENT_JOURNEY_ID) return '15:20'
  if (journey.period === 'PM') return checkedAfternoonRuns[journey.id] ?? null
  const [h, m] = journey.departsAt.split(':').map(Number)
  const minutes = h * 60 + m - 8
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

interface Records {
  journeys: Journey[]
  children: Child[]
  carePlans: CarePlan[]
  competencies: Competency[]
  medications: Medication[]
}

/** Results come from the same rules the live gate uses, so every screen agrees with the registers. */
export const createReadinessResults = (records: Records): ReadinessResult[] =>
  records.journeys.flatMap((journey) => {
    const time = gateTime(journey)
    if (!time) return []
    return journey.childIds.map((childId, index) => {
      const scan = untagged.includes(childId) ? 'missing' : 'matched'
      const evaluation = evaluateFor(records, journey.assistantId, childId, scan, journey.date)
      const recorded = overrides[`${journey.id}/${childId}`]
      const override: Override | null = recorded
        ? { reason: recorded.reason, approver: 'J. Marsh, Duty Officer', at: atTime(journey.date, recorded.time) }
        : null
      return {
        ...evaluation,
        id: `RES-${journey.id}-${childId}`,
        journeyId: journey.id,
        childId,
        assistantId: journey.assistantId,
        checkedAt: atTime(journey.date, time, index * 9),
        override,
      }
    })
  })

export const createExceptions = (results: ReadinessResult[]): TransportException[] =>
  results
    .filter((r) => r.outcome !== 'PASS')
    .map((r) => ({
      id: `EXC-${r.journeyId}-${r.childId}`,
      journeyId: r.journeyId,
      childId: r.childId,
      assistantId: r.assistantId,
      kind: 'Readiness',
      outcome: r.outcome as TransportException['outcome'],
      reasons: r.reasons,
      summary: describeReasons(r.reasons),
      owner: REASON_CODES[r.reasons[0].code].owner,
      status: r.journeyId === INCIDENT_JOURNEY_ID ? 'Resolved' : r.override ? 'Overridden' : 'Escalated',
      raisedAt: r.checkedAt,
    }))
