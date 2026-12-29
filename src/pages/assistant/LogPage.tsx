import { Panel } from '@/components/Panel'
import { Timeline } from '@/components/Timeline'
import { useDemo } from '@/state/store'
import { useRun } from './AssistantArea'
import { RunHeading } from './parts'

export function LogPage() {
  const state = useDemo()
  const journey = useRun()
  const events = state.events.filter((e) => e.journeyId === journey.id).sort((a, b) => a.at.localeCompare(b.at))
  return (
    <>
      <RunHeading title="Journey log" journey={journey}>Everything recorded, in order.</RunHeading>
      <Panel><Timeline events={events} /></Panel>
    </>
  )
}
