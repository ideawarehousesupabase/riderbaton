import { ArrowLeft, BookOpen, Handshake, ScrollText, ShieldCheck, Timer, Wifi, WifiOff } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useOutletContext, useParams } from 'react-router-dom'
import { useUser } from '@/auth/AuthContext'
import { Button } from '@/components/Button'
import { Logo } from '@/components/Logo'
import { DEMO_ASSISTANT_ID } from '@/data/organisations'
import type { Journey } from '@/data/types'
import { cx } from '@/lib/cx'
import { formatTime } from '@/lib/dates'
import { findJourney, queuedCount } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'
import { BriefingPage } from './BriefingPage'
import { ChildBriefingPage } from './ChildBriefingPage'
import { GatePage } from './GatePage'
import { HandoverPage } from './HandoverPage'
import { LogPage } from './LogPage'
import { MyRunsPage } from './MyRunsPage'
import { ProtocolPage } from './ProtocolPage'

export default function AssistantArea() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<MyRunsPage />} />
        <Route path="run/:id" element={<RunLayout />}>
          <Route index element={<BriefingPage />} />
          <Route path="child/:childId" element={<ChildBriefingPage />} />
          <Route path="gate" element={<GatePage />} />
          <Route path="protocol" element={<ProtocolPage />} />
          <Route path="handover" element={<HandoverPage />} />
          <Route path="log" element={<LogPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/assistant" replace />} />
      </Route>
    </Routes>
  )
}

/** Phone-width column on every screen size, because this is a phone app. */
function Shell() {
  const state = useDemo()
  const { fullName: actor } = useUser()
  const { pathname } = useLocation()
  const inRun = pathname.includes('/run/')
  const queued = queuedCount(state)
  const offline = state.offlineSince !== null

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-dvh bg-navy-100">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-canvas shadow-sm">
        <header className="sticky top-0 z-20 bg-navy-900 text-white">
          <div className="flex min-h-14 items-center justify-between gap-2 px-3">
            {inRun ? (
              <Link to="/assistant" className="-ml-1 flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-medium">
                <ArrowLeft className="size-5" aria-hidden="true" />My runs
              </Link>
            ) : (
              <Logo onDark className="pl-1" />
            )}
            {offline ? (
              <span className="flex items-center gap-1.5 px-2 text-sm font-medium text-baton-400"><WifiOff className="size-4" aria-hidden="true" />No signal</span>
            ) : (
              <button
                type="button"
                aria-label="Simulate no signal"
                title="Demonstration control: simulate no signal"
                onClick={() => dispatch({ type: 'device/offline', offline: true, actor })}
                className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm hover:bg-navy-800"
              >
                <Wifi className="size-4" aria-hidden="true" />Online
              </button>
            )}
          </div>
          {offline && (
            <div className="flex items-center justify-between gap-3 bg-baton-100 px-4 py-2 text-sm text-navy-950">
              <p>
                <span className="font-semibold">Working offline since {formatTime(state.offlineSince!)}.</span>{' '}
                {queued > 0 ? `${queued} event${queued === 1 ? '' : 's'} queued.` : 'Using saved plans.'}
              </p>
              <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'device/offline', offline: false, actor })}>Reconnect</Button>
            </div>
          )}
        </header>
        <Outlet />
      </div>
    </div>
  )
}

const tabs = [
  { label: 'Briefing', path: '', icon: BookOpen },
  { label: 'Gate', path: '/gate', icon: ShieldCheck },
  { label: 'Protocol', path: '/protocol', icon: Timer },
  { label: 'Handover', path: '/handover', icon: Handshake },
  { label: 'Log', path: '/log', icon: ScrollText },
]

function RunLayout() {
  const state = useDemo()
  const journey = findJourney(state, useParams().id ?? '')
  if (!journey || journey.assistantId !== DEMO_ASSISTANT_ID) return <Navigate to="/assistant" replace />
  const base = `/assistant/run/${journey.id}`
  return (
    <>
      <main className="flex-1 px-4 pt-4 pb-28"><Outlet context={journey} /></main>
      <nav aria-label="Run" className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={label}
            to={base + path}
            end={path === ''}
            className={({ isActive }) =>
              cx('flex min-h-16 flex-1 flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium', isActive ? 'border-teal-600 text-teal-700' : 'border-transparent text-ink-soft')
            }
          >
            <Icon className="size-5.5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export const useRun = () => useOutletContext<Journey>()
