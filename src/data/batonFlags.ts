import { addDays, atTime } from '@/lib/dates'
import { INCIDENT_JOURNEY_ID } from './journeys'
import type { BatonFlag, FlagCategory, ISODate } from './types'

/** Suggested observations for each category. The first examples come from the business plan. */
export const FLAG_OPTIONS: Record<FlagCategory, string[]> = {
  'Physical wellbeing': ['Tired after PE', 'Missed meal'],
  'Behavioural observation': ['Unsettled morning', 'Unsettled afternoon'],
  'Medical observation': ['Seizure today', 'Seen by the school nurse today'],
  'Communication observation': ['Quieter than usual', 'Picture cards left at school'],
  'Medication given': ['Medication given'],
  'General wellbeing': ['Settled day', 'Upset at home time'],
}

export const FLAG_CATEGORIES = Object.keys(FLAG_OPTIONS) as FlagCategory[]

export const createBatonFlags = (today: ISODate): BatonFlag[] => [
  {
    id: 'BF-001', journeyId: 'PM-14', childId: 'CH-001', category: 'Physical wellbeing', observation: 'Tired after PE',
    raisedBy: 'Larkfield School', raisedAt: atTime(today, '15:04'), viewedAt: null,
  },
  {
    id: 'BF-002', journeyId: 'PM-07', childId: 'CH-007', category: 'Behavioural observation', observation: 'Unsettled morning',
    raisedBy: 'Marsh Lane Academy', raisedAt: atTime(today, '14:41'), viewedAt: atTime(today, '14:52'),
  },
  {
    id: 'BF-003', journeyId: 'PM-09', childId: 'CH-017', category: 'Physical wellbeing', observation: 'Missed meal',
    raisedBy: 'Larkfield School', raisedAt: atTime(today, '15:02'), viewedAt: atTime(today, '15:09'),
  },
  {
    id: 'BF-004', journeyId: INCIDENT_JOURNEY_ID, childId: 'CH-017', category: 'Physical wellbeing',
    observation: 'Tired after PE', raisedBy: 'Larkfield School', raisedAt: atTime(addDays(today, -2), '15:06'),
    viewedAt: atTime(addDays(today, -2), '15:15'),
  },
]
