import type { ISODate, ISODateTime } from '@/data/types'

export const EXPIRY_WARNING_DAYS = 30

const pad = (n: number) => String(n).padStart(2, '0')

/** Parses a calendar date at local midday, so clock changes never shift the day. */
const parse = (date: ISODate) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export const toISODate = (date: Date): ISODate =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const addDays = (date: ISODate, days: number): ISODate => {
  const d = parse(date)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export const daysBetween = (from: ISODate, to: ISODate) =>
  Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000)

export const mondayOf = (date: ISODate) => addDays(date, -((parse(date).getDay() + 6) % 7))

/** Timestamp for a local time on a given day, for example `atTime(today, '07:45')`. */
export const atTime = (date: ISODate, time: string, addSeconds = 0): ISODateTime => {
  const [h, m] = time.split(':').map(Number)
  const d = parse(date)
  d.setHours(h, m, addSeconds, 0)
  return d.toISOString()
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const shortDateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const secondsFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export const formatDate = (date: ISODate) => dateFormat.format(parse(date)).replace('Sept', 'Sep')
export const formatShortDate = (date: ISODate) => shortDateFormat.format(parse(date)).replace('Sept', 'Sep')
export const formatTime = (at: ISODateTime) => timeFormat.format(new Date(at))
export const formatTimeWithSeconds = (at: ISODateTime) => secondsFormat.format(new Date(at))
export const formatDateTime = (at: ISODateTime) => `${formatDate(toISODate(new Date(at)))}, ${formatTime(at)}`

export const formatElapsed = (seconds: number) => `${pad(Math.floor(seconds / 60))}:${pad(Math.floor(seconds % 60))}`

export type ExpiryStatus = 'Expired' | 'Expiring' | 'Valid'

/** The expiry day itself still counts as valid. */
export const expiryStatus = (expiresOn: ISODate, today: ISODate): ExpiryStatus => {
  const days = daysBetween(today, expiresOn)
  if (days < 0) return 'Expired'
  return days <= EXPIRY_WARNING_DAYS ? 'Expiring' : 'Valid'
}

const plural = (n: number) => `${n} day${n === 1 ? '' : 's'}`

export const describeExpiry = (expiresOn: ISODate, today: ISODate) => {
  const days = daysBetween(today, expiresOn)
  if (days < 0) return `expired ${plural(-days)} ago`
  if (days === 0) return 'expires today'
  return `expires in ${plural(days)}`
}
