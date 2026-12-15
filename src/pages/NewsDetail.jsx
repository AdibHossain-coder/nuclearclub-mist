import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LABELS, formatDate } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import { NewsFeedRow } from '@/components/news/NewsCard'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import Markdown from '@/components/ui/Markdown'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

function MoreNews({ currentId }) {
  const query = useQuery(
    () =>
      supabase
        .from('news')
        .select('id,title,slug,excerpt,category,cover_image_url,published_at')
        .eq('is_published', true)
        .neq('id', currentId)
        .lte('published_at', new Date().toISOString())
        .order('published_at', { ascending: false })
        .limit(3),
    [currentId],
  )
  if (!query.data?.length) return null
  return (
    <section className="mt-16 border-t-2 border-navy-900 pt-8" aria-labelledby="more-news">
      <h2 id="more-news" className="text-2xl">More news</h2>
      <div className="mt-4">{query.data.map((n) => <NewsFeedRow key={n.id} item={n} />)}</div>
    </section>
  )
}

export default function NewsDetail() {
  const { slug } = useParams()
  const query = useQuery(
    () =>
      supabase
        .from('news')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .lte('published_at', new Date().toISOString())
        .maybeSingle(),
    [slug],
  )

  return (
    <Container className="py-10 sm:py-14">
      <Link to="/news" className="inline-flex items-center gap-1.5 text-sm font-medium text-glow-700 hover:text-navy-900">
        <ArrowLeft className="size-4" aria-hidden="true" />All news
      </Link>

      <div className="mt-6">
        <QueryBoundary
          query={query}
          skeleton={<div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-72" /><Skeleton className="h-40" /></div>}
          empty={
            <EmptyState as="h1" title="That post doesn't exist" action={<Button to="/news">Back to news</Button>}>
              It may have been removed or the link is mistyped.
            </EmptyState>
          }
        >
          {(item) => (
            <article>
              <title>{`${item.title} — MNEC News`}</title>
              <header className="max-w-3xl">
                <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
                  <Badge tone="neutral">{LABELS.news[item.category] ?? 'News'}</Badge>
                  <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
                </p>
                <h1 className="mt-4 text-4xl sm:text-5xl">{item.title}</h1>
                {item.excerpt && <p className="mt-4 text-xl text-muted">{item.excerpt}</p>}
              </header>
              {item.cover_image_url && (
                <img src={item.cover_image_url} alt="" className="mt-8 max-h-[28rem] w-full rounded-lg object-cover" />
              )}
              <Markdown className="mt-10">{item.body}</Markdown>
              <MoreNews currentId={item.id} />
            </article>
          )}
        </QueryBoundary>
      </div>
    </Container>
  )
}
