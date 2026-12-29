import { beforeEach, describe, expect, it } from 'vitest'
import { createSeed } from '@/data/seed'
import type { DemoState } from '@/data/types'
import { reduce, type Action } from './reducer'
import {
  activeFlags, canDeleteAssistant, demoNow, isStale, latestResult, operatorAlerts, planCurrency, receivedAll,
  startBlockers,
} from './selectors'

let state: DemoState
let minute = 0
const run = (...actions: Action[]) => {
  for (const action of actions) {
    minute += 1
    state = reduce(state, action, new Date(Date.parse(state.clockStart) + minute * 60_000).toISOString())
  }
  return state
}

const PM14 = 'PM-14'
const [AMELIA, NOAH, ISLA, LEO] = ['CH-001', 'CH-002', 'CH-003', 'CH-004']
const actor = 'Priya Nair'

const boardAll = () => {
  for (const childId of [AMELIA, NOAH, ISLA, LEO]) run({ type: 'gate/boarding', journeyId: PM14, childId, onBoard: true, actor })
  for (const childId of [AMELIA, NOAH, LEO]) run({ type: 'gate/scan', journeyId: PM14, childId, scan: 'matched', actor })
}
const check = () => run({ type: 'gate/check', journeyId: PM14, actor })
const outcome = (childId: string) => latestResult(state, PM14, childId)?.outcome
const exceptionFor = (childId: string) => state.exceptions.find((e) => e.journeyId === PM14 && e.childId === childId)
const handover = (childId: string) => state.handovers.find((h) => h.journeyId === PM14 && h.childId === childId)!

beforeEach(() => {
  minute = 0
  state = createSeed(new Date(2026, 11, 23, 10, 0))
})

describe('readiness gate', () => {
  it('gives pass, escalate and fail on the PM-14 demonstration run', () => {
    boardAll()
    check()
    expect([AMELIA, NOAH, ISLA, LEO].map(outcome)).toEqual(['PASS', 'ESCALATE', 'PASS', 'FAIL'])
    expect(exceptionFor(AMELIA)).toBeUndefined()
    expect(exceptionFor(NOAH)?.status).toBe('Escalated')
    expect(exceptionFor(LEO)?.reasons[0].code).toBe('R13')
  })

  it('fails a child whose bag has no tag', () => {
    boardAll()
    run({ type: 'gate/scan', journeyId: PM14, childId: AMELIA, scan: 'missing', actor })
    check()
    expect(latestResult(state, PM14, AMELIA)).toMatchObject({ outcome: 'FAIL', reasons: [{ code: 'R12' }] })
  })

  it('holds departure for a fail but not for an escalation', () => {
    expect(startBlockers(state, PM14)).not.toHaveLength(0)
    boardAll()
    check()
    expect(startBlockers(state, PM14).map((b) => b.childId)).toEqual([LEO])
    run({ type: 'journey/start', journeyId: PM14, actor })
    expect(state.journeys.find((j) => j.id === PM14)?.status).toBe('Scheduled')
  })

  it('releases a fail after an override, keeping the original result', () => {
    boardAll()
    check()
    run({ type: 'exception/override', exceptionId: exceptionFor(LEO)!.id, reason: 'Parent travelling', approver: 'J. Marsh' })
    expect(outcome(LEO)).toBe('FAIL')
    expect(latestResult(state, PM14, LEO)?.override).toMatchObject({ reason: 'Parent travelling', approver: 'J. Marsh' })
    expect(exceptionFor(LEO)?.status).toBe('Overridden')
    expect(state.events.some((e) => e.type === 'Override' && e.journeyId === PM14)).toBe(true)
    expect(startBlockers(state, PM14)).toEqual([])
    run({ type: 'journey/start', journeyId: PM14, actor })
    expect(state.journeys.find((j) => j.id === PM14)?.status).toBe('In progress')
  })

  it('passes and resolves the exception once the operator replaces the medication', () => {
    boardAll()
    check()
    const medication = state.medications.find((m) => m.childId === LEO)!
    run({ type: 'medication/save', medication: { ...medication, expiresOn: '2027-09-01' } })
    check()
    expect(outcome(LEO)).toBe('PASS')
    expect(exceptionFor(LEO)?.status).toBe('Resolved')
  })

  it('keeps an authorised override when an unchanged child is checked again', () => {
    boardAll()
    check()
    run({ type: 'exception/override', exceptionId: exceptionFor(LEO)!.id, reason: 'Parent travelling', approver: 'J. Marsh' })
    check()
    expect(latestResult(state, PM14, LEO)?.override).not.toBeNull()
    expect(exceptionFor(LEO)?.status).toBe('Overridden')
  })

  it('leaves out a child who is not on board', () => {
    boardAll()
    check()
    run({ type: 'gate/boarding', journeyId: PM14, childId: LEO, onBoard: false, actor })
    expect(latestResult(state, PM14, LEO)).toBeUndefined()
    expect(exceptionFor(LEO)?.status).toBe('Resolved')
    expect(startBlockers(state, PM14)).toEqual([])
  })

  it('needs a new check when boarding or scan details change', () => {
    boardAll()
    check()
    run({ type: 'gate/scan', journeyId: PM14, childId: AMELIA, scan: 'missing', actor })
    expect(startBlockers(state, PM14).map((b) => b.childId)).toContain(AMELIA)
  })

  it('records boarding once for each change', () => {
    const boarding = () => state.events.filter((e) => e.journeyId === PM14 && e.type === 'Boarding').map((e) => e.title)
    run({ type: 'gate/boarding', journeyId: PM14, childId: LEO, onBoard: true, actor })
    run({ type: 'gate/boarding', journeyId: PM14, childId: LEO, onBoard: true, actor })
    expect(boarding()).toEqual(['Child on board'])
    run({ type: 'gate/boarding', journeyId: PM14, childId: LEO, onBoard: false, actor })
    expect(boarding()).toEqual(['Child on board', 'Child not on board'])
    expect(state.events.at(-1)).toMatchObject({ childId: LEO, detail: 'Leo Fitzgerald', actor })
  })

  it('writes an override reason as one sentence in the history', () => {
    boardAll()
    check()
    run({ type: 'exception/override', exceptionId: exceptionFor(LEO)!.id, reason: 'New bag on its way.', approver: 'J. Marsh' })
    expect(state.events.at(-1)?.detail).toBe('Leo Fitzgerald: New bag on its way. Original result: FAIL')
  })

  it('ignores an override once the exception is closed', () => {
    boardAll()
    check()
    const id = exceptionFor(LEO)!.id
    run({ type: 'exception/resolve', exceptionId: id, actor: 'J. Marsh' })
    run({ type: 'exception/override', exceptionId: id, reason: 'x', approver: 'y' })
    expect(exceptionFor(LEO)?.status).toBe('Resolved')
  })
})

describe('baton flags', () => {
  const submit = () =>
    run({
      type: 'flag/submit', journeyId: PM14, childId: ISLA, category: 'Physical wellbeing',
      observation: 'Missed meal', raisedBy: 'Larkfield School',
    })

  it('reaches the right run and child straight away', () => {
    submit()
    expect(activeFlags(state, PM14, ISLA).map((f) => f.observation)).toEqual(['Missed meal'])
    expect(activeFlags(state, 'PM-07', ISLA)).toEqual([])
    expect(state.events.at(-1)).toMatchObject({ type: 'Baton flag', journeyId: PM14, childId: ISLA })
  })

  it('expires when the run is completed', () => {
    submit()
    state = { ...state, journeys: state.journeys.map((j) => (j.id === PM14 ? { ...j, status: 'Completed' } : j)) }
    expect(activeFlags(state, PM14, ISLA)).toEqual([])
  })

  it('is held back from a device with no signal until it reconnects', () => {
    run({ type: 'device/offline', offline: true, actor })
    submit()
    expect(receivedAll(state, activeFlags(state, PM14, ISLA), (f) => f.raisedAt)).toEqual([])
    run({ type: 'device/offline', offline: false, actor })
    expect(receivedAll(state, activeFlags(state, PM14, ISLA), (f) => f.raisedAt)).toHaveLength(1)
  })

  it('refuses a flag for a run that has finished', () => {
    run({ type: 'flag/submit', journeyId: 'AM-14', childId: ISLA, category: 'General wellbeing', observation: 'x', raisedBy: 'y' })
    expect(state.batonFlags.some((f) => f.journeyId === 'AM-14')).toBe(false)
  })
})

describe('offline queue', () => {
  it('queues assistant events with no signal and releases them on reconnect', () => {
    run({ type: 'device/offline', offline: true, actor })
    boardAll()
    check()
    expect(state.events.filter((e) => e.queued).length).toBeGreaterThan(0)
    expect(latestResult(state, PM14, LEO)?.queued).toBe(true)
    run({ type: 'device/offline', offline: false, actor })
    expect(state.events.some((e) => e.queued)).toBe(false)
    expect(state.readinessResults.some((r) => r.queued)).toBe(false)
    expect(state.exceptions.some((e) => e.queued)).toBe(false)
    expect(state.events.at(-1)?.type).toBe('Sync')
  })
})

describe('protocol runner', () => {
  it('logs start, steps, voice notes and end with elapsed time', () => {
    run({ type: 'protocol/start', journeyId: PM14, childId: AMELIA, actor })
    const id = state.protocolRuns.at(-1)!.id
    const [onset] = state.protocols[0].steps
    run(
      { type: 'protocol/step', runId: id, stepId: onset.id, actor },
      { type: 'protocol/skip', runId: id, seconds: 120 },
      { type: 'protocol/voice-note', runId: id, seconds: 7, actor },
      { type: 'protocol/end', runId: id, actor },
    )
    const log = state.protocolRuns.at(-1)!.log
    expect(log.map((l) => l.kind)).toEqual(['start', 'step', 'voice-note', 'end'])
    expect(log[0].elapsedSeconds).toBe(0)
    expect(log[1].elapsedSeconds).toBe(60)
    expect(log[2].elapsedSeconds).toBe(180 + 120)
    expect(state.protocolRuns.at(-1)!.endedAt).not.toBeNull()
  })

  it('records a step only once and only one open run per child', () => {
    run({ type: 'protocol/start', journeyId: PM14, childId: AMELIA, actor })
    run({ type: 'protocol/start', journeyId: PM14, childId: AMELIA, actor })
    const open = state.protocolRuns.filter((p) => p.journeyId === PM14)
    expect(open).toHaveLength(1)
    const step = { type: 'protocol/step' as const, runId: open[0].id, stepId: state.protocols[0].steps[0].id, actor }
    run(step, step)
    expect(state.protocolRuns.at(-1)!.log.filter((l) => l.kind === 'step')).toHaveLength(1)
  })
})

describe('handover', () => {
  const depart = () => {
    boardAll()
    run({ type: 'gate/boarding', journeyId: PM14, childId: LEO, onBoard: false, actor })
    check()
    run({ type: 'journey/start', journeyId: PM14, actor })
  }

  it('cannot be completed before the child arrives', () => {
    depart()
    run({ type: 'handover/complete', handoverId: handover(AMELIA).id, confirmedBy: 'x', by: 'adult' })
    expect(handover(AMELIA).status).toBe('Pending')
  })

  it('updates the journey when the named adult confirms, and completes the run after the last child', () => {
    depart()
    for (const childId of [AMELIA, NOAH, ISLA]) {
      expect(state.journeys.find((j) => j.id === PM14)?.status).toBe('In progress')
      const id = handover(childId).id
      run({ type: 'handover/arrive', handoverId: id, actor }, { type: 'handover/complete', handoverId: id, confirmedBy: 'Named adult', by: 'adult' })
      expect(handover(childId)).toMatchObject({ status: 'Completed', confirmedBy: 'Named adult' })
    }
    expect(state.journeys.find((j) => j.id === PM14)?.status).toBe('Completed')
    expect(state.events.filter((e) => e.journeyId === PM14 && e.type === 'Handover')).toHaveLength(3)
  })

  it('raises an exception when the named adult is not present', () => {
    depart()
    const id = handover(AMELIA).id
    run({ type: 'handover/arrive', handoverId: id, actor }, { type: 'handover/not-present', handoverId: id, actor })
    expect(handover(AMELIA).status).toBe('Not present')
    expect(state.exceptions.some((e) => e.kind === 'Handover' && e.childId === AMELIA && e.status === 'Escalated')).toBe(true)
    run({ type: 'handover/complete', handoverId: id, confirmedBy: 'Named adult', by: 'assistant', actor })
    expect(handover(AMELIA).status).toBe('Completed')
    expect(state.exceptions.find((e) => e.kind === 'Handover' && e.childId === AMELIA)?.status).toBe('Resolved')
  })
})

describe('registers', () => {
  it('adds an assistant with a new id and removes their competencies on delete', () => {
    const { id: _, ...details } = state.assistants[0]
    run({ type: 'assistant/save', assistant: { ...details, id: '', name: 'New Person' } })
    const added = state.assistants.find((a) => a.name === 'New Person')!
    expect(added.id).toMatch(/^AST-/)
    run({ type: 'competency/save', competency: { ...state.competencies[0], id: '', assistantId: added.id } })
    expect(state.competencies.some((c) => c.assistantId === added.id)).toBe(true)
    run({ type: 'assistant/delete', id: added.id })
    expect(state.assistants.some((a) => a.id === added.id)).toBe(false)
    expect(state.competencies.some((c) => c.assistantId === added.id)).toBe(false)
  })

  it('will not delete an assistant who is allocated to a route', () => {
    expect(canDeleteAssistant(state, 'AST-101')).toBe(false)
    run({ type: 'assistant/delete', id: 'AST-101' })
    expect(state.assistants.some((a) => a.id === 'AST-101')).toBe(true)
  })

  it('clears an operator alert when the expired sign-off is renewed', () => {
    const alert = () => operatorAlerts(state, 'OP-1').find((a) => a.kind === 'Expired competency' && a.childId === NOAH)
    expect(alert()).toBeDefined()
    const competency = state.competencies.find((c) => c.childId === NOAH && c.assistantId === 'AST-101')!
    run({ type: 'competency/save', competency: { ...competency, expiresOn: '2027-12-01' } })
    expect(alert()).toBeUndefined()
  })

  it('reports missing medication information after a record is deleted', () => {
    const medication = state.medications.find((m) => m.childId === AMELIA)!
    run({ type: 'medication/delete', id: medication.id })
    expect(operatorAlerts(state, 'OP-1').some((a) => a.kind === 'Missing medication' && a.childId === AMELIA)).toBe(true)
  })
})

describe('plan currency', () => {
  it('shows a mismatch after an edit until the operator copy is updated', () => {
    const plan = state.carePlans.find((p) => p.childId === AMELIA)!
    expect(planCurrency(plan, state.today)).toBe('Current')
    run({ type: 'plan/save', plan })
    const edited = state.carePlans.find((p) => p.id === plan.id)!
    expect(edited.version).toBe(plan.version + 1)
    expect(planCurrency(edited, state.today)).toBe('Version mismatch')
    run({ type: 'plan/confirm-recorded', planId: plan.id })
    expect(planCurrency(state.carePlans.find((p) => p.id === plan.id)!, state.today)).toBe('Current')
  })
})

describe('demonstration clock', () => {
  it('runs forward from the afternoon start and goes stale after eight hours', () => {
    const tenMinutes = state.seededAt + 600_000
    expect(Date.parse(demoNow(state, tenMinutes)) - Date.parse(state.clockStart)).toBe(600_000)
    expect(isStale(state, tenMinutes)).toBe(false)
    expect(isStale(state, state.seededAt + 9 * 3_600_000)).toBe(true)
  })
})
