import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'

export default function NotFound() {
  return (
    <Container className="py-24">
      <p className="text-sm font-medium text-glow-700">Error 404</p>
      <h1 className="mt-2 text-4xl">We can't find that page</h1>
      <p className="mt-3 max-w-xl text-muted">
        The link may be old or mistyped. Use the menu above, or head back to the home page.
      </p>
      <div className="mt-6 flex gap-3">
        <Button to="/">Back to home</Button>
        <Button to="/news" variant="outline">Read the news</Button>
      </div>
    </Container>
  )
}
