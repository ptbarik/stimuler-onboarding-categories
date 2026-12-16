/* Stimuler · Flow A explorations — shared engine.
   A variant page calls Proto({ id, name, ref, refUrl, about, s2: html, setup(api), enter(k, pk, api), heroFrom(api) }). */
(() => {
  const PHOTOS = {
    'phone-laugh': '50% 20%', 'nurse-call': '50% 28%', 'desk-call': '60% 30%', 'sofa-call': '46% 30%', 'senior-call': '50% 18%',
    'coffee-call': '62% 30%', 'cafe-laugh': '50% 24%', 'lounge-call': '42% 26%', 'street-call': '50% 14%', 'presenting': '40% 30%',
    'interview': '50% 35%', 'friends': '50% 35%', 'team': '50% 35%', 'conversation': '60% 35%', 'shop-call': '50% 16%', 'office-call': '30% 28%', 'coffee-friends': '50% 30%',
  };
  const VARIANTS = [];
  // S3 is a full-bleed photo; its top melts into the headline area
  const HERO_RECT = { left: 0, top: 240, width: 393, height: 612, radius: 0 }, HERO_IMG = 'desk-full';
  // how long each story screen holds before moving on by itself (ms)
  // each screen moves on about a second after its last line has landed
  // ---- two orders of the same four beats (A/B) ----
  const SCN = { bubbles: 'sc2', loud: 'sc3', fix: 'sc5', onthego: 'sc6' };
  // only flow B ("People first"); the bike screen is gone, so the story opens on real learners right after sign-up
  const FLOWS = {
    b: {
      key: 'b', label: 'B · People first', order: ['bubbles', 'loud', 'onthego', 'fix'], lit: 'practice',
      copy: {
        bubbles: ['Confident English speakers have <em>one thing</em> in common.', 'And it isn\'t more grammar.'],
        loud: ['They practise <em>out loud.</em>', 'A little, every day, with Sarah.'],
        onthego: ['Anywhere, <em>any time.</em>', 'Even a few minutes on the train counts.'],
        fix: ['With Stimuler, know<br>exactly <em>what to fix.</em>', 'Sarah scores every answer on four skills.'],
      },
      intent: 'Lead with people, straight after sign-up: confident speakers share one habit, they practise out loud with Sarah, and they do it anywhere, in the gaps of a normal day. Then what Sarah gives back: a report that shows exactly what to fix. Answers the "no time" objection before it can come up.',
      steps: [['Real learners', 'People like our users share one habit, and it isn\'t grammar. A small mystery.'],
        ['Out loud', 'The reveal: they speak, every day, mid-call with Sarah.'],
        ['On the go', 'Anywhere, any time: a learner practising on the train. Answers "I don\'t have time".'],
        ['What to fix', 'What Sarah gives back: the report, 72 overall, scored on four skills.']],
    },
  };
  const flow = FLOWS.b;
  const CATD = (window.STORY || {})[new URLSearchParams(location.search).get('cat')];
  if (CATD) flow.copy = CATD.copy;
  const DUR = flow.order.map(n => n === 'bubbles' ? 6000 : 4000);
  const N = flow.order.length, END = N + 1;
  
  window.Proto = function (v) {
    const embed = new URLSearchParams(location.search).has('embed');
    if (embed) document.body.classList.add('embed');
    const status = `<div class="status"><span>9:41</span><svg width="68" height="12" viewBox="0 0 68 12" fill="#F5F4FA"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/><rect x="40" y="0.5" width="24" height="11" rx="3.5" fill="none" stroke="#F5F4FA" stroke-opacity=".5"/><rect x="42" y="2.5" width="20" height="7" rx="2"/><rect x="65.5" y="4" width="1.5" height="4" rx=".75" opacity=".5"/></svg></div>`;

    document.body.innerHTML = `
<aside class="panel">
  <div class="eyebrow">Stimuler · Indo &amp; LATAM · Flow B · People first</div>
  <h2>${v.name}</h2>
  <p class="lead">${flow.intent}</p>
  <figure class="quote"><figcaption>A new learner should leave thinking</figcaption><blockquote>${v.quote}</blockquote></figure>
  <div class="sect"><span>The flow</span><span>tap a step to jump · auto-plays</span></div>
  <div class="steps" id="steps"></div>
  <div class="foot"><button class="restart" id="restart">↺ Restart</button><a href="${v.refUrl}" target="_blank">Motion ref: ${v.ref}</a><details><summary>Photo credits</summary><div id="credits"></div></details></div>
</aside>
<div class="phone" id="phone">
  <section class="layer signup" id="signup"><div class="hot" style="top:497px" data-next></div><div class="hot" style="top:573px" data-next></div><div class="hot" style="top:647px" data-next></div></section>
  <section class="layer story hidden" id="story">
    <div class="stars" id="stars"></div>
    ${status}
    <div class="progress" id="progress"></div>
    <div class="copy">${flow.order.map(n => `<div class="slide"><div class="h">${flow.copy[n][0]}</div><div class="sub">${flow.copy[n][1]}</div></div>`).join('')}</div>

    <div class="scene" id="sc2">${v.s2}</div>
    <div id="heroDot"></div><div id="hero"></div>
    <div class="scene" id="sc3">
      <div class="spk el" style="--d:.7s"><i style="background-image:url(img/ov/desk-face.jpg)"></i><div><b>Real learner</b><span>Practising with Sarah</span></div></div>
      <div class="capx" id="cap3"></div>
    </div>
    <div class="scene" id="sc6">
      <div class="pcard el" style="--d:0s;background-image:url(img/ov/commute.jpg)"></div>
      <div class="note" id="note6"><i class="nav" style="background-image:url(img/sarah.png)"></i><div><div class="nh"><b>Sarah</b><span>now</span></div><div class="nt">${(CATD && CATD.note) || "Got a few minutes? Let's practise one sentence."}</div></div></div>
      <div class="spk el" style="--d:.5s"><i style="background-image:url(img/ov/commute-face.jpg)"></i><div><b>Real learner</b><span>On the train to work</span></div></div>
      <div class="capx" id="cap6"></div>
    </div>
    <div class="scene" id="sc5">
      <div class="el device" style="--d:.05s"><i class="btn b1"></i><i class="btn b2"></i><i class="btn b3"></i><i class="btn b4"></i><div class="frame"><div class="screen"><div class="rep">
        <div class="rsb"><span>9:41</span><svg width="82" height="22" viewBox="0 0 82 22" fill="#FFFFFF"><path d="M3.7 13H2.5a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1V14a1 1 0 0 0-1-1m5.2-2.5H7.7a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1M14.1 8h-1.2a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1m5.2-2.5h-1.2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1v-10a1 1 0 0 0-1-1"/><path fill-rule="evenodd" d="M36.57 7.8c2.49 0 4.88.92 6.68 2.58.14.13.36.12.49 0l1.3-1.27a.34.34 0 0 0 0-.5 12.55 12.55 0 0 0-16.930 0 .34.34 0 0 0 0 .5l1.3 1.26c.13.13.34.14.48 0a10 10 0 0 1 6.68-2.57m0 4.22a5.4 5.4 0 0 1 3.670 1.440c.14.13.35.13.48 0l1.3-1.33a.37.37 0 0 0-.01-.52 7.9 7.9 0 0 0-10.88 0 .37.37 0 0 0 0 .52l1.29 1.32c.13.14.34.14.48 0 1-.92 2.31-1.43 3.67-1.43m2.52 2.8q0 .15-.1.28l-2.18 2.45a.3.3 0 0 1-.24.11.3.3 0 0 1-.24-.1l-2.18-2.46a.43.43 0 0 1 .01-.56 3.44 3.44 0 0 1 4.82 0 .4.4 0 0 1 .11.28"/><rect x="53.5" y="5.5" width="23" height="12" rx="3.8" fill="none" stroke="#FFFFFF" stroke-opacity=".35"/><rect x="55" y="7" width="20" height="9" rx="2.4"/><path d="M78 9.5v4.08a2.2 2.2 0 0 0 1.33-2.04A2.2 2.2 0 0 0 78 9.5" opacity=".35"/></svg></div><i class="island"></i>
        <div class="rnav"><i><svg width="18" height="18" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#F5F4FA" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i><b>See your report</b><i class="sp"></i></div>
        <div class="rbody">
          <div class="rscore"><div class="rbig"><svg width="140" height="140" viewBox="0 0 140 140"><circle cx="70" cy="70" r="65" fill="none" stroke="#FFFFFF14" stroke-width="10"/><circle class="arc" cx="70" cy="70" r="65" transform="rotate(-90 70 70)" fill="none" stroke="#3FB89F" stroke-width="10" stroke-linecap="round" stroke-dasharray="408.4" style="--off:114.4"/></svg><b id="score5" data-to="72">72</b></div><span>OVERALL</span></div>
          <div class="rnote"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 8v5M12 16.5h.01" fill="none" stroke="#A29EB8" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="9" fill="none" stroke="#A29EB8" stroke-width="1.8"/></svg><span>2 of 12 turns couldn’t be scored</span><b>Retry</b></div>
          <div class="rcard"><div class="rrow" style="--d:1.05s"><div class="rr"><svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="#FFFFFF14" stroke-width="4"/><circle class="arc" cx="24" cy="24" r="22" transform="rotate(-90 24 24)" fill="none" stroke="#3FB89F" stroke-width="4" stroke-linecap="round" stroke-dasharray="138.2" style="--off:33.2"/></svg><b>76</b></div><div class="rt"><b>Grammar</b><span>3 fixes to review</span></div><svg width="16" height="16" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" fill="none" stroke="#615C78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="rrow" style="--d:1.17s"><div class="rr"><svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="#FFFFFF14" stroke-width="4"/><circle class="arc" cx="24" cy="24" r="22" transform="rotate(-90 24 24)" fill="none" stroke="#5B9BF0" stroke-width="4" stroke-linecap="round" stroke-dasharray="138.2" style="--off:49.8"/></svg><b>64</b></div><div class="rt"><b>Vocabulary</b><span>4 stronger words to try</span></div><svg width="16" height="16" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" fill="none" stroke="#615C78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="rrow" style="--d:1.29s"><div class="rr"><svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="#FFFFFF14" stroke-width="4"/><circle class="arc" cx="24" cy="24" r="22" transform="rotate(-90 24 24)" fill="none" stroke="#3FB89F" stroke-width="4" stroke-linecap="round" stroke-dasharray="138.2" style="--off:30.4"/></svg><b>78</b></div><div class="rt"><b>Pronunciation</b><span>2 sounds to work on</span></div><svg width="16" height="16" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" fill="none" stroke="#615C78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="rrow" style="--d:1.41s"><div class="rr"><svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="#FFFFFF14" stroke-width="4"/><circle class="arc" cx="24" cy="24" r="22" transform="rotate(-90 24 24)" fill="none" stroke="#5B9BF0" stroke-width="4" stroke-linecap="round" stroke-dasharray="138.2" style="--off:58.0"/></svg><b>58</b></div><div class="rt"><b>Fluency</b><span>A few long pauses</span></div><svg width="16" height="16" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" fill="none" stroke="#615C78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
        </div>
        <div class="rcta">Practise your mistakes</div>
      </div></div></div></div>
      <div class="gchip" style="left:20px;top:316px;--d:.7s"><i>◎</i>Pronunciation</div>
      <div class="gchip" style="left:238px;top:380px;--d:.85s"><i>≋</i>Fluency</div>
      <div class="gchip" style="left:34px;top:500px;--d:1s"><i>{ }</i>Grammar</div>
      <div class="gchip" style="left:239px;top:580px;--d:1.15s"><i>Aa</i>Vocabulary</div>
    </div>
    <div class="fade-bottom"></div>
    <button class="cta" id="cta">Continue</button>
    <div class="home"></div>
  </section>
  <section class="layer next9 hidden" id="next9"><div class="toast">Today's flow continues · #9 <button id="again">Replay</button></div></section>
</div>`;

    const $ = id => document.getElementById(id);
    const phone = $('phone'), signup = $('signup'), story = $('story'), next9 = $('next9'), hero = $('hero');
    const prog = $('progress'); for (let i = 0; i < N; i++) prog.insertAdjacentHTML('beforeend', '<i><b></b></i>');
    const slides = [...document.querySelectorAll('.copy .slide')];
    const scenes = flow.order.map(n => $(SCN[n]));
    [[60,96],[330,120],[300,230],[40,236],[350,720],[210,98]].forEach(([x,y]) => { const s = document.createElement('span'); s.style.left = x+'px'; s.style.top = y+'px'; $('stars').appendChild(s); });
    fetch('img/ov/CREDITS.tsv').then(r => r.text()).then(t => {
      $('credits').innerHTML = t.trim().split('\n').slice(1).map(l => { const [, title, by, lic, src] = l.split('\t'); return `<div>“${title}” · ${by} · <a href="${src}" target="_blank">${lic}</a></div>`; }).join('');
    }).catch(() => {});
    [...Object.keys(PHOTOS), HERO_IMG].forEach(n => { const im = new Image(); im.src = `img/ov/${n}.jpg`; });

    let timers = [];
    const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
    // scale the phone down so the whole screen always fits the window
    const fit = { s: 1 };
    function fitPhone() {
      if (matchMedia('(max-width:760px)').matches) { fit.s = 1; phone.style.transform = ''; phone.style.margin = ''; return; }
      const pad = embed ? 0 : 48, s = Math.min(1, (innerHeight - pad) / (852 + (embed ? 0 : 24)));
      fit.s = s; phone.style.transform = s < 1 ? `scale(${s})` : ''; phone.style.margin = s < 1 ? `${-(1 - s) * 852 / 2}px ${-(1 - s) * 393 / 2}px` : '';
    }
    addEventListener('resize', fitPhone); fitPhone();
    const api = {
      $, later, phone, PHOTOS,
      photo: n => `background-image:url(img/ov/${n}.jpg);background-position:${PHOTOS[n] || '50% 30%'}`,
      rectOf(el) { const p = phone.getBoundingClientRect(), r = el.getBoundingClientRect(), s = fit.s; return { left: (r.left - p.left) / s, top: (r.top - p.top) / s, width: r.width / s, height: r.height / s }; },
      go: n => go(n), get step() { return step; },
    };
    v.setup && v.setup(api);

    const stepsEl = $('steps');
    [['#1', 'Sign-up', 'Today\'s screen, unchanged. Any sign-in option starts the story.'], ...flow.steps.map((s, i) => ['S' + (i + 1), ...s]), ['#9', 'Today\'s flow', 'Setup continues unchanged.']].forEach(([tag, title, line], i) => {
      const b = document.createElement('button');
      const secs = i >= 1 && i <= N ? (DUR[i - 1] / 1000).toFixed(1) + 's' : (i === 0 ? 'tap' : 'next');
      b.innerHTML = `<span class="tag">${tag}</span><span class="txt"><b>${title}</b><i>${line}</i></span><span class="dur">${secs}</span><span class="bar"></span>`;
      if (i >= 1 && i <= N) b.style.setProperty('--dur', DUR[i - 1] + 'ms');
      b.onclick = () => go(i); stepsEl.appendChild(b);
    });

    function heroBg(r) {
      if (r.width >= 300) return { backgroundSize: '393px 682px', backgroundPosition: '0px 0px' };
      const W = r.width * 1.885, H = W * 1.735;              // face sits at 60% / 16% of the photo
      return { backgroundSize: `${W}px ${H}px`, backgroundPosition: `${r.width / 2 - .6 * W}px ${r.height / 2 - .158 * H}px` };
    }
    // S3: a portal into a photo card. The centre bubble (already framed like the photo) lifts onto her face,
    // then its circle opens out into the card's rounded rectangle. The photo is larger than the card,
    // so the opening never meets an edge of the image.
    const IMG_TOP = 200, FACE = [217, IMG_TOP + 108], OPEN = 'cubic-bezier(.65,0,.25,1)', dot = $('heroDot');
    const CARD = { l: 24, t: 206, r: 24, b: 106, radius: 28 };   // ends 16px above Continue
    const cardClip = `inset(${CARD.t}px ${CARD.r}px ${CARD.b}px ${CARD.l}px round ${CARD.radius}px)`;
    function heroIn(pk) {
      const src = flow.order[pk] === 'bubbles' && v.heroFrom ? v.heroFrom(api) : null;
      hero.classList.remove('away', 'reveal', 'open', 'fly'); hero.classList.add('show', 'bleed');
      Object.assign(hero.style, { left: '0px', top: '0px', width: '393px', height: '852px', borderRadius: '0px', boxShadow: 'none', transition: 'none',
        backgroundImage: `url(img/ov/${HERO_IMG}.jpg)`, backgroundSize: '393px 622px', backgroundPosition: `0px ${IMG_TOP}px`, transformOrigin: `${FACE[0]}px ${FACE[1]}px` });
      Object.assign(dot.style, { transition: 'none', opacity: 0 });
      if (src) {
        const s0 = src.width / 122 * .62, cx = src.left + src.width / 2, cy = src.top + src.height / 2, r = src.width / 2 / s0;
        Object.assign(hero.style, { opacity: 1, transform: `translate(${cx - FACE[0]}px, ${cy - FACE[1]}px) scale(${s0})`,
          clipPath: `inset(${FACE[1] - r}px ${393 - FACE[0] - r}px ${852 - FACE[1] - r}px ${FACE[0] - r}px round ${r}px)` });
        void hero.offsetWidth;
        requestAnimationFrame(() => { hero.style.transition = `transform .62s ${OPEN}`; hero.style.transform = 'none'; });
        later(() => { hero.style.transition = `clip-path 1s cubic-bezier(.5,0,.2,1)`; hero.style.clipPath = cardClip; }, 260);
        later(() => { dot.style.transition = 'opacity .6s var(--ease)'; dot.style.opacity = 1; }, 900);
      } else {
        Object.assign(hero.style, { opacity: 0, transform: 'translateY(24px) scale(.98)', clipPath: cardClip }); void hero.offsetWidth;
        requestAnimationFrame(() => {
          hero.style.transition = 'opacity .8s var(--ease), transform 1s var(--spring)'; hero.style.opacity = 1; hero.style.transform = 'none';
          dot.style.transition = 'opacity .8s var(--ease) .3s'; dot.style.opacity = 1;
        });
      }
    }
    function heroOut() { hero.classList.remove('reveal', 'open', 'fly'); dot.style.transition = 'opacity .3s'; dot.style.opacity = 0; if (hero.classList.contains('show')) { hero.style.transition = 'opacity .4s var(--ease)'; hero.style.opacity = 0; } hero.style.transform = ''; if (hero.classList.contains('show')) { hero.classList.add('away'); later(() => hero.classList.remove('show', 'away'), 500); } }

    const WV = [30,55,40,75,60,90,50,70,85,45,65,95,55,40,70,80,50,35,60,45,30];
    // caption types in word by word; the key phrase is underlined in gold; then Sarah's note drops in
    function typeCap(id, text, hl, start, noteId, noteAt) {
      const el = $(id), words = text.split(' '), hw = hl.split(' '), hs = text.split(' ').findIndex((w, i) => words.slice(i, i + hw.length).join(' ') === hl);
      el.innerHTML = '';
      words.forEach((w, i) => later(() => {
        el.innerHTML = words.slice(0, i + 1).map((x, j) => j >= hs && j < hs + hw.length ? `<u>${x}</u>` : x).join(' ').replace(/<\/u> <u>/g, ' ');
      }, start + i * 120));
      if (noteId) { $(noteId).classList.remove('in'); later(() => $(noteId).classList.add('in'), noteAt); }
    }
    function countUp(id, start, ms) {
      const el = $(id), to = +el.dataset.to; el.textContent = '0';
      later(() => { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * e); if (p < 1 && step && flow.order[step - 1] === 'fix') requestAnimationFrame(f); else el.textContent = to; }; requestAnimationFrame(f); }, start);
    }
    let step = 0;
    function render(prev) {
      signup.classList.toggle('hidden', step !== 0);
      story.classList.toggle('hidden', step < 1 || step > N);
      next9.classList.toggle('hidden', step !== END);
      timers.forEach(clearTimeout); timers = [];
      const k = (step >= 1 && step <= N) ? step - 1 : -1, pk = (prev >= 1 && prev <= N) ? prev - 1 : -1;
      if (k >= 0) {
        slides.forEach((s, i) => { s.classList.remove('on', 'out'); if (i === pk && pk !== k) s.classList.add('out'); });
        later(() => slides[k].classList.add('on'), pk >= 0 ? 260 : 120);
        [...prog.children].forEach((b, i) => { b.classList.remove('run'); b.classList.toggle('done', i < k); });
        void prog.offsetWidth;
        prog.children[k].style.setProperty('--dur', DUR[k] + 'ms'); prog.children[k].classList.add('run');
        later(() => go(step + 1), DUR[k]);
        scenes.forEach((sc, i) => { if (i !== k && i !== pk) sc.classList.remove('on', 'out'); });
        if (pk >= 0 && pk !== k) { scenes[pk].classList.remove('on'); scenes[pk].classList.add('out'); later(() => scenes[pk].classList.remove('out'), 900); }
        const enterDelay = pk >= 0 ? 160 : 40;
        later(() => { scenes[k].classList.remove('out'); void scenes[k].offsetWidth; scenes[k].classList.add('on'); }, enterDelay);
        if (flow.order[k] === 'loud') { heroIn(pk); typeCap('cap3', 'I used to freeze on calls. Now I just start talking.', 'start talking.', 1000); } else heroOut();
        if (flow.order[k] === 'fix') countUp('score5', 500, 1100);
        if (flow.order[k] === 'onthego') typeCap('cap6', 'I practise with Sarah on my way to work.', 'on my way to work.', 700, 'note6', 2100);
      } else { scenes.forEach(sc => sc.classList.remove('on', 'out')); heroOut(); }
      v.enter && v.enter(flow.order[k] || null, flow.order[pk] || null, api);
      [...stepsEl.children].forEach((b, i) => b.classList.toggle('on', i === step));
    }
    const tell = (m) => { try { parent.postMessage(m, '*'); } catch (e) {} };
    function go(n) {
      const prev = step, t = Math.max(0, Math.min(END, n));
      if (embed && t === END) { timers.forEach(clearTimeout); tell({ type: 'story-done' }); return; }
      if (embed && t === 0) { tell({ type: 'story-back' }); return; }
      step = t; if (step !== prev) render(prev);
      if (embed) tell({ type: 'story-step', n: step });
    }
    document.querySelectorAll('[data-next]').forEach(h => h.onclick = () => go(1));
    $('cta').onclick = () => go(step + 1);
    $('again').onclick = () => go(0); $('restart').onclick = () => go(0);
    document.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === ' ') go(step + 1); if (e.key === 'ArrowLeft') go(step - 1); });
    let x0 = null, y0 = null;
    phone.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    phone.addEventListener('pointerup', e => {
      if (x0 === null || e.target.closest('.cta, .hot')) { x0 = y0 = null; return; } const dx = e.clientX - x0, dy = e.clientY - y0; x0 = y0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(step + (dx < 0 ? 1 : -1));
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && step >= 1 && step <= N) { const p = phone.getBoundingClientRect(); go(step + (e.clientX - p.left < p.width * .3 ? -1 : 1)); }
      else if (v.swipeUp && dy < -60 && step === 2) go(3);
    });
    const hh = parseInt(location.hash.slice(1), 10); if (!isNaN(hh)) step = Math.max(0, Math.min(END, hh));
    if (embed && (isNaN(hh) || hh < 1)) step = 1;
    if (embed) setTimeout(() => tell({ type: 'story-step', n: step }), 0);
    render(-1);
  };
})();
