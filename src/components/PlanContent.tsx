import type { CarePlan, PlanRequirement } from '@/data/types'
import { isChildSpecific } from '@/lib/readiness'

/** Requirements grouped by the business plan's taxonomy. */
export function RequirementList({ requirements }: { requirements: PlanRequirement[] }) {
  const categories = [...new Set(requirements.map((r) => r.category))]
  return (
    <dl className="space-y-4">
      {categories.map((category) => (
        <div key={category}>
          <dt className="text-sm text-ink-soft">{category}</dt>
          {requirements.filter((r) => r.category === category).map((r, index) => (
            <dd key={index} className="mt-0.5 font-medium">{r.text}</dd>
          ))}
        </div>
      ))}
    </dl>
  )
}

export const CompetencyList = ({ plan }: { plan: CarePlan }) => (
  <ul className="space-y-2">
    {plan.requiredCompetencies.map((name) => (
      <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-medium">{name}</span>
        <span className="text-sm text-ink-soft">{isChildSpecific(name) ? 'Signed off for this child' : 'General'}</span>
      </li>
    ))}
  </ul>
)
