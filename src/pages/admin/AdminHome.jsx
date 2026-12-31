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
  const results = await Promise.all([
    count('profiles', (q) => q.eq('role', 'member').eq('status', 'pending')),
    count('profile_change_requests', (q) => q.eq('status', 'pending')),
    count('articles', (q) => q.eq('status', 'pending')),
    count('profiles', (q) => q.eq('role', 'member').eq('status', 'approved')),
    count('profiles', (q) => q.eq('role', 'admin')),
    count('article_revisions', (q) => q.eq('status', 'pending')),
  ])
  const error = results.find((r) => r.error)?.error ?? null
  const [requests, edits, articles, members, admins, articleEdits] = results.map((r) => r.count)
  // new articles and edits to published ones both wait in the moderation queue
  return { error, data: error ? null : { requests, edits, articles: (articles ?? 0) + (articleEdits ?? 0), members, admins } }
}

function Stat({ label, value, to, urgent }) {
  return (
    <Link
      to={to}
      className="rounded-lg border border-line bg-surface p-5 transition-shadow hover:shadow-lift"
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
        skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>}
      >
        {(c) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label="Membership requests waiting" value={c.requests} to="/admin/requests" urgent />
            <Stat label="Edit requests waiting" value={c.edits} to="/admin/edit-requests" urgent />
            <Stat label="Articles waiting for review" value={c.articles} to="/admin/moderation" urgent />
            <Stat label="Approved members" value={c.members} to="/admin/members" />
            <Stat label="Admins" value={c.admins} to="/admin/admins" />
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
