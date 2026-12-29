import { routes } from './routes'
import type { Child } from './types'

type Row = [name: string, year: number, routeId: string, summary: string, adult: string, relationship: string]

const rows: Row[] = [
  ['Amelia Hart', 5, 'RT-14', 'Epilepsy plan; rescue medication', 'Rachel Hart', 'Mother'],
  ['Noah Bennett', 7, 'RT-14', 'Epilepsy plan; hoist; behaviour plan level 2', 'Mark Bennett', 'Father'],
  ['Isla Morgan', 4, 'RT-14', 'Allergy; no medication', 'Sian Morgan', 'Mother'],
  ['Leo Fitzgerald', 8, 'RT-14', 'Epilepsy plan; rescue medication', 'Orla Fitzgerald', 'Grandmother'],

  ['Freya Collins', 6, 'RT-07', 'Epilepsy plan; rescue medication', 'Helen Collins', 'Mother'],
  ['Oscar Patel', 9, 'RT-07', 'Wheelchair user; hoist', 'Anil Patel', 'Father'],
  ['Evie Thompson', 3, 'RT-07', 'Communication support', 'Laura Thompson', 'Mother'],
  ['Samuel Price', 10, 'RT-07', 'Allergy; no medication', 'Gareth Price', 'Father'],

  ['Ethan Brooks', 5, 'RT-18', 'Behaviour plan level 1', 'Dawn Brooks', 'Foster carer'],
  ['Lily Novak', 6, 'RT-18', 'Epilepsy plan; rescue medication', 'Petra Novak', 'Mother'],
  ['George Mensah', 8, 'RT-18', 'Seating harness', 'Ama Mensah', 'Aunt'],
  ['Zara Hussain', 4, 'RT-18', 'Communication support', 'Imran Hussain', 'Father'],

  ['Jacob Lewis', 7, 'RT-02', 'Behaviour plan level 2', 'Claire Lewis', 'Mother'],
  ['Poppy Ahmed', 3, 'RT-02', 'Epilepsy plan; no medication', 'Nadia Ahmed', 'Mother'],
  ['Reuben Clarke', 9, 'RT-02', 'Communication support', 'Joanne Clarke', 'Mother'],
  ['Ava Kowalski', 5, 'RT-02', 'Wheelchair user; hoist', 'Jan Kowalski', 'Father'],

  ['Harry Walsh', 8, 'RT-09', 'Epilepsy plan; rescue medication', 'Siobhan Walsh', 'Mother'],
  ['Maya Chowdhury', 6, 'RT-09', 'Wheelchair user; hoist', 'Farida Chowdhury', 'Mother'],
  ['Finn Gallagher', 4, 'RT-09', 'Behaviour plan level 1', 'Sean Gallagher', 'Father'],
  ['Ruby Osei', 10, 'RT-09', 'Allergy; no medication', 'Grace Osei', 'Mother'],

  ['Sofia Grant', 5, 'RT-21', 'Seating harness', 'Louise Grant', 'Mother'],
  ['Theo Barker', 9, 'RT-21', 'Epilepsy plan; rescue medication', 'Simon Barker', 'Father'],
  ['Imogen Shaw', 7, 'RT-21', 'Communication support', 'Beth Shaw', 'Mother'],
  ['Kai Donnelly', 3, 'RT-21', 'Behaviour plan level 1', 'Marie Donnelly', 'Grandmother'],
]

const schoolContacts: Record<string, string> = {
  'SCH-1': 'Ms Ellery',
  'SCH-2': 'Mr Castell',
  'SCH-3': 'Mrs Dunmore',
}

export const children: Child[] = rows.map(([name, year, routeId, summary, adult, relationship], index) => {
  const schoolId = routes.find((r) => r.id === routeId)!.schoolId
  return {
    id: `CH-${String(index + 1).padStart(3, '0')}`,
    name,
    yearGroup: `Year ${year}`,
    schoolId,
    routeId,
    summary,
    namedAdult: { name: adult, relationship },
    schoolContact: { name: schoolContacts[schoolId], relationship: 'School transport lead' },
  }
})
