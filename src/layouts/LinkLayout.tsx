import { Link2Off, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/Button'
import { Logo } from '@/components/Logo'

export const LinkLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-dvh flex-col bg-canvas">
    <header className="border-b border-line bg-white px-4 py-3"><div className="mx-auto max-w-lg"><Logo /></div></header>
    <main className="mx-auto w-full max-w-lg flex-1 px-4 py-8">{children}</main>
    <footer className="px-4 py-5 text-center text-sm text-ink-soft">Prototype with fictional data. This secure link is simulated.</footer>
  </div>
)

export const InvalidLink = () => (
  <LinkLayout>
    <div className="rounded-xl border border-line bg-white p-6 text-center">
      <Link2Off className="mx-auto size-10 text-ink-soft" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-semibold text-navy-900">This link is not valid</h1>
      <p className="mt-2 text-ink-soft">It may have expired or been typed incorrectly. Ask the sender for a new link.</p>
    </div>
  </LinkLayout>
)

interface VerifiedProps {
  children: ReactNode
  onContinue: () => void
}

/** First screen of every secure link: says what the link is for before showing any child's details. */
export const LinkVerified = ({ children, onContinue }: VerifiedProps) => (
  <LinkLayout>
    <div className="rounded-xl border border-line bg-white p-6">
      <ShieldCheck className="size-10 text-teal-600" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-semibold text-navy-900">Secure link verified</h1>
      <div className="mt-2 space-y-2 text-ink-soft">{children}</div>
      <Button size="lg" className="mt-6 w-full" onClick={onContinue}>Continue</Button>
    </div>
  </LinkLayout>
)
