import { useState, type FormEvent } from 'react'
import { Button } from '@/components/Button'
import { Input, Select } from '@/components/Field'
import { Modal, ModalActions } from '@/components/Modal'
import { useToast } from '@/components/Toast'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import type { Competency, CompetencyName } from '@/data/types'
import { addDays } from '@/lib/dates'
import { isChildSpecific } from '@/lib/readiness'
import { operatorAssistants, operatorOfChild } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

const names: CompetencyName[] = ['Safeguarding', 'First aid', 'Epilepsy awareness', 'Manual handling', 'Buccal midazolam sign-off']

interface Props {
  competency?: Competency
  assistantId?: string
  onClose: () => void
}

export function CompetencyForm({ competency, assistantId = '', onClose }: Props) {
  const state = useDemo()
  const toast = useToast()
  const [tried, setTried] = useState(false)
  const [draft, setDraft] = useState<Competency>(
    competency ?? {
      id: '', assistantId, name: 'Safeguarding', childId: null, approval: 'Approved', approvedBy: 'Training provider',
      approvedOn: state.today, expiresOn: addDays(state.today, 365),
    },
  )
  const childSpecific = isChildSpecific(draft.name)
  const errors = {
    assistantId: draft.assistantId ? undefined : 'Choose an assistant',
    childId: !childSpecific || draft.childId ? undefined : 'Choose the child this sign-off is for',
    approvedBy: draft.approvedBy.trim() ? undefined : 'Enter who approved it',
    approvedOn: draft.approvedOn ? undefined : 'Enter the approval date',
    expiresOn: draft.expiresOn > draft.approvedOn ? undefined : 'The expiry date must be after the approval date',
  }
  const shown = (name: keyof typeof errors) => (tried ? errors[name] : undefined)

  const save = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    dispatch({ type: 'competency/save', competency: { ...draft, childId: childSpecific ? draft.childId : null } })
    toast(competency ? 'Competency updated' : 'Competency added')
    onClose()
  }

  return (
    <Modal title={competency ? 'Edit competency' : 'Add a competency'} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-5">
        <Select label="Assistant" value={draft.assistantId} error={shown('assistantId')} disabled={!!competency} onChange={(e) => setDraft({ ...draft, assistantId: e.target.value })}>
          <option value="">Choose an assistant</option>
          {operatorAssistants(state, DEMO_OPERATOR_ID).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        <Select label="Competency" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value as CompetencyName })}>
          {names.map((name) => <option key={name}>{name}</option>)}
        </Select>
        {childSpecific && (
          <Select label="Named child" value={draft.childId ?? ''} error={shown('childId')} onChange={(e) => setDraft({ ...draft, childId: e.target.value || null })}>
            <option value="">Choose a child</option>
            {state.children.filter((c) => operatorOfChild(state, c.id) === DEMO_OPERATOR_ID).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        )}
        <Select label="Approval status" value={draft.approval} onChange={(e) => setDraft({ ...draft, approval: e.target.value as Competency['approval'] })}>
          <option>Approved</option>
          <option>Awaiting approval</option>
        </Select>
        <Input label="Approved by" value={draft.approvedBy} error={shown('approvedBy')} onChange={(e) => setDraft({ ...draft, approvedBy: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Approval date" type="date" value={draft.approvedOn} error={shown('approvedOn')} onChange={(e) => setDraft({ ...draft, approvedOn: e.target.value })} />
          <Input label="Expiry date" type="date" value={draft.expiresOn} error={shown('expiresOn')} onChange={(e) => setDraft({ ...draft, expiresOn: e.target.value })} />
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save competency</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
