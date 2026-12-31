import { memberSummary } from '@/lib/people'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, CircleCheck, LogOut, PenLine, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import MyArticles from '@/components/articles/MyArticles'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Container from '@/components/ui/Container'
import MemberAvatar from '@/components/ui/MemberAvatar'

export default function Dashboard() {
  const { profile, isAdmin, isSuperAdmin, signOut } = useAuth()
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
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-wrap items-center justify-between gap-6 py-10 sm:py-12">
          <div className="flex items-center gap-5">
            <MemberAvatar path={profile?.photo_path} name={profile?.full_name} className="size-20" />
            <div>
              <p className="flex items-center gap-2 text-sm text-muted">
                {isSuperAdmin ? <Badge tone="dark">Super admin</Badge> : <Badge tone={isAdmin ? 'dark' : 'glow'}>{isAdmin ? 'Admin' : 'Member'}</Badge>}
                <span>{profile ? memberSummary(profile) : ''}</span>
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl">Welcome, {profile?.full_name?.split(' ')[0] ?? 'member'}</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button to="/dashboard/articles/new"><PenLine className="size-4" aria-hidden="true" />Write an article</Button>
            <Button to="/dashboard/profile" variant="outline"><UserRound className="size-4" aria-hidden="true" />My profile</Button>
            <Button to="/resources" variant="outline"><BookOpen className="size-4" aria-hidden="true" />Resources</Button>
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

        <div className="mt-14 border-t border-line pt-8">
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="size-4" aria-hidden="true" />Log out
          </Button>
        </div>
      </Container>
    </>
  )
}
