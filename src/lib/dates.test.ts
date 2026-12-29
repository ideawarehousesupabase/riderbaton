import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, expiryStatus, formatDate, formatElapsed, mondayOf, toISODate } from './dates'

describe('dates', () => {
  it('builds ISO dates from local calendar parts, not UTC', () => {
    expect(toISODate(new Date(2026, 5, 1, 0, 30))).toBe('2026-06-01')
    expect(toISODate(new Date(2026, 5, 1, 23, 45))).toBe('2026-06-01')
  })

  it('adds and subtracts days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('counts whole days across a clock change', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(daysBetween('2026-03-30', '2026-03-28')).toBe(-2)
  })

  it('finds the Monday of a week, including from a Sunday', () => {
    expect(mondayOf('2026-12-23')).toBe('2026-12-21')
    expect(mondayOf('2026-12-27')).toBe('2026-12-21')
    expect(mondayOf('2026-12-21')).toBe('2026-12-21')
  })

  it('formats dates for UK readers', () => {
    expect(formatDate('2026-12-03')).toBe('3 Dec 2026')
  })

  it('classifies expiry, treating the expiry day itself as still valid', () => {
    expect(expiryStatus('2026-12-22', '2026-12-23')).toBe('Expired')
    expect(expiryStatus('2026-12-23', '2026-12-23')).toBe('Expiring')
    expect(expiryStatus('2027-01-22', '2026-12-23')).toBe('Expiring')
    expect(expiryStatus('2027-01-23', '2026-12-23')).toBe('Valid')
  })

  it('formats elapsed protocol time', () => {
    expect(formatElapsed(0)).toBe('00:00')
    expect(formatElapsed(192)).toBe('03:12')
    expect(formatElapsed(3601)).toBe('60:01')
  })
})
