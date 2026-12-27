{
// L'isola dei guai (0.77.0): naufraghi che si fanno una zattera, e un guaio a ogni giro. La meccanica è quella della scatola dei dinosauri sfortunati, con
// l'espansione per 5 e 6 (docs/espansioni.md, punto 7); ambientazione, nomi, testi e disegni nostri.
// Motore come in Ladri di gemme: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora, chi: i posti che
// devono rispondere; ins: tutti insieme), RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Una carta è «tipo.copia».
const { TIPI, NAUFRAGHI, GUAI, VULCANI, CARTE, FORTUNA, ESPANSIONI } = T.data.isola;
const { turno: riga, spiega, tocchi } = T.tavolo;
const tipo = c => c.split('.')[0], val = c => CARTE[tipo(c)][1], numero = c => val(c) !== null, effetto = c => numero(c) && !!CARTE[tipo(c)][2], nomeC = c => CARTE[tipo(c)][0].replace(/\u00AD/g, '');
const genere = x => (GUAI[tipo(x)] || ['', 'f'])[1], nomeG = x => (GUAI[tipo(x)] || FORTUNA[tipo(x)])[0];

const g = {
  id: 'isola', aiuti: 'Le carte che puoi giocare brillano', min: 2, max: 6, name: 'L\'isola dei guai', color: 'sky', meta: 'Da 2 a 6 · carte coperte e sfortuna',
  icon: T.icon('<path d="M46 12h8v50h-8zM58 16l28 40H58zM42 22v34H16z"/><rect x="10" y="64" width="80" height="14" rx="7"/><path d="M4 86q12-8 23 0t23 0 23 0 23 0v8H4z" opacity=".55"/>'),
  cosa: 'scelgono la carta dal loro telefono'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['isola:zattera', 'Classico', 'come nella scatola', []], ['isola:arcobaleno', 'Con tutto', 'giorni fortunati e acciacchi', ['fortuna', 'acciacchi']]],
  img: k => `<em>${T.fig('isola', k === 'fortuna' ? 'arcobaleno' : 'acciacco')}</em>`
});
g.auto = { meta: [[0, 50]] };
g.righe = c => ESP.riga() + T.segAuto('Quanto è lontana la salvezza?', 'meta', [[30, '30: veloce'], [50, '50: lunga']], c.meta);
g.leggi = () => ({ meta: +(T.segv('meta') ?? -1), tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è e quanto fa
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const andato = (st, q) => (st.via || []).includes(q), vivi = st => st.nomi.map((_, q) => q).filter(q => !st.fuori.includes(q));
const tratto = (st, q) => { const [, piu, meno] = NAUFRAGHI[st.pers[q]], t = genere(st.guaio); return t === piu ? 1 : t === meno ? -1 : 0; };
const inGioco = (st, id) => st.giocate.filter(c => c && tipo(c) === id).length, vale = (st, c) => tipo(c) === 'machete' || !inGioco(st, 'machete');
const doppio = st => inGioco(st, 'stella') && vale(st, 'stella') ? 2 : 1, capovolto = st => ((vale(st, 'altalena') ? inGioco(st, 'altalena') : 0) + st.sotto) % 2 > 0;
// da cosa è fatto il punteggio di uno: [perché, quanto]
const pezzi = (st, q) => { const c = st.giocate[q], t = tratto(st, q); return [[c ? nomeC(c) : 'Niente carta', c ? val(c) : 0], [t && `contro ${TIPI[genere(st.guaio)][2]}`, t], ['effetti', st.mod[q]], ['+2 e −2', st.due[q] * 2 * doppio(st)], ['acciaccato', st.male[q] ? -1 : 0]].filter((x, i) => !i || x[1]); };
const punteggi = st => {
  const l = vivi(st), v = st.nomi.map((_, q) => l.includes(q) ? pezzi(st, q).reduce((s, x) => s + x[1], 0) : null), su = Math.max(...l.map(q => v[q])), giu = Math.min(...l.map(q => v[q]));
  return capovolto(st) ? v.map(x => x === null ? x : x === su ? giu : x === giu ? su : x) : v;
};
// fuori con tre guai uguali o tre tutti diversi; in due con quattro uguali o due per tipo. Il vulcano vale come manca
const perso = (l, duo) => { const v = l.filter(x => genere(x) === 'v').length, c = ['n', 'b', 'u'].map(t => l.filter(x => genere(x) === t).length); return Math.max(...c) + v >= (duo ? 4 : 3) || c.reduce((s, x) => s + Math.max(0, (duo ? 2 : 1) - x), 0) <= v; };

// ---- il mazzo e il diario
const dillo = (st, t) => { st.diario[st.diario.length - 1].push(t); };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const una = st => { const S = st.segreto; if (!S.mazzo.length) { S.mazzo = T.shuffle(S.scarti); S.scarti = []; } return S.mazzo.pop(); };
const riempi = (st, q, n) => { const m = st.segreto.mani[q]; for (let c; m.length < n && (c = una(st));) m.push(c); };
const butta = (st, q, l) => l.forEach(c => { if (leva(st.segreto.mani[q], c)) st.segreto.scarti.push(c); });
const inFondo = (st, t) => { st.segreto.guai.unshift(st.guaio); st.esito.via = true; dillo(st, t); };
const subito = (st, q) => st.segreto.mani[q].filter(c => ['vento', 'buccia', 'sottosopra'].includes(tipo(c)));
const scampi = (st, q) => st.segreto.mani[q].filter(c => tipo(c) === 'salvagente' || tipo(c) === 'bottiglia' && vivi(st).length > 1);

// ---- le cose da fare
const PUBBLICHE = ['bersaglio', 'coppia', 'delfino'];   // qui non si vedono carte in mano: col telefono solo non serve passarlo coperto
const chiedi = (st, t) => {
  if (!t.chi.length) return false;
  st.ora = t; st.tocca = st.cfg.tel && (t.ins || t.chi.length > 1) ? undefined : t.chi[0]; if (PUBBLICHE.includes(t.f)) st.ha = null;
  st.fase = !st.cfg.tel && !PUBBLICHE.includes(t.f) && st.ha !== st.tocca ? 'copri' : t.f; return true;
};
const aspetta = (st, f) => { Object.assign(st, { ora: { f }, fase: f, tocca: undefined, ha: null }); return true; };
const EFF = {
  sasso: (st, q) => st.segreto.mani[q].some(numero) && st.coda.unshift({ f: 'somma', id: 'sasso', chi: [q] }),
  frullato: (st, q) => st.segreto.mani[q].some(effetto) && st.coda.unshift({ f: 'somma', id: 'frullato', chi: [q] }),
  canna: (st, q) => { const l = vivi(st).filter(x => x !== q && st.segreto.mani[x].length); if (l.length) st.coda.unshift(l.length > 1 ? { f: 'bersaglio', id: 'canna', chi: [q], l } : { f: 'rubare', chi: [q], su: l[0] }); },
  pianta: (st, q) => { const l = vivi(st).filter(x => x !== q && st.giocate[x]); if (l.length > 1) st.coda.unshift({ f: 'coppia', chi: [q], l }); },
  liana: (st, q) => { const v = vivi(st), i = v.indexOf(q), l = [...new Set([v[(i + 1) % v.length], v[(i - 1 + v.length) % v.length]])].filter(x => x !== q && st.giocate[x]); if (l.length) st.coda.unshift({ f: 'bersaglio', id: 'liana', chi: [q], l, no: 1 }); },
  falo: (st, q) => st.segreto.mani[q].length && st.coda.unshift({ f: 'falo', chi: [q] }),
  binocolo: (st, q) => { st.segreto.due = [una(st), una(st)].filter(Boolean); if (st.segreto.due.length) st.coda.unshift({ f: 'binocolo', chi: [q] }); },
  arco: (st, q) => { const l = vivi(st).filter(x => x !== q); if (l.length) st.coda.unshift({ f: 'bersaglio', id: 'arco', chi: [q], l }); },
  cannone: (st, q) => { const m = st.segreto.mani[q]; if (m.length) dillo(st, `${lui(st, q)} spara il *Cannone* e butta tutta la mano`); butta(st, q, m.slice()); },
  machete: st => dillo(st, '*Machete*: gli altri effetti non valgono'), stella: st => st.fatte.filter(c => tipo(c) === 'stella').length < 2 && dillo(st, '*Stella marina*: +2 e −2 valgono doppio'), altalena: st => dillo(st, '*Altalena*: il più alto e il più basso si scambiano')
};
const domanda = (st, t) => chiedi(st, t);
const FA = {
  giro: st => {
    const S = st.segreto; S.scarti.push(...st.giocate.filter(Boolean)); st.giro++;
    vivi(st).forEach(q => riempi(st, q, 5 + (st.extra[q] || 0)));
    const zeri = () => st.nomi.map(() => 0);
    Object.assign(st, { guaio: S.guai.pop(), giocate: st.nomi.map(() => null), mod: zeri(), due: zeri(), extra: zeri(), sotto: 0, fatte: [], spari: null, esito: null, ha: null });
    st.diario.push([]); if (st.diario.length > 6) st.diario.shift(); dillo(st, `${genere(st.guaio) === 'f' ? 'Che fortuna' : 'Arriva un guaio'}: *${nomeG(st.guaio)}*`);
    vivi(st).forEach(q => { for (let i = 0; i < 20 && !S.mani[q].some(numero); i++) { if (!i) dillo(st, `${lui(st, q)} non ha numeri e cambia tutte le carte`); butta(st, q, S.mani[q].slice()); riempi(st, q, 5); } });
    S.scelte = {}; st.coda.push({ f: 'scegli', ins: 1, chi: vivi(st).filter(q => S.mani[q].some(numero)) });
  },
  scegli: (st, t) => {
    if (chiedi(st, t)) return true;
    Object.entries(st.segreto.scelte).forEach(([q, c]) => { st.giocate[q] = c; }); st.segreto.scelte = {}; st.suono = 'si'; st.ha = null; st.coda.unshift({ f: 'effetti' }, { f: 'subito', ins: 1 }, { f: 'conti' });
  },
  // dal numero più basso; a pari numero prima chi è più indietro. La carta fa quello che dice per chi ce l'ha davanti in quel momento
  effetti: st => {
    const q = vivi(st).filter(x => st.giocate[x] && effetto(st.giocate[x]) && vale(st, st.giocate[x]) && !st.fatte.includes(st.giocate[x])).sort((a, b) => val(st.giocate[a]) - val(st.giocate[b]) || st.punti[a] - st.punti[b])[0];
    if (q === undefined) return; const c = st.giocate[q]; st.fatte.push(c); st.coda.unshift({ f: 'effetti' }); EFF[tipo(c)](st, q);
  },
  somma: domanda, bersaglio: domanda, rubare: domanda, coppia: domanda, falo: domanda, binocolo: domanda, istante: domanda, scampo: domanda, cambia: domanda, delfino: domanda,
  // col telefono solo resta in mezzo al tavolo: chi vuole giocarne una tocca il suo nome
  subito: (st, t) => { if (!st.cfg.tel) return aspetta(st, 'subito'); t.chi = t.chi || vivi(st).filter(q => subito(st, q).length); return chiedi(st, t); },
  conti: st => {
    const v = punteggi(st), l = vivi(st), alto = Math.max(...l.map(q => v[q])), basso = Math.min(...l.map(q => v[q])), f = genere(st.guaio) === 'f' && tipo(st.guaio); st.esito = { v, su: {}, giu: null, piu: {} }; st.ha = null;
    const avanza = (q, x) => { x = Math.max(0, x); st.punti[q] += x; st.esito.su[q] = x; if (x) st.male[q] = false; };
    st.coda.push({ f: 'chiudi' }, { f: 'riepilogo' });
    if (alto === basso && l.length > 1) { st.esito.pari = true; if (f) { st.esito.via = true; dillo(st, '*Tutti pari*: non succede niente'); } else inFondo(st, '*Tutti pari*: niente punti, e il guaio se ne va'); return; }
    const primi = l.filter(q => v[q] === alto), resto = l.filter(q => v[q] < alto), secondo = Math.max(...resto.map(q => v[q])), secondi = st.nomi.length > 4 && primi.length === 1 && secondo > basso ? resto.filter(q => v[q] === secondo) : [];   // in 5 e 6 avanzano i due più alti
    (f === 'arcobaleno' ? l : [...primi, ...secondi]).forEach(q => avanza(q, v[q] * (f === 'nave' && v[q] === alto ? 2 : 1)));
    dillo(st, T.elenco(Object.keys(st.esito.su).map((q, i) => `${lui(st, q)} ${i ? '' : 'avanza '}di ${st.esito.su[q]}`)));
    const ultimi = l.filter(q => v[q] === basso);
    if (f) { st.esito.via = true; if (f === 'forziere') ultimi.forEach(q => { st.extra[q] = 2; dillo(st, `${lui(st, q)} pescherà due carte in più`); }); if (f === 'delfino') st.coda.unshift({ f: 'delfino', chi: ultimi.filter(q => st.guai[q].length) }); }
    else st.coda.unshift(ultimi.length > 1 ? { f: 'spareggio', ins: 1, tra: ultimi } : { f: 'tocca', q: ultimi[0] });
  },
  spareggio: (st, t) => {
    const S = st.segreto;
    if (!t.chi) {
      const senza = t.tra.filter(q => !S.mani[q].some(numero)); dillo(st, `Pari in fondo tra ${T.elenco(t.tra.map(q => lui(st, q)))}: *spareggio*`);
      if (senza.length > 1) return inFondo(st, 'Troppi senza carte numero: il guaio se ne va');
      if (senza.length) { dillo(st, `${lui(st, senza[0])} non ha carte numero`); st.coda.unshift({ f: 'prende', q: senza[0] }); return; }
      t.chi = t.tra.slice(); S.scelte = {};
    }
    if (chiedi(st, t)) return true;
    st.spari = { ...S.scelte }; S.scelte = {}; S.scarti.push(...Object.values(st.spari)); st.ha = null; dillo(st, t.tra.map(q => `${lui(st, q)} ${val(st.spari[q])}`).join(', '));
    const basso = Math.min(...t.tra.map(q => val(st.spari[q]))), l = t.tra.filter(q => val(st.spari[q]) === basso); st.coda.unshift(l.length > 1 ? { f: 'spareggio', ins: 1, tra: l } : { f: 'prende', q: l[0] });
  },
  tocca: (st, { q }) => { st.coda.unshift(scampi(st, q).length ? { f: 'scampo', chi: [q] } : { f: 'prende', q }); },
  prende: (st, { q }) => {
    st.guai[q].push(st.guaio); st.esito.giu = q; st.male[q] = !!st.cfg.acciacchi; st.suono = 'no'; dillo(st, `Il guaio va ${alui(st, q)}`);
    if (perso(st.guai[q], st.duo)) { butta(st, q, st.segreto.mani[q].slice()); st.fuori.push(q); st.suono = 'boom'; dillo(st, `Troppi guai: ${lui(st, q)} è *fuori*`); } else if (st.segreto.mani[q].length) st.coda.unshift({ f: 'cambia', chi: [q] });
  },
  chiudi: st => {
    if (!st.esito.pari) vivi(st).forEach(q => { st.punti[q] += st.guai[q].length; st.esito.piu[q] = st.guai[q].length; });
    const l = vivi(st), vince = l.filter(q => st.punti[q] >= st.cfg.meta); if (vince.length || l.length < 2) T.tavolo.finita(st, vince.length ? vince : l);
  },
  riepilogo: st => aspetta(st, 'riepilogo')
};
const persona = (t, x) => Array.isArray(x) && x[0] === 'q' && t.l.includes(x[1]) ? x[1] : undefined, carta = (l, x) => Array.isArray(x) && x[0] === 'c' && l.includes(x[1]) ? x[1] : undefined;
const scegli = (st, t, q, x) => { const c = carta(st.segreto.mani[q].filter(numero), x); if (!c) return; leva(st.segreto.mani[q], c); st.segreto.scelte[q] = c; return true; };
const istante = (st, t, q, x) => {
  const [che, c, su] = Array.isArray(x) ? x : [], id = c && subito(st, q).includes(c) && tipo(c); if (che !== 'i' || !id || id !== 'sottosopra' && !vivi(st).includes(su)) return;
  butta(st, q, [c]); st.suono = 'tic'; if (id === 'sottosopra') { st.sotto++; dillo(st, `${lui(st, q)} mette tutto *Sottosopra*`); } else { st.due[su] += id === 'vento' ? 1 : -1; dillo(st, `${lui(st, q)}: *${id === 'vento' ? '+' : '−'}${2 * doppio(st)}* ${alui(st, su)}`); }
  return true;
};
const RISP = {
  scegli, spareggio: scegli,
  somma: (st, t, q, x) => { if (x === 'no') return true; const c = carta(st.segreto.mani[q].filter(t.id === 'sasso' ? numero : effetto), x); if (!c) return; butta(st, q, [c]); st.mod[q] += val(c); dillo(st, `${lui(st, q)} aggiunge *${val(c)}* col suo ${nomeC(t.id)}`); return true; },
  bersaglio: (st, t, q, x) => {
    if (x === 'no' && t.no) return true; const su = persona(t, x); if (su === undefined) return;
    if (t.id === 'canna') st.coda.unshift({ f: 'rubare', chi: [q], su }); else if (t.id === 'arco') { st.mod[su] -= 2; dillo(st, `${lui(st, q)} colpisce ${lui(st, su)}: *−2*`); }
    else { const y = st.giocate[q]; st.giocate[q] = st.giocate[su]; st.giocate[su] = y; dillo(st, `${lui(st, q)} scambia la carta con ${lui(st, su)}`); }
    return true;
  },
  rubare: (st, t, q, x) => { const m = st.segreto.mani[t.su], c = carta(m, x); if (!c) return; leva(m, c); st.segreto.mani[q].push(c); dillo(st, `${lui(st, q)} prende una carta ${alui(st, t.su)}`); return true; },
  coppia: (st, t, q, x) => { if (x === 'no') return true; const [che, a, b] = Array.isArray(x) ? x : []; if (che !== 'd' || a === b || !t.l.includes(a) || !t.l.includes(b)) return; const y = st.giocate[a]; st.giocate[a] = st.giocate[b]; st.giocate[b] = y; dillo(st, `${lui(st, q)} scambia le carte di ${lui(st, a)} e ${lui(st, b)}`); return true; },
  falo: (st, t, q, x) => { const l = Array.isArray(x) && x[0] === 'l' && Array.isArray(x[1]) ? [...new Set(x[1])] : null; if (!l || l.length > 3 || l.some(c => !st.segreto.mani[q].includes(c))) return; butta(st, q, l); if (l.length) dillo(st, `${lui(st, q)} brucia ${l.length > 1 ? `${l.length} carte` : 'una carta'}`); return true; },
  binocolo: (st, t, q, x) => { const S = st.segreto, c = carta(S.due, x); if (!c) return; leva(S.due, c); S.mani[q].push(c); S.scarti.push(...S.due); S.due = []; dillo(st, `${lui(st, q)} pesca col *Cannocchiale*`); return true; },
  subito: (st, t, q, x) => { if (x === 'no') return true; if (!istante(st, t, q, x)) return; t.chi = vivi(st).filter(y => subito(st, y).length); return 'resta'; },   // cambia il conto: possono rispondere di nuovo tutti
  istante: (st, t, q, x) => x === 'no' || istante(st, t, q, x),
  scampo: (st, t, q, x) => {
    if (x === 'no') { st.coda.unshift({ f: 'prende', q }); return true; } const [che, c, su] = Array.isArray(x) ? x : []; if (che !== 'i' || !scampi(st, q).includes(c)) return;
    if (tipo(c) === 'bottiglia') { if (su === q || !vivi(st).includes(su)) return; dillo(st, `${lui(st, q)} manda il guaio ${alui(st, su)}`); st.coda.unshift({ f: 'tocca', q: su }); } else inFondo(st, `${lui(st, q)} ha il *Salvagente*: il guaio se ne va`);
    butta(st, q, [c]); return true;
  },
  cambia: (st, t, q, x) => { if (x === 'no') return true; const c = carta(st.segreto.mani[q], x); if (!c) return; butta(st, q, [c]); return true; },
  delfino: (st, t, q, x) => { const c = carta(st.guai[q], x); if (!c) return; leva(st.guai[q], c); st.segreto.guai.unshift(c); dillo(st, `${lui(st, q)} butta via *${nomeG(c)}*`); return true; }
};
const no = () => 'no', prima = st => (t, q) => ['c', T.pick(st.segreto.mani[q].filter(numero))];
const PIGRO = {
  scegli: (st, t, q) => prima(st)(t, q), spareggio: (st, t, q) => prima(st)(t, q), somma: no, bersaglio: (st, t) => t.no ? 'no' : ['q', T.pick(t.l)], rubare: (st, t) => ['c', st.segreto.mani[t.su][0]], coppia: no, falo: () => ['l', []],
  binocolo: st => ['c', st.segreto.due[0]], subito: no, istante: no, scampo: no, cambia: no, delfino: (st, t, q) => ['c', st.guai[q][0]]
};
const risponde = (st, t, q, x) => { const y = RISP[t.f](st, t, q, x); if (!y) return false; if (y !== 'resta') t.chi = t.chi.filter(z => z !== q); return true; };
const avanti = st => {
  st.ora = null; st.tocca = undefined;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conta(st); if (!ferma || !st.ora) continue;
    const o = st.ora, via = (o.chi || []).filter(q => andato(st, q)); if (!via.length) return true;
    st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); st.coda.unshift(o);
  }
  return true;
};
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, duo = n === 2, tanti = n > 4, zeri = () => nomi.map(() => 0), S = { mani: nomi.map(() => []), scarti: [], scelte: {}, due: [] };
  // in due si tolgono i numeri 1, 2 e 3; in 5 e 6 si aggiungono le carte dell'espansione
  S.mazzo = T.shuffle(Object.entries(CARTE).filter(([, c]) => !duo || !(c[1] > 0 && c[1] < 4)).flatMap(([id, c]) => Array.from({ length: c[3] + (tanti ? c[4] : 0) }, (_, i) => `${id}.${i}`)));
  const di = t => Object.keys(GUAI).filter(x => GUAI[x][1] === t);
  S.guai = T.shuffle([...['n', 'b', 'u'].flatMap(t => [...di(t).map(x => x + '.0'), ...(tanti ? T.shuffle(di(t)).slice(0, 4).map(x => x + '.1') : [])]), ...Array.from({ length: VULCANI[0] + (tanti ? VULCANI[1] : 0) }, (_, i) => 'vulcano.' + i), ...(cfg.fortuna ? Object.keys(FORTUNA).map(x => x + '.0') : [])]);
  const st = { cfg: { ...cfg, meta: cfg.meta > 0 ? cfg.meta : 50 }, nomi, duo, pers: T.shuffle(Object.keys(NAUFRAGHI)).slice(0, n), punti: zeri(), guai: nomi.map(() => []), fuori: [], male: nomi.map(() => false), extra: zeri(), giocate: nomi.map(() => null), giro: 0, diario: [], coda: [], ora: null, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : zeri(), segreto: S };
  avanti(st); return st;
};
const ORDINE = c => numero(c) ? 20 - val(c) : 30 + Object.keys(CARTE).indexOf(tipo(c)), ordina = l => l.slice().sort((a, b) => ORDINE(a) - ORDINE(b) || a.localeCompare(b));
g.privato = (st, j) => {
  const q = j === null ? st.tocca : j, S = st.segreto, t = st.ora; if (q === undefined) return { m: [] };
  return { m: ordina(S.mani[q]), ho: S.scelte[q] || null, vede: t && t.chi && t.chi.includes(q) ? t.f === 'rubare' ? ordina(S.mani[t.su]) : t.f === 'binocolo' ? S.due : [] : [] };
};
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.ha = st.tocca; st.fase = t.f; return true; }
  if (x === 'salta') {
    if (j !== -1) return; if (!t.chi) return avanti(st);
    (st.cfg.tel ? t.chi.slice() : [t.chi[0]]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); st.coda.unshift(t); return avanti(st);
  }
  if (st.fase === 'copri') return;
  if (!t.chi) {
    if (t.f === 'riepilogo') return x === 'avanti' && (j === null || capo) ? avanti(st) : undefined;
    if (x === 'conta') return avanti(st);
    if (!Array.isArray(x) || x[0] !== 'io' || !vivi(st).includes(x[1])) return;
    st.coda.unshift({ f: 'istante', chi: [x[1]] }, t); return avanti(st);
  }
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return;
  st.coda.unshift(t); avanti(st); return t.ins && st.cfg.tel && st.ora === t ? 'resta' : true;
};
g.prova = { tipo, val, numero, effetto, vivi, punteggi, pezzi, perso, genere, subito, scampi, avanti, PIGRO, FA, EFF };

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const colore = c => numero(c) ? effetto(c) ? 'lemon' : 'sky' : 'coral', meno = x => String(x).replace('-', '−'), piu = x => (x > 0 ? '+' : '') + meno(x);
const cartaH = (c, o = {}) => { const s = numero(c) ? val(c) : { vento: '+2', buccia: '−2' }[tipo(c)]; return T.tavolo.carta(CARTE[tipo(c)][0], `${s === undefined ? '' : `<s class="is-v">${s}</s>`}${T.fig('isola', tipo(c))}`, colore(c), { c, classe: 'is', ...o }); };
const cosaFa = c => { const t = CARTE[tipo(c)][2]; return t ? `${t}.` : `Vale <b>${val(c)}</b>, e basta.`; };
const griglia = h => `<div class="tv-mano is-mano">${h}</div>`;
const mano = (m, si = () => false) => m.length ? griglia(m.map(c => cartaH(c, { tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte da giocare</p>';
const miniG = x => `<i style="--c:var(--${TIPI[genere(x)][1]})">${T.fig('isola', tipo(x))}</i>`;
const cartaG = (x, tasto) => T.tavolo.carta(nomeG(x), T.fig('isola', tipo(x)), TIPI[genere(x)][1], { c: x, tasto, si: tasto, classe: 'is' });
const guaioH = (st, q) => { const x = st.guaio, t = genere(x), f = t === 'f', mio = q === undefined ? 0 : tratto(st, q) - (st.male[q] ? 1 : 0); return `<div class="is-guaio" style="--c:var(--${TIPI[t][1]})"><i>${T.fig('isola', tipo(x))}</i><div><small>${TIPI[t][0]}</small><b>${nomeG(x)}</b><p>${f ? FORTUNA[tipo(x)][1] : 'Se lo prende chi fa <b>di meno</b>'}</p>${mio ? `<p>Tu fai <b>${Math.abs(mio)} in ${mio > 0 ? 'più' : 'meno'}</b></p>` : ''}</div></div>`; };
const gente = st => `<ul class="is-gente">${st.nomi.map((x, q) => { const via = st.fuori.includes(q), t = via ? 0 : tratto(st, q) - (st.male[q] ? 1 : 0); return `<li><button data-chi="${q}" class="${via ? 'x' : ''}${st.tocca === q ? ' y' : ''}" style="--p:${Math.min(100, st.punti[q] / st.cfg.meta * 100)}%"><i class="is-chi">${T.fig('isola', st.pers[q])}${t ? `<s class="${t < 0 ? 'giu' : ''}">${piu(t)}</s>` : ''}</i><span>${T.esc(x)}</span><b class="num">${st.punti[q]}</b><em>${st.guai[q].map(miniG).join('') || (via ? 'fuori' : '')}</em></button></li>`; }).join('')}</ul>`;
const tavola = (st, si = []) => {
  const l = st.nomi.map((_, q) => q).filter(q => st.giocate[q]), v = st.esito ? st.esito.v : punteggi(st), n = l.map(q => v[q]), su = Math.max(...n), giu = Math.min(...n), e = st.esito;
  return `<div class="is-tav${l.length > 4 ? ' tanti' : ''}" style="--n:${l.length > 4 ? 3 : l.length}">${l.map(q => { const s = e ? e.su[q] !== undefined ? 'su' : e.giu === q ? 'giu' : '' : su === giu ? '' : v[q] === su ? 'su' : v[q] === giu ? 'giu' : ''; return `<button class="${s}${si.length && !si.includes(q) ? ' no' : ''}" ${si.includes(q) ? `data-q="${q}" aria-pressed="false"` : `data-conto="${q}"`}>${cartaH(st.giocate[q])}<span>${nome(st, q)}</span><b>${meno(v[q])}</b></button>`; }).join('')}</div>`;
};
const frase = l => l.map(x => `${T.detto(x.replace(/^[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]\*?$/.test(x) ? '' : '.'}`).join(' ');
const ultimo = (st, n = 2) => { const l = st.diario[st.diario.length - 1] || []; return l.length ? `<button class="pp-ultimo" data-storia>${frase(l.slice(-n))}</button>` : ''; };
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.closeSheet(); fn(+b.dataset.k); }));
const lista = (st, l, attr, nota) => `<div class="pp-lista">${l.map(q => `<button class="btn alt" data-${attr}="${q}"${attr === 'q' ? ' aria-pressed="false"' : ''}><span>${nome(st, q)}</span><em>${nota(q)}</em></button>`).join('')}</div>`;
const adesso = st => { const v = punteggi(st); return q => `ha <b>${meno(v[q])}</b>`; };
const forza = p => { const [, a, b] = NAUFRAGHI[p]; return `Fa <b>1 in più</b> contro ${TIPI[a][2]}${b ? `, <b>1 in meno</b> contro ${TIPI[b][2]}` : ''}.`; };
const dettagli = (st, q) => T.sheet(`<h3>${nome(st, q)}</h3><div class="pp-scheda"><i>${T.fig('isola', st.pers[q])}</i><div><small>${st.punti[q]} su ${st.cfg.meta}</small><b>${NAUFRAGHI[st.pers[q]][0]}</b><p>${forza(st.pers[q])}</p></div></div>${st.male[q] ? '<p>È <b>acciaccato</b>: fa 1 in meno finché non avanza coi suoi punti.</p>' : ''}
  ${st.guai[q].length ? `<h4>I suoi guai</h4><div class="tv-mano is-mano">${st.guai[q].map(x => cartaG(x)).join('')}</div>` : '<p>Per ora <b>nessun guaio</b>.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[q]);
// manda: solo col telefono in mezzo al tavolo, a carte scoperte: da qui si gioca una carta
const conto = (st, q, manda) => { const v = st.esito ? st.esito.v : punteggi(st); T.sheet(`<h3>${nome(st, q)}: ${meno(v[q])}</h3><div class="tv-una is-una">${cartaH(st.giocate[q])}</div><p>${cosaFa(st.giocate[q])}</p><ul class="res">${pezzi(st, q).map(([x, n], i) => `<li>${x} <b>${i ? piu(n) : n}</b></li>`).join('')}</ul>${capovolto(st) ? '<p><b>Tutto sottosopra</b>: il più alto e il più basso si scambiano i punti.</p>' : ''}${manda ? `<button class="btn big" data-io>${nome(st, q)} gioca una carta</button>` : ''}<button class="btn${manda ? ' alt' : ''}" data-close>Chiudi</button>`, st.nomi[q], s => { if (manda) s.querySelector('[data-io]').onclick = () => { T.closeSheet(); manda(['io', q]); }; }); };
const ascolta = (el, st, manda) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.pers ? v.st : st, c = e.target.closest('[data-chi]'), d = e.target.closest('[data-conto]');
  if (c) dettagli(s, +c.dataset.chi); else if (d) conto(s, +d.dataset.conto, manda);
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
});
// una carta da scegliere fra quelle buone. no: il tasto per non farlo; manda: come si manda (se no la carta e basta)
const unaSola = (m, si, testo, dice, no, invia) => [mano(m, si), `${spiega(testo)}<button class="btn big" id="ok"${no ? '' : ' disabled'}>${no || 'Scegli una carta'}</button>`, (el, manda) => {
  const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }, usa = c => invia ? invia(c, via) : via(['c', c]); let s = null;
  tocchi(el, c => [`${cosaFa(c)}${si(c) ? '' : ` <b>${numero(c) ? 'Adesso no.' : ['salvagente', 'bottiglia'].includes(tipo(c)) ? 'Si gioca quando il guaio tocca a te.' : 'Si gioca dopo, a carte scoperte.'}</b>`}`, nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.disabled = !s && !no; b.textContent = s ? `${dice} «${nomeC(s)}»` : no || 'Scegli una carta'; }, usa);
  b.onclick = () => s ? usa(s) : via('no');
}];
const giocaSubito = (st, mio) => unaSola(mio.m.filter(c => ['vento', 'buccia', 'sottosopra'].includes(tipo(c))), () => true, 'Adesso si giocano solo <b>+2</b>, <b>−2</b> e <b>Sottosopra</b>.', 'Gioca', 'No, niente', (c, via) => tipo(c) === 'sottosopra' ? via(['i', c]) : foglio(`${tipo(c) === 'vento' ? '+' : '−'}${2 * doppio(st)} a chi?`, lista(st, vivi(st), 'k', adesso(st)), q => via(['i', c, q])));
// si toccano fino a max cose: fn(quelle toccate) dice il tasto
const piuDiUna = (sel, max, fn) => (el, manda) => {
  const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll(sel)], su = () => { tasti.forEach((x, i) => x.setAttribute('aria-pressed', l.includes(i))); const [t, x] = fn(l); b.textContent = t; b.disabled = !x; };
  tasti.forEach((x, i) => x.onclick = () => { if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === max) l.shift(); l.push(i); } T.tone(520, .05); su(); });
  b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(fn(l)[1]); }; su();
};
const BERSAGLI = { canna: ['A chi guardi le carte?', 'Poi gliene prendi <b>una</b>', 'Guarda le carte di'], liana: ['Scambi la tua carta?', 'Tocca quella di chi ti sta <b>accanto</b>: la prendi, e gli dai la tua', 'Scambia con'], arco: ['Chi colpisci?', 'Tocca una carta: fa <b>2 in meno</b>', 'Colpisci'] };
// [il titolo per chi risponde, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  scegli: ['Scegli una carta', '', (st, t, mio) => unaSola(mio.m, numero, 'Si gioca <b>coperta</b>, tutti insieme. Il numero più alto avanza.', 'Gioca')],
  spareggio: ['Spareggio!', '', (st, t, mio) => unaSola(mio.m, numero, 'Un\'altra carta numero, <b>senza effetti</b>. Chi fa di meno si prende il guaio.', 'Gioca')],
  somma: ['Vuoi più punti?', 'può aggiungere una carta', (st, t, mio) => unaSola(mio.m.filter(t.id === 'sasso' ? numero : effetto), () => true, `${CARTE[t.id][2]}.`, 'Butta', 'No, le tengo')],
  // arco e liana si puntano sulle carte in tavola; la canna guarda le mani, e serve sapere quante carte hanno
  bersaglio: [t => BERSAGLI[t.id][0], 'sceglie una persona', (st, t) => { const l = t.l.slice().sort((a, b) => a - b); return [`${t.id === 'canna' ? '' : tavola(st, l)}<p class="nota">${BERSAGLI[t.id][1]}</p>${t.id === 'canna' ? lista(st, l, 'q', q => `<b class="tv-q">${st.quante[q]}</b>`) : ''}`,
    '<button class="btn big" id="ok"></button>', piuDiUna('[data-q]', 1, s => s.length ? [`${BERSAGLI[t.id][2]} ${st.nomi[l[s[0]]]}`, ['q', l[s[0]]]] : t.no ? ['No, tengo la mia', 'no'] : ['Scegli una persona', null])]; }],
  rubare: ['Quale prendi?', 'guarda le carte di un altro', (st, t, mio) => { const [a, b, f] = unaSola(mio.vede, () => true, `Sono le carte di <b>${nome(st, t.su)}</b>. Una la prendi tu.`, 'Prendi'); return [a, b, f]; }],
  coppia: ['Scambi le carte di due?', 'può scambiare due carte', (st, t) => { const l = t.l.slice().sort((a, b) => a - b); return [`${tavola(st, l)}<p class="nota">Tocca <b>due carte</b></p>`, '<button class="btn big" id="ok"></button>', piuDiUna('[data-q]', 2, s => s.length === 2 ? ['Scambia', ['d', l[s[0]], l[s[1]]]] : s.length ? ['Toccane un\'altra', null] : ['No, lascio stare', 'no'])]; }],
  falo: ['Bruci qualche carta?', 'può bruciare delle carte', (st, t, mio) => [mano(mio.m, () => true), `${spiega('Butta <b>fino a tre</b> carte che non ti piacciono: a fine giro ne peschi altre.')}<button class="btn big" id="ok"></button>`, piuDiUna('.tv-mano button', 3, l => [l.length ? `Brucia ${l.length > 1 ? `${l.length} carte` : 'una carta'}` : 'No, le tengo', ['l', l.map(i => mio.m[i])]])]],
  binocolo: ['Quale prendi?', 'guarda le carte del mazzo', (st, t, mio) => unaSola(mio.vede, () => true, 'Una la prendi <b>tu</b>, l\'altra si butta.', 'Prendi')],
  subito: ['Cambi i punti?', '', (st, t, mio) => { const [a, b, f] = giocaSubito(st, mio); return [tavola(st) + a, b, f]; }],
  istante: ['Cambi i punti?', 'gioca una carta', (st, t, mio) => { const [a, b, f] = giocaSubito(st, mio); return [tavola(st) + a, b, f]; }],
  scampo: ['Il guaio tocca a te!', 'sta per prendersi il guaio', (st, t, mio) => { const [a, b, f] = unaSola(mio.m.filter(c => ['salvagente', 'bottiglia'].includes(tipo(c))), () => true, 'Hai una carta per <b>salvarti</b>: la usi?', 'Usa', 'No, me lo prendo', (c, via) => tipo(c) === 'salvagente' ? via(['i', c]) : foglio('A chi lo mandi?', lista(st, vivi(st).filter(q => !t.chi.includes(q)), 'k', q => `${st.guai[q].length} gua${st.guai[q].length === 1 ? 'io' : 'i'}`), q => via(['i', c, q]))); return [guaioH(st) + a, b, f]; }],
  cambia: ['Ti sei preso il guaio', 'si è preso il guaio', (st, t, mio) => { const [a, b, f] = unaSola(mio.m, () => true, 'Per consolarti puoi <b>buttare una carta</b> e pescarne un\'altra.', 'Butta', 'No, le tengo'); return [guaioH(st) + a, b, f]; }],
  delfino: ['Quale guaio butti?', 'butta via un guaio', (st, t, mio, q) => { const [, b, f] = unaSola([], () => true, 'Il delfino se lo porta <b>via</b>.', 'Butta'); return [griglia(st.guai[q].map(x => cartaG(x, true)).join('')), b, (el, manda) => { const ok = el.querySelector('#ok'); let s = null; tocchi(el, x => [`${TIPI[genere(x)][0]}.`, nomeG(x), TIPI[genere(x)][1]], x => { s = x; ok.disabled = !s; ok.textContent = s ? `Butta «${nomeG(s)}»` : 'Scegli un guaio'; }); ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['c', s]); }; }]; }]
};
const titolo = t => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](t) : COMPITI[t.f][0], CON_TAVOLA = ['somma'];
g.scena = (st, j, capo) => {
  const t = st.ora, mia = t && t.chi && (st.cfg.tel ? t.chi.includes(j) : true), mio = st.mio || { m: [] }, k = st.tocca, chi = k === undefined ? '' : nome(st, k), q = j === null ? k : j;
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el, st, st.fase === 'subito' && !st.cfg.tel && manda); if (f) f(el, manda, nuovo); };
  if (st.fase === 'fine') { const [a, b, f] = T.tavolo.vinta(st, `<p class="nota">${st.punti[st.vince[0]] >= st.cfg.meta ? 'La zattera è pronta: si torna a casa!' : 'Tutti gli altri hanno avuto troppi guai'}</p>${gente(st)}${tavola(st)}`, capo); return [a, b, (el, manda, nuovo) => { f(el, manda, nuovo); ascolta(el, st); }]; }
  const aperte = st.giocate.some(Boolean);
  if (st.fase === 'copri') return [`${aperte ? tavola(st) : guaioH(st) + gente(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${['scegli', 'istante'].includes(t.f) ? '' : `<p>${titolo(t)}</p>`}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', m()];
  if (st.fase === 'riepilogo') return [`${riga(false, `Giro ${st.giro} finito`)}${tavola(st)}${ultimo(st, st.nomi.length > 4 ? 2 : 4)}${gente(st)}`, j === null || capo ? '<button class="btn big" id="ok" data-x="avanti">Prossimo giro</button>' : '<p class="tocca">Tra poco si riparte</p>', m()];
  if (st.fase === 'subito' && !st.cfg.tel) return [`${riga(false, 'Carte scoperte!')}${tavola(st)}<p class="nota">Vuoi cambiare i punti con una carta? <b>Tocca la tua</b></p>${ultimo(st)}`, '<button class="btn big" id="ok" data-x="conta">Nessuno: si conta</button>', m()];
  if (mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, q); return [`${riga(true, titolo(t), j === null ? chi : `giro ${st.giro}`)}${t.f === 'scegli' ? guaioH(st, q) : t.f === 'spareggio' ? guaioH(st) : CON_TAVOLA.includes(t.f) ? tavola(st) : ''}${mezzo}${t.f === 'scegli' && st.cfg.tel ? `<div data-vivo>${gente(st)}</div>` : ''}`, basso, m(mount)]; }
  // chi guarda
  const fuori = st.fuori.includes(j), sotto = fuori ? '' : `${mio.ho ? `<p class="fase giorno">La tua carta</p><div class="tv-una is-una">${cartaH(mio.ho)}</div>` : mano(mio.m)}`;
  const testo = t.f === 'scegli' ? fuori ? 'Si scelgono le carte' : 'Fatto! Si aspettano gli altri' : t.f === 'spareggio' ? 'Spareggio in fondo!' : t.f === 'subito' ? 'Carte scoperte!' : k === undefined ? titolo(t) : `${chi} ${COMPITI[t.f][1]}`;
  return [`${riga(false, testo, `giro ${st.giro}`)}${guaioH(st)}${aperte ? `<div data-vivo>${tavola(st)}${ultimo(st)}</div>` : ''}${t.f === 'subito' ? '<p class="nota">Qualcuno sta pensando se cambiare i punti</p>' : t.ins ? T.contano(st, t.chi, '') : ''}<div data-vivo>${gente(st)}</div>${sotto}`, fuori ? spiega('Troppi guai: sei <b>fuori</b>. Guarda come va a finire!') : spiega('Tocca una carta o una persona per sapere cosa fa.'), m(el => tocchi(el, c => [cosaFa(c), nomeC(c), colore(c)]))];
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(), guida = l => `<div class="tv-guida pp-g">${l.map(c => `<div>${cartaH(c)}<p><strong>${nomeC(c)}</strong>${cosaFa(c)}</p></div>`).join('')}</div>`, tutte = Object.keys(CARTE);
  return `<ol><li>A ogni giro arriva <b>un guaio</b>. Ognuno sceglie una carta numero e la gioca <b>coperta</b>, poi si scoprono tutte insieme.</li>
    <li>Chi fa <b>di più</b> avanza di quanti punti ha fatto. Chi fa <b>di meno</b> si prende il guaio.</li>
    <li>Ogni guaio che hai ti fa avanzare di <b>1 a ogni giro</b>. Ma con <b>tre uguali</b>, o <b>tre tutti diversi</b>, sei fuori. Il <b>vulcano</b> vale per il tipo che ti fa più male.</li>
    <li>Vince chi arriva a <b>50</b>, o l'ultimo rimasto.</li></ol>
    <h4>I guai</h4><div class="tv-mano is-mano" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['onda', 'Natura'], ['scimmie', 'Bestie'], ['cocco', 'Umore'], ['vulcano', 'Tutti e tre']].map(([x, d]) => T.tavolo.carta(d, T.fig('isola', x), TIPI[genere(x)][1], { classe: 'is' })).join('')}</div>
    <h4>Carte numero con un effetto</h4><p>Si parte dal numero più basso.</p>${guida(tutte.filter(c => effetto(c)))}
    <h4>Carte senza numero</h4><p>Si giocano a carte scoperte, quante ne vuoi.</p>${guida(tutte.filter(c => !numero(c)))}
    <h4>I naufraghi</h4><div class="pp-ruoli">${Object.entries(NAUFRAGHI).map(([p, [n]]) => `<div class="pp-scheda"><i>${T.fig('isola', p)}</i><div><b>${n}</b><p>${forza(p)}</p></div></div>`).join('')}</div>
    ${e.fortuna ? `<h4>Giorni fortunati</h4><div class="tv-guida pp-g">${Object.keys(FORTUNA).map(x => `<div>${cartaG(x)}<p><strong>${FORTUNA[x][0]}</strong>${FORTUNA[x][1]}.</p></div>`).join('')}</div>` : ''}${e.acciacchi ? '<h4>Acciacchi</h4><p>Chi prende un guaio fa <b>1 in meno</b> a ogni giro, finché non avanza coi suoi punti.</p>' : ''}
    <h4>Da sapere</h4><ol><li>Pari in alto: avanzano <b>tutti e due</b>. Pari in basso: <b>spareggio</b> con un'altra carta, senza effetti. Tutti pari: non succede niente.</li><li>Chi non ha carte numero <b>cambia tutta la mano</b>. A fine giro si torna a cinque carte.</li><li><b>In due</b> non ci sono i numeri 1, 2 e 3, e si è fuori con quattro guai uguali o due per tipo.</li><li><b>In 5 e in 6</b> avanzano i due più alti.</li></ol>`;
} });
T.scena.gioco(g);
}
