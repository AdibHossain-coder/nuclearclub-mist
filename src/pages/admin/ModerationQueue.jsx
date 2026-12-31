import { useMemo, useState } from 'react'
import { Check, ExternalLink, Trash2, Undo2, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, pathFromPublicUrl, removeFile } from '@/lib/storage'
import { formatDate, readingMinutes } from '@/lib/format'
import { tagLabel } from '@/lib/tags'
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
import Badge from '@/components/ui/Badge'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

/** Full article + author details + the moderation actions. */
function ReviewPanel({ id, onChanged, onClose }) {
  const query = useQuery(async () => {
    const { data: article, error } = await supabase.from('articles').select('*').eq('id', id).maybeSingle()
    if (error || !article) return { data: null, error }
    const { data: author } = await supabase
      .from('profiles')
      .select('full_name,email,member_type,student_id,batch,designation,department')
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
          <div className="sticky top-0 z-10 -mx-5 -mt-5 mb-6 border-b border-line bg-surface px-5 py-3">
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
            {a.author?.member_type === 'teacher'
              ? <p><span className="text-muted">Designation: </span>{a.author?.designation ?? '—'}</p>
              : <p><span className="text-muted">Batch: </span>{a.author?.batch ?? '—'} · <span className="text-muted">Student ID: </span>{a.author?.student_id ?? '—'}</p>}
            <p><span className="text-muted">Email: </span>{a.author?.email ?? '—'}</p>
            <p><span className="text-muted">Department: </span>{a.author?.department ?? '—'}</p>
            <p><span className="text-muted">Submitted: </span>{formatDate(a.created_at)} · {readingMinutes(a.body_md)} min read</p>
            <p className="flex items-center gap-2"><span className="text-muted">Status: </span><StatusBadge status={a.status} /></p>
            {a.status === 'rejected' && a.admin_feedback && (
              <p className="sm:col-span-2"><span className="text-muted">Last note sent: </span>{a.admin_feedback}</p>
            )}
          </div>

          <p className="text-sm text-glow-700">{a.tags?.length > 0 ? a.tags.map(tagLabel).join(' · ') : 'No tags'}</p>
          <h3 className="mt-2 font-serif text-3xl font-semibold">{a.title}</h3>
          {a.excerpt && <p className="mt-3 font-serif text-lg text-muted">{a.excerpt}</p>}
          {a.cover_image_url && <img src={a.cover_image_url} alt="" className="mt-6 max-h-80 w-full rounded-lg object-cover" />}
          <Markdown className="mt-8">{a.body_md}</Markdown>
        </div>
      )}
    </QueryBoundary>
  )
}

/** Compare an author's edit of a PUBLISHED article with the live version, then approve or reject it. */
function RevisionPanel({ id, onChanged, onClose }) {
  const query = useQuery(async () => {
    const { data: rev, error } = await supabase.from('article_revisions').select('*').eq('id', id).maybeSingle()
    if (error || !rev) return { data: null, error }
    const { data: article } = await supabase.from('articles').select('*').eq('id', rev.article_id).maybeSingle()
    return { data: { rev, article }, error: null }
  }, [id])

  const [mode, setMode] = useState('idle') // idle | rejecting
  const [note, setNote] = useState('')
  const [view, setView] = useState('proposed') // proposed | current
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function decide(approve) {
    setBusy(true)
    setError('')
    const { data, error: err } = await supabase.rpc('review_article_revision', {
      p_revision_id: id, p_approve: approve, p_note: approve ? null : note.trim() || null,
    })
    setBusy(false)
    if (err) return setError(/already been handled/i.test(err.message) ? 'Someone else already handled this edit.' : 'That did not work. Check your connection and try again.')
    // the cover that is no longer used can now be deleted (the database cannot delete stored files itself)
    const unused = approve ? (data?.old_cover !== data?.new_cover ? data?.old_cover : null) : (data?.new_cover !== data?.old_cover ? data?.new_cover : null)
    if (unused) {
      try { await removeFile(BUCKETS.covers, pathFromPublicUrl(BUCKETS.covers, unused)) } catch { /* an orphaned file is harmless */ }
    }
    onChanged()
    onClose()
    return undefined
  }

  return (
    <QueryBoundary
      query={query}
      skeleton={<div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-64" /></div>}
      empty={<p className="text-muted">This edit request no longer exists.</p>}
    >
      {({ rev, article }) => {
        const pending = rev.status === 'pending'
        const tagsBefore = article?.tags ?? []
        const added = rev.tags.filter((t) => !tagsBefore.includes(t))
        const removed = tagsBefore.filter((t) => !rev.tags.includes(t))
        const changes = [
          article && article.title !== rev.title && ['Title', <><s className="text-muted">{article.title}</s><br />{rev.title}</>],
          article && (article.excerpt ?? '') !== (rev.excerpt ?? '') && ['Summary', <><s className="text-muted">{article.excerpt || '(none)'}</s><br />{rev.excerpt || '(none)'}</>],
          (added.length > 0 || removed.length > 0) && ['Tags', <>{added.map((t) => <Badge key={t} tone="ok" className="mr-1.5">+ {tagLabel(t)}</Badge>)}{removed.map((t) => <Badge key={t} tone="danger" className="mr-1.5">− {tagLabel(t)}</Badge>)}</>],
          article && (article.cover_image_url ?? null) !== (rev.cover_image_url ?? null) && ['Cover image', <span className="text-muted">{rev.cover_image_url ? (article.cover_image_url ? 'Replaced' : 'Added') : 'Removed'} (see below)</span>],
          article && article.body_md !== rev.body_md && ['Article text', <span className="text-muted">Edited. Switch between the two versions below.</span>],
        ].filter(Boolean)
        const shown = view === 'current' && article ? article : { ...rev }

        return (
          <div>
            <div className="sticky top-0 z-10 -mx-5 -mt-5 mb-6 border-b border-line bg-surface px-5 py-3">
              {pending && mode === 'idle' && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => decide(true)} disabled={busy}><Check className="size-4" aria-hidden="true" />Approve edit and publish it</Button>
                  <Button size="sm" variant="outline" onClick={() => setMode('rejecting')} disabled={busy}><X className="size-4" aria-hidden="true" />Reject edit</Button>
                  {article && <Button to={`/articles/${article.slug}`} size="sm" variant="ghost" target="_blank" className="ml-auto"><ExternalLink className="size-4" aria-hidden="true" />View live article</Button>}
                </div>
              )}
              {pending && mode === 'rejecting' && (
                <div className="grid gap-3">
                  <label htmlFor="edit-note" className="text-sm font-medium">Note to the author (optional, but it helps)</label>
                  <Textarea id="edit-note" autoFocus className="min-h-24" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why was the edit not approved?" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => decide(false)} disabled={busy}>{busy ? 'Sending…' : 'Reject and tell the author'}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setMode('idle')} disabled={busy}>Cancel</Button>
                  </div>
                </div>
              )}
              {!pending && <p className="text-sm text-muted">This edit was already {rev.status}.</p>}
              {error && <p role="alert" className="mt-2 text-sm text-danger-700">{error}</p>}
            </div>

            <p className="mb-4 text-sm text-muted">
              Edit of <strong className="text-navy-900">{article?.title ?? 'a deleted article'}</strong> by {article?.author_name}, sent {formatDate(rev.created_at)}.
              The live article stays unchanged until you approve.
            </p>

            <div className="mb-6 rounded-md bg-navy-100/50 p-4 text-sm">
              <p className="mb-2 font-semibold">What changed</p>
              {changes.length === 0 ? <p className="text-muted">No differences found.</p> : (
                <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr]">
                  {changes.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}
                </dl>
              )}
            </div>

            <div className="mb-4 flex items-center gap-2" role="group" aria-label="Version to show">
              <Button size="sm" variant={view === 'proposed' ? 'primary' : 'outline'} aria-pressed={view === 'proposed'} onClick={() => setView('proposed')}>Proposed version</Button>
              <Button size="sm" variant={view === 'current' ? 'primary' : 'outline'} aria-pressed={view === 'current'} onClick={() => setView('current')} disabled={!article}>Current (live) version</Button>
            </div>

            <p className="text-sm text-glow-700">{(shown.tags ?? []).length > 0 ? shown.tags.map(tagLabel).join(' · ') : 'No tags'}</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold">{shown.title}</h3>
            {shown.excerpt && <p className="mt-3 font-serif text-lg text-muted">{shown.excerpt}</p>}
            {shown.cover_image_url && <img src={shown.cover_image_url} alt="" className="mt-6 max-h-80 w-full rounded-lg object-cover" />}
            <Markdown className="mt-8">{shown.body_md}</Markdown>
          </div>
        )
      }}
    </QueryBoundary>
  )
}

export default function ModerationQueue() {
  const [filter, setFilter] = useState('pending')
  const [reviewing, setReviewing] = useState(null)
  const [reviewingEdit, setReviewingEdit] = useState(null)
  const editsQuery = useQuery(() =>
    supabase.from('article_revisions').select('id,article_id,title,created_at').eq('status', 'pending').order('created_at', { ascending: true }),
  )
  const pendingEdits = editsQuery.data ?? []
  const query = useQuery(() =>
    supabase
      .from('articles')
      .select('id,title,author_name,tags,status,created_at,updated_at')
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
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows])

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
                { value: 'edits', label: 'Edits to published', count: pendingEdits.length },
                { value: 'approved', label: 'Published', count: counts.approved },
                { value: 'all', label: 'All', count: counts.all },
              ]}
            />
            {filter === 'edits' ? (
              pendingEdits.length === 0 ? (
                <EmptyState className="mt-6" title="No edits waiting">Members can edit their published articles; their edits wait here for your approval.</EmptyState>
              ) : (
                <div className="mt-6">
                  <Table caption="Edits to published articles">
                    <thead><tr><Th>Article</Th><Th>Author</Th><Th>Sent</Th><Th><span className="sr-only">Actions</span></Th></tr></thead>
                    <tbody>
                      {pendingEdits.map((r) => {
                        const live = byId.get(r.article_id)
                        return (
                          <tr key={r.id}>
                            <Td className="max-w-xs">
                              <p className="font-medium">{live?.title ?? r.title}</p>
                              {live && live.title !== r.title && <p className="text-muted">New title: {r.title}</p>}
                            </Td>
                            <Td>{live?.author_name}</Td>
                            <Td className="whitespace-nowrap text-muted">{formatDate(r.created_at)}</Td>
                            <Td><Button size="sm" onClick={() => setReviewingEdit(r.id)} aria-label={`Review edit of ${live?.title ?? r.title}`}>Review edit</Button></Td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </Table>
                </div>
              )
            ) : shown.length === 0 ? (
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
                          <p className="text-muted">{(a.tags ?? []).slice(0, 3).map(tagLabel).join(', ') || 'No tags'}</p>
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

      <Modal open={Boolean(reviewingEdit)} wide title="Review edit" onClose={() => setReviewingEdit(null)}>
        {reviewingEdit && <RevisionPanel id={reviewingEdit} onChanged={() => { editsQuery.refetch(); query.refetch() }} onClose={() => setReviewingEdit(null)} />}
      </Modal>

      <Modal open={Boolean(reviewing)} wide title="Review article" onClose={() => setReviewing(null)}>
        {reviewing && <ReviewPanel id={reviewing} onChanged={query.refetch} onClose={() => setReviewing(null)} />}
      </Modal>
    </AdminPage>
  )
}
