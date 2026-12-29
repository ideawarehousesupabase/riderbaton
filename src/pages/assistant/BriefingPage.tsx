import { ArrowRight, ChevronRight, HeartPulse, Pill } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '@/auth/AuthContext'
import { Button, ButtonLink } from '@/components/Button'
import { activeFlags, findChild, planFor, receivedAll } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { useRun } from './AssistantArea'
import { ChildCard, FlagList, RunHeading, StickyAction } from './parts'

export function BriefingPage() {
  const state = useDemo()
  const journey = useRun()
  const navigate = useNavigate()
  const { fullName: actor } = useUser()
  const flags = receivedAll(state, activeFlags(state, journey.id), (f) => f.raisedAt)
  const briefed = state.briefed[journey.id]

  const complete = () => {
    flags.filter((f) => !f.viewedAt).forEach((flag) => dispatch({ type: 'flag/viewed', flagId: flag.id, actor }))
    dispatch({ type: 'briefing/complete', journeyId: journey.id, actor })
    navigate('gate')
  }

  return (
    <>
      <RunHeading title="Run briefing" journey={journey}>{journey.childIds.length} children, about 60 seconds each.</RunHeading>
      <div className="space-y-3">
        {journey.childIds.map((childId) => {
          const child = findChild(state, childId)!
          const plan = planFor(state, childId)
          // The briefing leads with safety. Handover details come later, at the handover step.
          const key = plan.requirements.filter((r) => r.category !== 'Handover')
          return (
            <ChildCard key={childId} name={child.name} aside={<span className="text-sm whitespace-nowrap text-ink-soft">Plan v{plan.version} · 60s</span>}>
              <FlagList flags={flags.filter((f) => f.childId === childId)} />
              <ul className="mt-3 space-y-1.5">
                {key.map((r) => (
                  <li key={r.text} className="flex gap-2.5">
                    <HeartPulse className="mt-1 size-4 shrink-0 text-teal-700" aria-hidden="true" />{r.text}
                  </li>
                ))}
                {plan.requiredMedication && (
                  <li className="flex gap-2.5 font-medium"><Pill className="mt-1 size-4 shrink-0 text-teal-700" aria-hidden="true" />{plan.requiredMedication}</li>
                )}
              </ul>
              <Link to={`child/${childId}`} aria-label={`Full briefing for ${child.name}`} className="mt-2 -mb-2 flex min-h-12 items-center justify-between font-medium text-teal-700">
                Full briefing<ChevronRight className="size-5" aria-hidden="true" />
              </Link>
            </ChildCard>
          )
        })}
      </div>
      {journey.status === 'Scheduled' && (
        <StickyAction>
          {briefed ? (
            <ButtonLink to="gate" size="lg" className="w-full">Go to readiness gate<ArrowRight aria-hidden="true" /></ButtonLink>
          ) : (
            <Button size="lg" className="w-full" onClick={complete}>Complete briefing</Button>
          )}
        </StickyAction>
      )}
    </>
  )
}
