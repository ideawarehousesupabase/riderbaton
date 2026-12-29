import type { Protocol } from './types'

/**
 * Seizure demonstration only. The steps repeat the wording in the business plan (Annex C):
 * "At 05:00 call 999; note time of onset; position as written in plan".
 * No other clinical content has been added. A clinical adviser must author and sign off
 * the wording and thresholds before any real use.
 */
export const protocols: Protocol[] = [
  {
    id: 'seizure',
    name: 'Seizure protocol',
    source: 'Demonstration wording from the RideBaton business plan, Annex C',
    steps: [
      { id: 'onset', atSeconds: 0, title: 'Note time of onset', detail: 'The timer has recorded the start. Confirm it is right.' },
      { id: 'position', atSeconds: 0, title: 'Position as written in plan', detail: "Follow the child's own plan." },
      { id: 'call-999', atSeconds: 300, title: 'Call 999', detail: "Five-minute threshold in the child's plan." },
    ],
  },
]
