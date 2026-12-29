import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Allocation, TransportRoute } from '@/data/types'
import {
  allocationIssues, assistantName, childName, childrenOn, operatorName, schoolName, vehicleFor,
} from '@/state/selectors'
import { useDemo } from '@/state/store'
import { StatusBadge } from './Badge'
import { DataTable, Filter, SearchBox, TextLink, Toolbar, type Column } from './DataTable'
import { Panel } from './Panel'

interface Row {
  route: TransportRoute
  allocation: Allocation
}

interface RoutesTableProps {
  routes: TransportRoute[]
  showOperator?: boolean
  childLink?: (childId: string) => string
  assistantLink?: (assistantId: string) => string
}

/** Routes and allocations, shared by the council and operator dashboards so both always agree. */
export function RoutesTable({ routes, showOperator, childLink, assistantLink }: RoutesTableProps) {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState('')
  const [status, setStatus] = useState('')

  const statusOf = (allocation: Allocation) => (allocationIssues(state, allocation).length ? 'Action needed' : 'Confirmed')

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase()
    return routes
      .flatMap((route) => state.allocations.filter((a) => a.routeId === route.id).map((allocation) => ({ route, allocation })))
      .filter(({ route, allocation }) => {
        const searchable = [
          route.id, route.name, assistantName(state, allocation.assistantId), vehicleFor(state, route.vehicleId).name,
          ...childrenOn(state, route.id).map((c) => c.name),
        ]
        return (
          (!text || searchable.join(' ').toLowerCase().includes(text)) &&
          (!period || allocation.period === period) &&
          (!status || statusOf(allocation) === status)
        )
      })
  }, [routes, state, query, period, status])

  const columns: Column<Row>[] = [
    { header: 'Route', cell: ({ route }) => <span className="font-semibold whitespace-nowrap text-navy-900">{route.id}</span> },
    {
      header: 'Name', wide: true,
      cell: ({ route }) => (
        <>
          {route.name}
          <span className="block text-ink-soft">{showOperator ? operatorName(state, route.operatorId) : schoolName(state, route.schoolId)}</span>
        </>
      ),
    },
    { header: 'Run', cell: ({ allocation }) => (allocation.period === 'AM' ? 'Morning' : 'Afternoon') },
    {
      header: 'Vehicle',
      cell: ({ route }) => {
        const vehicle = vehicleFor(state, route.vehicleId)
        return <span className="whitespace-nowrap">{vehicle.name}<span className="block text-ink-soft">{vehicle.hasHoist ? 'Hoist fitted' : 'No hoist'}</span></span>
      },
    },
    {
      header: 'Passenger assistant',
      cell: ({ allocation }) => {
        const name = assistantName(state, allocation.assistantId)
        return assistantLink ? <Link className={TextLink} to={assistantLink(allocation.assistantId)}>{name}</Link> : name
      },
    },
    {
      header: 'Children', wide: true,
      cell: ({ route }) => (
        <ul>
          {childrenOn(state, route.id).map((child) => (
            <li key={child.id}>{childLink ? <Link className={TextLink} to={childLink(child.id)}>{child.name}</Link> : child.name}</li>
          ))}
        </ul>
      ),
    },
    {
      header: 'Allocation', wide: true,
      cell: ({ allocation }) => (
        <>
          <StatusBadge status={statusOf(allocation)} />
          {allocationIssues(state, allocation).map((issue) => (
            <span key={`${issue.childId}${issue.detail}`} className="mt-1.5 block text-ink-soft">
              {issue.detail}{issue.detail.includes(childName(state, issue.childId)) ? '' : ` (${childName(state, issue.childId)})`}
            </span>
          ))}
        </>
      ),
    },
  ]

  return (
    <Panel flush>
      <Toolbar>
        <SearchBox label="Search route, vehicle, assistant or child" value={query} onChange={setQuery} />
        <Filter label="Run" value={period} onChange={setPeriod} options={[{ value: 'AM', label: 'Morning' }, { value: 'PM', label: 'Afternoon' }]} />
        <Filter label="Status" value={status} onChange={setStatus} options={['Confirmed', 'Action needed']} />
      </Toolbar>
      <DataTable caption="Routes and allocations" columns={columns} rows={rows} rowKey={({ allocation }) => allocation.id} />
    </Panel>
  )
}
