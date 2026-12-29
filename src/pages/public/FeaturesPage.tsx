import { DemoCallout, PageIntro, Section } from './parts'

const features = [
  {
    title: 'Plan-Competency-Medication Binding Graph',
    does: 'Holds each child’s plan as requirements linked to assistant sign-offs, medication records and vehicle allocations.',
    prototype: 'Linked fictional records in the browser. Change one, and every dashboard follows.',
    planned: 'A versioned registry with CSV import and export, then links to routing tools and school systems.',
  },
  {
    title: 'Pre-Departure Readiness Gate',
    does: 'Checks plan, competency and medication before departure and returns pass, escalate or fail with a reason code.',
    prototype: 'A working rules check with a simulated tag scan and a recorded duty officer override.',
    planned: 'Real tag scanning and a signed snapshot that works without signal. Councils approve every rule.',
  },
  {
    title: 'School-to-Vehicle Wellbeing Baton',
    does: 'Turns a quick school flag into a prompt for that child on that run only.',
    prototype: 'A simulated secure link. Flags appear in the assistant’s briefing at once and expire after the run.',
    planned: 'One-time links sent to school staff, with prompts based on the thresholds in the child’s plan.',
  },
  {
    title: 'Plan-Currency Reconciliation',
    does: 'Shows when organisations hold different versions of the same plan.',
    prototype: 'A basic comparison of version numbers and review dates.',
    planned: 'A full engine that compares plans field by field across school, council and operator.',
  },
  {
    title: 'Plan-Bound Personal Protocol Runner',
    does: 'Shows a timer and the actions written in the child’s own plan, and logs each step. It never diagnoses.',
    prototype: 'A seizure demonstration only, with simulated voice notes.',
    planned: 'Protocols written and signed off by a clinical adviser, designed to work hands-free and offline.',
  },
  {
    title: 'Hash-Chained Journey Ledger',
    does: 'Keeps a record of every step, so any later change can be detected.',
    prototype: 'A plain event history and a PDF evidence pack. There is no hash chain.',
    planned: 'An append-only, hash-chained record with daily copies in storage that cannot be altered.',
  },
]

export const FeaturesPage = () => (
  <>
    <PageIntro title="Six functions, bound to one child’s plan">
      <p>For each one, we show what it is for, what this prototype simulates and what the finished product is planned to do. The first release uses no artificial intelligence.</p>
    </PageIntro>
    <Section>
      <div className="divide-y divide-line">
        {features.map((feature) => (
          <article key={feature.title} className="grid gap-x-12 gap-y-5 py-10 first:pt-0 last:pb-0 lg:grid-cols-[5fr_7fr]">
            <div>
              <h2 className="font-brand text-xl font-semibold text-balance text-navy-900">{feature.title}</h2>
              <p className="mt-2 max-w-[52ch] text-ink-soft">{feature.does}</p>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-teal-50 p-5"><dt className="font-semibold text-teal-800">In this prototype</dt><dd className="mt-1.5">{feature.prototype}</dd></div>
              <div className="rounded-xl border border-dashed border-navy-200 p-5"><dt className="font-semibold text-navy-800">Planned product</dt><dd className="mt-1.5 text-ink-soft">{feature.planned}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </Section>
    <DemoCallout />
  </>
)
