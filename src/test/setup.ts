import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// Pages load on demand, so the first test in a file also waits for the page code.
configure({ asyncUtilTimeout: 8000 })

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})

// Current browsers return a Promise here, so an effect must not return this value as its clean-up.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo
