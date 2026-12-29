import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { childStatus, planCurrency, planFor, schoolName } from '@/state/selectors'
import { useDemo } from '@/state/store'

export function ChildrenPage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [school, setSchool] = useState('')
  const [route, setRoute] = useState('')
  const [status, setStatus] = useState('')

  const text = query.trim().toLowerCase()
  const rows = state.children
    .map((child) => ({ ...child, status: childStatus(state, child.id), plan: planCurrency(planFor(state, child.id), state.today) }))
    .filter(
      (c) =>
        (!text || `${c.id} ${c.name} ${c.summary}`.toLowerCase().includes(text)) &&
        (!school || c.schoolId === school) &&
        (!route || c.routeId === route) &&
        (!status || c.status === status),
    )

  return (
    <>
      <PageHeader title="Child registry" description={`${state.children.length} children with contracted transport. All names and details are fictional.`} />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search name, ID or requirement" value={query} onChange={setQuery} />
          <Filter label="School" value={school} onChange={setSchool} options={state.schools.map((s) => ({ value: s.id, label: s.name }))} />
          <Filter label="Route" value={route} onChange={setRoute} options={state.routes.map((r) => r.id)} />
          <Filter label="Status" value={status} onChange={setStatus} options={['Ready to travel', 'Needs attention']} />
        </Toolbar>
        <DataTable
          caption="Child registry"
          rows={rows}
          rowKey={(c) => c.id}
          columns={[
            { header: 'Child ID', cell: (c) => <span className="text-ink-soft tabular-nums">{c.id}</span> },
            { header: 'Name', cell: (c) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/children/${c.id}`}>{c.name}</Link> },
            { header: 'School', cell: (c) => <span className="whitespace-nowrap">{schoolName(state, c.schoolId)}</span> },
            { header: 'Route', cell: (c) => <span className="whitespace-nowrap">{c.routeId}</span> },
            { header: 'Safety requirements', wide: true, cell: (c) => c.summary },
            { header: 'Care plan', cell: (c) => <StatusBadge status={c.plan} /> },
            { header: 'Overall status', cell: (c) => <StatusBadge status={c.status} /> },
          ]}
        />
      </Panel>
    </>
  )
}
