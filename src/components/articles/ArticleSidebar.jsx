import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PenLine } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/format'
import { countTags, tagLabel } from '@/lib/tags'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'

function Block({ title, children }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Right-hand column of an article: similar articles, the most used tags, and an invitation to write. */
export default function ArticleSidebar({ article }) {
  const { isMember } = useAuth()
  const query = useQuery(
    () =>
      supabase
        .from('articles')
        .select('id,title,slug,tags,author_name,cover_image_url,published_at')
        .eq('status', 'approved')
        .order('published_at', { ascending: false })
        .limit(80),
    [],
  )

  const { related, similar, tags } = useMemo(() => {
    const all = query.data ?? []
    const mine = new Set(article.tags ?? [])
    const others = all.filter((x) => x.id !== article.id)
    const scored = others
      .map((x) => ({ x, shared: (x.tags ?? []).filter((t) => mine.has(t)).length }))
      .sort((a, b) => b.shared - a.shared) // stable: equal scores keep newest first
    const similarList = scored.filter((r) => r.shared > 0).slice(0, 4).map((r) => r.x)
    return {
      similar: similarList.length > 0,
      related: (similarList.length > 0 ? similarList : others.slice(0, 4)),
      tags: countTags(all).slice(0, 14),
    }
  }, [query.data, article])

  return (
    <aside aria-label="More from MNEC" className="space-y-6 lg:sticky lg:top-28 lg:self-start">
      {query.loading ? (
        <Skeleton className="h-72" />
      ) : (
        <>
          {related.length > 0 && (
            <Block title={similar ? 'Similar articles' : 'More articles'}>
              <ul className="space-y-4">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link to={`/articles/${r.slug}`} className="group flex gap-3">
                      {r.cover_image_url ? (
                        <img src={r.cover_image_url} alt="" loading="lazy" className="size-16 shrink-0 rounded-md border border-line object-cover" />
                      ) : (
                        <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-md bg-navy-100 text-xl font-semibold text-navy-300">
                          {r.title.charAt(0)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="line-clamp-2 font-serif font-semibold leading-snug group-hover:text-glow-700">{r.title}</span>
                        <span className="mt-1 block text-xs text-muted">
                          {r.author_name}{r.published_at && <> · {formatDate(r.published_at)}</>}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/articles" className="mt-5 inline-block text-sm font-medium text-glow-700 underline underline-offset-4">All articles</Link>
            </Block>
          )}

          {tags.length > 0 && (
            <Block title="Browse by tag">
              <ul className="flex flex-wrap gap-2">
                {tags.map(({ tag, count }) => (
                  <li key={tag}>
                    <Link
                      to={`/articles?tag=${encodeURIComponent(tag)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm text-navy-800 transition-colors hover:border-glow-500 hover:text-glow-700"
                    >
                      {tagLabel(tag)}<span className="text-xs tabular-nums text-muted">{count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </>
      )}

      <Block title="Write for MNEC">
        <p className="text-sm text-muted">
          Reactor physics notes, research summaries, explainers or opinion pieces: every article is reviewed by the club's admins before it is published.
        </p>
        <div className="mt-4">
          {isMember ? (
            <Button to="/dashboard/articles/new" size="sm"><PenLine className="size-4" aria-hidden="true" />Write an article</Button>
          ) : (
            <Button to="/register" size="sm" variant="outline">Apply for membership</Button>
          )}
        </div>
      </Block>
    </aside>
  )
}
