import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Activity, ShieldCheck, Sliders, Zap } from 'lucide-react'

// Hexagonal-packed VVER-1200 / PWR fuel-rod & control-rod cross-section
const RODS = (() => {
  const list = []
  const radius = 3
  const spacing = 33
  let n = 0
  for (let q = -radius; q <= radius; q += 1) {
    for (let r = -radius; r <= radius; r += 1) {
      const s = -q - r
      if (Math.abs(s) <= radius) {
        const x = spacing * (1.5 * q)
        const y = spacing * ((Math.sqrt(3) / 2) * q + Math.sqrt(3) * r)
        const dist = Math.sqrt(q * q + r * r + s * s)
        const isControl =
          dist === 0 ||
          (Math.abs(q) === 1 && Math.abs(r) === 1 && s === 0) ||
          (Math.abs(q) === 2 && r === -1) ||
          (q === -1 && Math.abs(r) === 2)
        list.push({
          id: `FA-${String((n += 1)).padStart(2, '0')}`,
          q,
          r,
          x,
          y,
          dist,
          isControl,
        })
      }
    }
  }
  return list
})()

export default function ReactorCore3D() {
  const stageRef = useRef(null)
  const [insertion, setInsertion] = useState(32)
  const [hoveredRod, setHoveredRod] = useState(null)

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const spring = { damping: 20, stiffness: 210 }
  const rotateX = useSpring(useTransform(my, [0, 1], [14, -14]), spring)
  const rotateY = useSpring(useTransform(mx, [0, 1], [-14, 14]), spring)

  function onMove(e) {
    if (!stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    mx.set(Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1))
    my.set(Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1))
  }

  function onLeave() {
    mx.set(0.5)
    my.set(0.5)
    setHoveredRod(null)
  }

  const reactivity = Math.max(0.18, (100 - insertion) / 68)
  const kEff = (0.94 + (100 - insertion) * 0.00088).toFixed(4)
  const thermalMW = Math.round(3200 * Math.min(1.04, reactivity * 0.96))
  const tempC = Math.round(282 + reactivity * 34)
  const dose = (0.07 + reactivity * 0.02).toFixed(2)

  return (
    <div
      ref={stageRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative select-none"
      style={{ perspective: '1200px' }}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative rounded-2xl border border-cyan-400/25 bg-[#061325]/85 p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8),0_0_40px_-10px_rgba(25,181,216,0.35)] backdrop-blur-md"
      >
        {/* Header Bar */}
        <div
          className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300/90"
          style={{ transform: 'translateZ(24px)' }}
        >
          <span className="flex items-center gap-1.5">
            <span className="size-2 animate-ping rounded-full bg-cyan-400" />
            VVER-1200 3D CORE SIMULATOR
          </span>
          <span className="text-emerald-400">IAEA DEFENCE-IN-DEPTH</span>
        </div>

        {/* 3D Reactor Vessel SVG */}
        <div className="relative mx-auto aspect-square w-full max-w-[340px]" style={{ transform: 'translateZ(20px)' }}>
          <svg
            viewBox="-255 -255 510 510"
            className="size-full overflow-visible drop-shadow-[0_0_28px_rgba(25,181,216,0.4)]"
            role="img"
            aria-label="Interactive 3D hexagonal nuclear fuel assembly core"
          >
            <defs>
              <radialGradient id="mnecCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#A5F3FC" stopOpacity={Math.min(1, 0.52 * reactivity + 0.28)} />
                <stop offset="42%" stopColor="#19B5D8" stopOpacity={Math.min(0.82, 0.36 * reactivity + 0.14)} />
                <stop offset="78%" stopColor="#0284C7" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mnecFuelRod" cx="32%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="48%" stopColor="#38BDF8" />
                <stop offset="88%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#082F49" />
              </radialGradient>
              <radialGradient id="mnecCtrlRod" cx="32%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="52%" stopColor="#FBBF24" />
                <stop offset="92%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#78350F" />
              </radialGradient>
            </defs>

            {/* Containment Steel Ring */}
            <circle cx="0" cy="0" r="242" fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="2" />
            <circle
              cx="0"
              cy="0"
              r="233"
              fill="none"
              stroke="#1E3A5F"
              strokeWidth="6"
              strokeDasharray="16 8"
              opacity="0.85"
            />

            {/* Cherenkov Radiation Field */}
            <circle cx="0" cy="0" r="220" fill="url(#mnecCoreGlow)" />

            {/* Counter-Rotating Shield Rings */}
            <g className="origin-center animate-[spin_36s_linear_infinite]">
              <circle cx="0" cy="0" r="220" fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeDasharray="3 10" />
              <circle cx="0" cy="0" r="186" fill="none" stroke="#38BDF8" strokeOpacity="0.2" strokeDasharray="20 10 4 10" />
            </g>
            <g className="origin-center animate-[spin_28s_linear_infinite_reverse]">
              <circle cx="0" cy="0" r="204" fill="none" stroke="#E6A23C" strokeOpacity="0.32" strokeDasharray="2 8" />
              <polygon
                points="0,-172 149,-86 149,86 0,172 -149,86 -149,-86"
                fill="none"
                stroke="#38BDF8"
                strokeOpacity="0.22"
              />
            </g>

            {/* Hexagonal Fuel & Control Rod Lattice */}
            {RODS.map((p) => {
              const isCenter = p.dist === 0
              const isHot = hoveredRod?.id === p.id
              const baseR = isCenter ? 12 : p.isControl ? 9.2 : Math.max(5.5, 9.2 - p.dist * 0.5)
              const r = isHot ? baseR * 1.3 : baseR
              const opacity = p.isControl
                ? Math.max(0.45, insertion / 100)
                : Math.min(1, Math.max(0.32, (0.94 - p.dist * 0.1) * reactivity))

              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredRod(p)}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={baseR + 3.2}
                    fill="none"
                    stroke={p.isControl ? '#FBBF24' : '#38BDF8'}
                    strokeOpacity={isHot ? 0.95 : 0.26}
                    strokeWidth={isHot ? 1.6 : 0.8}
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={r}
                    fill={p.isControl ? 'url(#mnecCtrlRod)' : 'url(#mnecFuelRod)'}
                    opacity={opacity}
                  />
                </g>
              )
            })}
          </svg>

          {/* Floating 3D Rod Telemetry Pill */}
          <div
            className="pointer-events-none absolute inset-x-1 bottom-1 flex items-center justify-between rounded-md border border-white/15 bg-[#040d1a]/90 px-2.5 py-1.5 font-mono text-[10px] text-slate-200 backdrop-blur"
            style={{ transform: 'translateZ(34px)' }}
          >
            {hoveredRod ? (
              <>
                <span className="font-semibold text-cyan-300">
                  {hoveredRod.id} · {hoveredRod.isControl ? 'B₄C CONTROL ROD' : 'UO₂ FUEL 4.2%'}
                </span>
                <span className="text-amber-300">
                  ({hoveredRod.q},{hoveredRod.r}) · {tempC + Math.round((4 - hoveredRod.dist) * 4)}°C
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="size-3.5" /> ALARA SHIELD: NOMINAL
                </span>
                <span className="text-slate-400">HOVER RODS TO INSPECT</span>
              </>
            )}
          </div>
        </div>

        {/* Interactive Control Rod Slider & Live Physics Telemetry */}
        <div
          className="mt-3 rounded-lg border border-white/10 bg-[#040c18]/85 p-3 text-white"
          style={{ transform: 'translateZ(28px)' }}
        >
          <div className="flex items-center justify-between text-[11px] font-mono">
            <label htmlFor="mnec-rod-slider" className="flex items-center gap-1.5 text-slate-300">
              <Sliders className="size-3.5 text-amber-400" />
              CONTROL ROD INSERTION (SAFETY)
            </label>
            <span className="font-semibold text-amber-300">{insertion}%</span>
          </div>
          <input
            id="mnec-rod-slider"
            type="range"
            min="10"
            max="90"
            value={insertion}
            onChange={(e) => setInsertion(Number(e.target.value))}
            className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
          />
          <div className="mt-2.5 grid grid-cols-4 gap-1.5 border-t border-white/10 pt-2 text-center font-mono">
            <div>
              <span className="block text-[9px] text-slate-400">k_eff</span>
              <span className="text-xs font-semibold text-cyan-300">{kEff}</span>
            </div>
            <div>
              <span className="block text-[9px] text-slate-400">THERMAL</span>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-white">
                <Zap className="size-2.5 text-amber-400" />
                {thermalMW}MW
              </span>
            </div>
            <div>
              <span className="block text-[9px] text-slate-400">COOLANT</span>
              <span className="text-xs font-semibold text-white">{tempC}°C</span>
            </div>
            <div>
              <span className="block text-[9px] text-slate-400">DOSE</span>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-400">
                <Activity className="size-2.5" />
                {dose}μSv
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
