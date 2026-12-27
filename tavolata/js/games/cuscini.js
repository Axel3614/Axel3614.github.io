{
// Ladri di gemme (0.51.0; fino alla 0.63 «Battaglia di cuscini», fino alla 0.71 «Ladri di saette»; nel codice è rimasto così: un cuscino è una lama, un biscotto una gemma,
// chi dorme è a terra, la camera è l'astronave): ruoli segreti, ma nessuno esce mai. La meccanica è quella della scatola dei samurai della stessa famiglia di
// Canaglie dello spazio, con la sua espansione (docs/espansioni.md, punto 3); ambientazione, nomi, testi e disegni sono nostri. Da 9 a 16: regole nostre.
// Motore come in Canaglie ai dadi: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora),
// RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Coda vuota: tocca a st.turno, che gioca quante carte vuole.
const { RUOLI, QUANTI, SONNO, STELLA, SEGNI, CARTE, MAZZO, NOTTE, TIPI, TIPI2, ESPANSIONI } = T.data.cuscini;
const { turno: riga, spiega, tocchi } = T.tavolo;
const TUTTI = { ...TIPI, ...TIPI2 };
const tipo = c => c.slice(0, 2), genere = c => CARTE[tipo(c)][2], segno = c => c[2], cuscino = c => genere(c) === 'w', nomeC = c => CARTE[tipo(c)][0].replace(/\u00AD/g, '');

const g = {
  id: 'cuscini', aiuti: 'Le carte che puoi giocare brillano', min: 3, max: 8, name: 'Ladri di gemme', color: 'blu', meta: 'Da 3 a 8 · ruoli segreti, nessuno esce',
  icon: T.icon('<circle cx="50" cy="50" r="40"/><path d="M8 38q42 12 84 0v14q-10 16-27 12-10-3-15-11-5 8-15 11Q18 68 8 52z" fill="var(--bg)"/><circle cx="32" cy="52" r="5"/><circle cx="68" cy="52" r="5"/>'),
  cosa: 'vedono le loro carte e giocano dal loro'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['spazio:gemmanascosta', 'Classico', 'lame e ruoli segreti', []], ['spazio:buconero', 'Spazio profondo', 'altre quaranta carte', ['notte']]],
  liv: { notte: 2 }, img: () => `<em>${T.spazio('buconero')}</em>`
});
g.righe = c => ESP.riga() + `<div class="blk"><span>Quanto dura?</span>${T.seg('bis', [[0, 'Poco'], [1, 'Il giusto'], [2, 'Tanto']], c.bis > -1 ? c.bis : 1)}</div>`;
g.leggi = () => ({ bis: +(T.segv('bis') ?? 1), tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const posti = st => st.nomi.map((_, q) => q), andato = (st, q) => (st.via || []).includes(q), sveglio = (st, q) => st.vita[q] > 0;
const ab = (st, q, x) => st.pers[q] === x;
const altri = (st, k) => { const n = st.nomi.length; return Array.from({ length: n - 1 }, (_, i) => (k + 1 + i) % n).filter(q => !andato(st, q)); };   // in ordine, da chi viene dopo
const fuoriTiro = (st, q) => !sveglio(st, q) || !st.quante[q] || andato(st, q);   // è a terra o non ha carte: le lame non gli arrivano e non conta per le distanze
const quanti = (st, q, id) => st.tavola[q].filter(c => tipo(c) === id).length;
const dist = (st, a, b) => {
  const n = st.nomi.length, passi = v => { let d = 1; for (let x = (a + v + n) % n; x !== b; x = (x + v + n) % n) if (!fuoriTiro(st, x)) d++; return d; };
  return Math.min(passi(1), passi(-1)) + quanti(st, b, 'pu') + (ab(st, b, 'muro') ? 1 : 0);
};
const gittata = (st, k, c) => ab(st, k, 'lanciatore') ? 99 : CARTE[tipo(c)][4];
const tiriMax = (st, k) => 1 + quanti(st, k, 'ma') + (ab(st, k, 'scatenato') ? 1 : 0) + (st.tre && k === st.capo ? 1 : 0) + st.extra;
const gratis = (st, k, c) => ab(st, k, 'sprinter') && segno(c) === 'l';
const colpibili = (st, k, c) => [...altri(st, k).filter(q => sveglio(st, q) && (st.quante[q] || tipo(c) === 'bl') && dist(st, k, q) <= gittata(st, k, c)), ...(tipo(c) === 'sv' ? [k] : [])];
const cose = (st, q) => [...(st.quante[q] ? ['m'] : []), ...st.tavola[q]];   // m: una a caso dalla mano
// a chi si può giocare una carta che non è un cuscino; null: non si sceglie nessuno
const SU = {
  gl: (st, k) => altri(st, k).filter(q => st.quante[q]), di: (st, k) => [...altri(st, k).filter(q => cose(st, q).length), ...(st.tavola[k].length ? [k] : [])],
  te: (st, k) => altri(st, k).filter(q => st.vita[q] > 1 && !ab(st, q, 'secchiona')), im: (st, k) => [...altri(st, k), k].filter(q => st.tavola[q].length),
  pr: (st, k) => st.tavola.flat().some(c => tipo(c) === 'pr') ? [] : [...altri(st, k), k], sa: (st, k) => [...altri(st, k), k].filter(q => !ab(st, q, 'secchiona')), oc: (st, k) => [...altri(st, k), k]
};
const bersagli = (st, k, c) => cuscino(c) ? colpibili(st, k, c) : SU[tipo(c)] ? SU[tipo(c)](st, k) : null;
const investiti = (st, k) => altri(st, k).filter(q => !fuoriTiro(st, q) && !ab(st, q, 'secchiona'));   // chi prende «Tutti addosso» e «Fumogeno»
const va = (st, k, c) => {
  const id = tipo(c), l = bersagli(st, k, c); if (genere(c) === 'r' || l && !l.length) return false;
  if (cuscino(c)) return gratis(st, k, c) || st.tirati < tiriMax(st, k);
  return id === 'te' ? st.vita[k] > 1 : id === 'ur' || id === 'so' ? investiti(st, k).length > 0 : id === 'fa' ? altri(st, k).some(q => !fuoriTiro(st, q)) : true;
};
// quello che uno sa fare nel suo turno: [chiave, cosa dice il tasto]
const mosse = (st, k) => ({
  insonne: st.vita[k] > 1 && 'Un\'energia per una carta', manolesta: st.vita[k] > 1 && !st.usi.ml && st.tavola.some(l => l.length) && 'Un\'energia per una carta 📌', ordinata: st.tavola[k].length > 0 && 'Una tua 📌 per due carte'
})[st.pers[k]] || '';
// quante energie toglie un cuscino
const danni = (st, da, q, c) => {
  const v = CARTE[tipo(c)][5], n = (v === 'b' ? st.bis[q] : v === 'p' ? st.tavola[q].length : v) + quanti(st, da, 'br') + (ab(st, da, 'forzuto') ? 1 : 0);
  return !n || ab(st, q, 'fortunello') && segno(c) !== 's' ? 0 : ab(st, q, 'ginnasta') ? Math.max(1, n - 1) : n + (ab(st, q, 'orso') ? 1 : 0);
};
// le carte della mano con cui uno si salva da t
const RIPARI = ['ri', 'va', 'li'];
const pari = (st, q, m, t) => m.filter(c => {
  if (['addosso', 'solletico'].includes(t.f) && ab(st, q, 'attrice') && segno(c) === 's') return true;
  if (t.f === 'solletico' || t.f === 'colpo' && tipo(t.c) === 'bu') return cuscino(c);
  return RIPARI.includes(tipo(c)) || t.f === 'colpo' && tipo(c) === 'co' || cuscino(c) && ab(st, q, 'karateka') && m.length > 1;
});

// ---- il mazzo, gli scarti, il diario
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 14) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.cima = S.scarti[S.scarti.length - 1] || null; };
const butta = (st, ...l) => { st.segreto.scarti.push(...l); };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const energie = n => n === 1 ? 'un\'energia' : `${n} energie`, carte = n => n === 1 ? 'una carta' : `${n} carte`, detta = c => `*${nomeC(c)}*`;
const perdeBiscotto = (st, q) => { st.bis[q]--; const l = st.tavola[q].filter(c => tipo(c) === 'sa'); l.forEach(c => leva(st.tavola[q], c)); butta(st, ...l); };
const una = st => {
  const S = st.segreto;
  if (!S.mazzo.length) {
    if (!S.scarti.length) return;
    S.mazzo = T.shuffle(S.scarti); S.scarti = []; dillo(st, '*Il mazzo è finito*: si rimescola, e ognuno perde una sua gemma'); posti(st).forEach(q => perdeBiscotto(st, q));
  }
  return S.mazzo.pop();
};
const prendi = (st, q, n) => { let p = 0; for (let c; p < n && (c = una(st)); p++) st.segreto.mani[q].push(c); conta(st); return p; };
const pesca = (st, q, n, perche = '') => { const p = prendi(st, q, n); if (p) dillo(st, `${lui(st, q)} pesca ${carte(p)}${perche}`); };
// gira una carta: la Zia del lotto fino a tre, finché non va bene. Torna la carta, già negli scarti
const gira = (st, q, buona) => {
  let c; for (let i = ab(st, q, 'mago') ? 3 : 1; i > 0; i--) { const x = una(st); if (!x) break; c = x; butta(st, x); if (buona(x)) break; }
  return c;
};
// una carta giocata: quelle con la luna fanno pescare
const giocata = (st, q, c) => {
  if (segno(c) !== 'n') return;
  if (ab(st, q, 'sognatore')) pesca(st, q, 1, ' con 🧀');
  for (let i = quanti(st, q, 'ra'); i > 0; i--) st.coda.push({ f: 'dona', q, perche: 'ra' });
};

// ---- chi si addormenta, chi vince
const camera = r => 'ca'.includes(r) ? 'c' : r;
const siAddormenta = (st, q, da) => {
  const R = st.segreto.ruoli; st.vita[q] = 0; st.suono = 'boom'; st.crolli[q]++;
  if (da === q) { st.bis[q]++; dillo(st, `${lui(st, q)} finisce a terra per conto suo e *prende una gemma*`); }
  else { perdeBiscotto(st, q); if (da !== null) st.bis[da]++; dillo(st, `${lui(st, q)} finisce a terra${da === null ? '' : `: una gemma ${alui(st, da)}`}!`); }
  if (quanti(st, q, 'oc')) { butta(st, ...st.tavola[q].splice(0)); dillo(st, 'e per il Malocchio butta tutte le carte 📌'); }
  if (st.cfg.notte) for (let i = st.max[q], c; i > 0 && (c = una(st)); i--) butta(st, c);   // chi crolla rovescia il mazzo: si gira più in fretta
  posti(st).forEach(x => { if (ab(st, x, 'spione')) pesca(st, x, 1); });
  const su = posti(st).filter(x => sveglio(st, x) && !andato(st, x)), solo = !st.tre && su.length === 1;
  if (st.bis[q] < 1 || solo) { if (da !== null && da !== q && camera(R[da]) === camera(R[q])) st.malus = camera(R[q]); else if (solo) st.unico = su[0]; }
  if (q === st.turno) st.chiusa = true;
};
const volte = (st, q) => {
  const R = st.segreto.ruoli, S = st.segreto.stelle, n = st.nomi.length, r = R[q], doppio = [4, 6].includes(n);
  return r === 's' ? S[q] : r === 'c' ? st.tre || doppio && st.cfg.notte && S[R.indexOf('a')] === 1 ? 2 : 1 : r === 'a' ? doppio && (!st.cfg.notte || S[q] === 3) ? 2 : 1 : STELLA.includes(n) && S[q] === Math.max(...S.filter((_, x) => R[x] === 'i')) ? 2 : 1;
};
const fine = st => {
  const { ruoli: R, mani } = st.segreto, tot = {};
  st.conto = posti(st).map(q => { const b = Math.max(0, st.bis[q]), x = volte(st, q), d = R[q] === 's' ? 0 : mani[q].filter(c => tipo(c) === 'bi').length, p = b * x + d; tot[camera(R[q])] = (tot[camera(R[q])] || 0) + p; return { b, x, d, p }; });
  if (st.malus) tot[st.malus] -= 3;
  const ordine = st.cfg.notte ? 'cis' : 'ics', meglio = Math.max(...Object.values(tot)), chi = st.unico !== undefined ? camera(R[st.unico]) : [...ordine].find(s => tot[s] === meglio), vince = posti(st).filter(q => camera(R[q]) === chi);
  Object.assign(st, { finita: true, fase: 'fine', tot, chi, vince, ora: null, coda: [], tocca: undefined, suono: 'vince', palesi: R.slice() }); vince.forEach(q => { st.vinte[q]++; });
};

// ---- i turni
const chiedi = (st, t) => { st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0]; st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const apri = (st, k) => {
  Object.assign(st, { turno: k, tirati: 0, extra: 0, usi: {}, chiusa: false, segna: true, girato: true }); dillo(st, `Tocca ${alui(st, k)}`);
  st.coda.push(...['sveglia', 'prof', 'sonno', 'pesca'].map(f => ({ f, q: k })));
};
const passa = st => { const n = st.nomi.length; let k = st.turno; for (let i = 0; i < n; i++) { k = (k + 1) % n; if (k === st.capo) st.giro++; if (!andato(st, k)) break; } apri(st, k); };
const avanti = st => {
  st.ora = null;
  const finita = () => st.bis.some(b => b < 1) || st.malus || st.unico !== undefined;   // anche a metà di una domanda: il mazzo finito fa perdere un biscotto a tutti
  for (let i = 0; i < 4000; i++) {
    conta(st);
    if (finita()) { fine(st); return true; }
    const t = st.coda.shift();
    if (t) {
      if (!FA[t.f](st, t) || finita()) continue;
      const o = st.ora, via = (o.chi || [o.q]).filter(q => andato(st, q)); if (!via.length) return true;
      st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); if (o.chi) st.coda.unshift(o); continue;
    }
    if (st.chiusa || andato(st, st.turno)) { passa(st); continue; }
    st.tocca = st.turno; st.fase = !st.cfg.tel && st.ha !== st.turno ? 'copri' : 'turno'; return true;
  }
  return true;
};
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; if (t.chi) t.chi = t.chi.filter(y => y !== q); return true; };
const tutti = (st, t) => {   // «Tutti addosso» e «Fumogeno»: rispondono insieme, poi chi non si è salvato perde un'energia
  t.chi = t.chi.filter(q => { if (pari(st, q, st.segreto.mani[q], t).length) return true; t.presi.push(q); return false; });
  if (t.chi.length) return chiedi(st, t);
  if (!t.presi.length) dillo(st, 'Si salvano tutti'); st.coda.unshift(...t.presi.map(q => ({ f: 'ferite', q, n: 1, da: t.da, causa: 'azione' })));
};
const FA = {
  ruolo: (st, t) => t.chi.length > 0 && chiedi(st, t),
  via: st => { apri(st, st.capo); },
  sveglia: (st, t) => {
    const k = t.q; if (!sveglio(st, k)) { st.vita[k] = st.max[k]; dillo(st, `${lui(st, k)} si rialza con *${energie(st.max[k])}*`); }
    else if (ab(st, k, 'dormigliona') && st.vita[k] < st.max[k]) { st.vita[k]++; dillo(st, `${lui(st, k)} riprende un'energia`); }
  },
  prof: (st, t) => {
    const k = t.q, c = st.tavola[k].find(y => tipo(y) === 'pr'); if (!c) return;
    const x = gira(st, k, y => !cuscino(y)); if (!x) return; conta(st);
    if (!cuscino(x)) { dillo(st, 'La bomba fa tic tac: niente'); profVia(st, k, c, true); return; }
    dillo(st, `La bomba! Esce ${detta(x)}`); st.suono = 'no';
    if (st.segreto.mani[k].some(cuscino)) return chiedi(st, { f: 'multa', q: k, c }); multa(st, k, c);
  },
  sonno: (st, t) => {
    if (ab(st, t.q, 'secchiona')) return;
    for (let i = quanti(st, t.q, 'sa'); i > 0; i--) { const c = gira(st, t.q, y => segno(y) !== 's'); if (!c) return; const si = segno(c) === 's' && st.vita[t.q] > 1; dillo(st, `Mal di pancia: ${SEGNI[segno(c)][0]}${si ? '' : ', niente'}`); if (si) st.coda.unshift({ f: 'ferite', q: t.q, n: 1, da: null, causa: 'sonno' }); }
  },
  pesca: (st, t) => {
    const k = t.q, n = 2 + quanti(st, k, 'za') + (ab(st, k, 'rappresentante') ? 1 : 0) + (st.tre && k === st.capo ? 1 : 0) - (t.presa ? 1 : 0);
    if (!t.chiesto && ab(st, k, 'riciclone') && st.segreto.scarti.length) { conta(st); return chiedi(st, { f: 'riciclo', q: k }); }
    pesca(st, k, n);
  },
  pesco: (st, t) => { pesca(st, t.q, t.n); },
  dona: (st, t) => chiedi(st, t),
  colpo: (st, t) => {
    const { q, da, c } = t;
    if (q === da) { centra(st, t); return; }
    if (!t.visto) {
      t.visto = 1;
      if (ab(st, q, 'furba')) { const a = gira(st, null, () => true), b = gira(st, null, () => true); if (a && b) { const si = segno(a) === segno(b); dillo(st, `${lui(st, q)} gira ${SEGNI[segno(a)][0]} e ${SEGNI[segno(b)][0]}${si ? ': *parato!*' : ''}`); if (si) { atterra(st, c); return; } } }
      if (!danni(st, da, q, c)) { dillo(st, `ma ${alui(st, q)} non fa niente`); atterra(st, c); return; }
    }
    if (pari(st, q, st.segreto.mani[q], t).length) return chiedi(st, t); centra(st, t);
  },
  rimbalzo: (st, t) => { if (ab(st, t.q, 'secchiona')) { dillo(st, `ma ${alui(st, t.q)} non fa niente`); return; } if (pari(st, t.q, st.segreto.mani[t.q], t).length) return chiedi(st, t); st.coda.unshift({ f: 'ferite', q: t.q, n: 1, da: t.da, causa: 'rimbalzo' }); },
  addosso: tutti, solletico: tutti,
  // n energie in meno a q per colpa di da. causa: arma, azione, rimbalzo, riccio, testata, sonno, paga (se la toglie da solo). Mai l'ultima per le ultime tre
  ferite: (st, t) => {
    const { q, da, causa } = t, arma = causa === 'arma', mie = quanti(st, q, 'fr'); if (!sveglio(st, q)) { if (t.c) atterra(st, t.c); return; }
    if (mie && t.fr === undefined) return chiedi(st, { ...t, f: 'fratello', mie: Math.min(mie, t.n) });
    if (t.fr) { st.tavola[q].filter(c => tipo(c) === 'fr').slice(0, t.fr).forEach(c => { leva(st.tavola[q], c); butta(st, c); }); dillo(st, `Il Robottino di ${lui(st, q)} si prende ${energie(t.fr)}`); }
    const n = Math.min(t.n - (t.fr || 0), st.vita[q]), mio = tipo(t.c || '') === 'pl' && n > 0;
    if (t.c) { if (mio) { leva(st.volo, t.c); st.segreto.mani[da].push(t.c); dillo(st, `La Palla di calzini torna ${alui(st, da)}`); } else atterra(st, t.c); }
    if (n < 1) return;
    st.vita[q] -= n; if (causa !== 'paga') { st.colpiti.push(q); st.suono = 'no'; } dillo(st, `${lui(st, q)} perde ${energie(n)}`);
    if (!sveglio(st, q)) siAddormenta(st, q, da);
    if (arma) { if (ab(st, q, 'permaloso')) pesca(st, q, n); if (ab(st, da, 'capitana')) pesca(st, da, 1); if (tipo(t.c) === 'ap' && st.segreto.mani[q].length) st.coda.unshift({ f: 'appiccica', q }); }
    if (ab(st, q, 'riccio') && da !== null && da !== q && sveglio(st, da) && !ab(st, da, 'secchiona')) { const c = gira(st, q, y => segno(y) === 's'); if (c) { const si = segno(c) === 's'; dillo(st, `${lui(st, q)} punge: ${SEGNI[segno(c)][0]}${si ? '!' : ', niente'}`); if (si) st.coda.unshift({ f: 'ferite', q: da, n: 1, da: q, causa: 'riccio' }); } }
  },
  appiccica: (st, t) => st.segreto.mani[t.q].length > 0 && chiedi(st, t),
  // un'azione contro uno solo: l'Avvocato può buttare un 🍅 e non gli succede niente
  contro: (st, t) => { if (ab(st, t.q, 'attrice') && t.q !== t.da && st.segreto.mani[t.q].some(c => segno(c) === 's')) return chiedi(st, { ...t, f: 'attrice' }); CONTRO[t.id](st, t.da, t.q, t.cosa); },
  mostra: (st, t) => { if (t.chi.length) return chiedi(st, t); t.carte = st.segreto.mostrate; st.segreto.mostrate = []; if (t.carte.length) return chiedi(st, { f: 'prendi', q: t.da, carte: t.carte }); },
  scarta: (st, t) => { const n = st.segreto.mani[t.q].length - 7; if (n > 0) return chiedi(st, { ...t, n }); },
  chiudi: st => { st.chiusa = true; }
};
const atterra = (st, c) => { if (leva(st.volo, c)) butta(st, c); };
const centra = (st, t) => { const n = danni(st, t.da, t.q, t.c); if (!n) return atterra(st, t.c); st.coda.unshift({ f: 'ferite', q: t.q, n, da: t.da, causa: 'arma', c: t.c }); };
const profVia = (st, k, c, passa) => { leva(st.tavola[k], c); const q = altri(st, k)[0]; if (!passa || q === undefined) return butta(st, c); st.tavola[q].push(c); dillo(st, `e va da ${lui(st, q)}`); };
const multa = (st, k, c) => { if (st.tre && k === st.capo) dillo(st, 'ma il Capitano, in tre, non perde niente'); else { perdeBiscotto(st, k); dillo(st, `${lui(st, k)} perde una gemma`); } profVia(st, k, c, false); };
const CONTRO = {
  gl: (st, k, q) => { const m = st.segreto.mani[q]; if (!m.length) return; st.segreto.mani[k].push(m.splice(T.rnd(m.length), 1)[0]); dillo(st, `${lui(st, k)} ruba una carta ${alui(st, q)}`); },
  di: (st, k, q, x) => { const m = st.segreto.mani[q]; if (x === 'm' ? !m.length : !leva(st.tavola[q], x)) return; const c = x === 'm' ? m.splice(T.rnd(m.length), 1)[0] : x; butta(st, c); dillo(st, `${lui(st, q)} butta ${detta(c)}`); },
  im: (st, k, q, x) => { if (!leva(st.tavola[q], x)) return; st.segreto.mani[k].push(x); dillo(st, `${lui(st, k)} si prende ${detta(x)}${q === k ? '' : ` di ${lui(st, q)}`}`); },
  te: (st, k, q) => { if (st.vita[q] > 1) st.coda.unshift({ f: 'ferite', q, n: 1, da: k, causa: 'testata' }); }
};
// le carte che non sono cuscini, quando si giocano
const E = {
  ur: (st, k) => { st.coda.unshift({ f: 'addosso', da: k, chi: investiti(st, k), presi: [] }); }, so: (st, k) => { st.coda.unshift({ f: 'solletico', da: k, chi: investiti(st, k), presi: [] }); },
  la: (st, k) => { st.vita[k] = st.max[k]; dillo(st, 'e riprende tutte le energie'); st.coda.unshift({ f: 'dona', q: k, perche: 'la' }); },
  bi: (st, k) => pesca(st, k, 2), sp: (st, k) => { pesca(st, k, 3); altri(st, k).forEach(q => prendi(st, q, 1)); dillo(st, 'e tutti gli altri una'); },
  te: (st, k, q) => { st.coda.unshift({ f: 'ferite', q: k, n: 1, da: null, causa: 'paga' }, { f: 'contro', id: 'te', da: k, q }); },
  fa: (st, k) => { st.segreto.mostrate = []; st.coda.unshift({ f: 'mostra', da: k, chi: altri(st, k).filter(q => !fuoriTiro(st, q)) }); }
};
['gl', 'di', 'im'].forEach(id => { E[id] = (st, k, q, cosa) => { st.coda.unshift({ f: 'contro', id, da: k, q, cosa }); }; });

// ---- le risposte. x arriva da fuori: si controlla sempre. Tornano true se vale
const lista1 = (x, l) => Array.isArray(x) && x[0] === 'c' && l.includes(x[1]);
const persona = (x, l) => Array.isArray(x) && x[0] === 'q' && l.includes(x[1]);
const aChi = (st, t) => t.perche === 'la' ? altri(st, t.q) : [t.q, ...altri(st, t.q)];
const difende = (st, t, q, x, nulla) => {
  if (x === 'prendo') { nulla(); return true; } const m = st.segreto.mani[q]; if (!lista1(x, pari(st, q, m, t))) return;
  leva(m, x[1]); butta(st, x[1]); st.suono = st.suono || 'tic'; dillo(st, `${lui(st, q)} ${t.f === 'solletico' ? 'butta' : 'si para con'} ${detta(x[1])}`); giocata(st, q, x[1]); return true;
};
const inGruppo = (st, t, q, x) => difende(st, t, q, x, () => t.presi.push(q));
const RISP = {
  ruolo: (st, t, q, x) => x === 'ok',
  multa: (st, t, q, x) => {
    if (x === 'perdo') { multa(st, q, t.c); return true; } const m = st.segreto.mani[q]; if (!lista1(x, m.filter(cuscino))) return;
    leva(m, x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta ${detta(x[1])}`); profVia(st, q, t.c, true); return true;
  },
  riciclo: (st, t, q, x) => {
    if (x !== 'si' && x !== 'no') return; const c = x === 'si' && st.segreto.scarti.pop(); if (c) { st.segreto.mani[q].push(c); dillo(st, `${lui(st, q)} prende ${detta(c)} dagli scarti`); }
    st.coda.unshift({ f: 'pesca', q, chiesto: 1, presa: c ? 1 : 0 }); return true;
  },
  dona: (st, t, q, x) => { if (!persona(x, aChi(st, t))) return; pesca(st, x[1], 1); return true; },
  colpo: (st, t, q, x) => {
    if (!difende(st, t, q, x, () => centra(st, t))) return; if (x === 'prendo') return true;
    atterra(st, t.c); if (tipo(x[1]) === 'co' && tipo(t.c) !== 'bu') st.coda.unshift({ f: 'rimbalzo', q: t.da, da: q }); return true;
  },
  rimbalzo: (st, t, q, x) => difende(st, t, q, x, () => st.coda.unshift({ f: 'ferite', q, n: 1, da: t.da, causa: 'rimbalzo' })),
  addosso: inGruppo, solletico: inGruppo,
  fratello: (st, t, q, x) => { const n = Array.isArray(x) && x[0] === 'n' ? x[1] : -1; if (!Number.isInteger(n) || n < 0 || n > t.mie) return; st.coda.unshift({ ...t, f: 'ferite', fr: n }); return true; },
  appiccica: (st, t, q, x) => { const m = st.segreto.mani[q]; if (!lista1(x, m)) return; leva(m, x[1]); butta(st, x[1]); dillo(st, `e a ${lui(st, q)} si appiccica ${detta(x[1])}`); return true; },
  attrice: (st, t, q, x) => {
    if (x === 'no') { CONTRO[t.id](st, t.da, q, t.cosa); return true; } const m = st.segreto.mani[q]; if (!lista1(x, m.filter(c => segno(c) === 's'))) return;
    leva(m, x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta un 🍅: *non succede niente*`); return true;
  },
  mostra: (st, t, q, x) => {
    const m = st.segreto.mani[q]; if (Array.isArray(x) && x[0] === 's') { if (!ab(st, q, 'attrice') || !m.includes(x[1]) || segno(x[1]) !== 's') return; leva(m, x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta un 🍅 e non mostra niente`); return true; }
    if (!lista1(x, m)) return; st.segreto.mostrate.push([q, x[1]]); return true;
  },
  prendi: (st, t, q, x) => {
    const y = Array.isArray(x) && x[0] === 'c' && t.carte.find(z => z[1] === x[1]); if (!y || !leva(st.segreto.mani[y[0]], y[1])) return;
    st.segreto.mani[q].push(y[1]); dillo(st, `${lui(st, q)} prende ${detta(y[1])} ${alui(st, y[0])}`); return true;
  },
  scarta: (st, t, q, x) => {
    const m = st.segreto.mani[q].slice(), l = Array.isArray(x) && x[0] === 'l' && x[1]; if (!Array.isArray(l) || l.length !== t.n || !l.every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; butta(st, ...l); dillo(st, `${lui(st, q)} butta ${carte(l.length)}`); return true;
  }
};
const PIGRO = {
  ruolo: () => 'ok', multa: (st, t, q) => ['c', st.segreto.mani[q].find(cuscino)], riciclo: () => 'no', dona: (st, t) => ['q', aChi(st, t)[0]], colpo: () => 'prendo', rimbalzo: () => 'prendo', addosso: () => 'prendo', solletico: () => 'prendo',
  fratello: (st, t) => ['n', t.mie], appiccica: (st, t, q) => ['c', st.segreto.mani[q][0]], attrice: () => 'no', mostra: (st, t, q) => ['c', st.segreto.mani[q][0]], prendi: (st, t) => ['c', t.carte[0][1]], scarta: (st, t, q) => ['l', st.segreto.mani[q].slice(0, t.n)]
};

// ---- il proprio turno: 'fine', ['g', carta, su chi, quale], ['a', su chi, quale]
const turno = (st, k, x) => {
  const m = st.segreto.mani[k];
  if (x === 'fine') { st.coda.push({ f: 'scarta', q: k }, { f: 'chiudi' }); return avanti(st); }
  if (!Array.isArray(x)) return;
  if (x[0] === 'a') {
    if (!mosse(st, k)) return; const [, su, c] = x, paga = { f: 'ferite', q: k, n: 1, da: null, causa: 'paga' };
    if (ab(st, k, 'insonne')) { dillo(st, `${lui(st, k)} resta sveglio per una carta`); st.coda.unshift(paga, { f: 'pesco', q: k, n: 1 }); }
    else if (ab(st, k, 'ordinata')) { if (!leva(st.tavola[k], c)) return; butta(st, c); dillo(st, `${lui(st, k)} mette in ordine ${detta(c)}`); pesca(st, k, 2); }
    else { if (!SU.im(st, k).includes(su) || !st.tavola[su].includes(c)) return; st.usi.ml = 1; st.coda.unshift(paga, { f: 'contro', id: 'im', da: k, q: su, cosa: c }); }
    return avanti(st);
  }
  const [che, c, su, cosa] = x; if (che !== 'g' || !m.includes(c) || !va(st, k, c)) return;
  const id = tipo(c), l = bersagli(st, k, c); if (l && !l.includes(su)) return;
  if (id === 'di' && !(su === k ? st.tavola[k] : cose(st, su)).includes(cosa) || id === 'im' && !st.tavola[su].includes(cosa)) return;
  leva(m, c); conta(st); dillo(st, `${lui(st, k)} gioca ${detta(c)}${!l || su === k ? '' : ` ${genere(c) === 'x' ? 'davanti' : 'contro'} ${genere(c) === 'x' ? alui(st, su) : lui(st, su)}`}`); st.suono = 'tic';
  if (cuscino(c)) { if (!gratis(st, k, c)) st.tirati++; if (id === 'ae') st.extra++; st.volo.push(c); st.coda.unshift({ f: 'colpo', q: su, da: k, c }); }
  else if (genere(c) === 'p') st.tavola[k].push(c); else if (genere(c) === 'x') st.tavola[su].push(c); else { butta(st, c); E[id](st, k, su, cosa); }
  giocata(st, k, c); return avanti(st);
};

// ---- la partita
const CARTE_INIZIO = [4, 5, 5, 6, 6, 7, 7, 8];
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, tre = n === 3;
  const ruoli = T.shuffle([...QUANTI[n]]), capo = ruoli.indexOf('c'), stelle = nomi.map(() => 0), dai = (r, l) => ruoli.forEach((x, q) => { if (x === r) stelle[q] = l.pop(); });
  dai('i', T.shuffle(ruoli.filter(r => r === 'i').map((_, i) => i + 1).concat(tre ? [] : [ruoli.filter(r => r === 'i').length + 1])));   // una carta Ladro resta fuori: nessuno sa se ha più stelle di tutti
  dai('a', T.shuffle([1, 3, 1, 3, 1, 3])); dai('s', T.shuffle(SONNO[n] || []));
  const base = Object.keys(TIPI), nuovi = Object.keys(TIPI2), chi = T.shuffle(cfg.notte ? [...base, ...nuovi] : base).slice(0, n);
  const pers = T.shuffle(chi), max = pers.map(p => TUTTI[p][2]), carte = [...MAZZO, ...(cfg.notte ? NOTTE : [])], mazzo = T.shuffle(carte);
  const st = {
    cfg, nomi, tre, pers, max, vita: max.slice(), capo, turno: capo, giro: 1, bis: nomi.map((_, q) => (q === capo ? tre ? 6 : 5 : n < 6 ? 3 : 4) + (cfg.bis ?? 1) - 1), tavola: nomi.map(() => []), palesi: ruoli.map(r => tre || r === 'c' ? r : null),
    tirati: 0, extra: 0, usi: {}, colpiti: [], crolli: nomi.map(() => 0), volo: [], diario: [], coda: [{ f: 'ruolo', chi: posti({ nomi }) }, { f: 'via' }], ora: null, quante: [],
    vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : nomi.map(() => 0), segreto: { ruoli, stelle, mazzo, scarti: [], mostrate: [], mani: nomi.map((_, q) => mazzo.splice(-CARTE_INIZIO[(q - capo + n) % n])) }
  };
  avanti(st); return st;
};
const ORDINE = Object.keys(CARTE), ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(tipo(a)) - ORDINE.indexOf(tipo(b)) || a.localeCompare(b));
g.privato = (st, j) => {
  const k = j === null ? st.tocca : j, S = st.segreto, r = S.ruoli[k], s = S.stelle[k], n = st.nomi.length; if (k === undefined) return { m: [], r: null, d: '' };
  const d = r === 's' ? s > 1 ? `Alla fine le tue gemme valgono <b>${s === 2 ? 'doppio' : 'triplo'}</b>` : 'Alla fine le tue gemme valgono <b>una</b>, quelle dell\'altro Clandestino il doppio' : r === 'c' && st.tre ? 'Alla fine le tue gemme valgono <b>doppio</b>' : r === 'a' && [4, 6].includes(n) ? st.cfg.notte && s === 1 ? 'Alla fine valgono doppio le gemme <b>del Capitano</b>: proteggilo' : 'Alla fine le tue gemme valgono <b>doppio</b>'
    : r === 'i' && STELLA.includes(n) ? `Hai <b>${'⭐'.repeat(s)}</b>: se nessun altro Ladro ne ha di più, le tue gemme valgono doppio` : '';
  return { m: ordina(S.mani[k]), r, d };
};
g.mancano = st => st.ora && st.ora.chi ? st.ora.chi : [];
g.mossa = (st, j, x) => {
  if (st.finita) return;
  const t = st.ora;
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.ha = st.tocca; st.fase = t ? t.f : 'turno'; return true; }
  const insieme = t && t.chi && st.cfg.tel && t.chi.length > 1; if (!insieme) st.colpiti = []; st.segna = !t; st.girato = false;
  if (x === 'salta') {
    if (j !== -1) return; if (!t) return turno(st, st.turno, 'fine');
    (t.chi ? st.cfg.tel ? t.chi.slice() : [t.chi[0]] : [t.q]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); if (t.chi) st.coda.unshift(t); return avanti(st);
  }
  if (st.fase === 'copri' || x === 'tempo') return;
  if (!t) return T.tua(st, j) ? turno(st, st.turno, x) : undefined;
  const q = t.chi ? j === null ? t.chi[0] : j : t.q; if (t.chi ? !t.chi.includes(q) : !T.tua(st, j)) return;
  if (!risponde(st, t, q, x)) return; if (t.chi) st.coda.unshift(t); avanti(st); return insieme && st.ora === t ? 'resta' : true;
};
g.prova = { va, bersagli, pari, cose, mosse, danni, dist, altri, posti, fuoriTiro, investiti, volte, camera, aChi, tiriMax, PIGRO, SU, tipo, genere, segno, TUTTI, andato };
// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
let segni = false;   // i segni sulle carte si vedono solo con «Spazio profondo»: senza non servono a niente
const colore = c => ({ w: 'coral', r: 'blu', a: 'lemon', p: 'mint', x: 'viola' })[genere(c)];
const disegno = (c, nastro) => {
  const [n, d, , , a, v] = CARTE[tipo(c)], sotto = nastro || (cuscino(c) ? `🎯${a > 8 ? '∞' : a} 💥${v === 'b' ? '💎' : v === 'p' ? '📌' : v}` : '');
  return `${sotto ? `<s class="pp-r">${sotto}</s>` : ''}${segni ? `<s class="pp-s">${SEGNI[segno(c)][0]}</s>` : ''}${'px'.includes(genere(c)) ? '<s class="pp-p">📌</s>' : ''}${T.spazio(n, `<span class="pp-e">${d}</span>`)}`;
};
const cartaH = (c, o = {}) => T.tavolo.carta(CARTE[tipo(c)][0], disegno(c, o.nastro), colore(c), { c, classe: 'cu', ...o });
const cosaFa = c => {
  const [, , ge, testo, a, v] = CARTE[tipo(c)];
  return ge !== 'w' ? `${testo}.${ge === 'p' ? ' 📌 Resta davanti a te.' : ''}` : `Arriva ${a > 8 ? '<b>dappertutto</b>' : `fino a <b>${a} post${a > 1 ? 'i' : 'o'}</b>`}${typeof v === 'number' ? ` e toglie <b>${energie(v)}</b>` : ''}.${testo ? ` ${testo}.` : ''}`;
};
const scheda = (i, k, t, d) => `<div class="pp-scheda"><i>${T.spazio(t, i)}</i><div><small>${k}</small><b>${t}</b><p>${d}</p></div></div>`;
const cartaRuolo = (r, d) => scheda(RUOLI[r][1], 'Il tuo ruolo', RUOLI[r][0], `${RUOLI[r][2]}.${d ? ` ${d}.` : ''}`);
const cartaTipo = (p, k = 'Chi sei') => scheda(TUTTI[p][1], k, TUTTI[p][0], `${TUTTI[p][3]}.`);
const forze = (st, q) => sveglio(st, q) ? `⚡${st.vita[q]}` : '😵';
// in tanti il numero di carte si vede solo quando è zero (fuori tiro): se no non ci sta
const gente = st => `<ul class="pp-gente cu-gente${st.nomi.length > 6 ? ' tanti' : ''}">${posti(st).map(q => {
  const roba = st.tavola[q].map(c => T.spazio(nomeC(c), CARTE[tipo(c)][1])).join('');
  return `<li><button data-chi="${q}" class="${q === st.turno ? 'y' : ''}${sveglio(st, q) && !andato(st, q) ? '' : ' x'}${st.colpiti.includes(q) ? ' colpito' : ''}"><span>${st.palesi[q] ? RUOLI[st.palesi[q]][1] : ''}${nome(st, q)}</span>${roba ? `<i>${roba}</i>` : ''}<em>${forze(st, q)} 💎${st.bis[q]}${st.nomi.length > 6 && st.quante[q] ? '' : ` <b>${st.quante[q]}</b>`}</em></button></li>`;
}).join('')}</ul>`;
const frase = l => l.map(x => `${T.detto(x.replace(/^[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]\*?$/.test(x) ? '' : '.'}`).join(' ');
// appena cambia il turno si vede ancora com'è finito quello di prima
const novita = (st, n) => { const d = st.diario, u = d[d.length - 1] || [], p = d[d.length - 2]; return frase((st.girato && p ? [...p, ...u.slice(1)] : u).slice(-n)); };
const ultimo = st => st.diario.length ? `<button class="pp-ultimo" data-storia data-vivo>${novita(st, 3)}</button>` : '';
const diario = st => `<button class="tv-tappeto pp-diario" data-storia aria-label="Cosa è successo">${st.cima ? `<div class="pp-cima">${cartaH(st.cima)}</div>` : ''}<p class="tv-log">${novita(st, 5)}</p></button>`;
// il ruolo resta nascosto finché non lo si chiede: accanto c'è gente
const ioRiga = (st, q) => { const p = TUTTI[st.pers[q]]; return `<div class="pp-io"><button class="btn alt" data-chi="${q}"><i>${T.spazio(p[0], p[1])}</i><span>${p[0]}<small>${sveglio(st, q) ? '⚡'.repeat(st.vita[q]) : '😵 a terra'}</small></span></button><button class="btn alt" data-ruolo aria-label="Il tuo ruolo">🎭 Ruolo</button></div>`; };
const griglia = h => `<div class="tv-mano pp-mano">${h}</div>`;
const mano = (m, si = () => false) => m.length ? griglia(m.map(c => cartaH(c, { tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>';
const davanti = (st, q) => st.tavola[q].length ? `<p class="fase giorno">Davanti a te</p>${griglia(st.tavola[q].map(c => cartaH(c, { tasto: true })).join(''))}` : '';
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k)));
const lista = (st, l, attr = 'k', nota = q => `${forze(st, q)} 💎${st.bis[q]} <b class="tv-q">${st.quante[q]}</b>`) => `<div class="pp-lista${l.length > 7 ? ' due' : ''}">${l.map(q => `<button class="btn alt" data-${attr}="${q}"><span>${st.palesi[q] ? RUOLI[st.palesi[q]][1] : ''}${nome(st, q)}</span><em>${nota(q)}</em></button>`).join('')}</div>`;
// quale carta di uno: 'm' è una a caso dalla mano
const quale = (st, q, l, fn) => l.length < 2 ? fn(l[0]) : foglio(`Quale carta di ${nome(st, q)}?`, griglia(l.map(c => c === 'm' ? '<button data-k="m" class="cg si" style="--c:var(--bg3)"><i><span class="pp-e">🫱</span></i><b>Dalla mano, a caso</b></button>' : `<button data-k="${c}" class="cg cu si" style="--c:var(--${colore(c)})"><i>${disegno(c)}</i><b>${CARTE[tipo(c)][0]}</b></button>`).join('')), fn);
// chi è uno, da vicino
const dettagli = (st, q, j) => {
  const io = j === null ? st.tocca : j, r = st.palesi[q];
  T.sheet(`<h3>${r ? RUOLI[r][1] + ' ' : ''}${nome(st, q)}</h3><p class="pp-vite">${sveglio(st, q) ? `⚡ ${st.vita[q]} su ${st.max[q]}` : '😵 A terra fino al suo turno'} · 💎 ${st.bis[q]} · ${st.quante[q] ? carte(st.quante[q]) : 'niente carte'}${r ? `<br><b>${RUOLI[r][0]}</b>` : ''}</p>
    ${io === undefined || io === q ? '' : `<p class="pp-dist">${fuoriTiro(st, q) ? `È <b>fuori tiro</b>: ${sveglio(st, q) ? 'non ha carte' : 'sta a terra'}. Le lame non arrivano` : `Da ${j === null ? nome(st, io) : 'te'} dista <b>${dist(st, io, q)}</b>`}</p>`}${cartaTipo(st.pers[q], '')}
    ${st.tavola[q].length ? `<div class="tv-guida pp-g">${st.tavola[q].map(c => `<div>${cartaH(c)}<p><strong>${nomeC(c)}</strong>${CARTE[tipo(c)][3]}.</p></div>`).join('')}</div>` : ''}<button class="btn" data-close>Chiudi</button>`, st.nomi[q]);
};
const ascolta = (el, st, j, mio) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.bis ? v.st : st, c = e.target.closest('[data-chi]');
  if (c) dettagli(s, +c.dataset.chi, j);
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
  else if (e.target.closest('[data-ruolo]')) T.sheet(`${cartaRuolo(mio.r, mio.d)}<button class="btn" data-close>Nascondi</button>`, 'Il tuo ruolo');
});
const perche = (st, k, c) => {
  const id = tipo(c), n = tiriMax(st, k);
  if (cuscino(c)) return st.tirati >= n && !gratis(st, k, c) ? n > 1 ? `Hai già usato <b>${n} lame</b>.` : 'Hai già usato la lama di questo turno.' : `Nessuno a portata: arrivi fino a <b>${gittata(st, k, c)}</b>.`;
  return { ri: 'Si gioca <b>quando ti colpiscono</b> con una lama.', co: 'Si gioca <b>quando ti colpiscono</b> con una lama.', te: st.vita[k] < 2 ? 'Hai una sola energia.' : 'Nessuno ne ha abbastanza.', gl: 'Nessuno ha carte in mano.', di: 'Nessuno ha carte.', im: 'Nessuno ha carte 📌.', pr: 'La bomba è già in giro.' }[id] || 'Sono tutti fuori tiro.';
};
const spiegata = (st, k, c, si) => [`${cosaFa(c)}${si ? '' : ` <b>${perche(st, k, c)}</b>`}`, nomeC(c), colore(c)];
const giocaCarta = (st, k, c, invia) => {
  const l = bersagli(st, k, c), via = (su, cosa) => { T.closeSheet(); invia(['g', c, su ?? null, cosa ?? null]); }; if (!l) return via();
  foglio(cuscino(c) ? 'Chi colpisci?' : genere(c) === 'x' ? 'Davanti a chi?' : 'A chi?', lista(st, l, 'k', cuscino(c) ? q => `${forze(st, q)} 💥${danni(st, k, q, c)}` : undefined), q => { const id = tipo(c), z = st.tavola[+q]; if (id === 'di') quale(st, +q, +q === k ? z : cose(st, +q), x => via(+q, x)); else if (id === 'im') quale(st, +q, z, x => via(+q, x)); else via(+q); });
};
const mossaMia = (st, k, invia) => {
  const via = (su, c) => { T.closeSheet(); invia(['a', su ?? null, c ?? null]); };
  if (ab(st, k, 'insonne')) via(); else if (ab(st, k, 'ordinata')) quale(st, k, st.tavola[k], c => via(k, c)); else foglio('Di chi la prendi?', lista(st, SU.im(st, k)), q => quale(st, +q, st.tavola[+q], c => via(+q, c)));
};
// una carta da scegliere fra quelle buone. no: il tasto per non farlo, e cosa manda; vieta: è rosso
const unaSola = (m, si, testo, dice, no, manda1 = 'no', vieta = '') => [mano(m, si), `${spiega(testo)}<button class="btn big${vieta}" id="ok"${no ? '' : ' disabled'}>${no || 'Scegli una carta'}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
  tocchi(el, (c, ok) => [`${cosaFa(c)}${ok ? '' : ' <b>Qui non va.</b>'}`, nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.disabled = !s && !no; b.textContent = s ? `${dice} «${nomeC(s)}»` : no || 'Scegli una carta'; if (vieta) b.classList.toggle('vieta', !s); }, c => via(['c', c]));
  b.onclick = () => via(s ? ['c', s] : manda1);
}];
const difesa = (testo, n) => (st, t, mio, k) => { const l = pari(st, k, mio.m, t), x = n(st, t, k); return unaSola(mio.m, c => l.includes(c), testo(st, t, k), t.f === 'solletico' ? 'Butta' : 'Parati con', x >= st.vita[k] ? 'Niente: finisco a terra' : `Niente: ${energie(x)} in meno`, 'prendo', ' vieta'); };
const suQ = (el, manda) => { alto(el); el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { b.disabled = true; manda(['q', +b.dataset.q]); }); };
const titolo = (st, t) => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](st, t) : COMPITI[t.f][0];
// [il titolo per chi deve rispondere, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  ruolo: ['Chi sei?', 'guarda chi è', () => ['', '']],
  multa: ['La bomba sta per scoppiare!', 'ha la bomba in mano', (st, t, mio) => unaSola(mio.m, cuscino, 'Butta <b>una lama</b>, o perdi una gemma.', 'Butta', 'Perdo una gemma', 'perdo', ' vieta')],
  riciclo: ['La prendi dagli scarti?', 'guarda negli scarti', st => [`<div class="tv-una cu-una">${st.cima ? cartaH(st.cima) : ''}</div>`, `${spiega(st.cima ? cosaFa(st.cima) : '')}<button class="btn big" id="ok" data-x="si">Prendila</button><button class="btn alt" id="no" data-x="no">No, tutte dal mazzo</button>`]],
  dona: ['Chi pesca una carta?', 'sceglie chi pesca', (st, t) => [`<p class="nota">${t.perche === 'la' ? 'Pasto caldo: <b>un altro</b> pesca una carta' : 'La tua Radio: <b>chi vuoi</b> pesca una carta, anche tu'}</p>${lista(st, aChi(st, t), 'q')}`, '', suQ]],
  colpo: ['Ti attaccano!', 'deve pararsi', difesa((st, t) => `<b>${nome(st, t.da)}</b> ti colpisce con «${nomeC(t.c)}». ${tipo(t.c) === 'bu' ? 'Si para solo buttando <b>una lama</b>.' : T.opz.aiuti ? 'Tocca una carta che <b>brilla</b> per pararti.' : 'Hai una carta per <b>pararti</b>?'}`, (st, t, k) => danni(st, t.da, k, t.c))],
  rimbalzo: ['Rimbalza su di te!', 'deve pararsi dalla sua stessa lama', difesa((st, t) => `<b>${nome(st, t.da)}</b> ti ha rimandato indietro il colpo. Parati anche tu!`, () => 1)],
  addosso: ['Tutti addosso!', '', difesa((st, t) => `Lo ha detto <b>${nome(st, t.da)}</b>. Gioca uno <b>Scudo</b>, o perdi un'energia.`, () => 1)],
  solletico: ['Fumogeno!', '', difesa((st, t) => `Lo ha lanciato <b>${nome(st, t.da)}</b>. Butta una <b>lama</b>, o perdi un'energia.`, () => 1)],
  fratello: ['Ci pensa il Robottino?', 'guarda il Robottino', (st, t) => [`<div class="who corto"><p class="s">${T.spazio('robottino')}</p><p>Stai per perdere <b>${energie(t.n)}</b>. ${t.mie > 1 ? 'Ogni Robottino' : 'Il Robottino'} se ne prende <b>una</b>, poi si butta.</p></div>`, Array.from({ length: t.mie + 1 }, (_, i) => t.mie - i).map(i => `<button class="btn ${i === t.mie ? 'big' : 'alt'}" data-n="${i}">${i ? t.mie > 1 ? `Ne uso ${i}` : 'Sì, la perde lui' : 'No, la perdo io'}</button>`).join(''), (el, manda) => { alto(el); el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { b.disabled = true; manda(['n', +b.dataset.n]); }); }]],
  appiccica: ['Sei tutto appiccicoso!', 'butta una carta', (st, t, mio) => unaSola(mio.m, () => true, 'Ti è rimasta attaccata <b>una carta</b>: buttala.', 'Butta')],
  attrice: ['Fai finta di niente?', 'può fare finta di niente', (st, t, mio) => unaSola(mio.m, c => segno(c) === 's', `<b>${nome(st, t.da)}</b> gioca «${CARTE[t.id][0]}» contro di te. Butta una <b>☄️</b> e non ti succede niente.`, 'Butta', 'Lascio fare')],
  mostra: ['Mostra una carta', '', (st, t, mio, k) => { const [a, b, f] = unaSola(mio.m, () => true, `Tutti ne mostrano una: <b>${nome(st, t.da)}</b> ne prende <b>una sola</b>.`, 'Mostra'), s = ab(st, k, 'attrice') && mio.m.find(c => segno(c) === 's'); return [a, b + (s ? '<button class="btn alt" id="finta">Butto una ☄️ e non mostro niente</button>' : ''), (el, manda) => { f(el, manda); const y = el.querySelector('#finta'); if (y) y.onclick = () => { y.disabled = true; manda(['s', s]); }; }]; }],
  prendi: ['Quale prendi?', 'sceglie una carta', (st, t) => [griglia(t.carte.map(([q, c]) => cartaH(c, { tasto: true, si: true, nastro: nome(st, q) })).join('')), `${spiega('Una <b>la prendi tu</b>. Le altre tornano ai loro padroni.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, unaSola([], null, '', 'Prendi')[2]]],
  scarta: ['Troppe carte in mano', 'butta le carte di troppo', (st, t, mio) => [mano(mio.m, () => true), `${spiega(`A fine turno se ne tengono <b>sette</b>: scegline <b>${t.n}</b> da buttare.`)}<button class="btn big" id="ok" disabled>Scegline ${t.n}</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')];
    tasti.forEach((x, i) => x.onclick = () => { if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === t.n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); } x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); b.disabled = l.length !== t.n; b.textContent = b.disabled ? `Scegline ${t.n}` : `Butta ${carte(t.n)}`; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['l', l.map(i => mio.m[i])]); };
  }]]
};
const SQUADRE = { c: ['comandante', 'Vince l\'equipaggio!'], i: ['ladro', 'Vincono i Ladri!'], s: ['clandestino', 'Vince il Clandestino!'] };
g.scena = (st, j, capo) => {
  segni = !!st.cfg.notte;
  const k = st.tocca, t = st.ora, insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j, chi = k === undefined ? '' : nome(st, k);
  const m = f => (el, manda, nuovo) => { ascolta(el, st, j, mio); (f || alto)(el, manda, nuovo); };
  if (st.fase === 'fine') {
    const s = SQUADRE[st.chi], l = posti(st).sort((a, b) => st.conto[b].p - st.conto[a].p);
    return [`<div class="who"><p class="lead">${st.chi === 's' && st.vince.length > 1 ? 'Vincono i Topi!' : s[1]}</p><p class="n">${T.elenco(st.vince.map(q => nome(st, q)))}</p></div><div class="cu-tot">${Object.entries(st.tot).sort((a, b) => b[1] - a[1]).map(([x, n]) => `<div class="${x === st.chi ? 'y' : ''}"><i>${T.spazio(SQUADRE[x][0])}</i><b>${n}</b></div>`).join('')}</div>${st.unico !== undefined ? `<p class="nota">${nome(st, st.unico)} non è a terra, tutti gli altri sì: vince la sua squadra</p>` : st.malus ? '<p class="nota">L\'ultimo colpo era contro un compagno: <b>tre punti in meno</b> a ' + SQUADRE[st.malus][0] + '</p>' : ''}
      <ul class="res cu-res">${l.map(q => { const c = st.conto[q]; return `<li class="${st.vince.includes(q) ? 'y' : ''}"><span>${RUOLI[st.palesi[q]][1]} ${nome(st, q)}<small>💎${c.b}${c.x > 1 ? ` × ${c.x}` : ''}${c.d ? ` + ${c.d}` : ''}</small></span><b>${c.p}</b></li>`; }).join('')}</ul>`, T.fineTasti(capo), alto];
  }
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${t && t.f === 'ruolo' ? '' : gente(st) + diario(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t && t.f !== 'ruolo' ? `<p>${titolo(st, t)}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">${t && t.f === 'ruolo' ? 'Vedi chi sei' : 'Vedi le tue carte'}</button>`, m()];
  if (st.fase === 'ruolo') return mia ? [`${riga(true, 'Chi sei?', 'non farlo vedere')}${cartaRuolo(mio.r, mio.d)}${cartaTipo(st.pers[io], `Energie: ${st.max[io]} · Saette: ${st.bis[io]}`)}`, '<button class="btn big" id="ok" data-x="ok">Ho capito</button>', m()] : [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}${cartaTipo(st.pers[j])}`, '', m()];
  const sopra = `<div class="tv-vivo" data-vivo>${gente(st)}${diario(st)}</div>`;
  if (t && mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, io); return [`${riga(true, titolo(st, t), j === null ? chi : '')}${t.f === 'dona' ? '' : ultimo(st)}${mezzo}${ioRiga(st, io)}`, basso, m(mount)]; }
  const l = mio.m, guarda = m(el => { alto(el); tocchi(el, c => [cosaFa(c), nomeC(c), colore(c)]); }), sotto = j === null ? '' : ioRiga(st, j) + mano(l) + davanti(st, j);
  if (t) return [`${insieme ? riga(false, t.f === 'mostra' ? 'Ognuno mostra una carta' : titolo(st, t)) : riga(false, `${chi} ${COMPITI[t.f][1]}`)}${sopra}${insieme ? T.contano(st, t.chi, '') : ''}${t.f === 'prendi' ? griglia(t.carte.map(([q, c]) => cartaH(c, { nastro: nome(st, q) })).join('')) : ''}${sotto}`, spiega('Tocca una carta o una persona per sapere cosa fa.'), guarda];
  if (!mia) return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${sopra}${sotto}`, spiega(sveglio(st, j) ? 'Non tocca a te. Tocca una carta o una persona per sapere cosa fa.' : '😵 Sei a terra: finché non tocca a te <b>non ti può colpire nessuno</b>.'), guarda];
  // il turno
  const si = c => va(st, io, c), mossa = mosse(st, io), ne = tiriMax(st, io) - st.tirati, troppe = l.length - 7;
  return [`${riga(true, 'Tocca a te!', `${forze(st, io)} 💎${st.bis[io]}`)}${ultimo(st)}${mano(l, si)}${davanti(st, io)}${ioRiga(st, io)}<div data-vivo>${gente(st)}</div>`,
    `${spiega(!T.opz.aiuti ? `Gioca quante carte vuoi. ${ne > 0 ? `Lame da usare: <b>${ne}</b>.` : 'Lame <b>finite</b>.'}${troppe > 0 ? ` Se finisci adesso ne butti <b>${troppe}</b>.` : ''}` : l.some(si) ? `Gioca le carte che <b>brillano</b>, quante vuoi. ${ne > 0 ? `Lame da usare: <b>${ne}</b>.` : 'Lame <b>finite</b>.'}` : troppe > 0 ? `Non hai altro da giocare. Ne butterai <b>${troppe}</b>.` : 'Non hai altro da giocare.')}<button class="btn big" id="ok">Fine turno</button>${mossa ? `<button class="btn alt" id="mossa">${T.spazio(TUTTI[st.pers[io]][0], TUTTI[st.pers[io]][1])} ${mossa}</button>` : ''}`, m((el, manda) => {
      alto(el); const b = el.querySelector('#ok'), a = el.querySelector('#mossa'), invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
      tocchi(el, c => l.includes(c) ? spiegata(st, io, c, si(c)) : [cosaFa(c), nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.textContent = s ? `Gioca «${nomeC(s)}»` : 'Fine turno'; }, c => giocaCarta(st, io, c, invia));
      b.onclick = () => s ? giocaCarta(st, io, s, invia) : invia('fine'); if (a) a.onclick = () => mossaMia(st, io, invia);
    })];
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(); segni = false;
  const guida = l => `<div class="tv-guida pp-g">${[...new Set(l.map(tipo))].map(id => `<div>${cartaH(id + 's0')}<p><strong>${CARTE[id][0].replace(/\u00AD/g, '')}</strong>${cosaFa(id)}</p></div>`).join('')}</div>`, ragazzi = l => `<div class="pp-ruoli">${Object.values(l).map(([n, i, v, d]) => scheda(i, `⚡ ${v}`, n, `${d}.`)).join('')}</div>`;
  return `<ol><li>Ognuno ha un <b>ruolo segreto</b>. Si sa solo chi è il Capitano. C'è chi difende le gemme e chi le vuole rubare.</li></ol><div class="pp-ruoli">${Object.values(RUOLI).map(([n, i, d]) => scheda(i, '', n, `${d}.`)).join('')}</div>
    <ol start="2"><li>Nel tuo turno <b>peschi due carte</b> e giochi quelle che vuoi. Di lame ne usi <b>una sola</b>. A fine turno ne tieni sette.</li><li>Ogni lama dice <b>🎯 fin dove arriva</b>, contando i posti, e <b>💥 quante energie</b> ⚡ toglie. Ti colpiscono? Gioca uno <b>Scudo</b>.</li><li>Senza energie <b>finisci a terra</b> 😵 e dai <b>una gemma</b> 💎 a chi ti ha colpito. Al tuo turno ti rialzi con tutte le energie: <b>nessuno esce mai</b>.</li><li>Chi è a terra o non ha carte in mano è <b>fuori tiro</b>, e non conta per le distanze.</li><li>Quando uno resta <b>senza gemme</b> è finita: si scoprono i ruoli e vince la squadra che ne ha di più.</li></ol>
    <h4>Le carte</h4><p>📌 resta davanti</p>${guida(MAZZO)}${e.notte ? `<h4>Spazio profondo</h4><p>Quando una carta dice di <b>girarne una</b> si guarda il segno: ☄️ esce una volta su due, 🌙 una su quattro, 🪐 e 🛰️ una su otto. Chi finisce a terra butta anche <b>tante carte del mazzo</b> quante erano le sue energie.</p>${guida(NOTTE)}` : ''}
    <h4>Chi c'è</h4>${ragazzi({ ...TIPI, ...(e.notte ? TIPI2 : {}) })}
    <h4>Da sapere</h4><ol><li>Finito il mazzo si rimescola, e <b>ognuno perde una gemma</b>.</li><li>Se resta in piedi <b>uno solo</b>, vince subito la sua squadra.</li><li>Se la partita finisce perché hai steso <b>uno dei tuoi</b>, la tua squadra perde tre punti.</li><li>A pari punti vincono ${e.notte ? 'il <b>Capitano</b> coi suoi' : 'i <b>Ladri</b>, poi il Capitano'}.</li><li><b>In tre</b> il Capitano è da solo contro due Ladri: pesca una carta in più, usa una lama in più e le sue gemme valgono doppio.</li></ol>`;
} });
T.scena.gioco(g);
}
