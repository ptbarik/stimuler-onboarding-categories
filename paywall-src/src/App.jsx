import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Flow from './flow/Flow.jsx'
import { unlock } from './flow/sfx.js'
import { GOLD } from './theme.js'

/**
 * Christmas double paywall: the first paywall (card-sway, with snow) → × →
 * a blizzard, a cold room with a stone fireplace, tap to light the fire —
 * the wreath over the mantel is holding the offer — and the wreath rises
 * into the 50% offer paywall.
 *
 * `?step=mid` / `?step=offer` start partway through; `?sound=off` mutes.
 */

const STEPS = [{ id: 'p1', label: 'First paywall' }, { id: 'mid', label: 'The fireplace' }, { id: 'offer', label: 'Offer paywall' }]
const STAGE_STEP = { p1: 'p1', toHearth: 'mid', hearth: 'mid', ignite: 'mid', landF: 'mid', offer: 'offer', direct: 'offer' }
const HINT = {
  p1: 'Snow settles on the card — tap it to knock it off, or leave it 11s for the wind. Tap × to continue',
  toHearth: '', hearth: 'Tap anywhere to light the fire', ignite: '', landF: '',
  offer: 'Tap × to start again', direct: 'Tap × to start again',
}

const FRAME = { w: 412, h: 915 }
const SIDE = 28

export default function App() {
  const q = new URLSearchParams(location.search)
  const [startAt, setStartAt] = useState(['p1', 'mid', 'offer'].includes(q.get('step')) ? q.get('step') : 'p1')
  const [run, setRun] = useState(0)
  const [stage, setStage] = useState('p1')
  const [scale, setScale] = useState(1)
  const [phone, setPhone] = useState(false)
  const [sound, setSound] = useState(q.get('sound') !== 'off')
  const headRef = useRef(null)

  useEffect(() => {
    const on = () => unlock()
    window.addEventListener('pointerdown', on, { capture: true })
    return () => window.removeEventListener('pointerdown', on, { capture: true })
  }, [])

  useLayoutEffect(() => {
    const fit = () => {
      if (window.innerWidth < 520) { setPhone(true); setScale(window.innerWidth / FRAME.w); return }
      setPhone(false)
      const headH = headRef.current?.offsetHeight ?? 140
      const availH = window.innerHeight - headH - 30
      const availW = window.innerWidth - SIDE * 2
      setScale(Math.max(0.42, Math.min(availH / FRAME.h, availW / FRAME.w, 1)))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const sync = (st) => {
    const p = new URLSearchParams()
    if (st !== 'p1') p.set('step', st)
    const s = p.toString()
    history.replaceState(null, '', s ? `?${s}` : location.pathname)
  }
  const go = (st) => { setStartAt(st); setRun((r) => r + 1); sync(st) }
  const onStage = useCallback((s) => setStage(s), [])

  const pill = (on) => ({
    padding: '6px 13px', fontSize: 12, fontWeight: 500,
    background: on ? 'rgba(255,255,255,.13)' : 'transparent',
    color: on ? '#fff' : 'rgba(255,255,255,.5)',
  })

  const flow = <Flow key={run} t={GOLD} startAt={startAt} onStage={onStage} sound={sound} />

  if (phone) {
    return (
      <div className="h-dvh w-full overflow-hidden" style={{ background: '#0D0B16' }}>
        <div className="relative overflow-hidden" style={{ width: FRAME.w, height: window.innerHeight / scale, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {flow}
        </div>
      </div>
    )
  }

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col items-center"
         style={{ background: 'radial-gradient(120% 80% at 50% 0%,#17142b 0%,#0a0912 55%,#060509 100%)' }}>

      <header ref={headRef} className="w-full flex flex-col items-center shrink-0" style={{ paddingTop: 16, paddingBottom: 12 }}>
        <h1 className="font-id text-white text-center" style={{ margin: 0, fontSize: 15.5, fontWeight: 600, letterSpacing: '-.015em' }}>
          Stimuler · Christmas — first paywall → the fireplace → 50% offer
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-[8px]" style={{ marginTop: 10 }}>
          <div className="flex rounded-full p-[3px]" style={{ background: 'rgba(255,255,255,.07)' }}>
            {STEPS.map((s, i) => (
              <button key={s.id} onClick={() => go(s.id)} className="rounded-full font-id transition-colors" style={pill(STAGE_STEP[stage] === s.id)}>
                {i + 1} · {s.label}
              </button>
            ))}
          </div>
          <button onClick={() => setSound((v) => !v)} className="rounded-full font-id" aria-pressed={sound}
                  style={{ padding: '7px 13px', fontSize: 12, fontWeight: 500, background: 'rgba(255,255,255,.07)',
                           color: sound ? '#fff' : 'rgba(255,255,255,.5)' }}>
            {sound ? 'Sound on' : 'Sound off'}
          </button>
        </div>

        <p className="font-id text-center" style={{ margin: '9px 0 0', minHeight: 16, maxWidth: 560, fontSize: 12, lineHeight: '16px', color: 'rgba(255,255,255,.55)' }}>
          {HINT[stage]}
        </p>
      </header>

      <main className="flex items-start justify-center">
        <div style={{ width: FRAME.w * scale, height: FRAME.h * scale }}>
          <div className="relative overflow-hidden"
               style={{ width: FRAME.w, height: FRAME.h, borderRadius: 44, transform: `scale(${scale})`, transformOrigin: 'top left',
                        boxShadow: '0 40px 90px rgba(0,0,0,.55), 0 0 0 8px #0b0b0f, 0 0 0 9px rgba(255,255,255,.10)' }}>
            {flow}
          </div>
        </div>
      </main>
    </div>
  )
}
