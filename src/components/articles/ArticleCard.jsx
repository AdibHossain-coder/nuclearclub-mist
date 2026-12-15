import { Link } from 'react-router-dom'
import { LABELS, formatDate, truncate } from '@/lib/format'
import TiltCard from '@/components/ui/TiltCard'

/** Member article card with 3D perspective hover tilt and Cherenkov top highlight. */
export default function ArticleCard({ article, showCover = false }) {
  return (
    <TiltCard accent="glow" className="p-5">
      <Link to={`/articles/${article.slug}`} className="group flex h-full flex-col">
        {showCover && article.cover_image_url && (
          <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-md border border-line">
            <img
              src={article.cover_image_url}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-glow-700">
          {LABELS.article[article.category] ?? 'Article'}
        </p>
        <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug transition-colors group-hover:text-glow-700">
          {article.title}
        </h3>
        {article.excerpt && <p className="mt-3 line-clamp-3 text-muted">{truncate(article.excerpt, 200)}</p>}
        {article.tags?.length > 0 && (
          <p className="mt-3 font-mono text-xs text-muted">
            {article.tags.slice(0, 3).map((t) => `#${t}`).join('  ')}
          </p>
        )}
        <p className="mt-auto border-t border-line pt-4 text-sm text-muted">
          <span className="font-medium text-navy-900">{article.author_name}</span>
          {article.published_at && <> · <time dateTime={article.published_at}>{formatDate(article.published_at)}</time></>}
        </p>
      </Link>
    </TiltCard>
  )
}
