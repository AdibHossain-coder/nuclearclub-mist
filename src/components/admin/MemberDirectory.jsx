import { useEffect, useMemo, useState } from 'react'
import { Check, Pencil, RotateCcw, Search, Trash2, UserX, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { isTeacher, memberTypeLabel } from '@/lib/people'
import { BUCKETS, removeMemberPhoto, removeUserFolder } from '@/lib/storage'
import { LABELS, formatDate } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import AdminPage from '@/components/admin/AdminPage'
import { Table, Td, Th } from '@/components/admin/Table'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Field, Input, Textarea } from '@/components/ui/Input'
import MemberAvatar from '@/components/ui/MemberAvatar'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const TONE = { pending: 'fuel', approved: 'ok', rejected: 'danger', suspended: 'neutral' }
const COLUMNS = 'id,full_name,email,member_type,student_id,department,batch,designation,photo_path,about,role,status,review_note,reviewed_at,created_at'
const SHOW = 100

const incomplete = (m) => (m.student_id ?? '').startsWith('NO-ID-') || !m.photo_path
// the detail fields an admin can edit depend on who the person is
const fieldsFor = (m) => isTeacher(m)
  ? [['full_name', 'Full name'], ['designation', 'Designation'], ['department', 'Department']]
  : [['full_name', 'Full name'], ['student_id', 'Student ID'], ['department', 'Department'], ['batch', 'Batch']]

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium">{children || '—'}</dd>
    </div>
  )
}

/** One person: photo, details, and every action that makes sense for their status. */
function ReviewDialog({ member, onChanged, onClose }) {
  const photo = usePhotoUrl(member.photo_path)
  const [mode, setMode] = useState('idle') // idle | rejecting | suspending | editing | deleting
  const [note, setNote] = useState('')
  const [form, setForm] = useState(Object.fromEntries(fieldsFor(member).map(([k]) => [k, member[k] ?? ''])))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(fn) {
    setBusy(true)
    setError('')
    const err = await fn()
    setBusy(false)
    if (err) {
      setError(err.code === '23505' ? 'That student ID is already registered to someone else.' : 'That did not work. Check your connection and try again.')
      return
    }
    onChanged()
    onClose()
  }

  const setStatus = (status, review_note = null) => () =>
    supabase.from('profiles').update({ status, review_note }).eq('id', member.id).then((r) => r.error)

  const saveDetails = () => {
    const values = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    if (Object.values(values).some((v) => !v) || values.full_name.length < 2) {
      setError(isTeacher(member) ? 'Name, designation and department cannot be empty.' : 'Name, student ID, department and batch cannot be empty.')
      return Promise.resolve()
    }
    return run(() => supabase.from('profiles').update(values).eq('id', member.id).then((r) => r.error))
  }

  const remove = () =>
    run(async () => {
      const { error: err } = await supabase.rpc('admin_delete_member', { p_user_id: member.id })
      if (!err) {
        // The database cannot delete stored files itself; clean them up through the Storage API.
        try { await removeMemberPhoto(member.photo_path) } catch { /* an orphaned file is harmless */ }
        try { await removeUserFolder(BUCKETS.covers, member.id) } catch { /* same */ }
      }
      return err
    })

  const { status } = member
  // Ask Supabase Auth directly whether this email is confirmed; fall back to the copy on the profile.
  const [confirmedAt, setConfirmedAt] = useState(member.email_confirmed_at ?? null)
  const [checked, setChecked] = useState(false)
  const [checkFailed, setCheckFailed] = useState(false)
  useEffect(() => {
    let live = true
    supabase.rpc('admin_email_confirmed', { p_user_id: member.id }).then(({ data, error: rpcError }) => {
      if (!live) return
      if (rpcError) setCheckFailed(true)
      else setConfirmedAt(data ?? null)
      setChecked(true)
    })
    return () => { live = false }
  }, [member.id])
  const verified = Boolean(confirmedAt)
  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-[11rem_1fr]">
        {photo ? (
          <img src={photo} alt={`Photo submitted by ${member.full_name}`} className="aspect-square w-44 rounded-md border border-line object-cover" />
        ) : (
          <div className="grid aspect-square w-44 place-items-center rounded-md border border-dashed border-navy-300 bg-navy-100/50 px-3 text-center text-sm text-muted">
            {member.photo_path ? 'Loading photo…' : 'No photo provided'}
          </div>
        )}
        <div>
          <p className="flex flex-wrap items-center gap-2">
            <Badge tone={TONE[status]}>{LABELS.member[status]}</Badge>
            {checked || verified ? <Badge tone={verified ? 'ok' : 'danger'}>{verified ? 'Email verified' : checkFailed ? 'Email status unknown' : 'Email not verified'}</Badge> : <Badge>Checking email…</Badge>}
            {incomplete(member) && <Badge tone="danger">Incomplete application</Badge>}
          </p>
          <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <Detail label="Full name">{member.full_name}</Detail>
            <Detail label="Applying as">{memberTypeLabel(member)}</Detail>
            {isTeacher(member) ? (
              <Detail label="Designation">{member.designation}</Detail>
            ) : (
              <Detail label="Student ID">{member.student_id}</Detail>
            )}
            <Detail label="Department">{member.department}</Detail>
            {!isTeacher(member) && <Detail label="Batch">{member.batch}</Detail>}
            <Detail label="Email">{member.email}</Detail>
            <Detail label="Applied">{formatDate(member.created_at)}</Detail>
          </dl>
          {member.about && <p className="mt-4 whitespace-pre-line rounded-md bg-navy-100/50 p-3 text-sm">{member.about}</p>}
          {member.review_note && status !== 'approved' && (
            <p className="mt-4 text-sm text-muted">Note on file: {member.review_note}</p>
          )}
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        {error && <div className="mb-4"><FormAlert>{error}</FormAlert></div>}

        {mode === 'idle' && !verified && (status === 'pending' || status === 'rejected') && (
          <p className="mb-4 text-sm text-danger-700">
            {checkFailed
              ? 'Could not ask Supabase whether this email is confirmed. The latest SQL patch (patch-email-verify-v2.sql) is probably not installed yet.'
              : `Approval is locked until this person confirms their email address. A confirmation link was sent to ${member.email}; if the address is fake they will never receive it, so you can reject or delete the request.`}
          </p>
        )}

        {mode === 'idle' && (
          <div className="flex flex-wrap gap-2">
            {(status === 'pending' || status === 'rejected') && (
              <Button onClick={() => run(setStatus('approved'))} disabled={busy || !verified}><Check className="size-4" aria-hidden="true" />{status === 'rejected' ? 'Approve after all' : 'Approve membership'}</Button>
            )}
            {status === 'pending' && (
              <Button variant="outline" onClick={() => setMode('rejecting')} disabled={busy}><X className="size-4" aria-hidden="true" />Reject</Button>
            )}
            {status === 'suspended' && (
              <Button onClick={() => run(setStatus('approved'))} disabled={busy}><RotateCcw className="size-4" aria-hidden="true" />Reinstate</Button>
            )}
            {status === 'approved' && (
              <>
                <Button variant="outline" onClick={() => setMode('editing')} disabled={busy}><Pencil className="size-4" aria-hidden="true" />Edit details</Button>
                <Button variant="outline" onClick={() => setMode('suspending')} disabled={busy}><UserX className="size-4" aria-hidden="true" />Suspend</Button>
              </>
            )}
            <Button variant="ghost" className="ml-auto text-danger-700" onClick={() => setMode('deleting')} disabled={busy}>
              <Trash2 className="size-4" aria-hidden="true" />Delete
            </Button>
          </div>
        )}

        {(mode === 'rejecting' || mode === 'suspending') && (
          <div className="grid gap-3">
            <label htmlFor="note" className="text-sm font-medium">
              {mode === 'rejecting' ? 'Reason (optional, kept for your records)' : 'Reason for suspending (optional)'}
            </label>
            <Textarea id="note" autoFocus className="min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex gap-2">
              <Button variant="danger" onClick={() => run(setStatus(mode === 'rejecting' ? 'rejected' : 'suspended', note.trim() || null))} disabled={busy}>
                {busy ? 'Saving…' : mode === 'rejecting' ? 'Reject application' : 'Suspend member'}
              </Button>
              <Button variant="ghost" onClick={() => setMode('idle')} disabled={busy}>Cancel</Button>
            </div>
          </div>
        )}

        {mode === 'editing' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {fieldsFor(member).map(([k, label]) => (
              <Field key={k} label={label}>{(p) => <Input {...p} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />}</Field>
            ))}
            <div className="flex gap-2 sm:col-span-2">
              <Button onClick={saveDetails} disabled={busy}>{busy ? 'Saving…' : 'Save details'}</Button>
              <Button variant="ghost" onClick={() => setMode('idle')} disabled={busy}>Cancel</Button>
            </div>
          </div>
        )}

        {mode === 'deleting' && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-danger-700">
              Delete {member.full_name}'s account permanently? Their articles, comments and reactions are deleted too.
            </p>
            <Button variant="danger" size="sm" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete permanently'}</Button>
            <Button variant="ghost" size="sm" onClick={() => setMode('idle')} disabled={busy}>Keep</Button>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * List of non-admin accounts in the given statuses, with a review dialog.
 *   statuses: [{ value, label }]   the filter chips (first one is shown first)
 */
export default function MemberDirectory({ title, description, statuses, emptyTitle, emptyText }) {
  const [filter, setFilter] = useState(statuses[0].value)
  const [text, setText] = useState('')
  const [limit, setLimit] = useState(SHOW)
  const [open, setOpen] = useState(null)

  const query = useQuery(() =>
    supabase.from('profiles').select(COLUMNS).eq('role', 'member').in('status', statuses.map((s) => s.value)).order('created_at', { ascending: false }).limit(2000),
  )

  const rows = useMemo(() => query.data ?? [], [query.data])
  const counts = useMemo(() => {
    const c = {}
    statuses.forEach((s) => { c[s.value] = rows.filter((r) => r.status === s.value).length })
    return c
  }, [rows, statuses])
  const shown = useMemo(() => {
    const needle = text.trim().toLowerCase()
    return rows.filter((r) => r.status === filter && (!needle || [r.full_name, r.email, r.student_id, r.designation, r.department, r.batch].some((v) => v?.toLowerCase().includes(needle))))
  }, [rows, filter, text])

  return (
    <AdminPage title={title} description={description}>
      <div aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeleton className="h-64" />}
          empty={<EmptyState title={emptyTitle}>{emptyText}</EmptyState>}
        >
          {() => (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <FilterChips
                  label="Filter by status"
                  value={filter}
                  onChange={(v) => { setFilter(v); setLimit(SHOW) }}
                  options={statuses.map((s) => ({ ...s, count: counts[s.value] }))}
                />
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <Input type="search" aria-label="Search people" placeholder="Search name, ID, email…" className="pl-10" value={text} onChange={(e) => { setText(e.target.value); setLimit(SHOW) }} />
                </div>
              </div>

              {shown.length === 0 ? (
                <EmptyState className="mt-6" title={text ? 'No one matches that search' : 'Nobody here right now'} />
              ) : (
                <div className="mt-5">
                  <Table caption={title}>
                    <thead><tr><Th>Person</Th><Th>ID / Designation</Th><Th>Department · Batch</Th><Th>Applied</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
                    <tbody>
                      {shown.slice(0, limit).map((m) => (
                        <tr key={m.id}>
                          <Td className="last-of-type:text-left">
                            <span className="flex items-center gap-3">
                              <MemberAvatar path={m.photo_path} name={m.full_name} className="size-11" />
                              <span>
                                <span className="font-medium">{m.full_name}</span>
                                <span className="block text-muted">{m.email}</span>
                                {incomplete(m) && <Badge tone="danger" className="mt-1">Incomplete</Badge>}
                              </span>
                            </span>
                          </Td>
                          <Td className="whitespace-nowrap last-of-type:text-left">{isTeacher(m) ? m.designation : m.student_id}</Td>
                          <Td className="last-of-type:text-left">{m.department}<span className="block text-muted">{isTeacher(m) ? 'Teacher / RA' : `Batch ${m.batch}`}</span></Td>
                          <Td className="whitespace-nowrap text-muted last-of-type:text-left">{formatDate(m.created_at)}</Td>
                          <Td>
                            <Button size="sm" variant={m.status === 'pending' ? 'primary' : 'outline'} onClick={() => setOpen(m)} aria-label={`Review ${m.full_name}`}>
                              {m.status === 'pending' ? 'Review' : 'Open'}
                            </Button>
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                  {shown.length > limit && (
                    <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted">
                      Showing {limit} of {shown.length}
                      <Button size="sm" variant="outline" onClick={() => setLimit((l) => l + SHOW)}>Show more</Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </QueryBoundary>
      </div>

      <Modal open={Boolean(open)} wide title={open ? open.full_name : ''} onClose={() => setOpen(null)}>
        {open && <ReviewDialog key={open.id} member={open} onChanged={query.refetch} onClose={() => setOpen(null)} />}
      </Modal>
    </AdminPage>
  )
}
