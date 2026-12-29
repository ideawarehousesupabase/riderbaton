import { useState, type FormEvent } from 'react'
import { Button } from '@/components/Button'
import { Input, Select } from '@/components/Field'
import { Modal, ModalActions } from '@/components/Modal'
import { useToast } from '@/components/Toast'
import { DEMO_OPERATOR_ID } from '@/data/organisations'
import type { Assistant } from '@/data/types'
import { isEmail } from '@/lib/validation'
import { dispatch } from '@/state/store'

const blank: Assistant = {
  id: '', name: '', operatorId: DEMO_OPERATOR_ID, employeeRef: '', phone: '', email: '', status: 'Active', training: [],
}

export function AssistantForm({ assistant = blank, onClose }: { assistant?: Assistant; onClose: () => void }) {
  const toast = useToast()
  const [draft, setDraft] = useState(assistant)
  const [tried, setTried] = useState(false)

  const errors = {
    name: draft.name.trim() ? undefined : 'Enter a name',
    employeeRef: draft.employeeRef.trim() ? undefined : 'Enter an employee reference',
    phone: /^[\d\s+()]{10,}$/.test(draft.phone.trim()) ? undefined : 'Enter a phone number',
    email: isEmail(draft.email) ? undefined : 'Enter an email address',
  }
  const field = (name: keyof typeof errors) => ({
    value: draft[name],
    error: tried ? errors[name] : undefined,
    onChange: (event: { target: { value: string } }) => setDraft({ ...draft, [name]: event.target.value }),
  })

  const save = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    dispatch({ type: 'assistant/save', assistant: { ...draft, name: draft.name.trim() } })
    toast(assistant.id ? 'Assistant updated' : 'Assistant added')
    onClose()
  }

  return (
    <Modal title={assistant.id ? `Edit ${assistant.name}` : 'Add an assistant'} onClose={onClose}>
      <form onSubmit={save} noValidate className="space-y-5">
        <Input label="Full name" {...field('name')} />
        <Input label="Employee reference" {...field('employeeRef')} />
        <Input label="Phone" type="tel" {...field('phone')} />
        <Input label="Email" type="email" {...field('email')} />
        <Select label="Status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Assistant['status'] })}>
          <option>Active</option>
          <option>Inactive</option>
        </Select>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save assistant</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
