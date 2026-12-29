import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ButtonLink } from '@/components/Button'
import { Input, Select, Textarea } from '@/components/Field'
import { isEmail } from '@/lib/validation'

const empty = { name: '', email: '', organisation: '', type: 'Local authority', message: '' }

export function BookDemoPage() {
  const [form, setForm] = useState(empty)
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState(false)

  const errors = {
    name: form.name.trim() ? undefined : 'Enter your name',
    email: isEmail(form.email) ? undefined : 'Enter an email address, like name@council.gov.uk',
    organisation: form.organisation.trim() ? undefined : 'Enter your organisation',
  }
  const field = (name: keyof typeof errors) => ({
    value: form[name],
    error: tried ? errors[name] : undefined,
    onChange: (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value }),
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!Object.values(errors).some(Boolean)) setSent(true)
  }

  return (
    <div className="bg-canvas">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h1 className="font-brand text-3xl leading-tight font-semibold text-balance text-navy-900 sm:text-5xl sm:leading-tight">Book a demo</h1>
          <p className="mt-4 max-w-[50ch] text-lg text-ink-soft">We will take you through one afternoon run, from the school’s flag to the handover at home.</p>
          <ul className="mt-8 max-w-[50ch] space-y-3">
            {['The council dashboard, readiness results and evidence packs', 'The operator’s registers and alerts', 'The assistant’s briefing, readiness gate and protocol runner', 'The school and parent links'].map((item) => (
              <li key={item} className="flex gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-teal-600" aria-hidden="true" />{item}</li>
            ))}
          </ul>
        </div>
        {sent ? (
          <div role="status" className="self-start rounded-xl border border-line bg-white p-8">
            <CheckCircle2 className="size-10 text-chart-pass" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold text-navy-900">Thank you, {form.name.trim().split(' ')[0]}</h2>
            <p className="mt-2 text-ink-soft">This is where we would confirm your request. Because this is a prototype, nothing has been sent or stored.</p>
            <ButtonLink to="/" variant="secondary" className="mt-6">Back to home</ButtonLink>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5 self-start rounded-xl border border-line bg-white p-6 sm:p-8">
            <Input label="Full name" autoComplete="name" {...field('name')} />
            <Input label="Work email" type="email" autoComplete="email" {...field('email')} />
            <Input label="Organisation" autoComplete="organization" {...field('organisation')} />
            <Select label="Type of organisation" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {['Local authority', 'Transport operator', 'School', 'Other'].map((t) => <option key={t}>{t}</option>)}
            </Select>
            <Textarea label="What would you like to see? (optional)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <Button type="submit" size="lg" className="w-full">Request a demo</Button>
            <p className="text-sm text-ink-soft">This form is a simulation. It does not send or store your details.</p>
          </form>
        )}
      </div>
    </div>
  )
}
