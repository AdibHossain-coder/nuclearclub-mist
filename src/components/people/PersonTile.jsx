import { Mail } from 'lucide-react'
import { cn } from '@/lib/cn'
import Avatar from '@/components/ui/Avatar'

// lucide-react no longer ships brand icons, so these two are inline.
const LinkedInIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
  </svg>
)
const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.45c-.28-.04-1.24-.12-2.35-.12-2.32 0-3.9 1.4-3.9 4.02V10.5H7.7v3h2.65V21h3.15z" />
  </svg>
)

const iconLink =
  'grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-glow-500 hover:text-glow-700'

/**
 * One person: large square photo, name, role, social links.
 * Used for the panel and (inside the slider) for alumni.
 * A missing full_name means the role exists but nobody has been added yet ("To be announced").
 */
export default function PersonTile({ person, role, line, meta, className, inert = false }) {
  const vacant = !person.full_name
  const hasLinks = person.email || person.linkedin_url || person.facebook_url
  const name = person.full_name ?? 'To be announced'

  return (
    <article
      inert={inert}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-xl border',
        vacant ? 'border-dashed border-navy-300 bg-surface/50' : 'card-interactive',
        className,
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-navy-100">
        {person.photo_url ? (
          <img
            src={person.photo_url}
            alt={`Portrait of ${name}`}
            loading="lazy"
            draggable="false"
            className="size-full object-cover object-[center_22%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid size-full place-items-center bg-gradient-to-b from-navy-100 to-navy-300/40">
            <Avatar name={person.full_name} className="aspect-square w-1/2" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center px-4 pb-5 pt-4 text-center">
        <h3 className={cn('text-lg leading-snug', vacant && 'font-medium text-muted')}>{name}</h3>
        {role && <p className="mt-1 text-sm font-medium text-glow-700">{role}</p>}
        {line && <p className="mt-0.5 text-sm text-navy-800">{line}</p>}
        {meta && <p className="mt-0.5 text-xs text-muted">{meta}</p>}

        {hasLinks && (
          <div className="mt-auto flex items-center justify-center gap-2 pt-4">
            {person.linkedin_url && (
              <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`${name} on LinkedIn`} className={iconLink}>
                <LinkedInIcon className="size-4" />
              </a>
            )}
            {person.facebook_url && (
              <a href={person.facebook_url} target="_blank" rel="noopener noreferrer" aria-label={`${name} on Facebook`} className={iconLink}>
                <FacebookIcon className="size-4" />
              </a>
            )}
            {person.email && (
              <a href={`mailto:${person.email}`} aria-label={`Email ${name}`} className={iconLink}>
                <Mail className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
