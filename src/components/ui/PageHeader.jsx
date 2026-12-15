import { motion } from 'framer-motion'
import Container from './Container'

/** Standard top-of-page block for inner pages with subtle smooth entrance. */
export default function PageHeader({ title, children }) {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
          {children && <p className="mt-4 max-w-2xl text-lg text-muted">{children}</p>}
        </motion.div>
      </Container>
    </header>
  )
}
