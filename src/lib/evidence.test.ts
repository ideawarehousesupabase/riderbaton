import { describe, expect, it } from 'vitest'
import { createSeed } from '@/data/seed'
import { buildEvidencePack, evidenceJourneys } from './evidence'

const state = createSeed(new Date(2026, 11, 23, 10, 0))

describe('evidence pack', () => {
  it('gathers every section for the incident journey', () => {
    const incident = state.protocolRuns[0].journeyId
    const pack = buildEvidencePack(state, incident)!
    expect(pack.results).toHaveLength(pack.journey.childIds.length)
    expect(pack.assistant.name).toBeTruthy()
    expect(pack.protocolRuns[0].log.length).toBeGreaterThan(2)
    expect(pack.flags.length).toBeGreaterThan(0)
    expect(pack.medicationScans.length).toBeGreaterThan(0)
    expect(pack.handovers.every((h) => h.status === 'Completed')).toBe(true)
  })

  it('lists events in time order', () => {
    const times = buildEvidencePack(state, 'AM-14')!.events.map((e) => e.at)
    expect(times).toEqual([...times].sort())
    expect(times.length).toBeGreaterThan(5)
  })

  it('leaves out events still queued on the device, and says how many', () => {
    const queued = { ...state, events: state.events.map((e, i) => (e.journeyId === 'AM-14' && i % 2 ? { ...e, queued: true } : e)) }
    const pack = buildEvidencePack(queued, 'AM-14')!
    expect(pack.events.every((e) => !e.queued)).toBe(true)
    expect(pack.queuedCount).toBeGreaterThan(0)
  })

  it('returns nothing for an unknown journey and skips journeys with no evidence yet', () => {
    expect(buildEvidencePack(state, 'nope')).toBeNull()
    expect(evidenceJourneys(state).some((j) => j.id === 'PM-21')).toBe(false)
  })
})
