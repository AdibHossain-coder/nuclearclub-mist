import { Link } from 'react-router-dom'
import { club } from '@/lib/club'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'

export default function Hero() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-950 text-white">
      <img
        src="/images/hero-plant.webp"
        alt=""
        width="1472"
        height="832"
        fetchpriority="high"
        decoding="async"
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center]"
      />
      {/* Overlays keep the headline readable: even tint on mobile, left-to-right fade on larger screens. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy-950/60 md:bg-gradient-to-r md:from-navy-950/90 md:via-navy-950/55 md:to-navy-950/10" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-navy-950/80 to-transparent" />
      <Container className="py-20 sm:py-28 lg:py-36">
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          {club.motto}
        </h1>
        <p className="mt-6 max-w-xl text-xl text-navy-100">{club.tagline}</p>
        <p className="mt-4 max-w-xl text-navy-300">
          The student-led academic and professional society of the {club.department} at {club.host}.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button to="/register" variant="accent" size="lg">Join MNEC</Button>
          <Button to="/activities" variant="outline" size="lg" className="border-white/30 text-white hover:border-white hover:bg-white/10">
            See our activities
          </Button>
        </div>
        <p className="mt-5 text-sm text-navy-300">
          Already registered with a membership number?{' '}
          <Link to="/login" className="font-medium text-white underline underline-offset-4 hover:text-glow-500">Log in</Link>
        </p>
      </Container>
    </section>
  )
}
