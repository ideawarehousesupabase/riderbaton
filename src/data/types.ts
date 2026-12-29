/** Calendar date, `YYYY-MM-DD`, in local time. */
export type ISODate = string
/** Full timestamp, as produced by `Date.toISOString()`. */
export type ISODateTime = string

export type RunPeriod = 'AM' | 'PM'
export type ReadinessOutcome = 'PASS' | 'ESCALATE' | 'FAIL'
export type ReasonCode = 'R07' | 'R08' | 'R12' | 'R13' | 'R21' | 'R22'

export interface School {
  id: string
  name: string
}

export interface Operator {
  id: string
  name: string
}

export interface Vehicle {
  id: string
  name: string
  type: string
  hasHoist: boolean
}

export interface NamedAdult {
  name: string
  relationship: string
}

export interface Child {
  id: string
  name: string
  yearGroup: string
  schoolId: string
  routeId: string
  /** One-line summary shown in lists, for example "Epilepsy plan". */
  summary: string
  namedAdult: NamedAdult
  schoolContact: NamedAdult
}

export type RequirementCategory =
  | 'Medical'
  | 'Mobility and equipment'
  | 'Behaviour and communication'
  | 'Seating and restraint'
  | 'Handover'
  | 'Emergency'

export interface PlanRequirement {
  category: RequirementCategory
  text: string
}

export type CompetencyName =
  | 'Safeguarding'
  | 'First aid'
  | 'Epilepsy awareness'
  | 'Manual handling'
  | 'Buccal midazolam sign-off'

export interface CarePlan {
  id: string
  childId: string
  /** Current version, held by the plan owner. */
  version: number
  /** Version the transport operator has on record. */
  recordedVersion: number
  lastReviewDate: ISODate
  nextReviewDate: ISODate
  owner: string
  requirements: PlanRequirement[]
  requiredCompetencies: CompetencyName[]
  /** Name of the rescue medication that must travel with the child, if any. */
  requiredMedication: string | null
  protocolId: string | null
}

export interface Assistant {
  id: string
  name: string
  operatorId: string
  employeeRef: string
  phone: string
  email: string
  status: 'Active' | 'Inactive'
  training: TrainingRecord[]
}

export interface TrainingRecord {
  name: string
  completedOn: ISODate
}

export interface Competency {
  id: string
  assistantId: string
  name: CompetencyName
  /** Set when the sign-off is for one named child. */
  childId: string | null
  approval: 'Approved' | 'Awaiting approval'
  approvedBy: string
  approvedOn: ISODate
  expiresOn: ISODate
}

export interface Medication {
  id: string
  tagId: string
  childId: string
  name: string
  expiresOn: ISODate
  owner: string
  location: string
}

export interface TransportRoute {
  id: string
  name: string
  operatorId: string
  vehicleId: string
  schoolId: string
}

export interface Allocation {
  id: string
  routeId: string
  period: RunPeriod
  assistantId: string
}

export type JourneyStatus = 'Scheduled' | 'In progress' | 'Completed'

export interface Journey {
  id: string
  /** Short run code used by crews, for example "PM-14". */
  code: string
  routeId: string
  period: RunPeriod
  date: ISODate
  assistantId: string
  vehicleId: string
  childIds: string[]
  departsAt: string
  arrivesAt: string
  status: JourneyStatus
}

export interface ReadinessReason {
  code: ReasonCode
  outcome: Exclude<ReadinessOutcome, 'PASS'>
  detail: string
}

export type CheckState = 'ok' | 'issue' | 'pending' | 'not-required'

export interface Override {
  reason: string
  approver: string
  at: ISODateTime
}

export interface ReadinessResult {
  id: string
  journeyId: string
  childId: string
  assistantId: string
  outcome: ReadinessOutcome
  planCheck: CheckState
  competencyCheck: CheckState
  medicationCheck: CheckState
  reasons: ReadinessReason[]
  planVersion: number
  checkedAt: ISODateTime
  override: Override | null
  queued?: boolean
}

export type ScanStatus = 'matched' | 'missing'

/** What the assistant has entered at the gate for one child, before the check is run. */
export interface GateEntry {
  onBoard: boolean | null
  scan: ScanStatus | null
}

export type ExceptionStatus = 'Escalated' | 'Overridden' | 'Resolved'

export interface TransportException {
  id: string
  journeyId: string
  childId: string
  assistantId: string
  kind: 'Readiness' | 'Handover'
  outcome: Exclude<ReadinessOutcome, 'PASS'> | null
  reasons: ReadinessReason[]
  summary: string
  owner: string
  status: ExceptionStatus
  raisedAt: ISODateTime
  queued?: boolean
}

export type FlagCategory =
  | 'Physical wellbeing'
  | 'Behavioural observation'
  | 'Medical observation'
  | 'Communication observation'
  | 'Medication given'
  | 'General wellbeing'

export interface BatonFlag {
  id: string
  journeyId: string
  childId: string
  category: FlagCategory
  observation: string
  raisedBy: string
  raisedAt: ISODateTime
  viewedAt: ISODateTime | null
}

export interface ProtocolStep {
  id: string
  /** Seconds after onset at which the plan calls for this step. */
  atSeconds: number
  title: string
  detail: string
}

export interface Protocol {
  id: string
  name: string
  source: string
  steps: ProtocolStep[]
}

export interface ProtocolLogEntry {
  id: string
  elapsedSeconds: number
  at: ISODateTime
  label: string
  kind: 'start' | 'step' | 'voice-note' | 'end'
  stepId?: string
}

export interface ProtocolRun {
  id: string
  protocolId: string
  journeyId: string
  childId: string
  startedAt: ISODateTime
  /** Extra seconds added by the demonstration "skip ahead" control. */
  skippedSeconds: number
  endedAt: ISODateTime | null
  log: ProtocolLogEntry[]
}

export type JourneyEventType =
  | 'Briefing'
  | 'Boarding'
  | 'Medication scan'
  | 'Gate'
  | 'Override'
  | 'Departure'
  | 'Baton flag'
  | 'Protocol'
  | 'Arrival'
  | 'Handover'
  | 'Sync'

export interface JourneyEvent {
  id: string
  journeyId: string
  childId: string | null
  type: JourneyEventType
  title: string
  detail: string
  actor: string
  at: ISODateTime
  queued?: boolean
}

export type HandoverStatus = 'Pending' | 'Arrived' | 'Completed' | 'Not present'

export interface Handover {
  id: string
  journeyId: string
  childId: string
  recipient: NamedAdult
  status: HandoverStatus
  arrivedAt: ISODateTime | null
  completedAt: ISODateTime | null
  confirmedBy: string | null
  queued?: boolean
}

export interface SecureLink {
  token: string
  kind: 'school' | 'handover'
  schoolId?: string
  journeyId?: string
  childId?: string
}

export interface WeeklyAssurance {
  weekCommencing: ISODate
  runsScheduled: number
  runsChecked: number
  childChecks: number
  passed: number
}

export interface DemoState {
  /** Real clock time at which the demonstration data was created. */
  seededAt: number
  /** Demonstration clock time that corresponds to `seededAt`. */
  clockStart: ISODateTime
  today: ISODate
  nextId: number
  schools: School[]
  operators: Operator[]
  vehicles: Vehicle[]
  children: Child[]
  carePlans: CarePlan[]
  assistants: Assistant[]
  competencies: Competency[]
  medications: Medication[]
  routes: TransportRoute[]
  allocations: Allocation[]
  journeys: Journey[]
  gate: Record<string, GateEntry>
  briefed: Record<string, ISODateTime>
  readinessResults: ReadinessResult[]
  exceptions: TransportException[]
  batonFlags: BatonFlag[]
  protocols: Protocol[]
  protocolRuns: ProtocolRun[]
  events: JourneyEvent[]
  handovers: Handover[]
  secureLinks: SecureLink[]
  weeklyAssurance: WeeklyAssurance[]
  /** Set while the assistant's device is simulating no signal. */
  offlineSince: ISODateTime | null
}
