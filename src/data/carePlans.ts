import { addDays } from '@/lib/dates'
import { children } from './children'
import type { CarePlan, CompetencyName, ISODate, PlanRequirement } from './types'

/** Plans that differ from the default version and review dates. */
const variations: Record<string, Partial<{ version: number; recorded: number; reviewInDays: number }>> = {
  'CH-001': { version: 4 },
  'CH-002': { version: 3 },
  'CH-008': { reviewInDays: 18 },
  'CH-011': { reviewInDays: -9 },
  'CH-013': { version: 3, recorded: 2 },
  'CH-017': { version: 5 },
  'CH-023': { reviewInDays: 26 },
}

const requirementsFor = (summary: string, adult: string, relationship: string) => {
  const has = (text: string) => summary.toLowerCase().includes(text)
  const requirements: PlanRequirement[] = []
  const competencies: CompetencyName[] = ['Safeguarding', 'First aid']

  if (has('epilepsy')) {
    requirements.push({ category: 'Medical', text: 'Epilepsy. Seizure thresholds are set in this plan.' })
    requirements.push({ category: 'Emergency', text: 'Call 999 at five minutes.' })
    competencies.push('Epilepsy awareness')
  }
  if (has('rescue medication') || (has('epilepsy') && has('hoist'))) {
    requirements.push({ category: 'Medical', text: 'Rescue medication must be on board.' })
    competencies.push('Buccal midazolam sign-off')
  }
  if (has('allergy')) requirements.push({ category: 'Medical', text: 'Nut allergy. No medication travels with this child.' })
  if (has('hoist')) {
    requirements.push({ category: 'Mobility and equipment', text: 'Vehicle with hoist. Travels in own wheelchair.' })
    competencies.push('Manual handling')
  }
  if (has('level 2')) {
    requirements.push({ category: 'Behaviour and communication', text: 'Behaviour plan level 2. Seat by the assistant.' })
  }
  if (has('level 1')) {
    requirements.push({ category: 'Behaviour and communication', text: 'Behaviour plan level 1. Tell the child before each stop.' })
  }
  if (has('communication')) {
    requirements.push({ category: 'Behaviour and communication', text: 'Uses picture cards. Keep them within reach.' })
  }
  if (has('harness')) requirements.push({ category: 'Seating and restraint', text: 'Harness fitted as written in plan.' })
  requirements.push({ category: 'Handover', text: `Named adult at drop-off: ${adult} (${relationship.toLowerCase()}).` })

  return { requirements, competencies }
}

export const createCarePlans = (today: ISODate): CarePlan[] =>
  children.map((child, index) => {
    const { version = 2, recorded, reviewInDays = 60 + index * 9 } = variations[child.id] ?? {}
    const { requirements, competencies } = requirementsFor(child.summary, child.namedAdult.name, child.namedAdult.relationship)
    const nextReviewDate = addDays(today, reviewInDays)
    return {
      id: `CP-${child.id.slice(3)}`,
      childId: child.id,
      version,
      recordedVersion: recorded ?? version,
      lastReviewDate: addDays(nextReviewDate, -365),
      nextReviewDate,
      owner: 'School nurse',
      requirements,
      requiredCompetencies: competencies,
      requiredMedication: competencies.includes('Buccal midazolam sign-off') ? 'Buccal midazolam' : null,
      protocolId: child.summary.includes('Epilepsy') ? 'seizure' : null,
    }
  })
