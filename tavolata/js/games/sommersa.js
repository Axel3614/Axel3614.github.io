{
// La città sommersa: ognuno sceglie di nascosto un personaggio, poi si chiamano i numeri in ordine e chi ce l'ha gioca il turno; vince la città che vale di
// più. La meccanica è quella di Citadels coi 27 personaggi e i 30 edifici speciali della scatola grande (docs/espansioni.md); nomi, testi e disegni nostri.
// Motore come nell'isola: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora, chi: i posti che devono rispondere),
// RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Una carta è «edificio.copia»; in città è { c, b: dipinta, m: quante carte ci stanno dentro }.
const { TIPI, PERS, EDIF, MAZZI } = T.data.sommersa;
const ed = c => c.split('.')[0], nomeE = c => EDIF[ed(c)][0], tipoE = c => EDIF[ed(c)][1], costo = c => EDIF[ed(c)][2], numP = p => PERS[p][0], nomeP = p => PERS[p][1];
const MERA = Object.keys(EDIF).filter(k => EDIF[k][1] === 'm'), DI = Array.from({ length: 10 }, (_, k) => Object.keys(PERS).filter(p => PERS[p][0] === k));

const g = {
  id: 'sommersa', aiuti: 'Le carte che puoi costruire brillano', min: 2, max: 8, name: 'La città sommersa', color: 'sky', meta: 'Da 2 a 8 · ruoli segreti e palazzi',
  icon: T.icon('<path d="M14 88V52l12-14 12 14v36z"/><path d="M38 88V34L50 14l12 20v54z" opacity=".6"/><path d="M62 88V52l12-14 12 14v36z"/><circle cx="82" cy="20" r="7"/><circle cx="18" cy="22" r="5" opacity=".6"/>'),
  cosa: 'scelgono il personaggio e costruiscono dal loro telefono'
};
// le partite pronte del regolamento; con «Scelgo io» si prendono le meraviglie e i personaggi uno per uno (più di uno per numero: ne esce uno a caso)
const mazzoOra = () => { const m = T.get('sommersa-mazzo'); return MAZZI[m] ? m : 'prima'; }, LIV = n => `Numero ${n}`;
const VOLTI = { prima: 'cavalluccio', costruttori: 'martello', colpi: 'granchio', calmo: 'tartaruga', bluff: 'tricheco', intrecci: 'pagliaccio', guerra: 'murena', caso: 'polpo' };
const ESP = T.scena.espansioni(g, Object.keys(PERS).map(p => [p, nomeP(p), PERS[p][2]]), {
  pronti: Object.entries(MAZZI).map(([k, [n, d, l]]) => ['sommersa:' + VOLTI[k], n, d, k === 'caso' ? Object.keys(PERS) : l ? l.split(' ') : [], k]), titoli: DI.slice(1).map((_, i) => LIV(i + 1)), nota: 'Uno per numero. Se ne accendi di più ne esce uno a caso, se non ne accendi c\'è quello classico.', liv: Object.fromEntries(Object.keys(PERS).map(p => [p, LIV(numP(p))])),
  img: (k, uno) => `<em>${T.fig('sommersa', uno ? { prima: 'galeone', costruttori: 'cantiere', colpi: 'polveriera', calmo: 'faro', bluff: 'forziere', intrecci: 'scuola', guerra: 'porta', caso: 'teatro' }[k] : k)}</em>`,
  mazzo: { base: 'prima', nome: 'Meraviglie', altro: 'Personaggi', solo: true, ora: mazzoOra, metti: k => T.set('sommersa-mazzo', k), voci: Object.entries(MAZZI).map(([k, x]) => [k, k === 'caso' ? 'A caso' : x[0], k === 'caso' ? 'A ogni partita quattordici delle trenta' : T.elenco(x[3].split(' ').map(y => EDIF[y][0]))]) }
});
g.auto = { meta: [[0, 8], [4, 7]] };
g.righe = c => ESP.riga() + T.segAuto('Quanti edifici ha una città?', 'meta', [[5, '5: veloce'], [7, '7'], [8, '8: lunga']], c.meta);
g.leggi = () => ({ meta: +(T.segv('meta') ?? -1), tel: T.on('tel'), mera: mazzoOra(), ...ESP.leggi() });

// ---- chi c'è e quanto vale
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const andato = (st, q) => (st.via || []).includes(q), tutti = st => st.nomi.map((_, q) => q), altri = (st, q) => tutti(st).filter(k => k !== q);
const val = x => costo(x.c) + (x.b || 0), ha = (st, q, id) => st.citta[q].some(x => ed(x.c) === id), quanti = (st, q) => st.citta[q].reduce((s, x) => s + (ed(x.c) === 'colosso' ? 2 : 1), 0), completa = (st, q) => quanti(st, q) >= st.cfg.meta;
const conta = (st, q, t) => st.citta[q].filter(x => tipoE(x.c) === t).length + (ha(st, q, 'scuola') ? 1 : 0);
const soldi = n => n === 1 ? 'una moneta' : `${n} monete`, carte = n => n === 1 ? 'una carta' : `${n} carte`;
const turno = st => st.coda.find(t => t.f === 'turno') || (st.ora && st.ora.f === 'turno' ? st.ora : null);
const limite = t => ({ martello: 3, balena: 2, luna: 2, pilota: 0, medusa: 0 })[t.pg] ?? 1;
const libero = (t, c) => ed(c) === 'stalla' || t.pg === 'pellicano' && tipoE(c) === 'b';   // non conta nel limite
const prezzo = (st, q, c) => Math.max(0, costo(c) - (tipoE(c) === 'm' && ed(c) !== 'cantiere' && ha(st, q, 'cantiere') ? 1 : 0));

// ---- il mazzo e il diario
const dillo = (st, t) => { st.diario[st.diario.length - 1].push(t); };
const conteggio = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const sotto = (st, l) => { st.segreto.mazzo.unshift(...l); };   // in fondo al mazzo: si pesca dall'ultima
const pesca = (st, n) => { const l = []; while (l.length < n && st.segreto.mazzo.length) l.push(st.segreto.mazzo.pop()); return l; };
const prende = (st, q, n) => { const l = pesca(st, n); st.segreto.mani[q].push(...l); return l.length; };

// ---- gli edifici
// perché q non può costruire c, o '' se può (modo: solo se lo paga). tardi: i controlli del turno
const vieta = (st, q, c, pg) => ed(c) === 'forziere' ? 'Il forziere non si costruisce: tienilo in mano' : st.citta[q].some(x => ed(x.c) === ed(c)) && !ha(st, q, 'cava') && pg !== 'pescatrice' ? 'Ne hai già uno uguale' : ed(c) === 'colosso' && st.citta[q].length >= 5 ? 'Hai già cinque edifici: il Colosso non si può più' : '';
const perche = (st, t, q, c) => !t.preso ? 'Prima prendi monete o carte' : t.pg === 'medusa' ? 'La medusa non costruisce: nomina un personaggio' : t.pg === 'pilota' ? 'Il pesce pilota non costruisce' : vieta(st, q, c, t.pg) || (!libero(t, c) && t.fatti >= limite(t) ? `Hai già costruito: ${limite(t) > 1 ? `al massimo ${limite(t)} edifici` : 'un edificio'} a turno` : '');
// i modi di costruire c che q ha davvero
const modi = (st, t, q, c) => {
  const p = prezzo(st, q, c), m = st.monete[q], mano = st.quante[q] - 1, l = []; if (m >= p) l.push('paga');
  if (ed(c) === 'covo' && p && mano && m + mano >= p) l.push('covo');
  if (ed(c) === 'cimitero' && st.citta[q].length) l.push('nec');
  if (ha(st, q, 'impalcatura')) l.push('imp');
  if (t.pg === 'cardinale' && !t.fatto.carte && m < p && mano >= p - m && altri(st, q).some(k => st.monete[k] >= p - m)) l.push('card');
  return l;
};
const controlla = (st, q) => { if (st.primo === null && completa(st, q)) { st.primo = q; st.suono = 'vince'; dillo(st, `La città di ${lui(st, q)} è *completa*: si finisce questo giro e poi si contano i punti`); } };
const metti = (st, q, c, pg) => {
  st.citta[q].push({ c, b: 0, m: 0 }); if (st.suono !== 'vince') st.suono = 'si'; dillo(st, `${lui(st, q)} costruisce *${nomeE(c)}*`);
  if (st.pg.includes('sanguisuga') && pg !== 'sanguisuga' && st.monete[q] > 0) { st.monete[q]--; st.cassa++; }
  controlla(st, q);
};
const rovina = (st, q, i) => { const [x] = st.citta[q].splice(i, 1); sotto(st, [x.c, ...(ed(x.c) === 'acquario' ? st.segreto.acquario.splice(0) : [])]); return x; };
// il numero 8: perché non può toccare quell'edificio, e quanto gli costa
const intoccabile = (st, q, i, che) => { const x = st.citta[q][i]; return !x ? 'Non c\'è' : completa(st, q) ? 'Quella città è completa: non si tocca più' : che !== 'polveriera' && st.protetto === q ? `La tartaruga protegge gli edifici di ${st.nomi[q]}` : che !== 'polveriera' && ed(x.c) === 'scoglio' ? 'Il numero 8 non può toccare lo Scoglio' : ''; };
const muro = (st, q, i) => ha(st, q, 'barriera') && ed(st.citta[q][i].c) !== 'barriera' ? 1 : 0;
const OTTO = {
  distruggi: (st, t, q, k, i) => { const no = intoccabile(st, k, i); if (no) return [no]; const p = Math.max(0, val(st.citta[k][i]) - 1) + muro(st, k, i); return [st.monete[q] < p ? `Servono ${soldi(p)}` : '', p]; },
  prende: (st, t, q, k, i) => { const no = k === q ? 'È già tuo' : intoccabile(st, k, i); if (no) return [no]; const x = st.citta[k][i], p = val(x) + muro(st, k, i); return [val(x) > 3 ? 'Costa più di 3' : st.citta[q].some(y => ed(y.c) === ed(x.c)) ? 'Ne hai già uno uguale' : st.monete[q] < p ? `Servono ${soldi(p)}` : '', p]; },
  scambia: (st, t, q, k, i, m) => {
    const no = k === q ? 'È già tuo' : intoccabile(st, k, i); if (no) return [no]; const x = st.citta[k][i], y = st.citta[q][m], p = y ? Math.max(0, val(x) + muro(st, k, i) - val(y)) : 0;
    return [st.citta[q].some((z, a) => a !== m && ed(z.c) === ed(x.c)) || y && ed(y.c) === ed(x.c) ? 'Ne hai già uno uguale' : !y ? '' : st.citta[k].some((z, a) => a !== i && ed(z.c) === ed(y.c)) ? `${st.nomi[k]} ha già un edificio uguale al tuo` : st.monete[q] < p ? `Servono ${soldi(p)}` : '', p];
  }
};

// ---- i punti: [perché, quanto]. Il relitto vale il tipo che conviene
const conti = (st, q, mano = st.segreto.mani[q]) => {
  const l = st.citta[q], prova = r => {
    const ti = l.map(x => ed(x.c) === 'relitto' ? r : tipoE(x.c)), n = t => ti.filter(x => x === t).length, c = id => ha(st, q, id), v = [['Edifici', l.reduce((s, x) => s + val(x), 0)]], m = (id, k) => c(id) && k && v.push([EDIF[id][0], k]);
    if (new Set(ti).size === 5) v.push(['Tutti e cinque i tipi', 3]); if (st.primo === q) v.push(['Prima città completa', 4]); else if (completa(st, q)) v.push(['Città completa', 2]);
    m('porta', 2); m('galeone', st.monete[q]); m('mappe', mano.length); m('nettuno', st.re === q ? 5 : 0); m('pozzo', n('m')); m('basilica', l.filter(x => val(x) % 2).length); m('colonne', ['n', 't', 'b', 'd', 'm'].some(t => n(t) > 2) ? 3 : 0); m('faro', n('m') === 1 ? 5 : 0); m('acquario', (l.find(x => ed(x.c) === 'acquario') || {}).m);
    if (mano.some(x => ed(x) === 'forziere')) v.push([EDIF.forziere[0], 3]);
    return v;
  }, somma = v => v.reduce((s, x) => s + x[1], 0);
  return (ha(st, q, 'relitto') ? ['m', 'n', 't', 'b', 'd'] : ['m']).map(prova).sort((a, b) => somma(b) - somma(a))[0];
};
const totale = v => v.reduce((s, x) => s + x[1], 0);

// ---- le cose da fare
const PUBBLICHE = ['sequestro', 'erede'];   // qui non si vedono carte in mano: col telefono solo non serve passarlo coperto
const chiedi = (st, t) => {
  if (!t.chi.length) return false;
  st.ora = t; st.tocca = t.chi[0]; if (PUBBLICHE.includes(t.f)) st.ha = null;
  st.fase = !st.cfg.tel && !PUBBLICHE.includes(t.f) && st.ha !== st.tocca ? 'copri' : t.f; return true;
};
const domanda = (st, t) => chiedi(st, t), dopoTurno = (st, ...l) => { st.coda.unshift(...l.filter(Boolean)); };
const vicini = (st, a, b) => { const n = st.nomi.length; return (a + 1) % n === b || (b + 1) % n === a; };
const FA = {
  // si scartano dei personaggi, poi dalla corona in giro ognuno ne sceglie uno
  giro: st => {
    const S = st.segreto, n = st.nomi.length, k = st.pg.length, da = i => (st.re + i) % n; st.giro++; st.diario.push([]); if (st.diario.length > 6) st.diario.shift();
    Object.assign(st, { chiamati: {}, num: 0, protetto: null, regina: null, ha: null, segni: { morto: null, stregato: null, derubato: null, mandati: [], minacce: [], strega: null, ladro: null, giudice: null, ricatta: null }, scartati: [] });
    let m = T.shuffle(st.pg.slice()), quattro = null; S.pers = st.nomi.map(() => []); S.mandato = S.minaccia = null;
    for (let su = n < 4 ? 0 : (k === 8 ? { 4: 2, 5: 1 } : { 4: 3, 5: 2, 6: 1 })[n] || 0; su;) { const p = m.pop(); if (numP(p) === 4) quattro = p; else { st.scartati.push(p); su--; } }
    if (quattro) m = T.shuffle([...m, quattro]);
    S.coperto = m.pop(); S.scelta = m;
    const s = (i, o) => ({ f: 'scelta', chi: [da(i)], ...o }), giri = Array.from({ length: n }, (_, i) => i);
    st.coda.push(...(n === 2 ? [s(0), s(1, { butta: 1 }), s(0, { butta: 1 }), s(1)] : n === 3 ? [...giri.map(i => s(i)), { f: 'acaso' }, ...giri.map(i => s(i))] : giri.map(i => s(i, i === n - 1 && m.length <= n ? { anche: 1 } : {}))), { f: 'teatro' }, { f: 'chiama', n: 1 });
  },
  scelta: (st, t) => { if (t.anche) { st.segreto.scelta.push(st.segreto.coperto); st.segreto.coperto = null; t.anche = 0; t.due = 1; } return chiedi(st, t); },
  acaso: st => { const l = st.segreto.scelta; l.splice(T.rnd(l.length), 1); },
  teatro: (st, t) => { if (!t.chi) { t.chi = tutti(st).filter(q => ha(st, q, 'teatro')); if (t.chi.length) t.mie = 1; } return chiedi(st, t); },
  chiama: (st, { n }) => {
    if (n > st.pg.length) { st.coda.unshift({ f: 'fineGiro' }); return; }
    const pg = st.pg.find(p => numP(p) === n), S = st.segreto, q = S.pers.findIndex(l => l.includes(pg)), s = st.segni; st.num = n; st.coda.unshift({ f: 'chiama', n: n + 1 });
    if (q < 0 || s.morto === n) { dillo(st, `Numero ${n}, *${minu(nomeP(pg))}*: non risponde nessuno`); return; }
    st.chiamati[n] = q; dillo(st, `Numero ${n}: ${lui(st, q)} è *${minu(nomeP(pg))}*`);
    if (s.derubato === n && s.ladro !== q && st.monete[q]) { const x = st.monete[q]; st.monete[s.ladro] += x; st.monete[q] = 0; st.suono = 'no'; dillo(st, `${lui(st, s.ladro)} gli prende *${soldi(x)}*`); }
    if (['cavalluccio', 'delfino'].includes(pg) && st.re !== q) { st.re = q; dillo(st, `${lui(st, q)} prende la *corona*`); }
    const t = (a, o) => ({ f: 'turno', chi: [a], n, pg, preso: false, fatti: 0, speso: 0, fatto: {}, ...o });
    if (s.stregato === n) st.coda.unshift(t(q, { muto: 1 }), t(s.strega, { preso: true, ripresa: 1 })); else st.coda.unshift(t(q));
  },
  turno: (st, t) => {
    const q = t.chi[0]; if (q === undefined || t.muto && t.preso) return false;
    if (!t.via) {
      t.via = 1; if (t.pg === 'tartaruga' && !t.muto) st.protetto = q;
      if (t.ripresa) { dillo(st, `Adesso ${lui(st, q)} gioca il turno al posto suo, come *${minu(nomeP(t.pg))}*`); extra(st, t, q); }
      if (t.pg === 'ostrica' && !t.muto) { if (st.chiamati[4] !== undefined && vicini(st, q, st.chiamati[4])) { st.monete[q] += 3; dillo(st, `${lui(st, q)} è accanto alla corona: *3 monete*`); } else st.regina = q; }
    }
    return chiedi(st, t);
  },
  extra: (st, { q }) => { const t = turno(st); if (t) extra(st, t, q); },
  pesca: domanda, pizzo: domanda, scopre: domanda, sequestro: domanda, spiata: domanda, pescata: domanda, ridai: domanda, sette: domanda, erede: domanda,
  fineGiro: st => {
    const pg = st.pg.find(p => numP(p) === 4), q = st.segreto.pers.findIndex(l => l.includes(pg)); st.num = 0; st.ha = null; st.coda.unshift({ f: 'chiudi' });
    if (st.segni.morto !== 4 || q < 0) return;
    if (st.regina !== null && vicini(st, st.regina, q)) { st.monete[st.regina] += 3; dillo(st, `${lui(st, st.regina)} era accanto al numero 4: *3 monete*`); }
    if (pg === 'pinguino') { dillo(st, `${lui(st, q)} era *${minu(nomeP(pg))}*, e decide a chi va la corona`); st.coda.unshift({ f: 'erede', chi: [q] }); } else { st.re = q; dillo(st, `${lui(st, q)} era *${minu(nomeP(pg))}*: si prende lo stesso la *corona*`); }
  },
  chiudi: st => {
    if (st.primo === null) return;
    st.conti = tutti(st).map(q => conti(st, q)); const v = st.conti.map(totale), su = Math.max(...v), alto = q => Math.max(0, ...Object.keys(st.chiamati).filter(n => st.chiamati[n] === q).map(Number));
    st.forzieri = tutti(st).filter(q => st.segreto.mani[q].some(c => ed(c) === 'forziere')); const l = tutti(st).filter(q => v[q] === su).sort((a, b) => alto(b) - alto(a)); st.pari = l.length > 1; T.tavolo.finita(st, [l[0]]);
  }
};
// quello che il personaggio dà in più appena si è preso monete o carte
const extra = (st, t, q) => {
  if (t.pg === 'paguro') { st.monete[q]++; dillo(st, `Il paguro ne prende *una in più*`); }
  if (t.pg === 'martello') { const n = prende(st, q, 2); if (n) dillo(st, `Lo squalo martello pesca altre *${carte(n)}*`); }
};
const finisce = (st, t, q) => {
  if (ha(st, q, 'mensa') && !st.monete[q]) { st.monete[q] = 1; dillo(st, `${lui(st, q)} non ha monete: ne prende *una* alla Mensa`); }
  if (ha(st, q, 'giardino') && !st.segreto.mani[q].length) { const n = prende(st, q, 2); if (n) dillo(st, `${lui(st, q)} non ha carte: ne prende *${carte(n)}* dal Giardino`); }
  if (t.pg === 'palla' && t.speso) { st.monete[q] += t.speso; dillo(st, `${lui(st, q)} riprende *${soldi(t.speso)}*`); }
};
// il primo edificio pagato da chi ha il mandato vero lo può prendere il tricheco
const costruisce = (st, t, q, c, oro, pagato = true, conta = true) => {
  leva(st.segreto.mani[q], c); st.monete[q] -= oro; t.speso += oro; if (conta && !libero(t, c)) t.fatti++;
  const s = st.segni, primo = pagato && s.mandati.includes(t.n) && !t.mandato; if (primo) t.mandato = 1;
  if (primo && st.segreto.mandato === t.n && s.giudice !== q && !st.citta[s.giudice].some(x => ed(x.c) === ed(c)) && !(ed(c) === 'colosso' && st.citta[s.giudice].length > 4)) { st.sospeso = c; dopoTurno(st, { f: 'sequestro', chi: [s.giudice], c, da: q, oro }); } else metti(st, q, c, t.pg);
};
const intero = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, edif = (st, k, i) => intero(k, 0, st.nomi.length - 1) && intero(i, 0, st.citta[k].length - 1), carteSue = (st, q, l, c) => Array.isArray(l) && new Set(l).size === l.length && l.every(x => x !== c && st.segreto.mani[q].includes(x));
// chi si può nominare: mai l'1 né se stessi, né (dal 2) chi salta il turno o è incantato
const nominabili = (st, t) => st.pg.map(numP).filter(n => n > 1 && n !== t.n && (t.n === 1 || n !== st.segni.morto && n !== st.segni.stregato));
const incassa = (tipo, che) => (st, t, q) => { const n = conta(st, q, tipo); if (che === 'c') { const k = prende(st, q, n); dillo(st, `${lui(st, q)} prende *${k ? carte(k) : 'niente'}* per i suoi ${TIPI[tipo][1]}`); } else { st.monete[q] += n; dillo(st, `${lui(st, q)} prende *${n ? soldi(n) : 'niente'}* per ${tipo === 'n' || tipo === 't' ? 'i suoi' : 'le sue'} ${TIPI[tipo][1]}`); } return 'resta'; };
// il potere di ognuno: una volta a turno (t.fatto.potere). Torna 'resta' se il turno va avanti, true se finisce qui
const POTERE = {
  murena: (st, t, q, [n]) => { if (!nominabili(st, t).includes(n)) return; st.segni.morto = n; st.suono = 'no'; dillo(st, `${lui(st, q)} fa saltare il turno al numero ${n}, *${minu(nomeP(st.pg.find(p => numP(p) === n)))}*`); return 'resta'; },
  medusa: (st, t, q, [n]) => { if (!t.preso || !nominabili(st, t).includes(n)) return; Object.assign(st.segni, { stregato: n, strega: q }); st.suono = 'no'; dillo(st, `${lui(st, q)} incanta il numero ${n}, *${minu(nomeP(st.pg.find(p => numP(p) === n)))}*, e aspetta`); return true; },
  tricheco: (st, t, q, l) => { if (l.length !== 3 || new Set(l).size !== 3 || l.some(n => !nominabili(st, t).includes(n))) return; Object.assign(st.segni, { mandati: l.slice().sort(), giudice: q }); st.segreto.mandato = l[0]; dillo(st, `${lui(st, q)} dà tre mandati: ai numeri *${T.elenco(l.slice().sort())}*`); return 'resta'; },
  polpo: (st, t, q, [n]) => { if (!nominabili(st, t).includes(n)) return; Object.assign(st.segni, { derubato: n, ladro: q }); dillo(st, `${lui(st, q)} vuole le monete del numero ${n}, *${minu(nomeP(st.pg.find(p => numP(p) === n)))}*`); return 'resta'; },
  sogliola: (st, t, q, [k, tipo]) => {
    if (!altri(st, q).includes(k) || !Object.hasOwn(TIPI, tipo)) return; const m = st.segreto.mani[k], n = m.filter(c => tipoE(c) === tipo).length, oro = Math.min(n, st.monete[k]); st.segreto.viste = m.slice(); st.monete[k] -= oro; st.monete[q] += oro; const c = prende(st, q, n);
    dillo(st, `${lui(st, q)} spia le carte di ${lui(st, k)}: ${n ? `prende *${soldi(oro)}* e *${carte(c)}*` : `niente ${TIPI[tipo][1]}`}`); dopoTurno(st, { f: 'spiata', chi: [q], su: k, tipo }); return 'resta';
  },
  granchio: (st, t, q, l) => { if (l.length !== 2 || l[0] === l[1] || l.some(n => !nominabili(st, t).includes(n))) return; Object.assign(st.segni, { minacce: l.slice().sort(), ricatta: q }); st.segreto.minaccia = l[0]; dillo(st, `${lui(st, q)} minaccia i numeri *${T.elenco(l.slice().sort())}*`); return 'resta'; },
  seppia: (st, t, q, [che, x]) => {
    const M = st.segreto.mani; if (che === 'q') { if (!altri(st, q).includes(x)) return; [M[q], M[x]] = [M[x], M[q]]; dillo(st, `${lui(st, q)} scambia tutte le carte con ${lui(st, x)}`); return 'resta'; }
    if (che !== 'c' || !carteSue(st, q, x) || !x.length) return; x.forEach(c => leva(M[q], c)); sotto(st, x); prende(st, q, x.length); dillo(st, `${lui(st, q)} cambia *${carte(x.length)}* col mazzo`); return 'resta';
  },
  pescatrice: (st, t, q, [k]) => { if (!altri(st, q).includes(k) || !st.segreto.mani[k].length) return; dillo(st, `${lui(st, q)} guarda le carte di ${lui(st, k)}`); dopoTurno(st, { f: 'pescata', chi: [q], su: k }); return 'resta'; },
  luna: (st, t, q) => { const M = st.segreto.mani, l = altri(st, q).filter(k => M[k].length); if (!l.length) return; l.forEach(k => { M[q].push(M[k].splice(T.rnd(M[k].length), 1)[0]); }); dillo(st, `${lui(st, q)} prende una carta a caso da ${T.elenco(l.map(k => lui(st, k)))}`); dopoTurno(st, { f: 'ridai', chi: [q], l }); return 'resta'; },
  cavalluccio: incassa('n'), pinguino: incassa('n'), delfino: incassa('n', 'c'), tartaruga: incassa('t'), cardinale: incassa('t', 'c'), paguro: incassa('b'), pellicano: incassa('b'), aragosta: incassa('d'), pagliaccio: incassa('d'), spada: incassa('d'),
  foca: (st, t, q, [m]) => { const n = conta(st, q, 't'); if (!intero(m, 0, n)) return; st.monete[q] += m; const c = prende(st, q, n - m); dillo(st, `${lui(st, q)} prende *${[m && soldi(m), c && carte(c)].filter(Boolean).join(' e ') || 'niente'}* per i suoi templi`); return 'resta'; },
  pilota: (st, t, q, [che]) => { if (!['monete', 'carte'].includes(che)) return; if (che === 'monete') { st.monete[q] += 4; dillo(st, `${lui(st, q)} prende altre *4 monete*`); } else dillo(st, `${lui(st, q)} pesca altre *${carte(prende(st, q, 4))}*`); return 'resta'; },
  balena: (st, t, q) => { const l = pesca(st, 7); if (!l.length) return; st.segreto.viste = l; dillo(st, `${lui(st, q)} guarda *${carte(l.length)}* e ne tiene una`); dopoTurno(st, { f: 'sette', chi: [q] }); return 'resta'; },
  sanguisuga: (st, t, q) => { if (!st.cassa) return; st.monete[q] += st.cassa; dillo(st, `${lui(st, q)} riscuote *${soldi(st.cassa)}*`); st.cassa = 0; return 'resta'; }
};
// cos'altro si può fare nel proprio turno. t.fatto dice cosa è già stato fatto
const AZIONI = {
  potere: (st, t, q, x) => { if (t.fatto.potere || !Object.hasOwn(POTERE, t.pg)) return; const y = POTERE[t.pg](st, t, q, x); if (y) t.fatto.potere = 1; return y; },
  // il pinguino dà la corona a un altro, che non può essere chi ce l'ha già
  corona: (st, t, q, [k, che]) => {
    if (t.pg !== 'pinguino' || t.fatto.corona || k === q || k === st.re || !intero(k, 0, st.nomi.length - 1)) return; const M = st.segreto.mani[k], puo = [st.monete[k] && 'monete', M.length && 'carte'].filter(Boolean); if (puo.length && !puo.includes(che)) return;
    t.fatto.corona = 1; st.re = k; let y = 'niente'; if (che === 'monete' && puo.length) { st.monete[k]--; st.monete[q]++; y = '*una moneta*'; } else if (puo.length) { st.segreto.mani[q].push(M.splice(T.rnd(M.length), 1)[0]); y = '*una carta*'; }
    dillo(st, `${lui(st, q)} dà la *corona* ${alui(st, k)}, e prende ${y}`); return 'resta';
  },
  ricco: (st, t, q, [k]) => { if (t.pg !== 'foca' || t.fatto.ricco || !ricchi(st, q).includes(k)) return; t.fatto.ricco = 1; st.monete[k]--; st.monete[q]++; dillo(st, `${lui(st, k)} ha più monete di tutti: ne dà *una* ${alui(st, q)}`); return 'resta'; },
  distruggi: (st, t, q, [k, i]) => { if (t.pg !== 'aragosta' || t.fatto.otto || !edif(st, k, i)) return; const [no, p] = OTTO.distruggi(st, t, q, k, i); if (no) return; t.fatto.otto = 1; st.monete[q] -= p; const x = rovina(st, k, i); st.suono = 'boom'; dillo(st, `${lui(st, q)} butta giù *${nomeE(x.c)}* di ${lui(st, k)}`); return 'resta'; },
  prende: (st, t, q, [k, i]) => { if (t.pg !== 'spada' || t.fatto.otto || !edif(st, k, i)) return; const [no, p] = OTTO.prende(st, t, q, k, i); if (no) return; t.fatto.otto = 1; st.monete[q] -= p; st.monete[k] += p; const [x] = st.citta[k].splice(i, 1); st.citta[q].push(x); st.suono = 'no'; dillo(st, `${lui(st, q)} si prende *${nomeE(x.c)}* di ${lui(st, k)} e gli dà ${soldi(p)}`); controlla(st, q); return 'resta'; },
  scambia: (st, t, q, [k, i, m]) => {
    if (t.pg !== 'pagliaccio' || t.fatto.otto || !edif(st, k, i) || !edif(st, q, m)) return; const [no, p] = OTTO.scambia(st, t, q, k, i, m); if (no) return; t.fatto.otto = 1; st.monete[q] -= p; st.monete[k] += p;
    const x = st.citta[k][i], y = st.citta[q][m]; st.citta[k][i] = y; st.citta[q][m] = x; st.suono = 'no'; dillo(st, `${lui(st, q)} scambia *${nomeE(y.c)}* con *${nomeE(x.c)}* di ${lui(st, k)}${p ? ` e gli dà ${soldi(p)}` : ''}`); controlla(st, q); controlla(st, k); return 'resta';
  },
  dipingi: (st, t, q, [i]) => { const x = edif(st, q, i) && st.citta[q][i]; if (t.pg !== 'pappagallo' || (t.fatto.dipinti || 0) > 1 || !x || x.b || !st.monete[q]) return; t.fatto.dipinti = (t.fatto.dipinti || 0) + 1; st.monete[q]--; x.b = 1; dillo(st, `${lui(st, q)} dipinge *${nomeE(x.c)}*: vale uno in più`); return 'resta'; },
  laboratorio: (st, t, q, [c]) => { if (!ha(st, q, 'laboratorio') || t.fatto.laboratorio || !leva(st.segreto.mani[q], c)) return; t.fatto.laboratorio = 1; sotto(st, [c]); st.monete[q] += 2; dillo(st, `${lui(st, q)} butta una carta nel Laboratorio: *2 monete*`); return 'resta'; },
  fucina: (st, t, q) => { if (!ha(st, q, 'fucina') || t.fatto.fucina || st.monete[q] < 2) return; t.fatto.fucina = 1; st.monete[q] -= 2; dillo(st, `${lui(st, q)} paga la Fucina e pesca *${carte(prende(st, q, 3))}*`); return 'resta'; },
  acquario: (st, t, q, [c]) => { const x = st.citta[q].find(y => ed(y.c) === 'acquario'); if (!x || t.fatto.acquario || !leva(st.segreto.mani[q], c)) return; t.fatto.acquario = 1; x.m++; st.segreto.acquario.push(c); dillo(st, `${lui(st, q)} mette una carta nell'Acquario`); return 'resta'; },
  polveriera: (st, t, q, [k, i]) => { const x = edif(st, k, i) && st.citta[k][i]; if (!ha(st, q, 'polveriera') || !x || ed(x.c) === 'polveriera' || intoccabile(st, k, i, 'polveriera')) return; rovina(st, k, i); rovina(st, q, st.citta[q].findIndex(y => ed(y.c) === 'polveriera')); st.suono = 'boom'; dillo(st, `${lui(st, q)} fa saltare la Polveriera e butta giù *${nomeE(x.c)}* di ${lui(st, k)}`); return 'resta'; }
};
const ricchi = (st, q) => { const su = Math.max(...st.monete); return st.monete[q] === su ? [] : altri(st, q).filter(k => st.monete[k] === su); };
const scelta = (l, x) => Array.isArray(x) && x[0] === 'c' && l.includes(x[1]) ? x[1] : undefined;
const RISP = {
  scelta: (st, t, q, x) => { const S = st.segreto, l = S.scelta, p = scelta(l, x); if (!p || t.butta && (x[2] === p || !l.includes(x[2]))) return; leva(l, p); if (t.butta) leva(l, x[2]); S.pers[q].push(p); return true; },
  teatro: (st, t, q, x) => {
    if (x === 'no') return true; const P = st.segreto.pers, [che, k, mio] = Array.isArray(x) ? x : []; if (che !== 'q' || !altri(st, q).includes(k)) return; const p = P[q].length > 1 ? mio : P[q][0]; if (!P[q].includes(p)) return;
    const a = P[q].indexOf(p), b = T.rnd(P[k].length); [P[q][a], P[k][b]] = [P[k][b], P[q][a]]; dillo(st, `${lui(st, q)} usa il Teatro e scambia il personaggio con ${lui(st, k)}`); return true;
  },
  turno: (st, t, q, x) => {
    if (x === 'fine') { if (!t.preso || t.pg === 'medusa' || t.pg === 'pinguino' && !t.fatto.corona) return; finisce(st, t, q); return true; }
    if (!Array.isArray(x)) return; const [che, ...a] = x;
    if (che === 'prendi') {
      if (t.preso || !['monete', 'carte'].includes(a[0])) return; t.preso = true; const l = [];
      if (a[0] === 'monete') { const n = 2 + (ha(st, q, 'miniera') ? 1 : 0); st.monete[q] += n; dillo(st, `${lui(st, q)} prende *${n} monete*`); }
      else { const v = pesca(st, ha(st, q, 'periscopio') ? 3 : 2); if (ha(st, q, 'biblioteca') || v.length < 2) { st.segreto.mani[q].push(...v); dillo(st, `${lui(st, q)} pesca *${v.length ? carte(v.length) : 'niente'}*`); } else { st.segreto.viste = v; l.push({ f: 'pesca', chi: [q] }); dillo(st, `${lui(st, q)} pesca e tiene *una carta*`); } }
      if (!t.muto) { if (st.segni.minacce.includes(t.n) && st.segni.ricatta !== q) l.push({ f: 'pizzo', chi: [q], n: t.n }); l.push({ f: 'extra', q }); } dopoTurno(st, ...l); return 'resta';
    }
    if (t.muto || t.pg === 'medusa' && che !== 'potere') return;
    if (che !== 'costruisci') return Object.hasOwn(AZIONI, che) ? AZIONI[che](st, t, q, a) : undefined;
    const [c, modo, y, z] = a; if (!st.segreto.mani[q].includes(c) || perche(st, t, q, c) || !modi(st, t, q, c).includes(modo)) return; const p = prezzo(st, q, c);
    if (modo === 'paga') costruisce(st, t, q, c, p);
    else if (modo === 'covo') { if (!carteSue(st, q, y, c) || !y.length || y.length > p || st.monete[q] < p - y.length) return; y.forEach(k => leva(st.segreto.mani[q], k)); sotto(st, y); costruisce(st, t, q, c, p - y.length); }
    else if (modo === 'nec') { if (!edif(st, q, y)) return; const v = rovina(st, q, y); dillo(st, `${lui(st, q)} butta giù *${nomeE(v.c)}* suo`); costruisce(st, t, q, c, 0, false); }
    else if (modo === 'imp') { rovina(st, q, st.citta[q].findIndex(v => ed(v.c) === 'impalcatura')); dillo(st, `${lui(st, q)} smonta l'Impalcatura e non paga`); costruisce(st, t, q, c, 0, false); }
    else { const n = p - st.monete[q]; if (!altri(st, q).includes(z) || st.monete[z] < n || !carteSue(st, q, y, c) || y.length !== n) return; t.fatto.carte = 1; y.forEach(k => leva(st.segreto.mani[q], k)); st.segreto.mani[z].push(...y); st.monete[z] -= n; st.monete[q] += n; dillo(st, `${lui(st, q)} prende *${soldi(n)}* da ${lui(st, z)} e gli dà *${carte(n)}*`); costruisce(st, t, q, c, p); }
    return 'resta';
  },
  pesca: (st, t, q, x) => { const S = st.segreto, c = scelta(S.viste, x); if (!c) return; leva(S.viste, c); S.mani[q].push(c); sotto(st, S.viste.splice(0)); return true; },
  sette: (st, t, q, x) => { const S = st.segreto, c = scelta(S.viste, x); if (!c) return; leva(S.viste, c); S.mani[q].push(c); S.mazzo = T.shuffle([...S.mazzo, ...S.viste.splice(0)]); return true; },
  spiata: st => { st.segreto.viste = []; return true; },
  pescata: (st, t, q, x) => {
    const S = st.segreto, c = scelta(S.mani[t.su], x), tu = turno(st); if (!c) return;
    if (x[2] === 'paga') { const p = prezzo(st, q, c); if (!tu.preso || vieta(st, q, c, 'pescatrice') || st.monete[q] < p) return; leva(S.mani[t.su], c); S.mani[q].push(c); dillo(st, `${lui(st, q)} pesca una carta da ${lui(st, t.su)} e la costruisce subito`); costruisce(st, tu, q, c, p, true, false); return true; }
    leva(S.mani[t.su], c); S.mani[q].push(c); dillo(st, `${lui(st, q)} pesca una carta da ${lui(st, t.su)}`); return true;
  },
  ridai: (st, t, q, x) => { const S = st.segreto, c = scelta(S.mani[q], x); if (!c) return; leva(S.mani[q], c); S.mani[t.l.shift()].push(c); return t.l.length ? 'resta' : true; },
  pizzo: (st, t, q, x) => { const s = st.segni; if (x === 'si') { const n = Math.floor(st.monete[q] / 2); st.monete[q] -= n; st.monete[s.ricatta] += n; dillo(st, `${lui(st, q)} paga il granchio: *${n ? soldi(n) : 'niente'}*`); return true; } if (x !== 'no') return; dillo(st, `${lui(st, q)} non paga il granchio`); dopoTurno(st, { f: 'scopre', chi: [s.ricatta], su: q, n: t.n }); return true; },
  scopre: (st, t, q, x) => {
    if (x === 'no') { dillo(st, `${lui(st, q)} lascia perdere, e non dice se la minaccia era vera`); return true; } if (x !== 'si') return;
    if (st.segreto.minaccia === t.n) { const n = st.monete[t.su]; st.monete[t.su] = 0; st.monete[q] += n; st.suono = 'no'; dillo(st, `La minaccia era *vera*: ${lui(st, q)} prende *${n ? soldi(n) : 'niente'}*`); } else dillo(st, 'La minaccia era *finta*'); return true;
  },
  sequestro: (st, t, q, x) => {
    if (x !== 'si' && x !== 'no') return; const c = st.sospeso, tu = turno(st); st.sospeso = null; if (x === 'no') { metti(st, t.da, c, tu.pg); return true; }
    st.monete[t.da] += t.oro; tu.speso -= t.oro; st.suono = 'no'; dillo(st, `Il mandato era *vero*: *${nomeE(c)}* va ${alui(st, q)}, e ${lui(st, t.da)} riprende le monete`); metti(st, q, c); return true;
  },
  erede: (st, t, q, x) => { const k = Array.isArray(x) && x[0] === 'q' ? x[1] : undefined; if (!altri(st, q).includes(k) || k === st.re) return; st.re = k; dillo(st, `La *corona* va ${alui(st, k)}`); return true; }
};
const PIGRO = {
  scelta: st => { const [a, b] = T.shuffle(st.segreto.scelta.slice()); return ['c', a, b]; }, teatro: () => 'no',
  turno: (st, t, q) => !t.preso ? ['prendi', 'monete'] : t.pg === 'medusa' ? ['potere', T.pick(nominabili(st, t))] : t.pg === 'pinguino' && !t.fatto.corona ? (k => ['corona', k, st.monete[k] ? 'monete' : 'carte'])(T.pick(altri(st, q).filter(y => y !== st.re))) : 'fine',
  pesca: st => ['c', st.segreto.viste[0]], sette: st => ['c', st.segreto.viste[0]], spiata: () => 'ok', pescata: (st, t) => ['c', st.segreto.mani[t.su][0]], ridai: (st, t, q) => ['c', st.segreto.mani[q][0]], pizzo: () => 'si', scopre: () => 'no', sequestro: () => 'no', erede: (st, t, q) => ['q', T.pick(altri(st, q).filter(y => y !== st.re))]
};
// la domanda torna in fila prima della risposta: quello che ne nasce le passa davanti
const risponde = (st, t, q, x) => { st.coda.unshift(t); const y = RISP[t.f](st, t, q, x); if (!y) { st.coda.shift(); return false; } if (y !== 'resta') t.chi = t.chi.filter(z => z !== q); return true; };
const avanti = st => {
  st.ora = null; st.tocca = undefined;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conteggio(st); if (!ferma || !st.ora) continue;
    const o = st.ora, q = o.chi.find(k => andato(st, k)); if (q === undefined) return true;
    st.ora = null; risponde(st, o, q, PIGRO[o.f](st, o, q));
  }
  return true;
};
// quale personaggio per ogni numero: uno a caso tra quelli accesi; se non ce n'è, quello della scatola. Il 9 c'è se è acceso, e sempre in 3 e in 8
const cast = (cfg, n) => {
  const va = p => !(p === 'pinguino' && n === 2) && !(p === 'ostrica' && n < 5), l = [];
  for (let k = 1; k < 10; k++) { const su = DI[k].filter(p => cfg[p]), si = su.filter(va); if (k < 9) l.push(si.length ? T.pick(si) : DI[k][0]); else if (n > 2 && (su.length || n === 3 || n === 8)) l.push(T.pick(si.length ? si : DI[9].filter(va))); }
  return l;
};
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, zeri = () => nomi.map(() => 0), pg = cast(cfg, n), fisse = (MAZZI[cfg.mera] || ['', '', '', ''])[3], mera = fisse ? fisse.split(' ') : T.shuffle(MERA.slice()).slice(0, 14);
  const S = { mazzo: T.shuffle([...Object.keys(EDIF).filter(k => EDIF[k][1] !== 'm').flatMap(k => Array.from({ length: EDIF[k][3] }, (_, i) => `${k}.${i}`)), ...mera.map(k => k + '.0')]), mani: nomi.map(() => []), pers: nomi.map(() => []), scelta: [], coperto: null, viste: [], acquario: [], mandato: null, minaccia: null };
  const st = { cfg: { ...cfg, meta: cfg.meta > 0 ? cfg.meta : n < 4 ? 8 : 7 }, nomi, pg, mera, re: T.rnd(n), monete: nomi.map(() => 2), citta: nomi.map(() => []), cassa: 0, primo: null, sospeso: null, giro: 0, diario: [], coda: [], ora: null, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : zeri(), segreto: S };
  nomi.forEach((_, q) => prende(st, q, 4)); avanti(st); return st;
};
const TIPO = 'ntbdm', ordina = l => l.slice().sort((a, b) => TIPO.indexOf(tipoE(a)) - TIPO.indexOf(tipoE(b)) || costo(a) - costo(b) || a.localeCompare(b));
g.privato = (st, j) => {
  const q = j === null ? st.tocca : j, S = st.segreto, t = st.ora; if (q === undefined || q === null) return { m: [], p: [] };
  const io = t && t.chi && t.chi.includes(q);
  return { m: ordina(S.mani[q]), p: S.pers[q].slice(), scelta: io && t.f === 'scelta' ? S.scelta.slice().sort((a, b) => numP(a) - numP(b)) : [], vede: io ? t.f === 'pescata' ? ordina(S.mani[t.su]) : ['pesca', 'sette', 'spiata'].includes(t.f) ? ordina(S.viste) : [] : [],
    mandato: st.segni.giudice === q ? S.mandato : null, minaccia: st.segni.ricatta === q ? S.minaccia : null };
};
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.ha = st.tocca; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; risponde(st, t, t.chi[0], PIGRO[t.f](st, t, t.chi[0])); return avanti(st); }
  if (st.fase === 'copri') return;
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return;
  return avanti(st);
};
g.prova = { ed, tipoE, costo, val, quanti, completa, conta, ha, prezzo, perche, vieta, modi, OTTO, AZIONI, POTERE, PIGRO, conti, totale, nominabili, ricchi, cast, avanti, turno, limite, libero, DI, numP, altri };

// ---- le schermate
const { turno: riga, spiega, tocchi } = T.tavolo;
const fig = id => T.fig('sommersa', id), COL = p => ({ 4: 'lemon', 5: 'sky', 6: 'mint', 8: 'coral' })[numP(p)] || 'lilac', corto = p => { const n = nomeP(p).replace(/^(Il |La |Lo |L')/, ''); return n[0].toUpperCase() + n.slice(1); }, minu = s => s[0].toLowerCase() + s.slice(1);
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const moneta = n => `<s class="so-m">${n}</s>`, CORONA = '<svg class="so-re" viewBox="0 0 24 18" aria-label="ha la corona"><path d="M2 16V4l6 5 4-8 4 8 6-5v12z" fill="#ffd23f" stroke="#3a0d16" stroke-width="2" stroke-linejoin="round"/></svg>';
const cartaE = (c, o = {}) => { const x = o.x; return T.tavolo.carta(nomeE(c), `<s class="is-v">${costo(c) + (x && x.b || 0)}</s>${x && x.m ? `<s class="so-dentro">+${x.m}</s>` : ''}${fig(ed(c))}`, TIPI[tipoE(c)][2], { c, classe: 'is so', ...o }); };
const cartaP = (p, o = {}) => T.tavolo.carta(corto(p), `<s class="is-v">${numP(p)}</s>${fig(p)}`, COL(p), { c: p, classe: 'is so', ...o });
const cosaE = c => { const t = tipoE(c); return EDIF[ed(c)][4] ? `${EDIF[ed(c)][4]}.` : `${TIPI[t][0]}: costa e vale <b>${costo(c)}</b>.`; }, cosaP = p => `${PERS[p][2]}.`;
const griglia = h => `<div class="tv-mano so-mano">${h}</div>`, mano = (m, si = () => false) => m.length ? griglia(m.map(c => cartaE(c, { tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>';
// cosa pende su un numero: [il segno, cosa vuol dire]
const pende = (st, n) => { const s = st.segni; return [s.morto === n && ['✕', 'Salta il turno'], s.stregato === n && ['~', 'La medusa lo ha incantato'], s.derubato === n && ['€', 'Il polpo vuole le sue monete'], s.mandati.includes(n) && ['§', 'Il tricheco gli ha dato un mandato, vero o finto'], s.minacce.includes(n) && ['!', 'Il granchio lo minaccia, davvero o per finta']].filter(Boolean); };
// i numeri della partita, in ordine: qual è chiamato adesso, chi è scoperto, cosa gli pende addosso
const fila = st => `<div class="so-fila" style="--n:${st.pg.length}">${st.pg.map(p => { const n = numP(p); return `<button data-pers="${p}" class="${st.scartati.includes(p) ? 'no' : n === st.num ? 'ora' : n < st.num ? 'gia' : ''}" aria-label="${n}, ${nomeP(p)}">${fig(p)}<b>${n}</b>${pende(st, n).map(x => `<s>${x[0]}</s>`).join('')}</button>`; }).join('')}</div>`;
const mini = x => `<i style="--c:var(--${TIPI[tipoE(x.c)][2]})">${val(x)}</i>`;
const gente = st => `<ul class="so-gente">${st.nomi.map((x, q) => { const l = Object.keys(st.chiamati).filter(n => st.chiamati[n] === q); return `<li><button data-chi="${q}" class="${st.tocca === q ? 'y' : ''}"><i class="so-chi">${l.length ? fig(st.pg.find(p => numP(p) === +l[l.length - 1])) : '?'}</i><span>${T.esc(x)}${st.re === q ? CORONA : ''}</span><em>${moneta(st.monete[q])}<b class="tv-q">${st.quante[q]}</b><u>${quanti(st, q)}/${st.cfg.meta}</u></em><div>${st.citta[q].map(mini).join('')}</div></button></li>`; }).join('')}</ul>`;
const frase = l => l.map(x => `${T.detto(x)}.`).join(' '), ultimo = (st, n = 3) => { const l = st.diario[st.diario.length - 1] || []; return l.length ? `<button class="pp-ultimo" data-storia>${frase(l.slice(-n))}</button>` : ''; };
// ---- i fogli. Uno dentro l'altro: si chiudono solo quando si manda la mossa
const foglio = (titolo, dentro, mount) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, mount);
const lista = (titolo, voci, fn, nota = '') => foglio(titolo, `${nota && `<p>${nota}</p>`}<div class="pp-lista">${voci.map(([, t, n = ''], i) => `<button class="btn alt" data-k="${i}"><span>${t}</span><em>${n}</em></button>`).join('')}</div>`, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(voci[+b.dataset.k][0])));
const persone = (st, titolo, l, fn, nota) => lista(titolo, l.map(q => [q, nome(st, q), `${moneta(st.monete[q])}<b class="tv-q">${st.quante[q]}</b>`]), fn, nota);
// si toccano delle cose, da min a max: testo(quelle toccate) è il tasto. no(cosa): perché quella non si può
const scegli = (titolo, dentro, min, max, testo, fn, no = () => '') => foglio(titolo, `${dentro}<div class="so-ok"><button class="btn big" id="so-ok" disabled></button></div>`, s => {
  const l = [], ok = s.querySelector('#so-ok'), tasti = [...s.querySelectorAll('[data-c]')], su = () => { tasti.forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.c))); ok.disabled = l.length < min; ok.textContent = testo(l); };
  tasti.forEach(b => b.onclick = () => { const c = b.dataset.c, p = no(c); if (p) return T.vieta(p); if (l.includes(c)) l.splice(l.indexOf(c), 1); else { if (l.length === max) l.splice(max > 1 ? max - 1 : 0, 1); l.push(c); } T.tone(520, .05); su(); }); ok.onclick = () => { ok.disabled = true; fn(l.slice()); }; su();
});
const numeri = (st, t, titolo, quante, testo, fn, nota) => scegli(titolo, `<p>${nota}</p>${griglia(st.pg.map(p => cartaP(p, { tasto: true, si: true, c: numP(p) })).join(''))}`, quante, quante, testo, l => fn(l.map(Number)), c => nominabili(st, t).includes(+c) ? '' : +c === t.n ? 'Quel personaggio sei tu' : +c === 1 ? 'Il numero 1 non si può nominare' : 'Quello non farà il suo turno');
const nomeN = (st, n) => corto(st.pg.find(p => numP(p) === +n));
// un edificio di chiunque: guarda(k, i) → [perché no, quanto costa]
const edificio = (st, titolo, l, guarda, testo, fn, nota = '') => {
  const dove = c => c.split('-').map(Number);
  scegli(titolo, `${nota && `<p>${nota}</p>`}${l.filter(k => st.citta[k].length).map(k => `<h4>${nome(st, k)}</h4>${griglia(st.citta[k].map((x, i) => cartaE(x.c, { x, tasto: true, si: true, c: `${k}-${i}` })).join(''))}`).join('') || '<p>Non ci sono edifici.</p>'}`, 1, 1, s => { if (!s.length) return 'Scegli un edificio'; const [k, i] = dove(s[0]); return testo(st.citta[k][i], guarda(k, i)[1]); }, s => fn(...dove(s[0])), c => guarda(...dove(c))[0]);
};
const ricca = n => n ? ` · ${soldi(n)}` : ' · gratis';
// ---- i tasti del personaggio: [cosa c'è scritto, che tocco segna fatto, cosa succede]. Ci sono sempre: se non si può, lo dice dopo
const TASTI = {
  murena: (st, t, q, mio, via) => [['Fai saltare un turno', () => numeri(st, t, 'Chi salta il turno?', 1, l => l.length ? `Salta il turno: ${nomeN(st, l[0])}` : 'Scegli un personaggio', l => via(['potere', ...l]), 'Chi ce l\'ha non si scopre e non gioca.')]],
  medusa: (st, t, q, mio, via) => [['Incanta qualcuno', () => !t.preso ? T.vieta('Prima prendi monete o carte') : numeri(st, t, 'Chi incanti?', 1, l => l.length ? `Incanta: ${nomeN(st, l[0])}` : 'Scegli un personaggio', l => via(['potere', ...l]), 'Lui prenderà solo monete o carte, e il resto del turno lo farai tu.')]],
  tricheco: (st, t, q, mio, via) => [['Dai tre mandati', () => numeri(st, t, 'A chi i mandati?', 3, l => ['Tocca prima quello vero', 'Adesso due finti', 'Ancora uno finto', 'Dai i mandati'][l.length], l => via(['potere', ...l]), 'Il <b>primo</b> che tocchi ha il mandato <b>vero</b>. Gli altri non lo sanno.')]],
  polpo: (st, t, q, mio, via) => [['Ruba le monete', () => numeri(st, t, 'A chi le rubi?', 1, l => l.length ? `Ruba a: ${nomeN(st, l[0])}` : 'Scegli un personaggio', l => via(['potere', ...l]), 'Gliele prendi quando tocca a lui.')]],
  granchio: (st, t, q, mio, via) => [['Fai due minacce', () => numeri(st, t, 'Chi minacci?', 2, l => ['Tocca prima quella vera', 'Adesso quella finta', 'Fai le minacce'][l.length], l => via(['potere', ...l]), 'La <b>prima</b> che tocchi è quella <b>vera</b>. Gli altri non lo sanno.')]],
  sogliola: (st, t, q, mio, via) => [['Spia qualcuno', () => persone(st, 'Chi spii?', altri(st, q), k => lista(`Cosa cerchi?`, Object.entries(TIPI).map(([x, y]) => [x, `<b class="so-t" style="--c:var(--${y[2]})"></b>${y[1][0].toUpperCase()}${y[1].slice(1)}`]), x => via(['potere', k, x]), `Per ogni carta di quel tipo che ha ${nome(st, k)} prendi una moneta e una carta.`))]],
  seppia: (st, t, q, mio, via) => [['Scambia con qualcuno', () => persone(st, 'Con chi scambi le carte?', altri(st, q), k => via(['potere', 'q', k]), `Tu ne hai <b>${mio.m.length}</b>.`)], ['Cambia col mazzo', () => scegli('Quali cambi?', mano(mio.m, () => true), 1, 99, l => l.length ? `Cambia ${carte(l.length)}` : 'Scegli le carte', l => via(['potere', 'c', l]))]],
  pescatrice: (st, t, q, mio, via) => [['Pesca da qualcuno', () => persone(st, 'Le carte di chi?', altri(st, q), k => st.quante[k] ? via(['potere', k]) : T.vieta('Non ha carte'))]],
  luna: (st, t, q, mio, via) => [['Prendi una carta da tutti', () => altri(st, q).some(k => st.quante[k]) ? via(['potere']) : T.vieta('Nessuno ha carte')]],
  foca: (st, t, q, mio, via) => [['Incassa dai templi', () => { const n = conta(st, q, 't'); n ? lista('Cosa prendi?', Array.from({ length: n + 1 }, (_, i) => [n - i, [n - i && soldi(n - i), i && carte(i)].filter(Boolean).join(' e ').replace(/^u/, 'U')]), m => via(['potere', m])) : T.vieta('Non hai templi'); }], ['Chiedi a chi ha di più', () => { const l = ricchi(st, q); l.length > 1 ? persone(st, 'A chi la chiedi?', l, k => via(['ricco', k]), 'Hanno le stesse monete.') : l.length ? via(['ricco', l[0]]) : T.vieta('Quello che ha di più sei tu'); }, 'ricco']],
  pilota: (st, t, q, mio, via) => [['Altre 4 monete', () => via(['potere', 'monete'])], ['Altre 4 carte', () => via(['potere', 'carte'])]],
  balena: (st, t, q, mio, via) => [['Guarda 7 carte', () => via(['potere'])]],
  sanguisuga: (st, t, q, mio, via) => [[`Riscuoti le tasse (${st.cassa})`, () => st.cassa ? via(['potere']) : T.vieta('Non c\'è ancora niente')]],
  pappagallo: (st, t, q, mio, via) => [['Dipingi un edificio', () => (t.fatto.dipinti || 0) > 1 ? T.vieta('Ne hai già dipinti due') : !st.monete[q] ? T.vieta('Serve una moneta') : edificio(st, 'Quale dipingi?', [q], (k, i) => [st.citta[k][i].b ? 'Quello è già dipinto' : '', 1], x => `Dipingi «${nomeE(x.c)}» · una moneta`, (k, i) => via(['dipingi', i])), 'mai']]
};
const palazzi = (testo, tipo) => (st, t, q, mio, via) => [[testo, () => conta(st, q, tipo) ? via(['potere']) : T.vieta(`Non hai ${TIPI[tipo][1]}`)]];
TASTI.cavalluccio = palazzi('Incassa dai palazzi', 'n'); TASTI.delfino = palazzi('Carte per i palazzi', 'n'); TASTI.tartaruga = palazzi('Incassa dai templi', 't'); TASTI.cardinale = palazzi('Carte per i templi', 't'); TASTI.paguro = TASTI.pellicano = palazzi('Incassa dalle botteghe', 'b');
TASTI.pinguino = (st, t, q, mio, via) => [...palazzi('Incassa dai palazzi', 'n')(st, t, q, mio, via), ['Dai la corona', () => persone(st, 'A chi la corona?', altri(st, q).filter(k => k !== st.re), k => { const l = [st.monete[k] && ['monete', 'Una moneta'], st.quante[k] && ['carte', 'Una carta a caso']].filter(Boolean); l.length > 1 ? lista(`Cosa prendi da ${nome(st, k)}?`, l, c => via(['corona', k, c])) : via(['corona', k, l.length ? l[0][0] : 'monete']); }), 'corona']];
const otto = (che, scritta, titolo, dice) => (st, t, q, mio, via) => [...palazzi('Incassa dalle difese', 'd')(st, t, q, mio, via), [scritta, () => che === 'scambia' && !st.citta[q].length ? T.vieta('Non hai edifici da dare in cambio') : edificio(st, titolo, che === 'distruggi' ? tuttiMa(st, q) : altri(st, q), (k, i) => OTTO[che](st, t, q, k, i), dice, (k, i) => che === 'scambia' ? edificio(st, `In cambio di «${nomeE(st.citta[k][i].c)}»?`, [q], (_, m) => OTTO.scambia(st, t, q, k, i, m), (x, p) => `Dai «${nomeE(x.c)}»${ricca(p)}`, (_, m) => via(['scambia', k, i, m])) : via([che, k, i])), 'otto']];
const tuttiMa = (st, q) => [...altri(st, q), q];
TASTI.aragosta = otto('distruggi', 'Butta giù un edificio', 'Quale butti giù?', (x, p) => `Butta giù «${nomeE(x.c)}»${ricca(p)}`); TASTI.spada = otto('prende', 'Prenditi un edificio', 'Quale ti prendi?', (x, p) => `Prendi «${nomeE(x.c)}»${ricca(p)}`); TASTI.pagliaccio = otto('scambia', 'Scambia un edificio', 'Quale vuoi?', x => `Voglio «${nomeE(x.c)}»`);
// quello che si fa con le proprie meraviglie, dalla propria città
const USI = {
  laboratorio: (st, t, q, mio, via) => mio.m.length ? scegli('Quale carta butti?', mano(mio.m, () => true), 1, 1, l => l.length ? 'Butta e prendi 2 monete' : 'Scegli una carta', l => via(['laboratorio', l[0]])) : T.vieta('Non hai carte'),
  fucina: (st, t, q, mio, via) => st.monete[q] < 2 ? T.vieta('Servono 2 monete') : via(['fucina']),
  acquario: (st, t, q, mio, via) => mio.m.length ? scegli('Quale carta ci metti?', mano(mio.m, () => true), 1, 1, l => l.length ? 'Mettila nell\'Acquario' : 'Scegli una carta', l => via(['acquario', l[0]])) : T.vieta('Non hai carte'),
  polveriera: (st, t, q, mio, via) => edificio(st, 'Cosa salta in aria?', tuttiMa(st, q), (k, i) => [ed(st.citta[k][i].c) === 'polveriera' ? 'Quella salta comunque' : intoccabile(st, k, i, 'polveriera')], x => `Fai saltare «${nomeE(x.c)}»`, (k, i) => via(['polveriera', k, i]), 'La Polveriera si distrugge insieme.')
};
// la città di uno. o: se è la mia e tocca a me, le meraviglie si usano da qui
const dettagli = (st, q, o) => {
  const l = st.citta[q], c = conti(st, q, o ? o.mio.m : []), cosa = l.filter(x => tipoE(x.c) === 'm'), usi = o ? l.map(x => ed(x.c)).filter(x => USI[x]) : [];
  foglio(o ? 'La tua città' : nome(st, q), `<p>${quanti(st, q)} edifici su ${st.cfg.meta} · per ora <b>${totale(c)} punti</b></p>${l.length ? griglia(l.map(x => cartaE(x.c, { x })).join('')) : ''}${usi.map(x => `<button class="btn alt" data-usa="${x}">Usa «${EDIF[x][0]}»</button>`).join('')}${cosa.length ? `<ul class="so-cosa">${cosa.map(x => `<li><b>${nomeE(x.c)}</b> ${cosaE(x.c)}</li>`).join('')}</ul>` : ''}<button class="btn" data-close>Chiudi</button>`, s => s.querySelectorAll('[data-usa]').forEach(b => b.onclick = () => { const x = b.dataset.usa; o.t.fatto[x] ? T.vieta('In questo turno l\'hai già fatto') : USI[x](st, o.t, q, o.mio, o.via); }));
};
const scheda = p => `<div class="pp-scheda"><i>${fig(p)}</i><div><small>Numero ${numP(p)}</small><b>${nomeP(p)}</b><p>${cosaP(p)}</p></div></div>`;
const personaggio = (st, p) => foglio(corto(p), `${scheda(p)}${st.scartati.includes(p) ? '<p>In questo giro <b>non c\'è</b>: è stato scartato.</p>' : ''}${pende(st, numP(p)).map(x => `<p>${x[1]}.</p>`).join('')}<button class="btn" data-close>Chiudi</button>`);
const punti = (st, q) => foglio(`${nome(st, q)}: ${totale(st.conti[q])}`, `<ul class="so-conti">${st.conti[q].map(([x, n]) => `<li>${x} <b>${n}</b></li>`).join('')}</ul>${griglia(st.citta[q].map(x => cartaE(x.c, { x })).join(''))}<button class="btn" data-close>Chiudi</button>`);
const ascolta = (el, st) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.pg ? v.st : st, c = e.target.closest('[data-chi]'), p = e.target.closest('[data-pers]');
  if (c) s.finita ? punti(s, +c.dataset.chi) : dettagli(s, +c.dataset.chi); else if (p) personaggio(s, p.dataset.pers);
  else if (e.target.closest('[data-storia]')) foglio('Cosa è successo', `<div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`);
});
// una carta da scegliere e un tasto. manda(['c', carta])
const unaSola = (m, dice, testo, nota, disegna = c => [cosaE(c), nomeE(c), TIPI[tipoE(c)][2]]) => [m, `${spiega(nota)}<button class="btn big" id="ok" disabled>${testo}</button>`, (el, manda) => {
  const b = el.querySelector('#ok'); let s = null; tocchi(el, disegna, c => { s = c; b.disabled = !c; b.textContent = c ? dice(c) : testo; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['c', s]); };
}];
const vedeE = (l, si = () => true) => griglia(l.map(c => cartaE(c, { tasto: true, si: si(c) })).join(''));
// come si paga un edificio: se c'è un modo solo si paga e basta
const paga = (st, t, q, c, mio, via) => {
  const p = prezzo(st, q, c), l = modi(st, t, q, c), man = mio.m.filter(x => x !== c), manca = p - st.monete[q], m = (...x) => via(['costruisci', c, ...x]);
  if (!l.length) return T.vieta(`Servono ${soldi(p)}: ne hai ${st.monete[q]}`);
  const COME = {
    paga: ['paga', p ? `Paga ${soldi(p)}` : 'Gratis'], covo: ['covo', 'Paga anche con le carte'], nec: ['nec', 'Al posto di un tuo edificio'], imp: ['imp', 'Smonta l\'Impalcatura: gratis'], card: ['card', `Prendi ${manca === 1 ? 'la moneta che manca' : `le ${manca} monete che mancano`} da qualcuno`]
  }, fa = {
    paga: () => m('paga'), imp: () => m('imp'), nec: () => edificio(st, 'Quale butti giù?', [q], () => [''], x => `Al posto di «${nomeE(x.c)}»`, (_, i) => m('nec', i)),
    covo: () => scegli('Con quali carte paghi?', `<p>Ogni carta vale una moneta. Il resto lo metti in monete.</p>${mano(man, () => true)}`, Math.max(1, manca), p, s => s.length < Math.max(1, manca) ? `Almeno ${carte(Math.max(1, manca))}` : `${s.length} con le carte${p - s.length ? `, ${soldi(p - s.length)}` : ''}`, s => m('covo', s)),
    card: () => persone(st, 'Da chi le prendi?', altri(st, q).filter(k => st.monete[k] >= manca), k => scegli(`Cosa dai a ${nome(st, k)}?`, mano(man, () => true), manca, manca, s => s.length < manca ? `Scegli ${carte(manca)}` : 'Fai lo scambio e costruisci', s => m('card', s, k)), `Gli dai ${carte(manca)} in cambio.`)
  };
  l.length > 1 ? lista('Come lo paghi?', l.map(k => COME[k]), k => fa[k]()) : fa[l[0]]();
};
// [il titolo per chi risponde, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  scelta: ['Scegli chi sei', 'sceglie il personaggio', (st, t, mio) => {
    const l = mio.scelta, fuori = st.scartati.length ? `<p class="nota">Fuori da questo giro: <b>${T.elenco(st.scartati.map(p => minu(nomeP(p))))}</b></p>` : '', g4 = griglia(l.map(p => cartaP(p, { tasto: true, si: true })).join('')), descrivi = p => [cosaP(p), nomeP(p), COL(p)];
    if (!t.butta) return unaSola(fuori + g4, p => `Sarò ${minu(nomeP(p))}`, 'Scegli un personaggio', 'Sceglilo di nascosto. Tocca una carta per sapere <b>cosa fa</b>.', descrivi);
    return [g4, `${spiega('Tocca quello che <b>tieni</b>, poi quello che <b>scarti</b>.')}<button class="btn big" id="ok" disabled></button>`, (el, manda) => {
      const b = el.querySelector('#ok'), s = [], tasti = [...el.querySelectorAll('.tv-mano button')], dice = el.querySelector('.tv-spiega'), su = p => { tasti.forEach(x => { x.setAttribute('aria-pressed', x.dataset.c === s[0]); x.classList.toggle('butto', x.dataset.c === s[1]); }); b.disabled = s.length < 2; b.textContent = s.length > 1 ? `Sarò ${minu(nomeP(s[0]))}` : s.length ? 'E quale scarti?' : 'Quale tieni?'; if (p) dice.innerHTML = T.tavolo.dentro(cosaP(p), `${nomeP(p)}: ${p === s[0] ? 'lo tieni' : p === s[1] ? 'lo scarti' : 'niente'}`); };
      tasti.forEach(x => x.onclick = () => { const p = x.dataset.c; if (s.includes(p)) s.splice(s.indexOf(p), 1); else { if (s.length > 1) s.pop(); s.push(p); } T.tone(520, .05); su(p); }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['c', ...s]); }; su();
    }];
  }],
  teatro: ['Usi il Teatro?', 'può scambiare il personaggio', (st, t, mio, q) => [`<div class="so-io">${mio.p.map(scheda).join('')}</div>`, `${spiega('Puoi scambiarlo con quello di un altro, <b>alla cieca</b>.')}<button class="btn big" id="si">Scambia</button><button class="btn alt" data-x="no">No, resto così</button>`, (el, manda) => {
    const via = x => { T.closeSheet(); manda(x); }, con = p => persone(st, 'Con chi?', altri(st, q), k => via(['q', k, p])); el.querySelector('#si').onclick = () => mio.p.length > 1 ? lista('Quale dai?', mio.p.map(p => [p, corto(p)]), con) : con(mio.p[0]);
  }]],
  pesca: ['Quale tieni?', 'pesca', (st, t, mio) => unaSola(vedeE(mio.vede), c => `Tieni «${nomeE(c)}»`, 'Scegli una carta', 'Una la tieni, il resto va in fondo al mazzo.')],
  sette: ['Quale tieni?', 'cerca tra sette carte', (st, t, mio) => unaSola(vedeE(mio.vede), c => `Tieni «${nomeE(c)}»`, 'Scegli una carta', 'Una la tieni, le altre si rimescolano nel mazzo.')],
  spiata: ['Le sue carte', 'guarda delle carte', (st, t, mio) => [`<p class="nota">Ecco le carte di <b>${nome(st, t.su)}</b></p>${mio.vede.length ? griglia(mio.vede.map(c => cartaE(c, { classe: `is so${tipoE(c) === t.tipo ? ' trovata' : ''}` })).join('')) : '<p class="nota">Non ne aveva</p>'}`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>']],
  pescata: ['Quale prendi?', 'guarda le carte di un altro', (st, t, mio, q) => { const tu = turno(st), [a, , f] = unaSola(vedeE(mio.vede), c => `Tieni «${nomeE(c)}»`, 'Scegli una carta', ''); return [a, `${spiega(`Sono le carte di <b>${nome(st, t.su)}</b>. Quella che prendi puoi costruirla subito, in più delle altre.`)}<div class="duo2"><button class="btn alt" id="subito">Costruiscila</button><button class="btn big" id="ok" disabled>Tienila</button></div>`, (el, manda) => {
    f(el, manda); const s = () => (el.querySelector('.tv-mano [aria-pressed=true]') || { dataset: {} }).dataset.c; el.querySelector('#subito').onclick = () => { const c = s(); if (!c) return T.vieta('Prima scegli una carta'); const p = prezzo(st, q, c), no = !tu.preso ? 'Prima devi prendere monete o carte: per ora puoi solo tenerla' : vieta(st, q, c, 'pescatrice') || (st.monete[q] < p ? `Servono ${soldi(p)}: ne hai ${st.monete[q]}` : ''); no ? T.vieta(no) : manda(['c', c, 'paga']); };
  }]; }],
  ridai: ['Una carta a testa', 'ridà le carte', (st, t, mio) => unaSola(vedeE(mio.m), c => `Dai «${nomeE(c)}»`, 'Scegli una carta', `Adesso ne dai una ${T.ad(st.nomi[t.l[0]])} <b>${nome(st, t.l[0])}</b>.`)],
  pizzo: ['Il granchio ti minaccia!', 'deve decidere se pagare il granchio', (st, t, mio, q) => { const n = Math.floor(st.monete[q] / 2); return [`<div class="so-io">${scheda('granchio')}</div>`, `${spiega(`Se paghi la metà ti lascia stare. Se no può scoprire la minaccia: se era vera perdi <b>tutte le ${st.monete[q]} monete</b>.`)}<button class="btn big" data-x="si">${n ? `Pago ${soldi(n)}` : 'Pago, ma non ho niente'}</button><button class="btn alt" data-x="no">Non pago</button>`]; }],
  scopre: ['Non ti paga!', 'decide se scoprire la minaccia', (st, t, mio) => [`<div class="so-io">${scheda('granchio')}</div>`, `${spiega(`${nome(st, t.su)} non paga. La tua minaccia era <b>${mio.minaccia === t.n ? 'vera' : 'finta'}</b>${mio.minaccia === t.n ? `: se la scopri prendi tutte le sue monete, <b>${st.monete[t.su]}</b>` : ''}.`)}<button class="btn big" data-x="si">Scopri la minaccia</button><button class="btn alt" data-x="no">Lascia perdere</button>`]],
  sequestro: ['Il mandato era vero!', 'ha il mandato vero', (st, t) => [`<div class="tv-una so-una">${cartaE(t.c)}</div>`, `${spiega(`${nome(st, t.da)} ha appena pagato <b>${nomeE(t.c)}</b>. Puoi prenderlo tu, gratis: le monete tornano a chi ha pagato.`)}<button class="btn big" data-x="si">Lo prendo io</button><button class="btn alt" data-x="no">No, glielo lascio</button>`]],
  erede: ['A chi va la corona?', 'sceglie a chi va la corona', (st, t, mio, q) => [`<p class="nota">Il pinguino ha saltato il turno, ma la corona la dà lo stesso. Senza prendere niente.</p><div class="pp-lista">${altri(st, q).filter(k => k !== st.re).map(k => `<button class="btn alt" data-q="${k}"><span>${nome(st, k)}</span><em>${moneta(st.monete[k])}</em></button>`).join('')}</div>`, '', (el, manda) => el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => manda(['q', +b.dataset.q]))]],
  turno: [t => t.muto ? 'Sei sotto incantesimo!' : t.ripresa ? 'Adesso giochi tu' : 'Tocca a te!', '', (st, t, mio, q) => {
    const T0 = Object.hasOwn(TASTI, t.pg) && !t.muto ? TASTI[t.pg] : null, puo = c => !perche(st, t, q, c) && modi(st, t, q, c).length > 0, tasti = T0 ? T0(st, t, q, mio, () => {}) : [], n = ha(st, q, 'miniera') ? 3 : 2, k = ha(st, q, 'periscopio') ? 3 : 2;
    const mezzo = `<div class="so-io"><button class="so-sono" data-pers="${t.pg}">${fig(t.pg)}<span><b>${nomeP(t.pg)}</b>${PERS[t.pg][3]}</span></button>${t.muto ? '<p class="nota">Prendi monete o carte: il resto del turno lo fa la medusa</p>' : tasti.length ? `<div class="so-poteri">${tasti.map(([x, , f = 'potere'], i) => `<button class="btn alt${t.fatto[f] ? ' usato' : ''}" data-pot="${i}">${x}</button>`).join('')}</div>` : ''}</div>
      <button class="so-tasca" data-mia><span>${moneta(st.monete[q])}</span><div>${st.citta[q].map(mini).join('') || 'La tua città è vuota'}</div><b>${quanti(st, q)}/${st.cfg.meta}</b></button>${mano(mio.m, puo)}`;
    const basso = t.preso ? `${spiega('Tocca una carta per sapere <b>cosa fa</b>, o la tua città per usare le meraviglie.')}<div class="duo2 so-duo"><button class="btn big" id="ok" disabled>Costruisci</button><button class="btn alt" id="fine">Finisco il turno</button></div>` : `${spiega('Prima di tutto prendi <b>qualcosa</b>.')}<div class="duo2"><button class="btn big" id="pm">${n} monete</button><button class="btn big" id="pc">${ha(st, q, 'biblioteca') ? `Pesca ${k} carte` : `Una carta su ${k}`}</button></div>`;
    return [mezzo, basso, (el, manda) => {
      const nata = Date.now(), via = x => { T.closeSheet(); manda(x); }, b = el.querySelector('#ok'); let s = null;
      if (T0) T0(st, t, q, mio, via).forEach(([, fa, f = 'potere'], i) => { el.querySelector(`[data-pot="${i}"]`).onclick = () => t.fatto[f] ? T.vieta('In questo turno l\'hai già fatto') : fa(); });
      el.querySelector('[data-mia]').onclick = () => dettagli(st, q, !t.muto && t.pg !== 'medusa' && { t, mio, via });
      tocchi(el, c => [cosaE(c), nomeE(c), TIPI[tipoE(c)][2]], c => { s = c; if (b) { b.disabled = !c; b.innerHTML = c ? `Costruisci<small>${ricca(prezzo(st, q, c)).slice(3)}</small>` : 'Costruisci'; } });
      if (!t.preso) { ['pm', 'pc'].forEach((x, i) => { el.querySelector('#' + x).onclick = e => { e.target.disabled = true; e.target.dataset.fermo = 1; manda(['prendi', i ? 'carte' : 'monete']); }; }); return; }
      b.onclick = () => { const no = perche(st, t, q, s); no ? T.vieta(no) : paga(st, t, q, s, mio, via); };
      // il secondo di due tocchi veloci su «Prendi» non chiude il turno
      el.querySelector('#fine').onclick = e => { if (Date.now() - nata < 600) return; if (t.pg === 'medusa') return T.vieta('Prima nomina chi incanti'); if (t.pg === 'pinguino' && !t.fatto.corona) return T.vieta('Prima dai la corona a qualcuno'); e.target.disabled = true; e.target.dataset.fermo = 1; manda('fine'); };
    }];
  }]
};
const titolo = t => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](t) : COMPITI[t.f][0];
const classifica = st => `<ul class="so-gente so-fine">${tutti(st).sort((a, b) => totale(st.conti[b]) - totale(st.conti[a])).map((q, i) => `<li><button data-chi="${q}" class="${st.vince.includes(q) ? 'y' : ''}"><i class="so-chi">${i + 1}</i><span>${nome(st, q)}${st.re === q ? CORONA : ''}</span><em><b class="num">${totale(st.conti[q])}</b></em><div>${st.citta[q].map(mini).join('')}</div></button></li>`).join('')}</ul>`;
g.scena = (st, j, capo) => {
  const t = st.ora, mia = t && (st.cfg.tel ? t.chi.includes(j) : true), mio = st.mio || { m: [], p: [] }, k = st.tocca, chi = k === undefined ? '' : nome(st, k), q = j === null ? k : j;
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el, st); if (f) f(el, manda, nuovo); };
  if (st.fase === 'fine') { const [a, b, f] = T.tavolo.vinta(st, `<p class="nota">${st.pari ? 'A pari punti vince chi aveva il numero più alto. ' : ''}Tocca un nome per vedere i conti</p>${classifica(st)}`, capo); return [a, b, (el, manda, nuovo) => { f(el, manda, nuovo); ascolta(el, st); }]; }
  const scelgono = t.f === 'scelta', sotto = `${st.num ? ultimo(st) : ''}<div data-vivo>${gente(st)}</div>`;
  if (st.fase === 'copri') return [`${scelgono ? '' : fila(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p><p>${t.f === 'turno' ? t.ripresa ? `Gioca come ${minu(nomeP(t.pg))}` : `È ${minu(nomeP(t.pg))}` : titolo(t)}</p></div>${sotto}`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', m()];
  if (mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, q); return [`${riga(true, titolo(t), j === null ? chi : st.num ? `numero ${st.num}` : `giro ${st.giro}`)}${scelgono ? '' : fila(st)}${mezzo}${sotto}`, basso, m(mount)]; }
  const io = mio.p.length ? `<p class="nota">Tu sei <b>${T.elenco(mio.p.map(p => minu(nomeP(p))))}</b></p>` : '';
  return [`${riga(false, t.f === 'turno' ? `${chi} è ${minu(nomeP(t.pg))}` : `${chi} ${COMPITI[t.f][1]}`, st.num ? `numero ${st.num}` : `giro ${st.giro}`)}${scelgono ? '' : fila(st)}${ultimo(st)}<div data-vivo>${gente(st)}</div>${io}${mano(mio.m)}`, spiega('Tocca una carta, un personaggio o una persona per sapere <b>cosa fa</b>.'), m(el => tocchi(el, c => [cosaE(c), nomeE(c), TIPI[tipoE(c)][2]]))];
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(), pg = Object.keys(PERS).filter(p => e[p] || !DI[numP(p)].some(x => e[x]) && DI[numP(p)][0] === p && numP(p) < 9), mera = (MAZZI[mazzoOra()] || ['', '', '', ''])[3].split(' ').filter(Boolean);
  return `<ol><li>Ognuno sceglie <b>di nascosto</b> un personaggio. Comincia chi ha la corona, poi si passa.</li>
    <li>Si chiamano i <b>numeri in ordine</b>, dall'1 in su. Chi ha quel personaggio si scopre e gioca il turno.</li>
    <li>Nel turno prendi <b>2 monete</b>, oppure <b>una carta</b> scelta tra 2. Poi puoi costruire <b>un edificio</b> pagando il suo costo, e usare il potere del personaggio quando vuoi.</li>
    <li>Quando una città arriva a <b>7 edifici</b> (8 in due e in tre) si finisce il giro e si contano i punti: <b>vince la città che vale di più</b>.</li></ol>
    <h4>I punti</h4><ul class="so-cosa"><li>Quanto <b>costano</b> i tuoi edifici</li><li><b>3 punti</b> se hai tutti e cinque i tipi</li><li><b>4 punti</b> a chi finisce la città per primo, <b>2</b> agli altri che la finiscono</li><li>Quello che dicono le tue <b>meraviglie</b></li></ul>
    <h4>I personaggi</h4><div class="pp-ruoli">${pg.map(scheda).join('')}</div>
    <h4>Gli edifici</h4><p>${Object.values(TIPI).map(x => `<b class="so-t" style="--c:var(--${x[2]})"></b>${x[1][0].toUpperCase()}${x[1].slice(1)}`).join(' · ')}</p>
    <h4>Le meraviglie</h4><p>${mera.length ? 'In questa partita ci sono queste, una copia sola.' : 'Ce ne sono 30: a ogni partita ne escono 14 a caso.'}</p><div class="tv-guida pp-g">${(mera.length ? mera : MERA).map(x => `<div>${cartaE(x)}<p><strong>${EDIF[x][0]}</strong>${cosaE(x)}</p></div>`).join('')}</div>
    <h4>Da sapere</h4><ol><li>Non puoi avere <b>due edifici uguali</b>, e ne costruisci <b>uno a turno</b>.</li><li>Chi salta il turno <b>non si scopre</b>. Se era il numero 4, a fine giro prende lo stesso la corona.</li><li>Una città <b>finita</b> non si tocca più.</li><li><b>In due e in tre</b> avete due personaggi a testa: giocate due volte a giro, con le stesse monete e la stessa città.</li><li>A pari punti vince chi aveva il numero più alto.</li></ol>`;
} });
T.scena.gioco(g);
}
