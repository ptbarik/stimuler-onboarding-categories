/* ============================================================
   USA onboarding · revamp v3 (form first)
   Runs after the original flow script and never changes the
   question order. Sarah's desk video stays on top; questions stay
   plain headlines. This layer adds the progress header with short
   acknowledgements, pill chips for short answers, and pips that
   fly from your answer to the bar.
   ============================================================ */
(function(){
const $ = id => document.getElementById(id);
const app = $('app');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLAG = '<svg viewBox="0 0 16 16"><path d="M4.5 14.5V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4.5 2.6h7.2l-1.7 2.7 1.7 2.7H4.5z" fill="currentColor"/></svg>';
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* a short beat after a pick, long enough for the pips to reach the bar */
window.ADV_MS = REDUCED ? 380 : 620;

/* ---------- the phone always fits the window ---------- */
const phone = document.querySelector('.phone');
function fit(){
  if (innerWidth <= 480){ phone.style.transform = ''; return; }
  const s = Math.min(1, (innerHeight - 28) / phone.offsetHeight, (innerWidth - 28) / phone.offsetWidth);
  phone.style.transform = s < 1 ? `scale(${s})` : '';
}
addEventListener('resize', fit); fit();
const scale = () => app.getBoundingClientRect().width / app.offsetWidth || 1;
function rel(r){
  const a = app.getBoundingClientRect(), s = scale();
  return { x: (r.left - a.left) / s, y: (r.top - a.top) / s, w: r.width / s, h: r.height / s };
}

/* ---------- question screens: progress header, chips, age+gender card ---------- */
const PILLGRID = ['q5', 'q6', 'q1', 'qgoal', 'qwhy', 'qwhen', 'qband', 'qocc', 'qjtbd', 'qskill', 'qlevel', 'qtime'];
document.querySelectorAll('section.fs').forEach(sec => {
  const bar = sec.querySelector(':scope > .fprog'), fq = sec.querySelector(':scope > .fq');
  if (!bar || !fq) return;
  sec.classList.add('qa');
  const pb = el(`<div class="pblock"><div class="plabel"></div><div class="prow"></div></div>`);
  sec.insertBefore(pb, bar);
  pb.querySelector('.prow').append(bar, el(`<span class="pflag">${FLAG}</span>`));
  const blocks = sec.querySelectorAll(':scope > .ab-block');
  if (blocks.length){ const card = el('<div class="ab-card"></div>'); sec.insertBefore(card, blocks[0]); blocks.forEach(b => card.appendChild(b)); }
  if (PILLGRID.includes(sec.id)) sec.querySelector('.opts')?.classList.add('pills');
});

/* one pill per row. Labels that would need more than two lines stay a list;
   a list taller than the screen gets a fade at the bottom until you reach the end. */
function fitPills(sec){
  const grid = sec && sec.querySelector('.opts.pills'); if (!grid) return;
  const items = [...grid.children].filter(o => o.classList.contains('opt') && !o.hidden);
  grid.classList.add('pillgrid');
  if (items.some(o => (o.querySelector('.t-option')?.offsetHeight || 0) > 44)){ grid.classList.remove('pillgrid'); return; }
  /* measure after the pills have risen in (their entrance transform inflates the scroll height) */
  grid.classList.remove('more'); clearTimeout(grid._mf); grid._mf = setTimeout(() => moreFade(grid), 1250);
}
function moreFade(grid){ grid.classList.toggle('more', grid.scrollHeight - grid.scrollTop - grid.clientHeight > 4); }
document.querySelectorAll('.opts.pills').forEach(g => g.addEventListener('scroll', () => moreFade(g), { passive: true }));
const fitAll = () => document.querySelectorAll('section.fs.qa').forEach(fitPills);
fitAll();

/* ---------- progress: continuous, with short acknowledgements ---------- */
let lastPct = 0, pendingAck = null, ackT = null;
function setLabel(label, text, isAck){
  label.textContent = text;
  label.classList.toggle('ack', isAck);
  label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap');
}
/* resting label: Sarah's note for the screen (v2/rev.js), else the percentage */
const restText = (sec, pct) => (window.PNOTE && window.PNOTE(sec.id)) || `${pct}% completed`;
function paintProgress(sec){
  const fill = sec.querySelector('.fprog i'), label = sec.querySelector('.plabel');
  if (!fill) return;
  const pct = +fill.dataset.w || 0;
  fill.style.transition = 'none'; fill.style.width = lastPct + '%'; void fill.offsetWidth; fill.style.transition = '';
  lastPct = pct;
  sec.querySelector('.pflag')?.classList.toggle('on', pct >= 98);
  clearTimeout(ackT);
  if (pendingAck && !REDUCED){
    setLabel(label, pendingAck, true); pendingAck = null;
    ackT = setTimeout(() => setLabel(label, restText(sec, pct), false), 2600);
  } else { label.textContent = restText(sec, pct); label.classList.remove('ack'); }
}
const ACKS = {
  q5: () => 'Got it!',
  q6: () => 'Noted!',
  qphone: () => 'Thanks! No spam, promise.',
  q1: () => 'Thanks for telling us!',
  q3: () => 'That helps, thank you!',
  qgoal: v => v === 'ielts' ? "Let's get you that band!" : 'Great goal!',
  qocc: () => "Love that. We'll tailor it.",
  qwhy: () => 'Noted!',
  qwhen: () => "We'll pace it right.",
  qband: () => 'Target set!',
  qjtbd: () => "We'll start right there.",
  qskill: () => 'Good pick!',
  qlevel: () => 'Honest answers help!',
  qtime: () => 'Totally doable!',
  qdaily: () => 'Small daily steps win.',
  qnotif: () => "You're all set!",
};
const ackFor = (id, v) => ACKS[id] ? ACKS[id](v) : null;

/* ---------- pips fly from the answer to the bar ---------- */
function pips(fromEl, sec){
  if (REDUCED || !fromEl) return;
  const fill = sec.querySelector('.fprog i'); if (!fill) return;
  const a = rel(fromEl.getBoundingClientRect()), b = rel(fill.getBoundingClientRect());
  const sx = a.x + a.w / 2, sy = a.y + a.h / 2, tx = b.x + b.w, ty = b.y + b.h / 2;
  for (let i = 0; i < 6; i++){
    const p = el('<i class="pip"></i>'); app.appendChild(p);
    const mx = sx + (Math.random() - .5) * 120, my = sy - 40 - Math.random() * 60;
    p.animate([
      { transform: `translate(${sx}px,${sy}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${mx}px,${my}px) scale(1.15)`, opacity: 1, offset: .35 },
      { transform: `translate(${tx}px,${ty}px) scale(.5)`, opacity: .9 },
    ], { duration: 520 + i * 40, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
  setTimeout(() => { const w = parseFloat(fill.style.width) || 0; fill.style.width = Math.min(100, w + 3) + '%'; }, 500);
}
document.querySelectorAll('.fs.qa .opts[data-adv]').forEach(group => {
  group.addEventListener('click', e => {
    const o = e.target.closest('.opt'), sec = group.closest('.screen');
    if (!o || sec.classList.contains('answered')) return;
    sec.classList.add('answered');
    pips(o, sec);
    pendingAck = ackFor(sec.id, o.dataset.val);
  }, true);
});
/* Continue-button questions still set the acknowledgement */
[['nameBtn', 'q2'], ['abNext', 'q3'], ['phoneBtn', 'qphone']].forEach(([btn, sid]) =>
  $(btn)?.addEventListener('click', () => { pendingAck = ackFor(sid); }, true));
$('nameField')?.addEventListener('keydown', e => { if (e.key === 'Enter') pendingAck = ackFor('q2'); }, true);
document.querySelectorAll('#qnotif .iod-btn').forEach(b => b.addEventListener('click', () => { pendingAck = ackFor('qnotif'); }, true));
document.querySelector('#qdaily .fcta .btn')?.addEventListener('click', () => { pendingAck = ackFor('qdaily'); }, true);

/* ---------- wrap the router ---------- */
const baseGo = go;
go = function(id){
  baseGo(id);
  const sec = $(id); if (!sec) return;
  sec.classList.remove('answered');
  fitPills(sec);
  sec.querySelectorAll('.opts[data-adv] .opt.is-selected').forEach(o => o.classList.remove('is-selected'));
  if (sec.classList.contains('qa')) paintProgress(sec);
  /* Sarah's practice question gets the "speaking" light while it lands */
  if (['act', 'listen'].includes(id) && !REDUCED){
    const b = sec.querySelector('.saybub');
    if (b){ b.classList.remove('speaking'); setTimeout(() => b.classList.add('speaking'), 700); setTimeout(() => b.classList.remove('speaking'), 2700); }
  }
};
const cur = document.querySelector('.screen.is-active');
if (cur && cur.classList.contains('qa')) paintProgress(cur);
})();
