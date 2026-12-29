import { atTime, toISODate } from '@/lib/dates'
import { allocations } from './allocations'
import { createAssistants } from './assistants'
import { createBatonFlags } from './batonFlags'
import { createCarePlans } from './carePlans'
import { children } from './children'
import { createCompetencies } from './competencies'
import { createHandovers } from './handovers'
import { createJourneyEvents } from './journeyEvents'
import { createJourneys } from './journeys'
import { createMedications } from './medications'
import { operators, schools, vehicles } from './organisations'
import { createProtocolRuns } from './protocolRuns'
import { protocols } from './protocols'
import { createExceptions, createReadinessResults } from './readinessResults'
import { routes } from './routes'
import { createSecureLinks } from './secureLinks'
import type { DemoState } from './types'
import { createWeeklyAssurance } from './weeklyAssurance'

/** The demonstration clock always starts here, so afternoon runs are ready whenever the prototype is opened. */
const CLOCK_START = '15:20'

/** Builds the full set of fictional records, dated relative to the day the prototype is opened. */
export function createSeed(now: Date): DemoState {
  const today = toISODate(now)
  const carePlans = createCarePlans(today)
  const assistants = createAssistants(today)
  const competencies = createCompetencies(today)
  const medications = createMedications(today)
  const journeys = createJourneys(today)
  const batonFlags = createBatonFlags(today)
  const protocolRuns = createProtocolRuns(today)
  const handovers = createHandovers(journeys, children)
  const readinessResults = createReadinessResults({ journeys, children, carePlans, competencies, medications })

  return {
    seededAt: now.getTime(),
    clockStart: atTime(today, CLOCK_START),
    today,
    nextId: 1000,
    schools,
    operators,
    vehicles,
    children,
    carePlans,
    assistants,
    competencies,
    medications,
    routes,
    allocations,
    journeys,
    gate: {},
    briefed: {},
    readinessResults,
    exceptions: createExceptions(readinessResults),
    batonFlags,
    protocols,
    protocolRuns,
    events: createJourneyEvents({
      journeys, children, carePlans, assistants, results: readinessResults, handovers, flags: batonFlags, protocolRuns,
    }),
    handovers,
    secureLinks: createSecureLinks(journeys, children),
    weeklyAssurance: createWeeklyAssurance(today),
    offlineSince: null,
  }
}
