import { Check, FastForward, Mic, Square } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useUser } from '@/auth/AuthContext'
import { Button } from '@/components/Button'
import { EmptyState, Panel } from '@/components/Panel'
import type { ProtocolRun } from '@/data/types'
import { cx } from '@/lib/cx'
import { formatElapsed, formatTimeWithSeconds } from '@/lib/dates'
import { childName, planFor, travelling } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { useClock } from '@/state/useClock'
import { useRun } from './AssistantArea'
import { RunHeading } from './parts'

export function ProtocolPage() {
  const state = useDemo()
  const journey = useRun()
  const { fullName: actor } = useUser()
  const candidates = travelling(state, journey.id).filter((id) => planFor(state, id).protocolId)
  const runs = state.protocolRuns.filter((p) => p.journeyId === journey.id)
  const open = runs.find((p) => !p.endedAt)
  const [selected, setSelected] = useState(candidates.length === 1 ? candidates[0] : '')
  const closed = journey.status === 'Completed'
  const shown = open ?? runs.findLast((p) => p.childId === selected || closed)

  return (
    <>
      <RunHeading title="Protocol runner" journey={journey}>Seizure protocol.</RunHeading>

      {open ? (
        <Runner run={open} actor={actor} />
      ) : closed ? (
        !shown && <Panel><EmptyState title="No protocol was used on this run" /></Panel>
      ) : !candidates.length ? (
        <Panel><EmptyState title="No child on this run has a seizure protocol" /></Panel>
      ) : (
        <>
          <p className="mb-2 font-medium">Who is the protocol for?</p>
          <div className="space-y-2">
            {candidates.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={selected === id}
                onClick={() => setSelected(id)}
                className={cx('flex min-h-14 w-full items-center justify-between rounded-xl border-2 bg-white px-4 text-left text-lg font-semibold', selected === id ? 'border-teal-600 text-teal-800' : 'border-line text-navy-900')}
              >
                {childName(state, id)}
                {selected === id && <Check className="size-5" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <Button size="lg" variant="danger" className="mt-4 w-full" disabled={!selected} onClick={() => dispatch({ type: 'protocol/start', journeyId: journey.id, childId: selected, actor })}>
            Start protocol
          </Button>
        </>
      )}

      {shown && <History run={shown} />}
      <p className="mt-4 text-sm text-ink-soft">
        Demonstration steps taken from the business plan. Not clinical guidance. A clinical adviser must approve the steps and times before real use.
      </p>
    </>
  )
}

function Runner({ run, actor }: { run: ProtocolRun; actor: string }) {
  const state = useDemo()
  const now = useClock(500)
  const protocol = state.protocols.find((p) => p.id === run.protocolId)!
  const elapsed = Math.max(0, Math.floor((Date.parse(now) - Date.parse(run.startedAt)) / 1000)) + run.skippedSeconds
  const logged = new Set(run.log.map((l) => l.stepId))
  const next = protocol.steps.find((s) => s.atSeconds > elapsed)
  const due = protocol.steps.filter((s) => s.atSeconds > 0 && s.atSeconds <= elapsed && !logged.has(s.id))

  return (
    <div className="space-y-4">
      <p className="text-center text-lg font-semibold text-navy-900">{childName(state, run.childId)}</p>
      <div className="mx-auto grid size-48 place-items-center rounded-full border-8 border-chart-fail bg-white">
        <p role="timer" aria-label="Time since onset" className="text-5xl font-semibold tracking-tight text-navy-900 tabular-nums">{formatElapsed(elapsed)}</p>
      </div>

      {due.length > 0 ? (
        <div role="alert" className="rounded-xl bg-fail px-4 py-4 text-center text-white">
          {due.map((s) => <p key={s.id} className="text-xl font-semibold">{formatElapsed(s.atSeconds)} reached: {s.title}</p>)}
          <p className="text-sm">From {childName(state, run.childId)}’s plan</p>
        </div>
      ) : (
        <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-4 text-center text-lg font-medium text-teal-800">
          {next ? <>Next at {formatElapsed(next.atSeconds)}: {next.title.toLowerCase()}<span className="block text-sm font-normal">From {childName(state, run.childId)}’s plan</span></> : 'Every timed step has been reached'}
        </p>
      )}

      <ol className="space-y-2">
        {protocol.steps.map((step) => {
          const done = logged.has(step.id)
          return (
            <li key={step.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
              <span className="w-12 text-sm text-ink-soft tabular-nums">{formatElapsed(step.atSeconds)}</span>
              <div className="min-w-0 flex-1"><p className="font-semibold text-navy-900">{step.title}</p><p className="text-sm text-ink-soft">{step.detail}</p></div>
              {done ? (
                <span className="flex min-h-12 items-center gap-1.5 px-2 font-semibold text-pass"><Check className="size-5" aria-hidden="true" />Logged</span>
              ) : (
                <Button className="min-h-12" aria-label={`Log step: ${step.title}`} onClick={() => dispatch({ type: 'protocol/step', runId: run.id, stepId: step.id, actor })}>Log step</Button>
              )}
            </li>
          )
        })}
      </ol>

      <div className="grid grid-cols-2 gap-3">
        <VoiceNote runId={run.id} actor={actor} />
        <Button size="lg" variant="secondary" onClick={() => dispatch({ type: 'protocol/end', runId: run.id, actor })}>End protocol</Button>
      </div>
      <button type="button" onClick={() => dispatch({ type: 'protocol/skip', runId: run.id, seconds: 60 })} className="mx-auto flex min-h-11 items-center gap-2 text-sm font-medium text-ink-soft underline underline-offset-2">
        <FastForward className="size-4" aria-hidden="true" />Skip ahead 1 minute (demonstration only)
      </button>
    </div>
  )
}

/** Simulated voice note: it records the length and time, but no audio. */
function VoiceNote({ runId, actor }: { runId: string; actor: string }) {
  const [seconds, setSeconds] = useState<number | null>(null)
  const recording = seconds !== null

  useEffect(() => {
    if (!recording) return
    const timer = setInterval(() => setSeconds((s) => (s ?? 0) + 1), 1000)
    return () => clearInterval(timer)
  }, [recording])

  if (!recording) return <Button size="lg" onClick={() => setSeconds(0)}><Mic aria-hidden="true" />Voice note</Button>
  return (
    <Button size="lg" variant="danger" onClick={() => { dispatch({ type: 'protocol/voice-note', runId, seconds: Math.max(1, seconds), actor }); setSeconds(null) }}>
      <Square aria-hidden="true" />Stop, {formatElapsed(seconds)}
    </Button>
  )
}

const History = ({ run }: { run: ProtocolRun }) => (
  <div className="mt-5">
    <Panel title="Action history">
      <ol className="space-y-2.5">
        {run.log.map((entry) => (
          <li key={entry.id} className="flex items-baseline gap-3">
            <span className="w-12 font-semibold text-navy-900 tabular-nums">{formatElapsed(entry.elapsedSeconds)}</span>
            <span className="flex-1">{entry.label}</span>
            <time dateTime={entry.at} className="text-sm text-ink-soft tabular-nums">{formatTimeWithSeconds(entry.at)}</time>
          </li>
        ))}
      </ol>
    </Panel>
  </div>
)
