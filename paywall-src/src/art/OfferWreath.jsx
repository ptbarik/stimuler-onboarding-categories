/**
 * The offer wreath — a botanical ring rather than a fir one: a fine gold
 * vine, two halves rising from the bottom and meeting at the top, dressed
 * with dark green and gold leaves, cream Christmas roses with gold hearts,
 * sprigs of gold berries and a few gold stars round the outside. It is open
 * and airy, so the middle belongs to the offer — 50% over OFF, nothing else.
 *
 * Every leaf and petal is split down its middle into a lit half and a shaded
 * half (the illustration system's light, from the top-left); gold is the
 * only metal, and it is the offer's colour.
 *
 * It hangs over the mantel on the hearth screen (dimmed while the room is
 * cold) and is the whole hero on the offer page. 300 × 300, centre 150,150.
 */

export const WREATH = { size: 300, c: 150, R: 112 }

function seeded(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

/* a leaf pointing up its own y axis, base at 0,0 */
export function Leaf({ x, y, rot, len, w, gold = false }) {
  const d = `M0 0 C${w * 0.62} ${-len * 0.22} ${w * 0.6} ${-len * 0.72} 0 ${-len} C${-w * 0.6} ${-len * 0.72} ${-w * 0.62} ${-len * 0.22} 0 0Z`
  const half = `M0 0 C${-w * 0.62} ${-len * 0.22} ${-w * 0.6} ${-len * 0.72} 0 ${-len} Z`
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={d} fill={gold ? '#B98A2E' : '#173F2C'} />
      <path d={half} fill={gold ? '#F0CF7A' : '#2A6347'} />
      <path d={`M0 -1 Q${w * 0.06} ${-len * 0.5} 0 ${-len * 0.92}`} stroke={gold ? '#FFF1C2' : '#5E9A78'} strokeOpacity={gold ? 0.7 : 0.55} strokeWidth=".8" fill="none" />
    </g>
  )
}

export function Flower({ x, y, r = 12, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <ellipse cx="0" cy={-r * 0.56} rx={r * 0.46} ry={r * 0.58} fill={i >= 2 && i <= 3 ? '#E3D3BA' : '#FAF3E6'} />
          <path d={`M0 ${-r * 0.1} Q${-r * 0.12} ${-r * 0.6} 0 ${-r * 1.02}`} stroke="#D9C6A6" strokeWidth=".6" fill="none" opacity=".7" />
        </g>
      ))}
      <circle r={r * 0.3} fill="#C99A3A" />
      <circle r={r * 0.3} fill="none" stroke="#8A6420" strokeWidth=".6" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return <circle key={i} cx={Math.cos(a) * r * 0.42} cy={Math.sin(a) * r * 0.42} r=".9" fill="#E9C46A" />
      })}
      <circle cx={-r * 0.08} cy={-r * 0.08} r={r * 0.1} fill="#FFE9A8" />
    </g>
  )
}

/* a thin gold stem with a few berries off it, pointing up its own y axis */
export function Berries({ x, y, rot, len = 22, n = 4 }) {
  const pts = Array.from({ length: n }, (_, i) => {
    const t = 0.35 + (i / Math.max(1, n - 1)) * 0.65
    const side = i % 2 ? 1 : -1
    return { bx: side * (3 + i), by: -len * t, s: side }
  })
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 Q1 ${-len * 0.5} 0 ${-len}`} stroke="#C8A04A" strokeWidth=".9" fill="none" />
      {pts.map((p, i) => (
        <g key={i}>
          <path d={`M0 ${p.by + 3} L${p.bx} ${p.by}`} stroke="#C8A04A" strokeWidth=".7" />
          <circle cx={p.bx} cy={p.by} r="2.3" fill="#C2912F" />
          <circle cx={p.bx - 0.7} cy={p.by - 0.7} r="1.2" fill="#FFE29A" />
        </g>
      ))}
      <circle cx="0" cy={-len} r="2.5" fill="#C2912F" />
      <circle cx="-0.7" cy={-len - 0.7} r="1.3" fill="#FFE29A" />
    </g>
  )
}

export function GoldStar({ x, y, s = 5 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-s} L${s * 0.28} ${-s * 0.28} L${s} 0 L${s * 0.28} ${s * 0.28} L0 ${s} L${-s * 0.28} ${s * 0.28} L${-s} 0 L${-s * 0.28} ${-s * 0.28} Z`} fill="#D9A93F" />
      <path d={`M0 ${-s} L${-s * 0.28} ${-s * 0.28} L${-s} 0 L0 0 Z`} fill="#FFE7A0" />
    </g>
  )
}

/* the arrangement, worked out once */
const PARTS = (() => {
  const rnd = seeded(23)
  const { c, R } = WREATH
  const leaves = [], berries = [], vine = []
  /* two halves, each from the bottom (90°) up to the top (−90°), so the
     leaves on both sides run upward and meet under the top flower */
  for (const side of [-1, 1]) {
    const steps = 30
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const deg = 90 + side * (6 + t * 168)            // 96 → 264 on the left, 84 → −84 on the right
      const a = (deg * Math.PI) / 180
      const rr = R + (rnd() - 0.5) * 5
      const x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr
      /* travel direction: toward the top, along the ring */
      const tang = (Math.atan2(side * Math.sin(a), side * Math.cos(a)) * 180) / Math.PI
      vine.push([x, y])
      const len = 22 + rnd() * 11
      leaves.push({ x, y, rot: tang + 34 * side + (rnd() - 0.5) * 14, len, w: len * 0.42, gold: i % 4 === 2, out: true })
      leaves.push({ x, y, rot: tang - 38 * side + (rnd() - 0.5) * 14, len: len * 0.84, w: len * 0.38, gold: i % 7 === 5, out: false })
      if (i % 2 === 0) leaves.push({ x, y, rot: tang + (rnd() - 0.5) * 12, len: len * 0.72, w: len * 0.34, gold: i % 8 === 4, out: true })
      /* a fourth, short leaf tucked on the inside edge every few steps — the ring fills out without closing in on the offer */
      if (i % 3 === 1) leaves.push({ x, y, rot: tang - 58 * side + (rnd() - 0.5) * 10, len: len * 0.6, w: len * 0.3, gold: false, out: false })
      if (i % 2 === 1) berries.push({ x, y, rot: tang + 66 * side + (rnd() - 0.5) * 10, len: 18 + rnd() * 9, n: 3 + Math.floor(rnd() * 2) })
      if (i % 4 === 2) berries.push({ x, y, rot: tang - 72 * side, len: 13 + rnd() * 5, n: 3 })
    }
  }
  const flowers = [-90, 90, 162, 18, 216, 324].map((deg, i) => {
    const a = (deg * Math.PI) / 180
    return { x: c + Math.cos(a) * R, y: c + Math.sin(a) * R, r: i < 2 ? 15 : 13, rot: rnd() * 60 }
  })
  /* stars scattered round the outside, at uneven distances and sizes; each
     one flares on its own clock, so the twinkle wanders round the ring */
  const stars = Array.from({ length: 18 }, (_, i) => {
    const deg = -90 + i * 20 + (rnd() - 0.5) * 12
    const a = (deg * Math.PI) / 180
    const dr = 24 + rnd() * 26
    return { x: c + Math.cos(a) * (R + dr), y: c + Math.sin(a) * (R + dr), s: 2.4 + rnd() * 3.8,
             dur: 2.2 + rnd() * 2.6, delay: rnd() * 3.5 }
  })
  return { leaves, berries, vine, flowers, stars }
})()

export default function OfferWreath({ lit = true, cold = false, offer = true }) {
  const { c, R, size } = WREATH
  const P = PARTS
  return (
    <svg className={`owreath${lit ? ' lit' : ''}${cold ? ' cold' : ''}`} viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        {/* the ring's middle is darkened, not lit: a soft dark pool under the
            offer so the gold type is the brightest thing in it */}
        <radialGradient id="ow-glow" cx=".5" cy=".5" r=".5">
          {/* the dark pool runs well past the ring (the ring sits at ~0.5)
              and fades out in long, even steps, so inside and outside the
              wreath are one continuous darkening, not a dark disc */}
          <stop offset="0" stopColor="#0A0500" stopOpacity=".52" />
          <stop offset=".3" stopColor="#0A0500" stopOpacity=".48" />
          <stop offset=".45" stopColor="#0A0500" stopOpacity=".38" />
          <stop offset=".6" stopColor="#0A0500" stopOpacity=".25" />
          <stop offset=".75" stopColor="#0A0500" stopOpacity=".12" />
          <stop offset=".88" stopColor="#0A0500" stopOpacity=".04" />
          <stop offset="1" stopColor="#0A0500" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ow-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4CF" />
          <stop offset=".46" stopColor="#FFD877" />
          <stop offset=".54" stopColor="#E3A33A" />
          <stop offset="1" stopColor="#FFE39B" />
        </linearGradient>
      </defs>

      <circle className="ow-halo" cx={c} cy={c} r={R * 2.1} fill="url(#ow-glow)" />

      {/* the vine: two gold stems rising from the bottom */}
      <circle cx={c} cy={c} r={R} fill="none" stroke="#C8A04A" strokeWidth="1.4" opacity=".9" />
      {P.leaves.filter((l) => !l.out).map((l, i) => <Leaf key={`i${i}`} {...l} />)}
      {P.berries.map((b, i) => <Berries key={i} {...b} />)}
      {P.leaves.filter((l) => l.out).map((l, i) => <Leaf key={`o${i}`} {...l} />)}
      {P.flowers.map((f, i) => <Flower key={i} {...f} />)}
      {P.stars.map((s, i) => (
        <g key={i} className="ow-star" style={{ animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s`, transformOrigin: `${s.x}px ${s.y}px` }}>
          <GoldStar x={s.x} y={s.y} s={s.s} />
        </g>
      ))}

      {offer && (
        <g className="ow-offer">
          {/* the offer alone, centred in the ring — Paper X4's type: 50% in
             bold italic gold at 70, OFF in bold italic at 24 */}
          <text x={c - 2} y={c + 17} textAnchor="middle" fontFamily="'Inter Display',system-ui,sans-serif" fontStyle="italic" fontWeight="700"
                fontSize="70" letterSpacing="-2.24" fill="url(#ow-gold)"
                style={{ filter: 'drop-shadow(0 1.5px 0 #6E430F) drop-shadow(0 0 7px rgba(255,190,90,.16))' }}>50%</text>
          <text x={c + 2} y={c + 49} textAnchor="middle" fontFamily="'Inter Display',system-ui,sans-serif" fontStyle="italic" fontWeight="700"
                fontSize="24" letterSpacing="3.36" fill="#FFE9B8">OFF</text>
        </g>
      )}
    </svg>
  )
}
