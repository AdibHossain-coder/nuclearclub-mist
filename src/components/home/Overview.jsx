import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { about } from '@/lib/club'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'

export default function Overview() {
  return (
    <section className="py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-widest text-glow-700">Who we are</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Demystifying nuclear technology</h2>
          <p className="mt-5 text-lg leading-relaxed text-navy-800">{about.mission}</p>
          <p className="mt-4 leading-relaxed text-muted">{about.intro}</p>
          <Link
            to="/about"
            className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-glow-700 underline decoration-glow-500/50 underline-offset-4 transition-colors hover:text-navy-900"
          >
            More about MNEC
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <div>
          <h3 className="sr-only">What the club does</h3>
          <ol className="border-b border-line">
            {about.pillars.map((p, i) => (
              <motion.li
                key={p.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="group relative grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line px-3 py-5 transition-colors duration-200 hover:bg-surface/80 sm:px-4"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 rounded-full bg-glow-500 transition-transform duration-250 group-hover:scale-y-100"
                />
                <span className="pt-0.5 font-mono text-sm font-semibold tabular-nums text-glow-700">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-lg font-semibold leading-snug transition-colors group-hover:text-glow-700">
                    {p.title}
                  </p>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{p.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  )
}
