import { Download } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { OutcomeBadge, ReasonTag, StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { DataTable } from '@/components/DataTable'
import { Details, EmptyState, PageHeader, Panel } from '@/components/Panel'
import { useToast } from '@/components/Toast'
import { Timeline } from '@/components/Timeline'
import { formatDate, formatElapsed, formatTimeWithSeconds } from '@/lib/dates'
import { buildEvidencePack } from '@/lib/evidence'
import { childName, demoNow } from '@/state/selectors'
import { getState, useDemo } from '@/state/store'
import { asSentence } from '@/lib/text'

export function EvidencePackPage() {
  const state = useDemo()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const pack = buildEvidencePack(state, useParams().id ?? '')
  const back = { label: 'Evidence packs', to: '/council/evidence' }
  if (!pack) return <><PageHeader title="Journey not found" back={back} /><Panel><EmptyState title="No journey has this ID" /></Panel></>

  const { journey, route } = pack
  const name = (childId: string) => childName(state, childId)

  const exportPdf = async () => {
    setBusy(true)
    try {
      // Loaded only when needed, because the PDF library is large.
      const { downloadEvidencePdf } = await import('@/lib/evidencePdf')
      await downloadEvidencePdf(pack, name, demoNow(getState()))
      toast('Evidence report downloaded')
    } catch {
      toast('The report could not be created. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title={`Evidence pack: ${journey.code}`}
        description={`${formatDate(journey.date)}. ${route.name}`}
        back={back}
        action={<Button onClick={exportPdf} disabled={busy}><Download aria-hidden="true" />{busy ? 'Creating PDF…' : 'Export PDF'}</Button>}
      />

      {journey.status !== 'Completed' && (
        <p className="mb-6 rounded-lg border border-escalate-line bg-escalate-bg px-4 py-3 text-sm text-escalate">This run is not finished, so the pack is not complete yet.</p>
      )}
      {pack.queuedCount > 0 && (
        <p className="mb-6 rounded-lg border border-escalate-line bg-escalate-bg px-4 py-3 text-sm text-escalate">{pack.queuedCount} events are still queued on the assistant’s device and are not shown.</p>
      )}

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-6">
          <Panel title="Journey and assistant">
            <Details
              items={[
                ['Operator', pack.operator],
                ['School', pack.school],
                ['Vehicle', `${pack.vehicle.name}, ${pack.vehicle.type.toLowerCase()}`],
                ['Planned times', `${journey.departsAt} to ${journey.arrivesAt}`],
                ['Passenger assistant', `${pack.assistant.name} (${pack.assistant.id})`],
                ['Status', <StatusBadge status={journey.status} />],
              ]}
            />
          </Panel>
          <Panel title="Readiness results" flush>
            <DataTable
              caption="Readiness results"
              rows={pack.results}
              rowKey={(r) => r.id}
              columns={[
                { header: 'Child', cell: (r) => <span className="whitespace-nowrap">{name(r.childId)}</span> },
                { header: 'Plan', cell: (r) => `v${r.planVersion}` },
                { header: 'Result', cell: (r) => <OutcomeBadge outcome={r.outcome} /> },
                {
                  header: 'Reasons and override', wide: true,
                  cell: (r) => (
                    <div className="space-y-1">
                      {r.reasons.map((reason) => <p key={reason.detail} className="flex gap-2"><ReasonTag code={reason.code} /><span>{reason.detail}</span></p>)}
                      {r.override && <p className="text-ink-soft">Override: {asSentence(r.override.reason)} {r.override.approver}</p>}
                      {!r.reasons.length && <span className="text-ink-soft">None</span>}
                    </div>
                  ),
                },
              ]}
            />
          </Panel>
          <Panel title="Medication verification" flush>
            <DataTable caption="Medication verification" rows={pack.medicationScans} rowKey={(e) => e.id} empty="No medication scan was needed" columns={[
              { header: 'Time', cell: (e) => formatTimeWithSeconds(e.at) },
              { header: 'Child', cell: (e) => e.detail },
              { header: 'Event', cell: (e) => e.title },
            ]} />
          </Panel>
          <Panel title="Baton flags" flush>
            <DataTable caption="Baton flags" rows={pack.flags} rowKey={(f) => f.id} empty="No flags were raised for this run" columns={[
              { header: 'Time', cell: (f) => formatTimeWithSeconds(f.raisedAt) },
              { header: 'Child', cell: (f) => name(f.childId) },
              { header: 'Observation', cell: (f) => <>{f.observation}<span className="block text-ink-soft">{f.category}</span></> },
              { header: 'Raised by', cell: (f) => f.raisedBy },
            ]} />
          </Panel>
          <Panel title="Protocol actions" flush>
            <DataTable
              caption="Protocol actions"
              rows={pack.protocolRuns.flatMap((run) => run.log.map((entry) => ({ ...entry, childId: run.childId })))}
              rowKey={(l) => l.id}
              empty="No protocol was run"
              columns={[
                { header: 'Time', cell: (l) => formatTimeWithSeconds(l.at) },
                { header: 'Elapsed', cell: (l) => <span className="tabular-nums">{formatElapsed(l.elapsedSeconds)}</span> },
                { header: 'Child', cell: (l) => name(l.childId) },
                { header: 'Action', cell: (l) => l.label },
              ]}
            />
          </Panel>
          <Panel title="Handover confirmation" flush>
            <DataTable caption="Handover confirmation" rows={pack.handovers} rowKey={(h) => h.id} columns={[
              { header: 'Child', cell: (h) => name(h.childId) },
              { header: 'Named recipient', cell: (h) => <>{h.recipient.name}<span className="block text-ink-soft">{h.recipient.relationship}</span></> },
              { header: 'Completed', cell: (h) => (h.completedAt ? formatTimeWithSeconds(h.completedAt) : 'Not yet') },
              { header: 'Status', cell: (h) => <StatusBadge status={h.status} /> },
            ]} />
          </Panel>
        </div>
        <Panel title="Timestamped event history" note="Prototype record. Hash chaining and immutable storage are planned, not built." className="self-start">
          <Timeline events={pack.events} />
        </Panel>
      </div>
    </>
  )
}
