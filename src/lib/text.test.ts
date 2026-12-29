import { describe, expect, it } from 'vitest'
import { asSentence } from './text'

describe('asSentence', () => {
  it('ends typed text with exactly one full stop', () => {
    expect(asSentence('Parent is bringing a new bag')).toBe('Parent is bringing a new bag.')
    expect(asSentence(' Parent is bringing a new bag. ')).toBe('Parent is bringing a new bag.')
  })
  it('keeps other closing punctuation', () => {
    expect(asSentence('Approved by phone!')).toBe('Approved by phone!')
    expect(asSentence('Is this right?')).toBe('Is this right?')
  })
  it('leaves empty text empty', () => expect(asSentence('  ')).toBe(''))
})
