import { ChevronDown } from 'lucide-react'
import { ButtonLink } from '@/components/Button'
import { PageIntro, Section } from './parts'

const groups: { title: string; items: [question: string, answer: string][] }[] = [
  {
    title: 'Getting started',
    items: [
      ['Who needs an account?', 'Council duty officers, transport operator managers and passenger assistants. School staff, parents and other named adults use a secure link instead.'],
      ['How do I create an account?', 'Choose Log in, then Register. Enter your name, email address and a password of at least 8 characters, and select your role. Then log in with the same details.'],
      ['Which role should I choose?', 'Choose Duty Officer if you work for a council, Operator Manager if you work for a transport company, or Passenger Assistant if you travel with the children. Your role decides which screens you see.'],
      ['What should I do if I can’t log in?', 'Check your email address and password, then try again. If the site says it can’t reach the login database, check your internet connection. There is no password reset on the site yet, so contact us if you are still stuck.'],
      ['What do Pass, Escalate and Fail mean?', 'Pass means everything matches and the child can travel. Escalate means something needs attention, but the run can still leave. Fail means something essential is missing, so that child cannot travel until it is dealt with.'],
    ],
  },
  {
    title: 'Passenger assistants',
    items: [
      ['How do I start a run?', 'Open the run from My runs. Read the briefing and choose Complete briefing. In Gate, mark who is on board, scan each medication tag and choose Run readiness check. When every child on board is cleared, choose Start journey.'],
      ['What should I do if a child fails the readiness check?', 'The child is held, and the operator and duty officer are alerted. Read the reason on the child’s card. Once the problem is fixed, choose Check again, or wait for the duty officer to authorise travel. To leave without the child, mark them as Not on board. Make sure they stay with a responsible adult.'],
      ['What should I do if I can’t find the medication tag?', 'Choose Scan medication tag, then No tag on the bag. The check will fail for that child and the right people will be alerted. If you find the tag later, scan again and repeat the check.'],
      ['What should I do if a child has a seizure?', 'If you think the child is in immediate danger, call 999 straight away. Open Protocol, select the child and choose Start protocol. Follow the steps from the child’s own plan and choose Log step as you complete each one. The app supports your training. It does not replace it.'],
      ['What should I do if nobody is there to receive a child?', 'Keep the child with you. In Handover, choose Mark arrived, then choose the button that says the named adult is not here. The duty officer and operator are alerted. Follow the escalation rule in the child’s plan.'],
      ['What should I do if I lose signal?', 'Carry on using the app. Choose Online at the top of the screen to switch to offline mode. Your entries are queued with their original times. Choose Reconnect when your signal returns.'],
    ],
  },
  {
    title: 'Council duty officers',
    items: [
      ['How do I authorise a child to travel after a Fail?', 'Open Exceptions and select the child. Choose Record override, enter your reason and confirm that you are authorised. The original result stays on record. You can only do this before the run leaves.'],
      ['What should I do when a care plan changes?', 'Open the plan in Care plans and choose Edit plan. Saving creates a new version. When the operator has received it, open Plan currency and confirm it. Until then, checks for that child will escalate.'],
      ['How do I get a record of a journey?', 'Open Evidence packs, select the run and choose Export PDF. If the run has not finished, the pack will not be complete yet.'],
    ],
  },
  {
    title: 'Transport operators',
    items: [
      ['What should I do if an assistant’s sign-off has expired?', 'Arrange the renewal first. Then open Competencies, edit the record and enter the new approval and expiry dates. The alert clears by itself.'],
      ['What should I do if medication is missing or out of date?', 'Ask the owner for a replacement. Once it is on the vehicle, open Medication and add or update the record. If the run has not left, ask the assistant to scan the tag and check again.'],
      ['Why does a route say “Action needed”?', 'The assistant on that run does not have a valid sign-off that a child’s plan requires. The reason is shown beside the status. Renew or add the missing sign-off in Competencies.'],
      ['Why can’t I delete an assistant?', 'They are still allocated to a route, so children depend on them. You can only delete an assistant who has no routes.'],
    ],
  },
  {
    title: 'School staff and parents',
    items: [
      ['How do I tell the assistant about something that happened at school?', 'Open the school’s secure link and choose Continue. Select the child, a category and what you noticed, then choose Submit baton flag. The note appears in that child’s briefing for today’s afternoon run and expires when the run ends.'],
      ['How do I confirm that my child has arrived?', 'Open your handover link. When the assistant marks your child as arrived, tick the box to confirm that you are the named adult. Then choose the button to confirm that you have received your child.'],
      ['Can I see where the vehicle is?', 'No. The page shows when the run is due, when your child arrives and when the handover is complete. RideBaton does not share live vehicle location.'],
      ['What should I do if my link doesn’t work?', 'Check that you opened the whole link. If it still says it is not valid, ask the person who sent it for a new one.'],
      ['What should I do if I can’t be there to meet my child?', 'Contact the council or transport operator directly, as early as you can. You cannot change the named adult through the link.'],
    ],
  },
]

export const FaqPage = () => (
  <>
    <PageIntro title="Common questions">
      <p>How to use RideBaton, and what to do when something doesn’t go to plan.</p>
    </PageIntro>
    <Section>
      <div className="space-y-14">
        {groups.map(({ title, items }) => (
          <section key={title} aria-label={title} className="grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_2fr]">
            <h2 className="font-brand text-2xl leading-snug font-semibold text-navy-900">{title}</h2>
            <div className="divide-y divide-line border-y border-line">
              {items.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy-900 hover:text-teal-700 [&::-webkit-details-marker]:hidden">
                    <span>{question}</span>
                    <ChevronDown className="size-5 shrink-0 text-teal-700 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[65ch] pb-5 text-ink-soft">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Section>
    <section className="bg-teal-50">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-12">
        <div>
          <h2 className="font-brand text-2xl font-semibold text-navy-900">Still need help?</h2>
          <p className="mt-1 text-ink-soft">Email or call us and we will help you.</p>
        </div>
        <ButtonLink to="/contact" size="lg">Contact us</ButtonLink>
      </div>
    </section>
  </>
)
