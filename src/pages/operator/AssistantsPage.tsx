import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { ConfirmDelete, Modal, ModalActions } from '@/components/Modal'
import { PageHeader, Panel } from '@/components/Panel'
import { RowActions } from '@/components/RowActions'
import { useToast } from '@/components/Toast'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import type { Assistant } from '@/data/types'
import { canDeleteAssistant, competencySummary, operatorAssistants, routesOfAssistant } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { AssistantForm } from './AssistantForm'

export function AssistantsPage() {
  const state = useDemo()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [competency, setCompetency] = useState('')
  const [editing, setEditing] = useState<Assistant | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Assistant | null>(null)

  const text = query.trim().toLowerCase()
  const rows = operatorAssistants(state, DEMO_OPERATOR_ID)
    .map((a) => ({ ...a, competency: competencySummary(state, a.id), routes: routesOfAssistant(state, a.id), record: a }))
    .filter(
      (a) =>
        (!text || `${a.id} ${a.name} ${a.employeeRef}`.toLowerCase().includes(text)) &&
        (!status || a.status === status) &&
        (!competency || a.competency === competency),
    )

  return (
    <>
      <PageHeader
        title="Assistant register"
        description="Passenger assistants who work on your contracted runs."
        action={<Button onClick={() => setEditing('new')}><Plus aria-hidden="true" />Add assistant</Button>}
      />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search name, ID or reference" value={query} onChange={setQuery} />
          <Filter label="Status" value={status} onChange={setStatus} options={['Active', 'Inactive']} />
          <Filter label="Competencies" value={competency} onChange={setCompetency} options={['Valid', 'Expiring', 'Expired', 'None recorded']} />
        </Toolbar>
        <DataTable
          caption="Assistant register"
          rows={rows}
          rowKey={(a) => a.id}
          columns={[
            { header: 'ID', cell: (a) => <span className="whitespace-nowrap text-ink-soft tabular-nums">{a.id}</span> },
            { header: 'Name', cell: (a) => <Link className={`${TextLink} whitespace-nowrap`} to={`/operator/assistants/${a.id}`}>{a.name}</Link> },
            { header: 'Contact', cell: (a) => <>{a.phone}<span className="block text-ink-soft">{a.email}</span></> },
            { header: 'Training', cell: (a) => (a.training.length ? `${a.training.length} completed` : 'None recorded') },
            { header: 'Competencies', cell: (a) => <StatusBadge status={a.competency} /> },
            { header: 'Routes', cell: (a) => a.routes.join(', ') || 'Not allocated' },
            { header: 'Status', cell: (a) => <StatusBadge status={a.status} /> },
            { header: 'Actions', align: 'right', cell: (a) => <RowActions name={a.name} onEdit={() => setEditing(a.record)} onDelete={() => setDeleting(a.record)} /> },
          ]}
        />
      </Panel>
      {editing && <AssistantForm assistant={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && !canDeleteAssistant(state, deleting.id) && (
        <Modal title={`${deleting.name} is on a route`} onClose={() => setDeleting(null)}>
          <p className="text-sm text-ink-soft">
            {deleting.name} is allocated to {routesOfAssistant(state, deleting.id).join(', ')}. An assistant can only be deleted when no children depend on them.
          </p>
          <ModalActions><Button onClick={() => setDeleting(null)}>Close</Button></ModalActions>
        </Modal>
      )}
      {deleting && canDeleteAssistant(state, deleting.id) && (
        <ConfirmDelete
          title={`Delete ${deleting.name}?`}
          confirmLabel="Delete assistant"
          onConfirm={() => { dispatch({ type: 'assistant/delete', id: deleting.id }); toast('Assistant deleted') }}
          onClose={() => setDeleting(null)}
        >
          This also removes their competency records from the demonstration data.
        </ConfirmDelete>
      )}
    </>
  )
}
