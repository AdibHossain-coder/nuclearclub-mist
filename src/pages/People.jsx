import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { club } from '@/lib/club'
import { cn } from '@/lib/cn'
import { useQuery } from '@/hooks/useQuery'
import PersonTile from '@/components/people/PersonTile'
import AlumniSlider from '@/components/people/AlumniSlider'
import Container from '@/components/ui/Container'
import EmptyState from '@/components/ui/EmptyState'
import PageHeader from '@/components/ui/PageHeader'
import QueryBoundary from '@/components/ui/QueryBoundary'
import SectionHeading from '@/components/ui/SectionHeading'
import Skeleton from '@/components/ui/Skeleton'

const EARLIER = 'earlier'
const cardWrap = 'w-full max-w-xs sm:w-64'

/** The year a panel row belongs to: the first 4-digit year in its Term ("2026–27", "Oct 2022 – May 2023"). */
function yearOf(row, currentYear) {
  const m = /\b(?:19|20)\d{2}\b/.exec(row.term ?? '')
  if (m) return Number(m[0])
  return row.is_current ? currentYear : EARLIER // no term yet: current members show under the current year
}

const meta = (p) => [p.designation, p.batch && `Batch ${p.batch}`].filter(Boolean).join(' · ')

function Group({ title, people }) {
  if (people.length === 0) return null
  return (
    <div className="mt-10 first:mt-0">
      <h3 className="text-center text-2xl sm:text-3xl">{title}</h3>
      <ul className="mt-6 flex flex-wrap justify-center gap-6">
        {people.map((p) => (
          <li key={p.id} className={cardWrap}>
            <PersonTile person={p} role={p.role_title} line={null} meta={meta(p)} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function YearTabs({ years, value, onChange }) {
  const refs = useRef({})
  const onKey = (e, i) => {
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? years.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const target = years[(next + years.length) % years.length]
    onChange(target)
    refs.current[target]?.focus()
  }
  return (
    <div className="flex justify-center">
      <div role="tablist" aria-label="Panel year" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1.5">
        {years.map((y, i) => {
          const on = y === value
          return (
            <button
              key={y}
              ref={(el) => { refs.current[y] = el }}
              type="button"
              role="tab"
              id={`panel-tab-${y}`}
              aria-selected={on}
              aria-controls="panel-year"
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(y)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                'shrink-0 rounded-full px-5 py-2 text-sm font-medium transition-colors',
                on ? 'bg-fuel-500 font-semibold text-navy-950' : 'text-muted hover:text-navy-900',
              )}
            >
              {y === EARLIER ? 'Earlier' : y}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PanelSection({ rows }) {
  const currentYear = new Date().getFullYear()
  const byYear = useMemo(() => {
    const map = new Map()
    for (const r of rows) {
      const y = yearOf(r, currentYear)
      if (!map.has(y)) map.set(y, [])
      map.get(y).push(r)
    }
    return map
  }, [rows, currentYear])

  const years = useMemo(() => {
    const nums = [...byYear.keys()].filter((y) => y !== EARLIER).sort((a, b) => b - a)
    return byYear.has(EARLIER) ? [...nums, EARLIER] : nums
  }, [byYear])

  const [picked, setPicked] = useState(null)
  const year = years.includes(picked) ? picked : years[0]
  const list = byYear.get(year) ?? []
  const advisors = list.filter((r) => r.section === 'faculty_advisor')
  const executive = list.filter((r) => r.section !== 'faculty_advisor')

  return (
    <>
      <YearTabs years={years} value={year} onChange={setPicked} />
      <div id="panel-year" role="tabpanel" aria-labelledby={`panel-tab-${year}`} className="mt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={year}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Group title="Faculty advisor" people={advisors} />
            <Group title={year === EARLIER ? 'Past leadership' : 'Executive committee'} people={executive} />
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  )
}

export default function People() {
  const { hash } = useLocation()
  const panel = useQuery(() =>
    supabase.from('panel_members').select('*').order('display_order', { ascending: true }).order('created_at'),
  )
  const alumni = useQuery(() =>
    supabase.from('alumni').select('*').eq('is_published', true).order('display_order').order('full_name'),
  )

  // Links like /people#alumni: the section exists only after this page has mounted, so scroll here.
  useEffect(() => {
    if (hash === '#alumni' && !alumni.loading) document.getElementById('alumni')?.scrollIntoView()
  }, [hash, alumni.loading])

  return (
    <>
      <title>People — MNEC</title>
      <PageHeader title="People">
        The faculty advisor and executive committees who run MNEC, and the alumni carrying its work forward.
      </PageHeader>

      <Container as="section" aria-labelledby="panel-heading" className="py-12 sm:py-16">
        <SectionHeading id="panel-heading" title="Panel" className="mb-8">
          Choose a year to see who led the club.
        </SectionHeading>
        <QueryBoundary
          query={panel}
          skeleton={<div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}</div>}
          empty={<EmptyState title="The panel has not been published yet">Check back soon.</EmptyState>}
        >
          {(rows) => <PanelSection rows={rows} />}
        </QueryBoundary>
      </Container>

      <section id="alumni" aria-labelledby="alumni-heading" className="scroll-mt-24 border-t border-line bg-surface/40">
        <Container className="py-12 sm:py-16">
          <div className="mb-10 text-center">
            <h2 id="alumni-heading" className="text-3xl sm:text-4xl">Notable Alumni</h2>
            <p className="mx-auto mt-2 max-w-2xl text-muted">
              MNEC alumni and where their work has taken them.
            </p>
          </div>
          <QueryBoundary
            query={alumni}
            skeleton={<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72" />)}</div>}
            empty={
              <EmptyState title="The alumni list is being compiled">
                Are you an MNEC alumnus? Write to {club.email} and we'll add you.
              </EmptyState>
            }
          >
            {(rows) => <AlumniSlider people={rows} />}
          </QueryBoundary>
        </Container>
      </section>
    </>
  )
}
