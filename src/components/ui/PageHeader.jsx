import Container from './Container'

/** Standard top-of-page block for inner pages. Left-aligned, no decoration. */
export default function PageHeader({ title, children }) {
  return (
    <header className="border-b border-line bg-white">
      <Container className="py-12 sm:py-16">
        <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-lg text-muted">{children}</p>}
      </Container>
    </header>
  )
}
