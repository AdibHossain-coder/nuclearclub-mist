import { supabase } from '@/lib/supabase'
import { useQuery } from '@/hooks/useQuery'
import NewsCard from '@/components/news/NewsCard'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import QueryBoundary from '@/components/ui/QueryBoundary'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'

export default function LatestNews() {
  const query = useQuery(() =>
    supabase
      .from('news')
      .select('id,title,slug,excerpt,category,cover_image_url,published_at')
      .eq('is_published', true)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(3),
  )

  return (
    <section className="py-20 sm:py-24" aria-labelledby="latest-news">
      <Container>
        <SectionHeading id="latest-news" title="Latest news" to="/news" linkLabel="All news">
          Official announcements from the club.
        </SectionHeading>
        <div className="mt-10">
          <QueryBoundary
            query={query}
            skeleton={
              <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]" aria-busy="true">
                <Skeleton className="h-80" />
                <Skeleton className="h-80" />
              </div>
            }
            empty={<EmptyState title="No announcements yet">News from the executive panel will appear here.</EmptyState>}
          >
            {([lead, ...rest]) => (
              <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
                <NewsCard item={lead} variant="feature" />
                {rest.length > 0 && (
                  <div>
                    {rest.map((n) => <NewsCard key={n.id} item={n} variant="row" />)}
                  </div>
                )}
              </div>
            )}
          </QueryBoundary>
        </div>
      </Container>
    </section>
  )
}
