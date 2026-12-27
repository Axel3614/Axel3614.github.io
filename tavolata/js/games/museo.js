{
// Colpo al museo (0.78.0): due bande di ladri, un muro di parole, e un indizio solo per farne rubare tante. La meccanica è quella della scatola delle
// spie coi nomi in codice, con le versioni coi disegni e «tutti insieme» (docs/espansioni.md, punto 8); ambientazione, parole e disegni nostri.
// Cosa c'è dietro a una parola: 0 un quadro delle Volpi, 1 delle Gazze, 2 i turisti, 3 l'allarme, 4 (tutti insieme) un quadro da prendere.
// st.segreto.chiave[k] lo dice (tutti insieme: [per la mappa delle Volpi, per quella delle Gazze]); st.su[k] è quello che si è già scoperto
const NOMI = ['Volpi', 'Gazze'], SQ = [{ nome: 'Le Volpi', c: 'orange' }, { nome: 'Le Gazze', c: 'sky' }], squadre = T.scena.squadre, INF = 10;
const FACCE = ['tv', 'tg', 'tt', 'ta', 'td'], GRANDI = [['volpe1', 'volpe2'], ['gazza1', 'gazza2'], ['turista', 'custode'], ['allarme'], ['insieme']];
// il viaggio: [museo, turni, errori perdonati]
const TAPPE = [['Roma', 9, 9], ['Parigi', 8, 8], ['Londra', 11, 2], ['Il Cairo', 9, 5], ['New York', 7, 7], ['Tokyo', 6, 6]];
const g = {
  id: 'museo', min: 2, max: 16, squadre: true, alterni: true, name: 'Colpo al museo', color: 'orange', meta: 'A squadre · un indizio, tante parole',
  icon: T.icon('<path d="M50 8l42 24v8H8v-8zM14 46h12v32H14zM36 46h12v32H36zM58 46h12v32H58zM78 46h10v32H78z"/><rect x="8" y="82" width="84" height="11" rx="4"/>'),
  rules: '<ol><li>Due bande di ladri, le <b>Volpi</b> e le <b>Gazze</b>, davanti a un muro di 25 parole. Dietro a ognuna c\'è un quadro di una banda, dei turisti o l\'<b>allarme</b>.</li><li>Solo la <b>mente</b> di ogni banda vede la mappa. Dà un indizio: <b>una parola sola e un numero</b>, quante parole del muro c\'entrano. «Mare, 3».</li><li>I suoi ne toccano una alla volta, al massimo <b>una più del numero</b>. È un vostro quadro? Continuate. Se no tocca agli altri.</li><li>Vince chi trova per primo <b>tutti i suoi quadri</b>. Chi fa scattare l\'allarme <b>perde subito</b>.</li></ol><p>In 2 o 3 siete una banda sola: a ogni giro le Gazze ne rubano uno. <b>Tutti insieme</b>: due mappe diverse, quindici quadri e nove turni.</p>',
  cosa: 'la mente vede la mappa sul suo'
};
const ESP = T.scena.espansioni(g, [
  ['disegni', 'Coi quadri', 'Venti disegni al posto delle parole: l\'indizio è sempre una parola e un numero'],
  ['insieme', 'Tutti insieme', 'Niente avversari: ogni gruppo ha una mappa sua e fa indovinare l\'altro. Quindici quadri prima che finiscano i turni'],
  ['viaggio', 'Il giro del mondo', 'Tutti insieme in sei musei, uno più difficile dell\'altro. Se vincete si passa al prossimo'],
  ['finale', 'L\'allarme per ultimo', 'A due bande: trovati i vostri quadri dovete spegnere anche l\'allarme. Se lo toccate prima, dovete prendere tutti gli altri senza sbagliare']
], {
  pronti: [['museo:museo', 'Due bande', 'chi ruba prima tutti i suoi quadri', []], ['museo:quadro', 'Coi quadri', 'venti disegni al posto delle parole', ['disegni']],
    ['museo:insieme', 'Tutti insieme', 'senza avversari, contro i turni', ['insieme']], ['museo:viaggio', 'Il giro del mondo', 'sei musei, uno più difficile dell\'altro', ['insieme', 'viaggio']]],
  liv: { disegni: 1, insieme: 1, viaggio: 2, finale: 3 }, contro: { finale: ['insieme', 'viaggio'] }, img: k => `<em>${T.fig('museo', { disegni: 'quadro', finale: 'allarme' }[k] || k)}</em>`
});
// in tanti si discute di più: senza tempo un turno non finisce mai
g.auto = { t: [[0, 0], [9, 180]], turni: [[0, 9]] };
g.righe = c => ESP.riga() + T.segAuto('Tempo per pensare', 't', [[0, 'Senza'], [90, '1 minuto e mezzo'], [180, '3 minuti']], c.t)
  + `<div class="blk"><span>Tutti insieme: quanti turni?</span>${T.seg('turni', [[11, '11: facile'], [9, '9'], [7, '7: difficile']], c.turni > 0 ? c.turni : 9)}</div>`;
g.leggi = () => ({ t: +(T.segv('t') ?? -1), turni: +(T.segv('turni') || 9), tel: T.on('tel'), ...ESP.leggi() });

const insieme = st => st.modo === 'insieme', via = (st, q) => (st.via || []).includes(q), lui = (st, q) => `*${st.nomi[q]}*`;
const conta = (l, v) => l.filter(x => x === v).length, presi = (st, q) => conta(st.su, q);
// tutti insieme: quanti quadri deve ancora far trovare quel gruppo
const restano = (st, q) => st.segreto.chiave.filter((c, k) => c[q] === 4 && st.su[k] !== 4).length;
const nomeC = (st, k) => st.cfg.disegni ? 'Quel quadro' : `«${st.carte[k]}»`;
// chi può toccare il muro adesso: i posti
const ladri = st => {
  if (st.fase === 'ultimo') return st.nomi.map((_, q) => q);
  if (st.fase !== 'indovina') return st.tocca === undefined ? [] : [st.tocca];
  if (insieme(st)) return st.m[1 - st.team];
  const l = st.m[st.team].filter(q => q !== st.capi[st.team]); return l.length ? l : st.m[st.team];
};
// l'indizio non può essere una parola del muro, né lei al plurale. Per i casi dubbi («torre» e «torrente») c'è «Non vale?»
const nudo = w => T.nuda(w), radice = w => w.length > 4 ? w.slice(0, -1) : w;
const sulMuro = (st, w) => { const a = nudo(w); return !st.cfg.disegni && a.length > 1 ? st.carte.find((c, k) => { const b = nudo(c); return st.su[k] === null && (a === b || radice(a) === radice(b)); }) : undefined; };

g.inizia = (cfg, nomi, prima) => {
  const modo = cfg.insieme || cfg.viaggio ? 'insieme' : nomi.length < 4 ? 'sola' : 'bande', n = modo !== 'insieme' && cfg.disegni ? 20 : 25, parte = modo === 'sola' ? 0 : prima ? 1 - prima.parte : T.rnd(2);
  // alla rivincita le bande restano, e la mente cambia
  const m = prima && prima.modo === modo ? prima.m.map(l => l.length ? [...l.slice(1), l[0]] : l) : modo === 'sola' ? [nomi.map((_, i) => i), []] : [0, 1].map(q => nomi.map((_, i) => i).filter(i => i % 2 === q));
  const id = cfg.disegni ? 'quadri' : 'museo', mazzo = T.deck(id, T.data[id]), carte = new Set();
  for (let k = 0; carte.size < n && k < n * 4; k++) carte.add(mazzo.next());
  const tanti = cfg.disegni ? [8, 7, 4] : [9, 8, 7], fila = (q, v) => Array(q).fill(v);
  // le due mappe insieme: 9 quadri e 3 allarmi ciascuna, 3 quadri in comune (15 in tutto) e un allarme in comune
  const chiave = T.shuffle(modo === 'insieme' ? [...fila(3, [4, 4]), ...fila(5, [4, 2]), ...fila(5, [2, 4]), [4, 3], [3, 4], [3, 3], [3, 2], [2, 3], ...fila(7, [2, 2])] : [...fila(tanti[0], parte), ...fila(tanti[1], 1 - parte), ...fila(tanti[2], 2), 3]);
  const tappa = cfg.viaggio ? Math.min(TAPPE.length - 1, prima && prima.tappa !== undefined ? prima.tappa + (prima.vince === 0 ? 1 : 0) : T.get('museo-tappa', 0)) : undefined, [, turni, errori] = tappa === undefined ? [0, cfg.turni, cfg.turni] : TAPPE[tappa];
  const st = { cfg, nomi, m, modo, parte, team: parte, carte: [...carte], su: fila(n, null), segni: Array.from({ length: n }, () => []), punta: {}, indizi: [], giri: [0, 0], turni, errori, tappa, vinte: prima && prima.vinte && prima.modo === modo ? prima.vinte : [0, 0], detto: '', segreto: { chiave } };
  st.tot = [0, 1].map(q => conta(chiave, q)); st.viste = st.carte.map(c => [id, c]);
  if (modo === 'sola') { st.capi = [m[0][0]]; turno(st, 0); } else st.fase = 'squadre';
  return st;
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); if (st.modo === 'sola') st.m[0].push(st.nomi.length - 1); else squadre.entra(st); };

// ---- i turni
const tempo = st => { st.dura = st.cfg.t * 1000; st.fine = st.dura ? Date.now() + st.dura : null; };
// tocca a uno solo: col telefono in comune prima glielo si passa coperto. poi: cosa deve fare
const chiama = (st, q, poi) => { st.tocca = q; st.punta = {}; st.poi = poi; st.fase = st.cfg.tel ? poi : 'passa'; st.fine = null; if (st.fase === 'indizio') tempo(st); return true; };
const turno = (st, team) => {
  Object.assign(st, { team, indizio: null, fatti: 0 });
  if (insieme(st)) { const l = st.m[team].filter(q => !via(st, q)), a = l.length ? l : st.m[team]; return chiama(st, a[st.giri[team]++ % a.length], 'indizio'); }
  return chiama(st, st.capi[team], 'indizio');
};
const finita = (st, vince, detto) => {
  Object.assign(st, { finita: true, fase: 'fine', vince, detto, tocca: undefined, fine: null, chiave: st.segreto.chiave, suono: vince < 0 ? 'boom' : 'vince' });
  if (vince >= 0 && st.modo === 'bande') st.vinte[vince]++;
  if (st.tappa !== undefined && vince === 0) T.set('museo-tappa', (st.tappa + 1) % TAPPE.length);
  return true;
};
// il turno è finito. sbaglio: tutti insieme, un errore costa un turno; finiti gli errori perdonati, due
const passa = (st, sbaglio) => {
  if (insieme(st)) {
    st.turni -= sbaglio && !st.errori ? 2 : 1; if (sbaglio && st.errori) st.errori--;
    st.errori = Math.max(0, Math.min(st.errori, st.turni));
    if (st.turni < 0) return finita(st, -1, 'Un errore di troppo: *turni finiti*');
    if (!st.turni) { Object.assign(st, { fase: 'ultimo', tocca: undefined, punta: {}, indizio: null, fine: null, lato: 0 }); return true; }
    return turno(st, restano(st, 1 - st.team) ? 1 - st.team : st.team);
  }
  return st.modo === 'sola' ? chiama(st, st.capi[0], 'rivali') : turno(st, 1 - st.team);
};
const scopri = (st, k, c) => { st.su[k] = c; st.ultima = [k, c]; st.punta = {}; };
const DETTI = [q => `è delle *${NOMI[q]}*`, () => 'nascondeva solo *turisti*'];
const ruba = (st, j, k) => {
  const c0 = st.segreto.chiave[k], nome = nomeC(st, k);
  if (st.su[k] !== null) return;
  if (insieme(st)) {
    // chi tocca si fida della mappa degli altri
    const q = st.fase === 'ultimo' ? j === null ? st.lato : squadre.sua(st, j) : 1 - st.team, c = c0[1 - q];
    if (st.segni[k].includes(q)) return;
    if (c === 3) { scopri(st, k, 3); return finita(st, -1, `${nome}: *è scattato l'allarme*`); }
    if (c === 2) { st.segni[k].push(q); st.ultima = [k, 2]; st.punta = {}; st.suono = 'no'; st.detto = `${nome} ${DETTI[1]()}`; return st.fase === 'ultimo' ? finita(st, -1, `${st.detto}, e i turni erano finiti`) : passa(st, true); }
    scopri(st, k, 4); st.suono = 'si'; st.fatti++; st.detto = `${nome}: *preso!*`;
    if (presi(st, 4) === 15) return finita(st, 0, 'Quindici quadri: *il museo è vuoto*');
    return st.fase === 'ultimo' || restano(st, st.team) ? true : passa(st);
  }
  const mia = st.team, sua = 1 - mia;
  if (c0 === 3) {
    scopri(st, k, 3);
    if (!st.cfg.finale) return finita(st, sua, `Le *${NOMI[mia]}* hanno fatto scattare l'*allarme*`);
    if (presi(st, mia) === st.tot[mia]) return finita(st, mia, `Le *${NOMI[mia]}* hanno preso tutto e *spento l'allarme*`);
    st.volata = true; st.suono = 'no'; st.detto = '*Allarme!* Prendete tutti gli altri senza sbagliare, o avete perso'; st.fine = null; return true;
  }
  scopri(st, k, c0); st.detto = `${nome} ${c0 === 2 ? DETTI[1]() : DETTI[0](c0)}`;
  if (c0 !== 2 && presi(st, c0) === st.tot[c0] && !(st.cfg.finale && !st.volata && st.modo !== 'sola') && (c0 === mia || !st.volata)) return finita(st, c0, `Le *${NOMI[c0]}* hanno preso *tutti i loro quadri*`);
  if (c0 === mia) { st.fatti++; st.suono = 'si'; return st.volata || st.fatti < limite(st) ? true : passa(st); }
  if (st.volata) return finita(st, sua, `${st.detto}: le *${NOMI[mia]}* sono state beccate`);
  st.suono = 'no'; return passa(st);
};
const limite = st => insieme(st) || !st.indizio || !st.indizio[1] || st.indizio[1] === INF ? Infinity : st.indizio[1] + 1;

g.mossa = (st, j, x, capo) => {
  if (st.finita) return;
  if (st.fase === 'squadre') { if (!capo) return; if (x !== 'via') return squadre.mossa(st, x); st.capi = st.m.map(l => l[0]); return turno(st, st.parte); }
  if (x === 'salta' && st.tocca !== undefined && via(st, st.tocca)) {
    // la mente se n'è andata: ne serve un'altra
    const q = (insieme(st) ? st.m[st.team] : st.m[st.modo === 'sola' ? 0 : st.team]).find(q => !via(st, q));
    if (q !== undefined) { if (!insieme(st)) st.capi[st.modo === 'sola' ? 0 : st.team] = q; return chiama(st, q, st.poi); }
  }
  if (st.fase === 'passa') { if (x !== 'via') return; st.fase = st.poi; if (st.fase === 'indizio') tempo(st); return true; }
  if (st.fase === 'indizio') {
    if (x === 'tempo' || x === 'salta') { st.detto = x === 'tempo' ? 'Tempo scaduto: *niente indizio*' : 'Turno saltato'; st.suono = 'tempo'; return passa(st); }
    if (!Array.isArray(x) || x[0] !== 'dai' || !T.tua(st, j)) return;
    const w = String(x[1] || '').trim().slice(0, 24), n = x[2];
    if (!Number.isInteger(n) || n < 0 || n > INF || /\s/.test(w) || sulMuro(st, w)) return;
    Object.assign(st, { indizio: [w, n, st.tocca], fase: 'indovina', tocca: undefined, punta: {}, ultima: null, suono: 'tic', detto: '' });
    st.indizi.push([st.team, w, n]); tempo(st);
    return true;
  }
  const posso = j === null || ladri(st).includes(j);
  if (st.fase === 'indovina' && (x === 'tempo' || x === 'salta')) { if (st.volata) return finita(st, 1 - st.team, `Le *${NOMI[st.team]}* non ce l'hanno fatta`); if (x === 'tempo') st.suono = 'tempo'; st.detto = x === 'tempo' ? 'Tempo scaduto' : ''; return passa(st); }
  if (st.fase === 'indovina' && x === 'nonvale') {
    if (!capo || st.fatti || st.volata) return;
    st.indizi.pop(); st.suono = 'no'; st.detto = 'Indizio *non valido*';
    if (insieme(st) || st.modo === 'sola') return passa(st);
    st.team = 1 - st.team; st.indizio = null; return chiama(st, st.capi[st.team], 'multa');   // l'altra mente scopre uno dei suoi, poi dà il suo indizio
  }
  if (x === 'salta') return st.fase === 'ultimo' ? finita(st, -1, 'I turni sono finiti') : turno(st, st.team);
  if (!posso || typeof x !== 'string') return;
  if (st.fase === 'ultimo' && x === 'lato' && j === null) { st.lato = 1 - st.lato; st.punta = {}; return true; }
  if (x === 'basta') { if (st.fase !== 'indovina' || !st.fatti || st.volata) return; st.detto = `${insieme(st) ? 'Si fermano' : `Le *${NOMI[st.team]}* si fermano`}`; return passa(st); }
  const [, che, n] = /^(p|ruba )(\d+)$/.exec(x) || [], k = +n;
  if (!che || st.su[k] !== null) return;
  // chi copre un quadro (la multa, o quello delle Gazze quando siete una banda sola) vede la mappa: può toccare solo quelli
  const suo = st.fase === 'multa' ? st.team : st.fase === 'rivali' ? 1 : null;
  if (suo !== null && st.segreto.chiave[k] !== suo) return;
  if (che === 'p') { const chi = j === null ? 's' : j; if (st.punta[chi] === k) delete st.punta[chi]; else st.punta[chi] = k; return 'resta'; }
  if (suo === null) return ruba(st, j, k);
  scopri(st, k, suo); st.suono = 'tic'; st.detto = `${nomeC(st, k)} ${DETTI[0](suo)}`;
  if (presi(st, suo) === st.tot[suo] && !(st.cfg.finale && st.fase === 'multa')) return finita(st, suo, `Le *${NOMI[suo]}* hanno preso *tutti i loro quadri*`);
  return turno(st, st.fase === 'multa' ? st.team : 0);
};
// la mappa: a due bande ce l'hanno le menti, tutti insieme ognuno vede quella del suo gruppo. Col telefono in comune solo quando ce l'ha in mano la mente
g.privato = (st, j) => {
  if (st.fase === 'squadre' || st.finita || !st.segreto) return null;
  const q = j === null ? ['indizio', 'multa', 'rivali'].includes(st.fase) ? st.tocca : null : j;
  if (q === null) return null;
  return insieme(st) ? st.segreto.chiave.map(c => c[squadre.sua(st, q)]) : (st.capi || []).includes(q) ? st.segreto.chiave : null;
};
g.mancano = st => ['indovina', 'ultimo'].includes(st.fase) ? ladri(st) : [];

// ---- lo schermo
const faccia = c => T.fig('museo', FACCE[c]);
// il muro. tocco: chi guarda può indicare; mappa: i colori della mappa
const muro = (st, j, tocco) => {
  const mappa = st.finita ? insieme(st) ? st.chiave.map(c => c.includes(4) ? 4 : c.includes(3) ? 3 : 2) : st.chiave : st.mio, suo = st.fase === 'multa' ? st.team : st.fase === 'rivali' ? 1 : null, q = insieme(st) ? j === null ? st.fase === 'ultimo' ? st.lato : 1 - st.team : squadre.sua(st, j) : -1;
  return `<div class="mu-w${st.cfg.disegni ? ' mu-q' : ''}${st.carte.length > 20 ? ' cinque' : ''}" data-vivo>${st.carte.map((w, k) => {
    const su = st.su[k], chi = Object.keys(st.punta).filter(p => st.punta[p] === k), si = tocco && su === null && !(insieme(st) && st.segni[k].includes(q)) && (suo === null || mappa && mappa[k] === suo), c = su ?? (mappa ? mappa[k] : null);
    const io = chi.includes(j === null ? 's' : String(j)), nomi = chi.filter(p => p !== 's').map(p => T.esc(st.nomi[p])), dentro = st.cfg.disegni ? su !== null ? T.fig('museo', GRANDI[su][k % GRANDI[su].length]) : T.segno(w) : `<b>${T.esc(w)}</b>`;
    const dice = su !== null ? ['Volpi', 'Gazze', 'turisti', 'allarme', 'preso'][su] : mappa && !(insieme(st) && st.fase === 'indovina' && tocco) ? ['Volpi', 'Gazze', 'turisti', 'allarme', 'da prendere'][mappa[k]] : '';
    return `<button class="mu-c${su !== null ? ` su${su}` : mappa ? ` k${mappa[k]}` : ''}${io ? ' io' : ''}${chi.length ? ' punta' : ''}${st.ultima && st.ultima[0] === k ? ' ultima' : ''}" ${si ? `data-x="p${k}" aria-pressed="${io}"` : 'disabled'}${st.cfg.disegni ? ` aria-label="Quadro ${k + 1}${dice ? ': ' + dice : ''}"` : dice ? ` aria-label="${T.esc(w)}: ${dice}"` : ''}>${dentro}${c !== null ? `<em>${faccia(c)}</em>` : ''}${st.segni[k].length && su === null ? `<u>${st.segni[k].map(s => `<s class="q${s}"></s>`).join('')}</u>` : ''}${nomi.length ? `<i>${nomi.length > 2 ? `in ${nomi.length}` : nomi.join(', ')}</i>` : ''}</button>`;
  }).join('')}</div>`;
};
const punti = st => insieme(st)
  ? `<div class="mu-t">${st.tappa !== undefined ? `<span>${TAPPE[st.tappa][0]}</span>` : ''}<span class="q4">Quadri <b>${presi(st, 4)}/15</b></span><span>Turni <b>${st.turni}</b></span>${st.errori < st.turni ? `<span>Errori <b>${st.errori}</b></span>` : ''}</div>`
  : `<div class="mu-t">${[0, 1].map(q => `<span class="q${q}${st.team === q && !st.finita ? ' on' : ''}">${NOMI[q]} <b>${presi(st, q)}/${st.tot[q]}</b></span>`).join('')}</div>`;
const quanto = n => n === INF ? '∞' : n, orologio = st => st.fine ? '<b class="mu-ore" data-fine></b>' : '';
const dice = st => st.detto ? `<p class="mu-d" role="status">${T.detto(st.detto)}</p>` : '';
// gli indizi già dati, per l'ultima parola in più
const vecchi = st => { const l = st.indizi.filter(([q], i) => (insieme(st) || q === st.team) && !(st.fase === 'indovina' && i === st.indizi.length - 1)); return l.length ? `<p class="mu-v">Prima: ${l.map(([q, w, n]) => `<span class="q${q}">${T.esc(w || 'a voce')} ${quanto(n)}</span>`).join('')}</p>` : ''; };
// quello che la mente sta scrivendo: k dice per quale indizio
let scrivo = { k: '', n: 2 };

g.scena = (st, j, capo) => {
  if (st.fase === 'squadre') { const [a, b, c] = squadre.scena(st, SQ, capo, 'Si comincia', `<p class="nota">${insieme(st) ? 'Ogni gruppo ha una mappa sua, e fa indovinare l\'altro' : 'Il primo di ogni banda è la <b>mente</b>: vede la mappa e dà gli indizi'}</p>`); return [`<div class="mu-sq${insieme(st) ? '' : ' menti'}">${a}</div>`, b, c]; }
  const chi = st.tocca === undefined ? '' : T.esc(st.nomi[st.tocca]), mia = T.tua(st, j), q = st.team, sua = insieme(st) ? 4 : q;
  if (st.finita) {
    const n = st.tot[1] - presi(st, 1), VOTO = ['', 'Per un pelo!', 'Bel colpo', 'Gran lavoro di squadra', 'Ladri provetti', 'Colpo da maestri', 'Da film!', 'Incredibile!', 'Leggendario!'];
    const titolo = st.vince < 0 ? 'Vi hanno presi!' : insieme(st) ? 'Colpo riuscito!' : st.modo === 'sola' ? st.vince ? 'Le Gazze vi hanno battuto' : VOTO[n] || VOTO[8] : `Vincono le ${NOMI[st.vince]}!`;
    const f = st.vince < 0 ? 'allarme' : insieme(st) ? 'insieme' : GRANDI[st.vince][0];
    return [`<div class="mu-fine"><span>${T.fig('museo', f)}</span><div><p class="n">${titolo}</p><p>${T.detto(st.detto)}</p></div></div>${muro(st, j)}${st.modo === 'bande' && st.vinte[0] + st.vinte[1] > 1 ? `<p class="mu-t"><span class="q0">Volpi <b>${st.vinte[0]}</b></span><span class="q1">Gazze <b>${st.vinte[1]}</b></span></p>` : ''}`,
      capo ? `<button class="btn big" id="again" data-x="ancora">${st.tappa === undefined ? 'Rivincita' : st.vince === 0 && st.tappa < TAPPE.length - 1 ? `Si va a ${TAPPE[st.tappa + 1][0]}` : 'Riproviamo'}</button><button class="btn alt" id="set" data-x="set">Impostazioni</button>` : T.fineTasti(false)];
  }
  if (st.fase === 'passa') return [`${punti(st)}${dice(st)}<div class="who mu-chi q${sua}"><span>${T.fig('museo', 'mappa')}</span><p class="lead">${insieme(st) ? 'Dà l\'indizio' : `La mente delle ${NOMI[st.poi === 'rivali' ? 0 : q]}`}</p><p class="n">${chi}</p><p>Prendi il telefono: la mappa la vedi solo tu</p></div>`,
    '<button class="btn big" id="go" data-x="via">Apri la mappa</button>'];
  const scelta = st.punta[j === null ? 's' : j], tasto = (testo, nulla) => `<span data-vivo class="mu-go">${scelta === undefined || st.su[scelta] !== null ? `<button class="btn big" disabled>${nulla}</button>` : `<button class="btn big" id="ruba" data-x="ruba ${scelta}">${testo}${st.cfg.disegni ? ' questo' : ` «${T.esc(st.carte[scelta])}»`}</button>`}</span>`;
  if (st.fase === 'multa' || st.fase === 'rivali') {
    const s = st.fase === 'multa' ? q : 1;
    return [`${punti(st)}${dice(st)}<p class="mu-f q${s}">${mia ? st.fase === 'multa' ? 'Regalo: scegli un <b>vostro</b> quadro' : 'Le Gazze ne rubano uno: <b>quale?</b>' : `${chi} sceglie un quadro delle ${NOMI[s]}`}</p>${muro(st, j, mia)}`, mia ? tasto('Va via', 'Tocca un quadro') : ''];
  }
  if (st.fase === 'indizio') {
    const k = `${st.r}|${st.indizi.length}|${st.turni}|${presi(st, 0)}|${presi(st, 1)}`;
    if (!mia) return [`${punti(st)}${dice(st)}<p class="mu-f q${sua}">${orologio(st)}<b>${chi}</b> pensa all'indizio</p>${muro(st, j)}${vecchi(st)}`, ''];
    if (scrivo.k !== k) scrivo = { k, n: 2 };
    return [`${punti(st)}${dice(st)}<p class="mu-f q${sua}">${orologio(st)}${insieme(st) ? 'Fai trovare quelli <b>verdi</b>' : `Fai trovare quelli delle <b>${NOMI[q]}</b>`}</p>${muro(st, j)}${vecchi(st)}`,
      `<div class="mu-s"><input id="w" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Una parola sola" aria-label="Il tuo indizio" value="${T.esc(T.bozza(k)[0] || '')}"><div class="mu-n"><button data-d="-1" aria-label="Meno">−</button><output id="n" aria-live="polite">${quanto(scrivo.n)}</output><button data-d="1" aria-label="Più">+</button></div></div><button class="btn big" id="dai">Dai l'indizio</button>`,
      (el, tocca) => {
        const w = el.querySelector('#w'), dai = el.querySelector('#dai'), n = el.querySelector('#n');
        w.oninput = () => T.bozza(k, [w.value]);
        el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { scrivo.n = Math.max(0, Math.min(INF, scrivo.n + +b.dataset.d)); n.textContent = quanto(scrivo.n); T.tone(520, .05); });
        const via = () => {
          const v = w.value.trim(), c = sulMuro(st, v);
          if (/\s/.test(v)) return T.avviso('Una parola <b>sola</b>');
          if (c) return T.avviso(`«${T.esc(c)}» è sul muro: non vale`);
          dai.disabled = true; dai.dataset.fermo = 1; tocca(['dai', v, scrivo.n]);
        };
        dai.onclick = via; w.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); w.blur(); } };
      }];
  }
  if (st.fase === 'ultimo') {
    return [`${punti(st)}${dice(st)}<p class="mu-f q4">${j === null ? `Turni finiti! Indovinano le <b>${NOMI[st.lato]}</b>` : 'Turni finiti! Niente indizi: <b>chi sbaglia fa perdere tutti</b>'}</p>${muro(st, j, true)}${vecchi(st)}`,
      `${tasto('Prendiamo', 'Tocca una parola')}${j === null ? `<button class="btn alt" id="lato" data-x="lato">Indovinano le ${NOMI[1 - st.lato]}</button>` : ''}`];
  }
  const [w, n] = st.indizio, posso = j === null || ladri(st).includes(j), quante = limite(st) - st.fatti;
  const fa = st.volata ? 'Prendeteli tutti!' : posso ? quante === Infinity ? 'Toccate quante volete' : quante === 1 ? 'Ancora una' : `Ancora ${quante} al massimo` : insieme(st) ? 'Zitti: indovinano gli altri' : squadre.sua(st, j) === q ? 'Zitto! Decidono loro' : `Indovinano le ${NOMI[q]}`;
  return [`${punti(st)}<div class="mu-i q${sua}"><b>${w ? T.esc(w) : 'A voce'}</b><i>${quanto(n)}</i></div><p class="mu-f">${orologio(st)}<span>${fa}</span>${capo && !st.fatti && !st.volata ? '<button class="mu-no" id="nonvale">Non vale?</button>' : ''}</p>${st.volata ? dice(st) : ''}${muro(st, j, posso)}${vecchi(st)}`,
    posso ? `<div class="mu-due">${st.fatti && !st.volata ? '<button class="btn alt" id="basta" data-x="basta">Basta così</button>' : ''}${tasto(insieme(st) ? 'Prendiamo' : 'Rubiamo', st.cfg.disegni ? 'Toccate un quadro' : 'Toccate una parola')}</div>` : '',
    (el, tocca) => {
      const b = el.querySelector('#nonvale'); if (!b) return;
      b.onclick = () => T.sheet(`<h3>L'indizio non vale?</h3><p>Più di una parola, una parola del muro, o un gesto. ${insieme(st) ? 'Perdete il turno.' : st.modo === 'sola' ? 'Il turno finisce qui.' : 'Il turno finisce, e gli altri scoprono uno dei loro quadri.'}</p><button class="btn big" id="nv">Non vale</button><button class="btn alt" data-close>Va bene così</button>`, 'L\'indizio non vale?', s => { s.querySelector('#nv').onclick = () => { T.closeSheet(); tocca('nonvale'); }; });
    }];
};
// cosa c'era dietro: si vede grande su tutti i telefoni, un attimo
let mostrata = '';
g.effetto = (el, st) => {
  if (!st.ultima) return;
  const [k, c] = st.ultima, id = `${st.r}|${k}|${c}|${st.segni[k].length}`;
  if (mostrata === id) return;
  mostrata = id; document.querySelectorAll('.mu-pop').forEach(x => x.remove());
  if (st.finita) return;
  const d = document.createElement('div'); d.className = `mu-pop q${c}`; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `${T.fig('museo', GRANDI[c][k % GRANDI[c].length])}<b>${['Volpi!', 'Gazze!', 'Turisti…', 'Allarme!', 'Preso!'][c]}</b>`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
};
T.scena.gioco(g);
}
