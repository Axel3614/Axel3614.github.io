{
// Chi offre di più? (0.61.0), a scena: le aste del paese. Si offre tutti insieme, di nascosto: chi offre di più prende la bottega. Tre quartieri
// completi, di colori diversi, e hai vinto. Le carte e i quartieri sono quelli di Affari di paese (affari.js, caricato prima). La meccanica è di Monopoly
// Bid (docs/espansioni.md, punto 4): 28 botteghe, 50 soldi, 32 azioni di quattro tipi. Nostro dove le regole tacciono: quante carte
// di ogni tipo; gli scambi si propongono prima dell'asta; finite le botteghe si fa un ultimo giro e poi si contano i quartieri.
const A = T.affari, { carta, cod, COL, TUTTI, dim, somma, intero, finiti, metti, sistema, dove, faccia, pezzo, percorso, ventaglio } = A, { turno, spiega, dentro } = T.tavolo;
const AZIONI = ['W*', 'due', 'mano', 'no'], MAZZO = [['$1', 10], ['$2', 10], ['$3', 10], ['$4', 10], ['$5', 10], ['W*', 11], ['due', 7], ['mano', 8], ['no', 6]].flatMap(([c, n]) => Array(n).fill(c));
const ATTESA = 5000, PROPOSTE = 2, euro = n => `${n} €`, soldi = l => l.filter(id => id[0] === '$'), jolly = id => cod(id) === 'W*';
const DICE = {
  'W*': 'Vale come una bottega, <b>del colore che vuoi</b>. Poi non si sposta più. Un quartiere di soli jolly non conta.', due: 'Peschi <b>due carte</b>.',
  mano: 'Prendi <b>una bottega</b> a qualcuno, o un suo jolly. Non da un quartiere completo.', no: 'Ferma una carta appena giocata, <b>da chiunque</b>. Anche un altro «Neanche per sogno!».'
};
const testo = id => id[0] === '$' ? 'I soldi servono per <b>offrire</b> all\'asta.' : DICE[cod(id)] || `<b>${COL[id[0]].n}</b>: ne servono ${dim(id[0])}.`;
const lui = (st, k) => `*${st.nomi[k]}*`, posti = st => st.nomi.map((_, j) => j), via = (st, k) => (st.via || []).includes(k), dice = (st, t) => { st.log = [t, ...st.log].slice(0, 3); };
const botteghe = (st, k) => st.q[k].flatMap(q => q.l).filter(id => !jolly(id));

const g = {
  id: 'asta', aiuti: 'Le carte che puoi giocare brillano', min: 2, max: 5, name: 'Chi offre di più?', color: 'lemon', meta: 'Da 2 a 5 · carte: aste segrete, tre quartieri e hai vinto',
  icon: T.icon('<g transform="rotate(-38 46 40)"><rect x="26" y="22" width="42" height="28" rx="6"/><rect x="18" y="17" width="12" height="38" rx="5"/><rect x="64" y="17" width="12" height="38" rx="5"/><rect x="42" y="50" width="10" height="42" rx="5"/></g><rect x="10" y="80" width="44" height="12" rx="6"/>'),
  get rules() {
    const v = T.scena.vista(), tel = !v || v.g !== g || v.st.cfg.tel, ch = (c, n) => pezzo({ c, l: COL[c].l.slice(0, n) });
    return `<ol><li>Vince chi completa <b>tre quartieri</b> di colori diversi.</li></ol><div class="af-qq esempio">${ch('o', 3)}${ch('s', 3)}${ch('b', 2)}</div>
      <ol start="2"><li>A ogni turno <b>pescano tutti</b> una carta. Uno fa il <b>banditore</b>, a giro: solo lui può giocare le azioni, quante ne vuole.</li>
      <li>Poi gira una bottega, e <b>tutti offrono di nascosto</b>, anche lui. Chi offre di più la prende e butta i soldi. Gli altri se li tengono.</li>
      <li><b>Pari?</b> Chi è pari può aggiungere. Se nessuno aggiunge, la bottega torna in fondo al mazzo.</li>
      <li>Prima dell'asta ci si può <b>scambiare le botteghe</b>, se siete d'accordo.</li></ol>
      <h3>Le azioni</h3><div class="tv-guida">${AZIONI.filter(c => tel || c !== 'no').map(c => `<div>${faccia(c)}<p><b>${carta(c).n}</b>${DICE[c]}</p></div>`).join('')}</div>${tel ? '' : '<p class="nota">«Neanche per sogno!» c\'è solo con più telefoni.</p>'}`;
  },
  cosa: 'offrono di nascosto dal loro'
};

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, copie = {}, mazzo = T.shuffle(MAZZO.filter(c => cfg.tel || c !== 'no').map(c => `${c}.${copie[c] = (copie[c] || 0) + 1}`));
  const st = { nomi, cfg, q: nomi.map(() => []), vinte: prima ? prima.vinte : nomi.map(() => 0), log: [], att: null, sc: null, off: null, ultimo: 0, ha: null, segreto: { mazzo, scarti: [], case: T.shuffle(TUTTI.flatMap(c => COL[c].l)), mani: [], nuove: [], messi: [] } };
  nomi.forEach(() => st.segreto.mani.push(cinque(st)));
  st.primoDi = prima ? (prima.primoDi + 1) % n : T.rnd(n);
  giro(st, st.primoDi);
  return st;
};
g.aggiungi = (st, x) => { st.nomi.push(x); st.q.push([]); st.vinte.push(0); st.prop.push(0); st.segreto.mani.push(cinque(st)); st.segreto.nuove.push([]); st.segreto.messi.push([]); conta(st); };
g.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto; return { m: S.mani[k] || [], nuove: S.nuove[k] || [], messi: S.messi[k] || [] }; };
g.mancano = st => ['offerte', 'rilancio'].includes(st.fase) ? st.chi.filter(k => !st.fatti.includes(k)) : [];

const una = S => { if (!S.mazzo.length) S.mazzo = T.shuffle(S.scarti.splice(0)); return S.mazzo.pop(); };
const pesca = (st, k, n) => { const l = Array.from({ length: n }, () => una(st.segreto)).filter(Boolean); st.segreto.mani[k].push(...l); return l; };
// si comincia con cinque carte, e almeno una di soldi
const cinque = st => { const S = st.segreto; for (;;) { const m = Array.from({ length: 5 }, () => una(S)).filter(Boolean); if (soldi(m).length || m.length < 5) return m; S.mazzo.unshift(...m); } };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.case = st.segreto.case.length; return true; };
const giro = (st, k) => {
  const S = st.segreto;
  Object.assign(st, { turno: k, tocca: k, fase: 'azioni', off: null, lotto: null, prop: st.nomi.map(() => 0) });
  S.messi = st.nomi.map(() => []); S.nuove = posti(st).map(j => via(st, j) ? [] : pesca(st, j, 1));
  if (!S.case.length) st.ultimo++;
  return conta(st);
};
// tre quartieri? O sono finite le botteghe, e l'ultimo giro pure
const vinto = st => {
  let l = posti(st).filter(k => finiti(st, k) > 2);
  if (!l.length && st.ultimo > st.nomi.length) { const v = posti(st).map(k => finiti(st, k) * 100 + st.q[k].reduce((a, q) => a + q.l.length, 0)), x = Math.max(...v); l = posti(st).filter(k => v[k] === x); dice(st, 'Le botteghe sono finite: conta chi ha *più quartieri*'); }
  if (!l.length) return false;
  st.att = st.sc = st.fine = null; conta(st);
  return T.tavolo.finita(st, l);
};

// ---- l'asta
const apri = st => {
  const S = st.segreto;
  st.lotto = S.case.pop() || null;
  if (!st.lotto) { dice(st, 'Le botteghe sono finite: *niente asta*'); const p = T.dopo(st, st.turno); st.ha = null; giro(st, p); return vinto(st) || true; }
  st.fase = 'offerte'; st.chi = posti(st).filter(k => !via(st, k)); st.fatti = []; st.off = null; S.agg = 0; st.suono = 'tic'; st.ha = st.turno;
  dice(st, `All'asta *${carta(st.lotto).n}*, quartiere *${COL[st.lotto[0]].n}*`);
  return attendi(st);
};
// a chi tocca offrire: coi telefoni tutti insieme, con uno solo a giro dal banditore
const attendi = st => {
  const m = g.mancano(st).filter(k => !via(st, k)); conta(st);
  if (!m.length) return risolvi(st);
  st.tocca = st.cfg.tel ? undefined : m.reduce((a, b) => (b - st.turno + st.nomi.length) % st.nomi.length < (a - st.turno + st.nomi.length) % st.nomi.length ? b : a);
  return true;
};
const risolvi = st => {
  const S = st.segreto, tot = S.messi.map(somma), max = Math.max(...tot), top = max ? st.chi.filter(k => tot[k] === max) : [], id = st.lotto;
  st.off = S.messi.map(l => [...l]);
  if (top.length > 1 && (st.fase === 'offerte' || S.agg)) {
    // chi è pari può aggiungere; chi non ha più soldi ha già finito
    st.fase = 'rilancio'; st.chi = top; S.agg = 0; st.fatti = top.filter(k => soldi(S.mani[k]).length === S.messi[k].length); st.suono = 'tempo'; st.ha = null;
    dice(st, `Pari a *${euro(max)}*: ${T.elenco(top.map(k => lui(st, k)))}`);
    return attendi(st);
  }
  const w = top.length === 1 ? top[0] : null;
  if (w === null) { S.case.unshift(id); st.suono = 'no'; dice(st, top.length ? `Ancora pari: *${carta(id).n}* torna in fondo al mazzo` : `Nessuno vuole *${carta(id).n}*: torna in fondo al mazzo`); }
  else { S.mani[w] = S.mani[w].filter(c => !S.messi[w].includes(c)); S.scarti.push(...S.messi[w]); metti(st, w, id); st.suono = 'si'; dice(st, `${lui(st, w)} prende *${carta(id).n}* con *${euro(max)}*`); }
  st.w = w; S.messi = st.nomi.map(() => []);
  if (vinto(st)) return true;
  st.fase = 'esito'; st.tocca = T.dopo(st, st.turno); st.ha = null;
  return conta(st);
};

// ---- le azioni del banditore: si giocano, passa qualche secondo per fermarle (solo coi telefoni), poi succedono
const altri = (st, k) => posti(st).filter(j => j !== k);
// dove va un jolly: non dove riempirebbe un quartiere di soli jolly, che resterebbe bloccato
const colori = (st, k, id) => dove(st, k, id)[0].o().filter(({ v: c }) => { const q = st.q[k].find(q => q.c === c && q.l.length < dim(c)), l = q ? q.l : []; return !l.every(jolly) || l.length + 1 < dim(c); });
const passi = (st, k, id) => jolly(id) ? [{ t: 'In quale quartiere?', o: () => colori(st, k, id) }] : cod(id) === 'mano' ? [A.passi(st, k, id)[0], { t: 'In quale quartiere?', o: ([x]) => jolly(x) ? colori(st, k, x) : [{ v: carta(x).cols[0] }] }] : [];
const puo = (st, k, id) => id[0] !== '$' && cod(id) !== 'no' && (cod(id) !== 'mano' || passi(st, k, id)[0].o().length > 0);
const valide = (l, a) => Array.isArray(a) && a.length === l.length && l.every((p, i) => p.o(a.slice(0, i)).some(o => o.v === a[i]));
const padrone = (st, id) => st.q.findIndex(l => l.some(q => q.l.includes(id)));
const sposta = (st, id, a, c) => { const j = padrone(st, id); st.q[j].forEach(q => { q.l = q.l.filter(x => x !== id); }); st.q[j] = st.q[j].filter(q => q.l.length); sistema(st, j); metti(st, a, id, c); };
const succede = st => {
  const S = st.segreto, { id, da: k, arg: [x, c], no } = st.att, io = lui(st, k), nome = `*${carta(id).n}*`;
  st.att = null; st.fine = null; st.fase = 'azioni'; st.suono = no ? 'no' : 'si';
  if (no) { S.scarti.push(id); dice(st, `${nome} di ${io} è fermata`); }
  else if (jolly(id)) { metti(st, k, id, x); dice(st, `${io} mette un jolly in *${COL[x].n}*`); }
  else {
    S.scarti.push(id);
    if (cod(id) === 'due') { S.nuove[k] = pesca(st, k, 2); dice(st, `${io} pesca altre due carte`); }
    else { const j = padrone(st, x); sposta(st, x, k, c); dice(st, `${io} prende *${carta(x).n}* ${T.ad(st.nomi[j])} ${lui(st, j)}`); }
  }
  return vinto(st) || conta(st);
};
const scambia = st => {
  const { da, a, do: d, vuoi: v } = st.sc;
  d.forEach(id => sposta(st, id, a)); v.forEach(id => sposta(st, id, da)); st.suono = 'si';
  dice(st, `Scambio fatto: ${T.elenco(d.map(id => `*${carta(id).n}*`))} ${T.ad(st.nomi[a])} ${lui(st, a)}, ${T.elenco(v.map(id => `*${carta(id).n}*`))} ${T.ad(st.nomi[da])} ${lui(st, da)}`);
};

const buoni = (l, tra) => Array.isArray(l) && new Set(l).size === l.length && l.every(x => tra.includes(x));
g.mossa = (st, j, x) => {
  const S = st.segreto, f = st.fase, salta = x === 'salta', k = j === null || j < 0 ? st.tocca : j, m = S.mani[k] || [], [che, id, a1, a2] = Array.isArray(x) ? x : [x];
  if (f === 'fine') return;
  if (f === 'attesa') {
    if (x === 'tempo') return succede(st);
    const n = m.find(c => cod(c) === 'no'); if (che !== 'no' || j === null || j < 0 || j === st.att.u || !n) return;
    S.mani[j] = m.filter(c => c !== n); S.scarti.push(n); st.att.no = !st.att.no; st.att.u = j; st.fine = Date.now() + ATTESA; st.suono = 'no';
    dice(st, `${lui(st, j)}: *neanche per sogno!*`);
    return conta(st);
  }
  if (x === 'tempo') return;
  if (f === 'offerte' || f === 'rilancio') {
    if (salta) { st.fatti = [...st.chi]; return attendi(st); }
    if (j === null && st.ha !== k) { if (x !== 'vedi') return; st.ha = k; return true; }
    if (che !== 'offro' || !g.mancano(st).includes(k) || !buoni(id, soldi(m).filter(c => !S.messi[k].includes(c)))) return;
    S.messi[k].push(...id); S.agg += id.length; st.fatti.push(k); st.suono = 'tic'; st.ha = null;
    const prima = st.off, r = attendi(st);
    return st.cfg.tel && st.off === prima ? 'resta' : r;
  }
  if (f === 'scambio') {
    if (k !== st.sc.a || !salta && che !== 'si' && che !== 'no') return;
    if (che === 'si') scambia(st); else { st.suono = 'no'; dice(st, `${lui(st, k)} dice no allo scambio`); }
    st.sc = null; st.fase = 'azioni'; st.tocca = st.turno;
    return vinto(st) || conta(st);
  }
  if (f === 'esito') { if (!salta && (!T.tua(st, j) || x !== 'avanti')) return; st.ha = st.tocca; giro(st, st.tocca); return vinto(st) || true; }
  // le azioni, prima dell'asta
  if (salta) return apri(st);
  if (j === null && st.ha !== k) { if (x !== 'vedi') return; st.ha = k; return true; }
  if (che === 'scambio') {
    const a = id; if (!altri(st, k).includes(a) || via(st, a) || st.prop[k] >= PROPOSTE || ![a1, a2].every(l => l && l.length) || !buoni(a1, botteghe(st, k)) || !buoni(a2, botteghe(st, a))) return;
    st.sc = { da: k, a, do: a1, vuoi: a2 }; st.prop[k]++;
    if (j === null) { scambia(st); st.sc = null; return vinto(st) || conta(st); }   // con un telefono solo ci si mette d'accordo a voce
    st.fase = 'scambio'; st.tocca = a; st.suono = 'tic';
    return true;
  }
  if (k !== st.turno) return;
  if (che === 'asta') return apri(st);
  if (che !== 'gioca' || !m.includes(id) || !puo(st, k, id) || !valide(passi(st, k, id), a1 || [])) return;
  S.mani[k] = m.filter(c => c !== id); st.att = { id, da: k, arg: a1 || [], u: k, no: false }; S.nuove[k] = [];
  if (!st.cfg.tel) return succede(st);
  const su = cod(id) === 'mano' && a1[0]; dice(st, `${lui(st, k)} gioca *${carta(id).n}*${su ? `: vuole *${carta(su).n}* di ${lui(st, padrone(st, su))}` : jolly(id) ? ` in *${COL[a1[0]].n}*` : ''}`);
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA; st.suono = 'tic';
  return conta(st);
};

// ---- come si vede
const nomeH = (st, k) => T.esc(st.nomi[k]), a_ = (st, k) => `${T.ad(st.nomi[k])} ${nomeH(st, k)}`;
const diario = (st, n = 1) => `<div class="af-log" data-vivo>${st.log.slice(0, n).map(x => `<p>${T.detto(x)}</p>`).join('')}</div>`;
const riga = (st, k, io) => `<button class="af-g${k === st.turno && st.fase !== 'fine' ? ' y' : ''}${io ? ' io' : ''}" data-tav="${k}" aria-label="Le botteghe di ${nomeH(st, k)}"><b>${nomeH(st, k)}</b><span class="num tv-q" aria-label="${st.quante[k]} carte">${st.quante[k]}</span><span class="af-qq">${st.q[k].map(q => pezzo(q)).join('') || '<u>Ancora niente</u>'}</span></button>`;
const tavola = (st, io) => { const n = st.nomi.length; return `<div class="af-tav" data-vivo>${posti(st).map(i => (io + i) % n).map(k => riga(st, k, k === io)).join('')}</div>`; };
const apriTavolo = (st, k) => T.sheet(`<h3>${nomeH(st, k)}</h3>${st.q[k].map(q => `<p class="af-di"><b>${COL[q.c].n}</b>: ${intero(q) ? 'completo' : `${q.l.length} su ${dim(q.c)}`}</p><div class="tv-mano">${q.l.map(id => faccia(id)).join('')}</div>`).join('') || '<p>Ancora nessuna bottega.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[k]);
const alto = el => {
  el.querySelector('.stage').classList.add('alto');
  const t = el.querySelector('.af-tav'); if (t) t.addEventListener('click', e => { const b = e.target.closest('[data-tav]'), v = T.scena.vista(); if (b && v) apriTavolo(v.st, +b.dataset.tav); });
};
// la bottega all'asta, e quante ne ha di quel colore chi guarda
const lotto = (st, k) => { const c = st.lotto[0], q = k === null ? null : st.q[k].find(q => q.c === c && !intero(q)), n = q ? q.l.length : 0; return `<div class="as-lotto">${faccia(st.lotto)}<p><b>${carta(st.lotto).n}</b><span>${COL[c].n}, ne servono ${dim(c)}</span>${k === null ? '' : `<span>${st.q[k].some(q => q.c === c && intero(q)) ? 'Tu ce l\'hai già completo' : n ? `Tu ne hai <u>${n}</u>` : 'Tu non ne hai'}</span>`}</p></div>`; };
const offerte = st => {
  const l = posti(st).filter(k => st.off[k] && st.off[k].length).sort((a, b) => somma(st.off[b]) - somma(st.off[a])), w = st.fase === 'esito' ? st.w : null;
  return `<ul class="as-off">${l.map(k => `<li class="${k === w || w === null && st.fase === 'rilancio' && st.chi.includes(k) ? 'y' : ''}"><b>${nomeH(st, k)}</b><span>${st.off[k].map(id => `<i>${carta(id).v}</i>`).join('')}</span><em>${euro(somma(st.off[k]))}</em></li>`).join('')}</ul>`;
};
// chi propone uno scambio: con chi, cosa dai, cosa vuoi
const proponi = (st, k, manda) => {
  const l = altri(st, k).filter(j => !via(st, j) && botteghe(st, j).length), solo = !st.cfg.tel;
  const con = a => T.sheet(`<h3>Scambio con ${nomeH(st, a)}</h3><p class="af-di">Tu dai</p><div class="tv-mano" data-di="0">${botteghe(st, k).map(id => faccia(id, { tasto: true, si: true })).join('')}</div><p class="af-di">${nomeH(st, a)} ti dà</p><div class="tv-mano" data-di="1">${botteghe(st, a).map(id => faccia(id, { tasto: true, si: true })).join('')}</div>
    ${solo ? '<p class="nota">Mettetevi d\'accordo a voce.</p>' : ''}<button class="btn big" id="va" disabled></button><button class="btn alt" data-close>Lascia stare</button>`, 'Lo scambio', s => {
    const su = [[], []], va = s.querySelector('#va'), segna = () => { const ok = su.every(x => x.length); va.disabled = !ok; va.textContent = ok ? solo ? 'Siamo d\'accordo: scambia' : 'Proponi' : 'Tocca cosa dai e cosa vuoi'; };
    s.querySelectorAll('[data-di] button').forEach(b => b.onclick = () => { const x = su[+b.closest('[data-di]').dataset.di], i = x.indexOf(b.dataset.c); i < 0 ? x.push(b.dataset.c) : x.splice(i, 1); b.setAttribute('aria-pressed', i < 0); T.tone(520, .05); segna(); });
    va.onclick = () => { T.closeSheet(); manda(['scambio', a, ...su]); }; segna();
  });
  if (l.length === 1) return con(l[0]);
  T.sheet(`<h3>Con chi scambi?</h3><div class="af-scelte">${l.map(j => `<button class="af-voce" data-i="${j}"><b>${nomeH(st, j)}</b><span class="af-qq">${st.q[j].map(q => pezzo(q)).join('')}</span></button>`).join('')}</div><button class="btn alt" data-close>Lascia stare</button>`, 'Con chi scambi?', s => s.querySelectorAll('[data-i]').forEach(b => b.onclick = () => con(+b.dataset.i)));
};
const puoScambiare = (st, k) => st.prop[k] < PROPOSTE && botteghe(st, k).length > 0 && altri(st, k).some(j => !via(st, j) && botteghe(st, j).length);

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const w = st.vince[0], [a, b, m] = T.tavolo.vinta(st, `<div class="af-qq esempio">${st.q[w].filter(intero).map(q => pezzo(q, true)).join('')}</div>${diario(st)}${tavola(st, w)}`, capo);
    return [a, b, el => { m(el); alto(el); }];
  }
  const solo = j === null, k = solo ? st.tocca : j, mio = st.mio || { m: [], nuove: [], messi: [] }, m = mio.m, f = st.fase, tav = tavola(st, k ?? st.turno), restano = st.case ? `${st.case} bottegh${st.case > 1 ? 'e' : 'a'}` : 'ultimo giro';
  const bloccaTasti = el => el.querySelectorAll('.actions button').forEach(b => { b.disabled = true; b.dataset.fermo = 1; });
  if (f === 'esito') {
    const mia = T.tua(st, j) && !solo;
    return [`${turno(false, st.w === null ? st.off.some(l => l.length) ? 'Ancora pari!' : 'Nessuna offerta' : st.w === j ? 'È tua!' : `La prende ${nomeH(st, st.w)}`, st.w === null ? 'torna nel mazzo' : '')}${lotto(st, solo ? null : k)}${offerte(st)}${tav}`,
      solo ? `<p class="tocca">Passa il telefono ${a_(st, k)}</p><button class="btn big" id="ok" data-x="avanti">Vedi le tue carte</button>` : mia ? '<button class="btn big" id="ok" data-x="avanti">Avanti: fai tu il banditore</button>' : `<p class="tocca">Adesso fa il banditore ${nomeH(st, st.tocca)}</p>`, alto];
  }
  if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st, f === 'rilancio' ? 'Vedi se rilanciare' : f === 'offerte' ? 'Fai la tua offerta' : undefined); return [`${a}${st.lotto ? lotto(st, null) : diario(st, 2)}${f === 'rilancio' ? offerte(st) : ''}${tav}`, b, alto]; }
  if (f === 'offerte' || f === 'rilancio') {
    const ri = f === 'rilancio', liberi = soldi(m).filter(id => !mio.messi.includes(id)), ho = somma(mio.messi), fatto = st.fatti.includes(k), dentroAsta = st.chi.includes(k), pari = ri ? euro(somma(st.off[st.chi[0]])) : '';
    const cima = `${turno(dentroAsta && !fatto, ri ? dentroAsta ? `Pari a ${pari}!` : `Pari a ${pari}` : dentroAsta && !fatto ? 'Quanto offri?' : 'All\'asta!', ri ? '' : restano)}${lotto(st, k)}${ri ? offerte(st) : ''}`;
    if (!dentroAsta || fatto) return [`${cima}${tav}`, `${dentroAsta && !ri ? `<p class="nota">${ho ? `La tua offerta: <b>${euro(ho)}</b>` : 'Tu non offri'}</p>` : ''}${T.contano(st, g.mancano(st), 'Si scoprono le offerte')}`, alto];
    return [`${cima}${liberi.length ? ventaglio(liberi, id => ({ si: true, nuova: !ri && mio.nuove.includes(id) })) : ''}${tav}`, `${spiega('')}<button class="btn big" id="ok"></button>`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'); let su = [];
      const segna = () => {
        const q = somma(su); el.querySelectorAll('.af-mano button').forEach(b => b.setAttribute('aria-pressed', su.includes(b.dataset.c)));
        sp.innerHTML = dentro(ri ? q ? `Con <b>${euro(ho + q)}</b> in tutto. Se siete ancora pari, si può rilanciare.` : 'Tocca i soldi da <b>aggiungere</b>. Se nessuno aggiunge, la bottega torna nel mazzo.' : !liberi.length ? 'Non hai soldi in mano: stavolta guardi.' : q ? 'Chi vince <b>butta questi soldi</b>. Chi perde se li riprende.' : 'Tocca i soldi da offrire. Gli altri <b>non li vedono</b>.');
        ok.textContent = ri ? q ? `Aggiungi ${euro(q)}` : 'Mi fermo qui' : q ? `Offri ${euro(q)}` : 'Non offro';
      };
      el.querySelectorAll('.af-mano button').forEach(b => b.onclick = () => { const c = b.dataset.c; su = su.includes(c) ? su.filter(y => y !== c) : [...su, c]; T.tone(520, .05); segna(); });
      ok.onclick = () => { bloccaTasti(el); manda(['offro', su]); };
      segna();
    }];
  }
  if (f === 'scambio') {
    const s = st.sc, mia = k === s.a, cose = (l, chi) => `<p class="af-di">${chi}</p><div class="tv-mano af-ferme">${l.map(id => faccia(id)).join('')}</div>`;
    return [`${turno(mia, mia ? `${nomeH(st, s.da)} vuole scambiare` : `${nomeH(st, s.da)} propone uno scambio`)}${cose(s.do, mia ? 'Ti dà' : `${nomeH(st, s.da)} dà`)}${cose(s.vuoi, mia ? 'E vuole da te' : `${nomeH(st, s.a)} dà`)}${tav}`,
      mia ? '<button class="btn big" id="ok" data-x="si">Ci sto</button><button class="btn alt" id="no" data-x="no">No</button>' : `<p class="tocca">Deve rispondere ${nomeH(st, s.a)}</p>`, alto];
  }
  if (f === 'attesa') {
    const a = st.att, posso = j !== a.u && m.some(c => cod(c) === 'no');
    return [`${turno(false, `${nomeH(st, a.da)}: ${carta(a.id).n}`)}<div class="tv-mano af-ferme${a.no ? ' as-no' : ''}">${faccia(a.id)}${cod(a.id) === 'mano' ? faccia(a.arg[0]) : ''}</div>${diario(st, 2)}<p class="barra" data-p aria-hidden="true"></p>${tav}`,
      posso ? `${spiega(a.no ? 'È fermata. Vuoi farla valere lo stesso?' : 'Vuoi fermarla? Decidi in fretta!')}<button class="btn big vieta" id="no" data-x="no">Neanche per sogno!</button>` : `<p class="tocca">${a.no ? 'È fermata, ma si può ancora ribattere' : 'Chi ha «Neanche per sogno!» può fermarla'}</p>`, alto];
  }
  // prima dell'asta: il banditore gioca le azioni, tutti possono proporre uno scambio
  const mia = k === st.turno, si = id => mia && puo(st, k, id), sc = puoScambiare(st, k), tasto = sc ? '<button class="btn alt" id="sc">🔄 Proponi uno scambio</button>' : '';
  return [`${turno(mia, mia ? 'Fai tu il banditore!' : `Fa il banditore ${nomeH(st, st.turno)}`, restano)}${diario(st, 2)}${ventaglio(m, id => ({ si: si(id), nuova: mio.nuove.includes(id) }))}${tav}`,
    `${spiega(mia ? !T.opz.aiuti ? 'Gioca quante carte vuoi. Poi si apre l\'asta.' : m.some(si) ? 'Puoi giocare le carte che <b>brillano</b>, quante ne vuoi. Poi si apre l\'asta.' : 'Niente da giocare: <b>apri l\'asta</b>.' : 'Tra poco si offre. Tocca una carta per sapere a cosa serve.')}${mia ? '<button class="btn big" id="ok">Apri l\'asta</button><button class="btn alt" id="due" hidden>Apri l\'asta</button>' : ''}${tasto}`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), due = el.querySelector('#due'), s = el.querySelector('#sc'), invia = x => { bloccaTasti(el); manda(x); }, asta = () => invia('asta');
      if (ok) ok.onclick = due.onclick = asta;
      if (s) s.onclick = () => proponi(st, k, invia);
      T.tavolo.tocchi(el, id => [`${testo(id)}${mia && cod(id) === 'mano' && !si(id) ? ' <b>Adesso non c\'è niente da prendere.</b>' : ''}`, carta(id).n], (id, va) => {
        if (!ok) return;
        due.hidden = !va; if (s) s.hidden = !!va;
        ok.textContent = va ? 'Gioca questa carta' : 'Apri l\'asta';
        ok.onclick = va ? () => percorso(st, passi(st, k, id), a => invia(['gioca', id, a])) : asta;
      });
    }];
};
T.asta = { MAZZO, passi, puo, botteghe, soldi, somma, puoScambiare, PROPOSTE };   // per le prove
T.scena.gioco(g);
}
