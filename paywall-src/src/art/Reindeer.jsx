/**
 * Rudolph and the team — profile characters in the illustration system's
 * grammar: simple shapes, a sliver of depth, every shape split into a lit
 * half (top-left) and a shaded half, two materials (fur, and cream for the
 * belly, muzzle and antlers), gold only on the harness.
 *
 * All of them face right. A reindeer's local origin is the ground under its
 * body; the sleigh's is the ground under its middle.
 *
 *   pose  'fly'   front legs tucked, back legs streaming, a gallop in the air
 *         'stand' four legs down, the weight settled
 *   look  'fwd'   head forward
 *         'up'    head turned back over the shoulder and tipped up at the
 *                 sky — the pose Rudolph projects the offer from
 */

const FUR = { lit: '#A8714C', base: '#8C5A3A', shade: '#6E4429', deep: '#4E2F1C' }
const CREAM = { lit: '#F4E4C6', shade: '#DCC49E' }
const ANTLER = { lit: '#F1DDB0', shade: '#C9A56E' }
const RED = { lit: '#E2394A', base: '#C42838', shade: '#931B29' }
const GOLD = { lit: '#F7D46A', base: '#E2B54E', shade: '#B4842C' }

/* the body sits this high above the ground when standing */
const BODY_Y = -52

/* the head turns about the top of the neck */
const PIVOT = { x: 40, y: -44 }
const TILT = 36
const LOOK = {
  fwd: `translate(${PIVOT.x}px,${PIVOT.y}px) rotate(0deg) scale(1,1) translate(${-PIVOT.x}px,${-PIVOT.y}px)`,
  up: `translate(${PIVOT.x}px,${PIVOT.y}px) rotate(${TILT}deg) scale(-1,1) translate(${-PIVOT.x}px,${-PIVOT.y}px)`,
}

/** where Rudolph's nose ends up, in his own coordinates, for each look */
export function noseAt(look) {
  const n = { x: 67, y: -41 }
  if (look !== 'up') return { x: n.x, y: n.y + BODY_Y }
  const mx = 2 * PIVOT.x - n.x, my = n.y // mirrored about the pivot's vertical
  const a = (TILT * Math.PI) / 180
  const dx = mx - PIVOT.x, dy = my - PIVOT.y
  return { x: PIVOT.x + dx * Math.cos(a) - dy * Math.sin(a), y: PIVOT.y + dx * Math.sin(a) + dy * Math.cos(a) + BODY_Y }
}

function Leg({ x, y, hip, knee, back, cls }) {
  const c = back ? FUR.shade : FUR.base
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={cls} style={{ transform: `rotate(${hip}deg)`, transformOrigin: '0 0', transition: 'transform .45s cubic-bezier(.3,.9,.3,1)' }}>
        <path d="M0 0 V19" stroke={c} strokeWidth="9.5" strokeLinecap="round" />
        <g style={{ transform: `translate(0px,19px) rotate(${knee}deg)`, transition: 'transform .45s cubic-bezier(.3,.9,.3,1)' }}>
          <path d="M0 0 V19" stroke={c} strokeWidth="6" strokeLinecap="round" />
          <path d="M0 19 V23" stroke={FUR.deep} strokeWidth="6.6" strokeLinecap="round" />
          <path d="M-1.2 16 V18" stroke={CREAM.shade} strokeWidth="2" strokeLinecap="round" opacity=".7" />
        </g>
      </g>
    </g>
  )
}

const POSES = {
  fly: { fb: [-58, 104], ff: [-44, 92], bb: [58, -18], bf: [46, -10] },
  stand: { fb: [-2, 0], ff: [4, 0], bb: [4, 0], bf: [-3, 0] },
}

export function Reindeer({ pose = 'stand', look = 'fwd', rudolph = false, glow = 0, uid = 'r' }) {
  const P = POSES[pose]
  const fly = pose === 'fly'
  return (
    <g className={`deer${fly ? ' flying' : ''}`}>
      <defs>
        <linearGradient id={`${uid}-fur`} x1="0" y1="0" x2="1" y2="1">
          <stop offset=".5" stopColor={FUR.lit} />
          <stop offset=".5" stopColor={FUR.base} />
        </linearGradient>
        <clipPath id={`${uid}-body`}><ellipse cx="0" cy="0" rx="34" ry="18.5" transform="rotate(-4)" /></clipPath>
        <radialGradient id={`${uid}-nose`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FF5A64" stopOpacity=".95" />
          <stop offset=".35" stopColor="#FF3B4A" stopOpacity=".45" />
          <stop offset="1" stopColor="#FF3B4A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`translate(0 ${BODY_Y})`}>
        {/* far legs, in shade */}
        <Leg x={-21} y={6} hip={P.bf[0]} knee={P.bf[1]} back cls="leg-bf" />
        <Leg x={19} y={6} hip={P.ff[0]} knee={P.ff[1]} back cls="leg-ff" />

        {/* tail */}
        <ellipse cx="-35" cy="-9" rx="6.5" ry="4" transform="rotate(-32 -35 -9)" fill={CREAM.lit} />

        {/* the neck, then the body over it */}
        <path d="M12 -8 C20 -22 27 -34 33 -46 L47 -41 C41 -27 35 -13 29 0 Z" fill={FUR.base} />
        <path d="M12 -8 C20 -22 27 -34 33 -46 L39 -44 C33 -31 27 -18 22 -4 Z" fill={FUR.lit} />
        <path d="M36 -40 C33 -28 30 -16 27 -4 L32 -6 C36 -18 40 -29 44 -39 Z" fill={CREAM.lit} opacity=".9" />
        <ellipse cx="0" cy="0" rx="34" ry="18.5" transform="rotate(-4)" fill={`url(#${uid}-fur)`} />
        <g clipPath={`url(#${uid}-body)`}>
          <ellipse cx="3" cy="13" rx="27" ry="8" fill={CREAM.lit} />
          <ellipse cx="14" cy="14" rx="16" ry="7" fill={CREAM.shade} />
          {/* the harness band and its buckle */}
          <rect x="-6" y="-22" width="9" height="44" fill={RED.base} />
          <rect x="-6" y="-22" width="4.5" height="44" fill={RED.lit} />
          <rect x="-4.5" y="-2" width="6" height="5" rx="1" fill="none" stroke={GOLD.base} strokeWidth="1.4" />
        </g>

        {/* near legs */}
        <Leg x={-23} y={8} hip={P.bb[0]} knee={P.bb[1]} cls="leg-bb" />
        <Leg x={21} y={8} hip={P.fb[0]} knee={P.fb[1]} cls="leg-fb" />

        {/* the collar and its bell */}
        <path d="M22 -9 Q29 -4 37 -14" stroke={RED.base} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M22 -9 Q25 -7 28 -7" stroke={RED.lit} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <g className="bell">
          <circle cx="29" cy="-3" r="3.8" fill={GOLD.shade} />
          <path d="M29 -6.8 A3.8 3.8 0 0 0 29 0.8 Z" fill={GOLD.lit} />
          <circle cx="29" cy="-1.4" r=".9" fill={FUR.deep} />
        </g>

        {/* the head, which can turn */}
        <g className="deer-head" style={{ transform: LOOK[look], transformOrigin: '0 0', transition: 'transform .55s cubic-bezier(.45,0,.2,1)' }}>
          {/* far antler */}
          <g stroke={ANTLER.shade} strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M47 -57 C46 -68 40 -78 32 -85" />
            <path d="M43 -71 C48 -76 51 -80 53 -86" />
            <path d="M36 -81 C38 -88 39 -92 38 -97" />
          </g>
          {/* ear */}
          <path d="M37 -53 C30 -62 21 -63 18 -59 C22 -53 30 -50 37 -51 Z" fill={FUR.base} />
          <path d="M34 -53.5 C29 -58 24 -59 22 -58 C25 -55 29 -53 34 -52.5 Z" fill={CREAM.shade} />
          {/* head and muzzle */}
          <ellipse cx="45" cy="-48" rx="14.5" ry="12" transform="rotate(12 45 -48)" fill={FUR.base} />
          <path d="M31 -50 A14.5 12 12 0 1 52 -59 L45 -48 Z" fill={FUR.lit} />
          <ellipse cx="57" cy="-43.5" rx="11" ry="7.8" transform="rotate(16 57 -43.5)" fill={CREAM.shade} />
          <path d="M47 -46 C50 -52 60 -51 66 -46 L57 -43 Z" fill={CREAM.lit} />
          <path d="M58 -38 Q61 -36 64 -38" stroke={FUR.deep} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          {/* eye, with a lash and a glint */}
          <ellipse cx="47" cy="-51" rx="2.4" ry="2.7" fill="#1E120C" />
          <circle cx="47.9" cy="-52" r=".9" fill="#fff" />
          <path d="M44.6 -53.8 Q46.5 -55.6 49.5 -54.4" stroke="#1E120C" strokeWidth="1" strokeLinecap="round" fill="none" />
          {/* near antler */}
          <g strokeLinecap="round" fill="none">
            <g stroke={ANTLER.shade} strokeWidth="4.8" transform="translate(.8 .8)">
              <path d="M41 -58 C38 -70 31 -80 22 -86" />
              <path d="M35 -72 C40 -78 43 -82 45 -89" />
              <path d="M28 -81 C30 -89 31 -93 30 -99" />
            </g>
            <g stroke={ANTLER.lit} strokeWidth="4.4">
              <path d="M41 -58 C38 -70 31 -80 22 -86" />
              <path d="M35 -72 C40 -78 43 -82 45 -89" />
              <path d="M28 -81 C30 -89 31 -93 30 -99" />
            </g>
          </g>
          {/* the nose — Rudolph's glows */}
          {rudolph ? (
            <g>
              <circle className="nose-bloom" cx="67" cy="-41" r={16 + glow * 10} fill={`url(#${uid}-nose)`} style={{ opacity: 0.55 + glow * 0.45 }} />
              <circle cx="67" cy="-41" r="5.6" fill={RED.shade} />
              <path d="M61.4 -41 A5.6 5.6 0 0 1 67 -46.6 L67 -41 Z" fill="#FF6170" />
              <circle cx="65.2" cy="-43" r="1.5" fill="#fff" opacity=".9" />
            </g>
          ) : (
            <g>
              <circle cx="67" cy="-41" r="4.4" fill="#3A2418" />
              <circle cx="65.8" cy="-42.3" r="1.1" fill="#fff" opacity=".5" />
            </g>
          )}
        </g>
      </g>
    </g>
  )
}

/* ── the sleigh ────────────────────────────────────────────────────── */

function Gift({ x, y, w, h, lit, shade, ribbon, ribbonShade }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill={shade} />
      <rect x={x} y={y} width={w / 2} height={h} rx="2" fill={lit} />
      <rect x={x} y={y} width={w} height="3.5" rx="1.5" fill="#fff" opacity=".18" />
      <rect x={x + w / 2 - 2.5} y={y} width="5" height={h} fill={ribbonShade} />
      <rect x={x + w / 2 - 2.5} y={y} width="2.5" height={h} fill={ribbon} />
      <rect x={x} y={y + h * 0.42} width={w} height="4.5" fill={ribbonShade} />
      <rect x={x} y={y + h * 0.42} width={w / 2} height="4.5" fill={ribbon} />
      <path d={`M${x + w / 2} ${y} c-3 -7 -11 -8 -10 -2 c1 3 6 3 10 2 Z`} fill={ribbon} />
      <path d={`M${x + w / 2} ${y} c3 -7 11 -8 10 -2 c-1 3 -6 3 -10 2 Z`} fill={ribbonShade} />
    </g>
  )
}

export function Sleigh({ uid = 's' }) {
  return (
    <g className="sleigh">
      <defs>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset=".5" stopColor={RED.lit} />
          <stop offset=".5" stopColor={RED.base} />
        </linearGradient>
      </defs>
      {/* the load, behind the tub's front */}
      <path d="M-50 -60 C-58 -76 -50 -94 -36 -96 C-30 -100 -24 -100 -20 -96 C-8 -94 -2 -78 -10 -60 Z" fill="#D9C7A6" />
      <path d="M-50 -60 C-58 -76 -50 -94 -36 -96 L-30 -97 C-36 -88 -38 -74 -32 -60 Z" fill="#EFE2C8" />
      <path d="M-34 -96 C-30 -102 -24 -102 -22 -97" stroke="#B5945F" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Gift x={-30} y={-84} w={20} h={18} lit="#E2394A" shade="#C42838" ribbon="#F7D46A" ribbonShade="#E2B54E" />
      <Gift x={-10} y={-76} w={28} h={26} lit="#6E64F0" shade="#5348D8" ribbon="#F7D46A" ribbonShade="#E2B54E" />
      <Gift x={16} y={-66} w={24} h={20} lit="#FFF5CA" shade="#F0DFAA" ribbon="#E2394A" ribbonShade="#C42838" />
      <Gift x={-46} y={-62} w={22} h={18} lit="#2F7A57" shade="#215D44" ribbon="#F7D46A" ribbonShade="#E2B54E" />

      {/* runners and struts, in gold */}
      {[-48, -8, 32].map((x) => <path key={x} d={`M${x} -2 V-18`} stroke={GOLD.shade} strokeWidth="3.4" strokeLinecap="round" />)}
      <path d="M-74 0 H50 C68 0 77 -9 75 -21 C74 -29 65 -31 61 -25" stroke={GOLD.shade} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M-74 -1.2 H50 C67 -1.2 75.5 -9.5 73.6 -20.5" stroke={GOLD.lit} strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* the tub */}
      <path d="M-70 -16 C-73 -40 -71 -60 -60 -70 L-51 -70 C-56 -58 -56 -45 -47 -38 L38 -38 C51 -38 57 -46 59 -56 C60 -63 68 -63 69 -55 C70 -31 58 -16 40 -16 Z"
            fill={`url(#${uid}-body)`} />
      <path d="M-47 -38 L38 -38 C51 -38 57 -46 59 -56" stroke={GOLD.lit} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M-60 -70 L-51 -70" stroke={GOLD.lit} strokeWidth="2.6" strokeLinecap="round" />
      {/* the scroll on its side, and a line of trim */}
      <path d="M-36 -24 C-30 -32 -18 -32 -16 -24 C-14 -18 -22 -16 -24 -21" stroke={GOLD.base} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M-6 -27 H34" stroke={GOLD.base} strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      <path d="M-66 -20 C-67 -34 -66 -48 -60 -58" stroke="#fff" strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  )
}

/* ── scenery ───────────────────────────────────────────────────────── */

export function Pine({ x, y, s = 1, snow = true }) {
  const tiers = [[0, 58, 46], [-30, 46, 38], [-56, 34, 30]]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-4" y="-6" width="8" height="12" rx="2" fill="#3A2A2E" />
      {tiers.map(([ty, w, h], i) => (
        <g key={i}>
          <path d={`M${-w / 2} ${ty - 4} Q0 ${ty - 2} ${w / 2} ${ty - 4} L3 ${ty - h} Q0 ${ty - h - 3} -3 ${ty - h} Z`} fill="#1F4744" />
          <path d={`M${-w / 2} ${ty - 4} Q${-w / 4} ${ty - 3} 0 ${ty - 2.6} L0 ${ty - h - 1.5} Q-1.5 ${ty - h - 1} -3 ${ty - h} Z`} fill="#2C625B" />
          {snow && (
            <path d={`M${-w * 0.36} ${ty - h * 0.42} Q${-w * 0.2} ${ty - h * 0.36} 0 ${ty - h * 0.5} L-1.5 ${ty - h - 0.5} Q-3 ${ty - h - 1} -4 ${ty - h + 2} Z`} fill="#E9EEFF" opacity=".92" />
          )}
        </g>
      ))}
    </g>
  )
}

export function Moon({ x, y, r }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 3.2} fill="url(#moon-halo)" />
      <circle cx={x} cy={y} r={r} fill="#E9DDB5" />
      <path d={`M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r} Z`} fill="#FFF6DA" />
      <circle cx={x - r * 0.35} cy={y - r * 0.2} r={r * 0.18} fill="#E4D6A8" />
      <circle cx={x + r * 0.3} cy={y + r * 0.32} r={r * 0.13} fill="#D8C997" />
      <circle cx={x + r * 0.15} cy={y - r * 0.45} r={r * 0.08} fill="#D8C997" />
    </g>
  )
}

export function Star({ x, y, s = 6 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-s} Q0 0 ${-s * 0.62} 0 Q0 0 0 ${s} Z`} fill="#FFFFFF" />
      <path d={`M0 ${-s} Q0 0 ${s * 0.62} 0 Q0 0 0 ${s} Z`} fill="#D9D4FF" />
    </g>
  )
}
