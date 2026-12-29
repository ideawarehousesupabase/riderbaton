import { Link } from 'react-router-dom'
import { OutcomeBadge, StatusBadge } from '@/components/Badge'
import { OutcomeBar } from '@/components/charts/OutcomeBar'
import { PassRateChart } from '@/components/charts/PassRateChart'
import { DataTable, TextLink } from '@/components/DataTable'
import { PageHeader, Panel, Stat } from '@/components/Panel'
import { Timeline } from '@/components/Timeline'
import type { TransportException } from '@/data/types'
import { describeExpiry, expiryStatus } from '@/lib/dates'
import {
  assistantName, childName, findJourney, journeysChecked, newestFirst, openExceptions, operatorCompetencies,
  operatorOfJourney, operatorRoutes, outcomeCounts, passRate, synced, todaysJourneys,
} from '@/state/selectors'
import { useDemo } from '@/state/store'

export function CouncilDashboard() {
  const state = useDemo()
  const today = todaysJourneys(state)
  const ids = today.map((j) => j.id)
  const counts = outcomeCounts(state, ids)
  const rate = passRate(counts)
  const open = openExceptions(state)
  const expiry = state.competencies
    .map((c) => ({ ...c, status: expiryStatus(c.expiresOn, state.today) }))
    .filter((c) => c.status !== 'Valid')
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))
  const expiring = expiry.filter((c) => c.status === 'Expiring').length
  const lastWeek = state.weeklyAssurance.at(-1)!

  const operators = state.operators.map((operator) => {
    const runs = ids.filter((id) => operatorOfJourney(state, id) === operator.id)
    const outcomes = outcomeCounts(state, runs)
    return {
      ...operator,
      routes: operatorRoutes(state, operator.id).length,
      checked: `${journeysChecked(state, runs)} of ${runs.length}`,
      rate: passRate(outcomes),
      expired: operatorCompetencies(state, operator.id).filter((c) => expiryStatus(c.expiresOn, state.today) === 'Expired').length,
      open: open.filter((e) => operatorOfJourney(state, e.journeyId) === operator.id).length,
    }
  })

  return (
    <>
      <PageHeader title="Assurance overview" description="Whether each child's plan, assistant and medication matched before travel." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Total children" value={state.children.length} to="/council/children" />
        <Stat label="Total routes" value={state.routes.length} to="/council/routes" />
        <Stat label="Journeys checked today" value={journeysChecked(state, ids)} note={`of ${ids.length} runs`} to="/council/readiness" />
        <Stat label="Readiness pass rate today" value={rate === null ? 'None yet' : `${rate}%`} note={`${counts.PASS} of ${counts.PASS + counts.ESCALATE + counts.FAIL} child checks`} to="/council/readiness" />
        <Stat label="Active escalations" value={open.length} tone={open.length ? 'warn' : 'normal'} note="Need a decision or a fix" to="/council/exceptions" />
        <Stat label="Expiring competencies" value={expiring} tone={expiring ? 'warn' : 'normal'} note={`In 30 days. ${expiry.length - expiring} already expired`} />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
        <div className="grid min-w-0 gap-6">
          <Panel title="Exceptions requiring attention" action={<Link className={TextLink} to="/council/exceptions">View all</Link>} flush>
            <DataTable
              caption="Exceptions requiring attention"
              rows={mostUrgent(open).slice(0, 5)}
              rowKey={(e) => e.id}
              empty="Nothing needs attention"
              columns={[
                { header: 'Run', cell: (e) => <span className="whitespace-nowrap">{findJourney(state, e.journeyId)?.code}</span> },
                { header: 'Child', cell: (e) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/exceptions/${e.id}`}>{childName(state, e.childId)}</Link> },
                { header: 'Issue', cell: (e) => e.summary },
                { header: 'Owner', cell: (e) => e.owner },
                { header: 'Result', cell: (e) => (e.outcome ? <OutcomeBadge outcome={e.outcome} /> : <StatusBadge status={e.status} />) },
              ]}
            />
          </Panel>
          <Panel title="Weekly assurance: gate pass rate" note={`Last eight full weeks. Last week ${lastWeek.runsChecked} of ${lastWeek.runsScheduled} runs were checked. Illustrative figures.`}>
            <PassRateChart weeks={state.weeklyAssurance} />
          </Panel>
          <Panel title="Assurance by operator" note="Today's runs" flush>
            <DataTable
              caption="Assurance by operator"
              rows={operators}
              rowKey={(o) => o.id}
              columns={[
                { header: 'Operator', cell: (o) => <span className="font-medium whitespace-nowrap">{o.name}</span> },
                { header: 'Routes', align: 'right', cell: (o) => o.routes },
                { header: 'Runs checked', align: 'right', cell: (o) => o.checked },
                { header: 'Pass rate', align: 'right', cell: (o) => (o.rate === null ? 'None yet' : `${o.rate}%`) },
                { header: 'Expired', align: 'right', cell: (o) => o.expired },
                { header: 'Open exceptions', align: 'right', cell: (o) => o.open },
              ]}
            />
          </Panel>
        </div>
        <div className="grid min-w-0 gap-6">
          <Panel title="Journey readiness today" note="Child checks across all runs">
            <OutcomeBar counts={counts} />
          </Panel>
          <Panel title="Recent journey events">
            <Timeline events={newestFirst(synced(state.events)).slice(0, 6)} showRun={(id) => findJourney(state, id)?.code ?? ''} />
          </Panel>
          <Panel title="Expiring credentials" note="Expired, or expiring in the next 30 days" flush>
            <DataTable
              caption="Expiring credentials"
              rows={expiry.slice(0, 7)}
              rowKey={(c) => c.id}
              columns={[
                { header: 'Assistant', cell: (c) => <span className="whitespace-nowrap">{assistantName(state, c.assistantId)}</span> },
                { header: 'Competency', cell: (c) => (c.childId ? `${c.name} (${childName(state, c.childId)})` : c.name) },
                { header: 'Status', cell: (c) => <><StatusBadge status={c.status} /><span className="mt-1 block whitespace-nowrap text-ink-soft first-letter:uppercase">{describeExpiry(c.expiresOn, state.today)}</span></> },
              ]}
            />
          </Panel>
        </div>
      </div>
    </>
  )
}

/** Fails first, then newest. A problem seen on both of a child's runs is shown once, for the latest run. */
const mostUrgent = (items: TransportException[]) => {
  const sorted = [...items].sort(
    (a, b) => Number(b.outcome === 'FAIL') - Number(a.outcome === 'FAIL') || b.raisedAt.localeCompare(a.raisedAt),
  )
  return sorted.filter((e, i) => sorted.findIndex((x) => x.childId === e.childId && x.summary === e.summary) === i)
}
