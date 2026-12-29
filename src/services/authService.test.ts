import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})), getApps: () => [], getApp: vi.fn() }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

const { loginUser, registerUser } = await import('./authService')

const details = {
  fullName: 'Jordan Marsh',
  email: 'Jordan.Marsh@Example.com ',
  password: 'correct-horse-1',
  role: 'Duty Officer' as const,
}

beforeEach(() => fakeFirestore.reset())

describe('registration', () => {
  it('creates one users record with a hash and never the password', async () => {
    await registerUser(details)
    const [path, record] = [...fakeFirestore.docs.entries()][0]
    expect(path).toBe('users/jordan.marsh@example.com')
    expect(record).toMatchObject({ fullName: 'Jordan Marsh', email: 'jordan.marsh@example.com', role: 'Duty Officer' })
    expect(record.passwordHash).toMatch(/^\$2[aby]\$/)
    expect(JSON.stringify(record)).not.toContain(details.password)
  })

  it('rejects an email that is already registered, whatever its case', async () => {
    await registerUser(details)
    await expect(registerUser({ ...details, email: 'JORDAN.MARSH@example.com' })).rejects.toThrow(/already registered/i)
    expect(fakeFirestore.docs.size).toBe(1)
  })
})

describe('login', () => {
  beforeEach(() => registerUser(details))

  it('returns the name, email and role without the hash', async () => {
    await expect(loginUser('jordan.marsh@example.com', details.password)).resolves.toEqual({
      fullName: 'Jordan Marsh',
      email: 'jordan.marsh@example.com',
      role: 'Duty Officer',
    })
  })

  it('gives the same message for a wrong password and an unknown email', async () => {
    const wrong = await loginUser(details.email, 'nope').catch((e: Error) => e.message)
    const unknown = await loginUser('nobody@example.com', 'nope').catch((e: Error) => e.message)
    expect(wrong).toMatch(/email or password/i)
    expect(unknown).toBe(wrong)
  })

  it('refuses a record whose role is not a RideBaton login role', async () => {
    const record = fakeFirestore.docs.get('users/jordan.marsh@example.com')!
    fakeFirestore.docs.set('users/jordan.marsh@example.com', { ...record, role: 'admin' })
    await expect(loginUser(details.email, details.password)).rejects.toThrow(/role/i)
  })

  it('refuses a record with no usable password hash', async () => {
    fakeFirestore.docs.set('users/legacy@example.com', { email: 'legacy@example.com', role: 'Duty Officer' })
    await expect(loginUser('legacy@example.com', 'anything')).rejects.toThrow(/email or password/i)
  })

  it('explains a connection problem in plain words', async () => {
    fakeFirestore.failWith = Object.assign(new Error('offline'), { code: 'unavailable' })
    await expect(loginUser(details.email, details.password)).rejects.toThrow(/connection/i)
  })
})
