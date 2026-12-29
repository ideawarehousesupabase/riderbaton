import bcrypt from 'bcryptjs'
import { doc, getDoc, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore'
import { isRole, type Role, type SessionUser } from '@/auth/roles'
import { db } from './firebase'

/**
 * Custom login for controlled prototype demonstrations only. It is not production-secure:
 * passwords are checked in the browser, so the browser can read the stored hashes.
 */

const HASH_ROUNDS = 10
const TIMEOUT_MS = 15_000

/** An error whose message is safe to show to the user. */
export class AuthError extends Error {}

export interface Registration {
  fullName: string
  email: string
  password: string
  role: Role
}

const normaliseEmail = (email: string) => email.trim().toLowerCase()

/** The email is the document id, so one email can never have two records. */
const userRef = (email: string) => doc(db, 'users', encodeURIComponent(email).replaceAll('%40', '@'))

async function withFriendlyErrors<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)
  })
  try {
    return await Promise.race([work, timeout])
  } catch (error) {
    if (error instanceof AuthError) throw error
    if ((error as { code?: string }).code === 'permission-denied') {
      throw new AuthError('The login database refused this request. Check the Firestore rules for the users collection.')
    }
    throw new AuthError('We could not reach the login database. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }
}

export async function registerUser({ fullName, email, password, role }: Registration): Promise<void> {
  const address = normaliseEmail(email)
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS)
  await withFriendlyErrors(
    runTransaction(db, async (transaction) => {
      const ref = userRef(address)
      if ((await transaction.get(ref)).exists()) {
        throw new AuthError('This email address is already registered. Sign in instead.')
      }
      transaction.set(ref, { fullName: fullName.trim(), email: address, role, passwordHash, createdAt: serverTimestamp() })
    }),
  )
}

export async function loginUser(email: string, password: string): Promise<SessionUser> {
  const address = normaliseEmail(email)
  const ref = userRef(address)
  const record = (await withFriendlyErrors(getDoc(ref))).data()
  const hash = record?.passwordHash
  if (typeof hash !== 'string' || !(await bcrypt.compare(password, hash))) {
    throw new AuthError('The email or password is not right. Check both and try again.')
  }
  if (!isRole(record?.role)) throw new AuthError('This account does not have a RideBaton role.')
  // Recording the sign-in time must never stop someone signing in.
  void updateDoc(ref, { lastLoginAt: serverTimestamp() }).catch(() => {})
  return { fullName: String(record.fullName), email: address, role: record.role }
}
