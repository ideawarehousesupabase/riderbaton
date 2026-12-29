import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'

const control = (error?: string) =>
  cx(
    'w-full min-h-11 rounded-lg border bg-white px-3 py-2 text-base text-ink sm:text-sm',
    'placeholder:text-ink-soft/70 disabled:bg-navy-50 disabled:text-ink-soft',
    error ? 'border-fail' : 'border-navy-200',
  )

interface FieldProps {
  label: string
  error?: string
  hint?: string
}

function Wrapper({ id, label, error, hint, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p id={`${id}-note`} className="mt-1.5 text-sm text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-fail">{error}</p>}
    </div>
  )
}

const describe = (id: string, { error, hint }: FieldProps) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
})

export function Input({ label, error, hint, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <input id={id} className={control(error)} {...describe(id, { label, error, hint })} {...props} />
    </Wrapper>
  )
}

export function Textarea({ label, error, hint, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <textarea id={id} rows={3} className={control(error)} {...describe(id, { label, error, hint })} {...props} />
    </Wrapper>
  )
}

export function Select({ label, error, hint, children, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint}>
      <select id={id} className={control(error)} {...describe(id, { label, error, hint })} {...props}>
        {children}
      </select>
    </Wrapper>
  )
}

export const Checkbox = ({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-navy-200 bg-white p-3 text-sm">
    <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-teal-600" {...props} />
    <span>{label}</span>
  </label>
)
