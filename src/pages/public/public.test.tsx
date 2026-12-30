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
      ['FAQ', /questions/i],
      ['Contact us', /contact us/i],
    ] as const) {
      await user.click(nav.getByRole('link', { name: link }))
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    }
  })

  it('separates current capability from planned product', async () => {
    renderApp('/features')
    expect(await screen.findAllByText('Current capability')).toHaveLength(6)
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
    expect(screen.getByText(/received your request/i)).toBeInTheDocument()
  })

  it('gives contact details that open an email or a call', async () => {
    renderApp('/contact')
    const main = within(await screen.findByRole('main'))
    expect(await main.findByRole('link', { name: 'ridebatondeveloper@gmail.com' })).toHaveAttribute('href', 'mailto:ridebatondeveloper@gmail.com')
    expect(main.getByRole('link', { name: '07721 973362' })).toHaveAttribute('href', 'tel:+447721973362')
    expect(main.getByRole('link', { name: '07721 973336' })).toHaveAttribute('href', 'tel:+447721973336')
    expect(main.getByText(/call 999/i)).toBeInTheDocument()
  })

  it('opens an answer when its question is chosen', async () => {
    const { user } = renderApp('/faq')
    const question = await screen.findByText('What should I do if a child fails the readiness check?')
    const answer = screen.getByText(/the child is held/i)
    expect(answer).not.toBeVisible()
    await user.click(question)
    expect(answer).toBeVisible()
  })

  it('answers questions for every kind of user and leads on to contact', async () => {
    const { user } = renderApp('/faq')
    for (const name of ['Getting started', 'Passenger assistants', 'Council duty officers', 'Transport operators', 'School staff and parents']) {
      expect(await screen.findByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Contact us' }))
    expect(await screen.findByRole('heading', { level: 1, name: /contact us/i })).toBeInTheDocument()
  })
})
