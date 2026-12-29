import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

describe('public website', () => {
  it('links to every page', async () => {
    const { user } = renderApp('/')
    const nav = within(await screen.findByRole('navigation', { name: 'Main' }))
    for (const [link, heading] of [
      ['How it works', /how it works/i],
      ['Features', /six/i],
      ['Security', /security/i],
      ['Pilot', /pilot/i],
    ] as const) {
      await user.click(nav.getByRole('link', { name: link }))
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    }
  })

  it('separates planned capability from what the prototype simulates', async () => {
    renderApp('/features')
    expect(await screen.findAllByText('In this prototype')).toHaveLength(6)
    expect(screen.getAllByText('Planned product')).toHaveLength(6)
  })

  it('does not claim certification', async () => {
    renderApp('/security')
    expect(await screen.findByText(/no certification has been obtained yet/i)).toBeInTheDocument()
  })

  it('validates and confirms a demo request without sending it', async () => {
    const { user } = renderApp('/book-a-demo')
    await user.click(await screen.findByRole('button', { name: 'Request a demo' }))
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Full name'), 'Casey Ford')
    await user.type(screen.getByLabelText('Work email'), 'casey@example.gov.uk')
    await user.type(screen.getByLabelText('Organisation'), 'Example Council')
    await user.click(screen.getByRole('button', { name: 'Request a demo' }))
    expect(await screen.findByRole('heading', { name: /thank you, casey/i })).toBeInTheDocument()
    expect(screen.getByText(/nothing has been sent/i)).toBeInTheDocument()
  })
})
