{
// Il torneo di Ultima! (0.56.0; UNO Championship Series, 2026): da 6 a 20 persone, a tavoli. A ogni prova valgono due regole a
// sorpresa, le stesse per tutti (data/ultima.js, SORPRESE); chi vince prende 1, gli altri in fila per carte rimaste, e alla fine
// passa chi ha la somma più bassa: i primi due di ogni tavolo giocano la finale, una mano sola.
// Ogni tavolo è una partita intera di Ultima! (st.tavoli[i].st), giocata con le sue mosse e le sue schermate: qui si traducono solo
// i posti. I tavoli vanno avanti insieme, quindi ogni tocco dice a che punto era il suo (tav.k), e per il motore resta lo stesso giro.
const U = T.games.find(x => x.id === 'ultima'), { regole, sorprese } = T.ut, { SORPRESE } = T.data.ultima, { turno, gente } = T.tavolo;
const nome = (st, q) => T.esc(st.nomi[q]), nomi = (st, l) => T.elenco(l.map(q => `<b>${nome(st, q)}</b>`));
const g = {
  id: 'torneo', aiuti: 'Le carte che vanno brillano', min: 6, max: 20, name: 'Il torneo', color: 'lemon', meta: 'Da 6 a 20 · due regole a sorpresa a ogni prova, poi la finale',
  icon: T.icon('<path d="M28 14h44v10h16c2 20-6 32-22 35a20 20 0 0 1-10 7v10h16v12H28V76h16V66a20 20 0 0 1-10-7C18 56 10 44 12 24h16zm-6 20c0 7 3 12 8 14l-2-14zm56 0h-6l-2 14c5-2 8-7 8-14z" fill-rule="evenodd"/>'),
  get rules() {
    const v = T.scena.vista(), st = v && v.g === g && v.st;
    return `${st && st.sp ? `<h3>Adesso valgono</h3>${regole(st.sp)}<h3>Come funziona</h3>` : ''}<ol><li>Si gioca a <b>Ultima!</b>, divisi in <b>tavoli</b>: stesso colore o stesso numero, e vince chi finisce le carte.</li><li>A ogni prova valgono <b>due regole a sorpresa</b>, le stesse per tutti.</li><li>Finita la prova chi ha vinto prende <b>1 punto</b>, il secondo 2, il terzo 3… Conta chi ha meno carte in mano.</li><li>Dopo l'ultima prova i <b>due con meno punti</b> di ogni tavolo vanno in <b>finale</b>.</li><li>In finale chi finisce le carte per primo <b>vince il torneo</b>.</li></ol><h3>Le dodici regole</h3>${regole(Object.keys(SORPRESE))}`;
  },
  cosa: 'giocano al loro tavolo'
};
g.righe = c => `<div class="blk"><span>Quante prove prima della finale?</span>${T.seg('prove', [[1, '1'], [2, '2'], [3, '3']], c.prove || 3)}</div>`;
g.leggi = () => ({ prove: +(T.segv('prove') || 3), tel: T.on('tel') });

// con un telefono solo si gioca un tavolo per volta: meno ce n'è meglio è (dieci persone per mazzo); con tanti, tavoli da quattro a sei
const quantiTavoli = (n, tel) => tel ? n < 8 ? 1 : Math.ceil(n / 6) : Math.ceil(n / 10);
const suo = (st, j) => j === null ? st.tavoli.findIndex(t => !t.st.finita) : st.tavoli.findIndex(t => t.p.includes(j));
const inVia = (st, q) => (st.via || []).includes(q);
const deciso = st => st.tavoli.every(t => t.st.finita);

const prova = st => {
  const S = st.segreto, cfg = { goal: 1, carte: 7, tel: st.cfg.tel, mazzo: 'classico', sp: st.sp }; S.t = [];
  st.tavoli.forEach((t, i) => { t.k = 0; t.st = U.inizia(cfg, t.p.map(q => st.nomi[q])); S.t[i] = t.st.segreto; delete t.st.segreto; });
  st.fase = 'gioco'; segna(st); return true;
};
// le due regole della prossima prova: mai due volte le stesse nello stesso torneo, finché bastano
const pesca = st => { const S = st.segreto; if (S.mazzo.length < 2) S.mazzo = T.shuffle(sorprese('classico', { tel: st.cfg.tel })); st.sp = S.mazzo.splice(0, 2); st.fase = 'regole'; st.tocca = undefined; st.suono = 'si'; return true; };
// con un tavolo solo il motore sa di chi è il turno (e può saltarlo); con tanti lo dice g.qui
const segna = st => { const t = st.tavoli.length === 1 && st.tavoli[0]; st.tocca = st.fase === 'gioco' && t && t.st.tocca !== undefined ? t.p[t.st.tocca] : undefined; };
g.inizia = (cfg, nomi) => {
  const n = quantiTavoli(nomi.length, cfg.tel), st = { cfg, nomi, prova: 1, tavoli: Array.from({ length: n }, () => ({ p: [] })), posti: nomi.map(() => []), segreto: { mazzo: [], t: [] } };
  T.shuffle(nomi.map((_, q) => q)).forEach((q, i) => st.tavoli[i % n].p.push(q));
  pesca(st); st.suono = null; return st;
};
// 1 a chi ha vinto, poi chi ha meno carte; a pari carte stesso posto, e quello dopo si salta. Chi se n'è andato è ultimo
const arrivo = (st, t) => { const c = t.p.map((q, x) => x === t.st.vince ? -1 : inVia(st, q) ? 999 : t.st.quante[x]); return c.map(x => 1 + c.filter(y => y < x).length); };
const somma = l => l.reduce((a, b) => a + b, 0);
// a pari punti decide l'ultima prova, poi quella prima; poi il numero pescato (segreto.sorte), come nella scatola
const fila = (st, l) => l.slice().sort((a, b) => { const A = st.posti[a], B = st.posti[b]; let d = somma(A) - somma(B); for (let i = A.length; !d && i--;) d = A[i] - B[i]; return d || st.sorte.indexOf(a) - st.sorte.indexOf(b); });
const fine = st => {
  if (st.finale) { const t = st.tavoli[0]; st.fase = 'fine'; st.finita = true; st.vince = t.p[t.st.vince]; st.suono = 'vince'; return true; }
  st.tavoli.forEach(t => arrivo(st, t).forEach((x, i) => st.posti[t.p[i]].push(x)));
  st.sorte = st.sorte || T.shuffle(st.nomi.map((_, q) => q)); st.fase = 'classifica'; st.suono = 'vince';
  if (st.prova >= st.cfg.prove) st.passano = st.tavoli.flatMap(t => fila(st, t.p.filter(q => !inVia(st, q))).slice(0, 2));
  return true;
};
const avanti = st => {
  if (!st.passano) { st.prova++; return pesca(st); }
  const l = st.passano.filter(q => !inVia(st, q));
  st.finale = true; st.gironi = st.tavoli.map(t => t.p);
  if (l.length < 2) { st.fase = 'fine'; st.finita = true; st.vince = l[0] ?? st.passano[0]; st.suono = 'vince'; return true; }
  st.tavoli = [{ p: T.shuffle(l) }]; return pesca(st);
};
// una mossa al tavolo i, del posto x (null: telefono solo; -1: salta)
const muovi = (st, i, x, cosa, capo) => {
  const t = st.tavoli[i], S = st.segreto, L = t.st; if (!L || L.finita) return;
  L.segreto = S.t[i]; L.via = t.p.flatMap((q, k) => inVia(st, q) ? [k] : []); L.suono = null;
  const c = U.mossa(L, x, cosa, capo);
  S.t[i] = L.segreto; delete L.segreto; if (c && c !== 'resta') t.k++;
  return c;
};
const manca = t => t.st.finita ? [] : (t.st.tocca !== undefined ? [t.st.tocca] : U.mancano(t.st)).map(k => t.p[k]);
// chi se n'è andato da venti secondi non ferma il suo tavolo: salta da solo, appena si muove qualcuno a un tavolo qualsiasi
const solo = (st, t, i) => {
  const via = () => { const l = manca(t); return l.length && l.every(q => inVia(st, q)); };
  if (!via()) { t.fermo = 0; return; }
  t.fermo = t.fermo || Date.now();
  for (let n = 0; n < 99 && Date.now() - t.fermo > 20000 && via() && muovi(st, i, -1, 'salta'); n++);
};
g.mossa = (st, j, x, capo) => {
  st.tavoli.forEach(t => { if (t.st) t.st.suono = null; });
  if (st.fase === 'regole') return x === 'via' && capo && prova(st);
  if (st.fase === 'classifica') return x === 'avanti' && capo && avanti(st);
  if (st.fase !== 'gioco') return;
  let c;
  if (x === 'salta') { const m = g.mancano(st)[0], i = m === undefined ? -1 : suo(st, m); if (i < 0) return; c = muovi(st, i, -1, 'salta', false); }
  else {
    const i = suo(st, j), m = Array.isArray(x) ? x[0] === 't' && [x[1], x[2]] : typeof x === 'string' && /^\d+\|/.test(x) && [+x.slice(0, x.indexOf('|')), x.slice(x.indexOf('|') + 1)];
    if (i < 0 || !m || m[0] !== st.tavoli[i].k) return;   // un tocco di prima, o di chi non gioca
    c = muovi(st, i, j === null ? null : st.tavoli[i].p.indexOf(j), m[1], capo);
  }
  if (!c) return;
  st.tavoli.forEach((t, i) => solo(st, t, i));
  if (deciso(st)) return fine(st);
  segna(st); return 'resta';
};
g.mancano = st => st.fase !== 'gioco' ? [] : st.tavoli.flatMap(manca);
g.privato = (st, j) => { const i = st.fase === 'gioco' ? suo(st, j) : -1, t = st.tavoli[i]; return !t || t.st.finita ? { m: [] } : U.privato({ ...t.st, segreto: st.segreto.t[i] }, j === null ? null : t.p.indexOf(j)); };
// per il motore: di chi è il turno e a che punto siamo, al tavolo di chi guarda (suoni, vibrazione, dove si era arrivati a leggere)
g.qui = (st, j) => {
  const t = st.fase === 'gioco' && st.tavoli[suo(st, j)]; if (!t) return { fase: st.fase, tocca: undefined, suono: st.suono };
  const chi = t.st.tocca !== undefined ? [t.st.tocca] : U.mancano(t.st), io = j === null ? -1 : t.p.indexOf(j);
  return { fase: `${t.st.fase} ${t.st.finita ? 'f' : ''}`, tocca: t.st.finita ? undefined : chi.includes(io) ? j : chi.length ? t.p[chi[0]] : undefined, suono: t.st.suono };
};

// ---- le schermate
const titolo = st => st.finale ? 'La finale' : st.cfg.prove > 1 ? `Prova ${st.prova} di ${st.cfg.prove}` : 'Si gioca per la finale';
const tavoli = (st, dentro) => `<div class="tn-tavoli">${st.tavoli.map((t, i) => `<section><h3>Tavolo ${i + 1}</h3>${dentro(t, i)}</section>`).join('')}</div>`;
// gli altri tavoli, mentre si aspetta: chi gioca e quante carte ha
const altri = (st, io) => st.tavoli.flatMap((t, i) => i === io || t.st.finita ? [] : [`<p class="nota">${st.tavoli.length > 1 ? `Tavolo ${i + 1}: stanno ancora giocando` : 'Stanno giocando'}</p>${gente(t.st)}`]).join('');
g.scena = (st, j, capo) => {
  if (st.fase === 'regole') return [`<p class="fase giorno">${titolo(st)}</p>${regole(st.sp)}${st.finale ? `<p class="lead">Giocano ${nomi(st, st.tavoli[0].p)}</p>` : st.tavoli.length > 1 ? tavoli(st, t => `<p>${t.p.map(q => q === j ? `<b>${nome(st, q)}</b>` : nome(st, q)).join(', ')}</p>`) : ''}`,
    capo ? '<button class="btn big" id="ok" data-x="via">Si gioca!</button>' : '<p class="tocca">Il via lo dà chi ha aperto la stanza</p>', alto];
  if (st.fase === 'classifica') {
    const ult = st.passano, riga = q => { const l = st.posti[q]; return `<li class="${ult && ult.includes(q) ? 'si' : ''}${q === j ? ' io' : ''}"><span>${nome(st, q)}</span>${l.map(x => `<i>${x}</i>`).join('')}<b>${somma(l)}</b></li>`; };
    return [`<p class="fase giorno">${ult ? 'Chi va in finale' : `Dopo ${st.prova === 1 ? 'la prima prova' : `${st.prova} prove`}`}</p>${st.tavoli.length > 1 ? tavoli(st, t => `<ol class="tn-fila">${fila(st, t.p).map(riga).join('')}</ol>`) : `<ol class="tn-fila">${fila(st, st.tavoli[0].p).map(riga).join('')}</ol>`}<p class="nota">${ult ? `In finale ${nomi(st, ult)}` : 'Meno punti è meglio: i <b>primi due</b> vanno in finale'}</p>`,
      capo ? `<button class="btn big" id="ok" data-x="avanti">${ult ? 'Alla finale!' : 'Prossima prova'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  }
  if (st.fase === 'fine') return [`<div class="who"><p class="s" aria-hidden="true">${T.fig('ultima', 'corona')}</p><p class="lead">Vince il torneo</p><p class="n">${nome(st, st.vince)}</p>${st.passano.length > 1 ? `<p>In finale con ${nomi(st, st.passano.filter(q => q !== st.vince))}</p>` : ''}</div>`, T.fineTasti(capo)];
  const i = suo(st, j), t = st.tavoli[i], prove = `<p class="tn-dove">${titolo(st)}${st.tavoli.length > 1 && i >= 0 ? ` · tavolo ${i + 1}` : ''}</p>`;
  // chi non è in finale guarda; chi ha finito aspetta gli altri tavoli
  if (!t) return [`${turno(false, 'Fate il tifo!')}${U.scena({ ...st.tavoli[0].st, mio: { m: [] } }, -1, false)[0]}`, '<p class="tocca">Stai guardando la finale</p>', alto];
  if (t.st.finita) { const x = arrivo(st, t)[t.p.indexOf(j)]; return [`<div class="who corto"><p class="lead">${x === 1 ? 'Hai vinto il tavolo!' : 'Al tavolo sei arrivato'}</p><p class="n">${x === 1 ? 'Primo posto' : `${x}º`}</p><p>${x === 1 ? 'Un punto solo: meglio di così non si può' : `${x} punti: meno sono, meglio è`}</p></div>${altri(st, i)}`, '<p class="tocca">Si aspettano gli altri tavoli</p>', alto]; }
  const [mezzo, basso, mount] = U.scena({ ...t.st, mio: st.mio }, j === null ? null : t.p.indexOf(j), j === null || capo), k = h => h.replace(/data-x="/g, `data-x="${t.k}|`);
  return [`${st.cfg.tel ? '' : prove}${k(mezzo)}`, k(basso), mount && ((el, manda, nuovo) => mount(el, (x, zitto) => manda(typeof x === 'string' ? `${t.k}|${x}` : ['t', t.k, x], zitto), nuovo))];
};
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
// chi tocca prima, al suo tavolo: gli altri tavoli non c'entrano
g.chiaveGara = (st, j) => { const i = st.fase === 'gioco' ? suo(st, j) : -1; return i < 0 ? st.k : `${i} ${st.tavoli[i].k}`; };
g.gara = (st, j, x, ms) => {
  const i = st.fase === 'gioco' ? suo(st, j) : -1, t = st.tavoli[i]; if (!t || !t.st || t.st.finita) return [];
  return U.gara({ ...t.st, segreto: st.segreto.t[i] }, t.p.indexOf(j), Array.isArray(x) ? x[2] : String(x).replace(/^\d+\|/, ''), ms).map(k => t.p[k]);
};
T.scena.gioco(g);
}
