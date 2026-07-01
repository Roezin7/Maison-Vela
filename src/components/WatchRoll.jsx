import { useId } from 'react'
import { normalizeSize } from '../data/products'

// Stylized render of the Essential Watch Roll: a structured leather cylinder
// with a snap flap, gold hardware and a debossed MV monogram. Colors come
// from the selected product so the whole page can recolor live. Maison Vela
// now offers only 2 and 3 watch slots.
const widths = { 2: 300, 3: 384 }

export default function WatchRoll({ leather, leatherDeep, interior, size = 3, className = '' }) {
  const normalizedSize = normalizeSize(size)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const body = `body-${uid}`
  const cap = `cap-${uid}`
  const flap = `flap-${uid}`
  const shadow = `shadow-${uid}`

  const W = widths[normalizedSize] ?? widths[3]
  const right = 70 + W // right edge of the cylinder
  const cx = 70 + W / 2 // body center
  const flapEnd = right - 2
  const mid = (150 + flapEnd) / 2
  const offset = (384 - W) / 2 // keep the roll centered in the viewBox

  // Gold snaps spread evenly along the flap edge; shorter rolls carry fewer.
  const snapStart = 210
  const snapEnd = right - 29
  const snapCount = normalizedSize + 1
  const snaps = Array.from({ length: snapCount }, (_, i) =>
    snapStart + ((snapEnd - snapStart) / (snapCount - 1)) * i
  )

  return (
    <svg viewBox="0 0 520 320" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={leather} />
          <stop offset="55%" stopColor={leatherDeep} />
          <stop offset="100%" stopColor={leather} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={flap} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={leather} />
          <stop offset="100%" stopColor={leatherDeep} />
        </linearGradient>
        <radialGradient id={cap} cx="38%" cy="35%" r="75%">
          <stop offset="0%" stopColor={interior} />
          <stop offset="70%" stopColor={leatherDeep} />
          <stop offset="100%" stopColor={leatherDeep} />
        </radialGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a1d21" stopOpacity="0.32" />
          <stop offset="70%" stopColor="#1a1d21" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#1a1d21" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`translate(${offset}, 0)`}>
        {/* soft ground shadow */}
        <ellipse cx={cx} cy="282" rx={W / 2 + 23} ry="22" fill={`url(#${shadow})`} />

        {/* cylinder body */}
        <rect x="70" y="92" width={W} height="176" rx="88" fill={`url(#${body})`} />

        {/* left end cap */}
        <ellipse cx="118" cy="180" rx="50" ry="88" fill={`url(#${cap})`} />
        <ellipse
          cx="118"
          cy="180"
          rx="50"
          ry="88"
          fill="none"
          stroke={leatherDeep}
          strokeWidth="2.5"
        />

        {/* stitching along the body */}
        <path
          d={`M 168 100 Q ${cx} 92 ${right - 8} 116`}
          fill="none"
          stroke={interior}
          strokeWidth="1.4"
          strokeDasharray="5 6"
          opacity="0.55"
        />
        <path
          d={`M 168 260 Q ${cx} 268 ${right - 8} 244`}
          fill="none"
          stroke={interior}
          strokeWidth="1.4"
          strokeDasharray="5 6"
          opacity="0.55"
        />

        {/* snap flap */}
        <path
          d={`M 150 96 Q ${mid} 60 ${flapEnd} 110 L ${flapEnd} 176 Q ${mid} 128 150 164 Z`}
          fill={`url(#${flap})`}
          stroke={leatherDeep}
          strokeWidth="1.5"
        />
        <path
          d={`M 158 150 Q ${mid} 116 ${right - 10} 162`}
          fill="none"
          stroke={interior}
          strokeWidth="1.2"
          strokeDasharray="4 5"
          opacity="0.5"
        />

        {/* gold snaps */}
        {snaps.map((x) => (
          <g key={x}>
            <circle cx={x} cy={132 + (x - snapStart) * 0.045} r="8.5" fill="#b89b63" />
            <circle cx={x - 2} cy={130 + (x - snapStart) * 0.045} r="3" fill="#e6d3a8" opacity="0.8" />
          </g>
        ))}

        {/* sheen */}
        <ellipse cx={cx + 20} cy="118" rx={W * 0.36} ry="22" fill="#ffffff" opacity="0.05" />

        {/* debossed MV monogram */}
        <g
          opacity="0.6"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
          fill={leatherDeep}
        >
          <text x={cx + 6} y="218" fontSize="44" fontWeight="500" letterSpacing="-1">
            M
          </text>
          <text x={cx + 30} y="234" fontSize="38" fontWeight="500">
            V
          </text>
          <text x={cx + 5} y="217" fontSize="44" fontWeight="500" letterSpacing="-1" fill={interior} opacity="0.35">
            M
          </text>
          <text x={cx + 29} y="233" fontSize="38" fontWeight="500" fill={interior} opacity="0.35">
            V
          </text>
        </g>
      </g>
    </svg>
  )
}
