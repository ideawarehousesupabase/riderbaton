import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Details, Panel } from '@/components/Panel'
import { CompetencyList, RequirementList } from '@/components/PlanContent'
import { expiryStatus } from '@/lib/dates'
import { activeFlags, findChild, medicationFor, planFor, receivedAll, schoolName } from '@/state/selectors'
import { useDemo } from '@/state/store'
import { useRun } from './AssistantArea'
import { FlagList } from './parts'

/** Only what the assistant needs to follow the child's approved travel plan. */
export function ChildBriefingPage() {
  const state = useDemo()
  const journey = useRun()
  const { childId = '' } = useParams()
  const child = findChild(state, childId)
  if (!child || !journey.childIds.includes(childId)) return <Navigate to={`/assistant/run/${journey.id}`} replace />
  const plan = planFor(state, childId)
  const medication = medicationFor(state, childId)
  const flags = receivedAll(state, activeFlags(state, journey.id, childId), (f) => f.raisedAt)
  const recipient = journey.period === 'AM' ? child.schoolContact : child.namedAdult

  return (
    <>
      <Link to={`/assistant/run/${journey.id}`} className="-mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-teal-700"><ArrowLeft className="size-4" aria-hidden="true" />Briefing</Link>
      <h1 className="text-xl font-semibold tracking-tight text-navy-900">{child.name}</h1>
      <p className="text-ink-soft">{child.yearGroup}, {schoolName(state, child.schoolId)}. Plan v{plan.version}</p>
      <FlagList flags={flags} />
      <div className="mt-4 space-y-4">
        <Panel title="Travel and safety requirements"><RequirementList requirements={plan.requirements} /></Panel>
        <Panel title="Rescue medication">
          {plan.requiredMedication ? (
            <Details
              items={[
                ['Medication', plan.requiredMedication],
                ['Where it is kept', medication?.location ?? 'Not recorded'],
                ['Tag', medication?.tagId ?? 'Not recorded'],
                ['Status', <StatusBadge status={medication ? expiryStatus(medication.expiresOn, state.today) : 'Missing'} />],
              ]}
            />
          ) : <p className="text-ink-soft">No medication travels with this child.</p>}
        </Panel>
        <Panel title="Competencies you need"><CompetencyList plan={plan} /></Panel>
        <Panel title="Handover"><p className="font-medium">{recipient.name}</p><p className="text-ink-soft">{recipient.relationship}</p></Panel>
      </div>
    </>
  )
}
