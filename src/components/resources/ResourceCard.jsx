import { LockOpen } from 'lucide-react'
import { LABELS } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CoverFallback from '@/components/ui/CoverFallback'
import FileButton from './FileButton'
import MembersOnlyBadge from './MembersOnlyBadge'

export default function ResourceCard({ resource, isMember, onPlay }) {
  const files = [...(resource.resource_files ?? [])].sort((a, b) => a.display_order - b.display_order)
  return (
    <article className="card-interactive group flex h-full flex-col overflow-hidden">
      {resource.thumbnail_url ? (
        <div className="aspect-[16/9] w-full overflow-hidden border-b border-line">
          <img
            src={resource.thumbnail_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        </div>
      ) : (
        <CoverFallback className="aspect-[16/9] w-full border-b border-line" />
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="flex flex-wrap items-center gap-2">
          <Badge tone="glow">{LABELS.resource[resource.category] ?? 'Resource'}</Badge>
          {isMember && <Badge tone="ok"><LockOpen className="size-3" aria-hidden="true" />Member access</Badge>}
        </p>
        <h2 className="mt-3 text-xl transition-colors duration-200 group-hover:text-glow-700">{resource.title}</h2>
        {resource.description && <p className="mt-2 text-[0.95rem] text-muted">{resource.description}</p>}
        {resource.tags?.length > 0 && (
          <p className="mt-3 text-sm text-muted">{resource.tags.slice(0, 4).map((t) => `#${t}`).join('  ')}</p>
        )}

        <div className="mt-auto pt-5">
          {!isMember ? (
            <MembersOnlyBadge />
          ) : files.length === 0 ? (
            <p className="text-sm text-muted">Files for this resource are coming soon.</p>
          ) : (
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {files.map((f) => <FileButton key={f.id} file={f} onPlay={onPlay} />)}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
