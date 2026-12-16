/* Onboarding by category: re-word screens, add the three re-affirm screens, hand the paywall to the parent. Runs last. */
(function(){
const C = window.CATQ; if (!C) return;
const Q = new URLSearchParams(location.search);
const tell = m => { if (window.parent !== window) try { parent.postMessage(m, '*'); } catch(_){} };
const nm = () => (answers && answers.name) || 'Ananya';
const fill = s => s.replace(/\{name\}/g, nm()).replace(/\{NAME\}/g, nm().toUpperCase());

/* ---- copy overrides (re-applied a few times: several screens fill themselves in after go) ---- */
const done = {};
function applyCopy(id){
  if (id === 'q6') paintQ6();
  (C.ov[id] || []).forEach(([sel, html]) => { const e = document.querySelector(sel); if (e) e.innerHTML = fill(html); });
  /* the outcome graph is rebuilt from its hidden nodes: redraw it once with the category's words */
  if (id === 'ctxout' && window.renderOutcome && !done.ctxout) { done.ctxout = 1; window.renderOutcome(); setTimeout(() => { done.ctxout = 0; }, 900); }
}
const mo = document.getElementById('minOpts');
if (mo) mo.addEventListener('click', () => setTimeout(() => applyCopy('qdaily'), 0));


/* ---- languages as on the copy flow page (India list), app-language follows the pick ---- */
const LANGS = ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'Kannada', 'Malayalam'];
const q5btns = [...document.querySelectorAll('#q5 .opts .opt')];
q5btns.slice(0, 6).forEach((b, i) => { b.querySelector('.flag').textContent = '🇮🇳'; b.querySelector('.t-option').textContent = LANGS[i]; });
function paintQ6(){
  const lg = (answers && answers.q5 && LANGS.includes(answers.q5)) ? answers.q5 : 'Hindi';
  const q6 = document.getElementById('q6'); if (!q6) return;
  q6.querySelector('h2.fq').innerHTML = `Prefer the app<br>in ${lg}?`;
  q6.querySelector('p.fsub').textContent = 'Instructions will appear in your language. The English you practice stays 100% real.';
  const o = q6.querySelectorAll('.opt');
  if (o[0]) { o[0].dataset.val = 'native'; o[0].querySelector('.flag').textContent = '🇮🇳'; o[0].querySelector('.t-option').textContent = `Yes, in ${lg}`; }
}
paintQ6();

/* ---- the three re-affirm screens, in the story's photo treatment ---- */
const css = document.createElement('style');
css.textContent = `
.screen.reaff{background:#0F0D25;overflow:hidden}
.screen.reaff::before{content:"";position:absolute;inset:0;background:radial-gradient(120% 60% at 50% 0%,rgba(108,99,255,.22),transparent 60%);pointer-events:none}
.ra-copy{position:absolute;left:24px;right:24px;top:92px;text-align:center;z-index:2}
.ra-h{margin:0;font-family:var(--font-display,'Inter Display'),system-ui;font-weight:650;font-size:26px;line-height:32px;letter-spacing:-.022em;color:#F5F4FA}
.ra-h em{font-style:normal;color:#A8A1FF}
.ra-sub{margin:10px 0 0;font-size:15px;line-height:22px;color:#A29EB8}
.ra-card{position:absolute;left:24px;right:24px;top:206px;bottom:106px;border-radius:28px;overflow:hidden;z-index:1;
  clip-path:inset(38% 34% 40% 34% round 200px);transition:clip-path 1.05s cubic-bezier(.5,0,.2,1)}
.ra-card i{position:absolute;inset:-4%;background-size:cover;background-position:50% 40%;transform:scale(1.14);transition:transform 1.6s cubic-bezier(.2,.7,.2,1)}
.ra-card::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(1,1,3,0) 58%,rgba(1,1,3,.6) 82%,rgba(1,1,3,.85) 100%)}
.screen.reaff.is-active .ra-card{clip-path:inset(0 0 0 0 round 28px)}
.screen.reaff.is-active .ra-card i{transform:none}
.ra-h .w,.ra-sub .w{display:inline-block;opacity:0;filter:blur(6px);transform:translateY(12px)}
.screen.reaff.play .w{animation:raIn .58s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes raIn{to{opacity:1;filter:none;transform:none}}
.screen.reaff .fcta{z-index:3}
#qsummary .rn{display:none!important}
#qsummary .fcta{margin-top:auto!important}`;
document.head.appendChild(css);
const words = h => h.split(/(<br>|<em>.*?<\/em>)/).map(part => {
  if (!part) return '';
  if (part === '<br>') return '<br>';
  const em = part.startsWith('<em>'); const t = em ? part.slice(4, -5) : part;
  const w = t.split(' ').filter(Boolean).map(x => `<span class="w">${x}</span>`).join(' ');
  return em ? ` <em>${w}</em> ` : w;
}).join('');
const NEXT = { r1: 'qgoal', r2: 'qdaily', r3: 'act' };
const host = document.getElementById('ack').parentElement;
Object.entries(C.reaff).forEach(([id, r]) => {
  const s = document.createElement('section');
  s.className = 'screen fs reaff'; s.id = id;
  s.innerHTML = `<div class="ra-copy"><h2 class="ra-h">${words(r.h)}</h2>${r.sub ? `<p class="ra-sub">${words(r.sub)}</p>` : ''}</div>
    <div class="ra-card"><i style="background-image:url(${r.img})"></i></div>
    <div class="fcta"><button class="btn">Continue</button></div>`;
  host.appendChild(s);
  s.querySelector('.btn').addEventListener('click', () => { realGo(NEXT[id]); });
  const im = new Image(); im.src = r.img; if (r.imgMale) { const m = new Image(); m.src = r.imgMale; }
});
/* the headline carries the name the user typed; a photo per gender where the screen has one */
const MALE = ['Male', 'Prefer not to say'];
function paintReaff(id){
  const r = C.reaff[id], s = document.getElementById(id); if (!r || !s) return;
  s.querySelector('.ra-h').innerHTML = words(fill(r.h));
  if (r.imgMale) s.querySelector('.ra-card i').style.backgroundImage = `url(${MALE.includes(answers && answers.q4) ? r.imgMale : r.img})`;
}
function playReaff(id){
  paintReaff(id);
  const s = document.getElementById(id); s.classList.remove('play');
  s.querySelectorAll('.w').forEach((w, i) => w.style.animationDelay = (120 + i * 60) + 'ms');
  void s.offsetWidth; s.classList.add('play');
}

/* ---- routing: slot the re-affirm screens in, hand the paywall to the parent ---- */
const inner = go;
let realGo;
go = function(id){
  try { if (id !== 'qphone') clearTimeout(anT); } catch(_){}
  const cur = (document.querySelector('.screen.is-active') || {}).id;
  if (id === 'paywall' || id === 'exitoffer') { tell({ type: 'q-pay' }); return; }
  if (id === 'qgoal' && cur === 'q3') id = 'r1';
  if (id === 'qdaily' && cur !== 'r2' && cur !== 'qnotif') id = 'r2';
  if (id === 'act' && cur === 'qsummary') id = 'r3';
  inner(id);
  applyCopy(id); setTimeout(() => applyCopy(id), 60); setTimeout(() => applyCopy(id), 650);
  if (C.reaff[id]) playReaff(id);
  tell({ type: 'q-step', id });
};
realGo = (id) => { inner(id); applyCopy(id); setTimeout(() => applyCopy(id), 60); setTimeout(() => applyCopy(id), 650); tell({ type: 'q-step', id }); };

/* the parent's side panel jumps without reloading */
addEventListener('message', e => {
  const m = e.data || {}; if (m.type !== 'q-go') return;
  try { if (typeof dnSeed === 'function') dnSeed(); } catch(_){}
  if (!answers.name) answers.name = 'Ananya';
  try { clearTimeout(anT); } catch(_){}
  if (document.getElementById(m.id)) { inner(m.id); applyCopy(m.id); setTimeout(() => applyCopy(m.id), 60); setTimeout(() => applyCopy(m.id), 650); if (C.reaff[m.id]) playReaff(m.id); }
});

/* first screen after a deep link (the re-affirm screens did not exist yet when the page's own jump ran) */
const j = Q.get('jump');
if (j && C.reaff[j]) { try { if (typeof dnSeed === 'function') dnSeed(); } catch(_){} if (Q.get('name')) answers.name = Q.get('name'); inner(j); }
const cur = (document.querySelector('.screen.is-active') || {}).id;
if (cur) { applyCopy(cur); setTimeout(() => applyCopy(cur), 60); setTimeout(() => applyCopy(cur), 650); if (C.reaff[cur]) playReaff(cur); tell({ type: 'q-step', id: cur }); }
})();
