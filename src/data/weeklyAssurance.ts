import { addDays, mondayOf } from '@/lib/dates'
import type { ISODate, WeeklyAssurance } from './types'

/** [runs checked out of 60, child checks, checks passed], oldest first. Illustrative figures. */
const rows: [number, number, number][] = [
  [52, 206, 148],
  [53, 211, 154],
  [54, 214, 158],
  [54, 215, 157],
  [56, 222, 167],
  [55, 219, 169],
  [57, 226, 176],
  [58, 230, 182],
]

/** The eight full weeks before the current one. */
export const createWeeklyAssurance = (today: ISODate): WeeklyAssurance[] =>
  rows.map(([runsChecked, childChecks, passed], index) => ({
    weekCommencing: addDays(mondayOf(today), (index - rows.length) * 7),
    runsScheduled: 60,
    runsChecked,
    childChecks,
    passed,
  }))
