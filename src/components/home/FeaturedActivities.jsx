import { useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, Keyboard } from 'swiper/modules'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useQuery } from '@/hooks/useQuery'
import ActivityCard from '@/components/activities/ActivityCard'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import QueryBoundary from '@/components/ui/QueryBoundary'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'

const COLUMNS =
  'id,title,slug,summary,category,event_date,end_date,year,period_label,cover_image_url,is_featured'

function CarouselSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-80" />)}
    </div>
  )
}

export default function FeaturedActivities() {
  const query = useQuery(() =>
    supabase
      .from('activities')
      .select(COLUMNS)
      .eq('is_published', true)
      .order('is_featured', { ascending: false })
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('year', { ascending: false, nullsFirst: false })
      .limit(8),
  )
  const [edge, setEdge] = useState({ start: true, end: false })
  const [swiper, setSwiper] = useState(null)
  const sync = (s) => setEdge({ start: s.isBeginning, end: s.isEnd })
  const showControls = !(edge.start && edge.end)

  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24" aria-labelledby="featured-activities">
      <Container>
        <SectionHeading
          id="featured-activities"
          title="Featured and recent activities"
          to="/activities"
          linkLabel="All activities"
        >
          Competitions, webinars, workshops and publications from across the club.
        </SectionHeading>

        <div className="mt-10">
          <QueryBoundary
            query={query}
            skeleton={<CarouselSkeleton />}
            empty={<EmptyState title="No activities published yet">Check back soon for upcoming events.</EmptyState>}
          >
            {(rows) => (
              <>
                <Swiper
                  modules={[A11y, Keyboard]}
                  keyboard={{ enabled: true }}
                  slidesPerView={1.12}
                  spaceBetween={16}
                  breakpoints={{
                    640: { slidesPerView: 2, spaceBetween: 20 },
                    1024: { slidesPerView: 3, spaceBetween: 24 },
                  }}
                  onSwiper={(s) => { setSwiper(s); sync(s) }}
                  onSlideChange={sync}
                  onResize={sync}
                  onBreakpoint={sync}
                  a11y={{ containerMessage: 'Featured activities carousel' }}
                >
                  {rows.map((a) => (
                    <SwiperSlide key={a.id} className="!h-auto">
                      <ActivityCard activity={a} />
                    </SwiperSlide>
                  ))}
                </Swiper>

                {showControls && (
                  <div className="mt-6 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => swiper?.slidePrev()}
                      disabled={edge.start}
                      aria-label="Previous activities"
                      className="grid size-11 place-items-center rounded-md border border-navy-900/25 text-navy-900 hover:bg-navy-900/5 disabled:opacity-35"
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => swiper?.slideNext()}
                      disabled={edge.end}
                      aria-label="Next activities"
                      className="grid size-11 place-items-center rounded-md border border-navy-900/25 text-navy-900 hover:bg-navy-900/5 disabled:opacity-35"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                )}
              </>
            )}
          </QueryBoundary>
        </div>
      </Container>
    </section>
  )
}
