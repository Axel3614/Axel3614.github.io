{
const T = window.T = { games: [], data: {}, cur: null };
const P = 'tavolata:';

// memoria locale (solo su questo telefono)
T.get = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
T.set = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };

T.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
T.rnd = n => Math.floor(Math.random() * n);
T.pick = a => a[T.rnd(a.length)];
T.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = T.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// mazzo senza ripetizioni: ricorda le carte già uscite anche tra una serata e l'altra
T.deck = (id, items) => {
  const key = 'deck:' + id;
  let used = T.get(key, []).filter(i => i < items.length);
  return {
    next() {
      let free = [];
      for (let i = 0; i < items.length; i++) if (!used.includes(i)) free.push(i);
      if (!free.length) { used = []; free = items.map((_, i) => i); }
      const i = T.pick(free);
      used.push(i); T.set(key, used);
      return items[i];
    },
    left() { return items.length - used.length; },
    size: items.length
  };
};

// giocatori
T.players = () => T.get('players', []);
T.setPlayers = l => T.set('players', l);
T.names = n => { const p = T.players(); return Array.from({ length: n }, (_, i) => p[i] || 'Giocatore ' + (i + 1)); };
T.count = (min = 3) => Math.max(min, T.players().length || 6);

// suoni, vibrazione, schermo acceso
let ac;
const actx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
T.tone = (f = 440, d = .12, type = 'sine', vol = .18) => {
  try {
    const a = actx(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d);
  } catch (e) {}
};
T.boom = () => {
  try {
    const a = actx(), n = Math.floor(a.sampleRate * 1.4), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * ((1 - i / n) ** 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 800; s.buffer = b;
    s.connect(f).connect(a.destination); s.start();
  } catch (e) {}
};
T.buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let wl = null;
T.awake = async () => { try { if ('wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.cur) T.awake(); });

// schermate
const app = document.getElementById('app');
let cleanup = null;
T.view = (html, mount) => {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (mount) cleanup = mount(app) || null;
  T.pills(app);
  T.roll(app);
};

// la pastiglia che scivola fra le scelte di un selettore (consigli-ui.md, primo reel, 4)
T.pill = seg => {
  const b = seg.querySelector('[aria-pressed="true"]');
  if (!b) return;
  seg.style.setProperty('--px', b.offsetLeft + 'px');
  seg.style.setProperty('--py', b.offsetTop + 'px');
  seg.style.setProperty('--pw', b.offsetWidth + 'px');
  seg.style.setProperty('--ph', b.offsetHeight + 'px');
  seg.classList.add('on');
};
// la prima volta senza animazione: la pastiglia nasce già al suo posto
T.pills = el => {
  const all = () => el.querySelectorAll('.seg').forEach(s => { s.classList.add('still'); T.pill(s); void s.offsetWidth; s.classList.remove('still'); });
  all();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(all);
};
window.addEventListener('resize', () => app.querySelectorAll('.seg').forEach(T.pill));

// la spunta (o la croce) che si disegna sopra a el (terzo reel, 1)
T.mark = (el, ok) => {
  const m = document.createElement('div');
  m.className = 'mark ' + (ok ? 'ok' : 'no');
  m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="' + (ok ? 'M29 52l14 14 29-31' : 'M35 35l30 30M65 35L35 65') + '"/></svg>';
  el.appendChild(m);
  setTimeout(() => m.remove(), 560);
};

// numeri che rotolano: ogni cifra scorre da quella di prima alla nuova (secondo reel, 2)
T.odo = (to, from) => {
  const s = String(to), f = String(from == null ? to : from).padStart(s.length, ' ').slice(-s.length);
  return `<span class="odo" role="img" aria-label="${s}">` + [...s].map((c, i) => /\d/.test(c)
    ? `<span class="od" data-to="${c}" style="--d:${/\d/.test(f[i]) ? f[i] : 0}" aria-hidden="true"><span>${[...'0123456789'].map(x => `<i>${x}</i>`).join('')}</span></span>`
    : `<span aria-hidden="true">${c}</span>`).join('') + '</span>';
};
T.roll = el => {
  const ds = el.querySelectorAll('.od');
  if (ds.length) requestAnimationFrame(() => requestAnimationFrame(() => ds.forEach(d => d.style.setProperty('--d', d.dataset.to))));
};

// tieni premuto per confermare: il bottone si riempie, se lasci prima si svuota (primo reel, 2)
T.hold = (btn, fn, ms = 900) => {
  let t = null;
  btn.classList.add('hold');
  btn.style.setProperty('--hold', ms + 'ms');
  const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', e => {
    if (e.button) return;
    btn.classList.add('holding');
    t = setTimeout(() => { stop(); T.buzz(60); fn(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => btn.addEventListener(k, stop));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  // da tastiera (Invio o spazio) non si può tenere premuto: vale il clic
  btn.addEventListener('click', e => { if (e.detail === 0) fn(); });
};
T.top = (title, rules = true) =>
  `<header class="top"><button class="ib" data-act="back" aria-label="Torna ai giochi">←</button><h2>${T.esc(title)}</h2>` +
  (rules ? `<button class="ib" data-act="rules" aria-label="Regole">?</button>` : `<span class="ib ghost"></span>`) + `</header>`;
T.screen = (title, stage, actions = '', rules = true) =>
  T.top(title, rules) + `<main class="stage wrap">${stage}</main>` + (actions ? `<div class="actions wrap">${actions}</div>` : '');

// controlli riutilizzabili
T.stepper = (id, val, min, max) =>
  `<div class="step"><button data-s="${id}" data-d="-1" aria-label="Meno">−</button><output id="${id}" data-min="${min}" data-max="${max}">${val}</output><button data-s="${id}" data-d="1" aria-label="Più">+</button></div>`;
T.num = id => Number(document.getElementById(id).textContent);
T.seg = (name, opts, val) =>
  `<div class="seg" data-seg="${name}">` + opts.map(([v, l]) => `<button data-v="${T.esc(v)}" aria-pressed="${String(v) === String(val)}">${T.esc(l)}</button>`).join('') + `</div>`;
T.segv = name => { const b = app.querySelector(`[data-seg="${name}"] [aria-pressed="true"]`); return b ? b.dataset.v : null; };
T.sw = (id, on) => `<button class="sw" role="switch" id="${id}" aria-checked="${!!on}"><span hidden>${id}</span></button>`;
T.on = id => document.getElementById(id).getAttribute('aria-checked') === 'true';

app.addEventListener('click', e => {
  T.awake();
  const s = e.target.closest('[data-s]');
  if (s) {
    const o = document.getElementById(s.dataset.s);
    const v = Math.min(+o.dataset.max, Math.max(+o.dataset.min, +o.textContent + +s.dataset.d));
    o.textContent = v; o.dispatchEvent(new Event('change', { bubbles: true })); return;
  }
  const g = e.target.closest('[data-seg] button');
  if (g) { g.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === g)); T.pill(g.parentNode); g.parentNode.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const w = e.target.closest('[role=switch]');
  if (w) { w.setAttribute('aria-checked', w.getAttribute('aria-checked') !== 'true'); return; }
  const a = e.target.closest('[data-act]');
  if (a && a.dataset.act === 'back') { T.cur = null; sheet.hidden = true; T.home(); }
  if (a && a.dataset.act === 'rules' && T.cur) T.rules(T.cur);
});

// foglio con le regole
const sheet = document.getElementById('sheet');
T.rules = g => {
  sheet.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Regole"><h3>${T.esc(g.name)}</h3>${g.rules}<button class="btn" data-close>Ho capito</button></div>`;
  sheet.hidden = false;
  sheet.querySelector('[data-close]').focus({ preventScroll: true });
};
// la prima volta che si apre un gioco le regole compaiono da sole
T.firstRules = g => { if (!T.get('visto:' + g.id)) { T.set('visto:' + g.id, 1); T.rules(g); } };
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.hidden = true; });

// registra un gioco (in ordine di "festa")
const ORDER = ['impostore', 'propenso', 'ruota', 'bomba', 'nonho', 'obbligo', 'questa', 'psicologo'];
const ord = g => { const i = ORDER.indexOf(g.id); return i < 0 ? 99 : i; };
T.add = g => { T.games.push(g); T.games.sort((a, b) => ord(a) - ord(b)); };
}
