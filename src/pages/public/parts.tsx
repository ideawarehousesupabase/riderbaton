import type { ReactNode } from 'react'
import { ButtonLink } from '@/components/Button'

export const PageIntro = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="bg-navy-900 text-white">
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <h1 className="max-w-3xl font-brand text-3xl leading-tight font-semibold text-balance sm:text-5xl sm:leading-tight">{title}</h1>
      <div className="mt-5 max-w-[62ch] text-lg text-navy-100">{children}</div>
    </div>
  </div>
)

export const Section = ({ title, children, tinted }: { title?: string; children: ReactNode; tinted?: boolean }) => (
  <section className={tinted ? 'bg-canvas' : undefined}>
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-18">
      {title && <h2 className="mb-8 max-w-2xl font-brand text-2xl leading-snug font-semibold text-balance text-navy-900 sm:text-3xl">{title}</h2>}
      {children}
    </div>
  </section>
)

export const DemoCallout = () => (
  <section className="bg-teal-50">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12">
      <div>
        <h2 className="font-brand text-2xl font-semibold text-navy-900">See a run go from plan to handover</h2>
        <p className="mt-1 text-ink-soft">We will walk your transport and SEND teams through the prototype.</p>
      </div>
      <ButtonLink to="/book-a-demo" size="lg">Book a demo</ButtonLink>
    </div>
  </section>
)
