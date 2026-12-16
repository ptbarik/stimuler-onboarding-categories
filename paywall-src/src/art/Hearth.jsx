import Fire from './Fire.jsx'
import { Leaf, Berries, Flower } from './OfferWreath.jsx'

/**
 * The hearth — a 412 × 470 illustration, front-on, in the illustration
 * system's grammar: simple shapes seen straight on with one sliver of depth,
 * every shape split into a lit half (top-left) and a shaded one.
 *
 * A stone fireplace: random-coursed stone in warm greys, each stone lit from
 * the top-left, set in dark mortar; a segmental arch of wedge stones with a
 * keystone over the firebox; a flagstone hearth; a heavy oak beam for the
 * mantel, dressed with the wreath's own botanicals and a string of warm
 * lights. The wreath itself is a separate piece (`OfferWreath`) hung over
 * it, so it can fly to the offer page on its own.
 *
 * One switch, `lit`: cold, the room is under an indigo veil with embers
 * breathing in the grate; lit, the fire catches (core → outer), the veil
 * lifts, the firelight comes up the stone, the bulbs come on from the middle
 * out and the candles take. Timings live in index.css under `.hearth`.
 */

export const HEARTH = { w: 412, h: 470 }

function seeded(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

/* ── stone ─────────────────────────────────────────────────────────── */
const SURROUND = { x0: 58, x1: 354, y0: 224, y1: 440 }
const ARCH = { cx: 206, cy: 318, rx: 86, ry: 50, deep: 20 }
const OPENING = `M${ARCH.cx - ARCH.rx} 440 V${ARCH.cy} A${ARCH.rx} ${ARCH.ry} 0 0 1 ${ARCH.cx + ARCH.rx} ${ARCH.cy} V440 Z`
const TONES = 4

/* a stone: a rounded, slightly irregular block */
function stonePath(rnd, x, y, w, h) {
  const j = () => (rnd() - 0.5) * 2.4
  const r = Math.min(w, h) * (0.22 + rnd() * 0.14)
  const p = [[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]]
  const [a, b, c, d] = p
  return `M${a[0] + r} ${a[1]} L${b[0] - r} ${b[1]} Q${b[0]} ${b[1]} ${b[0]} ${b[1] + r} L${c[0]} ${c[1] - r} Q${c[0]} ${c[1]} ${c[0] - r} ${c[1]} L${d[0] + r} ${d[1]} Q${d[0]} ${d[1]} ${d[0]} ${d[1] - r} L${a[0]} ${a[1] + r} Q${a[0]} ${a[1]} ${a[0] + r} ${a[1]}Z`
}

const STONES = (() => {
  const rnd = seeded(17)
  const out = []
  let y = SURROUND.y0 + 2
  let row = 0
  while (y < SURROUND.y1 - 6) {
    const h = Math.min(SURROUND.y1 - 2 - y, 20 + rnd() * 9)
    let x = SURROUND.x0 + 2 - (row % 2 ? 14 : 0) * rnd()
    while (x < SURROUND.x1 - 6) {
      const w = Math.min(SURROUND.x1 - 2 - x, 24 + rnd() * 26)
      if (w > 8) out.push({ d: stonePath(rnd, Math.max(SURROUND.x0 + 2, x), y, w - 3, h - 3), t: Math.floor(rnd() * TONES) })
      x += w
    }
    y += h
    row++
  }
  return out
})()

/* the arch: wedge stones between the opening and a second, larger ellipse */
const VOUSSOIRS = (() => {
  const n = 11
  const out = []
  const pt = (rx, ry, th) => [ARCH.cx + rx * Math.cos(th), ARCH.cy + ry * Math.sin(th)]
  for (let i = 0; i < n; i++) {
    const g = 0.012
    const t0 = Math.PI + (i / n) * Math.PI + g, t1 = Math.PI + ((i + 1) / n) * Math.PI - g
    const key = i === Math.floor(n / 2)
    const R = ARCH.deep + (key ? 6 : 0)
    const a = pt(ARCH.rx + 1, ARCH.ry + 1, t0), b = pt(ARCH.rx + R, ARCH.ry + R, t0)
    const c = pt(ARCH.rx + R, ARCH.ry + R, t1), d = pt(ARCH.rx + 1, ARCH.ry + 1, t1)
    out.push({ d: `M${a} L${b} L${c} L${d} Z`.replace(/,/g, ' '), key, t: i % TONES })
  }
  return out
})()

const FLAGS = [[30, 132], [164, 96], [262, 120]]

function Fireplace() {
  return (
    <g>
      {/* the hearth: three flagstones, a lit front lip */}
      <rect x="28" y="440" width="356" height="22" rx="3" fill="#2B2420" />
      {FLAGS.map(([x, w], i) => (
        <g key={x}>
          <rect x={x + 1.5} y="441.5" width={w - 3} height="19" rx="3" fill={`url(#stone-${(i + 1) % TONES})`} />
          <rect x={x + 1.5} y="441.5" width={w - 3} height="3" rx="1.5" fill="#D6C9B6" opacity=".55" />
        </g>
      ))}

      {/* the surround: mortar, then the stones */}
      <rect x={SURROUND.x0} y={SURROUND.y0} width={SURROUND.x1 - SURROUND.x0} height={SURROUND.y1 - SURROUND.y0} fill="#2A2320" />
      {STONES.map((st, i) => <path key={i} d={st.d} fill={`url(#stone-${st.t})`} />)}
      <g opacity=".35">{STONES.map((st, i) => <path key={i} d={st.d} fill="url(#stone-lip)" />)}</g>

      {/* the firebox, and the arch over it */}
      <path d={OPENING} fill="url(#hearth-box)" />
      <g clipPath="url(#hearth-box-clip)">
        <ellipse className="box-glow" cx="206" cy="420" rx="130" ry="120" fill="url(#hearth-boxglow)" />
      </g>
      {VOUSSOIRS.map((v, i) => <path key={i} d={v.d} fill={v.key ? 'url(#stone-key)' : `url(#stone-${v.t})`} stroke="#2A2320" strokeWidth="1.2" strokeLinejoin="round" />)}
      {/* soot over the arch */}
      <ellipse cx="206" cy="292" rx="70" ry="22" fill="#0B0807" opacity=".35" filter="url(#hearth-blur)" />

      {/* the mantel: a heavy oak beam, end grain and all */}
      <rect x="26" y="222" width="360" height="8" fill="#000" opacity=".4" filter="url(#hearth-blur)" />
      <rect x="32" y="196" width="348" height="30" rx="3" fill="#4C3020" />
      <rect x="32" y="196" width="174" height="30" rx="3" fill="#5E3C27" />
      <rect x="32" y="194" width="348" height="5" rx="2.5" fill="#8E6342" />
      <g stroke="#2E1C11" strokeOpacity=".45" strokeWidth=".9" fill="none" strokeLinecap="round">
        <path d="M44 205 C110 203 170 208 240 205 S330 203 368 206" />
        <path d="M60 213 C120 215 190 211 260 214 S340 216 360 213" />
        <path d="M40 219 C90 218 150 221 210 219" />
        <path d="M250 202 C290 201 330 203 372 201" />
      </g>
      <path d="M38 202 l6 6 M372 210 l-5 5" stroke="#2E1C11" strokeOpacity=".6" strokeWidth="1" />
    </g>
  )
}

/* ── the garland on the beam: the wreath's own botanicals ───────────── */
const GARLAND_PATH = (u) => {
  if (u < 0.08) { const t = u / 0.08; return [40 - 6 * (1 - t), 240 - 42 * t] }
  if (u > 0.92) { const t = (u - 0.92) / 0.08; return [372 + 6 * t, 198 + 42 * t] }
  const t = (u - 0.08) / 0.84
  return [40 + 332 * t, 198 + Math.sin(t * Math.PI * 4) * 1.6]
}
const GARLAND = (() => {
  const rnd = seeded(91)
  const leaves = [], berries = [], flowers = []
  const n = 44
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n
    const [x, y] = GARLAND_PATH(u)
    const left = x < 206
    /* leaves run outward from the middle, along the beam, ends drooping */
    const along = left ? -90 : 90
    const droop = u < 0.08 || u > 0.92 ? (left ? -60 : 60) : 0
    const len = 15 + rnd() * 8
    leaves.push({ x, y, rot: along + droop + (rnd() < 0.5 ? -38 : 34) * (left ? -1 : 1) + (rnd() - 0.5) * 14, len, w: len * 0.42, gold: i % 6 === 2 })
    if (i % 2) leaves.push({ x, y: y + 1, rot: along + droop + (left ? 30 : -30) + 180 * 0 + (rnd() - 0.5) * 20, len: len * 0.8, w: len * 0.34, gold: false })
    if (i % 4 === 1) berries.push({ x, y, rot: along + droop + (left ? 50 : -50), len: 14 + rnd() * 6, n: 3 })
  }
  ;[0.3, 0.5, 0.7].forEach((u) => { const [x, y] = GARLAND_PATH(u); flowers.push({ x, y: y - 2, r: 9, rot: u * 90 }) })
  const bulbs = []
  const B = 15
  for (let i = 0; i < B; i++) {
    const u = 0.05 + (i / (B - 1)) * 0.9
    const [x, y] = GARLAND_PATH(u)
    bulbs.push({ x, y: y + (i % 2 ? 4 : -4), c: i % 3 === 1 ? '#FFC870' : '#FFE9BE', order: Math.abs(i - (B - 1) / 2) })
  }
  return { leaves, berries, flowers, bulbs }
})()

function Garland() {
  return (
    <g className="garland">
      <path d={Array.from({ length: 41 }, (_, i) => { const [x, y] = GARLAND_PATH(i / 40); return `${i ? 'L' : 'M'}${x} ${y}` }).join('')}
            stroke="#C8A04A" strokeWidth="1.2" fill="none" />
      {GARLAND.berries.map((b, i) => <Berries key={i} {...b} />)}
      {GARLAND.leaves.map((l, i) => <Leaf key={i} {...l} />)}
      {GARLAND.flowers.map((f, i) => <Flower key={i} {...f} />)}
    </g>
  )
}

function Bulbs() {
  return (
    <g className="bulbs">
      {GARLAND.bulbs.map((b, i) => (
        <g key={i} className="bulb" style={{ '--d': `${0.55 + b.order * 0.08}s`, '--tw': `${2.2 + (i % 5) * 0.37}s` }}>
          <circle cx={b.x} cy={b.y} r="9" fill={b.c} opacity=".35" filter="url(#hearth-blur)" className="bulb-glow" />
          <circle cx={b.x} cy={b.y} r="2.4" className="bulb-glass" style={{ '--on': b.c }} />
        </g>
      ))}
    </g>
  )
}

/* ── stockings ───────────────────────────────────────────────────────── */
function Stocking({ x, y, body, shade, flip = false }) {
  const s = flip ? -1 : 1
  return (
    <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
      <path d="M0 -6 V4" stroke="#C8902C" strokeWidth="1.6" />
      <path d="M-12 12 V44 C-12 56 -6 64 6 66 L20 67 C28 67 31 59 26 54 C22 50 14 50 12 46 V12 Z" fill={body} />
      <path d="M0 12 V45 C1 50 6 52 12 50 C14 50 22 50 26 54 C31 59 28 67 20 67 L6 66 C3 66 1 65 0 64 Z" fill={shade} opacity=".55" />
      {/* the cuff, fluffy */}
      <rect x="-15" y="2" width="30" height="13" rx="5.5" fill="#F4EDE2" />
      <path d="M0 2 H9.5 A5.5 5.5 0 0 1 15 7.5 V9.5 A5.5 5.5 0 0 1 9.5 15 H0 Z" fill="#DCD2C2" />
      <path d="M-6 66 C-2 60 4 59 6 66 Z" fill="#F4EDE2" opacity=".0" />
      {/* the toe and heel patches */}
      <path d="M20 67 C28 67 31 59 26 54 C24 58 22 62 17 64 Z" fill="#F4EDE2" />
      <path d="M-12 44 C-12 54 -8 60 -2 63 C-6 57 -7 50 -7 44 Z" fill="#F4EDE2" opacity=".9" />
    </g>
  )
}

/* ── the candles ─────────────────────────────────────────────────────── */
function Candle({ x, i }) {
  return (
    <g>
      <rect x={x - 9} y="203" width="18" height="5" rx="2" fill="#B88A2E" />
      <path d={`M${x - 9} 203 h9 v5 h-7 a2 2 0 0 1 -2 -2Z`} fill="#E6BE5C" />
      <rect x={x - 5} y="176" width="10" height="28" rx="2" fill="#E9DFCB" />
      <rect x={x - 5} y="176" width="5" height="28" rx="2" fill="#FBF6EA" />
      <path d={`M${x} 176 v-4`} stroke="#3B2A20" strokeWidth="1.2" strokeLinecap="round" />
      <g className="candle-flame" style={{ '--d': `${0.5 + i * 0.16}s` }}>
        <circle cx={x} cy="166" r="14" fill="#FFC067" opacity=".28" filter="url(#hearth-blur)" />
        <path d={`M${x} 158 C${x + 4} 164 ${x + 4.5} 168 ${x} 172 C${x - 4.5} 168 ${x - 4} 164 ${x} 158Z`} fill="#FFB547" className="cf" />
        <path d={`M${x} 163 C${x + 2} 166 ${x + 2.2} 168.5 ${x} 171 C${x - 2.2} 168.5 ${x - 2} 166 ${x} 163Z`} fill="#FFF6DA" className="cf" />
      </g>
    </g>
  )
}

function Logs() {
  return (
    <g>
      <g transform="rotate(-7 206 420)">
        <rect x="142" y="404" width="128" height="18" rx="9" fill="#4A2B1A" />
        <rect x="142" y="404" width="128" height="9" rx="4.5" fill="#61392A" />
      </g>
      <rect x="150" y="418" width="116" height="20" rx="10" fill="#55311E" />
      <rect x="150" y="418" width="116" height="10" rx="5" fill="#6E4229" />
      <ellipse cx="156" cy="428" rx="8" ry="10" fill="#E6C49A" />
      <ellipse cx="156" cy="428" rx="5" ry="6.5" fill="none" stroke="#B9895C" strokeWidth="1.2" />
      <ellipse cx="156" cy="428" rx="2" ry="2.8" fill="#B9895C" />
      {/* the logs' undersides, glowing once the fire is going */}
      <rect className="log-glow" x="156" y="430" width="104" height="7" rx="3.5" fill="#FF8A3A" />
      {/* embers in the grate: they breathe even when the fire is out */}
      {[[176, 440], [194, 442], [214, 441], [232, 443], [248, 440], [204, 438]].map(([x, y], i) => (
        <circle key={i} className="ember" cx={x} cy={y} r={2.2 + (i % 3) * 0.6} fill="#FF7A2A" style={{ '--d': `${i * 0.37}s` }} />
      ))}
    </g>
  )
}

export default function Hearth({ lit = false, uid = 'h' }) {
  const stone = [['#AC9D8D', '#857767'], ['#9A8B7B', '#756859'], ['#B6A897', '#8F8171'], ['#8C7F73', '#685C52']]
  return (
    <svg className={`hearth${lit ? ' lit' : ''}`} viewBox={`0 0 ${HEARTH.w} ${HEARTH.h}`} width={HEARTH.w} height={HEARTH.h} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <filter id="hearth-blur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" /></filter>
        {stone.map(([l, d], i) => (
          <linearGradient key={i} id={`stone-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={l} />
            <stop offset=".48" stopColor={l} />
            <stop offset=".52" stopColor={d} />
            <stop offset="1" stopColor={d} />
          </linearGradient>
        ))}
        <linearGradient id="stone-key" x1="0" y1="0" x2="1" y2="1">
          <stop offset=".5" stopColor="#C4B6A3" />
          <stop offset=".5" stopColor="#9C8E7C" />
        </linearGradient>
        {/* a lit lip along each stone's top edge */}
        <linearGradient id="stone-lip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2E8D8" />
          <stop offset=".18" stopColor="#F2E8D8" stopOpacity="0" />
          <stop offset=".8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="hearth-box" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07050A" />
          <stop offset="1" stopColor="#1A1216" />
        </linearGradient>
        <radialGradient id="hearth-boxglow" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#FF9A42" stopOpacity=".75" />
          <stop offset="0.6" stopColor="#E0561B" stopOpacity=".22" />
          <stop offset="1" stopColor="#E0561B" stopOpacity="0" />
        </radialGradient>
        <clipPath id="hearth-box-clip"><path d={OPENING} /></clipPath>
        <radialGradient id="hearth-warm" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFB067" stopOpacity=".36" />
          <stop offset="0.45" stopColor="#FF8C42" stopOpacity=".13" />
          <stop offset="1" stopColor="#FF8C42" stopOpacity="0" />
        </radialGradient>
      </defs>

      <Fireplace />
      <Logs />
      <Stocking x={126} y={230} body="#9E1E2F" shade="#6E1420" />
      <Stocking x={286} y={230} body="#1C5640" shade="#0F382A" flip />
      <Garland />
      <g transform="translate(0 -10)"><Candle x={56} i={0} /><Candle x={356} i={1} /></g>

      {/* moonlight: the room before the fire — lifts as the fire catches */}
      <rect className="cold-veil" x="-1000" y="-1000" width={HEARTH.w + 2000} height={HEARTH.h + 2000} fill="#0C0A2A" />
      {/* firelight: warms the stone, flickering with the fire */}
      <ellipse className="warm-light" cx="206" cy="372" rx="330" ry="360" fill="url(#hearth-warm)" />

      <Bulbs />
      <g transform="translate(206 432) scale(.92)"><Fire uid={`${uid}-fire`} lit={lit} /></g>
    </svg>
  )
}
