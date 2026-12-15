import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/cn'

const GLARE = {
  glow: 'rgba(25, 181, 216, 0.17)',
  fuel: 'rgba(230, 162, 60, 0.17)',
  ok: 'rgba(16, 185, 129, 0.16)',
}

const EDGE = {
  glow: 'from-transparent via-glow-500 to-transparent',
  fuel: 'from-transparent via-fuel-500 to-transparent',
  ok: 'from-transparent via-emerald-400 to-transparent',
}

/**
 * Interactive 3D perspective card with cursor-tracked spring tilt,
 * specular Cherenkov/Fuel spotlight glare, and glowing top laser line.
 */
export default function TiltCard({
  children,
  className,
  accent = 'glow',
  intensity = 8,
  as = 'div',
  ...props
}) {
  const ref = useRef(null)
  const [hovered, setHovered] = useState(false)

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)

  const spring = { damping: 22, stiffness: 260, mass: 0.6 }
  const rotateX = useSpring(useTransform(my, [0, 1], [intensity, -intensity]), spring)
  const rotateY = useSpring(useTransform(mx, [0, 1], [-intensity, intensity]), spring)

  const glareBg = useTransform(
    [useTransform(mx, [0, 1], ['0%', '100%']), useTransform(my, [0, 1], ['0%', '100%'])],
    ([gx, gy]) => `radial-gradient(380px circle at ${gx} ${gy}, ${GLARE[accent] ?? GLARE.glow}, transparent 72%)`,
  )

  function onMove(e) {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set(Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1))
    my.set(Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1))
  }

  function onLeave() {
    setHovered(false)
    mx.set(0.5)
    my.set(0.5)
  }

  const Tag = motion[as] ?? motion.div

  return (
    <div className="h-full" style={{ perspective: '1200px' }}>
      <Tag
        ref={ref}
        onMouseMove={onMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -5, scale: 1.012 }}
        transition={{ duration: 0.24 }}
        className={cn(
          'mnec-card relative h-full overflow-hidden rounded-xl border border-line bg-surface transition-shadow duration-300 hover:shadow-reactor',
          className,
        )}
        {...props}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
          style={{ opacity: hovered ? 1 : 0, background: glareBg }}
        />
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-6 top-0 z-20 h-[1.5px] bg-gradient-to-r transition-all duration-500',
            EDGE[accent] ?? EDGE.glow,
            hovered ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0',
          )}
        />
        <div className="relative z-20 flex h-full flex-col" style={{ transform: 'translateZ(14px)' }}>
          {children}
        </div>
      </Tag>
    </div>
  )
}
