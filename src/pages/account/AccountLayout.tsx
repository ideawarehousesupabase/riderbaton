import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'

export const AccountLayout = ({ title, intro, children }: { title: string; intro: string; children: ReactNode }) => (
  <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <aside className="hidden flex-col justify-between bg-navy-900 p-10 text-white lg:flex">
      <Link to="/"><Logo onDark /></Link>
      <div>
        <p className="max-w-sm font-brand text-3xl leading-tight font-semibold">Every plan read. Every journey ready.</p>
        <p className="mt-4 max-w-sm text-navy-100">
          The right adult, the right information and the right rescue medication, checked before each school run.
        </p>
      </div>
      <p className="max-w-sm text-sm text-navy-200">
        Prototype login for controlled demonstrations. It is not production security. Do not use a password you use anywhere else.
      </p>
    </aside>
    <main className="flex flex-col px-5 py-6 sm:px-10">
      <Link to="/" className="lg:hidden"><Logo /></Link>
      <div className="m-auto w-full max-w-md py-8">
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{title}</h1>
        <p className="mt-1 text-ink-soft">{intro}</p>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  </div>
)

export const FormError = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-lg border border-fail-line bg-fail-bg px-4 py-3 text-sm font-medium text-fail">{children}</p>
)
