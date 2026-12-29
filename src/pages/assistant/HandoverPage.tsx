import { CheckCircle2, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUser } from '@/auth/AuthContext'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { EmptyState, Panel } from '@/components/Panel'
import { handoverToken } from '@/data/secureLinks'
import type { Handover } from '@/data/types'
import { formatTime } from '@/lib/dates'
import { childName, travelling } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { useRun } from './AssistantArea'
import { ChildCard, RunHeading } from './parts'

export function HandoverPage() {
  const state = useDemo()
  const journey = useRun()
  const onBoard = travelling(state, journey.id)
  const handovers = state.handovers.filter((h) => h.journeyId === journey.id && onBoard.includes(h.childId))

  return (
    <>
      <RunHeading title="Handover" journey={journey}>Hand each child to their named {journey.period === 'AM' ? 'school contact' : 'adult'}.</RunHeading>
      {journey.status === 'Scheduled' ? (
        <Panel><EmptyState title="Handover opens when the journey starts">Finish the <Link to="../gate" className="font-medium text-teal-700 underline">readiness gate</Link> first.</EmptyState></Panel>
      ) : (
        <>
          {journey.status === 'Completed' && (
            <div className="mb-4 flex gap-3 rounded-xl border border-pass-line bg-pass-bg p-4 text-pass">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <p><strong>Run complete.</strong> Every child has been handed over. School flags for this run have expired.</p>
            </div>
          )}
          <div className="space-y-3">{handovers.map((h) => <HandoverCard key={h.id} handover={h} afternoon={journey.period === 'PM'} />)}</div>
        </>
      )}
    </>
  )
}

function HandoverCard({ handover, afternoon }: { handover: Handover; afternoon: boolean }) {
  const state = useDemo()
  const { fullName: actor } = useUser()
  const { id, status, recipient } = handover
  const waiting = status === 'Arrived' || status === 'Not present'

  return (
    <ChildCard name={childName(state, handover.childId)} aside={<StatusBadge status={status} />}>
      <p className="mt-2 font-medium">{recipient.name}</p>
      <p className="text-ink-soft">{recipient.relationship}</p>

      {status === 'Pending' && (
        <Button size="lg" className="mt-3 w-full" onClick={() => dispatch({ type: 'handover/arrive', handoverId: id, actor })}>Mark arrived</Button>
      )}
      {status === 'Not present' && (
        <p className="mt-3 rounded-lg bg-fail-bg p-3 text-sm text-fail">The duty officer and operator have been alerted. Follow the escalation rule in the child’s plan.</p>
      )}
      {waiting && (
        <div className="mt-3 space-y-2">
          <Button size="lg" className="w-full" onClick={() => dispatch({ type: 'handover/complete', handoverId: id, confirmedBy: recipient.name, by: 'assistant', actor })}>Complete handover</Button>
          {status === 'Arrived' && (
            <Button size="lg" variant="secondary" className="w-full" onClick={() => dispatch({ type: 'handover/not-present', handoverId: id, actor })}>{recipient.name} is not here</Button>
          )}
          {afternoon && (
            <Link to={`/link/handover/${handoverToken(handover.journeyId, handover.childId)}`} target="_blank" className="flex min-h-12 items-center justify-center gap-2 font-medium text-teal-700">
              Open {recipient.name}’s handover link<ExternalLink className="size-4" aria-label="Opens in a new tab" />
            </Link>
          )}
        </div>
      )}
      {status === 'Completed' && (
        <p className="mt-3 text-sm text-ink-soft">Handed over at {formatTime(handover.completedAt!)}. Confirmed by {handover.confirmedBy}.</p>
      )}
    </ChildCard>
  )
}
