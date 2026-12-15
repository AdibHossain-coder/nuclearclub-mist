import Container from '@/components/ui/Container'
import { about } from '@/lib/club'

const stats = [
  { value: '2014', label: 'NSE Department raised at MIST' },
  { value: '100%', label: 'Activities dedicated to Safe Nuclear Energy' },
  { value: String(about.pillars.length), label: 'Core technical & career seminar pillars' },
  { value: 'MIST × Org', label: 'Job seminars by scholars & industry experts' },
]

export default function StatsBand() {
  return (
    <section aria-label="MNEC at a glance" className="on-dark border-y border-cyan-400/20 bg-[#061527] text-white">
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`border-white/10 px-2 py-7 sm:px-6 ${i % 2 === 1 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i > 0 ? 'lg:border-l' : ''} ${i === 0 ? 'lg:pl-0' : ''}`}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-3xl font-bold tabular-nums tracking-tight text-amber-400 sm:text-4xl">
                  {s.value}
                </span>
                <span className="mt-1.5 block text-sm text-slate-300" aria-hidden="true">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
