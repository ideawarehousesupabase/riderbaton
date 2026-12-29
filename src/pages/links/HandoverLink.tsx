import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Checkbox } from '@/components/Field'
import { Details, Panel } from '@/components/Panel'
import { InvalidLink, LinkLayout, LinkVerified } from '@/layouts/LinkLayout'
import { formatDate, formatTime } from '@/lib/dates'
import { activeFlags, assistantName, findChild, findJourney, findRoute, operatorName, vehicleFor } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

export default function HandoverLink() {
  const state = useDemo()
  const { token } = useParams()
  const [opened, setOpened] = useState(false)
  const [verified, setVerified] = useState(false)
  const link = state.secureLinks.find((l) => l.token === token && l.kind === 'handover')
  const journey = link && findJourney(state, link.journeyId!)
  const child = link && findChild(state, link.childId!)
  const handover = link && state.handovers.find((h) => h.journeyId === link.journeyId && h.childId === link.childId)
  if (!journey || !child || !handover) return <InvalidLink />

  const firstName = child.name.split(' ')[0]
  const { recipient, status } = handover

  if (!opened) {
    return (
      <LinkVerified onContinue={() => setOpened(true)}>
        <p>For <strong className="text-ink">{recipient.name}</strong>. Use this link to see today’s arrival details and confirm the handover.</p>
        <p>It works for this journey only. You do not need an account.</p>
      </LinkVerified>
    )
  }

  if (status === 'Completed') {
    return (
      <LinkLayout>
        <div className="rounded-xl border border-line bg-white p-6">
          <CheckCircle2 className="size-10 text-chart-pass" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-semibold text-navy-900">Handover confirmed</h1>
          <p className="mt-2">{child.name} was handed over to {handover.confirmedBy} at {formatTime(handover.completedAt!)}.</p>
          <p className="mt-2 text-ink-soft">This is now part of the record for run {journey.code}. You can close this page.</p>
        </div>
      </LinkLayout>
    )
  }

  const arrived = status === 'Arrived' || status === 'Not present'
  const flags = activeFlags(state, journey.id, child.id)
  const arrival = arrived
    ? `Arrived at ${formatTime(handover.arrivedAt!)}`
    : journey.status === 'In progress'
      ? `On the way. Due by ${journey.arrivesAt}`
      : `The run has not started yet. It is due to leave at ${journey.departsAt}`

  return (
    <LinkLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{firstName}’s journey home</h1>
      <p className="mt-1 text-ink-soft">{formatDate(journey.date)}</p>
      <div className="mt-6 space-y-4">
        <Panel title="Arrival" action={<StatusBadge status={arrived ? 'Arrived' : journey.status} />}>
          <p className="text-lg font-medium">{arrival}</p>
          <p className="mt-1 text-sm text-ink-soft">You will see arrival and handover updates here. RideBaton does not share live vehicle location.</p>
        </Panel>
        <Panel title="Child and journey">
          <Details
            items={[
              ['Child', child.name],
              ['Named adult', `${recipient.name} (${recipient.relationship.toLowerCase()})`],
              ['Run', journey.code],
              ['Vehicle', vehicleFor(state, journey.vehicleId).name],
              ['Passenger assistant', assistantName(state, journey.assistantId)],
              ['Operator', operatorName(state, findRoute(state, journey.routeId)!.operatorId)],
            ]}
          />
        </Panel>
        {flags.length > 0 && (
          <Panel title="Note from school today">
            <ul className="space-y-1">{flags.map((f) => <li key={f.id}>{f.observation}</li>)}</ul>
          </Panel>
        )}
        {arrived && (
          <div className="space-y-3">
            <Checkbox label="This is the right child and journey, and I am the named adult." checked={verified} onChange={(e) => setVerified(e.target.checked)} />
            <Button size="lg" className="w-full" disabled={!verified} onClick={() => dispatch({ type: 'handover/complete', handoverId: handover.id, confirmedBy: recipient.name, by: 'adult' })}>
              Confirm I have received {firstName}
            </Button>
          </div>
        )}
      </div>
    </LinkLayout>
  )
}
