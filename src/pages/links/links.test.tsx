import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { handoverToken, schoolToken } from '@/data/secureLinks'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'
import { getState } from '@/state/store'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

describe('school secure link', () => {
  it('sends a baton flag to the matching assistant briefing without a login', async () => {
    const { user, unmount } = renderApp(`/link/school/${schoolToken('SCH-1')}`)
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    await user.click(screen.getByRole('button', { name: 'Submit baton flag' }))
    expect(await screen.findByText('Choose a child')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Child'), 'CH-003')
    expect(screen.getByText(/PM-14/)).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Physical wellbeing' }))
    await user.click(screen.getByRole('radio', { name: 'Missed meal' }))
    await user.click(screen.getByRole('button', { name: 'Submit baton flag' }))
    expect(await screen.findByRole('heading', { name: /baton flag sent/i })).toBeInTheDocument()
    unmount()

    renderApp('/assistant/run/PM-14', { role: 'Passenger Assistant', keepData: true })
    const isla = within(await screen.findByRole('region', { name: 'Isla Morgan' }))
    expect(isla.getByText('Missed meal')).toBeInTheDocument()
    const noah = within(screen.getByRole('region', { name: 'Noah Bennett' }))
    expect(noah.queryByText('Missed meal')).not.toBeInTheDocument()
  })

  it("only lists the school's own children", async () => {
    const { user } = renderApp(`/link/school/${schoolToken('SCH-1')}`)
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    const names = [...screen.getByLabelText<HTMLSelectElement>('Child').options].map((o) => o.text).join()
    expect(names).toContain('Amelia Hart')
    expect(names).not.toContain('Freya Collins')
  })

  it('rejects an unknown link', async () => {
    renderApp('/link/school/not-a-real-token')
    expect(await screen.findByRole('heading', { name: /link is not valid/i })).toBeInTheDocument()
  })
})

describe('parent handover link', () => {
  const status = () => getState().handovers.find((h) => h.journeyId === 'PM-07' && h.childId === 'CH-005')?.status

  it('confirms receipt and updates the journey record', async () => {
    const { user } = renderApp(`/link/handover/${handoverToken('PM-07', 'CH-005')}`)
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    expect(screen.getAllByText(/Freya Collins/).length).toBeGreaterThan(0)
    const confirm = screen.getByRole('button', { name: /confirm I have received Freya/i })
    expect(confirm).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: /right child and journey/i }))
    await user.click(confirm)
    expect(await screen.findByRole('heading', { name: 'Handover confirmed' })).toBeInTheDocument()
    expect(status()).toBe('Completed')
    expect(getState().events.at(-1)).toMatchObject({ type: 'Handover', childId: 'CH-005' })
  })

  it('does not let a parent confirm before the child arrives', async () => {
    const { user } = renderApp(`/link/handover/${handoverToken('PM-14', 'CH-001')}`)
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    expect(screen.getByText(/has not started yet/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /confirm I have received/i })).not.toBeInTheDocument()
  })
})
