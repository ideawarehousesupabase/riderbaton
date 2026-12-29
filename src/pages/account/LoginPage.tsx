import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { HOME_BY_ROLE } from '@/auth/roles'
import { Button } from '@/components/Button'
import { Input } from '@/components/Field'
import { loginUser } from '@/services/authService'
import { AccountLayout, FormError } from './AccountLayout'

export default function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const registered = (useLocation().state as { registered?: string } | null)?.registered
  const [email, setEmail] = useState(registered ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={HOME_BY_ROLE[user.role]} replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!email.trim() || !password) return setError('Enter your email address and password.')
    setError('')
    setBusy(true)
    try {
      const account = await loginUser(email, password)
      signIn(account)
      navigate(HOME_BY_ROLE[account.role], { replace: true })
    } catch (problem) {
      setError((problem as Error).message)
      setBusy(false)
    }
  }

  return (
    <AccountLayout title="Log in" intro="For duty officers, operator managers and passenger assistants.">
      <form onSubmit={submit} noValidate className="space-y-5">
        {registered && (
          <p role="status" className="flex gap-2 rounded-lg border border-pass-line bg-pass-bg px-4 py-3 text-sm font-medium text-pass">
            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            Account created. Log in to continue.
          </p>
        )}
        {error && <FormError>{error}</FormError>}
        <Input label="Email address" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Logging in…' : 'Log in'}</Button>
      </form>
      <p className="mt-5 text-sm text-ink-soft">
        New to RideBaton? <Link to="/register" className="font-medium text-teal-700 hover:underline">Register</Link>
      </p>
    </AccountLayout>
  )
}
