import Container from './Container'

/** Top-of-page hero header with hexagonal reactor grid texture and Cherenkov accent badge. */
export default function PageHeader({ title, eyebrow = 'MIST Nuclear Engineering Club', children }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-surface hex-grid-bg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-surface/65 to-surface"
      />
      <Container className="relative py-12 sm:py-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-glow-500/35 bg-glow-100 px-3 py-1 text-xs font-mono uppercase tracking-widest text-glow-700">
          <span className="size-1.5 animate-ping rounded-full bg-glow-500" />
          {eyebrow}
        </div>
        <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-lg text-muted">{children}</p>}
      </Container>
    </header>
  )
}
