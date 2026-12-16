/**
 * The fire — the first-lesson streak flame (roadmap-lesson · Day 1 · "Day
 * streak"), grown into a hearth fire.
 *
 * What makes that flame read as fire rather than paper is that the shapes
 * themselves move: each of its three layers (outer red-orange, middle
 * orange, inner cream) morphs between three outlines with CSS `d: path()`
 * keyframes, so the tongues stretch, lean and split instead of a rigid
 * cut-out being scaled. Each layer runs on its own period (1.5 / 1.3 /
 * 1.1s, alternating), so the fire never repeats as a whole. Those are the
 * streak flame's own paths and timings, verbatim.
 *
 * A hearth fire is wider than an icon, so two smaller copies of the same
 * flame burn either side of it, mirrored and on slower, offset clocks — the
 * log fire is three flames licking past each other.
 *
 * `lit` grows the layers in from the core out, which is how a fire catches.
 * Local coordinates: the fire's base centre is (0, 0); it stands ~150 tall.
 * Animations live in index.css under `.fire`.
 */

/* the streak flame's three layers, 160 × 200, base centre (80, 197) */
export const FLAME = {
  outer: 'M80 197C42 197 16 172 16 136C16 110 24 90 30 70C36 84 44 94 56 98C50 52 58 44 84 4C90 34 106 56 120 86C124 74 128 64 134 56C144 82 146 106 146 136C146 172 118 197 80 197Z',
  middle: 'M80 197C49.6 197 28.8 178.5 28.8 151.9C28.8 132.6 35.2 117.8 40 103C44.8 113.4 51.2 120.8 60.8 123.7C56 89.7 62.4 83.8 83.2 54.2C88 76.4 100.8 92.7 112 114.9C115.2 106 118.4 98.6 123.2 92.7C131.2 111.9 132.8 129.7 132.8 151.9C132.8 178.5 110.4 197 80 197Z',
  inner: 'M80 194C58.4 194 43.3 181.3 43.3 162.2C43.3 147.4 47.6 136.8 51.9 124C56.2 134.6 62.7 141 71.4 143.1C69.2 115.6 71.4 100.7 86.5 90.1C90.8 113.4 110.2 130.4 114.6 145.2C116.7 151.6 117.8 155.8 117.8 162.2C117.8 181.3 101.6 194 80 194Z',
}

function Flame({ uid, cls = '' }) {
  return (
    <g className={`flame ${cls}`}>
      <g className="fl-layer fl-layer-0"><path className="fo" d={FLAME.outer} fill={`url(#${uid}-fo)`} /></g>
      <g className="fl-layer fl-layer-1"><path className="fm" d={FLAME.middle} fill={`url(#${uid}-fm)`} /></g>
      <g className="fl-layer fl-layer-2"><path className="fi" d={FLAME.inner} fill={`url(#${uid}-fi)`} /></g>
    </g>
  )
}

export default function Fire({ uid = 'fire', lit = true }) {
  return (
    <g className={`fire${lit ? ' lit' : ''}`}>
      <defs>
        <linearGradient id={`${uid}-fo`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FF4D1F" /><stop offset=".5" stopColor="#FF8A2A" /><stop offset="1" stopColor="#FFC24A" />
        </linearGradient>
        <linearGradient id={`${uid}-fm`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFA23A" /><stop offset=".6" stopColor="#FFC453" /><stop offset="1" stopColor="#FFDC7E" />
        </linearGradient>
        <linearGradient id={`${uid}-fi`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFE7A6" /><stop offset="1" stopColor="#FFF8E6" />
        </linearGradient>
        <radialGradient id={`${uid}-heat`} cx="0.5" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#FF8F2B" stopOpacity=".5" />
          <stop offset="0.6" stopColor="#FF8F2B" stopOpacity=".12" />
          <stop offset="1" stopColor="#FF8F2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* the heat behind the flames */}
      <ellipse className="fire-heat" cx="0" cy="-62" rx="120" ry="112" fill={`url(#${uid}-heat)`} />
      <g className="fire-body">
        {/* side flames: smaller, mirrored, slower, behind */}
        <g transform="translate(-40 0) scale(.5 .56) translate(-80 -197)"><Flame uid={uid} cls="side side-l" /></g>
        <g transform="translate(40 0) scale(-.5 .6) translate(-80 -197)"><Flame uid={uid} cls="side side-r" /></g>
        {/* the main flame */}
        <g transform="scale(.74 .76) translate(-80 -197)"><Flame uid={uid} cls="main" /></g>
      </g>
    </g>
  )
}
