import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { LABELS } from '@/lib/format'
import { useQuery } from '@/hooks/useQuery'
import { NewsFeedRow } from '@/components/news/NewsCard'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const PAGE = 12
const options = [
  { value: 'all', label: 'All' },
  ...Object.entries(LABELS.news).map(([value, label]) => ({ value, label })),
]

export default function News() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') in LABELS.news ? params.get('category') : 'all'
  const [limit, setLimit] = useState(PAGE)

  const query = useQuery(() => {
    let q = supabase
      .from('news')
      .select('id,title,slug,excerpt,category,cover_image_url,published_at')
      .eq('is_published', true)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(limit + 1) // one extra row tells us whether there is more
    if (category !== 'all') q = q.eq('category', category)
    return q
  }, [category, limit])

  const setCategory = (value) => {
    setLimit(PAGE)
    setParams(value === 'all' ? {} : { category: value }, { replace: true })
  }

  return (
    <>
      <title>News — MNEC</title>
      <PageHeader title="News">Official announcements and updates from the MNEC executive panel.</PageHeader>
      <Container className="py-10 sm:py-14">
        <FilterChips label="Filter news by category" options={options} value={category} onChange={setCategory} />

        <div className="mt-8" aria-busy={query.loading}>
          <QueryBoundary
            query={query}
            skeleton={<div className="space-y-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>}
            empty={
              <EmptyState
                title={category === 'all' ? 'No news yet' : `No ${LABELS.news[category].toLowerCase()} posts yet`}
                action={category !== 'all' ? <Button variant="outline" onClick={() => setCategory('all')}>Show all news</Button> : null}
              >
                {category === 'all' ? 'Announcements from the executive panel will appear here.' : 'Try another category.'}
              </EmptyState>
            }
          >
            {(rows) => (
              <>
                <div className="border-b border-line">
                  {rows.slice(0, limit).map((n) => <NewsFeedRow key={n.id} item={n} />)}
                </div>
                {rows.length > limit && (
                  <div className="mt-8 flex justify-center">
                    <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)} disabled={query.loading}>
                      Load more
                    </Button>
                  </div>
                )}
              </>
            )}
          </QueryBoundary>
        </div>
      </Container>
    </>
  )
}
