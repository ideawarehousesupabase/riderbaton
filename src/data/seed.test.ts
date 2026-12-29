import { describe, expect, it } from 'vitest'
import { createSeed } from './seed'

const now = new Date(2026, 11, 23, 10, 0)
const state = createSeed(now)
const ids = (items: { id: string }[]) => new Set(items.map((i) => i.id))

describe('demonstration data', () => {
  it('uses unique ids in every collection', () => {
    for (const items of [
      state.children, state.carePlans, state.assistants, state.competencies, state.medications, state.routes,
      state.allocations, state.journeys, state.readinessResults, state.exceptions, state.batonFlags,
      state.events, state.handovers,
    ]) {
      expect(ids(items).size).toBe(items.length)
    }
  })

  it('has no dangling references between records', () => {
    const children = ids(state.children)
    const assistants = ids(state.assistants)
    const routes = ids(state.routes)
    const journeys = ids(state.journeys)
    for (const c of state.children) {
      expect(routes).toContain(c.routeId)
      expect(ids(state.schools)).toContain(c.schoolId)
      expect(state.carePlans.filter((p) => p.childId === c.id)).toHaveLength(1)
    }
    for (const c of state.competencies) {
      expect(assistants).toContain(c.assistantId)
      if (c.childId) expect(children).toContain(c.childId)
    }
    for (const m of state.medications) expect(children).toContain(m.childId)
    for (const a of state.allocations) {
      expect(assistants).toContain(a.assistantId)
      expect(routes).toContain(a.routeId)
    }
    for (const j of state.journeys) {
      expect(assistants).toContain(j.assistantId)
      j.childIds.forEach((id) => expect(children).toContain(id))
      expect(state.handovers.filter((h) => h.journeyId === j.id)).toHaveLength(j.childIds.length)
    }
    for (const x of [...state.readinessResults, ...state.exceptions, ...state.batonFlags, ...state.events]) {
      expect(journeys).toContain(x.journeyId)
      if (x.childId) expect(children).toContain(x.childId)
    }
  })

  it("keeps a child on their school's route", () => {
    for (const c of state.children) {
      expect(state.routes.find((r) => r.id === c.routeId)?.schoolId).toBe(c.schoolId)
    }
  })

  it('shows all three readiness outcomes and raises an exception for each problem', () => {
    const outcomes = new Set(state.readinessResults.map((r) => r.outcome))
    expect(outcomes).toEqual(new Set(['PASS', 'ESCALATE', 'FAIL']))
    const problems = state.readinessResults.filter((r) => r.outcome !== 'PASS')
    expect(state.exceptions.filter((e) => e.kind === 'Readiness')).toHaveLength(problems.length)
  })

  it('leaves PM-14 unchecked and ready to demonstrate', () => {
    expect(state.journeys.find((j) => j.id === 'PM-14')?.status).toBe('Scheduled')
    expect(state.readinessResults.some((r) => r.journeyId === 'PM-14')).toBe(false)
  })

  it('never dates a recorded event after the demonstration clock starts', () => {
    for (const e of state.events) expect(e.at <= state.clockStart).toBe(true)
  })
})
