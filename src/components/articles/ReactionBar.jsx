import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Hand, Lightbulb, ThumbsUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'

const REACTIONS = [
  { type: 'like', label: 'Like', Icon: ThumbsUp },
  { type: 'insightful', label: 'Insightful', Icon: Lightbulb },
  { type: 'applause', label: 'Applause', Icon: Hand },
]

/** Reaction counts are public; only members can add or remove their own. */
export default function ReactionBar({ articleId }) {
  const { user, isMember } = useAuth()
  const query = useQuery(
    () => supabase.from('article_reactions').select('reaction,user_id').eq('article_id', articleId),
    [articleId],
  )
  const [local, setLocal] = useState(null) // optimistic copy while a change is in flight
  const [error, setError] = useState('')
  const rows = local ?? query.data ?? []

  const count = (type) => rows.filter((r) => r.reaction === type).length
  const mine = (type) => Boolean(user) && rows.some((r) => r.reaction === type && r.user_id === user.id)

  async function toggle(type) {
    setError('')
    const had = mine(type)
    const before = rows
    setLocal(had ? rows.filter((r) => !(r.reaction === type && r.user_id === user.id)) : [...rows, { reaction: type, user_id: user.id }])
    const { error: err } = had
      ? await supabase.from('article_reactions').delete().eq('article_id', articleId).eq('user_id', user.id).eq('reaction', type)
      : await supabase.from('article_reactions').insert({ article_id: articleId, reaction: type })
    if (err) {
      setLocal(before)
      setError('Could not save your reaction. Please try again.')
    }
  }

  return (
    <div>
      <div role="group" aria-label="Reactions" className="flex flex-wrap items-center gap-2">
        {REACTIONS.map(({ type, label, Icon }) => {
          const active = mine(type)
          const body = (
            <>
              <Icon className="size-[1.05rem]" aria-hidden="true" />
              <span>{label}</span>
              <span className="tabular-nums" aria-label={`${count(type)} ${label}`}>{count(type)}</span>
            </>
          )
          const base = 'inline-flex h-10 items-center gap-2 rounded-md border px-3.5 text-sm font-medium'
          return isMember ? (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(type)}
              className={cn(base, 'transition-colors', active ? 'border-glow-700 bg-glow-100 text-glow-700' : 'border-navy-900/20 bg-white hover:border-navy-900/50')}
            >
              {body}
            </button>
          ) : (
            <span key={type} className={cn(base, 'border-line bg-white text-muted')}>{body}</span>
          )
        })}
      </div>
      {!isMember && (
        <p className="mt-3 text-sm text-muted">
          <Link to="/login" state={{ from: window.location.pathname }} className="font-medium text-glow-700 underline underline-offset-4">Log in</Link>{' '}
          as a member to react to this article.
        </p>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-danger-700">{error}</p>}
    </div>
  )
}
