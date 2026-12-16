/* ============================================================
   Sign-up hero A/B (Paper "Sign up · logo" explorations)
   A · Tile orbit   six tiles fan out of the logo onto a ring, then float
   B · Chip orbit   two chips rise in; after ~1.9 s the next pair orbits in
                    around the logo while the shown pair orbits out (3 pairs, looping)
   C · Calm rings  just the logo, two soft rings and two twinkling sparkles (Paper 17PW-0)
   Pick with /a, /b or /c (or ?v=a|b|c). intro.js calls XH.start / XH.stop.
   ============================================================ */
(function(){
const Q = new URLSearchParams(location.search);
const V0 = ((Q.get('v') || (location.pathname.match(/\/(a|b|c)\/?$/i) || [])[1] || 'a') + '').toLowerCase();
const V = 'c';                                       /* this build only ships C · calm rings */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IL = n => `v2/assets/illus/${n}.svg`;
const C0 = { x: 196.5, y: 199 }, C = C0;              /* logo centre on the 393 canvas */
const POP = 'cubic-bezier(.16,1,.3,1)';

/* ---------- A · tile orbit (positions from Paper, 52px tiles, smaller icons) ---------- */
const TILES = [
  { n: 'chat',   l: 104, t: 59,  r: -6, i: [5, 5, 42] },
  { n: 'flame',  l: 236, t: 59,  r: 6,  i: [2, 2, 48] },
  { n: 'medal',  l: 302, t: 173, r: -4, i: [3, 4, 46] },
  { n: 'bell',   l: 236, t: 287, r: 5,  i: [5, 5, 42] },
  { n: 'target', l: 104, t: 287, r: -5, i: [5, 5, 42] },
  { n: 'book',   l: 38,  t: 173, r: 4,  i: [4, 4, 44] },
];
const heroA = () => `<div class="xh xh-a" aria-hidden="true">
  <svg class="xh-rings" viewBox="0 0 393 381"><circle cx="196.5" cy="199" r="132" stroke-opacity=".08"/><circle cx="196.5" cy="199" r="78" stroke-opacity=".05"/></svg>
  ${TILES.map(s => `<div class="xh-slot" style="left:${s.l}px;top:${s.t}px"><div class="xh-tile"><img src="${IL(s.n)}" alt="" style="left:${s.i[0]}px;top:${s.i[1]}px;width:${s.i[2]}px;height:${s.i[2]}px"></div></div>`).join('')}
</div>`;

/* ---------- B · chip orbit (copy from Paper options 6 and 11, plus calling and lessons) ----------
   Three pairs take turns on the two diagonals. Homes are chip centres, so the layout stays balanced
   whatever the text width. */
const SPOT = { tl: [116, 100], br: [281, 304], tr: [279, 100], bl: [114, 304] };
const CHIPS = [
  { p: 0, at: 'tl', r: -4, ic: 'chat',        is: [-9, -9, 52],  h: 'Talk to Sarah',      s: 'Any time, no judgement' },
  { p: 0, at: 'br', r: 3,  ic: 'flame-tight', is: [-2, -2, 38],  h: 'Day 7 streak',       s: 'Keep it going' },
  { p: 1, at: 'tr', r: 4,  ic: 'book',        is: [-9, -9, 52],  h: 'Word of the day',    s: 'Eloquent' },
  { p: 1, at: 'bl', r: -3, ic: 'bars',        is: [-9, -9, 52],  h: 'Band 3.0 → 7.0',     s: 'Up four full bands' },
  { p: 2, at: 'tl', r: -3, ic: 'call',        is: [-9, -9, 52],  h: 'Call Sarah, live',   s: 'Real-time voice practice' },
  { p: 2, at: 'br', r: 4,  ic: 'target',      is: [-9, -9, 52],  h: '100+ lessons',       s: 'For every real situation' },
];
const chipsHTML = list => list.map(c => `<div class="xh-chip" data-p="${c.p}"><i class="xh-ic"><img src="${IL(c.ic)}" alt="" style="left:${c.is[0]}px;top:${c.is[1]}px;width:${c.is[2]}px;height:${c.is[2]}px"></i><span><b>${c.h}</b><em>${c.s}</em></span></div>`).join('');
const heroB = () => `<div class="xh xh-b" aria-hidden="true">
  <svg class="xh-rings" viewBox="0 0 393 381"><circle cx="196.5" cy="199" r="122" stroke-opacity=".05"/><circle cx="196.5" cy="199" r="78" stroke-opacity=".07"/></svg>
  ${chipsHTML(CHIPS)}
</div>`;
/* ---------- C · calm rings (Paper 17PW-0): logo, two soft rings, two sparkles ---------- */
const SPK = (x, y, s) => `<g class="xh-spk" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y - s} Q${x - s * .28} ${y - s * .3} ${x - s} ${y} Q${x - s * .28} ${y + s * .3} ${x} ${y + s}Z" fill="#FFFFFF"/><path d="M${x} ${y - s} Q${x + s * .28} ${y - s * .3} ${x + s} ${y} Q${x + s * .28} ${y + s * .3} ${x} ${y + s}Z" fill="#D9D4FF"/></g>`;
const heroC = () => `<div class="xh xh-c" aria-hidden="true">
  <svg class="xh-rings" viewBox="0 0 393 381"><circle cx="196.5" cy="199" r="78" stroke-opacity=".07"/><circle cx="196.5" cy="199" r="122" stroke-opacity=".05"/>
  ${SPK(56, 110, 6)}${SPK(338, 291, 5)}</svg>
</div>`;

/* ---------- runtime ---------- */
let timers = [], raf = 0, alive = false;
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
function stop(root){
  alive = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
  const h = root && root.querySelector('.xh'); if (!h) return;
  h.querySelectorAll('*').forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
  h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
}

function startA(h){
  const rings = h.querySelector('.xh-rings');
  rings.animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 450, easing: POP, fill: 'both' });
  [...h.querySelectorAll('.xh-slot')].forEach((slot, i) => {
    const s = TILES[i], tile = slot.firstElementChild;
    const dx = C.x - (s.l + 26), dy = C.y - (s.t + 26);
    if (RM){ tile.style.cssText += `;opacity:1;transform:rotate(${s.r}deg)`; return; }
    /* each tile fans out of the logo onto the ring, clockwise from the top left */
    tile.animate([
      { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.35) rotate(${s.r * 4}deg)` },
      { opacity: 1, offset: .35 },
      { opacity: 1, transform: `translate(0,0) scale(1) rotate(${s.r}deg)` },
    ], { duration: 1050, delay: 650 + i * 85, easing: POP, fill: 'both' });
    /* then a slow float, each on its own beat */
    slot.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }],
      { duration: 3000 + i * 260, delay: 1700 + i * 85, iterations: Infinity, easing: 'ease-in-out' });
  });
}

function startB(h, cfg = {}){
  const CH = cfg.chips || CHIPS, SP = cfg.spot || SPOT, C = cfg.c || C0, PAIRS = Math.max(...CH.map(c => c.p)) + 1;
  const chips = [...h.querySelectorAll('.xh-chip')];
  /* each chip lives on a circle around the logo: home angle + radius from its spot */
  const geo = chips.map((el, i) => {
    const c = CH[i], [x, y] = SP[c.at];
    return { el, c, w: el.offsetWidth, h: el.offsetHeight, a: Math.atan2(y - C.y, x - C.x), r: Math.hypot(x - C.x, y - C.y) };
  });
  /* GPU-only: one transform per frame, no layout. k pulls the chip slightly in mid-flight */
  const put = (g, a, o, s, k = 1) => {
    const x = C.x + g.r * k * Math.cos(a) - g.w / 2, y = C.y + g.r * k * Math.sin(a) - g.h / 2;
    g.el.style.opacity = o.toFixed(3);
    g.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${g.c.r}deg) scale(${s.toFixed(4)})`;
  };
  geo.forEach(g => put(g, g.a, 0, 1));
  h.querySelector('.xh-rings').animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 400, easing: POP, fill: 'both' });

  const pair = p => geo.filter(g => g.c.p === p);
  const smooth = t => t * t * (3 - 2 * t);
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => -(Math.cos(Math.PI * t) - 1) / 2;            /* in-out sine: soft at both ends */

  /* 1 · the first pair rises in softly */
  function popIn(p, delay){
    const t0 = performance.now() + delay, D = 1000;
    const step = now => {
      if (!alive) return;
      const q = clamp((now - t0) / D);
      pair(p).forEach((g, i) => {
        const qi = clamp((now - t0 - i * 160) / D), e = ease(qi);
        put(g, g.a, ease(clamp(qi / .7)), .88 + .12 * e, 1 - .05 * (1 - e));
      });
      if (q < 1 || now - t0 < D + 250) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  popIn(0, 650);
  if (RM){ pair(0).forEach(g => put(g, g.a, 1, 1)); return; }

  /* 2 · pairs take turns by orbiting clockwise around the logo: the shown pair glides on and
     fades, the next pair glides in from behind and settles, with a long overlap so it reads as one motion */
  const SWEEP = 90 * Math.PI / 180, DUR = 1650, HOLD = 1900;
  function swap(outP, inP){
    const t0 = performance.now();
    const step = now => {
      if (!alive) return;
      /* one in-out sine timeline drives angle, fade and scale together, so nothing starts or stops abruptly */
      const p = clamp((now - t0) / DUR), e = ease(p), dip = 1 - .08 * Math.sin(Math.PI * e);
      pair(outP).forEach(g => {
        const f = ease(clamp(e / .6));
        put(g, g.a + SWEEP * e, 1 - f, 1 - .08 * f, dip);
      });
      pair(inP).forEach(g => {
        const f = ease(clamp((e - .4) / .6));
        put(g, g.a - SWEEP * (1 - e), f, .92 + .08 * f, dip);
      });
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  let shown = 0;
  const cycle = () => { const next = (shown + 1) % PAIRS; swap(shown, next); shown = next; at(DUR + HOLD, cycle); };
  at(650 + 160 + 1000 + HOLD, cycle);
}

function startC(h){
  const rings = h.querySelector('.xh-rings');
  rings.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 1400, delay: 350, easing: POP, fill: 'both' });
  if (RM) return;
  h.querySelectorAll('.xh-spk').forEach((g, i) => g.animate([{ opacity: .35, transform: 'scale(.6) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.15) rotate(20deg)' }, { opacity: .35, transform: 'scale(.6) rotate(0deg)' }],
    { duration: 2600 + i * 700, delay: 600 + i * 900, iterations: Infinity, easing: 'ease-in-out' }));
}

function start(root){
  const h = root.querySelector('.xh'); if (!h) return;
  stop(); alive = true;
  h.getAnimations().forEach(a => a.cancel()); h.style.opacity = 1;
  const go = () => { if (alive) ({ a: startA, b: startB, c: startC })[V](h); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
}

/* the chip orbit, reused elsewhere (the analysing screen): XH.orbit(el, { chips, spot, c }) */
function orbit(h, cfg){ stop(); alive = true; startB(h, cfg); }
window.XH = { variant: V, markup: () => ({ a: heroA, b: heroB, c: heroC })[V](), start, stop, orbit, chipsHTML };
})();
