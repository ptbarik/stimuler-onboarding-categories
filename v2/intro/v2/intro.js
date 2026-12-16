/* ============================================================
   Stimuler · intro (designer's revised flow, Paper board "Intro")
   splash → sign up (A/B hero, see ab.js) → "Fluency…" beats → 5 feature slides → q5
   Full flow: the intro hands off to the revamped questionnaire.
   Deep links: ?intro=splash|signup|beats|slides  (&slide=1..5)
   ?jump=<screen> skips the intro, as before.
   ============================================================ */
(function(){
const Q = new URLSearchParams(location.search);
const app = document.getElementById('app');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const B = window.ST_BRAND;
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const EASE = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.2,.7,.2,1)';
/* splash: soft in-out for travel, a long gentle settle for arrivals */
const GLIDE = 'cubic-bezier(.62,0,.32,1)', SETTLE = 'cubic-bezier(.16,1,.3,1)';

/* ---------- the phone always fits the window ---------- */
const phone = document.querySelector('.phone');
function fit(){
  if (innerWidth <= 480){ phone.style.transform = ''; return; }
  const s = Math.min(1, (innerHeight - 24) / phone.offsetHeight, (innerWidth - 24) / phone.offsetWidth);
  phone.style.transform = s < 1 ? `scale(${s})` : '';
}
addEventListener('resize', fit); fit();

if (Q.get('jump')) return;
try { phase = 'intro'; clearTimers(); clearTimeout(heroFallback); splashVideo.pause(); splashVideo.onended = null; splashVideo.ontimeupdate = null; } catch(_){}

/* ---------- content ---------- */
const SLIDES = [
  /* new recordings (stimuler_vpf_videos, full-screen, no bezel to crop). Each clip gets its own speed so it
     plays through in the same time as the clip it replaced at 1.25×: r = 1.25 × new length / old length. */
  { v: 'vpf_roadmap',      w: 520, h: 1084, crop: [0, 0, 0, 0], r: 1.83, t: 'Learn from AI tutors<br>built for your situations.' },
  { v: 'vpf_conversation', w: 520, h: 1084, crop: [0, 0, 0, 0], r: 1.46, t: 'Practice real conversations,<br>get feedback right away.' },
  { v: 'vpf_call',         w: 520, h: 1084, crop: [0, 0, 0, 0], r: 1.08, t: 'Talk to Sarah any time.<br>No judgement, ever.' },
  { v: 'vpf_feedback',     w: 520, h: 1084, crop: [0, 0, 0, 0], r: 1.25, t: 'Feedback on grammar, vocab,<br>pronunciation &amp; fluency.' },
  { v: 'vpf_exercises',    w: 520, h: 1084, crop: [0, 0, 0, 0], r: 1.45, t: 'Get better with short &amp;<br>fun practice exercises.' },
];
const SCREEN = { w: 228, h: 477 };
const I = {
  google: '<svg viewBox="0 0 24 24"><path d="M23.5 12.3c0-.8-.07-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" fill="#4285F4"/><path d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.2v3.1A12 12 0 0 0 12 24Z" fill="#34A853"/><path d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4.1-3.1Z" fill="#FBBC05"/><path d="M12 4.7c1.8 0 3.3.6 4.6 1.8L20 3.1A12 12 0 0 0 1.2 6.6l4.1 3.1c.9-2.9 3.6-5 6.7-5Z" fill="#EA4335"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M15.6 15.3l.45-2.9h-2.8v-1.9c0-.8.4-1.6 1.66-1.6h1.27V6.4s-1.15-.2-2.25-.2c-2.3 0-3.8 1.4-3.8 3.9v2.3H7.6v2.9h2.53V23a10 10 0 0 0 3.12 0v-7.7h2.35Z" fill="#fff"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
};
const words = (t, cls = '') => t.split(' ').map(w => `<span class="xw ${cls}">${w}</span>`).join(' ');

/* sheen overlay: the whole lockup (mark + wordmark) as a mask, a soft light band sweeping across it */
const WM = B.wordmark().match(/ d="([^"]+)"/)[1];
const sheenSVG = `<svg class="xs-sheen" viewBox="0 0 250 88" aria-hidden="true">
  <defs>
    <linearGradient id="ixSheenG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8B84FF" stop-opacity="0"/><stop offset=".32" stop-color="#8B84FF" stop-opacity=".9"/><stop offset=".5" stop-color="#E9E7FF" stop-opacity="1"/><stop offset=".68" stop-color="#8B84FF" stop-opacity=".9"/><stop offset="1" stop-color="#8B84FF" stop-opacity="0"/></linearGradient>
    <mask id="ixSheenM" maskUnits="userSpaceOnUse" x="0" y="0" width="250" height="88">
      <circle cx="32.1" cy="44" r="32" fill="#fff"/>
      <path d="${B.mic}" fill="#000" transform="translate(0.1 12) scale(.64)"/>
      <path d="${WM}" fill="#fff" transform="translate(80.1 27) scale(${(164.7 / 80.08).toFixed(4)}) translate(-1.15 -7.73)"/>
    </mask>
  </defs>
  <g mask="url(#ixSheenM)"><rect class="xs-band" x="-90" y="-20" width="70" height="128" fill="url(#ixSheenG)" transform="skewX(-18)"/></g>
</svg>`;

/* ---------- DOM ---------- */
const root = el(`<div class="ix" id="ix">
  <div class="ix-sky"></div>

  <section class="ix-s ix-splash" data-s="splash">
    <div class="xs-lock">
      <div class="xs-word">${B.wordmark()}</div>
      <p class="xs-tag">Your personal AI<br>speech coach</p>
    </div>
  </section>

  <section class="ix-s ix-signup" data-s="signup">
    ${window.XH ? XH.markup() : ''}
    <div class="xu-sheet">
      <div class="xu-title">#1 AI app for<br>English fluency</div>
      <button class="xu-btn" style="top:117px" data-next>${I.google}<span>Continue with Google</span></button>
      <button class="xu-btn" style="top:192px" data-next>${I.fb}<span>Login with Facebook</span></button>
      <button class="xu-btn" style="top:266px" data-next>${I.mail}<span>Continue with Email</span></button>
    </div>
    <p class="xu-terms">By tapping Continue, you agree to our<br><b>Terms</b> and <b>Privacy Policy</b></p>
  </section>

  <section class="ix-s ix-beats" data-s="beats">
    <p class="xb xb-a">${words('Fluency does not come')}<br>${words('from studying more.', 'soft')}</p>
    <p class="xb xb-b">${words('Here')} ${words('is what works.', 'em')}</p>
  </section>

  <section class="ix-s ix-slides" data-s="slides">
    <div class="xf-horizon"></div>
    <div class="xf-orbit"></div>
    <div class="xf-dots">${SLIDES.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
    <p class="xf-title"></p>
    <button class="xf-cta">Continue</button>
  </section>

  <div class="xs-mark" aria-label="Stimuler">${B.mark()}</div>
  ${sheenSVG}
</div>`);
app.appendChild(root);
const $ = s => root.querySelector(s);
const S = n => root.querySelector(`[data-s="${n}"]`);

/* twinkling stars, scattered like the board's sky */
(function(){
  const sky = $('.ix-sky'); let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 56; i++){
    const s = (0.9 + rnd() * 1.5).toFixed(1);
    sky.appendChild(el(`<i style="left:${(rnd() * 393).toFixed(1)}px;top:${(40 + rnd() * 780).toFixed(1)}px;width:${s}px;height:${s}px;--o:${(0.15 + rnd() * 0.45).toFixed(2)};--d:${(2.2 + rnd() * 2.6).toFixed(1)}s;--dl:-${(rnd() * 4).toFixed(1)}s"></i>`));
  }
})();

/* ---------- screens ---------- */
let current = null, timers = [];
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
const clear = () => { timers.forEach(clearTimeout); timers = []; };
function show(name){
  clear();
  if (current === 'signup' && name !== 'signup' && window.XH) XH.stop(root);
  root.querySelectorAll('.ix-s').forEach(s => s.classList.toggle('is-on', s.dataset.s === name));
  current = name;
  if (window.parent !== window) try { parent.postMessage({ type: 'intro-step', s: name }, '*'); } catch(_){}
  $('.ix-sky').classList.toggle('is-off', !(name === 'splash' || name === 'signup'));
  ({ splash: runSplash, signup: runSignup, beats: runBeats, slides: runSlides })[name]();
}
function finish(){
  root.classList.add('is-done');
  go('q5');
  setTimeout(() => root.remove(), 500);
}
/* the side panel calls this before jumping past the intro: stop every timer and video, then drop the overlay */
window.IX = { dismiss(){
  if (!root.isConnected) return;
  clear(); clearTimeout(auto); if (window.XH) XH.stop(root);
  root.querySelectorAll('video').forEach(v => { v.pause(); v.onended = null; v.ontimeupdate = null; });
  root.remove();
} };

/* ============================================================
   1 · SPLASH  (≈3.7 s)
   the mark arrives under the stars → slides left while the word
   "Stimuler" comes out from behind it → a sheen crosses the
   lockup → the tagline rises → the mark flies into sign-up.
   ============================================================ */
const mark = $('.xs-mark'), word = $('.xs-word'), wordSvg = word.querySelector('svg'), tag = $('.xs-tag'), sheen = $('.xs-sheen'), band = $('.xs-band');
const MARK_CENTER = { left: 164.5, top: 362, size: 64 };
const MARK_LOCK = { left: 74.1, top: 362, size: 64 };
const MARK_SIGNUP = { left: 146, top: 149, size: 101 };
function place(m){ Object.assign(mark.style, { left: m.left + 'px', top: m.top + 'px', width: m.size + 'px', height: m.size + 'px' }); }
/* shooting star: a bright head with a fading tail, from the top right to the mark's centre (196.5, 394).
   Returns the landing time in ms. */
function shootingStar(){
  const sec = S('splash');
  sec.querySelectorAll('.xs-star,.xs-flash').forEach(n => n.remove());
  const from = [452, 96], to = [196.5, 394], DUR = 1050, LAND = 260 + DUR;
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  const star = el(`<div class="xs-star"><i class="xs-tail"></i><i class="xs-head"></i></div>`);
  const flash = el(`<div class="xs-flash"><i class="xs-ring"></i></div>`);
  sec.append(star, flash);
  const at = (x, y) => `translate(${x}px,${y}px) rotate(${ang}deg)`;
  star.animate([
    { transform: at(...from), opacity: 0 },
    { opacity: 1, offset: .12 },
    { transform: at(...to), opacity: 1 },
  ], { duration: DUR, delay: 260, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
  /* the tail stretches in flight, then draws back into the head as it lands */
  star.querySelector('.xs-tail').animate([
    { transform: 'scaleX(.15)' }, { transform: 'scaleX(1)', offset: .45 }, { transform: 'scaleX(.05)' },
  ], { duration: DUR, delay: 260, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
  star.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: LAND - 40, easing: 'ease-out', fill: 'forwards' });
  flash.animate([
    { opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' },
    { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .25 },
    { opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' },
  ], { duration: 1100, delay: LAND - 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
  flash.querySelector('.xs-ring').animate([
    { opacity: .9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.7)' },
  ], { duration: 1000, delay: LAND - 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
  return LAND;
}
function runSplash(){
  place(MARK_CENTER); mark.style.opacity = 1;
  sheen.style.opacity = 1;
  if (RM){ place(MARK_LOCK); word.style.clipPath = 'none'; tag.style.opacity = 1; at(1500, toSignup); return; }
  /* a shooting star streaks in and lands where the mark will be; the mark blooms out of its flash */
  const STAR = shootingStar();
  mark.animate([{ opacity: 0, transform: 'scale(.55)', filter: 'blur(12px)' }, { opacity: 1, transform: 'scale(1.04)', filter: 'blur(0)', offset: .6 }, { opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }], { duration: 950, delay: STAR - 60, easing: SETTLE, fill: 'both' });
  /* the mark glides left; the word is revealed exactly at the mark's right edge, so it seems to come out of it */
  const D = 1150, T0 = STAR + 900;
  mark.animate([{ left: MARK_CENTER.left + 'px' }, { left: MARK_LOCK.left + 'px' }], { duration: D, delay: T0, easing: GLIDE, fill: 'forwards' });
  word.animate([{ clipPath: `inset(0 0 0 ${MARK_CENTER.left + 64 - 154}px)` }, { clipPath: 'inset(0 0 0 0px)' }], { duration: D, delay: T0, easing: GLIDE, fill: 'both' });
  wordSvg.animate([{ transform: 'translateX(-90px)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: D, delay: T0, easing: GLIDE, fill: 'both' });
  /* sheen glides across the lockup as it settles */
  band.animate([{ transform: 'skewX(-18deg) translateX(0px)' }, { transform: 'skewX(-18deg) translateX(380px)' }], { duration: 1200, delay: T0 + D - 250, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both' });
  /* tagline rises in, overlapping the sheen */
  tag.animate([{ opacity: 0, transform: 'translate(-50%, 10px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'translate(-50%, 0)', filter: 'blur(0)' }], { duration: 900, delay: T0 + D + 150, easing: SETTLE, fill: 'both' });
  at(T0 + 3200, toSignup);
}
function toSignup(){
  /* hand-off: word and tagline fade, the mark flies up into the sign-up logo spot */
  const from = { left: parseFloat(getComputedStyle(mark).left), top: parseFloat(getComputedStyle(mark).top), size: mark.offsetWidth };
  mark.getAnimations().forEach(a => a.cancel());
  place(MARK_SIGNUP);
  mark.animate([{ left: from.left + 'px', top: from.top + 'px', width: from.size + 'px', height: from.size + 'px' }, { left: MARK_SIGNUP.left + 'px', top: MARK_SIGNUP.top + 'px', width: MARK_SIGNUP.size + 'px', height: MARK_SIGNUP.size + 'px' }],
    { duration: RM ? 1 : 1000, easing: GLIDE });
  [word, tag, sheen].forEach(n => n.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(4px)' }], { duration: 480, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }));
  show('signup');
}
S('splash').addEventListener('click', () => { if (current === 'splash') toSignup(); });

/* ============================================================
   2 · SIGN UP
   ============================================================ */
function runSignup(){
  place(MARK_SIGNUP); mark.style.opacity = 1;
  sheen.style.opacity = 0;
  if (window.XH) XH.start(root);
}
root.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
  if (window.parent !== window) { try { parent.postMessage({ type: 'intro-done' }, '*'); } catch(_){} return; }
  mark.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px) scale(.96)' }], { duration: 350, easing: OUT, fill: 'forwards' });
  show('beats');
}));

/* ============================================================
   3 · BEATS  "Fluency does not come from studying more." → "Here is what works."
   ============================================================ */
function cascade(p, stagger = 70){ p.classList.remove('out'); p.querySelectorAll('.xw').forEach((w, i) => w.style.animationDelay = (i * stagger) + 'ms'); p.classList.add('play'); }
function cascadeOut(p){ p.querySelectorAll('.xw').forEach((w, i) => w.style.animationDelay = (i * 22) + 'ms'); p.classList.remove('play'); p.classList.add('out'); }
function runBeats(){
  mark.style.opacity = 0;
  const a = $('.xb-a'), b = $('.xb-b');
  [a, b].forEach(p => p.classList.remove('play', 'out'));
  if (RM){ b.classList.add('play'); at(1200, () => show('slides')); return; }
  at(200, () => cascade(a));
  at(2000, () => cascadeOut(a));
  at(2350, () => cascade(b, 80));
  at(3900, () => cascadeOut(b));
  at(4350, () => show('slides'));
}
S('beats').addEventListener('click', () => { if (current === 'beats') show('slides'); });

/* ============================================================
   4 · FEATURE SLIDES  (iPhone mock-up, radial sweep between slides)
   ============================================================ */
const orbit = $('.xf-orbit'), title = $('.xf-title'), dots = [...root.querySelectorAll('.xf-dots i')];
SLIDES.forEach((s, i) => {
  const [l, t, r, b] = s.crop, cw = s.w - l - r, ch = s.h - t - b;
  const k = Math.max(SCREEN.w / cw, SCREEN.h / ch);
  const vw = s.w * k, vh = s.h * k;
  const left = -l * k - (cw * k - SCREEN.w) / 2, top = -t * k - (ch * k - SCREEN.h) / 2;
  orbit.appendChild(el(`<div class="xf-phone" data-i="${i}">
    <img class="xf-frame" src="v2/assets/iphone-15-pro.png" alt="">
    <div class="xf-screen"><video src="videos/${s.v}.mp4" muted playsinline preload="auto" style="left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${vw.toFixed(1)}px;height:${vh.toFixed(1)}px"></video><i class="xf-island"></i></div>
  </div>`));
});
const phones = [...orbit.children];
let idx = -1, auto = null;
function setTitle(i, instant){
  if (instant){ title.innerHTML = SLIDES[i].t; return; }
  title.classList.add('swap');
  setTimeout(() => { title.innerHTML = SLIDES[i].t; title.classList.remove('swap'); }, 290);
}
/* a little quicker than real time, and no slide lingers past DWELL */
const RATE = 1.25, DWELL = 4200, GAP = 150;
function playVideo(i){
  phones.forEach((p, j) => { const v = p.querySelector('video'); if (j === i){ try { v.playbackRate = SLIDES[i].r || RATE; v.currentTime = 0; v.play().catch(() => {}); } catch(_){} } else v.pause(); });
  const v = phones[i].querySelector('video');
  clearTimeout(auto);
  const next = () => { if (idx !== i) return; if (i < SLIDES.length - 1) goSlide(i + 1); else { try { v.currentTime = 0; v.play(); } catch(_){} } };
  const len = v.duration ? Math.min(DWELL, v.duration * 1000 / (SLIDES[i].r || RATE)) : DWELL;
  auto = setTimeout(next, len + GAP);
  v.onended = () => { if (idx === i && i === SLIDES.length - 1) { try { v.currentTime = 0; v.play(); } catch(_){} } };
}
/* the phones ride one wheel: the outgoing phone and the incoming one move together,
   fully opaque, a phone-width apart, so the swap reads as one continuous sweep */
const STEP = 16, SWAP = 820;   /* 16° puts the waiting phone fully off-screen */
function goSlide(n){
  if (n < 0 || n >= SLIDES.length || n === idx) return;
  const prev = idx, fwd = n > prev; idx = n;
  const D = RM ? 1 : SWAP;
  if (prev >= 0){
    const out = phones[prev];
    out.getAnimations().forEach(a => a.cancel());
    out.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `rotate(${fwd ? -STEP : STEP}deg)`, opacity: 1, offset: .92 }, { transform: `rotate(${fwd ? -STEP : STEP}deg)`, opacity: 0 }], { duration: D, easing: EASE, fill: 'forwards' });
  }
  const inn = phones[n];
  inn.getAnimations().forEach(a => a.cancel());
  if (prev < 0) inn.animate([{ transform: 'translateY(26px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: RM ? 1 : 800, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  else inn.animate([{ transform: `rotate(${fwd ? STEP : -STEP}deg)`, opacity: 1 }, { transform: 'rotate(0deg)', opacity: 1 }], { duration: D, easing: EASE, fill: 'forwards' });
  dots.forEach((d, j) => d.classList.toggle('on', j === n));
  setTitle(n, prev < 0);
  playVideo(n);
}
function runSlides(){
  mark.style.opacity = 0; sheen.style.opacity = 0;
  idx = -1;
  phones.forEach(p => { p.getAnimations().forEach(a => a.cancel()); });
  goSlide(Math.max(0, Math.min(SLIDES.length - 1, (+Q.get('slide') || 1) - 1)));
}
$('.xf-cta').addEventListener('click', () => { if (idx >= SLIDES.length - 1) { clearTimeout(auto); finish(); } else goSlide(idx + 1); });
dots.forEach(d => d.addEventListener('click', () => goSlide(+d.dataset.i)));
(function(){ /* swipe */
  let x0 = null;
  orbit.addEventListener('pointerdown', e => { x0 = e.clientX; });
  addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) goSlide(idx + (dx < 0 ? 1 : -1)); });
})();

/* the review rail's intro buttons open these screens */
const RAIL = { hero: 'splash', signup: 'signup', valueprop: 'beats' };
document.querySelectorAll('.devnav button[data-id]').forEach(b => {
  if (RAIL[b.dataset.id]) b.addEventListener('click', e => { e.stopImmediatePropagation(); location.href = location.pathname + '?intro=' + RAIL[b.dataset.id]; }, true);
});

/* ---------- start ---------- */
const start = { vp: 'beats' }[Q.get('intro')] || Q.get('intro');
if (start && S(start)){
  if (start === 'signup'){ place(MARK_SIGNUP); }
  show(start);
} else show('splash');
})();
