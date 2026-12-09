import Container from '@/components/ui/Container'
import { about } from '@/lib/club'

// Only facts documented in the club brief.
const stats = [
  { value: '2014', label: 'NSE Department raised at MIST' },
  { value: '40', label: 'students in the maiden batch, 2015' },
  { value: String(about.pillars.length), label: 'pillars of club activity' },
  { value: '2022', label: 'earliest documented club initiatives' },
]

export default function StatsBand() {
  return (
    <section aria-label="MNEC at a glance" className="on-dark bg-navy-900 text-white">
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`border-white/10 px-1 py-7 sm:px-6 ${i % 2 === 1 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i > 0 ? 'lg:border-l' : ''} ${i === 0 ? 'lg:pl-0' : ''}`}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-4xl font-semibold tabular-nums tracking-tight text-fuel-500 sm:text-5xl">{s.value}</span>
                <span className="mt-1 block text-sm text-navy-300" aria-hidden="true">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
