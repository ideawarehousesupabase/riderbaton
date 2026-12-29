import type {
  Allocation, BatonFlag, CarePlan, DemoState, GateEntry, ISODate, ISODateTime, JourneyEvent, ReadinessResult,
} from '@/data/types'
import { daysBetween, describeExpiry, EXPIRY_WARNING_DAYS, expiryStatus } from '@/lib/dates'
import { checkCompetencies, evaluateFor } from '@/lib/readiness'

const EIGHT_HOURS = 8 * 3_600_000

/** The demonstration clock: starts at `clockStart` and runs at normal speed. */
export const demoNow = (state: DemoState, realNow = Date.now()): ISODateTime =>
  new Date(Date.parse(state.clockStart) + Math.max(0, realNow - state.seededAt)).toISOString()

export const isStale = (state: DemoState, realNow = Date.now()) => realNow - state.seededAt > EIGHT_HOURS

// --- Lookups ---------------------------------------------------------------

export const findChild = (s: DemoState, id: string) => s.children.find((c) => c.id === id)
export const findJourney = (s: DemoState, id: string) => s.journeys.find((j) => j.id === id)
export const findAssistant = (s: DemoState, id: string) => s.assistants.find((a) => a.id === id)
export const findRoute = (s: DemoState, id: string) => s.routes.find((r) => r.id === id)
export const planFor = (s: DemoState, childId: string) => s.carePlans.find((p) => p.childId === childId)!
export const medicationFor = (s: DemoState, childId: string) => s.medications.find((m) => m.childId === childId)

export const childName = (s: DemoState, id: string) => findChild(s, id)?.name ?? 'Unknown child'
export const assistantName = (s: DemoState, id: string) => findAssistant(s, id)?.name ?? 'Not recorded'
export const schoolName = (s: DemoState, id: string) => s.schools.find((x) => x.id === id)?.name ?? ''
export const operatorName = (s: DemoState, id: string) => s.operators.find((x) => x.id === id)?.name ?? ''
export const vehicleFor = (s: DemoState, id: string) => s.vehicles.find((v) => v.id === id)!
export const childrenOn = (s: DemoState, routeId: string) => s.children.filter((c) => c.routeId === routeId)

export const operatorOfJourney = (s: DemoState, journeyId: string) => {
  const journey = findJourney(s, journeyId)
  return journey ? findRoute(s, journey.routeId)?.operatorId : undefined
}

export const operatorOfChild = (s: DemoState, childId: string) => {
  const child = findChild(s, childId)
  return child ? findRoute(s, child.routeId)?.operatorId : undefined
}

// --- Offline simulation ----------------------------------------------------

/** Records the council and operator can see: anything still queued on the device is left out. */
export const synced = <T extends { queued?: boolean }>(records: T[]) => records.filter((r) => !r.queued)

export const queuedCount = (s: DemoState) => s.events.filter((e) => e.queued).length

/** Records the assistant's device has received: nothing new arrives while it has no signal. */
export const receivedAll = <T>(s: DemoState, records: T[], timeOf: (record: T) => ISODateTime) =>
  s.offlineSince ? records.filter((r) => timeOf(r) <= s.offlineSince!) : records

// --- Readiness -------------------------------------------------------------

export const gateKey = (journeyId: string, childId: string) => `${journeyId}/${childId}`

const EMPTY_ENTRY: GateEntry = { onBoard: null, scan: null }

export const gateEntry = (s: DemoState, journeyId: string, childId: string): GateEntry =>
  s.gate[gateKey(journeyId, childId)] ?? EMPTY_ENTRY

export const latestResult = (s: DemoState, journeyId: string, childId: string): ReadinessResult | undefined =>
  s.readinessResults.find((r) => r.journeyId === journeyId && r.childId === childId)

/** Children due to travel: everyone except those marked "not on board". */
export const travelling = (s: DemoState, journeyId: string) =>
  (findJourney(s, journeyId)?.childIds ?? []).filter((id) => gateEntry(s, journeyId, id).onBoard !== false)

/** What is still needed before the gate can be run for a child. */
export const missingGateInput = (s: DemoState, journeyId: string, childId: string): 'boarding' | 'scan' | null => {
  const entry = gateEntry(s, journeyId, childId)
  if (entry.onBoard === null) return 'boarding'
  if (entry.onBoard && planFor(s, childId).requiredMedication && !entry.scan) return 'scan'
  return null
}

export interface StartBlocker {
  childId: string
  reason: string
}

/** A pass or an escalation can travel. A fail is held until it is overridden or passes a new check. */
export const startBlockers = (s: DemoState, journeyId: string): StartBlocker[] => {
  const children = travelling(s, journeyId)
  if (!children.length) return [{ childId: '', reason: 'No children are on board' }]
  return children.flatMap((childId) => {
    const result = latestResult(s, journeyId, childId)
    if (!result) return [{ childId, reason: 'Readiness check not run' }]
    if (result.outcome !== 'FAIL') return []
    const overrideReceived = result.override && receivedAll(s, [result.override], (o) => o.at).length > 0
    return overrideReceived ? [] : [{ childId, reason: 'Held for a duty officer decision' }]
  })
}

// --- Baton flags -----------------------------------------------------------

/** Flags apply to one run only and expire when it is completed. */
export const isFlagActive = (s: DemoState, flag: BatonFlag) => findJourney(s, flag.journeyId)?.status !== 'Completed'

export const activeFlags = (s: DemoState, journeyId: string, childId?: string) =>
  s.batonFlags.filter((f) => f.journeyId === journeyId && (!childId || f.childId === childId) && isFlagActive(s, f))

// --- Plan currency ---------------------------------------------------------

export type PlanCurrency = 'Current' | 'Version mismatch' | 'Review overdue' | 'Review due'

export const planCurrency = (plan: CarePlan, today: ISODate): PlanCurrency => {
  if (plan.version !== plan.recordedVersion) return 'Version mismatch'
  const days = daysBetween(today, plan.nextReviewDate)
  if (days < 0) return 'Review overdue'
  return days <= EXPIRY_WARNING_DAYS ? 'Review due' : 'Current'
}

// --- Allocations and registers ---------------------------------------------

/** Competency problems for each child on an allocation, from the same check the gate uses. */
export const allocationIssues = (s: DemoState, allocation: Allocation) =>
  childrenOn(s, allocation.routeId).flatMap((child) =>
    checkCompetencies(
      child,
      planFor(s, child.id),
      s.competencies.filter((c) => c.assistantId === allocation.assistantId),
      s.today,
    ).reasons.map((reason) => ({ childId: child.id, ...reason })),
  )

export const routesOfAssistant = (s: DemoState, assistantId: string) => [
  ...new Set(s.allocations.filter((a) => a.assistantId === assistantId).map((a) => a.routeId)),
]

export const canDeleteAssistant = (s: DemoState, assistantId: string) => routesOfAssistant(s, assistantId).length === 0

export type CompetencySummary = 'Valid' | 'Expiring' | 'Expired' | 'None recorded'

export const competencySummary = (s: DemoState, assistantId: string): CompetencySummary => {
  const statuses = s.competencies
    .filter((c) => c.assistantId === assistantId)
    .map((c) => expiryStatus(c.expiresOn, s.today))
  if (!statuses.length) return 'None recorded'
  if (statuses.includes('Expired')) return 'Expired'
  return statuses.includes('Expiring') ? 'Expiring' : 'Valid'
}

export const operatorAssistants = (s: DemoState, operatorId: string) =>
  s.assistants.filter((a) => a.operatorId === operatorId)

export const operatorCompetencies = (s: DemoState, operatorId: string) => {
  const ids = new Set(operatorAssistants(s, operatorId).map((a) => a.id))
  return s.competencies.filter((c) => ids.has(c.assistantId))
}

export const operatorMedications = (s: DemoState, operatorId: string) =>
  s.medications.filter((m) => operatorOfChild(s, m.childId) === operatorId)

export const operatorRoutes = (s: DemoState, operatorId: string) => s.routes.filter((r) => r.operatorId === operatorId)

// --- Operator alerts -------------------------------------------------------

export type AlertKind =
  | 'Expired competency'
  | 'Expiring competency'
  | 'Missing medication'
  | 'Expired medication'
  | 'Expiring medication'
  | 'Allocation issue'

export interface OperatorAlert {
  id: string
  kind: AlertKind
  severity: 'High' | 'Medium'
  title: string
  detail: string
  assistantId?: string
  childId?: string
  /** Where the operator can put it right. */
  fix: { label: string; to: string }
}

/** Alerts are worked out from the registers, so they clear as soon as a record is put right. */
export function operatorAlerts(s: DemoState, operatorId: string): OperatorAlert[] {
  const alerts: OperatorAlert[] = []

  for (const c of operatorCompetencies(s, operatorId)) {
    const status = expiryStatus(c.expiresOn, s.today)
    if (status === 'Valid') continue
    const name = c.childId ? `${c.name} for ${childName(s, c.childId)}` : c.name
    alerts.push({
      id: `AL-${c.id}`,
      kind: status === 'Expired' ? 'Expired competency' : 'Expiring competency',
      severity: status === 'Expired' ? 'High' : 'Medium',
      title: assistantName(s, c.assistantId),
      detail: `${name} ${describeExpiry(c.expiresOn, s.today)}`,
      assistantId: c.assistantId,
      childId: c.childId ?? undefined,
      fix: { label: 'Open competency register', to: `/operator/competencies?assistant=${c.assistantId}` },
    })
  }

  const fixMedication = { label: 'Open medication register', to: '/operator/medication' }
  for (const child of s.children.filter((c) => operatorOfChild(s, c.id) === operatorId)) {
    const required = planFor(s, child.id).requiredMedication
    if (!required) continue
    const medication = medicationFor(s, child.id)
    if (!medication) {
      alerts.push({
        id: `AL-MISSING-${child.id}`, kind: 'Missing medication', severity: 'High', title: child.name,
        detail: `${required} is required by the plan but has no record or tag`, childId: child.id, fix: fixMedication,
      })
      continue
    }
    const status = expiryStatus(medication.expiresOn, s.today)
    if (status === 'Valid') continue
    alerts.push({
      id: `AL-${medication.id}`,
      kind: status === 'Expired' ? 'Expired medication' : 'Expiring medication',
      severity: status === 'Expired' ? 'High' : 'Medium',
      title: child.name,
      detail: `${medication.name} ${describeExpiry(medication.expiresOn, s.today)}. Tag ${medication.tagId}`,
      childId: child.id,
      fix: fixMedication,
    })
  }

  for (const route of operatorRoutes(s, operatorId)) {
    const allocation = s.allocations.find((a) => a.routeId === route.id)
    if (!allocation) continue
    for (const issue of allocationIssues(s, allocation)) {
      alerts.push({
        id: `AL-${route.id}-${issue.childId}-${issue.code}-${issue.detail}`,
        kind: 'Allocation issue',
        severity: 'High',
        title: `${route.id}: ${assistantName(s, allocation.assistantId)}`,
        detail: `${issue.code}: ${issue.detail}`,
        assistantId: allocation.assistantId,
        childId: issue.childId,
        fix: { label: 'Open routes and allocations', to: '/operator/routes' },
      })
    }
  }

  return alerts.sort((a, b) => a.severity.localeCompare(b.severity))
}

// --- Assurance summaries ---------------------------------------------------

export interface OutcomeCounts {
  PASS: number
  ESCALATE: number
  FAIL: number
  awaiting: number
}

export const todaysJourneys = (s: DemoState) => s.journeys.filter((j) => j.date === s.today)

/** Child-level results for the given journeys, counting children whose run has not been checked yet. */
export function outcomeCounts(s: DemoState, journeyIds: string[]): OutcomeCounts {
  const counts: OutcomeCounts = { PASS: 0, ESCALATE: 0, FAIL: 0, awaiting: 0 }
  const results = synced(s.readinessResults)
  for (const journeyId of journeyIds) {
    for (const childId of travelling(s, journeyId)) {
      const result = results.find((r) => r.journeyId === journeyId && r.childId === childId)
      counts[result ? result.outcome : 'awaiting'] += 1
    }
  }
  return counts
}

export const passRate = ({ PASS, ESCALATE, FAIL }: Pick<OutcomeCounts, 'PASS' | 'ESCALATE' | 'FAIL'>) => {
  const total = PASS + ESCALATE + FAIL
  return total ? Math.round((PASS / total) * 100) : null
}

export const journeysChecked = (s: DemoState, journeyIds: string[]) => {
  const checked = new Set(synced(s.readinessResults).map((r) => r.journeyId))
  return journeyIds.filter((id) => checked.has(id)).length
}

export const openExceptions = (s: DemoState) => synced(s.exceptions).filter((e) => e.status === 'Escalated')

export const newestFirst = (events: JourneyEvent[]) => [...events].sort((a, b) => b.at.localeCompare(a.at))

/** Problems on a child's registers right now, assuming the medication tag scans correctly. */
export const childIssues = (s: DemoState, childId: string) => {
  const child = findChild(s, childId)!
  const allocation = s.allocations.find((a) => a.routeId === child.routeId)
  return evaluateFor(s, allocation?.assistantId ?? '', childId, 'matched', s.today).reasons
}

export const childStatus = (s: DemoState, childId: string) =>
  childIssues(s, childId).length ? 'Needs attention' : 'Ready to travel'
