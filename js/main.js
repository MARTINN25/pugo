/* PUGO — one night shift. Story-driven NFT landing (vanilla, works from disk).
   The wallet and the mint are a demo: nothing leaves the browser. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const instant = reduce || /[?&]instant/.test(location.search);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = matchMedia('(max-width: 760px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = t => t * t * (3 - 2 * t);
  const wait = ms => new Promise(r => setTimeout(r, instant ? 0 : ms));
  const pad2 = n => String(n).padStart(2, '0');

  addEventListener('pointerdown', e => { if (e.target.closest('input, textarea')) return; const s = getSelection(); if (s && !s.isCollapsed) s.removeAllRanges(); });

  /* ---------- the eight lives ---------- */
  const LIVES = [
    { id: 'king', name: 'The King', rar: 'Epic', ed: 120, quote: 'heavy is the head.', d: 'Born to rule a kingdom of one sofa. Still waiting for the coronation.', t: [['Crown', 'Too big'], ['Robe', 'Ermine'], ['Mood', 'Bored'], ['Edition', '120']] },
    { id: 'knight', name: 'The Knight', rar: 'Rare', ed: 150, quote: 'the scar is from a sandwich.', d: 'Swore to protect the realm. The realm is mostly the kitchen floor.', t: [['Armour', 'Dented'], ['Helmet', 'Under arm'], ['Mood', 'Stoic'], ['Edition', '150']] },
    { id: 'astronaut', name: 'The Astronaut', rar: 'Epic', ed: 110, quote: 'mars is quiet. finally.', d: 'The rocket from the bedroom wall, finally real. Nobody up here says "who’s a good boy".', t: [['Suit', 'Dusty cream'], ['Glasses', 'Thick'], ['Mood', 'Lonely'], ['Edition', '110']] },
    { id: 'rockstar', name: 'The Rockstar', rar: 'Rare', ed: 150, quote: 'one more encore. then a nap.', d: 'The crayon guitar grew up. The fans scream. He still hates loud noises.', t: [['Jacket', 'Studded'], ['Shades', 'Red round'], ['Mood', 'Unbothered'], ['Edition', '150']] },
    { id: 'chef', name: 'The Chef', rar: 'Common', ed: 160, quote: 'everything tastes like ambition.', d: 'Three stars, zero treats allowed in his own kitchen. Irony noted.', t: [['Hat', 'Toque'], ['Glasses', 'Black frame'], ['Mood', 'Focused'], ['Edition', '160']] },
    { id: 'detective', name: 'The Detective', rar: 'Rare', ed: 150, quote: 'who took the last treat?', d: 'Solved every case except why he ended up delivering noodles.', t: [['Coat', 'Trench'], ['Hat', 'Fedora'], ['Mood', 'Suspicious'], ['Edition', '150']] },
    { id: 'pirate', name: 'The Pirate', rar: 'Common', ed: 159, quote: 'the sea never called him cute.', d: 'Sails toward anywhere that isn’t a dog show. One eye on the horizon.', t: [['Hat', 'Tricorn'], ['Patch', 'Left eye'], ['Mood', 'Restless'], ['Edition', '159']] },
    { id: 'courier', name: 'The Real One', rar: '1 of 1', ed: 1, quote: 'forty deliveries. zero tips.', d: 'The life he actually has. Wet cap, half-working headset, still showing up. The only portrait that’s true.', t: [['Cap', 'Soaked'], ['Headset', 'Half works'], ['Mood', 'Tired'], ['Edition', '1 of 1']] }
  ];
  const BY_ID = Object.fromEntries(LIVES.map(l => [l.id, l]));
  const img = id => `assets/img/${id}.webp`;

  /* ---------- load-in ---------- */
  $$('.hero-word span').forEach((s, i) => s.style.setProperty('--i', i));
  const heroImg = $('#hero-img');
  const go = () => root.classList.add('loaded');
  Promise.all([document.fonts ? document.fonts.ready : 0, heroImg.complete ? 0 : new Promise(r => { heroImg.onload = heroImg.onerror = r; })]).then(() => setTimeout(go, 60));
  setTimeout(go, 1800);

  /* ---------- nav ---------- */
  const nav = $('#nav'), prog = $('#progress'), links = $$('.nav-links a');
  const secs = ['story', 'dreams', 'order', 'shifts', 'support'].map(id => document.getElementById(id));
  const onScroll = () => {
    const p = clamp(scrollY / (document.documentElement.scrollHeight - innerHeight));
    prog.style.transform = `scaleX(${p.toFixed(4)})`;
    nav.classList.toggle('is-solid', scrollY > 40);
    root.style.setProperty('--dawn', (Math.pow(clamp((p - .5) / .5), 1.6) * .85).toFixed(3)); // night slowly turns to dawn
    let on = null;
    secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * .45 && r.bottom > innerHeight * .45) on = s.id; });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + on));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const mBtn = $('.menu-btn'), sheet = $('#sheet');
  const setSheet = open => { sheet.hidden = !open; mBtn.setAttribute('aria-expanded', String(open)); root.style.overflow = open ? 'hidden' : ''; };
  mBtn.addEventListener('click', () => setSheet(sheet.hidden));
  matchMedia('(max-width: 1100px)').addEventListener('change', e => { if (!e.matches) setSheet(false); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1), el = id && document.getElementById(id); if (!el) return;
    e.preventDefault(); setSheet(false);
    const d = a.closest('dialog'); if (d) d.close();
    scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- the plan vs the shift: drag slider ---------- */
  const cmp = $('#compare');
  const setX = v => cmp.style.setProperty('--x', clamp(v, 3, 97).toFixed(2) + '%');
  let dragging = false;
  const fromEvent = e => { const r = cmp.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 100); };
  cmp.addEventListener('pointerdown', e => { dragging = true; cmp.setPointerCapture(e.pointerId); fromEvent(e); });
  cmp.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  addEventListener('pointerup', () => { dragging = false; });
  $('.cmp-handle').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); setX(parseFloat(cmp.style.getPropertyValue('--x')) + (e.key === 'ArrowRight' ? 5 : -5));
  });
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (instant) return setX(50);
    const t0 = performance.now();
    const f = now => { const t = clamp((now - t0) / 1800); setX(94 - 44 * (1 - Math.pow(1 - t, 3))); if (t < 1 && !dragging) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }, { threshold: .4 }).observe(cmp);
  setX(94);

  /* ---------- dreams: eight portraits floating in depth ---------- */
  const space = $('#dr-space'), stage = $('#dr-stage');
  const POS = [[-24, -8], [23, 7], [-19, 11], [26, -11], [-27, 5], [19, -5], [-12, -13], [7, -2]];
  space.innerHTML = LIVES.map((l, i) => `<button class="dream" type="button" data-life="${l.id}" aria-label="${l.name}, open portrait"><img src="${img(l.id)}" alt="" loading="lazy"></button>`).join('');
  const dreams = $$('.dream', space), drIntro = $('.dr-intro'), drCap = $('.dr-cap'), drBar = $('#dr-bar'), stars = $('.stars');
  const drN = $('#dr-n'), drName = $('#dr-name'), drQuote = $('#dr-quote');
  const GAP = 1150, LEAD = 900;
  let drIdx = -1;
  const setCap = i => {
    if (i === drIdx) return; drIdx = i;
    const l = LIVES[i];
    stage.classList.toggle('capr', POS[i][0] < 0);
    drN.innerHTML = `${pad2(i + 1)}<span>/08</span>`; drName.textContent = l.name; drQuote.textContent = l.quote;
    drCap.classList.remove('swap'); void drCap.offsetWidth; drCap.classList.add('swap');
  };

  /* ---------- roadmap dial ---------- */
  const shifts = $('#shifts'), cards = $$('#sh-cards li'), hand = $('#d-hand'), dprog = $('#d-prog');
  const SWEEP = 270, R = 92, CIRC = 2 * Math.PI * R, NS = cards.length;
  dprog.style.strokeDasharray = CIRC; dprog.style.strokeDashoffset = CIRC;
  $('#d-ticks').innerHTML = cards.map((_, i) => { const a = (i / (NS - 1) * SWEEP - 90) * Math.PI / 180; return `<circle class="d-dot" cx="${(100 + R * Math.cos(a)).toFixed(1)}" cy="${(100 + R * Math.sin(a)).toFixed(1)}" r="6"/>`; }).join('');
  const dots = $$('.d-dot');
  let shIdx = -1;

  /* ---------- one rAF loop for every scroll scene ---------- */
  const heroWord = $$('.hero-word span'), heroPug = $('.hero-pug');
  const dreamsSec = $('#dreams'), orderSec = $('#order'), orPics = $$('.or-pic'), suPic = $('.su-pic img');
  const sun = $('#sunrise'), sunPug = $('.sr-pug'), sunT = $('.sr-t');
  let dp = 0, sp = 0, mx = 0, my = 0, tmx = 0, tmy = 0, running = false;
  const secP = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (el.offsetHeight - innerHeight)); };
  const ROT = [-9, 7, 4];
  const frame = () => {
    mx += (tmx - mx) * .07; my += (tmy - my) * .07;
    const y = scrollY, isM = mobile.matches;
    // hero: letters drift apart, the pug leans toward you
    if (y < innerHeight * 1.3) {
      const out = clamp(y / innerHeight);
      heroWord.forEach((s, i) => { s.style.transform = `translate3d(${((i - 1.5) * out * 6).toFixed(2)}vw,${(out * -8).toFixed(2)}vh,0)`; });
      if (!isM) heroPug.style.transform = `translate3d(calc(-50% + ${(mx * -18).toFixed(1)}px),${(out * 6 + my * -1).toFixed(2)}%,0) scale(${(1 + out * .05).toFixed(4)})`;
    }
    // dreams: the camera flies forward through the portraits
    const t = secP(dreamsSec);
    dp += (t - dp) * (instant ? 1 : .1);
    const cam = dp * (LEAD + (LIVES.length - 1) * GAP + 60); // ends with the Real One front and centre
    let best = drIdx < 0 ? 0 : drIdx, bestD = 1e9;
    dreams.forEach((d, i) => {
      const z = -LEAD - i * GAP + cam;
      const vw = innerWidth / 100, vh = innerHeight / 100;
      const [px, py] = POS[i];
      const op = clamp((z + 4200) / 1600) * (i === LIVES.length - 1 ? 1 : 1 - clamp((z - 380) / 260));
      d.style.transform = `translate3d(${(px * vw * (isM ? .6 : 1) + mx * 30 * (1 + z / 3000)).toFixed(1)}px,${(py * vh + my * 20).toFixed(1)}px,${z.toFixed(1)}px)`;
      d.style.opacity = op.toFixed(3);
      d.style.pointerEvents = op > .6 ? 'auto' : 'none';
      const dist = Math.abs(z + 150); if (dist < bestD && op > .05) { bestD = dist; best = i; }
    });
    setCap(best);
    const intro = 1 - clamp(dp / .05);
    drIntro.style.opacity = intro.toFixed(3); drIntro.style.transform = `scale(${(1 + (1 - intro) * .3).toFixed(3)})`;
    drCap.style.opacity = clamp((dp - .03) / .04).toFixed(3);
    drBar.style.transform = `scaleX(${dp.toFixed(4)})`;
    stars.style.transform = `scale(${(1 + dp * .35).toFixed(4)}) translate3d(${(mx * -12).toFixed(1)}px,${(my * -12).toFixed(1)}px,0)`;
    // adopt a life: portraits drift at different speeds
    const O = orderSec.getBoundingClientRect();
    if (O.top < innerHeight && O.bottom > 0) {
      const k = (O.top + O.height / 2 - innerHeight / 2) / innerHeight;
      orPics.forEach((p, i) => { p.style.transform = `translate3d(0,${(k * (60 + i * 40)).toFixed(1)}px,0) rotate(${ROT[i] + k * (i % 2 ? -4 : 4)}deg)`; });
    }
    // the ride home: the clock hand moves through five stages
    const ts = secP(shifts);
    sp += (ts - sp) * (instant ? 1 : .14);
    hand.style.transform = `rotate(${(sp * SWEEP).toFixed(2)}deg)`;
    dprog.style.strokeDashoffset = (CIRC - CIRC * (SWEEP / 360) * sp).toFixed(1);
    const idx = Math.min(NS - 1, Math.floor(sp * NS * .9999 + .1));
    if (idx !== shIdx) { shIdx = idx; cards.forEach((c, i) => { c.classList.toggle('is-on', i === idx); c.classList.toggle('was', i < idx); }); dots.forEach((d, i) => d.classList.toggle('on', i <= idx)); }
    // faq portrait parallax
    const S = suPic.parentElement.getBoundingClientRect();
    if (S.top < innerHeight && S.bottom > 0) suPic.style.transform = `translate3d(0,${((S.top / innerHeight) * -8).toFixed(2)}%,0) scale(1.12)`;
    // sunrise: the monk rises in front of the words
    const F = sun.getBoundingClientRect();
    if (F.top < innerHeight && F.bottom > 0) {
      const k = sm(clamp(1 - F.top / (innerHeight * .85)));
      sunPug.style.transform = `${isM ? '' : 'translateX(-50%) '}translate3d(0,${((1 - k) * 16).toFixed(2)}%,0)`;
      sunT.style.transform = `translate3d(0,${((1 - k) * 40).toFixed(1)}px,0) scale(${(.94 + k * .06).toFixed(4)})`;
    }
    const busy = Math.abs(t - dp) > .0003 || Math.abs(ts - sp) > .0004 || Math.abs(tmx - mx) > .001 || Math.abs(tmy - my) > .001;
    if (busy) requestAnimationFrame(frame); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  if (fine && !reduce) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; kick(); }, { passive: true });
  kick();

  /* ---------- reveals ---------- */
  const rvs = $$('.st-lines > *, .or-lede, .order-ticket, .su-word, .qa li, .sr-side');
  rvs.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', i % 4); });
  const ups = $$('.sh-word, .or-word');
  ups.forEach(t => { t.classList.add('up'); [...t.children].forEach((c, i) => c.style.setProperty('--i', i)); });
  const revealEls = [...rvs, ...ups];
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .1 });
    revealEls.forEach(el => io.observe(el));
    addEventListener('scroll', () => revealEls.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .6) el.classList.add('in'); }), { passive: true });
  } else revealEls.forEach(el => el.classList.add('in'));

  /* ---------- portrait dialog ---------- */
  const lifeDlg = $('#life');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-life]'); if (!b) return;
    const l = BY_ID[b.dataset.life], i = LIVES.indexOf(l);
    $('#life-img').src = img(l.id); $('#life-img').alt = `Pugo as ${l.name.toLowerCase()}`;
    $('#life-no').textContent = `Life ${pad2(i + 1)} / 08 · ${l.rar}`;
    $('#life-t').textContent = l.name; $('#life-quote').textContent = l.quote; $('#life-d').textContent = l.d;
    $('#life-traits').innerHTML = l.t.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    lifeDlg.showModal();
  });

  /* ---------- ask the pug: the answer types itself ---------- */
  const FAQ = [
    ['Is this a real NFT collection?', 'Not yet. It’s a portfolio project and the mint here is a demo. But if the story finds its people, who knows.'],
    ['Why a sad pug?', 'Everyone calls pugs cute. Nobody asks how they feel. I’m for anyone who got a label instead of a choice.'],
    ['What do I get when I mint?', 'One of my eight lives at random, as a high-res portrait, and a vote on what I do next. Delivery is free. Obviously.'],
    ['How rare is the courier?', 'There’s exactly one. It’s the life I actually have, so it’s the only one that’s real.'],
    ['Why do you look different?', 'Same pug, different dreams. A king sits differently from a courier in the rain.'],
    ['Can I help without minting?', 'Share the story with #SavePugo. I don’t need money. I need to be seen.']
  ];
  const qa = $('#qa');
  qa.innerHTML = FAQ.map(([q, a], i) => `<li><button type="button" aria-expanded="false" aria-controls="ans-${i}">${q}<i aria-hidden="true"></i></button><div class="ans" id="ans-${i}"><div><p data-a="${a.replace(/"/g, '&quot;')}"></p></div></div></li>`).join('');
  const typeIt = p => {
    if (p.dataset.done) return; p.dataset.done = 1;
    const full = p.dataset.a;
    if (instant) { p.textContent = full; p.classList.add('typed'); return; }
    let i = 0; const step = () => { i = Math.min(full.length, i + 2); p.textContent = full.slice(0, i); if (i < full.length) setTimeout(step, 22); else p.classList.add('typed'); };
    setTimeout(step, 250);
  };
  qa.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const li = b.parentElement, open = !li.classList.contains('open');
    $$('li.open', qa).forEach(o => { if (o !== li) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    if (open) typeIt($('p', li));
  });

  /* ---------- mint (demo order) ---------- */
  const KEY = 'pugo-demo-v1';
  let st = { addr: null, wallet: null, owned: [], minted: 642 };
  try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const PRICE = .042, USD = 3010, MAXQ = 5; let q = 1;
  const minted = $('#mi-minted'), bar = $('#mi-bar'), qOut = $('#mi-q'), totalEl = $('#mi-total'), usd = $('#mi-usd'), goBtn = $('#mi-go');
  const ownedWrap = $('#owned'), ownedList = $('#owned-list');
  const fmt = n => n.toLocaleString('en-US');
  const short = a => a.slice(0, 6) + '…' + a.slice(-4);
  const render = () => {
    const left = MAXQ - st.owned.length;
    q = clamp(q, 1, Math.max(1, left));
    qOut.textContent = q; totalEl.textContent = (PRICE * q).toFixed(3); usd.textContent = '≈ $' + fmt(Math.round(PRICE * q * USD));
    $('[data-q="-1"]').disabled = q <= 1; $('[data-q="1"]').disabled = q >= left;
    minted.textContent = fmt(st.minted); bar.style.transform = `scaleX(${st.minted / 1000})`;
    root.classList.toggle('is-connected', !!st.addr);
    $$('.wallet-label').forEach(s => s.textContent = st.addr ? short(st.addr) : 'Connect wallet');
    $('#t-wallet').textContent = st.addr ? 'to ' + short(st.addr) : 'no wallet connected yet';
    goBtn.disabled = !!st.addr && left <= 0;
    goBtn.textContent = !st.addr ? 'Connect wallet to mint' : left <= 0 ? 'Wallet limit reached (5)' : `Place order · mint ${q}`;
    ownedWrap.hidden = !st.owned.length;
    ownedList.innerHTML = st.owned.map(o => `<li title="PUGO #${o.no} · ${BY_ID[o.id].name}"><img src="${img(o.id)}" alt="PUGO #${o.no}, ${BY_ID[o.id].name}"></li>`).join('');
  };
  $$('.qty button').forEach(b => b.addEventListener('click', () => { q += +b.dataset.q; render(); }));
  const wDlg = $('#wallet'), wSteps = $$('.wa-step', wDlg); let afterConnect = null;
  const wShow = s => wSteps.forEach(x => x.hidden = x.dataset.s !== s);
  const openWallet = then => {
    afterConnect = then || null;
    if (st.addr) { $('#wa-addr').textContent = short(st.addr); $('#wa-bal').textContent = (1.24 - st.owned.length * PRICE).toFixed(3) + ' ETH'; wShow('on'); }
    else wShow('pick');
    wDlg.showModal();
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-connect]')) { setSheet(false); openWallet(); } });
  $$('[data-w]', wDlg).forEach(b => b.addEventListener('click', async () => {
    $('#wa-name').textContent = b.dataset.w; wShow('wait');
    await wait(1400);
    st.addr = '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''); st.wallet = b.dataset.w; save();
    $('#wa-addr').textContent = short(st.addr); $('#wa-bal').textContent = (1.24 - st.owned.length * PRICE).toFixed(3) + ' ETH';
    wShow('on'); render(); toast(`${b.dataset.w} connected`);
  }));
  $('#wa-off').addEventListener('click', () => { st.addr = null; st.wallet = null; save(); render(); wDlg.close(); toast('Wallet disconnected'); });
  wDlg.addEventListener('close', () => { if (st.addr && afterConnect) { const f = afterConnect; afterConnect = null; setTimeout(f, 250); } });
  const mDlg = $('#minting'), mSteps = $$('.mg-step', mDlg), log = $$('#mg-log li');
  const pick = () => {
    const pool = LIVES.filter(l => !(l.id === 'courier' && st.owned.some(o => o.id === 'courier')));
    let r = Math.random() * pool.reduce((s, l) => s + l.ed, 0);
    for (const l of pool) { r -= l.ed; if (r <= 0) return l; }
    return pool[0];
  };
  const doMint = async () => {
    const n = q;
    mSteps.forEach(x => x.hidden = x.dataset.s !== 'work'); log.forEach(li => li.className = '');
    mDlg.showModal();
    for (let i = 0; i < log.length; i++) { log[i].className = 'on'; await wait(i === 0 ? 1100 : 900); log[i].className = 'done'; }
    const got = Array.from({ length: n }, () => { st.minted = Math.min(1000, st.minted + 1); return { id: pick().id, no: String(st.minted).padStart(4, '0') }; });
    st.owned.push(...got); save(); render();
    const rv = $('#reveal'); rv.style.setProperty('--n', Math.min(n, 3));
    rv.innerHTML = got.map((o, i) => `<li style="--i:${i}"><img src="${img(o.id)}" alt=""><p><b>#${o.no}</b>${BY_ID[o.id].name} · ${BY_ID[o.id].rar}</p></li>`).join('');
    $('#mg-count').textContent = n === 1 ? '1 life' : `${n} lives`;
    $('#mg-tx').textContent = 'Tx 0x' + Math.random().toString(16).slice(2, 10) + '… · demo, nothing was sent';
    $('#mg-share').href = 'https://x.com/intent/post?text=' + encodeURIComponent(`I adopted ${got.map(o => BY_ID[o.id].name).join(', ')}. #SavePugo`);
    mSteps.forEach(x => x.hidden = x.dataset.s !== 'done');
  };
  goBtn.addEventListener('click', () => { if (!st.addr) return openWallet(doMint); doMint(); });
  render();

  /* ---------- info dialogs, toast ---------- */
  const INFO = {
    terms: ['Terms', 'PUGO is a portfolio project. There is no token, no contract and no sale. The wallet and mint on this page are a demo and touch nothing real.'],
    privacy: ['Privacy', 'Nothing you do here leaves your browser. Your demo wallet and pugs are kept in localStorage so they survive a reload. Clear site data to reset.'],
    build: ['Let’s build yours', 'Liked the ride? This site was designed and built as a portfolio piece: story, character art direction, motion and a working demo mint. Get in touch through the profile where you found this project.']
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dlg]'); if (!b) return;
    const [t, p] = INFO[b.dataset.dlg];
    $('#info-c').innerHTML = `<h3 id="info-t">${t}</h3><p>${p}</p>`;
    $('#info').showModal();
  });
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => { if (!$$('dialog[open]').length && sheet.hidden) root.style.overflow = ''; });
    d.addEventListener('toggle', () => { if (d.open) root.style.overflow = 'hidden'; });
  });
  const toastEl = $('#toast'); let toastT;
  const toast = m => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2200); };

  /* ---------- paw print where you click ---------- */
  if (fine && !reduce) {
    addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('input, textarea, dialog, .compare')) return;
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'stamp-print'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<use href="#i-paw"/>';
      s.style.setProperty('--x', e.clientX + 'px'); s.style.setProperty('--y', e.clientY + 'px'); s.style.setProperty('--r', (Math.random() * 50 - 25).toFixed(1) + 'deg');
      document.body.appendChild(s); setTimeout(() => s.remove(), 950);
    }, { passive: true });
  }
})();
