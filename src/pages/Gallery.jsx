import { useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useQuery } from '@/hooks/useQuery'
import FeaturedSlider from '@/components/gallery/FeaturedSlider'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import FilterChips from '@/components/ui/FilterChips'
import { Select } from '@/components/ui/Input'
import Lightbox from '@/components/ui/Lightbox'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const toItem = (p) => ({
  src: p.image_url,
  alt: p.title ?? p.caption ?? `${p.album} photo`,
  title: p.title,
  caption: p.caption,
  meta: [p.album, p.year].filter(Boolean).join(' · '),
})

export default function Gallery() {
  const [album, setAlbum] = useState('all')
  const [year, setYear] = useState('all')
  const [viewer, setViewer] = useState({ items: [], index: null })

  const query = useQuery(() =>
    supabase
      .from('gallery')
      .select('id,title,caption,image_url,album,year,is_featured,display_order,created_at')
      .eq('is_published', true)
      .order('year', { ascending: false, nullsFirst: false })
      .order('display_order')
      .order('created_at', { ascending: false }),
  )

  const photos = useMemo(() => query.data ?? [], [query.data])
  const featured = useMemo(() => photos.filter((p) => p.is_featured), [photos])

  const albums = useMemo(() => {
    const counts = new Map()
    photos.forEach((p) => counts.set(p.album, (counts.get(p.album) ?? 0) + 1))
    return [{ value: 'all', label: 'All events', count: photos.length }, ...[...counts].map(([value, count]) => ({ value, label: value, count }))]
  }, [photos])
  const years = useMemo(() => [...new Set(photos.map((p) => p.year).filter(Boolean))].sort((a, b) => b - a), [photos])

  const visible = useMemo(
    () => photos.filter((p) => (album === 'all' || p.album === album) && (year === 'all' || String(p.year) === year)),
    [photos, album, year],
  )

  const open = (items, index) => setViewer({ items: items.map(toItem), index })
  const reset = () => { setAlbum('all'); setYear('all') }

  return (
    <>
      <title>Gallery — MNEC</title>
      <PageHeader title="Gallery">Moments from MNEC events, competitions and visits.</PageHeader>
      <Container className="py-10 sm:py-14">
        <div aria-busy={query.loading}>
          <QueryBoundary
            query={query}
            skeleton={<Skeleton className="aspect-[16/8] w-full" />}
            empty={<EmptyState title="No photos yet">Event photos will be added here as they are published.</EmptyState>}
          >
            {() => (
              <>
                {featured.length > 0 && (
                  <section aria-label="Featured photos" className="mb-12">
                    <FeaturedSlider photos={featured} onOpen={(i) => open(featured, i)} />
                  </section>
                )}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <FilterChips label="Filter photos by event" options={albums} value={album} onChange={setAlbum} />
                  {years.length > 0 && (
                    <Select aria-label="Filter photos by year" value={year} onChange={(e) => setYear(e.target.value)} className="lg:w-40">
                      <option value="all">All years</option>
                      {years.map((y) => <option key={y} value={y}>{y}</option>)}
                    </Select>
                  )}
                </div>

                {visible.length === 0 ? (
                  <EmptyState
                    className="mt-8"
                    title="No photos match those filters"
                    action={<Button variant="outline" onClick={reset}>Clear filters</Button>}
                  />
                ) : (
                  <>
                    <p className="mt-6 text-sm text-muted" aria-live="polite">{visible.length} photo{visible.length === 1 ? '' : 's'}</p>
                    <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {visible.map((p, i) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => open(visible, i)}
                            aria-label={`View photo${p.title ? `: ${p.title}` : ` from ${p.album}`}`}
                            className="group relative block aspect-[4/3] w-full overflow-hidden rounded-md bg-navy-100"
                          >
                            <img
                              src={p.image_url}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                            />
                            {p.title && (
                              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/80 to-transparent px-3 pb-2 pt-8 text-left text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                {p.title}
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </QueryBoundary>
        </div>
      </Container>

      <Lightbox
        items={viewer.items}
        index={viewer.index}
        onIndex={(i) => setViewer((v) => ({ ...v, index: i }))}
        onClose={() => setViewer((v) => ({ ...v, index: null }))}
      />
    </>
  )
}
