import { Link } from 'react-router-dom'
import { LABELS, formatDate, truncate } from '@/lib/format'
import Badge from '@/components/ui/Badge'
import CoverFallback from '@/components/ui/CoverFallback'
import TiltCard from '@/components/ui/TiltCard'

/** variant="feature": large 3D card with cover. variant="row": compact, for stacked lists. */
export default function NewsCard({ item, variant = 'feature' }) {
  const meta = (
    <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
      <Badge tone="neutral">{LABELS.news[item.category] ?? 'News'}</Badge>
      <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
    </p>
  )

  if (variant === 'row') {
    return (
      <Link
        to={`/news/${item.slug}`}
        className="group block border-t border-line py-5 transition-transform duration-200 first:border-t-0 first:pt-0 hover:translate-x-1"
      >
        {meta}
        <h3 className="mt-2 text-lg transition-colors group-hover:text-glow-700">{item.title}</h3>
        {item.excerpt && <p className="mt-1.5 line-clamp-2 text-[0.95rem] text-muted">{truncate(item.excerpt, 140)}</p>}
      </Link>
    )
  }

  return (
    <TiltCard accent="glow">
      <Link to={`/news/${item.slug}`} className="group flex h-full flex-col">
        {item.cover_image_url ? (
          <div className="aspect-[16/8] w-full overflow-hidden border-b border-line">
            <img
              src={item.cover_image_url}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <CoverFallback className="aspect-[16/8] w-full border-b border-line" />
        )}
        <div className="p-6">
          {meta}
          <h3 className="mt-3 text-2xl transition-colors group-hover:text-glow-700">{item.title}</h3>
          {item.excerpt && <p className="mt-2 line-clamp-3 text-muted">{truncate(item.excerpt, 220)}</p>}
        </div>
      </Link>
    </TiltCard>
  )
}

/** Feed row for the News page: date and category on the left, headline and excerpt in the middle. */
export function NewsFeedRow({ item }) {
  return (
    <Link
      to={`/news/${item.slug}`}
      className="group grid gap-3 border-t border-line py-7 transition-colors first:border-t-0 hover:bg-surface/60 sm:grid-cols-[9rem_1fr] md:grid-cols-[9rem_1fr_13rem] md:gap-8 sm:px-3 sm:rounded-lg"
    >
      <div className="text-sm text-muted">
        <time dateTime={item.published_at}>{formatDate(item.published_at)}</time>
        <div className="mt-2"><Badge tone="neutral">{LABELS.news[item.category] ?? 'News'}</Badge></div>
      </div>
      <div>
        <h2 className="text-2xl transition-colors group-hover:text-glow-700">{item.title}</h2>
        {item.excerpt && <p className="mt-2 text-muted">{truncate(item.excerpt, 240)}</p>}
      </div>
      {item.cover_image_url && (
        <div className="hidden aspect-[4/3] w-full overflow-hidden rounded-md md:block">
          <img
            src={item.cover_image_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
    </Link>
  )
}
