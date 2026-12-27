{
// Due nella piramide (0.81.0): la spedizione blu e quella verde, ognuna dal suo ingresso, a chi porta via più pepite in tre giri. Meccanica di Saboteur The Duel, dal regolamento
// ufficiale (docs/espansioni.md); carte e disegni sono quelli di «Chi è la mummia?» (T.mummia), più oro, sfingi, chiavi e passaggi colorati. Motore uguale: st.coda le cose da
// fare, FA[f] ne fa una e torna true se aspetta qualcuno, RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è.
// st.col: il colore di ognuno. st.segni: 'x,y' → di chi è quell'oro, o chi ha pagato quella sfinge (sono gli otto gettoni). st.aperte: le porte aperte con la chiave
const D = T.data.mummia, { METE, DUE, AZIONI, ATTREZZI } = D, P = T.mummia, { GAL, tipo, che, galleria, OPP, xy, vicina, dentro, forma, uguali, RIPARA, ROTTI, ordina, pezzo, fig, punto } = P;
const GETTONI = 8, PARTENZE = { verde: '-1,0', blu: '1,0' }, FONDO = ['-2,5', '0,5', '2,5', '-1,7', '1,7', '0,9'], ALTRO = { verde: 'blu', blu: 'verde' };

const g = {
  id: 'piramide', min: 2, max: 2, name: 'Due nella piramide', color: 'sky', meta: 'In 2 · oro, porte e sfingi',
  icon: T.icon('<path d="M50 14L92 82H8z"/><path d="M50 14V82" stroke="var(--c)" stroke-width="6" fill="none"/><path d="M24 82V70q7-8 14 0v12zM62 82V70q7-8 14 0v12z" fill="var(--c)"/>'),
  cosa: 'giocano dal loro telefono: nessuno vede le vostre carte', aiuti: 'Si accende dove puoi scavare, e le stanze che hai guardato restano segnate'
};
g.righe = c => `<div class="row"><span>Quanti giri?</span>${T.seg('giri', [[1, '1: veloce'], [3, '3: come nella scatola']], c.giri || 3)}</div>`;
g.leggi = () => ({ giri: +(T.segv('giri') ?? 3), tel: T.on('tel') });

// ---- la piramide: ognuno parte dal suo ingresso
const suo = t => (/^(?:ingresso|p)(blu|verde)$/.exec(t) || [])[1], porta = t => (/^(blu|verde)\d?$/.exec(che(t)) || [])[1], valore = t => +(/^(?:oro|blu|verde)(\d)$/.exec(che(t)) || [])[1] || 0;
const chiusa = (st, k, q) => { const t = st.tav[k].t, p = porta(t); return !!p && p !== st.col[q] && !st.aperte.includes(k) || che(t) === 'sfinge' && st.segni[k] === undefined; };
const strade = (st, k, q) => { const f = forma(st.tav[k]); return chiusa(st, k, q) ? [...f.replace(/\|/g, '')] : f.split('|'); };
// dove arriva q dal suo ingresso. Chi arriva a un passaggio segreto (o all'ingresso) di un colore arriva a tutti quelli di quel colore
const rete = (st, q) => {
  const visti = new Set(), aperte = new Set(), toccate = new Map(), coda = [];
  const entra = (k, i) => { const z = `${k}:${i}`; if (visti.has(z)) return; visti.add(z); coda.push([k, i]); const c = suo(st.tav[k].t); if (c) Object.keys(st.tav).forEach(l => { if (l !== k && suo(st.tav[l].t) === c) entra(l, 0); }); };
  entra(PARTENZE[st.col[q]], 0);
  while (coda.length) {
    const [k, i] = coda.pop();
    for (const l of strade(st, k, q)[i]) {
      const v = vicina(k, l), c = st.tav[v];
      if (!c) { if (dentro(v)) aperte.add(v); } else if (!c.t) toccate.set(v, (toccate.get(v) || '') + OPP[l]);
      else { const j = strade(st, v, q).findIndex(s => s.includes(OPP[l])); if (j >= 0) entra(v, j); }
    }
  }
  return { visti, aperte, toccate };
};
const tocca = (R, k) => [...R.visti].some(z => z.startsWith(k + ':')), arriva = (st, q, k) => !chiusa(st, k, q) && tocca(rete(st, q), k);
const puo = (st, k, t, r, q, R) => {
  if (st.tav[k] || !dentro(k)) return false; const c = { t, g: r }, segreto = !!suo(t); let ok = false;
  for (const l of 'NESO') {
    const v = vicina(k, l), d = st.tav[v]; if (!d) continue; if (segreto && (d.su || valore(d.t))) return false; if (!d.t) continue;
    const io = forma(c).includes(l); if (io !== forma(d).includes(OPP[l])) return false;
    if (segreto) ok = true; else if (io && R.visti.has(`${v}:${strade(st, v, q).findIndex(x => x.includes(OPP[l]))}`)) ok = true;
  }
  return ok;
};
// tutti i posti buoni per una galleria: { 'x,y': [0 dritta, 1 girata] }
const posti = (st, t, q) => { const R = rete(st, q), l = {}; new Set(Object.keys(st.tav).filter(k => st.tav[k].t).flatMap(k => [...'NESO'].map(d => vicina(k, d)))).forEach(k => { const v = (uguali(t) ? [0] : [0, 1]).filter(r => puo(st, k, t, r, q, R)); if (v.length) l[k] = v; }); return l; };
const coperte = st => Object.keys(st.tav).filter(k => !st.tav[k].t), gettoni = st => GETTONI - Object.keys(st.segni).length;
// le sfingi che fermano q adesso, e che può pagare
const daPagare = (st, q) => { if (!gettoni(st)) return []; const R = rete(st, q); return Object.keys(st.tav).filter(k => che(st.tav[k].t) === 'sfinge' && st.segni[k] === undefined && tocca(R, k)); };

// ---- chi c'è
const andato = (st, q) => (st.via || []).includes(q), lui = (st, q) => st.nomi[q], somma = l => l.reduce((a, b) => a + b, 0), quanto = n => n === 1 ? '1 pepita' : `${n} pepite`;
const davanti = (st, q, a) => st.davanti[q].some(c => tipo(c) === a), guasti = (st, q) => Object.keys(ATTREZZI).filter(a => davanti(st, q, ATTREZZI[a][1]));
// quali carte in tavola si possono toccare con un'azione (null: non serve)
const caselle = (st, q, a) => a === 'papiro' ? coperte(st) : a === 'crollo' ? Object.keys(st.tav).filter(k => { const c = st.tav[k]; return c.c && !valore(c.t) && che(c.t) !== 'sfinge'; }) : a === 'chiave' ? Object.keys(st.tav).filter(k => porta(st.tav[k].t) === ALTRO[st.col[q]] && !st.aperte.includes(k)) : null;
// perché una carta adesso non si gioca ('' si può)
const no = (st, q, c) => {
  const a = tipo(c); if (galleria(c)) return guasti(st, q).length ? 'Hai un <b>attrezzo rotto</b>: non puoi scavare' : Object.keys(posti(st, a, q)).length ? '' : 'Adesso non c\'è un posto dove sta bene';
  if (ROTTI.includes(a)) return davanti(st, 1 - q, a) ? `${T.esc(lui(st, 1 - q))} ce l'ha già` : ''; if (RIPARA[a]) return guasti(st, q).some(y => RIPARA[a].includes(y)) ? '' : 'Non hai niente da riparare';
  return caselle(st, q, a).length ? '' : a === 'chiave' ? `Non c'è nessuna porta <b>${ALTRO[st.col[q]]}</b> da aprire` : 'Adesso non serve';
};

// ---- le carte e il diario
const dillo = (st, t) => { st.diario.push(t); if (st.diario.length > 14) st.diario.shift(); }, leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; }, pesca = (st, q, n = 1) => { const S = st.segreto; for (; n > 0 && S.mazzo.length; n--) S.mani[q].push(S.mazzo.pop()); };
const PUBBLICHE = ['verso'];   // qui non si vedono carte in mano: col telefono solo non serve passarlo coperto
const chiedi = (st, t) => { if (!t.chi.length) return false; st.ora = t; st.tocca = t.chi[0]; st.fase = !st.cfg.tel && !PUBBLICHE.includes(t.f) && st.ha !== st.tocca ? 'copri' : t.f; return true; };
// si scopre una stanza, girata in modo che ci si entri e che combaci il più possibile con le altre. Se vanno bene tutti e due i versi sceglie chi ci è arrivato
const versi = (st, k, t, lati) => { const voto = r => { const c = { t, g: r }; return [...lati].filter(l => forma(c).includes(l)).length * 10 + [...'NESO'].filter(l => { const d = st.tav[vicina(k, l)]; return d && d.t && forma(c).includes(l) === forma(d).includes(OPP[l]); }).length; }, a = voto(0), b = voto(1); return a === b && !uguali(t) ? [0, 1] : [b > a ? 1 : 0]; };
const trovata = (st, q, k) => { const t = st.tav[k].t, n = valore(t), p = porta(t); st.nuova = k; st.suono = n ? 'si' : 'no'; dillo(st, `${lui(st, q)} apre una stanza: *${n ? quanto(n) : 'vuota'}*${p ? `, con la porta *${p}*` : ''}`); };

const FA = {
  giro: st => {
    const S = st.segreto, tot = st.oro.map(somma); if (st.giro >= st.cfg.giri) { st.ora = null; const m = Math.max(...tot); return T.tavolo.finita(st, [0, 1].filter(q => tot[q] === m)); }
    st.giro++; st.tav = {}; S.sotto = {}; Object.entries(PARTENZE).forEach(([c, k]) => { st.tav[k] = { t: 'ingresso' + c, g: 0 }; });
    FONDO.forEach(k => { st.tav[k] = { su: 'stanza' }; S.sotto[k] = S.mete.pop(); });
    // l'oro preso e le sfingi pagate nei giri prima non tornano
    S.mazzo = T.shuffle(S.tutte.filter(c => !S.fuori.includes(c))); S.mani = [[], []]; [0, 1].forEach(q => pesca(st, q, 6)); S.visti = [{}, {}]; S.vede = null; S.scarti = [];
    Object.assign(st, { davanti: [[], []], segni: {}, aperte: [], sfingi: [], ultima: null, nuova: null, guardata: null, esito: null, ha: null, diario: [] });
    // comincia il verde; poi chi ha meno pepite, e in parità il blu
    const q = st.giro === 1 ? st.col.indexOf('verde') : tot[0] === tot[1] ? st.col.indexOf('blu') : tot[0] < tot[1] ? 0 : 1; dillo(st, `${st.giro > 1 ? `Giro ${st.giro}: comincia` : 'Comincia'} ${lui(st, q)}`); st.coda = [{ f: 'turno', chi: [q] }];
  },
  turno: (st, t) => { if (!t.chi.length) return; st.pesca = 1; return chiedi(st, t); }, visto: chiedi, verso: chiedi,
  // la strada nuova arriva da qualche parte? Prima si aprono le stanze, una alla volta; poi l'oro va a chi ci arriva, e se ci arrivano insieme a chi ha giocato
  scopri: (st, { q }) => {
    const S = st.segreto; for (const p of [q, 1 - q]) {
      const [k, lati] = [...rete(st, p).toccate][0] || []; if (!k) continue; const t = S.sotto[k], v = versi(st, k, t, lati);
      st.coda.unshift({ f: 'scopri', q }); if (v.length > 1) { st.coda.unshift({ f: 'verso', chi: [q], k, t }); return; } delete S.sotto[k]; st.tav[k] = { t, g: v[0], su: 'stanza' }; return trovata(st, q, k);
    }
    for (const k of Object.keys(st.tav)) {
      const n = st.tav[k].t && valore(st.tav[k].t); if (!n || st.segni[k] !== undefined || !gettoni(st)) continue; const p = [q, 1 - q].find(x => arriva(st, x, k)); if (p === undefined) continue;
      st.segni[k] = p; st.suono = 'si'; dillo(st, `${lui(st, p)} prende *${quanto(n)}*`);
    }
    const come = !coperte(st).length ? 'stanze' : !gettoni(st) ? 'gettoni' : ''; if (come) { st.esito = { come }; st.coda = [{ f: 'chiudi' }]; }
  },
  fine: (st, { q }) => { pesca(st, q, st.pesca); st.coda.unshift({ f: 'prossimo', da: q }); },
  prossimo: (st, { da }) => { const q = [1 - da, da].find(x => st.segreto.mani[x].length); if (q === undefined) { st.esito = { come: 'carte' }; st.coda = [{ f: 'chiudi' }]; return; } st.coda.unshift({ f: 'turno', chi: [q] }); },
  // si contano le pepite; poi si pagano le sfingi, che non danno il resto: chi non ha una pepita da una lascia il sacchetto più piccolo
  chiudi: st => {
    const S = st.segreto, e = Object.assign(st.esito, { presi: [0, 0], pagati: [0, 0] }), l = Object.entries(st.segni); st.ha = null; l.forEach(([k]) => { if (st.tav[k].c) S.fuori.push(st.tav[k].c); });
    l.forEach(([k, q]) => { const n = valore(st.tav[k].t); if (n) { st.oro[q].push(n); e.presi[q] += n; } }); l.forEach(([k, q]) => { if (valore(st.tav[k].t) || !st.oro[q].length) return; const n = Math.min(...st.oro[q]); leva(st.oro[q], n); e.pagati[q] += n; });
    st.suono = 'vince'; st.coda.push({ f: 'riepilogo' });
  },
  riepilogo: st => { Object.assign(st, { ora: { f: 'riepilogo' }, fase: 'riepilogo', tocca: undefined, ha: null }); return true; }
};

// ---- cosa può fare chi è di turno. Prima si controlla tutto, poi si cambia
const mio = (st, q, c) => typeof c === 'string' && st.segreto.mani[q].includes(c);
const RISP = {
  visto: (st, t, q, x) => { if (x !== 'ok') return; st.segreto.vede = null; st.guardata = null; return true; },
  verso: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'r' || ![0, 1].includes(x[1])) return; delete st.segreto.sotto[t.k]; st.tav[t.k] = { t: t.t, g: x[1], su: 'stanza' }; trovata(st, q, t.k); return true; },
  turno: (st, t, q, x) => {
    if (!Array.isArray(x)) return; const S = st.segreto, m = S.mani[q], [f, a, b, r] = x, l = Array.isArray(a) ? [...new Set(a)] : [], bene = l.length && l.every(c => mio(st, q, c)), butta = () => { l.forEach(c => { leva(m, c); S.scarti.push(c); }); st.suono = 'tic'; };
    const via = (...y) => { st.coda.unshift(...y, { f: 'fine', q }); return true; }, usa = t => { leva(m, a); st.suono = 'tic'; dillo(st, `${lui(st, q)} ${t}`); };
    if (f === 'b') { if (!bene || l.length > 2) return; butta(); st.pesca = l.length; dillo(st, `${lui(st, q)} butta ${l.length > 1 ? 'due carte' : 'una carta'}`); return via(); }
    if (f === 'd') { if (!bene || l.length !== 2 || !st.davanti[q].includes(b)) return; butta(); leva(st.davanti[q], b); dillo(st, `${lui(st, q)} butta due carte e si libera di *${AZIONI[tipo(b)][0]}*`); return via(); }
    // pagare la sfinge non è una mossa: si paga e si continua il turno
    if (f === 'p') { if (!daPagare(st, q).includes(a)) return; st.segni[a] = q; st.suono = 'si'; dillo(st, `${lui(st, q)} paga la *sfinge*`); st.coda.unshift({ f: 'scopri', q }, { f: 'turno', chi: [q] }); return true; }
    if (!mio(st, q, a) || no(st, q, a)) return; const id = tipo(a);
    if (f === 'g') { if (!galleria(a) || !Object.hasOwn(posti(st, id, q), b) || !posti(st, id, q)[b].includes(r)) return; usa('scava'); st.tav[b] = { t: id, g: r, c: a }; st.nuova = b; return via({ f: 'scopri', q }); }
    if (f !== 'a' || galleria(a)) return; const k = caselle(st, q, id); if (k && !k.includes(b)) return;
    if (ROTTI.includes(id)) { usa(`gioca *${AZIONI[id][0]}* ${T.ad(lui(st, 1 - q))} ${lui(st, 1 - q)}`); st.davanti[1 - q].push(a); st.suono = 'no'; return via(); }
    if (RIPARA[id]) { const y = guasti(st, q).filter(z => RIPARA[id].includes(z)), z = y.length > 1 ? y.includes(b) ? b : null : y[0]; if (!z) return; usa(`ripara *${ATTREZZI[z][0]}*`); leva(st.davanti[q], st.davanti[q].find(c => tipo(c) === ATTREZZI[z][1])); st.suono = 'si'; return via(); }
    if (id === 'papiro') { usa('guarda una *stanza*'); S.vede = { k: b, t: S.sotto[b] }; S.visti[q][b] = S.sotto[b]; st.guardata = b; return via({ f: 'visto', chi: [q] }); }
    if (id === 'crollo') { usa('fa *crollare* una galleria'); st.aperte = st.aperte.filter(z => z !== b); delete st.tav[b]; st.suono = 'boom'; return via(); }
    if (id === 'chiave') { usa(`apre una porta *${ALTRO[st.col[q]]}*`); st.aperte.push(b); st.nuova = b; st.suono = 'si'; return via({ f: 'scopri', q }); }
  }
};
const PIGRO = { visto: () => 'ok', verso: () => ['r', 0], turno: (st, t, q) => ['b', [T.pick(st.segreto.mani[q])]] };
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; t.chi = t.chi.filter(z => z !== q); return true; };
const avanti = st => {
  st.ora = null; st.tocca = undefined;
  for (let i = 0; i < 2000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conta(st); if (!ferma || !st.ora) continue;
    const o = st.ora, q = (o.chi || []).find(x => andato(st, x)); if (q === undefined) return true;
    st.ora = null; risponde(st, o, q, PIGRO[o.f](st, o, q)); st.coda.unshift(o);
  }
  return true;
};
g.inizia = (cfg, nomi, prima) => {
  const tutte = Object.entries(DUE).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => `${id}.${i}`));
  const st = { cfg: { giri: 3, ...cfg }, nomi, col: T.shuffle(['verde', 'blu']), giro: 0, oro: [[], []], coda: [], ora: null, esito: null, diario: [], vinte: prima && prima.vinte && prima.vinte.length === 2 ? prima.vinte.slice() : [0, 0], segreto: { tutte, fuori: [], mete: T.shuffle(Object.keys(METE)) } };
  avanti(st); return st;
};
g.privato = (st, j) => { const q = j === null ? st.tocca : j, S = st.segreto; return q === undefined ? { m: [], so: {} } : { m: ordina(S.mani[q]), so: S.visti[q], vede: st.ora && st.ora.f === 'visto' && st.ora.chi.includes(q) ? S.vede : null }; };
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (st.fase === 'copri') { if (x !== 'vedi' && x !== 'salta' || j !== null && x === 'vedi') return; if (x === 'vedi') { st.ha = st.tocca; st.fase = t.f; return true; } }
  if (x === 'salta') { if (j !== -1) return; if (!t.chi) return avanti(st); risponde(st, t, t.chi[0], PIGRO[t.f](st, t, t.chi[0])); st.coda.unshift(t); return avanti(st); }
  if (!t.chi) return x === 'avanti' && (j === null || capo) ? avanti(st) : undefined;
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return; st.coda.unshift(t); return avanti(st);
};
g.prova = { rete, puo, posti, no, caselle, daPagare, arriva, valore, porta, gettoni, versi, guasti, avanti, FA, tipo, galleria };

// ---- le schermate
const { spiega, turno, dentro: spiegaDentro } = T.tavolo, { cosaC, cartaG, mano, piramide, foglio, mostra, frase, guida, rotti } = P, nome = (st, q) => T.esc(st.nomi[q]);
const TESTI = { '': 'Mettila attaccata a una strada che parte dal <b>tuo ingresso</b>. Le strade devono combaciare', blu: 'Ci passa solo chi è <b>blu</b>. All\'altro serve la chiave', verde: 'Ci passa solo chi è <b>verde</b>. All\'altro serve la chiave', crollo: 'Togli una <b>galleria</b> già scavata, ma non quelle con l\'oro o con la sfinge', torcia: 'Ripara la tua <b>torcia</b>', piccone: 'Ripara il tuo <b>piccone</b>', corda: 'Ripara la tua <b>corda</b>', ...Object.fromEntries(ROTTI.map(a => [a, 'Finché non si ripara, l\'altro <b>non può scavare</b>'])) };
const testo = c => TESTI[galleria(c) ? che(tipo(c)) : tipo(c)] || cosaC(c)[1], cosaP = (st, k) => { const c = st.tav[k], p = c.t && suo(c.t); return !c.t ? ['Una stanza', 'Si apre quando uno dei due ci arriva. Può esserci <b>oro</b>, una porta, o niente'] : c.t.startsWith('ingresso') ? [`L'ingresso ${p}`, `Da qui parte <b>${nome(st, st.col.indexOf(p))}</b>`] : [D.COSE[che(c.t)][0], TESTI[che(c.t)] || D.COSE[che(c.t)][1]]; };
const segno = (st, k, c) => st.segni[k] !== undefined ? `<i class="mm-seg ${st.col[st.segni[k]]}"></i>` : st.aperte.includes(k) ? '<i class="mm-seg ape"></i>' : '';
const tavola = (st, q, o = {}) => piramide(st, { vuoti: o.ferma || q === undefined ? [] : [...rete(st, q).aperte], sopra: (k, c) => segno(st, k, c), titolo: c => c.t.startsWith('ingresso') ? 'Un ingresso' : D.COSE[che(c.t)][0], ...o });
const tot = (st, q) => somma(st.oro[q]) + Object.entries(st.segni).filter(([, p]) => st.fase !== 'riepilogo' && p === q).reduce((a, [k]) => a + valore(st.tav[k].t), 0);
const gente = (st, io) => `<ul class="mm-gente mm-2">${[0, 1].map(q => `<li><button data-chi="${q}" class="${st.col[q]}${st.tocca === q ? ' y' : ''}${andato(st, q) ? ' x' : ''}"><span>${q === io ? 'Tu' : nome(st, q)}</span><em>${rotti(st, q)}</em>${fig('f-oro')}<b class="num" aria-label="${quanto(tot(st, q))}">${tot(st, q)}</b></button></li>`).join('')}</ul>`;
const riga2 = st => `<div class="mm-s"><button class="mm-u" data-storia>${frase(st.diario[st.diario.length - 1])}</button></div>`;
const dettagli = (st, q) => { const n = st.quante[q], s = Object.entries(st.segni).filter(([k, p]) => p === q && !valore(st.tav[k].t)).length; T.sheet(`<h3>${nome(st, q)}</h3><p>È la spedizione <b>${st.col[q]}</b>. Ha <b>${n}</b> cart${n === 1 ? 'a' : 'e'} e <b>${quanto(tot(st, q))}</b>.</p>${s ? `<p>A fine giro deve pagare <b>${s === 1 ? 'una sfinge' : s + ' sfingi'}</b>.</p>` : ''}${st.davanti[q].length ? guida(st.davanti[q].map(c => [fig(tipo(c)), cosaC(c)[0], 'Non può scavare finché non si ripara'])) : '<p>Attrezzi tutti <b>a posto</b>.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[q]); };
const ascolta = (el, manda) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), st = v && v.st; if (!st || !st.tav) return; const c = e.target.closest('[data-chi]'), b = e.target.closest('.mm-p:not(.si)'), t = st.ora, q = v.j === null ? st.tocca : v.j;
  if (c) dettagli(st, +c.dataset.chi); else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
  else if (b && st.tav[b.dataset.k]) {
    const k = b.dataset.k, d = st.tav[k], [n, tx] = cosaP(st, k), p = st.segni[k], pago = t && t.f === 'turno' && st.fase === 'turno' && t.chi.includes(q) && daPagare(st, q).includes(k);
    const dopo = p !== undefined ? che(d.t) === 'sfinge' ? `L'ha pagata <b>${nome(st, p)}</b>: adesso passate tutti e due` : `L'ha presa <b>${nome(st, p)}</b>` : st.aperte.includes(k) ? 'È stata <b>aperta</b> con la chiave: passate tutti e due' : tx;
    T.sheet(`<h3>${n}</h3><div class="mm-grande">${d.t ? pezzo(d.t, d.g) : pezzo('dorso-stanza')}</div><p>${punto(dopo)}</p>${pago ? '<div class="mm-due"><button class="btn alt" data-close>No</button><button class="btn big" id="paga">Paga 1 pepita</button></div>' : '<button class="btn" data-close>Chiudi</button>'}`, n, s => { const y = s.querySelector('#paga'); if (y) y.onclick = () => { T.closeSheet(); manda(['p', k]); }; });
  }
});
const OK = { papiro: ['Tocca una stanza', 'Guarda questa'], crollo: ['Tocca una galleria', 'Falla crollare'], chiave: ['Tocca una porta', 'Apri questa'] };
// chi è di turno: si tocca una carta, poi dove
const banco = (st, q, mio) => (el, manda) => {
  const pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), via = el.querySelector('#butta'), carte = [...el.querySelectorAll('.mm-mano [data-c]')], prima = sp.innerHTML, sf = daPagare(st, q); let c = null, k = null, r = 0;
  const invia = x => { ok.disabled = via.disabled = true; ok.dataset.fermo = 1; manda(x); };
  const rifai = () => {
    const id = c && tipo(c), err = c && no(st, q, c), l = c && !err && galleria(c) ? posti(st, id, q) : null, si = l ? Object.keys(l) : c && !err && caselle(st, q, id) || []; if (l && k && !l[k].includes(r)) r = l[k][0];
    pir.innerHTML = tavola(st, q, { si, su: k ? [k] : [], so: mio.so, carta: l && k ? { k, t: id, g: r } : null }); if (!c) sf.forEach(x => { const b = pir.querySelector(`[data-k="${x}"]`); if (b) b.classList.add('paga'); });
    pir.querySelectorAll('.si').forEach(b => b.onclick = e => { e.stopPropagation(); T.tone(520, .05); if (l && k === b.dataset.k) { if (l[k].length > 1) r = 1 - r; } else { k = b.dataset.k; if (l) r = l[k].includes(r) ? r : l[k][0]; } rifai(); }); if (l) P.sbagliati(pir, 'Qui <b>non combacia</b>');
    carte.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); const gira = l && k && l[k].length > 1, serve = si.length > 0, pronto = c && !err && (!serve || k), o = l ? ['Tocca dove scavare', 'Scava qui'] : OK[id] || ['', 'Gioca'];
    sp.innerHTML = c ? spiegaDentro(gira ? 'Toccala ancora per <b>girarla</b>.' : punto(err || testo(c)), cosaC(c)[0], galleria(c) ? pezzo(id, l ? r : 0) : fig(id)) : prima; sp.classList.toggle('lar', !!c && galleria(c));
    ok.disabled = !pronto; ok.textContent = !c ? 'Scegli una carta' : err ? 'Adesso no' : pronto ? o[1] : o[0]; via.disabled = !c;
  };
  carte.forEach(b => b.onclick = () => { T.tone(520, .05); c = c === b.dataset.c ? null : b.dataset.c; k = null; r = 0; rifai(); if (T.opz.aiuti) mostra(el, '.mm-p.si'); });
  ok.onclick = () => {
    const id = tipo(c); if (galleria(c)) return invia(['g', c, k, r]); const y = RIPARA[id] ? guasti(st, q).filter(a => RIPARA[id].includes(a)) : []; if (y.length < 2) return invia(['a', c, k]);
    foglio('Che cosa aggiusti?', `<div class="pp-lista mm-lista">${y.map(a => `<button class="btn alt" data-q="${a}"><span>${ATTREZZI[a][0][0].toUpperCase() + ATTREZZI[a][0].slice(1)}</span><em><i>${fig(ATTREZZI[a][1])}</i></em></button>`).join('')}</div>`, a => () => invia(['a', c, a]));
  };
  via.onclick = () => {
    let l = [c]; const pr = st.davanti[q];
    T.sheet(`<h3>Quali butti?</h3><p>Una o due: ne peschi altrettante.</p>${mano(mio.m)}<div class="pz-piede"><button class="btn big" id="bt"></button>${pr.map(x => `<button class="btn alt" data-via="${x}">Buttane 2 e liberati di: ${AZIONI[tipo(x)][0].toLowerCase()}</button>`).join('')}</div>`, 'Butta', s => {
      const bt = s.querySelector('#bt'), giu = () => { s.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.c))); bt.disabled = !l.length; bt.textContent = l.length < 2 ? 'Buttala e pescane una' : 'Buttane 2 e pescane 2'; s.querySelectorAll('[data-via]').forEach(b => { b.disabled = l.length !== 2; }); };
      s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const x = b.dataset.c; l = l.includes(x) ? l.filter(y => y !== x) : [...l, x].slice(-2); T.tone(520, .05); giu(); }); bt.onclick = () => { T.closeSheet(); invia(['b', l]); }; s.querySelectorAll('[data-via]').forEach(b => b.onclick = () => { T.closeSheet(); invia(['d', l, b.dataset.via]); }); giu();
    });
  };
  rifai();
};
const COME = { stanze: 'Tutte le stanze aperte!', gettoni: 'Avete finito i gettoni!', carte: 'Le carte sono finite!' };
const chi2 = (st, e) => `<ul class="mm-chi mm-2">${[0, 1].map(q => `<li class="${(st.finita ? st.vince.includes(q) : somma(st.oro[q]) > somma(st.oro[1 - q])) ? 'v' : ''}"><i>${fig(st.col[q])}</i><b>${nome(st, q)}</b><span>${quanto(somma(st.oro[q]))}</span>${e ? `<em>+${e.presi[q]}</em>` : ''}</li>`).join('')}</ul>`;
g.scena = (st, j, capo) => {
  const t = st.ora, mio = st.mio || { m: [], so: {} }, k = st.tocca, q = j === null ? k : j, mia = t && t.chi && (j === null || t.chi.includes(j)), so = T.opz.aiuti ? mio.so : {}, M1 = { ...mio, so }, giroN = st.cfg.giri > 1 ? `giro ${st.giro} di ${st.cfg.giri}` : `mazzo ${st.mazzo}`;
  const m = f => (el, manda, nuovo) => { el.querySelector('.stage').classList.add('alto'); ascolta(el, manda); if (f) f(el, manda, nuovo); if (st.fase !== 'riepilogo') requestAnimationFrame(() => mostra(el, '.mm-p.nuova')); }, sotto = `<div class="mm-altri" data-vivo>${gente(st, j === null ? undefined : j)}</div>`, dock = (sopra, tasti) => `<div class="mm-dock">${sopra}</div>${tasti}`;
  if (st.fase === 'fine') return T.tavolo.vinta(st, chi2(st), capo);
  if (st.fase === 'copri') return [`${riga2(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${nome(st, k)}</p></div><div class="mm-pir">${tavola(st)}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Sono io</button>', m()];
  if (st.fase === 'riepilogo') {
    const e = st.esito, pag = [0, 1].filter(p => e.pagati[p]); return [`<div class="mm-esito"><i>${fig('tesoro')}</i><div><p class="n">${COME[e.come]}</p><p>${[0, 1].map(p => `${nome(st, p)} prende <b>${quanto(e.presi[p])}</b>`).join(', ')}.${pag.map(p => ` ${nome(st, p)} paga le sfingi: <b>${quanto(e.pagati[p])}</b>.`).join('')}</p></div></div>${chi2(st, e)}<div class="mm-pir">${tavola(st, undefined, { ferma: true })}</div>`, j === null || capo ? `<button class="btn big" id="ok" data-x="avanti">${st.giro < st.cfg.giri ? `Giro ${st.giro + 1}` : 'Chi ha vinto?'}</button>` : '<p class="tocca">Tra poco si riparte</p>', m()];
  }
  if (mia && t.f === 'visto') { const [n, d] = D.COSE[che(mio.vede.t)]; return [`<div class="who mm-tu"><div class="mm-ruolo"><i class="l">${pezzo(mio.vede.t)}</i><p class="lead">In quella stanza c'è</p><p class="n">${n}</p><p>${punto(d)}</p></div></div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>', m()]; }
  if (mia && t.f === 'verso') return [`${turno(true, 'Come la metti?', giroN)}<div class="mm-pir" id="pir"></div>`, `${spiega('Hai aperto una stanza e va bene in <b>due versi</b>. Toccala per girarla.')}<button class="btn big" id="ok">Così va bene</button>`, m((el, manda) => { let r = 0; const pir = el.querySelector('#pir'), ok = el.querySelector('#ok'), rifai = () => { const { [t.k]: _, ...tav } = st.tav; pir.innerHTML = tavola({ ...st, tav }, q, { vuoti: [t.k], si: [t.k], su: [t.k], carta: { k: t.k, t: t.t, g: r } }); pir.querySelector('.si').onclick = e => { e.stopPropagation(); r = 1 - r; T.tone(520, .05); rifai(); }; }; ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['r', r]); }; rifai(); mostra(el, '.mm-p.si'); })];
  if (mia) { const sf = daPagare(st, q).length; return [`${turno(true, 'Tocca a te', j === null ? nome(st, k) : giroN)}${riga2(st)}<div class="mm-pir" id="pir">${tavola(st, q, { so })}</div>${sotto}`, dock(`${spiega(guasti(st, q).length ? 'Hai un <b>attrezzo rotto</b>: finché non lo ripari non scavi.' : sf ? 'Una <b>sfinge</b> ti ferma: toccala per pagarla.' : `Sei la spedizione <b>${st.col[q]}</b>. Tocca una carta.`)}${mano(mio.m)}`, '<div class="mm-due"><button class="btn alt" id="butta">Butta</button><button class="btn big" id="ok" disabled>Scegli una carta</button></div>'), m(banco(st, q, M1))]; }
  return [`${turno(false, t.f === 'turno' ? `Tocca ${T.ad(st.nomi[k])} ${nome(st, k)}` : `${nome(st, k)} ${t.f === 'verso' ? 'apre una stanza' : 'guarda una stanza'}`, giroN)}${riga2(st)}<div class="mm-pir">${tavola(st, q, { so })}</div>${sotto}`, dock(`${spiega('Tocca una carta per sapere cosa fa.')}${mano(mio.m)}`, ''), m(el => { const sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, l = [...el.querySelectorAll('.mm-mano [data-c]')]; let c = null; l.forEach(b => b.onclick = () => { c = c === b.dataset.c ? null : b.dataset.c; T.tone(520, .05); l.forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); sp.innerHTML = c ? spiegaDentro(punto(testo(c)), cosaC(c)[0], galleria(c) ? pezzo(tipo(c)) : fig(tipo(c))) : prima; sp.classList.toggle('lar', !!c && galleria(c)); }); })];
};
const gG = l => guida(l.map(t => [pezzo(t), D.COSE[che(t)][0], TESTI[che(t)] || D.COSE[che(t)][1]]), ' lar'), gA = l => guida(l.map(a => [fig(a), AZIONI[a][0], TESTI[a] || AZIONI[a][1]]));
Object.defineProperty(g, 'rules', { get: () => `<ol><li>Siete due spedizioni, una <b>blu</b> e una <b>verde</b>. Ognuna scava dal <b>suo ingresso</b>.</li>
    <li>L'<b>oro</b> è di chi ci arriva per primo. Le strade si possono unire, e allora le usate tutti e due.</li>
    <li>Quando tocca a te: metti una <b>galleria</b>, giochi un'<b>azione</b>, o <b>butti</b> una o due carte. Poi peschi.</li>
    <li>Dopo ${+T.get('piramide', {}).giri === 1 ? 'un giro' : 'tre giri'} vince chi ha più <b>pepite</b>.</li></ol>
    <h4>Le gallerie</h4><p>Le strade devono <b>combaciare</b> con quelle accanto. Si possono girare <b>sottosopra</b>, mai di traverso.</p>${gG(['neso', 'xneso', 'ponte', 'oneso', 'blu2', 'verde2', 'sfneso', 'pblu', 'pverde'])}
    <h4>Le azioni</h4>${gA(['notorcia', 'nopiccone', 'nocorda', 'torcia', 'piccone', 'corda', 'torciacorda', 'torciapiccone', 'picconecorda', 'papiro', 'crollo', 'chiave'])}
    <h4>Le stanze</h4><p>Sono <b>sei</b>, coperte. Si aprono quando uno di voi ci arriva.</p>${gG(['m-g', 'm-i', 'm-b3', 'm-v3', 'm-b'])}
    <h4>Da sapere</h4><ol><li>Con un attrezzo rotto puoi buttare <b>due carte</b> e liberartene. Ma ne peschi una sola.</li><li>Il giro finisce quando avete aperto <b>tutte le stanze</b>, quando avete messo <b>otto gettoni</b> tra oro e sfingi, o quando finiscono le carte.</li><li>La sfinge non dà il <b>resto</b>: se non hai una pepita sola, si prende il sacchetto più piccolo che hai.</li><li>L'oro è tuo anche se poi la strada <b>crolla</b>.</li></ol>` });
T.scena.gioco(g);
}
