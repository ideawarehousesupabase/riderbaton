import { CheckCircle2 } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const ToastContext = createContext<(message: string) => void>(() => {})

export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; key: number } | null>(null)
  const show = useCallback((message: string) => setToast({ message, key: Date.now() }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4">
        {toast && (
          <div key={toast.key} className="flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
            <CheckCircle2 className="size-4 text-baton-400" aria-hidden="true" />
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext>
  )
}
