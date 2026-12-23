import { about } from '@/lib/club'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'

const steps = [
  'Apply with your name, student ID, department, batch, photo and email.',
  'Confirm your email address using the link we send you.',
  'A club admin checks your details and approves your membership.',
  'Log in to read members-only resources and write articles.',
]

export default function JoinCta() {
  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24" aria-labelledby="join">
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <h2 id="join" className="text-3xl sm:text-4xl">Why join MNEC</h2>
          <ul className="mt-6 space-y-4">
            {about.whyJoin.map((point) => (
              <li key={point} className="flex gap-3 text-lg">
                <span aria-hidden="true" className="mt-2.5 size-2 shrink-0 rotate-45 bg-fuel-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.08}>
          <h3 className="text-xl">How to become a member</h3>
          <ol className="mt-4 space-y-3">
            {steps.map((s, i) => (
              <li key={s} className="grid grid-cols-[2rem_1fr] gap-x-3 text-muted">
                <span className="font-semibold tabular-nums text-glow-700">{i + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/register">Apply for membership</Button>
            <Button to="/login" variant="outline">Member login</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
