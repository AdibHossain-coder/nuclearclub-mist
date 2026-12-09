import { Link } from 'react-router-dom'
import { about } from '@/lib/club'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'

export default function Overview() {
  return (
    <section className="py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
        <div>
          <h2 className="text-3xl sm:text-4xl">Demystifying nuclear technology</h2>
          <p className="mt-5 text-lg text-navy-800">{about.mission}</p>
          <p className="mt-4 text-muted">{about.intro}</p>
          <Link to="/about" className="mt-6 inline-block text-sm font-medium text-glow-700 underline underline-offset-4 hover:text-navy-900">
            More about MNEC
          </Link>
        </div>

        <Reveal>
          <h3 className="sr-only">What the club does</h3>
          <ol className="border-b border-line">
            {about.pillars.map((p, i) => (
              <li key={p.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-t border-line py-5">
                <span className="pt-0.5 font-semibold tabular-nums text-glow-700">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="text-lg font-semibold leading-snug">{p.title}</p>
                  <p className="mt-1.5 text-[0.95rem] text-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>
    </section>
  )
}
