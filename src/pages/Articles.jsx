import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PenLine, Search, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LABELS } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useQuery } from '@/hooks/useQuery'
import ArticleCard from '@/components/articles/ArticleCard'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Input } from '@/components/ui/Input'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const PAGE = 12
const options = [{ value: 'all', label: 'All' }, ...Object.entries(LABELS.article).map(([value, label]) => ({ value, label }))]
const TAG = /^[a-z0-9-]{1,30}$/

export default function Articles() {
  const { isMember, isLoggedIn } = useAuth()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') in LABELS.article ? params.get('category') : 'all'
  const tag = TAG.test(params.get('tag') ?? '') ? params.get('tag') : ''
  const term = (params.get('q') ?? '').slice(0, 80)
  const [text, setText] = useState(term)
  const [limit, setLimit] = useState(PAGE)

  // Search box → URL, after a short pause so we don't query on every keystroke.
  useEffect(() => {
    if (text.trim() === term) return undefined
    const t = setTimeout(() => {
      setLimit(PAGE)
      setParams((p) => {
        const next = new URLSearchParams(p)
        if (text.trim()) next.set('q', text.trim()); else next.delete('q')
        return next
      }, { replace: true })
    }, 350)
    return () => clearTimeout(t)
  }, [text, term, setParams])

  const update = (changes) => {
    setLimit(PAGE)
    setParams((p) => {
      const next = new URLSearchParams(p)
      Object.entries(changes).forEach(([k, v]) => (v && v !== 'all' ? next.set(k, v) : next.delete(k)))
      return next
    }, { replace: true })
  }

  const query = useQuery(() => {
    let q = supabase
      .from('articles')
      .select('id,title,slug,excerpt,category,tags,author_name,cover_image_url,published_at')
      .eq('status', 'approved')
      .order('published_at', { ascending: false })
      .limit(limit + 1) // the extra row tells us whether there is more
    if (category !== 'all') q = q.eq('category', category)
    if (tag) q = q.contains('tags', [tag])
    // characters with a meaning in PostgREST filter syntax are dropped from the search term
    const safe = term.replace(/[%,()*\\"]/g, ' ').trim()
    if (safe) q = q.or(`title.ilike.%${safe}%,excerpt.ilike.%${safe}%,author_name.ilike.%${safe}%`)
    return q
  }, [category, tag, term, limit])

  const filtered = category !== 'all' || tag || term

  return (
    <>
      <title>Articles — MNEC</title>
      <PageHeader title="Articles">
        Research summaries, nuclear energy explainers, reactor physics notes and opinion pieces written by MNEC members.
      </PageHeader>
      <Container className="py-10 sm:py-14">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search articles by title, summary or author"
              placeholder="Search articles"
              className="pl-10"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </form>
          {isMember ? (
            <Button to="/dashboard/articles/new"><PenLine className="size-4" aria-hidden="true" />Write an article</Button>
          ) : (
            <p className="text-sm text-muted">
              Want to write?{' '}
              <Link to={isLoggedIn ? '/dashboard' : '/login'} className="font-medium text-glow-700 underline underline-offset-4">
                {isLoggedIn ? 'Open your dashboard' : 'Log in as a member'}
              </Link>
            </p>
          )}
        </div>

        <div className="mt-5">
          <FilterChips label="Filter articles by category" options={options} value={category} onChange={(v) => update({ category: v })} />
          {tag && (
            <p className="mt-4 flex items-center gap-2 text-sm">
              Tagged
              <button
                type="button"
                onClick={() => update({ tag: '' })}
                className="inline-flex items-center gap-1 rounded bg-navy-100 px-2 py-1 font-medium"
                aria-label={`Remove tag filter ${tag}`}
              >
                #{tag}<X className="size-3.5" aria-hidden="true" />
              </button>
            </p>
          )}
        </div>

        <div className="mt-10" aria-busy={query.loading}>
          <QueryBoundary
            query={query}
            skeleton={<div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-56" />)}</div>}
            empty={
              <EmptyState
                title={filtered ? 'No articles match' : 'No articles published yet'}
                action={filtered ? <Button variant="outline" onClick={() => { setText(''); setParams({}, { replace: true }) }}>Clear filters</Button> : null}
              >
                {filtered ? 'Try different words, or clear the filters.' : 'Approved member articles will appear here.'}
              </EmptyState>
            }
          >
            {(rows) => (
              <>
                <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                  {rows.slice(0, limit).map((a) => <ArticleCard key={a.id} article={a} showCover />)}
                </div>
                {rows.length > limit && (
                  <div className="mt-12 flex justify-center">
                    <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)} disabled={query.loading}>Load more</Button>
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
