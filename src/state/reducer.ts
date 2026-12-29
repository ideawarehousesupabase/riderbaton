import type {
  Assistant, CarePlan, Competency, DemoState, FlagCategory, GateEntry, Handover, ISODateTime, JourneyEvent, Medication,
  ProtocolLogEntry, ReadinessResult, ScanStatus, TransportException,
} from '@/data/types'
import { formatElapsed } from '@/lib/dates'
import { describeReasons, evaluateFor, REASON_CODES } from '@/lib/readiness'
import {
  canDeleteAssistant, childName, findJourney, gateEntry, gateKey, latestResult, missingGateInput, queuedCount,
  startBlockers, travelling,
} from './selectors'
import { asSentence } from '@/lib/text'

export type Action =
  | { type: 'assistant/save'; assistant: Assistant }
  | { type: 'assistant/delete'; id: string }
  | { type: 'competency/save'; competency: Competency }
  | { type: 'competency/delete'; id: string }
  | { type: 'medication/save'; medication: Medication }
  | { type: 'medication/delete'; id: string }
  | { type: 'plan/save'; plan: CarePlan }
  | { type: 'plan/confirm-recorded'; planId: string }
  | { type: 'briefing/complete'; journeyId: string; actor: string }
  | { type: 'flag/submit'; journeyId: string; childId: string; category: FlagCategory; observation: string; raisedBy: string }
  | { type: 'flag/viewed'; flagId: string; actor: string }
  | { type: 'gate/boarding'; journeyId: string; childId: string; onBoard: boolean; actor: string }
  | { type: 'gate/scan'; journeyId: string; childId: string; scan: ScanStatus; actor: string }
  | { type: 'gate/check'; journeyId: string; actor: string }
  | { type: 'exception/override'; exceptionId: string; reason: string; approver: string }
  | { type: 'exception/resolve'; exceptionId: string; actor: string }
  | { type: 'journey/start'; journeyId: string; actor: string }
  | { type: 'protocol/start'; journeyId: string; childId: string; actor: string }
  | { type: 'protocol/step'; runId: string; stepId: string; actor: string }
  | { type: 'protocol/voice-note'; runId: string; seconds: number; actor: string }
  | { type: 'protocol/skip'; runId: string; seconds: number }
  | { type: 'protocol/end'; runId: string; actor: string }
  | { type: 'handover/arrive'; handoverId: string; actor: string }
  | { type: 'handover/complete'; handoverId: string; confirmedBy: string; by: 'assistant' | 'adult'; actor?: string }
  | { type: 'handover/not-present'; handoverId: string; actor: string }
  | { type: 'device/offline'; offline: boolean; actor: string }

// --- Helpers ---------------------------------------------------------------

const replace = <T extends { id: string }>(items: T[], id: string, patch: Partial<T>) =>
  items.map((item) => (item.id === id ? { ...item, ...patch } : item))

/** Adds the record when its id is blank, otherwise replaces the one with the same id. */
function upsert<T extends { id: string }>(state: DemoState, items: T[], item: T, prefix: string): [T[], number] {
  if (item.id) return [replace(items, item.id, item), state.nextId]
  return [[...items, { ...item, id: `${prefix}-${state.nextId}` }], state.nextId + 1]
}

type NewEvent = Omit<JourneyEvent, 'id' | 'at' | 'queued'>

/** Events from the assistant's device are queued while it has no signal. */
function log(state: DemoState, at: ISODateTime, event: NewEvent, fromDevice = true): DemoState {
  const queued = fromDevice && state.offlineSince !== null
  const entry: JourneyEvent = { ...event, id: `EV-${state.nextId}`, at, ...(queued && { queued }) }
  return { ...state, nextId: state.nextId + 1, events: [...state.events, entry] }
}

const queuedFlag = (state: DemoState) => (state.offlineSince ? { queued: true } : {})

const setEntry = (state: DemoState, journeyId: string, childId: string, patch: Partial<GateEntry>): DemoState => ({
  ...state,
  gate: { ...state.gate, [gateKey(journeyId, childId)]: { ...gateEntry(state, journeyId, childId), ...patch } },
  // Any change at the gate needs a fresh check.
  readinessResults: state.readinessResults.filter((r) => r.journeyId !== journeyId || r.childId !== childId),
})

const exceptionId = (journeyId: string, childId: string) => `EXC-${journeyId}-${childId}`

const resolveException = (state: DemoState, id: string): DemoState => ({
  ...state,
  exceptions: replace(state.exceptions, id, { status: 'Resolved' }),
})

const sameReasons = (a: ReadinessResult, b: Pick<ReadinessResult, 'reasons'>) =>
  describeReasons(a.reasons) === describeReasons(b.reasons)

// --- Readiness gate --------------------------------------------------------

function checkChild(state: DemoState, journeyId: string, childId: string, actor: string, at: ISODateTime): DemoState {
  const journey = findJourney(state, journeyId)!
  const evaluation = evaluateFor(
    state, journey.assistantId, childId, gateEntry(state, journeyId, childId).scan, state.today,
  )
  const id = exceptionId(journeyId, childId)
  const existing = state.exceptions.find((e) => e.id === id)
  const previous = latestResult(state, journeyId, childId)
  // An override covers the reasons it was given for. New reasons need a new decision.
  const override = previous?.override && sameReasons(previous, evaluation) ? previous.override : null

  const result: ReadinessResult = {
    ...evaluation,
    id: `RES-${journeyId}-${childId}`,
    journeyId,
    childId,
    assistantId: journey.assistantId,
    checkedAt: at,
    override,
    ...queuedFlag(state),
  }

  let next: DemoState = {
    ...state,
    readinessResults: [
      ...state.readinessResults.filter((r) => r.journeyId !== journeyId || r.childId !== childId),
      result,
    ],
  }

  if (evaluation.outcome === 'PASS') {
    if (existing) next = resolveException(next, id)
  } else {
    const exception: TransportException = {
      id,
      journeyId,
      childId,
      assistantId: journey.assistantId,
      kind: 'Readiness',
      outcome: evaluation.outcome,
      reasons: evaluation.reasons,
      summary: describeReasons(evaluation.reasons),
      owner: REASON_CODES[evaluation.reasons[0].code].owner,
      status: override ? 'Overridden' : 'Escalated',
      raisedAt: at,
      ...queuedFlag(state),
    }
    next = { ...next, exceptions: [...next.exceptions.filter((e) => e.id !== id), exception] }
  }

  return log(next, at, {
    journeyId,
    childId,
    type: 'Gate',
    title: `Readiness gate: ${evaluation.outcome}`,
    detail: [childName(state, childId), describeReasons(evaluation.reasons)].filter(Boolean).join('. '),
    actor,
  })
}

// --- Protocol runner -------------------------------------------------------

function addProtocolEntry(
  state: DemoState,
  runId: string,
  at: ISODateTime,
  actor: string,
  entry: Pick<ProtocolLogEntry, 'kind' | 'label' | 'stepId'>,
): DemoState {
  const run = state.protocolRuns.find((p) => p.id === runId)
  if (!run || run.endedAt) return state
  const elapsedSeconds = Math.round((Date.parse(at) - Date.parse(run.startedAt)) / 1000) + run.skippedSeconds
  const logged: ProtocolLogEntry = { ...entry, id: `PL-${state.nextId}`, elapsedSeconds, at }
  const next: DemoState = {
    ...state,
    nextId: state.nextId + 1,
    protocolRuns: replace(state.protocolRuns, runId, {
      log: [...run.log, logged],
      ...(entry.kind === 'end' && { endedAt: at }),
    }),
  }
  return log(next, at, {
    journeyId: run.journeyId,
    childId: run.childId,
    type: 'Protocol',
    title: entry.label,
    detail: `${childName(state, run.childId)}, at ${formatElapsed(elapsedSeconds)}`,
    actor,
  })
}

// --- Handover --------------------------------------------------------------

const handoverExceptionId = (handover: Handover) => `EXC-${handover.id}`

/** The run is complete once every travelling child has been handed over. */
function completeJourneyIfDone(state: DemoState, journeyId: string): DemoState {
  const waiting = travelling(state, journeyId).some(
    (childId) => state.handovers.find((h) => h.journeyId === journeyId && h.childId === childId)?.status !== 'Completed',
  )
  return waiting ? state : { ...state, journeys: replace(state.journeys, journeyId, { status: 'Completed' }) }
}

// --- Reducer ---------------------------------------------------------------

/** Pure state change for the demonstration data. `at` is the demonstration clock time of the action. */
export function reduce(state: DemoState, action: Action, at: ISODateTime): DemoState {
  switch (action.type) {
    case 'assistant/save': {
      const [assistants, nextId] = upsert(state, state.assistants, action.assistant, 'AST')
      return { ...state, assistants, nextId }
    }
    case 'assistant/delete':
      if (!canDeleteAssistant(state, action.id)) return state
      return {
        ...state,
        assistants: state.assistants.filter((a) => a.id !== action.id),
        competencies: state.competencies.filter((c) => c.assistantId !== action.id),
      }
    case 'competency/save': {
      const [competencies, nextId] = upsert(state, state.competencies, action.competency, 'CMP')
      return { ...state, competencies, nextId }
    }
    case 'competency/delete':
      return { ...state, competencies: state.competencies.filter((c) => c.id !== action.id) }
    case 'medication/save': {
      const [medications, nextId] = upsert(state, state.medications, action.medication, 'MED')
      return { ...state, medications, nextId }
    }
    case 'medication/delete':
      return { ...state, medications: state.medications.filter((m) => m.id !== action.id) }

    case 'plan/save':
      return {
        ...state,
        carePlans: replace(state.carePlans, action.plan.id, { ...action.plan, version: action.plan.version + 1 }),
      }
    case 'plan/confirm-recorded':
      return {
        ...state,
        carePlans: state.carePlans.map((p) => (p.id === action.planId ? { ...p, recordedVersion: p.version } : p)),
      }

    case 'briefing/complete': {
      if (state.briefed[action.journeyId]) return state
      const count = findJourney(state, action.journeyId)?.childIds.length ?? 0
      return log({ ...state, briefed: { ...state.briefed, [action.journeyId]: at } }, at, {
        journeyId: action.journeyId, childId: null, type: 'Briefing', title: 'Briefing completed',
        detail: `${count} children`, actor: action.actor,
      })
    }

    case 'flag/submit': {
      const journey = findJourney(state, action.journeyId)
      if (!journey || journey.status === 'Completed' || !journey.childIds.includes(action.childId)) return state
      const { type: _, ...details } = action
      const flag = { ...details, id: `BF-${state.nextId}`, raisedAt: at, viewedAt: null }
      return log({ ...state, nextId: state.nextId + 1, batonFlags: [...state.batonFlags, flag] }, at, {
        journeyId: action.journeyId, childId: action.childId, type: 'Baton flag', title: 'Baton flag raised',
        detail: `${childName(state, action.childId)}: ${action.observation}`, actor: action.raisedBy,
      }, false)
    }
    case 'flag/viewed': {
      const flag = state.batonFlags.find((f) => f.id === action.flagId)
      if (!flag || flag.viewedAt) return state
      return log({ ...state, batonFlags: replace(state.batonFlags, flag.id, { viewedAt: at }) }, at, {
        journeyId: flag.journeyId, childId: flag.childId, type: 'Baton flag', title: 'Baton flag viewed',
        detail: `${childName(state, flag.childId)}: ${flag.observation}`, actor: action.actor,
      })
    }

    case 'gate/boarding': {
      if (findJourney(state, action.journeyId)?.status !== 'Scheduled') return state
      if (gateEntry(state, action.journeyId, action.childId).onBoard === action.onBoard) return state
      const next = log(setEntry(state, action.journeyId, action.childId, { onBoard: action.onBoard }), at, {
        journeyId: action.journeyId, childId: action.childId, type: 'Boarding',
        title: action.onBoard ? 'Child on board' : 'Child not on board',
        detail: childName(state, action.childId), actor: action.actor,
      })
      return action.onBoard ? next : resolveException(next, exceptionId(action.journeyId, action.childId))
    }
    case 'gate/scan': {
      if (findJourney(state, action.journeyId)?.status !== 'Scheduled') return state
      return log(setEntry(state, action.journeyId, action.childId, { scan: action.scan }), at, {
        journeyId: action.journeyId, childId: action.childId, type: 'Medication scan',
        title: action.scan === 'matched' ? 'Medication tag scanned' : 'Medication tag not found',
        detail: childName(state, action.childId), actor: action.actor,
      })
    }
    case 'gate/check': {
      if (findJourney(state, action.journeyId)?.status !== 'Scheduled') return state
      const ready = travelling(state, action.journeyId).filter((id) => !missingGateInput(state, action.journeyId, id))
      return ready.reduce((next, childId) => checkChild(next, action.journeyId, childId, action.actor, at), state)
    }

    case 'exception/override': {
      const exception = state.exceptions.find((e) => e.id === action.exceptionId)
      if (exception?.status !== 'Escalated' || exception.kind !== 'Readiness') return state
      const override = { reason: action.reason, approver: action.approver, at }
      const next: DemoState = {
        ...state,
        exceptions: replace(state.exceptions, exception.id, { status: 'Overridden' }),
        readinessResults: state.readinessResults.map((r) =>
          r.journeyId === exception.journeyId && r.childId === exception.childId ? { ...r, override } : r,
        ),
      }
      return log(next, at, {
        journeyId: exception.journeyId, childId: exception.childId, type: 'Override', title: 'Override authorised',
        detail: `${childName(state, exception.childId)}: ${asSentence(action.reason)} Original result: ${exception.outcome}`,
        actor: action.approver,
      }, false)
    }
    case 'exception/resolve':
      return resolveException(state, action.exceptionId)

    case 'journey/start': {
      const journey = findJourney(state, action.journeyId)
      if (journey?.status !== 'Scheduled' || startBlockers(state, action.journeyId).length) return state
      const onBoard = travelling(state, journey.id).length
      return log({ ...state, journeys: replace(state.journeys, journey.id, { status: 'In progress' }) }, at, {
        journeyId: journey.id, childId: null, type: 'Departure', title: 'Journey started',
        detail: `${onBoard} ${onBoard === 1 ? 'child' : 'children'} on board`, actor: action.actor,
      })
    }

    case 'protocol/start': {
      const open = state.protocolRuns.some(
        (p) => p.journeyId === action.journeyId && p.childId === action.childId && !p.endedAt,
      )
      const protocolId = state.carePlans.find((p) => p.childId === action.childId)?.protocolId
      if (open || !protocolId) return state
      const id = `PR-${state.nextId}`
      const next: DemoState = {
        ...state,
        nextId: state.nextId + 1,
        protocolRuns: [
          ...state.protocolRuns,
          {
            id, protocolId, journeyId: action.journeyId, childId: action.childId, startedAt: at, skippedSeconds: 0,
            endedAt: null, log: [],
          },
        ],
      }
      return addProtocolEntry(next, id, at, action.actor, { kind: 'start', label: 'Protocol started' })
    }
    case 'protocol/step': {
      const run = state.protocolRuns.find((p) => p.id === action.runId)
      const step = state.protocols.find((p) => p.id === run?.protocolId)?.steps.find((s) => s.id === action.stepId)
      if (!run || !step || run.log.some((l) => l.stepId === step.id)) return state
      return addProtocolEntry(state, run.id, at, action.actor, { kind: 'step', label: step.title, stepId: step.id })
    }
    case 'protocol/voice-note':
      return addProtocolEntry(state, action.runId, at, action.actor, {
        kind: 'voice-note',
        label: `Voice note, ${action.seconds} second${action.seconds === 1 ? '' : 's'}`,
      })
    case 'protocol/skip':
      return {
        ...state,
        protocolRuns: state.protocolRuns.map((p) =>
          p.id === action.runId ? { ...p, skippedSeconds: p.skippedSeconds + action.seconds } : p,
        ),
      }
    case 'protocol/end':
      return addProtocolEntry(state, action.runId, at, action.actor, { kind: 'end', label: 'Protocol ended' })

    case 'handover/arrive': {
      const handover = state.handovers.find((h) => h.id === action.handoverId)
      if (handover?.status !== 'Pending' || findJourney(state, handover.journeyId)?.status !== 'In progress') return state
      const next = { ...state, handovers: replace(state.handovers, handover.id, { status: 'Arrived', arrivedAt: at }) }
      return log(next, at, {
        journeyId: handover.journeyId, childId: handover.childId, type: 'Arrival', title: 'Child arrived',
        detail: childName(state, handover.childId), actor: action.actor,
      })
    }
    case 'handover/complete': {
      const handover = state.handovers.find((h) => h.id === action.handoverId)
      if (handover?.status !== 'Arrived' && handover?.status !== 'Not present') return state
      const next: DemoState = {
        ...state,
        handovers: replace(state.handovers, handover.id, {
          status: 'Completed', completedAt: at, confirmedBy: action.confirmedBy,
        }),
        exceptions: replace(state.exceptions, handoverExceptionId(handover), { status: 'Resolved' }),
      }
      const how = action.by === 'adult' ? 'Confirmed by secure link' : 'Recorded by the assistant'
      return completeJourneyIfDone(
        log(next, at, {
          journeyId: handover.journeyId, childId: handover.childId, type: 'Handover', title: 'Handover completed',
          detail: `${childName(state, handover.childId)} to ${action.confirmedBy}. ${how}`,
          actor: action.actor ?? action.confirmedBy,
        }, action.by === 'assistant'),
        handover.journeyId,
      )
    }
    case 'handover/not-present': {
      const handover = state.handovers.find((h) => h.id === action.handoverId)
      if (handover?.status !== 'Arrived') return state
      const summary = `${handover.recipient.name} was not present at handover. The plan's escalation rule applies`
      const exception: TransportException = {
        id: handoverExceptionId(handover),
        journeyId: handover.journeyId,
        childId: handover.childId,
        assistantId: findJourney(state, handover.journeyId)!.assistantId,
        kind: 'Handover',
        outcome: null,
        reasons: [],
        summary,
        owner: 'Council',
        status: 'Escalated',
        raisedAt: at,
        ...queuedFlag(state),
      }
      const next: DemoState = {
        ...state,
        handovers: replace(state.handovers, handover.id, { status: 'Not present' }),
        exceptions: [...state.exceptions.filter((e) => e.id !== exception.id), exception],
      }
      return log(next, at, {
        journeyId: handover.journeyId, childId: handover.childId, type: 'Handover', title: 'Named adult not present',
        detail: `${childName(state, handover.childId)}. ${summary}`, actor: action.actor,
      })
    }

    case 'device/offline': {
      if (action.offline) return state.offlineSince ? state : { ...state, offlineSince: at }
      if (!state.offlineSince) return state
      const count = queuedCount(state)
      const journeyId = state.events.findLast((e) => e.queued)?.journeyId
      const release = <T extends { queued?: boolean }>(records: T[]) =>
        records.map((r) => (r.queued ? { ...r, queued: false } : r))
      const next: DemoState = {
        ...state,
        offlineSince: null,
        events: release(state.events),
        readinessResults: release(state.readinessResults),
        exceptions: release(state.exceptions),
      }
      if (!journeyId) return next
      return log(next, at, {
        journeyId, childId: null, type: 'Sync', title: 'Queued events sent',
        detail: `${count} event${count === 1 ? '' : 's'} sent when signal returned`, actor: action.actor,
      })
    }
  }
}
