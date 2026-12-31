import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { Table, Td, Th } from '@/components/admin/Table'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Input'
import MemberAvatar from '@/components/ui/MemberAvatar'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const RESULT = {
  promoted: (e) => `${e} is now an admin.`,
  invited: (e) => `${e} has no account yet. They become an admin automatically when they register with this email.`,
  already: (e) => `${e} is already an admin.`,
}

export default function Admins() {
  const { isSuperAdmin, user } = useAuth()
  const query = useQuery(async () => {
    const [admins, invites] = await Promise.all([
      supabase.from('profiles').select('id,full_name,email,member_type,department,batch,designation,photo_path,is_super_admin,created_at').eq('role', 'admin').order('is_super_admin', { ascending: false }).order('created_at'),
      supabase.from('admin_invites').select('email,created_at').order('created_at', { ascending: false }),
    ])
    const error = admins.error ?? invites.error ?? null
    return { error, data: error ? null : { admins: admins.data, invites: invites.data } }
  })

  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [toRemove, setToRemove] = useState(null)
  const [removeError, setRemoveError] = useState('')

  async function add(e) {
    e.preventDefault()
    setBusy(true)
    setResult(null)
    const { data, error } = await supabase.rpc('add_admin', { p_email: email })
    setBusy(false)
    if (error) return setResult({ tone: 'danger', message: /valid email/i.test(error.message) ? 'Enter a valid email address.' : 'Could not add that admin. Please try again.' })
    setResult({ tone: 'ok', message: RESULT[data]?.(email.trim()) ?? 'Done.' })
    setEmail('')
    query.refetch()
    return undefined
  }

  async function remove() {
    setBusy(true)
    setRemoveError('')
    const { error } = toRemove.type === 'invite'
      ? await supabase.rpc('cancel_admin_invite', { p_email: toRemove.email })
      : await supabase.rpc('remove_admin', { p_user_id: toRemove.id })
    setBusy(false)
    if (error) return setRemoveError('That did not work. Please try again.')
    setToRemove(null)
    query.refetch()
    return undefined
  }

  return (
    <AdminPage title="Admins" description="Admins review membership requests and manage the site's content. Only the super admin can add or remove admins.">
      {isSuperAdmin ? (
        <form onSubmit={add} noValidate className="mb-10 rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-xl">Add an admin</h2>
          <p className="mt-1 text-sm text-muted">
            Enter their email. If they already have an account they become an admin straight away; if not, they become one
            automatically (without needing approval) when they register with that email.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <Field label="Email" className="w-full max-w-sm">
              {(p) => <Input {...p} type="email" autoComplete="off" placeholder="name@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setResult(null) }} />}
            </Field>
            <Button type="submit" disabled={busy || !email.trim()}><Plus className="size-4" aria-hidden="true" />{busy ? 'Adding…' : 'Add admin'}</Button>
          </div>
          {result && <div className="mt-4"><FormAlert tone={result.tone}>{result.message}</FormAlert></div>}
        </form>
      ) : (
        <div className="mb-8"><FormAlert tone="info">You can see the admins here. Only the super admin can add or remove them.</FormAlert></div>
      )}

      <QueryBoundary query={query} skeleton={<Skeleton className="h-48" />}>
        {({ admins, invites }) => (
          <>
            <Table caption="Admins">
              <thead><tr><Th>Admin</Th><Th>Role</Th><Th>Department · Batch</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id}>
                    <Td className="last-of-type:text-left">
                      <span className="flex items-center gap-3">
                        <MemberAvatar path={a.photo_path} name={a.full_name} className="size-11" />
                        <span><span className="font-medium">{a.full_name}{a.id === user?.id && <span className="text-muted"> (you)</span>}</span><span className="block text-muted">{a.email}</span></span>
                      </span>
                    </Td>
                    <Td className="last-of-type:text-left">{a.is_super_admin ? <Badge tone="dark">Super admin</Badge> : <Badge tone="glow">Admin</Badge>}</Td>
                    <Td className="last-of-type:text-left">{a.department}<span className="block text-muted">{a.member_type === 'teacher' ? a.designation : `Batch ${a.batch}`}</span></Td>
                    <Td>
                      {isSuperAdmin && !a.is_super_admin && (
                        <Button size="sm" variant="ghost" onClick={() => { setRemoveError(''); setToRemove({ type: 'admin', id: a.id, name: a.full_name }) }} aria-label={`Remove admin access from ${a.full_name}`}>
                          <Trash2 className="size-4" aria-hidden="true" />Remove access
                        </Button>
                      )}
                      {a.is_super_admin && <span className="text-sm text-muted">Cannot be removed</span>}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {invites.length > 0 && (
              <>
                <h2 className="mt-10 text-xl">Invited, not registered yet</h2>
                <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
                  {invites.map((i) => (
                    <li key={i.email} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <span><span className="font-medium">{i.email}</span> <span className="text-muted">· invited {formatDate(i.created_at)}</span></span>
                      {isSuperAdmin && (
                        <Button size="sm" variant="ghost" onClick={() => { setRemoveError(''); setToRemove({ type: 'invite', email: i.email, name: i.email }) }} aria-label={`Cancel invite for ${i.email}`}>Cancel invite</Button>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </QueryBoundary>

      <Modal open={Boolean(toRemove)} title={toRemove?.type === 'invite' ? 'Cancel this invite?' : 'Remove admin access?'} onClose={() => !busy && setToRemove(null)}>
        <p className="text-muted">
          {toRemove?.type === 'invite'
            ? <>The invite for <strong className="text-navy-900">{toRemove?.name}</strong> will be cancelled.</>
            : <><strong className="text-navy-900">{toRemove?.name}</strong> stays a member but loses admin access.</>}
        </p>
        {removeError && <p role="alert" className="mt-3 text-sm text-danger-700">{removeError}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setToRemove(null)} disabled={busy}>Keep</Button>
          <Button variant="danger" onClick={remove} disabled={busy}>{busy ? 'Working…' : toRemove?.type === 'invite' ? 'Cancel invite' : 'Remove access'}</Button>
        </div>
      </Modal>
    </AdminPage>
  )
}
