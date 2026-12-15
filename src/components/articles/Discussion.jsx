import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CircleHelp, EyeOff, MessageSquare, Reply, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import FilterChips from '@/components/ui/FilterChips'
import { Textarea } from '@/components/ui/Input'
import Skeleton from '@/components/ui/Skeleton'

const MAX = 4000

function Composer({ placeholder, submitLabel, onSubmit, onCancel, autoFocus, kindChoice }) {
  const [body, setBody] = useState('')
  const [kind, setKind] = useState('comment')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const left = MAX - body.length

  async function submit(e) {
    e.preventDefault()
    if (!body.trim()) return
    setBusy(true)
    setError('')
    const err = await onSubmit({ body: body.trim(), kind })
    setBusy(false)
    if (err) setError(err)
    else setBody('')
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      {kindChoice && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">What are you posting?</legend>
          {[
            ['comment', 'Comment', MessageSquare],
            ['query', 'Technical query', CircleHelp],
          ].map(([value, label, Icon]) => (
            <label
              key={value}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-glow-700',
                kind === value ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-900/20 bg-white',
              )}
            >
              <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => setKind(value)} className="sr-only" />
              <Icon className="size-4" aria-hidden="true" />{label}
            </label>
          ))}
        </fieldset>
      )}
      <Textarea
        aria-label={placeholder}
        placeholder={kind === 'query' && kindChoice ? 'Ask the author a technical question…' : placeholder}
        maxLength={MAX}
        autoFocus={autoFocus}
        className="min-h-24"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      {left < 300 && <p className="text-sm text-muted">{left} characters left</p>}
      {error && <p role="alert" className="text-sm text-danger-700">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={busy || !body.trim()}>
          {busy ? 'Posting…' : kindChoice && kind === 'query' ? 'Ask question' : submitLabel}
        </Button>
        {onCancel && <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  )
}

function Item({ c, authorId, replies, ctx, nested = false }) {
  const { user, isAdmin } = ctx
  const [replying, setReplying] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const own = Boolean(user) && c.user_id === user.id

  return (
    <li className={cn(nested ? 'border-l-2 border-line pl-4' : 'border-t border-line pt-5 first:border-t-0 first:pt-0', c.is_hidden && 'opacity-60')}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
        <span className="font-semibold">{c.author_name}</span>
        {c.user_id === authorId && <Badge tone="dark">Author</Badge>}
        {c.kind === 'query' && !nested && <Badge tone="glow">Technical query</Badge>}
        {c.is_hidden && <Badge tone="danger"><EyeOff className="size-3" aria-hidden="true" />Hidden</Badge>}
        <time dateTime={c.created_at} className="text-muted">{formatDate(c.created_at)}</time>
      </div>
      <p className="mt-1.5 whitespace-pre-line break-words">{c.body}</p>

      <div className="mt-2 flex flex-wrap items-center gap-1 text-sm">
        {ctx.isMember && !nested && (
          <button type="button" onClick={() => setReplying((v) => !v)} className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-medium text-glow-700 hover:bg-glow-100">
            <Reply className="size-4" aria-hidden="true" />Reply
          </button>
        )}
        {isAdmin && (
          <button type="button" onClick={() => ctx.toggleHidden(c)} className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-medium text-muted hover:bg-navy-100">
            <EyeOff className="size-4" aria-hidden="true" />{c.is_hidden ? 'Unhide' : 'Hide'}
          </button>
        )}
        {(own || isAdmin) && (
          confirming ? (
            <span className="inline-flex items-center gap-1">
              <button type="button" onClick={() => ctx.remove(c)} className="rounded px-2 py-1 font-medium text-danger-700 hover:bg-danger-100">Confirm delete</button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded px-2 py-1 text-muted hover:bg-navy-100">Cancel</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} aria-label="Delete this post" className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-muted hover:bg-navy-100">
              <Trash2 className="size-4" aria-hidden="true" />Delete
            </button>
          )
        )}
      </div>

      {replying && (
        <div className="mt-3 border-l-2 border-glow-500 pl-4">
          <Composer
            autoFocus
            placeholder={`Reply to ${c.author_name}`}
            submitLabel="Post reply"
            onCancel={() => setReplying(false)}
            onSubmit={async ({ body }) => {
              const err = await ctx.post({ body, parent_id: c.id })
              if (!err) setReplying(false)
              return err
            }}
          />
        </div>
      )}

      {replies?.length > 0 && (
        <ul className="mt-4 space-y-4">
          {replies.map((r) => <Item key={r.id} c={r} authorId={authorId} ctx={ctx} nested />)}
        </ul>
      )}
    </li>
  )
}

/** Comments, technical queries and replies. Anyone can read; members can post. */
export default function Discussion({ articleId, authorId }) {
  const { user, isMember, isAdmin } = useAuth()
  const location = useLocation()
  const [filter, setFilter] = useState('all')
  const query = useQuery(
    () =>
      supabase
        .from('article_comments')
        .select('id,user_id,author_name,kind,parent_id,body,is_hidden,created_at')
        .eq('article_id', articleId)
        .order('created_at', { ascending: true }),
    [articleId],
  )

  const { tops, repliesOf, counts } = useMemo(() => {
    const rows = query.data ?? []
    const top = rows.filter((r) => !r.parent_id)
    const map = {}
    rows.filter((r) => r.parent_id).forEach((r) => { (map[r.parent_id] ??= []).push(r) })
    return {
      tops: top,
      repliesOf: map,
      counts: { all: top.length, comment: top.filter((r) => r.kind === 'comment').length, query: top.filter((r) => r.kind === 'query').length },
    }
  }, [query.data])

  const shown = tops.filter((r) => filter === 'all' || r.kind === filter)

  const ctx = {
    user, isMember, isAdmin,
    async post({ body, kind = 'comment', parent_id = null }) {
      const { error } = await supabase.from('article_comments').insert({ article_id: articleId, body, kind, parent_id })
      if (error) return 'Could not post. Please try again.'
      query.refetch()
      return null
    },
    async toggleHidden(c) {
      await supabase.from('article_comments').update({ is_hidden: !c.is_hidden }).eq('id', c.id)
      query.refetch()
    },
    async remove(c) {
      await supabase.from('article_comments').delete().eq('id', c.id)
      query.refetch()
    },
  }

  return (
    <section aria-labelledby="discussion" className="mt-14 border-t-2 border-navy-900 pt-8">
      <h2 id="discussion" className="text-2xl">Discussion</h2>
      <p className="mt-1 text-muted">Comment on the article or ask the author a technical question.</p>

      <div className="mt-6">
        {isMember ? (
          <Composer
            kindChoice
            placeholder="Share your thoughts…"
            submitLabel="Post comment"
            onSubmit={({ body, kind }) => ctx.post({ body, kind })}
          />
        ) : (
          <div className="rounded-md border border-fuel-500/40 bg-fuel-100 px-4 py-3 text-fuel-700">
            <p className="font-semibold">Join the discussion</p>
            <p className="mt-1 text-sm">
              <Link to="/login" state={{ from: location.pathname + location.search }} className="font-medium underline underline-offset-4">Log in</Link>{' '}
              as an MNEC member to comment, ask technical queries and reply. Anyone can read the thread.
            </p>
          </div>
        )}
      </div>

      <div className="mt-8">
        {query.loading && !query.data ? (
          <div className="space-y-4"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
        ) : query.error ? (
          <div role="alert" className="rounded-md border border-danger-700/25 bg-danger-100 px-4 py-3 text-danger-700">
            <p>We couldn't load the discussion.</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={query.refetch}>Try again</Button>
          </div>
        ) : tops.length === 0 ? (
          <p className="text-muted">No comments yet. Be the first to start the discussion.</p>
        ) : (
          <>
            <FilterChips
              label="Filter the discussion"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All', count: counts.all },
                { value: 'comment', label: 'Comments', count: counts.comment },
                { value: 'query', label: 'Technical queries', count: counts.query },
              ]}
            />
            <ul className="mt-6 space-y-5">
              {shown.map((c) => <Item key={c.id} c={c} authorId={authorId} replies={repliesOf[c.id]} ctx={ctx} />)}
            </ul>
            {shown.length === 0 && <p className="mt-6 text-muted">Nothing here yet.</p>}
          </>
        )}
      </div>
    </section>
  )
}
