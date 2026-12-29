import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable, TextLink } from '@/components/DataTable'
import { Details, EmptyState, PageHeader, Panel } from '@/components/Panel'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import { expiryStatus, formatDate } from '@/lib/dates'
import { childName, findRoute, operatorAssistants, routesOfAssistant } from '@/state/selectors'
import { useDemo } from '@/state/store'
import { AssistantForm } from './AssistantForm'
import { CompetencyForm } from './CompetencyForm'

export function AssistantProfilePage() {
  const state = useDemo()
  const { id } = useParams()
  const [form, setForm] = useState<'assistant' | 'competency' | null>(null)
  const assistant = operatorAssistants(state, DEMO_OPERATOR_ID).find((a) => a.id === id)
  const back = { label: 'Assistant register', to: '/operator/assistants' }
  if (!assistant) return <><PageHeader title="Assistant not found" back={back} /><Panel><EmptyState title="No assistant has this ID" /></Panel></>

  const competencies = state.competencies.filter((c) => c.assistantId === assistant.id)
  const routes = routesOfAssistant(state, assistant.id)
  const table = (rows: typeof competencies, caption: string, childColumn: boolean) => (
    <DataTable
      caption={caption}
      rows={rows}
      rowKey={(c) => c.id}
      empty="None recorded"
      columns={[
        { header: 'Competency', cell: (c) => c.name },
        ...(childColumn ? [{ header: 'Named child', cell: (c: (typeof rows)[number]) => childName(state, c.childId!) }] : []),
        { header: 'Approved', cell: (c) => <span className="whitespace-nowrap">{formatDate(c.approvedOn)}</span> },
        { header: 'Expires', cell: (c) => <span className="whitespace-nowrap">{formatDate(c.expiresOn)}</span> },
        { header: 'Status', cell: (c) => <StatusBadge status={c.approval === 'Approved' ? expiryStatus(c.expiresOn, state.today) : c.approval} /> },
      ]}
    />
  )

  return (
    <>
      <PageHeader
        title={assistant.name}
        description={`${assistant.id}. Employee reference ${assistant.employeeRef}`}
        back={back}
        action={<Button variant="secondary" onClick={() => setForm('assistant')}><Pencil aria-hidden="true" />Edit details</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-6">
          <Panel title="Personal information">
            <Details items={[['Phone', assistant.phone], ['Email', assistant.email], ['Employee reference', assistant.employeeRef], ['Status', <StatusBadge status={assistant.status} />]]} />
          </Panel>
          <Panel title="Training records">
            {assistant.training.length ? (
              <ul className="space-y-3">
                {assistant.training.map((t) => (
                  <li key={t.name}><span className="font-medium">{t.name}</span><span className="block text-sm text-ink-soft">Completed {formatDate(t.completedOn)}</span></li>
                ))}
              </ul>
            ) : <p className="text-ink-soft">No training recorded yet.</p>}
          </Panel>
          <Panel title="Assigned routes">
            {routes.length ? (
              <ul className="space-y-1">{routes.map((r) => <li key={r}><Link className={TextLink} to="/operator/routes">{r}</Link>, {findRoute(state, r)?.name}</li>)}</ul>
            ) : <p className="text-ink-soft">Not allocated to a route.</p>}
          </Panel>
        </div>
        <div className="min-w-0 space-y-6">
          <Panel title="Child-specific competencies" flush action={<Button size="sm" variant="secondary" onClick={() => setForm('competency')}><Plus aria-hidden="true" />Add competency</Button>}>
            {table(competencies.filter((c) => c.childId), 'Child-specific competencies', true)}
          </Panel>
          <Panel title="General competencies" flush>{table(competencies.filter((c) => !c.childId), 'General competencies', false)}</Panel>
        </div>
      </div>
      {form === 'assistant' && <AssistantForm assistant={assistant} onClose={() => setForm(null)} />}
      {form === 'competency' && <CompetencyForm assistantId={assistant.id} onClose={() => setForm(null)} />}
    </>
  )
}
