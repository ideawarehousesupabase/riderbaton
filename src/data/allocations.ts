import type { Allocation } from './types'

const assistantByRoute: Record<string, string> = {
  'RT-14': 'AST-101',
  'RT-07': 'AST-102',
  'RT-18': 'AST-103',
  'RT-02': 'AST-107',
  'RT-09': 'AST-106',
  'RT-21': 'AST-108',
}

export const allocations: Allocation[] = Object.entries(assistantByRoute).flatMap(([routeId, assistantId]) =>
  (['AM', 'PM'] as const).map((period) => ({
    id: `AL-${period}-${routeId.slice(3)}`,
    routeId,
    period,
    assistantId,
  })),
)
