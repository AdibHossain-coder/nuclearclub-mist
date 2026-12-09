import { useMemo, useState } from 'react'
import { Check, ExternalLink, Trash2, Undo2, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, pathFromPublicUrl, removeFile } from '@/lib/storage'
import { LABELS, formatDate, readingMinutes } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { Table, Td, Th } from '@/components/admin/Table'
import StatusBadge from '@/components/articles/StatusBadge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Textarea } from '@/components/ui/Input'
import Markdown from '@/components/ui/Markdown'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

/** Full article + author details + the moderation actions. */
function ReviewPanel({ id, onChanged, onClose }) {
  const query = useQuery(async () => {
    const { data: article, error } = await supabase.from('articles').select('*').eq('id', id).maybeSingle()
    if (error || !article) return { data: null, error }
    const { data: author } = await supabase
      .from('profiles')
      .select('full_name,email,student_id,batch,membership_number')
      .eq('id', article.author_id)
      .maybeSingle()
    return { data: { ...article, author }, error: null }
  }, [id])

  const [mode, setMode] = useState('idle') // idle | rejecting | deleting
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(fn) {
    setBusy(true)
    setError('')
    const err = await fn()
    setBusy(false)
    if (err) return setError('That did not work. Check your connection and try again.')
    onChanged()
    onClose()
    return undefined
  }

  const setStatus = (status, feedback) => () =>
    supabase.from('articles').update({ status, admin_feedback: feedback }).eq('id', id).then((r) => r.error)

  const remove = (a) => async () => {
    const { error: err } = await supabase.from('articles').delete().eq('id', id)
    if (!err) {
      try { await removeFile(BUCKETS.covers, pathFromPublicUrl(BUCKETS.covers, a.cover_image_url)) } catch { /* orphan is harmless */ }
    }
    return err
  }

  return (
    <QueryBoundary
      query={query}
      skeleton={<div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>}
      empty={<p className="text-muted">This article no longer exists.</p>}
    >
      {(a) => (
        <div>
          <div className="sticky top-0 z-10 -mx-5 -mt-5 mb-6 border-b border-line bg-white px-5 py-3">
            {mode === 'idle' && (
              <div className="flex flex-wrap items-center gap-2">
                {a.status !== 'approved' && (
                  <Button size="sm" onClick={() => run(setStatus('approved', null))} disabled={busy}>
                    <Check className="size-4" aria-hidden="true" />Approve and publish
                  </Button>
                )}
                {a.status === 'approved' && (
                  <Button size="sm" variant="outline" onClick={() => run(setStatus('pending', null))} disabled={busy}>
                    <Undo2 className="size-4" aria-hidden="true" />Unpublish (back to pending)
                  </Button>
                )}
                {a.status !== 'rejected' && (
                  <Button size="sm" variant="outline" onClick={() => setMode('rejecting')} disabled={busy}>
                    <X className="size-4" aria-hidden="true" />Request changes
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setMode('deleting')} disabled={busy} className="ml-auto text-danger-700">
                  <Trash2 className="size-4" aria-hidden="true" />Delete
                </Button>
                {a.status === 'approved' && (
                  <Button to={`/articles/${a.slug}`} size="sm" variant="ghost" target="_blank">
                    <ExternalLink className="size-4" aria-hidden="true" />View public page
                  </Button>
                )}
              </div>
            )}

            {mode === 'rejecting' && (
              <div className="grid gap-3">
                <label htmlFor="feedback" className="text-sm font-medium">Note to the author (optional, but it helps)</label>
                <Textarea id="feedback" autoFocus className="min-h-24" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should they fix before resubmitting?" />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => run(setStatus('rejected', note.trim() || null))} disabled={busy}>
                    {busy ? 'Sending…' : 'Send back to author'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setMode('idle')} disabled={busy}>Cancel</Button>
                </div>
              </div>
            )}

            {mode === 'deleting' && (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-medium text-danger-700">Delete this article permanently? Its reactions and comments go with it.</p>
                <Button size="sm" variant="danger" onClick={() => run(remove(a))} disabled={busy}>{busy ? 'Deleting…' : 'Delete permanently'}</Button>
                <Button size="sm" variant="ghost" onClick={() => setMode('idle')} disabled={busy}>Keep it</Button>
              </div>
            )}
            {error && <p role="alert" className="mt-2 text-sm text-danger-700">{error}</p>}
          </div>

          <div className="mb-6 grid gap-x-8 gap-y-2 rounded-md bg-navy-100/50 p-4 text-sm sm:grid-cols-2">
            <p><span className="text-muted">Author: </span><strong>{a.author_name}</strong></p>
            <p><span className="text-muted">Batch: </span>{a.author?.batch ?? '—'} · <span className="text-muted">Student ID: </span>{a.author?.student_id ?? '—'}</p>
            <p><span className="text-muted">Email: </span>{a.author?.email ?? '—'}</p>
            <p><span className="text-muted">Membership: </span><span className="font-mono">{a.author?.membership_number ?? '—'}</span></p>
            <p><span className="text-muted">Submitted: </span>{formatDate(a.created_at)} · {readingMinutes(a.body_md)} min read</p>
            <p className="flex items-center gap-2"><span className="text-muted">Status: </span><StatusBadge status={a.status} /></p>
            {a.status === 'rejected' && a.admin_feedback && (
              <p className="sm:col-span-2"><span className="text-muted">Last note sent: </span>{a.admin_feedback}</p>
            )}
          </div>

          <p className="text-sm text-glow-700">{LABELS.article[a.category] ?? 'Article'}{a.tags?.length > 0 && ` · ${a.tags.map((t) => `#${t}`).join(' ')}`}</p>
          <h3 className="mt-2 font-serif text-3xl font-semibold">{a.title}</h3>
          {a.excerpt && <p className="mt-3 font-serif text-lg text-muted">{a.excerpt}</p>}
          {a.cover_image_url && <img src={a.cover_image_url} alt="" className="mt-6 max-h-80 w-full rounded-lg object-cover" />}
          <Markdown className="mt-8">{a.body_md}</Markdown>
        </div>
      )}
    </QueryBoundary>
  )
}

export default function ModerationQueue() {
  const [filter, setFilter] = useState('pending')
  const [reviewing, setReviewing] = useState(null)
  const query = useQuery(() =>
    supabase
      .from('articles')
      .select('id,title,author_name,category,status,created_at,updated_at')
      .order('updated_at', { ascending: false })
      .limit(500),
  )

  const rows = useMemo(() => query.data ?? [], [query.data])
  const counts = useMemo(() => {
    const c = { pending: 0, rejected: 0, approved: 0, all: rows.length }
    rows.forEach((r) => { c[r.status] += 1 })
    return c
  }, [rows])
  const shown = rows.filter((r) => filter === 'all' || r.status === filter)

  return (
    <AdminPage title="Article moderation" description="Review what members submit. Only approved articles appear on the public Articles page.">
      <QueryBoundary
        query={query}
        skeleton={<Skeleton className="h-64" />}
        empty={<EmptyState title="No articles have been submitted yet">When members submit articles they will queue up here.</EmptyState>}
      >
        {() => (
          <>
            <FilterChips
              label="Filter by status"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'pending', label: 'Waiting for review', count: counts.pending },
                { value: 'rejected', label: 'Changes requested', count: counts.rejected },
                { value: 'approved', label: 'Published', count: counts.approved },
                { value: 'all', label: 'All', count: counts.all },
              ]}
            />
            {shown.length === 0 ? (
              <EmptyState className="mt-6" title={filter === 'pending' ? 'Nothing waiting for review' : 'No articles in this view'}>
                {filter === 'pending' ? "You're all caught up." : 'Try another filter.'}
              </EmptyState>
            ) : (
              <div className="mt-6">
                <Table caption="Submitted articles">
                  <thead>
                    <tr><Th>Article</Th><Th>Author</Th><Th>Status</Th><Th>Updated</Th><Th><span className="sr-only">Actions</span></Th></tr>
                  </thead>
                  <tbody>
                    {shown.map((a) => (
                      <tr key={a.id}>
                        <Td className="max-w-xs">
                          <p className="font-medium">{a.title}</p>
                          <p className="text-muted">{LABELS.article[a.category] ?? 'Article'}</p>
                        </Td>
                        <Td>{a.author_name}</Td>
                        <Td><StatusBadge status={a.status} /></Td>
                        <Td className="whitespace-nowrap text-muted">{formatDate(a.updated_at)}</Td>
                        <Td>
                          <Button size="sm" variant={a.status === 'pending' ? 'primary' : 'outline'} onClick={() => setReviewing(a.id)} aria-label={`Review ${a.title}`}>
                            Review
                          </Button>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </>
        )}
      </QueryBoundary>

      <Modal open={Boolean(reviewing)} wide title="Review article" onClose={() => setReviewing(null)}>
        {reviewing && <ReviewPanel id={reviewing} onChanged={query.refetch} onClose={() => setReviewing(null)} />}
      </Modal>
    </AdminPage>
  )
}
