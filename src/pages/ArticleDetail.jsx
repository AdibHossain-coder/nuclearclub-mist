import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDate, readingMinutes } from '@/lib/format'
import { tagLabel } from '@/lib/tags'
import { useQuery } from '@/hooks/useQuery'
import Discussion from '@/components/articles/Discussion'
import ReactionBar from '@/components/articles/ReactionBar'
import ArticleSidebar from '@/components/articles/ArticleSidebar'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import Markdown from '@/components/ui/Markdown'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

export default function ArticleDetail() {
  const { slug } = useParams()
  // Only approved articles are public (the database enforces this too).
  const query = useQuery(
    () => supabase.from('articles').select('*').eq('slug', slug).eq('status', 'approved').maybeSingle(),
    [slug],
  )

  return (
    <Container className="py-10 sm:py-14">
      <Link to="/articles" className="inline-flex items-center gap-1.5 text-sm font-medium text-glow-700 hover:text-navy-900">
        <ArrowLeft className="size-4" aria-hidden="true" />All articles
      </Link>

      <div className="mt-6">
        <QueryBoundary
          query={query}
          skeleton={<div className="max-w-3xl space-y-4"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-6 w-1/3" /><Skeleton className="h-72" /></div>}
          empty={
            <EmptyState as="h1" title="That article isn't available" action={<Button to="/articles">Browse articles</Button>}>
              It may still be under review, or the link is mistyped.
            </EmptyState>
          }
        >
          {(a) => (
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <article className="min-w-0 max-w-3xl">
              <title>{`${a.title} — MNEC Articles`}</title>
              <header>
                <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4" aria-hidden="true" />{readingMinutes(a.body_md)} min read
                  </span>
                </p>
                <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">{a.title}</h1>
                {a.excerpt && <p className="mt-4 font-serif text-xl text-muted">{a.excerpt}</p>}
                <p className="mt-5 text-muted">
                  By <span className="font-semibold text-navy-900">{a.author_name}</span>
                  {a.published_at && <> · <time dateTime={a.published_at}>{formatDate(a.published_at)}</time></>}
                </p>
                {a.tags?.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {a.tags.map((t) => (
                      <li key={t}>
                        <Link to={`/articles?tag=${encodeURIComponent(t)}`} className="rounded bg-navy-100 px-2 py-1 text-sm font-medium hover:bg-navy-300/40">{tagLabel(t)}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </header>

              {a.cover_image_url && <img src={a.cover_image_url} alt="" className="mt-8 max-h-[28rem] w-full rounded-lg object-cover" />}

              <Markdown className="mt-10">{a.body_md}</Markdown>

              <div className="mt-12 border-t border-line pt-6">
                <p className="mb-3 text-sm font-medium text-muted">Did this help?</p>
                <ReactionBar articleId={a.id} />
              </div>

              <Discussion articleId={a.id} authorId={a.author_id} />
            </article>
            <ArticleSidebar article={a} />
            </div>
          )}
        </QueryBoundary>
      </div>
    </Container>
  )
}
