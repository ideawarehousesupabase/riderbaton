import { Link, useParams } from 'react-router-dom'
import { ReasonTag, StatusBadge } from '@/components/Badge'
import { TextLink } from '@/components/DataTable'
import { Details, EmptyState, PageHeader, Panel } from '@/components/Panel'
import { CompetencyList, RequirementList } from '@/components/PlanContent'
import { expiryStatus, formatDate } from '@/lib/dates'
import {
  assistantName, childIssues, childStatus, findChild, findRoute, medicationFor, operatorName, planCurrency, planFor,
  schoolName, vehicleFor,
} from '@/state/selectors'
import { useDemo } from '@/state/store'

export function ChildProfilePage() {
  const state = useDemo()
  const child = findChild(state, useParams().id ?? '')
  const back = { label: 'Child registry', to: '/council/children' }
  if (!child) return <><PageHeader title="Child not found" back={back} /><Panel><EmptyState title="No child has this ID" /></Panel></>

  const plan = planFor(state, child.id)
  const route = findRoute(state, child.routeId)!
  const medication = medicationFor(state, child.id)
  const issues = childIssues(state, child.id)
  const assistantId = state.allocations.find((a) => a.routeId === route.id)?.assistantId ?? ''

  return (
    <>
      <PageHeader title={child.name} description={`${child.id}. ${child.summary}`} back={back} action={<StatusBadge status={childStatus(state, child.id)} className="px-3 py-1 text-sm" />} />

      {issues.length > 0 && (
        <Panel title="Needs attention before the next run" className="mb-6 border-escalate-line">
          <ul className="space-y-2">
            {issues.map((issue) => (
              <li key={issue.detail} className="flex items-start gap-2.5"><ReasonTag code={issue.code} />{issue.detail}</li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Child and school">
          <Details
            items={[
              ['Year group', child.yearGroup],
              ['School', schoolName(state, child.schoolId)],
              ['School contact', child.schoolContact.name],
              ['Named adult at home', `${child.namedAdult.name} (${child.namedAdult.relationship.toLowerCase()})`],
            ]}
          />
        </Panel>
        <Panel title="Transport">
          <Details
            items={[
              ['Route', `${route.id}, ${route.name}`],
              ['Operator', operatorName(state, route.operatorId)],
              ['Vehicle', vehicleFor(state, route.vehicleId).name],
              ['Passenger assistant', assistantName(state, assistantId)],
            ]}
          />
        </Panel>
        <Panel title="Medical, safety and travel requirements">
          <RequirementList requirements={plan.requirements} />
        </Panel>
        <div className="space-y-6">
          <Panel title="Care plan" action={<Link className={TextLink} to={`/council/care-plans/${plan.id}`}>Open plan</Link>}>
            <Details
              items={[
                ['Plan version', `v${plan.version}`],
                ['Status', <StatusBadge status={planCurrency(plan, state.today)} />],
                ['Last review', formatDate(plan.lastReviewDate)],
                ['Next review', formatDate(plan.nextReviewDate)],
              ]}
            />
          </Panel>
          <Panel title="Required assistant competencies"><CompetencyList plan={plan} /></Panel>
          <Panel title="Required medication">
            {!plan.requiredMedication ? (
              <p className="text-ink-soft">No medication travels with this child.</p>
            ) : (
              <Details
                items={[
                  ['Medication', plan.requiredMedication],
                  ['Status', <StatusBadge status={medication ? expiryStatus(medication.expiresOn, state.today) : 'Missing'} />],
                  ['Tag', medication?.tagId ?? 'No tag on record'],
                  ['Expiry', medication ? formatDate(medication.expiresOn) : 'Not recorded'],
                ]}
              />
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
