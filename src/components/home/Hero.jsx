import { Link } from 'react-router-dom'
import { Briefcase, ShieldCheck, Sparkles } from 'lucide-react'
import { club } from '@/lib/club'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import HeroLattice from './HeroLattice'
import ReactorCore3D from './ReactorCore3D'

export default function Hero() {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-950 text-white">
      <img
        src={`${import.meta.env.BASE_URL}images/hero-plant.webp`}
        alt=""
        width="1472"
        height="832"
        fetchPriority="high"
        decoding="async"
        aria-hidden="true"
        className="absolute inset-0 -z-30 h-full w-full object-cover object-[72%_center] opacity-40"
      />
      {/* Animated Neutron-Track & Hexagonal Fuel Lattice Layer */}
      <HeroLattice className="pointer-events-none absolute inset-y-0 right-0 -z-20 h-full w-full opacity-55 lg:w-3/4" />

      {/* Deep Volumetric Containment Overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-br from-[#030a15]/95 via-[#06162a]/85 to-[#041020]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-cyan-400/15 blur-[110px]"
      />

      <Container className="grid items-center gap-12 py-16 sm:py-22 lg:grid-cols-12 lg:py-26">
        <div className="lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1 text-xs font-mono uppercase tracking-wider text-cyan-300">
              <span className="size-2 animate-ping rounded-full bg-cyan-400" />
              MIST · Dept. of NSE
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 text-xs font-mono uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="size-3.5" />
              Safe Nuclear Energy Advocacy
            </span>
          </div>

          <h1 className="max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
            Safe Nuclear Energy.{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-amber-300 bg-clip-text text-transparent">
              Future-Ready Engineers.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-lg font-medium text-cyan-100/90">{club.tagline}</p>

          {/* Official MNEC Charter Glass Callout */}
          <div className="mt-6 max-w-2xl rounded-xl border border-cyan-400/25 border-l-4 border-l-cyan-400 bg-[#051224]/80 p-4 backdrop-blur-md sm:p-5">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-amber-300">
              <Sparkles className="size-3.5" /> Official Club Mandate — {club.shortName}
            </p>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-[0.95rem]">
              “{club.charter}”
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button to="/register" variant="accent" size="lg">
              Apply for Membership
            </Button>
            <Button
              to="/activities"
              variant="outline"
              size="lg"
              className="border-cyan-400/40 bg-cyan-400/10 text-white hover:border-cyan-300 hover:bg-cyan-400/20 hover:text-white"
            >
              <Briefcase className="size-4 text-amber-300" />
              Seminars &amp; Activities
            </Button>
          </div>

          <p className="mt-5 text-sm text-slate-300">
            Already an approved member?{' '}
            <Link to="/login" className="font-medium text-cyan-300 underline underline-offset-4 hover:text-white">
              Log in to Dashboard
            </Link>
          </p>
        </div>

        <div className="lg:col-span-5">
          <ReactorCore3D />
        </div>
      </Container>
    </section>
  )
}
