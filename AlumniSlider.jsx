import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play } from 'lucide-react'
import Button from '@/components/ui/Button'
import PersonTile from './PersonTile'

const STEP_MS = 3600 // how long each card position stays before the row moves on by one card
const SLIDE_MS = 700

const countFor = (w) => (w >= 1280 ? 4 : w >= 1024 ? 3 : w >= 640 ? 2 : 1)

function usePerView() {
  const [n, setN] = useState(() => (typeof window === 'undefined' ? 1 : countFor(window.innerWidth)))
  useEffect(() => {
    const on = () => setN(countFor(window.innerWidth))
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return n
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

const roleLine = (a) => a.job_title
const orgLine = (a) => a.affiliation
const metaLine = (a) => [a.batch && `Batch ${a.batch}`, a.club_role && `MNEC: ${a.club_role}`].filter(Boolean).join(' · ')

/*
 * One row of alumni cards that advances by exactly one card at a time, forever.
 * The row is padded with copies of the first/last cards so it can loop without a visible jump.
 * It pauses while hovered or focused, has previous / next / pause buttons, and does not
 * auto-play for visitors who prefer reduced motion.
 */
function AlumniRow({ people, perView }) {
  const n = people.length
  const reduced = usePrefersReducedMotion()
  const canSlide = n > perView

  const [index, setIndex] = useState(perView) // position in `items` of the first visible card
  const [animate, setAnimate] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [playing, setPlaying] = useState(true)
  const trackRef = useRef(null)

  const items = useMemo(
    () => (canSlide ? [...people.slice(-perView), ...people, ...people.slice(0, perView)] : people),
    [people, perView, canSlide],
  )

  // Start over whenever the layout (cards per row) or the list changes.
  useEffect(() => {
    setAnimate(false)
    setIndex(perView)
  }, [perView, n])

  // Re-enable the slide animation one frame after an invisible jump.
  useEffect(() => {
    if (animate) return undefined
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)))
    return () => cancelAnimationFrame(id)
  }, [animate])

  // After sliding onto a copy, jump (invisibly) to the identical real card.
  const settle = useCallback(() => {
    if (!canSlide) return
    if (index >= perView + n) {
      setAnimate(false)
      setIndex(index - n)
    } else if (index < perView) {
      setAnimate(false)
      setIndex(index + n)
    }
  }, [canSlide, index, perView, n])

  useEffect(() => {
    if (reduced) settle() // no transition runs, so no transitionend either
  }, [reduced, settle])

  const running = canSlide && playing && !hovered && !focused && !reduced
  useEffect(() => {
    if (!running || !animate) return undefined
    const t = setTimeout(() => setIndex((i) => i + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [running, animate, index])

  const step = (d) => setIndex((i) => i + d)

  if (n === 0) return null

  // Few alumni: nothing to slide, just show them.
  if (!canSlide) {
    return (
      <ul className="flex flex-wrap justify-center gap-6">
        {people.map((a) => (
          <li key={a.id} className="w-full max-w-xs sm:w-64">
            <PersonTile person={a} role={roleLine(a)} line={orgLine(a)} meta={metaLine(a)} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Notable alumni"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}
    >
      <div className="-mx-3 -my-3 overflow-hidden px-0 py-3">
        <ul
          ref={trackRef}
          aria-live={running ? 'off' : 'polite'}
          onTransitionEnd={(e) => { if (e.target === trackRef.current && e.propertyName === 'transform') settle() }}
          className="flex motion-reduce:transition-none"
          style={{
            transform: `translate3d(${(-index * 100) / perView}%, 0, 0)`,
            transition: animate ? `transform ${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
          }}
        >
          {items.map((a, i) => {
            const visible = i >= index && i < index + perView
            return (
              <li
                key={`${a.id}-${i}`}
                aria-roledescription="slide"
                aria-hidden={!visible}
                className="shrink-0 grow-0 px-3"
                style={{ flexBasis: `${100 / perView}%` }}
              >
                <PersonTile person={a} role={roleLine(a)} line={orgLine(a)} meta={metaLine(a)} inert={!visible} />
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        <button type="button" onClick={() => step(-1)} aria-label="Previous alumnus" className={ctl}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing && !reduced ? 'Pause automatic sliding' : 'Start automatic sliding'}
          aria-pressed={playing && !reduced}
          disabled={reduced}
          className={`${ctl} disabled:opacity-40`}
        >
          {playing && !reduced ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next alumnus" className={ctl}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

const ctl =
  'grid size-10 place-items-center rounded-full border border-line bg-surface text-navy-800 transition-colors hover:border-glow-500 hover:text-glow-700'

const gridClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

/**
 * "Our Alumni": the sliding row, plus a "See more" button that swaps it for the full list.
 */
export default function AlumniSlider({ people, onToggle }) {
  const perView = usePerView()
  const [expanded, setExpanded] = useState(false)
  const hasMore = people.length > perView

  const toggle = () => {
    setExpanded((v) => !v)
    onToggle?.(!expanded)
  }

  return (
    <div>
      <motion.div key={expanded ? 'all' : 'row'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {expanded ? (
          <ul id="alumni-all" className={gridClass}>
            {people.map((a) => (
              <li key={a.id}>
                <PersonTile person={a} role={roleLine(a)} line={orgLine(a)} meta={metaLine(a)} />
              </li>
            ))}
          </ul>
        ) : (
          <AlumniRow people={people} perView={perView} />
        )}
      </motion.div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" onClick={toggle} aria-expanded={expanded} aria-controls={expanded ? 'alumni-all' : undefined}>
            {expanded ? 'See less' : 'See more'}
            {expanded ? <ChevronUp className="size-4" aria-hidden="true" /> : <ChevronDown className="size-4" aria-hidden="true" />}
          </Button>
        </div>
      )}
    </div>
  )
}
