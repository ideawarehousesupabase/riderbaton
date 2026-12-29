import { DemoCallout, PageIntro, Section } from './parts'

const approach = [
  ['Clear roles', 'The council is the data controller. RideBaton would be the processor, under a written UK GDPR Article 28 contract. A data protection impact assessment would be completed with each council before go-live.'],
  ['UK hosting', 'All production data would stay in a UK cloud region. Development and testing use synthetic data only.'],
  ['Only what is needed', 'Medication tags hold an identifier, not clinical detail. Parents see arrival and handover, not continuous location. School flags expire after the run.'],
  ['Controlled access', 'Role-based access with multi-factor authentication. Engineers would have no standing access to live data.'],
  ['Encryption', 'Data encrypted in transit and at rest, with extra protection for health fields.'],
  ['A record you can trust', 'A hash-chained journey record, so that any later change can be detected.'],
  ['Clinical safety', 'Clinicians write the protocol content. The software shows written instructions and times events. It does not diagnose or interpret data.'],
  ['If something goes wrong', 'A written incident plan, with the council told without undue delay.'],
]

const certifications = [
  ['Cyber Essentials', 'Month 4'],
  ['Independent penetration test', 'Month 8, before any live council data'],
  ['Cyber Essentials Plus', 'Month 9'],
  ['Clinical safety case, following DCB0129 voluntarily', 'Before the first live release'],
]

export const SecurityPage = () => (
  <>
    <PageIntro title="Security and data protection, planned from the start">
      <p>RideBaton would hold sensitive information about children. This page sets out the approach we propose for the live product. The prototype holds fictional data only.</p>
    </PageIntro>
    <Section title="Our proposed approach">
      <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {approach.map(([term, detail]) => (
          <div key={term} className="border-t border-line pt-4">
            <dt className="text-lg font-semibold text-navy-900">{term}</dt>
            <dd className="mt-1 max-w-[56ch] text-ink-soft">{detail}</dd>
          </div>
        ))}
      </dl>
    </Section>
    <Section title="Certification and testing" tinted>
      <p className="mb-6 max-w-[62ch] text-lg">No certification has been obtained yet. These are planned dates, counted from the start of the company’s work.</p>
      <dl className="divide-y divide-line rounded-xl border border-line bg-white">
        {certifications.map(([name, when]) => (
          <div key={name} className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-5 py-4">
            <dt className="font-medium text-navy-900">{name}</dt>
            <dd className="text-ink-soft">Planned: {when}</dd>
          </div>
        ))}
      </dl>
    </Section>
    <DemoCallout />
  </>
)
