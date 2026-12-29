import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { EmptyState } from './Panel'

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  /** Keeps long text readable by giving it more room. */
  wide?: boolean
  align?: 'right'
}

interface DataTableProps<T> {
  caption: string
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  empty?: string
}

export function DataTable<T>({ caption, columns, rows, rowKey, empty = 'No records match these filters' }: DataTableProps<T>) {
  if (!rows.length) return <EmptyState title={empty} />
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-y border-line bg-navy-50 text-ink-soft">
            {columns.map((c) => (
              <th key={c.header} scope="col" className={cx('px-3 py-2.5 font-medium whitespace-nowrap first:pl-5 last:pr-5', c.align === 'right' && 'text-right')}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="align-top hover:bg-navy-50/60">
              {columns.map((c) => (
                <td key={c.header} className={cx('px-3 py-3 first:pl-5 last:pr-5', c.wide && 'min-w-56', c.align === 'right' && 'text-right tabular-nums')}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One row of search and filters above a table. */
export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-end gap-3 px-5 py-4">{children}</div>
)

export const SearchBox = ({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) => (
  <div className="relative min-w-56 flex-1 sm:max-w-xs">
    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-10 w-full rounded-lg border border-navy-200 bg-white py-2 pr-3 pl-9 text-sm placeholder:text-ink-soft"
    />
  </div>
)

interface FilterProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: (string | { value: string; label: string })[]
}

export const Filter = ({ label, value, onChange, options }: FilterProps) => (
  <label className="flex items-center gap-2 text-sm text-ink-soft">
    {label}
    <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-10 rounded-lg border border-navy-200 bg-white px-3 text-sm text-ink">
      <option value="">All</option>
      {options.map((option) => {
        const { value: v, label: l } = typeof option === 'string' ? { value: option, label: option } : option
        return <option key={v} value={v}>{l}</option>
      })}
    </select>
  </label>
)

export const TextLink = 'font-medium text-teal-700 underline-offset-2 hover:underline'
