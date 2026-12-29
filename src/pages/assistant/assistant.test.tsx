import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeFirestore } from '@/test/fakeFirestore'
import { renderApp } from '@/test/renderApp'
import { getState } from '@/state/store'

vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => fakeFirestore.module)

const role = 'Passenger Assistant' as const
type User = ReturnType<typeof renderApp>['user']
const child = (name: string) => within(screen.getByRole('region', { name }))

const scan = async (user: User, name: string, found = true) => {
  await user.click(child(name).getByRole('button', { name: /scan medication tag/i }))
  const dialog = within(await screen.findByRole('dialog'))
  await user.click(dialog.getByRole('button', { name: found ? /^scan tag/i : /no tag on the bag/i }))
  await user.click(await dialog.findByRole('button', { name: 'Done' }))
}

const board = async (user: User) => {
  for (const name of ['Amelia Hart', 'Noah Bennett', 'Isla Morgan', 'Leo Fitzgerald']) {
    await user.click(child(name).getByRole('button', { name: 'On board' }))
  }
}

describe('passenger assistant journey', () => {
  it('runs PM-14 from briefing to final handover', async () => {
    const { user } = renderApp('/assistant', { role })
    await user.click(await screen.findByRole('link', { name: /open run PM-14/i }))

    // Briefing shows the school's baton flag for this run.
    expect(await screen.findByRole('heading', { name: /run briefing/i })).toBeInTheDocument()
    expect(child('Amelia Hart').getByText('Tired after PE')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Complete briefing' }))

    // Gate demonstrates all three outcomes.
    expect(await screen.findByRole('heading', { name: /readiness gate/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Run readiness check' })).toBeDisabled()
    await board(user)
    await scan(user, 'Amelia Hart')
    await scan(user, 'Noah Bennett')
    await scan(user, 'Leo Fitzgerald')
    await user.click(screen.getByRole('button', { name: 'Run readiness check' }))
    expect(child('Amelia Hart').getByText('PASS')).toBeInTheDocument()
    expect(child('Noah Bennett').getByText('ESCALATE')).toBeInTheDocument()
    expect(child('Noah Bennett').getByText(/expired 12 days ago/)).toBeInTheDocument()
    expect(child('Leo Fitzgerald').getByText('FAIL')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start journey' })).toBeDisabled()

    // The held child stays behind, so the others can leave.
    await user.click(child('Leo Fitzgerald').getByRole('button', { name: 'Not on board' }))
    await user.click(screen.getByRole('button', { name: 'Start journey' }))

    // Handover for each child completes the run.
    expect(await screen.findByRole('heading', { name: /handover/i })).toBeInTheDocument()
    for (const name of ['Amelia Hart', 'Noah Bennett', 'Isla Morgan']) {
      await user.click(child(name).getByRole('button', { name: 'Mark arrived' }))
      await user.click(child(name).getByRole('button', { name: 'Complete handover' }))
    }
    expect(await screen.findByText(/run complete/i)).toBeInTheDocument()
    expect(getState().journeys.find((j) => j.id === 'PM-14')?.status).toBe('Completed')

    await user.click(screen.getByRole('link', { name: /^log/i }))
    expect(await screen.findByText('Briefing completed')).toBeInTheDocument()
    expect(screen.getAllByText('Handover completed')).toHaveLength(3)
  })

  it('fails a child when there is no tag on the bag', async () => {
    const { user } = renderApp('/assistant/run/PM-14/gate', { role })
    await screen.findByRole('heading', { name: /readiness gate/i })
    await board(user)
    await scan(user, 'Amelia Hart', false)
    await scan(user, 'Noah Bennett')
    await scan(user, 'Leo Fitzgerald')
    await user.click(screen.getByRole('button', { name: 'Run readiness check' }))
    expect(child('Amelia Hart').getByText('FAIL')).toBeInTheDocument()
    expect(child('Amelia Hart').getByText('R12')).toBeInTheDocument()
  })

  it('runs the seizure protocol with a time-based prompt and a history', async () => {
    const { user } = renderApp('/assistant/run/PM-14/protocol', { role })
    await user.click(await screen.findByRole('button', { name: /Amelia Hart/ }))
    await user.click(screen.getByRole('button', { name: 'Start protocol' }))
    expect(screen.getByRole('timer')).toHaveTextContent(/00:0\d/)
    await user.click(screen.getByRole('button', { name: /log step: note time of onset/i }))
    expect(screen.getByText(/next at 05:00/i)).toBeInTheDocument()
    for (let i = 0; i < 5; i++) await user.click(screen.getByRole('button', { name: /skip ahead 1 minute/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/call 999/i)
    await user.click(screen.getByRole('button', { name: /log step: call 999/i }))
    await user.click(screen.getByRole('button', { name: 'End protocol' }))
    const history = within(await screen.findByRole('region', { name: 'Action history' }))
    expect(history.getByText('Protocol started')).toBeInTheDocument()
    expect(history.getByText('Call 999')).toBeInTheDocument()
    expect(history.getByText('Protocol ended')).toBeInTheDocument()
  })

  it('queues events with no signal and sends them on reconnect', async () => {
    const { user } = renderApp('/assistant/run/PM-14', { role })
    await user.click(await screen.findByRole('button', { name: /switch to offline mode/i }))
    await user.click(screen.getByRole('button', { name: 'Complete briefing' }))
    expect(await screen.findByText(/2 events queued/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /reconnect/i }))
    expect(screen.queryByText(/events queued/i)).not.toBeInTheDocument()
  })
})
