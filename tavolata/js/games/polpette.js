{
// Guerra di polpette (0.40.0): ruoli segreti, distanze, colpi e schivate. La meccanica è quella della scatola coi ruoli del
// Far West (docs/espansioni.md, punto 3); la festa di compleanno, i nomi e i testi sono nostri.
// Motore: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se deve aspettare qualcuno (st.ora), RISP[f]
// legge la risposta. Quando la coda è vuota chi è di turno gioca (fase 'turno'). Le mani, i ruoli e il mazzo stanno in st.segreto.
const { RUOLI, QUANTI, SEMI, CARTE, MAZZO, DOPPIA, TIPI, TIPI2, SERATA, SCENA, FINALI, EVENTI, ESPANSIONI } = T.data.polpette;
const { turno: riga, spiega, tocchi } = T.tavolo;
const TUTTI = { ...TIPI, ...TIPI2 };
const tipo = c => c.slice(0, 2), valore = c => +c.slice(3), genere = c => CARTE[tipo(c)][2], nomeC = c => CARTE[tipo(c)][0];
const daTavola = c => genere(c) !== 'm';

const g = {
  id: 'polpette', min: 3, max: 16, name: 'Guerra di polpette', color: 'coral', meta: 'Da 3 · ruoli segreti e polpette che volano',
  icon: T.icon('<circle cx="42" cy="58" r="26"/><circle cx="34" cy="50" r="4" fill="var(--bg)"/><circle cx="50" cy="56" r="4" fill="var(--bg)"/><circle cx="38" cy="68" r="4" fill="var(--bg)"/><path d="M66 34l18-14M72 46l20-6M56 24l8-16" stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none"/>'),
  cosa: 'tengono le carte e il ruolo sul loro'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]));
g.auto = { meno: [[0, 0], [9, 1]], ombre: [[0, 0], [8, 1]] };
g.righe = c => ESP.riga() + T.segAuto('Chi esce', 'ombre', [[0, 'Guarda'], [1, 'Torna a dar fastidio']], c.ombre) + T.segAuto('Vite', 'meno', [[0, 'Normali'], [1, 'Una in meno']], c.meno);
g.leggi = () => ({ ombre: +(T.segv('ombre') ?? 0), meno: +(T.segv('meno') ?? 0), tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è, e quanto è lontano. Tutto quello che serve a chi gioca sta nello stato pubblico: funziona anche sul suo telefono
const nome = (st, q) => T.esc(st.nomi[q]);
const lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const vivo = (st, q) => st.vita[q] > 0;
const vivi = st => st.nomi.map((_, q) => q).filter(q => vivo(st, q));
const dentro = (st, q) => vivo(st, q) || st.ombra === q;   // ombra: chi è uscito e sta giocando il suo turno
const altri = (st, k) => { const n = st.nomi.length, l = []; for (let q = 1; q < n; q++) if (vivo(st, (k + q) % n)) l.push((k + q) % n); return l; };
const andato = (st, q) => (st.via || []).includes(q);   // ha chiuso l'app: subisce e basta
const ev = (st, x) => st.evento === x;
const ab = (st, q, x) => (st.copia[q] || st.pers[q]) === x && !ev(st, 'spumante');
const tav = (st, q) => ev(st, 'scivola') || q !== st.turno && ab(st, st.turno, 'sposa') ? [] : st.tavola[q];
const ha = (st, q, id) => tav(st, q).some(c => tipo(c) === id);
const seme = (st, c) => ev(st, 'cuori') ? 'c' : ev(st, 'picche') ? 'p' : c[2];
const dist = (st, a, b) => {
  const l = st.nomi.map((_, q) => q).filter(q => vivo(st, q) || q === a || q === b), d = Math.abs(l.indexOf(a) - l.indexOf(b));
  return Math.max(1, (ev(st, 'vicini') ? 1 : Math.min(d, l.length - d)) + ['se', 'st'].filter(x => ha(st, b, x)).length + ab(st, b, 'timida') - ['oc', 'bi'].filter(x => ha(st, a, x)).length - ab(st, a, 'vicina'));
};
const arma = (st, q) => tav(st, q).find(c => genere(c) === 'a');
const gittata = (st, q) => { const c = arma(st, q); return c ? CARTE[tipo(c)][4] : 1; };

// ---- cosa si può giocare
const MIRA = { po: 'arma', pe: 'arma', tf: 'uno', pl: 'uno', ce: 'uno', ru: 'uno', sp: 'chi', ga: 'chi', ml: 'chi', cr: 'chi', du: 'chi', ll: 'chi', fg: 'chi', ba: 'chi', oi: 'anche' };
const COSA = ['ru', 'sp', 'ga', 'ml', 'cr'], ALTRA = ['ll', 'tt', 'ml', 'bt', 'oi'], SCHIVA = ['sc', 'ss'], SCHIVA_V = ['vl', 'pa', 'cp', 'cc'];
const vale = (st, k, c) => tipo(c) === 'sc' && ab(st, k, 'gemella') ? 'po' : tipo(c);
const cose = (st, q) => [...(st.quante[q] ? ['m'] : []), ...st.tavola[q]];   // m: una a caso dalla mano
const immune = (st, q, c) => c && genere(c) === 'm' && seme(st, c) === 'q' && ab(st, q, 'schizzinoso');
const bersagli = (st, k, id, c) => (MIRA[id] === 'anche' ? vivi(st).filter(q => st.vita[q] < st.max[q]) : altri(st, k)).filter(q =>
  (MIRA[id] !== 'arma' || dist(st, k, q) <= gittata(st, k)) && (MIRA[id] !== 'uno' || dist(st, k, q) === 1) && (!COSA.includes(id) || cose(st, q).length) &&
  (q === k || !immune(st, q, c)) && (id !== 'ba' || (st.tre || q !== st.capo) && !st.tavola[q].some(x => tipo(x) === 'ba')));
const ferito = (st, q) => vivo(st, q) && st.vita[q] < st.max[q];
const polpettaSi = (st, k) => !ev(st, 'discorso') && (st.tirate < (ev(st, 'razione') ? 2 : 1) || ab(st, k, 'bambino') || !!arma(st, k) && tipo(arma(st, k)) === 'ca');
const va = (st, k, c) => {
  const id = vale(st, k, c), t = genere(c);
  if (st.seme && seme(st, c) !== st.seme) return false;
  if (t !== 'm') return !ev(st, 'pieno') && (id === 'ba' ? bersagli(st, k, id, c).length > 0 : !st.tavola[k].some(x => tipo(x) === id));
  if (id === 'po') return polpettaSi(st, k) && bersagli(st, k, id, c).length > 0;
  if (SCHIVA.includes(id)) return false;
  if (id === 'to') return ferito(st, k) && vivi(st).length > 2 && !ev(st, 'dieta');
  if (id === 'br') return vivi(st).some(q => ferito(st, q));
  if (ALTRA.includes(id) && st.quante[k] < 2) return false;
  if (id === 'bt') return ferito(st, k);
  if (id === 'tt') return altri(st, k).some(q => cose(st, q).length && !immune(st, q, c));
  return !MIRA[id] || bersagli(st, k, id, c).length > 0;
};
// le carte preparate davanti a sé
const vaT = (st, k, c) => {
  const id = tipo(c);
  if (genere(c) !== 'v' || st.fresche.includes(c) || SCHIVA_V.includes(id) || !tav(st, k).includes(c)) return false;
  return id === 'ge' ? ferito(st, k) : !MIRA[id] || bersagli(st, k, id).length > 0;
};
// con cosa si risponde: [carta, m dalla mano o t dal tavolo]
const schivate = (st, q, m) => [...m.filter(c => SCHIVA.includes(tipo(c)) || tipo(c) === 'po' && ab(st, q, 'gemella') || ab(st, q, 'ballerina')).map(c => [c, 'm']), ...tav(st, q).filter(c => SCHIVA_V.includes(tipo(c)) && !(q === st.turno && st.fresche.includes(c))).map(c => [c, 't'])];
const lanci = (st, q, m) => m.filter(c => tipo(c) === 'po' || tipo(c) === 'sc' && ab(st, q, 'gemella')).map(c => [c, 'm']);
// quello che si può fare nel proprio turno oltre a giocare una carta: [chiave, nome, cosa fa, quante carte si buttano, quali]
const azioni = (st, k, m) => {
  const l = [], po = m.filter(c => vale(st, k, c) === 'po'), davanti = altri(st, k).some(q => st.tavola[q].length);
  if (ab(st, k, 'goloso') && m.length > 1 && ferito(st, k)) l.push(['goloso', 'Butta due carte', 'Riprendi una vita', 2]);
  if (ab(st, k, 'stuntman') && st.vita[k] > 1) l.push(['stuntman', 'Perdi una vita', 'Peschi due carte', 0]);
  if (ab(st, k, 'giocoliere') && !st.usi.g && m.length > 1 && bersagli(st, k, 'pe').length) l.push(['giocoliere', 'Butta due carte', 'Valgono una polpetta in più', 2]);
  if (ab(st, k, 'rigattiere') && (st.usi.r || 0) < 2 && m.some(c => 'ba'.includes(genere(c)))) l.push(['rigattiere', 'Butta una carta che resta', 'Ne peschi due', 1]);
  if (ev(st, 'mira') && po.length > 1 && polpettaSi(st, k) && bersagli(st, k, 'pe').length) l.push(['mira', 'Mira doppia', 'Due polpette insieme: servono due schivate', 2]);
  if (ev(st, 'rimbalzo') && po.length && polpettaSi(st, k) && davanti) l.push(['rimbalzo', 'Di rimbalzo', 'Tira una polpetta a una carta davanti a uno', 1]);
  return l;
};
const buonaPer = (st, k, a, c) => a === 'rigattiere' ? 'ba'.includes(genere(c)) : a === 'mira' || a === 'rimbalzo' ? vale(st, k, c) === 'po' : true;

// ---- le carte
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.cima = S.scarti[S.scarti.length - 1] || null; return true; };
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 12) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
const butta = (st, ...c) => { st.segreto.scarti.push(...c); };
const una = st => {
  const S = st.segreto;
  if (ev(st, 'avanzi') && S.scarti.length) return S.scarti.pop();
  if (!S.mazzo.length) { S.mazzo = T.shuffle(S.scarti); S.scarti = []; }
  return S.mazzo.pop();
};
const prendi = (st, q, n) => { let p = 0; for (let c; p < n && (c = una(st)); p++) st.segreto.mani[q].push(c); return p; };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const carte = n => n === 1 ? 'una carta' : `${n} carte`;
const cartaDetta = c => `*${{ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[valore(c)] || valore(c)}${SEMI[c[2]][0]}*`;
// «si gira una carta»: chi ha la Zia del lotto ne gira due e vale la migliore
const gira = (st, q, buona) => {
  const l = []; for (let i = ab(st, q, 'lotto') ? 2 : 1; i--;) { const c = una(st); if (c) l.push(c); }
  butta(st, ...l); const c = l.find(buona) || l[0]; st.e = c ? { girata: c } : st.e;
  return { ok: l.some(buona), c: l.map(cartaDetta).join(' e ') || 'niente' };
};
// una carta di q: dalla mano a caso, o quella davanti
const bottino = (st, q, cosa) => { const m = st.segreto.mani[q]; if (cosa === 'm') return m.length ? m.splice(T.rnd(m.length), 1)[0] : undefined; return leva(st.tavola[q], cosa) ? cosa : undefined; };
const cura = (st, q, n) => { const p = Math.min(n, st.max[q] - st.vita[q]); if (vivo(st, q) && p > 0) { st.vita[q] += p; return p; } return 0; };

// ---- vite perse, chi esce, chi vince
const ferisci = (st, q, n, da = null) => {
  if (!vivo(st, q) || st.finita) return;
  const S = st.segreto, m = S.mani[q], tanti = vivi(st).length > 2;
  st.vita[q] -= n; st.suono = 'no'; st.colpiti = [...(st.colpiti || []), q];
  dillo(st, `${lui(st, q)} perde ${n > 1 ? `${n} vite` : 'una vita'}`);
  for (let c; st.vita[q] <= 0 && tanti && !ev(st, 'dieta') && (c = m.find(x => tipo(x) === 'to'));) { leva(m, c); butta(st, c); st.vita[q] += ab(st, q, 'pasticciere') ? 2 : 1; dillo(st, 'si salva con una *Fetta di torta*'); if (ab(st, q, 'pronta') && q !== st.turno) prendi(st, q, 1); }
  while (st.vita[q] <= 0 && ab(st, q, 'goloso') && m.length > 1) { butta(st, bottino(st, q, 'm'), bottino(st, q, 'm')); st.vita[q]++; dillo(st, 'butta due carte e resta in gioco'); }
  if (st.vita[q] <= 0) return esce(st, q, da);
  if (ab(st, q, 'assunta')) { prendi(st, q, n); dillo(st, `pesca ${carte(n)}`); }
  if (ab(st, q, 'dispetto') && da !== null && da !== q) for (let i = 0; i < n; i++) { const c = bottino(st, da, 'm'); if (c) { m.push(c); dillo(st, `prende una carta ${alui(st, da)}`); } }
};
const PREDA = { a: 'g', g: 'i', i: 'a' };   // in tre: a chi dà la caccia ognuno
const esce = (st, q, da) => {
  const S = st.segreto, r = S.ruoli[q];
  st.vita[q] = 0; st.palesi[q] = r; st.primoFuori ??= q; st.suono = 'tempo';
  dillo(st, `${lui(st, q)} è fuori: era ${r === 'f' ? 'il' : 'un'} *${RUOLI[r][0]}*!`);
  const roba = [...S.mani[q], ...st.tavola[q]], erede = vivi(st).find(x => ab(st, x, 'erede'));
  S.mani[q] = []; st.tavola[q] = [];
  if (erede !== undefined) { S.mani[erede].push(...roba); if (roba.length) dillo(st, `${lui(st, erede)} prende le sue carte`); } else butta(st, ...roba);
  vivi(st).forEach(x => { if (ab(st, x, 'dottoressa')) cura(st, x, 2); if (ab(st, x, 'cassiere')) prendi(st, x, 2); });
  if (da !== null && da !== q && dentro(st, da)) {
    if (st.tre || r === 'i') { prendi(st, da, 3); dillo(st, `${lui(st, da)} pesca tre carte di premio`); }
    else if (r === 'a' && S.ruoli[da] === 'f') { butta(st, ...S.mani[da], ...st.tavola[da]); S.mani[da] = []; st.tavola[da] = []; dillo(st, `${lui(st, da)} ha mandato via un Amico: butta tutte le sue carte`); }
  }
  // chi ha vinto?
  const l = vivi(st), R = S.ruoli, vince = (chi, posti) => { st.finita = true; st.fase = 'fine'; st.ora = null; st.coda = []; st.chi = chi; st.vince = posti; posti.forEach(x => { st.vinte[x]++; }); st.palesi = R.slice(); st.suono = 'vince'; };
  const squadra = lato => st.nomi.map((_, x) => x).filter(x => lato === 'a' ? 'fa'.includes(R[x]) || st.lato[x] === 'a' : R[x] === 'i' || st.lato[x] === 'i');
  if (st.tre) {
    if (da !== null && !st.mancato && PREDA[R[da]] === r) return vince(R[da], [da]);
    st.mancato = true; if (l.length < 2) vince(l.length ? R[l[0]] : r, l.length ? l : [q]);
  } else if (!vivo(st, st.capo)) { if (l.length === 1 && R[l[0]] === 'g') vince('g', l); else vince('i', squadra('i')); }
  else if (!l.some(x => 'ig'.includes(R[x]))) vince('a', squadra('a'));
};

// ---- i turni
const chiedi = (st, t) => {
  st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0];
  st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f;
  return true;
};
const limite = n => n < 6 ? 12 : n < 9 ? 8 : n < 13 ? 5 : 4;   // dopo tanti giri arriva mezzanotte: così finisce sempre
const cambia = st => {
  const S = st.segreto, l = st.nomi.length;
  if (FINALI[st.evento]) return;
  const x = st.giro > limite(l) ? null : S.eventi.shift();
  if (!x && st.giro <= limite(l) && !st.conEventi) return;
  st.evento = x || S.finale; st.suono = 'si';
  dillo(st, `Novità: *${EVENTI[st.evento][0]}*!`);
  if (ev(st, 'dottore')) { const m = Math.min(...vivi(st).map(q => st.vita[q])); vivi(st).filter(q => st.vita[q] === m).forEach(q => { if (cura(st, q, 1)) dillo(st, `${lui(st, q)} riprende una vita`); }); }
  if (ev(st, 'piatti')) st.coda.push({ f: 'piatti', chi: vivi(st).filter(q => st.tavola[q].some(c => 'ba'.includes(genere(c)))) });
  if (ev(st, 'giro')) st.coda.push({ f: 'giro', q: st.capo });
};
// chi è uscito gioca lo stesso il suo turno? (Chi esce: torna; o un evento). Mai se restano solo Festeggiato e Guastafeste
const torna = (st, q) => {
  if (ev(st, 'ritorno') && st.primoFuori === q && !st.rientrato || ev(st, 'fantasmi')) return true;
  const l = vivi(st), R = st.segreto.ruoli;
  return !!st.cfg.ombre && !st.tre && !(l.length === 2 && l.some(x => R[x] === 'g'));
};
const apri = (st, k) => {
  Object.assign(st, { turno: k, tirate: 0, fresche: [], usi: {}, seme: null, deve: null, chiusa: false });
  delete st.copia[k];
  st.coda.push(...['inizio', 'bottiglia', 'bagno', 'copia', 'pesca'].map(f => ({ f, q: k })));
};
const passa = st => {
  const S = st.segreto, n = st.nomi.length, v = ev(st, 'contrario') ? -1 : 1, da = st.turno;
  if (st.ombra !== null) { const o = st.ombra; butta(st, ...S.mani[o], ...st.tavola[o]); S.mani[o] = []; st.tavola[o] = []; st.ombra = null; }
  st.bis = false;
  for (let i = 1; i <= n; i++) {
    const x = ((da + i * v) % n + n) % n;
    if (x === st.capo) { st.giro++; cambia(st); }
    if (andato(st, x) || !vivo(st, x) && !torna(st, x)) continue;
    if (!vivo(st, x)) st.ombra = x;
    return apri(st, x);
  }
  apri(st, da);
};
const avanti = st => {
  st.ora = null;
  for (let i = 0; i < 2000; i++) {
    if (st.finita) { st.fase = 'fine'; return conta(st); }
    vivi(st).forEach(q => { if (!st.segreto.mani[q].length && ab(st, q, 'sprecona') && !st.coda.some(t => t.f === 'duello')) prendi(st, q, 1); });
    conta(st);
    const t = st.coda.shift();
    if (t) {
      if (t.chi) t.chi = t.chi.filter(q => t.f === 'ruolo' || vivo(st, q)); else if (t.q !== undefined && !dentro(st, t.q)) continue;
      if (FA[t.f](st, t)) return conta(st);
      continue;
    }
    if (st.chiusa || !dentro(st, st.turno)) { passa(st); continue; }
    st.tocca = st.turno; st.fase = !st.cfg.tel && st.ha !== st.turno ? 'copri' : 'turno';
    return conta(st);
  }
  return conta(st);
};
const fineTurno = (st, k) => {
  const m = st.segreto.mani[k], tiene = ab(st, k, 'formica') ? 10 : st.vita[k];
  if (vivo(st, k) && m.length > tiene) st.coda.push({ f: 'scarta', q: k, n: m.length - tiene });
  st.coda.push({ f: 'chiudi', q: k });
  return avanti(st);
};

// ---- le cose in fila
// chi non può rispondere viene colpito subito; gli altri scelgono (coi telefoni tutti insieme)
const arriva = (st, t, con) => {
  if (!t.pronto) {
    t.pronto = 1; t.serve = {};
    for (const q of t.chi.slice()) {
      let s = t.n || 1;
      if (t.da !== q && immune(st, q, t.c)) { dillo(st, `${alui(st, q)} non fa niente`); s = 0; }
      if (t.f === 'colpo') for (let o = ha(st, q, 'om') + ab(st, q, 'ombrellaio'); o-- && s > 0;) { const x = gira(st, q, c => seme(st, c) === 'c'); dillo(st, `${lui(st, q)} apre l'ombrello: ${x.c}${x.ok ? ', schivata!' : ''}`); if (x.ok) s--; }
      if (s > 0) t.serve[q] = s; else t.chi = t.chi.filter(x => x !== q);
    }
  }
  t.chi.filter(q => andato(st, q) || con(st, q, st.segreto.mani[q]).length < t.serve[q]).forEach(q => { t.chi = t.chi.filter(x => x !== q); ferisci(st, q, 1, t.da); });
  t.chi = t.chi.filter(q => vivo(st, q));
  return !st.finita && t.chi.length > 0 && chiedi(st, t);
};
const pescaNormale = (st, k, n, gia = 0) => {
  const m = st.segreto.mani[k]; let extra = 0;
  for (let i = gia + 1; i <= n + extra; i++) {
    if (!prendi(st, k, 1)) break;
    const c = m[m.length - 1];
    if (i === 2 && ab(st, k, 'fortunato')) { const si = 'cq'.includes(seme(st, c)); dillo(st, `${lui(st, k)} mostra ${cartaDetta(c)}${si ? ': ne pesca un\'altra' : ''}`); if (si) extra = 1; }
    if (i === 2 && ev(st, 'quella')) { st.deve = c; dillo(st, `${lui(st, k)} mostra *${nomeC(c)}*: se può la deve giocare`); }
  }
  return dopoPesca(st, k);
};
const dopoPesca = (st, k) => { if (ev(st, 'cambio')) st.coda.unshift({ f: 'cambio', q: k }); if (ev(st, 'seme')) st.coda.push({ f: 'seme', q: k }); return false; };
const FA = {
  ruolo: (st, t) => t.chi.length > 0 && chiedi(st, t),
  via: st => { apri(st, st.capo); },
  inizio: (st, t) => {
    const k = t.q, S = st.segreto;
    if (!vivo(st, k)) {
      if (ev(st, 'ritorno') && st.primoFuori === k && !st.rientrato) { st.vita[k] = Math.min(2, st.max[k]); st.rientrato = true; st.ombra = null; prendi(st, k, 2); dillo(st, `${lui(st, k)} rientra con ${st.vita[k]} vite!`); return; }
      // il Guastafeste uscito sta con chi ha più ruoli scoperti; pari: con gli Imbucati
      if (S.ruoli[k] === 'g') { const l = st.palesi.filter((r, q) => r && q !== k); st.lato[k] = l.filter(r => 'fa'.includes(r)).length > l.filter(r => r === 'i').length ? 'a' : 'i'; }
      return dillo(st, `${lui(st, k)} torna a dar fastidio per un turno`), false;
    }
    dillo(st, `Tocca ${alui(st, k)}`);
    if (ev(st, 'mezzanotte')) ferisci(st, k, 1);
    if (ev(st, 'quante')) st.coda.unshift(...S.mani[k].map(() => ({ f: 'colpo', da: null, chi: [k] })));
    if (!vivo(st, k)) return;
    if (ev(st, 'mangia') && st.vita[k] > 1 && altri(st, k).some(q => ferito(st, q))) st.coda.unshift({ f: 'mangia', q: k });
    if (ev(st, 'vestito') && S.doppi[k]) st.coda.unshift({ f: 'vestito', q: k });
  },
  bottiglia: (st, t) => {
    const k = t.q, c = tav(st, k).find(x => tipo(x) === 'bo'); if (!c) return;
    const x = gira(st, k, y => !(seme(st, y) === 'p' && valore(y) < 10));
    if (x.ok) {
      const a = altri(st, k).find(q => !st.tavola[q].some(y => tipo(y) === 'bo'));
      if (a !== undefined) { leva(st.tavola[k], c); st.tavola[a].push(c); }
      dillo(st, `La bottiglia: ${x.c}, non scoppia${a !== undefined ? ` e passa ${alui(st, a)}` : ''}`);
    } else { leva(st.tavola[k], c); butta(st, c); dillo(st, `La bottiglia: ${x.c}, *scoppia*!`); ferisci(st, k, 3); if (!st.finita) st.suono = 'boom'; }
  },
  bagno: (st, t) => {
    const k = t.q, c = tav(st, k).find(x => tipo(x) === 'ba'); if (!c) return;
    leva(st.tavola[k], c); butta(st, c); const x = gira(st, k, y => seme(st, y) === 'c');
    dillo(st, `${lui(st, k)} è in bagno: ${x.c}, ${x.ok ? 'esce!' : 'salta il turno'}`);
    if (!x.ok) { st.coda = []; st.chiusa = true; }
  },
  copia: (st, t) => st.pers[t.q] === 'imitatore' && !ev(st, 'spumante') && altri(st, t.q).length > 0 && chiedi(st, { ...t, f: 'imita' }),
  pesca: (st, t) => {
    const k = t.q, S = st.segreto, si = vivo(st, k);
    if (!t.no && si && ev(st, 'bicchierino') && ferito(st, k)) return chiedi(st, { ...t, f: 'bere' });
    if (ev(st, 'rossonero')) return chiedi(st, { f: 'rossonero', q: k });
    let n = !si && ev(st, 'fantasmi') ? 3 : ab(st, k, 'ghiottone') ? 3 : si && ab(st, k, 'disperato') ? 1 + st.max[k] - st.vita[k] : 2;
    if (ev(st, 'pizze')) n++; if (ev(st, 'vuota')) n = 1;
    const che = ab(st, k, 'cuginetto') && altri(st, k).some(q => S.mani[q].length) ? 'mano' : ab(st, k, 'spazzino') && S.scarti.length ? 'scarti' : ab(st, k, 'cameriere') && altri(st, k).some(q => st.tavola[q].length) ? 'davanti' : null;
    if (che) return chiedi(st, { f: 'prima', q: k, che, n });
    if (ab(st, k, 'cuoco')) { S.tre = []; for (let i = 0, c; i <= n && (c = una(st)); i++) S.tre.push(c); if (S.tre.length > n) return chiedi(st, { f: 'scegli', q: k }); S.mani[k].push(...S.tre); S.tre = []; return dopoPesca(st, k); }
    return pescaNormale(st, k, n);
  },
  colpo: (st, t) => arriva(st, t, schivate),
  nipoti: (st, t) => arriva(st, t, lanci),
  duello: (st, t) => {
    const q = t.q, l = q === t.da ? t.a : t.da;
    if (!vivo(st, l) && l !== st.ombra) return;
    if (!andato(st, q) && lanci(st, q, st.segreto.mani[q]).length) return chiedi(st, t);
    persoDuello(st, t, q, l);
  },
  buffet: (st, t) => {
    t.fila = t.fila.filter(q => dentro(st, q));
    if (!t.fila.length || !t.carte.length) { butta(st, ...t.carte); return; }
    t.q = t.fila[0];
    if (t.carte.length === 1 || andato(st, t.q)) { prendiBuffet(st, t, T.rnd(t.carte.length)); st.coda.unshift(t); return; }
    return chiedi(st, t);
  },
  giro: (st, t) => {
    if (andato(st, t.q) || !schivate(st, t.q, st.segreto.mani[t.q]).length) { dillo(st, `${lui(st, t.q)} non ha schivate`); return ferisci(st, t.q, 2), false; }
    return chiedi(st, t);
  },
  piatti: (st, t) => { t.chi.filter(q => andato(st, q) || blu(st, q).length < 2).forEach(q => { const c = blu(st, q)[0]; if (c) { leva(st.tavola[q], c); butta(st, c); dillo(st, `${lui(st, q)} butta *${nomeC(c)}*`); } }); t.chi = t.chi.filter(q => !andato(st, q) && blu(st, q).length > 1 && !(t.fatti || []).includes(q)); return t.chi.length > 0 && chiedi(st, t); },
  scarta: (st, t) => chiedi(st, t), mangia: (st, t) => chiedi(st, t), vestito: (st, t) => chiedi(st, t), cambio: (st, t) => st.segreto.mani[t.q].length > 0 && chiedi(st, t), seme: (st, t) => chiedi(st, t),
  rimbalzo: (st, t) => {
    const q = t.q, via = () => { if (leva(st.tavola[q], t.cosa)) { butta(st, t.cosa); dillo(st, `*${nomeC(t.cosa)}* di ${lui(st, q)} vola via`); } };
    if (andato(st, q) || !schivate(st, q, st.segreto.mani[q]).length) return via(), false;
    return chiedi(st, t);
  },
  chiudi: (st, t) => {
    if (ev(st, 'ancora') && !st.bis && vivo(st, t.q)) { const x = gira(st, t.q, c => seme(st, c) === 'c'); dillo(st, `Ancora uno? ${x.c}${x.ok ? `: ${lui(st, t.q)} gioca un altro turno` : ''}`); if (x.ok) { st.bis = true; return apri(st, t.q), false; } }
    passa(st);
  }
};
const blu = (st, q) => st.tavola[q].filter(c => 'ba'.includes(genere(c)));
const persoDuello = (st, t, q, l) => { dillo(st, `${lui(st, q)} non ha più polpette`); [t.da, t.a].forEach(x => { if (t.usate[x] && ab(st, x, 'pronta') && x !== st.turno && vivo(st, x)) prendi(st, x, t.usate[x]); }); ferisci(st, q, 1, l); };
const prendiBuffet = (st, t, i) => { const [c] = t.carte.splice(i, 1), q = t.fila.shift(); st.segreto.mani[q].push(c); dillo(st, `${lui(st, q)} prende *${nomeC(c)}*`); };

// ---- le risposte. x arriva da fuori: si controlla sempre
const usa = (st, q, x, l) => {   // una carta di risposta: dalla mano o da davanti
  if (!Array.isArray(x) || x[0] !== 's' || !l.some(([c, d]) => c === x[1] && d === x[2])) return false;
  leva(x[2] === 't' ? st.tavola[q] : st.segreto.mani[q], x[1]); butta(st, x[1]);
  if (['ss', 'vl'].includes(tipo(x[1]))) prendi(st, q, 1);
  if (x[2] === 'm' && ['po', 'sc', 'to'].includes(tipo(x[1])) && ab(st, q, 'pronta') && q !== st.turno && st.ora.f !== 'duello') prendi(st, q, 1);
  return true;
};
// uno ha risposto in un compito per tanti: se mancano gli altri si resta lì
const fatto = (st, t, q) => {
  t.chi = t.chi.filter(x => x !== q && (t.f === 'ruolo' || vivo(st, x)));
  if (st.finita || !t.chi.length) return avanti(st);
  if (!st.cfg.tel) return chiedi(st, t), conta(st);
  conta(st); return 'resta';
};
const inArrivo = con => (st, t, q, x) => {
  if (x === 'prendo') { ferisci(st, q, 1, t.da); return fatto(st, t, q); }
  if (!usa(st, q, x, con(st, q, st.segreto.mani[q]))) return;
  dillo(st, t.f === 'colpo' ? `${lui(st, q)} schiva con *${nomeC(x[1])}*` : `${lui(st, q)} butta una polpetta`);
  if (--t.serve[q] > 0) { if (con(st, q, st.segreto.mani[q]).length < t.serve[q]) { ferisci(st, q, 1, t.da); return fatto(st, t, q); } return conta(st), st.cfg.tel ? 'resta' : true; }
  st.suono = st.suono || 'tic'; return fatto(st, t, q);
};
const RISP = {
  ruolo: (st, t, q, x) => x === 'ok' && fatto(st, t, q),
  colpo: inArrivo(schivate), nipoti: inArrivo(lanci),
  duello: (st, t, q, x) => {
    const l = q === t.da ? t.a : t.da;
    if (x === 'prendo') { persoDuello(st, t, q, l); return avanti(st); }
    if (!usa(st, q, x, lanci(st, q, st.segreto.mani[q]))) return;
    t.usate[q] = (t.usate[q] || 0) + 1; dillo(st, `${lui(st, q)} tira una polpetta`); t.q = l; st.coda.unshift(t); return avanti(st);
  },
  buffet: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'b' || !t.carte[x[1]]) return; prendiBuffet(st, t, +x[1]); st.coda.unshift(t); return avanti(st); },
  giro: (st, t, q, x) => {
    if (x === 'prendo') { ferisci(st, q, 2); return avanti(st); }
    if (!usa(st, q, x, schivate(st, q, st.segreto.mani[q]))) return;
    dillo(st, `${lui(st, q)} schiva`); st.coda.unshift({ f: 'giro', q: altri(st, q)[0] ?? q }); return avanti(st);
  },
  piatti: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'd' || !blu(st, q).includes(x[1])) return; leva(st.tavola[q], x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta *${nomeC(x[1])}*`); return fatto(st, t, q); },
  scarta: (st, t, q, x) => {
    const m = st.segreto.mani[q].slice();
    if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || x[1].length !== t.n || !x[1].every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; if (ev(st, 'avanzi')) st.segreto.mazzo.push(...x[1]); else butta(st, ...x[1]); dillo(st, `${lui(st, q)} butta ${carte(t.n)}`); return avanti(st);
  },
  mangia: (st, t, q, x) => { if (x !== 'no') { const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1; if (!altri(st, q).includes(a) || !ferito(st, a)) return; st.vita[q]--; cura(st, a, 1); dillo(st, `${lui(st, q)} dà una vita ${alui(st, a)}`); } return avanti(st); },
  vestito: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; if (x === 'si') { st.pers[q] = st.segreto.doppi[q]; st.segreto.doppi[q] = null; st.vita[q] = Math.min(2, st.max[q]); dillo(st, `${lui(st, q)} si cambia: adesso è *${TUTTI[st.pers[q]][0]}*`); } return avanti(st); },
  imita: (st, t, q, x) => { const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1; if (!altri(st, q).includes(a)) return; st.copia[q] = st.pers[a]; dillo(st, `${lui(st, q)} imita ${lui(st, a)}`); return avanti(st); },
  bere: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; if (x === 'si') { cura(st, q, 1); dillo(st, `${lui(st, q)} non pesca e riprende una vita`); } else st.coda.unshift({ f: 'pesca', q, no: 1 }); return avanti(st); },
  rossonero: (st, t, q, x) => {
    if (!['rosso', 'nero'].includes(x)) return;
    const c = una(st), m = st.segreto.mani[q]; if (!c) return avanti(st);
    const si = 'cq'.includes(seme(st, c)) === (x === 'rosso'); dillo(st, `${lui(st, q)} dice ${x}: ${cartaDetta(c)}${si ? ', giusto!' : ''}`);
    if (si) m.push(c); else butta(st, c);
    if (si && m.length < 15) return chiedi(st, t), conta(st);
    dopoPesca(st, q); return avanti(st);
  },
  prima: (st, t, q, x) => {
    const S = st.segreto, a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1;
    if (x === 'mazzo') pescaNormale(st, q, t.n);
    else if (t.che === 'scarti' && x === 'scarti' && S.scarti.length) { const c = S.scarti.pop(); S.mani[q].push(c); dillo(st, `${lui(st, q)} prende *${nomeC(c)}* dagli scarti`); pescaNormale(st, q, t.n, 1); }
    else if (t.che === 'mano' && altri(st, q).includes(a) && S.mani[a].length) { S.mani[q].push(bottino(st, a, 'm')); dillo(st, `${lui(st, q)} prende una carta ${alui(st, a)}`); pescaNormale(st, q, t.n, 1); }
    else if (t.che === 'davanti' && altri(st, q).includes(a) && st.tavola[a].includes(x[2])) { S.mani[q].push(bottino(st, a, x[2])); dillo(st, `${lui(st, q)} prende *${nomeC(x[2])}* ${alui(st, a)}`); dopoPesca(st, q); }
    else return;
    return avanti(st);
  },
  scegli: (st, t, q, x) => { const S = st.segreto, i = Array.isArray(x) && x[0] === 'i' ? +x[1] : -1; if (!S.tre[i]) return; S.mazzo.push(...S.tre.splice(i, 1)); S.mani[q].push(...S.tre); S.tre = []; dopoPesca(st, q); return avanti(st); },
  cambio: (st, t, q, x) => {
    if (x === 'no') return avanti(st);
    const m = st.segreto.mani[q].slice(); if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || !x[1].length || !x[1].every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; butta(st, ...x[1]); prendi(st, q, x[1].length); dillo(st, `${lui(st, q)} cambia ${carte(x[1].length)}`); return avanti(st);
  },
  seme: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 's' || !SEMI[x[1]]) return; st.seme = x[1]; dillo(st, `${lui(st, q)} gioca solo carte di *${SEMI[x[1]][1]}*`); return avanti(st); },
  rimbalzo: (st, t, q, x) => { if (x === 'prendo') { if (leva(st.tavola[q], t.cosa)) { butta(st, t.cosa); dillo(st, `*${nomeC(t.cosa)}* di ${lui(st, q)} vola via`); } return avanti(st); } if (!usa(st, q, x, schivate(st, q, st.segreto.mani[q]))) return; dillo(st, `${lui(st, q)} salva *${nomeC(t.cosa)}*`); return avanti(st); }
};
// chi non risponde: la scelta più semplice
const PIGRO = {
  ruolo: () => 'ok', colpo: () => 'prendo', nipoti: () => 'prendo', duello: () => 'prendo', giro: () => 'prendo', rimbalzo: () => 'prendo', buffet: () => ['b', 0], piatti: (st, t, q) => ['d', blu(st, q)[0]], scarta: (st, t, q) => ['c', st.segreto.mani[q].slice(0, t.n)],
  mangia: () => 'no', vestito: () => 'no', bere: () => 'no', cambio: () => 'no', rossonero: () => 'rosso', prima: () => 'mazzo', scegli: () => ['i', 0], imita: (st, t, q) => ['q', altri(st, q)[0]], seme: () => ['s', 'c']
};

// ---- giocare
const colpo = (st, k, chi, c, n = 1) => st.coda.push({ f: 'colpo', da: k, chi, c, n });
const E = {
  po: (st, k, x) => { st.tirate++; dillo(st, `${lui(st, k)} tira una *Polpetta* ${alui(st, x.su)}`); colpo(st, k, [x.su], x.c, ab(st, k, 'cannone') ? 2 : 1); },
  to: (st, k) => { cura(st, k, ab(st, k, 'pasticciere') ? 2 : 1); },
  ru: (st, k, x) => ruba(st, k, x), ml: (st, k, x) => ruba(st, k, x), cr: (st, k, x) => ruba(st, k, x), sp: (st, k, x) => via(st, k, x), ga: (st, k, x) => via(st, k, x),
  di: (st, k) => { prendi(st, k, 2); }, fr: (st, k) => { prendi(st, k, 3); }, co: (st, k) => { prendi(st, k, 3); },
  pi: (st, k, x) => colpo(st, k, altri(st, k), x.c), fo: (st, k, x) => colpo(st, k, altri(st, k), x.c),
  du: (st, k, x) => { dillo(st, `contro ${lui(st, x.su)}`); st.coda.push({ f: 'duello', da: k, a: x.su, q: x.su, usate: {} }); },
  na: (st, k, x) => { st.coda.push({ f: 'nipoti', da: k, chi: altri(st, k), c: x.c }); },
  bu: (st, k) => { const fila = [k, ...altri(st, k)], l = []; for (let i = 0, c; i < fila.length && (c = una(st)); i++) l.push(c); st.coda.push({ f: 'buffet', fila, carte: l }); },
  br: st => vivi(st).forEach(q => cura(st, q, 1)),
  tf: (st, k, x) => uno(st, k, x), ll: (st, k, x) => uno(st, k, x), fg: (st, k, x) => uno(st, k, x), pl: (st, k, x) => uno(st, k, x), pe: (st, k, x) => uno(st, k, x), ce: (st, k, x) => { uno(st, k, x); prendi(st, k, 1); },
  tt: (st, k, x) => altri(st, k).filter(q => !immune(st, q, x.c)).forEach(q => { const t = st.tavola[q], c = bottino(st, q, x.come === 't' && t.length || !st.segreto.mani[q].length ? T.pick(t) : 'm'); if (c) { butta(st, c); dillo(st, `${lui(st, q)} perde *${nomeC(c)}*`); } }),
  bt: (st, k) => { cura(st, k, 2); }, ge: (st, k) => { cura(st, k, 1); }, oi: (st, k, x) => { cura(st, x.su, 1); dillo(st, `${lui(st, x.su)} riprende una vita`); }
};
const uno = (st, k, x) => { dillo(st, `contro ${lui(st, x.su)}`); colpo(st, k, [x.su], x.c); };
const ruba = (st, k, x) => { const c = bottino(st, x.su, x.cosa); if (c) { st.segreto.mani[k].push(c); dillo(st, `ruba ${x.cosa === 'm' ? 'una carta' : `*${nomeC(c)}*`} ${alui(st, x.su)}`); } };
const via = (st, k, x) => { const c = bottino(st, x.su, x.cosa); if (c) { butta(st, c); dillo(st, `${lui(st, x.su)} butta *${nomeC(c)}*`); } };
// cosa bisogna scegliere prima di giocarla, in ordine
const chiede = (st, k, id) => [...(ALTRA.includes(id) ? ['altra'] : []), ...(MIRA[id] ? ['su'] : []), ...(COSA.includes(id) ? ['cosa'] : []), ...(id === 'tt' ? ['come'] : [])];
const turno = (st, k, x) => {
  const S = st.segreto, m = S.mani[k];
  if (x === 'fine') { if (st.deve && m.includes(st.deve) && va(st, k, st.deve)) return; return fineTurno(st, k); }
  if (!Array.isArray(x)) return;
  const [che, c] = x;
  if (che === 'az') {
    const a = azioni(st, k, m).find(y => y[0] === c), l = x[2] || [], su = +x[3], resto = m.slice();
    if (!a || !Array.isArray(l) || l.length !== a[3] || !l.every(y => typeof y === 'string' && leva(resto, y) && buonaPer(st, k, c, y))) return;
    if (['giocoliere', 'mira'].includes(c) && !bersagli(st, k, 'pe').includes(su) || c === 'rimbalzo' && !(altri(st, k).includes(su) && st.tavola[su].includes(x[4]))) return;
    S.mani[k] = resto; butta(st, ...l); dillo(st, `${lui(st, k)}: *${a[1]}*`);
    if (c === 'goloso') cura(st, k, 1);
    if (c === 'stuntman') { st.vita[k]--; prendi(st, k, 2); }
    if (c === 'rigattiere') { st.usi.r = (st.usi.r || 0) + 1; prendi(st, k, 2); }
    if (c === 'giocoliere') { st.usi.g = 1; dillo(st, `contro ${lui(st, su)}`); colpo(st, k, [su], null); }
    if (c === 'mira') { st.tirate++; dillo(st, `contro ${lui(st, su)}`); colpo(st, k, [su], null, 2); }
    if (c === 'rimbalzo') { st.tirate++; st.coda.push({ f: 'rimbalzo', q: su, cosa: x[4], da: k }); }
    return avanti(st);
  }
  const mano = che === 'g', su = x[2] === null ? undefined : +x[2], cosa = x[3], altra = x[4], come = x[5];
  if (!['g', 't'].includes(che) || typeof c !== 'string' || !(mano ? m.includes(c) && va(st, k, c) : vaT(st, k, c))) return;
  const id = mano ? vale(st, k, c) : tipo(c), d = chiede(st, k, id), posa = mano && daTavola(c);
  if (d.includes('su') && !bersagli(st, k, id, mano ? c : null).includes(su) || !posa && d.includes('cosa') && !cose(st, su).includes(cosa) || !posa && d.includes('come') && !['m', 't'].includes(come)) { if (!posa || id === 'ba') return; }
  if (d.includes('altra')) { const r = m.slice(); leva(r, c); if (!r.includes(altra)) return; leva(m, altra); butta(st, altra); }
  leva(mano ? m : st.tavola[k], c); if (st.deve === c) st.deve = null;
  if (posa) {
    // resta davanti: un'arma sola, e quelle da preparare valgono dal turno dopo
    const a = genere(c) === 'a' && st.tavola[k].find(y => genere(y) === 'a'); if (a) { leva(st.tavola[k], a); butta(st, a); }
    st.tavola[id === 'ba' ? su : k].push(c); if (genere(c) === 'v') st.fresche.push(c);
    dillo(st, id === 'ba' ? `${lui(st, k)} chiude in bagno ${lui(st, su)}` : `${lui(st, k)} mette davanti *${nomeC(c)}*`); st.suono = 'tic';
    return avanti(st);
  }
  butta(st, c); if (id !== 'po') dillo(st, `${lui(st, k)} gioca *${nomeC(c)}*`); st.suono = 'tic';
  E[id](st, k, { c, su, cosa, come });
  return avanti(st);
};

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, tre = n === 3, tutti = T.shuffle(Object.keys(TUTTI)), pers = T.shuffle(Object.keys(cfg.doppia ? TUTTI : TIPI)).slice(0, n);
  const ruoli = T.shuffle([...(tre ? 'agi' : QUANTI[n])]), capo = ruoli.indexOf(tre ? 'a' : 'f'), mazzo = T.shuffle(Array(n > 8 ? 2 : 1).fill([...MAZZO, ...(cfg.doppia ? DOPPIA : [])]).flat());
  // in più di otto le vite in più del Festeggiato crescono: se no gli Imbucati vincono sempre (misurato con polpette-caso.js)
  const max = pers.map((p, q) => TUTTI[p][2] - (cfg.meno ? 1 : 0) + (tre || q !== capo ? 0 : n < 9 ? 1 : n < 13 ? 3 : 4)), doppi = tutti.filter(p => !pers.includes(p));
  const eventi = T.shuffle([...(cfg.serata ? Object.keys(SERATA) : []), ...(cfg.scena ? Object.keys(SCENA) : [])]);
  const st = {
    cfg, nomi, tre, capo, pers, max, vita: max.slice(), copia: {}, lato: {}, palesi: ruoli.map((r, q) => tre || q === capo ? r : null), tavola: nomi.map(() => []), turno: capo, tocca: capo, giro: 1,
    evento: null, conEventi: eventi.length > 0, ombra: null, primoFuori: null, rientrato: false, mancato: false, bis: false, tirate: 0, fresche: [], usi: {}, seme: null, deve: null, chiusa: false,
    coda: [{ f: 'ruolo', chi: nomi.map((_, q) => q) }, { f: 'via' }], ora: null, ha: null, e: null, colpiti: [], diario: [], segna: true, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte : nomi.map(() => 0),
    segreto: { ruoli, doppi: nomi.map((_, q) => doppi[q] || null), mazzo, scarti: [], tre: [], mani: max.map(v => mazzo.splice(-v)), eventi, finale: T.pick([...(cfg.serata || !cfg.scena ? ['mezzanotte'] : []), ...(cfg.scena ? ['quante'] : [])]) }
  };
  dillo(st, tre ? 'Ruoli scoperti: ognuno ha la sua preda' : `Il Festeggiato è ${lui(st, capo)}`);
  avanti(st); return st;
};
g.mossa = (st, j, x) => {
  if (st.finita) return;
  const t = st.ora;
  if (x === 'vedi') { if (st.fase !== 'copri') return; st.ha = st.tocca; st.fase = t ? t.f : 'turno'; return conta(st); }
  const insieme = t && t.chi && st.cfg.tel && t.chi.length > 1;
  st.colpiti = insieme ? st.colpiti : []; st.segna = !(t && t.chi); st.e = null;
  if (x === 'salta') {
    if (j !== -1) return;
    if (!t) return fineTurno(st, st.turno);
    for (const q of t.chi ? t.chi.slice() : [t.q]) if (st.ora === t && !st.finita) for (let i = 0; i < 3 && st.ora === t && (!t.chi || t.chi.includes(q)); i++) RISP[t.f](st, t, q, PIGRO[t.f](st, t, q));
    return true;
  }
  if (st.fase === 'copri' || x === 'tempo') return;
  if (!t) return T.tua(st, j) ? turno(st, st.turno, x) : undefined;
  if (t.chi ? j !== null && !t.chi.includes(j) : !T.tua(st, j)) return;
  return RISP[t.f](st, t, j === null ? t.chi ? t.chi[0] : t.q : j, x);
};
const ORDINE = Object.keys(CARTE);
const ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(tipo(a)) - ORDINE.indexOf(tipo(b)) || a.localeCompare(b));
g.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto, t = st.ora; return { m: ordina(S.mani[k] || []), r: S.ruoli[k], v: t && t.f === 'scegli' && t.q === k ? S.tre : t && t.f === 'vestito' && t.q === k ? S.doppi[k] : null }; };
g.mancano = st => st.ora && st.ora.chi ? st.ora.chi : [];
g.prova = { va, vaT, bersagli, cose, azioni, buonaPer, schivate, lanci, vale, chiede, altri, vivi, ferito, dist, gittata, blu, PIGRO };

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const TINTA = { attacco: 'coral', difesa: 'blu', vita: 'pink', carte: 'lemon', mani: 'acqua', armi: 'orange', altro: 'viola' };
const COLORE = Object.fromEntries(Object.entries({ attacco: 'po pi du na tf ll fg ce fo pl pe', difesa: 'sc ss vl pa cp cc om se st', vita: 'to br bt oi ge', carte: 'di fr bu co', mani: 'ru sp ml tt ga cr', armi: 'ca cu fi rc ct oc bi', altro: 'bo ba' }).flatMap(([k, l]) => l.split(' ').map(x => [x, TINTA[k]])));
const numero = c => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[valore(c)] || valore(c);
const disegno = (c, nastro) => `${nastro ? `<s class="pp-r">${nastro}</s>` : ''}<s class="pp-s${'cq'.includes(c[2]) ? ' r' : ''}">${numero(c)}${SEMI[c[2]][0]}</s>${genere(c) === 'm' ? '' : `<s class="pp-p">${genere(c) === 'v' ? '⏳' : '📌'}</s>`}<span class="pp-e">${CARTE[tipo(c)][1]}</span>`;
const cartaH = (c, o = {}) => T.tavolo.carta(nomeC(c), disegno(c), COLORE[tipo(c)], { c, ...o });
const cosaFa = c => `${CARTE[tipo(c)][3]}.${genere(c) === 'v' ? ' ⏳ Si prepara: vale <b>dal prossimo turno</b>.' : genere(c) === 'm' ? '' : tipo(c) === 'ba' ? '' : ' 📌 Resta davanti a te.'}`;
const ospite = (st, q) => TUTTI[st.copia[q] || st.pers[q]];
const cuori = (st, q) => '❤️'.repeat(Math.max(0, st.vita[q])) + '🤍'.repeat(Math.max(0, st.max[q] - st.vita[q]));
const gente = (st, k, tiro) => `<ul class="pp-gente${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => {
  const f = !vivo(st, q), r = st.palesi[q];
  return `<li><button data-chi="${q}" class="${q === st.turno ? 'y' : ''}${f ? ' x' : ''}${(st.colpiti || []).includes(q) ? ' colpito' : ''}${tiro && tiro.includes(q) ? ' tiro' : ''}"><span>${r ? RUOLI[r][1] : ''}${T.esc(x)}</span><em>${f ? st.ombra === q ? 'torna' : 'fuori' : `❤️${st.vita[q]} <b>${st.quante[q]}</b>`}</em>${st.tavola[q].length ? `<i>${st.tavola[q].map(c => CARTE[tipo(c)][1]).join('')}</i>` : ''}</button></li>`;
}).join('')}</ul>`;
const evento = st => st.evento ? `<p class="pp-ev"><i>${EVENTI[st.evento][1]}</i><span><b>${EVENTI[st.evento][0]}</b>${EVENTI[st.evento][2]}</span></p>` : '';
// ogni frase con la maiuscola e il suo punto
const frase = l => l.map(x => `${T.detto(x.replace(/^[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]$/.test(x) ? '' : '.'}`).join(' ');
const ultimo = st => { const l = st.diario[st.diario.length - 1] || []; return l.length ? `<button class="pp-ultimo" data-storia data-vivo>${frase(l.slice(-3))}</button>` : ''; };
const diario = st => { const l = st.diario[st.diario.length - 1] || [], c = st.e && st.e.girata || st.cima; return `<button class="tv-tappeto pp-diario" data-storia aria-label="Cosa è successo">${c ? `<div class="pp-cima">${cartaH(c)}</div>` : ''}<p class="tv-log">${frase(l.slice(-5))}</p></button>`; };
// il ruolo resta nascosto finché non lo si chiede: accanto c'è gente
const ioRiga = (st, q) => { const o = ospite(st, q); return `<div class="pp-io"><button class="btn alt" data-chi="${q}"><i>${o[1]}</i><span>${o[0]}<small>${vivo(st, q) ? cuori(st, q) : 'sei fuori'}</small></span></button><button class="btn alt" data-ruolo aria-label="Il tuo ruolo">🎭 Ruolo</button></div>`; };
const mano = (l, si = () => false, { ferma, davanti = [], siT = () => false } = {}) => {
  const pronte = davanti.filter(siT), resto = davanti.filter(c => !pronte.includes(c)), griglia = h => `<div class="tv-mano pp-mano${ferma ? ' ferma' : ''}">${h}</div>`;
  return `${l.length + pronte.length ? griglia(pronte.map(c => T.tavolo.carta(nomeC(c), disegno(c, 'pronta'), COLORE[tipo(c)], { c: 't' + c, tasto: true, si: true })).join('') + l.map(c => cartaH(c, { c: 'm' + c, tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>'}${resto.length ? `<p class="fase giorno">Davanti a te</p>${griglia(resto.map(c => cartaH(c, { c: 't' + c, tasto: true })).join(''))}` : ''}`;
};
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k, b, s)));
const lista = (st, l, nota = q => `❤️${st.vita[q]} <b class="tv-q">${st.quante[q]}</b>`, attr = q => `data-k="${q}"`) => `<div class="pp-lista${l.length > 7 ? ' due' : ''}">${l.map(q => `<button class="btn alt" ${attr(q)}><span>${st.palesi[q] ? RUOLI[st.palesi[q]][1] : ''}${nome(st, q)}</span><em>${nota(q)}</em></button>`).join('')}</div>`;
const scheda = (i, k, t, d) => `<div class="pp-scheda"><i>${i}</i><div><small>${k}</small><b>${t}</b><p>${d}</p></div></div>`;
const cartaRuolo = (st, r) => scheda(RUOLI[r][1], 'Il tuo ruolo', RUOLI[r][0], `${st.tre ? `Manda via l'<b>${RUOLI[PREDA[r]][0]}</b> con le tue mani`.replace("l'<b>G", 'il <b>G') : RUOLI[r][2]}.`);
const cartaOspite = p => scheda(TUTTI[p][1], 'Chi sei alla festa', TUTTI[p][0], `${TUTTI[p][3]}.`);
// chi è uno, da vicino
const dettagli = (st, q, j) => {
  const o = ospite(st, q), io = j === null ? st.tocca : j, r = st.palesi[q];
  T.sheet(`<h3>${r ? RUOLI[r][1] + ' ' : ''}${nome(st, q)}</h3><p class="pp-vite">${vivo(st, q) ? cuori(st, q) : 'È fuori'}${r ? ` · <b>${RUOLI[r][0]}</b>` : ''}</p>${io !== undefined && io !== q && vivo(st, q) ? `<p class="pp-dist">Da ${j === null ? nome(st, io) : 'te'} dista <b>${dist(st, io, q)}</b>${dist(st, io, q) <= gittata(st, io) ? ': ci arrivi' : `: tu arrivi a <b>${gittata(st, io)}</b>`}</p>` : ''}${scheda(o[1], st.copia[q] ? 'Imita' : 'Alla festa è', o[0], `${o[3]}.`)}${st.tavola[q].length ? `<div class="tv-guida pp-g">${st.tavola[q].map(c => `<div>${cartaH(c)}<p>${CARTE[tipo(c)][3]}</p></div>`).join('')}</div>` : '<p class="nota">Non ha carte davanti</p>'}<button class="btn" data-close>Chiudi</button>`, nome(st, q));
};
const storia = st => T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
const ascolta = (el, st, j, mio) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.vita ? v.st : st, c = e.target.closest('[data-chi]');
  if (c) dettagli(s, +c.dataset.chi, j); else if (e.target.closest('[data-storia]')) storia(s);
  else if (e.target.closest('[data-ruolo]')) T.sheet(`${cartaRuolo(st, mio.r)}<button class="btn" data-close>Nascondi</button>`, 'Il tuo ruolo');
});

// perché una carta non si può giocare adesso
const perche = (st, k, c, che) => {
  const id = che === 't' ? tipo(c) : vale(st, k, c);
  if (che === 't') return genere(c) !== 'v' ? '' : st.fresche.includes(c) ? 'Vale dal prossimo turno.' : SCHIVA_V.includes(id) ? 'Si usa quando ti tirano qualcosa.' : 'Adesso non serve.';
  if (st.seme && seme(st, c) !== st.seme) return `In questo turno giochi solo ${SEMI[st.seme][0]}.`;
  if (genere(c) !== 'm') return ev(st, 'pieno') ? 'Adesso non si mettono carte davanti.' : id === 'ba' ? 'Non c\'è nessuno da chiudere.' : 'Ne hai già una uguale davanti.';
  if (id === 'po') return ev(st, 'discorso') ? 'Adesso niente polpette.' : !polpettaSi(st, k) ? 'Hai già tirato la polpetta di questo turno.' : `Nessuno a portata: arrivi a distanza <b>${gittata(st, k)}</b>.`;
  if (SCHIVA.includes(id)) return '';
  if (id === 'to') return ev(st, 'dieta') ? 'Tutti a dieta!' : vivi(st).length < 3 ? 'In due non vale.' : 'Hai già tutte le vite.';
  if (id === 'bt' || id === 'br' || id === 'oi') return ALTRA.includes(id) && st.quante[k] < 2 ? 'Serve un\'altra carta da buttare.' : 'Le vite sono già al massimo.';
  return ALTRA.includes(id) && st.quante[k] < 2 ? 'Serve un\'altra carta da buttare.' : MIRA[id] === 'uno' ? 'Non c\'è nessuno a distanza 1.' : 'Adesso non serve.';
};

// ---- le domande prima di giocare una carta, una alla volta
const tante = (st, m, n, buona, fn, dice = 'Butta') => { const l = []; T.sheet(`<h3>${n > 1 ? `Scegli ${n} carte da buttare` : 'Quale carta butti?'}</h3><div class="tv-mano pp-mano">${m.map((c, i) => cartaH(c, { c: i, tasto: true, si: buona(c) })).join('')}</div><button class="btn" id="fatto" disabled>${dice}</button>`, 'Scegli', s => {
  const f = s.querySelector('#fatto');
  s.querySelectorAll('.tv-mano button').forEach(b => b.onclick = () => { const i = +b.dataset.c; if (!buona(m[i])) return; if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === n) { const v = l.shift(); s.querySelector(`[data-c="${v}"]`).setAttribute('aria-pressed', false); } l.push(i); } b.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); f.disabled = l.length !== n; });
  f.onclick = () => fn(l.map(i => m[i]));
}); };
const TITOLO = { arma: 'A chi la tiri?', uno: 'A chi?', chi: 'A chi?', anche: 'Chi riprende una vita?' };
const quale = (st, su, fn) => {
  const l = cose(st, su); if (l.length === 1) return fn(l[0]);
  foglio(`Quale carta di ${nome(st, su)}?`, `<div class="tv-mano pp-mano">${l.map(c => c === 'm' ? `<button data-k="m" class="cg si" style="--c:var(--bg3)"><i><span class="pp-e">🫱</span></i><b>Dalla mano, a caso</b></button>` : `<button data-k="${c}" class="cg si" style="--c:var(--${COLORE[tipo(c)]})"><i>${disegno(c)}</i><b>${nomeC(c)}</b></button>`).join('')}</div>`, fn);
};
const giocata = (st, k, che, c, m, invia) => {
  const id = che === 'g' ? vale(st, k, c) : tipo(c), r = {}, d = che === 'g' && daTavola(c) && id !== 'ba' ? [] : chiede(st, k, id);
  const passo = () => {
    const x = d.shift();
    if (!x) { T.closeSheet(); return invia([che, c, r.su ?? null, r.cosa ?? null, r.altra ?? null, r.come ?? null]); }
    const ok = v => { r[x] = v; passo(); };
    if (x === 'altra') { const l = m.slice(); leva(l, c); return tante(st, l, 1, () => true, v => ok(v[0])); }
    if (x === 'su') return foglio(TITOLO[MIRA[id]], lista(st, bersagli(st, k, id, che === 'g' ? c : null)), q => ok(+q));
    if (x === 'cosa') return quale(st, r.su, ok);
    foglio('Cosa gli fai perdere?', '<div class="ut-mazzi"><button data-k="m"><b>Una carta dalla mano</b>A caso</button><button data-k="t"><b>Una carta che hanno davanti</b>A caso. Chi non ne ha la perde dalla mano</button></div>', ok);
  };
  passo();
};
const mossaMia = (st, k, a, m, invia) => {
  const [che, , , n] = a, fine = (l, su = null, cosa = null) => { T.closeSheet(); invia(['az', che, l, su, cosa]); };
  const poi = l => {
    if (che === 'rimbalzo') return foglio('A chi?', lista(st, altri(st, k).filter(q => st.tavola[q].length)), q => foglio('Quale carta?', `<div class="tv-mano pp-mano">${st.tavola[+q].map(c => `<button data-k="${c}" class="cg si" style="--c:var(--${COLORE[tipo(c)]})"><i>${disegno(c)}</i><b>${nomeC(c)}</b></button>`).join('')}</div>`, c => fine(l, +q, c)));
    return ['mira', 'giocoliere'].includes(che) ? foglio('A chi la tiri?', lista(st, bersagli(st, k, 'pe')), q => fine(l, +q)) : fine(l);
  };
  if (!n) return fine([]);
  tante(st, m, n, c => buonaPer(st, k, che, c), poi);
};

// ---- i compiti: cosa legge chi tocca, cosa leggono gli altri, cosa si vede, i tasti, e il montaggio
const spiegata = (st, k, c, si) => { const che = c[0], x = c.slice(1), p = si ? '' : perche(st, k, x, che); return [`${cosaFa(x)}${p ? ` <b>${p}</b>` : ''}`, nomeC(x), COLORE[tipo(x)]]; };
const rispondi = (st, k, dice, base) => (el, manda) => {
  alto(el); const b = el.querySelector('#ok'); let scelta = null;
  const manda1 = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }, via = c => manda1(['s', c.slice(1), c[0]]);
  tocchi(el, c => spiegata(st, k, c, true), (c, si) => { scelta = si ? c : null; b.textContent = scelta ? `${dice} «${nomeC(c.slice(1))}»` : base; b.classList.toggle('vieta', !scelta); }, via);
  b.onclick = () => scelta ? via(scelta) : manda1('prendo');
};
const difesa = (con, dice, base, testo) => (st, t, mio, k) => {
  const l = con(st, k, mio.m), si = (c, d) => l.some(([x, y]) => x === c && y === d);
  return [mano(mio.m, c => si(c, 'm'), { davanti: st.tavola[k].filter(c => si(c, 't')), siT: () => true }), `${spiega(testo(st, t, k))}<button class="btn big vieta" id="ok">${base}</button>`, rispondi(st, k, dice, base)];
};
const chiTira = (st, t) => t.da === null || t.da === undefined ? '' : `da ${nome(st, t.da)}`;
const scegliTante = (st, t, mio, k, n, base) => [mano(mio.m, () => true), `${spiega(n ? `Puoi tenere <b>${carte(mio.m.length - n)}</b>: scegline <b>${n}</b> da buttare.` : 'Tocca le carte che vuoi <b>cambiare</b>.')}<button class="btn big" id="ok" ${n ? 'disabled' : ''}>${base}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')];
  tasti.forEach((x, i) => x.onclick = () => {
    if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (n && l.length === n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); }
    x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); b.disabled = n ? l.length !== n : false; b.textContent = l.length ? `${n ? 'Butta' : 'Cambia'} ${carte(l.length)}` : base;
  });
  b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(l.length ? ['c', l.map(i => mio.m[i])] : 'no'); };
}];
const siNo = (si, no) => `<button class="btn big" id="ok" data-x="si">${si}</button><button class="btn alt" id="no" data-x="no">${no}</button>`;
const tastiGente = (st, l, nota) => lista(st, l, nota, q => `data-q="${q}"`);
const suQ = (el, manda) => { alto(el); el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { b.disabled = true; manda(['q', +b.dataset.q, ...(b.dataset.w ? [b.dataset.w] : [])]); }); };
const COMPITI = {
  colpo: ['Ti sta arrivando!', '', difesa(schivate, 'Schiva con', 'Prendila: una vita in meno', (st, t, k) => `${t.da === null ? 'Una polpetta' : `<b>${nome(st, t.da)}</b> ti ha tirato ${t.c && tipo(t.c) !== 'po' ? `«${nomeC(t.c)}»` : 'una polpetta'}`}. ${t.serve[k] > 1 ? `Servono <b>${t.serve[k]} schivate</b>.` : 'Tocca una carta che <b>brilla</b> per schivarla.'}`)],
  nipoti: ['Arrivano i nipotini!', '', difesa(lanci, 'Butta', 'Niente: una vita in meno', () => 'Butta una <b>Polpetta</b>, se no perdi una vita.')],
  duello: ['Duello: tocca a te', 'è nel duello', difesa(lanci, 'Tira', 'Mi arrendo: una vita in meno', (st, t, k) => `Contro <b>${nome(st, k === t.da ? t.a : t.da)}</b>. Tira una <b>Polpetta</b>: il primo che non ne ha più perde.`)],
  giro: ['Giro di schivate', 'deve schivare', difesa(schivate, 'Schiva con', 'Non ce l\'ho: due vite in meno', () => 'Butta una <b>schivata</b>: il primo che non può perde due vite.')],
  rimbalzo: ['Tirano a una tua carta', 'difende la sua carta', difesa(schivate, 'Salvala con', 'Lasciala andare', (st, t) => `Vogliono buttare giù <b>${nomeC(t.cosa)}</b>.`)],
  buffet: ['Scegli una carta', 'sceglie dal buffet', (st, t) => [`<div class="tv-mano pp-mano">${t.carte.map((c, i) => cartaH(c, { c: i, tasto: true, si: true })).join('')}</div>`, `${spiega('Prendine <b>una</b>. Le altre restano per chi viene dopo.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'); let s = null; const via = i => { b.disabled = true; b.dataset.fermo = 1; manda(['b', +i]); };
    tocchi(el, i => [cosaFa(t.carte[i]), nomeC(t.carte[i]), COLORE[tipo(t.carte[i])]], i => { s = i; b.disabled = s === null; b.textContent = s === null ? 'Scegli una carta' : `Prendi «${nomeC(t.carte[s])}»`; }, via); b.onclick = () => via(s);
  }]],
  piatti: ['Cadono i piatti: quale butti?', '', (st, t, mio, k) => [`<div class="tv-mano pp-mano">${blu(st, k).map(c => cartaH(c, { tasto: true, si: true })).join('')}</div>`, `${spiega('Una delle carte che hai <b>davanti</b> va buttata.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'); let s = null; tocchi(el, c => [cosaFa(c), nomeC(c), COLORE[tipo(c)]], c => { s = c; b.disabled = !c; b.textContent = c ? `Butta «${nomeC(c)}»` : 'Scegli una carta'; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['d', s]); }; }]],
  scarta: ['Troppe carte in mano', 'butta le carte di troppo', (st, t, mio, k) => scegliTante(st, t, mio, k, t.n, `Scegline ${t.n}`)],
  cambio: ['Cambi qualche carta?', 'può cambiare le carte', (st, t, mio, k) => scegliTante(st, t, mio, k, 0, 'Le tengo tutte')],
  mangia: ['Dai una vita a qualcuno?', 'può dare una vita a un altro', (st, t, mio, k) => [tastiGente(st, altri(st, k).filter(q => ferito(st, q))), '<button class="btn big" id="ok" data-x="no">No, me la tengo</button>', suQ]],
  vestito: ['Ti cambi?', 'può diventare un altro invitato', (st, t, mio, k) => [`${scheda(ospite(st, k)[1], 'Adesso sei', ospite(st, k)[0], `${ospite(st, k)[3]}. Hai <b>${st.vita[k]}</b> vite.`)}${mio.v ? scheda(TUTTI[mio.v][1], 'Puoi diventare', TUTTI[mio.v][0], `${TUTTI[mio.v][3]}. Avresti <b>${Math.min(2, st.max[k])}</b> vite.`) : ''}`, siNo('Mi cambio', 'Resto così')]],
  imita: ['Chi imiti in questo turno?', 'sceglie chi imitare', (st, t, mio, k) => [`<div class="ut-mazzi">${altri(st, k).map(q => `<button data-q="${q}"><b>${TUTTI[st.pers[q]][1]} ${TUTTI[st.pers[q]][0]}</b><span>${TUTTI[st.pers[q]][3]}</span></button>`).join('')}</div>`, '', suQ]],
  bere: ['Un bicchierino?', 'decide se pescare', () => ['<div class="who corto"><p class="n">🥃</p><p>Salti la pesca e riprendi una vita</p></div>', siNo('Riprendo una vita', 'No, pesco')]],
  rossonero: ['Rosso o nero?', 'indovina il colore', (st, t, mio) => [mano(mio.m, () => false, { ferma: true }), `${spiega('Se indovini la <b>tieni</b> e continui. Se sbagli hai finito di pescare.')}<div class="pair"><button class="btn vieta" id="ok" data-x="rosso">♥ ♦ Rosso</button><button class="btn alt" data-x="nero">♠ ♣ Nero</button></div>`]],
  prima: ['Da dove peschi?', 'decide da dove pescare', (st, t, mio, k) => t.che === 'scarti' ? [`<div class="tv-una">${st.cima ? cartaH(st.cima) : ''}</div>`, `<button class="btn big" id="ok" data-x="scarti">Prendi «${st.cima ? nomeC(st.cima) : 'dagli scarti'}»</button><button class="btn alt" id="no" data-x="mazzo">No, pesco dal mazzo</button>`] :
    [t.che === 'mano' ? `<p class="nota">La prima carta la puoi prendere <b>dalla mano</b> di uno</p>${tastiGente(st, altri(st, k).filter(q => st.quante[q]))}` : `<p class="nota">Puoi prendere <b>una carta davanti a uno</b>, invece di pescare</p><div class="pp-lista">${altri(st, k).flatMap(q => st.tavola[q].map(c => `<button class="btn alt" data-q="${q}" data-w="${c}"><span>${CARTE[tipo(c)][1]} ${nomeC(c)}</span><em>${nome(st, q)}</em></button>`)).join('')}</div>`, '<button class="btn big" id="ok" data-x="mazzo">Pesco dal mazzo</button>', suQ]],
  scegli: ['Quale rimetti nel mazzo?', 'sceglie le sue carte', (st, t, mio) => [`<div class="tv-mano pp-mano">${(mio.v || []).map((c, i) => cartaH(c, { c: i, tasto: true, si: true })).join('')}</div>`, `${spiega('Le altre <b>le tieni tu</b>.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'); let s = null; tocchi(el, i => [cosaFa(mio.v[i]), nomeC(mio.v[i]), COLORE[tipo(mio.v[i])]], i => { s = i; b.disabled = i === null; b.textContent = i === null ? 'Scegli una carta' : `Rimetti «${nomeC(mio.v[i])}»`; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['i', +s]); }; }]],
  seme: ['Che seme giochi?', 'sceglie un seme', (st, t, mio) => [mano(mio.m, () => false, { ferma: true }), `<div class="pp-semi">${Object.entries(SEMI).map(([k, [s, n]]) => `<button class="btn${'cq'.includes(k) ? ' vieta' : ' alt'}" data-seme="${k}">${s} ${n}</button>`).join('')}</div>`, (el, manda) => { alto(el); el.querySelectorAll('[data-seme]').forEach(b => b.onclick = () => { b.disabled = true; manda(['s', b.dataset.seme]); }); }]]
};

g.scena = (st, j, capo) => {
  const k = st.tocca, t = st.ora, insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j, chi = k === undefined ? '' : nome(st, k);
  const m = f => (el, manda, nuovo) => { ascolta(el, st, j, mio); return (f || alto)(el, manda, nuovo); };
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">${st.chi === 'a' ? st.tre ? 'Vince l\'Amico' : 'La festa è salva!' : st.chi === 'i' ? st.tre ? 'Vince l\'Imbucato' : 'Vincono gli Imbucati!' : 'Vince il Guastafeste!'}</p><p class="n">${T.elenco(st.vince.map(q => nome(st, q)))}</p></div><ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${st.vince.includes(q) ? 'y' : ''}">${RUOLI[st.palesi[q]][1]} ${T.esc(x)} <b>${RUOLI[st.palesi[q]][0]}</b></li>`).join('')}</ul>${st.vinte.reduce((a, b) => a + b) > st.vince.length ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte)}` : ''}`, T.fineTasti(capo), alto];
  const parte = mia || k === undefined ? '' : `${nome(st, st.turno)}`;
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${t && t.f === 'ruolo' ? '' : gente(st, k) + diario(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t && COMPITI[t.f] ? `<p>${COMPITI[t.f][0]}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">${t && t.f === 'ruolo' ? 'Vedi chi sei' : 'Vedi le tue carte'}</button>`, m()];
  if (st.fase === 'ruolo') return mia ? [`${riga(true, 'Chi sei?', 'non farlo vedere')}${cartaRuolo(st, mio.r)}${cartaOspite(st.pers[io])}`, '<button class="btn big" id="ok" data-x="ok">Ho capito</button>', m()] : [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}${cartaOspite(st.pers[j])}`, '', m()];
  const sopra = tiro => `${evento(st)}<div class="tv-vivo" data-vivo>${gente(st, io, tiro)}${diario(st)}</div>`;
  if (t && mia) {
    const c = COMPITI[t.f], [mezzo, basso, mount] = c[2](st, t, mio, io);
    return [`${riga(true, c[0], j === null ? chi : chiTira(st, t))}${['colpo', 'nipoti', 'duello', 'giro', 'rimbalzo'].includes(t.f) ? ultimo(st) : ''}${mezzo}${ioRiga(st, io)}`, basso, m(mount)];
  }
  const l = mio.m, fuori1 = j !== null && !dentro(st, j);
  if (t) return [`${insieme ? riga(false, t.f === 'colpo' ? 'Polpette in arrivo!' : t.f === 'nipoti' ? 'Arrivano i nipotini!' : 'Si aspettano gli altri') : riga(false, `${chi} ${COMPITI[t.f][1]}`)}${sopra()}${insieme ? T.contano(st, t.chi, '') : ''}${t.f === 'buffet' ? `<div class="tv-mano pp-mano ferma">${t.carte.map(c => cartaH(c)).join('')}</div>` : ''}${fuori1 ? '' : ioRiga(st, j) + mano(l, () => false, { ferma: true, davanti: st.tavola[j] })}`, insieme ? '' : T.toccaRiga(st), m()];
  if (!mia) return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, vivo(st, k) ? '' : 'per un turno')}${sopra()}${fuori1 ? '' : ioRiga(st, j) + mano(l, () => false, { ferma: true, davanti: st.tavola[j] })}`, `${spiega(fuori1 ? st.cfg.ombre && !st.tre ? 'Sei fuori, ma quando tocca a te <b>torni per un turno</b>.' : 'Sei fuori: guarda come va a finire!' : 'Non tocca a te. Tocca una carta o una persona per sapere cosa fa.')}`, m(el => {
    alto(el); if (!fuori1) tocchi(el, c => [cosaFa(c.slice(1)), nomeC(c.slice(1)), COLORE[tipo(c.slice(1))]]);
  })];
  // il turno
  const si = c => va(st, io, c), siT = c => vaT(st, io, c), buone = l.filter(si).length + st.tavola[io].filter(siT).length, az = azioni(st, io, l), deve = st.deve && l.includes(st.deve) && si(st.deve);
  const base = deve ? `Devi giocare «${nomeC(st.deve)}»` : 'Fine turno', troppe = vivo(st, io) && l.length - (ab(st, io, 'formica') ? 10 : st.vita[io]);
  return [`${riga(true, vivo(st, io) ? 'Tocca a te!' : 'Torni per un turno!', `${vivo(st, io) ? `❤️${st.vita[io]} · ` : ''}arrivi a ${gittata(st, io)}`)}${evento(st)}${ultimo(st)}${mano(l, si, { davanti: st.tavola[io], siT })}${ioRiga(st, io)}<div data-vivo>${gente(st, io, polpettaSi(st, io) ? bersagli(st, io, 'pe') : [])}</div>`,
    `${spiega(buone ? 'Tocca una carta che <b>brilla</b> e giocala. Quante ne vuoi.' : troppe > 0 ? `Non hai altro da giocare. Ne butterai <b>${troppe}</b>.` : 'Non hai altro da giocare.')}<button class="btn big" id="ok"${deve ? ' disabled' : ''}>${base}</button>${az.length ? `<button class="btn alt" id="az">${az.length === 1 ? `${az[0][1]}: ${az[0][2].toLowerCase()}` : 'Mosse speciali'}</button>` : ''}`, m((el, manda) => {
      alto(el); const b = el.querySelector('#ok'), a = el.querySelector('#az'); let s = null;
      const invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }, gioco = c => giocata(st, io, c[0] === 'm' ? 'g' : 't', c.slice(1), l, invia);
      tocchi(el, c => spiegata(st, io, c, c[0] === 'm' ? si(c.slice(1)) : siT(c.slice(1))), (c, ok) => { s = ok ? c : null; b.disabled = !s && deve; b.textContent = s ? `${c[0] === 't' ? 'Usa' : 'Gioca'} «${nomeC(c.slice(1))}»` : base; }, gioco);
      b.onclick = () => s ? gioco(s) : invia('fine');
      if (a) a.onclick = () => az.length === 1 ? mossaMia(st, io, az[0], l, invia) : foglio('Mosse speciali', `<div class="ut-mazzi">${az.map((x, i) => `<button data-k="${i}"><b>${x[1]}</b>${x[2]}</button>`).join('')}</div>`, i => mossaMia(st, io, az[+i], l, invia));
    })];
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(), guida = l => `<div class="tv-guida pp-g">${l.map(id => `<div>${T.tavolo.carta(CARTE[id][0], `<span class="pp-e">${CARTE[id][1]}</span>`, COLORE[id])}<p>${cosaFa(id + 'p2')}</p></div>`).join('')}</div>`, base = [...new Set(MAZZO.map(tipo))];
  return `<ol><li>Ognuno ha un <b>ruolo segreto</b>. Si sa solo chi è il Festeggiato.</li></ol><div class="pp-ruoli">${Object.values(RUOLI).map(([n, i, d]) => scheda(i, '', n, `${d}.`)).join('')}</div>
    <ol start="2"><li>Nel tuo turno <b>peschi due carte</b> e giochi quelle che vuoi. Di <b>Polpette</b> una sola.</li><li>La polpetta arriva solo a chi ti sta <b>accanto</b>, nell'ordine dei nomi. Con Fionda, Racchetta e simili arrivi più lontano.</li><li>Ti tirano qualcosa? <b>Schiva</b>, o perdi una vita. Senza vite sei fuori.</li><li>A fine turno tieni <b>tante carte quante vite</b> hai.</li></ol>
    <h4>Le carte</h4><p>📌 resta davanti · ⏳ si usa dal turno dopo</p>${guida(base)}${e.doppia ? `<h4>Doppia porzione</h4>${guida([...new Set(DOPPIA.map(tipo))].filter(x => !base.includes(x)))}` : ''}`;
} });
T.scena.gioco(g);
}
