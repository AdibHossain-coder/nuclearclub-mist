import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CalendarDays, MapPin } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { LABELS, activityWhen } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useQuery } from '@/hooks/useQuery'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

/** Group by year (newest first); undated items fall under their period label ("Founding years"…). */
function group(rows) {
  const map = new Map()
  rows.forEach((a) => {
    const key = a.year ? String(a.year) : a.period_label || 'Other'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(a)
  })
  const keys = [...map.keys()]
  const years = keys.filter((k) => /^\d{4}$/.test(k)).sort((a, b) => b - a)
  const labelled = keys.filter((k) => !/^\d{4}$/.test(k))
  return [...years, ...labelled].map((key) => ({
    key,
    items: map.get(key).sort((a, b) => (b.event_date ?? '').localeCompare(a.event_date ?? '') || a.title.localeCompare(b.title)),
  }))
}

function Entry({ a, highlighted }) {
  const today = new Date().toISOString().slice(0, 10)
  const upcoming = a.event_date && a.event_date >= today
  const when = activityWhen(a)
  return (
    <article
      id={a.slug}
      className={cn(
        'scroll-mt-24 border-t border-line py-7 first:border-t-0 first:pt-0',
        highlighted && 'rounded-md bg-fuel-100/70 px-4 ring-1 ring-fuel-500/40 first:pt-6',
      )}
    >
      <div className={cn('grid gap-6', a.cover_image_url && 'md:grid-cols-[1fr_16rem]')}>
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
            <Badge tone="glow">{LABELS.activity[a.category] ?? 'Activity'}</Badge>
            {upcoming && <Badge tone="fuel">Upcoming</Badge>}
            {when && <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden="true" />{when}</span>}
            {a.location && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden="true" />{a.location}</span>}
          </p>
          <h3 className="mt-3 text-2xl">{a.title}</h3>
          {a.summary && <p className="mt-2 text-lg text-navy-800">{a.summary}</p>}
          {a.description && <p className="mt-3 whitespace-pre-line text-muted">{a.description}</p>}
          {a.highlights && (
            <p className="mt-4 border-l-[3px] border-fuel-500 pl-4 text-navy-800">{a.highlights}</p>
          )}
          {a.registration_url && (
            <Button href={a.registration_url} variant="accent" size="sm" className="mt-5">Register for this event</Button>
          )}
        </div>
        {a.cover_image_url && (
          <img src={a.cover_image_url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />
        )}
      </div>
    </article>
  )
}

export default function Activities() {
  const { hash } = useLocation()
  const [category, setCategory] = useState('all')
  const query = useQuery(() =>
    supabase
      .from('activities')
      .select('*')
      .eq('is_published', true)
      .order('year', { ascending: false, nullsFirst: false })
      .order('event_date', { ascending: false, nullsFirst: false }),
  )

  // Chips only for categories that actually have activities.
  const options = useMemo(() => {
    const counts = {}
    ;(query.data ?? []).forEach((a) => { counts[a.category] = (counts[a.category] ?? 0) + 1 })
    return [
      { value: 'all', label: 'All', count: query.data?.length },
      ...Object.keys(LABELS.activity).filter((c) => counts[c]).map((c) => ({ value: c, label: LABELS.activity[c], count: counts[c] })),
    ]
  }, [query.data])

  const groups = useMemo(
    () => group((query.data ?? []).filter((a) => category === 'all' || a.category === category)),
    [query.data, category],
  )

  // Cards elsewhere link to /activities#slug; scroll there once the data has rendered.
  const target = hash.slice(1)
  useEffect(() => {
    if (target && query.data) document.getElementById(target)?.scrollIntoView({ block: 'start' })
  }, [target, query.data])

  return (
    <>
      <title>Activities — MNEC</title>
      <PageHeader title="Activities">
        Workshops, seminars, competitions, webinars and publications — from the club's first initiatives to today.
      </PageHeader>
      <Container className="py-10 sm:py-14">
        {query.data?.length > 0 && (
          <FilterChips label="Filter activities by type" options={options} value={category} onChange={setCategory} />
        )}
        <div className="mt-8" aria-busy={query.loading}>
          <QueryBoundary
            query={query}
            skeleton={<div className="space-y-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40" />)}</div>}
            empty={<EmptyState title="No activities published yet">Events and past activities will be listed here.</EmptyState>}
          >
            {() => (
              <div className="divide-y divide-line border-y border-line">
                {groups.map((g) => (
                  <section key={g.key} aria-labelledby={`g-${g.key}`} className="grid gap-4 py-10 md:grid-cols-[10rem_1fr] md:gap-10">
                    <h2 id={`g-${g.key}`} className="self-start text-3xl tabular-nums md:sticky md:top-24">{g.key}</h2>
                    <div>
                      {g.items.map((a) => <Entry key={a.id} a={a} highlighted={a.slug === target} />)}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </QueryBoundary>
        </div>
      </Container>
    </>
  )
}
