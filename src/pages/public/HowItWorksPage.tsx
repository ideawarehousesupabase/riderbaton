import { BadgeCheck, ClipboardList, Handshake, QrCode, ShieldCheck, Timer } from 'lucide-react'
import { StatusBadge } from '@/components/Badge'
import { DemoCallout, PageIntro, Section } from './parts'

const steps = [
  { icon: ClipboardList, title: 'Child plan', text: 'The council, or a delegate, loads each child’s plan as clear requirements, such as rescue medication, a hoist or a behaviour plan level.' },
  { icon: BadgeCheck, title: 'Assistant competency', text: 'Operators keep each assistant’s training and sign-offs up to date, including sign-offs for one named child.' },
  { icon: QrCode, title: 'Medication verification', text: 'The assistant scans the tag on the rescue medication bag. The tag holds an identifier only, never clinical detail.' },
  { icon: ShieldCheck, title: 'Readiness gate', text: 'Plan, competency and medication are compared for every child before the run leaves. The same facts always give the same answer.' },
  { icon: Timer, title: 'Journey monitoring', text: 'School flags appear in the briefing for that run only. If a seizure happens, a timer shows the actions in the child’s own plan. There is no live GPS tracking.' },
  { icon: Handshake, title: 'Handover', text: 'The named adult confirms they have received the child, using a secure link. If nobody is there, the plan’s escalation rule applies.' },
]

const outcomes = [
  { status: 'PASS', text: 'Everything matches. The run can start.' },
  { status: 'ESCALATE', text: 'Something needs attention, such as an expired sign-off. The operator and duty officer are alerted. The run can still leave, so children are not stranded.' },
  { status: 'FAIL', text: 'Something essential is missing, such as in-date rescue medication. The child is held until it is fixed or a duty officer records an override with a reason.' },
]

export const HowItWorksPage = () => (
  <>
    <PageIntro title="How it works: one record, from plan to front door">
      <p>Each step depends on the one before it. That is what makes the plan a working part of the journey rather than a document in a folder.</p>
    </PageIntro>
    <Section>
      <ol className="relative space-y-10 before:absolute before:top-4 before:bottom-4 before:left-7 before:w-0.5 before:bg-navy-100">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="relative grid grid-cols-[3.5rem_1fr] gap-5">
            <span className="grid size-14 place-items-center rounded-full bg-navy-900 text-baton-400"><Icon className="size-6" aria-hidden="true" /></span>
            <div className="max-w-[62ch] pt-1">
              <h2 className="text-xl font-semibold text-navy-900">{index + 1}. {title}</h2>
              <p className="mt-1 text-lg text-ink-soft">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
    <Section title="What the gate can say" tinted>
      <dl className="divide-y divide-line rounded-xl border border-line bg-white">
        {outcomes.map(({ status, text }) => (
          <div key={status} className="gap-6 px-5 py-5 sm:grid sm:grid-cols-[9rem_1fr]">
            <dt><StatusBadge status={status} className="px-3 py-1 text-sm" /></dt>
            <dd className="mt-2 max-w-[65ch] text-ink-soft sm:mt-0">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-[65ch] text-ink-soft">Afterwards, the council sees a weekly assurance summary and can open an evidence pack for any journey.</p>
    </Section>
    <DemoCallout />
  </>
)
