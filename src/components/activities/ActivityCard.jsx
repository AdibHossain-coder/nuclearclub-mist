import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { LABELS, activityWhen } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CoverFallback from '@/components/ui/CoverFallback'
import TiltCard from '@/components/ui/TiltCard'

export default function ActivityCard({ activity }) {
  const when = activityWhen(activity)
  return (
    <TiltCard accent={activity.is_featured ? 'fuel' : 'glow'}>
      <Link to={`/activities#${activity.slug}`} className="group flex h-full flex-col">
        {activity.cover_image_url ? (
          <div className="aspect-[16/9] w-full overflow-hidden border-b border-line">
            <img
              src={activity.cover_image_url}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <CoverFallback className="aspect-[16/9] w-full border-b border-line" />
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="glow">{LABELS.activity[activity.category] ?? 'Activity'}</Badge>
            {activity.is_featured && <Badge tone="fuel">Featured</Badge>}
          </div>
          <h3 className="mt-3 text-xl transition-colors group-hover:text-glow-700">{activity.title}</h3>
          {when && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
              <CalendarDays className="size-4" aria-hidden="true" />
              {when}
            </p>
          )}
          {activity.summary && <p className="mt-3 line-clamp-3 text-[0.95rem] text-muted">{activity.summary}</p>}
        </div>
      </Link>
    </TiltCard>
  )
}
