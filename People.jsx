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
import Skeleton from '@/components/ui/Skeleton'

const EARLIER = 'earlier'
const FIRST_YEAR = 2022 // the oldest committee on record; every year from here to now gets a tab
const grid = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

/** The year an executive row belongs to: its Year field, else the first year in its Term, else "this year" if current. */
function yearOf(row, currentYear) {
  if (Number.isInteger(row.year)) return row.year
  const m = /\b(?:19|20)\d{2}\b/.exec(row.term ?? '')
  if (m) return Number(m[0])
  return row.is_current ? currentYear : EARLIER
}

const meta = (p) => [p.designation, p.batch && `Batch ${p.batch}`].filter(Boolean).join(' · ')

function Section({ title, intro, children, headingId }) {
  return (
    <section className="py-10" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-2xl sm:text-3xl">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function PeopleGrid({ people }) {
  return (
    <ul className={grid}>
      {people.map((p) => (
        <li key={p.id}>
          <PersonTile person={p} role={p.role_title} meta={meta(p)} />
        </li>
      ))}
    </ul>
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
    <div role="tablist" aria-label="Committee year" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1.5 sm:w-fit">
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
              on ? 'pill-on font-semibold' : 'text-muted hover:text-navy-900',
            )}
          >
            {y === EARLIER ? 'Earlier' : y}
          </button>
        )
      })}
    </div>
  )
}

function ExecutiveCommittee({ rows }) {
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

  // Newest to oldest. Every year from FIRST_YEAR to now has a tab, plus any year found in the data (e.g. 2027).
  const years = useMemo(() => {
    const dataYears = [...byYear.keys()].filter((y) => y !== EARLIER)
    const top = Math.max(currentYear, ...dataYears)
    const bottom = Math.min(FIRST_YEAR, ...dataYears)
    const list = []
    for (let y = top; y >= bottom; y -= 1) list.push(y)
    if (byYear.has(EARLIER)) list.push(EARLIER)
    return list
  }, [byYear, currentYear])

  const [picked, setPicked] = useState(null)
  // Open on the sitting committee (this year) when it exists, else the newest year that has people.
  const defaultYear = byYear.has(currentYear) ? currentYear : (years.find((y) => byYear.has(y)) ?? years[0])
  const year = years.includes(picked) ? picked : defaultYear
  const people = byYear.get(year) ?? []

  return (
    <>
      <YearTabs years={years} value={year} onChange={setPicked} />
      <div id="panel-year" role="tabpanel" aria-labelledby={`panel-tab-${year}`} className="mt-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={year}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {people.length > 0 ? (
              <PeopleGrid people={people} />
            ) : (
              <EmptyState title={year === EARLIER ? 'Nobody here yet' : `The ${year} committee has not been added yet`}>
                Check back soon.
              </EmptyState>
            )}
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
        The people who run MNEC, and the alumni carrying its work forward.
      </PageHeader>

      <Container className="divide-y divide-line py-4 sm:py-8">
        <QueryBoundary
          query={panel}
          skeleton={<div className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-72" />)}</div>}
          empty={<EmptyState className="my-10" title="The panel has not been published yet">Check back soon.</EmptyState>}
        >
          {(rows) => {
            const advisors = rows.filter((r) => r.section === 'faculty_advisor' && r.is_current)
            const executive = rows.filter((r) => r.section !== 'faculty_advisor')
            return (
              <>
                {advisors.length > 0 && (
                  <Section headingId="advisor-heading" title="Faculty advisor" intro="The Department of Nuclear Science and Engineering supervises the club.">
                    <PeopleGrid people={advisors} />
                  </Section>
                )}
                <Section headingId="executive-heading" title="Executive committee">
                  <ExecutiveCommittee rows={executive} />
                </Section>
              </>
            )
          }}
        </QueryBoundary>
      </Container>

      <section id="alumni" aria-labelledby="alumni-heading" className="scroll-mt-24 border-t border-line bg-surface/40">
        <Container className="py-12 sm:py-16">
          <div className="mb-10 text-center">
            <h2 id="alumni-heading" className="text-3xl sm:text-4xl">Our Alumni</h2>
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
