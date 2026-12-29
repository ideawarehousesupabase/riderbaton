import { useState } from 'react'
import { Link } from 'react-router-dom'
import { OutcomeBadge, StatusBadge } from '@/components/Badge'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { formatDateTime } from '@/lib/dates'
import { childName, findJourney, synced } from '@/state/selectors'
import { useDemo } from '@/state/store'

const order = { Escalated: 0, Overridden: 1, Resolved: 2 }

export function ExceptionsPage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [owner, setOwner] = useState('')
  const text = query.trim().toLowerCase()

  const all = synced(state.exceptions).map((e) => ({
    ...e,
    child: childName(state, e.childId),
    code: findJourney(state, e.journeyId)?.code ?? '',
  }))
  const rows = all
    .filter(
      (e) =>
        (!text || `${e.child} ${e.summary} ${e.code}`.toLowerCase().includes(text)) &&
        (!status || e.status === status) &&
        (!owner || e.owner === owner),
    )
    .sort((a, b) => order[a.status] - order[b.status] || b.raisedAt.localeCompare(a.raisedAt))

  return (
    <>
      <PageHeader title="Exceptions and escalations" description="Every escalation, fail and missed handover. Open one to see the details or record an override." />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search child, run or issue" value={query} onChange={setQuery} />
          <Filter label="Status" value={status} onChange={setStatus} options={['Escalated', 'Overridden', 'Resolved']} />
          <Filter label="Owner" value={owner} onChange={setOwner} options={[...new Set(all.map((e) => e.owner))].sort()} />
        </Toolbar>
        <DataTable
          caption="Exceptions"
          rows={rows}
          rowKey={(e) => e.id}
          columns={[
            { header: 'Run', cell: (e) => <span className="font-medium whitespace-nowrap">{e.code}</span> },
            { header: 'Child', cell: (e) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/exceptions/${e.id}`}>{e.child}</Link> },
            { header: 'Issue', wide: true, cell: (e) => e.summary },
            { header: 'Gate result', cell: (e) => (e.outcome ? <OutcomeBadge outcome={e.outcome} /> : 'Handover') },
            { header: 'Owner', cell: (e) => <span className="whitespace-nowrap">{e.owner}</span> },
            { header: 'Raised', cell: (e) => <span className="whitespace-nowrap">{formatDateTime(e.raisedAt)}</span> },
            { header: 'Status', cell: (e) => <StatusBadge status={e.status} /> },
          ]}
        />
      </Panel>
    </>
  )
}
