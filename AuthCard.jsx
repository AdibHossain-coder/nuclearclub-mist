import Container from '@/components/ui/Container'

/** Centered card used by login, register and password pages. */
export default function AuthCard({ title, intro, children, footer, wide = false }) {
  return (
    <Container className="py-12 sm:py-16">
      <div className={`mx-auto ${wide ? 'max-w-xl' : 'max-w-md'}`}>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 text-muted">{intro}</p>}
        <div className="mt-8 rounded-lg border border-line bg-surface p-6 sm:p-8">{children}</div>
        {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
      </div>
    </Container>
  )
}

export function FormAlert({ children, tone = 'danger' }) {
  if (!children) return null
  const cls = {
    danger: 'border-danger-700/25 bg-danger-100 text-danger-700',
    ok: 'border-ok-700/25 bg-ok-100 text-ok-700',
    info: 'border-fuel-500/40 bg-fuel-100 text-fuel-700',
  }[tone]
  return <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-md border px-3.5 py-3 text-sm ${cls}`}>{children}</div>
}
