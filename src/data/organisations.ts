import type { Operator, School, Vehicle } from './types'

// Every organisation, person and record in this folder is fictional.

export const COUNCIL_NAME = 'Fenbrook County Council'

/** Operator that Operator Manager logins see in the demonstration. */
export const DEMO_OPERATOR_ID = 'OP-1'

/** Assistant record that Passenger Assistant logins use in the demonstration. */
export const DEMO_ASSISTANT_ID = 'AST-101'

export const schools: School[] = [
  { id: 'SCH-1', name: 'Larkfield School' },
  { id: 'SCH-2', name: 'Marsh Lane Academy' },
  { id: 'SCH-3', name: 'Oakhollow School' },
]

export const operators: Operator[] = [
  { id: 'OP-1', name: 'Brightmile Travel' },
  { id: 'OP-2', name: 'Fenlink Minibuses' },
  { id: 'OP-3', name: 'Carrow Cars' },
]

export const vehicles: Vehicle[] = [
  { id: 'V-14', name: 'Minibus B14', type: 'Wheelchair-accessible minibus', hasHoist: true },
  { id: 'V-07', name: 'Minibus B07', type: 'Wheelchair-accessible minibus', hasHoist: true },
  { id: 'V-18', name: 'Minibus B18', type: 'Standard minibus', hasHoist: false },
  { id: 'V-02', name: 'Minibus F02', type: 'Wheelchair-accessible minibus', hasHoist: true },
  { id: 'V-09', name: 'Minibus F09', type: 'Wheelchair-accessible minibus', hasHoist: true },
  { id: 'V-21', name: 'Taxi C21', type: 'Eight-seat taxi', hasHoist: false },
]
