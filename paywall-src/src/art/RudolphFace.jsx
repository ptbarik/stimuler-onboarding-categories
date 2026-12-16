/**
 * Rudolph, close up — the hero of the Rudolph offer paywall.
 *
 * Drawn as a wide-angle shot from just under his nose, with him looking down
 * into the lens: the nose is the nearest thing and the biggest, the muzzle
 * runs back from it and narrows toward the forehead, the eyes sit out on the
 * sides of the head (a reindeer's are), and the crown and antlers recede.
 *
 * A grown reindeer rather than a cartoon one: dark chestnut fur with a darker
 * blaze down the face, a grey-brown muzzle, a cream ruff at the throat,
 * bone-coloured antlers with a string of warm mini lights tangled through
 * them. The light is the night's — a cool rim from the moon on the top-left
 * of the head — and the nose's, which spills red over the muzzle and catches
 * in both eyes.
 *
 * The offer lives inside the nose. `lit` switches it on; `pose` is 'down'
 * (head lowered, as he walks up) or 'up' (lifted, looking into the lens).
 *
 * 412 × 440, page coordinates.
 */

export const FACE = { w: 412, h: 440, nose: { x: 206, y: 304, r: 64 } }

const FUR = { dark: '#3B2418', mid: '#5E3B27', warm: '#7A5038', light: '#9C7656' }

/* the left antler; the right is its mirror */
const BEAM = 'M178 84 C166 52 142 26 118 6 C104 -6 96 -22 92 -44'
const TINES = [
  'M170 62 C156 54 146 44 140 30',
  'M150 36 C152 18 150 2 144 -16',
  'M122 10 C104 12 86 6 70 -6',
  'M104 -4 C98 -18 98 -30 102 -46',
]
/* the wire of lights, wound through the beam and its tines */
const WIRE = 'M184 92 C170 80 182 66 166 58 C150 50 140 62 140 46 C140 30 160 30 148 18 C136 6 124 22 118 8 C112 -6 98 4 92 -10 C86 -22 100 -30 96 -42 M128 14 C116 20 104 8 92 10 C82 12 76 2 72 -4'
const BULBS = [[176, 72], [160, 54], [143, 52], [150, 30], [138, 12], [122, 14], [112, 0], [96, -4], [94, -26], [110, 12], [90, 8], [76, -2]]

function Antler({ flip }) {
  return (
    <g transform={flip ? 'translate(412 0) scale(-1 1)' : undefined}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="url(#rf-bone)">
          <path d={BEAM} strokeWidth="11" />
          {TINES.map((d) => <path key={d} d={d} strokeWidth="7" />)}
        </g>
        {/* moonlight along the top-left edge */}
        <g stroke="#E4DEF6" strokeOpacity={flip ? 0.12 : 0.32} strokeWidth="2" transform="translate(-2.5 -1)">
          <path d={BEAM} />
          {TINES.map((d) => <path key={d} d={d} />)}
        </g>
      </g>
      <path d={WIRE} stroke="#26231C" strokeWidth="1.1" fill="none" opacity=".85" />
      {BULBS.map(([x, y], i) => (
        <g key={i} className="ant-bulb" style={{ animationDelay: `${((i * 0.41) + (flip ? 0.7 : 0)) % 2.4}s` }}>
          <circle cx={x} cy={y} r="7" fill={i % 3 === 1 ? '#FFC870' : '#FFE7B8'} opacity=".32" filter="url(#rf-blur)" />
          <circle cx={x} cy={y} r="2.3" fill={i % 3 === 1 ? '#FFD38A' : '#FFF1D2'} />
        </g>
      ))}
    </g>
  )
}

function Ear({ flip }) {
  return (
    <g transform={flip ? 'translate(412 0) scale(-1 1)' : undefined}>
      <path d="M102 142 C82 118 52 102 24 100 C32 122 62 146 98 160 Z" fill="url(#rf-ear)" />
      <path d="M96 148 C78 130 58 118 40 113 C50 128 70 144 92 152 Z" fill="#B9A288" />
      <g stroke="#E8DCCB" strokeOpacity=".5" strokeWidth=".8" fill="none" strokeLinecap="round">
        <path d="M86 146 C76 138 66 130 56 124" /><path d="M80 148 C70 141 60 134 50 128" /><path d="M90 142 C80 133 72 126 62 120" />
      </g>
    </g>
  )
}

function Eye({ flip }) {
  return (
    <g transform={flip ? 'translate(412 0) scale(-1 1)' : undefined}>
      {/* the socket, then the eye, set out on the side of the head */}
      <ellipse cx="134" cy="196" rx="34" ry="26" transform="rotate(-14 134 196)" fill="#2A170E" opacity=".6" filter="url(#rf-soft)" />
      <ellipse cx="134" cy="195" rx="24" ry="18" transform="rotate(-14 134 195)" fill="url(#rf-eye)" />
      <ellipse cx="136" cy="197" rx="13" ry="12" fill="none" stroke="#7A4A2A" strokeOpacity=".55" strokeWidth="3" />
      <g clipPath={flip ? 'url(#rf-eyeclip-r)' : 'url(#rf-eyeclip-l)'}>
        <rect className="lid" x="104" y="172" width="60" height="46" fill={FUR.mid} />
      </g>
      {/* the upper lid's rim and the light fur above it */}
      <path d="M110 194 C116 178 140 172 158 184" stroke="#1A0E08" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M106 180 C120 166 146 164 164 174" stroke={FUR.light} strokeWidth="5" strokeOpacity=".45" fill="none" strokeLinecap="round" filter="url(#rf-soft)" />
      {/* catchlights: the moon, and the nose's red below it */}
      <circle cx="142" cy="187" r="4.2" fill="#fff" opacity=".92" />
      <circle cx="131" cy="191" r="1.6" fill="#fff" opacity=".5" />
      <ellipse className="eye-red" cx="130" cy="206" rx="4" ry="1.4" transform="rotate(-14 130 206)" fill="#FF7A80" />
    </g>
  )
}

/* a few strands of fur, so the head reads as fur and not as a flat shape */
const STRANDS = [
  'M196 92 c-3 8 -2 16 1 22', 'M214 92 c3 8 2 16 -1 22', 'M206 98 v18', 'M186 110 c-4 8 -4 14 -2 20', 'M226 110 c4 8 4 14 2 20',
  'M92 220 c6 6 10 14 12 22', 'M84 238 c6 6 10 14 11 22', 'M320 220 c-6 6 -10 14 -12 22', 'M328 238 c-6 6 -10 14 -11 22',
  'M150 136 c6 -4 14 -6 22 -6', 'M262 136 c-6 -4 -14 -6 -22 -6', 'M176 236 c4 6 6 12 6 18', 'M236 236 c-4 6 -6 12 -6 18',
]

export default function RudolphFace({ lit = false, pose = 'up' }) {
  const N = FACE.nose
  return (
    <svg className={`rface${lit ? ' lit' : ''} pose-${pose}`} viewBox={`0 0 ${FACE.w} ${FACE.h}`} width={FACE.w} height={FACE.h} style={{ overflow: 'visible', display: 'block' }}>
      <defs>
        <filter id="rf-blur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <filter id="rf-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="rf-nostril" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <filter id="rf-softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="rf-textglow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="rf-bone" gradientUnits="userSpaceOnUse" x1="0" y1="92" x2="0" y2="-40">
          <stop offset="0" stopColor="#4E3828" />
          <stop offset=".35" stopColor="#8E7558" />
          <stop offset="1" stopColor="#DCCDB0" />
        </linearGradient>
        <radialGradient id="rf-head" gradientUnits="userSpaceOnUse" cx="196" cy="168" r="190">
          <stop offset="0" stopColor={FUR.warm} />
          <stop offset=".55" stopColor={FUR.mid} />
          <stop offset="1" stopColor={FUR.dark} />
        </radialGradient>
        <linearGradient id="rf-ear" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={FUR.warm} />
          <stop offset="1" stopColor={FUR.dark} />
        </linearGradient>
        <linearGradient id="rf-muzzle" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="400">
          <stop offset="0" stopColor="#5E3B27" stopOpacity="0" />
          <stop offset=".2" stopColor="#6A4732" stopOpacity=".9" />
          <stop offset=".55" stopColor="#8A6E58" />
          <stop offset=".85" stopColor="#9F8770" />
          <stop offset="1" stopColor="#8C7560" />
        </linearGradient>
        <radialGradient id="rf-chin" cx=".5" cy=".3" r=".7">
          <stop offset="0" stopColor="#D9CCB8" />
          <stop offset="1" stopColor="#A8977F" />
        </radialGradient>
        <linearGradient id="rf-ruff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EFE8DC" />
          <stop offset="1" stopColor="#A89A86" />
        </linearGradient>
        <radialGradient id="rf-eye" cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#2A170D" />
          <stop offset=".35" stopColor="#1A0D07" />
          <stop offset=".62" stopColor="#4A2A16" />
          <stop offset=".8" stopColor="#24130A" />
          <stop offset="1" stopColor="#0A0503" />
        </radialGradient>
        <radialGradient id="rf-nose" cx=".36" cy=".3" r=".78">
          <stop offset="0" stopColor="#F2707A" />
          <stop offset=".35" stopColor="#CF2236" />
          <stop offset=".78" stopColor="#8E0E22" />
          <stop offset="1" stopColor="#560814" />
        </radialGradient>
        <radialGradient id="rf-inner" cx=".5" cy=".5" r=".55">
          <stop offset="0" stopColor="#FFD9CF" stopOpacity=".75" />
          <stop offset=".55" stopColor="#FF6E78" stopOpacity=".28" />
          <stop offset="1" stopColor="#FF6E78" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rf-spill" gradientUnits="userSpaceOnUse" cx={N.x} cy={N.y} r="170">
          <stop offset="0" stopColor="#FF3B4E" stopOpacity=".3" />
          <stop offset=".4" stopColor="#FF3B4E" stopOpacity=".08" />
          <stop offset="1" stopColor="#FF3B4E" stopOpacity="0" />
        </radialGradient>
        <clipPath id="rf-nose-clip"><circle cx={N.x} cy={N.y} r={N.r} /></clipPath>
        <clipPath id="rf-eyeclip-l"><ellipse cx="134" cy="195" rx="24" ry="18" transform="rotate(-14 134 195)" /></clipPath>
        <clipPath id="rf-eyeclip-r"><ellipse cx="134" cy="195" rx="24" ry="18" transform="rotate(-14 134 195)" /></clipPath>
        <clipPath id="rf-face-clip">
          <path d="M206 62 C262 62 302 92 320 132 C338 170 354 208 348 252 C342 298 314 334 292 356 L120 356 C98 334 70 298 64 252 C58 208 74 170 92 132 C110 92 150 62 206 62 Z" />
          <path d="M168 188 C178 174 234 174 244 188 C264 222 304 254 312 302 C320 350 286 396 206 402 C126 396 92 350 100 302 C108 254 148 222 168 188 Z" />
        </clipPath>
      </defs>

      {/* the neck and its ruff, with a leather strap and one brass bell */}
      <path d="M118 330 C110 376 98 414 90 450 L322 450 C314 414 302 376 294 330 Z" fill={FUR.dark} />
      {/* the ruff: soft, pale fur at the throat */}
      <path d="M124 372 C150 362 180 370 206 366 C232 370 262 362 288 372 C302 402 308 430 312 450 L100 450 C104 430 110 402 124 372 Z" fill="url(#rf-ruff)" filter="url(#rf-soft)" />
      <g stroke="#FFFFFF" strokeOpacity=".35" strokeWidth="1.1" fill="none" strokeLinecap="round">
        <path d="M150 380 c-2 10 -6 18 -10 24" /><path d="M176 378 c-1 10 -3 18 -6 26" /><path d="M206 374 v26" />
        <path d="M236 378 c1 10 3 18 6 26" /><path d="M262 380 c2 10 6 18 10 24" />
      </g>
      <path d="M118 420 Q206 446 294 420" stroke="#2A1810" strokeWidth="7" fill="none" strokeLinecap="round" />
      <g>
        <circle cx="206" cy="440" r="11" fill="#8C6A2C" />
        <path d="M206 429 A11 11 0 0 0 206 451 Z" fill="#D6B162" />
        <circle cx="202" cy="436" r="2" fill="#fff" opacity=".6" />
      </g>

      {/* the head lifts about the top of the neck */}
      <g className="rhead">
        <Antler />
        <Antler flip />
        <Ear />
        <Ear flip />

        {/* the head: wide at the eyes, receding to the crown */}
        <path d="M206 62 C262 62 302 92 320 132 C338 170 354 208 348 252 C342 298 314 334 292 356 L120 356 C98 334 70 298 64 252 C58 208 74 170 92 132 C110 92 150 62 206 62 Z" fill="url(#rf-head)" />
        {/* the dark blaze down the face */}
        <path d="M180 78 C190 70 222 70 232 78 L246 206 C230 222 182 222 166 206 Z" fill="#2A170E" opacity=".5" filter="url(#rf-softer)" />
        {/* moonlight on the crown's top-left */}
        <path d="M92 132 C110 92 150 62 206 62" stroke="#CFC8F0" strokeOpacity=".4" strokeWidth="2" fill="none" />
        <g stroke={FUR.light} strokeOpacity=".28" strokeWidth="1.2" fill="none" strokeLinecap="round">
          {STRANDS.map((d) => <path key={d} d={d} />)}
        </g>

        <Eye />
        <Eye flip />

        {/* the muzzle, running back from the nose and narrowing */}
        <path d="M168 188 C178 174 234 174 244 188 C264 222 304 254 312 302 C320 350 286 396 206 402 C126 396 92 350 100 302 C108 254 148 222 168 188 Z" fill="url(#rf-muzzle)" />
        <ellipse cx="206" cy="382" rx="64" ry="22" fill="url(#rf-chin)" opacity=".85" filter="url(#rf-soft)" />
        <path d="M168 376 C184 384 196 384 206 380 C216 384 228 384 244 376" stroke="#4A3626" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".55" />

        {/* the nose's light on everything near it */}
        <g clipPath="url(#rf-face-clip)">
          <circle className="nose-spill" cx={N.x} cy={N.y} r="210" fill="url(#rf-spill)" />
        </g>

        {/* the nose: its shadow, the bulb, the offer inside, the glass */}
        <circle className="nose-halo" cx={N.x} cy={N.y} r="140" fill="url(#rf-spill)" />
        <ellipse cx={N.x + 2} cy={N.y + 10} rx={N.r + 4} ry={N.r} fill="#1E0A06" opacity=".45" filter="url(#rf-soft)" />
        <circle cx={N.x} cy={N.y} r={N.r} fill="url(#rf-nose)" />
        <g clipPath="url(#rf-nose-clip)">
          <circle className="nose-inner" cx={N.x} cy={N.y + 4} r={N.r} fill="url(#rf-inner)" />
          <g className="nose-offer" filter="url(#rf-textglow)">
            <text x={N.x - 1} y={N.y + 6} textAnchor="middle" fontFamily="'Inter Display',system-ui,sans-serif" fontStyle="italic" fontWeight="700"
                  fontSize="42" letterSpacing="-1.3" fill="#FFF6F0">50%</text>
            <text x={N.x + 2} y={N.y + 27} textAnchor="middle" fontFamily="'Inter Display',system-ui,sans-serif" fontWeight="700"
                  fontSize="13" letterSpacing="4.6" fill="#FFE2E2">OFF</text>
          </g>
          {/* nostrils, low on the bulb — it is a nose, not a bauble */}
          <ellipse cx="188" cy="355" rx="8" ry="3.4" transform="rotate(-24 188 355)" fill="#3C0610" opacity=".42" filter="url(#rf-nostril)" />
          <ellipse cx="224" cy="355" rx="8" ry="3.4" transform="rotate(24 224 355)" fill="#3C0610" opacity=".42" filter="url(#rf-nostril)" />
          <circle cx={N.x} cy={N.y} r={N.r - 1.5} fill="none" stroke="#FF9AA3" strokeOpacity=".35" strokeWidth="2.5" strokeDasharray="60 360" strokeDashoffset="-30" />
        </g>
        <ellipse cx={N.x - 26} cy={N.y - 38} rx="20" ry="8.5" transform={`rotate(-30 ${N.x - 26} ${N.y - 38})`} fill="#fff" opacity=".42" filter="url(#rf-soft)" />
        <ellipse cx={N.x - 28} cy={N.y - 39} rx="10" ry="3.6" transform={`rotate(-30 ${N.x - 28} ${N.y - 39})`} fill="#fff" opacity=".8" />
      </g>
    </svg>
  )
}

/**
 * Rudolph walking up to the camera, head lowered — seen front-on and far
 * off, so he's small and the head is in proportion. Local origin: the ground
 * between his front hooves.
 */
export function RudolphWalking() {
  const leg = (x, cls, c, w) => (
    <g className={cls}>
      <path d={`M${x} -48 V-4`} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${x} -5 V0`} stroke="#1A0E08" strokeWidth={w + 0.6} strokeLinecap="round" />
    </g>
  )
  return (
    <svg viewBox="-90 -190 180 200" width="180" height="200" style={{ position: 'absolute', left: -90, top: -190, overflow: 'visible' }}>
      <ellipse cx="0" cy="2" rx="44" ry="7" fill="#05040C" opacity=".45" />
      <g className="walk-body">
        {leg(-19, 'wleg wleg-b1', FUR.dark, 6)}
        {leg(19, 'wleg wleg-b2', FUR.dark, 6)}
        <ellipse cx="0" cy="-62" rx="32" ry="27" fill={FUR.mid} />
        <path d="M-18 -82 L-12 -68 L-6 -80 L0 -64 L6 -80 L12 -68 L18 -82 C20 -66 14 -52 0 -48 C-14 -52 -20 -66 -18 -82 Z" fill="#E6DED0" />
        {leg(-10, 'wleg wleg-f1', FUR.warm, 7)}
        {leg(10, 'wleg wleg-f2', FUR.warm, 7)}
        {/* head lowered: we see the crown and the antlers, the muzzle tucked */}
        <g>
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`} fill="none" strokeLinecap="round">
              <path d="M6 -104 C12 -122 22 -134 34 -146 C40 -152 42 -160 42 -168" stroke="url(#rw-bone)" strokeWidth="4" />
              <path d="M18 -126 C26 -128 32 -132 36 -138" stroke="url(#rw-bone)" strokeWidth="2.6" />
              <path d="M28 -140 C28 -150 26 -156 22 -162" stroke="url(#rw-bone)" strokeWidth="2.6" />
              {[[14, -118], [26, -134], [36, -150], [24, -156], [40, -162]].map(([x, y], i) => (
                <circle key={i} className="ant-bulb" cx={x} cy={y} r="1.4" fill="#FFE7B8" style={{ animationDelay: `${i * 0.3}s` }} />
              ))}
              <path d="M-14 -96 C-26 -104 -34 -106 -42 -104 C-36 -96 -26 -92 -14 -90 Z" transform="scale(-1 1)" fill={FUR.mid} stroke="none" />
            </g>
          ))}
          <ellipse cx="0" cy="-92" rx="17" ry="16" fill={FUR.warm} />
          <ellipse cx="0" cy="-80" rx="11" ry="10" fill="#9E8670" />
          <circle cx="-9" cy="-94" r="2" fill="#0C0603" />
          <circle cx="9" cy="-94" r="2" fill="#0C0603" />
          <circle cx="0" cy="-74" r="10" fill="#FF3B4E" opacity=".35" filter="url(#rw-glow)" />
          <circle cx="0" cy="-74" r="4.6" fill="#C81E33" />
          <circle cx="-1.4" cy="-75.6" r="1.3" fill="#fff" opacity=".7" />
        </g>
      </g>
      <defs>
        <linearGradient id="rw-bone" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="-170">
          <stop offset="0" stopColor="#5A4230" /><stop offset="1" stopColor="#DCCDB0" />
        </linearGradient>
        <filter id="rw-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
    </svg>
  )
}
