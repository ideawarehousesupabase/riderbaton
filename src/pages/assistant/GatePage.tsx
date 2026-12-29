import { Check, QrCode, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '@/auth/AuthContext'
import { CheckLabel, OutcomeBadge, ReasonTag } from '@/components/Badge'
import { Button } from '@/components/Button'
import type { ReadinessResult } from '@/data/types'
import { cx } from '@/lib/cx'
import { checkCompetencies, checkMedication, checkPlan } from '@/lib/readiness'
import {
  childName, findChild, gateEntry, latestResult, medicationFor, missingGateInput, planFor, receivedAll, startBlockers,
  travelling,
} from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { useRun } from './AssistantArea'
import { ChildCard, RunHeading, StickyAction } from './parts'
import { ScanDialog } from './ScanDialog'
import { asSentence } from '@/lib/text'

export function GatePage() {
  const state = useDemo()
  const journey = useRun()
  const navigate = useNavigate()
  const { fullName: actor } = useUser()
  const [scanning, setScanning] = useState<string | null>(null)

  const editable = journey.status === 'Scheduled'
  const onBoard = travelling(state, journey.id)
  const missing = journey.childIds
    .map((id) => ({ id, need: missingGateInput(state, journey.id, id) }))
    .filter((m) => m.need)
  const checked = onBoard.length > 0 && onBoard.every((id) => latestResult(state, journey.id, id))
  const blockers = startBlockers(state, journey.id)
  const held = blockers.filter((b) => latestResult(state, journey.id, b.childId))

  const start = () => {
    dispatch({ type: 'journey/start', journeyId: journey.id, actor })
    navigate('../handover')
  }

  return (
    <>
      <RunHeading title="Readiness gate" journey={journey}>
        {editable ? 'Confirm who is on board, then scan each medication tag.' : 'This check is recorded and closed.'}
      </RunHeading>
      <div className="space-y-3">
        {journey.childIds.map((childId) => (
          <GateCard actor={actor} key={childId} childId={childId} editable={editable} onScan={() => setScanning(childId)} />
        ))}
      </div>

      {editable && (
        <StickyAction>
          {missing.length > 0 && (
            <p className="text-ink-soft">
              Still needed: {missing.map((m) => `${childName(state, m.id)} (${m.need === 'boarding' ? 'on board?' : 'tag scan'})`).join(', ')}
            </p>
          )}
          {held.length > 0 && !missing.length && (
            <p className="font-medium text-fail">{held.map((b) => childName(state, b.childId)).join(', ')} cannot travel yet. Mark as not on board to leave without them.</p>
          )}
          {!checked && (
            <Button size="lg" className="w-full" disabled={missing.length > 0 || !onBoard.length} onClick={() => dispatch({ type: 'gate/check', journeyId: journey.id, actor })}>
              Run readiness check
            </Button>
          )}
          {checked && (
            <>
              <Button size="lg" className="w-full" disabled={blockers.length > 0} onClick={start}>Start journey</Button>
              <Button size="lg" variant="secondary" className="w-full" onClick={() => dispatch({ type: 'gate/check', journeyId: journey.id, actor })}>Check again</Button>
            </>
          )}
        </StickyAction>
      )}
      {scanning && (
        <ScanDialog
          childId={scanning}
          onClose={() => setScanning(null)}
          onScanned={(scan) => {
            dispatch({ type: 'gate/scan', journeyId: journey.id, childId: scanning, scan, actor })
            setScanning(null)
          }}
        />
      )}
    </>
  )
}

function GateCard({ childId, editable, actor, onScan }: { childId: string; editable: boolean; actor: string; onScan: () => void }) {
  const state = useDemo()
  const journey = useRun()
  const child = findChild(state, childId)!
  const plan = planFor(state, childId)
  const { onBoard, scan } = gateEntry(state, journey.id, childId)
  const result = latestResult(state, journey.id, childId)
  const setOnBoard = (value: boolean) => dispatch({ type: 'gate/boarding', journeyId: journey.id, childId, onBoard: value, actor })

  const competencies = state.competencies.filter((c) => c.assistantId === journey.assistantId)
  const checks = result
    ? { plan: result.planCheck, competency: result.competencyCheck, medication: result.medicationCheck }
    : {
        plan: checkPlan(plan, state.today).state,
        competency: checkCompetencies(child, plan, competencies, state.today).state,
        medication: checkMedication(plan, medicationFor(state, childId), scan, state.today).state,
      }

  const boardingButton = (value: boolean, label: string) => (
    <button
      type="button"
      aria-pressed={onBoard === value}
      onClick={() => setOnBoard(value)}
      className={cx(
        'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border font-semibold',
        onBoard === value ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-200 bg-white text-navy-900',
      )}
    >
      {value ? <Check className="size-4.5" aria-hidden="true" /> : <X className="size-4.5" aria-hidden="true" />}
      {label}
    </button>
  )

  return (
    <ChildCard name={child.name} aside={result ? <OutcomeBadge outcome={result.outcome} large /> : undefined}>
      {editable && <div className="mt-3 flex gap-2">{boardingButton(true, 'On board')}{boardingButton(false, 'Not on board')}</div>}
      {onBoard !== false && (
        <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
          {([['Care plan', checks.plan], ['Competency', checks.competency], ['Medication', checks.medication]] as const).map(([label, check]) => (
            <div key={label}><dt className="text-ink-soft">{label}</dt><dd className="mt-0.5"><CheckLabel state={check} /></dd></div>
          ))}
        </dl>
      )}
      {editable && onBoard && plan.requiredMedication && (
        <Button size="lg" variant="secondary" className="mt-3 w-full" onClick={onScan}>
          <QrCode aria-hidden="true" />{scan ? 'Scan again' : 'Scan medication tag'}
        </Button>
      )}
      {result && <ResultNote result={result} editable={editable} />}
    </ChildCard>
  )
}

function ResultNote({ result, editable }: { result: ReadinessResult; editable: boolean }) {
  const state = useDemo()
  if (result.outcome === 'PASS') return null
  const [override] = receivedAll(state, result.override ? [result.override] : [], (o) => o.at)
  const alerted = result.queued
    ? 'The operator and duty officer will be alerted when signal returns.'
    : 'The operator and duty officer have been alerted.'
  return (
    <div className={cx('mt-3 rounded-lg p-3', result.outcome === 'FAIL' ? 'bg-fail-bg' : 'bg-escalate-bg')}>
      <ul className="space-y-1.5">
        {result.reasons.map((r) => <li key={r.detail} className="flex gap-2"><ReasonTag code={r.code} /><span>{r.detail}</span></li>)}
      </ul>
      {override && <p className="mt-2 border-t border-black/10 pt-2 text-sm"><strong>Override authorised</strong> by {override.approver}. {asSentence(override.reason)}</p>}
      {editable && !override && (
        <p className="mt-2 text-sm">
          {alerted}{' '}
          {result.outcome === 'FAIL'
            ? 'This child is held until the duty officer records an override, or the problem is fixed and you check again.'
            : 'The run can still leave.'}
        </p>
      )}
    </div>
  )
}
