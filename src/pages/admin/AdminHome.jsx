import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useQuery } from '@/hooks/useQuery'
import AdminPage from '@/components/admin/AdminPage'
import { adminNav } from '@/components/admin/AdminLayout'
import QueryBoundary from '@/components/ui/QueryBoundary'
import Skeleton from '@/components/ui/Skeleton'

const count = (table, apply) => {
  let q = supabase.from(table).select('*', { count: 'exact', head: true })
  if (apply) q = apply(q)
  return q
}

async function loadCounts() {
  const [pending, members, available, claimed] = await Promise.all([
    count('articles', (q) => q.eq('status', 'pending')),
    count('profiles'),
    count('valid_memberships', (q) => q.eq('is_claimed', false)),
    count('valid_memberships', (q) => q.eq('is_claimed', true)),
  ])
  const error = [pending, members, available, claimed].find((r) => r.error)?.error ?? null
  return { error, data: error ? null : { pending: pending.count, members: members.count, available: available.count, claimed: claimed.count } }
}

function Stat({ label, value, to, urgent }) {
  return (
    <Link
      to={to}
      className="rounded-lg border border-line bg-white p-5 transition-shadow hover:shadow-lift"
    >
      <p className={`text-4xl font-semibold tabular-nums ${urgent && value > 0 ? 'text-fuel-700' : ''}`}>{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </Link>
  )
}

export default function AdminHome() {
  const query = useQuery(loadCounts)
  return (
    <AdminPage title="Overview" description="What needs your attention, and shortcuts to everything you can manage.">
      <QueryBoundary
        query={query}
        skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>}
      >
        {(c) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Articles waiting for review" value={c.pending} to="/admin/moderation" urgent />
            <Stat label="Registered members" value={c.members} to="/admin/members" />
            <Stat label="Membership numbers available" value={c.available} to="/admin/memberships" />
            <Stat label="Membership numbers claimed" value={c.claimed} to="/admin/memberships" />
          </div>
        )}
      </QueryBoundary>

      <h2 className="mt-12 text-xl">Manage</h2>
      <div className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {adminNav.map((g) => (
          <div key={g.label}>
            <p className="text-sm font-semibold text-muted">{g.label}</p>
            <ul className="mt-2 border-t border-line">
              {g.items.filter((i) => i.to !== '/admin').map(({ to, label, Icon }) => (
                <li key={to} className="border-b border-line">
                  <Link to={to} className="flex items-center gap-2.5 py-2.5 text-sm font-medium hover:text-glow-700">
                    <Icon className="size-4 text-glow-700" aria-hidden="true" />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </AdminPage>
  )
}
