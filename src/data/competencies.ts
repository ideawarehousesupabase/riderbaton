import { addDays } from '@/lib/dates'
import type { Competency, CompetencyName, ISODate } from './types'

/** [assistant, competency, days until expiry, child, approval] */
type Row = [assistantId: string, name: CompetencyName, days: number, childId?: string, approval?: Competency['approval']]

const signOff: CompetencyName = 'Buccal midazolam sign-off'

const rows: Row[] = [
  ['AST-101', 'Safeguarding', 310],
  ['AST-101', 'First aid', 225],
  ['AST-101', 'Epilepsy awareness', 180],
  ['AST-101', 'Manual handling', 26],
  ['AST-101', signOff, 204, 'CH-001'],
  ['AST-101', signOff, -12, 'CH-002'],
  ['AST-101', signOff, 151, 'CH-004'],

  ['AST-102', 'Safeguarding', 288],
  ['AST-102', 'First aid', 21],
  ['AST-102', 'Epilepsy awareness', 140],
  ['AST-102', 'Manual handling', 199],
  ['AST-102', signOff, 96, 'CH-005'],

  ['AST-103', 'Safeguarding', 175],
  ['AST-103', 'First aid', 260],
  ['AST-103', 'Epilepsy awareness', 12],
  ['AST-103', 'Manual handling', 84],
  ['AST-103', signOff, 118, 'CH-010'],

  ['AST-104', 'Safeguarding', 340],
  ['AST-104', 'First aid', 340],
  ['AST-104', 'Epilepsy awareness', 131],
  ['AST-104', signOff, 365, 'CH-002', 'Awaiting approval'],

  ['AST-105', 'Safeguarding', 66],
  ['AST-105', 'First aid', -31],

  ['AST-106', 'Safeguarding', 214],
  ['AST-106', 'First aid', 157],
  ['AST-106', 'Epilepsy awareness', 122],
  ['AST-106', signOff, 74, 'CH-017'],

  ['AST-107', 'Safeguarding', 95],
  ['AST-107', 'First aid', 18],
  ['AST-107', 'Epilepsy awareness', 233],
  ['AST-107', 'Manual handling', 160],

  ['AST-108', 'Safeguarding', 129],
  ['AST-108', 'First aid', 301],
  ['AST-108', 'Epilepsy awareness', 90],
  ['AST-108', signOff, 28, 'CH-022'],

  ['AST-109', 'Safeguarding', 272],
  ['AST-109', 'First aid', 245],
]

export const createCompetencies = (today: ISODate): Competency[] =>
  rows.map(([assistantId, name, days, childId = null, approval = 'Approved'], index) => ({
    id: `CMP-${String(index + 1).padStart(3, '0')}`,
    assistantId,
    name,
    childId: childId ?? null,
    approval,
    approvedBy: childId ? 'Specialist nurse' : 'Training provider',
    approvedOn: addDays(today, days - 365),
    expiresOn: addDays(today, days),
  }))
