/* ============================================================
   Revision layer (29 Oct): runs after revamp.js, intro.js and ab.js.
   - progress header: Sarah's little progress notes + a section icon
   - wholesome celebration on "¡Perfecto!" (no confetti)
   - outcome + plan graphs in the milestone style (Paper 1ARH-0)
   - speech level ladder with the "next stop" arrow (Paper 19IU-0)
   - plan loader with Sarah and a progress ring (Paper 19NP-0)
   - analysing: floating chat bubbles (Paper 18YJ-0)
   Never changes the question order.
   ============================================================ */
(function(){
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const nameOf = () => (typeof answers !== 'undefined' && answers.name) || '';
const later = (list, ms, fn) => list.push(setTimeout(fn, RM ? 0 : ms));

/* ---------- 2 + 4 · Sarah's progress notes under the bar ---------- */
const NOTES = {
  q5: "Let's start with the basics",
  q6: "Quick one, then we're rolling",
  q2: 'Getting to know you',
  qphone: 'Nice! Just a couple more',
  q1: "You're flying through this",
  q3: 'Last bit about you',
  qgoal: 'Now the fun part: your why',
  qocc: 'This shapes your practice',
  qjtbd: 'Your plan is taking shape',
  qwhy: 'Building your test prep',
  qwhen: 'Setting your timeline',
  qband: 'Locking in your target',
  qskill: 'Halfway there, {name}!',
  qlevel: 'Calibrating your level',
  qtime: 'Setting your pace',
  qdaily: 'Almost there, {name}',
  qnotif: 'One last thing',
  qsummary: 'All done. Look at this!',
};
Object.assign(NOTES, window.CATNOTES || {});
const noteFor = id => {
  const n = nameOf(), t = NOTES[id]; if (!t) return '';
  return n ? t.replace('{name}', n) : t.replace(/,? ?\{name\}/, '');
};

/* ---------- 5 · the icon at the end of the bar follows the section ---------- */
const SECTION = { q5: 'profile', q6: 'profile', q2: 'profile', qphone: 'profile', q1: 'profile', q3: 'profile',
  qgoal: 'motivation', qocc: 'motivation', qjtbd: 'motivation',
  qwhy: 'ielts', qwhen: 'ielts', qband: 'ielts',
  qskill: 'calibration', qlevel: 'calibration', qtime: 'calibration', qdaily: 'calibration',
  qnotif: 'permission', act: 'activation', listen: 'activation', qsummary: 'plan' };
const ICON = {
  profile: '<svg viewBox="0 0 16 16"><circle cx="8" cy="5.2" r="2.8" fill="currentColor"/><path d="M2.6 14.2a5.4 5.4 0 0 1 10.8 0z" fill="currentColor"/></svg>',
  motivation: '<svg viewBox="0 0 16 16"><path d="M8 13.8S1.8 10.2 1.8 6.1a3.1 3.1 0 0 1 6.2-1.4 3.1 3.1 0 0 1 6.2 1.4c0 4.1-6.2 7.7-6.2 7.7z" fill="currentColor"/></svg>',
  ielts: '<svg viewBox="0 0 16 16"><path d="M8 2.4 .9 6 8 9.6 15.1 6z" fill="currentColor"/><path d="M3.8 7.9v3.3c0 1.1 1.9 2.1 4.2 2.1s4.2-1 4.2-2.1V7.9L8 10z" fill="currentColor" opacity=".75"/></svg>',
  calibration: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.4 4.4h11.2M2.4 8h11.2M2.4 11.6h11.2" opacity=".5"/><circle cx="10.6" cy="4.4" r="1.9" fill="currentColor" stroke="none"/><circle cx="5.4" cy="8" r="1.9" fill="currentColor" stroke="none"/><circle cx="9.2" cy="11.6" r="1.9" fill="currentColor" stroke="none"/></svg>',
  permission: '<svg viewBox="0 0 16 16"><path d="M8 1.8A4.1 4.1 0 0 0 3.9 5.9v2.6L2.6 11h10.8l-1.3-2.5V5.9A4.1 4.1 0 0 0 8 1.8z" fill="currentColor"/><path d="M6.3 12.6a1.8 1.8 0 0 0 3.4 0" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  activation: '<svg viewBox="0 0 16 16"><rect x="5.5" y="1.6" width="5" height="8.2" rx="2.5" fill="currentColor"/><path d="M3.4 7.6a4.6 4.6 0 0 0 9.2 0M8 12.3v2.1" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  plan: '<svg viewBox="0 0 16 16"><path d="M1.8 5.2 5 8.1 8 3l3 5.1 3.2-2.9-1.3 7.6H3.1z" fill="currentColor"/><rect x="3.1" y="13.2" width="9.8" height="1.6" rx=".8" fill="currentColor"/></svg>',
};
const SECTION_NAME = { profile: 'Profile', motivation: 'Motivation', ielts: 'IELTS', calibration: 'Calibration', permission: 'Permission', activation: 'First practice', plan: 'Your plan' };

window.PNOTE = noteFor;
const FLAG = '<svg viewBox="0 0 16 16"><path d="M4.5 14.5V2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4.5 2.6h7.2l-1.7 2.7 1.7 2.7H4.5z" fill="currentColor"/></svg>';
function paintHeader(sec){
  const pb = sec.querySelector('.pblock'); if (!pb) return;
  /* the end of the bar keeps the flag on every page */
  const flag = pb.querySelector('.pflag');
  if (flag && !flag.dataset.flag){ flag.innerHTML = FLAG; flag.dataset.flag = '1'; }
  /* the resting label is Sarah's note (an answer's short ack still shows first) */
  const lab = pb.querySelector('.plabel'), n = noteFor(sec.id);
  if (lab && n && !lab.classList.contains('ack')) lab.textContent = n;
}

/* ---------- 3 · wholesome celebration for "¡Perfecto!" ---------- */
const HEART = c => `<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.1-8.5-11A4.6 4.6 0 0 1 12 7.3 4.6 4.6 0 0 1 20.5 10C20.5 15.9 12 21 12 21z" fill="${c}"/></svg>`;
const SMILE = (c, ink) => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="${c}"/><circle cx="8.6" cy="10" r="1.35" fill="${ink}"/><circle cx="15.4" cy="10" r="1.35" fill="${ink}"/><path d="M7.6 13.8c1.1 1.9 2.6 2.8 4.4 2.8s3.3-.9 4.4-2.8" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/><circle cx="6.6" cy="13.6" r="1.3" fill="#FF8FB5" opacity=".55"/><circle cx="17.4" cy="13.6" r="1.3" fill="#FF8FB5" opacity=".55"/></svg>`;
const SPARK = c => `<svg viewBox="0 0 24 24"><path d="M12 1.5c.9 5.6 4.9 9.6 10.5 10.5-5.6.9-9.6 4.9-10.5 10.5C11.1 16.9 7.1 12.9 1.5 12 7.1 11.1 11.1 7.1 12 1.5z" fill="${c}"/></svg>`;
let celT = [];
function celebrate(){
  const sec = $('ack'); if (!sec) return;
  celT.forEach(clearTimeout); celT = [];
  sec.querySelector('.ack-cel')?.remove();
  const layer = el('<div class="ack-cel" aria-hidden="true"><i class="ac-bloom"></i><i class="ac-ring"></i><i class="ac-ring r2"></i></div>');
  sec.prepend(layer);
  if (RM) return;
  /* a warm bloom opens behind the ratings, two soft rings ripple out */
  layer.querySelector('.ac-bloom').animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.05)', offset: .45 }, { opacity: .55, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 1800, delay: 250, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
  layer.querySelectorAll('.ac-ring').forEach((r, i) => r.animate([{ opacity: .7, transform: 'translate(-50%,-50%) scale(.35)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.6)' }], { duration: 2200, delay: 420 + i * 520, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
  /* hearts and little stars drift up like lanterns, swaying as they go */
  const KINDS = [[c => SMILE(c, '#6A4A1A'), '#FFD772'], [SPARK, '#FFE3A1'], [c => SMILE(c, '#3E2F86'), '#CFC4FF'], [HEART, '#FF9EC7'], [c => SMILE(c, '#7A3E2A'), '#FFC9A8'], [SPARK, '#FFFFFF'], [c => SMILE(c, '#6A4A1A'), '#FFE08F']];
  for (let i = 0; i < 32; i++){
    const [mk, c] = KINDS[i % KINDS.length];
    const size = 15 + Math.random() * 15, x = 18 + Math.random() * 357, sway = (Math.random() < .5 ? -1 : 1) * (10 + Math.random() * 18);
    const p = el(`<i class="ac-p" style="left:${x.toFixed(0)}px;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px">${mk(c)}</i>`);
    layer.appendChild(p);
    const rise = 360 + Math.random() * 300, dur = 4200 + Math.random() * 2600, delay = 300 + i * 120 + Math.random() * 300;
    p.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
      { transform: `translate(${sway}px,${-rise * .3}px) rotate(${sway / 2}deg) scale(1)`, opacity: .95, offset: .2 },
      { transform: `translate(${-sway * .6}px,${-rise * .65}px) rotate(${-sway / 3}deg) scale(1)`, opacity: .85, offset: .6 },
      { transform: `translate(${sway * .4}px,${-rise}px) rotate(0deg) scale(.85)`, opacity: 0 },
    ], { duration: dur, delay, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' }).onfinish = () => p.remove();
  }
  /* the stars over each award light up one by one */
  sec.querySelectorAll('.w-stars').forEach((st, k) => later(celT, 500 + k * 260, () => st.animate([{ filter: 'drop-shadow(0 0 0 rgba(255,200,90,0))', transform: 'scale(1)' }, { filter: 'drop-shadow(0 0 8px rgba(255,200,90,.9))', transform: 'scale(1.12)', offset: .4 }, { filter: 'drop-shadow(0 0 0 rgba(255,200,90,0))', transform: 'scale(1)' }], { duration: 900, easing: 'ease-out' })));
}
if (typeof runAck === 'function'){
  const baseAck = runAck;
  runAck = function(){ baseAck(); try { clearTimeout(ackConfT); } catch(_){} celebrate(); };
}

/* ---------- 8 + 11 · milestone graph (Paper 1ARH-0, from the v2 plan) ---------- */
const W = 345, H = 372, BASE = 350, SX = W / 364;
const PTS = [[16, 330], [104, 284], [222, 196], [342, 84]].map(([x, y]) => [+(x * SX).toFixed(1), y]);
const CARDS = [[-3, 104, 168], [89, 192, 144], [207, 305, 144]].map(([l, b, w]) => [+(l * SX).toFixed(1), b, Math.round(w * SX)]);
function chartHTML(uid, xl, cards, keys){
  const seg = (a, b, p0, p3) => {
    const c1 = [a[0] + (b[0] - p0[0]) / 6, a[1] + (b[1] - p0[1]) / 6], c2 = [b[0] - (p3[0] - a[0]) / 6, b[1] - (p3[1] - a[1]) / 6];
    return `M${a} C${c1} ${c2} ${b}`;
  };
  const all = [[PTS[0][0] - 60, PTS[0][1] + 20], ...PTS, [PTS[3][0] + 60, PTS[3][1] - 50]];
  const segs = [0, 1, 2].map(i => seg(all[i + 1], all[i + 2], all[i], all[i + 3]));
  const area = `M${PTS[0]} ` + segs.map(s => s.replace(/^M[^C]+/, '')).join(' ') + ` L${PTS[3][0]},${BASE} L${PTS[0][0]},${BASE} Z`;
  return `<div class="mg" id="mg-${uid}">
    <svg viewBox="0 0 ${W} ${H}">
      <defs><linearGradient id="mgL-${uid}" x1="0" x2="1"><stop offset="0" stop-color="#6C63FF"/><stop offset="1" stop-color="#BBB7FF"/></linearGradient>
      <linearGradient id="mgF-${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6C63FF" stop-opacity=".35"/><stop offset="1" stop-color="#6C63FF" stop-opacity="0"/></linearGradient></defs>
      ${[90, 170, 250, 330].map(y => `<line class="mg-grid" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`).join('')}
      <line x1="0" x2="${W}" y1="${BASE}" y2="${BASE}" stroke="rgba(255,255,255,.12)"/>
      <path class="mg-area" d="${area}" fill="url(#mgF-${uid})"/>
      ${segs.map((d, i) => `<path class="mg-line" data-i="${i}" d="${d}" stroke="url(#mgL-${uid})"/>`).join('')}
      ${PTS.map(([x, y], i) => i ? `<line x1="${x}" x2="${x}" y1="${y + 8}" y2="${BASE}" stroke="rgba(157,150,255,.28)" stroke-dasharray="2 4"/>` : '').join('')}
      ${PTS.map(([x, y], i) => `<g class="mg-dot" data-i="${i}"><circle cx="${x}" cy="${y}" r="${i === 3 ? 9 : 7}" fill="${i === 3 ? '#6C63FF' : '#0F0D25'}" stroke="${i === 0 ? '#8A85B8' : '#BBB7FF'}" stroke-width="2.5"/>${i === 3 ? `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff"/>` : ''}</g>`).join('')}
    </svg>
    ${xl.map((t, i) => `<span class="mg-xl" data-i="${i}" style="left:${PTS[i][0]}px">${t}</span>`).join('')}
    ${cards.map((t, i) => `<div class="mg-card${i === 2 ? ' end' : ''}" data-i="${i}" style="left:${CARDS[i][0]}px;bottom:${CARDS[i][1]}px;width:${CARDS[i][2]}px"><span class="k">${(keys || xl.slice(1))[i].toUpperCase()}</span><p>${t}</p></div>`).join('')}
  </div>`;
}
function playChart(box, T){
  const q = (s, i) => box.querySelector(`${s}[data-i="${i}"]`);
  const lines = [...box.querySelectorAll('.mg-line')];
  lines.forEach(l => { const n = l.getTotalLength(); l.style.transition = 'none'; l.style.strokeDasharray = n; l.style.strokeDashoffset = RM ? 0 : n; });
  if (RM){ box.querySelectorAll('.mg-dot,.mg-card,.mg-area').forEach(n => n.classList.add('show')); q('.mg-xl', 3).classList.add('on'); return; }
  let t = 450;
  later(T, t, () => { q('.mg-dot', 0).classList.add('show'); q('.mg-xl', 0).classList.add('on'); });
  t += 320;
  for (let i = 0; i < 3; i++){
    const at = t;
    later(T, at, () => { const l = lines[i]; l.style.transition = 'stroke-dashoffset .7s cubic-bezier(.45,0,.25,1)'; l.style.strokeDashoffset = 0; });
    later(T, at + 650, () => { q('.mg-dot', i + 1).classList.add('show'); q('.mg-xl', i).classList.remove('on'); q('.mg-xl', i + 1).classList.add('on'); });
    later(T, at + 800, () => q('.mg-card', i).classList.add('show'));
    t += 1250;
  }
  later(T, t, () => box.querySelector('.mg-area').classList.add('show'));
}


/* ---------- the original graphs (outcome + plan), restyled like the milestone graph ---------- */
/* draws an original path (in its own viewBox) at 345px wide with the new line, glow, dots and card labels */
function oldGraph(uid, o){
  const S = 345 / o.vw, W = 345, H = Math.round(o.vh * S);
  const sc = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${(+x).toFixed(1)},${(+y).toFixed(1)}`);
  const px = ([x, y]) => [+(x * S).toFixed(1), +(y * S).toFixed(1)];
  const dots = o.dots.map(d => ({ ...d, p: px(d.at) }));
  return `<div class="mg og" id="mg-${uid}" style="height:${H}px">
    <svg viewBox="0 0 ${o.vw} ${o.vh}">
      <defs><linearGradient id="mgL-${uid}" x1="0" x2="1"><stop offset="0" stop-color="#6C63FF"/><stop offset="1" stop-color="#BBB7FF"/></linearGradient>
      <linearGradient id="mgF-${uid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6C63FF" stop-opacity=".35"/><stop offset="1" stop-color="#6C63FF" stop-opacity="0"/></linearGradient></defs>
      ${o.grid.map(y => `<line class="mg-grid" x1="0" x2="${o.vw}" y1="${y}" y2="${y}"/>`).join('')}
      ${o.axes ? `<g class="og-axis"><line x1="${o.axes.x0}" y1="${o.axes.y0}" x2="${o.axes.x0}" y2="${o.axes.y1}"/><line x1="${o.axes.x0}" y1="${o.axes.y0}" x2="${o.axes.x1}" y2="${o.axes.y0}"/></g>
        <path class="og-arrow" d="M${o.axes.x0} ${o.axes.y1 - 5}l-3.6 6h7.2z"/><path class="og-arrow" d="M${o.axes.x1 + 5} ${o.axes.y0}l-6-3.6v7.2z"/>
        <text class="og-axlab" x="${o.axes.x0 + 10}" y="${o.axes.y1 + 6}">Level</text><text class="og-axlab" x="${o.axes.x1 - 26}" y="${o.axes.y0 + 16}">Time</text>`
        : `<line x1="0" x2="${o.vw}" y1="${o.base}" y2="${o.base}" stroke="rgba(255,255,255,.12)"/>`}
      <path class="mg-area" d="${sc(o.path)} L${o.end[0]},${o.base} L${o.start[0]},${o.base} Z" fill="url(#mgF-${uid})"/>
      <path class="mg-line" data-i="0" d="${sc(o.path)}" stroke="url(#mgL-${uid})"/>
      ${o.dots.map((d, i) => i ? `<line x1="${d.at[0]}" x2="${d.at[0]}" y1="${d.at[1] + 7}" y2="${o.base}" stroke="rgba(157,150,255,.28)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>` : '').join('')}
      ${o.dots.map((d, i) => `<g class="mg-dot" data-i="${i}">${d.end ? `<circle cx="${d.at[0]}" cy="${d.at[1]}" r="15" fill="rgba(108,99,255,.22)"/>` : ''}<circle cx="${d.at[0]}" cy="${d.at[1]}" r="${d.end ? 8 : 6}" fill="${d.end ? '#6C63FF' : '#0F0D25'}" stroke="${i === 0 ? '#8A85B8' : '#BBB7FF'}" stroke-width="2.2"/>${d.check ? `<path d="M${d.at[0] - 3.6} ${d.at[1] + .3}l2.6 2.6 4.8-5" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>` : d.end ? `<circle cx="${d.at[0]}" cy="${d.at[1]}" r="3" fill="#fff"/>` : ''}</g>`).join('')}
    </svg>
    ${o.cards.map((c, i) => `<div class="mg-card og-card${c.end ? ' end' : ''}" data-i="${i}" style="${c.pos}">${c.k ? `<span class="k">${c.k}</span>` : ''}<p>${c.t}</p></div>`).join('')}
    ${o.badge || ''}
  </div>`;
}
function playOld(box, T){
  const line = box.querySelector('.mg-line'), n = line.getTotalLength();
  const dots = [...box.querySelectorAll('.mg-dot')], cards = [...box.querySelectorAll('.og-card')], badge = box.querySelector('.og-badge');
  line.style.transition = 'none'; line.style.strokeDasharray = n; line.style.strokeDashoffset = RM ? 0 : n;
  if (RM){ box.querySelectorAll('.mg-dot,.og-card,.mg-area,.og-badge').forEach(e => e.classList.add('show')); return; }
  later(T, 350, () => { dots[0].classList.add('show'); cards[0]?.classList.add('show'); });
  later(T, 650, () => { line.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(.45,0,.25,1)'; line.style.strokeDashoffset = 0; });
  dots.slice(1).forEach((d, i) => later(T, 650 + 1500 * ((i + 1) / (dots.length - 1)) - 80, () => { d.classList.add('show'); cards[i + 1]?.classList.add('show'); }));
  later(T, 2000, () => box.querySelector('.mg-area').classList.add('show'));
  later(T, 2300, () => badge?.classList.add('show'));
}

/* outcome (ctxout): three dated milestones, per goal (copy from the v2 plan) */
const MILESTONES = {
  school:  ['Introduce yourself in class without pausing', 'Answer your teacher in full sentences', 'Give a 2-minute class presentation'],
  career:  ['Introduce yourself without pausing', "Answer 'Tell me about yourself' in one minute", 'Handle a full interview round'],
  ielts:   ['Answer Part 1 questions without long pauses', 'Speak for 2 full minutes on a Part 2 cue card', 'Take a full speaking mock test'],
  travel:  ['Get through airport and hotel check-in', 'Order food and ask locals for directions', 'Chat comfortably with locals'],
  convo:   ['Talk about your day without pausing', 'Hold a 5-minute conversation', 'Share your opinion clearly in a group'],
};
MILESTONES.other = MILESTONES.convo;
let outT = [];
window.renderOutcome = () => renderOutcome();
function renderOutcome(){
  const sec = $('ctxout'), vis = sec.querySelector('.ctx-visual'); if (!vis) return;
  outT.forEach(clearTimeout); outT = [];
  /* the copy is the original flow's: the base script already filled these for the goal */
  const end = $('outM3')?.textContent || 'Promotion', bv = $('outBadgeV')?.textContent || '', bk = $('outBadgeK')?.textContent || '';
  const html = oldGraph('out', {
    vw: 300, vh: 250, base: 232, grid: [50, 100, 150, 200],
    path: 'M16,197 C60,192 78,168 112,155 C150,139 176,97 214,68 C240,49 262,37 286,29', start: [16, 197], end: [286, 29],
    dots: [{ at: [16, 197] }, { at: [112, 155] }, { at: [286, 29], end: true }],
    cards: [{ t: 'Speak daily', pos: 'left:0;top:244px' }, { t: 'Get corrected', pos: 'left:78px;top:132px' }, { t: end, end: true, pos: 'right:34px;top:8px' }],
    badge: bv ? `<div class="og-badge"><span class="k">With Stimuler</span><b>${bv}</b><em>${bk}</em></div>` : '',
  });
  /* keep the base script's hidden nodes around (it writes into them on every visit) */
  const keep = vis.querySelector('.out-card'); if (keep) keep.style.display = 'none';
  vis.querySelector('.mg')?.remove();
  vis.insertAdjacentHTML('beforeend', html);
  playOld(vis.querySelector('.mg'), outT);
}

/* plan: same look, no box; the content stays the plan's own (today's level to the goal level) */
let planT = [];
const NEXTLV = { Novice: 'Beginner', Beginner: 'Intermediate', Intermediate: 'Upper intermediate', 'Upper intermediate': 'Advanced', Advanced: 'Proficient', Proficient: 'Proficient' };
function renderPlanChart(){
  const tr = $('planTraj'); if (!tr) return;
  planT.forEach(clearTimeout); planT = [];
  tr.closest('.pcard')?.classList.add('pc-bare');
  const cur = typeof curLevelName === 'function' ? curLevelName() : 'Intermediate';
  const goal = typeof goalLevelName === 'function' ? goalLevelName() : 'Advanced';
  tr.innerHTML = oldGraph('plan', {
    vw: 300, vh: 262, base: 232, grid: [70, 120, 170],
    axes: { x0: 32, y0: 232, x1: 288, y1: 30 },
    path: 'M58,208 C96,204 120,188 150,152 C180,116 210,62 252,54', start: [58, 208], end: [252, 54],
    dots: [{ at: [58, 208] }, { at: [252, 54], end: true, check: true }],
    cards: [{ t: cur, pos: 'left:44px;top:186px' }, { t: goal, end: true, pos: 'right:4px;top:6px' }],
  });
  playOld(tr.querySelector('.mg'), planT);
}

/* ---------- 9 · speech level ladder with the "next stop" arrow (Paper 19IU-0) ---------- */
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const RUNG = { A1: 'Novice', A2: 'Beginner', B1: 'Intermediate', B2: 'Advanced', C1: 'Proficient', C2: 'Native' };
const HERE = { A1: '“First words”', A2: '“Short sentences”', B1: '“Everyday talk”', B2: '“Fluent, with polish”', C1: '“Natural, precise”' };
const NEXT = { A2: 'Simple sentences', B1: 'Fewer pauses', B2: 'Quicker replies', C1: 'Natural, precise', C2: 'Effortless' };
let ladT = [];
/* the original meter plays first (untouched); its Continue opens this ladder, whose Continue leads to the word fixes */
const meterView = $('hsMeterView');
if (meterView){
  meterView.insertAdjacentHTML('afterend', `<div class="hs-view" id="hsLadderView" hidden>
    <div class="coach" style="margin-top:26px;align-items:flex-start"><img class="av-img" src="images/sarah_av.webp" alt="Sarah"><p class="hs-say" id="ladSay"></p></div>
    <div class="lad-stage"><div class="lad" id="ladRows"></div><p class="lad-cap">Your current speech level</p></div>
    <div class="fcta"><button class="btn" id="ladNext" style="visibility:hidden">Continue</button></div>
  </div>`);
  $('hsNext1').addEventListener('click', e => {
    e.stopImmediatePropagation();
    meterView.hidden = true; $('hsLadderView').hidden = false; renderLadder();
  }, true);
  $('ladNext').addEventListener('click', () => {
    $('hintscore').classList.add('pron-flat');
    $('hsLadderView').hidden = true;
    if (typeof hsPassageHTML === 'function') $('hsPassage').innerHTML = hsPassageHTML();
    $('hsErrorsView').hidden = false;
  });
}
function resetLadder(){ ladT.forEach(clearTimeout); ladT = []; const v = $('hsLadderView'); if (v) v.hidden = true; }
function renderLadder(){
  ladT.forEach(clearTimeout); ladT = [];
  const self = (typeof answers !== 'undefined' && answers.qlevel) || 'B1';
  const s = Math.max(0, CEFR.indexOf(self)), here = Math.max(0, s - 1), next = Math.min(5, here + 1);
  const rows = $('ladRows');
  rows.innerHTML = CEFR.map((c, i) => `<div class="lad-row" data-i="${i}"><span class="lad-name">${RUNG[c]}</span><span class="lad-rung">${c}</span>
    <span class="lad-ann">${i === here ? `<b>You're here</b><span>${HERE[c] || ''}</span>` : i === next ? `<b>Next stop</b><span>${NEXT[c] || ''}</span>` : ''}</span></div>`).join('')
    + `<svg class="lad-arrow" width="30" height="62" viewBox="0 -2 30 62"><path class="lad-ap" d="M0 60 C 28 60 28 0 3 0"/><path class="head" d="M9 -5 L3 0 L9 5"/></svg>`;
  $('ladSay').textContent = s === 0
    ? 'You placed yourself at A1, and you held your own. The next stop is closer than it looks.'
    : 'You placed yourself at ' + self + '. Under pressure you came in just below it. That gap is the whole game.';
  $('ladNext').style.visibility = 'hidden';
  const R = [...rows.querySelectorAll('.lad-row')], arrow = rows.querySelector('.lad-arrow'), ap = rows.querySelector('.lad-ap');
  requestAnimationFrame(() => {
    /* rows run top (C2) to bottom (A1); the arrow climbs from "here" up to "next" */
    arrow.style.top = (R[next].offsetTop + 17) + 'px';
    const len = ap.getTotalLength();
    ap.style.transition = 'none'; ap.style.strokeDasharray = len; ap.style.strokeDashoffset = RM ? 0 : len; arrow.style.opacity = RM ? 1 : 0;
    let t = 380;
    for (let i = 0; i < here; i++){ later(ladT, t, () => R[i].classList.add('past')); t += 140; }
    later(ladT, t, () => R[here].classList.add('here')); t += 380;
    later(ladT, t, () => R[here].querySelector('.lad-ann').classList.add('show')); t += 550;
    later(ladT, t, () => {
      R[next].classList.add('next'); arrow.style.opacity = 1;
      ap.style.transition = 'stroke-dashoffset .8s cubic-bezier(.65,0,.35,1)'; ap.style.strokeDashoffset = 0;
    });
    later(ladT, t + 820, () => { ap.style.strokeDasharray = '4 5'; });
    later(ladT, t + 700, () => R[next].querySelector('.lad-ann').classList.add('show'));
    later(ladT, t + 1300, () => { $('ladNext').style.visibility = 'visible'; });
  });
}

/* ---------- 10 · plan loader: Sarah inside a progress ring (Paper 19NP-0) ---------- */
const ldSec = $('loader');
if (ldSec){
  ldSec.innerHTML = `<div class="ld2">
    <div class="ld2-av">
      <img src="images/sarah-lean.png" alt="Sarah">
      <svg class="ld2-ring" viewBox="0 0 172 172"><defs><linearGradient id="ld2G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B3ADFF"/><stop offset="1" stop-color="#6C63FF"/></linearGradient></defs>
        <circle class="trk" cx="86" cy="86" r="85"/><circle class="arc" id="ld2Arc" cx="86" cy="86" r="85" pathLength="100"/></svg>
      <span class="ld2-pct" id="ldPct">0%</span>
    </div>
    <h2 class="ld2-h" id="loaderHead">Personalising your plan..</h2>
    <p class="ld2-sub">Takes about 5 seconds, yep we're that fast!</p>
    <div class="ld2-card" id="loaderChecks"></div>
    <div class="ld2-cta"><button class="btn" id="ld2Go" disabled>Continue</button></div>
  </div>`;
  $('ld2Go').addEventListener('click', () => go('plan'));
}
let ld2T = [], ld2Raf = 0;
window.runLoader = function(){
  ld2T.forEach(clearTimeout); ld2T = []; cancelAnimationFrame(ld2Raf);
  try { loadTimers.forEach(clearTimeout); clearInterval(ldTestiT); cancelAnimationFrame(ldRaf); } catch(_){}
  const A = (typeof answers !== 'undefined') ? answers : {};
  const items = ['Analyzing your speech sample', `Building "${A.jtbdLabel || 'your goal'}" scenarios`, `Calibrating your ${A.minutes || 15} min a day pace`, 'Setting your 6 month target'];
  const box = $('loaderChecks');
  box.innerHTML = items.map(t => `<div class="ld2-step"><span class="ld2-ic"><svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5 6.5 12 13 4.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="ld2-t">${t}</span></div>`).join('');
  const steps = [...box.children], go2 = $('ld2Go'), arc = $('ld2Arc'), pct = $('ldPct');
  go2.disabled = true; go2.classList.remove('ready');
  const DUR = RM ? 600 : 5200;
  steps.forEach((st, i) => {
    later(ld2T, DUR * (i / steps.length) + 60, () => st.classList.add('on'));
    later(ld2T, DUR * ((i + 1) / steps.length) - 120, () => { st.classList.remove('on'); st.classList.add('done'); });
  });
  const t0 = performance.now();
  const tick = now => {
    const k = Math.min(1, (now - t0) / DUR), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    arc.style.strokeDashoffset = 100 * (1 - e);
    pct.textContent = Math.round(e * 100) + '%';
    if (k < 1) ld2Raf = requestAnimationFrame(tick);
    else { go2.disabled = false; go2.classList.add('ready'); $('loader').classList.add('done'); }
  };
  $('loader').classList.remove('done');
  arc.style.strokeDashoffset = 100;
  ld2Raf = requestAnimationFrame(tick);
};

/* ---------- analysing: the chip orbit (from sign-up B) around the logo ---------- */
const ANA_CHIPS = [
  { p: 0, at: 'tl', r: -4, ic: 'chat',   is: [-9, -9, 52], h: 'Pronunciation', s: 'Checking each sound' },
  { p: 0, at: 'br', r: 3,  ic: 'bars',   is: [-9, -9, 52], h: 'Fluency',       s: 'Pace and pauses' },
  { p: 1, at: 'tr', r: 4,  ic: 'book',   is: [-9, -9, 52], h: 'Grammar',       s: 'Sentence by sentence' },
  { p: 1, at: 'bl', r: -3, ic: 'target', is: [-9, -9, 52], h: 'Vocabulary',    s: 'Words you reached for' },
  { p: 2, at: 'tl', r: -3, ic: 'call',   is: [-9, -9, 52], h: 'Clarity',       s: 'How easy you are to follow' },
  { p: 2, at: 'br', r: 4,  ic: 'medal',  is: [-6, -5, 46], h: 'Your level',    s: 'Placing you on the ladder' },
];
const ANA_C = { x: 196.5, y: 165 }, ANA_SPOT = { tl: [116, 66], br: [281, 270], tr: [279, 66], bl: [114, 270] };
const star = document.querySelector('#analysing .ana-star');
if (star && window.XH && XH.chipsHTML){
  const mark = window.ST_BRAND ? ST_BRAND.mark() : '';
  star.outerHTML = `<div class="ana-orbit"><div class="xh xh-b">
    <svg class="xh-rings" viewBox="0 0 393 330"><circle cx="196.5" cy="165" r="122" stroke-opacity=".06"/><circle cx="196.5" cy="165" r="78" stroke-opacity=".09"/></svg>
    <div class="ao-mark">${mark}</div>
    ${XH.chipsHTML(ANA_CHIPS)}
  </div></div>`;
}
let anaOn = false;
function startAnaOrbit(){
  const h = document.querySelector('#analysing .ana-orbit .xh'); if (!h || !window.XH) return;
  h.getAnimations().forEach(a => a.cancel()); h.style.opacity = 1;
  h.querySelectorAll('.xh-chip').forEach(c => { c.style.opacity = 0; });
  anaOn = true;
  requestAnimationFrame(() => XH.orbit(h, { chips: ANA_CHIPS, spot: ANA_SPOT, c: ANA_C }));
}
function stopAnaOrbit(){ if (anaOn && window.XH){ XH.stop(document.querySelector('#analysing .ana-orbit')); anaOn = false; } }

/* ---------- science screen: the arrow runs from the "now" level to the goal level ---------- */
function fitSciArrow(){
  const plot = document.querySelector('#ctxsci .lvl-plot'); if (!plot) return;
  const from = $('lvlFrom'), to = $('lvlTo'), svg = plot.querySelector('.lvl-arc');
  const fromLv = (typeof answers !== 'undefined' && answers.qlevel) || 'B1';
  /* at the ceiling (C2) the "now" bar sits lower on purpose: practice makes it every time, not just on a good day */
  if (fromLv === 'C2'){ const bn = $('barNow'); if (bn) bn.style.height = (parseFloat($('barGoal').style.height) - 64) + 'px'; }
  requestAnimationFrame(() => setTimeout(() => {
    const P = plot.getBoundingClientRect(), s = (P.width / plot.offsetWidth) || 1;
    const r = n => { const b = n.getBoundingClientRect(); return { x: (b.left - P.left) / s, y: (b.top - P.top) / s, w: b.width / s, h: b.height / s }; };
    const a = r(from), b = r(to), W = plot.offsetWidth, H = plot.offsetHeight;
    const sx = a.x + a.w / 2, sy = a.y - 6, ex = b.x + b.w / 2, ey = b.y - 8;
    const top = Math.min(sy, ey) - 52;
    const c1 = [sx + 20, top], c2 = [ex - 6, top - 6];
    /* the head follows the curve's last tangent so it points into the goal label */
    const ang = Math.atan2(ey - c2[1], ex - c2[0]), L = 12, Wd = 6.5;
    const bx = ex - Math.cos(ang) * L, by = ey - Math.sin(ang) * L, nx = -Math.sin(ang) * Wd, ny = Math.cos(ang) * Wd;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = H + 'px'; svg.style.overflow = 'visible';
    svg.querySelector('.la-path').setAttribute('d', `M${sx},${sy} C${c1} ${c2} ${bx.toFixed(1)},${by.toFixed(1)}`);
    svg.querySelector('.la-head').setAttribute('d', `M${ex.toFixed(1)},${ey.toFixed(1)} L${(bx + nx).toFixed(1)},${(by + ny).toFixed(1)} L${(bx - nx).toFixed(1)},${(by - ny).toFixed(1)} Z`);
  }, 60));
}

/* ---------- router hook ---------- */
const prevGo = go;
go = function(id){
  prevGo(id);
  const sec = $(id); if (!sec) return;
  if (sec.classList.contains('qa')) paintHeader(sec);
  if (id === 'ctxout') renderOutcome();
  if (id === 'plan') renderPlanChart();
  if (id === 'hintscore') resetLadder();
  if (id === 'ctxsci') fitSciArrow();
  if (id === 'analysing') startAnaOrbit(); else stopAnaOrbit();
};
/* a deep link may already be showing a screen */
const cur = document.querySelector('.screen.is-active');
if (cur){
  if (cur.classList.contains('qa')) paintHeader(cur);
  if (cur.id === 'ctxout') renderOutcome();
  if (cur.id === 'plan') renderPlanChart();
  if (cur.id === 'hintscore') resetLadder();
  if (cur.id === 'ctxsci') fitSciArrow();
  if (cur.id === 'analysing') startAnaOrbit();
  if (cur.id === 'loader') runLoader();
  if (cur.id === 'ack'){ try { clearTimeout(ackConfT); } catch(_){} celebrate(); }
}
})();
