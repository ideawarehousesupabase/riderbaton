import { Pencil, Trash2 } from 'lucide-react'

const button = 'grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-navy-100 hover:text-navy-900'

export const RowActions = ({ name, onEdit, onDelete }: { name: string; onEdit: () => void; onDelete: () => void }) => (
  <span className="-my-1.5 flex justify-end">
    <button type="button" className={button} aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil className="size-4" /></button>
    <button type="button" className={button} aria-label={`Delete ${name}`} title="Delete" onClick={onDelete}><Trash2 className="size-4" /></button>
  </span>
)
