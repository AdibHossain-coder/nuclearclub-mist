import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'

/** What a visitor sees instead of file links. */
export default function MembersOnlyBadge() {
  return (
    <div className="rounded-md border border-fuel-500/40 bg-fuel-100 px-3.5 py-3 text-fuel-700">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Lock className="size-4 shrink-0" aria-hidden="true" />
        Members only — log in with Membership ID to access
      </p>
      <p className="mt-1.5 text-sm">
        <Link to="/login" state={{ from: '/resources' }} className="font-medium underline underline-offset-4">Log in</Link>
        {' '}or{' '}
        <Link to="/register" className="font-medium underline underline-offset-4">register with your membership number</Link>.
      </p>
    </div>
  )
}
