import { atTime, formatElapsed } from '@/lib/dates'
import { describeReasons } from '@/lib/readiness'
import { gateTime } from './readinessResults'
import type {
  Assistant, BatonFlag, CarePlan, Child, Handover, Journey, JourneyEvent, ProtocolRun, ReadinessResult,
} from './types'

interface Records {
  journeys: Journey[]
  children: Child[]
  carePlans: CarePlan[]
  assistants: Assistant[]
  results: ReadinessResult[]
  handovers: Handover[]
  flags: BatonFlag[]
  protocolRuns: ProtocolRun[]
}

/** Builds the recorded history from the other mock records, so the log always matches them. */
export const createJourneyEvents = (records: Records): JourneyEvent[] => {
  const events: Omit<JourneyEvent, 'id'>[] = []

  for (const journey of records.journeys) {
    const assistant = records.assistants.find((a) => a.id === journey.assistantId)!.name
    const nameOf = (childId: string) => records.children.find((c) => c.id === childId)!.name
    const add = (event: Omit<JourneyEvent, 'id' | 'journeyId'>) => events.push({ journeyId: journey.id, ...event })

    for (const flag of records.flags.filter((f) => f.journeyId === journey.id)) {
      const detail = `${nameOf(flag.childId)}: ${flag.observation}`
      add({ type: 'Baton flag', title: 'Baton flag raised', detail, childId: flag.childId, actor: flag.raisedBy, at: flag.raisedAt })
      if (flag.viewedAt) {
        add({ type: 'Baton flag', title: 'Baton flag viewed', detail, childId: flag.childId, actor: assistant, at: flag.viewedAt })
      }
    }

    const checkedAt = gateTime(journey)
    if (!checkedAt) continue

    add({
      type: 'Briefing', title: 'Briefing completed', detail: `${journey.childIds.length} children`, childId: null,
      actor: assistant, at: atTime(journey.date, checkedAt, -180),
    })
    for (const result of records.results.filter((r) => r.journeyId === journey.id)) {
      const { childId } = result
      const plan = records.carePlans.find((p) => p.childId === childId)!
      if (plan.requiredMedication) {
        const missing = result.reasons.some((r) => r.code === 'R12')
        add({
          type: 'Medication scan', title: missing ? 'Medication tag not found' : 'Medication tag scanned',
          detail: nameOf(childId), childId, actor: assistant, at: atTime(journey.date, checkedAt, -40),
        })
      }
      add({
        type: 'Gate', title: `Readiness gate: ${result.outcome}`,
        detail: [nameOf(childId), describeReasons(result.reasons)].filter(Boolean).join('. '),
        childId, actor: assistant, at: result.checkedAt,
      })
      if (result.override) {
        add({
          type: 'Override', title: 'Override authorised', detail: `${nameOf(childId)}: ${result.override.reason}`,
          childId, actor: result.override.approver, at: result.override.at,
        })
      }
    }

    if (journey.status === 'Scheduled') continue

    add({
      type: 'Departure', title: 'Journey started', detail: `${journey.childIds.length} children on board`, childId: null,
      actor: assistant, at: atTime(journey.date, journey.departsAt),
    })
    for (const run of records.protocolRuns.filter((p) => p.journeyId === journey.id)) {
      for (const entry of run.log) {
        add({
          type: 'Protocol', title: entry.label, detail: `${nameOf(run.childId)}, at ${formatElapsed(entry.elapsedSeconds)}`,
          childId: run.childId, actor: assistant, at: entry.at,
        })
      }
    }
    for (const handover of records.handovers.filter((h) => h.journeyId === journey.id)) {
      const { childId } = handover
      if (handover.arrivedAt) {
        add({ type: 'Arrival', title: 'Child arrived', detail: nameOf(childId), childId, actor: assistant, at: handover.arrivedAt })
      }
      if (handover.completedAt) {
        add({
          type: 'Handover', title: 'Handover completed', detail: `${nameOf(childId)} to ${handover.recipient.name}`,
          childId, actor: handover.confirmedBy!, at: handover.completedAt,
        })
      }
    }
  }

  return events
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((event, index) => ({ id: `EV-${String(index + 1).padStart(4, '0')}`, ...event }))
}
