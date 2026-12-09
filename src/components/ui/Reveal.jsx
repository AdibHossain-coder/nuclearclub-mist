import { motion } from 'framer-motion'

/**
 * Scroll-reveal for a block that enters once. Use sparingly — on a list or grid
 * as a whole, not on every card. Honors prefers-reduced-motion via <MotionConfig>.
 */
export default function Reveal({ children, delay = 0, className, as = 'div' }) {
  const Tag = motion[as] ?? motion.div
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  )
}
