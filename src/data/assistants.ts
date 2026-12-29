import { addDays } from '@/lib/dates'
import type { Assistant, ISODate } from './types'

type Row = [name: string, operatorId: string, status: Assistant['status']]

const rows: Row[] = [
  ['Priya Nair', 'OP-1', 'Active'],
  ['Daniel Okafor', 'OP-1', 'Active'],
  ['Megan Ashworth', 'OP-1', 'Active'],
  ['Tomasz Zielinski', 'OP-1', 'Active'],
  ['Aisha Rahman', 'OP-1', 'Inactive'],
  ['Callum Reid', 'OP-2', 'Active'],
  ['Hannah Whitlock', 'OP-2', 'Active'],
  ['Samuel Adeyemi', 'OP-3', 'Active'],
  ['Grace Lindqvist', 'OP-3', 'Active'],
]

export const createAssistants = (today: ISODate): Assistant[] =>
  rows.map(([name, operatorId, status], index) => ({
    id: `AST-${101 + index}`,
    name,
    operatorId,
    employeeRef: `${operatorId.replace('-', '')}-${2040 + index * 7}`,
    // 07700 900xxx is the range Ofcom reserves for fictional use.
    phone: `07700 900${String(110 + index * 13)}`,
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    status,
    training: [
      { name: 'Passenger assistant induction', completedOn: addDays(today, -420 + index * 21) },
      { name: 'RideBaton app session (20 minutes)', completedOn: addDays(today, -48 + index * 2) },
    ],
  }))
