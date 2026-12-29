import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { TextLink } from '@/components/DataTable'
import { Input, Select, Textarea } from '@/components/Field'
import { Modal, ModalActions } from '@/components/Modal'
import { Details, EmptyState, PageHeader, Panel } from '@/components/Panel'
import { CompetencyList, RequirementList } from '@/components/PlanContent'
import { useToast } from '@/components/Toast'
import type { CarePlan, CompetencyName, RequirementCategory } from '@/data/types'
import { formatDate } from '@/lib/dates'
import { childName, planCurrency } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

const categories: RequirementCategory[] = [
  'Medical', 'Mobility and equipment', 'Behaviour and communication', 'Seating and restraint', 'Handover', 'Emergency',
]
const competencyNames: CompetencyName[] = [
  'Safeguarding', 'First aid', 'Epilepsy awareness', 'Manual handling', 'Buccal midazolam sign-off',
]
const MEDICATION = 'Buccal midazolam'

export function CarePlanPage() {
  const state = useDemo()
  const { id } = useParams()
  const [editing, setEditing] = useState(false)
  const plan = state.carePlans.find((p) => p.id === id)
  const back = { label: 'Care plans', to: '/council/care-plans' }
  if (!plan) return <><PageHeader title="Plan not found" back={back} /><Panel><EmptyState title="No plan has this ID" /></Panel></>

  return (
    <>
      <PageHeader
        title={`${plan.id}, version ${plan.version}`}
        description={<>Care plan for <Link className={TextLink} to={`/council/children/${plan.childId}`}>{childName(state, plan.childId)}</Link></>}
        back={back}
        action={<Button onClick={() => setEditing(true)}><Pencil aria-hidden="true" />Edit plan</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Requirements"><RequirementList requirements={plan.requirements} /></Panel>
        <div className="space-y-6">
          <Panel title="Version and review">
            <Details
              items={[
                ['Current version', `v${plan.version}`],
                ['Version held by operator', `v${plan.recordedVersion}`],
                ['Last review', formatDate(plan.lastReviewDate)],
                ['Next review', formatDate(plan.nextReviewDate)],
                ['Plan owner', plan.owner],
                ['Status', <StatusBadge status={planCurrency(plan, state.today)} />],
              ]}
            />
          </Panel>
          <Panel title="Required competencies"><CompetencyList plan={plan} /></Panel>
          <Panel title="Medication requirement">
            <p className="font-medium">{plan.requiredMedication ? `${plan.requiredMedication} must be on board` : 'None'}</p>
          </Panel>
        </div>
      </div>
      {editing && <EditPlan plan={plan} onClose={() => setEditing(false)} />}
    </>
  )
}

function EditPlan({ plan, onClose }: { plan: CarePlan; onClose: () => void }) {
  const toast = useToast()
  const [draft, setDraft] = useState(plan)
  const [error, setError] = useState('')

  const setRequirement = (index: number, patch: Partial<CarePlan['requirements'][number]>) =>
    setDraft({ ...draft, requirements: draft.requirements.map((r, i) => (i === index ? { ...r, ...patch } : r)) })

  const toggle = (name: CompetencyName) =>
    setDraft({
      ...draft,
      requiredCompetencies: competencyNames.filter((n) => (n === name) !== draft.requiredCompetencies.includes(n)),
    })

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (draft.requirements.some((r) => !r.text.trim())) return setError('Fill in every requirement, or remove the empty ones')
    if (!draft.lastReviewDate || !draft.nextReviewDate) return setError('Enter both review dates')
    if (draft.nextReviewDate <= draft.lastReviewDate) return setError('The next review must be after the last review')
    dispatch({ type: 'plan/save', plan: draft })
    toast(`${plan.id} saved as version ${plan.version + 1}`)
    onClose()
  }

  return (
    <Modal title={`Edit ${plan.id}`} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-5">
        <p className="text-sm text-ink-soft">
          Saving creates version {plan.version + 1}. The operator will still hold v{plan.recordedVersion} until you confirm they have the new one.
        </p>
        {draft.requirements.map((requirement, index) => (
          <div key={index} className="space-y-3 rounded-lg border border-line p-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Select label={`Category ${index + 1}`} value={requirement.category} onChange={(e) => setRequirement(index, { category: e.target.value as RequirementCategory })}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </div>
              <Button variant="ghost" aria-label={`Remove requirement ${index + 1}`} onClick={() => setDraft({ ...draft, requirements: draft.requirements.filter((_, i) => i !== index) })}>
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
            <Textarea label={`Requirement ${index + 1}`} rows={2} value={requirement.text} onChange={(e) => setRequirement(index, { text: e.target.value })} />
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={() => setDraft({ ...draft, requirements: [...draft.requirements, { category: 'Medical', text: '' }] })}>
          <Plus aria-hidden="true" />Add requirement
        </Button>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Required competencies</legend>
          <div className="space-y-2">
            {competencyNames.map((name) => (
              <label key={name} className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" className="size-4.5 accent-teal-600" checked={draft.requiredCompetencies.includes(name)} onChange={() => toggle(name)} />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        <Select label="Medication requirement" value={draft.requiredMedication ?? ''} onChange={(e) => setDraft({ ...draft, requiredMedication: e.target.value || null })}>
          <option value="">None</option>
          <option>{MEDICATION}</option>
        </Select>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Last review" type="date" value={draft.lastReviewDate} onChange={(e) => setDraft({ ...draft, lastReviewDate: e.target.value })} />
          <Input label="Next review" type="date" value={draft.nextReviewDate} onChange={(e) => setDraft({ ...draft, nextReviewDate: e.target.value })} />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-fail">{error}</p>}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save as version {plan.version + 1}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
