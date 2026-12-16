import { CC } from '../copy.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import XmasPaywall, { useCountdown } from '../XmasPaywall.jsx'
import { Page, PriceSheet, TabBar } from './CardSway.jsx'
import Snow from './Snow.jsx'
import Confetti from './Confetti.jsx'
import Hearth, { HEARTH } from '../art/Hearth.jsx'
import OfferWreath from '../art/OfferWreath.jsx'
import { SPARKS } from '../theme.js'
import { sfx, haptic, unlock, setEnabled } from './sfx.js'

/**
 * First paywall → the fireplace → the Christmas offer paywall.
 *
 * The first paywall is card-sway as built — the gold card on its gyro —
 * with snow falling over it and settling on the card; a tap knocks it off;
 * leave the screen alone for 11s and a gust takes it, and it keeps snowing.
 *
 *   toHearth  the first paywall drops away into a blizzard; the snow
 *             whites the screen out, then clears onto a dark room: a stone
 *             fireplace, embers in the grate, the wreath over the mantel
 *   hearth    cold, waiting. Tap anywhere to light the fire
 *   ignite    the fire catches from the core out, the room warms, the
 *             garland comes on from the middle, and the wreath turns out to
 *             be holding 50% off
 *   landF     the fireplace falls away; the wreath alone rises into the
 *             offer page's hero
 *   offer     sparks off the wreath; the page comes up; the clock under it
 *             glows like an ember
 *
 * The rule from the mithai flow holds: nothing is swapped while it is in
 * view. The wreath that flies is the wreath the page mounts, landing at the
 * page's exact pose.
 */

const ART_TOP = 262
/* the wreath over the mantel on the hearth screen, and in the offer page's hero */
const WREATH_AT = { left: 206 - 150 * 0.86, top: ART_TOP + 84 - 150 * 0.86, scale: 0.86 }
const WREATH_HERO = { left: 56, top: 50, scale: 1 }
const ease = [0.2, 0.72, 0.24, 1]
const spring = (d, b = 0.3, delay = 0) => ({ type: 'spring', visualDuration: d, bounce: b, delay })

/* the room: an indigo wall, darkening to the corners, and a floor */
const ROOM = 'radial-gradient(ellipse 75% 46% at 50% 54%,rgba(76,64,124,.30) 0%,rgba(0,0,0,0) 72%),' +
  'radial-gradient(ellipse 130% 90% at 50% 45%,rgba(0,0,0,0) 55%,rgba(5,4,12,.55) 100%),' +
  'linear-gradient(180deg,#18142C 0%,#141027 60%,#0E0B1B 100%)'

/* the lit room: the gold theme's page (theme.js → GOLD), its glow from
   above, and a floor in the same browns */
const WARM_ROOM = 'radial-gradient(ellipse 140% 75% at 50% -18%,rgba(255,191,77,.20) 0%,rgba(255,191,77,.12) 30%,rgba(255,191,77,.05) 55%,rgba(255,191,77,.015) 75%,rgba(255,191,77,0) 100%),' +
  'radial-gradient(ellipse 130% 90% at 50% 45%,rgba(0,0,0,0) 55%,rgba(10,5,0,.5) 100%),' +
  `linear-gradient(180deg,#2A1804 0%,#1A0E02 ${ART_TOP + 440}px,#140A01 ${ART_TOP + 462}px,#0E0700 100%)`

export default function Flow({ t, startAt = 'p1', onStage, sound = true }) {
  const initial = startAt === 'offer' ? 'direct' : startAt === 'mid' ? 'hearth' : 'p1'
  const [stage, setStage] = useState(initial)
  const [viaP1, setViaP1] = useState(false)
  const [snowMode, setSnowMode] = useState(initial === 'p1' ? 'fall' : 'stop')
  const [reveal, setReveal] = useState(false)
  const [whiteout, setWhiteout] = useState(false)
  const [p1Scrolled, setP1Scrolled] = useState(false)
  const clock = useCountdown()
  const activity = useRef(null)

  useEffect(() => { onStage?.(stage) }, [stage, onStage])
  useEffect(() => { setEnabled(sound) }, [sound])

  /* ── the way out of the first paywall ──────────────────────────── */
  const close = useCallback(() => {
    unlock()
    setViaP1(true)
    setStage('toHearth')
    setSnowMode('blizzard')
    setWhiteout(true)
    sfx.wind(0, 1.5, 0.1)
    haptic(10)
  }, [])

  /* timings that belong to the stage, not to a tap */
  useEffect(() => {
    const ids = []
    const at = (s, f) => ids.push(setTimeout(f, s * 1000))
    if (stage === 'toHearth') {
      at(1.0, () => setSnowMode('stop'))
      at(1.6, () => setWhiteout(false))
      at(1.55, () => setStage('hearth'))
    }
    if (stage === 'hearth' && !viaP1) setSnowMode('stop')
    if (stage === 'ignite') {
      sfx.strike(0); sfx.whoomp(0.18); haptic([8, 30, 20])
      sfx.crackle(0.4, 3.2); sfx.bulbs(0.6, 7)
      at(3.0, () => setStage('landF'))
    }
    if (stage === 'landF') {
      sfx.rise(0.05)
      at(1.0, () => { setStage('offer'); setReveal(true) })
    }
    if (stage === 'offer') { sfx.arrive(0); haptic([14, 60, 24]) }
    if (stage === 'direct') setReveal(true)
    return () => ids.forEach(clearTimeout)
  }, [stage, viaP1])

  const restart = () => { setP1Scrolled(false); setViaP1(false); setReveal(false); setSnowMode('fall'); setStage('p1') }

  const p1On = stage === 'p1' || (stage === 'toHearth' && viaP1)
  const hearthOn = ['toHearth', 'hearth', 'ignite', 'landF'].includes(stage)
  const lit = stage === 'ignite' || stage === 'landF'
  const pageOn = ['ignite', 'landF', 'offer', 'direct'].includes(stage)
  const landing = stage === 'landF'

  const hero = (
    <div className="absolute" style={{ left: WREATH_HERO.left, top: WREATH_HERO.top, opacity: stage === 'offer' || stage === 'direct' ? 1 : 0 }}>
      <OfferWreath lit />
    </div>
  )

  return (
    <div className="absolute inset-0 overflow-hidden" data-snow-root style={{ background: t.page }}>

      {/* ── the offer paywall ── */}
      {pageOn && (
        <XmasPaywall t={t} variant="fireplace" clock={clock} reveal={stage === 'direct' ? undefined : reveal}
                     hero={hero} onClose={restart} />
      )}

      {/* ── the hearth screen ── */}
      {hearthOn && (
        <div className="absolute inset-0 z-20" onClick={() => { if (stage === 'hearth') { unlock(); setStage('ignite') } }}
             style={{ cursor: stage === 'hearth' ? 'pointer' : 'default' }}>
          <motion.div className="absolute inset-0 pointer-events-none" style={{ background: ROOM }}
                      initial={false} animate={{ opacity: landing ? 0 : 1 }}
                      transition={{ duration: 0.55, delay: landing ? 0.15 : 0, ease: 'easeInOut' }}>
            {/* the floor, and the firelight on it */}
            <div className="absolute inset-x-0 bottom-0" style={{ top: ART_TOP + 460, background: 'linear-gradient(180deg,#0D0A18 0%,#08070F 100%)',
                                                              boxShadow: 'inset 0 1px 0 rgba(255,255,255,.04)' }} />
            {/* as the fire catches, the room warms into the offer page's own
               gold — wall, floor and all — so the gold arrives here, by the
               fire, and the page that follows is already that colour */}
            <motion.div className="absolute inset-0" initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 1.8, delay: 0.25, ease: [0.4, 0, 0.2, 1] }}
                        style={{ background: WARM_ROOM }} />
            <motion.div className="absolute inset-0" initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 1.4, delay: 0.2 }}
                        style={{ background: 'radial-gradient(ellipse 85% 48% at 50% 64%,rgba(255,150,60,.26) 0%,rgba(255,120,40,.08) 55%,rgba(0,0,0,0) 100%)' }} />
          </motion.div>

          <motion.div className="absolute inset-x-0 text-center pointer-events-none" style={{ top: 104, zIndex: 2 }}
                      initial={{ opacity: 0, y: 10 }} animate={lit || stage === 'toHearth' ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
                      transition={lit ? { duration: 0.3 } : { duration: 0.6, delay: 0.25, ease }}>
            <div className="xm-eyebrow cold">{CC ? CC.p3e : 'COME IN FROM THE COLD'}</div>
            <div className="xm-h" style={{ marginTop: 10 }}>{CC ? CC.p3h[0] : 'Your Christmas gift is'}<br />{CC ? CC.p3h[1] : 'waiting by the fire'}</div>
          </motion.div>

          {/* the fireplace: stays put, and falls away when the wreath leaves */}
          <motion.div className="absolute left-0" style={{ top: ART_TOP, width: HEARTH.w, height: HEARTH.h, transformOrigin: '206px 300px' }}
                      initial={false}
                      animate={landing ? { opacity: 0, y: 40, scale: 0.96 } : { opacity: 1, y: 0, scale: 1 }}
                      transition={landing ? { duration: 0.55, ease: [0.4, 0, 0.7, 0.4] } : { duration: 0 }}>
            <Hearth lit={lit} uid="hs" />
            {lit && <Embers />}
          </motion.div>

          {/* the wreath: hangs over the mantel, then rises alone into the hero */}
          <motion.div className="absolute left-0 top-0" style={{ transformOrigin: '0 0', zIndex: 1 }}
                      initial={false}
                      animate={landing ? { x: WREATH_HERO.left, y: WREATH_HERO.top, scale: WREATH_HERO.scale } : { x: WREATH_AT.left, y: WREATH_AT.top, scale: WREATH_AT.scale }}
                      transition={landing ? spring(0.8, 0.14, 0.08) : { duration: 0 }}>
            <OfferWreath lit={lit} cold={!lit} />
          </motion.div>

          <motion.p className="absolute inset-x-0 text-center font-id pointer-events-none xm-hint" style={{ top: 770, zIndex: 2 }}
                    initial={{ opacity: 0 }}
                    animate={stage === 'hearth' ? { opacity: [0.55, 1, 0.55], y: [0, -3, 0] } : { opacity: 0 }}
                    transition={stage === 'hearth' ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 } : { duration: 0.2 }}>
            <FlameGlyph /> Tap to light the fire
          </motion.p>

          <motion.button className="dp-close" aria-label="Close" onClick={(e) => { e.stopPropagation(); restart() }} style={{ zIndex: 3 }}
                         initial={{ opacity: 0 }} animate={{ opacity: landing ? 0 : 1 }} transition={{ duration: 0.3, delay: landing ? 0 : 0.8 }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 2l8 8M10 2l-8 8" stroke="rgba(255,255,255,.7)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </motion.button>
        </div>
      )}

      {/* ── the first paywall, which drops away ── */}
      {p1On && (
        <motion.div className="absolute inset-0 z-30" style={{ clipPath: stage === 'p1' ? 'none' : 'inset(45px 0 0 0)' }}
                    initial={false}
                    animate={stage === 'p1' ? { y: 0 } : { y: 915 }}
                    transition={{ duration: 0.6, ease: [0.55, 0, 0.75, 0.3] }}
                    onAnimationComplete={() => { if (stage !== 'p1') setViaP1(false) }}>
          <FirstPaywall onClose={close} onScrolled={setP1Scrolled} />
        </motion.div>
      )}

      {/* the blizzard's whiteout, on the way into the room */}
      {whiteout && (
        <motion.div className="absolute inset-0 z-[35] pointer-events-none"
                    style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 50%,rgba(222,230,255,.78) 0%,rgba(236,240,255,.95) 100%)' }}
                    initial={{ opacity: 0 }} animate={{ opacity: [0, 0.94, 0.94, 0] }}
                    transition={{ duration: 1.55, times: [0, 0.4, 0.55, 1], ease: 'easeInOut' }} />
      )}

      {/* the snow: one canvas over everything, from the first paywall on */}
      <div className="absolute inset-0 z-40 pointer-events-none">
        <SnowLayer mode={snowMode} settle={stage === 'p1'} calm={stage === 'p1' && p1Scrolled ? 0.35 : 1} activity={activity}
                   onGust={() => sfx.wind(0, 2.6, 0.08)} onShed={() => { sfx.flump(); haptic(8) }} />
      </div>

      {/* sparks off the wreath as it lands */}
      {stage === 'offer' && <Confetti x={206} y={200} colors={SPARKS} n={40} seed={3} spark />}

      <StatusBar />
    </div>
  )
}

/* the snow canvas measures the first paywall's ledges from the flow root
   (`data-snow-root`), so it can sit in its own layer above everything */
function SnowLayer(props) {
  return <Snow {...props} />
}

/* ── the first paywall: card-sway, as built ─────────────────────────── */
function FirstPaywall({ onClose, onScrolled }) {
  const [scrolled, setScrolled] = useState(false)
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#0D0B16' }}>
      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-bar" onScroll={(e) => { setScrolled(e.currentTarget.scrollTop > 8); onScrolled?.(e.currentTarget.scrollTop > 140) }}>
        <Page onClose={onClose} />
      </div>
      <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ height: 64,
           background: 'linear-gradient(180deg,#16122A 0%,#16122A 60%,rgba(22,18,42,0) 100%)',
           opacity: scrolled ? 1 : 0, transition: 'opacity .28s' }} />
      <PriceSheet />
      <TabBar />
    </div>
  )
}

/* embers off the fire, drifting up the chimney breast (hearth coordinates) */
const EMBERS = Array.from({ length: 14 }, (_, i) => {
  const r = (n) => ((Math.sin(i * 91.7 + n * 13.3) + 1) / 2)
  return { x: 176 + r(1) * 60, dx: (r(2) - 0.5) * 70, d: r(3) * 3.2, dur: 2.4 + r(4) * 1.8, s: 2 + r(5) * 2.6 }
})
function Embers() {
  return (
    <div className="absolute left-0 top-0 pointer-events-none" style={{ width: 412, height: 470 }}>
      {EMBERS.map((e, i) => (
        <span key={i} className="ember-rise" style={{ left: e.x, top: 312, width: e.s, height: e.s, '--dx': `${e.dx}px`, animationDuration: `${e.dur}s`, animationDelay: `${e.d}s` }} />
      ))}
    </div>
  )
}

function FlameGlyph() {
  return (
    <svg width="14" height="16" viewBox="0 0 24 24" style={{ display: 'inline-block', verticalAlign: '-2px', marginRight: 6 }}>
      <path d="M12.4 2.2c.7 3.4-1.3 5.2-3 7C7.6 11 6 13 6 15.6 6 19.2 8.7 22 12 22s6-2.8 6-6.4c0-2.4-1-4.4-2.7-6.1.1 1.7-.6 3-2 3.6.4-4-.9-7.6-.9-10.9Z" fill="#FFB547" />
      <path d="M12 21.9c-1.9 0-3.3-1.5-3.3-3.4 0-1.9 1.6-3.1 2.6-4.6.2 1.1.8 1.8 1.7 2.1-.1-1 .2-1.9.8-2.6 1 1.3 1.6 2.8 1.6 4.3 0 2.4-1.5 4.2-3.4 4.2Z" fill="#FFF1C9" />
    </svg>
  )
}

/* the status bar: clear, the way Paper draws it over the page */
function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 h-[45px] z-50 flex items-center justify-between px-[26px] pointer-events-none">
      <span className="font-id text-white" style={{ fontSize: 16.3, fontWeight: 600, letterSpacing: '-.39px' }}>9:41</span>
      <div className="flex items-center gap-[6px]">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="#fff">
          {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.4} y={8 - i * 2.6} width="3" height={3 + i * 2.6} rx="1" opacity={i === 3 ? 0.4 : 1} />)}
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="#fff">
          <path d="M8 10.6 6.1 8.5a2.8 2.8 0 0 1 3.8 0Z" />
          <path d="M8 6.1c-1.4 0-2.7.5-3.7 1.4L3 6.1A7 7 0 0 1 8 4a7 7 0 0 1 5 2.1l-1.3 1.4A5.4 5.4 0 0 0 8 6.1Z" />
          <path d="M8 1.8c-2.4 0-4.6.9-6.3 2.4L.4 2.9A10.8 10.8 0 0 1 8 0c2.9 0 5.6 1.1 7.6 2.9l-1.3 1.3A9.2 9.2 0 0 0 8 1.8Z" />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x=".5" y=".5" width="22" height="11" rx="3.6" fill="none" stroke="#fff" opacity=".35" />
          <rect x="2" y="2" width="14.4" height="8" rx="2" fill="#fff" />
          <rect x="23.2" y="4" width="1.4" height="4" rx=".7" fill="#fff" opacity=".4" />
        </svg>
      </div>
    </div>
  )
}
