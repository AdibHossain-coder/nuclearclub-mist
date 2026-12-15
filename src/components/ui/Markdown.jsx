import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { cn } from '@/lib/cn'

// remark-math marks equations with classes on <code> and <span>/<div>.
// Replace any existing className rule on `code` cleanly so duplicate rules never strip math classes.
const baseCodeAttrs = (defaultSchema.attributes?.code ?? []).filter(
  (attr) => !(Array.isArray(attr) && attr[0] === 'className'),
)

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...baseCodeAttrs, ['className', /^language-./, 'math-inline', 'math-display']],
    span: [...(defaultSchema.attributes?.span ?? []), ['className', 'math-inline', 'math-display']],
    div: [...(defaultSchema.attributes?.div ?? []), ['className', 'math-display']],
  },
}

const components = {
  a: ({ href = '', children }) => {
    const external = /^https?:\/\//i.test(href)
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>
    )
  },
  img: ({ src, alt }) => <img src={src} alt={alt ?? ''} loading="lazy" />,
  table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
}

/**
 * Markdown with GFM tables/task lists and LaTeX maths ($E=mc^2$ inline, $$…$$ as a block).
 * Raw HTML is never rendered. Order matters: sanitise the author's content first, THEN let KaTeX
 * generate its own (trusted) markup. KaTeX's `trust` option stays off.
 */
export default function Markdown({ children, className }) {
  return (
    <div className={cn('reading', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeSanitize, schema], [rehypeKatex, { strict: 'ignore', throwOnError: false }]]}
        components={components}
      >
        {children ?? ''}
      </ReactMarkdown>
    </div>
  )
}
