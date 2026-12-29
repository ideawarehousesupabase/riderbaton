import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { formatDate } from '@/lib/dates'
import { childName, planCurrency } from '@/state/selectors'
import { useDemo } from '@/state/store'

export function CarePlansPage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const text = query.trim().toLowerCase()
  const rows = state.carePlans
    .map((plan) => ({ ...plan, child: childName(state, plan.childId), status: planCurrency(plan, state.today) }))
    .filter((p) => (!text || `${p.id} ${p.child}`.toLowerCase().includes(text)) && (!status || p.status === status))

  return (
    <>
      <PageHeader title="Care plans and requirements" description="Each plan is held as structured requirements, so the readiness gate can check it." />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search plan or child" value={query} onChange={setQuery} />
          <Filter label="Status" value={status} onChange={setStatus} options={['Current', 'Review due', 'Review overdue', 'Version mismatch']} />
        </Toolbar>
        <DataTable
          caption="Care plans"
          rows={rows}
          rowKey={(p) => p.id}
          columns={[
            { header: 'Plan', cell: (p) => <Link className={TextLink} to={`/council/care-plans/${p.id}`}>{p.id}</Link> },
            { header: 'Child', cell: (p) => <span className="whitespace-nowrap">{p.child}</span> },
            { header: 'Version', cell: (p) => `v${p.version}` },
            { header: 'Last review', cell: (p) => <span className="whitespace-nowrap">{formatDate(p.lastReviewDate)}</span> },
            { header: 'Next review', cell: (p) => <span className="whitespace-nowrap">{formatDate(p.nextReviewDate)}</span> },
            { header: 'Competencies', wide: true, cell: (p) => p.requiredCompetencies.join(', ') },
            { header: 'Medication', cell: (p) => p.requiredMedication ?? 'None' },
            { header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
          ]}
        />
      </Panel>
    </>
  )
}
