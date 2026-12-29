import { DemoCallout, PageIntro, Section } from './parts'

const stages = [
  ['Prototype testing', 'Months 1 to 2', 'Ten passenger assistants try the clickable prototype in test sessions.'],
  ['Shadow pilot', 'Months 8 to 9', 'Six weeks on two routes, running alongside the council’s current practice.'],
  ['Paid pilot', 'From Month 10', 'One council and its operators go live for twelve months, starting with children whose plans include epilepsy or rescue medication.'],
]

const measures = [
  ['Runs with a recorded gate result', 'At least 90%'],
  ['Time from an expiry alert to a fix', 'Under 5 working days (median)'],
  ['Incidents with a complete evidence pack', '100% of those in scope'],
  ['Time to produce a pack for a named journey', 'Under 30 minutes'],
  ['Assistant confidence, out of 5', 'At least 4.0'],
  ['Critical clinical issues', 'Zero'],
]

export const PilotPage = () => (
  <>
    <PageIntro title="The pilot: start small, measure, then publish">
      <p>No pilot has run yet, so there are no results or case studies to show. This is how we plan to test RideBaton with a first council.</p>
    </PageIntro>
    <Section title="Planned stages">
      <ol className="grid gap-8 md:grid-cols-3">
        {stages.map(([name, when, detail]) => (
          <li key={name} className="border-t-2 border-teal-600 pt-4">
            <p className="text-sm text-ink-soft">{when}</p>
            <h3 className="mt-0.5 text-lg font-semibold text-navy-900">{name}</h3>
            <p className="mt-1 text-ink-soft">{detail}</p>
          </li>
        ))}
      </ol>
    </Section>
    <Section title="What we would measure" tinted>
      <dl className="divide-y divide-line rounded-xl border border-line bg-white">
        {measures.map(([name, target]) => (
          <div key={name} className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-5 py-4">
            <dt className="font-medium text-navy-900">{name}</dt>
            <dd className="text-ink-soft">Target: {target}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-[65ch] text-ink-soft">Reviews would take place at 30, 90 and 180 days. Results would be published only with the council’s agreement.</p>
    </Section>
    <DemoCallout />
  </>
)
