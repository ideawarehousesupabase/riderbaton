export const ROLES = ['Duty Officer', 'Operator Manager', 'Passenger Assistant'] as const

export type Role = (typeof ROLES)[number]

export const HOME_BY_ROLE: Record<Role, string> = {
  'Duty Officer': '/council',
  'Operator Manager': '/operator',
  'Passenger Assistant': '/assistant',
}

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role)

export interface SessionUser {
  fullName: string
  email: string
  role: Role
}
