import { ChevronRight, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth, useUser } from '@/auth/AuthContext'
import { StatusBadge } from '@/components/Badge'
import { DemoClock, ResetDemoButton } from '@/components/DemoNotice'
import { DEMO_ASSISTANT_ID } from '@/data/organisations'
import { activeFlags, assistantName, childName, findRoute, receivedAll, todaysJourneys, vehicleFor } from '@/state/selectors'
import { useDemo } from '@/state/store'

export function MyRunsPage() {
  const state = useDemo()
  const { signOut } = useAuth()
  const user = useUser()
  // Runs still to do come first.
  const runs = todaysJourneys(state)
    .filter((j) => j.assistantId === DEMO_ASSISTANT_ID)
    .sort((a, b) => Number(a.status === 'Completed') - Number(b.status === 'Completed') || a.departsAt.localeCompare(b.departsAt))
  const quiet = 'flex min-h-12 w-full items-center gap-3 px-4 text-ink-soft hover:bg-navy-50'

  return (
    <main className="flex-1 px-4 py-5">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900">My runs</h1>
      <p className="mt-0.5 text-ink-soft"><DemoClock /></p>

      <ul className="mt-5 space-y-4">
        {runs.map((run) => {
          const route = findRoute(state, run.routeId)!
          const flags = receivedAll(state, activeFlags(state, run.id), (f) => f.raisedAt).length
          return (
            <li key={run.id} className="relative rounded-xl border border-line bg-white p-4 hover:border-teal-600">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-navy-900">
                  <Link to={`/assistant/run/${run.id}`} aria-label={`Open run ${run.code}`} className="after:absolute after:inset-0">{run.code}</Link>
                </h2>
                <StatusBadge status={run.status} />
              </div>
              <p className="mt-1">{route.name}</p>
              <p className="text-ink-soft">{run.period === 'AM' ? 'Morning' : 'Afternoon'} run, {run.departsAt} to {run.arrivesAt}. {vehicleFor(state, run.vehicleId).name}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {run.childIds.map((id) => <li key={id} className="rounded-full bg-navy-50 px-2.5 py-1 text-sm">{childName(state, id)}</li>)}
              </ul>
              <p className="mt-3 flex items-center justify-between font-semibold text-teal-700">
                <span>{run.status === 'Completed' ? 'View record' : run.status === 'In progress' ? 'Continue run' : 'Start briefing'}{flags > 0 && <span className="font-medium text-escalate"> · {flags} school flag{flags === 1 ? '' : 's'}</span>}</span>
                <ChevronRight className="size-5" aria-hidden="true" />
              </p>
            </li>
          )
        })}
      </ul>

      <div className="mt-8 overflow-hidden rounded-xl border border-line bg-white">
        <p className="border-b border-line px-4 py-3 text-sm">
          <span className="font-medium">{user.fullName}</span>
          <span className="block text-ink-soft">Using the demonstration record {DEMO_ASSISTANT_ID}, {assistantName(state, DEMO_ASSISTANT_ID)}</span>
        </p>
        <ResetDemoButton className={quiet} />
        <button type="button" onClick={signOut} className={`${quiet} border-t border-line`}><LogOut className="size-4" aria-hidden="true" />Log out</button>
      </div>
      <p className="mt-4 text-center text-sm text-ink-soft">Prototype with fictional data</p>
    </main>
  )
}
