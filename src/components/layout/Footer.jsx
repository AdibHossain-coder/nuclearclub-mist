import { Link } from 'react-router-dom'
import { ExternalLink, Mail, MapPin } from 'lucide-react'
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
    <footer className="on-dark mt-24 border-t border-white/10 bg-navy-950 text-slate-100">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" aria-label="MNEC home" className="text-white"><Logo emblem onDark /></Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-300">
            The student-led academic and professional society of the {club.department} at {club.host}.
          </p>
          <p className="mt-4 text-sm font-medium text-fuel-500">{club.motto}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-navy-300 transition-colors hover:text-white">{l.label}</Link>
              </li>
            ))}
            <li><Link to="/register" className="text-navy-300 transition-colors hover:text-white">Apply</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-300">
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-glow-500" aria-hidden="true" />
              <a href={`mailto:${club.email}`} className="transition-colors hover:text-white">{club.email}</a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-fuel-500" aria-hidden="true" />
              <span>{club.hostShort}, {club.address}</span>
            </li>
            {external.map((l) => (
              <li key={l.href} className="flex gap-2.5">
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-glow-500" aria-hidden="true" />
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-1 py-5 text-xs text-navy-300 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {club.name}, {club.host}.</p>
          <p>Peaceful applications of nuclear science and engineering.</p>
        </Container>
      </div>
    </footer>
  )
}
