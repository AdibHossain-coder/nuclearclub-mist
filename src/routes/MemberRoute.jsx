import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import Container from '@/components/ui/Container'
import Spinner from '@/components/ui/Spinner'
import Button from '@/components/ui/Button'

/** Wrap member-only routes: <Route element={<MemberRoute />}>…</Route> */
export default function MemberRoute() {
  const { isLoggedIn, isMember, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Container className="grid min-h-[50vh] place-items-center"><Spinner /></Container>
  }
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (!isMember) {
    return (
      <Container className="py-24">
        <h1 className="text-3xl">Member access is switched off for this account</h1>
        <p className="mt-3 max-w-xl text-muted">
          Your account is signed in but does not currently have member access. Contact the club
          executives to restore it.
        </p>
        <Button to="/" variant="outline" className="mt-6">Back to home</Button>
      </Container>
    )
  }
  return <Outlet />
}
