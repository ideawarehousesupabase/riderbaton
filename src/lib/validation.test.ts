import { expect, it } from 'vitest'
import { isEmail } from './validation'

it.each([['a@b.co', true], [' a@b.co ', true], ['a@b', false], ['a b@c.com', false], ['', false]])('isEmail(%j) is %s', (value, expected) => {
  expect(isEmail(value)).toBe(expected)
})
