import type { DemoState } from '@/data/types'
import { findAssistant, findJourney, findRoute, operatorName, schoolName, synced, vehicleFor } from '@/state/selectors'

/** Collects every record for one journey, ready to show or export. */
export function buildEvidencePack(state: DemoState, journeyId: string) {
  const journey = findJourney(state, journeyId)
  if (!journey) return null
  const route = findRoute(state, journey.routeId)!
  const ofJourney = <T extends { journeyId: string }>(records: T[]) => records.filter((r) => r.journeyId === journeyId)
  const allEvents = ofJourney(state.events)
  const events = synced(allEvents).sort((a, b) => a.at.localeCompare(b.at))

  return {
    journey,
    route,
    operator: operatorName(state, route.operatorId),
    school: schoolName(state, route.schoolId),
    vehicle: vehicleFor(state, journey.vehicleId),
    assistant: findAssistant(state, journey.assistantId)!,
    results: synced(ofJourney(state.readinessResults)),
    medicationScans: events.filter((e) => e.type === 'Medication scan'),
    flags: ofJourney(state.batonFlags),
    protocolRuns: ofJourney(state.protocolRuns).filter((p) => !state.offlineSince || p.startedAt < state.offlineSince),
    handovers: synced(ofJourney(state.handovers)),
    events,
    queuedCount: allEvents.length - events.length,
  }
}

export type EvidencePack = NonNullable<ReturnType<typeof buildEvidencePack>>

/** Journeys with a recorded gate result, newest first. */
export const evidenceJourneys = (state: DemoState) => {
  const checked = new Set(synced(state.readinessResults).map((r) => r.journeyId))
  return state.journeys
    .filter((j) => checked.has(j.id))
    .sort((a, b) => b.date.localeCompare(a.date) || b.departsAt.localeCompare(a.departsAt))
}
