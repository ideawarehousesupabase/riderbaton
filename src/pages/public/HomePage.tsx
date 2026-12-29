import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '@/components/Button'
import { JourneyArt } from './JourneyArt'
import { DemoCallout, Section } from './parts'

const gaps = [
  ['Plans arrive as PDFs or paper', 'An assistant covering a route may first see a child’s plan at the vehicle door.'],
  ['Training sits in spreadsheets', 'A general “trained” flag can hide a missing sign-off for one particular child.'],
  ['Rescue medication is checked by eye', 'The contents and expiry of the bag may not be checked at all.'],
  ['Handover from school is verbal', 'A lunchtime seizure or a missed meal may never reach the person travelling at 3.15pm.'],
]

const people = [
  ['Councils', 'See that plans are acted on, get early warning of expiring sign-offs, and pull together evidence for any journey.'],
  ['Transport operators', 'Work from one clear list of requirements for each child, with expiry warnings.'],
  ['Passenger assistants', 'Know the child before the run, and know what to do and when.'],
  ['Schools', 'Be confident that what they flag reaches the vehicle.'],
  ['Parents and carers', 'See arrival and confirm handover. No continuous live location.'],
]

export function HomePage() {
  return (
    <>
      <div className="overflow-hidden bg-navy-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 sm:py-20 lg:grid-cols-[6fr_5fr]">
          <div>
            <h1 className="font-brand text-4xl leading-[1.15] font-semibold sm:text-5xl sm:leading-[1.12]">
              Every plan read.{' '}
              <span className="block">Every journey <span className="text-baton-400">ready.</span></span>
            </h1>
            <p className="mt-6 max-w-[54ch] text-lg text-navy-100">
              RideBaton helps English councils show that every child with special educational needs and disabilities travels to school with the right adult, the right information and the right rescue medication.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/book-a-demo" variant="accent" size="lg">Book a demo</ButtonLink>
              <Link to="/how-it-works" className="inline-flex min-h-14 items-center gap-2 rounded-lg px-4 font-semibold hover:bg-navy-800">See how it works<ArrowRight className="size-5" aria-hidden="true" /></Link>
            </div>
          </div>
          <JourneyArt className="mx-auto w-full max-w-lg" />
        </div>
      </div>

      <Section title="A child’s plan is the main safeguard on the school run. It can fail to reach the vehicle in four ways.">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {gaps.map(([term, detail]) => (
            <div key={term} className="border-t-2 border-baton-400 pt-4">
              <dt className="text-lg font-semibold text-navy-900">{term}</dt>
              <dd className="mt-1 text-ink-soft">{detail}</dd>
            </div>
          ))}
        </dl>
        <figure className="mt-12 rounded-xl bg-navy-50 p-6 sm:p-8">
          <blockquote className="font-brand text-xl leading-snug font-semibold text-balance text-navy-900 sm:text-2xl">Safety plans “are not always read and understood by transport crew”.</blockquote>
          <figcaption className="mt-3 text-sm text-ink-soft">Senior Coroner for Gloucestershire, Prevention of Future Deaths report 2024-0425</figcaption>
        </figure>
      </Section>

      <Section title="RideBaton turns the plan into a condition of the journey" tinted>
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="max-w-[60ch] space-y-4 text-lg text-ink-soft">
            <p>Before a run starts, it checks the child’s plan against the assistant’s current sign-offs and the scanned rescue medication. The answer is pass, escalate or fail, always with a reason.</p>
            <p>What happened at school travels with the child. If a seizure happens on the way, the assistant sees the steps written in that child’s own plan. Every step is recorded.</p>
            <p>It does not replace the routing and tracking tools councils already use. It works alongside them.</p>
          </div>
          <dl className="divide-y divide-line rounded-xl border border-line bg-white">
            {people.map(([who, what]) => (
              <div key={who} className="px-5 py-4 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="font-semibold text-navy-900">{who}</dt>
                <dd className="text-ink-soft">{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section title="The scale in England">
        <dl className="grid gap-8 sm:grid-cols-3">
          {[
            ['520,000', 'children receive home-to-school transport'],
            ['£2.3 billion', 'spent by councils on it each year'],
            ['153', 'local authorities have a duty to provide it'],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-ink-soft">{label}</dt>
              <dd className="font-brand text-4xl font-semibold text-navy-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-ink-soft">Source: National Audit Office, as cited in the RideBaton business plan.</p>
      </Section>
      <DemoCallout />
    </>
  )
}
