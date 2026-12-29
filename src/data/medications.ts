import { addDays } from '@/lib/dates'
import type { ISODate, Medication } from './types'

/**
 * Tags hold an identifier only, never clinical detail.
 * CH-010 needs rescue medication but has no record here, which demonstrates "tag missing".
 */
const rows: [childId: string, days: number, owner: string, location: string][] = [
  ['CH-001', 212, 'Parent', 'Green bag, front locker'],
  ['CH-002', 164, 'Parent', 'Green bag, front locker'],
  ['CH-004', -3, 'School nurse', 'Green bag, front locker'],
  ['CH-005', 9, 'Parent', 'Red bag, assistant seat'],
  ['CH-017', 97, 'School nurse', 'Red bag, assistant seat'],
  ['CH-022', 143, 'Parent', 'Blue bag, front seat pocket'],
]

export const createMedications = (today: ISODate): Medication[] =>
  rows.map(([childId, days, owner, location]) => ({
    id: `MED-${childId.slice(3)}`,
    tagId: `RB-41${childId.slice(4)}`,
    childId,
    name: 'Buccal midazolam',
    expiresOn: addDays(today, days),
    owner,
    location,
  }))
