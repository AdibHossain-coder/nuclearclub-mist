import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, CircleCheck, LogOut, PenLine, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import MyArticles from '@/components/articles/MyArticles'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'

export default function Dashboard() {
  const { profile, isAdmin, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // One-time message handed over from the editor ("Article submitted…").
  const [flash] = useState(location.state?.flash ?? '')
  useEffect(() => {
    if (location.state?.flash) navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  return (
    <>
      <title>Dashboard — MNEC</title>
      <header className="border-b border-line bg-white">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-10 sm:py-12">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted">
              <Badge tone={isAdmin ? 'dark' : 'glow'}>{isAdmin ? 'Admin' : 'Member'}</Badge>
              <span className="font-mono">{profile?.membership_number}</span>
              {profile?.batch && <span>· Batch {profile.batch}</span>}
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl">Welcome, {profile?.full_name?.split(' ')[0] ?? 'member'}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to="/dashboard/articles/new"><PenLine className="size-4" aria-hidden="true" />Write an article</Button>
            <Button to="/resources" variant="outline"><BookOpen className="size-4" aria-hidden="true" />Open resources</Button>
            {isAdmin && <Button to="/admin" variant="outline"><ShieldCheck className="size-4" aria-hidden="true" />Admin</Button>}
          </div>
        </Container>
      </header>

      <Container className="py-10 sm:py-12">
        {flash && (
          <div role="status" className="mb-8 flex items-start gap-2.5 rounded-md border border-ok-700/25 bg-ok-100 px-4 py-3 text-ok-700">
            <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>{flash}</p>
          </div>
        )}

        <section aria-labelledby="my-articles">
          <h2 id="my-articles" className="text-2xl">My articles</h2>
          <p className="mt-1 mb-5 text-muted">
            Every article is reviewed by the club's admins before it appears on the Articles page.
          </p>
          <MyArticles />
        </section>

        <section className="mt-14 border-t border-line pt-8" aria-labelledby="account">
          <h2 id="account" className="text-2xl">Account</h2>
          <dl className="mt-4 grid max-w-xl gap-x-8 gap-y-3 sm:grid-cols-[10rem_1fr]">
            {[
              ['Name', profile?.full_name],
              ['Email', profile?.email],
              ['Student ID', profile?.student_id],
              ['Batch', profile?.batch],
              ['Membership number', profile?.membership_number],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="font-medium">{v ?? '—'}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 max-w-xl text-sm text-muted">
            To correct your name, student ID or batch, ask a club admin. They can update it for you.
          </p>
          <Button variant="outline" size="sm" className="mt-6" onClick={signOut}>
            <LogOut className="size-4" aria-hidden="true" />Log out
          </Button>
        </section>
      </Container>
    </>
  )
}
