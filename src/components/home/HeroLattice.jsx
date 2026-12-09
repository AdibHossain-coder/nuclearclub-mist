import { useMemo } from 'react'

const R = 26                       // hexagon radius
const W = Math.sqrt(3) * R         // hexagon width (pointy-top)
const COLS = 17
const ROWS = 16
export const VIEW = { w: 760, h: 560 }

function hexPoints(cx, cy) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30)
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)]
  })
}

const center = (col, row) => [W * (col + (row % 2) * 0.5) + 10, 1.5 * R * row + 8]

// Cells that glow cyan (col,row, delay s, duration s) and the single amber fuel cell.
const GLOW = [
  [9, 3, 0, 5.2], [11, 5, 1.4, 6], [8, 7, 2.6, 5.6], [12, 8, 0.8, 6.4],
  [10, 10, 3.2, 5.4], [14, 4, 2, 6.2], [7, 11, 4, 5.8], [13, 12, 1, 6.6],
  [15, 9, 3.8, 5.2], [6, 5, 4.6, 6],
]
const FUEL = [10, 7]

// Neutron tracks: straight runs with scattering kinks.
const TRACKS = [
  { d: 'M-20 420 L190 330 L270 372 L430 205 L530 238 L790 70', delay: 0, dur: 7 },
  { d: 'M-20 120 L150 190 L240 150 L400 300 L470 268 L790 470', delay: 2.4, dur: 8.5 },
  { d: 'M300 600 L360 470 L450 500 L560 330 L640 360 L790 250', delay: 4.6, dur: 7.5 },
]

/** The hero's one bold visual: a reactor-core lattice with live neutron tracks. */
export default function HeroLattice({ className }) {
  const outlines = useMemo(() => {
    let d = ''
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const [cx, cy] = center(col, row)
        const pts = hexPoints(cx, cy)
        d += `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L')} Z `
      }
    }
    return d
  }, [])

  const poly = (col, row) =>
    hexPoints(...center(col, row)).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')

  return (
    <svg
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMaxYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={outlines} fill="none" stroke="#2a5c8d" strokeOpacity="0.5" strokeWidth="1" />

      {GLOW.map(([col, row, delay, dur]) => (
        <polygon
          key={`${col}-${row}`}
          points={poly(col, row)}
          fill="#19b5d8"
          style={{ animation: `cell-pulse ${dur}s ease-in-out ${delay}s infinite` }}
        />
      ))}

      <polygon points={poly(...FUEL)} fill="#e6a23c" fillOpacity="0.9" />
      <polygon points={poly(...FUEL)} fill="none" stroke="#e6a23c" strokeOpacity="0.5" strokeWidth="6" />

      {TRACKS.map((t) => (
        <path
          key={t.d}
          d={t.d}
          fill="none"
          stroke="#7fe0f5"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="46 374"
          style={{ animation: `track-run ${t.dur}s linear ${t.delay}s infinite` }}
        />
      ))}
    </svg>
  )
}
