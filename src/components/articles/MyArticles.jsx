import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PenLine, Pencil, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { BUCKETS, pathFromPublicUrl, removeFile } from '@/lib/storage'
import { formatDate } from '@/lib/format'
import { tagLabel } from '@/lib/tags'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'
import Badge from '@/components/ui/Badge'
import StatusBadge from './StatusBadge'

function Row({ article, onDelete, revision }) {
  const published = article.status === 'approved'
  const editPending = revision?.status === 'pending'
  const editRejected = revision?.status === 'rejected'
  return (
    <li className="border-t border-line py-5 first:border-t-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
            <StatusBadge status={article.status} />
            {editPending && <Badge tone="fuel">Edit waiting for review</Badge>}
            <span>{(article.tags ?? []).slice(0, 3).map(tagLabel).join(', ') || 'No tags'}</span>
            <span>
              {article.status === 'approved' && article.published_at
                ? `Published ${formatDate(article.published_at)}`
                : `Updated ${formatDate(article.updated_at)}`}
            </span>
          </p>
          <h3 className="mt-2 text-lg">
            {article.status === 'approved' ? (
              <Link to={`/articles/${article.slug}`} className="hover:text-glow-700">{article.title}</Link>
            ) : (
              article.title
            )}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button to={`/dashboard/articles/${article.id}/edit`} variant="outline" size="sm">
            <Pencil className="size-4" aria-hidden="true" />{published && editPending ? 'Change edit' : 'Edit'}
          </Button>
          {!published && (
            <Button variant="ghost" size="sm" onClick={() => onDelete(article)} aria-label={`Delete ${article.title}`}>
              <Trash2 className="size-4" aria-hidden="true" />Delete
            </Button>
          )}
        </div>
      </div>

      {article.status === 'rejected' && (
        <div className="mt-3 rounded-md border border-danger-700/25 bg-danger-100 px-4 py-3 text-sm text-danger-700">
          <p className="font-semibold">Reviewer's note</p>
          <p className="mt-1 whitespace-pre-line">
            {article.admin_feedback || 'The reviewers asked for changes but did not leave a note.'}
          </p>
          <p className="mt-2 text-danger-700/80">Editing and saving sends the article back for review.</p>
        </div>
      )}
      {published && editPending && (
        <p className="mt-2 text-sm text-muted">Your edit was sent on {formatDate(revision.created_at)}. The published version stays online until an admin approves it.</p>
      )}
      {published && editRejected && (
        <div className="mt-3 rounded-md border border-danger-700/25 bg-danger-100 px-4 py-3 text-sm text-danger-700">
          <p className="font-semibold">Your last edit was not approved</p>
          <p className="mt-1 whitespace-pre-line">{revision.review_note || 'The reviewers did not leave a note.'}</p>
          <p className="mt-2 text-danger-700/80">The published version is unchanged. You can edit it again and send a new edit.</p>
        </div>
      )}
      {article.status === 'pending' && (
        <p className="mt-2 text-sm text-muted">Waiting for a reviewer. It will appear on the Articles page once approved.</p>
      )}
    </li>
  )
}

export default function MyArticles() {
  const { user } = useAuth()
  const query = useQuery(
    () =>
      supabase
        .from('articles')
        .select('id,title,slug,status,admin_feedback,tags,cover_image_url,updated_at,published_at')
        .eq('author_id', user.id)
        .order('updated_at', { ascending: false }),
    [user.id],
  )
  const revisionQuery = useQuery(
    () => supabase.from('article_revisions').select('id,article_id,status,review_note,created_at').eq('author_id', user.id).order('created_at', { ascending: false }),
    [user.id],
  )
  // newest edit request per article
  const latestRevision = new Map()
  for (const r of revisionQuery.data ?? []) if (!latestRevision.has(r.article_id)) latestRevision.set(r.article_id, r)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    const { error } = await supabase.from('articles').delete().eq('id', toDelete.id)
    if (error) {
      setDeleting(false)
      setDeleteError('Could not delete this article. Approved articles can only be removed by an admin.')
      return
    }
    // best effort: remove the cover image too
    try {
      await removeFile(BUCKETS.covers, pathFromPublicUrl(BUCKETS.covers, toDelete.cover_image_url))
    } catch {
      /* an orphaned cover image is harmless */
    }
    setDeleting(false)
    setToDelete(null)
    query.refetch()
  }

  return (
    <>
      <QueryBoundary
        query={query}
        skeleton={<div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-24" />)}</div>}
        empty={
          <EmptyState
            title="You haven't written anything yet"
            action={<Button to="/dashboard/articles/new"><PenLine className="size-4" aria-hidden="true" />Write your first article</Button>}
          >
            Research summaries, reactor physics notes, explainers and opinion pieces are all welcome.
          </EmptyState>
        }
      >
        {(rows) => (
          <ul className="rounded-lg border border-line bg-surface px-5">
            {rows.map((a) => <Row key={a.id} article={a} onDelete={setToDelete} revision={latestRevision.get(a.id)} />)}
          </ul>
        )}
      </QueryBoundary>

      <Modal open={Boolean(toDelete)} title="Delete this article?" onClose={() => !deleting && setToDelete(null)}>
        <p className="text-muted">“{toDelete?.title}” will be permanently deleted. This cannot be undone.</p>
        {deleteError && <p role="alert" className="mt-3 text-sm text-danger-700">{deleteError}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setToDelete(null)} disabled={deleting}>Keep it</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete article'}</Button>
        </div>
      </Modal>
    </>
  )
}
