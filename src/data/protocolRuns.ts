import { addDays, atTime } from '@/lib/dates'
import { INCIDENT_JOURNEY_ID } from './journeys'
import type { ISODate, ProtocolLogEntry, ProtocolRun } from './types'

/** The recorded seizure protocol on the incident run. */
export const createProtocolRuns = (today: ISODate): ProtocolRun[] => {
  const date = addDays(today, -2)
  const entry = (id: number, elapsedSeconds: number, kind: ProtocolLogEntry['kind'], label: string, stepId?: string) => ({
    id: `PL-${id}`,
    elapsedSeconds,
    at: atTime(date, '15:51', elapsedSeconds),
    kind,
    label,
    stepId,
  })
  const log = [
    entry(1, 0, 'start', 'Protocol started'),
    entry(2, 6, 'step', 'Note time of onset', 'onset'),
    entry(3, 14, 'step', 'Position as written in plan', 'position'),
    entry(4, 71, 'voice-note', 'Voice note, 9 seconds'),
    entry(5, 148, 'end', 'Protocol ended'),
  ]
  return [
    {
      id: 'PR-001',
      protocolId: 'seizure',
      journeyId: INCIDENT_JOURNEY_ID,
      childId: 'CH-017',
      startedAt: log[0].at,
      skippedSeconds: 0,
      endedAt: log[4].at,
      log,
    },
  ]
}
