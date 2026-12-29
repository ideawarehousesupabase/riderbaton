import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROLES, type Role } from '@/auth/roles'
import { Button } from '@/components/Button'
import { Input, Select } from '@/components/Field'
import { isEmail } from '@/lib/validation'
import { registerUser } from '@/services/authService'
import { AccountLayout, FormError } from './AccountLayout'

const empty = { fullName: '', email: '', password: '', confirm: '', role: '' as Role | '' }
type Form = typeof empty
type Errors = Partial<Record<keyof Form, string>>

function validate(form: Form): Errors {
  const errors: Errors = {}
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name'
  if (!isEmail(form.email)) errors.email = 'Enter an email address, like name@example.com'
  if (form.password.length < 8) errors.password = 'Use at least 8 characters'
  // bcrypt ignores anything after 72 bytes, so longer passwords would not be fully checked.
  else if (new TextEncoder().encode(form.password).length > 72) errors.password = 'Use a shorter password (72 characters at most)'
  if (form.confirm !== form.password) errors.confirm = 'The passwords do not match'
  if (!form.role) errors.role = 'Choose a role'
  return errors
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const field = (name: keyof Form) => ({
    value: form[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => setForm({ ...form, [name]: event.target.value }),
  })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    setFailure('')
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await registerUser({ ...form, role: form.role as Role })
      navigate('/login', { state: { registered: form.email.trim() } })
    } catch (problem) {
      setFailure((problem as Error).message)
      setBusy(false)
    }
  }

  return (
    <AccountLayout title="Create an account" intro="Choose the role you want to demonstrate.">
      <form onSubmit={submit} noValidate className="space-y-5">
        {failure && <FormError>{failure}</FormError>}
        <Input label="Full name" autoComplete="name" {...field('fullName')} />
        <Input label="Email address" type="email" autoComplete="email" {...field('email')} />
        <Input label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...field('password')} />
        <Input label="Confirm password" type="password" autoComplete="new-password" {...field('confirm')} />
        <Select label="Role" {...field('role')}>
          <option value="">Select a role</option>
          {ROLES.map((role) => <option key={role}>{role}</option>)}
        </Select>
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <p className="mt-5 text-sm text-ink-soft">
        Already registered? <Link to="/login" className="font-medium text-teal-700 hover:underline">Log in</Link>
      </p>
      <p className="mt-2 text-sm text-ink-soft">School staff and parents do not need an account. They use a secure link.</p>
    </AccountLayout>
  )
}
