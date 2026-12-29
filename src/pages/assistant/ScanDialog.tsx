import { QrCode } from 'lucide-react'
import { useEffect, useState } from 'react'
import { StatusBadge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Modal } from '@/components/Modal'
import { Details } from '@/components/Panel'
import type { ScanStatus } from '@/data/types'
import { cx } from '@/lib/cx'
import { expiryStatus, formatDate } from '@/lib/dates'
import { childName, medicationFor } from '@/state/selectors'
import { useDemo } from '@/state/store'

interface Props {
  childId: string
  onScanned: (scan: ScanStatus) => void
  onClose: () => void
}

/** Simulated QR scan. No camera is used: the "scan" reads the mock medication register. */
export function ScanDialog({ childId, onScanned, onClose }: Props) {
  const state = useDemo()
  const medication = medicationFor(state, childId)
  const [stage, setStage] = useState<'ready' | 'scanning' | ScanStatus>('ready')

  useEffect(() => {
    if (stage !== 'scanning') return
    const timer = setTimeout(() => setStage('matched'), 700)
    return () => clearTimeout(timer)
  }, [stage])

  const done = stage === 'matched' || stage === 'missing'

  return (
    <Modal title={`Scan for ${childName(state, childId)}`} onClose={onClose}>
      <div className="grid place-items-center rounded-xl bg-navy-950 py-8">
        <div className={cx('grid size-36 place-items-center rounded-2xl border-4', stage === 'matched' ? 'border-chart-pass' : stage === 'missing' ? 'border-chart-fail' : 'border-white/70')}>
          <QrCode className={cx('size-20', stage === 'missing' ? 'text-white/20' : 'text-white', stage === 'scanning' && 'animate-pulse')} strokeWidth={1.25} aria-hidden="true" />
        </div>
        <p className="mt-4 text-sm text-navy-100">Simulated camera</p>
      </div>
      <div aria-live="polite" className="mt-5">
        {stage === 'matched' && medication && (
          <Details
            items={[
              ['Tag matched', medication.tagId],
              ['Medication', medication.name],
              ['Expiry', formatDate(medication.expiresOn)],
              ['Status', <StatusBadge status={expiryStatus(medication.expiresOn, state.today)} />],
            ]}
          />
        )}
        {stage === 'missing' && <p className="font-medium text-fail">No tag found. The readiness check will show this as medication tag missing (R12).</p>}
        {stage === 'scanning' && <p className="text-center text-ink-soft">Reading tag…</p>}
      </div>
      <div className="mt-5 space-y-3">
        {done ? (
          <Button size="lg" className="w-full" onClick={() => onScanned(stage)}>Done</Button>
        ) : (
          <>
            {medication && <Button size="lg" className="w-full" disabled={stage === 'scanning'} onClick={() => setStage('scanning')}>Scan tag {medication.tagId}</Button>}
            <Button size="lg" variant="secondary" className="w-full" disabled={stage === 'scanning'} onClick={() => setStage('missing')}>No tag on the bag</Button>
          </>
        )}
      </div>
    </Modal>
  )
}
