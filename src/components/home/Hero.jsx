import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { club } from '@/lib/club'
import { cn } from '@/lib/cn'
import { useTheme } from '@/context/ThemeContext'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'

const item = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
})

export default function Hero() {
  // Night photo + dark overlays in dark mode, daylight photo + blue overlays in light mode.
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const photo = dark ? { file: 'hero-plant.webp', w: 1472, h: 832 } : { file: 'hero-plant-day.webp', w: 2000, h: 857 }

  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-950 text-white">
      {/* Slow, cinematic image settle */}
      <motion.img
        key={photo.file}
        src={`${import.meta.env.BASE_URL}images/${photo.file}`}
        alt=""
        width={photo.w}
        height={photo.h}
        fetchPriority="high"
        decoding="async"
        aria-hidden="true"
        initial={{ scale: 1.05, opacity: 0.75 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 -z-30 h-full w-full object-cover object-[72%_center]"
      />

      {/* Readability scrims. Same strength in both themes so the photo is equally visible: solid tint on phones,
          a left-to-right fade on larger screens (text side dark, photo side clear). */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 md:bg-transparent',
          dark
            ? 'bg-navy-950/70 md:bg-[linear-gradient(90deg,rgb(5_20_36/0.9)_0%,rgb(5_20_36/0.66)_36%,rgb(5_20_36/0.16)_66%,rgb(5_20_36/0)_100%)]'
            : 'bg-navy-900/70 md:bg-[linear-gradient(90deg,rgb(10_33_56/0.9)_0%,rgb(10_33_56/0.66)_36%,rgb(10_33_56/0.16)_66%,rgb(10_33_56/0)_100%)]',
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 bottom-0 -z-10 h-16 bg-gradient-to-t to-transparent',
          dark ? 'from-navy-950/45' : 'from-navy-900/30',
        )}
      />

      <Container className="py-20 sm:py-28 lg:py-36">
        <motion.div {...item(0.05)}>
          <span className="inline-flex items-center gap-2 rounded-full border border-glow-500/35 bg-navy-900/75 px-3.5 py-1 text-xs font-medium tracking-wide text-glow-100 backdrop-blur-sm">
            <span className="size-2 rounded-full bg-glow-500 shadow-[0_0_8px_#16b7db]" />
            {club.department} · {club.hostShort}
          </span>
        </motion.div>

        <motion.h1
          {...item(0.14)}
          className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl"
        >
          {club.motto}
        </motion.h1>

        <motion.p {...item(0.23)} className="mt-6 max-w-xl text-xl font-normal text-slate-100 sm:text-[1.35rem]">
          {club.tagline}
        </motion.p>

        <motion.p {...item(0.31)} className={cn('mt-4 max-w-xl leading-relaxed', dark ? 'text-navy-300' : 'text-slate-100')}>
          The student-led academic and professional society of the {club.department} at {club.host}.
        </motion.p>

        <motion.div {...item(0.39)} className="mt-9 flex flex-wrap items-center gap-3.5">
          <Button
            to="/register"
            variant={dark ? 'accent' : 'primary'}
            size="lg"
            className={cn('group', !dark && 'ring-1 ring-white/40 hover:ring-white/70')}
          >
            Apply for membership
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Button>
          <Button
            to="/activities"
            variant="outline"
            size="lg"
            className={cn('text-white backdrop-blur-xs hover:border-white hover:bg-white/14 hover:text-white', dark ? 'border-white/30 bg-white/5' : 'border-white/60 bg-white/10')}
          >
            See our activities
          </Button>
        </motion.div>

        <motion.p {...item(0.46)} className={cn('mt-6 text-sm', dark ? 'text-navy-300' : 'text-slate-100')}>
          Already an approved member?{' '}
          <Link
            to="/login"
            className="font-medium text-white underline decoration-glow-500/70 underline-offset-4 transition-colors hover:text-glow-500"
          >
            Log in
          </Link>
        </motion.p>
      </Container>
    </section>
  )
}
