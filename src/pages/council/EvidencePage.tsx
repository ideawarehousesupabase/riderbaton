import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { DataTable, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { formatDate } from '@/lib/dates'
import { evidenceJourneys } from '@/lib/evidence'
import { assistantName, findRoute, operatorName, synced } from '@/state/selectors'
import { useDemo } from '@/state/store'

export function EvidencePage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const text = query.trim().toLowerCase()
  const events = synced(state.events)
  const rows = evidenceJourneys(state)
    .map((journey) => {
      const route = findRoute(state, journey.routeId)!
      return {
        ...journey,
        route,
        operator: operatorName(state, route.operatorId),
        assistant: assistantName(state, journey.assistantId),
        events: events.filter((e) => e.journeyId === journey.id).length,
        protocol: state.protocolRuns.some((p) => p.journeyId === journey.id),
      }
    })
    .filter((j) => !text || `${j.code} ${j.route.name} ${j.operator} ${j.assistant}`.toLowerCase().includes(text))

  return (
    <>
      <PageHeader title="Evidence packs" description="Everything recorded for a journey, in one report. Choose a run to view or export its pack." />
      <Panel flush>
        <Toolbar><SearchBox label="Search run, route, operator or assistant" value={query} onChange={setQuery} /></Toolbar>
        <DataTable
          caption="Journeys with evidence"
          rows={rows}
          rowKey={(j) => j.id}
          columns={[
            { header: 'Run', cell: (j) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/evidence/${j.id}`}>{j.code}</Link> },
            { header: 'Date', cell: (j) => <span className="whitespace-nowrap">{formatDate(j.date)}</span> },
            { header: 'Route', wide: true, cell: (j) => j.route.name },
            { header: 'Operator', cell: (j) => j.operator },
            { header: 'Assistant', cell: (j) => j.assistant },
            { header: 'Protocol used', cell: (j) => (j.protocol ? 'Seizure protocol' : 'None') },
            { header: 'Events', align: 'right', cell: (j) => j.events },
            { header: 'Status', cell: (j) => <StatusBadge status={j.status} /> },
          ]}
        />
      </Panel>
    </>
  )
}
