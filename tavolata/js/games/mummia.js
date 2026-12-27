{
// Chi è la mummia? (0.79.0): si scava in una piramide per arrivare al tesoro, e qualcuno di nascosto fa di tutto perché non ci si arrivi. Meccanica di Saboteur, dal
// regolamento ufficiale dei vent'anni (docs/espansioni.md, punto 9); ambientazione, nomi, testi e disegni nostri. La tavola è girata: si scende dall'ingresso (0,0) alle
// stanze (y = 8), così sul telefono le carte sono grandi. Motore come L'isola dei guai: st.coda le cose da fare, FA[f] ne fa una e torna true se aspetta qualcuno
// (st.ora, chi), RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. st.tav: 'x,y' → { t: che galleria, g: girata, c: la carta, su: 'stanza' | 'forziere' (senza t: coperta) }
const D = T.data.mummia, { GALLERIE, GALLERIE2, GALLERIE3, PISTE, LUOGHI, CORRIDOI, PORTE, METE, COSE, AZIONI, ATTREZZI, RUOLI, STANZE, SOPRA, FORZIERI, QUANTI, TORNEO, SPEDIZIONI, PEPITE, ESPANSIONI } = D;
const tipo = c => c.split('.')[0], GAL = { ...GALLERIE, ...GALLERIE2, ...GALLERIE3, ...METE, ...PISTE, ...LUOGHI, ...CORRIDOI, ...PORTE, ...Object.fromEntries([['ingresso', 'NESO'], ['ingressoblu', 'NESO'], ['ingressoverde', 'NESO'], ['guardaroba', 'NESO'], ['festa', 'NESO'], ...Object.entries(STANZE).map(([k, x]) => [k, x[0]])].map(([k, f]) => [k, [f, 1]])) };
const galleria = c => tipo(c) in GALLERIE || tipo(c) in GALLERIE2 || tipo(c) in GALLERIE3 || tipo(c) in PISTE || tipo(c) in CORRIDOI, che = t => (GAL[t] || [])[2] || '';

const g = {
  id: 'mummia', min: 2, max: 12, name: 'Chi è la mummia?', color: 'orange', meta: 'Da 2 a 12 · scavi e traditori',
  icon: T.icon('<path d="M50 12L92 80H8z"/><path d="M34 44h32M22 63h56" stroke="var(--c)" stroke-width="6" fill="none"/><path d="M42 80V66q8-9 16 0v14z" fill="var(--c)"/>'),
  cosa: 'giocano dal loro telefono: nessuno vede chi siete', aiuti: 'Si accende dove puoi scavare, e le stanze che hai guardato restano segnate'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['mummia:mummia', 'Classico', 'come nella scatola', []], ['mummia:blu', 'Due spedizioni', 'blu contro verdi, da 2 a 12', ['spedizioni']], ['mummia:forziere', 'Piramide piena', 'forzieri, stanze, guardaroba, festa', ['stanze', 'forzieri', 'guardaroba', 'festa']], ['mummia:tesoro', 'Torneo', 'per chi è bravo', ['torneo']]],
  img: k => `<em>${T.fig('mummia', ESPANSIONI[k][2])}</em>`,
  liv: { spedizioni: 2, stanze: 1, forzieri: 1, guardaroba: 1, festa: 1, pedaggio: 2, rare: 2, rotti: 1, torneo: 3 },
  contro: { torneo: ['spedizioni'] }   // cambiano tutti e due i personaggi: o uno o l'altro
});
// da 3 a 10 come nella scatola, e anche in 11 e 12; in 2 ci sono sempre le due spedizioni, se no si sa già chi è la mummia (inizia)
g.righe = c => `${ESP.riga()}${T.players().length < 2 || QUANTI[T.players().length] ? '' : '<p class="nota">In <b>2</b> si gioca con le <b>due spedizioni</b></p>'}<div class="row"><span>Quanti giri?</span>${T.seg('giri', [[1, '1: veloce'], [3, '3: come nella scatola']], c.giri || 3)}</div>`;
g.leggi = () => ({ giri: +(T.segv('giri') ?? 3), tel: T.on('tel'), ...ESP.leggi() });

// ---- la piramide
const OPP = { N: 'S', S: 'N', E: 'O', O: 'E' }, PASSO = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] }, LARGA = 3, FONDA = 10;   // fuori di qui è fuori dalla piramide: sette colonne, se no sul telefono non si vede niente
const xy = k => k.split(',').map(Number), vicina = (k, l) => { const [x, y] = xy(k); return `${x + PASSO[l][0]},${y + PASSO[l][1]}`; }, dentro = k => { const [x, y] = xy(k); return Math.abs(x) <= LARGA && y >= 0 && y <= FONDA; };
const gira = f => f.replace(/[NESO]/g, l => OPP[l]), forma = c => c.g ? gira(GAL[c.t][0]) : GAL[c.t][0], aperto = (c, l) => forma(c).includes(l);
const pari = f => f.split('|').map(x => [...x].sort().join('')).sort().join(), uguali = t => pari(GAL[t][0]) === pari(gira(GAL[t][0]));   // girata è la stessa
// le strade di una galleria: quali uscite sono collegate fra loro. apre(colore): se la porta lascia passare (senza: tutte aperte)
const strade = (c, apre) => { const f = forma(c), p = che(c.t); return apre && (p === 'blu' || p === 'verde') && !apre(p) ? [...f] : f.split('|'); };
// dove si arriva dall'ingresso: visti 'x,y:strada', aperte i posti vuoti in fondo a una strada, toccate le carte coperte raggiunte (e da che lato)
const rete = (st, apre) => {
  const visti = new Set(), aperte = new Set(), toccate = new Map(), coda = [], entra = (k, i) => { const z = `${k}:${i}`; if (!visti.has(z)) { visti.add(z); coda.push([k, i]); } };
  entra('0,0', 0); Object.keys(st.tav).forEach(k => { if (che(st.tav[k].t) === 'scala') entra(k, 0); });
  while (coda.length) {
    const [k, i] = coda.pop();
    for (const l of strade(st.tav[k], apre)[i]) {
      const v = vicina(k, l), c = st.tav[v];
      if (!c) { if (dentro(v)) aperte.add(v); } else if (!c.t) toccate.set(v, (toccate.get(v) || '') + OPP[l]);
      else { const j = strade(c, apre).findIndex(s => s.includes(OPP[l])); if (j >= 0) entra(v, j); }
    }
  }
  return { visti, aperte, toccate };
};
const sfinge = (st, k) => st.sfingi.find(s => s.k === k);
// si può mettere lì? Le strade combaciano con tutte le vicine scoperte, e almeno una porta all'ingresso. Il passaggio segreto è già collegato, ma non sta accanto a una stanza
const puo = (st, k, t, r, q, soldi, R) => {
  if (st.tav[k] || !dentro(k)) return false;
  const s = sfinge(st, k), c = { t, g: r }, scala = che(t) === 'scala'; let ok = false; if (s && s.q !== q && !soldi) return false;
  for (const l of 'NESO') {
    const v = vicina(k, l), d = st.tav[v]; if (!d) continue; if (scala && d.su === 'stanza') return false; if (!d.t) continue;
    const io = aperto(c, l); if (io !== aperto(d, OPP[l])) return false;
    if (scala) ok = true; else if (io && R.visti.has(`${v}:${strade(d).findIndex(x => x.includes(OPP[l]))}`)) ok = true;
  }
  return ok;
};
// tutti i posti buoni per una galleria: { 'x,y': [0 dritta, 1 girata] }
const posti = (st, t, q, soldi) => { const R = rete(st), l = {}, vuoti = new Set(Object.keys(st.tav).filter(k => st.tav[k].t).flatMap(k => [...'NESO'].map(d => vicina(k, d)))); vuoti.forEach(k => { const v = (uguali(t) ? [0] : [0, 1]).filter(r => puo(st, k, t, r, q, soldi, R)); if (v.length) l[k] = v; }); return l; };
const coperte = (st, su) => Object.keys(st.tav).filter(k => st.tav[k].su === su && !st.tav[k].t);

// ---- chi c'è
const andato = (st, q) => (st.via || []).includes(q), tutti = st => st.nomi.map((_, q) => q).filter(q => !andato(st, q)), lui = (st, q) => st.nomi[q], alui = (st, q) => `${T.ad(st.nomi[q])} ${st.nomi[q]}`;
const davanti = (st, q, a) => st.davanti[q].some(c => tipo(c) === a), guasti = (st, q) => Object.keys(ATTREZZI).filter(a => davanti(st, q, ATTREZZI[a][1])), fermo = (st, q) => guasti(st, q).length > 0 || davanti(st, q, 'botola');
const RIPARA = { torcia: ['torcia'], piccone: ['piccone'], corda: ['corda'], torciacorda: ['torcia', 'corda'], torciapiccone: ['torcia', 'piccone'], picconecorda: ['piccone', 'corda'], cassetta: ['torcia', 'piccone', 'corda'] };
const ROTTI = Object.values(ATTREZZI).map(x => x[1]), nomeA = a => (AZIONI[a] || COSE[che(a)])[0];
// a chi si può giocare un'azione (null: non serve una persona)
const persone = (st, q, a) => { const p = ROTTI.includes(a) || a === 'botola' ? x => x !== q && !davanti(st, x, a) : RIPARA[a] ? x => guasti(st, x).some(y => RIPARA[a].includes(y)) : { banana: x => x !== q && davanti(st, x, 'scimmia'), salva: x => davanti(st, x, 'botola'), lente: x => x !== q, cappelli: () => true, zaini: x => x !== q }[a]; return p ? tutti(st).filter(p) : null; };
const FISSE = ['ingresso', 'guardaroba', 'festa'];
// quali carte in tavola si possono toccare con un'azione (null: non serve)
const caselle = (st, a) => a === 'papiro' ? [...st.nomappe ? [] : coperte(st, 'stanza'), ...coperte(st, 'forziere')] : a === 'crollo' ? Object.keys(st.tav).filter(k => { const c = st.tav[k]; return c.su === 'forziere' || c.su !== 'stanza' && !FISSE.includes(c.t); }) : a === 'scambio' ? coperte(st, 'stanza') : null;
const spostabile = (st, q, soldi) => { const era = st.ultima, c = era && st.tav[era]; if (!c) return {}; const { [era]: _, ...tav } = st.tav, l = posti({ ...st, tav }, c.t, q, soldi); delete l[era]; return l; };
// perché una carta adesso non si gioca ('' si può)
const no = (st, q, c, soldi, mano = []) => {
  const a = tipo(c);
  if (galleria(c)) return fermo(st, q) ? davanti(st, q, 'botola') ? 'Sei in una <b>botola</b>: non puoi scavare' : 'Hai un <b>attrezzo rotto</b>: non puoi scavare' : Object.keys(posti(st, a, q, soldi)).length ? '' : 'Adesso non c\'è un posto dove sta bene';
  if (a === 'veto') return 'Si gioca nel turno degli altri'; if (a === 'scimmia') return davanti(st, q, a) ? 'Hai già una scimmietta' : ''; if (a === 'scavo') return st.scarti ? '' : 'Nessuno ha ancora buttato carte';
  if (a === 'doppia') return fermo(st, q) ? 'Adesso non puoi scavare' : mano.some(x => galleria(x) && !no(st, q, x, soldi)) ? '' : 'Non hai gallerie da mettere'; if (a === 'sposta') return Object.keys(spostabile(st, q, soldi)).length ? '' : 'Non c\'è un altro posto dove sta bene'; if (a === 'dietro') return '';
  const p = persone(st, q, a), k = caselle(st, a); return p ? p.length ? '' : ROTTI.includes(a) || a === 'botola' ? 'Ce l\'hanno già tutti' : 'Adesso non serve a nessuno' : k.length >= (a === 'scambio' ? 2 : 1) ? '' : 'Adesso non serve';
};

// ---- le carte e il diario
const dillo = (st, t) => { st.diario.push(t); if (st.diario.length > 14) st.diario.shift(); }, leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.scarti = S.scarti.length; };
const pesca = (st, q, n = 1) => { const S = st.segreto; for (; n > 0 && S.mazzo.length; n--) S.mani[q].push(S.mazzo.pop()); };
const oro = (st, q, n) => { const S = st.segreto, x = Math.max(-S.oro[q], n); S.oro[q] += x; return x; };
const quanto = n => n === 1 ? '1 pepita' : `${n} pepite`;
const cambia = (st, q) => { const S = st.segreto; if (!S.avanzi.length) return false; S.avanzi.push(S.ruoli[q]); S.ruoli[q] = S.avanzi.shift(); return true; };

// ---- le cose da fare
const PUBBLICHE = ['furto', 'spinta', 'quale'];   // qui non si vedono carte in mano: col telefono solo non serve passarlo coperto
const chiedi = (st, t) => {
  if (!t.chi.length) return false;
  st.ora = t; st.tocca = st.cfg.tel && t.ins ? undefined : t.chi[0]; if (PUBBLICHE.includes(t.f)) st.ha = null;
  st.fase = !st.cfg.tel && !PUBBLICHE.includes(t.f) && st.ha !== st.tocca ? 'copri' : t.f; return true;
};
const avviaMano = n => n < 6 ? 6 : n < 8 ? 5 : 4;
// si scopre una carta coperta: girata in modo che si passi da dove si è arrivati, e che combaci il più possibile con le altre
const apri = (st, q, k, lati) => {
  const S = st.segreto, { t, e } = S.sotto[k], su = st.tav[k].su, voto = r => { const c = { t, g: r }; return [...lati].filter(l => aperto(c, l)).length * 10 + [...'NESO'].filter(l => { const d = st.tav[vicina(k, l)]; return d && d.t && aperto(c, l) === aperto(d, OPP[l]); }).length; };
  delete S.sotto[k]; st.tav[k] = { t, g: voto(1) > voto(0) ? 1 : 0, su, ...(e && { e }) }; st.nuova = k; st.coda.unshift({ f: 'scopri', q });
  if (su === 'forziere') { dillo(st, `${lui(st, q)} apre un forziere: *${FORZIERI[e][0]}*`); st.suono = 'si'; return EFFETTI[e](st, q); }
  if (t === 'tesoro' || t === 'scorpione') { st.esito = { come: t, q }; st.ultimo = q; st.coda = [{ f: 'chiudi' }]; dillo(st, t === 'tesoro' ? `${lui(st, q)} arriva al *tesoro*!` : `${lui(st, q)} sveglia lo *scorpione gigante*`); return; }
  st.suono = 'no'; const n = { sacco1: 1, sacco1b: 1, sacco2: 2, cobra: -1 }[t]; if (!n) return dillo(st, `${lui(st, q)} arriva a una *stanza vuota*`);
  const x = oro(st, q, n); st.suono = n > 0 ? 'si' : 'no'; dillo(st, n > 0 ? `${lui(st, q)} trova *${quanto(n)}*` : `${lui(st, q)} incontra il *cobra*${x ? ' e perde 1 pepita' : ''}`);
};
const EFFETTI = {
  oro: (st, q) => { oro(st, q, 1); }, nomappe: st => { st.nomappe = true; }, nopesca: st => { st.secca = true; }, piu: st => { st.pesca++; },
  spinta: (st, q) => st.coda.unshift({ f: 'spinta', chi: [q] }), ruba: (st, q) => { st.pesca = Math.max(0, st.pesca - 1); st.coda.unshift({ f: 'derubare', chi: [q] }); },
  tre: (st, q) => { st.pesca = Math.max(0, st.pesca - 1); st.segreto.scelta = st.segreto.mazzo.splice(-3); st.coda.unshift({ f: 'scelta', chi: [q] }); }, spia: (st, q) => st.coda.unshift({ f: 'spia', chi: [q] }),
  detriti: (st, q) => { const S = st.segreto; st.pesca = Math.max(0, st.pesca - 1); S.scarti = T.shuffle(S.scarti); S.scelta = S.scarti.splice(-5); st.coda.unshift({ f: 'scelta', chi: [q] }); }, sabbia: st => { const S = st.segreto; S.scarti.push(...S.mazzo.splice(-5)); }
};
const FA = {
  giro: st => {
    const S = st.segreto, n = st.nomi.length, c = st.cfg;
    if (st.giro >= c.giri) { st.oro = S.oro.slice(); st.ora = null; const m = Math.max(...S.oro); return T.tavolo.finita(st, st.nomi.map((_, q) => q).filter(q => S.oro[q] === m)); }
    st.giro++; const vuoti = () => st.nomi.map(() => []);
    // chi siete
    const mazzo = c.spedizioni ? Object.entries(SPEDIZIONI).flatMap(([r, x]) => Array(x).fill(r)) : (([m, e, k = 0]) => [...Array(m).fill('mummia'), ...Array(e).fill('esploratore'), ...Array(k).fill('cacciatore')])(c.torneo ? TORNEO[n] : c.rare ? [QUANTI[n][0], QUANTI[n][1] - 1, 1] : QUANTI[n]);
    const l = T.shuffle(mazzo); S.ruoli = l.splice(0, n); S.avanzi = l; S.letto = st.nomi.map(() => false);
    // la piramide: le stanze in fondo, e lungo la strada quello che c'è in più
    st.tav = { '0,0': { t: 'ingresso', g: 0 } }; S.sotto = {};
    const metti = (l, su, cosa) => l.forEach((k, i) => { st.tav[k] = { su }; S.sotto[k] = cosa[i]; }), stanze = c.stanze ? T.shuffle(['tesoro', ...T.shuffle(Object.keys(STANZE).filter(x => x !== 'tesoro')).slice(0, 4)]) : T.shuffle(['tesoro', 'vuota1', 'vuota2']);
    metti(['-2,8', '0,8', '2,8', ...c.stanze ? ['-2,6', '2,6'] : []], 'stanza', stanze.map(t => ({ t })));
    if (c.forzieri) { const l = T.shuffle(SOPRA.slice()), e = T.shuffle(Object.keys(FORZIERI)); metti(['-2,2', '2,2', '-2,4', '2,4'], 'forziere', l.map((t, i) => ({ t, e: e[i] }))); }
    if (c.guardaroba) st.tav['0,2'] = { t: 'guardaroba', g: 0 }; if (c.festa) st.tav['0,6'] = { t: 'festa', g: 0 };
    // le carte. Due spedizioni: dieci restano fuori, senza guardarle
    S.mazzo = T.shuffle(S.tutte.slice()); S.scarti = []; S.scelta = []; S.fuori = c.spedizioni ? S.mazzo.splice(-10) : [];
    if (c.torneo) { const x = S.mazzo.find(galleria); leva(S.mazzo, x); st.tav['0,4'] = { t: tipo(x), g: T.rnd(2), c: x }; }
    S.mani = vuoti(); S.visti = st.nomi.map(() => ({})); S.vede = null; S.mossa = null; S.presi = null; st.nomi.forEach((_, q) => pesca(st, q, c.spedizioni ? 6 : avviaMano(n)));
    Object.assign(st, { davanti: vuoti(), sfingi: [], usate: 0, verso: 1, nomappe: false, fatti: [], furti: [], ultima: null, nuova: null, esito: null, ha: null, diario: [] });
    const q = st.ultimo === null ? T.rnd(n) : T.dopo(st, st.ultimo); dillo(st, st.giro > 1 ? `Giro ${st.giro}: comincia ${lui(st, q)}` : `Comincia ${lui(st, q)}`);
    st.coda = [{ f: 'ruoli', chi: tutti(st) }, { f: 'turno', chi: [q] }];
  },
  // ognuno guarda chi è, sul suo telefono. Con uno solo si vede quando tocca a lui (fase 'ruolo')
  ruoli: (st, t) => { if (!st.cfg.tel) { t.chi.forEach(q => { st.segreto.letto[q] = false; }); return; } t.ins = 1; return chiedi(st, t); },
  turno: (st, t) => { if (!t.chi.length) return; Object.assign(st, { pesca: 1, altro: null, secca: false }); return chiedi(st, t); },
  veto: (st, t) => { if (!t.chi.length) return; st.fine = Date.now() + 6000; st.dura = 6000; return chiedi(st, t); },
  // la strada nuova arriva da qualche parte? Una cosa alla volta, poi si riguarda
  scopri: (st, { q }) => {
    const R = rete(st), f = ['guardaroba', 'festa'].find(a => !st.fatti.includes(a) && Object.keys(st.tav).some(k => st.tav[k].t === a && R.visti.has(`${k}:0`)));
    if (f) { st.fatti.push(f); st.coda.unshift({ f, q }, { f: 'scopri', q }); return; }
    const l = [...R.toccate.keys()], b = l.filter(k => st.tav[k].su === 'forziere'), s = l.filter(k => st.tav[k].su === 'stanza');
    if (!b.length && s.length > 1 && st.cfg.stanze) st.coda.unshift({ f: 'quale', chi: [q], l: s }); else if (l.length) { const k = b[0] || s[0]; apri(st, q, k, R.toccate.get(k)); }
  },
  guardaroba: (st, { q }) => { if (!cambia(st, q)) return dillo(st, 'Il guardaroba è *vuoto*'); st.suono = 'si'; dillo(st, `${lui(st, q)} arriva al guardaroba e *cambia personaggio*`); st.coda.unshift({ f: 'ruoli', chi: [q] }); },
  festa: st => { const S = st.segreto; S.ruoli = T.shuffle(S.ruoli); st.suono = 'si'; dillo(st, '*Festa nella tomba*: i personaggi si rimescolano'); st.coda.unshift({ f: 'ruoli', chi: tutti(st) }); },
  quale: chiedi, visto: chiedi, scelta: (st, t) => { const S = st.segreto; if (t.chi.length && !S.scelta.length) return; return chiedi(st, t); },
  scavi: (st, t) => { const q = t.chi[0]; if (q === undefined || !st.segreto.mani[q].some(c => galleria(c) && !no(st, q, c, st.segreto.oro[q]))) return; return chiedi(st, t); },
  spinta: (st, t) => { t.l = coperte(st, 'stanza').filter(k => { const v = vicina(k, 'S'); return dentro(v) && !st.tav[v] && !sfinge(st, v); }); return t.l.length && chiedi(st, t); },
  derubare: (st, t) => { t.l = tutti(st).filter(p => p !== t.chi[0] && st.segreto.mani[p].length); return t.l.length && chiedi(st, t); },
  spia: (st, t) => { t.l = tutti(st).filter(p => p !== t.chi[0]); return t.l.length && chiedi(st, t); },
  furto: (st, t) => { t.l = st.nomi.map((_, p) => p).filter(p => p !== t.chi[0] && st.segreto.oro[p] > 0); return t.l.length && chiedi(st, t); },
  fine: (st, { q }) => { if (st.altro !== null) pesca(st, st.altro); if (!st.secca) pesca(st, q, st.pesca); st.coda.unshift({ f: 'prossimo', da: q }); },
  prossimo: (st, { da }) => {
    const n = st.nomi.length; st.ultimo = da; st.ha = null;
    for (let i = 1; i <= n; i++) { const q = ((da + st.verso * i) % n + n) % n; if (!andato(st, q) && st.segreto.mani[q].length) { st.coda.unshift({ f: 'turno', chi: [q] }); return; } }
    st.coda = [{ f: 'chiudi' }]; dillo(st, 'Le carte sono finite');
  },
  chiudi: st => {
    const S = st.segreto, e = st.esito || (st.esito = { come: 'mummie', q: null }), prima = S.oro.slice(); st.ha = null; Object.assign(e, { ruoli: S.ruoli.slice(), vince: [], premi: st.nomi.map(() => 0) });
    (st.cfg.spedizioni ? premiDue : premiUno)(st, e); S.presi = S.oro.map((x, q) => x - prima[q]); st.suono = e.come === 'tesoro' ? 'vince' : 'boom';
    // le scimmiette: comincia l'ultima giocata, poi in senso orario
    const l = st.furti.filter(q => davanti(st, q, 'scimmia') && !davanti(st, q, 'botola')), da = l[l.length - 1]; if (l.length) st.coda.push(...st.nomi.map((_, i) => (da + i) % st.nomi.length).filter(q => l.includes(q) && !andato(st, q)).map(q => ({ f: 'furto', chi: [q] })));
    st.coda.push({ f: 'riepilogo' });
  },
  riepilogo: st => { Object.assign(st, { ora: { f: 'riepilogo' }, fase: 'riepilogo', tocca: undefined, ha: null }); return true; }
};
// ---- l'oro, come nella scatola base. e.premi: quanto hanno preso, quando si sa (gli esploratori pescano carte che vedono solo loro)
const premiUno = (st, e) => {
  const S = st.segreto, n = st.nomi.length, chi = r => st.nomi.map((_, q) => q).filter(q => S.ruoli[q] === r), dai = (q, x) => { oro(st, q, x); e.premi[q] = x; };
  if (e.come !== 'tesoro') { const m = chi('mummia'); e.vince = m; m.forEach(q => dai(q, m.length === 1 ? 4 : m.length < 4 || st.cfg.torneo ? 3 : 2)); return; }
  if (S.ruoli[e.q] === 'cacciatore') { e.vince = [e.q]; dai(e.q, 4); return; }
  const es = chi('esploratore'), buoni = es.filter(q => !st.cfg.rotti || !guasti(st, q).length); e.vince = es;
  if (st.cfg.torneo) return buoni.forEach(q => dai(q, q === e.q ? 3 : 2));
  // tante carte quanti sono gli esploratori: sceglie per primo chi è arrivato, poi al contrario del giro. La più ricca se la prende sempre chi sceglie, quindi si danno da sole
  const giro = st.nomi.map((_, i) => ((e.q - st.verso * i) % n + n) % n).filter(q => buoni.includes(q)); e.premi = st.nomi.map((_, q) => buoni.includes(q) ? null : 0);
  if (!S.pepite || S.pepite.length < es.length) S.pepite = T.shuffle(PEPITE.flatMap(([v, x]) => Array(x).fill(v)));
  if (giro.length) S.pepite.splice(-es.length).sort((a, b) => b - a).forEach((v, i) => oro(st, giro[i % giro.length], v));
};
// ---- e con le due spedizioni: 5, 4, 3, 2 o 1 a testa secondo quanti vincono
const premiDue = (st, e) => {
  const S = st.segreto, r = S.ruoli, libero = q => !davanti(st, q, 'botola'), sono = (...l) => st.nomi.map((_, q) => q).filter(q => l.includes(r[q]) && libero(q)), dove = Object.keys(st.tav).find(k => st.tav[k].t === 'tesoro');
  if (e.come === 'tesoro') {
    const arriva = c => rete(st, p => p === c).visti.has(`${dove}:0`), sua = r[e.q], altra = { blu: 'verde', verde: 'blu' }[sua];
    e.passa = (altra ? arriva(sua) ? [sua] : [altra] : ['blu', 'verde']).filter(arriva); e.vince = sono(...e.passa, 'capo', 'mercante');
  } else e.vince = sono('mummia', 'mercante');
  if (st.cfg.rotti && e.come === 'tesoro') e.vince = e.vince.filter(q => !guasti(st, q).length);
  const x = [5, 4, 3, 2][e.vince.length - 1] || 1; e.vince.forEach(q => { e.premi[q] = oro(st, q, Math.max(0, x - ({ capo: 1, mercante: 2 }[r[q]] || 0))); });
  const col = sono('collezionista'); e.scarabei = Object.values(st.tav).filter(c => che(c.t) === 'scarabeo').length; col.forEach(q => { e.premi[q] = oro(st, q, Math.floor(e.scarabei / col.length)); });
};

// ---- cosa può fare chi è di turno. Prima si controlla tutto, poi si cambia
const mio = (st, q, c) => typeof c === 'string' && st.segreto.mani[q].includes(c), intero = p => Number.isInteger(p);
const scava = (st, q, c, k, r) => {
  const S = st.segreto; if (!mio(st, q, c) || !galleria(c) || typeof k !== 'string' || !/^-?\d+,-?\d+$/.test(k) || ![0, 1].includes(r) || fermo(st, q) || !puo(st, k, tipo(c), r, q, S.oro[q], rete(st))) return false;
  leva(S.mani[q], c); passa(st, q, k); st.tav[k] = { t: tipo(c), g: r, c }; st.ultima = st.nuova = k; return true;
};
const passa = (st, q, k) => { const s = sfinge(st, k); if (!s) return; st.sfingi = st.sfingi.filter(x => x !== s); if (s.q !== q) { oro(st, q, -1); oro(st, s.q, 1); dillo(st, `${lui(st, q)} paga la sfinge di ${lui(st, s.q)}: *1 pepita*`); } };
const gioca = (st, q, x) => {
  const S = st.segreto, [che1, c, a, b, si] = x, id = typeof c === 'string' ? tipo(c) : '', via = (...l) => { st.coda.unshift(...l, { f: 'fine', q }); return true; };
  if (che1 === 'g') { if (!scava(st, q, c, a, b)) return; st.suono = 'tic'; dillo(st, `${lui(st, q)} scava`); return via({ f: 'scopri', q }); }
  if (che1 !== 'a' || !mio(st, q, c) || galleria(c) || no(st, q, c, S.oro[q], S.mani[q])) return;
  const p = persone(st, q, id), l = caselle(st, id); if (p && !p.includes(a) || l && !l.includes(a)) return;
  const usa = (tiene) => { leva(S.mani[q], c); if (!tiene) S.scarti.push(c); st.suono = 'tic'; }, gioca1 = t => dillo(st, `${lui(st, q)} ${t}`);
  if (ROTTI.includes(id) || id === 'botola') { usa(true); st.davanti[a].push(c); st.suono = 'no'; gioca1(id === 'botola' ? `fa cadere ${lui(st, a)} in una *botola*` : `gioca *${nomeA(id)}* ${alui(st, a)}`); return via(); }
  if (RIPARA[id]) { const r = guasti(st, a).filter(y => RIPARA[id].includes(y)), y = r.length > 1 ? r.includes(b) ? b : null : r[0]; if (!y) return; usa(); const d = st.davanti[a].find(z => tipo(z) === ATTREZZI[y][1]); leva(st.davanti[a], d); S.scarti.push(d); st.suono = 'si'; gioca1(`ripara *${ATTREZZI[y][0]}*${a === q ? '' : ` ${alui(st, a)}`}`); return via(); }
  const togli = z => { const d = st.davanti[a].find(y => tipo(y) === z); leva(st.davanti[a], d); S.scarti.push(d); };
  if (id === 'papiro') { usa(); const s = S.sotto[a], f = st.tav[a].su === 'forziere'; S.vede = { k: a, t: f ? s.e : s.t, f }; S.visti[q][a] = f ? s.e : s.t; gioca1(f ? 'guarda dentro un *forziere*' : 'guarda una *stanza*'); st.guardata = a; return via({ f: 'visto', chi: [q], che: 'stanza' }); }
  if (id === 'crollo') { usa(); const t = st.tav[a]; delete st.tav[a]; if (S.sotto[a]) delete S.sotto[a]; S.visti.forEach(v => delete v[a]); if (t.c) S.scarti.push(t.c); if (st.ultima === a) st.ultima = null; st.suono = 'boom'; gioca1('fa *crollare* una galleria'); return via(); }
  if (id === 'scimmia') { usa(true); st.davanti[q].push(c); st.furti.push(q); gioca1('ha una *scimmietta ladra*'); return via(); }
  if (id === 'banana') { usa(); togli('scimmia'); st.furti = st.furti.filter(y => y !== a); gioca1(`fa scappare la scimmietta di ${lui(st, a)}`); return via(); }
  if (id === 'salva') { usa(); togli('botola'); st.suono = 'si'; gioca1(a === q ? 'esce dalla *botola*' : `tira ${lui(st, a)} fuori dalla *botola*`); return via(); }
  if (id === 'lente') { usa(); S.vede = { p: a, r: S.ruoli[a] }; gioca1(`guarda chi è ${lui(st, a)}`); return via({ f: 'visto', chi: [q], che: 'ruolo', p: a }); }
  if (id === 'cappelli') { if (!S.avanzi.length) return; usa(); cambia(st, a); gioca1(a === q ? 'cambia *personaggio*' : `fa cambiare *personaggio* ${alui(st, a)}`); return via({ f: 'ruoli', chi: [a] }); }
  if (id === 'zaini') { usa(); [S.mani[q], S.mani[a]] = [S.mani[a], S.mani[q]]; st.pesca = 0; st.altro = a; gioca1(`scambia *tutte le carte* con ${lui(st, a)}`); return via(); }
  if (id === 'scambio') { if (!l.includes(b) || a === b) return; usa(); if (si === 1) { [S.sotto[a], S.sotto[b]] = [S.sotto[b], S.sotto[a]]; const v = S.visti[q], [x1, x2] = [v[a], v[b]]; delete v[a]; delete v[b]; if (x2) v[a] = x2; if (x1) v[b] = x1; } gioca1('fa girare due stanze: le avrà *scambiate*?'); return via(); }
  if (id === 'scavo') { leva(S.mani[q], c); S.scelta = S.scarti.splice(-5); S.scarti.push(c); st.pesca = 0; st.suono = 'tic'; gioca1('cerca *tra le macerie*'); return via({ f: 'scelta', chi: [q] }); }
  if (id === 'dietro') { usa(); st.verso = -st.verso; gioca1('fa *dietrofront*: si gioca al contrario'); return via(); }
  if (id === 'doppia') { usa(); st.pesca = 0; gioca1('fa un *doppio scavo*'); return via({ f: 'scavi', chi: [q], n: 2 }); }
  if (id === 'sposta') { const m = spostabile(st, q, S.oro[q]); if (!Object.hasOwn(m, a) || !m[a].includes(b)) return; usa(); const t = st.tav[st.ultima]; delete st.tav[st.ultima]; passa(st, q, a); st.tav[a] = { ...t, g: b }; st.ultima = st.nuova = a; gioca1('*sposta* l\'ultima galleria'); return via({ f: 'scopri', q }); }
};
const persona = (t, x) => Array.isArray(x) && x[0] === 'q' && t.l.includes(x[1]) ? x[1] : undefined, casella = (t, x) => Array.isArray(x) && x[0] === 'k' && t.l.includes(x[1]) ? x[1] : undefined;
const RISP = {
  ruoli: (st, t, q, x) => x === 'capito', visto: (st, t, q, x) => { if (x !== 'ok') return; st.segreto.vede = null; st.guardata = null; return true; },
  turno: (st, t, q, x) => {
    if (!Array.isArray(x)) return; const S = st.segreto, m = S.mani[q], [f, a, b] = x, l = Array.isArray(a) ? [...new Set(a)] : [], bene = l.length && l.every(c => mio(st, q, c)), butta = () => { l.forEach(c => { leva(m, c); S.scarti.push(c); }); st.suono = 'tic'; };
    if (f === 'b') { if (!bene || l.length > (st.cfg.spedizioni ? 3 : 1)) return; butta(); st.pesca = l.length; dillo(st, `${lui(st, q)} butta ${l.length > 1 ? `${l.length} carte` : 'una carta'}`); st.coda.unshift({ f: 'fine', q }); return true; }
    if (f === 'd') { if (!st.cfg.spedizioni || !bene || l.length !== 2 || !st.davanti[q].includes(b) || tipo(b) === 'scimmia') return; butta(); leva(st.davanti[q], b); S.scarti.push(b); dillo(st, `${lui(st, q)} butta due carte e si libera di *${nomeA(tipo(b))}*`); st.coda.unshift({ f: 'fine', q }); return true; }
    if (f === 's') { if (!st.cfg.pedaggio || st.usate > 1 || !mio(st, q, a) || sfinge(st, b) || !rete(st).aperte.has(b)) return; leva(m, a); S.scarti.push(a); st.usate++; st.sfingi.push({ k: b, q }); st.pesca = 0; st.suono = 'no'; dillo(st, `${lui(st, q)} mette una *sfinge*: per passare si paga`); st.coda.unshift({ f: 'fine', q }); return true; }
    // qualcuno potrebbe dire «Maledizione!»: prima di far succedere la carta gli si dà un attimo. S.mossa resta qui, gli altri vedono solo che carta è
    const p = st.cfg.tel ? tutti(st).find(y => y !== q && S.mani[y].includes('veto.0')) : undefined; if (p === undefined) return gioca(st, q, x);
    if (!gioca(JSON.parse(JSON.stringify(st)), q, x)) return; S.mossa = x; st.coda.unshift({ f: 'veto', chi: [p], q, c: x[1] }); return true;
  },
  veto: (st, t, p, x) => {
    const S = st.segreto, m = S.mossa; if (x !== 'no' && x !== 'veto') return; S.mossa = null; delete st.fine; if (x === 'no') { gioca(st, t.q, m); return true; }
    leva(S.mani[t.q], t.c); leva(S.mani[p], 'veto.0'); S.scarti.push(t.c, 'veto.0'); pesca(st, t.q); pesca(st, p); st.suono = 'boom'; dillo(st, `*Maledizione!* ${lui(st, p)} blocca la carta di ${lui(st, t.q)}`); st.coda.unshift({ f: 'prossimo', da: t.q }); return true;
  },
  scavi: (st, t, q, x) => { if (x === 'no') return true; if (!Array.isArray(x) || x[0] !== 'g' || !scava(st, q, x[1], x[2], x[3])) return; st.pesca++; st.suono = 'tic'; dillo(st, `${lui(st, q)} scava`); st.coda.unshift({ f: 'scopri', q }, ...t.n > 1 ? [{ f: 'scavi', chi: [q], n: t.n - 1 }] : []); return true; },
  quale: (st, t, q, x) => { const k = casella(t, x); if (!k) return; apri(st, q, k, rete(st).toccate.get(k)); return true; },
  scelta: (st, t, q, x) => { const S = st.segreto; if (!Array.isArray(x) || x[0] !== 'c' || !S.scelta.includes(x[1])) return; leva(S.scelta, x[1]); S.mani[q].push(x[1]); S.scarti.push(...S.scelta); S.scelta = []; return true; },
  spinta: (st, t, q, x) => { const k = casella(t, x), S = st.segreto; if (!k) return; const v = vicina(k, 'S'); st.tav[v] = st.tav[k]; delete st.tav[k]; S.sotto[v] = S.sotto[k]; delete S.sotto[k]; S.visti.forEach(y => { if (y[k]) { y[v] = y[k]; delete y[k]; } }); st.nuova = v; dillo(st, 'Una stanza si *allontana*'); return true; },
  derubare: (st, t, q, x) => { const p = persona(t, x), S = st.segreto; if (p === undefined) return; const c = T.pick(S.mani[p]); leva(S.mani[p], c); S.mani[q].push(c); dillo(st, `${lui(st, q)} prende una carta ${alui(st, p)}`); return true; },
  spia: (st, t, q, x) => { const p = persona(t, x); if (p === undefined) return; st.segreto.vede = { p, r: st.segreto.ruoli[p] }; dillo(st, `${lui(st, q)} guarda chi è ${lui(st, p)}`); st.coda.unshift({ f: 'visto', chi: [q], che: 'ruolo', p }); return true; },
  furto: (st, t, q, x) => { const p = persona(t, x), S = st.segreto; if (p === undefined) return; oro(st, p, -1); oro(st, q, 1); S.presi[p]--; S.presi[q]++; (st.esito.furti = st.esito.furti || []).push([q, p]); st.suono = 'tic'; dillo(st, `La scimmietta di ${lui(st, q)} ruba *1 pepita* ${alui(st, p)}`); return true; }
};
const PIGRO = {
  ruoli: () => 'capito', visto: () => 'ok', turno: (st, t, q) => ['b', [T.pick(st.segreto.mani[q])]], veto: () => 'no', scavi: () => 'no', quale: (st, t) => ['k', t.l[0]], scelta: st => ['c', st.segreto.scelta[0]],
  spinta: (st, t) => ['k', T.pick(t.l)], derubare: (st, t) => ['q', T.pick(t.l)], spia: (st, t) => ['q', T.pick(t.l)], furto: (st, t) => ['q', T.pick(t.l)]
};
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; t.chi = t.chi.filter(z => z !== q); return true; };
const avanti = st => {
  st.ora = null; st.tocca = undefined; delete st.fine;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conta(st); if (!ferma || !st.ora) continue;
    const o = st.ora, via = (o.chi || []).filter(q => andato(st, q)); if (!via.length) return true;
    st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); st.coda.unshift(o);
  }
  return true;
};
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, c = { giri: 3, ...cfg }, zeri = () => nomi.map(() => 0); if (c.spedizioni || !TORNEO[n]) c.torneo = false; if (!c.spedizioni && !QUANTI[n]) c.spedizioni = true;
  // «Maledizione!» si gioca nel turno di un altro: con un telefono solo non si può, e resta fuori
  const copie = o => Object.entries(o).flatMap(([id, x]) => Array.from({ length: typeof x[1] === 'number' ? x[1] : x[2] }, (_, i) => `${id}.${i}`)), az = f => copie(Object.fromEntries(Object.entries(AZIONI).filter(([, x]) => x[3] === f)));
  const tutte = [...copie(GALLERIE), ...az(undefined), ...c.spedizioni ? [...copie(GALLERIE2), ...az('spedizioni')] : [], ...c.rare ? az('rare').filter(x => c.tel || x !== 'veto.0') : []];
  const st = { cfg: c, nomi, giro: 0, ultimo: null, coda: [], ora: null, esito: null, diario: [], vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : zeri(), segreto: { tutte, oro: nomi.map(() => c.pedaggio ? 1 : 0), pepite: null } };
  avanti(st); return st;
};
const ORDINE = c => { const a = tipo(c), i = Object.keys(GAL).indexOf(a); return i >= 0 ? i : 100 + Object.keys(AZIONI).indexOf(a); }, ordina = l => l.slice().sort((a, b) => ORDINE(a) - ORDINE(b) || a.localeCompare(b));
g.privato = (st, j) => {
  const q = j === null ? st.tocca : j, S = st.segreto, t = st.ora; if (q === undefined) return { m: [], oro: 0, so: {} }; const suo = t && t.chi && t.chi.includes(q);
  return { m: ordina(S.mani[q]), r: S.ruoli[q], oro: S.oro[q], so: S.visti[q], presi: S.presi ? S.presi[q] : null, vede: suo && t.f === 'visto' ? S.vede : null, scelta: suo && t.f === 'scelta' ? S.scelta : [] };
};
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t) return;
  if (x === 'tempo') { if (t.f !== 'veto') return; risponde(st, t, t.chi[0], 'no'); return avanti(st); }
  if (st.fase === 'copri') { if (x !== 'vedi' && x !== 'salta' || j !== null && x === 'vedi') return; if (x === 'vedi') { st.ha = st.tocca; st.fase = st.segreto.letto[st.tocca] ? t.f : 'ruolo'; return true; } }
  if (st.fase === 'ruolo') { if (x !== 'capito') return; st.segreto.letto[st.tocca] = true; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; if (!t.chi) return avanti(st); (st.cfg.tel ? t.chi.slice() : [t.chi[0]]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); st.coda.unshift(t); return avanti(st); }
  if (!t.chi) return x === 'avanti' && (j === null || capo) ? avanti(st) : undefined;
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return;
  st.coda.unshift(t); avanti(st); return t.ins && st.cfg.tel && st.ora === t ? 'resta' : true;
};
g.prova = { tipo, che, galleria, GAL, rete, puo, posti, coperte, no, persone, caselle, spostabile, guasti, davanti, fermo, avanti, forma, FA, PIGRO, strade };

// ---- le schermate
const { spiega, turno, dentro: spiegaDentro } = T.tavolo, B = x => T.esc(x), nome = (st, q) => B(st.nomi[q]), alto = el => { el.querySelector('.stage').classList.add('alto'); };
const pezzo = (t, r = 0, e) => T.matite && T.matite.cartaPiramide ? T.fig('mummia', T.matite.cartaPiramide(t, GAL[t] ? forma({ t, g: r }) : '', che(t), e)) : '', fig = id => T.fig('mummia', id);
const figC = (c, r) => galleria(c) ? pezzo(tipo(c), r) : fig(tipo(c)), cosaC = c => galleria(c) ? COSE[che(tipo(c))] : AZIONI[tipo(c)], ESPL = ['esploratrice', 'esploratore', 'esploratore2'], figR = (r, q, pre = '') => fig(pre + (r === 'esploratore' ? ESPL[q % 3] : r));
const cartaG = (c, o = {}) => `<${o.tasto ? 'button' : 'div'} class="mm-c${galleria(c) ? ' lar' : ''}${o.no ? ' no' : ''}"${o.tasto ? ` data-c="${c}" aria-pressed="${!!o.su}" aria-label="${cosaC(c)[0]}"` : ''}>${figC(c)}${o.nome ? `<b>${cosaC(c)[0]}</b>` : ''}</${o.tasto ? 'button' : 'div'}>`;
const mano = (m, o = () => ({})) => m.length ? `<div class="mm-mano" style="--n:${Math.max(4, m.length > 6 ? Math.ceil(m.length / 2) : m.length)}">${m.map(c => cartaG(c, { tasto: true, ...o(c) })).join('')}</div>` : '<p class="nota">Non hai più carte</p>';
// la piramide: 5 colonne o più, una riga per piano. Dove non c'è ancora niente la riga è stretta e dice quanti piani mancano.
// o.vuoti, o.sopra(k, c), o.titolo(c), o.riga(n), o.coperta, o.piu(dove): per gli altri giochi della piramide. o.si: i posti da toccare; o.su: quelli toccati; o.carta: { k, t, g } la galleria che si sta provando; o.so: cosa ho visto io nelle stanze
const piramide = (st, o = {}) => {
  const { si = [], su = [], carta, so = {}, ferma, sopra = () => '', titolo = titoloP, riga: vuota = n => (n === 1 ? 'un piano' : n + ' piani') + ' da scavare', coperta = 'Una stanza coperta', piu = () => '' } = o, vuoti = o.vuoti || (ferma ? [] : [...rete(st).aperte]), posto = [...new Set([...si.filter(k => !st.tav[k]), ...vuoti])], tutte = [...Object.keys(st.tav), ...posto, ...st.sfingi.map(s => s.k)].map(xy);
  const x0 = Math.min(-2, ...tutte.map(p => p[0])), x1 = Math.max(2, ...tutte.map(p => p[0])), y1 = Math.max(...tutte.map(p => p[1])), piene = new Set(tutte.map(p => p[1])), riga = {}, pezzi = []; let r = 0, n = 0;
  for (let y = 0; y <= y1; y++) { if (piene.has(y)) { n = 0; riga[y] = ++r; continue; } if (!n++) r++; if (!piene.has(y + 1)) continue; pezzi.push(`<p class="mm-vuoto" style="grid-row:${r}">${vuota(n)}</p>`); }
  const cella = (k, classe, dentro, dice, x = si.includes(k)) => { const [a, b] = xy(k); return `<button class="mm-p ${classe}${x ? ' si' : ''}${su.includes(k) ? ' su' : ''}${st.guardata === k ? ' occhio' : ''}" data-k="${k}" style="grid-area:${riga[b]}/${a - x0 + 1}" aria-label="${dice}"${x || st.tav[k] || sfinge(st, k) ? '' : ' disabled'}>${dentro}</button>`; };
  posto.forEach(k => { const c = carta && carta.k === k, s = sfinge(st, k); pezzi.push(cella(k, c ? 'prova' : 'v', c ? pezzo(carta.t, carta.g) : s ? fig('sfinge') : '', c ? 'La tua galleria' : s ? 'Una sfinge' : 'Si può scavare')); });
  st.sfingi.filter(s => !posto.includes(s.k)).forEach(s => pezzi.push(cella(s.k, 'v', fig('sfinge'), 'Una sfinge')));
  Object.entries(st.tav).forEach(([k, c]) => { const v = !c.t && so[k]; pezzi.push(cella(k, `${st.nuova === k ? 'nuova' : ''}${c.t ? '' : ' dorso'}`, `${c.t ? pezzo(c.t, c.g, c.e) : pezzo('dorso-' + c.su)}${v ? `<i class="mm-so">${c.su === 'forziere' ? fig('f-' + v) : pezzo(v)}</i>` : ''}${sopra(k, c)}`, c.t ? titolo(c) : c.su === 'forziere' ? 'Un forziere' : coperta)); });
  return `<div class="mm-tav" style="--n:${x1 - x0 + 1};--r:${r}">${pezzi.join('')}${piu(k => `${riga[xy(k)[1]]}/${xy(k)[0] - x0 + 1}`)}</div>`;
};
const PIU = { ingresso: ['L\'ingresso', 'Tutte le strade partono da <b>qui</b>'], guardaroba: ['Il guardaroba', 'Il primo che ci arriva <b>cambia personaggio</b>'], festa: ['Festa nella tomba', 'Quando ci si arriva, i personaggi di tutti si <b>rimescolano</b>'] };
const cosaP = c => !c.t ? c.su === 'forziere' ? ['Un forziere', 'Si apre quando ci arrivate. Il <b>papiro</b> guarda cosa c\'è dentro'] : ['Una stanza', 'In una c\'è il <b>tesoro</b>. Il papiro guarda dentro'] : c.e ? FORZIERI[c.e] : PIU[c.t] || (STANZE[c.t] ? [STANZE[c.t][1], STANZE[c.t][2]] : COSE[che(c.t)]), titoloP = c => cosaP(c)[0];
const punto = t => /[.!?]$/.test(t.replace(/<[^>]+>/g, '')) ? t : t + '.';
const frase = t => T.detto(t.replace(/^[a-zà-ù]/, y => y.toUpperCase())), rotti = (st, q) => st.davanti[q].map(c => `<i>${fig(tipo(c))}</i>`).join('');
const gente = st => `<ul class="mm-gente">${st.nomi.map((x, q) => `<li><button data-chi="${q}" class="${st.tocca === q ? 'y' : ''}${andato(st, q) ? ' x' : ''}"><span>${B(x)}</span><em>${rotti(st, q)}</em><b class="num" aria-label="${st.quante[q]} carte">${st.quante[q]}</b></button></li>`).join('')}</ul>`;
// la riga sotto il titolo: chi sono, e l'ultima cosa successa
const riga2 = (st, io) => `<div class="mm-s">${io ? '<button class="mm-io" data-io>Chi sono?</button>' : ''}<button class="mm-u" data-storia>${frase(st.diario[st.diario.length - 1])}</button></div>`;
const ruoloH = (r, q, pre) => `<div class="mm-ruolo"><i>${figR(r, q, pre)}</i><p class="n">${RUOLI[r][0]}</p><p>${punto(RUOLI[r][1])}</p></div>`;
const dettagli = (st, q) => T.sheet(`<h3>${nome(st, q)}</h3><p>Ha <b>${st.quante[q]}</b> cart${st.quante[q] === 1 ? 'a' : 'e'}.</p>${st.davanti[q].length ? `<div class="tv-guida mm-guida">${st.davanti[q].map(c => `<div>${cartaG(c)}<p><strong>${cosaC(c)[0]}</strong>${{ scimmia: 'A fine giro ruba 1 pepita.', botola: 'Non scava e a fine giro non prende niente.' }[tipo(c)] || 'Non può scavare finché non si ripara.'}</p></div>`).join('')}</div>` : '<p>Attrezzi tutti <b>a posto</b>.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[q]);
const ascolta = (el, st, q) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.tav ? v.st : st, c = e.target.closest('[data-chi]'), k = e.target.closest('.mm-p:not(.si)'), m = s.mio || {};
  if (c) dettagli(s, +c.dataset.chi); else if (k) { const d = s.tav[k.dataset.k], f = sfinge(s, k.dataset.k), [n, t] = d ? cosaP(d) : f ? ['Una sfinge', f.q === q ? 'È <b>tua</b>: chi scava qui ti paga 1 pepita' : `Per scavare qui si paga <b>1 pepita</b> ${T.ad(s.nomi[f.q])} ${nome(s, f.q)}`] : []; if (n) T.sheet(`<h3>${n}</h3><div class="mm-grande">${d ? d.t ? pezzo(d.t, d.g, d.e) : pezzo('dorso-' + d.su) : fig('sfinge')}</div><p>${punto(t)}</p><button class="btn" data-close>Chiudi</button>`, n); }
  else if (e.target.closest('[data-io]') && m.r) T.sheet(`<h3>Chi sei</h3>${ruoloH(m.r, q, 'r-')}<p class="mm-oro">${fig('f-oro')}<span>Hai <b>${quanto(m.oro)}</b></span></p><button class="btn" data-close>Chiudi</button>`, 'Chi sei');
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
});
// fn dice cosa fare dopo aver chiuso; se non dice niente ha aperto un altro foglio al posto di questo
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const poi = fn(b.dataset.q); if (poi) { T.closeSheet(); poi(); } }));
const listaP = (st, l, io) => `<div class="pp-lista mm-lista">${l.map(q => `<button class="btn alt" data-q="${q}"><span>${q === io ? 'Io' : nome(st, q)}</span><em>${rotti(st, q)}</em></button>`).join('')}</div>`;
const DOMANDE = { lente: 'Chi guardi?', cappelli: 'Chi cambia personaggio?', zaini: 'Con chi scambi le carte?', salva: 'Chi tiri fuori?', banana: 'Quale scimmietta scappa?', botola: 'Chi ci cade?' }, OK = { papiro: ['Tocca una carta coperta', 'Guarda questa'], crollo: ['Tocca una galleria', 'Falla crollare'], scambio: ['Tocca due stanze', 'Scambiale davvero'] };
// se quello che conta è sotto i tasti (o fuori dallo schermo) si scorre finché si vede
const mostra = (el, cosa) => { const x = el.querySelector(cosa), z = el.querySelector('.actions'); if (!x) return; const y = x.getBoundingClientRect(), giu = T.pc() || !z ? innerHeight : z.getBoundingClientRect().top; if (y.top < 4 || y.bottom > giu - 14) scrollBy(0, y.bottom - giu + Math.min(giu * .35, 150)); };
// i posti sbagliati si toccano lo stesso, e solo allora si dice perché. quali: gli altri, oltre a quelli spenti
const sbagliati = (pir, testo, quali = '.mm-p[disabled]') => pir.querySelectorAll(quali).forEach(b => { b.disabled = false; b.onclick = e => { e.stopPropagation(); T.vieta(testo); }; });
// chi è di turno: si tocca una carta, poi dove o a chi. Tutto quello che si può fare passa da qui; solo: solo gallerie (doppio scavo)
const banco = (st, q, mio, solo) => (el, manda) => {
  const pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), via = el.querySelector('#butta'), carte = [...el.querySelectorAll('.mm-mano [data-c]')], m = mio.m, prima = sp.innerHTML; let c = null, modo = '', su = [], r = 0;
  const perche = () => solo && !galleria(c) ? 'Adesso si giocano solo <b>gallerie</b>' : no(st, q, c, mio.oro, m), dove = () => galleria(c) ? posti(st, tipo(c), q, mio.oro) : tipo(c) === 'sposta' ? spostabile(st, q, mio.oro) : null;
  const invia = x => { ok.disabled = true; ok.dataset.fermo = 1; if (via) via.disabled = true; manda(x); };
  const rifai = () => {
    const id = c && tipo(c), err = c && !modo && perche(), l = c && !err && !modo ? dove() : null, si = modo ? [...rete(st).aperte].filter(k => !sfinge(st, k)) : l ? Object.keys(l) : c && !err && caselle(st, id) || [], t = l && (galleria(c) ? id : st.tav[st.ultima].t);
    if (l && su[0] && !l[su[0]].includes(r)) r = l[su[0]][0];
    pir.innerHTML = piramide(id === 'sposta' && l && su[0] ? { ...st, tav: Object.fromEntries(Object.entries(st.tav).filter(([k]) => k !== st.ultima)) } : st, { si, su, so: mio.so, carta: l && su[0] ? { k: su[0], t, g: r } : null });
    pir.querySelectorAll('.si').forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.k; T.tone(520, .05); if (l && su[0] === k) { if (l[k].length > 1) r = 1 - r; } else if (id === 'scambio' && !modo) su = su.includes(k) ? su.filter(x => x !== k) : [...su, k].slice(-2); else { su = [k]; if (l) r = l[k].includes(r) ? r : l[k][0]; } rifai(); }); if (l) sbagliati(pir, 'Qui <b>non combacia</b>');
    carte.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); const d = c && cosaC(c), gira = l && su[0] && l[su[0]].length > 1;
    sp.innerHTML = modo ? spiegaDentro('Scegli dove: chi vuole scavare lì ti paga <b>1 pepita</b>.', 'La sfinge', fig('sfinge')) : c ? spiegaDentro(gira ? 'Toccala ancora per <b>girarla</b>.' : err ? punto(err) : punto(d[1]), d[0], figC(c, l ? r : 0)) : prima;
    sp.classList.toggle('lar', !!c && galleria(c) && !modo);
    const [aspetta, fatto] = modo ? ['Tocca dove metterla', 'Metti la sfinge'] : l ? [galleria(c) ? 'Tocca dove scavare' : 'Tocca dove spostarla', galleria(c) ? 'Scava qui' : 'Spostala qui'] : OK[id] || ['', persone(st, q, id) ? 'A chi?' : 'Gioca'], quante = id === 'scambio' && !modo ? 2 : 1, pronto = c && !err && (aspetta ? su.length === quante : true);
    ok.disabled = !pronto; ok.textContent = !c ? 'Scegli una carta' : err ? 'Adesso no' : pronto ? fatto : aspetta;
    if (via) { via.disabled = !c && !solo; via.textContent = solo ? 'Basta così' : pronto && id === 'scambio' ? 'Fai finta' : 'Butta'; }
  };
  carte.forEach(b => b.onclick = () => { T.tone(520, .05); c = c === b.dataset.c ? null : b.dataset.c; modo = ''; su = []; r = 0; rifai(); if (T.opz.aiuti) mostra(el, '.mm-p.si'); });
  ok.onclick = () => {
    const id = tipo(c), pp = persone(st, q, id), g2 = galleria(c); if (modo) return invia(['s', c, su[0]]); if (g2) return invia(['g', c, su[0], r]); if (id === 'sposta') return invia(['a', c, su[0], r]); if (id === 'scambio') return invia(['a', c, ...su, 1]); if (!pp) return invia(['a', c, su[0]]);
    foglio(DOMANDE[id] || (RIPARA[id] ? 'A chi lo aggiusti?' : 'A chi la giochi?'), listaP(st, pp, q), x => {
      const p = +x, y = RIPARA[id] ? guasti(st, p).filter(a => RIPARA[id].includes(a)) : []; if (y.length < 2) return () => invia(['a', c, p]);
      foglio('Che cosa aggiusti?', `<div class="pp-lista mm-lista">${y.map(a => `<button class="btn alt" data-q="${a}"><span>${ATTREZZI[a][0][0].toUpperCase() + ATTREZZI[a][0].slice(1)}</span><em><i>${fig(ATTREZZI[a][1])}</i></em></button>`).join('')}</div>`, a => () => invia(['a', c, p, a]));
    });
  };
  if (via) via.onclick = () => {
    if (solo) return invia('no'); if (tipo(c) === 'scambio' && su.length === 2) return invia(['a', c, ...su, 0]); const D2 = st.cfg.spedizioni, sf = st.cfg.pedaggio && st.usate < 2 && [...rete(st).aperte].some(k => !sfinge(st, k)); if (!D2 && !sf) return invia(['b', [c]]);
    let l = [c]; const pr = st.davanti[q].filter(x => tipo(x) !== 'scimmia');
    T.sheet(`<h3>${D2 ? 'Quali butti?' : 'La butti?'}</h3>${D2 ? `<p>Da una a tre: ne peschi altrettante.</p>${mano(m)}` : ''}<div class="pz-piede"><button class="btn big" id="bt"></button>${pr.map(x => `<button class="btn alt" data-via="${x}">Buttane 2 e liberati di: ${nomeA(tipo(x)).toLowerCase()}</button>`).join('')}${sf ? '<button class="btn alt" id="sf">Buttala e metti una sfinge</button>' : ''}</div>`, 'Butta', s => {
      const bt = s.querySelector('#bt'), giu = () => { s.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.c))); bt.disabled = !l.length; bt.textContent = l.length < 2 ? 'Buttala e pescane una' : `Buttane ${l.length} e pescane ${l.length}`; s.querySelectorAll('[data-via]').forEach(b => { b.disabled = l.length !== 2; }); const f = s.querySelector('#sf'); if (f) f.disabled = l.length !== 1; };
      s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const x = b.dataset.c; l = l.includes(x) ? l.filter(y => y !== x) : [...l, x].slice(-3); T.tone(520, .05); giu(); });
      bt.onclick = () => { T.closeSheet(); invia(['b', l]); }; s.querySelectorAll('[data-via]').forEach(b => b.onclick = () => { T.closeSheet(); invia(['d', l, b.dataset.via]); }); const f = s.querySelector('#sf'); if (f) f.onclick = () => { T.closeSheet(); c = l[0]; modo = 'sfinge'; su = []; rifai(); }; giu();
    });
  };
  rifai();
};
// si tocca una stanza sulla piramide
const toccaStanza = (st, l, mio, testo) => (el, manda) => { const pir = el.querySelector('#pir'), ok = el.querySelector('#ok'); let k = null; const rifai = () => { pir.innerHTML = piramide(st, { si: l, su: [k], so: mio.so }); pir.querySelectorAll('.si').forEach(b => b.onclick = e => { e.stopPropagation(); k = b.dataset.k; T.tone(520, .05); rifai(); }); ok.disabled = !k; ok.textContent = k ? testo : 'Tocca una stanza'; }; ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['k', k]); }; rifai(); };
const toccaNome = (el, manda) => el.querySelectorAll('.mm-lista [data-q]').forEach(b => b.onclick = () => { el.querySelectorAll('.mm-lista button').forEach(x => { x.disabled = true; }); manda(['q', +b.dataset.q]); });
const visto = (st, t, v, q) => {
  if (t.che === 'ruolo') return `<p class="mm-chie">${nome(st, v.p)} è…</p>${ruoloH(v.r, v.p, 'r-')}`;
  const [n, d] = v.f ? FORZIERI[v.t] : [STANZE[v.t][1], STANZE[v.t][2]], [x, y] = xy(v.k), l = Object.keys(st.tav).filter(k => st.tav[k].su === (v.f ? 'forziere' : 'stanza') && xy(k)[1] === y).map(k => xy(k)[0]).sort((a, b) => a - b), i = l.indexOf(x), dove = l.length === 3 ? ['A sinistra', 'In mezzo', 'A destra'][i] : l.length === 2 ? ['A sinistra', 'A destra'][i] : 'Qui';
  return `<div class="mm-ruolo"><i class="l">${v.f ? pezzo('neso', 0, v.t) : pezzo(v.t)}</i><p class="lead">${dove}${st.cfg.stanze && !v.f ? y === Math.max(...coperte(st, 'stanza').map(k => xy(k)[1])) ? ', in fondo,' : ', più su,' : ''} c'è</p><p class="n">${n}</p><p>${punto(d)}</p></div>`;
};
// [il titolo per chi risponde, cosa leggono gli altri dopo il suo nome]
const TITOLI = { turno: ['Tocca a te', ''], scavi: ['Doppio scavo', 'fa un doppio scavo'], visto: ['Guarda bene', 'guarda di nascosto'], veto: ['La blocchi?', ''], quale: ['Quale stanza apri?', 'sceglie quale stanza aprire'], scelta: ['Quale tieni?', 'sceglie una carta'], spinta: ['Quale stanza spingi via?', 'allontana una stanza'], derubare: ['A chi prendi una carta?', 'prende una carta a qualcuno'], spia: ['Chi guardi?', 'guarda chi è uno di voi'], furto: ['A chi rubi una pepita?', 'ruba una pepita'], ruoli: ['Chi sei', 'guarda chi è'] };
const COME = { tesoro: ['Tesoro trovato!', 'tesoro'], mummie: ['Il tesoro è rimasto lì!', 'mummia'], scorpione: ['Lo scorpione gigante!', 'scorpione'] };
const chiEra = (st, mio) => { const e = st.esito; return `<ul class="mm-chi">${st.nomi.map((x, q) => { const p = e.premi[q]; return `<li class="${e.vince.includes(q) ? 'v' : ''}"><i>${figR(e.ruoli[q], q)}</i><b>${B(x)}</b><span>${RUOLI[e.ruoli[q]][0].replace(/ travestita| di tesori|^La |^Il /, '')}</span>${p ? `<em>${p > 0 ? '+' : '−'}${Math.abs(p)}</em>` : p === null ? '<em>?</em>' : ''}</li>`; }).join('')}</ul>`; };
const testata = (st, mia, testo, nota) => turno(mia, testo, nota), giroN = st => st.cfg.giri > 1 ? `giro ${st.giro} di ${st.cfg.giri}` : `mazzo ${st.mazzo}`;
g.scena = (st, j, capo) => {
  const t = st.ora, mio = st.mio || { m: [], so: {}, scelta: [] }, k = st.tocca, chi = k === undefined ? '' : nome(st, k), q = j === null ? k : j, mia = t && t.chi && (j === null || t.chi.includes(j)), so = T.opz.aiuti ? mio.so : {}, M1 = { ...mio, so };
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el, st, q); if (f) f(el, manda, nuovo); if (st.fase !== 'riepilogo') requestAnimationFrame(() => mostra(el, '.mm-p.nuova')); }, dock = (sopra, tasti) => `<div class="mm-dock">${sopra}</div>${tasti}`, sotto = `<div class="mm-altri" data-vivo>${gente(st)}</div>`;
  if (st.fase === 'fine') { const [a, b, f] = T.tavolo.vinta(st, `<ul class="mm-chi">${st.nomi.map((x, p) => [x, p]).sort((y, z) => st.oro[z[1]] - st.oro[y[1]]).map(([x, p]) => `<li class="${st.vince.includes(p) ? 'v' : ''}"><i>${figR(st.esito.ruoli[p], p)}</i><b>${B(x)}</b><span>${quanto(st.oro[p])}</span></li>`).join('')}</ul>`, capo); return [a, b, f]; }
  if (st.fase === 'copri') return [`${riga2(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p></div><div class="mm-pir">${piramide(st)}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Sono io</button>', m()];
  if (st.fase === 'ruolo' || t && t.f === 'ruoli' && mia) return [`<div class="who mm-tu"><p class="lead">${st.cfg.tel ? 'Non' : `${chi}, non`} farlo vedere: sei</p>${ruoloH(mio.r, q, 'r-')}</div>`, '<button class="btn big" id="ok" data-x="capito">Ho capito</button>', alto];
  if (st.fase === 'riepilogo') { const e = st.esito, c = COME[e.come], io = j !== null && mio.presi !== null; return [`<div class="mm-esito"><i>${fig(c[1])}</i><div><p class="n">${c[0]}</p><p>${io ? mio.presi > 0 ? `Hai preso <b>${quanto(mio.presi)}</b>. Ora ne hai <b>${mio.oro}</b>.` : `Questa volta <b>niente</b> per te. Ne hai <b>${mio.oro}</b>.` : e.vince.length ? `${e.vince.length > 1 ? 'Vincono' : 'Vince'} <b>${T.elenco(e.vince.map(p => nome(st, p)))}</b>.` : 'Non ha vinto <b>nessuno</b>.'}</p></div></div>${chiEra(st, mio)}${e.furti ? `<p class="nota">${e.furti.map(([a, b]) => `La scimmietta di ${nome(st, a)} ha rubato ${T.ad(st.nomi[b])} ${nome(st, b)}`).join('. ')}.</p>` : ''}<div class="mm-pir">${piramide(st, { ferma: true })}</div>`, j === null || capo ? `<button class="btn big" id="ok" data-x="avanti">${st.giro < st.cfg.giri ? `Giro ${st.giro + 1}` : 'Chi ha vinto?'}</button>` : '<p class="tocca">Tra poco si riparte</p>', m()]; }
  if (mia) {
    const cima = testata(st, true, TITOLI[t.f][0], j === null ? chi : giroN(st)), pir = `<div class="mm-pir" id="pir">${piramide(st, { so })}</div>`;
    if (t.f === 'turno' || t.f === 'scavi') return [`${cima}${riga2(st, true)}${pir}${sotto}`, dock(`${spiega(davanti(st, q, 'botola') ? 'Sei in una <b>botola</b>: non puoi scavare, né prendere oro.' : fermo(st, q) ? 'Hai un <b>attrezzo rotto</b>: finché non lo ripari non scavi.' : t.f === 'scavi' ? `Metti ancora <b>${t.n > 1 ? 'due gallerie' : 'una galleria'}</b>.` : 'Tocca una <b>carta</b>: scavi, la giochi o la butti.')}${mano(mio.m)}`, '<div class="mm-due"><button class="btn alt" id="butta">Butta</button><button class="btn big" id="ok" disabled>Scegli una carta</button></div>'), m(banco(st, q, M1, t.f === 'scavi'))];
    if (t.f === 'visto') return [`<div class="who mm-tu">${visto(st, t, mio.vede, q)}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>', alto];
    if (t.f === 'veto') return [`${cima}<div class="who mm-tu"><p class="lead">${nome(st, t.q)} sta giocando</p><div class="mm-una">${cartaG(t.c, { nome: true })}</div></div><b class="mm-ore" data-fine></b>`, '<div class="mm-due"><button class="btn alt" id="no" data-x="no">No</button><button class="btn big" id="ok" data-x="veto">Maledizione!</button></div>', m()];
    if (t.f === 'quale' || t.f === 'spinta') return [`${cima}${riga2(st, true)}${pir}`, '<button class="btn big" id="ok" disabled>Tocca una stanza</button>', m(toccaStanza(st, t.l, M1, t.f === 'quale' ? 'Apri questa' : 'Spingi questa'))];
    if (t.f === 'scelta') return [`${cima}<div class="mm-scelta">${mio.scelta.map(c => cartaG(c, { tasto: true, nome: true })).join('')}</div>`, `${spiega('Tocca quella che vuoi <b>tenere</b>.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, m((el, manda) => { const l = [...el.querySelectorAll('.mm-scelta [data-c]')], ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'); let c; l.forEach(b => b.onclick = () => { c = b.dataset.c; T.tone(520, .05); l.forEach(x => x.setAttribute('aria-pressed', x === b)); sp.innerHTML = spiegaDentro(punto(cosaC(c)[1]), cosaC(c)[0]); ok.disabled = false; ok.textContent = 'Tieni questa'; }); ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['c', c]); }; })];
    return [`${cima}${t.f === 'furto' ? '' : riga2(st, true)}${listaP(st, t.l, q)}`, '', m(toccaNome)];
  }
  const testo = t.f === 'turno' ? `Tocca ${T.ad(st.nomi[k])} ${chi}` : t.f === 'veto' ? `${nome(st, t.q)} gioca una carta` : t.f === 'ruoli' && t.chi.length > 1 ? 'Ognuno guarda chi è' : `${k === undefined ? nome(st, t.chi[0]) : chi} ${TITOLI[t.f][1]}`;
  return [`${testata(st, false, testo, giroN(st))}${riga2(st, true)}${t.f === 'ruoli' && t.chi.length > 1 ? T.contano(st, t.chi, '') : ''}<div class="mm-pir">${piramide(st, { so })}</div>${sotto}`, dock(`${spiega('Tocca una carta per sapere cosa fa.')}${mano(mio.m)}`, ''), m(el => { const sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, l = [...el.querySelectorAll('.mm-mano [data-c]')]; let c = null; l.forEach(b => b.onclick = () => { c = c === b.dataset.c ? null : b.dataset.c; T.tone(520, .05); l.forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); sp.innerHTML = c ? spiegaDentro(punto(cosaC(c)[1]), cosaC(c)[0], figC(c)) : prima; sp.classList.toggle('lar', !!c && galleria(c)); }); })];
};
const guida = (l, lar = '') => `<div class="tv-guida mm-guida">${l.map(([f, n, d]) => `<div><div class="mm-c${lar}">${f}</div><p><strong>${n}</strong>${punto(d)}</p></div>`).join('')}</div>`, guidaA = f => guida(Object.entries(AZIONI).filter(([, x]) => x[3] === f).map(([id, x]) => [fig(id), x[0], x[1]])), guidaR = l => guida(l.map((r, i) => [figR(r, i), RUOLI[r][0], RUOLI[r][1]])), guidaG = l => guida(l.map(([t, x]) => [pezzo(t), COSE[x][0], COSE[x][1]]), ' lar');
Object.defineProperty(g, 'rules', { get: () => {
  const v = T.scena.vista(), e = v && v.st && v.st.davanti ? v.st.cfg : ESP.leggi(), D2 = e.spedizioni;
  return `<ol><li>Siete in una <b>piramide</b> e scavate dall'ingresso verso il fondo. In una delle stanze c'è il <b>tesoro</b>.</li>
    <li>Tra voi ci sono delle <b>mummie travestite</b>, e nessuno sa chi sono. Vincono se al tesoro <b>non ci arrivate</b>.</li>
    <li>Quando tocca a te: metti una <b>galleria</b>, giochi un'<b>azione</b>, o <b>butti</b> una carta coperta. Poi peschi.</li>
    <li>${D2 ? 'Il tesoro è di <b>una spedizione sola</b>, blu o verde. ' : ''}Dopo ${+T.get('mummia', {}).giri === 1 ? 'un giro' : 'tre giri'} vince chi ha più <b>pepite</b>.</li></ol>
    <h4>Chi potete essere</h4>${guidaR(D2 ? Object.keys(SPEDIZIONI) : ['esploratore', 'mummia', ...e.rare || e.torneo ? ['cacciatore'] : []])}
    <h4>Le gallerie</h4><p>Le strade devono <b>combaciare</b> con quelle accanto, e partire dall'ingresso. Si possono girare <b>sottosopra</b>, mai di traverso.</p>${guidaG([['neso', ''], ['xneso', 'chiusa'], ...D2 ? [['ponte', 'ponte'], ['scalan', 'scala'], ['blu2', 'blu'], ['verde2', 'verde'], ['sneso', 'scarabeo'], ['mns', 'mista']] : []])}
    <h4>Le azioni</h4>${guidaA(undefined)}${D2 ? `<h4>Due spedizioni</h4><p>Puoi buttare fino a <b>tre</b> carte. O buttarne <b>due</b> per toglierti un attrezzo rotto o una botola.</p>${guidaA('spedizioni')}` : ''}${e.rare ? `<h4>Carte rare</h4>${guidaA('rare')}` : ''}
    ${e.stanze ? `<h4>Stanze in più</h4><p>Le stanze sono <b>cinque</b>.</p>${guida(['sacco1', 'sacco2', 'cobra', 'scorpione'].map(t => [pezzo(t), STANZE[t][1], STANZE[t][2]]), ' lar')}` : ''}${e.forzieri ? `<h4>I forzieri</h4><p>Quattro, coperti, lungo la strada.</p>${guida(Object.entries(FORZIERI).map(([k, x]) => [fig('f-' + k), ...x]))}` : ''}
    ${['guardaroba', 'festa', 'pedaggio', 'rotti', 'torneo'].filter(k => e[k]).map(k => `<h4>${ESPANSIONI[k][0]}</h4><p>${punto(ESPANSIONI[k][1])}</p>`).join('')}
    <h4>Le pepite</h4><ol>${D2 ? '<li>In 1 a vincere: <b>5</b> pepite. In 2: 4 a testa. In 3: 3. In 4: 2. In 5 o più: 1.</li><li>Se chi arriva al tesoro ha davanti una <b>porta</b> dell\'altro colore, vince l\'altra spedizione.</li>' : '<li>Si trova il tesoro: ogni esploratore prende da <b>1 a 3</b> pepite, di più chi ci è arrivato.</li><li>Non si trova: <b>4</b> pepite a una mummia sola, 3 a testa se sono due o tre, 2 se sono quattro.</li>'}<li>Quante ne hai lo sai <b>solo tu</b>, fino alla fine.</li></ol>
    <h4>Da sapere</h4><ol><li>Le mummie possono essere <b>meno</b> di quante pensate: un personaggio resta sempre fuori.</li><li>Quando il mazzo finisce si continua con le carte in mano. Finite anche quelle, <b>vincono le mummie</b>.</li><li>Parlate, accusate, difendetevi: fa parte del gioco.</li></ol>`;
} });
T.scena.gioco(g);
// per gli altri giochi della piramide
T.mummia = { GAL, tipo, che, galleria, OPP, xy, vicina, dentro, forma, uguali, RIPARA, ROTTI, ordina, pezzo, fig, cosaC, cartaG, mano, piramide, guida, punto, frase, rotti, foglio, mostra, sbagliati, figR };
}
