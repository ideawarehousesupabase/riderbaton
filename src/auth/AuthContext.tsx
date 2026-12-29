import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { HOME_BY_ROLE, isRole, type Role, type SessionUser } from './roles'

export const SESSION_KEY = 'ridebaton-session'

interface AuthValue {
  user: SessionUser | null
  signIn: (user: SessionUser) => void
  signOut: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

function readSession(): SessionUser | null {
  try {
    const user = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null')
    return isRole(user?.role) ? user : null
  } catch {
    return null
  }
}

/** The session is kept per tab, so different roles can be shown side by side in separate tabs. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(readSession)
  const value = useMemo<AuthValue>(
    () => ({
      user,
      signIn: (next) => {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
        setUser(next)
      },
      signOut: () => {
        sessionStorage.removeItem(SESSION_KEY)
        setUser(null)
      },
    }),
    [user],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

/** The signed-in user on pages behind `RequireRole`. */
export function useUser() {
  const { user } = useAuth()
  if (!user) throw new Error('useUser must be used on a protected page')
  return user
}

export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />
  return <Outlet />
}
