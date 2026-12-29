import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'
import { getState } from '@/state/store'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)
const pdf = vi.hoisted(() => ({ downloadEvidencePdf: vi.fn(async () => {}) }))
vi.mock('@/lib/evidencePdf', () => pdf)

const role = 'Duty Officer' as const
const stat = (label: string) => screen.getByRole('group', { name: label })

describe('council dashboard', () => {
  it('shows figures that match the records', async () => {
    renderApp('/council', { role })
    await screen.findByRole('heading', { level: 1, name: 'Assurance overview' })
    expect(stat('Total children')).toHaveTextContent('24')
    expect(stat('Total routes')).toHaveTextContent('6')
    expect(stat('Journeys checked today')).toHaveTextContent('9')
    expect(stat('Readiness pass rate today')).toHaveTextContent('%')
    expect(stat('Active escalations')).toHaveTextContent(
      String(getState().exceptions.filter((e) => e.status === 'Escalated').length),
    )
  })

  it('searches the child registry and opens a profile', async () => {
    const { user } = renderApp('/council/children', { role })
    await user.type(await screen.findByRole('searchbox'), 'noah')
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(1)
    await user.click(within(rows[0]).getByRole('link', { name: 'Noah Bennett' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Noah Bennett' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Required assistant competencies' })).getByText('Buccal midazolam sign-off')).toBeInTheDocument()
  })

  it('filters readiness results by outcome', async () => {
    const { user } = renderApp('/council/readiness', { role })
    await user.selectOptions(await screen.findByLabelText('Result'), 'FAIL')
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    rows.forEach((row) => expect(row).toHaveTextContent('FAIL'))
  })

  it('records an authorised override with its reason and approver', async () => {
    const { user } = renderApp('/council/exceptions/EXC-PM-18-CH-010', { role })
    await user.click(await screen.findByRole('button', { name: 'Record override' }))
    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByText('FAIL')).toBeInTheDocument()
    await user.click(dialog.getByRole('button', { name: 'Authorise override' }))
    expect(dialog.getByText('Enter a reason')).toBeInTheDocument()
    await user.type(dialog.getByLabelText('Reason for override'), 'Parent travelling with the child')
    expect(dialog.getByLabelText('Approver')).toHaveValue('Jordan Marsh, Duty Officer')
    await user.click(dialog.getByRole('checkbox'))
    await user.click(dialog.getByRole('button', { name: 'Authorise override' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByText('Overridden').length).toBeGreaterThan(0)
    expect(getState().events.at(-1)).toMatchObject({ type: 'Override', journeyId: 'PM-18' })
  })

  it('edits a care plan and then shows the version mismatch', async () => {
    const { user, unmount } = renderApp('/council/care-plans/CP-001', { role })
    await user.click(await screen.findByRole('button', { name: 'Edit plan' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.type(dialog.getByLabelText('Requirement 1'), ' Updated.')
    await user.click(dialog.getByRole('button', { name: 'Save as version 5' }))
    expect(await screen.findByText('Version mismatch')).toBeInTheDocument()
    unmount()

    const { user: again } = renderApp('/council/plan-currency', { role, keepData: true })
    const row = (await screen.findByRole('link', { name: 'Amelia Hart' })).closest('tr')!
    expect(row).toHaveTextContent('v5')
    expect(row).toHaveTextContent('Version mismatch')
    await again.click(within(row).getByRole('button', { name: /confirm operator has v5/i }))
    expect(screen.getByRole('link', { name: 'Amelia Hart' }).closest('tr')).toHaveTextContent('Current')
  })

  it('shows an evidence pack and exports it', async () => {
    const { user } = renderApp('/council/evidence/PM-09-INCIDENT', { role })
    const actions = within(await screen.findByRole('region', { name: 'Protocol actions' }))
    expect(actions.getByText('Position as written in plan')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Timestamped event history' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /export pdf/i }))
    expect(pdf.downloadEvidencePdf).toHaveBeenCalledOnce()
  })
})
