import { ExternalLink, Mail } from 'lucide-react'
import { cn } from '@/lib/cn'
import Avatar from '@/components/ui/Avatar'
import TiltCard from '@/components/ui/TiltCard'

const linkClass = 'inline-flex items-center gap-1 text-sm font-medium text-glow-700 hover:underline'

/**
 * Panel / alumni person with 3D perspective tilt.
 */
export default function PersonCard({ person, roleLine, meta }) {
  const vacant = !person.full_name
  return (
    <TiltCard
      as="article"
      accent={vacant ? 'fuel' : 'glow'}
      className={cn('p-5', vacant && 'border-dashed bg-surface/50')}
    >
      <div className="flex gap-4">
        <Avatar src={person.photo_url} name={person.full_name} className="size-20 shrink-0" />
        <div className="min-w-0">
          {roleLine && <p className="text-sm font-medium text-glow-700">{roleLine}</p>}
          <h3 className={cn('mt-0.5 text-xl', vacant && 'font-medium text-muted')}>
            {person.full_name ?? 'To be announced'}
          </h3>
          {meta && <p className="mt-0.5 text-sm text-muted">{meta}</p>}
          {person.bio && <p className="mt-2 line-clamp-3 text-sm text-muted">{person.bio}</p>}
          {(person.email || person.linkedin_url || person.facebook_url) && (
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              {person.email && (
                <a href={`mailto:${person.email}`} className={linkClass}>
                  <Mail className="size-3.5" aria-hidden="true" />Email
                </a>
              )}
              {person.linkedin_url && (
                <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  LinkedIn<ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
              {person.facebook_url && (
                <a href={person.facebook_url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Facebook<ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </TiltCard>
  )
}
