import { describe, expect, it } from 'vitest'
import type { CarePlan, Child, Competency, Medication } from '@/data/types'
import { checkCompetencies, checkMedication, checkPlan, evaluateReadiness } from './readiness'

const today = '2026-12-23'

const child: Child = {
  id: 'CH-T',
  name: 'Test Child',
  yearGroup: 'Year 4',
  schoolId: 'S',
  routeId: 'R',
  summary: 'Epilepsy plan',
  namedAdult: { name: 'Adult', relationship: 'Mother' },
  schoolContact: { name: 'Teacher', relationship: 'Class teacher' },
}

const plan: CarePlan = {
  id: 'CP-T',
  childId: 'CH-T',
  version: 4,
  recordedVersion: 4,
  lastReviewDate: '2026-09-01',
  nextReviewDate: '2027-03-01',
  owner: 'School nurse',
  requirements: [],
  requiredCompetencies: ['Safeguarding', 'Buccal midazolam sign-off'],
  requiredMedication: 'Buccal midazolam',
  protocolId: 'seizure',
}

const base = {
  assistantId: 'A',
  approval: 'Approved' as const,
  approvedBy: 'Nurse',
  approvedOn: '2026-01-01',
  expiresOn: '2027-06-01',
}
const safeguarding: Competency = { ...base, id: 'C1', name: 'Safeguarding', childId: null }
const signOff: Competency = { ...base, id: 'C2', name: 'Buccal midazolam sign-off', childId: 'CH-T' }
const medication: Medication = {
  id: 'M',
  tagId: 'RB-1',
  childId: 'CH-T',
  name: 'Buccal midazolam',
  expiresOn: '2027-05-01',
  owner: 'Parent',
  location: 'Front bag',
}

const good = { child, plan, competencies: [safeguarding, signOff], medication, scan: 'matched' as const, today }

describe('evaluateReadiness', () => {
  it('passes when plan, competency and medication all match', () => {
    const result = evaluateReadiness(good)
    expect(result.outcome).toBe('PASS')
    expect(result.reasons).toEqual([])
    expect(result).toMatchObject({ planCheck: 'ok', competencyCheck: 'ok', medicationCheck: 'ok' })
  })

  it('escalates with R07 and says how long ago the sign-off expired', () => {
    const expired = { ...signOff, expiresOn: '2026-12-11' }
    const result = evaluateReadiness({ ...good, competencies: [safeguarding, expired] })
    expect(result.outcome).toBe('ESCALATE')
    expect(result.reasons).toEqual([
      {
        code: 'R07',
        outcome: 'ESCALATE',
        detail: 'Buccal midazolam sign-off for Test Child expired 12 days ago',
      },
    ])
  })

  it('escalates with R08 when a sign-off is held for a different child', () => {
    const wrongChild = { ...signOff, childId: 'CH-OTHER' }
    const result = evaluateReadiness({ ...good, competencies: [safeguarding, wrongChild] })
    expect(result.outcome).toBe('ESCALATE')
    expect(result.reasons.map((r) => r.code)).toEqual(['R08'])
  })

  it('escalates with R08 when a competency is still awaiting approval', () => {
    const pending = { ...signOff, approval: 'Awaiting approval' as const }
    expect(evaluateReadiness({ ...good, competencies: [safeguarding, pending] }).reasons[0].code).toBe('R08')
  })

  it('uses the current sign-off when an older expired one is also on file', () => {
    const old = { ...signOff, id: 'C0', expiresOn: '2025-01-01' }
    expect(evaluateReadiness({ ...good, competencies: [safeguarding, old, signOff] }).outcome).toBe('PASS')
  })

  it('fails with R12 when the medication tag is missing or has no record', () => {
    expect(evaluateReadiness({ ...good, scan: 'missing' }).outcome).toBe('FAIL')
    const noRecord = evaluateReadiness({ ...good, medication: undefined })
    expect(noRecord.outcome).toBe('FAIL')
    expect(noRecord.reasons[0].code).toBe('R12')
  })

  it('fails with R13 when the medication has expired, but not on its expiry day', () => {
    const expired = evaluateReadiness({ ...good, medication: { ...medication, expiresOn: '2026-12-20' } })
    expect(expired.outcome).toBe('FAIL')
    expect(expired.reasons[0]).toMatchObject({ code: 'R13', detail: 'Buccal midazolam expired 3 days ago' })
    expect(evaluateReadiness({ ...good, medication: { ...medication, expiresOn: today } }).outcome).toBe('PASS')
  })

  it('escalates with R21 on a version mismatch and R22 on an overdue review', () => {
    expect(evaluateReadiness({ ...good, plan: { ...plan, recordedVersion: 3 } }).reasons[0]).toMatchObject({
      code: 'R21',
      detail: 'Operator holds plan v3; current plan is v4',
    })
    expect(evaluateReadiness({ ...good, plan: { ...plan, nextReviewDate: '2026-12-22' } }).reasons[0].code).toBe('R22')
  })

  it('takes the most serious outcome and keeps every reason', () => {
    const result = evaluateReadiness({ ...good, competencies: [safeguarding], scan: 'missing' })
    expect(result.outcome).toBe('FAIL')
    expect(result.reasons.map((r) => r.code)).toEqual(['R08', 'R12'])
  })

  it('does not ask for medication when the plan does not require it', () => {
    const result = evaluateReadiness({
      ...good,
      plan: { ...plan, requiredMedication: null },
      medication: undefined,
      scan: null,
    })
    expect(result.outcome).toBe('PASS')
    expect(result.medicationCheck).toBe('not-required')
  })
})

describe('individual checks', () => {
  it('reports medication as pending until the tag is scanned', () => {
    expect(checkMedication(plan, medication, null, today).state).toBe('pending')
  })

  it('reports plan and competency state', () => {
    expect(checkPlan(plan, today).state).toBe('ok')
    expect(checkCompetencies(child, plan, [safeguarding], today).state).toBe('issue')
  })
})
