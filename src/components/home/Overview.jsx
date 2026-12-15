import { Link } from 'react-router-dom'
import { ArrowRight, Atom, Briefcase, Building2, GraduationCap, ShieldCheck } from 'lucide-react'
import { about, club } from '@/lib/club'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'
import TiltCard from '@/components/ui/TiltCard'
import Button from '@/components/ui/Button'

const ICONS = [Atom, ShieldCheck, Briefcase]

export default function Overview() {
  return (
    <>
      {/* ---------------- THREE CORE MANDATE PILLARS (3D TILT) ---------------- */}
      <section className="py-20 sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-widest text-glow-700">
                Core Constitutional Mandate
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl">
                Safe Nuclear Energy &amp; Career Excellence at {club.hostShort}
              </h2>
              <p className="mt-4 text-lg text-muted">{about.intro}</p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-glow-700 hover:underline"
            >
              Full club charter <ArrowRight className="size-4" />
            </Link>
          </div>

          <Reveal>
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {about.mandates.map((m, i) => {
                const Icon = ICONS[i] ?? Atom
                return (
                  <TiltCard key={m.code} accent={m.accent} className="p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-lg border border-glow-500/30 bg-glow-100 text-glow-700">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-mono text-xs uppercase tracking-widest text-muted">
                        {m.code}
                      </span>
                    </div>
                    <p className="mt-5 font-mono text-xs uppercase tracking-wider text-glow-700">
                      {m.subtitle}
                    </p>
                    <h3 className="mt-1.5 text-xl font-semibold">{m.title}</h3>
                    <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-muted">
                      {m.description}
                    </p>
                    <div className="mt-6 border-t border-line pt-3.5 font-mono text-xs font-medium text-fuel-700">
                      {m.metric}
                    </div>
                  </TiltCard>
                )
              })}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ---------------- CAREER & JOB SEMINARS WITH SCHOLARS ---------------- */}
      <section className="border-t border-line bg-surface/50 py-20 hex-grid-bg sm:py-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-fuel-500/40 bg-fuel-100 px-3 py-1 font-mono text-xs uppercase tracking-wider text-fuel-700">
                <GraduationCap className="size-3.5" />
                MIST Scholars × Educational &amp; Professional Organizations
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl">
                Exploring Job Opportunities in Nuclear Engineering
              </h2>
              <p className="mt-3 text-muted">
                Dedicated career and job seminars conducted by scholars of MIST and partner nuclear
                organizations—connecting students with reactor operations, regulatory safety, medical physics,
                and international research fellowships.
              </p>
            </div>
            <Button to="/alumni" variant="outline">
              Meet Alumni in the Sector <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {about.careerSeminars.map((cs, i) => (
              <TiltCard key={cs.title} accent="fuel" className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded border border-fuel-500/35 bg-fuel-100 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-fuel-700">
                    {cs.badge}
                  </span>
                  <span className="font-mono text-xs text-muted">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold">{cs.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{cs.summary}</p>
                <div className="mt-5 space-y-2 rounded-lg border border-line bg-paper/70 p-3.5 text-xs">
                  <p className="flex items-start gap-2">
                    <GraduationCap className="mt-0.5 size-4 shrink-0 text-glow-700" />
                    <span>
                      <strong className="block font-mono text-[10px] uppercase text-muted">
                        Conducted By
                      </strong>
                      {cs.speakers}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Building2 className="mt-0.5 size-4 shrink-0 text-fuel-700" />
                    <span>
                      <strong className="block font-mono text-[10px] uppercase text-muted">
                        Partner Organization
                      </strong>
                      {cs.org}
                    </span>
                  </p>
                </div>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
