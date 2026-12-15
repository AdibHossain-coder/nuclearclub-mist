import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { club } from '@/lib/club'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import HeroLattice from './HeroLattice'

const item = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
})

export default function Hero() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-950 text-white">
      {/* Slow, cinematic image settle */}
      <motion.img
        src={`${import.meta.env.BASE_URL}images/hero-plant.webp`}
        alt=""
        width="1472"
        height="832"
        fetchPriority="high"
        decoding="async"
        aria-hidden="true"
        initial={{ scale: 1.05, opacity: 0.75 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 -z-30 h-full w-full object-cover object-[72%_center]"
      />

      {/* Ambient reactor-lattice neutron overlay softly blended on the right */}
      <HeroLattice className="pointer-events-none absolute inset-y-0 right-0 -z-20 hidden h-full w-3/5 opacity-30 mix-blend-screen md:block" />

      {/* Layered atmospheric navy-to-Cherenkov gradient for razor-sharp readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-navy-950/72 md:bg-gradient-to-r md:from-navy-950/95 md:via-navy-950/72 md:to-navy-950/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent"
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

        <motion.p {...item(0.31)} className="mt-4 max-w-xl leading-relaxed text-navy-300">
          The student-led academic and professional society of the {club.department} at {club.host}.
        </motion.p>

        <motion.div {...item(0.39)} className="mt-9 flex flex-wrap items-center gap-3.5">
          <Button to="/register" variant="accent" size="lg" className="group">
            Apply for membership
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Button>
          <Button
            to="/activities"
            variant="outline"
            size="lg"
            className="border-white/30 bg-white/5 text-white backdrop-blur-xs hover:border-white hover:bg-white/14 hover:text-white"
          >
            See our activities
          </Button>
        </motion.div>

        <motion.p {...item(0.46)} className="mt-6 text-sm text-navy-300">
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
