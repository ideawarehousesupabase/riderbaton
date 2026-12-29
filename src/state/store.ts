import { useSyncExternalStore } from 'react'
import { createSeed } from '@/data/seed'
import type { DemoState } from '@/data/types'
import { reduce, type Action } from './reducer'
import { demoNow, isStale } from './selectors'

/**
 * Demonstration data lives in this browser only. localStorage lets tabs share it,
 * so a baton flag sent in one tab appears in the assistant app in another.
 */
const STORAGE_KEY = 'ridebaton-demo-v1'

const listeners = new Set<() => void>()

function readSaved(): DemoState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as DemoState) : null
  } catch {
    return null
  }
}

function publish(next: DemoState) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage can be full or blocked. The demonstration still works in this tab.
  }
  listeners.forEach((listener) => listener())
}

const saved = readSaved()
let state: DemoState = saved && !isStale(saved) ? saved : createSeed(new Date())
if (state !== saved) publish(state)

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  const latest = readSaved()
  if (!latest) return
  state = latest
  listeners.forEach((listener) => listener())
})

export const getState = () => state

export function dispatch(action: Action) {
  // Start from the saved copy, in case another tab changed it a moment ago.
  const current = readSaved() ?? state
  publish(reduce(current, action, demoNow(current)))
}

export const resetDemo = () => publish(createSeed(new Date()))

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useDemo = () => useSyncExternalStore(subscribe, getState)
