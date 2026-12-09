import { useMemo, useState } from 'react'
import { Pencil, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { Table, Td, Th } from '@/components/admin/Table'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import { Field, Input, Select } from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const SHOW = 100
const ROLE_LABEL = { member: 'Member', admin: 'Admin', public: 'Suspended' }
const ROLE_TONE = { member: 'neutral', admin: 'dark', public: 'danger' }

function EditMember({ member, isSelf, onSaved, onClose }) {
  const [form, setForm] = useState({
    full_name: member.full_name,
    student_id: member.student_id,
    batch: member.batch,
    role: member.role,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function save(e) {
    e.preventDefault()
    if (form.full_name.trim().length < 2 || !form.student_id.trim() || !form.batch.trim()) {
      return setError('Name, student ID and batch cannot be empty.')
    }
    setBusy(true)
    setError('')
    const { error: err } = await supabase
      .from('profiles')
      .update({
        full_name: form.full_name.trim(),
        student_id: form.student_id.trim(),
        batch: form.batch.trim(),
        ...(isSelf ? {} : { role: form.role }),
      })
      .eq('id', member.id)
    setBusy(false)
    if (err) return setError('Could not save the changes. Please try again.')
    onSaved()
    onClose()
    return undefined
  }

  return (
    <form onSubmit={save} className="grid gap-4" noValidate>
      <p className="text-sm text-muted">
        <span className="font-mono">{member.membership_number}</span> · {member.email}
      </p>
      <FormAlert>{error}</FormAlert>
      <Field label="Full name">{(p) => <Input {...p} value={form.full_name} onChange={set('full_name')} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Student ID">{(p) => <Input {...p} value={form.student_id} onChange={set('student_id')} />}</Field>
        <Field label="Batch">{(p) => <Input {...p} value={form.batch} onChange={set('batch')} />}</Field>
      </div>
      <Field
        label="Access"
        hint={isSelf ? 'You cannot change your own access.' : 'Suspended keeps the account but removes member access (resources, writing, reacting, commenting).'}
      >
        {(p) => (
          <Select {...p} value={form.role} onChange={set('role')} disabled={isSelf}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
            <option value="public">Suspended</option>
          </Select>
        )}
      </Field>
      {form.role === 'admin' && member.role !== 'admin' && (
        <FormAlert>This gives {form.full_name || 'this person'} full admin access, including moderation and membership numbers.</FormAlert>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
      </div>
    </form>
  )
}

export default function Members() {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(SHOW)
  const [editing, setEditing] = useState(null)
  const query = useQuery(() =>
    supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(2000),
  )

  const rows = useMemo(() => query.data ?? [], [query.data])
  const filtered = useMemo(() => {
    const needle = text.trim().toLowerCase()
    if (!needle) return rows
    return rows.filter((m) => [m.full_name, m.email, m.student_id, m.membership_number, m.batch].some((v) => v?.toLowerCase().includes(needle)))
  }, [rows, text])

  return (
    <AdminPage
      title="Members"
      description="Everyone who has registered. Correct a name, student ID or batch, or change someone's access. To free up a membership number, use Membership numbers → Release."
    >
      <div aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeleton className="h-64" />}
          empty={<EmptyState title="Nobody has registered yet">Members appear here after they sign up with a membership number.</EmptyState>}
        >
          {() => (
            <>
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <Input type="search" aria-label="Search members" placeholder="Search name, email, student ID, batch" className="pl-10" value={text} onChange={(e) => { setText(e.target.value); setLimit(SHOW) }} />
              </div>
              <p className="mt-3 text-sm text-muted" aria-live="polite">{filtered.length} member{filtered.length === 1 ? '' : 's'}</p>

              {filtered.length === 0 ? (
                <EmptyState className="mt-4" title="No members match that search" />
              ) : (
                <div className="mt-3">
                  <Table caption="Registered members">
                    <thead><tr><Th>Member</Th><Th>Student ID</Th><Th>Batch</Th><Th>Number</Th><Th>Access</Th><Th>Joined</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
                    <tbody>
                      {filtered.slice(0, limit).map((m) => (
                        <tr key={m.id}>
                          <Td><span className="font-medium">{m.full_name}</span><span className="block text-muted">{m.email}</span></Td>
                          <Td>{m.student_id}</Td>
                          <Td>{m.batch}</Td>
                          <Td className="font-mono">{m.membership_number}</Td>
                          <Td><Badge tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</Badge></Td>
                          <Td className="whitespace-nowrap text-muted">{formatDate(m.created_at)}</Td>
                          <Td>
                            <Button size="sm" variant="outline" onClick={() => setEditing(m)} aria-label={`Edit ${m.full_name}`}>
                              <Pencil className="size-4" aria-hidden="true" />Edit
                            </Button>
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  {filtered.length > limit && (
                    <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted">
                      Showing {limit} of {filtered.length}
                      <Button size="sm" variant="outline" onClick={() => setLimit((l) => l + SHOW)}>Show more</Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </QueryBoundary>
      </div>

      <Modal open={Boolean(editing)} title={editing ? `Edit ${editing.full_name}` : ''} onClose={() => setEditing(null)}>
        {editing && <EditMember member={editing} isSelf={editing.id === user?.id} onSaved={query.refetch} onClose={() => setEditing(null)} />}
      </Modal>
    </AdminPage>
  )
}
