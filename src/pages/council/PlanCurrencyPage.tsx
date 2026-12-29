import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { useToast } from '@/components/Toast'
import { formatDate } from '@/lib/dates'
import { childName, operatorName, operatorOfChild, planCurrency, type PlanCurrency } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

const order: PlanCurrency[] = ['Version mismatch', 'Review overdue', 'Review due', 'Current']

export function PlanCurrencyPage() {
  const state = useDemo()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const text = query.trim().toLowerCase()
  const rows = state.carePlans
    .map((plan) => ({ ...plan, child: childName(state, plan.childId), status: planCurrency(plan, state.today) }))
    .filter((p) => (!text || p.child.toLowerCase().includes(text)) && (!status || p.status === status))
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))

  return (
    <>
      <PageHeader title="Plan currency" description="Compares the current plan version with the one the operator has on record, and shows overdue reviews. The full reconciliation engine is planned for a later release." />
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search child" value={query} onChange={setQuery} />
          <Filter label="Status" value={status} onChange={setStatus} options={order} />
        </Toolbar>
        <DataTable
          caption="Plan currency"
          rows={rows}
          rowKey={(p) => p.id}
          columns={[
            { header: 'Child', cell: (p) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/care-plans/${p.id}`}>{p.child}</Link> },
            { header: 'Current version', cell: (p) => `v${p.version}` },
            { header: 'Recorded version', cell: (p) => <>v{p.recordedVersion}<span className="block text-ink-soft">{operatorName(state, operatorOfChild(state, p.childId) ?? '')}</span></> },
            { header: 'Review date', cell: (p) => <span className="whitespace-nowrap">{formatDate(p.nextReviewDate)}</span> },
            { header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
            {
              header: 'Action',
              cell: (p) => p.status === 'Version mismatch' && (
                <Button size="sm" variant="secondary" onClick={() => { dispatch({ type: 'plan/confirm-recorded', planId: p.id }); toast('Operator copy marked as up to date') }}>
                  Confirm operator has v{p.version}
                </Button>
              ),
            },
          ]}
        />
      </Panel>
    </>
  )
}
