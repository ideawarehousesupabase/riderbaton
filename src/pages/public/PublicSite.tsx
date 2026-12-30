import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ButtonLink } from '@/components/Button'
import { Logo } from '@/components/Logo'
import { cx } from '@/lib/cx'
import { BookDemoPage } from './BookDemoPage'
import { ContactPage } from './ContactPage'
import { FaqPage } from './FaqPage'
import { FeaturesPage } from './FeaturesPage'
import { HomePage } from './HomePage'
import { HowItWorksPage } from './HowItWorksPage'
import { PilotPage } from './PilotPage'
import { SecurityPage } from './SecurityPage'

const pages = [
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Features', to: '/features' },
  { label: 'Security', to: '/security' },
  { label: 'Pilot', to: '/pilot' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact us', to: '/contact' },
]

export default function PublicSite() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="features" element={<FeaturesPage />} />
        <Route path="security" element={<SecurityPage />} />
        <Route path="pilot" element={<PilotPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="book-a-demo" element={<BookDemoPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function SiteLayout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 py-3">
          <Link to="/" aria-label="RideBaton home"><Logo /></Link>
          <button type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-lg text-navy-900 hover:bg-navy-50 lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <nav aria-label="Main" className={cx('w-full flex-col gap-1 pt-3 pb-1 lg:flex lg:w-auto lg:flex-row lg:items-center lg:py-0', open ? 'flex' : 'hidden')}>
            {pages.map((page) => (
              <NavLink key={page.to} to={page.to} className={({ isActive }) => cx('rounded-lg px-3 py-2.5 text-sm font-medium lg:py-2', isActive ? 'bg-navy-50 text-navy-900' : 'text-ink-soft hover:text-navy-900')}>
                {page.label}
              </NavLink>
            ))}
            <NavLink to="/login" className="rounded-lg px-3 py-2.5 text-sm font-medium text-teal-700 hover:text-teal-800 lg:ml-3 lg:py-2">Log in</NavLink>
            <ButtonLink to="/book-a-demo" size="sm" className="mt-1 lg:mt-0 lg:ml-1">Book a demo</ButtonLink>
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-navy-950 text-navy-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-8 px-5 py-10">
          <div className="max-w-sm">
            <Logo onDark />
            <p className="mt-3 text-sm">Safe journeys. Proven plans. For councils that arrange school transport for children with SEND in England.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
            {[...pages, { label: 'Book a demo', to: '/book-a-demo' }, { label: 'Log in', to: '/login' }].map((p) => (
              <li key={p.to}><Link to={p.to} className="hover:text-white hover:underline">{p.label}</Link></li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  )
}

const NotFound = () => (
  <div className="mx-auto max-w-6xl px-5 py-24">
    <h1 className="font-brand text-3xl font-semibold text-navy-900">Page not found</h1>
    <p className="mt-3 text-ink-soft">The address may be wrong. <Link to="/" className="font-medium text-teal-700 underline">Go to the home page</Link></p>
  </div>
)
