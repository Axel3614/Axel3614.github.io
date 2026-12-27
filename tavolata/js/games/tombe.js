{
// Le tombe perdute (0.81.0): due spedizioni nel deserto. Si mettono le piste, si cammina e si svuotano quattro tombe; ma in ogni spedizione c'è un avido e una spia. Meccanica di Saboteur
// The Lost Mines, dal regolamento ufficiale (docs/espansioni.md); carte e disegni della famiglia di «Chi è la mummia?» (T.mummia, disegni/tombe.js). Motore uguale: st.coda le cose
// da fare, FA[f] ne fa una e torna true se aspetta qualcuno, RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è.
// st.col: la spedizione di ognuno (si vede), S.ruoli: chi è davvero. st.dove: dove sta ognuno. st.tav[k].e: l'ostacolo è superato. st.bordi: 'x,y:S' → quello che sta fra due carte
const D = T.data.mummia, { PISTE, TESORI, CHISIETE, AZIONI, COSE } = D, P = T.mummia, { tipo, che, galleria, OPP, xy, vicina, dentro, forma, uguali, ordina, pezzo, fig, punto } = P;
const PARTENZE = { verde: '-1,1', blu: '1,1' }, TOMBE = ['-2,6', '2,6', '-1,8', '1,8'], ALTRO = { verde: 'blu', blu: 'verde' }, SERVE = { palma: 'accetta', lago: 'barca', crepa: 'fune' }, GUARDA = { personatomba: ['persona', 'tomba'], tesoropersona: ['tesoro', 'persona'], tombatesoro: ['tomba', 'tesoro'] };

const ORD = Object.keys(TESORI);
const g = {
  id: 'tombe', min: 3, max: 9, name: 'Le tombe perdute', color: 'sand', meta: 'Da 3 a 9 · deserto, tesori e spie',
  icon: T.icon('<circle cx="74" cy="24" r="11"/><path d="M36 32L72 80H0z"/><path d="M36 50L48 80H24z" fill="var(--c)"/><path d="M52 80Q74 62 100 72V88H0V80z"/>'),
  cosa: 'giocano dal loro telefono: nessuno vede chi siete', aiuti: 'Si accende dove puoi andare, e le tombe che hai guardato restano segnate'
};
g.righe = c => `<div class="row"><span>Quanti giri?</span>${T.seg('giri', [[1, '1: veloce'], [2, '2: come nella scatola'], [3, '3: lunga']], c.giri || 2)}</div>`;
g.leggi = () => ({ giri: +(T.segv('giri') ?? 2), tel: T.on('tel') });

// ---- il deserto. Si mette una pista attaccata a una strada qualsiasi: le strade devono combaciare con tutte le vicine scoperte
const puo = (st, k, t, r) => { if (st.tav[k] || !dentro(k)) return false; const c = { t, g: r }; let ok = false; for (const l of 'NESO') { const d = st.tav[vicina(k, l)]; if (!d || !d.t) continue; const io = forma(c).includes(l); if (io !== forma(d).includes(OPP[l])) return false; if (io) ok = true; } return ok; };
const scoperte = st => Object.keys(st.tav).filter(k => st.tav[k].t), coperte = st => Object.keys(st.tav).filter(k => !st.tav[k].t);
const posti = (st, t) => { const l = {}; new Set(scoperte(st).flatMap(k => [...'NESO'].map(d => vicina(k, d)))).forEach(k => { const v = (uguali(t) ? [0] : [0, 1]).filter(r => puo(st, k, t, r)); if (v.length) l[k] = v; }); return l; };
// un bordo ha un nome solo: 'x,y:S' o 'x,y:E'. Trappole e coccodrilli stanno sulle strade, fra due carte o dove la strada finisce
const bordo = (k, l) => l === 'S' || l === 'E' ? `${k}:${l}` : `${vicina(k, l)}:${OPP[l]}`, bordiLiberi = st => [...new Set(scoperte(st).flatMap(k => [...forma(st.tav[k])].filter(l => dentro(vicina(k, l))).map(l => bordo(k, l))))].filter(b => !st.bordi[b]);
const ostacolo = c => !!SERVE[che(c.t)] && !c.e, stretta = c => che(c.t) === 'gola' || !!SERVE[che(c.t)], andato = (st, q) => (st.via || []).includes(q), occupata = (st, k, q) => st.dove.some((d, p) => d === k && p !== q && !andato(st, p));
const quanti = (st, q) => che(st.tav[st.dove[q]].t) === 'cammello' ? 5 : 3;
// dove arriva q in un turno: { 'x,y': { t: quante sabbie mobili, da: da che lato entra } }, la strada con meno sabbie. In una tomba chiusa ci si ferma
const passi = (st, q) => {
  const l = {}, da = st.dove[q]; let ora = new Map([[da, 0]]);
  for (let n = quanti(st, q); n > 0; n--) {
    const dopo = new Map(); ora.forEach((t, k) => { for (const d of forma(st.tav[k])) {
      const v = vicina(k, d), c = st.tav[v], b = st.bordi[bordo(k, d)]; if (!c || b && b.che === 'cocco' || c.t && (!forma(c).includes(OPP[d]) || ostacolo(c) || stretta(c) && occupata(st, v, q))) continue;
      const x = t + (b ? 1 : 0); if (v !== da && (!l[v] || l[v].t > x)) l[v] = { t: x, da: OPP[d] }; if (c.t && (!dopo.has(v) || dopo.get(v) > x)) dopo.set(v, x);
    } }); ora = dopo;
  }
  return l;
};
const lui = (st, q) => st.nomi[q], somma = l => l.reduce((a, b) => a + b, 0), rimasti = (st, k) => st.tav[k].t ? st.tesori.filter(x => x.che === che(st.tav[k].t)) : [];
// quali carte in tavola si possono toccare con un'azione (null: non serve)
const caselle = (st, a) => { const o = Object.keys(SERVE).find(x => SERVE[x] === a); return o ? scoperte(st).filter(k => che(st.tav[k].t) === o && !st.tav[k].e) : a === 'tempesta' ? scoperte(st).filter(k => st.tav[k].c && !occupata(st, k)) : null; };
// perché una carta adesso non si gioca ('' si può)
const no = (st, c) => { const a = tipo(c), k = caselle(st, a); if (galleria(c)) return Object.keys(posti(st, a)).length ? '' : 'Adesso non c\'è un posto dove sta bene'; if (a === 'sabbie' || a === 'cocco') return bordiLiberi(st).length ? '' : 'Non c\'è una strada libera'; return !k || k.length ? '' : { accetta: 'Non ci sono <b>palme cadute</b>', barca: 'Non ci sono <b>laghi</b> da passare', fune: 'Non ci sono <b>crepacci</b> da passare' }[a] || 'Adesso non serve'; };

// ---- le carte e il diario
const dillo = (st, t) => { st.diario.push(t); if (st.diario.length > 14) st.diario.shift(); }, leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; }, pesca = (st, q, n = 1) => { const S = st.segreto; for (; n > 0 && S.mazzo.length; n--) S.mani[q].push(S.mazzo.pop()); };
const chiedi = (st, t) => { if (!t.chi.length) return false; st.ora = t; st.tocca = st.cfg.tel && t.ins ? undefined : t.chi[0]; st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const TES = { gemme: 'una *gemma*', oro: 'un *tesoro d\'oro*', argento: 'un *tesoro d\'argento*' };
const FA = {
  giro: st => {
    const S = st.segreto, n = st.nomi.length; if (st.giro >= st.cfg.giri) { st.ora = null; const m = Math.max(...st.punti); return T.tavolo.finita(st, st.nomi.map((_, q) => q).filter(q => st.punti[q] === m)); }
    st.giro++; const leali = n < 5 ? 1 : n < 7 ? 2 : 3, chi = T.shuffle(['blu', 'verde'].flatMap(c => [...Array(leali).fill('leale'), 'avido', 'spia'].map(r => [c, r]))).slice(0, n);
    st.col = chi.map(x => x[0]); S.ruoli = chi.map(x => x[1]); S.letto = st.nomi.map(() => false); st.dove = st.col.map(c => PARTENZE[c]);
    st.tav = {}; S.sotto = {}; Object.entries(PARTENZE).forEach(([c, k]) => { st.tav[k] = { t: 'd-' + c, g: 0 }; }); const t = T.shuffle(['d-gemme', 'd-oro', 'd-argento', 'd-maledetta']); TOMBE.forEach((k, i) => { st.tav[k] = { su: 'tomba' }; S.sotto[k] = t[i]; });
    // tanti tesori quanti siete: di che tipo sono si vede, quanto valgono no
    const tes = T.shuffle(Object.entries(TESORI).flatMap(([a, l]) => l.map(v => [a, v]))).slice(0, n); S.valori = tes.map(x => x[1]); st.tesori = tes.map((x, i) => ({ i, che: x[0] })).sort((a, b) => ORD.indexOf(a.che) - ORD.indexOf(b.che)); st.presi = st.nomi.map(() => []);
    // dieci carte restano fuori, senza guardarle
    S.mazzo = T.shuffle(S.tutte).slice(10); S.scarti = []; S.mani = st.nomi.map(() => []); S.visti = st.nomi.map(() => ({})); S.vede = null; st.nomi.forEach((_, q) => pesca(st, q, n < 7 ? 5 : 4));
    Object.assign(st, { bordi: {}, sfingi: [], male: null, nuova: null, guardata: null, esito: null, ha: null, diario: [] });
    const q = st.ultimo === null ? T.rnd(n) : T.dopo(st, st.ultimo); dillo(st, st.giro > 1 ? `Giro ${st.giro}: comincia ${lui(st, q)}` : `Comincia ${lui(st, q)}`); st.coda = [{ f: 'ruoli', chi: st.nomi.map((_, p) => p) }, { f: 'turno', chi: [q] }];
  },
  // ognuno guarda chi è, sul suo telefono. Con uno solo si vede quando tocca a lui (fase 'ruolo')
  ruoli: (st, t) => { if (!st.cfg.tel) return; t.ins = 1; return chiedi(st, t); },
  turno: (st, t) => { if (!t.chi.length) return; st.pesca = 1; return chiedi(st, t); }, visto: chiedi,
  muovi: (st, t) => t.chi.length > 0 && Object.keys(passi(st, t.chi[0])).length > 0 && chiedi(st, t),
  // chi si ferma in una tomba aperta prende un tesoro. Di quelli che ha guardato prende il più ricco: se sa che è il massimo quello, se no ne prova un altro
  prendi: (st, { q }) => {
    const S = st.segreto, l = rimasti(st, st.dove[q]); if (!l.length) return; const v = S.visti[q], so = l.filter(x => v['t' + x.i]).sort((a, b) => S.valori[b.i] - S.valori[a.i])[0], ignoti = l.filter(x => !v['t' + x.i]), x = so && (S.valori[so.i] === Math.max(...TESORI[so.che]) || !ignoti.length) ? so : T.pick(ignoti);
    leva(st.tesori, x); st.presi[q].push(x); st.suono = 'si'; dillo(st, `${lui(st, q)} prende ${TES[x.che]}`); if (!st.tesori.length) { st.ultimo = q; st.esito = { come: 'tesori' }; st.coda = [{ f: 'chiudi' }]; }
  },
  fine: (st, { q }) => { pesca(st, q, st.pesca); st.coda.unshift({ f: 'prossimo', da: q }); },
  // il coccodrillo se ne va quando torna il turno di chi l'ha messo, anche se non ha più carte
  prossimo: (st, { da }) => {
    const n = st.nomi.length; st.ultimo = da; st.ha = null;
    for (let i = 1; i <= n; i++) { const q = (da + i) % n; Object.keys(st.bordi).forEach(b => { if (st.bordi[b].q === q && st.bordi[b].che === 'cocco') { st.segreto.scarti.push(st.bordi[b].c); delete st.bordi[b]; } }); if (!andato(st, q) && st.segreto.mani[q].length) { st.coda.unshift({ f: 'turno', chi: [q] }); return; } }
    st.esito = { come: 'carte' }; st.coda = [{ f: 'chiudi' }];
  },
  // l'avido tiene i suoi; gli altri mettono insieme (la spia con l'altra spedizione) e dividono. Quello che avanza va a chi ha portato il tesoro più ricco
  chiudi: st => {
    const S = st.segreto, val = st.presi.map(l => l.map(x => S.valori[x.i])), e = Object.assign(st.esito, { ruoli: S.ruoli.slice(), val, presi: st.nomi.map(() => 0) }), sua = st.col.map((c, q) => ({ leale: c, spia: ALTRO[c] })[S.ruoli[q]]); st.ha = null;
    sua.forEach((c, q) => { if (!c) e.presi[q] = somma(val[q]); });
    for (const c of ['blu', 'verde']) {
      const l = st.nomi.map((_, q) => q).filter(q => sua[q] === c); if (!l.length) continue; const tot = somma(l.map(q => somma(val[q]))), testa = Math.floor(tot / l.length), top = Math.max(0, ...l.flatMap(q => val[q])), ricchi = l.filter(q => val[q].includes(top)), resto = tot - testa * l.length;
      l.forEach(q => { e.presi[q] = testa + (ricchi.includes(q) ? Math.floor(resto / ricchi.length) : 0); });
    }
    if (st.male !== null) { e.male = Math.min(2, e.presi[st.male]); e.presi[st.male] -= e.male; } st.punti = st.punti.map((x, q) => x + e.presi[q]); st.suono = 'vince'; st.coda.push({ f: 'riepilogo' });
  },
  riepilogo: st => { Object.assign(st, { ora: { f: 'riepilogo' }, fase: 'riepilogo', tocca: undefined, ha: null }); return true; }
};
// si apre una tomba, girata in modo che ci si entri e che combaci il più possibile con le altre strade
const apri = (st, q, k, lato) => {
  const t = st.segreto.sotto[k], voto = r => { const c = { t, g: r }; return (forma(c).includes(lato) ? 10 : 0) + [...'NESO'].filter(l => { const d = st.tav[vicina(k, l)]; return d && d.t && forma(c).includes(l) === forma(d).includes(OPP[l]); }).length; };
  delete st.segreto.sotto[k]; st.tav[k] = { t, g: voto(1) > voto(0) ? 1 : 0, su: 'tomba' }; const m = che(t) === 'maledetta'; st.suono = m ? 'no' : 'si'; if (m) st.male = q; dillo(st, `${lui(st, q)} apre *${COSE[che(t)][0].toLowerCase()}*${m ? ' e si prende la maledizione' : ''}`);
};

// ---- cosa può fare chi è di turno. Prima si controlla tutto, poi si cambia
const mio = (st, q, c) => typeof c === 'string' && st.segreto.mani[q].includes(c);
const RISP = {
  ruoli: (st, t, q, x) => x === 'capito', visto: (st, t, q, x) => { if (x !== 'ok') return; st.segreto.vede = null; st.guardata = null; return true; },
  muovi: (st, t, q, x) => {
    if (x === 'resta') return true; if (!Array.isArray(x) || x[0] !== 'm' || typeof x[1] !== 'string') return; const l = passi(st, q), k = x[1], S = st.segreto; if (!Object.hasOwn(l, k)) return;
    let perse = 0; for (let n = l[k].t; n > 0 && S.mani[q].length; n--) { const c = T.pick(S.mani[q]); leva(S.mani[q], c); S.scarti.push(c); perse++; }
    st.dove[q] = k; st.nuova = k; st.suono = perse ? 'no' : 'tic'; if (perse) dillo(st, `${lui(st, q)} passa sulle *sabbie mobili* e perde ${perse > 1 ? perse + ' carte' : 'una carta'}`); if (!st.tav[k].t) apri(st, q, k, l[k].da); return true;
  },
  turno: (st, t, q, x) => {
    if (!Array.isArray(x)) return; const S = st.segreto, m = S.mani[q], [f, a, b, r] = x, via = (...y) => { st.coda.unshift(...y, { f: 'muovi', chi: [q] }, { f: 'prendi', q }, { f: 'fine', q }); return true; }, usa = (t, tiene) => { leva(m, a); if (!tiene) S.scarti.push(a); st.suono = 'tic'; dillo(st, `${lui(st, q)} ${t}`); };
    if (f === 'b') { const l = Array.isArray(a) ? [...new Set(a)] : []; if (!l.length || l.length > 2 || !l.every(c => mio(st, q, c))) return; l.forEach(c => { leva(m, c); S.scarti.push(c); }); st.suono = 'tic'; st.pesca = l.length; dillo(st, `${lui(st, q)} butta ${l.length > 1 ? 'due carte' : 'una carta'}`); return via(); }
    if (!mio(st, q, a) || no(st, a)) return; const id = tipo(a);
    if (f === 'g') { const l = galleria(a) ? posti(st, id) : {}; if (!Object.hasOwn(l, b) || !l[b].includes(r)) return; usa('mette una pista', 1); st.tav[b] = { t: id, g: r, c: a }; st.nuova = b; return via(); }
    if (f !== 'a' || galleria(a)) return; const k = caselle(st, id); if (k && !k.includes(b)) return;
    if (id === 'tempesta') { usa('scatena una *tempesta di sabbia*'); S.scarti.push(st.tav[b].c); delete st.tav[b]; for (const l of 'NESO') if (!st.tav[vicina(b, l)]) { const z = st.bordi[bordo(b, l)]; if (z && z.che === 'cocco') S.scarti.push(z.c); delete st.bordi[bordo(b, l)]; } st.suono = 'boom'; return via(); }
    if (k) { usa({ accetta: 'taglia la *palma*', barca: 'porta la *barca* al lago', fune: 'stende la *fune* sul crepaccio' }[id]); st.tav[b].e = 1; st.nuova = b; st.suono = 'si'; return via(); }
    if (id === 'sabbie' || id === 'cocco') { if (!bordiLiberi(st).includes(b)) return; const c = id === 'cocco'; usa(c ? 'mette un *coccodrillo* sulla strada' : 'nasconde le *sabbie mobili*', c); st.bordi[b] = c ? { che: id, q, c: a } : { che: id }; st.suono = 'no'; return via(); }
    if (!GUARDA[id].includes(b)) return; const v = S.visti[q];
    if (b === 'tomba') { if (!coperte(st).includes(r)) return; usa('guarda dentro una *tomba*'); S.vede = { che: b, t: S.sotto[r] }; v[r] = S.sotto[r]; st.guardata = r; }
    else if (b === 'tesoro') { const y = st.tesori.find(z => z.i === r); if (!y) return; usa(`guarda ${TES[y.che]}`); S.vede = { che: b, t: y.che, v: S.valori[r] }; v['t' + r] = S.valori[r]; }
    else { if (!Number.isInteger(r) || r === q || !S.ruoli[r]) return; usa(`guarda chi è *${lui(st, r)}*`); S.vede = { che: b, p: r, r: S.ruoli[r] }; v['p' + r] = S.ruoli[r]; }
    return via({ f: 'visto', chi: [q] });
  }
};
const PIGRO = { ruoli: () => 'capito', visto: () => 'ok', muovi: () => 'resta', turno: (st, t, q) => ['b', [T.pick(st.segreto.mani[q])]] };
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; t.chi = t.chi.filter(z => z !== q); return true; };
const avanti = st => {
  st.ora = null; st.tocca = undefined;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conta(st); if (!ferma || !st.ora) continue;
    const o = st.ora, via = (o.chi || []).filter(q => andato(st, q)); if (!via.length) return true;
    st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); st.coda.unshift(o);
  }
  return true;
};
// sulla mappa ognuno è una pedina con le prime lettere del nome: una, o due se due nomi cominciano uguale
const sigle = nomi => nomi.map((x, i) => { const a = [...x.trim()], u = a[0].toUpperCase(); return nomi.some((y, j) => j !== i && [...y.trim()][0].toUpperCase() === u) ? u + (a.slice(1).find((c, z) => !nomi.some((y, j) => j !== i && [...y.trim()][0].toUpperCase() === u && ([...y.trim()][z + 1] || '') === c)) || a[1] || '') : u; });
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, copie = o => Object.entries(o).flatMap(([id, x]) => Array.from({ length: typeof x[1] === 'number' ? x[1] : x[2] }, (_, i) => `${id}.${i}`)), tutte = [...copie(PISTE), ...copie(Object.fromEntries(Object.entries(AZIONI).filter(([, x]) => x[3] === 'tombe')))];
  const st = { cfg: { giri: 2, ...cfg }, nomi, sigle: sigle(nomi), giro: 0, ultimo: null, punti: nomi.map(() => 0), coda: [], ora: null, esito: null, diario: [], vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : nomi.map(() => 0), segreto: { tutte } };
  avanti(st); return st;
};
g.privato = (st, j) => { const q = j === null ? st.tocca : j, S = st.segreto; return q === undefined ? { m: [], so: {}, val: [] } : { m: ordina(S.mani[q]), r: S.ruoli[q], so: S.visti[q], val: st.presi[q].map(x => S.valori[x.i]), vede: st.ora && st.ora.f === 'visto' && st.ora.chi.includes(q) ? S.vede : null }; };
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (st.fase === 'copri') { if (x !== 'vedi' && x !== 'salta' || j !== null && x === 'vedi') return; if (x === 'vedi') { st.ha = st.tocca; st.fase = st.segreto.letto[st.tocca] ? t.f : 'ruolo'; return true; } }
  if (st.fase === 'ruolo') { if (x !== 'capito') return; st.segreto.letto[st.tocca] = true; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; if (!t.chi) return avanti(st); (st.cfg.tel ? t.chi.slice() : [t.chi[0]]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); st.coda.unshift(t); return avanti(st); }
  if (!t.chi) return x === 'avanti' && (j === null || capo) ? avanti(st) : undefined;
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return; st.coda.unshift(t); avanti(st); return t.ins && st.cfg.tel && st.ora === t ? 'resta' : true;
};
g.prova = { passi, puo, posti, no, caselle, coperte, bordo, bordiLiberi, rimasti, sigle, avanti, FA, tipo, galleria, GUARDA, che };

// ---- le schermate
const { spiega, turno, dentro: spiegaDentro } = T.tavolo, { cosaC, mano, piramide, foglio, mostra, frase, guida } = P, nome = (st, q) => T.esc(st.nomi[q]), quanto = n => n === 1 ? '1 punto' : `${n} punti`;
const figR = (r, c, pre = '') => fig(pre + ({ leale: c, spia: 'spia' + c }[r] || r)), cosaR = (r, c) => r === 'leale' ? `I tesori che trovi vanno alla spedizione <b>${c}</b>, e i punti si dividono` : r === 'spia' ? `Fai finta di essere ${c}, ma lavori per la spedizione <b>${ALTRO[c]}</b>: i tuoi tesori vanno a loro` : CHISIETE[r][1];
const ped = (st, q, io) => `<i class="tb-ped ${st.col[q]}${q === io ? ' io' : ''}">${T.esc(st.sigle[q])}</i>`, lato = (st, b) => { const [k, l] = b.split(':'); return st.tav[k] ? [k, l] : [vicina(k, l), OPP[l]]; };
// si vede il deserto: le pedine sopra le carte, e sui bordi sabbie e coccodrilli. o.b: i bordi da toccare, o.bsu: quello toccato, o.bche: cosa ci si mette
const deserto = (st, io, o = {}) => {
  const ch = o.ferma ? [] : [...new Set(scoperte(st).flatMap(k => [...forma(st.tav[k])].map(l => vicina(k, l))))].filter(k => !st.tav[k] && dentro(k)), B = (b, dove, d, x = '') => { const [k, l] = lato(st, b), t = x.includes('si') ? 'button' : 'i'; return `<${t} class="tb-b ${l} ${x}" data-b="${b}" style="grid-area:${dove(k)}"${t === 'button' ? ' aria-label="Mettilo qui"' : ''}>${d}</${t}>`; };
  return piramide(st, { vuoti: ch, riga: n => n === 1 ? 'un passo di sabbia' : `${n} passi di sabbia`, coperta: 'Una tomba chiusa', titolo: c => COSE[che(c.t)][0],
    sopra: k => { const l = st.dove.map((d, q) => d === k && !andato(st, q) ? q : -1).filter(q => q >= 0); return l.length ? `<span class="tb-pp n${Math.min(l.length, 4)}">${l.map(q => ped(st, q, io)).join('')}</span>` : ''; },
    piu: dove => Object.entries(st.bordi).map(([b, x]) => B(b, dove, fig('b-' + x.che))).join('') + (o.b || []).map(b => B(b, dove, o.bsu === b ? fig('b-' + o.bche) : '', 'si' + (o.bsu === b ? ' su' : ''))).join(''), ...o });
};
const tesori = st => `<div class="tb-tes" aria-label="I tesori ancora da prendere">${Object.keys(TESORI).map(t => { const n = st.tesori.filter(x => x.che === t).length; return `<button data-tes="${t}" class="${n ? '' : 'x'}">${fig(t)}<b>${n}</b></button>`; }).join('')}</div>`;
const gente = (st, io) => `<ul class="mm-gente tb-g">${st.nomi.map((_, q) => `<li><button data-chi="${q}" class="${st.col[q]}${st.tocca === q ? ' y' : ''}${andato(st, q) ? ' x' : ''}">${ped(st, q, io)}<span>${q === io ? 'Tu' : nome(st, q)}</span><em>${st.male === q ? `<i>${fig('maledizione')}</i>` : ''}${st.presi[q].map(x => `<i>${fig(x.che)}</i>`).join('')}</em><b class="num" aria-label="${st.quante[q]} carte">${st.quante[q]}</b></button></li>`).join('')}</ul>`;
const riga2 = (st, io) => `<div class="mm-s">${io ? '<button class="mm-io" data-io>Chi sono?</button>' : ''}<button class="mm-u" data-storia>${frase(st.diario[st.diario.length - 1])}</button></div>`;
const ruoloH = (r, c, pre) => `<div class="mm-ruolo"><i>${figR(r, c, pre)}</i><p class="n">${CHISIETE[r][0]}</p><p>${punto(cosaR(r, c))}</p></div>`;
const mieiT = (st, q, val) => val.length ? `<div class="tb-miei">${st.presi[q].map((x, i) => `<div>${fig(x.che)}<b>${val[i]}</b></div>`).join('')}</div>` : '';
const cosaK = (st, k) => { const c = st.tav[k], a = c.t && che(c.t); return !c.t ? ['Una tomba chiusa', 'Si apre quando ci arriva qualcuno. Dentro può esserci <b>oro</b>, argento, gemme… o una <b>maledizione</b>'] : a === 'tenda' ? [`La tenda ${c.t.slice(2)}`, `Da qui parte la spedizione <b>${c.t.slice(2)}</b>`] : c.e ? [COSE[a][0], 'Adesso si passa, ma <b>uno alla volta</b>'] : a === 'pista' ? ['Pista', 'La strada è libera: ci state anche in <b>tanti</b>'] : COSE[a]; };
const ascolta = el => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), st = v && v.st; if (!st || !st.tav) return; const q = v.j === null ? st.tocca : v.j, m = st.mio || {}, c = e.target.closest('[data-chi]'), b = e.target.closest('.mm-p:not(.si)'), t = e.target.closest('[data-tes]'), X = '<button class="btn" data-close>Chiudi</button>';
  if (c) { const p = +c.dataset.chi, n = st.quante[p], so = p !== q && T.opz.aiuti && m.so && m.so['p' + p]; T.sheet(`<h3>${nome(st, p)}</h3><p>Spedizione <b>${st.col[p]}</b>, ${n === 1 ? 'una carta' : `<b>${n}</b> carte`} in mano, <b>${quanto(st.punti[p])}</b>${st.cfg.giri > 1 ? ' dai giri prima' : ''}.</p>${st.male === p ? '<p>Ha la <b>maledizione</b>: 2 punti in meno.</p>' : ''}${so ? `<p>L'hai visto: è <b>${CHISIETE[so][0].toLowerCase()}</b>.</p>` : ''}${st.presi[p].length ? guida(st.presi[p].map((x, i) => [fig(x.che), UNT[x.che], p === q ? `Vale <b>${m.val[i]}</b>` : 'Quanto vale lo sa <b>solo chi ce l\'ha</b>'])) : ''}${X}`, st.nomi[p]); }
  else if (t) { const a = t.dataset.tes, n = st.tesori.filter(x => x.che === a).length, l = [...new Set(TESORI[a])]; T.sheet(`<h3>${COSE[a][0]}</h3><div class="mm-grande">${fig(a)}</div><p>${n ? n === 1 ? 'Qui dentro c\'è ancora <b>un tesoro</b>.' : `Qui dentro ci sono ancora <b>${n}</b> tesori.` : 'Qui dentro non c\'è <b>più niente</b>.'} Valgono da <b>${l[0]}</b> a <b>${l[l.length - 1]}</b> punti.</p>${X}`, COSE[a][0]); }
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div>${X}`, 'Cosa è successo');
  else if (e.target.closest('[data-io]') && m.r) T.sheet(`<h3>Chi sei</h3>${ruoloH(m.r, st.col[q], 'r-')}${mieiT(st, q, m.val)}${X}`, 'Chi sei');
  else if (b && st.tav[b.dataset.k]) { const k = b.dataset.k, d = st.tav[k], [n, tx] = cosaK(st, k), l = st.dove.map((x, p) => x === k ? nome(st, p) : 0).filter(Boolean); T.sheet(`<h3>${n}</h3><div class="mm-grande">${d.t ? pezzo(d.t, d.g, d.e) : pezzo('dorso-tomba')}</div><p>${punto(tx)}</p>${l.length ? `<p>${l.length > 1 ? 'Qui ci sono' : 'Qui c\'è'} <b>${T.elenco(l)}</b>.</p>` : ''}${X}`, n); }
});
const UNT = { gemme: 'Una gemma', oro: 'Un tesoro d\'oro', argento: 'Un tesoro d\'argento' };
const OK = { accetta: ['Tocca la palma', 'Taglia'], barca: ['Tocca il lago', 'Metti la barca'], fune: ['Tocca il crepaccio', 'Stendi la fune'], tempesta: ['Tocca una pista', 'Cancella questa'], tomba: ['Tocca una tomba', 'Guarda questa'] }, COSAG = { tomba: 'Una tomba', persona: 'Chi è uno di voi', tesoro: 'Un tesoro' };
// chi è di turno: si tocca una carta, poi dove
const banco = (st, q, mio) => (el, manda) => {
  const pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), via = el.querySelector('#butta'), carte = [...el.querySelectorAll('.mm-mano [data-c]')], prima = sp.innerHTML; let c = null, k = null, r = 0, modo = '';
  const invia = x => { ok.disabled = via.disabled = true; ok.dataset.fermo = 1; manda(x); };
  const rifai = () => {
    const id = c && tipo(c), err = c && no(st, c), l = c && !err && galleria(c) ? posti(st, id) : null, suB = !err && (id === 'sabbie' || id === 'cocco'), si = l ? Object.keys(l) : modo === 'tomba' ? coperte(st) : c && !err && caselle(st, id) || []; if (l && k && !l[k].includes(r)) r = l[k][0];
    pir.innerHTML = deserto(st, q, { si, su: k ? [k] : [], so: mio.so, carta: l && k ? { k, t: id, g: r } : null, b: suB ? bordiLiberi(st) : [], bsu: k, bche: id });
    pir.querySelectorAll('.si').forEach(b => b.onclick = e => { e.stopPropagation(); T.tone(520, .05); if (suB) k = b.dataset.b; else if (l && k === b.dataset.k) { if (l[k].length > 1) r = 1 - r; } else { k = b.dataset.k; if (l) r = l[k].includes(r) ? r : l[k][0]; } rifai(); }); if (l) P.sbagliati(pir, 'Qui <b>non combacia</b>');
    carte.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); const gira = l && k && l[k].length > 1, serve = si.length > 0 || suB, pronto = c && !err && (!serve || k), o = l ? ['Tocca dove metterla', 'Metti qui'] : suB ? ['Tocca una strada', id === 'sabbie' ? 'Mettile qui' : 'Mettilo qui'] : OK[modo || id] || ['', 'Cosa guardi?'];
    sp.innerHTML = c ? spiegaDentro(gira ? 'Toccala ancora per <b>girarla</b>.' : punto(err || cosaC(c)[1]), cosaC(c)[0], galleria(c) ? pezzo(id, l ? r : 0) : fig(id)) : prima; sp.classList.toggle('lar', !!c && galleria(c));
    ok.disabled = !pronto; ok.textContent = !c ? 'Scegli una carta' : err ? 'Adesso no' : pronto ? o[1] : o[0]; via.disabled = !c;
  };
  carte.forEach(b => b.onclick = () => { T.tone(520, .05); c = c === b.dataset.c ? null : b.dataset.c; k = null; r = 0; modo = ''; rifai(); if (T.opz.aiuti) mostra(el, '.mm-p.si, .tb-b.si'); });
  ok.onclick = () => {
    const id = tipo(c); if (galleria(c)) return invia(['g', c, k, r]); if (modo === 'tomba') return invia(['a', c, 'tomba', k]); if (!GUARDA[id]) return invia(['a', c, k]);
    const riga = (d, t, f) => `<button class="btn alt" data-q="${d}"><span>${t}</span><em>${f}</em></button>`, l = GUARDA[id].filter(x => x !== 'tomba' || coperte(st).length);
    foglio('Cosa guardi?', `<div class="pp-lista mm-lista">${l.map(x => riga(x, COSAG[x], '')).join('')}</div>`, x => {
      if (x === 'tomba') return () => { modo = 'tomba'; k = null; rifai(); mostra(el, '.mm-p.si'); };
      if (x === 'persona') foglio('Chi guardi?', `<div class="pp-lista mm-lista">${st.nomi.map((_, p) => p === q ? '' : riga(p, nome(st, p), ped(st, p))).join('')}</div>`, p => () => invia(['a', c, x, +p]));
      else foglio('Quale tesoro?', `<div class="pp-lista mm-lista">${st.tesori.map(y => riga(y.i, UNT[y.che] + (mio.so['t' + y.i] ? `: vale ${mio.so['t' + y.i]}` : ''), `<i>${fig(y.che)}</i>`)).join('')}</div>`, y => () => invia(['a', c, x, +y]));
    });
  };
  via.onclick = () => {
    let l = [c]; T.sheet(`<h3>Quali butti?</h3><p>Una o due: ne peschi altrettante.</p>${mano(mio.m)}<div class="pz-piede"><button class="btn big" id="bt"></button></div>`, 'Butta', s => {
      const bt = s.querySelector('#bt'), giu = () => { s.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.c))); bt.disabled = !l.length; bt.textContent = l.length < 2 ? 'Buttala e pescane una' : 'Buttane 2 e pescane 2'; };
      s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const x = b.dataset.c; l = l.includes(x) ? l.filter(y => y !== x) : [...l, x].slice(-2); T.tone(520, .05); giu(); }); bt.onclick = () => { T.closeSheet(); invia(['b', l]); }; giu();
    });
  };
  rifai();
};
// si cammina: si tocca dove arrivare
const cammina = (st, q, mio) => (el, manda) => {
  const l = passi(st, q), pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), no = el.querySelector('#resta'), prima = sp.innerHTML; let k = null; const invia = x => { ok.disabled = no.disabled = true; ok.dataset.fermo = 1; manda(x); };
  const rifai = () => {
    pir.innerHTML = deserto(st, q, { si: Object.keys(l), su: k ? [k] : [], so: mio.so }); pir.querySelectorAll('.si').forEach(b => b.onclick = e => { e.stopPropagation(); T.tone(520, .05); k = k === b.dataset.k ? null : b.dataset.k; rifai(); }); if (!T.opz.aiuti) P.sbagliati(pir, 'Fin lì <b>non ci arrivi</b>', '.mm-p:not(.si)');
    const n = k && l[k].t, r = k && rimasti(st, k).length; sp.innerHTML = !k ? prima : n && mio.m.length ? `<p>Passi sulle <b>sabbie mobili</b>: perdi ${n > 1 ? `<b>${n}</b> carte` : '<b>una carta</b>'}.</p>` : !st.tav[k].t ? '<p>Apri la <b>tomba</b> e guardi cosa c\'è.</p>' : r ? '<p>Qui prendi un <b>tesoro</b>.</p>' : `<p>${{ cammello: 'Se parti da qui, il prossimo turno fai <b>5 passi</b>.', tenda: 'Torni alla tenda.' }[che(st.tav[k].t)] || (stretta(st.tav[k]) ? 'Finché resti qui, gli altri <b>non passano</b>.' : 'Ti fermi qui.')}</p>`; ok.disabled = !k; ok.textContent = k ? 'Vai qui' : 'Tocca dove andare';
  };
  ok.onclick = () => invia(['m', k]); no.onclick = () => invia('resta'); rifai(); mostra(el, '.mm-p:has(.io)');
};
const COME = { tesori: 'Tesori finiti!', carte: 'Le carte sono finite!' };
const chiEra = st => { const e = st.esito, l = st.nomi.map((_, q) => q).sort((a, b) => st.punti[b] - st.punti[a]); return `<ul class="mm-chi tb-chi">${l.map(q => `<li class="${st.finita && st.vince.includes(q) ? 'v' : ''}"><i>${figR(e.ruoli[q], st.col[q])}</i><b>${nome(st, q)}</b><span>${{ leale: 'Leale ' + st.col[q], spia: st.col[q] === 'blu' ? 'Spia dei verdi' : 'Spia dei blu', avido: 'Avido' }[e.ruoli[q]]}</span><u>${st.presi[q].map((x, i) => `<s>${fig(x.che)}<b>${e.val[q][i]}</b></s>`).join('')}</u>${st.finita ? `<em>${st.punti[q]}</em>` : e.presi[q] ? `<em>+${e.presi[q]}</em>` : ''}</li>`).join('')}</ul>`; };
const visto = (st, v) => v.che === 'persona' ? `<p class="mm-chie">${nome(st, v.p)} è…</p>${ruoloH(v.r, st.col[v.p], 'r-').replace(/<p>.*<\/p><\/div>$/, `<p>${{ leale: `Lavora davvero per la spedizione <b>${st.col[v.p]}</b>.`, avido: 'Quello che trova lo tiene <b>tutto per sé</b>.', spia: `Lavora per la spedizione <b>${ALTRO[st.col[v.p]]}</b>!` }[v.r]}</p></div>`)}`
  : v.che === 'tesoro' ? `<div class="mm-ruolo"><i>${fig(v.t)}</i><p class="lead">Questo tesoro vale</p><p class="n">${quanto(v.v)}</p></div>` : `<div class="mm-ruolo"><i class="l">${pezzo(v.t)}</i><p class="lead">Lì dentro c'è</p><p class="n">${COSE[che(v.t)][0]}</p><p>${punto(COSE[che(v.t)][1])}</p></div>`;
g.scena = (st, j, capo) => {
  const t = st.ora, mio = st.mio || { m: [], so: {}, val: [] }, k = st.tocca, q = j === null ? k : j, mia = t && t.chi && (j === null || t.chi.includes(j)), so = T.opz.aiuti ? mio.so : {}, M1 = { ...mio, so }, giroN = st.cfg.giri > 1 ? `giro ${st.giro} di ${st.cfg.giri}` : `mazzo ${st.mazzo}`, alto = el => el.querySelector('.stage').classList.add('alto');
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el); if (f) f(el, manda, nuovo); if (st.fase !== 'riepilogo' && !(t && t.f === 'muovi' && mia)) requestAnimationFrame(() => mostra(el, '.mm-p.nuova')); }, sotto = `<div class="mm-altri" data-vivo>${tesori(st)}${gente(st, j === null ? undefined : j)}</div>`, dock = (sopra, tasti) => `<div class="mm-dock">${sopra}</div>${tasti}`;
  if (st.fase === 'fine') return T.tavolo.vinta(st, chiEra(st), capo);
  if (st.fase === 'copri') return [`${riga2(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${nome(st, k)}</p></div><div class="mm-pir">${deserto(st)}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Sono io</button>', m()];
  if (st.fase === 'ruolo' || t && t.f === 'ruoli' && mia) return [`<div class="who mm-tu"><p class="lead">${st.cfg.tel ? 'Non' : `${nome(st, k)}, non`} farlo vedere: sei</p>${ruoloH(mio.r, st.col[q], 'r-')}</div>`, '<button class="btn big" id="ok" data-x="capito">Ho capito</button>', alto];
  if (st.fase === 'riepilogo') { const e = st.esito; return [`<div class="mm-esito"><i>${fig('tesoro')}</i><div><p class="n">${COME[e.come]}</p><p>${j === null ? 'Ecco chi eravate <b>davvero</b>.' : e.presi[j] ? `Hai fatto <b>${quanto(e.presi[j])}</b>. In tutto ne hai <b>${st.punti[j]}</b>.` : `Questa volta <b>niente</b> per te. In tutto hai <b>${quanto(st.punti[j])}</b>.`}${e.male ? ` La maledizione toglie <b>${quanto(e.male)}</b> ${T.ad(st.nomi[st.male])} ${nome(st, st.male)}.` : ''}</p></div></div>${chiEra(st)}<div class="mm-pir">${deserto(st, undefined, { ferma: true })}</div>`, j === null || capo ? `<button class="btn big" id="ok" data-x="avanti">${st.giro < st.cfg.giri ? `Giro ${st.giro + 1}` : 'Chi ha vinto?'}</button>` : '<p class="tocca">Tra poco si riparte</p>', m()]; }
  if (mia && t.f === 'visto') return [`<div class="who mm-tu">${visto(st, mio.vede)}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>', alto];
  if (mia) {
    const c = t.f === 'muovi', pir = `<div class="mm-pir" id="pir">${deserto(st, q, { so })}</div>`, n = quanti(st, q), qui = c && rimasti(st, st.dove[q]).length, cima = turno(true, c ? 'Dove vai?' : 'Tocca a te', j === null ? nome(st, k) : giroN);
    if (c) return [`${cima}${riga2(st, true)}${pir}${sotto}`, `${spiega(`${n > 3 ? 'Sei sul <b>cammello</b>: fai' : 'Fai'} fino a <b>${n} passi</b>.${qui ? ' Se resti, prendi un altro <b>tesoro</b>.' : ''}`)}<div class="mm-due"><button class="btn alt" id="resta">Resta qui</button><button class="btn big" id="ok" disabled>Tocca dove andare</button></div>`, m(cammina(st, q, M1))];
    return [`${cima}${riga2(st, true)}${pir}${sotto}`, dock(`${spiega('Tocca una <b>carta</b>. Dopo ti muovi.')}${mano(mio.m)}`, '<div class="mm-due"><button class="btn alt" id="butta">Butta</button><button class="btn big" id="ok" disabled>Scegli una carta</button></div>'), m(banco(st, q, M1))];
  }
  const testo = t.f === 'turno' ? `Tocca ${T.ad(st.nomi[k])} ${nome(st, k)}` : t.f === 'ruoli' ? 'Ognuno guarda chi è' : `${nome(st, t.chi[0])} ${t.f === 'muovi' ? 'cammina' : 'guarda di nascosto'}`;
  return [`${turno(false, testo, giroN)}${riga2(st, true)}${t.f === 'ruoli' ? T.contano(st, t.chi, '') : ''}<div class="mm-pir">${deserto(st, q, { so })}</div>${sotto}`, dock(`${spiega('Tocca una carta per sapere cosa fa.')}${mano(mio.m)}`, ''), m(el => { const sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, l = [...el.querySelectorAll('.mm-mano [data-c]')]; let c = null; l.forEach(b => b.onclick = () => { c = c === b.dataset.c ? null : b.dataset.c; T.tone(520, .05); l.forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); sp.innerHTML = c ? spiegaDentro(punto(cosaC(c)[1]), cosaC(c)[0], galleria(c) ? pezzo(tipo(c)) : fig(tipo(c))) : prima; sp.classList.toggle('lar', !!c && galleria(c)); }); })];
};
const gG = l => guida(l.map(t => [pezzo(t), ...COSE[che(t)]]), ' lar'), gA = l => guida(l.map(a => [fig(a), AZIONI[a][0], AZIONI[a][1]]));
Object.defineProperty(g, 'rules', { get: () => `<ol><li>Siete due spedizioni nel deserto, una <b>blu</b> e una <b>verde</b>. Cercate i tesori di <b>quattro tombe</b>.</li>
    <li>Ma non tutti sono sinceri: c'è chi è <b>avido</b> e chi fa la <b>spia</b>.</li>
    <li>Quando tocca a te: giochi una <b>carta</b> (o ne butti una o due), poi <b>cammini</b> fino a 3 passi, poi peschi.</li>
    <li>Se finisci il turno in una tomba prendi un <b>tesoro</b>. Dopo ${{ 1: 'un giro', 3: 'tre giri' }[+T.get('tombe', {}).giri] || 'due giri'} vince chi ha più <b>punti</b>.</li></ol>
    <h4>Chi potete essere</h4>${guida([['blu', 'leale'], ['avido', 'avido'], ['spiaverde', 'spia']].map(([f, r]) => [fig(f), ...CHISIETE[r]]))}
    <h4>Le piste</h4><p>Le strade devono <b>combaciare</b> con quelle accanto. Si possono girare <b>sottosopra</b>, mai di traverso.</p>${gG(['d-neso', 'd-ceo', 'd-gns', 'd-pns', 'd-lns', 'd-kneso'])}
    <h4>Le azioni</h4>${gA(Object.keys(AZIONI).filter(a => AZIONI[a][3] === 'tombe'))}
    <h4>Le tombe</h4><p>Il primo che ci entra la apre e si <b>ferma</b> lì.</p>${gG(['d-gemme', 'd-oro', 'd-argento', 'd-maledetta'])}
    <h4>I punti</h4><ol><li>I tesori sono <b>tanti quanti siete</b>. Quanto vale il tuo lo sai <b>solo tu</b>.</li><li>A fine giro ogni spedizione mette insieme i suoi e <b>divide</b>. Se avanza qualcosa, va a chi ha portato il tesoro più ricco.</li><li>L'avido tiene <b>solo i suoi</b>.</li></ol>
    <h4>Da sapere</h4><ol><li>Se resti in una tomba, al turno dopo prendi <b>un altro tesoro</b>.</li><li>Chi perde una carta nelle sabbie mobili gioca con <b>una in meno</b> fino a fine giro.</li><li>Finite le carte non ti muovi più. Il giro finisce quando nessuno ne ha, o quando sono finiti i <b>tesori</b>.</li><li>Il deserto ha i bordi: è largo <b>sette</b> carte e lungo undici.</li></ol>` });
T.scena.gioco(g);
// per la fuga dalla piramide (fuga.js)
T.tombe = { ALTRO, bordo, lato, sigle, riga2, figR, ped };
}
