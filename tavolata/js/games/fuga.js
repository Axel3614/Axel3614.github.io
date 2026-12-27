{
// Fuga dalla piramide (0.81.0): la piramide si riempie di sabbia e bisogna uscire con l'oro. Quattro porte agli angoli, una sola è l'uscita; ma nella tua squadra c'è chi lavora per gli altri. Meccanica di
// Saboteur The Dark Cave, dal regolamento ufficiale (docs/espansioni.md); carte e disegni della famiglia di «Chi è la mummia?» (T.mummia, disegni/piramide-fuga.js). Motore uguale agli altri tre:
// st.coda le cose da fare, FA[f] ne fa una e torna true se aspetta qualcuno, RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è.
// Qui non si sta su una carta ma in un posto della carta: 'x,y/posto' (grafo). st.dove: dove sta ognuno (null: è uscito). st.bestie: { scarabei: { pos, q, c } }. st.bordi: le ragnatele, 'x,y:S' → { q, c, n: turni }
const D = T.data.mummia, { CORRIDOI, AZIONI, AZIONIFUGA, COSE } = D, P = T.mummia, { tipo, che, galleria, OPP, xy, vicina, forma, uguali, ordina, pezzo, fig, punto } = P, { ALTRO, bordo, lato, sigle, riga2, figR, ped } = T.tombe;
const PORTE = ['f0-uscita', 'f0-buca', 'f0-scala', 'f0-vena'], BESTIE = { scarabei: ['Gli scarabei', 3], serpente: ['Il cobra', 4], ladra: ['La scimmietta', 5] };

const g = {
  id: 'fuga', min: 2, max: 8, name: 'Fuga dalla piramide', color: 'coral', meta: 'Da 2 a 8 · uscite, bestie e spie',
  icon: T.icon('<path d="M50 10L96 88H4z"/><path d="M36 88V66Q36 50 50 50T64 66V88z" fill="var(--c)"/><path d="M50 82V64M43 70l7-8 7 8" stroke-width="5" fill="none" stroke="currentColor"/>'),
  cosa: 'giocano dal loro telefono: nessuno vede chi siete', aiuti: 'Si accende dove puoi andare, e le porte che hai guardato restano segnate'
};
g.righe = c => `<div class="row"><span>La piramide</span>${T.seg('grande', [[0, 'Auto'], [3, 'Piccola'], [4, 'Grande']], c.grande || 0)}</div>`;
g.leggi = () => ({ grande: +(T.segv('grande') ?? 0), tel: T.on('tel') });

// ---- i posti di una galleria, nelle misure del disegno (300x200): uno per strada (1 passo), uno per uscita (2 passi), uno per uscita più uno in mezzo (3 passi). x: la cosa speciale, t: il cunicolo
const ESCI = { N: [150, 32], S: [150, 168], E: [262, 100], O: [38, 100] }, SPECIALI = ['buca', 'scaletta', 'vena', 'uscita'];
const postoX = f => { const m = [...'NESO'].filter(l => !f.includes(l)); return m.length === 1 ? ({ N: [150, 46], S: [150, 154], E: [238, 100], O: [62, 100] })[m[0]] : m.length === 2 && !/NS|EO/.test(m.join('')) ? [m.includes('E') ? 222 : 78, m.includes('S') ? 146 : 54] : m.length ? [76, 48] : [62, 44]; };
const punti = (f, liv, h) => {
  const p = {}, vie = f.split('|'); if (liv === 1 || h === 'partenza') { if (vie.length > 1) vie.forEach((v, i) => { p['ab'[i]] = [v.includes('E') ? 174 : 126, v.includes('N') ? 54 : 146]; }); else p.c = [150, 100]; }
  else { [...f.replace('|', '')].forEach(l => { p[l] = ESCI[l]; }); if (liv === 3) p.c = [150, 100]; else if (SPECIALI.includes(h)) p.x = postoX(f); }
  if (h === 'cunicolo') p.t = [150, 100]; return p;
};
// quali posti sono vicini fra loro (e cosa si paga), da quale si esce verso ogni lato, e dov'è la cosa speciale
const memo = {}, grafo = c => memo[c.t + (c.g || 0)] || (memo[c.t + (c.g || 0)] = (() => {
  const f = forma(c), liv = +c.t[1], h = che(c.t), vie = f.split('|'), r = { p: punti(f, liv, h), link: {}, esce: {}, x: null }, u = (a, b, va = '', torna = va) => { (r.link[a] = r.link[a] || []).push([b, va]); (r.link[b] = r.link[b] || []).push([a, torna]); };
  vie.forEach((v, i) => { const l = [...v]; if (!('N' in r.p || 'S' in r.p || 'E' in r.p || 'O' in r.p)) { l.forEach(x => { r.esce[x] = vie.length > 1 ? 'ab'[i] : 'c'; }); return; }
    l.forEach((x, n) => { r.esce[x] = x; if (r.p.c) u(x, 'c'); else l.slice(n + 1).forEach(y => u(x, y, h === 'passerella' && v.includes('N') ? 'carta' : '')); }); });
  if (r.p.x) { r.x = 'x'; Object.keys(r.esce).forEach(x => u(x, 'x')); } else if (SPECIALI.includes(h) || h === 'partenza') r.x = 'c';
  if (r.p.t) (r.p.a ? ['a', 'b'] : Object.keys(r.esce)).forEach(x => u(x, 't', 'oro', '')); return r;
})());

// ---- la rete delle gallerie
const scoperte = st => Object.keys(st.tav).filter(k => st.tav[k].t), coperte = st => Object.keys(st.tav).filter(k => !st.tav[k].t), dentro = (st, k) => { const [x, y] = xy(k); return Math.abs(x) <= st.r && Math.abs(y) <= st.r; }, lati = c => [...forma(c).replace('|', '')];
const speciali = (st, h) => scoperte(st).filter(k => h.includes(che(st.tav[k].t))).map(k => `${k}/${grafo(st.tav[k]).x}`), buche = st => speciali(st, ['buca']), scale = st => speciali(st, ['scaletta', 'partenza']), carta = p => p.split('/')[0], cosaQui = (st, p) => { const c = st.tav[carta(p)]; return c && c.t && grafo(c).x === p.split('/')[1] ? che(c.t) : ''; };
const puo = (st, k, t, r) => { if (st.tav[k] || !dentro(st, k)) return false; const c = { t, g: r }; let ok = false; for (const l of 'NESO') { const d = st.tav[vicina(k, l)]; if (!d || !d.t) continue; const io = lati(c).includes(l); if (io !== lati(d).includes(OPP[l])) return false; if (io) ok = true; } return ok; };
const posti = (st, t) => { const l = {}; new Set(scoperte(st).flatMap(k => [...'NESO'].map(d => vicina(k, d)))).forEach(k => { const v = (uguali(t) ? [0] : [0, 1]).filter(r => puo(st, k, t, r)); if (v.length) l[k] = v; }); return l; };
const bordiLiberi = st => [...new Set(scoperte(st).flatMap(k => lati(st.tav[k]).filter(l => dentro(st, vicina(k, l))).map(l => bordo(k, l))))].filter(b => !st.bordi[b]);
// i posti accanto a uno: nella carta, nella carta vicina (se non c'è una ragnatela), o da una scala all'altra. Una porta chiusa è 'x,y/?', con il lato da cui si entra
const accanto = (st, p) => {
  const [k, n] = p.split('/'), G = grafo(st.tav[k]), l = (G.link[n] || []).map(([m, paga]) => ({ a: `${k}/${m}`, paga }));
  for (const e in G.esce) if (G.esce[e] === n) { const v = vicina(k, e), d = st.tav[v]; if (!d || st.bordi[bordo(k, e)]) continue; if (!d.t) l.push({ a: v + '/?', da: OPP[e] }); else { const m = grafo(d).esce[OPP[e]]; if (m) l.push({ a: `${v}/${m}` }); } }
  if (['scaletta', 'partenza'].includes(cosaQui(st, p))) scale(st).forEach(a => { if (a !== p) l.push({ a }); }); return l;
};
const andato = (st, q) => (st.via || []).includes(q), gente = (st, p) => st.dove.map((d, q) => d === p && !andato(st, q) ? q : -1).filter(q => q >= 0), bestieIn = (st, p) => Object.keys(st.bestie).filter(b => st.bestie[b].pos === p);
const davanti = (st, q, a) => st.davanti[q].some(c => tipo(c) === a), dentroP = st => st.nomi.map((_, q) => q).filter(q => st.dove[q] !== null && !andato(st, q));
// dove arriva q con n passi, spendendo il meno possibile: { posto: { n: passi, w: quanto costa, via: [tutti i posti] } }. Davanti a una porta, a una bestia o all'uscita ci si ferma
const passi = (st, q, n) => {
  const l = {}, da = st.dove[q]; let ora = { [da]: { w: 0, via: [] } };
  for (let i = 1; i <= n; i++) {
    const dopo = {}; for (const p in ora) for (const v of accanto(st, p)) {
      if (v.a === da) continue; const x = { n: i, w: ora[p].w + (v.paga === 'oro' ? st.oro[q] > 0 ? 4 : 0 : v.paga ? 1 : 0), via: [...ora[p].via, v] };
      if (!l[v.a] || l[v.a].w > x.w) l[v.a] = x; if (!v.da && !bestieIn(st, v.a).length && cosaQui(st, v.a) !== 'uscita' && (!dopo[v.a] || dopo[v.a].w > x.w)) dopo[v.a] = x;
    } ora = dopo;
  }
  return l;
};
// dove arriva una bestia: da ogni buca, o da dov'è già. Appena incontra qualcuno si ferma; non apre porte e non esce
const giroB = (st, b) => {
  const B = st.bestie[b], l = {}, visti = new Set(), parti = B ? [B.pos] : buche(st); let ora = [];
  parti.forEach(p => { const c = gente(st, p).length; if (!B || !c) l[p] = 0; if (B || !c) { ora.push(p); visti.add(p); } });
  for (let i = 1; i <= BESTIE[b][1]; i++) { const dopo = []; ora.forEach(p => accanto(st, p).forEach(({ a, da }) => { if (da || cosaQui(st, a) === 'uscita') return; if (!(a in l)) l[a] = i; if (!visti.has(a) && !gente(st, a).length) { visti.add(a); dopo.push(a); } })); ora = dopo; }
  return l;
};
// le ragnatele accanto a dove sta q, da bruciare con la fiaccola
const brucia = (st, q) => { if (!davanti(st, q, 'fiaccola') || st.dove[q] === null) return []; const [k, n] = st.dove[q].split('/'), G = grafo(st.tav[k]); return Object.keys(G.esce).filter(l => G.esce[l] === n).map(l => bordo(k, l)).filter(b => st.bordi[b]); };
const lui = (st, q) => st.nomi[q], alui = (st, q) => `${T.ad(st.nomi[q])} ${st.nomi[q]}`, squadra = (st, q) => st.segreto.ruoli[q] === 'spia' ? ALTRO[st.col[q]] : st.col[q], somma = l => l.reduce((a, b) => a + b, 0);
const caselle = (st, a) => a === 'franata' ? scoperte(st).filter(k => st.tav[k].c && ![...st.dove, ...Object.values(st.bestie).map(b => b.pos)].some(p => p && carta(p) === k)) : null;
// a chi si può dare o fare qualcosa (null: non serve una persona)
const persone = (st, q, a) => a === 'sandali' ? dentroP(st).filter(p => !davanti(st, p, a)) : a === 'fiaccola' ? dentroP(st) : a === 'baratto' ? st.nomi.map((_, p) => p).filter(p => p !== q && !andato(st, p)) : null;
const no = (st, q, c) => {
  const a = tipo(c), p = persone(st, q, a), k = caselle(st, a); if (galleria(c)) return Object.keys(posti(st, a)).length ? '' : 'Adesso non c\'è un posto dove sta bene';
  if (BESTIE[a]) return st.bestie[a] || buche(st).length ? Object.keys(giroB(st, a)).length ? '' : 'Adesso non può muoversi' : 'Non c\'è ancora una <b>buca</b> da cui farla uscire'; if (a === 'tela') return bordiLiberi(st).length ? '' : 'Non c\'è una strada libera'; return p && !p.length || k && !k.length ? 'Adesso non serve <b>a nessuno</b>' : '';
};

// ---- le carte e il diario
const dillo = (st, t) => { st.diario.push(t); if (st.diario.length > 16) st.diario.shift(); }, leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; }, butta = (st, c) => st.segreto.scarti.push(c);
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; }, pesca = (st, q, n = 1) => { const S = st.segreto; for (; n > 0 && S.mazzo.length; n--) S.mani[q].push(S.mazzo.pop()); };
const perde = (st, q) => { const m = st.segreto.mani[q]; if (!m.length) return false; const c = T.pick(m); leva(m, c); butta(st, c); return true; }, consuma = (st, q, a) => { const c = st.davanti[q].find(x => tipo(x) === a); leva(st.davanti[q], c); butta(st, c); }, via1 = (st, b) => { butta(st, st.bestie[b].c); delete st.bestie[b]; }, stacca = (st, b) => { butta(st, st.bordi[b].c); delete st.bordi[b]; };
const svela = (st, q) => { st.svelati[q] = st.segreto.ruoli[q]; };
// una bestia incontra qualcuno. La fiaccola si usa da sola, e salva tutti quelli che sono lì
const attacca = (st, b, l) => {
  const f = l.find(q => davanti(st, q, 'fiaccola')); st.suono = 'no'; if (f !== undefined) { consuma(st, f, 'fiaccola'); via1(st, b); dillo(st, `La fiaccola di ${lui(st, f)} fa scappare *${BESTIE[b][0].toLowerCase()}*`); return; }
  l.forEach(q => { if (b === 'scarabei') dillo(st, perde(st, q) ? `*Gli scarabei* addosso ${alui(st, q)}: perde una carta` : `*Gli scarabei* addosso ${alui(st, q)}, che non ha più carte`); else if (b === 'serpente') { st.fermo[q] = 1; dillo(st, `*Il cobra* morde ${lui(st, q)}: per un turno non si muove`); } else if (st.oro[q] > 0) { st.oro[q]--; dillo(st, `*La scimmietta* ruba una pepita ${alui(st, q)}`); } else dillo(st, `*La scimmietta* non trova niente da rubare ${alui(st, q)}`); });
};
const chiedi = (st, t) => { if (!t.chi.length) return false; st.ora = t; st.tocca = st.cfg.tel && t.ins ? undefined : t.chi[0]; st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const MANO = n => n < 5 ? [5] : n < 7 ? [4, 1] : [3, 2];
const FA = {
  // una partita sola. Le squadre: in 2 uno contro uno; in 3 e 4 siete tutti dello stesso colore, ma due carte su quattro sono spie; da 5 in su tre leali e una spia per colore, date a caso
  giro: st => {
    const S = st.segreto, n = st.nomi.length, c = T.pick(['blu', 'verde']), uno = (c, l, s) => [...Array(l).fill([c, 'leale']), ...Array(s).fill([c, 'spia'])], chi = T.shuffle(n === 2 ? [...uno('blu', 1, 0), ...uno('verde', 1, 0)] : n < 5 ? uno(c, 2, 2) : [...uno('blu', 3, 1), ...uno('verde', 3, 1)]);
    st.col = chi.slice(0, n).map(x => x[0]); S.ruoli = chi.slice(0, n).map(x => x[1]); S.avanzi = chi.slice(n); S.letto = st.nomi.map(() => false); st.r = st.cfg.grande || (n < 6 ? 4 : 3);
    st.tav = { '0,0': { t: 'f0-partenza', g: 0 } }; S.sotto = {}; const p = T.shuffle(PORTE); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], i) => { const k = `${x * st.r},${y * st.r}`; st.tav[k] = { su: 'tomba' }; S.sotto[k] = p[i]; });
    // tre mazzi, cinque carte tolte da ognuno senza guardarle: si pesca prima dal primo, poi dal secondo, poi dal terzo
    const mz = S.tutte.map(l => T.shuffle(l).slice(5)); S.mani = st.nomi.map(() => MANO(n).flatMap((x, i) => mz[i].splice(0, x))); S.mazzo = [...mz[2], ...mz[1], ...mz[0]]; S.scarti = []; S.visti = st.nomi.map(() => ({})); S.vede = null;
    Object.assign(st, { dove: st.nomi.map(() => '0,0/c'), oro: st.nomi.map(() => 3), davanti: st.nomi.map(() => []), fermo: st.nomi.map(() => 0), svelati: st.nomi.map(() => ''), fuori: [], bestie: {}, bordi: {}, vene: {}, sfingi: [], nuova: null, guardata: null, altro: null });
    const q = T.rnd(n); dillo(st, `Comincia ${lui(st, q)}`); st.coda = [{ f: 'ruoli', chi: st.nomi.map((_, p) => p) }, { f: 'turno', chi: [q] }];
  },
  ruoli: (st, t) => { if (!st.cfg.tel) return; t.ins = 1; return chiedi(st, t); },
  turno: (st, t) => { if (!t.chi.length) return; st.pesca = 1; st.altro = null; return chiedi(st, t); }, visto: chiedi,
  muovi: (st, t) => { const q = t.chi[0]; if (q === undefined || st.dove[q] === null) return; if (st.fermo[q]) { st.fermo[q] = 0; dillo(st, `${lui(st, q)} non può muoversi: colpa del *cobra*`); return; } return (Object.keys(passi(st, q, t.n)).length || brucia(st, q).length) && chiedi(st, t); },
  fine: (st, { q }) => { if (st.altro !== null) pesca(st, st.altro); else pesca(st, q, st.pesca); st.coda.unshift({ f: 'prossimo', da: q }); },
  // quando torna il turno di qualcuno le sue bestie se ne vanno e le sue ragnatele si consumano, anche se non ha più carte
  prossimo: (st, { da }) => {
    const n = st.nomi.length; st.ha = null;
    for (let i = 1; i <= n; i++) { const q = (da + i) % n; Object.keys(st.bestie).forEach(b => { if (st.bestie[b].q === q) via1(st, b); }); Object.keys(st.bordi).forEach(b => { if (st.bordi[b].q === q && --st.bordi[b].n < 1) stacca(st, b); }); if (!andato(st, q) && st.segreto.mani[q].length) { st.coda.unshift({ f: 'turno', chi: [q] }); return; } st.fermo[q] = 0; }
    st.esito = { come: 'carte' }; st.coda = [{ f: 'chiudi' }];
  },
  // l'oro portato fuori da chi lavora per una squadra, per quanti lavorano per l'altra. In parità vince la squadra del primo uscito
  chiudi: st => {
    const sq = st.nomi.map((_, q) => squadra(st, q)), val = {}; for (const c of ['blu', 'verde']) { const oro = somma(st.fuori.filter(q => sq[q] === c).map(q => st.oro[q])), per = sq.filter(x => x !== c).length; val[c] = { oro, per, tot: oro * per }; }
    const v = val.blu.tot === val.verde.tot ? st.fuori.length ? sq[st.fuori[0]] : null : val.blu.tot > val.verde.tot ? 'blu' : 'verde'; st.esito = { ...st.esito, ruoli: st.segreto.ruoli.slice(), sq, val, v }; st.ora = null; return T.tavolo.finita(st, st.nomi.map((_, q) => q).filter(q => sq[q] === v));
  }
};
// si apre una porta, girata in modo che ci si entri e che combaci il più possibile. Poi ci si ferma sul primo posto
const apri = (st, q, k, da) => {
  const S = st.segreto, t = S.sotto[k], voto = r => { const f = lati({ t, g: r }); return (f.includes(da) ? 10 : 0) + [...'NESO'].filter(l => { const d = st.tav[vicina(k, l)]; return d && d.t && f.includes(l) === lati(d).includes(OPP[l]); }).length; };
  delete S.sotto[k]; st.tav[k] = { t, g: voto(1) > voto(0) ? 1 : 0, su: 'tomba' }; st.nuova = k; st.dove[q] = `${k}/${da}`; if (che(t) === 'vena') st.vene[k] = 1; st.suono = che(t) === 'uscita' ? 'si' : 'no'; dillo(st, `${lui(st, q)} apre una porta: ${{ uscita: 'è *l\'uscita*!', buca: 'c\'è *una buca*', scaletta: 'c\'è *una scala*', vena: 'c\'è *una vena d\'oro*' }[che(t)]}`);
};
const esce = (st, q) => {
  const S = st.segreto; st.dove[q] = null; st.fuori.push(q); svela(st, q); st.suono = 'vince'; dillo(st, `*${lui(st, q)} è fuori*, con ${st.oro[q] === 1 ? 'una pepita' : st.oro[q] + ' pepite'}!`);
  if (['blu', 'verde'].some(c => { const l = st.nomi.map((_, p) => p).filter(p => squadra(st, p) === c); return l.length && l.every(p => st.fuori.includes(p)); })) { st.esito = { come: 'fuori' }; st.coda = [{ f: 'chiudi' }]; return; }
  // il primo che esce guarda le carte squadra avanzate: così sa in quanti siete per parte
  if (st.fuori.length === 1 && S.avanzi.length) { S.vede = { che: 'avanzi', l: S.avanzi }; S.visti[q].avanzi = S.avanzi; st.coda.unshift({ f: 'visto', chi: [q] }); }
};

// ---- cosa può fare chi è di turno. Prima si controlla tutto, poi si cambia
const mio = (st, q, c) => typeof c === 'string' && st.segreto.mani[q].includes(c);
const RISP = {
  ruoli: (st, t, q, x) => x === 'capito', visto: (st, t, q, x) => { if (x !== 'ok') return; st.segreto.vede = null; st.guardata = null; return true; },
  muovi: (st, t, q, x) => {
    if (x === 'resta') return true; if (!Array.isArray(x) || typeof x[1] !== 'string') return; const [f, a] = x;
    if (f === 't') { if (!brucia(st, q).includes(a)) return; consuma(st, q, 'fiaccola'); if (--st.bordi[a].n < 1) stacca(st, a); st.suono = 'si'; dillo(st, `${lui(st, q)} ${st.bordi[a] ? 'brucia mezza' : 'brucia una'} *ragnatela*`); st.coda.unshift({ f: 'muovi', chi: [q], n: t.n }); return true; }
    const l = passi(st, q, t.n); if (f !== 'm' || !Object.hasOwn(l, a)) return; const p = l[a], fine = p.via[p.via.length - 1], [k] = a.split('/'); let carte = 0, oro = 0;
    p.via.forEach(v => { if (v.paga === 'oro' && st.oro[q] > 0) { st.oro[q]--; oro++; } else if (v.paga === 'carta' && perde(st, q)) carte++; }); st.suono = carte + oro ? 'no' : 'tic';
    if (oro) dillo(st, `${lui(st, q)} passa dal *cunicolo* e lascia ${oro > 1 ? oro + ' pepite' : 'una pepita'}`); if (carte) dillo(st, `${lui(st, q)} passa sulla *passerella* e perde ${carte > 1 ? carte + ' carte' : 'una carta'}`);
    if (fine.da) { apri(st, q, k, fine.da); return true; } st.dove[q] = a; if (cosaQui(st, a) === 'uscita') { esce(st, q); return true; }
    const b = bestieIn(st, a); if (b.length) { b.forEach(y => attacca(st, y, [q])); return true; }
    if (cosaQui(st, a) === 'vena' && st.vene[k]) { delete st.vene[k]; st.oro[q]++; svela(st, q); st.suono = 'si'; dillo(st, `${lui(st, q)} prende una *pepita*, e fa vedere chi è`); return true; }
    if (t.n > p.n && brucia(st, q).length) st.coda.unshift({ f: 'muovi', chi: [q], n: t.n - p.n }); return true;
  },
  turno: (st, t, q, x) => {
    if (!Array.isArray(x)) return; const S = st.segreto, m = S.mani[q], [f, a, b, r] = x, via = (...y) => { st.coda.unshift(...y, { f: 'muovi', chi: [q], n: 3 + (davanti(st, q, 'sandali') ? 1 : 0) }, { f: 'fine', q }); return true; }, usa = (t, tiene) => { leva(m, a); if (!tiene) butta(st, a); st.suono = 'tic'; dillo(st, `${lui(st, q)} ${t}`); };
    if (f === 'b') { const l = Array.isArray(a) ? [...new Set(a)] : []; if (!l.length || l.length > 2 || !l.every(c => mio(st, q, c))) return; l.forEach(c => { leva(m, c); butta(st, c); }); st.suono = 'tic'; st.pesca = l.length; dillo(st, `${lui(st, q)} butta ${l.length > 1 ? 'due carte' : 'una carta'}`); return via(); }
    if (!mio(st, q, a) || no(st, q, a)) return; const id = tipo(a);
    if (f === 'g') { const l = galleria(a) ? posti(st, id) : {}; if (!Object.hasOwn(l, b) || !l[b].includes(r)) return; usa({ buca: 'scava, e trova *una buca*', scaletta: 'scava, e trova *una scala*', vena: 'scava, e trova *una vena d\'oro*' }[che(id)] || 'mette una galleria', 1); st.tav[b] = { t: id, g: r, c: a }; if (che(id) === 'vena') st.vene[b] = 1; st.nuova = b; return via(); }
    if (f !== 'a' || galleria(a)) return; const pp = persone(st, q, id);
    if (pp) { if (!pp.includes(b)) return; const se = b === q; if (id === 'baratto') { usa(`scambia tutte le carte con *${lui(st, b)}*`); [S.mani[q], S.mani[b]] = [S.mani[b], S.mani[q]]; st.altro = b; } else { usa(`${se ? 'prende' : 'dà'} ${id === 'sandali' ? 'i *sandali veloci*' : 'la *fiaccola*'}${se ? '' : ' ' + alui(st, b)}`, 1); st.davanti[b].push(a); } return via(); }
    if (id === 'franata') { if (!caselle(st, id).includes(b)) return; usa('fa cadere una *galleria*'); butta(st, st.tav[b].c); delete st.tav[b]; delete st.vene[b]; for (const l of 'NESO') if (!st.tav[vicina(b, l)] && st.bordi[bordo(b, l)]) stacca(st, bordo(b, l)); st.suono = 'boom'; return via(); }
    if (id === 'tela') { if (!bordiLiberi(st).includes(b)) return; usa('mette una *ragnatela*', 1); st.bordi[b] = { q, c: a, n: 2 }; st.suono = 'no'; return via(); }
    if (BESTIE[id]) { if (typeof b !== 'string' || !Object.hasOwn(giroB(st, id), b)) return; const l = gente(st, b); if (st.bestie[id]) via1(st, id); usa(`${{ scarabei: 'chiama *gli scarabei*', serpente: 'chiama *il cobra*', ladra: 'chiama *la scimmietta*' }[id]}`, 1); st.bestie[id] = { pos: b, q, c: a }; if (l.length) attacca(st, id, l); return via(); }
    const v = S.visti[q]; if (b === 'tomba') { if (!coperte(st).includes(r)) return; usa('guarda dietro una *porta*'); S.vede = { che: b, t: S.sotto[r] }; v[r] = S.sotto[r]; st.guardata = r; }
    else { if (b !== 'persona' || !Number.isInteger(r) || r === q || !S.ruoli[r]) return; usa(`guarda chi è *${lui(st, r)}*`); S.vede = { che: b, p: r, r: S.ruoli[r] }; v['p' + r] = S.ruoli[r]; }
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
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, copie = o => Object.entries(o).flatMap(([id, x]) => Array.from({ length: x }, (_, i) => `${id}.${i}`)), quante = {}, tutte = AZIONIFUGA.map((o, i) => [...copie(Object.fromEntries(Object.entries(CORRIDOI).filter(([k]) => k[1] === String(i + 1)).map(([k, x]) => [k, x[1]]))), ...Object.entries(o).flatMap(([id, x]) => Array.from({ length: x }, () => `${id}.${quante[id] = (quante[id] ?? -1) + 1}`))]);
  const st = { cfg: { ...cfg, grande: [3, 4].includes(cfg.grande) ? cfg.grande : 0 }, nomi, sigle: sigle(nomi), coda: [], ora: null, esito: null, ha: null, diario: [], vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : nomi.map(() => 0), segreto: { tutte } }; avanti(st); return st;
};
g.privato = (st, j) => { const q = j === null ? st.tocca : j, S = st.segreto; return q === undefined ? { m: [], so: {} } : { m: ordina(S.mani[q]), r: S.ruoli[q], so: S.visti[q], vede: st.ora && st.ora.f === 'visto' && st.ora.chi.includes(q) ? S.vede : null }; };
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (st.fase === 'copri') { if (x !== 'vedi' && x !== 'salta' || j !== null && x === 'vedi') return; if (x === 'vedi') { st.ha = st.tocca; st.fase = st.segreto.letto[st.tocca] ? t.f : 'ruolo'; return true; } }
  if (st.fase === 'ruolo') { if (x !== 'capito') return; st.segreto.letto[st.tocca] = true; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; (st.cfg.tel ? t.chi.slice() : [t.chi[0]]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); st.coda.unshift(t); return avanti(st); }
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !risponde(st, t, q, x)) return; st.coda.unshift(t); avanti(st); return t.ins && st.cfg.tel && st.ora === t ? 'resta' : true;
};
g.prova = { passi, giroB, grafo, puo, posti, no, caselle, coperte, bordo, bordiLiberi, brucia, persone, buche, cosaQui, squadra, avanti, tipo, galleria, che, BESTIE };
// ---- le schermate
const { spiega, turno, dentro: spiegaDentro } = T.tavolo, { cosaC, mano, foglio, mostra, frase, guida } = P, nome = (st, q) => T.esc(st.nomi[q]), PL = { blu: 'blu', verde: 'verdi' }, pepite = n => n === 1 ? 'una pepita' : `${n} pepite`;
const cosaR = (r, c) => r === 'spia' ? `Fai finta di essere ${c}, ma lavori per i <b>${PL[ALTRO[c]]}</b>: l'oro che porti fuori è loro` : `Lavori per i <b>${PL[c]}</b>: porta fuori più oro che puoi`;
const cosaB = b => fig('b-' + b), presa = (st, k) => che(st.tav[k].t) === 'vena' && !st.vene[k] ? 'presa' : undefined, dove = (st, p) => { const [k, n] = p.split('/'); return n === '?' ? [150, 100] : grafo(st.tav[k]).p[n]; };
// la mappa intera non sta in larghezza: le file ancora vuote sono strisce sottili coi puntini, e il resto si trascina di lato. Pedine e bestie stanno in uno strato sopra le carte, nel posto preciso
// o.si: le carte da toccare; o.su: quella toccata; o.nodi: i posti da toccare, o.nodo: quello toccato; o.prova: { k, t, g } la galleria che si sta provando; o.so: cosa ho visto io; o.b, o.bsu: le strade
const mappa = (st, io, o = {}) => {
  const { si = [], su, nodi, nodo, prova, so = {}, b = [], bsu, ferma } = o, R = st.r, ch = ferma ? [] : [...new Set(scoperte(st).flatMap(k => lati(st.tav[k]).map(l => vicina(k, l))))].filter(k => !st.tav[k] && dentro(st, k)), tutte = [...Object.keys(st.tav), ...ch].map(xy), pezzi = [];
  const piene = i => Array.from({ length: 2 * R + 1 }, (_, n) => tutte.some(p => p[i] === n - R)), C = piene(0), F = piene(1), area = k => { const [x, y] = xy(k); return `grid-area:${y + R + 1}/${x + R + 1}`; }, traccia = (l, w) => l.map(x => x ? w : 'var(--v)').join(' ');
  C.forEach((x, i) => { if (!x) pezzi.push(`<u class="v" style="grid-area:1/${i + 1}/-1/auto"></u>`); }); F.forEach((x, i) => { if (!x) pezzi.push(`<u class="o" style="grid-area:${i + 1}/1/auto/-1"></u>`); });
  const cella = (k, classe, d, dice) => { const x = si.includes(k); pezzi.push(`<button class="mm-p ${classe}${x ? ' si' : ''}${su === k ? ' su' : ''}${st.guardata === k ? ' occhio' : ''}" data-k="${k}" style="${area(k)}" aria-label="${dice}"${x || st.tav[k] ? '' : ' disabled'}>${d}</button>`); };
  ch.forEach(k => { const c = prova && prova.k === k; cella(k, c ? 'prova' : 'v', c ? pezzo(prova.t, prova.g) : '', c ? 'La tua galleria' : 'Si può scavare'); });
  Object.entries(st.tav).forEach(([k, c]) => cella(k, `${st.nuova === k ? 'nuova' : ''}${c.t ? '' : ' dorso'}`, c.t ? pezzo(c.t, c.g, presa(st, k)) : pezzo('dorso-tomba') + (so[k] ? `<i class="mm-so">${pezzo(so[k])}</i>` : ''), c.t ? COSE[che(c.t)][0] : 'Una porta chiusa'));
  const qui = {}, metti = p => { const [k] = p.split('/'); (qui[k] = qui[k] || {})[p] = 1; }; [...st.dove.filter((d, q) => d && !andato(st, q)), ...Object.values(st.bestie).map(x => x.pos), ...nodi || []].forEach(metti);
  Object.entries(qui).forEach(([k, l]) => pezzi.push(`<span class="fg-s" style="${area(k)}">${Object.keys(l).map(p => { const [x, y] = dove(st, p), chi = gente(st, p), bs = bestieIn(st, p), n = chi.length + bs.length, s = `style="--x:${x / 3}%;--y:${y / 2}%;--q:${n < 3 ? n : Math.ceil(n / 2)}"`, z = `${nodi && nodi.includes(p) ? ' si' : ''}${p === nodo ? ' su' : ''}`; return n ? `<span class="fg-q n${Math.min(n, 4)}${chi.includes(io) ? ' mio' : ''}${z}" ${s}>${bs.map(w => `<i class="fg-b">${cosaB(w)}</i>`).join('')}${chi.map(q => ped(st, q, io)).join('')}</span>` : `<i class="fg-d${z}" ${s}></i>`; }).join('')}</span>`));
  const B = (x, classe, d) => { const [k, l] = lato(st, x), t = classe ? 'button' : 'i'; pezzi.push(`<${t} class="tb-b ${l}${classe}" data-b="${x}" style="${area(k)}"${classe ? ' aria-label="Questa strada"' : ''}>${d}</${t}>`); };
  new Set([...Object.keys(st.bordi), ...b]).forEach(x => { const w = st.bordi[x]; B(x, b.includes(x) ? ` si${w ? ' tela' : ''}${bsu === x ? ' su' : ''}` : '', w || bsu === x ? fig('b-tela') + (w ? `<b>${w.n}</b>` : '') : ''); });
  return `<div class="mm-tav fg-tav" style="--n:${C.filter(x => x).length};--r:${F.filter(x => x).length};grid-template:${traccia(F, 'auto')}/${traccia(C, `minmax(${C.filter(x => x).length < 6 ? '56px' : 'var(--w)'},1fr)`)}">${pezzi.join('')}</div>`;
};
// quale posto si voleva toccare: il più vicino al dito; toccando ancora, il prossimo della stessa carta
const tocco = (st, e, l, ora) => {
  const b = e.currentTarget, qui = l.filter(p => carta(p) === b.dataset.k), r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300, y = (e.clientY - r.top) / r.height * 200, d = p => { const [a, c] = dove(st, p); return Math.hypot(a - x, c - y); }, v = e.detail ? qui.slice().sort((a, c) => d(a) - d(c))[0] : ora;
  return !v || v === ora ? qui[(qui.indexOf(ora) + 1) % qui.length] : v;
};
const cartaDi = l => [...new Set(l.map(carta))], centra = (el, cosa) => { const z = el.querySelector('.fg-pir'), x = z && z.querySelector(cosa); if (!x) return; const a = z.getBoundingClientRect(), b = x.getBoundingClientRect(); z.scrollLeft += b.left - a.left - (a.width - b.width) / 2; };
// se i posti da toccare sono tutti fuori vista, di lato, si va dal primo
const inquadra = el => { if (!T.opz.aiuti) return; mostra(el, '.mm-p.si, .tb-b.si'); const z = el.querySelector('.fg-pir').getBoundingClientRect(), l = [...el.querySelectorAll('.fg-pir .si')].map(x => x.getBoundingClientRect()); if (l.length && !l.some(x => x.left >= z.left && x.right <= z.right)) centra(el, '.fg-pir .si'); };
const folla = (st, io) => `<ul class="mm-gente tb-g fg-g">${st.nomi.map((_, q) => `<li><button data-chi="${q}" class="${st.col[q]}${st.tocca === q ? ' y' : ''}${andato(st, q) ? ' x' : ''}">${ped(st, q, io)}<span>${q === io ? 'Tu' : nome(st, q)}</span><b class="num" aria-label="${st.quante[q]} carte">${st.quante[q]}</b><em><s>${st.oro[q]}</s>${st.dove[q] === null ? `<i>${fig('fuori')}</i>` : ''}${st.svelati[q] ? `<i>${figR(st.svelati[q], st.col[q])}</i>` : ''}${st.dove[q] === null ? '' : `${st.fermo[q] ? `<i>${cosaB('serpente')}</i>` : ''}${st.davanti[q].map(c => `<i>${fig(tipo(c))}</i>`).join('')}`}</em></button></li>`).join('')}</ul>`;
const ruoloH = (r, c, pre) => `<div class="mm-ruolo"><i>${figR(r, c, pre)}</i><p class="n">${r === 'spia' ? 'Spia' : `Leale ${c}`}</p><p>${punto(cosaR(r, c))}</p></div>`, chiR = (r, c) => r === 'spia' ? `Spia dei ${PL[ALTRO[c]]}` : `Leale ${c}`;
const ascolta = el => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), st = v && v.st; if (!st || !st.tav) return; const q = v.j === null ? st.tocca : v.j, m = st.mio || {}, so = T.opz.aiuti ? m.so || {} : {}, c = e.target.closest('[data-chi]'), b = e.target.closest('.mm-p:not(.si)'), X = '<button class="btn" data-close>Chiudi</button>';
  if (c) { const p = +c.dataset.chi, n = st.quante[p], r = st.svelati[p] || p !== q && so['p' + p]; T.sheet(`<h3>${nome(st, p)}</h3><p>${st.dove[p] === null ? 'È <b>fuori</b> dalla piramide, con' : 'Ha'} <b>${pepite(st.oro[p])}</b> e ${n === 1 ? 'una carta' : `<b>${n}</b> carte`} in mano.</p>${st.fermo[p] ? '<p>È stato morso dal <b>cobra</b>: il prossimo turno non si muove.</p>' : ''}${r ? `<p>È <b>${chiR(r, st.col[p]).toLowerCase()}</b>.</p>` : `<p>Dice di essere <b>${st.col[p]}</b>.</p>`}${st.davanti[p].length ? guida(st.davanti[p].map(c => [fig(tipo(c)), ...cosaC(c)])) : ''}${X}`, st.nomi[p]); }
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div>${X}`, 'Cosa è successo');
  else if (e.target.closest('[data-io]') && m.r) T.sheet(`<h3>Chi sei</h3>${ruoloH(m.r, st.col[q], 'r-')}${so.avanzi ? `<p>${avanzi(so.avanzi)}</p>` : ''}${X}`, 'Chi sei');
  else if (b && st.tav[b.dataset.k]) { const k = b.dataset.k, d = st.tav[k], [n, tx] = d.t ? presa(st, k) ? ['Vena vuota', 'L\'oro l\'ha già preso qualcuno'] : COSE[che(d.t)] : ['Una porta chiusa', 'Dietro una delle quattro c\'è l\'<b>uscita</b>. Si apre quando ci arriva qualcuno'], l = st.dove.map((x, p) => x && carta(x) === k ? nome(st, p) : 0).filter(Boolean), bs = Object.keys(st.bestie).filter(y => carta(st.bestie[y].pos) === k); T.sheet(`<h3>${n}</h3><div class="mm-grande">${d.t ? pezzo(d.t, d.g, presa(st, k)) : pezzo('dorso-tomba')}</div><p>${punto(tx)}</p>${l.length ? `<p>${l.length > 1 ? 'Qui ci sono' : 'Qui c\'è'} <b>${T.elenco(l)}</b>.</p>` : ''}${bs.length ? guida(bs.map(y => [fig(y), ...AZIONI[y]])) : ''}${X}`, n); }
});
const avanzi = l => `Nessuno di voi ha ${l.length > 1 ? 'queste carte' : 'questa carta'}: ${T.elenco(l.map(([c, r]) => `<b>${chiR(r, c).toLowerCase()}</b>`))}.`;
const DOVE = { franata: ['Tocca una galleria', 'Falla cadere'], porta: ['Tocca una porta', 'Guarda questa'], tela: ['Tocca una strada', 'Mettila qui'], scarabei: ['Tocca dove vanno', 'Mandali qui'], serpente: ['Tocca dove va', 'Mandalo qui'], ladra: ['Tocca dove va', 'Mandala qui'] };
// chi è di turno: si tocca una carta, poi dove o a chi
const banco = (st, q, mio) => (el, manda) => {
  const pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), via = el.querySelector('#butta'), carte = [...el.querySelectorAll('.mm-mano [data-c]')], prima = sp.innerHTML; let c = null, k = null, r = 0, modo = '';
  const invia = x => { ok.disabled = via.disabled = true; ok.dataset.fermo = 1; manda(x); };
  const rifai = () => {
    const id = c && tipo(c), err = c && no(st, q, c), l = c && !err && galleria(c) ? posti(st, id) : null, nodi = !err && BESTIE[id] ? Object.keys(giroB(st, id)) : null, suB = !err && id === 'tela', si = l ? Object.keys(l) : modo ? coperte(st) : nodi ? cartaDi(nodi) : c && !err && caselle(st, id) || []; if (l && k && !l[k].includes(r)) r = l[k][0];
    pir.innerHTML = mappa(st, q, { si, su: nodi ? null : k, nodi, nodo: nodi && k, so: mio.so, prova: l && k ? { k, t: id, g: r } : null, b: suB ? bordiLiberi(st) : [], bsu: suB && k });
    pir.querySelectorAll('.si:not(.fg-s *)').forEach(b => b.onclick = e => { e.stopPropagation(); T.tone(520, .05); if (suB) k = b.dataset.b; else if (nodi) k = tocco(st, e, nodi, k); else if (l && k === b.dataset.k) { if (l[k].length > 1) r = 1 - r; } else { k = b.dataset.k; if (l) r = l[k].includes(r) ? r : l[k][0]; } rifai(); }); if (l) P.sbagliati(pir, 'Qui <b>non combacia</b>'); else if (nodi && !T.opz.aiuti) P.sbagliati(pir, 'Fin lì <b>non ci arriva</b>', '.mm-p:not(.si)');
    carte.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); const gira = l && k && l[k].length > 1, serve = si.length > 0 || suB, pronto = c && !err && (!serve || k), o = l ? ['Tocca dove metterla', 'Metti qui'] : DOVE[modo || id] || ['', id === 'spiata' ? 'Cosa guardi?' : id === 'baratto' ? 'Con chi scambi?' : 'A chi?'], tr = nodi && k ? gente(st, k).map(p => p === q ? 'te' : nome(st, p)) : [];
    sp.innerHTML = c ? spiegaDentro(gira ? 'Toccala ancora per <b>girarla</b>.' : nodi && k ? tr.length ? `Qui ${id === 'scarabei' ? 'trovano' : 'trova'} <b>${T.elenco(tr)}</b>.` : `Qui non ${id === 'scarabei' ? 'trovano' : 'trova'} nessuno.${nodi.filter(p => carta(p) === carta(k)).length > 1 ? ' Tocca ancora per un altro punto.' : ''}` : punto(err || cosaC(c)[1]), cosaC(c)[0], galleria(c) ? pezzo(id, l ? r : 0) : fig(id)) : prima; sp.classList.toggle('lar', !!c && galleria(c));
    ok.disabled = !pronto; ok.textContent = !c ? 'Scegli una carta' : err ? 'Adesso no' : pronto ? o[1] : o[0]; via.disabled = !c;
  };
  carte.forEach(b => b.onclick = () => { T.tone(520, .05); c = c === b.dataset.c ? null : b.dataset.c; k = null; r = 0; modo = ''; rifai(); inquadra(el); });
  ok.onclick = () => {
    const id = tipo(c), riga = (d, t, f = '') => `<button class="btn alt" data-q="${d}"><span>${t}</span><em>${f}</em></button>`, chi = (t, l, x) => foglio(t, `<div class="pp-lista mm-lista">${l.map(p => riga(p, p === q ? 'A me' : nome(st, p), ped(st, p))).join('')}</div>`, x), pp = persone(st, q, id);
    if (galleria(c)) return invia(['g', c, k, r]); if (modo) return invia(['a', c, 'tomba', k]); if (pp) return chi(id === 'baratto' ? 'Con chi scambi?' : `A chi ${id === 'sandali' ? 'li' : 'la'} dai?`, pp, p => () => invia(['a', c, +p])); if (id !== 'spiata') return invia(['a', c, k]);
    foglio('Cosa guardi?', `<div class="pp-lista mm-lista">${coperte(st).length ? riga('porta', 'Dietro una porta') : ''}${riga('persona', 'Chi è uno di voi')}</div>`, x => { if (x === 'porta') return () => { modo = 'porta'; k = null; rifai(); inquadra(el); }; chi('Chi guardi?', st.nomi.map((_, p) => p).filter(p => p !== q), p => () => invia(['a', c, 'persona', +p])); });
  };
  via.onclick = () => {
    let l = [c]; T.sheet(`<h3>Quali butti?</h3><p>Una o due: ne peschi altrettante.</p>${mano(mio.m)}<div class="pz-piede"><button class="btn big" id="bt"></button></div>`, 'Butta', s => {
      const bt = s.querySelector('#bt'), giu = () => { s.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.c))); bt.disabled = !l.length; bt.textContent = l.length < 2 ? 'Buttala e pescane una' : 'Buttane 2 e pescane 2'; };
      s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const x = b.dataset.c; l = l.includes(x) ? l.filter(y => y !== x) : [...l, x].slice(-2); T.tone(520, .05); giu(); }); bt.onclick = () => { T.closeSheet(); invia(['b', l]); }; giu();
    });
  };
  rifai(); centra(el, '.fg-q.mio');
};
// si cammina: si tocca dove arrivare, o la ragnatela da bruciare
const cammina = (st, q, mio, n) => (el, manda) => {
  const l = passi(st, q, n), nodi = Object.keys(l), br = brucia(st, q), pir = el.querySelector('#pir'), sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), no = el.querySelector('#resta'), prima = sp.innerHTML; let k = null, b = null; const invia = x => { ok.disabled = no.disabled = true; ok.dataset.fermo = 1; manda(x); };
  const paga = v => { const oro = Math.min(st.oro[q], v.filter(x => x.paga === 'oro').length), c = Math.min(mio.m.length, v.filter(x => x.paga === 'carta').length); return [oro && `<b>${pepite(oro)}</b> nel cunicolo`, c && `<b>${c > 1 ? c + ' carte' : 'una carta'}</b> sulla passerella`].filter(Boolean); };
  const rifai = () => {
    pir.innerHTML = mappa(st, q, { si: cartaDi(nodi), nodi, nodo: k, so: mio.so, b: br, bsu: b });
    pir.querySelectorAll('button.si').forEach(y => y.onclick = e => { e.stopPropagation(); T.tone(520, .05); if (y.dataset.b) { b = b ? null : y.dataset.b; k = null; } else { k = tocco(st, e, nodi, k); b = null; } rifai(); }); if (!T.opz.aiuti) P.sbagliati(pir, 'Fin lì <b>non ci arrivi</b>', '.mm-p:not(.si)');
    const c = k && st.tav[carta(k)], x = c && c.t && cosaQui(st, k), bs = k && bestieIn(st, k), costa = k ? paga(l[k].via) : [], altri = k && nodi.filter(p => carta(p) === carta(k)).length > 1;
    sp.innerHTML = b ? `<p>${st.bordi[b].n > 1 ? 'La fiaccola la brucia <b>a metà</b>: si passa dal turno dopo.' : 'La fiaccola la brucia, e poi <b>si passa</b>.'}</p>` : !k ? prima : `<p>${costa.length ? `Perdi ${costa.join(' e ')}. ` : ''}${!c.t ? 'Apri la <b>porta</b> e ti fermi sulla soglia.' : x === 'uscita' ? `Esci dalla piramide con <b>${pepite(st.oro[q] - Math.min(st.oro[q], l[k].via.filter(v => v.paga === 'oro').length))}</b>!` : bs.length ? `Qui ti prendono <b>${T.elenco(bs.map(y => BESTIE[y][0].toLowerCase()))}</b>!` : x === 'vena' && st.vene[carta(k)] ? 'Prendi <b>una pepita</b>, ma tutti vedono <b>chi sei</b>.' : altri ? 'Toccala ancora per fermarti in <b>un altro punto</b>.' : 'Ti fermi qui.'}</p>`;
    ok.disabled = !k && !b; ok.textContent = b ? 'Brucia questa' : !k ? 'Tocca dove andare' : x === 'uscita' ? 'Esci!' : !c.t ? 'Apri la porta' : 'Vai qui';
  };
  ok.onclick = () => invia(b ? ['t', b] : ['m', k]); no.onclick = () => invia('resta'); rifai(); mostra(el, '.fg-q.mio'); centra(el, '.fg-q.mio');
};
const conto = st => { const e = st.esito; return `<div class="fg-conto">${['blu', 'verde'].map(c => { const v = e.val[c], g = v.per; return `<div class="${c}${e.v === c ? ' v' : ''}"><p>I ${PL[c]}</p><b>${v.tot}</b><p>${v.oro === 1 ? '1 pepita' : `${v.oro} pepite`} × ${g}</p></div>`; }).join('')}</div><p class="nota">Conta l'oro portato <b>fuori</b>, per quanti sono gli altri${e.val.blu.tot === e.val.verde.tot && e.v ? '. Pari: vince chi è uscito <b>per primo</b>' : ''}.</p>`; };
const chiEra = st => { const e = st.esito, l = st.nomi.map((_, q) => q).sort((a, b) => st.vince.includes(b) - st.vince.includes(a) || e.sq[a].localeCompare(e.sq[b])); return `<ul class="mm-chi">${l.map(q => `<li class="${st.vince.includes(q) ? 'v' : ''}"><i>${figR(e.ruoli[q], st.col[q])}</i><b>${nome(st, q)}</b><span>${chiR(e.ruoli[q], st.col[q])}</span><span>${st.fuori.includes(q) ? `Fuori con <b class="o">${st.oro[q]}</b>` : 'Resta dentro'}</span></li>`).join('')}</ul>`; };
const visto = (st, v) => v.che === 'avanzi' ? `<p class="lead">Sei fuori per primo! Guarda chi <b>non</b> c'è:</p><div class="fg-av">${v.l.map(([c, r]) => `<div><i>${figR(r, c)}</i><b>${chiR(r, c)}</b></div>`).join('')}</div><p>${v.l.length > 1 ? 'Queste carte sono avanzate' : 'Questa carta è avanzata'}: nessuno di voi ${v.l.length > 1 ? 'le' : 'la'} ha.</p>`
  : v.che === 'persona' ? `<p class="mm-chie">${nome(st, v.p)} è…</p><div class="mm-ruolo"><i>${figR(v.r, st.col[v.p], 'r-')}</i><p class="n">${chiR(v.r, st.col[v.p])}</p><p>Lavora per i <b>${PL[v.r === 'spia' ? ALTRO[st.col[v.p]] : st.col[v.p]]}</b>.</p></div>` : `<div class="mm-ruolo"><i class="l">${pezzo(v.t)}</i><p class="lead">Lì dietro c'è</p><p class="n">${COSE[che(v.t)][0]}</p><p>${punto(COSE[che(v.t)][1])}</p></div>`;
g.scena = (st, j, capo) => {
  const t = st.ora, mio = st.mio || { m: [], so: {} }, k = st.tocca, q = j === null ? k : j, mia = t && t.chi && (j === null || t.chi.includes(j)), so = T.opz.aiuti ? mio.so : {}, M1 = { ...mio, so }, restano = `mazzo ${st.mazzo}`, alto = el => el.querySelector('.stage').classList.add('alto');
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el); if (f) f(el, manda, nuovo); else centra(el, '.fg-q.mio'); if (!(t && t.f === 'muovi' && mia)) requestAnimationFrame(() => { mostra(el, '.mm-p.nuova'); if (!mia) centra(el, '.mm-p.nuova'); }); }, pir = o => `<div class="mm-pir fg-pir" id="pir">${mappa(st, st.fase === 'copri' ? undefined : q, { so, ...o })}</div>`, sotto = `<div class="mm-altri" data-vivo>${folla(st, j === null ? undefined : j)}</div>`, dock = (sopra, tasti) => `<div class="mm-dock">${sopra}</div>${tasti}`;
  if (st.fase === 'fine') return T.tavolo.vinta(st, `${conto(st)}${chiEra(st)}<div class="mm-pir fg-pir">${mappa(st, undefined, { ferma: true })}</div>`, capo, !st.esito.v ? 'Non vince' : st.vince.length > 1 ? `Vincono i ${PL[st.esito.v]}` : 'Vince');
  if (st.fase === 'copri') return [`${riga2(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${nome(st, k)}</p></div>${pir({ so: {} })}`, '<button class="btn big" id="vedi" data-x="vedi">Sono io</button>', m()];
  if (st.fase === 'ruolo' || t && t.f === 'ruoli' && mia) return [`<div class="who mm-tu"><p class="lead">${st.cfg.tel ? 'Non' : `${nome(st, k)}, non`} farlo vedere: sei</p>${ruoloH(mio.r, st.col[q], 'r-')}</div>`, '<button class="btn big" id="ok" data-x="capito">Ho capito</button>', alto];
  if (mia && t.f === 'visto') return [`<div class="who mm-tu">${visto(st, mio.vede)}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>', alto];
  if (mia) {
    const c = t.f === 'muovi', cima = turno(true, c ? 'Dove vai?' : 'Tocca a te', j === null ? nome(st, k) : restano);
    if (c) return [`${cima}${riga2(st, true)}${pir()}${sotto}`, `${spiega(`${t.n === 1 ? 'Ti resta <b>un passo</b>' : `Fai fino a <b>${t.n} passi</b>`}.${brucia(st, q).length ? ' Oppure tocca la <b>ragnatela</b> per bruciarla.' : ''}`)}<div class="mm-due"><button class="btn alt" id="resta">Resta qui</button><button class="btn big" id="ok" disabled>Tocca dove andare</button></div>`, m(cammina(st, q, M1, t.n))];
    return [`${cima}${riga2(st, true)}${pir()}${sotto}`, dock(`${spiega(st.dove[q] === null ? 'Sei <b>fuori</b>, ma puoi ancora giocare carte.' : 'Tocca una <b>carta</b>. Dopo ti muovi.')}${mano(mio.m)}`, '<div class="mm-due"><button class="btn alt" id="butta">Butta</button><button class="btn big" id="ok" disabled>Scegli una carta</button></div>'), m(banco(st, q, M1))];
  }
  const testo = t.f === 'turno' ? `Tocca ${T.ad(st.nomi[k])} ${nome(st, k)}` : t.f === 'ruoli' ? 'Ognuno guarda chi è' : `${nome(st, t.chi[0])} ${t.f === 'muovi' ? 'cammina' : 'guarda di nascosto'}`;
  return [`${turno(false, testo, restano)}${riga2(st, true)}${t.f === 'ruoli' ? T.contano(st, t.chi, '') : ''}${pir()}${sotto}`, dock(`${spiega('Tocca una carta per sapere cosa fa.')}${mano(mio.m)}`, ''), m(el => { centra(el, '.fg-q.mio'); const sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, l = [...el.querySelectorAll('.mm-mano [data-c]')]; let c = null; l.forEach(b => b.onclick = () => { c = c === b.dataset.c ? null : b.dataset.c; T.tone(520, .05); l.forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); sp.innerHTML = c ? spiegaDentro(punto(cosaC(c)[1]), cosaC(c)[0], galleria(c) ? pezzo(tipo(c)) : fig(tipo(c))) : prima; sp.classList.toggle('lar', !!c && galleria(c)); }); })];
};
const gG = l => guida(l.map(t => [pezzo(t), ...COSE[che(t)]]), ' lar');
Object.defineProperty(g, 'rules', { get: () => `<ol><li>La piramide si riempie di <b>sabbia</b>! Avete tre pepite a testa: uscite con più <b>oro</b> che potete.</li>
    <li>Ci sono quattro <b>porte</b> negli angoli. Dietro una sola c'è l'<b>uscita</b>.</li>
    <li>Quando tocca a te: giochi una <b>carta</b> (o ne butti una o due), poi <b>cammini</b> fino a 3 passi, poi peschi.</li>
    <li>Vince la <b>squadra</b> che porta fuori più oro. Ma qualcuno fa la <b>spia</b> per gli altri!</li></ol>
    <h4>Chi potete essere</h4>${guida([[fig('blu'), 'Leale', 'Lavori per la <b>tua</b> squadra'], [fig('spiaverde'), 'Spia', 'Fai finta, ma lavori per <b>gli altri</b>']])}<ol><li>In <b>due</b> siete uno contro uno, senza spie.</li><li>In <b>tre o quattro</b> sembrate tutti della stessa squadra. Metà delle carte sono spie.</li><li>Da <b>cinque</b> in su c'è al massimo una spia per colore.</li></ol>
    <h4>Le gallerie</h4><p>Le strade devono <b>combaciare</b> con quelle accanto. Si possono girare <b>sottosopra</b>, mai di traverso. I <b>tondi</b> sono i posti dove ci si ferma.</p>${gG(['f1-neso', 'f2-nso', 'f3-eo', 'f1-ses', 'f2-bneso', 'f2-vnso', 'f2-ponte', 'f1-c1'])}
    <h4>Le azioni</h4>${guida(Object.keys(AZIONI).filter(a => AZIONI[a][3] === 'fuga').map(a => [fig(a), AZIONI[a][0], AZIONI[a][1]]))}
    <h4>Le bestie</h4><ol><li>Chi ne chiama una sceglie dove va. Si <b>ferma</b> dal primo che incontra, e se la prende con tutti quelli che sono lì.</li><li>Resta lì finché non torna il turno di chi l'ha chiamata. Chi le va <b>addosso</b> si ferma, e la paga.</li><li>Se hai una <b>fiaccola</b> si usa da sola, e salva tutti quelli che sono con te.</li></ol>
    <h4>Chi vince</h4><ol><li>Conta solo l'oro portato <b>fuori</b>, dai leali e dalle spie, per quanti lavorano per l'<b>altra</b> squadra: così anche in pochi ce la potete fare.</li><li>Pari? Vince la squadra di chi è uscito <b>per primo</b>.</li><li>Il primo che esce guarda di nascosto le carte squadra <b>avanzate</b>.</li><li>Si finisce quando è fuori <b>tutta una squadra</b>, o quando finiscono le carte.</li></ol>
    <h4>Da sapere</h4><ol><li>Chi è fuori gioca ancora le sue carte.</li><li>Chi esce, o prende l'oro da una vena, fa vedere <b>chi è</b>.</li><li>Una ragnatela dura <b>due turni</b> di chi l'ha messa. La fiaccola ne brucia metà.</li><li>La piramide è <b>nove per nove</b> fino a cinque persone, <b>sette per sette</b> se siete di più.</li></ol>` });
T.scena.gioco(g);
T.fuga = { punti };
}
