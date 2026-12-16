import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'
import { Reindeer, Sleigh, Moon, Star } from './Reindeer.jsx'
import RudolphFace, { FACE, RudolphWalking } from './RudolphFace.jsx'
import { Pine } from './Reindeer.jsx'

/**
 * The Rudolph hero, in page coordinates — it is the top of the offer
 * paywall, and also the whole screen while the sleigh is in the air.
 *
 *   flight  0.3s   the team crosses the sky far off, low left to high right
 *          2.9s   it comes back much closer — big, low, right to left —
 *                  and runs straight past
 *          4.7s   a snowfield comes up; Rudolph has stayed behind. He walks
 *                  up to the camera from the treeline, head down
 *          6.55s  right at the lens he lifts his head and looks into it —
 *                  the close-up
 *          7.5s   his nose lights up from inside: 50% off
 *          8.5s   the shot pulls back and settles into the paywall's hero
 *   still          the face at rest in the hero, nose lit (?step=offer)
 *
 * `onBeat(name)` fires 'pass1', 'pass2', 'walk', 'lift', 'nose', 'settle' so
 * the flow can hang sound and the page's reveal on the scene's own clock.
 */

/* the team's layout, facing right: sleigh at 0, the two reindeer ahead */
const TEAM = { deer2: 150, rudolph: 270 }
/* where the face rests in the hero, and where it peeks first (bigger, lower,
   filling the screen) */
const REST = { y: 10, s: 0.86 }
const PEEK = { y: 196, s: 1.12 }

const STARS = [
  [38, 120, 5, 0.2], [92, 70, 3.5, 1.1], [150, 206, 3, 0.6], [272, 58, 4.5, 1.7], [318, 178, 3, 0.9],
  [380, 150, 4, 0.3], [62, 228, 3, 1.4], [236, 228, 2.6, 2.1], [120, 128, 2.4, 0.8], [400, 222, 3, 1.9],
  [20, 300, 2.4, 0.4], [300, 110, 2.2, 1.3],
]

function Team({ uid, fast = false }) {
  return (
    <svg viewBox="-320 -220 760 300" width="760" height="300" style={{ position: 'absolute', left: -320, top: -220, overflow: 'visible' }}>
      {/* reins */}
      <g stroke="#E2B54E" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".9">
        <path d="M60 -44 Q120 -40 178 -56" />
        <path d="M168 -62 Q236 -66 298 -56" />
      </g>
      <g className={`bob bob-0${fast ? ' fast' : ''}`}><Sleigh uid={`${uid}-s`} /></g>
      <g transform={`translate(${TEAM.deer2} 0)`}>
        <g className={`bob bob-1${fast ? ' fast' : ''}`}><Reindeer pose="fly" uid={`${uid}-d2`} /></g>
      </g>
      <g transform={`translate(${TEAM.rudolph} 0)`}>
        <g className={`bob bob-2${fast ? ' fast' : ''}`}><Reindeer pose="fly" rudolph glow={0.5} uid={`${uid}-rd`} /></g>
      </g>
    </svg>
  )
}

/* gold dust off the runners, read from the team's own motion values */
function Trail({ sources }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    c.width = 412 * dpr; c.height = 915 * dpr
    const dust = []
    let raf = 0, last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      for (const s of sources) {
        if (!s.on.current) continue
        const sc = s.scale.get()
        const dir = s.dir || 1
        const x = s.x.get() - 60 * sc * dir, y = s.y.get() - 4 * sc
        for (let i = 0; i < (sc > 1 ? 5 : 3); i++) dust.push({ x: x + (Math.random() - 0.5) * 30 * sc, y: y + (Math.random() - 0.3) * 10 * sc, vx: -dir * (10 + Math.random() * 20), vy: 10 + Math.random() * 24, r: (0.6 + Math.random() * 1.8) * Math.min(1.5, sc + 0.2), life: 0, max: 0.9 + Math.random() * 1.1, c: Math.random() < 0.7 ? '255,214,122' : '255,255,255' })
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, 412, 915)
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]
        d.life += dt
        if (d.life > d.max) { dust.splice(i, 1); continue }
        d.x += d.vx * dt; d.y += d.vy * dt
        const a = (1 - d.life / d.max) * 0.9
        ctx.fillStyle = `rgba(${d.c},${a})`
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill()
        if (d.r > 1.8) { ctx.fillStyle = `rgba(${d.c},${a * 0.25})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 3, 0, Math.PI * 2); ctx.fill() }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sources])
  return <canvas ref={ref} className="absolute left-0 top-0 pointer-events-none" style={{ width: 412, height: 915 }} />
}

function useFlight(dir = 1) {
  const x = useMotionValue(-600), y = useMotionValue(0), scale = useMotionValue(1)
  const on = useRef(false)
  return useMemo(() => ({ x, y, scale, on, dir }), [x, y, scale, dir])
}

export default function RudolphScene({ phase = 'flight', onBeat }) {
  const still = phase === 'still'
  /* away → walk → face (head down) → lift → rest */
  const [shot, setShot] = useState(still ? 'rest' : 'away')
  const [lit, setLit] = useState(still)
  const p1 = useFlight(1)
  const p2 = useFlight(-1)
  const walker = useFlight(1)
  const sources = useRef([p1, p2]).current
  const beat = useRef(onBeat)
  beat.current = onBeat

  useEffect(() => {
    if (still) return
    const ids = []
    const at = (s, f) => ids.push(setTimeout(f, s * 1000))
    const ctl = []

    /* pass one: far off, low left to high right, past the moon */
    at(0.3, () => {
      p1.on.current = true
      beat.current?.('pass1')
      p1.scale.set(0.82)
      ctl.push(animate(p1.x, [-460, 40, 600], { duration: 2.5, ease: [0.35, 0.05, 0.6, 0.95], times: [0, 0.5, 1] }))
      ctl.push(animate(p1.y, [560, 330, 120], { duration: 2.5, ease: 'easeInOut', times: [0, 0.5, 1] }))
    })
    at(2.8, () => { p1.on.current = false })

    /* pass two: much closer, right to left, running straight past */
    at(2.9, () => {
      p2.on.current = true
      beat.current?.('pass2')
      ctl.push(animate(p2.scale, [1.15, 1.32], { duration: 2.0, ease: 'easeIn' }))
      ctl.push(animate(p2.x, [880, -300], { duration: 2.0, ease: [0.3, 0.1, 0.7, 0.9] }))
      ctl.push(animate(p2.y, [400, 470, 440], { duration: 2.0, ease: 'easeInOut', times: [0, 0.5, 1] }))
    })
    at(4.95, () => { p2.on.current = false })

    /* Rudolph walks up to the lens from the treeline, head down; the walk
       speeds up in the frame as he gets close, the way perspective does */
    at(4.7, () => {
      setShot('walk')
      beat.current?.('walk')
      walker.x.set(206)
      ctl.push(animate(walker.scale, [0.42, 0.9, 4.6], { duration: 2.0, ease: [0.5, 0, 0.9, 0.6], times: [0, 0.55, 1] }))
      ctl.push(animate(walker.y, [586, 640, 1060], { duration: 2.0, ease: [0.5, 0, 0.9, 0.6], times: [0, 0.55, 1] }))
    })
    /* at the lens, head still down — then he lifts it */
    at(6.4, () => setShot('face'))
    at(6.75, () => { setShot('lift'); beat.current?.('lift') })
    at(7.55, () => { setLit(true); beat.current?.('nose') })
    at(8.55, () => { setShot('rest'); beat.current?.('settle') })
    return () => { ids.forEach(clearTimeout); ctl.forEach((c) => c.stop()) }
  }, [still, p1, p2, walker])

  const faceOn = shot === 'face' || shot === 'lift' || shot === 'rest'
  const facePose = shot === 'rest' ? { y: REST.y, scale: REST.s, opacity: 1 }
    : shot === 'lift' ? { y: PEEK.y, scale: PEEK.s, opacity: 1 }
    : { y: PEEK.y + 70, scale: PEEK.s * 1.08, opacity: faceOn ? 1 : 0 }
  const field = shot === 'walk' || shot === 'face' || shot === 'lift'

  return (
    <div className="rudolph absolute left-0 top-0 pointer-events-none" style={{ width: 412, height: 915 }}>
      {/* the sky: stars and the moon */}
      <svg className="absolute left-0 top-0" width="412" height="380" viewBox="0 0 412 380" style={{ overflow: 'visible' }}>
        <defs>
          <radialGradient id="moon-halo" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#FFF3CF" stopOpacity=".32" />
            <stop offset=".4" stopColor="#D9D4FF" stopOpacity=".1" />
            <stop offset="1" stopColor="#D9D4FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        {STARS.map(([x, y, s, d], i) => (
          <g key={i} className="twinkle" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }}><Star x={x} y={y} s={s} /></g>
        ))}
        <motion.g initial={false} animate={{ opacity: shot === 'rest' ? 0 : 1 }} transition={{ duration: 0.6 }}>
          <Moon x={356} y={88} r={21} />
        </motion.g>
      </svg>

      {/* the snowfield he walks across, low in the frame — the camera is on the ground */}
      <motion.svg className="absolute left-0 top-0" width="412" height="915" viewBox="0 0 412 915" style={{ overflow: 'visible' }}
                  initial={false} animate={{ opacity: field ? 1 : 0, y: field ? 0 : 60 }}
                  transition={{ duration: field ? 0.9 : 0.5, ease: [0.2, 0.7, 0.2, 1] }}>
        <defs>
          <linearGradient id="field" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="915">
            <stop offset="0" stopColor="#B9C0EC" />
            <stop offset=".04" stopColor="#5C58A8" />
            <stop offset=".3" stopColor="#2A2560" />
            <stop offset="1" stopColor="#120F26" />
          </linearGradient>
        </defs>
        <Pine x={54} y={566} s={0.5} />
        <Pine x={84} y={570} s={0.36} />
        <Pine x={330} y={568} s={0.44} />
        <Pine x={362} y={564} s={0.58} />
        <path d="M0 572 C90 562 160 566 230 570 C300 574 360 562 412 566 V915 H0 Z" fill="url(#field)" />
      </motion.svg>

      <Trail sources={sources} />

      {!still && (
        <>
          <motion.div className="absolute" style={{ left: 0, top: 0, x: p1.x, y: p1.y, scale: p1.scale, rotate: -9, transformOrigin: '0 0' }}>
            <Team uid="p1" />
          </motion.div>
          <motion.div className="absolute" style={{ left: 0, top: 0, x: p2.x, y: p2.y, scale: p2.scale, rotate: 4, transformOrigin: '0 0' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scaleX(-1)', transformOrigin: '0 0' }}>
              <Team uid="p2" fast />
            </div>
          </motion.div>
          {/* walking up to the lens */}
          <motion.div className="absolute walking" style={{ left: 0, top: 0, x: walker.x, y: walker.y, scale: walker.scale, transformOrigin: '0 0' }}
                      initial={false} animate={{ opacity: shot === 'walk' ? 1 : 0 }} transition={{ duration: shot === 'walk' ? 0.3 : 0.12 }}>
            <RudolphWalking />
          </motion.div>
        </>
      )}

      {/* the close-up: arrives head-down at the lens, lifts, lights, settles */}
      {/* the box starts 90px above the face so the antlers aren't clipped by
          the fade mask, which only fades the bottom */}
      <motion.div className="absolute left-0" style={{ top: -90, width: FACE.w, height: FACE.h + 90, transformOrigin: '206px 90px',
                    WebkitMaskImage: 'linear-gradient(180deg,#000 0%,#000 86%,transparent 100%)', maskImage: 'linear-gradient(180deg,#000 0%,#000 86%,transparent 100%)' }}
                  initial={still ? { y: REST.y, scale: REST.s, opacity: 1 } : { y: PEEK.y + 70, scale: PEEK.s * 1.08, opacity: 0 }}
                  animate={facePose}
                  transition={shot === 'face' ? { duration: 0.16, ease: 'easeOut' }
                    : shot === 'lift' ? { type: 'spring', visualDuration: 0.7, bounce: 0.18 }
                    : { type: 'spring', visualDuration: 0.85, bounce: 0.12 }}>
        <div className="absolute left-0" style={{ top: 90 }}><RudolphFace lit={lit} pose={shot === 'face' ? 'down' : 'up'} /></div>
      </motion.div>
    </div>
  )
}

export const RUDOLPH_NOSE = { x: FACE.nose.x, y: REST.y + FACE.nose.y * REST.s }
