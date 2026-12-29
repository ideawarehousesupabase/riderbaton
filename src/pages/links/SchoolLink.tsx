import { CheckCircle2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/Button'
import { Select, Textarea } from '@/components/Field'
import { FLAG_CATEGORIES, FLAG_OPTIONS } from '@/data/batonFlags'
import type { FlagCategory } from '@/data/types'
import { cx } from '@/lib/cx'
import { InvalidLink, LinkLayout, LinkVerified } from '@/layouts/LinkLayout'
import { assistantName, childName, findJourney, schoolName, todaysJourneys } from '@/state/selectors'
import { dispatch, useDemo } from '@/state/store'

const OTHER = 'Something else'
const blank = { childId: '', category: '' as FlagCategory | '', observation: '', other: '' }

export default function SchoolLink() {
  const state = useDemo()
  const { token } = useParams()
  const link = state.secureLinks.find((l) => l.token === token && l.kind === 'school')
  const [opened, setOpened] = useState(false)
  const [form, setForm] = useState(blank)
  const [tried, setTried] = useState(false)
  const [sent, setSent] = useState<{ childId: string; journeyId: string; observation: string } | null>(null)

  if (!link) return <InvalidLink />
  const school = schoolName(state, link.schoolId!)
  if (!opened) {
    return (
      <LinkVerified onContinue={() => setOpened(true)}>
        <p>For staff at <strong className="text-ink">{school}</strong>. Tell the passenger assistant anything they should know before today’s journey home.</p>
        <p>This one-time link works for today’s afternoon runs only. You do not need an account.</p>
      </LinkVerified>
    )
  }

  if (sent) {
    const run = findJourney(state, sent.journeyId)!
    return (
      <LinkLayout>
        <div className="rounded-xl border border-line bg-white p-6">
          <CheckCircle2 className="size-10 text-chart-pass" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-semibold text-navy-900">Baton flag sent</h1>
          <p className="mt-2">“{sent.observation}” is now in the briefing for {childName(state, sent.childId)} on run {run.code}.</p>
          <p className="mt-2 text-ink-soft">{assistantName(state, run.assistantId)} will see it before the run leaves. It expires when the run ends.</p>
          <Button size="lg" variant="secondary" className="mt-6 w-full" onClick={() => { setSent(null); setForm(blank); setTried(false) }}>Raise another flag</Button>
        </div>
      </LinkLayout>
    )
  }

  const runs = todaysJourneys(state).filter((j) => j.period === 'PM' && j.status !== 'Completed')
  const runOf = (childId: string) => runs.find((j) => j.childIds.includes(childId))
  const children = state.children.filter((c) => c.schoolId === link.schoolId && runOf(c.id))
  const journey = runOf(form.childId)
  const observation = form.observation === OTHER ? form.other.trim() : form.observation
  const errors = {
    child: form.childId ? undefined : 'Choose a child',
    category: form.category ? undefined : 'Choose a category',
    observation: observation ? undefined : 'Choose or enter an observation',
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!journey || !form.category || !observation) return
    dispatch({ type: 'flag/submit', journeyId: journey.id, childId: form.childId, category: form.category, observation, raisedBy: school })
    setSent({ childId: form.childId, journeyId: journey.id, observation })
  }

  return (
    <LinkLayout>
      <h1 className="text-2xl font-semibold tracking-tight text-navy-900">Raise a baton flag</h1>
      <p className="mt-1 text-ink-soft">{school}</p>
      {!children.length ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-6">All of today’s afternoon runs have finished, so this link has expired.</p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-6 rounded-xl border border-line bg-white p-5">
          <div>
            <Select label="Child" value={form.childId} error={tried ? errors.child : undefined} onChange={(e) => setForm({ ...form, childId: e.target.value })}>
              <option value="">Select a child</option>
              {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            {journey && (
              <p className="mt-2 rounded-lg bg-teal-50 px-3 py-2.5 text-sm text-teal-800">
                Run {journey.code}, {journey.status === 'Scheduled' ? `leaves at ${journey.departsAt}` : 'already on the road'}. Passenger assistant: {assistantName(state, journey.assistantId)}.
              </p>
            )}
          </div>
          <Choices legend="Category" options={FLAG_CATEGORIES} value={form.category} error={tried ? errors.category : undefined} onChange={(category) => setForm({ ...form, category: category as FlagCategory, observation: '' })} />
          {form.category && (
            <Choices legend="Observation" options={[...FLAG_OPTIONS[form.category], OTHER]} value={form.observation} error={tried ? errors.observation : undefined} onChange={(value) => setForm({ ...form, observation: value })} />
          )}
          {form.observation === OTHER && (
            <Textarea label="Describe what you saw" maxLength={140} hint="Keep it short. The assistant reads this at the vehicle door." value={form.other} onChange={(e) => setForm({ ...form, other: e.target.value })} />
          )}
          <Button type="submit" size="lg" className="w-full">Submit baton flag</Button>
        </form>
      )}
    </LinkLayout>
  )
}

interface ChoicesProps {
  legend: string
  options: string[]
  value: string
  error?: string
  onChange: (value: string) => void
}

function Choices({ legend, options, value, error, onChange }: ChoicesProps) {
  const name = useId()
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className={cx('flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-600', value === option ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-navy-200')}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} className="size-4.5 accent-teal-600" />
            {option}
          </label>
        ))}
      </div>
      {error && <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-fail">{error}</p>}
    </fieldset>
  )
}
