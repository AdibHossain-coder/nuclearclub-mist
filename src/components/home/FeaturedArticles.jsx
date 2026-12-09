import { PenLine } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import ArticleCard from '@/components/articles/ArticleCard'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import QueryBoundary from '@/components/ui/QueryBoundary'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'

export default function FeaturedArticles() {
  const { isMember } = useAuth()
  const query = useQuery(() =>
    supabase
      .from('articles')
      .select('id,title,slug,excerpt,category,author_name,published_at')
      .eq('status', 'approved')
      .order('published_at', { ascending: false })
      .limit(3),
  )

  return (
    <section className="border-t border-line pb-20 pt-20 sm:pb-24 sm:pt-24" aria-labelledby="featured-articles">
      <Container>
        <SectionHeading id="featured-articles" title="From our members" to="/articles" linkLabel="All articles">
          Research summaries, reactor physics notes, explainers and opinion pieces written by MNEC members.
        </SectionHeading>
        <div className="mt-10">
          <QueryBoundary
            query={query}
            skeleton={
              <div className="grid gap-10 md:grid-cols-3" aria-busy="true">
                {[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}
              </div>
            }
            empty={
              <EmptyState
                title="No articles published yet"
                action={
                  isMember ? (
                    <Button to="/dashboard/articles/new" variant="outline"><PenLine className="size-4" />Write the first one</Button>
                  ) : null
                }
              >
                Members can submit articles from their dashboard. Approved pieces appear here.
              </EmptyState>
            }
          >
            {(rows) => (
              <div className="grid gap-10 md:grid-cols-3">
                {rows.map((a) => <ArticleCard key={a.id} article={a} />)}
              </div>
            )}
          </QueryBoundary>
        </div>
      </Container>
    </section>
  )
}
