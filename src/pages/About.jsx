import { ExternalLink, Mail, MapPin } from 'lucide-react'
import { about, club, department } from '@/lib/club'
import JoinCta from '@/components/home/JoinCta'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'

const contactLinks = [
  { href: club.links.facebook, label: 'MNEC on Facebook' },
  { href: club.links.nse, label: 'Department of Nuclear Science and Engineering' },
  { href: club.links.mistClub, label: 'MIST club directory' },
]

export default function About() {
  return (
    <>
      <title>About — MNEC</title>

      <header className="border-b border-line bg-surface">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-glow-700">
              {club.department} · {club.hostShort}
            </p>
            <h1 className="max-w-3xl text-4xl sm:text-5xl">About MNEC</h1>
            <p className="mt-6 max-w-3xl text-xl leading-relaxed text-navy-800">{about.intro}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <img
              src={`${import.meta.env.BASE_URL}images/mnec-logo.webp`}
              alt="MIST Nuclear Engineering Club emblem, established 2023"
              width="640"
              height="640"
              className="hidden size-60 object-contain lg:block xl:size-72"
            />
          </Reveal>
        </Container>
      </header>

      {/* Mission + purposes */}
      <section className="py-16 sm:py-20" aria-labelledby="mission">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
          <Reveal>
            <h2 id="mission" className="text-3xl">Our mission</h2>
            <p className="mt-5 text-lg leading-relaxed text-navy-800">{about.mission}</p>
            <p className="mt-6 border-l-[3px] border-fuel-500 pl-4 text-lg font-medium">{club.motto}</p>
          </Reveal>
          <Reveal delay={0.08}>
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
          </Reveal>
        </Container>
      </section>

      {/* What we do */}
      <section className="border-y border-line bg-surface py-16 sm:py-20" aria-labelledby="what-we-do">
        <Container>
          <h2 id="what-we-do" className="text-3xl">What we do</h2>
          <Reveal>
            <dl className="mt-8 grid gap-6 md:grid-cols-2">
              {about.pillars.map((p) => (
                <div key={p.title} className="card-interactive border-t-2 border-t-navy-900 p-6">
                  <dt className="text-lg font-semibold">{p.title}</dt>
                  <dd className="mt-2 leading-relaxed text-muted">{p.text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <p className="mt-10 max-w-3xl text-sm text-muted">{about.timeline}</p>
        </Container>
      </section>

      {/* Connection to the department */}
      <section className="on-dark bg-navy-900 py-16 text-white sm:py-20" aria-labelledby="nse">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <Reveal>
            <h2 id="nse" className="text-3xl">Rooted in the Department of Nuclear Science and Engineering</h2>
            <p className="mt-5 text-slate-200">
              MNEC is the official student society of the {club.department} at {club.host}. The club
              works under the department&apos;s supervision and extends what students learn in class.
            </p>
            <p className="mt-4 text-slate-200">{department.history}</p>
            <p className="mt-4 text-navy-300">{department.ecosystem}</p>
          </Reveal>

          <Reveal delay={0.08} className="space-y-8">
            <div>
              <h3 className="text-lg text-fuel-500">Programs</h3>
              <ul className="mt-3 space-y-2">
                {department.programs.map((p) => (
                  <li key={p} className="border-t border-white/10 pt-2 text-slate-100">{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg text-fuel-500">Department vision</h3>
              <p className="mt-2 text-slate-100">{department.vision}</p>
            </div>
            <div>
              <h3 className="text-lg text-fuel-500">Department mission</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-100">
                {department.mission.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Contact */}
      <section className="py-16 sm:py-20" aria-labelledby="contact">
        <Container>
          <h2 id="contact" className="text-3xl">Contact</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <ul className="space-y-4">
              <li className="flex gap-3">
                <Mail className="mt-1 size-5 shrink-0 text-glow-700" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">Email</p>
                  <a href={`mailto:${club.email}`} className="text-lg font-medium text-glow-700 underline underline-offset-4 hover:text-navy-900">
                    {club.email}
                  </a>
                </div>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-glow-700" aria-hidden="true" />
                <div>
                  <p className="text-sm text-muted">Address</p>
                  <p className="text-lg">{club.department}, {club.host}, {club.address}</p>
                </div>
              </li>
            </ul>
            <ul className="space-y-3">
              {contactLinks.map((l) => (
                <li key={l.href} className="border-t border-line pt-3">
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 font-medium text-glow-700 transition-colors hover:text-navy-900"
                  >
                    {l.label}
                    <ExternalLink className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <JoinCta />
    </>
  )
}
