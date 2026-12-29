import { Plus, QrCode } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable, Filter, SearchBox, Toolbar } from '@/components/DataTable'
import { Input, Select } from '@/components/Field'
import { ConfirmDelete, Modal, ModalActions } from '@/components/Modal'
import { PageHeader, Panel } from '@/components/Panel'
import { RowActions } from '@/components/RowActions'
import { useToast } from '@/components/Toast'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import type { Medication } from '@/data/types'
import { addDays, describeExpiry, expiryStatus, formatDate } from '@/lib/dates'
import { childName, medicationFor, operatorMedications, operatorOfChild, planFor } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

export function MedicationPage() {
  const state = useDemo()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Medication | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Medication | null>(null)
  const text = query.trim().toLowerCase()

  const rows = operatorMedications(state, DEMO_OPERATOR_ID)
    .map((m) => ({ ...m, record: m, child: childName(state, m.childId), status: expiryStatus(m.expiresOn, state.today) }))
    .filter((m) => (!text || `${m.id} ${m.tagId} ${m.child}`.toLowerCase().includes(text)) && (!status || m.status === status))
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))
  const missing = childrenWithoutRecord(state)

  return (
    <>
      <PageHeader
        title="Medication register"
        description="Rescue medication and its QR tag. Tags hold an identifier only, never clinical detail."
        action={<Button onClick={() => setEditing('new')}><Plus aria-hidden="true" />Add medication</Button>}
      />
      {missing.length > 0 && (
        <p className="mb-6 rounded-lg border border-fail-line bg-fail-bg px-4 py-3 text-sm text-fail">
          <strong>Missing record:</strong> {missing.map((c) => c.name).join(', ')}. The plan needs rescue medication, but there is no tag on record.
        </p>
      )}
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search tag, record or child" value={query} onChange={setQuery} />
          <Filter label="Status" value={status} onChange={setStatus} options={['Expired', 'Expiring', 'Valid']} />
        </Toolbar>
        <DataTable
          caption="Medication register"
          rows={rows}
          rowKey={(m) => m.id}
          columns={[
            { header: 'Record', cell: (m) => <span className="whitespace-nowrap">{m.id}<span className="block text-ink-soft">{m.name}</span></span> },
            { header: 'QR tag', cell: (m) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><QrCode className="size-4 text-ink-soft" aria-hidden="true" />{m.tagId}</span> },
            { header: 'Child', cell: (m) => <span className="font-medium whitespace-nowrap">{m.child}</span> },
            { header: 'Expiry', cell: (m) => <span className="whitespace-nowrap">{formatDate(m.expiresOn)}<span className="block text-ink-soft first-letter:uppercase">{describeExpiry(m.expiresOn, state.today)}</span></span> },
            { header: 'Owner', cell: (m) => m.owner },
            { header: 'Location on vehicle', cell: (m) => m.location },
            { header: 'Status', cell: (m) => <StatusBadge status={m.status} /> },
            { header: 'Actions', align: 'right', cell: (m) => <RowActions name={`${m.tagId}, ${m.child}`} onEdit={() => setEditing(m.record)} onDelete={() => setDeleting(m.record)} /> },
          ]}
        />
      </Panel>
      {editing && <MedicationForm medication={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDelete
          title={`Delete ${deleting.tagId}?`}
          confirmLabel="Delete medication"
          onConfirm={() => { dispatch({ type: 'medication/delete', id: deleting.id }); toast('Medication record deleted') }}
          onClose={() => setDeleting(null)}
        >
          {childName(state, deleting.childId)} will have no medication on record, so the gate will fail until a new one is added.
        </ConfirmDelete>
      )}
    </>
  )
}

const childrenWithoutRecord = (state: ReturnType<typeof useDemo>) =>
  state.children.filter(
    (c) => operatorOfChild(state, c.id) === DEMO_OPERATOR_ID && planFor(state, c.id).requiredMedication && !medicationFor(state, c.id),
  )

function MedicationForm({ medication, onClose }: { medication?: Medication; onClose: () => void }) {
  const state = useDemo()
  const toast = useToast()
  const [tried, setTried] = useState(false)
  const [draft, setDraft] = useState<Medication>(
    medication ?? { id: '', tagId: '', childId: '', name: 'Buccal midazolam', expiresOn: addDays(state.today, 365), owner: '', location: '' },
  )
  // Each child has one rescue medication record, so only children without one can be chosen.
  const choices = medication ? state.children.filter((c) => c.id === medication.childId) : childrenWithoutRecord(state)
  const tagTaken = state.medications.some((m) => m.tagId === draft.tagId.trim() && m.id !== draft.id)
  const errors = {
    childId: draft.childId ? undefined : 'Choose a child',
    tagId: !draft.tagId.trim() ? 'Enter the tag ID' : tagTaken ? 'This tag is already in use' : undefined,
    expiresOn: draft.expiresOn ? undefined : 'Enter the expiry date',
    owner: draft.owner.trim() ? undefined : 'Enter the owner',
    location: draft.location.trim() ? undefined : 'Enter where it is kept',
  }
  const field = (name: keyof typeof errors) => ({
    value: draft[name],
    error: tried ? errors[name] : undefined,
    onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [name]: event.target.value }),
  })
  const save = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    dispatch({ type: 'medication/save', medication: { ...draft, tagId: draft.tagId.trim() } })
    toast(medication ? 'Medication updated' : 'Medication added')
    onClose()
  }

  return (
    <Modal title={medication ? `Edit ${medication.tagId}` : 'Add medication'} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-5">
        <Select label="Child" disabled={!!medication} hint={!medication && !choices.length ? 'Every child who needs rescue medication already has a record' : undefined} {...field('childId')}>
          <option value="">Choose a child</option>
          {choices.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Input label="Medication" value={draft.name} disabled />
        <Input label="QR tag ID" placeholder="RB-4110" {...field('tagId')} />
        <Input label="Expiry date" type="date" {...field('expiresOn')} />
        <Input label="Owner" placeholder="Parent or school nurse" {...field('owner')} />
        <Input label="Location on vehicle" placeholder="Green bag, front locker" {...field('location')} />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save medication</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
