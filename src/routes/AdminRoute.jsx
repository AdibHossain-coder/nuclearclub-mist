import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import Container from '@/components/ui/Container'
import Spinner from '@/components/ui/Spinner'
import Button from '@/components/ui/Button'

/** Admin-only routes. The database enforces the same rule with RLS; this is the UI side. */
export default function AdminRoute() {
  const { isLoggedIn, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <Container className="grid min-h-[50vh] place-items-center"><Spinner /></Container>
  }
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (!isAdmin) {
    return (
      <Container className="py-24">
        <h1 className="text-3xl">This area is for club administrators</h1>
        <p className="mt-3 max-w-xl text-muted">Your account does not have admin access.</p>
        <Button to="/dashboard" variant="outline" className="mt-6">Go to your dashboard</Button>
      </Container>
    )
  }
  return <Outlet />
}
