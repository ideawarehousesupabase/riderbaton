import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckLabel, OutcomeBadge, ReasonTag, StatusBadge } from '@/components/Badge'
import { DataTable, Filter, SearchBox, TextLink, Toolbar } from '@/components/DataTable'
import { PageHeader, Panel } from '@/components/Panel'
import { OutcomeBar } from '@/components/charts/OutcomeBar'
import { REASON_CODES } from '@/lib/readiness'
import { assistantName, childName, latestResult, outcomeCounts, todaysJourneys, travelling } from '@/state/selectors'
import { useDemo } from '@/state/store'

const order = { FAIL: 0, ESCALATE: 1, awaiting: 2, PASS: 3 }

export function ReadinessPage() {
  const state = useDemo()
  const [query, setQuery] = useState('')
  const [run, setRun] = useState('')
  const [outcome, setOutcome] = useState('')

  const journeys = todaysJourneys(state)
  const text = query.trim().toLowerCase()
  const rows = journeys
    .flatMap((journey) =>
      travelling(state, journey.id).map((childId) => {
        const result = latestResult(state, journey.id, childId)
        return { journey, childId, child: childName(state, childId), assistant: assistantName(state, journey.assistantId), result: result?.queued ? undefined : result }
      }),
    )
    .filter(
      (r) =>
        (!text || `${r.child} ${r.assistant} ${r.journey.routeId}`.toLowerCase().includes(text)) &&
        (!run || r.journey.id === run) &&
        (!outcome || (r.result?.outcome ?? 'awaiting') === outcome),
    )
    .sort((a, b) => order[a.result?.outcome ?? 'awaiting'] - order[b.result?.outcome ?? 'awaiting'])

  return (
    <>
      <PageHeader title="Readiness monitoring" description="The gate compares each child's plan with the assistant's competencies and the scanned medication before the run leaves." />
      <Panel className="mb-6"><OutcomeBar counts={outcomeCounts(state, journeys.map((j) => j.id))} /></Panel>
      <Panel flush>
        <Toolbar>
          <SearchBox label="Search child, assistant or route" value={query} onChange={setQuery} />
          <Filter label="Run" value={run} onChange={setRun} options={journeys.map((j) => ({ value: j.id, label: j.code }))} />
          <Filter label="Result" value={outcome} onChange={setOutcome} options={['PASS', 'ESCALATE', 'FAIL', { value: 'awaiting', label: 'Awaiting check' }]} />
        </Toolbar>
        <DataTable
          caption="Readiness results for today's runs"
          rows={rows}
          rowKey={(r) => `${r.journey.id}${r.childId}`}
          columns={[
            { header: 'Run', cell: (r) => <span className="whitespace-nowrap">{r.journey.code}<span className="block text-ink-soft">{r.journey.routeId}</span></span> },
            { header: 'Child', cell: (r) => <Link className={`${TextLink} whitespace-nowrap`} to={`/council/children/${r.childId}`}>{r.child}</Link> },
            { header: 'Assistant', cell: (r) => <span className="whitespace-nowrap">{r.assistant}</span> },
            { header: 'Care plan', cell: (r) => r.result && <CheckLabel state={r.result.planCheck} /> },
            { header: 'Competency', cell: (r) => r.result && <CheckLabel state={r.result.competencyCheck} /> },
            { header: 'Medication', cell: (r) => r.result && <CheckLabel state={r.result.medicationCheck} /> },
            {
              header: 'Result',
              cell: (r) => (
                <span className="flex flex-col items-start gap-1">
                  <OutcomeBadge outcome={r.result?.outcome ?? null} />
                  {r.result?.override && <StatusBadge status="Overridden" />}
                </span>
              ),
            },
            {
              header: 'Reasons', wide: true,
              cell: (r) => (
                <ul className="space-y-1">
                  {r.result?.reasons.map((reason) => (
                    <li key={reason.detail} className="flex items-start gap-2"><ReasonTag code={reason.code} /><span>{reason.detail}</span></li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
      </Panel>
      <Panel title="Reason codes" note="Prototype rules. A council's clinical leads would approve the final rule pack." className="mt-6">
        <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
          {Object.entries(REASON_CODES).map(([code, { label, outcome: result }]) => (
            <li key={code} className="flex items-center gap-2.5 text-sm">
              <ReasonTag code={code} /><span className="flex-1">{label}</span><OutcomeBadge outcome={result} />
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}
