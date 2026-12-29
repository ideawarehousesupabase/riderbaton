import { LogOut, Menu, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth, useUser } from '@/auth/AuthContext'
import { DemoClock, ResetDemoButton } from '@/components/DemoNotice'
import { Logo } from '@/components/Logo'
import { cx } from '@/lib/cx'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  count?: number
}

export function DashboardLayout({ organisation, area, nav }: { organisation: string; area: string; nav: NavItem[] }) {
  const { signOut } = useAuth()
  const user = useUser()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  const quiet = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-100 hover:bg-navy-800'

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>

      <aside className="bg-navy-900 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between px-4 py-3.5 lg:px-5 lg:py-5">
          <Logo onDark />
          <button type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-lg hover:bg-navy-800 lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        <div className={cx('flex-col gap-4 px-3 pb-4 lg:flex lg:min-h-0 lg:flex-1', open ? 'flex' : 'hidden')}>
          <nav aria-label={area} className="space-y-0.5 lg:flex-1 lg:overflow-y-auto">
            {nav.map(({ label, to, icon: Icon, count }, index) => (
              <NavLink
                key={to}
                to={to}
                end={index === 0}
                className={({ isActive }) =>
                  cx('flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-white text-navy-900' : 'text-navy-100 hover:bg-navy-800')
                }
              >
                <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {!!count && <span className="rounded-full bg-baton-400 px-2 text-xs leading-5 font-semibold text-navy-950">{count}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-navy-700 pt-3">
            <div className="px-3 pb-2 text-sm">
              <p className="truncate font-medium">{user.fullName}</p>
              <p className="text-navy-200">{user.role}</p>
            </div>
            <ResetDemoButton className={quiet} />
            <button type="button" onClick={signOut} className={quiet}>
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line bg-white px-4 py-3 sm:px-8">
          <p className="text-sm">
            <span className="font-semibold text-navy-900">{organisation}</span>
            <span className="text-ink-soft"> · Prototype with fictional data</span>
          </p>
          <span className="text-ink-soft"><DemoClock /></span>
        </div>
        <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
