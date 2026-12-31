import { useMemo, useState } from 'react'
import { Check, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { FormAlert } from '@/components/auth/AuthCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Textarea } from '@/components/ui/Input'
import MemberAvatar from '@/components/ui/MemberAvatar'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const LABEL = { full_name: 'Full name', student_id: 'Student ID', department: 'Department', batch: 'Batch', designation: 'Designation' }
const TONE = { pending: 'fuel', approved: 'ok', rejected: 'danger' }
const WORD = { pending: 'Waiting', approved: 'Approved', rejected: 'Declined' }

function RequestCard({ req, onDone }) {
  const m = req.member
  const [declining, setDeclining] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function decide(approve) {
    setBusy(true)
    setError('')
    const { error: err } = await supabase.rpc('review_profile_change', { p_request_id: req.id, p_approve: approve, p_note: note.trim() || null })
    setBusy(false)
    if (err) {
      setError(/already registered|now used/i.test(err.message) ? 'That student ID now belongs to another member, so it cannot be approved.' : /already been handled/i.test(err.message) ? 'Someone else already handled this request.' : 'That did not work. Please try again.')
      if (/already been handled/i.test(err.message)) onDone()
      return
    }
    onDone()
  }

  return (
    <li className="rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <MemberAvatar path={m?.photo_path} name={m?.full_name} className="size-12" />
          <div>
            <p className="font-semibold">{m?.full_name ?? 'Unknown member'}</p>
            <p className="text-sm text-muted">{m?.email} · requested {formatDate(req.created_at)}</p>
          </div>
        </div>
        <Badge tone={TONE[req.status]}>{WORD[req.status]}</Badge>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[26rem] text-left text-sm">
          <thead><tr className="text-muted"><th className="pb-1.5 pr-4 font-medium">Field</th><th className="pb-1.5 pr-4 font-medium">Current</th><th className="pb-1.5 font-medium">Requested</th></tr></thead>
          <tbody>
            {Object.entries(req.changes).map(([k, v]) => (
              <tr key={k} className="border-t border-line">
                <td className="py-2 pr-4 text-muted">{LABEL[k] ?? k}</td>
                <td className="py-2 pr-4">{req.previous?.[k] ?? '—'}</td>
                <td className="py-2 font-semibold">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {req.status === 'pending' ? (
        <div className="mt-4">
          {error && <div className="mb-3"><FormAlert>{error}</FormAlert></div>}
          {declining ? (
            <div className="grid gap-3">
              <label htmlFor={`note-${req.id}`} className="text-sm font-medium">Reason shown to the member (optional)</label>
              <Textarea id={`note-${req.id}`} autoFocus className="min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="danger" size="sm" onClick={() => decide(false)} disabled={busy}>{busy ? 'Saving…' : 'Decline request'}</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeclining(false)} disabled={busy}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => decide(true)} disabled={busy}><Check className="size-4" aria-hidden="true" />{busy ? 'Applying…' : 'Approve change'}</Button>
              <Button size="sm" variant="outline" onClick={() => setDeclining(true)} disabled={busy}><X className="size-4" aria-hidden="true" />Decline</Button>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">
          Decided {formatDate(req.reviewed_at)}{req.review_note ? ` — “${req.review_note}”` : ''}
        </p>
      )}
    </li>
  )
}

export default function EditRequests() {
  const [filter, setFilter] = useState('pending')
  const query = useQuery(() =>
    supabase
      .from('profile_change_requests')
      .select('id,status,changes,previous,review_note,reviewed_at,created_at,member:profiles!user_id(full_name,email,photo_path)')
      .order('created_at', { ascending: false })
      .limit(500),
  )
  const rows = useMemo(() => query.data ?? [], [query.data])
  const pending = rows.filter((r) => r.status === 'pending')
  const shown = filter === 'pending' ? pending : rows.filter((r) => r.status !== 'pending')

  return (
    <AdminPage
      title="Edit requests"
      description="Approved members cannot change their name, student ID, department, batch or designation themselves. Their requests appear here, and the change only happens when you approve it."
    >
      <div aria-busy={query.loading}>
        <QueryBoundary
          query={query}
          skeleton={<Skeleton className="h-48" />}
          empty={<EmptyState title="No edit requests yet">When a member asks to change their details, it shows up here.</EmptyState>}
        >
          {() => (
            <>
              <FilterChips
                label="Filter requests"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'pending', label: 'Waiting', count: pending.length },
                  { value: 'decided', label: 'Decided', count: rows.length - pending.length },
                ]}
              />
              {shown.length === 0 ? (
                <EmptyState className="mt-6" title={filter === 'pending' ? 'Nothing waiting' : 'No decisions yet'}>
                  {filter === 'pending' ? "You're all caught up." : ''}
                </EmptyState>
              ) : (
                <ul className="mt-6 space-y-4">
                  {shown.map((r) => <RequestCard key={r.id} req={r} onDone={query.refetch} />)}
                </ul>
              )}
            </>
          )}
        </QueryBoundary>
      </div>
    </AdminPage>
  )
}
