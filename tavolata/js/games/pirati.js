{
// Pirati dello spazio (0.54.0; fino alla 0.63 «Pirati in piscina», fino alla 0.71 «Pirati nel sugo»; nel codice è rimasto così: un gavettone è una saetta, un gonfiabile una nave, l'aria
// le vite, i gelati le casse, il bagnino la pattuglia): ruoli segreti e un tesoro alla deriva da portare alla propria base; chi precipita riparte e continua. La meccanica è
// quella della scatola dei pirati della stessa famiglia di Canaglie dello spazio (docs/espansioni.md, punto 3); ambientazione, nomi, testi e disegni nostri.
// Motore come in Ladri di gemme: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora),
// RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Coda vuota: tocca a st.turno, che gioca quante carte vuole.
const { RUOLI, QUANTI, SEGNI, CARTE, MAZZO, NAVI, TIPI } = T.data.pirati;
const { turno: riga, spiega, tocchi } = T.tavolo;
const tipo = c => c.slice(0, 2), genere = c => CARTE[tipo(c)][2], segno = c => CARTE[tipo(c)][3], senza = t => t.replace(/\u00AD/g, ''), nomeC = c => senza(CARTE[tipo(c)][0]), nomeN = id => senza(NAVI[id][0]);
const BORDO = 6;   // il tesoro va da -6 (base gialla) a 6 (base blu)

const g = {
  id: 'pirati', aiuti: 'Le carte che puoi giocare brillano', min: 4, max: 8, name: 'Pirati dello spazio', color: 'red', meta: 'Da 4 a 8 · astronavi, saette e ruoli segreti',
  icon: T.icon('<path d="M28 42a22 24 0 0 1 44 0z" opacity=".6"/><path d="M4 56q0-14 46-14t46 14q-8 18-46 18T4 56z"/><path d="M24 74l-8 16M76 74l8 16M50 78v14" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="26" cy="57" r="5" fill="var(--bg)"/><circle cx="50" cy="60" r="5" fill="var(--bg)"/><circle cx="74" cy="57" r="5" fill="var(--bg)"/>'),
  cosa: 'vedono le loro carte e giocano dal loro'
};
g.righe = c => `<div class="blk"><span>Quanto dura?</span>${T.seg('gel', [[0, 'Poco'], [1, 'Il giusto'], [2, 'Tanto']], c.gel > -1 ? c.gel : 1)}</div>`;
g.leggi = () => ({ gel: +(T.segv('gel') ?? 1), tel: T.on('tel') });

// ---- chi c'è
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const posti = st => st.nomi.map((_, q) => q), andato = (st, q) => (st.via || []).includes(q), ab = (st, q, x) => st.pers[q] === x;
const su = (st, q) => !!st.nave[q] && !andato(st, q);   // sta su un gonfiabile: gli altri non si possono toccare e non contano per le distanze
const nav = (st, q, i) => st.nave[q] ? NAVI[st.nave[q]][i] : 0, pieno = (st, q, id = st.nave[q]) => NAVI[id][5] + (ab(st, q, 'polmoni') ? 1 : 0) + (st.palesi[q] === 'y' ? st.nomi.length > 6 ? 2 : 1 : 0);   // nostro: il Capo dei Gialli lo conoscono tutti e lo prendono di mira, senza aria in più vincevano quasi sempre i Blu
const altri = (st, k) => { const n = st.nomi.length; return Array.from({ length: n - 1 }, (_, i) => (k + 1 + i) % n).filter(q => !andato(st, q)); };   // in ordine, da chi viene dopo
const inAcqua = (st, k) => altri(st, k).filter(q => su(st, q));
const quanti = (st, q, id) => st.tavola[q].filter(c => tipo(c) === id).length;
const eq = (st, q, id, contro) => ab(st, contro, 'crema') && contro !== q ? 0 : quanti(st, q, id);   // le carte 📌 di q contro uno: con la Sposa non valgono
const dist = (st, a, b) => {
  const n = st.nomi.length, passi = v => { let d = 1; for (let x = (a + v + n) % n; x !== b; x = (x + v + n) % n) if (su(st, x)) d++; return d; };
  return a === b ? 0 : Math.min(passi(1), passi(-1)) + eq(st, b, 'om', a) + (st.nave[b] === 'ciambella' ? 1 : 0);
};
const portata = (st, k, q) => nav(st, k, 3) + eq(st, k, 'oc', q) + (ab(st, k, 'vicino') ? 1 : 0);
const aTiro = (st, k) => inAcqua(st, k).filter(q => dist(st, k, q) <= portata(st, k, q));
const tiriMax = (st, k) => nav(st, k, 4) + (ab(st, k, 'bomba') ? 1 : 0) + st.extra;
const danni = (st, da, q, { secco, forte } = {}) => secco ? 1 : 1 + eq(st, da, 'po', q) + (st.nave[da] === 'fenicottero' ? 1 : 0) + (forte ? 1 : 0);
const forte = (st, k) => ab(st, k, 'bomba') && st.tirati === 1;   // il prossimo sarebbe il secondo
const gelati = (st, q) => st.gelati[q] + (st.palesi[q] ? 0 : 1);   // il ruolo coperto vale un gelato
// a chi si può giocare una carta; null: non si sceglie nessuno. sole: tolto lo Schizzinoso, che alle 🧀 degli altri non fa caso
const sole = (st, k, l) => l.filter(q => q === k || !ab(st, q, 'bagnina'));
const SU = {
  ga: aTiro, pl: (st, k) => inAcqua(st, k).filter(q => dist(st, k, q) <= 1), ma: (st, k) => sole(st, k, aTiro(st, k)).filter(q => st.quante[q]), co: (st, k) => sole(st, k, inAcqua(st, k)), ap: inAcqua,
  bu: (st, k) => sole(st, k, [...inAcqua(st, k), k]).filter(q => st.tavola[q].length), da: (st, k) => sole(st, k, inAcqua(st, k)).filter(q => st.tavola[q].length),
  so: (st, k) => sole(st, k, [...inAcqua(st, k), k]).filter(q => st.aria[q] > 1 && POI.so(st, k, q).length), or: (st, k) => sole(st, k, inAcqua(st, k)).filter(q => POI.or(st, k, q).length),
  ve: (st, k) => { const l = [...inAcqua(st, k), k].filter(q => st.nave[q] !== 'isola' && q !== st.vespa); return st.bagnino !== null || !l.length ? null : l; }
};
// la seconda scelta: chi riceve l'aria, a chi si fa tirare
const POI = { so: (st, k, q) => [k, ...inAcqua(st, k)].filter(x => x !== q), or: (st, k, q) => aTiro(st, q).filter(x => x !== k) };
const bersagli = (st, k, c) => SU[tipo(c)] ? SU[tipo(c)](st, k) : null;
const bagnati = (st, k) => sole(st, k, inAcqua(st, k));   // chi prende il temporale
const sullOnda = (st, k, conta = 0) => sole(st, k, [k, ...inAcqua(st, k)]).filter(q => st.quante[q] - (q === k ? conta : 0) > 0);
const tira = c => genere(c)[0] === 'w';
const va = (st, k, c) => {
  const id = tipo(c), l = bersagli(st, k, c); if (genere(c) === 'r' || l && !l.length) return false;
  return tira(c) ? st.tirati < tiriMax(st, k) : id === 'te' ? bagnati(st, k).length > 0 : id === 'on' ? sullOnda(st, k, 1).length > 1 : true;
};
// quello che uno sa fare nel suo turno, lui (a) o il suo gonfiabile (b): [chi, quante carte butta, cosa dice il tasto, disegno]
const mosse = (st, k) => [
  ab(st, k, 'tuffi') && st.tirati < tiriMax(st, k) && aTiro(st, k).length && ['a', 2, 'Due carte per una saetta', TIPI.tuffi[1]],
  ab(st, k, 'squalo') && !st.usi.sq && aTiro(st, k).length && ['a', 2, 'Due carte per un colpo sicuro', TIPI.squalo[1]],
  st.nave[k] === 'veliero' && ['b', 2, 'Due carte: una saetta in più', NAVI.veliero[1]],
  st.nave[k] === 'materassino' && !st.usi.mt && st.aria[k] < pieno(st, k) && ['b', 1, 'Una carta per una vita', NAVI.materassino[1]]
].filter(x => x && st.quante[k] >= x[1]);
// le carte della mano con cui uno risponde a t
const SCHIVA = ['tu', 'pl', 'ri', 'bu'];
const pari = (st, q, m, t) => m.filter(c => t.f === 'gavettone' ? SCHIVA.includes(tipo(c)) : t.f === 'schiva' ? tipo(c) === 'tu' : segno(c) === (t.s || 'a'));

// ---- il mazzo, gli scarti, il diario
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 14) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.cima = S.scarti[S.scarti.length - 1] || null; };
const butta = (st, ...l) => { st.segreto.scarti.push(...l); };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const arie = n => n === 1 ? 'una vita' : `${n} vite`, carte = n => n === 1 ? 'una carta' : `${n} carte`, detta = c => `*${nomeC(c)}*`;
const menoGelati = st => { st.scorta = Math.max(0, st.scorta - 1); };
// finiti i gelati del bar arriva la pattuglia, da chi viene dopo quello di turno
const chiude = st => { if (st.scorta || st.bagnino !== null || st.esito) return; st.bagnino = altri(st, st.turno)[0] ?? st.turno; st.vespa = null; dillo(st, `*Le casse sono finite*: arriva la pattuglia, e comincia da ${lui(st, st.bagnino)}`); };
const una = st => {
  const S = st.segreto;
  if (!S.mazzo.length) {
    if (!S.scarti.length) return;
    S.mazzo = T.shuffle(S.scarti); S.scarti = []; menoGelati(st); st.riva = Math.max(1, st.riva - 1); dillo(st, '*Il mazzo è finito*: si rimescola, una cassa si perde nello spazio e le basi si avvicinano'); chiude(st);
  }
  return S.mazzo.pop();
};
const prendi = (st, q, n) => { let p = 0; for (let c; p < n && (c = una(st)); p++) st.segreto.mani[q].push(c); conta(st); return p; };
const pesca = (st, q, n, perche = '') => { const p = prendi(st, q, n); if (p) dillo(st, `${lui(st, q)} pesca ${carte(p)}${perche}`); };

// ---- i gonfiabili
const sali = (st, q, id) => { st.nave[q] = id; st.aria[q] = pieno(st, q); dillo(st, `${lui(st, q)} sale su: *${nomeN(id)}*`); if (id === 'pizza') pesca(st, q, 2); };
const vola = (st, q) => { const x = inAcqua(st, q).find(y => st.nave[y] !== 'isola'); st.vespa = x ?? (su(st, q) ? q : null); if (x !== undefined) dillo(st, `La medusa va da ${lui(st, x)}`); };
// verso quale base sta uno: -1 i Gialli, 1 i Blu, 0 il Pirata. Da pirata giallo o blu si conta col proprio colore
const lato = r => 'ygh'.includes(r) ? -1 : r === 'p' ? 0 : 1;
const affonda = (st, q, chi) => {
  const R = st.segreto.ruoli, id = st.nave[q], r = R[q], capo = 'yz'.includes(r); st.suono = 'boom'; st.crolli[q]++;
  dillo(st, `${lui(st, q)} precipita!${st.palesi[q] ? '' : ` Era *${RUOLI[r][0]}*`}`); st.palesi[q] = r;
  const verso = lato(r) ? -lato(r) : chi === null ? 0 : lato(R[chi]), passi = verso ? NAVI[id][2] + (capo ? 1 : 0) : 0;
  if (passi) { st.pos = Math.max(-BORDO, Math.min(BORDO, st.pos + verso * passi)); dillo(st, `Il tesoro va verso la *base ${verso < 0 ? 'gialla' : 'blu'}*, ${passi === 1 ? 'un passo' : `${passi} passi`}`); }
  if (capo) {
    const s = r === 'y' ? 'g' : 'b', x = altri(st, q).find(y => st.palesi[y] === s);
    if (x !== undefined) { R[q] = st.palesi[q] = s; R[x] = st.palesi[x] = r; dillo(st, `Adesso il ${RUOLI[r][0]} è ${lui(st, x)}`); }
  }
  st.segreto.navi.unshift(id); st.nave[q] = null; st.aria[q] = 0; if (st.vespa === q) vola(st, q);
  menoGelati(st); if (chi !== null) { st.gelati[chi]++; dillo(st, `Una cassa ${alui(st, chi)}`); }
  st.ricco = posti(st).find(x => 'phk'.includes(R[x]) && gelati(st, x) > 3);
  st.esito = st.ricco !== undefined ? 'gelati' : Math.abs(st.pos) >= st.riva ? 'riva' : null; if (st.esito) return;
  chiude(st); if (chi !== null && ab(st, chi, 'goloso')) pesca(st, chi, 2);
  if (st.tavola[q].length > 1) st.coda.unshift({ f: 'tieni', q });
  if (ab(st, q, 'offesa') && inAcqua(st, q).length) st.coda.unshift({ f: 'vendetta', q });
  if (q === st.turno && st.partito) st.coda.push({ f: 'scarta', q }, { f: 'chiudi' });   // sgonfiato nel suo turno: il turno finisce
};
// ---- chi vince. y i Gialli, z i Blu, p h k da soli
const squadra = r => 'yg'.includes(r) ? 'y' : 'zb'.includes(r) ? 'z' : r;
const chiVince = st => {
  const R = st.segreto.ruoli, di = r => gelati(st, R.indexOf(r)), solo = R.includes('p'), s = st.pos < 0 ? 'y' : 'z';
  if (st.esito === 'gelati') return R[st.ricco]; if (st.esito === 'riva' || Math.abs(st.pos) > 1) return s;
  if (!st.pos) return solo ? 'p' : di('h') >= di('k') ? 'h' : 'k';
  const x = solo ? 'p' : s === 'y' ? 'h' : 'k';
  return di(x) > Math.min(...posti(st).filter(q => squadra(R[q]) === s).map(q => gelati(st, q))) ? x : s;
};
const fine = st => {
  const R = st.segreto.ruoli, chi = chiVince(st), vince = posti(st).filter(q => squadra(R[q]) === chi); st.gelati = posti(st).map(q => gelati(st, q));
  Object.assign(st, { finita: true, fase: 'fine', chi, vince, ora: null, coda: [], tocca: undefined, suono: 'vince', palesi: R.slice() }); vince.forEach(q => { st.vinte[q]++; });
};

// ---- i turni
const chiedi = (st, t) => { st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0]; st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const apri = (st, k) => {
  Object.assign(st, { turno: k, tirati: 0, extra: 0, usi: {}, chiusa: false, partito: false, segna: true, girato: true }); dillo(st, `Tocca ${alui(st, k)}`);
  st.coda.push(...['gettone', 'nave', 'pesca'].map(f => ({ f, q: k })));
};
const passa = st => { const n = st.nomi.length; let k = st.turno; for (let i = 0; i < n; i++) { k = (k + 1) % n; if (k === st.capo) st.giro++; if (!andato(st, k)) break; } apri(st, k); };
const avanti = st => {
  st.ora = null;
  for (let i = 0; i < 4000; i++) {
    conta(st);
    if (st.esito) { fine(st); return true; }
    if (st.vespa !== null && andato(st, st.vespa)) vola(st, st.vespa); if (st.bagnino !== null && andato(st, st.bagnino)) st.bagnino = altri(st, st.bagnino)[0] ?? st.bagnino;
    const t = st.coda.shift();
    if (t) {
      if (!FA[t.f](st, t) || st.esito) continue;
      const o = st.ora, via = (o.chi || [o.q]).filter(q => andato(st, q)); if (!via.length) return true;
      st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); if (o.chi) st.coda.unshift(o); continue;
    }
    const chiusa = st.chiusa || andato(st, st.turno);
    // chi resta senza carte ne pesca una subito; chi è di turno, appena ha finito
    posti(st).filter(q => !st.quante[q] && !andato(st, q) && (q !== st.turno || chiusa)).forEach(q => pesca(st, q, 1, ': era senza')); if (st.esito) continue;
    if (chiusa) { passa(st); continue; }
    st.tocca = st.turno; st.fase = !st.cfg.tel && st.ha !== st.turno ? 'copri' : 'turno'; return true;
  }
  return true;
};
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; if (t.chi) t.chi = t.chi.filter(y => y !== q); return true; };
const punge = (st, k) => { st.vespa = null; dillo(st, 'La medusa punge: che dolore!'); st.coda.unshift({ f: 'perde', q: k, n: 2, da: null }); };
const centra = (st, t) => { st.coda.unshift({ f: 'perde', q: t.q, n: danni(st, t.da, t.q, t), da: t.da, per: t.per, g: 1 }); };
const FA = {
  ruolo: (st, t) => t.chi.length > 0 && chiedi(st, t),
  via: st => { apri(st, st.capo); },
  // a inizio turno, chi ha la medusa o la pattuglia gira una carta: si salva se ne ha una con lo stesso segno
  gettone: (st, t) => {
    const k = t.q; if (st.bagnino !== k && st.vespa !== k) return; const c = una(st); if (!c) return; butta(st, c); conta(st);
    const s = segno(c), m = st.segreto.mani[k].filter(x => segno(x) === s), i = SEGNI[s][0]; if (st.bagnino !== k && st.vespa !== k) return;
    if (st.bagnino === k) {
      if (m.length) { dillo(st, `La pattuglia vuole ${i}: ${lui(st, k)} mostra ${detta(m[0])}, e si va avanti`); st.bagnino = altri(st, k)[0] ?? k; }
      else { dillo(st, `La pattuglia vuole ${i}, ${lui(st, k)} non ce l'ha: *tutti fermi!*`); st.esito = 'bagnino'; }
      return;
    }
    dillo(st, `La medusa vuole ${i}`); if (m.length) return chiedi(st, { f: 'vespa', q: k, s }); punge(st, k);
  },
  nave: (st, t) => !st.nave[t.q] && chiedi(st, t),
  pesca: (st, t) => { st.partito = true; pesca(st, t.q, st.nave[t.q] === 'canotto' ? 3 : 2); },
  gavettone: (st, t) => { if (!su(st, t.q)) return; if (pari(st, t.q, st.segreto.mani[t.q], t).length) return chiedi(st, t); centra(st, t); },
  // n arie in meno a q per colpa di da (null: la medusa). per: di chi è il gelato, se non è di da. g: era un gavettone, e i Salvagente servono
  perde: (st, t) => {
    const { q, da } = t; if (!su(st, q)) return; const mie = t.g ? eq(st, q, 'sa', da) : 0;
    if (mie && t.sg === undefined) return chiedi(st, { ...t, f: 'salva', mie: Math.min(mie, t.n) });
    if (t.sg) { st.tavola[q].filter(c => tipo(c) === 'sa').slice(0, t.sg).forEach(c => { leva(st.tavola[q], c); butta(st, c); }); dillo(st, `Il Tarallo di ${lui(st, q)} salva ${arie(t.sg)}`); }
    const n = Math.min(t.n - (t.sg || 0), st.aria[q]), m = st.segreto.mani[q]; if (n < 1) return;
    st.aria[q] -= n; st.colpiti.push(q); st.suono = 'no'; dillo(st, `${lui(st, q)} perde ${arie(n)}`);
    if (ab(st, q, 'barba') && !st.usi.barba) { st.usi.barba = 1; pesca(st, q, 1); }
    if (t.g && ab(st, da, 'lontra') && m.length) { st.segreto.mani[da].push(m.splice(T.rnd(m.length), 1)[0]); dillo(st, `${lui(st, da)} gli ruba una carta`); }
    if (!st.aria[q]) affonda(st, q, t.per ?? da);
  },
  // una ☀️ contro uno solo: col Tuffo la schiva
  contro: (st, t) => { if (t.q !== t.da && st.segreto.mani[t.q].some(c => tipo(c) === 'tu')) return chiedi(st, { ...t, f: 'schiva' }); CONTRO[t.id](st, t.da, t.q, t.cosa); },
  gara: (st, t) => { if (!su(st, t.q)) return; if (pari(st, t.q, st.segreto.mani[t.q], t).length) return chiedi(st, t); respira(st, t); },
  temporale: (st, t) => {   // rispondono insieme, poi chi non si è salvato perde un'aria
    t.chi = t.chi.filter(q => { if (pari(st, q, st.segreto.mani[q], t).length) return true; t.presi.push(q); return false; }); if (t.chi.length) return chiedi(st, t);
    if (!t.presi.length) dillo(st, 'Si salvano tutti'); st.coda.unshift(...t.presi.map(q => ({ f: 'perde', q, n: 1, da: t.da })));
  },
  onda: (st, t) => {
    if (t.chi.length) return chiedi(st, t); const l = st.segreto.passate, tutti = t.giro.filter(q => l.some(y => y[0] === q)); st.segreto.passate = [];
    l.forEach(([q, c]) => st.segreto.mani[tutti[(tutti.indexOf(q) + 1) % tutti.length]].push(c)); dillo(st, 'Le carte passano a chi viene dopo');
  },
  buffet: (st, t) => { if (!st.banco.length) return; if (st.banco.length > 1) return chiedi(st, t); st.segreto.mani[t.q].push(st.banco.pop()); dillo(st, `l'ultima ${alui(st, t.q)}`); },
  tieni: (st, t) => st.tavola[t.q].length > 1 && chiedi(st, t),
  vendetta: (st, t) => inAcqua(st, t.q).length > 0 && chiedi(st, t),
  scarta: (st, t) => { const n = st.segreto.mani[t.q].length - (st.nave[t.q] === 'avocado' ? 7 : 5); if (n > 0) return chiedi(st, { ...t, n }); },
  chiudi: st => { st.chiusa = true; }
};
const respira = (st, t) => { dillo(st, `${lui(st, t.q)} non resiste più`); st.coda.unshift({ f: 'perde', q: t.q, n: 1, da: t.altro }); };
const CONTRO = {
  bu: (st, k, q, x) => { if (!leva(st.tavola[q], x)) return; butta(st, x); dillo(st, `Via ${detta(x)}${q === k ? '' : ` di ${lui(st, q)}`}`); },
  da: (st, k, q, x) => { if (!leva(st.tavola[q], x)) return; st.tavola[k].push(x); dillo(st, `${lui(st, k)} si prende ${detta(x)}`); },
  ma: (st, k, q) => { const m = st.segreto.mani[q]; if (!m.length) return; st.segreto.mani[k].push(m.splice(T.rnd(m.length), 1)[0]); dillo(st, `${lui(st, k)} ruba una carta ${alui(st, q)}`); },
  co: (st, k, q) => { st.coda.unshift({ f: 'perde', q, n: 2, da: k }); },
  so: (st, k, q, x) => { if (st.aria[q] < 2 || !su(st, q) || !su(st, x)) return; st.aria[q]--; st.aria[x]++; dillo(st, `${lui(st, q)} dà una vita ${alui(st, x)}`); },
  or: (st, k, q, x) => { if (!su(st, q) || !su(st, x)) return; dillo(st, `${lui(st, q)} spara ${alui(st, x)}`); st.coda.unshift({ f: 'gavettone', q: x, da: q, per: k }); }
};
// le azioni, quando si giocano
const E = {
  me: (st, k) => pesca(st, k, 2),
  bf: (st, k) => { const l = [k, ...altri(st, k)]; st.banco = l.map(() => una(st)).filter(Boolean); st.coda.unshift({ f: 'buffet', q: k, resto: l.slice(1) }); },
  te: (st, k) => { st.coda.unshift({ f: 'temporale', da: k, chi: bagnati(st, k), presi: [] }); },
  on: (st, k) => { const l = sullOnda(st, k); st.segreto.passate = []; st.coda.unshift({ f: 'onda', da: k, chi: l, giro: l.slice() }); },
  ap: (st, k, q) => { st.coda.unshift({ f: 'gara', q, altro: k }); },
  ve: (st, k, q) => { pesca(st, k, 1); if (q === null || q === undefined || st.bagnino !== null || !su(st, q)) return; st.vespa = q; dillo(st, `La medusa si attacca a ${lui(st, q)}`); }
};
Object.keys(CONTRO).forEach(id => { E[id] = (st, k, q, cosa) => { st.coda.unshift({ f: 'contro', id, da: k, q, cosa }); }; });

// ---- le risposte. x arriva da fuori: si controlla sempre. Tornano true se vale
const lista1 = (x, l) => Array.isArray(x) && x[0] === 'c' && l.includes(x[1]), persona = (x, l) => Array.isArray(x) && x[0] === 'q' && l.includes(x[1]);
const difende = (st, t, q, x, nulla) => {
  if (x === 'prendo') { nulla(); return true; } const m = st.segreto.mani[q]; if (!lista1(x, pari(st, q, m, t))) return;
  leva(m, x[1]); butta(st, x[1]); st.suono = st.suono || 'tic'; dillo(st, `${lui(st, q)} ${['gavettone', 'schiva'].includes(t.f) ? 'schiva con' : 'butta'} ${detta(x[1])}`); return true;
};
const RISP = {
  ruolo: (st, t, q, x) => x === 'ok',
  vespa: (st, t, q, x) => { if (x === 'prendo') { punge(st, q); return true; } if (!lista1(x, pari(st, q, st.segreto.mani[q], t))) return; dillo(st, `${lui(st, q)} mostra ${detta(x[1])}`); vola(st, q); return true; },
  nave: (st, t, q, x) => {
    const i = Array.isArray(x) && x[0] === 'n' ? x[1] : -1, S = st.segreto.navi; if (![0, 1, 2, 3].includes(i) || i < 3 && !st.porto[i]) return;
    const id = i < 3 ? st.porto[i] : S.pop(); if (!id) return; if (i < 3) st.porto[i] = S.pop() || null; sali(st, q, id); return true;
  },
  gavettone: (st, t, q, x) => {
    if (!difende(st, t, q, x, () => centra(st, t))) return; if (x !== 'prendo' && tipo(x[1]) === 'ri' && su(st, t.da)) { dillo(st, `e torna ${alui(st, t.da)}!`); st.coda.unshift({ f: 'gavettone', q: t.da, da: q, secco: 1 }); } return true;
  },
  salva: (st, t, q, x) => { const n = Array.isArray(x) && x[0] === 'n' ? x[1] : -1; if (!Number.isInteger(n) || n < 0 || n > t.mie) return; st.coda.unshift({ ...t, f: 'perde', sg: n }); return true; },
  schiva: (st, t, q, x) => difende(st, t, q, x, () => CONTRO[t.id](st, t.da, q, t.cosa)),
  gara: (st, t, q, x) => { if (!difende(st, t, q, x, () => respira(st, t))) return; if (x !== 'prendo') st.coda.unshift({ f: 'gara', q: t.altro, altro: q }); return true; },
  temporale: (st, t, q, x) => difende(st, t, q, x, () => t.presi.push(q)),
  onda: (st, t, q, x) => { const m = st.segreto.mani[q]; if (!lista1(x, m)) return; leva(m, x[1]); st.segreto.passate.push([q, x[1]]); return true; },
  buffet: (st, t, q, x) => {
    if (!lista1(x, st.banco)) return; leva(st.banco, x[1]); st.segreto.mani[q].push(x[1]); dillo(st, `${lui(st, q)} prende ${detta(x[1])}`);
    const l = t.resto.filter(y => !andato(st, y)); if (l.length) st.coda.unshift({ f: 'buffet', q: l[0], resto: l.slice(1) }); else butta(st, ...st.banco.splice(0)); return true;
  },
  tieni: (st, t, q, x) => { if (!lista1(x, st.tavola[q])) return; const l = st.tavola[q].filter(c => c !== x[1]); st.tavola[q] = [x[1]]; butta(st, ...l); dillo(st, `${lui(st, q)} salva solo ${detta(x[1])}`); return true; },
  vendetta: (st, t, q, x) => { if (x === 'no') return true; if (!persona(x, inAcqua(st, q))) return; dillo(st, `${lui(st, q)} si vendica e spara ${alui(st, x[1])}`); st.coda.unshift({ f: 'gavettone', q: x[1], da: q, secco: 1 }); return true; },
  scarta: (st, t, q, x) => {
    const m = st.segreto.mani[q].slice(), l = Array.isArray(x) && x[0] === 'l' && x[1]; if (!Array.isArray(l) || l.length !== t.n || !l.every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; butta(st, ...l); dillo(st, `${lui(st, q)} butta ${carte(l.length)}`); return true;
  }
};
const PIGRO = {
  ruolo: () => 'ok', vespa: (st, t, q) => ['c', pari(st, q, st.segreto.mani[q], t)[0]], nave: () => ['n', 3], gavettone: () => 'prendo', salva: (st, t) => ['n', t.mie], schiva: () => 'prendo', gara: () => 'prendo', temporale: () => 'prendo',
  onda: (st, t, q) => ['c', st.segreto.mani[q][0]], buffet: st => ['c', st.banco[0]], tieni: (st, t, q) => ['c', st.tavola[q][0]], vendetta: () => 'no', scarta: (st, t, q) => ['l', st.segreto.mani[q].slice(0, t.n)]
};

// ---- il proprio turno: 'fine', ['g', carta, su chi, cosa o chi], ['a', le carte, su chi], ['b', le carte]
const turno = (st, k, x) => {
  const m = st.segreto.mani[k];
  if (x === 'fine') { if (ab(st, k, 'sdraio') && !st.tirati) pesca(st, k, 1, ' stando buona'); st.coda.push({ f: 'scarta', q: k }, { f: 'chiudi' }); return avanti(st); }
  if (!Array.isArray(x)) return;
  if (x[0] === 'a' || x[0] === 'b') {
    const y = mosse(st, k).find(z => z[0] === x[0]), l = x[1], q = x[2], r = m.slice(); if (!y || !Array.isArray(l) || l.length !== y[1] || !l.every(c => leva(r, c)) || x[0] === 'a' && !aTiro(st, k).includes(q)) return;
    st.segreto.mani[k] = r; butta(st, ...l); conta(st); st.suono = 'tic';
    if (x[0] === 'b') { if (st.nave[k] === 'veliero') { st.extra++; dillo(st, `${lui(st, k)} butta due carte per *una saetta in più*`); } else { st.usi.mt = 1; st.aria[k]++; dillo(st, `${lui(st, k)} butta una carta e *riprende una vita*`); } }
    else if (ab(st, k, 'tuffi')) { st.tirati++; dillo(st, `${lui(st, k)} butta due carte e spara una saetta ${alui(st, q)}`); st.coda.unshift({ f: 'gavettone', q, da: k }); }
    else { st.usi.sq = 1; dillo(st, `${lui(st, k)} butta due carte e morde ${lui(st, q)}`); st.coda.unshift({ f: 'perde', q, n: 1, da: k }); }
    return avanti(st);
  }
  const [che, c, chi, cosa] = x; if (che !== 'g' || !m.includes(c) || !va(st, k, c)) return;
  const id = tipo(c), l = bersagli(st, k, c); if (l && !l.includes(chi) || POI[id] && !POI[id](st, k, chi).includes(cosa) || ['bu', 'da'].includes(id) && !st.tavola[chi].includes(cosa)) return;
  leva(m, c); conta(st); dillo(st, `${lui(st, k)} ${genere(c) === 'p' ? 'mette davanti a sé' : 'gioca'} ${detta(c)}${!l || chi === k || id === 've' ? '' : ` contro ${lui(st, chi)}`}`); st.suono = 'tic';
  if (genere(c) === 'p') { st.tavola[k].push(c); return avanti(st); }
  butta(st, c); if (tira(c)) { const f = forte(st, k); st.tirati++; st.coda.unshift({ f: 'gavettone', q: chi, da: k, ...(f ? { forte: 1 } : {}) }); } else E[id](st, k, l ? chi : null, cosa);
  return avanti(st);
};

// ---- la partita
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, [chi, scorta, riva] = QUANTI[n], ruoli = T.shuffle([...chi]), capo = ruoli.indexOf('y'), pers = T.shuffle(Object.keys(TIPI)).slice(0, n), nave = pers.map(p => TIPI[p][2]), navi = T.shuffle(Object.keys(NAVI).filter(x => !nave.includes(x))), mazzo = T.shuffle(MAZZO);
  const st = {
    cfg, nomi, pers, nave, gelati: nomi.map(() => 0), palesi: ruoli.map(r => r === 'y' ? r : null), tavola: nomi.map(() => []), capo, turno: capo, giro: 1,
    pos: 0, riva, scorta: Math.max(3, scorta + [-3, 0, 4][cfg.gel ?? 1]), porto: navi.splice(-3), vespa: null, bagnino: null, banco: [], esito: null, tirati: 0, extra: 0, usi: {}, partito: false, colpiti: [], crolli: nomi.map(() => 0),
    diario: [], coda: [{ f: 'ruolo', chi: posti({ nomi }) }, { f: 'via' }], ora: null, quante: [], vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : nomi.map(() => 0),
    segreto: { ruoli, navi, mazzo, scarti: [], passate: [], mani: nomi.map((_, q) => mazzo.splice((q - capo + n) % n > 4 ? -5 : -4)) }   // dal sesto in poi una carta in più
  };
  st.aria = nave.map((x, q) => pieno(st, q)); avanti(st); return st;
};
const ORDINE = Object.keys(CARTE), ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(tipo(a)) - ORDINE.indexOf(tipo(b)) || a.localeCompare(b));
g.privato = (st, j) => { const k = j === null ? st.tocca : j; return k === undefined ? { m: [], r: null } : { m: ordina(st.segreto.mani[k]), r: st.segreto.ruoli[k] }; };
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
g.prova = { va, bersagli, pari, mosse, danni, dist, portata, aTiro, altri, posti, su, inAcqua, tiriMax, gelati, squadra, chiVince, PIGRO, SU, POI, tipo, genere, segno, tira, TIPI, NAVI, andato };

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const colore = c => ({ w: 'coral', wr: 'viola', ar: 'viola', r: 'blu', a: 'lemon', p: 'mint' })[genere(c)];
const NASTRO = { w: 'si spara', wr: 'o schivi', r: 'schivi', ar: 'o schivi' };
const disegno = (c, nastro = NASTRO[genere(c)]) => `${nastro ? `<s class="pp-r">${nastro}</s>` : ''}<s class="pp-s">${SEGNI[segno(c)][0]}</s>${genere(c) === 'p' ? '<s class="pp-p">📌</s>' : ''}${T.spazio(nomeC(c), `<span class="pp-e">${CARTE[tipo(c)][1]}</span>`)}`;
const cartaH = (c, o = {}) => T.tavolo.carta(CARTE[tipo(c)][0], disegno(c, o.nastro), colore(c), { c, classe: 'cu', ...o });
const cosaFa = c => `${CARTE[tipo(c)][5]}.${genere(c) === 'p' ? ' 📌 Resta davanti a te.' : ''}`;
const scheda = (i, k, t, d) => `<div class="pp-scheda"><i class="pp-e">${T.spazio(t, i)}</i><div><small>${k}</small><b>${t}</b><p>${d}</p></div></div>`;
const cartaRuolo = r => scheda(RUOLI[r][1], 'Il tuo ruolo', RUOLI[r][0], `${RUOLI[r][2]}.`), cartaTipo = (p, k = 'Chi sei') => scheda(TIPI[p][1], k, TIPI[p][0], `${TIPI[p][3]}.`);
const numeri = id => { const [, , f, a, t, v] = NAVI[id]; return `🎯${a} ⚡${t} ❤️${v} 🧲${f}`; };
const cartaNave = (id, k = 'La tua nave') => scheda(NAVI[id][1], `${k ? k + ' · ' : ''}${numeri(id)}`, nomeN(id), NAVI[id][6] ? `${NAVI[id][6]}.` : 'Niente di speciale.');
const faccia = (st, q) => st.palesi[q] ? RUOLI[st.palesi[q]][1] : '', fiato = (st, q) => su(st, q) ? `❤️${st.aria[q]}` : '🧑‍🚀';
// lo spazio: le basi si avvicinano da sole quando finisce il mazzo
const doveSta = st => { const d = st.riva - Math.abs(st.pos); return !st.pos ? 'al centro' : d < 1 ? `sulla base ${st.pos < 0 ? 'gialla' : 'blu'}` : `a ${d === 1 ? 'un passo' : `${d} passi`} dalla base ${st.pos < 0 ? 'gialla' : 'blu'}`; };
const vasca = st => `<div class="pr-vasca" role="img" aria-label="Il tesoro è ${doveSta(st)}">${Array.from({ length: BORDO * 2 + 1 }, (_, i) => { const x = i - BORDO; return `<i class="${x <= -st.riva ? 'gi' : x >= st.riva ? 'bl' : Math.abs(x) < 2 ? 'ce' : ''}">${x === st.pos ? '<b>💎</b>' : ''}</i>`; }).join('')}</div>
  <p class="pr-bar"><span>💎 ${doveSta(st)}</span><span>${st.bagnino !== null ? `🚔 da <b>${nome(st, st.bagnino)}</b>` : `📦 <b>${st.scorta}</b> nella stiva${st.vespa !== null ? ` · 🪼 da <b>${nome(st, st.vespa)}</b>` : ''}`}</span></p>`;
const gente = (st, io) => { const tiro = io === undefined ? [] : aTiro(st, io); const tanti = st.nomi.length > 6; return `<ul class="pp-gente cu-gente${tanti ? ' tanti' : ''}">${posti(st).map(q => {
  const roba = (st.nave[q] ? T.spazio(nomeN(st.nave[q]), NAVI[st.nave[q]][1]) : '') + st.tavola[q].map(c => T.spazio(nomeC(c), CARTE[tipo(c)][1])).join('') + (st.vespa === q ? '🪼' : st.bagnino === q ? '🚔' : '');
  return `<li><button data-chi="${q}" class="${q === st.turno ? 'y' : ''}${su(st, q) ? '' : ' x'}${tiro.includes(q) ? ' tiro' : ''}${st.colpiti.includes(q) ? ' colpito' : ''}"><span>${faccia(st, q)}${nome(st, q)}</span>${tanti ? `<i class="pr-i"><b>${st.quante[q]}</b>${roba}</i>` : roba ? `<i>${roba}</i>` : ''}<em>${fiato(st, q)} 📦${gelati(st, q)}${tanti ? '' : ` <b>${st.quante[q]}</b>`}</em></button></li>`;
}).join('')}</ul>`; };
const frase = l => l.map(x => `${T.detto(x.replace(/^[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]\*?$/.test(x) ? '' : '.'}`).join(' ');
// appena cambia il turno si vede ancora com'è finito quello di prima
const novita = (st, n) => { const d = st.diario, u = d[d.length - 1] || [], p = d[d.length - 2]; return frase((st.girato && p ? [...p, ...u.slice(1)] : u).slice(-n)); };
const ultimo = st => st.diario.length ? `<button class="pp-ultimo" data-storia data-vivo>${novita(st, 3)}</button>` : '';
const diario = st => `<button class="tv-tappeto pp-diario" data-storia aria-label="Cosa è successo">${st.cima ? `<div class="pp-cima">${cartaH(st.cima)}</div>` : ''}<p class="tv-log">${novita(st, 5)}</p></button>`;
// il ruolo resta nascosto finché non lo si chiede: accanto c'è gente
const ioRiga = (st, q) => `<div class="pp-io"><button class="btn alt" data-chi="${q}"><i class="pp-e">${st.nave[q] ? T.spazio(nomeN(st.nave[q]), NAVI[st.nave[q]][1]) : '🧑‍🚀'}</i><span>${senza(TIPI[st.pers[q]][0])}<small>${st.nave[q] ? `🎯${portata(st, q)} · ${st.aria[q] > 6 ? `❤️${st.aria[q]}` : '❤️'.repeat(st.aria[q])}` : 'alla deriva'}</small></span></button><button class="btn alt" data-ruolo aria-label="Il tuo ruolo">🎭 Ruolo</button></div>`;
const griglia = h => `<div class="tv-mano pp-mano">${h}</div>`;
const mano = (m, si = () => false) => m.length ? griglia(m.map(c => cartaH(c, { tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>';
const davanti = (st, q) => st.tavola[q].length ? `<p class="fase giorno">Davanti a te</p>${griglia(st.tavola[q].map(c => cartaH(c, { tasto: true })).join(''))}` : '';
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k)));
const lista = (st, l, attr = 'k', nota = q => `${fiato(st, q)} 📦${gelati(st, q)} <b class="tv-q">${st.quante[q]}</b>`) => `<div class="pp-lista${l.length > 7 ? ' due' : ''}">${l.map(q => `<button class="btn alt" data-${attr}="${q}"><span>${faccia(st, q)}${nome(st, q)}</span><em>${nota(q)}</em></button>`).join('')}</div>`;
const tastoC = (c, altro = '') => `<button data-k="${c}" class="cg cu si" ${altro}style="--c:var(--${colore(c)})"><i>${disegno(c)}</i><b>${CARTE[tipo(c)][0]}</b></button>`;
const quale = (st, q, l, fn) => l.length < 2 ? fn(l[0]) : foglio(`Quale carta di ${nome(st, q)}?`, griglia(l.map(c => tastoC(c)).join('')), fn);
// n carte della mano da buttare per una mossa
const quante = (m, n, titolo, fn) => T.sheet(`<h3>${titolo}</h3>${griglia(m.map(c => tastoC(c, 'aria-pressed="false" ')).join(''))}<button class="btn big" id="ecco" disabled>${n > 1 ? `Scegline ${n}` : 'Scegli una carta'}</button>`, titolo, s => {
  const b = s.querySelector('#ecco'), l = []; s.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const c = x.dataset.k; if (!leva(l, c)) { if (l.length === n) s.querySelector(`[data-k="${l.shift()}"]`).setAttribute('aria-pressed', false); l.push(c); } x.setAttribute('aria-pressed', l.includes(c)); T.tone(520, .05); b.disabled = l.length !== n; b.textContent = b.disabled ? n > 1 ? `Scegline ${n}` : 'Scegli una carta' : `Butta ${carte(n)}`; });
  b.onclick = () => fn(l.slice());
});
// chi è uno, da vicino
const dettagli = (st, q, j) => {
  const io = j === null ? st.tocca : j, r = st.palesi[q], n = st.nave[q];
  T.sheet(`<h3>${r ? RUOLI[r][1] + ' ' : ''}${nome(st, q)}</h3><p class="pp-vite">${n ? `❤️ ${st.aria[q]} su ${pieno(st, q)}` : '🧑‍🚀 Alla deriva: sale su una nave al suo turno'} · 📦 ${gelati(st, q)} · ${st.quante[q] ? carte(st.quante[q]) : 'niente carte'}${r ? `<br><b>${RUOLI[r][0]}</b>` : '<br>Il ruolo è coperto, e vale una cassa'}</p>
    ${io === undefined || io === q || !su(st, io) ? '' : `<p class="pp-dist">${su(st, q) ? `Da ${j === null ? nome(st, io) : 'te'} dista <b>${dist(st, io, q)}</b>, e ${j === null ? 'arriva' : 'arrivi'} fino a <b>${portata(st, io, q)}</b>` : 'Alla deriva <b>non si può toccare</b>'}</p>`}${n ? cartaNave(n, '') : ''}${cartaTipo(st.pers[q], '')}
    ${st.tavola[q].length ? `<div class="tv-guida pp-g">${st.tavola[q].map(c => `<div>${cartaH(c)}<p><strong>${nomeC(c)}</strong>${CARTE[tipo(c)][5]}.</p></div>`).join('')}</div>` : ''}<button class="btn" data-close>Chiudi</button>`, st.nomi[q]);
};
const ascolta = (el, st, j, mio) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.gelati ? v.st : st, c = e.target.closest('[data-chi]');
  if (c) dettagli(s, +c.dataset.chi, j);
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
  else if (e.target.closest('[data-ruolo]')) T.sheet(`${cartaRuolo(mio.r)}<button class="btn" data-close>Nascondi</button>`, 'Il tuo ruolo');
});
const perche = (st, k, c) => {
  const id = tipo(c), n = tiriMax(st, k);
  if (genere(c) === 'r') return 'Si gioca <b>quando ti sparano</b>.'; if (tira(c)) return st.tirati >= n ? `Hai già sparato ${n > 1 ? `<b>${n} saette</b>` : 'la saetta di questo turno'}.` : id === 'pl' ? 'Nessuno a un posto da te.' : `Nessuno a portata: arrivi fino a <b>${portata(st, k)}</b>.`;
  return { bu: 'Nessuno ha carte 📌. Tienila per schivare.', da: 'Nessuno ha carte 📌.', so: 'Hanno tutti una vita sola.', ma: 'Nessuno a portata con delle carte.', on: 'Non ci sono abbastanza carte da passare.', or: 'Nessuno ha qualcuno a portata.' }[id] || 'Sono tutti alla deriva.';
};
const spiegata = (st, k, c, si) => [`${cosaFa(c)}${si ? '' : ` <b>${perche(st, k, c)}</b>`}`, nomeC(c), colore(c)];
const giocaCarta = (st, k, c, invia) => {
  const id = tipo(c), l = bersagli(st, k, c), via = (q, cosa) => { T.closeSheet(); invia(['g', c, q ?? null, cosa ?? null]); }; if (!l) return via();
  foglio(tira(c) ? 'A chi spari?' : { so: 'Chi dà la vita?', or: 'Chi spara?', ve: 'Dove va la medusa?', bu: 'Di chi?', da: 'Di chi?' }[id] || 'A chi?', lista(st, l, 'k', tira(c) ? q => `${fiato(st, q)} 💥${danni(st, k, q, { forte: forte(st, k) })}` : undefined), q => {
    if (POI[id]) foglio(id === 'so' ? 'Chi la riceve?' : `A chi spara ${nome(st, +q)}?`, lista(st, POI[id](st, k, +q)), x => via(+q, +x)); else if (id === 'bu' || id === 'da') quale(st, +q, st.tavola[+q], x => via(+q, x)); else via(+q);
  });
};
// una carta da scegliere fra quelle buone. no: il tasto per non farlo, e cosa manda; vieta: è rosso
const unaSola = (m, si, testo, dice, no, manda1 = 'prendo', vieta = ' vieta') => [mano(m, si), `${spiega(testo)}<button class="btn big${no ? vieta : ''}" id="ok"${no ? '' : ' disabled'}>${no || 'Scegli una carta'}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
  tocchi(el, (c, ok) => [`${cosaFa(c)}${ok ? '' : ' <b>Qui non va.</b>'}`, nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.disabled = !s && !no; b.textContent = s ? `${dice} «${nomeC(s)}»` : no || 'Scegli una carta'; if (no && vieta) b.classList.toggle('vieta', !s); }, c => via(['c', c]));
  b.onclick = () => via(s ? ['c', s] : manda1);
}];
const meno = (st, k, n) => n >= st.aria[k] ? 'Niente: precipito' : `Niente: ${arie(n)} in meno`;
const conMie = (st, t, mio, k, testo, dice, no) => { const l = pari(st, k, mio.m, t); return unaSola(mio.m, c => l.includes(c), testo, dice, no); };
const titolo = (st, t) => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](st, t) : COMPITI[t.f][0];
const contesta = (st, t) => ({ so: `vuole che tu dia una vita ${t.cosa === t.da ? 'a sé' : `${T.ad(st.nomi[t.cosa])} <b>${nome(st, t.cosa)}</b>`}`, or: `vuole che tu spari una saetta ${T.ad(st.nomi[t.cosa])} <b>${nome(st, t.cosa)}</b>` })[t.id] || `gioca «${nomeC(t.id)}» contro di te`;
// [il titolo per chi deve rispondere, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  ruolo: ['Chi sei?', 'guarda chi è', () => ['', '']],
  vespa: ['Hai la medusa addosso!', 'ha la medusa addosso', (st, t, mio, k) => conMie(st, t, mio, k, `È uscita <b>${SEGNI[t.s][0]}</b>. <b>Mostra</b> una carta con lo stesso segno, senza buttarla, e la medusa va dal prossimo.`, 'Mostra', meno(st, k, 2))],
  nave: ['Scegli una nave', 'sceglie una nave', st => [`<div class="pr-porto">${st.porto.map((id, i) => id ? `<button data-n="${i}"><i class="pp-e">${T.spazio(nomeN(id), NAVI[id][1])}</i><span><b>${nomeN(id)}</b><em>${numeri(id)}</em>${NAVI[id][6] ? `<small>${NAVI[id][6]}</small>` : ''}</span></button>` : '').join('')}<button data-n="3"><i class="pp-e">🎁</i><span><b>A sorpresa</b><small>Il primo del mucchio</small></span></button></div>`, spiega('🎯 dove arrivi · ⚡ saette a turno · ❤️ vite · 🧲 quanto sposti il tesoro se precipiti'), (el, manda) => { alto(el); el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { b.disabled = true; manda(['n', +b.dataset.n]); }); }]],
  gavettone: ['Ti sparano!', 'deve schivare', (st, t, mio, k) => conMie(st, t, mio, k, `Spara <b>${nome(st, t.da)}</b>. ${T.opz.aiuti ? 'Tocca una carta che <b>brilla</b> per schivarla.' : 'Hai una carta per <b>schivarla</b>?'}`, 'Schiva con', meno(st, k, danni(st, t.da, k, t)))],
  salva: ['Usi la Capsula?', 'guarda la Capsula', (st, t) => [`<div class="who corto"><p class="n pp-e">${CARTE.sa[1]}</p><p>Stai per perdere <b>${arie(t.n)}</b>. ${t.mie > 1 ? 'Ogni Capsula' : 'La Capsula'} ne salva <b>una</b>, poi si butta.</p></div>`, Array.from({ length: t.mie + 1 }, (_, i) => t.mie - i).map(i => `<button class="btn ${i === t.mie ? 'big' : 'alt'}" data-n="${i}">${i ? t.mie > 1 ? `Ne uso ${i}` : 'Sì, la uso' : 'No, la tengo'}</button>`).join(''), (el, manda) => { alto(el); el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { b.disabled = true; manda(['n', +b.dataset.n]); }); }]],
  schiva: ['Schivi?', 'può schivare', (st, t, mio, k) => conMie(st, t, mio, k, `<b>${nome(st, t.da)}</b> ${contesta(st, t)}. Con la <b>Schivata</b> non ti succede niente.`, 'Schiva con', 'Lascio fare')],
  gara: ['Duello!', 'è nel duello', (st, t, mio, k) => conMie(st, t, mio, k, `Contro <b>${nome(st, t.altro)}</b>: butta una carta con <b>☄️</b>, o perdi una vita.`, 'Butta', meno(st, k, 1))],
  temporale: ['Fuoco a volontà!', '', (st, t, mio, k) => conMie(st, t, mio, k, `Lo gioca <b>${nome(st, t.da)}</b>. Butta una carta con <b>☄️</b>, o perdi una vita.`, 'Butta', meno(st, k, 1))],
  onda: ['Vento solare!', '', (st, t, mio, k) => unaSola(mio.m, () => true, `Scegli <b>una carta</b>: va ${alLui(st, t, k)}. A te ne arriva un'altra.`, 'Passa')],
  buffet: ['Prendi una carta', 'sceglie dal bottino', st => [griglia(st.banco.map(c => cartaH(c, { tasto: true, si: true })).join('')), `${spiega('<b>Una è tua</b>. Le altre restano per chi viene dopo.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, unaSola([], null, '', 'Prendi')[2]]],
  tieni: ['Cosa salvi?', 'salva una carta', (st, t) => [griglia(st.tavola[t.q].map(c => cartaH(c, { tasto: true, si: true })).join('')), `${spiega('Addio nave: davanti a te ne resta <b>una sola</b>.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, unaSola([], null, '', 'Salva')[2]]],
  vendetta: ['Vendetta!', 'si vendica', (st, t) => [`<p class="nota">Prima di andare alla deriva spara <b>una saetta</b> a chi vuoi</p>${lista(st, inAcqua(st, t.q), 'q')}`, '<button class="btn alt" data-x="no">No, lascio perdere</button>', (el, manda) => { alto(el); el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { b.disabled = true; manda(['q', +b.dataset.q]); }); }]],
  scarta: ['Troppe carte in mano', 'butta le carte di troppo', (st, t, mio) => [mano(mio.m, () => true), `${spiega(`A fine turno se ne tengono <b>${mio.m.length - t.n}</b>: scegline <b>${t.n}</b> da buttare.`)}<button class="btn big" id="ok" disabled>Scegline ${t.n}</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')];
    tasti.forEach((x, i) => x.onclick = () => { if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === t.n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); } x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); b.disabled = l.length !== t.n; b.textContent = b.disabled ? `Scegline ${t.n}` : `Butta ${carte(t.n)}`; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['l', l.map(i => mio.m[i])]); };
  }]]
};
const alLui = (st, t, k) => { const q = t.giro[(t.giro.indexOf(k) + 1) % t.giro.length]; return `${T.ad(st.nomi[q])} <b>${nome(st, q)}</b>`; };
const SQUADRE = { y: ['👑', 'Vincono i Gialli!'], z: ['🔱', 'Vincono i Blu!'], p: ['🏴‍☠️', 'Vince il Pirata!'], h: ['🐥', 'Vince il Pirata giallo!'], k: ['🐬', 'Vince il Pirata blu!'] };
g.scena = (st, j, capo) => {
  const k = st.tocca, t = st.ora, insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j, chi = k === undefined ? '' : nome(st, k);
  const m = f => (el, manda, nuovo) => { ascolta(el, st, j, mio); (f || alto)(el, manda, nuovo); };
  if (st.fase === 'fine') {
    const l = posti(st).sort((a, b) => st.vince.includes(b) - st.vince.includes(a) || st.gelati[b] - st.gelati[a]);
    return [`<div class="who"><p class="lead">${SQUADRE[st.chi][1]}</p><p class="n">${T.elenco(st.vince.map(q => nome(st, q)))}</p><p>${st.esito === 'gelati' ? 'Quattro casse: ha finito prima di tutti.' : st.esito === 'riva' ? `Il tesoro è arrivato alla <b>base ${st.pos < 0 ? 'gialla' : 'blu'}</b>.` : `Tutti fermi! Il tesoro è <b>${doveSta(st)}</b>${Math.abs(st.pos) > 1 ? '' : !st.pos ? ', e al centro vincono i pirati' : ', e lì contano le casse'}.`}</p></div>${vasca(st)}
      <ul class="res cu-res pr-res">${l.map(q => `<li class="${st.vince.includes(q) ? 'y' : ''}"><span>${RUOLI[st.palesi[q]][1]} ${nome(st, q)}<small>${RUOLI[st.palesi[q]][0]}</small></span><b>📦${st.gelati[q]}</b></li>`).join('')}</ul>`, T.fineTasti(capo), alto];
  }
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${t && t.f === 'ruolo' ? '' : vasca(st) + gente(st) + diario(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t && t.f !== 'ruolo' ? `<p>${titolo(st, t)}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">${t && t.f === 'ruolo' ? 'Vedi chi sei' : 'Vedi le tue carte'}</button>`, m()];
  if (st.fase === 'ruolo') return mia ? [`${riga(true, 'Chi sei?', 'non farlo vedere')}${cartaRuolo(mio.r)}<div class="pp-ruoli pr-chi">${cartaTipo(st.pers[io])}${cartaNave(st.nave[io])}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho capito</button>', m()] : [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}${cartaTipo(st.pers[j])}${cartaNave(st.nave[j])}`, '', m()];
  const sopra = `<div class="tv-vivo" data-vivo>${vasca(st)}${gente(st)}${diario(st)}</div>`;
  if (t && mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, io); return [`${riga(true, titolo(st, t), j === null ? chi : '')}${ultimo(st)}${mezzo}${['nave', 'buffet'].includes(t.f) ? mano(mio.m) : ''}${ioRiga(st, io)}`, basso, m(mount)]; }
  const l = mio.m, guarda = m(el => { alto(el); tocchi(el, c => [cosaFa(c), nomeC(c), colore(c)]); }), sotto = j === null ? '' : ioRiga(st, j) + mano(l) + davanti(st, j);
  if (t) return [`${insieme ? riga(false, titolo(st, t)) : riga(false, `${chi} ${COMPITI[t.f][1]}`)}${sopra}${insieme ? T.contano(st, t.chi, '') : ''}${t.f === 'buffet' ? griglia(st.banco.map(c => cartaH(c)).join('')) : ''}${sotto}`, spiega('Tocca una carta o una persona per sapere cosa fa.'), guarda];
  if (!mia) return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${sopra}${sotto}`, spiega(su(st, j) ? 'Non tocca a te. Tocca una carta o una persona per sapere cosa fa.' : '🧑‍🚀 Sei alla deriva: finché non tocca a te <b>non ti può colpire nessuno</b>.'), guarda];
  // il turno
  const si = c => va(st, io, c), mm = mosse(st, io), ne = tiriMax(st, io) - st.tirati, troppe = l.length - (st.nave[io] === 'avocado' ? 7 : 5);
  return [`${riga(true, 'Tocca a te!', `${fiato(st, io)} 📦${gelati(st, io)}`)}${ultimo(st)}${mano(l, si)}${davanti(st, io)}${ioRiga(st, io)}<div data-vivo>${vasca(st)}${gente(st, io)}</div>`,
    `${spiega(!T.opz.aiuti ? `Gioca quante carte vuoi. ${ne > 0 ? `Saette da sparare: <b>${ne}</b>.` : 'Saette <b>finite</b>.'}${troppe > 0 ? ` Se finisci adesso ne butti <b>${troppe}</b>.` : ''}` : l.some(si) ? `Gioca le carte che <b>brillano</b>, quante vuoi. ${ne > 0 ? `Saette da sparare: <b>${ne}</b>.` : 'Saette <b>finite</b>.'}` : troppe > 0 ? `Non hai altro da giocare. Ne butterai <b>${troppe}</b>.` : 'Non hai altro da giocare.')}<button class="btn big" id="ok">Fine turno</button>${mm.map(([che, , testo, d]) => `<button class="btn alt pr-mossa" data-m="${che}"><i class="pp-e">${d}</i>${testo}</button>`).join('')}`, m((el, manda) => {
      alto(el); const b = el.querySelector('#ok'), invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
      tocchi(el, c => l.includes(c) ? spiegata(st, io, c, si(c)) : [cosaFa(c), nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.textContent = s ? `Gioca «${nomeC(s)}»` : 'Fine turno'; }, c => giocaCarta(st, io, c, invia));
      b.onclick = () => s ? giocaCarta(st, io, s, invia) : invia('fine');
      el.querySelectorAll('[data-m]').forEach(y => y.onclick = () => {
        const [che, n] = mm.find(z => z[0] === y.dataset.m); quante(l, n, n > 1 ? 'Quali due carte butti?' : 'Quale carta butti?', cc => { if (che === 'b') { T.closeSheet(); return invia([che, cc]); } foglio('A chi?', lista(st, aTiro(st, io)), q => { T.closeSheet(); invia([che, cc, +q]); }); });
      });
    })];
};
Object.defineProperty(g, 'rules', { get: () => {
  const guida = `<div class="tv-guida pp-g">${Object.keys(CARTE).map(id => `<div>${cartaH(id + '0')}<p><strong>${senza(CARTE[id][0])}</strong>${CARTE[id][5]}.</p></div>`).join('')}</div>`, schede = l => `<div class="pp-ruoli">${l.join('')}</div>`;
  return `<ol><li>Nello spazio va alla deriva un <b>tesoro gigante</b> 💎. I Gialli lo vogliono alla <b>base gialla</b>, i Blu alla <b>base blu</b>. Il tuo <b>ruolo è segreto</b>: si sa solo chi è il Capo dei Gialli.</li></ol>${schede(Object.values(RUOLI).map(([n, i, d]) => scheda(i, '', n, `${d}.`)))}
    <ol start="2"><li>Nel tuo turno <b>peschi due carte</b> e giochi quelle che vuoi. A fine turno ne tieni <b>cinque</b>.</li><li>La tua nave dice <b>🎯 fin dove arrivi</b>, contando i posti, <b>⚡ quante saette</b> spari a turno, <b>❤️ quante vite</b> ha.</li><li>Finite le vite <b>precipiti</b>: si scopre il tuo ruolo e il tesoro va <b>verso la base degli avversari</b>, di quanti passi dice 🧲. Chi ti ha abbattuto prende <b>una cassa</b> 📦.</li><li>Nessuno esce mai: al tuo turno sali su <b>un'altra nave</b>. Finché sei alla deriva non ti può toccare nessuno.</li></ol>
    <h4>Come si vince</h4><ol><li><b>La base:</b> uno precipita e il tesoro arriva a una base. Vince quella squadra.</li><li><b>Le casse:</b> un pirata arriva a <b>quattro casse</b>. Il ruolo ancora coperto ne vale una.</li><li><b>La pattuglia</b> 🚔<b>:</b> finite le casse nella stiva, a ogni turno chiede un segno. Al primo che non ha una carta con quel segno la partita finisce. Tesoro <b>al centro</b>: vincono i pirati. A <b>un passo dal centro</b>: vince il pirata, se ha più casse di chi ne ha meno in quella squadra. <b>Più in là</b>: vince la squadra di quella base.</li></ol>
    <h4>Le carte</h4><p>📌 resta davanti a te. Ogni carta ha un segno: ☄️ una su due, 🌙 una su quattro, 🪐 e 🛰️ una su otto.</p>${guida}
    <h4>La medusa 🪼</h4><p>Se è da te, a inizio turno si gira una carta: <b>mostrane una con lo stesso segno</b> e la medusa va dal prossimo. Se no perdi <b>due vite</b>.</p>
    <h4>Chi puoi essere</h4>${schede(Object.values(TIPI).map(([n, i, v, d]) => scheda(i, `Comincia su: ${nomeN(v)}`, n, `${d}.`)))}<h4>Le navi</h4>${schede(Object.keys(NAVI).map(id => cartaNave(id, '')))}
    <h4>Da sapere</h4><ol><li>Finito il mazzo si rimescola: <b>una cassa si perde</b> e le due basi si avvicinano di un passo. Se così toccano il tesoro, non vince ancora nessuno.</li><li>Quando precipiti, delle carte 📌 ne tieni <b>una</b>.</li><li>Se precipita un <b>Capo</b> e uno dei suoi è già scoperto, il Capo diventa lui.</li><li>Se precipita il <b>Pirata</b>, il tesoro va verso la base di chi l'ha abbattuto.</li><li>Senza carte in mano, fuori dal tuo turno, ne peschi subito una.</li></ol>`;
} });
T.scena.gioco(g);
}