import { Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageIntro, Section } from './parts'

const EMAIL = 'ridebatondeveloper@gmail.com'
const phones = [
  { label: '07721 973362', href: 'tel:+447721973362' },
  { label: '07721 973336', href: 'tel:+447721973336' },
]

const contactLink = 'inline-block py-1.5 text-lg font-medium break-words text-teal-700 hover:underline'

export const ContactPage = () => (
  <>
    <PageIntro title="Contact us">
      <p>Ask a question, get help with your account, or talk to us about using RideBaton.</p>
    </PageIntro>
    <Section>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-line p-6 sm:p-8">
          <Mail className="size-7 text-teal-600" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-navy-900">Email</h2>
          <p className="mt-1 mb-3 text-ink-soft">Please don’t include children’s names or medical details.</p>
          <a href={`mailto:${EMAIL}`} className={contactLink}>{EMAIL}</a>
        </div>
        <div className="min-w-0 rounded-xl border border-line p-6 sm:p-8">
          <Phone className="size-7 text-teal-600" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-navy-900">Phone</h2>
          <p className="mt-1 mb-3 text-ink-soft">Call either number.</p>
          <ul>
            {phones.map((phone) => <li key={phone.href}><a href={phone.href} className={contactLink}>{phone.label}</a></li>)}
          </ul>
        </div>
      </div>
      <p className="mt-8 rounded-xl border border-fail-line bg-fail-bg px-5 py-4 text-fail">
        <strong>If a child is in immediate danger, call 999.</strong> For a problem on today’s journey, contact the council or transport operator directly.
      </p>
      <p className="mt-8 text-ink-soft">
        Looking for a quick answer? <Link to="/faq" className="font-medium text-teal-700 underline">Read the common questions</Link>
      </p>
    </Section>
  </>
)
