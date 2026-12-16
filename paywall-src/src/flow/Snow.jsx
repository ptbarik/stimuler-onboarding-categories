import { useEffect, useRef } from 'react'

/**
 * Snow — one canvas, three jobs.
 *
 *   fall      flakes on three depths (far, mid, near), each swaying on its
 *             own beat, so the snow has depth without a blur filter.
 *   settle    snow builds on the gold card's top edge, the ×, the benefits
 *             panel and the price sheet — any element carrying `data-ledge`,
 *             measured every frame, so a cap rides the page as it scrolls
 *             and the card as it turns.
 *   shed      a tap on a cap knocks it off (it breaks into clumps that fall);
 *             leave the screen alone for a while and a gust blows every cap
 *             away as spindrift — and it keeps snowing.
 *
 * Each ledge is a heightfield: a row of small cells, each filling at its own
 * rate (a slow, uneven drift with a couple of favoured spots) plus a little
 * mound wherever a flake actually lands. So snow arrives in patches, the
 * patches thicken unevenly, and only later do they join into one lumpy cap.
 *
 * The cap sits on the element's real outline: across a rounded corner its
 * base follows the arc down and its depth thins to nothing, so it hugs the
 * corner instead of hanging off it.
 *
 * Modes: 'fall' (settling on), 'blizzard' (dense, driven sideways), 'stop'
 * (no new flakes), 'sky' (light, settling off).
 */

const W = 412
const CELL = 4

/* max depth, corner radius, and how long a favoured spot takes to fill */
const LEDGE = {
  card:  { max: 14, radius: 18, clip: 'page', fill: 15 },
  close: { max: 5,  radius: 13, clip: 'page', fill: 12 },
  panel: { max: 11, radius: 28, clip: 'page', fill: 24 },
  sheet: { max: 17, radius: 22, clip: 'none', fill: 17 },
}

const DEPTHS = [
  { r: [0.9, 1.5], v: [26, 42], a: 0.42, sway: 6, share: 0.45 },
  { r: [1.7, 2.5], v: [48, 70], a: 0.7, sway: 10, share: 0.38 },
  { r: [2.8, 4.0], v: [80, 112], a: 0.88, sway: 16, share: 0.17 },
]

const rand = (a, b) => a + Math.random() * (b - a)

function flakeSprite() {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.45, 'rgba(255,255,255,.85)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 32, 32)
  return c
}

function newFlake(h, top = false) {
  const roll = Math.random()
  const d = roll < DEPTHS[0].share ? 0 : roll < DEPTHS[0].share + DEPTHS[1].share ? 1 : 2
  const D = DEPTHS[d]
  return {
    d, x: rand(-20, W + 20), y: top ? rand(-40, -4) : rand(-20, h),
    r: rand(...D.r), v: rand(...D.v), a: D.a * rand(0.75, 1),
    ph: rand(0, Math.PI * 2), fq: rand(0.6, 1.4), py: 0,
  }
}

/* how fast each cell fills: low everywhere, with two or three favoured
   drifts at random places and widths — the unevenness of real snowfall */
function rates(n) {
  const r = new Float32Array(n)
  const bumps = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => ({ c: rand(0.12, 0.88), w: rand(0.08, 0.2), a: rand(0.6, 1) }))
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1)
    let v = 0.12 + Math.random() * 0.18
    for (const b of bumps) v += b.a * Math.exp(-Math.pow((u - b.c) / b.w, 2))
    r[i] = Math.min(1, v)
  }
  /* smooth, so neighbours agree */
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < n - 1; i++) r[i] = (r[i - 1] + r[i] * 2 + r[i + 1]) / 4
  return r
}

export default function Snow({ height = 915, mode = 'fall', settle = true, density = 1, calm = 1, activity, onGust, onShed, idleMs = 11000, style }) {
  const canvasRef = useRef(null)
  const modeRef = useRef(mode)
  const settleRef = useRef(settle)
  const cb = useRef({ onGust, onShed })
  modeRef.current = mode
  const calmRef = useRef(calm)
  calmRef.current = calm
  settleRef.current = settle
  cb.current = { onGust, onShed }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = height * dpr
    const sprite = flakeSprite()

    /* 70 flakes: enough to read as snowfall, few enough to read the page through */
    const BASE = Math.round(70 * density)
    let calmNow = calmRef.current
    let flakes = Array.from({ length: BASE }, () => newFlake(height))
    const bits = []          // clumps and spindrift
    const streaks = []       // the gust, drawn
    const caps = {}          // name → { h, rate, hold, glints }
    let wind = 0
    let gust = null
    let last = performance.now()
    let lastActivity = performance.now()
    let raf = 0

    const touch = () => { lastActivity = performance.now() }
    if (activity) activity.current = touch

    /* ── ledges, measured ─────────────────────────────────────────── */
    const root = canvas.closest('[data-snow-root]') || canvas.parentElement

    function measure() {
      const cr = canvas.getBoundingClientRect()
      const k = cr.width / W || 1
      const out = []
      let sheetTop = height
      for (const el of root.querySelectorAll('[data-ledge]')) {
        const name = el.dataset.ledge
        const cfg = LEDGE[name]
        if (!cfg) continue
        const r = el.getBoundingClientRect()
        const x0 = (r.left - cr.left) / k, x1 = (r.right - cr.left) / k
        const y0 = (r.top - cr.top) / k
        const L = { name, cfg, x0, x1, y0, y1: y0, rs: 1 }
        /* a ledge can carry its own drawing surface (the card does — it turns
           in 3D, so its snow is drawn inside its transform) */
        const svg = el.querySelector('[data-snowcap]')
        if (svg) { L.svg = svg; L.w = el.offsetWidth }
        if (name === 'sheet') sheetTop = y0
        out.push(L)
      }
      for (const L of out) {
        L.clipBottom = L.cfg.clip === 'page' ? sheetTop : height
        L.visible = L.y0 > 40 && L.y0 < L.clipBottom - 2
        if (!caps[L.name]) {
          const n = Math.max(6, Math.round((L.x1 - L.x0) / CELL))
          caps[L.name] = { h: new Float32Array(n), rate: rates(n), hold: 0, glints: [rand(0.2, 0.4), rand(0.55, 0.8)] }
        }
      }
      return out
    }

    /* the element's own top outline: level, dropping round each corner */
    const len = (L) => L.x1 - L.x0
    function cornerDrop(L, u) {
      const r = L.cfg.radius * L.rs
      const d = Math.min(u, 1 - u) * len(L)
      if (d >= r) return 0
      const q = r - d
      return r - Math.sqrt(Math.max(0, r * r - q * q))
    }
    const baseY = (L, u) => L.y0 + (L.y1 - L.y0) * u + cornerDrop(L, u)

    /* depth at u: the cell, eased between neighbours, thinning to nothing as
       the corner turns away (snow slides off a curve) */
    function capH(L, u) {
      const c = caps[L.name]
      const n = c.h.length
      const f = u * (n - 1)
      const i = Math.floor(f), t = f - i
      const a = c.h[i], b = c.h[Math.min(i + 1, n - 1)]
      let h = a + (b - a) * (t * t * (3 - 2 * t))
      const r = L.cfg.radius * L.rs
      const d = Math.min(u, 1 - u) * len(L)
      /* nothing sticks on the steep last quarter of the curve */
      if (d < r) h *= Math.pow(Math.max(0, (d / r - 0.22) / 0.78), 1.2)
      return h * L.rs
    }
    const amountOf = (c, max) => {
      let s = 0
      for (let i = 0; i < c.h.length; i++) s += c.h[i]
      return s / c.h.length / max
    }

    /* ── shedding ─────────────────────────────────────────────────── */
    function shed(L, how) {
      const c = caps[L.name]
      if (!c || amountOf(c, L.cfg.max) < 0.03) return
      const n = Math.max(4, Math.round(len(L) / (how === 'wind' ? 9 : 11)))
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n
        const h = capH(L, u)
        if (h < 1) continue
        const x = L.x0 + len(L) * u, y = baseY(L, u) - h / 2
        bits.push(how === 'wind'
          ? { kind: 'chunk', x, y, vx: rand(160, 320), vy: rand(-90, -20), r: Math.max(1.4, h * rand(0.22, 0.4)), life: 0, max: rand(0.9, 1.5), rot: rand(0, 6), spin: rand(-6, 6) }
          : { kind: 'chunk', x, y, vx: rand(-55, 55), vy: rand(-140, -40), r: Math.max(1.6, h * rand(0.26, 0.46)), life: 0, max: rand(1.1, 1.6), rot: rand(0, 6), spin: rand(-5, 5) })
        const puffs = how === 'wind' ? 5 : 3
        for (let j = 0; j < puffs; j++) {
          bits.push({ kind: 'powder', x: x + rand(-4, 4), y: y + rand(-3, 3),
            vx: how === 'wind' ? rand(180, 380) : rand(-40, 40), vy: how === 'wind' ? rand(-60, 10) : rand(-70, 0),
            r: rand(0.8, 1.8), life: 0, max: rand(0.6, 1.2) })
        }
      }
      c.h.fill(0)
      c.rate = rates(c.h.length)
      c.hold = how === 'wind' ? 1.8 : 1.2
    }

    function onDown(e) {
      touch()
      if (!settleRef.current) return
      const cr = canvas.getBoundingClientRect()
      const k = cr.width / W || 1
      const px = (e.clientX - cr.left) / k, py = (e.clientY - cr.top) / k
      for (const L of measure()) {
        if (!L.visible || L.name === 'close') continue
        const c = caps[L.name]
        if (!c || amountOf(c, L.cfg.max) < 0.08) continue
        if (px < L.x0 - 6 || px > L.x1 + 6) continue
        const u = Math.min(1, Math.max(0, (px - L.x0) / len(L)))
        const b = baseY(L, u)
        if (py > b - L.cfg.max - 14 && py < b + 10) {
          shed(L, 'tap')
          cb.current.onShed?.(L.name)
          e.stopPropagation()
          e.preventDefault()
          return
        }
      }
    }
    root.addEventListener('pointerdown', onDown, { capture: true })
    const onAny = () => touch()
    root.addEventListener('wheel', onAny, { capture: true, passive: true })
    root.addEventListener('scroll', onAny, { capture: true, passive: true })

    /* ── draw ─────────────────────────────────────────────────────── */
    const MIN = 0.45   // thinner than this is bare ledge — snow comes in patches

    function drawCap(L, t) {
      const c = caps[L.name]
      if (!L.visible) return
      const A = amountOf(c, L.cfg.max)
      if (A < 0.004) return
      const steps = Math.max(12, Math.round(len(L) / 2.5))
      const samples = []
      for (let i = 0; i <= steps; i++) {
        const u = i / steps
        samples.push({ u, x: L.x0 + len(L) * u, b: baseY(L, u), h: capH(L, u) })
      }

      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 40, W, L.clipBottom - 40 + 1)
      ctx.clip()

      const top = Math.min(L.y0, L.y1) - L.cfg.max
      const grd = ctx.createLinearGradient(0, top, 0, Math.max(L.y0, L.y1) + 4)
      grd.addColorStop(0, '#FFFFFF')
      grd.addColorStop(0.5, '#F3F6FF')
      grd.addColorStop(0.85, '#D3DAF6')
      grd.addColorStop(1, '#BAC3EA')
      const lit = ctx.createLinearGradient(L.x0, 0, L.x1, 0)
      lit.addColorStop(0, 'rgba(255,255,255,.95)')
      lit.addColorStop(0.55, 'rgba(255,255,255,.6)')
      lit.addColorStop(1, 'rgba(255,255,255,0)')

      /* each contiguous patch is its own mound */
      let i = 0
      while (i <= steps) {
        while (i <= steps && samples[i].h < MIN) i++
        if (i > steps) break
        const a = i
        while (i <= steps && samples[i].h >= MIN) i++
        const run = samples.slice(Math.max(0, a - 1), Math.min(steps, i) + 1)
        if (run.length < 3) continue
        const deep = run.reduce((m, s) => Math.max(m, s.h), 0) / L.cfg.max

        ctx.beginPath()
        ctx.moveTo(run[0].x, run[0].b + 0.6)
        for (let k = 1; k < run.length - 1; k++) {
          const p = run[k], q = run[k + 1]
          const py = p.b - p.h, qy = q.b - q.h
          ctx.quadraticCurveTo(p.x, py, (p.x + q.x) / 2, (py + qy) / 2)
        }
        const end = run[run.length - 1]
        ctx.lineTo(end.x, end.b + 0.6)
        /* the underside: a hair over the edge, a little more where it's deep */
        for (let k = run.length - 1; k >= 0; k--) {
          const s = run[k]
          ctx.lineTo(s.x, s.b + Math.min(1.8, s.h * 0.22))
        }
        ctx.closePath()
        ctx.shadowColor = `rgba(8,6,28,${Math.min(0.45, deep * 0.6)})`
        ctx.shadowBlur = 2 + 5 * deep
        ctx.shadowOffsetY = 1 + 1.4 * deep
        ctx.fillStyle = grd
        ctx.fill()
        ctx.shadowColor = 'transparent'

        /* split light along the crest */
        ctx.beginPath()
        for (let k = 1; k < run.length - 1; k++) {
          const s = run[k]
          k === 1 ? ctx.moveTo(s.x, s.b - s.h + 0.7) : ctx.lineTo(s.x, s.b - s.h + 0.7)
        }
        ctx.strokeStyle = lit
        ctx.lineWidth = 1
        ctx.stroke()
      }

      /* two glints, once there's a proper drift */
      if (A > 0.4) {
        c.glints.forEach((g, gi) => {
          const tw = Math.max(0, Math.sin(t * 1.7 + gi * 2.3 + g * 9))
          const h = capH(L, g)
          if (tw < 0.2 || h < 4) return
          const x = L.x0 + len(L) * g, y = baseY(L, g) - h * 0.75
          const s = 2.4 * tw
          ctx.fillStyle = `rgba(255,255,255,${0.9 * tw})`
          ctx.beginPath()
          ctx.moveTo(x, y - s * 1.6); ctx.quadraticCurveTo(x, y, x + s, y)
          ctx.quadraticCurveTo(x, y, x, y + s * 1.6); ctx.quadraticCurveTo(x, y, x - s, y)
          ctx.quadraticCurveTo(x, y, x, y - s * 1.6)
          ctx.fill()
        })
      }
      ctx.restore()
    }

    /* the same cap, as a path inside the ledge's own SVG, in its own
       coordinates: the card's top edge is at y 30 */
    const OFF = 30.6
    const f1 = (n) => n.toFixed(1)
    function drawCapSVG(L) {
      const loc = { ...L, x0: 0, x1: L.w, y0: OFF, y1: OFF, rs: 1 }
      const steps = Math.max(12, Math.round(L.w / 2.5))
      const smp = []
      for (let i = 0; i <= steps; i++) {
        const u = i / steps
        smp.push({ x: L.w * u, b: baseY(loc, u), h: capH(loc, u) })
      }
      let d = '', lit = ''
      let i = 0
      while (i <= steps) {
        while (i <= steps && smp[i].h < MIN) i++
        if (i > steps) break
        const a = i
        while (i <= steps && smp[i].h >= MIN) i++
        const run = smp.slice(Math.max(0, a - 1), Math.min(steps, i) + 1)
        if (run.length < 3) continue
        /* the base sinks a hair into the card's edge, so there is never a
           gap between the snow and the gold */
        d += `M${f1(run[0].x)} ${f1(run[0].b + 1)}`
        for (let k = 1; k < run.length - 1; k++) {
          const p = run[k], q = run[k + 1]
          d += `Q${f1(p.x)} ${f1(p.b - p.h)} ${f1((p.x + q.x) / 2)} ${f1((p.b - p.h + q.b - q.h) / 2)}`
        }
        const e = run[run.length - 1]
        d += `L${f1(e.x)} ${f1(e.b + 1)}`
        for (let k = run.length - 1; k >= 0; k--) d += `L${f1(run[k].x)} ${f1(run[k].b + 1 + Math.min(1.6, run[k].h * 0.2))}`
        d += 'Z'
        lit += `M${f1(run[1].x)} ${f1(run[1].b - run[1].h + 0.7)}`
        for (let k = 2; k < run.length - 1; k++) lit += `L${f1(run[k].x)} ${f1(run[k].b - run[k].h + 0.7)}`
      }
      if (L.svg._d !== d) {
        L.svg._d = d
        L.svg.querySelector('[data-cap]').setAttribute('d', d)
        L.svg.querySelector('[data-lit]').setAttribute('d', lit)
      }
    }

    /* a flake that lands leaves a small mound where it fell */
    function deposit(L, u, amt) {
      const c = caps[L.name]
      const n = c.h.length
      const f = u * (n - 1)
      const i0 = Math.round(f)
      for (let k = -2; k <= 2; k++) {
        const i = i0 + k
        if (i < 0 || i >= n) continue
        c.h[i] = Math.min(L.cfg.max, c.h[i] + amt * Math.exp(-(k * k) / 2))
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const m = modeRef.current
      const settling = settleRef.current && m === 'fall'
      /* caps are drawn as long as their ledges exist, so they ride the first
         paywall down as it leaves; they only grow while settling */
      const ledges = measure()

      if (settling && !gust && now - lastActivity > idleMs && ledges.some((L) => amountOf(caps[L.name], L.cfg.max) > 0.06)) {
        gust = { t0: now, dur: 2600, shed: false }
        lastActivity = now
        cb.current.onGust?.()
        for (let i = 0; i < 9; i++) streaks.push({ x: rand(-260, -40), y: rand(80, height - 120), len: rand(90, 190), v: rand(520, 760), a: rand(0.12, 0.26), curl: rand(-14, 14), life: 0 })
      }
      let target = Math.sin(t * 0.35) * 10
      if (m === 'blizzard') target = 300 + Math.sin(t * 2.2) * 80
      if (gust) {
        const p = (now - gust.t0) / gust.dur
        if (p >= 1) gust = null
        else {
          target = 380 * Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.15)), 2)
          if (!gust.shed && p > 0.22) {
            gust.shed = true
            for (const L of ledges) if (L.visible) shed(L, 'wind')
          }
        }
      }
      wind += (target - wind) * Math.min(1, dt * (m === 'blizzard' ? 2.5 : 3.5))

      /* `calm` thins the fall (e.g. once the first paywall is scrolled), eased
         so the snow lightens rather than switching off */
      calmNow += (calmRef.current - calmNow) * Math.min(1, dt * 1.5)
      const want = m === 'blizzard' ? BASE * 2.4 : m === 'stop' ? 0 : m === 'sky' ? BASE * 0.7 : Math.round(BASE * calmNow)
      while (flakes.length < want) flakes.push(newFlake(height, true))

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, height)

      for (const L of ledges) {
        const c = caps[L.name]
        /* a cleared ledge stays clear for a beat before it starts again */
        if (c.hold > 0) c.hold -= dt
        else if (settling && L.visible) {
          const g = (L.cfg.max / L.cfg.fill) * dt
          for (let i = 0; i < c.h.length; i++) c.h[i] = Math.min(L.cfg.max, c.h[i] + g * c.rate[i] * (0.6 + Math.random() * 0.8))
        }
        L.svg ? drawCapSVG(L) : drawCap(L, t)
      }

      const keep = []
      for (const f of flakes) {
        const D = DEPTHS[f.d]
        f.py = f.y
        f.y += f.v * (m === 'blizzard' ? 1.5 : 1) * dt
        f.x += (Math.sin(t * f.fq + f.ph) * D.sway + wind * (0.45 + f.d * 0.3)) * dt
        let dead = false
        if (settling && f.d > 0) {
          for (const L of ledges) {
            if (!L.visible || f.x < L.x0 || f.x > L.x1 || caps[L.name].hold > 0) continue
            const u = (f.x - L.x0) / len(L)
            const s = baseY(L, u) - capH(L, u)
            if (f.py < s && f.y >= s) { deposit(L, u, 0.5 + f.d * 0.35); dead = true; break }
          }
        }
        const off = f.y > height + 8 || f.x > W + 60 || f.x < -60
        if (dead || off) {
          if (keep.length < want) {
            const n = newFlake(height, true)
            if (wind > 120) { n.x = rand(-80, W * 0.6); n.y = rand(-30, height * 0.7) }
            keep.push(n)
          }
          continue
        }
        const sz = f.r * 2.6
        ctx.globalAlpha = f.a
        ctx.drawImage(sprite, f.x - sz / 2, f.y - sz / 2, sz, sz)
        keep.push(f)
      }
      flakes = keep.length > want ? keep.slice(0, Math.max(Math.ceil(want), keep.length - 1)) : keep
      ctx.globalAlpha = 1

      /* clumps and spindrift */
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]
        b.life += dt
        if (b.life > b.max) { bits.splice(i, 1); continue }
        const fade = 1 - Math.pow(b.life / b.max, 2)
        if (b.kind === 'chunk') {
          b.vy += 900 * dt
          b.vx += (wind - b.vx) * dt * 0.6
          b.x += b.vx * dt; b.y += b.vy * dt
          b.rot += (b.spin ?? 2) * dt
          /* a clump, not a ball: three soft lobes, lit from the top-left */
          ctx.globalAlpha = fade
          ctx.save()
          ctx.translate(b.x, b.y)
          ctx.rotate(b.rot)
          const r = b.r
          ctx.fillStyle = '#CBD3F2'
          ctx.beginPath(); ctx.arc(r * 0.25, r * 0.3, r * 0.82, 0, Math.PI * 2); ctx.arc(-r * 0.55, r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = '#F7F9FF'
          ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2); ctx.arc(-r * 0.6, -r * 0.05, r * 0.5, 0, Math.PI * 2); ctx.arc(r * 0.55, -r * 0.2, r * 0.45, 0, Math.PI * 2); ctx.fill()
          ctx.restore()
        } else {
          b.vy += 60 * dt
          b.vx += (wind * 1.1 - b.vx) * dt * 1.2
          b.x += b.vx * dt; b.y += b.vy * dt
          ctx.globalAlpha = fade * 0.8
          const sz = b.r * 2.6
          ctx.drawImage(sprite, b.x - sz / 2, b.y - sz / 2, sz, sz)
        }
      }
      ctx.globalAlpha = 1

      /* the gust itself: a few long faint strokes that sweep across */
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i]
        s.life += dt
        s.x += s.v * dt
        if (s.x - s.len > W + 20) { streaks.splice(i, 1); continue }
        const g = ctx.createLinearGradient(s.x - s.len, 0, s.x, 0)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(0.7, `rgba(235,240,255,${s.a})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 1.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(s.x - s.len, s.y)
        ctx.quadraticCurveTo(s.x - s.len / 2, s.y + s.curl, s.x, s.y + s.curl * 0.2)
        ctx.stroke()
      }

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointerdown', onDown, { capture: true })
      root.removeEventListener('wheel', onAny, { capture: true })
      root.removeEventListener('scroll', onAny, { capture: true })
    }
  }, [height, density, idleMs, activity])

  return <canvas ref={canvasRef} className="absolute left-0 top-0 pointer-events-none" style={{ width: W, height, ...style }} />
}
