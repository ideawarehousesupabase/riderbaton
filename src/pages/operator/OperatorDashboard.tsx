import { Link } from 'react-router-dom'
import { OutcomeBadge, StatusBadge } from '@/components/Badge'
import { DataTable, TextLink } from '@/components/DataTable'
import { PageHeader, Panel, Stat } from '@/components/Panel'
import { Timeline } from '@/components/Timeline'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import { expiryStatus } from '@/lib/dates'
import {
  childName, findJourney, newestFirst, openExceptions, operatorAlerts, operatorAssistants, operatorCompetencies,
  operatorMedications, operatorOfJourney, synced,
} from '@/state/selectors'
import { useDemo } from '@/state/store'

export function OperatorDashboard() {
  const state = useDemo()
  const assistants = operatorAssistants(state, DEMO_OPERATOR_ID)
  const statuses = operatorCompetencies(state, DEMO_OPERATOR_ID).map((c) => expiryStatus(c.expiresOn, state.today))
  const alerts = operatorAlerts(state, DEMO_OPERATOR_ID)
  const mine = (record: { journeyId: string }) => operatorOfJourney(state, record.journeyId) === DEMO_OPERATOR_ID
  const exceptions = openExceptions(state).filter(mine)
  const count = (status: string) => statuses.filter((s) => s === status).length

  return (
    <>
      <PageHeader title="Operator overview" description="Whether your assistants, their sign-offs and the medication records are ready for the next run." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Total assistants" value={assistants.length} to="/operator/assistants" />
        <Stat label="Active assistants" value={assistants.filter((a) => a.status === 'Active').length} to="/operator/assistants" />
        <Stat label="Valid competencies" value={count('Valid')} note={`of ${statuses.length} on record`} to="/operator/competencies" />
        <Stat label="Expiring competencies" value={count('Expiring')} tone={count('Expiring') ? 'warn' : 'normal'} note={`In 30 days. ${count('Expired')} already expired`} to="/operator/competencies" />
        <Stat label="Medication records" value={operatorMedications(state, DEMO_OPERATOR_ID).length} to="/operator/medication" />
        <Stat label="Active alerts" value={alerts.length} tone={alerts.length ? 'bad' : 'normal'} note={`${alerts.filter((a) => a.severity === 'High').length} high priority`} to="/operator/alerts" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="High-priority alerts" action={<Link className={TextLink} to="/operator/alerts">View all</Link>} flush>
          <DataTable
            caption="High-priority alerts"
            rows={alerts.filter((a) => a.severity === 'High').slice(0, 6)}
            rowKey={(a) => a.id}
            empty="No high-priority alerts"
            columns={[
              { header: 'Type', cell: (a) => <span className="whitespace-nowrap">{a.kind}</span> },
              { header: 'Details', wide: true, cell: (a) => <><span className="font-medium">{a.title}</span><span className="block text-ink-soft">{a.detail}</span></> },
              { header: 'Fix', cell: (a) => <Link className={`${TextLink} whitespace-nowrap`} to={a.fix.to} aria-label={`${a.fix.label} for ${a.title}`}>Open</Link> },
            ]}
          />
        </Panel>
        <Panel title="Recent operational updates" note="From your runs">
          <Timeline events={newestFirst(synced(state.events)).filter(mine).slice(0, 6)} showRun={(id) => findJourney(state, id)?.code ?? ''} />
        </Panel>
      </div>

      <Panel title="Open readiness exceptions" note="The council duty officer sees the same list" className="mt-6" flush>
        <DataTable
          caption="Open readiness exceptions"
          rows={exceptions}
          rowKey={(e) => e.id}
          empty="No open exceptions on your runs"
          columns={[
            { header: 'Run', cell: (e) => <span className="whitespace-nowrap">{findJourney(state, e.journeyId)?.code}</span> },
            { header: 'Child', cell: (e) => <span className="whitespace-nowrap">{childName(state, e.childId)}</span> },
            { header: 'Issue', wide: true, cell: (e) => e.summary },
            { header: 'Owner', cell: (e) => e.owner },
            { header: 'Result', cell: (e) => (e.outcome ? <OutcomeBadge outcome={e.outcome} /> : <StatusBadge status={e.status} />) },
          ]}
        />
      </Panel>
    </>
  )
}
