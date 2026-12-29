import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { useUser } from '@/auth/AuthContext'
import { OutcomeBadge, ReasonTag, StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Checkbox, Input, Textarea } from '@/components/Field'
import { Modal, ModalActions } from '@/components/Modal'
import { Details, EmptyState, PageHeader, Panel } from '@/components/Panel'
import { Timeline } from '@/components/Timeline'
import { useToast } from '@/components/Toast'
import type { TransportException } from '@/data/types'
import { formatDateTime } from '@/lib/dates'
import {
  assistantName, childName, findJourney, findRoute, latestResult, newestFirst, operatorName, synced,
} from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

export function ExceptionPage() {
  const state = useDemo()
  const user = useUser()
  const toast = useToast()
  const { id } = useParams()
  const [overriding, setOverriding] = useState(false)
  const exception = synced(state.exceptions).find((e) => e.id === id)
  const back = { label: 'Exceptions', to: '/council/exceptions' }
  if (!exception) return <><PageHeader title="Exception not found" back={back} /><Panel><EmptyState title="No exception has this ID" /></Panel></>

  const journey = findJourney(state, exception.journeyId)!
  const route = findRoute(state, journey.routeId)!
  const child = childName(state, exception.childId)
  const override = latestResult(state, journey.id, exception.childId)?.override
  const open = exception.status === 'Escalated'
  // An override authorises travel, so it only makes sense before the run leaves.
  const canOverride = open && exception.kind === 'Readiness' && journey.status === 'Scheduled'
  const history = newestFirst(synced(state.events)).filter(
    (e) => e.journeyId === journey.id && (e.childId === exception.childId || e.childId === null),
  )

  return (
    <>
      <PageHeader
        title={`${child}, run ${journey.code}`}
        description={exception.summary}
        back={back}
        action={<StatusBadge status={exception.status} className="px-3 py-1 text-sm" />}
      />
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Panel title="What happened">
            <Details
              items={[
                ['Gate result', exception.outcome ? <OutcomeBadge outcome={exception.outcome} /> : 'Raised at handover'],
                ['Raised', formatDateTime(exception.raisedAt)],
                ['Passenger assistant', assistantName(state, exception.assistantId)],
                ['Operator', operatorName(state, route.operatorId)],
                ['Route', `${route.id}, ${route.name}`],
                ['Owner of the fix', exception.owner],
              ]}
            />
            {exception.reasons.length > 0 && (
              <ul className="mt-5 space-y-2 border-t border-line pt-4">
                {exception.reasons.map((r) => (
                  <li key={r.detail} className="flex items-start gap-2.5"><ReasonTag code={r.code} />{r.detail}</li>
                ))}
              </ul>
            )}
          </Panel>

          {override && (
            <Panel title="Authorised override">
              <Details
                items={[
                  ['Original result', <OutcomeBadge outcome={exception.outcome} />],
                  ['Approver', override.approver],
                  ['Reason', override.reason],
                  ['Recorded', formatDateTime(override.at)],
                ]}
              />
            </Panel>
          )}

          {open && (
            <Panel title="Decision">
              <p className="text-ink-soft">
                {canOverride
                  ? 'Ask the owner to fix the cause, or authorise travel with a recorded reason. The original result is always kept.'
                  : exception.kind === 'Handover'
                    ? 'Follow the escalation rule in the child’s plan. Mark this as resolved when the child is safely with a named adult.'
                    : 'This run has already left, so it can no longer be overridden. Mark it as resolved once the cause is fixed.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {canOverride && <Button onClick={() => setOverriding(true)}>Record override</Button>}
                <Button
                  variant="secondary"
                  onClick={() => {
                    dispatch({ type: 'exception/resolve', exceptionId: exception.id, actor: user.fullName })
                    toast('Marked as resolved')
                  }}
                >
                  Mark as resolved
                </Button>
              </div>
            </Panel>
          )}
        </div>
        <Panel title="Journey event history" note={`Run ${journey.code}, newest first`}><Timeline events={history} /></Panel>
      </div>
      {overriding && <OverrideDialog exception={exception} child={child} onClose={() => setOverriding(false)} />}
    </>
  )
}

function OverrideDialog({ exception, child, onClose }: { exception: TransportException; child: string; onClose: () => void }) {
  const user = useUser()
  const toast = useToast()
  const [reason, setReason] = useState('')
  const [approver, setApprover] = useState(`${user.fullName}, ${user.role}`)
  const [confirmed, setConfirmed] = useState(false)
  const [tried, setTried] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!reason.trim() || !approver.trim() || !confirmed) return
    dispatch({ type: 'exception/override', exceptionId: exception.id, reason: reason.trim(), approver: approver.trim() })
    toast('Override recorded in the journey history')
    onClose()
  }

  return (
    <Modal title="Record an authorised override" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="rounded-lg bg-navy-50 p-4">
          <p className="mb-1.5 text-sm text-ink-soft">Original readiness result for {child}</p>
          <OutcomeBadge outcome={exception.outcome} />
          <p className="mt-2 text-sm">{exception.summary}</p>
        </div>
        <Textarea label="Reason for override" value={reason} onChange={(e) => setReason(e.target.value)} error={tried && !reason.trim() ? 'Enter a reason' : undefined} />
        <Input label="Approver" value={approver} onChange={(e) => setApprover(e.target.value)} error={tried && !approver.trim() ? 'Enter the approver' : undefined} />
        <div>
          <Checkbox label="I am authorised to approve this journey, and I understand the original result stays on record." checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          {tried && !confirmed && <p className="mt-1.5 text-sm font-medium text-fail">Confirm before you authorise</p>}
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Authorise override</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
