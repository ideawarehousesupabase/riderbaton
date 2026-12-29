import type { Child, Journey, SecureLink } from './types'
import { schools } from './organisations'

export const schoolToken = (schoolId: string) => `sch-${schoolId.slice(4)}-7f3k9q`
export const handoverToken = (journeyId: string, childId: string) => `ho-${journeyId}-${childId}-m2x8`.toLowerCase()

/** Simulated one-time links. A real release would issue random, expiring tokens. */
export const createSecureLinks = (journeys: Journey[], children: Child[]): SecureLink[] => [
  ...schools.map((school): SecureLink => ({ token: schoolToken(school.id), kind: 'school', schoolId: school.id })),
  ...journeys
    .filter((j) => j.period === 'PM' && j.status !== 'Completed')
    .flatMap((journey) =>
      children
        .filter((c) => journey.childIds.includes(c.id))
        .map((child): SecureLink => ({
          token: handoverToken(journey.id, child.id),
          kind: 'handover',
          journeyId: journey.id,
          childId: child.id,
        })),
    ),
]
