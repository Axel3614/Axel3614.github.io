{
// Asini volanti: quello che fanno le carte delle cinque espansioni (0.65.0; le carte in data/asini-esp.js). Si aggancia al motore di asini.js:
// OP i passi, R le risposte, PUO quando una mossa si può giocare, USA e POSSO quando si può usare una carta della stalla. Il resto (chi protegge cosa, il giro) è là.
const { OP, R, POSSO, PUO, USA, carta, cod, posti, altri, alcuno, via, dove, asini, cose, guai, miei, mieiAsini, colpibili, coccolabili, cacciabili, rompibili, prendibili, spaccabili, comodiAltrui, scambiabili, entrabile, puo, prende, salvo, zebra, ha, lui, nome, dice, niente, poi, chiedi, conta, pesca, scarta, togli, inMano, prime, passi, entra, esce, sposta, tipo, unici, scartati, possibile, invita, oro, eAsino, finestra, quanteCarte } = T.asini;
const vivi = st => posti(st).filter(j => !via(st, j)), conCarte = (st, l) => l.filter(j => st.segreto.mani[j].length), dalMazzo = (st, id) => { const S = st.segreto, c = S.mazzo.includes(id); S.mazzo = S.mazzo.filter(x => x !== id); return c; };
const piccoliAltrui = (st, k, io) => prendibili(st, k, undefined, io).filter(id => carta(id).p === 'piccolo'), rinascibili = (st, k, io, t) => scartati(st, t).filter(id => id !== io && entrabile(st, k, id));
const presta = (st, k, io) => altri(st, k).filter(x => entrabile(st, x, io) && prendibili(st, k, x, io).length);   // l'asino cantastorie: da chi può andare
// da ogni stalla quello che si può mettere in comune
const comuni = (st, k, io) => vivi(st).flatMap(j => j === k || !salvo(st, j, io) ? mieiAsini(st, j) : []), stalle = (st, l) => new Set(l.map(id => dove(st, id))).size;

// una cosa o l'altra: [cosa c'è scritto sul tasto, i passi, quando si può]
const BIVI = {
  capitano: [['Prendi un asinello', [['prendiPiccolo', 1]], (st, k, io) => piccoliAltrui(st, k, io).length], ['Un somaro dagli scarti', [['rinasce', 'somaro']], (st, k, io) => rinascibili(st, k, io, 'somaro').length]],
  baro: [['Scarta tutto e pesca tre', [['manoNuova', 3]]], ['Scambia la mano', [['chi', 'tutti'], ['cambio']], (st, k) => altri(st, k).length]],
  corsaro: [['Prendi una comodità', [['prendiComodo', 1]], (st, k) => prende(st, k) && comodiAltrui(st, k).length], ['Dai via un tuo guaio', [['riciclo', 1]], (st, k) => guai(st, k).length && altri(st, k).length]],
  lupomare: [['Gli altri scartano', [['altriScartano']], (st, k) => alcuno(st, k, j => st.quante[j])], ['Pesca una carta', [['pesca', 1]]]],
  lampada: [['Via una tua e una loro', [['rinuncia', 1, ['toglie', 1]]], (st, k, io) => miei(st, k).length && rompibili(st, k, io).length], ['Una carta dagli scarti', [['rinasce', 'roba']], (st, k, io) => rinascibili(st, k, io, 'roba').length]],
  metal: [['Pesca tre, scarta una', [['pesca', 3], ['scarta', 1]]], ['Riprendi dagli scarti', [['riprendi', '*', 1, 1]], (st, k, io) => st.scarti.some(x => x !== io)]],
  mappa: [['Scarta tre e gioca ancora', [['scarta', 3], ['ancora']], (st, k) => st.quante[k] > 2], ['Scambia un asino', [['chi', 'scambio'], ['scambio']], (st, k) => scambiabili(st, k).length]],
  parlantina: [['Guarda tutte le mani', [['vediMani']]], ['Fatti dare una carta', [['regali']]]],
  pala: [['Uno nella stalla', [['rinasce']], (st, k, io) => rinascibili(st, k, io, 'asino').length], ['Due in mano', [['riprendi', 'asino', 2, 1]], st => st.scarti.some(eAsino)]],
  sirena: [['Pesca due carte', [['pesca', 2]]], ['Metti un somaro', [['ospite']], (st, k) => st.segreto.mani[k].some(id => tipo(id, 'somaro') && puo(st, k, id))]],
  elastico: [['Togli un tuo guaio', [['viaGuaio']], (st, k) => guai(st, k).length], ['Torna in mano', [['tornaMano']], (st, k, io) => st.scarti.includes(io)]]
};
const strade = (st, k, io) => BIVI[cod(io)].flatMap(([, , f], i) => !f || f(st, k, io) ? [i] : []);

Object.assign(POSSO, {
  asinello: st => st.recinto.length > 0, viaGuaio: (st, k) => guai(st, k).length > 0, daMano: (st, k) => alcuno(st, k, j => st.quante[j]), rinasce: (st, k, io, t = 'asino') => rinascibili(st, k, io, t).length > 0,
  prendiCarta: (st, k, io) => prende(st, k) && (prendibili(st, k, undefined, io).length > 0 || alcuno(st, k, j => cose(st, j).length))
});
Object.assign(USA, {
  lui: (st, k, id, m, dopo) => st.stalle[k].includes(id) && possibile(st, k, id, dopo), rinunciaAsino: (st, k, id, m, n, dopo) => mieiAsini(st, k).length > 0 && possibile(st, k, id, dopo),
  bardo: (st, k, id) => presta(st, k, id).length > 0, saltaPesca: st => !st.noPesca && st.recinto.length > 0, stivali: (st, k) => !st.noPesca && POSSO.daMano(st, k), consegna: st => st.recinto.length > 0, zombi: (st, k, id, m) => m.some(x => eAsino(x))
});
const spacca = (st, k) => spaccabili(st, k).length > 0, caccia = (st, k, id) => cacciabili(st, k, id).length > 0;
Object.assign(PUO, {
  ariete: spacca, beccata: spacca, soffio: caccia, catena: caccia, bandiera: (st, k, id) => st.quante[k] > 2 && prendibili(st, k, undefined, id).length > 0, bando: (st, k, id) => st.quante[k] > 1 && alcuno(st, k, j => mieiAsini(st, j).length && !salvo(st, j, id)), cambioguardia: (st, k) => mieiAsini(st, k).length > 0,
  piume: st => posti(st).some(j => cose(st, j).length), coccole: (st, k, id) => st.recinto.length > 0 && alcuno(st, k, j => coccolabili(st, k, j, id).length), occhio: (st, k, id) => miei(st, k).length > 0 && rompibili(st, k, id).length > 0, incomune: (st, k, id) => stalle(st, comuni(st, k, id)) > 1, quattro: (st, k) => mieiAsini(st, k).length > 3,
  lampada: (st, k, id) => strade(st, k, id).length > 0, pala: (st, k, id) => strade(st, k, id).length > 0, mappa: (st, k) => st.quante[k] > 3 || scambiabili(st, k).length > 0, parlantina: (st, k) => alcuno(st, k, j => st.quante[j]), colpo: (st, k) => st.quante[k] > 2 && st.recinto.length > 0,
  scontrino: (st, k) => miei(st, k).some(id => alcuno(st, k, j => entrabile(st, j, id))), sfortuna: (st, k, id) => miei(st, k).length > 0 && scartati(st, 'comodo').length > 0
});

Object.assign(OP, {
  // con che cosa si paga, e quello che si usa all'inizio del turno
  lui: (st, k, io, [q, ...x]) => poi(st, ['togli', k, io, 'v'], [q, k, io, ...x]),
  rinunciaAsino: (st, k, io, min, dopo) => { if (mieiAsini(st, k).length && possibile(st, k, io, dopo)) return chiedi(st, { t: 'asini', chi: [k], min, d: io, testo: 'Quale tuo asino mandi via?', verbo: 'Manda via', r: 'rinuncia', a: [io, dopo] }); },
  saltaPesca: (st, k) => { st.noPesca = true; poi(st, ['asinello', k, null]); },
  stivali: (st, k, io) => { const l = conCarte(st, altri(st, k)); if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, sempre: 1, d: io, testo: 'Dalla mano di chi peschi?', r: 'stivali', a: [io] }); },
  consegna: (st, k) => { st.pa = 0; poi(st, ['asinello', k, null]); },
  zuccherini: (st, k) => { st.passo = 'fine'; poi(st, ['pesca', k, null, 3]); },
  zombi: (st, k, io) => { const l = st.segreto.mani[k].filter(eAsino); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, sempre: 1, d: io, testo: 'Quale asino scarti?', verbo: 'Scarta', r: 'zombi', a: [io] }, l); },
  bardo: (st, k, io) => { const l = presta(st, k, io); if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, sempre: 1, d: io, testo: 'Da chi va a cantare?', r: 'bardo', a: [io] }); },
  prendiDa: (st, k, io, x) => { const l = prendibili(st, k, x, io).filter(id => id !== io); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'E quale asino prendi?', verbo: 'Prendi', r: 'prendi', a: [null] }); },
  // tutti insieme
  tuttiPescano: st => { vivi(st).forEach(j => pesca(st, j, 1)); dice(st, 'Tutti pescano *una carta*'); },
  tuttiVuoti: st => { vivi(st).forEach(j => scarta(st, j, [...st.segreto.mani[j]])); dice(st, 'Tutti scartano *tutta la mano*'); },
  tuttiCarta: (st, k, io) => chiedi(st, { t: 'mie', io: [k, io], chi: vivi(st).filter(j => colpibili(st, j, k, io).length), testo: 'Quale tua carta mandi via?', verbo: 'Manda via', r: 'via' }),
  altriScartano: (st, k) => chiedi(st, { t: 'mano', chi: conCarte(st, altri(st, k)), testo: 'Quale carta scarti?', verbo: 'Scarta', r: 'scarta' }),
  viaAsino: (st, k, io, l) => { l = l.filter(j => !via(st, j) && mieiAsini(st, j).length); if (l.length) return chiedi(st, { t: 'asini', chi: l, testo: 'Quale tuo asino mandi via?', verbo: 'Manda via', r: 'via' }); },
  girotondo: st => chiedi(st, { t: 'mano', chi: conCarte(st, vivi(st)), testo: 'Quale carta passi al prossimo?', verbo: 'Passa', r: 'girotondo' }),
  regali: (st, k) => chiedi(st, { t: 'mano', chi: conCarte(st, altri(st, k)), testo: `Quale carta dai ${T.ad(st.nomi[k])} ${st.nomi[k]}?`, verbo: 'Dai', r: 'regala', a: [k] }),
  regala: (st, k, io, x) => { if (st.segreto.mani[k].length) return chiedi(st, { t: 'mano', chi: [k], testo: `Quale carta dai ${T.ad(st.nomi[x])} ${st.nomi[x]}?`, verbo: 'Dai', r: 'regala', a: [x] }); },
  principessa: (st, k, io) => { const l = altri(st, k); if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, max: l.length, sempre: 1, d: io, testo: 'Chi pesca insieme a te?', r: 'principessa' }); },
  guerra: (st, k, io) => { const l = [...new Set(cacciabili(st, k, io).map(id => dove(st, id)))]; if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, max: l.length, sempre: 1, d: io, testo: 'A chi fai la guerra?', r: 'guerra', a: [io] }); },
  cacciaDa: (st, k, io, x, min) => { const l = cacciabili(st, k, io).filter(id => dove(st, id) === x); if (l.length && !via(st, k)) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: `Quale asino cacci ${T.ad(st.nomi[x])} ${st.nomi[x]}?`, verbo: 'Caccia', r: 'caccia' }); },
  ninna: (st, k) => { if (st.x !== null) { st.dormono = [...st.dormono || [], st.x]; dice(st, `${lui(st, st.x)} salterà *il prossimo turno*`); } },
  razzo: (st, k) => { if (st.x !== null) { st.razzo = [...st.razzo || [], st.x]; dice(st, `${lui(st, st.x)}: al prossimo turno *niente inizio e niente pesca*`); } },
  // cacciare e mandare via
  altrettante: (st, k, io, min) => { const l = miei(st, k), n = Math.min(l.length, rompibili(st, k, io).length); if (n) return chiedi(st, { t: 'roba', chi: [k], l, min, max: n, sempre: 1, d: io, testo: 'Quali tue carte mandi via?', verbo: 'Manda via', r: 'altrettante', a: [io] }); },
  bando: (st, k, io) => { const n = Math.min(2, st.segreto.mani[k].length); if (n) return chiedi(st, { t: 'mano', chi: [k], max: n, sempre: 1, testo: 'Quante carte scarti? Una o due', verbo: 'Scarta', r: 'bando', a: [io] }); },
  bandoA: (st, k, io, n) => { const l = altri(st, k).filter(j => mieiAsini(st, j).length && !salvo(st, j, io)); n = Math.min(n, l.length); if (n) return chiedi(st, { t: 'chi', chi: [k], l, min: n, max: n, testo: n > 1 ? 'Quali due mandano via un asino?' : 'Chi manda via un asino?', r: 'bandoA', a: [io] }); },
  catena: (st, k, io) => { const l = cacciabili(st, k, io); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale asino cacci?', verbo: 'Caccia', r: 'catena', a: [io] }); },
  finimondo: (st, k, io, q) => { dice(st, `${lui(st, k)} manda via *tutti i suoi asini*`); poi(st, ...mieiAsini(st, k).map(id => ['togli', k, id, 'v']), ['unoPerStalla', k, io], ['porta', k, io, q]); },
  unoPerStalla: (st, k, io) => { const l = cacciabili(st, k, io), n = stalle(st, l); if (n) return chiedi(st, { t: 'roba', chi: [k], l, min: n, max: n, uno: 1, testo: n > 1 ? 'Un asino da ogni stalla' : 'Quale asino cacci?', verbo: 'Caccia', r: 'caccia' }); },
  porta: (st, k, io, q) => { const S = st.segreto, id = S.mazzo.find(x => cod(x) === q); if (!id || !entrabile(st, k, id)) return niente(st, io, `${carta(q).n} non è nel mazzo`); dalMazzo(st, id); S.mazzo = T.shuffle(S.mazzo); dice(st, `Dal mazzo arriva ${nome(id)}`); entra(st, k, id); },
  quattro: (st, k, io) => { const l = mieiAsini(st, k), n = Math.min(4, l.length); if (n) return chiedi(st, { t: 'asini', chi: [k], min: n, max: n, testo: 'Quali quattro mandi via?', verbo: 'Manda via', r: 'quattro', a: [io] }); },
  coccole: (st, k, io) => { const x = st.x; if (x === null) return; const l = coccolabili(st, k, x, io), n = Math.min(3, l.length, st.recinto.length); if (n) return chiedi(st, { t: 'roba', chi: [k], l, max: n, sempre: 1, testo: 'Chi torna asinello?', verbo: 'Coccola', r: 'coccole', a: [x] }); },
  incomune: (st, k, io) => { const l = comuni(st, k, io), n = stalle(st, l); if (n > 1) return chiedi(st, { t: 'roba', chi: [k], l, min: n, max: n, uno: 1, testo: 'Un asino da ogni stalla', verbo: 'Mescola', r: 'incomune' }); },
  // comodità, guai, scambi
  viaGuaio: (st, k) => { const l = guai(st, k); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale guaio togli?', verbo: 'Togli', r: 'via' }); },
  riciclo: (st, k, io, min = 0) => { const l = guai(st, k); if (l.length && altri(st, k).length) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: 'Quale guaio dai via?', verbo: 'Dai via', r: 'trasloco' }); },
  prendiPiccolo: (st, k, io, min = 0) => { const l = piccoliAltrui(st, k, io); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: 'Quale asinello prendi?', verbo: 'Prendi', r: 'prendi', a: [io] }); },
  prendiCarta: (st, k, io) => { const l = [...prendibili(st, k, undefined, io), ...prende(st, k) ? altri(st, k).flatMap(j => cose(st, j)) : []]; if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale carta prendi?', verbo: 'Prendi', r: 'prendi', a: [io] }); },
  baratto: (st, k, io) => { const l = cose(st, k); if (l.length && altri(st, k).length) return chiedi(st, { t: 'roba', chi: [k], l, min: 0, d: io, testo: 'Cosa dai via?', verbo: 'Dai via', r: 'baratto', a: [io] }); },
  barattoA: (st, k, io, id) => chiedi(st, { t: 'chi', chi: [k], l: altri(st, k), d: id, testo: 'A chi la dai?', r: 'barattoA', a: [io, id] }),
  prendiCosa: (st, k, io, x, dato) => { const l = prende(st, k) ? cose(st, x).filter(id => id !== dato) : []; if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'E cosa prendi?', verbo: 'Prendi', r: 'prendi', a: [io] }); },
  scontrino: (st, k, io) => { const l = miei(st, k).filter(id => alcuno(st, k, j => entrabile(st, j, id))); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale tua carta regali?', verbo: 'Regala', r: 'scontrino' }); },
  scontrinoA: (st, k, io, id) => chiedi(st, { t: 'chi', chi: [k], l: altri(st, k).filter(j => entrabile(st, j, id)), d: id, testo: 'A chi la regali?', r: 'scontrinoA', a: [id] }),
  brindisi: (st, k) => { const n = st.segreto.mani[k].length; if (n) return chiedi(st, { t: 'mano', chi: [k], min: 0, max: n, sempre: 1, testo: 'Quali carte cambi?', verbo: 'Cambia', r: 'brindisi' }); },
  manoNuova: (st, k, io, n) => { scarta(st, k, [...st.segreto.mani[k]]); pesca(st, k, n); dice(st, `${lui(st, k)} ha *una mano nuova*`); },
  // il mazzo
  cima: (st, k, io, n, tieni) => { const l = prime(st, n); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: tieni, max: tieni, sempre: 1, testo: tieni > 1 ? `Quali ${tieni} carte tieni?` : 'Quale carta tieni?', verbo: 'Tieni', r: 'cima' }, [...l]); },
  ordina: (st, k, io, n) => { const l = prime(st, n); if (l.length > 1) return chiedi(st, { t: 'coperte', chi: [k], min: 0, max: l.length, esatto: 1, sempre: 1, ordine: 1, d: io, testo: 'In che ordine escono?', verbo: 'Rimetti', r: 'ordina' }, [...l]); },
  daMazzo: (st, k, io, t, n) => { const S = st.segreto, l = unici(S.mazzo.filter(id => tipo(id, t) && entrabile(st, k, id))); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, max: Math.min(n, l.length), sempre: 1, d: io, testo: n > 1 ? `Fino a ${n} asini per la tua stalla` : 'Quale comodità metti nella stalla?', verbo: 'Prendi', r: 'daMazzo' }, l); },
  giocaMossa: (st, k, io) => { conta(st); const l = unici(st.segreto.mazzo.filter(id => carta(id).t === 'mossa' && puo(st, k, id))); if (!l.length) return niente(st, io, 'nel mazzo non c\'è una mossa da giocare'); return chiedi(st, { t: 'coperte', chi: [k], min: 0, sempre: 1, d: io, testo: 'Quale mossa giochi subito?', verbo: 'Gioca', r: 'giocaMossa' }, l); },
  lancia: (st, k, io, id) => { if (!togli(st, k, id)) return; dice(st, `${lui(st, k)} gioca ${nome(id)}`); if (ha(st, k, 'tappi')) return poi(st, ['arriva', k, id, null]); st.gioco = { k, id, su: null, pila: [] }; return finestra(st); },
  clandestino: (st, k, io) => chiedi(st, { t: 'sino', chi: [k], d: io, testo: 'Peschi una carta e la fai vedere?', verbo: 'Pesca', r: 'clandestino' }),
  stormo: (st, k) => { if (mieiAsini(st, k).length) return chiedi(st, { t: 'asini', chi: [k], testo: 'Stormo di oche: chi finisce nel mazzo?', verbo: 'Nel mazzo', r: 'stormo' }); },
  rimetti: (st, k) => { if (st.segreto.mani[k].length) return chiedi(st, { t: 'mano', chi: [k], testo: 'Quale carta rimetti nel mazzo?', verbo: 'Rimetti', r: 'rimetti' }); },
  babbo: (st, k) => { const l = prime(st, 2); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], sempre: 1, testo: 'Quale carta tieni? L\'altra la regali', verbo: 'Tieni', r: 'babbo' }, [...l]); },
  regalo: (st, k) => { const l = altri(st, k); if (l.length && st.segreto.regalo) return chiedi(st, { t: 'chi', chi: [k], l, testo: 'A chi regali l\'altra?', r: 'regalo' }); },
  // una cosa o l'altra
  bivio: (st, k, io, min) => { conta(st); const l = strade(st, k, io); if (l.length) return chiedi(st, { t: 'bivio', chi: [k], l, voci: BIVI[cod(io)].map(x => x[0]), min, d: io, testo: `${carta(io).n}: cosa fai?`, r: 'bivio', a: [io] }); },
  tornaMano: (st, k, io) => R.riprendi(st, k, [io]),
  vediMani: (st, k) => { const l = altri(st, k).flatMap(j => st.segreto.mani[j]); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, max: 0, sempre: 1, testo: 'Le mani degli altri', verbo: 'Ho visto', r: 'visto' }, l); },
  // il colpo da maestro: la mossa appena giocata si può rifare
  maestro: (st, k, id) => { conta(st); if (st.stalle[k].some(x => cod(x) === 'maestro') && puo(st, k, id)) return chiedi(st, { t: 'sino', chi: [k], d: id, testo: 'Butti il «Colpo da maestro» e la rigiochi?', verbo: 'Sì, di nuovo', r: 'maestro', a: [id] }); }
});

Object.assign(R, {
  soccorso: (st, k, r, { a }) => { if (!r.length) return poi(st, ['togli', k, ...a]); R.scarta(st, k, r); dice(st, `${nome(a[0])} *resta*: ${lui(st, k)} scarta due carte`); },
  retino: (st, x, [v], { a: [j, id, come, gia, chi] }) => { const q = st.segreto.mani[x].find(z => cod(z) === 'retino'), si = v === 'si' && q; if (si) scarta(st, x, [q]); poi(st, ['togli', j, id, come, gia, chi, si ? x : null]); },
  canna: (st, x, [v], { a: [k, io, id, cuore, gia] }) => { const q = st.segreto.mani[x].find(z => cod(z) === 'canna'); if (v !== 'si' || !q) return poi(st, ['ruba', k, io, id, cuore, gia]); scarta(st, x, [q]); if (dove(st, id) !== x) sposta(st, id, x); st.suono = 'si'; dice(st, `${lui(st, x)} pesca ${nome(id)} con *la canna*`); },
  stivali: (st, k, [x], { a: [io] }) => { if (x === undefined) return invita(st, io); st.noPesca = true; poi(st, ['pescaDa', k, null, x]); },
  zombi: (st, k, r, { a: [io] }) => { if (!r.length) return invita(st, io); R.scarta(st, k, r); st.passo = 'fine'; poi(st, ['rinasce', k, io]); },
  bardo: (st, k, [x], { a: [io] }) => { if (x === undefined) return invita(st, io); sposta(st, io, x); dice(st, `${nome(io)} va a cantare da ${lui(st, x)}`); poi(st, ['prendiDa', k, io, x], ['pesca', k, null, 1]); },
  girotondo: (st, k, [id]) => { const x = T.dopo(st, k); if (togli(st, k, id)) inMano(st, x, id); dice(st, 'Ognuno passa *una carta* al prossimo'); },
  regala: (st, k, [id], { a: [x] }) => { if (togli(st, k, id)) { inMano(st, x, id); dice(st, `${lui(st, k)} dà una carta a ${lui(st, x)}`); } },
  principessa: (st, k, r) => { if (!r.length) return; r.forEach(x => pesca(st, x, 1)); poi(st, ['pesca', k, null, r.length]); },
  guerra: (st, k, r, { a: [io] }) => poi(st, ...r.map(x => ['cacciaDa', k, io, x, 1]), ...r.map(x => ['cacciaDa', x, io, k, 0])),
  altrettante: (st, k, r, { a: [io] }) => { if (r.length) poi(st, ...r.map(id => ['togli', k, id, 'v']), ['toglie', k, io, r.length]); },
  bando: (st, k, r, { a: [io] }) => { R.scarta(st, k, r); poi(st, ['bandoA', k, io, r.length]); },
  bandoA: (st, k, r, { a: [io] }) => poi(st, ['viaAsino', k, io, r]),
  catena: (st, k, [id], { a: [io] }) => { const j = dove(st, id); poi(st, ['caccia', j, io, 0]); R.caccia(st, k, [id]); },
  quattro: (st, k, r, { a: [io] }) => poi(st, ...r.map(id => ['togli', k, id, 'v']), ['daMazzo', k, io, 'asino', 4]),
  // le coccole non fanno scattare niente: né di chi va via né di chi arriva
  coccole: (st, k, r, { a: [x] }) => { r.forEach(id => { st.stalle[x] = st.stalle[x].filter(y => y !== id); delete st.presi[id]; st.scarti.push(id); st.stalle[x].push(st.recinto.splice(T.rnd(st.recinto.length), 1)[0]); }); st.suono = 'boom'; dice(st, `${r.length > 1 ? `*${r.length}* asini` : '*Un* asino'} di ${lui(st, x)} ${r.length > 1 ? 'tornano asinelli' : 'torna asinello'}`); },
  incomune: (st, k, r) => {
    const da = r.map(id => dove(st, id)); let a = da;
    for (let i = 0; i < 40; i++) { const l = T.shuffle([...da]); if (r.every((id, q) => l[q] === da[q] || entrabile(st, l[q], id))) { a = l; break; } }
    r.forEach((id, i) => { if (a[i] !== da[i]) sposta(st, id, a[i]); }); st.suono = 'boom'; dice(st, 'Gli asini si *mescolano* tra le stalle');
  },
  baratto: (st, k, [id], { a: [io] }) => { if (id) poi(st, ['barattoA', k, io, id]); },
  barattoA: (st, k, [x], { a: [io, id] }) => { sposta(st, id, x); dice(st, `${lui(st, k)} dà ${nome(id)} a ${lui(st, x)}`); poi(st, ['prendiCosa', k, io, x, id]); },
  scontrino: (st, k, [id]) => poi(st, ['scontrinoA', k, null, id]),
  scontrinoA: (st, k, [x], { a: [id] }) => { dice(st, `${lui(st, k)} regala ${nome(id)} a ${lui(st, x)}`); poi(st, ['pescaDa', k, null, x]); sposta(st, id, x); },
  brindisi: (st, k, r) => { if (r.length) { R.scarta(st, k, r); poi(st, ['pesca', k, null, r.length]); } },
  cima: (st, k, r) => { const l = [...st.segreto.l]; l.forEach(id => { if (!dalMazzo(st, id)) return; r.includes(id) ? inMano(st, k, id) : st.scarti.push(id); }); dice(st, `${lui(st, k)} tiene ${quanteCarte(r.length)} dal mazzo`); },
  ordina: (st, k, r) => { if (!r.length) return; const l = r.filter(id => dalMazzo(st, id)); st.segreto.mazzo.push(...l.reverse()); dice(st, `${lui(st, k)} riordina *le prime carte* del mazzo`); },
  daMazzo: (st, k, r) => { const l = r.filter(id => dalMazzo(st, id)); st.segreto.mazzo = T.shuffle(st.segreto.mazzo); l.forEach(id => { dice(st, `Dal mazzo arriva ${nome(id)}`); entra(st, k, id); }); },
  giocaMossa: (st, k, [id]) => { const c = id && dalMazzo(st, id); st.segreto.mazzo = T.shuffle(st.segreto.mazzo); if (c) { inMano(st, k, id); poi(st, ['lancia', k, null, id]); } },
  clandestino: (st, k, [x]) => { if (x !== 'si' || !pesca(st, k, 1)) return; const id = st.segreto.mani[k].at(-1); dice(st, `${lui(st, k)} pesca ${nome(id)}`); if (tipo(id, 'roba') && entrabile(st, k, id) && togli(st, k, id)) entra(st, k, id); },
  stormo: (st, k, [id]) => { const S = st.segreto; esce(st, k, id); if (carta(id).p === 'piccolo') st.recinto.push(id); else S.mazzo = T.shuffle([...S.mazzo, id]); dice(st, `${nome(id)} finisce ${carta(id).p === 'piccolo' ? 'nel recinto' : 'nel mazzo'}`); },
  rimetti: (st, k, [id]) => { const S = st.segreto; if (togli(st, k, id)) { S.mazzo = T.shuffle([...S.mazzo, id]); dice(st, `${lui(st, k)} rimette una carta *nel mazzo*`); } },
  babbo: (st, k, [id]) => { const S = st.segreto; S.regalo = S.l.find(x => x !== id) || null; if (dalMazzo(st, id)) inMano(st, k, id); poi(st, ['regalo', k, null]); },
  regalo: (st, k, [x]) => { const S = st.segreto; if (dalMazzo(st, S.regalo)) { inMano(st, x, S.regalo); dice(st, `${lui(st, k)} regala una carta a ${lui(st, x)}`); } S.regalo = null; },
  bivio: (st, k, [i], { a: [io] }) => { if (i === undefined) return; poi(st, ...BIVI[cod(io)][i][1].map(([q, ...a]) => [q, k, io, ...a])); },
  visto: () => {},
  maestro: (st, k, [x], { a: [id] }) => { const m = st.stalle[k].find(y => cod(y) === 'maestro'); if (x !== 'si' || !m) return; dice(st, `${lui(st, k)} gioca *di nuovo* ${nome(id)}`); poi(st, ['togli', k, m, 'v'], ...passi(k, id), ['maestro', k, id]); }
});
}
