import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'
import { ROLES, type Role } from './roles'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

const PASSWORD = 'school-run-42'
const headingFor: Record<Role, string> = {
  'Duty Officer': 'Assurance overview',
  'Operator Manager': 'Operator overview',
  'Passenger Assistant': 'My runs',
}

type User = ReturnType<typeof renderApp>['user']

const register = async (user: User, role: Role, email: string, confirm = PASSWORD) => {
  await user.type(await screen.findByLabelText('Full name'), 'Sam Taylor')
  await user.type(screen.getByLabelText('Email address'), email)
  await user.type(screen.getByLabelText('Password'), PASSWORD)
  await user.type(screen.getByLabelText('Confirm password'), confirm)
  await user.selectOptions(screen.getByLabelText('Role'), role)
  await user.click(screen.getByRole('button', { name: 'Create account' }))
}

beforeEach(() => fakeFirestore.reset())

describe('registration and login', () => {
  it.each(ROLES)('registers a %s, then logs in to the right home page', async (role) => {
    const { user } = renderApp('/register')
    await register(user, role, 'sam@example.com')
    expect(await screen.findByText(/account created/i)).toBeInTheDocument()
    expect(fakeFirestore.docs.get('users/sam@example.com')).toMatchObject({ role })
    await user.clear(screen.getByLabelText('Email address'))
    await user.type(screen.getByLabelText('Email address'), 'sam@example.com')
    await user.type(screen.getByLabelText('Password'), PASSWORD)
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('heading', { level: 1, name: headingFor[role] })).toBeInTheDocument()
  })

  it('explains missing and mismatched details and writes nothing', async () => {
    const { user } = renderApp('/register')
    await user.click(await screen.findByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Enter your full name')).toBeInTheDocument()
    expect(screen.getByText('Choose a role')).toBeInTheDocument()
    await register(user, 'Duty Officer', 'sam@example.com', 'different-1')
    expect(await screen.findByText('The passwords do not match')).toBeInTheDocument()
    expect(fakeFirestore.docs.size).toBe(0)
  })

  it('refuses a duplicate email', async () => {
    fakeFirestore.docs.set('users/sam@example.com', { email: 'sam@example.com' })
    const { user } = renderApp('/register')
    await register(user, 'Duty Officer', 'sam@example.com')
    expect(await screen.findByRole('alert')).toHaveTextContent(/already registered/i)
  })

  it('shows an error for wrong details', async () => {
    const { user } = renderApp('/login')
    await user.type(await screen.findByLabelText('Email address'), 'nobody@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/email or password/i)
  })

  it('offers only the three login roles', async () => {
    renderApp('/register')
    const options = [...(await screen.findByLabelText<HTMLSelectElement>('Role')).options].map((o) => o.value).filter(Boolean)
    expect(options).toEqual([...ROLES])
  })
})

describe('role protection', () => {
  it('sends a visitor who is not logged in to the login page', async () => {
    renderApp('/council')
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument()
  })

  it.each<[Role, string]>([
    ['Passenger Assistant', '/council'],
    ['Duty Officer', '/operator/assistants'],
    ['Operator Manager', '/assistant'],
  ])("returns a %s who opens %s to their own home page", async (role, path) => {
    renderApp(path, { role })
    expect(await screen.findByRole('heading', { level: 1, name: headingFor[role] })).toBeInTheDocument()
  })

  it('logs out and protects the dashboard again', async () => {
    const { user } = renderApp('/council', { role: 'Duty Officer' })
    await user.click((await screen.findAllByRole('button', { name: 'Log out' }))[0])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument())
    expect(sessionStorage.length).toBe(0)
  })
})
