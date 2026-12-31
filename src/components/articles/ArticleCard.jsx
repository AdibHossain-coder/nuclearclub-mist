import { Link } from 'react-router-dom'
import { formatDate, truncate } from '@/lib/format'
import { tagLabel } from '@/lib/tags'

/** Text-first editorial article card with smooth top-rule color transition. */
export default function ArticleCard({ article, showCover = false }) {
  const tags = article.tags ?? []
  return (
    <Link
      to={`/articles/${article.slug}`}
      className="group flex h-full flex-col border-t-2 border-navy-900 pt-4 transition-all duration-300 hover:-translate-y-1 hover:border-glow-500"
    >
      {showCover && article.cover_image_url && (
        <div className="mb-4 aspect-[16/9] w-full overflow-hidden rounded-md border border-line">
          <img
            src={article.cover_image_url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        </div>
      )}
      <p className="text-sm font-medium text-glow-700">{tags.length > 0 ? tagLabel(tags[0]) : 'Article'}</p>
      <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug transition-colors duration-200 group-hover:text-glow-700">
        {article.title}
      </h3>
      {article.excerpt && <p className="mt-3 line-clamp-3 text-muted">{truncate(article.excerpt, 200)}</p>}
      {tags.length > 1 && (
        <p className="mt-3 text-sm text-muted">{tags.slice(1, 4).map((t) => `#${t}`).join('  ')}</p>
      )}
      <p className="mt-auto pt-4 text-sm text-muted">
        <span className="font-medium text-navy-900">{article.author_name}</span>
        {article.published_at && <> · <time dateTime={article.published_at}>{formatDate(article.published_at)}</time></>}
      </p>
    </Link>
  )
}
