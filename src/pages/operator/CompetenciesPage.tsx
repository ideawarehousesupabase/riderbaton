import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable, Filter, SearchBox, Toolbar } from '@/components/DataTable'
import { ConfirmDelete } from '@/components/Modal'
import { PageHeader, Panel } from '@/components/Panel'
import { RowActions } from '@/components/RowActions'
import { useToast } from '@/components/Toast'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import type { Competency } from '@/data/types'
import { describeExpiry, expiryStatus, formatDate } from '@/lib/dates'
import { assistantName, childName, operatorAssistants, operatorCompetencies } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { CompetencyForm } from './CompetencyForm'

export function CompetenciesPage() {
  const state = useDemo()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const assistant = params.get('assistant') ?? ''
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Competency | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Competency | null>(null)

  const text = query.trim().toLowerCase()
  const rows = operatorCompetencies(state, DEMO_OPERATOR_ID)
    .map((c) => ({
      record: c,
      assistant: assistantName(state, c.assistantId),
      child: c.childId ? childName(state, c.childId) : '',
      status: expiryStatus(c.expiresOn, state.today),
    }))
    .filter(
      (r) =>
        (!text || `${r.assistant} ${r.record.name} ${r.child}`.toLowerCase().includes(text)) &&
        (!assistant || r.record.assistantId === assistant) &&
        (!status || r.status === status),
    )
    .sort((a, b) => a.record.expiresOn.localeCompare(b.record.expiresOn))

  return (
    <>
      <PageHeader
        title="Competency register"
        description="General and child-specific sign-offs, soonest expiry first. The readiness gate checks this register before each run."
        action={<Button onClick={() => setEditing('new')}><Plus aria-hidden="true" />Add competency</Button>}
      />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search assistant, competency or child" value={query} onChange={setQuery} />
          <Filter
            label="Assistant"
            value={assistant}
            onChange={(value) => setParams(value ? { assistant: value } : {}, { replace: true })}
            options={operatorAssistants(state, DEMO_OPERATOR_ID).map((a) => ({ value: a.id, label: a.name }))}
          />
          <Filter label="Status" value={status} onChange={setStatus} options={['Expired', 'Expiring', 'Valid']} />
        </Toolbar>
        <DataTable
          caption="Competency register"
          rows={rows}
          rowKey={(r) => r.record.id}
          columns={[
            { header: 'Assistant', cell: (r) => <span className="font-medium whitespace-nowrap">{r.assistant}</span> },
            { header: 'Competency', cell: (r) => r.record.name },
            { header: 'Named child', cell: (r) => <span className="whitespace-nowrap">{r.child || 'General'}</span> },
            { header: 'Approval', cell: (r) => <><StatusBadge status={r.record.approval} /><span className="mt-0.5 block whitespace-nowrap text-ink-soft">{formatDate(r.record.approvedOn)}, {r.record.approvedBy.toLowerCase()}</span></> },
            { header: 'Expiry', cell: (r) => <span className="whitespace-nowrap">{formatDate(r.record.expiresOn)}<span className="block text-ink-soft first-letter:uppercase">{describeExpiry(r.record.expiresOn, state.today)}</span></span> },
            { header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            { header: 'Actions', align: 'right', cell: (r) => <RowActions name={`${r.record.name} for ${r.assistant}`} onEdit={() => setEditing(r.record)} onDelete={() => setDeleting(r.record)} /> },
          ]}
        />
      </Panel>
      {editing && <CompetencyForm competency={editing === 'new' ? undefined : editing} assistantId={assistant} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDelete
          title="Delete this competency?"
          confirmLabel="Delete competency"
          onConfirm={() => { dispatch({ type: 'competency/delete', id: deleting.id }); toast('Competency deleted') }}
          onClose={() => setDeleting(null)}
        >
          {deleting.name} for {assistantName(state, deleting.assistantId)}. The gate will escalate any child whose plan needs it.
        </ConfirmDelete>
      )}
    </>
  )
}
