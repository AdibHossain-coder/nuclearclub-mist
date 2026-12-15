import { ExternalLink, Mail, MapPin } from 'lucide-react'
import { about, club, department } from '@/lib/club'
import JoinCta from '@/components/home/JoinCta'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'
import TiltCard from '@/components/ui/TiltCard'

const contactLinks = [
  { href: club.links.facebook, label: 'MNEC on Facebook' },
  { href: club.links.nse, label: 'Department of Nuclear Science and Engineering' },
  { href: club.links.mistClub, label: 'MIST club directory' },
]

export default function About() {
  return (
    <>
      <title>About — MNEC</title>

      <header className="relative overflow-hidden border-b border-line bg-surface hex-grid-bg">
        <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <div>
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-glow-500/35 bg-glow-100 px-3 py-1 font-mono text-xs uppercase tracking-widest text-glow-700">
              Official Charter · MIST NSE
            </span>
            <h1 className="max-w-3xl text-4xl sm:text-5xl">About {club.name}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">{about.intro}</p>
          </div>
          <img
            src={`${import.meta.env.BASE_URL}images/mnec-logo.webp`}
            alt="MIST Nuclear Engineering Club emblem, established 2023"
            width="640"
            height="640"
            className="hidden size-56 rounded-2xl object-contain drop-shadow-[0_0_25px_rgba(25,181,216,0.3)] lg:block xl:size-64"
          />
        </Container>
      </header>

      {/* Mission + purposes */}
      <section className="py-16 sm:py-20" aria-labelledby="mission">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
            <h2 id="mission" className="text-3xl">Our official charter &amp; mission</h2>
            <div className="mt-5 rounded-xl border border-glow-500/30 border-l-4 border-l-glow-500 bg-surface p-5 shadow-lift">
              <p className="text-lg leading-relaxed">“{about.mission}”</p>
            </div>
            <p className="mt-6 border-l-[3px] border-fuel-500 pl-4 text-lg font-medium text-fuel-700">
              {club.motto}
            </p>
          </div>
          <div>
            <h2 className="text-3xl">Our purposes</h2>
            <ol className="mt-5">
              {about.purposes.map((p, i) => (
                <li key={p} className="grid grid-cols-[3rem_1fr] border-t border-line py-4 last:border-b">
                  <span className="font-mono font-semibold tabular-nums text-glow-700">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* What we do */}
      <section className="border-y border-line bg-surface/60 py-16 sm:py-20" aria-labelledby="what-we-do">
        <Container>
          <h2 id="what-we-do" className="text-3xl">What we do</h2>
          <Reveal>
            <dl className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {about.pillars.map((p, i) => (
                <TiltCard
                  key={p.title}
                  accent={i % 3 === 0 ? 'fuel' : i % 3 === 1 ? 'ok' : 'glow'}
                  className="p-6"
                >
                  <span className="font-mono text-xs text-glow-700">PILLAR 0{i + 1}</span>
                  <dt className="mt-2 text-lg font-semibold">{p.title}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">{p.text}</dd>
                </TiltCard>
              ))}
            </dl>
          </Reveal>
          <p className="mt-10 max-w-3xl text-sm text-muted">{about.timeline}</p>
        </Container>
      </section>

      {/* Connection to the department */}
      <section className="on-dark bg-navy-900 py-16 text-white sm:py-20" aria-labelledby="nse">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 id="nse" className="text-3xl">Rooted in the Department of Nuclear Science and Engineering</h2>
            <p className="mt-5 text-slate-200">
              MNEC is the official student society of the {club.department} at {club.host}. The club
              works under the department&apos;s supervision and extends what students learn in class.
            </p>
            <p className="mt-4 text-slate-200">{department.history}</p>
            <p className="mt-4 text-slate-300">{department.ecosystem}</p>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg text-amber-400">Programs</h3>
              <ul className="mt-3 space-y-2">
                {department.programs.map((p) => (
                  <li key={p} className="border-t border-white/10 pt-2 text-slate-200">{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg text-amber-400">Department vision</h3>
              <p className="mt-2 text-slate-200">{department.vision}</p>
            </div>
            <div>
              <h3 className="text-lg text-amber-400">Department mission</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-200">
                {department.mission.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Contact */}
      <section className="py-16 sm:py-20" aria-labelledby="contact">
        <Container>
          <h2 id="contact" className="text-3xl">Contact</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <TiltCard accent="glow" className="p-6">
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <Mail className="mt-1 size-5 shrink-0 text-glow-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm text-muted">Email</p>
                    <a href={`mailto:${club.email}`} className="text-lg font-medium text-glow-700 underline underline-offset-4">
                      {club.email}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-1 size-5 shrink-0 text-fuel-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm text-muted">Address</p>
                    <p className="text-lg">{club.department}, {club.host}, {club.address}</p>
                  </div>
                </li>
              </ul>
            </TiltCard>

            <TiltCard accent="fuel" className="p-6">
              <ul className="space-y-3">
                {contactLinks.map((l) => (
                  <li key={l.href} className="border-t border-line pt-3 first:border-t-0 first:pt-0">
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-medium text-glow-700 hover:underline"
                    >
                      {l.label}<ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </TiltCard>
          </div>
        </Container>
      </section>

      <JoinCta />
    </>
  )
}
