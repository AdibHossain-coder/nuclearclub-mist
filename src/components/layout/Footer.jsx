import { Link } from 'react-router-dom'
import { ExternalLink, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { club, navLinks } from '@/lib/club'
import Container from '@/components/ui/Container'
import Logo from './Logo'

const external = [
  { href: club.links.facebook, label: 'MNEC on Facebook' },
  { href: club.links.nse, label: 'Department of NSE, MIST' },
  { href: club.links.mistClub, label: 'MIST club directory' },
]

export default function Footer() {
  return (
    <footer className="on-dark mt-24 border-t border-cyan-400/20 bg-navy-950 text-slate-100 hex-grid-bg">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link to="/" aria-label="MNEC home" className="text-white"><Logo emblem onDark /></Link>
          <p className="mt-5 max-w-md border-l-2 border-cyan-400/50 pl-3.5 text-sm leading-relaxed text-slate-300">
            {club.charter}
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
            <ShieldCheck className="size-3.5" /> {club.motto}
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-slate-300 transition-colors hover:text-cyan-300">{l.label}</Link>
              </li>
            ))}
            <li><Link to="/register" className="text-slate-300 transition-colors hover:text-cyan-300">Apply</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-cyan-400" aria-hidden="true" />
              <a href={`mailto:${club.email}`} className="hover:text-white">{club.email}</a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{club.hostShort}, {club.address}</span>
            </li>
            {external.map((l) => (
              <li key={l.href} className="flex gap-2.5">
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-cyan-400" aria-hidden="true" />
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-1 py-5 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {club.name} ({club.shortName}), {club.host}.</p>
          <p>Safe Nuclear Energy Awareness · MIST Scholar &amp; Industry Career Seminars.</p>
        </Container>
      </div>
    </footer>
  )
}
