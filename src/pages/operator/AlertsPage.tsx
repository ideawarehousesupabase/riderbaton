import { useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button, ButtonLink } from '@/components/Button'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { Modal, ModalActions } from '@/components/Modal'
import { Details, PageHeader, Panel } from '@/components/Panel'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import { assistantName, childName, operatorAlerts, type AlertKind, type OperatorAlert } from '@/state/selectors'
import { useDemo } from '@/state/store'

const kinds: AlertKind[] = [
  'Expired competency', 'Expiring competency', 'Missing medication', 'Expired medication', 'Expiring medication', 'Allocation issue',
]

const nextStep: Record<AlertKind, string> = {
  'Expired competency': 'Renew the sign-off, then update the expiry date in the competency register.',
  'Expiring competency': 'Book the renewal before the expiry date.',
  'Missing medication': 'Add the medication and its QR tag to the register once it is on the vehicle.',
  'Expired medication': 'Ask the owner for a replacement, then update the expiry date in the medication register.',
  'Expiring medication': 'Ask the owner for a replacement before the expiry date.',
  'Allocation issue': 'Renew or add the missing competency for the allocated assistant.',
}

export function AlertsPage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const [severity, setSeverity] = useState('')
  const [open, setOpen] = useState<OperatorAlert | null>(null)
  const text = query.trim().toLowerCase()
  const rows = operatorAlerts(state, DEMO_OPERATOR_ID).filter(
    (a) =>
      (!text || `${a.title} ${a.detail}`.toLowerCase().includes(text)) &&
      (!kind || a.kind === kind) &&
      (!severity || a.severity === severity),
  )

  return (
    <>
      <PageHeader title="Alerts and exceptions" description="Worked out from your registers. An alert clears by itself when the record behind it is put right." />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search assistant, child or detail" value={query} onChange={setQuery} />
          <Filter label="Type" value={kind} onChange={setKind} options={kinds} />
          <Filter label="Priority" value={severity} onChange={setSeverity} options={['High', 'Medium']} />
        </Toolbar>
        <DataTable
          caption="Alerts and exceptions"
          rows={rows}
          rowKey={(a) => a.id}
          empty="No alerts match"
          columns={[
            { header: 'Priority', cell: (a) => <StatusBadge status={a.severity} /> },
            { header: 'Type', cell: (a) => <span className="whitespace-nowrap">{a.kind}</span> },
            { header: 'Who', cell: (a) => <span className="font-medium whitespace-nowrap">{a.title}</span> },
            { header: 'Details', wide: true, cell: (a) => a.detail },
            { header: 'Action', cell: (a) => <button type="button" className={`${TextLink} whitespace-nowrap`} onClick={() => setOpen(a)} aria-label={`View ${a.kind}: ${a.title}`}>View details</button> },
          ]}
        />
      </Panel>
      {open && (
        <Modal title={open.kind} onClose={() => setOpen(null)}>
          <Details
            items={[
              ['Priority', <StatusBadge status={open.severity} />],
              ['Details', open.detail],
              ...(open.assistantId ? [['Assistant', assistantName(state, open.assistantId)] as [string, string]] : []),
              ...(open.childId ? [['Child', childName(state, open.childId)] as [string, string]] : []),
            ]}
          />
          <p className="mt-5 rounded-lg bg-navy-50 p-4 text-sm"><span className="font-semibold">Next step: </span>{nextStep[open.kind]}</p>
          <ModalActions>
            <Button variant="secondary" onClick={() => setOpen(null)}>Close</Button>
            <ButtonLink to={open.fix.to}>{open.fix.label}</ButtonLink>
          </ModalActions>
        </Modal>
      )}
    </>
  )
}
