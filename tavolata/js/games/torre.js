{
// La torre che trema (0.48.0), a scena. Nostra: la meccanica della torre di legno, dove però conta la mano (l'utente, 2026-12-24:
// «lì la bravura del togliere le cose è fisica»). Il pezzo si sfila trascinandolo piano e dritto, col telefono fermo in mano (il
// sensore di movimento, dove c'è), poi si posa in cima. Un pezzo si tira, si spinge dentro o si sposta di lato, dove c'è un buco (l'utente:
// «un pezzo laterale volessi spostare al centro»), e in cima si posa dove si vuole. La torre è un pendolo che pende dove le manca
// l'appoggio: la fretta, lo storto e il tremito la spingono, e più è bucata più ogni movimento costa. La fa girare il telefono di chi
// tocca; agli altri arriva com'è andata.
const H = .62, FUORI = 3.05, IMPEGNO = 1;   // alto un piano; quanto va sfilato; da qui in poi non si cambia più pezzo
const COL = [['#ffd98a', '#f0a93c', '#c97f1e'], ['#ffc27a', '#ea8d3a', '#bd6420'], ['#ffe6a8', '#f4bd57', '#d0922d']];
const P = (x, y, z) => [(x - y) * .866, (x + y) / 2 - z], punti = l => l.map(p => P(...p).map(n => n.toFixed(2)).join()).join(' ');
const cubo = (x0, x1, y0, y1, z0, c) => { const z1 = z0 + H; return `<polygon points="${punti([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])}" fill="${c[0]}"/><polygon points="${punti([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]])}" fill="${c[1]}"/><polygon points="${punti([[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]])}" fill="${c[2]}"/>`; };
// nei piani pari i pezzi escono in basso a sinistra, nei dispari in basso a destra
const pezzo = (l, i, o = 0) => { const c = COL[(l * 5 + i * 7) % 3]; return l % 2 ? cubo(0, 3, i + o, i + 1 + o, l * H, c) : cubo(i + o, i + 1 + o, 0, 3, l * H, c); };
const verso = l => [l % 2 ? .866 : -.866, .5], punta = (l, i) => l % 2 ? P(3, i + .5, (l + .5) * H) : P(i + .5, 3, (l + .5) * H);
const quanti = p => p.filter(Boolean).length;

// st.t: i piani dal basso, ognuno tre posti: 0 vuoto, da 1 a 9 quanto è duro. st.o: di quanto è storto ogni pezzo posato (centesimi)
const cima = st => { const l = st.t.length - 1; return quanti(st.t[l]) < 3 ? [l, st.t[l].indexOf(0)] : [l + 1, 0]; };
// non si tocca l'ultimo piano, né quello sotto se l'ultimo non è finito
const puo = (st, l, i) => l < st.t.length - (quanti(st.t[st.t.length - 1]) < 3 ? 2 : 1) && !!(st.t[l] && st.t[l][i]);
// un piano regge con due pezzi, o con quello in mezzo; con uno solo di lato no. Da che parte cade: 1 a destra, -1 a sinistra
const regge = (r, l) => { const n = quanti(r); return n > 1 || r[1] ? 0 : !n ? (l % 2 ? 1 : -1) : (r[0] ? 1 : -1) * (l % 2 ? -1 : 1); };
const crolla = (st, l, i) => regge(st.t[l].map((x, q) => q !== i && x), l);
// di lato si va solo nel posto vuoto accanto
const lato = (st, l, i, d) => i + d >= 0 && i + d < 3 && !st.t[l][i + d];
const scivola = (st, l, i, d) => { const p = [...st.t[l]]; p[i + d] = p[i]; p[i] = 0; return p; };
// quanto è bucata, da 0 (intera) a 1: da lì ogni movimento costa quasi il quintuplo
const bucata = st => Math.min(1, st.t.slice(0, -1).reduce((a, p) => a + [0, 2.2, 1, 0][quanti(p)], 0) / (st.alta * 1.6));
const nervi = st => .45 + 2 * bucata(st);
const limite = st => Math.max(.4, .95 - Math.max(0, st.t.length - st.alta) * .012 - bucata(st) * .4 - st.o.flat().reduce((a, x) => a + Math.abs(x), 0) * .0004);
// di quanto pende da sola: ogni piano la fa pendere dalla parte dove manca l'appoggio, i bassi di più. m: il pezzo in mano (s: sfilato, c: spostato)
const pende = (st, m = {}) => { const n = st.t.length; return Math.max(-.6, Math.min(.6, st.t.reduce((a, p, l) => {
  let q = 0, x = 0; p.forEach((z, i) => { if (!z) return; const mio = m.l === l && m.i === i, w = mio ? Math.max(0, 1 - Math.abs(m.s || 0) / 2.2) : 1; q += w; x += w * (i - 1 + (mio ? m.c || 0 : 0) + st.o[l][i] / 100); });
  return a + (q > .05 ? x / q : 0) * (l % 2 ? 1 : -1) * (l === n - 1 ? 0 : (n - l) / n * .17); }, 0))); };

// il pendolo. w: quanto pende (1: un pezzo di lato, in cima), v: a che velocità; f: la spinta; eq: dove starebbe ferma
const passo = (m, dt, f, eq = 0) => { m.v += (-55 * (m.w - eq) - 2.6 * m.v + f) * dt; m.w += m.v * dt; };
// vel: pezzi al secondo; storto: quanto si è usciti dalla linea; trema: il telefono (m/s²); giu: il piano non regge più; n: quanto costa muoversi (nervi)
const spinta = (duro, { vel = 0, storto = 0, trema = 0, giu = 0, t = 0, n = 1 }) => n * (18 * Math.max(0, vel - 3.4 + .5 * n + 1.7 * duro) * (.4 + duro) + 24 * Math.sign(storto) * Math.max(0, Math.abs(storto) - .55 + .1 * n)
  + 16 * Math.max(0, trema - .72 + .13 * n) * Math.sin(t * 7.4)) + 90 * giu;

const g = {
  id: 'torre', min: 2, max: 16, name: 'La torre che trema', color: 'orange', meta: 'Da 2 a 16 · sfila un pezzo con la mano ferma',
  icon: T.icon('<path d="M26 8h48v13H26zM26 40h48v13H26zM26 72h48v13H26z"/><path d="M26 24h14v13H26zM60 24h14v13H60zM43 56h14v13H43zM76 57l18 5-4 13-18-5z" opacity=".6"/><path d="M12 89h76v5H12z"/>'),
  rules: '<ol><li>Tieni il telefono <b>in mano, fermo</b>. Sul tavolo non vale!</li><li>Prendi un pezzo e <b>trascinalo piano</b>: fuori, dentro, o <b>di lato</b> dove accanto c\'è un buco. È duro? Provane un altro.</li><li>Quando è uscito, <b>posalo in cima</b> dove vuoi, bello dritto.</li><li>Più buchi ci sono, più <b>ogni movimento</b> la fa ballare. Chi la fa <b>cadere perde</b>!</li></ol><p>Se in un piano resta <b>un pezzo solo di lato</b>, crolla: prima metti al centro quello che resta.</p>',
  cosa: 'sfilano il pezzo sul loro'
};
g.righe = c => T.segAuto('Quanto è alta?', 'alta', [[7, 'Bassa'], [9, 'Media'], [12, 'Alta']], c.alta);
g.auto = { alta: [[0, 7], [6, 9], [11, 12]] };
g.leggi = () => ({ alta: +(T.segv('alta') || 9), tel: T.on('tel') });
g.inizia = (cfg, nomi, prima) => ({ cfg, nomi, alta: cfg.alta, t: Array.from({ length: cfg.alta }, () => [0, 0, 0].map(() => 1 + T.rnd(9))), o: Array.from({ length: cfg.alta }, () => [0, 0, 0]),
  tocca: prima && prima.perde !== undefined ? prima.perde : T.rnd(nomi.length), fase: 'gioca', giro: 1, m: null, u: null, cadute: prima ? prima.cadute : nomi.map(() => 0) });
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.cadute.push(0); };
const avanti = st => { st.tocca = T.dopo(st, st.tocca); st.giro++; st.m = null; return true; };
g.mossa = (st, j, x) => {
  if (st.fase !== 'gioca') return;
  if (x === 'salta') return avanti(st);
  if (!T.tua(st, j)) return;
  const [, cosa, l, i, resto] = /^(m|posa|cade|sposta) (\d{1,2}) ([012])((?: -?\d{1,3}){0,3})$/.exec(x) || [], [a = 0, b, c = 0] = (resto || '').trim().split(' ').filter(Boolean).map(Number);
  if (!cosa || !puo(st, +l, +i)) return;
  // mentre sfila: gli altri vedono quanto è uscito, quanto trema e quanto è andato di lato
  if (cosa === 'm') { st.m = [+l, +i, Math.min(305, Math.max(-305, a)), Math.min(100, Math.max(0, b || 0)), Math.min(100, Math.max(-100, c))]; return 'resta'; }
  const cade = () => { st.fase = 'fine'; st.finita = true; st.perde = st.tocca; st.cadute[st.perde]++; st.giu = +l; st.suono = 'boom'; return true; };
  // di lato, nel buco accanto: non è la mossa, si continua
  if (cosa === 'sposta') {
    if (Math.abs(a) !== 1 || !lato(st, +l, +i, a)) return;
    if (regge(scivola(st, +l, +i, a), +l)) return cade();
    st.t[l] = scivola(st, +l, +i, a); st.o[l][+i + a] = 0; st.o[l][i] = 0; st.m = null; st.u = null; return 'resta';
  }
  if (cosa === 'cade' || crolla(st, +l, +i)) return cade();
  const d = st.t[l][i], [tl, primo] = cima(st), ti = [0, 1, 2].includes(b) && !(st.t[tl] && st.t[tl][b]) ? b : primo;   // b: in quale posto della cima
  st.t[l][i] = 0; st.o[l][i] = 0;
  if (tl === st.t.length) { st.t.push([0, 0, 0]); st.o.push([0, 0, 0]); }
  st.t[tl][ti] = d; st.o[tl][ti] = Math.min(35, Math.max(-35, a)); st.u = [tl, ti]; st.suono = 'tic';
  return avanti(st);
};

const quadro = st => { const su = st.t.length * H + 1.5; return `-4.5 ${(-su).toFixed(2)} 9 ${(su + 3.75).toFixed(2)}`; };
const alto = (n, l) => ((l + 1) / n) ** 1.6;
const torre = (st, cade, p0 = cade ? 0 : pende(st) * 1.1) => `<svg class="to-svg${cade ? ' crolla' : ''}" viewBox="${quadro(st)}" role="img" aria-label="La torre, ${st.t.length} piani"><ellipse cx="0" cy="1.65" rx="4.6" ry="2.1" fill="#0003"/>${st.t.map((p, l) => `<g class="to-l" data-l="${l}" style="--q:${alto(st.t.length, l).toFixed(3)}"><g transform="translate(${(p0 * alto(st.t.length, l)).toFixed(3)} 0)">${p.map((x, i) => x ? `<g class="to-b${!cade && st.u && st.u[0] === l && st.u[1] === i ? ' u' : ''}" data-b="${l} ${i}"${cade ? ` style="--x:${(((l * 7 + i * 5) % 11 - 5) * .8).toFixed(1)}px;--y:${(l * H + ((l * 3 + i) % 5) * .35).toFixed(2)}px;--r:${(l * 53 + i * 97) % 260 - 130}deg;--d:${((st.t.length - l) * .012).toFixed(3)}s"` : ''}>${pezzo(l, i, st.o[l][i] / 100)}</g>` : '').join('')}</g></g>`).join('')}<g class="to-sopra"></g></svg>`;

// il tremito della mano: l'accelerazione senza la gravità, smussata. Su iPhone si chiede il permesso (al primo tocco)
let tremito = 0, ascolta = false;
const senti = e => { const a = e.acceleration; if (a && a.x !== null) tremito += (Math.hypot(a.x, a.y, a.z) - tremito) * .15; };
const sensore = () => {
  if (ascolta || !window.DeviceMotionEvent) return;
  ascolta = true;
  const via = () => window.addEventListener('devicemotion', senti);
  if (DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().then(r => { if (r === 'granted') via(); }).catch(() => { ascolta = false; }); else via();
};

// il turno in corso su questo telefono: resta anche se la schermata si rifà (arriva qualcuno)
let mio = { k: '' };
const mano = st => (el, tocca) => {
  el.querySelector('.stage').classList.add('alto');
  const svg = el.querySelector('.to-svg'), dice = el.querySelector('#dice'), ago = el.querySelector('.to-ago i'), sopra = svg.querySelector('.to-sopra'), piani = [...svg.querySelectorAll('.to-l')], k = `${st.r}-${st.giro}`, L = limite(st), n = st.t.length;
  const p0 = pende(st), N = nervi(st), primi = st.giro <= Math.min(4, st.nomi.length);   // i primi turni con la freccia e le scritte, poi si gioca a occhio
  if (mio.k !== k) mio = { k, l: -1, i: 0, s: 0, c: 0, p: 0, asse: '', w: p0, v: 0, vel: 0, volo: null, fine: 0, sposto: 0, detto: '' };
  else if (mio.sposto && !st.t[mio.l][mio.i]) Object.assign(mio, { l: -1, s: 0, c: 0, p: 0, asse: '', sposto: 0 });   // spostato di lato: è arrivato
  const q = l => alto(n, l), blocco = () => svg.querySelector(`[data-b="${mio.l} ${mio.i}"]`), [cl, ci] = cima(st), liberi = [0, 1, 2].filter(x => !(st.t[cl] && st.t[cl][x])), sulato = verso(cl + 1);
  const scala = () => svg.getScreenCTM().a, dove = e => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const di = t => { if (mio.detto !== t) { mio.detto = t; dice.innerHTML = `<span>${t}</span>`; } };
  // la freccia sul pezzo scelto, o il posto vuoto in cima e il pezzo in mano
  const segni = () => {
    svg.querySelectorAll('.to-b.su').forEach(b => { b.classList.remove('su'); b.removeAttribute('transform'); });
    if (mio.l < 0) { sopra.innerHTML = ''; return; }
    if (mio.volo) { blocco().style.display = 'none'; sopra.innerHTML = `${liberi.map(x => `<g class="to-posto">${pezzo(cl, x)}</g>`).join('')}<g class="to-b su" id="volo">${pezzo(cl, ci)}</g>`; return; }
    blocco().classList.add('su');
    if (!primi) { sopra.innerHTML = ''; return; }
    const [x0, y] = punta(mio.l, mio.i), x = x0 + p0 * 1.1 * q(mio.l), [a, b] = verso(mio.l);
    sopra.innerHTML = `<path class="to-freccia" d="M${x + a * .35} ${y + b * .35}L${x + a * 1.7} ${y + b * 1.7}m${-a * .55 - b * .4} ${-b * .55 + a * .4}L${x + a * 1.7} ${y + b * 1.7}l${-a * .55 + b * .4} ${-b * .55 - a * .4}"/>`;
  };
  const scegli = e => {
    const [x, y] = dove(e), b = e.target.closest('[data-b]'); let m = b && b.dataset.b.split(' ').map(Number), d = 40 / scala();
    if (!m || !puo(st, ...m)) { m = null; st.t.forEach((p, l) => p.forEach((z, i) => { if (!puo(st, l, i)) return; const [a, b] = punta(l, i), c = Math.hypot(a + p0 * 1.1 * q(l) - x, b - y); if (c < d) { d = c; m = [l, i]; } })); }
    if (!m || m[0] === mio.l && m[1] === mio.i) return;
    Object.assign(mio, { l: m[0], i: m[1], s: 0, c: 0, p: 0, asse: '' }); T.tone(520, .05); segni();
  };
  const fermo = () => Math.abs(mio.s) < .15 && Math.abs(mio.c) < .15;
  // arrivato nel buco accanto: si aspetta che lo sappia la partita (se si perde per strada, dopo un po' torna com'era)
  const sposta = () => { mio.sposto = performance.now(); mio.c = Math.sign(mio.c); mio.vel = 0; T.tone(300, .08, 'square', .1); tocca(`sposta ${mio.l} ${mio.i} ${mio.c}`); };
  // il dito: conta quanto si muove, non dove sta. Così non copre il pezzo
  let giu = null;
  svg.onpointerdown = e => { if (mio.fine || mio.sposto || giu) return; svg.setPointerCapture(e.pointerId); giu = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, strada: 0, dx: 0, dy: 0 }; if (!mio.volo && (mio.l < 0 || fermo())) scegli(e); };
  svg.onpointermove = e => {
    if (!giu || giu.id !== e.pointerId || mio.l < 0 || mio.fine || mio.sposto) return;
    const u = scala(); let dx = (e.clientX - giu.x) / u, dy = (e.clientY - giu.y) / u; const dt = Math.max(.008, (e.timeStamp - giu.t) / 1000);
    giu.x = e.clientX; giu.y = e.clientY; giu.t = e.timeStamp; giu.strada += Math.hypot(dx, dy) * u;
    if (mio.volo) { mio.volo[0] += dx; mio.volo[1] += dy; mio.vel += (Math.hypot(dx, dy) / dt - mio.vel) * .3; return; }
    const [a, b] = verso(mio.l), [la, lb] = verso(mio.l + 1);
    // da che parte va lo dice il dito: fuori, dentro, o di lato se accanto c'è un buco
    if (!mio.asse) {
      giu.dx += dx; giu.dy += dy; if (Math.hypot(giu.dx, giu.dy) * u < 7) return;
      const via = [['s', a, b, 1], ['s', a, b, -1], ...[1, -1].filter(d => lato(st, mio.l, mio.i, d)).map(d => ['c', la, lb, d])].map(([k, x, y, d]) => [k, (giu.dx * x + giu.dy * y) * d]).sort((x, y) => y[1] - x[1])[0];
      mio.asse = via[0]; dx = giu.dx; dy = giu.dy; giu.dx = giu.dy = 0; sopra.innerHTML = '';
    }
    const di_ = mio.asse === 's', [x, y] = di_ ? [a, b] : [la, lb], s = dx * x + dy * y;
    mio.p += dy * x - dx * y; mio.vel += (Math.abs(s) / dt - mio.vel) * Math.min(1, dt * 14);
    if (di_) { mio.s = Math.max(-FUORI, Math.min(FUORI, mio.s + s)); if (Math.abs(mio.s) >= FUORI) { mio.volo = [cl % 2 ? 1.75 : -1.75, .4]; mio.vel = 0; T.tone(660, .08); segni(); } }
    else { mio.c = Math.max(lato(st, mio.l, mio.i, -1) ? -1 : 0, Math.min(lato(st, mio.l, mio.i, 1) ? 1 : 0, mio.c + s)); if (Math.abs(mio.c) >= .97) sposta(); }
  };
  svg.onpointerup = svg.onpointercancel = e => {
    if (!giu || giu.id !== e.pointerId) return;
    giu = null; sensore();
    if (mio.fine || mio.sposto) return;
    if (mio.volo) {
      const [x, y] = mio.volo, [a, b] = sulato, dist = k => Math.hypot(x - a * (k - ci), y - b * (k - ci)), qui = liberi.sort((x, y) => dist(x) - dist(y))[0], sx = x - a * (qui - ci), sy = y - b * (qui - ci);   // storto si vede di traverso
      if (dist(qui) < .95) { mio.qui = qui; mio.off = Math.max(-35, Math.min(35, Math.round((sx * a + sy * b) * 40))); const o = qui - ci + mio.off / 100; mio.volo = [o * a, o * b]; mio.v += (Math.sign(sx) || 1) * (.15 + Math.min(4, mio.vel) * .25 + dist(qui) * .9) * N; mio.fine = performance.now() + 1300; T.tone(300, .08, 'square', .1); }
      return;
    }
    if (Math.abs(mio.c) > .5) return sposta();
    if (mio.asse === 'c') mio.c = 0;
    if (fermo()) { Object.assign(mio, { s: 0, p: 0, asse: '' }); segni(); }
  };
  if (window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission) sensore();   // su Android conta dal primo pezzo; su iPhone il permesso si chiede al tocco
  let id, prima = performance.now(), mandato = 0, scricchio = 0;
  const cade = () => { cancelAnimationFrame(id); id = null; mio.fine = Infinity; tocca(`cade ${Math.max(0, mio.l)} ${mio.i}`); };
  const giro = t => {
    id = requestAnimationFrame(giro);
    const dt = Math.min(.034, Math.max(0, (t - prima) / 1000)); prima = t;
    if (t - (giu ? giu.t : 0) > 90) mio.vel *= .8;   // il dito è fermo
    if (mio.sposto && t - mio.sposto > 4000) Object.assign(mio, { sposto: 0, c: 0, asse: '' });
    const sceso = mio.l >= 0, duro = sceso ? st.t[mio.l][mio.i] / 9 * (1 - .4 * mio.l / n) : 0, verso_ = sceso && (mio.l % 2 ? 1 : -1) * (mio.asse === 'c' ? -1 : 1), via = Math.abs(mio.s);
    const dentro = sceso && !mio.volo && !mio.sposto, solo = dentro && mio.c && regge(scivola(st, mio.l, mio.i, Math.sign(mio.c)), mio.l);
    const f = spinta(duro, { vel: dentro ? mio.vel : 0, storto: dentro ? mio.p * verso_ : 0, trema: tremito, n: N, t: t / 1000,
      giu: !sceso ? 0 : solo ? solo * Math.max(0, Math.abs(mio.c) - .4) * 2 : mio.volo || via > 1.6 ? crolla(st, mio.l, mio.i) * (mio.volo ? 1.4 : via - 1.6) : 0 }), eq = pende(st, sceso ? { l: mio.l, i: mio.i, s: mio.volo ? FUORI : mio.s, c: mio.c } : {});
    for (let q = 0; q < 2; q++) passo(mio, dt / 2, f, eq);
    const amp = Math.min(1, Math.abs(mio.w) / L), ora = Math.min(1, (Math.abs(eq) + Math.hypot(mio.w - eq, mio.v / 7.4)) / L);
    piani.forEach((p, l) => p.setAttribute('transform', `translate(${((mio.w - p0) * 1.1 * q(l)).toFixed(3)} 0)`));
    ago.style.transform = `scaleX(${ora.toFixed(2)})`; ago.classList.toggle('poco', ora > .6);
    if (ora > .55 && t - scricchio > 260) { scricchio = t; T.tone(110 + ora * 90, .07, 'sawtooth', .05); }
    if (mio.volo) { sopra.setAttribute('transform', `translate(${(mio.w * 1.1).toFixed(3)} 0)`); const v = sopra.querySelector('#volo'); if (v) v.setAttribute('transform', `translate(${mio.volo[0].toFixed(3)} ${mio.volo[1].toFixed(3)})`); }
    else if (sceso) { const [a, b] = verso(mio.l), [la, lb] = verso(mio.l + 1), z = mio.asse === 's' ? .2 : 0; blocco().setAttribute('transform', `translate(${(a * mio.s + la * mio.c - b * mio.p * z).toFixed(3)} ${(b * mio.s + lb * mio.c + a * mio.p * z).toFixed(3)})`); }
    if (mio.volo) sopra.style.opacity = 1;
    if (amp >= 1) return cade();
    if (mio.fine) { if (t > mio.fine) { cancelAnimationFrame(id); id = null; mio.fine = Infinity; tocca(`posa ${mio.l} ${mio.i} ${mio.off} ${mio.qui}`); } return; }
    di(ora > .6 ? 'Piano! <b>Trema!</b>' : !sceso ? (primi ? 'Prendi un pezzo' : 'Quale pezzo?') : mio.volo ? (primi ? 'Posalo <b>in cima</b>, dove vuoi' : 'In cima!') : via >= IMPEGNO ? 'Ancora, <b>piano e dritto</b>' : primi ? 'Trascinalo: fuori, dentro o di lato' : 'Piano…');
    if (st.cfg.tel && sceso && !mio.sposto && t - mandato > 800) { const x = `m ${mio.l} ${mio.i} ${Math.round((mio.volo ? FUORI : mio.s) * 100)} ${Math.round(ora * 100)} ${Math.round(mio.c * 100)}`; mandato = t; if (x !== mio.inviato) { mio.inviato = x; tocca(x, true); } }
  };
  segni(); id = requestAnimationFrame(giro);
  return () => { if (id) cancelAnimationFrame(id); };
};
g.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [`<div class="who corto"><p class="lead">L'ha fatta cadere</p><p class="n">${T.esc(st.nomi[st.perde])}</p></div>${torre(st, true)}<p class="nota">Pezzi spostati: <b>${st.giro - 1}</b></p>${st.cadute.reduce((a, b) => a + b) > 1 ? `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, k) => st.cadute[k] ? `<li class="${k === st.perde ? 'y' : ''}">${T.esc(x)} <b>${st.cadute[k]}</b></li>` : '').join('')}</ul>` : ''}`, T.fineTasti(capo).replace('Nuova partita', 'Nuova torre')];
  const mia = T.tua(st, j), poi = st.nomi[T.dopo(st, st.tocca)];
  return [`${T.tavolo.turno(mia, j !== null && mia ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}`, `Poi ${T.esc(poi)}`)}<div class="to-ago" aria-hidden="true"><i></i></div>${torre(st)}`,
    mia ? '<p class="tocca io" id="dice" aria-live="polite">Tocca un pezzo</p>' : T.toccaRiga(st), mia ? mano(st) : el => { el.querySelector('.stage').classList.add('alto'); }];
};
// chi guarda: il pezzo che esce e la torre che oscilla, un colpo ogni tanto (tra uno e l'altro ci pensa il CSS)
g.effetto = (el, st, j) => {
  if (T.tua(st, j) || st.fase !== 'gioca') return;
  const [l, i, s, a, c] = st.m || [-1, 0, 0, 0, 0], svg = el.querySelector('.to-svg'), b = svg.querySelector(`[data-b="${l} ${i}"]`), [x, y] = verso(l), [lx, ly] = verso(l + 1);
  svg.classList.add('guarda'); svg.style.setProperty('--a', a / 100 * limite(st));
  svg.querySelectorAll('.to-b.su').forEach(z => { if (z !== b) { z.classList.remove('su'); z.style.transform = ''; } });
  if (b) { b.classList.add('su'); b.style.transform = `translate(${(x * s + lx * c) / 100}px,${(y * s + ly * c) / 100}px)`; }
  el.querySelector('.to-ago i').style.transform = `scaleX(${a / 100})`;
};
// per le prove: le mosse buone di adesso (se non ce n'è più, si può solo farla cadere), e la torre senza schermo
const mosse = (st, su) => st.t.flatMap((p, l) => p.flatMap((_, i) => puo(st, l, i) && !crolla(st, l, i) === su ? [su ? `posa ${l} ${i} ${T.rnd(71) - 35} ${T.rnd(3)}` : `cade ${l} ${i}`] : []));
const scelte = st => { const l = st.fase === 'gioca' ? mosse(st, true) : []; return l.length || st.fase !== 'gioca' ? l : mosse(st, false); };
T.data.torre = { nervi, bucata, pende, regge, lato, scivola, scelte, passo, spinta, limite, crolla, puo, cima, verso, punta, FUORI };
T.scena.gioco(g);
}
