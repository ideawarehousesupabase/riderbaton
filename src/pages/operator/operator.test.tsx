import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'
import { getState } from '@/state/store'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

const role = 'Operator Manager' as const
const rowOf = (name: string) => screen.getAllByText(name)[0].closest('tr')!

describe('operator dashboard', () => {
  it('only shows records for the signed-in operator', async () => {
    renderApp('/operator/assistants', { role })
    expect(await screen.findByRole('link', { name: 'Priya Nair' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Callum Reid' })).not.toBeInTheDocument()
  })

  it('adds, edits and deletes an assistant', async () => {
    const { user } = renderApp('/operator/assistants', { role })
    await user.click(await screen.findByRole('button', { name: 'Add assistant' }))
    let dialog = within(screen.getByRole('dialog'))
    await user.click(dialog.getByRole('button', { name: 'Save assistant' }))
    expect(dialog.getByText('Enter a name')).toBeInTheDocument()
    await user.type(dialog.getByLabelText('Full name'), 'Robin Vale')
    await user.type(dialog.getByLabelText('Employee reference'), 'OP1-3001')
    await user.type(dialog.getByLabelText('Phone'), '07700 900999')
    await user.type(dialog.getByLabelText('Email'), 'robin.vale@example.com')
    await user.click(dialog.getByRole('button', { name: 'Save assistant' }))
    expect(await screen.findByRole('link', { name: 'Robin Vale' })).toBeInTheDocument()

    await user.click(within(rowOf('Robin Vale')).getByRole('button', { name: /edit/i }))
    dialog = within(screen.getByRole('dialog'))
    await user.clear(dialog.getByLabelText('Full name'))
    await user.type(dialog.getByLabelText('Full name'), 'Robin Dale')
    await user.click(dialog.getByRole('button', { name: 'Save assistant' }))

    await user.click(within(rowOf('Robin Dale')).getByRole('button', { name: /delete/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete assistant' }))
    expect(screen.queryByText('Robin Dale')).not.toBeInTheDocument()
  })

  it('clears an expired medication alert once the record is updated', async () => {
    const { user, unmount } = renderApp('/operator/medication', { role })
    await screen.findByText('Leo Fitzgerald')
    expect(rowOf('Leo Fitzgerald')).toHaveTextContent('Expired')
    await user.click(within(rowOf('Leo Fitzgerald')).getByRole('button', { name: /edit/i }))
    const dialog = within(screen.getByRole('dialog'))
    const expiry = dialog.getByLabelText('Expiry date')
    await user.clear(expiry)
    await user.type(expiry, '2031-01-31')
    await user.click(dialog.getByRole('button', { name: 'Save medication' }))
    expect(rowOf('Leo Fitzgerald')).toHaveTextContent('Valid')
    unmount()

    renderApp('/operator/alerts', { role, keepData: true })
    await screen.findByRole('heading', { level: 1, name: /alerts/i })
    expect(screen.queryByText('Expired medication', { selector: 'td *' })).not.toBeInTheDocument()
  })

  it('shows the same expired sign-off that the council sees at the gate', async () => {
    renderApp('/operator/competencies', { role })
    await screen.findByRole('heading', { level: 1, name: /competency register/i })
    const expired = getState().competencies.find((c) => c.childId === 'CH-002' && c.assistantId === 'AST-101')!
    const councilReason = getState().readinessResults.find((r) => r.journeyId === 'AM-14' && r.childId === 'CH-002')!.reasons[0]
    expect(councilReason.code).toBe('R07')
    const row = screen.getAllByRole('row').find((r) => r.textContent?.includes('Noah Bennett') && r.textContent.includes('Priya'))!
    expect(row).toHaveTextContent('Expired')
    expect(expired.expiresOn < getState().today).toBe(true)
  })
})
