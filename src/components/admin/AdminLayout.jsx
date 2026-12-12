import { NavLink, Outlet } from 'react-router-dom'
import {
  CalendarDays, ClipboardCheck, GraduationCap, Images, LayoutDashboard, Library,
  Newspaper, ShieldCheck, UserPen, UserPlus, Users, UsersRound,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import Container from '@/components/ui/Container'

const groups = [
  { label: 'Review', items: [
    { to: '/admin', label: 'Overview', Icon: LayoutDashboard, end: true },
    { to: '/admin/requests', label: 'Membership requests', Icon: UserPlus },
    { to: '/admin/edit-requests', label: 'Edit requests', Icon: UserPen },
    { to: '/admin/moderation', label: 'Article moderation', Icon: ClipboardCheck },
  ] },
  { label: 'People', items: [
    { to: '/admin/members', label: 'Members', Icon: Users },
    { to: '/admin/admins', label: 'Admins', Icon: ShieldCheck },
  ] },
  { label: 'Content', items: [
    { to: '/admin/news', label: 'News', Icon: Newspaper },
    { to: '/admin/activities', label: 'Activities', Icon: CalendarDays },
    { to: '/admin/panel', label: 'Panel', Icon: UsersRound },
    { to: '/admin/alumni', label: 'Alumni', Icon: GraduationCap },
    { to: '/admin/resources', label: 'Resources', Icon: Library },
    { to: '/admin/gallery', label: 'Gallery', Icon: Images },
  ] },
]

const linkClass = ({ isActive }) =>
  cn(
    'flex items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium',
    isActive ? 'bg-navy-900 text-white' : 'text-navy-800 hover:bg-navy-100',
  )

export const adminNav = groups

/** Shell for every /admin page: sidebar on desktop, horizontal tabs on small screens. */
export default function AdminLayout() {
  return (
    <>
      <title>Admin — MNEC</title>
      <Container className="py-8 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
          <aside className="min-w-0">
            {/* small screens: one scrollable row */}
            <nav aria-label="Admin" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 lg:hidden">
              {groups.flatMap((g) => g.items).map(({ to, label, end }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}>{label}</NavLink>
              ))}
            </nav>
            {/* desktop: grouped sidebar */}
            <nav aria-label="Admin" className="sticky top-24 hidden space-y-6 lg:block">
              {groups.map((g) => (
                <div key={g.label}>
                  <p className="px-3 pb-1.5 text-xs font-semibold text-muted">{g.label}</p>
                  <ul className="space-y-0.5">
                    {g.items.map(({ to, label, Icon, end }) => (
                      <li key={to}>
                        <NavLink to={to} end={end} className={linkClass}>
                          <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>
          <section className="min-w-0"><Outlet /></section>
        </div>
      </Container>
    </>
  )
}
