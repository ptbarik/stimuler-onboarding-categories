import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { GlassFilter, SUPPORTS_BACKDROP_URL, useGlassMap } from './Glass.jsx'
import { BENEFITS, CC, CLAIM, CTA, FAQ, HEADLINE, LATER, PLANS, PROOF, REASSURE, TESTIMONIALS } from './copy.js'
import { HERO_GLOW } from './theme.js'

/**
 * The Christmas offer paywall — Paper, Paywalls 2.0 → `Paywall` (the Diwali
 * offer page): a hero, the offer clock, the headline, the proof band, premium
 * benefits as a 2 × 2 grid, the learners, the FAQ, and the glass price sheet
 * pinned over it.
 *
 * The hero is the flow's, passed in as `hero` and drawn at page coordinates,
 * so it scrolls with the page: the lit hearth (fireplace), or Rudolph close
 * up with the offer glowing inside his nose (rudolph).
 *
 * The page below the hero is the same in both. What differs is where the
 * clock lives: under the hearth it is the page's own pill, glowing like an
 * ember; in the Rudolph flow the same pill sits under the close-up (the nose
 * carries the offer alone).
 *
 * In the flow, `reveal` holds everything but the hero back until the hero
 * has arrived, then brings it up in reading order; the sheet rises last.
 */

const PAGE_H = 2385

/* y offsets from the Diwali page's lines (timer 368, headline 404, proof
   band 474, benefits 608, learners 1134, faq 1790) */
/* the X4 board (Paper 530-0): timer 368, headline 420, proof 472, benefits
   617 (388 tall), learners 1042, FAQ 1698, page 2326 */
const LAYOUT = {
  fireplace: { tshift: 0, hshift: 16, shift: -2, pshift: 9, lshift: -92, height: 2326, timer: true },
  rudolph: { tshift: 16, hshift: 32, shift: 30, timer: true },
}

/* one clock for the whole page — the pill and the projection read the same
   seconds. It starts at 59:41 and goes round again at zero, so a reviewer
   never finds it stuck. */
export function useCountdown(from = 59 * 60 + 41) {
  const [left, setLeft] = useState(from)
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 59 * 60 + 59)), 1000)
    return () => clearInterval(id)
  }, [])
  return [String(Math.floor(left / 60)).padStart(2, '0'), String(left % 60).padStart(2, '0')]
}

export default function XmasPaywall({ t, variant = 'fireplace', reveal, hero, onClose, onScroll, clock }) {
  const [scrolled, setScrolled] = useState(false)
  const L = LAYOUT[variant]
  const flow = reveal !== undefined
  const up = (i) => flow ? {
    initial: false,
    animate: reveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 0.55, delay: reveal ? 0.05 + i * 0.08 : 0, ease: [0.2, 0.72, 0.24, 1] },
  } : {}
  const head = CC ? CC.p4h : HEADLINE[variant]

  return (
    <div className="dp absolute inset-0 overflow-hidden isolate" style={{ background: t.page,
         '--note': t.note, '--chip': t.chip, '--rule': t.rule, '--panel': t.panel,
         '--bcard': t.benefitCard, '--bline': t.benefitLine, '--tcard': t.testimonial,
         '--tshift': `${L.tshift}px`, '--hshift': `${L.hshift}px`, '--shift': `${L.shift}px`,
         '--pshift': `${L.pshift ?? L.shift}px`, '--lshift': `${L.lshift ?? L.shift}px` }}>

      <div className="absolute inset-0 overflow-y-auto overflow-x-hidden no-bar"
           onScroll={(e) => { setScrolled(e.currentTarget.scrollTop > 8); onScroll?.(e.currentTarget.scrollTop) }}>
        <div className="relative" style={{ width: 412, height: L.height ?? PAGE_H + L.shift }}>
          <div className="absolute pointer-events-none" style={{ left: 0, top: 0, width: 412, height: 900, background: HERO_GLOW[variant] }} />

          {hero}

          {/* the close scrolls with the page, as on the first paywall */}
          <motion.button className={`dp-close${variant === 'rudolph' ? ' backed' : ''}`} onClick={onClose} aria-label="Close" {...up(0)}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 2l8 8M10 2l-8 8" stroke="rgba(255,255,255,.7)" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </motion.button>

          {L.timer && <motion.div {...up(1)}><OfferTimer clock={clock} /></motion.div>}

          <motion.h1 className="dp-head" {...up(1)}>
            <span>{head[0]}</span>
            <span style={{ lineHeight: '39px' }}>{head[1]}</span>
          </motion.h1>

          <motion.div {...up(2)}><Proof /></motion.div>
          <motion.div {...up(3)}><Benefits /></motion.div>
          <motion.div {...up(4)}><Learners /></motion.div>
          <Faq />
        </div>
      </div>

      {/* the status bar is clear, as drawn; once the page is moving under it,
          the page's own top colour gathers behind it so the time stays legible */}
      <div className="absolute inset-x-0 top-0 z-20 pointer-events-none"
           style={{ height: 64, background: `linear-gradient(180deg,${t.scrim} 0%,${t.scrim} 55%,${t.scrim}00 100%)`,
                    opacity: scrolled ? 1 : 0, transition: 'opacity .28s' }} />

      <motion.div className="absolute inset-x-0 bottom-0 z-30"
                  {...(flow ? {
                    initial: false,
                    animate: { y: reveal ? 0 : 300 },
                    transition: reveal ? { type: 'spring', visualDuration: 0.6, bounce: 0.18, delay: 0.15 } : { duration: 0 },
                  } : {})}>
        <Sheet t={t} />
      </motion.div>
    </div>
  )
}

/* ── the countdown ────────────────────────────────────────────────────
   Under the hearth: the pill, lit like an ember — a warm rim that breathes
   with the fire and a glow behind it, so the clock reads as part of the
   offer rather than a label under it. */

function OfferTimer({ clock }) {
  const [mm, ss] = clock
  return (
    <div className="dp-timer ember-timer">
      <span className="lab">
        <svg width="16" height="16" viewBox="0 0 22 22" fill="none">
          <circle cx="11" cy="11" r="8" stroke="#FFD27A" strokeWidth="1.6" />
          <path d="M11 6.5V11l3 2" stroke="#FFD27A" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        OFFER ENDS IN
      </span>
      <span className="fig"><b>{mm}</b><i>:</i><b>{ss}</b></span>
    </div>
  )
}

/* ── proof band ───────────────────────────────────────────────────────
   `Dynamic carousel`, 569 wide in a 412 page at y 478 — the first paywall's
   band, laurels in the node's cream-to-gold. The centre card is at full
   size; its neighbours at 0.6 and 30%, 34px from it edge to edge, sliced by
   the frame. */

const DWELL = 2800
const SIDE = { scale: 0.6, opacity: 0.3, gap: 34 }
const LAUREL = 47.78, LGAP = 16
const widthOf = (item) => item.w + 2 * LAUREL + 2 * LGAP
const at = (k) => PROOF[((k % PROOF.length) + PROOF.length) % PROOF.length]

function offset(i, d) {
  if (d === 0) return 0
  const dir = Math.sign(d)
  let x = widthOf(at(i)) / 2
  for (let n = 1; n <= Math.abs(d); n++) {
    const w = widthOf(at(i + n * dir)) * SIDE.scale
    x += SIDE.gap + w / 2
    if (n === Math.abs(d)) return dir * x
    x += w / 2
  }
  return 0
}

function Proof() {
  const [i, setI] = useState(1) // the node has `13Mn+ users` centred
  useEffect(() => {
    const id = setInterval(() => setI((v) => v + 1), DWELL)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="dp-proof">
      <div style={{ position: 'absolute', left: '50%', top: 0, width: 0, height: 145 }}>
        {[-2, -1, 0, 1, 2].map((d) => {
          const k = i + d
          const item = at(k)
          return (
            <div key={k} className="dp-pitem"
                 style={{
                   transform: `translate(calc(-50% + ${offset(i, d)}px), -50%) scale(${d === 0 ? 1 : SIDE.scale})`,
                   opacity: d === 0 ? 1 : Math.abs(d) === 1 ? SIDE.opacity : 0,
                 }}>
              <span className="lr"><img src="/paywall/assets/laurel-a.svg" alt="" /></span>
              <span className="mid" style={{ width: item.w }}>
                {item.eyebrow && <span className="eyebrow">{item.eyebrow}</span>}
                <span className="big" style={item.fs ? { fontSize: item.fs, lineHeight: `${item.fs * 0.9}px` } : undefined}>{item.big}</span>
                {item.sub && <span className="sub">{item.sub}</span>}
                {item.stars && <img src="/paywall/assets/stars.svg" alt="" width="66" style={{ marginTop: 2 }} />}
              </span>
              <span className="lr" style={{ transform: 'scaleX(-1)' }}><img src="/paywall/assets/laurel-a.svg" alt="" /></span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── premium benefits ─────────────────────────────────────────────────
   Paper `Frame` (India Paywalls, 31AJ): the eyebrow, the gold heading, and
   the four benefits as a 2 × 2 grid of cards rather than a sideways scroll —
   all four are read at once, nothing hidden behind a swipe. The node draws
   the panel 436 wide with the right-hand cards running to the screen's
   edge; here the panel is the screen's width and the grid sits inside it
   with even margins either side. */

function Benefits() {
  return (
    <div className="dp-panel">
      <div className="eyebrow">{BENEFITS.eyebrow}</div>
      <h2>{BENEFITS.head[0]}<br />{BENEFITS.head[1]}</h2>
      <div className="rows">
        {BENEFITS.rows.map((r) => (
          <div key={r.fig} className="brow"><span className="fig">{r.fig}</span><span className="tx">{r.text}</span></div>
        ))}
      </div>
    </div>
  )
}

/* ── learners ────────────────────────────────────────────────────────*/

function Learners() {
  return (
    <div className="dp-learners">
      <div className="dp-chip"><span>What our learners say</span></div>
      <div className="claimrow">
        <img className="tro" src="/paywall/assets/trophy.png" alt="" />
        <div className="claim">
          <span className="fig">{CLAIM.figure}</span>
          <span className="ln">{CLAIM.text[0]}<br />{CLAIM.text[1]}</span>
        </div>
      </div>
      <div className="trow no-bar">
        {TESTIMONIALS.map((q) => (
          <div key={q.name} className="tcard">
            <span className="ph"><img src={q.photo} alt="" /></span>
            <div className="body">
              <p className="q">{q.quote}</p>
              <div className="who"><span className="nm">{q.name}</span><span className="ro">{q.role}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── faq ─────────────────────────────────────────────────────────────*/

function Faq() {
  const [open, setOpen] = useState(null)
  return (
    <div className="dp-faq">
      <div className="dp-chip geist"><span>Frequently asked questions</span></div>
      <div className="list">
        {FAQ.map(([q, a], n) => (
          <div key={q}>
            {n > 0 && <div className="fqr" />}
            <div className={`fq${open === n ? ' open' : ''}`} onClick={() => setOpen(open === n ? null : n)}>
              <div className="r">
                <p>{q}</p>
                <span className="cv">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden>
                    <path d="M1 1.5 6 6.5 11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
              <Answer open={open === n}>{a}</Answer>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Answer({ open, children }) {
  const inner = useRef(null)
  const [h, setH] = useState(0)
  useEffect(() => { setH(open && inner.current ? inner.current.offsetHeight : 0) }, [open, children])
  return (
    <div className="ans" style={{ height: h }}>
      <div ref={inner}><p>{children}</p></div>
    </div>
  )
}

/* ── the glass price sheet ────────────────────────────────────────────
   `Glass price sheet`: the node's two-stop tint over a refracting pane, the
   reassurance line, the two plans, the CTA and the way out — as glass, the
   first paywall's material (see `Glass.jsx`). The CTA is
   static, as asked — the node's own sheen bar, resting, and nothing
   running across it. */

/* the first paywall's glass numbers: Refraction 100, Depth 63, Dispersion
   50, Frost 23, Splay 0 */
const GLASS = { refraction: 100, depth: 63, dispersion: 50, frost: 23, splay: 0, radius: 22 }

function Sheet({ t }) {
  const [plan, setPlan] = useState('yearly')
  /* the map is drawn to the sheet's own size, so it is measured */
  const box = useRef(null)
  const [size, setSize] = useState({ w: 412, h: 264 })
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: Math.round(el.offsetHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const g = GLASS
  const map = useGlassMap({ w: size.w, h: size.h, radius: g.radius, refraction: g.refraction / 100, depth: g.depth, splay: g.splay / 100 })
  const live = SUPPORTS_BACKDROP_URL && map
  const id = `dp-glass-${t.id}`
  /* set inline, not in the stylesheet: the CSS build keeps only the -webkit-
     form of `backdrop-filter`, which Chrome ignores */
  const backdropFilter = live ? `url(#${id})` : `blur(${g.frost * 0.2}px) saturate(1.35)`
  return (
    <div ref={box} className="dp-sheet" style={{ '--sheet-line': t.sheetLine, '--sheet-side': t.sheetSide }}>
      {live && <GlassFilter id={id} w={size.w} h={size.h} map={map} depth={g.depth} dispersion={g.dispersion / 100} frost={g.frost * 0.2} />}
      <div className="pane" style={{ background: t.sheetGlass, backdropFilter, WebkitBackdropFilter: backdropFilter }} />
      <div className="sheen" />
      <div className="reassure">
        <svg width="14.22" height="16" viewBox="0.889 0 14.222 16" fill="none">
          <path d="M8 1.067l5.25 2.044v4.089c0 3.556-2.275 6.133-5.25 7.378-2.975-1.244-5.25-3.822-5.25-7.378V3.111l5.25-2.044z" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.638 7.911l1.662 1.689 3.15-3.378" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{REASSURE}</span>
      </div>
      <div className="plans">
        {PLANS.map((p) => {
          const on = plan === p.id
          return (
            <div key={p.id} role="button" tabIndex={0} onClick={() => setPlan(p.id)} className="plan"
                 style={on
                   ? { background: t.planOn, border: '1.25px solid #E7CA79' }
                   : { background: t.planOff, border: `1px solid ${t.planOffLine}` }}>
              <div className="top">
                <span className="lab">{p.label}</span>
                {p.badge && <span className="save" style={{ color: t.saveInk }}>{p.badge}</span>}
              </div>
              <span className="pr">{p.price}</span>
              <span className="nt">{p.note}</span>
            </div>
          )
        })}
      </div>
      <button className="cta"><span>{CC ? CC.p4b : CTA}</span><i /></button>
      <button className="later" style={{ color: t.later }}>{LATER}</button>
      <div className="home" />
    </div>
  )
}
