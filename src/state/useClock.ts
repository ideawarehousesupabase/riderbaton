import { useEffect, useState } from 'react'
import { demoNow } from './selectors'
import { useDemo } from './store'

/** The demonstration time, refreshed on an interval. */
export function useClock(intervalMs = 1000) {
  const state = useDemo()
  const [, tick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return demoNow(state)
}
