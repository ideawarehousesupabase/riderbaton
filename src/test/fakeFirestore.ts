/** In-memory stand-in for the few Firestore calls the login service makes. */
type Doc = Record<string, unknown>
interface Ref {
  path: string
}

const docs = new Map<string, Doc>()

const snapshot = (ref: Ref) => ({ exists: () => docs.has(ref.path), data: () => docs.get(ref.path) })

export const fakeFirestore = {
  docs: docs as Map<string, Record<string, any>>,
  failWith: null as Error | null,
  reset() {
    docs.clear()
    fakeFirestore.failWith = null
  },
  module: {
    getFirestore: () => ({}),
    doc: (_db: unknown, ...segments: string[]): Ref => ({ path: segments.join('/') }),
    serverTimestamp: () => 'server-time',
    getDoc: async (ref: Ref) => {
      if (fakeFirestore.failWith) throw fakeFirestore.failWith
      return snapshot(ref)
    },
    updateDoc: async (ref: Ref, patch: Doc) => {
      if (fakeFirestore.failWith) throw fakeFirestore.failWith
      docs.set(ref.path, { ...docs.get(ref.path), ...patch })
    },
    runTransaction: async (_db: unknown, body: (tx: unknown) => Promise<unknown>) => {
      if (fakeFirestore.failWith) throw fakeFirestore.failWith
      return body({
        get: async (ref: Ref) => snapshot(ref),
        set: (ref: Ref, data: Doc) => void docs.set(ref.path, data),
      })
    },
  },
}
