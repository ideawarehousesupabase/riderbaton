import type {
  CarePlan, CheckState, Child, Competency, CompetencyName, DemoState, ISODate, Medication, ReadinessOutcome,
  ReadinessReason,
  ReasonCode, ScanStatus,
} from '@/data/types'
import { describeExpiry, expiryStatus } from './dates'

/**
 * Reason codes. R07, R12 and R21 come from the business plan (Annex C).
 * R08, R13 and R22 are prototype placeholders for conditions the plan describes but does not number.
 */
export const REASON_CODES: Record<ReasonCode, { label: string; outcome: ReadinessReason['outcome']; owner: string }> = {
  R07: { label: 'Sign-off expired', outcome: 'ESCALATE', owner: 'Operator' },
  R08: { label: 'Required competency not held', outcome: 'ESCALATE', owner: 'Operator' },
  R12: { label: 'Medication tag missing', outcome: 'FAIL', owner: 'Operator' },
  R13: { label: 'Medication expired', outcome: 'FAIL', owner: 'Operator' },
  R21: { label: 'Plan version stale', outcome: 'ESCALATE', owner: 'Council' },
  R22: { label: 'Plan review overdue', outcome: 'ESCALATE', owner: 'School nurse' },
}

/** Competencies that must be signed off for one named child rather than held in general. */
export const CHILD_SPECIFIC: CompetencyName[] = ['Buccal midazolam sign-off']

export const isChildSpecific = (name: CompetencyName) => CHILD_SPECIFIC.includes(name)

interface Check {
  state: CheckState
  reasons: ReadinessReason[]
}

const reason = (code: ReasonCode, detail: string): ReadinessReason => ({
  code,
  outcome: REASON_CODES[code].outcome,
  detail,
})

const toCheck = (reasons: ReadinessReason[]): Check => ({ state: reasons.length ? 'issue' : 'ok', reasons })

export function checkPlan(plan: CarePlan, today: ISODate): Check {
  const reasons: ReadinessReason[] = []
  if (plan.recordedVersion !== plan.version) {
    reasons.push(reason('R21', `Operator holds plan v${plan.recordedVersion}; current plan is v${plan.version}`))
  }
  if (plan.nextReviewDate < today) {
    reasons.push(reason('R22', `Plan review ${describeExpiry(plan.nextReviewDate, today).replace('expired', 'was due')}`))
  }
  return toCheck(reasons)
}

/** `competencies` are the records held by the assistant allocated to this child. */
export function checkCompetencies(child: Child, plan: CarePlan, competencies: Competency[], today: ISODate): Check {
  const reasons: ReadinessReason[] = []
  for (const name of plan.requiredCompetencies) {
    const label = isChildSpecific(name) ? `${name} for ${child.name}` : name
    const held = competencies
      .filter((c) => c.name === name && (!isChildSpecific(name) || c.childId === child.id))
      .sort((a, b) => b.expiresOn.localeCompare(a.expiresOn))
    const approved = held.find((c) => c.approval === 'Approved')
    if (!approved) {
      reasons.push(reason('R08', held.length ? `${label} is awaiting approval` : `Assistant does not hold ${label}`))
    } else if (expiryStatus(approved.expiresOn, today) === 'Expired') {
      reasons.push(reason('R07', `${label} ${describeExpiry(approved.expiresOn, today)}`))
    }
  }
  return toCheck(reasons)
}

export function checkMedication(
  plan: CarePlan,
  medication: Medication | undefined,
  scan: ScanStatus | null,
  today: ISODate,
): Check {
  if (!plan.requiredMedication) return { state: 'not-required', reasons: [] }
  if (!scan) return { state: 'pending', reasons: [] }
  if (scan === 'missing' || !medication) {
    return toCheck([reason('R12', `${plan.requiredMedication} tag not found on this vehicle`)])
  }
  if (expiryStatus(medication.expiresOn, today) === 'Expired') {
    return toCheck([reason('R13', `${medication.name} ${describeExpiry(medication.expiresOn, today)}`)])
  }
  return toCheck([])
}

export interface ReadinessInput {
  child: Child
  plan: CarePlan
  competencies: Competency[]
  medication: Medication | undefined
  scan: ScanStatus | null
  today: ISODate
}

export interface ReadinessEvaluation {
  outcome: ReadinessOutcome
  planCheck: CheckState
  competencyCheck: CheckState
  medicationCheck: CheckState
  reasons: ReadinessReason[]
}

/** Deterministic gate: the same inputs always give the same result. The most serious reason decides the outcome. */
export function evaluateReadiness({ child, plan, competencies, medication, scan, today }: ReadinessInput): ReadinessEvaluation {
  const planCheck = checkPlan(plan, today)
  const competencyCheck = checkCompetencies(child, plan, competencies, today)
  const medicationCheck = checkMedication(plan, medication, scan ?? 'missing', today)
  const reasons = [...planCheck.reasons, ...competencyCheck.reasons, ...medicationCheck.reasons]
  const outcome = reasons.some((r) => r.outcome === 'FAIL') ? 'FAIL' : reasons.length ? 'ESCALATE' : 'PASS'
  return {
    outcome,
    planCheck: planCheck.state,
    competencyCheck: competencyCheck.state,
    medicationCheck: medicationCheck.state,
    reasons,
  }
}

type Registers = Pick<DemoState, 'children' | 'carePlans' | 'competencies' | 'medications'>

/** Looks up one child's records and runs the gate against the allocated assistant. */
export function evaluateFor(
  registers: Registers,
  assistantId: string,
  childId: string,
  scan: ScanStatus | null,
  today: ISODate,
): ReadinessEvaluation & { planVersion: number } {
  const plan = registers.carePlans.find((p) => p.childId === childId)!
  const evaluation = evaluateReadiness({
    child: registers.children.find((c) => c.id === childId)!,
    plan,
    competencies: registers.competencies.filter((c) => c.assistantId === assistantId),
    medication: registers.medications.find((m) => m.childId === childId),
    scan,
    today,
  })
  return { ...evaluation, planVersion: plan.version }
}

export const describeReasons = (reasons: ReadinessReason[]) =>
  reasons.map((r) => `${r.code}: ${r.detail}`).join('. ')
