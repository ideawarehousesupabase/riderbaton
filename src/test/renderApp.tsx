import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { Role } from '@/auth/roles'
import { SESSION_KEY } from '@/auth/AuthContext'
import App from '@/App'
import { resetDemo } from '@/state/store'

const names: Record<Role, string> = {
  'Duty Officer': 'Jordan Marsh',
  'Operator Manager': 'Alex Reeve',
  'Passenger Assistant': 'Priya Nair',
}

export const signInAs = (role: Role) =>
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ fullName: names[role], email: 'demo@example.com', role }))

/** Renders the whole application at a path. Pass `keepData` to carry on with the current demonstration data. */
export function renderApp(path: string, { role, keepData = false }: { role?: Role; keepData?: boolean } = {}) {
  if (!keepData) resetDemo()
  if (role) signInAs(role)
  const user = userEvent.setup()
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return { user, ...view }
}
