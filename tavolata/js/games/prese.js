{
// I giochi di carte a prese (0.46.0), a scena, con le 40 napoletane: Tressette e Briscola chiamata. A turno una carta a testa,
// la più forte prende tutto e ricomincia. Regole da it.wikipedia.org (Tressette, Varianti della briscola); docs/giochi.md.
const { nome, svg, semi, seme } = T.nap, ATTESA = 1900;
const via = (st, k) => (st.via || []).includes(k), chi = (st, k) => `*${st.nomi[k]}*`, dopo = (st, k) => (k + 1) % st.nomi.length;
const elenco = l => T.elenco(l);
const togli = (l, k) => { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); return i >= 0; };
// a chi tocca: col telefono solo prima glielo si passa
const tocca = (st, k, fase = 'gioca') => { st.tocca = k; st.poi = fase; st.fase = st.cfg.tel ? fase : 'copri'; return true; };
const scopri = (st, j, x) => { if (x !== 'vedi' || j !== null || st.fase !== 'copri') return; st.fase = st.poi; return true; };
// la carta c va in mezzo; con l'ultima si guarda la presa per un momento (poi arriva 'tempo')
const cala = (st, k, c, vince, gioca) => {
  togli(st.segreto.mani[k], c); st.presa.push([k, c]); st.suono = 'tic';
  if (st.presa.length < gioca.length) return tocca(st, gioca[(gioca.indexOf(k) + 1) % gioca.length]);
  st.prende = st.presa.reduce((a, b) => vince(b[1], a[1], st) ? b : a)[0];
  st.fase = 'presa'; st.tocca = undefined; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return true;
};
const quante = st => { st.quante = st.segreto.mani.map(m => m.length); return true; };

// ---- lo schermo, uguale per tutti e due
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
// in basso a chi non tocca; in cima: a chi tocca, o chi ha preso
const aspetta = st => st.fase === 'presa' ? '<p class="tocca">Un attimo…</p>' : T.toccaRiga(st);
const cima = (st, j, nota) => st.fase === 'presa' ? T.tavolo.turno(false, `Prende ${T.esc(st.nomi[st.prende])}`, nota) : T.tavolo.tocca(st, j, nota);
const { passa, vinta, finita } = T.tavolo, mano = (st, m, puo, tua) => T.tavolo.mano(m, { svg, nome, classe: 'np', puo, tua, apri: st.nomi.length > 4 });
// il tavolo: ognuno con la carta che ha giocato in questa presa
const tavolo = (st, l, o) => T.tavolo.posti(st, l, { ...o, carta: k => { const p = st.presa.find(x => x[0] === k); return p && `<span class="oc np${p === st.presa[st.presa.length - 1] ? ' nuova' : ''}" role="img" aria-label="${nome(p[1])}">${svg(p[1])}</span>`; }, classe: k => (st.fase === 'presa' && st.prende === k ? 'prende ' : '') + (o.classe ? o.classe(k) : '') }) + (st.log ? `<p class="cm-log">${T.frase(st.log, st.nomi, T.nap.kk)}</p>` : '');

// ---- Tressette. In 4 a coppie; in 2 si pesca dopo ogni presa; in 3 ognuno per sé; in più di 4 si gioca «a perdere»
const FORZA = '4567FCRA23', TERZI = { A: 3, 2: 1, 3: 1, R: 1, C: 1, F: 1 }, forza = c => FORZA.indexOf(c[0]);
const batteT = (b, a) => b[1] === a[1] && forza(b) > forza(a);   // a: la più forte finora. Chi non ha il seme non prende mai
const rispondi = (st, m) => { const s = st.presa.length && st.presa[0][1][1], l = s ? m.filter(c => c[1] === s) : []; return l.length ? l : m; };
const lato = (st, k) => st.coppie ? k % 2 : k, lati = st => st.coppie ? 2 : st.nomi.length;
const ordina = m => m.sort((a, b) => 'dcsb'.indexOf(a[1]) - 'dcsb'.indexOf(b[1]) || forza(b) - forza(a));
const NOMI3 = { A: 'assi', 2: 'due', 3: 'tre' };
// gli accusi di una mano: tre o quattro uguali tra assi, due e tre, e la napoletana (asso, due e tre dello stesso seme)
const accusi = m => [
  ...'A23'.split('').flatMap(v => { const n = m.filter(c => c[0] === v).length; return n > 2 ? [[v, n, `${n === 4 ? 'quattro' : 'tre'} ${NOMI3[v]}`]] : []; }),
  ...'dcsb'.split('').flatMap(s => ['A', '2', '3'].every(v => m.includes(v + s)) ? [['n' + s, 3, `napoletana di ${semi[s]}`]] : [])
];
const tr = {
  id: 'tressette', aiuti: 'Le carte che puoi giocare brillano', min: 2, max: 8, squadre: 4, name: 'Tressette', color: 'mint', meta: 'Da 2 a 8 · rispondi al seme, il tre è il più forte',
  icon: T.icon('<rect x="8" y="22" width="40" height="62" rx="7" transform="rotate(-14 28 53)" opacity=".45"/><rect x="30" y="16" width="40" height="62" rx="7" opacity=".7"/><rect x="54" y="22" width="40" height="62" rx="7" transform="rotate(14 74 53)"/>'),
  rules: '<ol><li>Uno gioca una carta. Gli altri devono rispondere con lo <b>stesso seme</b>, se ce l\'hanno.</li><li>Prende la più forte di quel seme: <b>3</b>, poi <b>2</b>, <b>asso</b>, re, cavallo, fante, 7, 6, 5, 4.</li><li>L\'<b>asso</b> vale 1 punto. Ogni <b>tre</b> carte tra 3, 2 e figure, un altro punto. L\'ultima presa ne vale 1.</li><li>In 4 si gioca a <b>coppie</b>: il 1° col 3°. In più di 4 si gioca <b>a perdere</b>: vince chi ha meno punti.</li></ol><p><b>Accusi</b>: tre assi, tre due o tre tre valgono 3 punti (quattro, 4). Anche asso, due e tre dello stesso seme. Li conta l\'app.</p><p>In coppia, quando apri la presa, puoi dire solo <b>busso</b> (gioca la tua più alta), <b>striscio</b> (ne ho altre) o <b>volo</b> (era l\'ultima).</p>',
  cosa: 'tengono le carte sul loro'
};
tr.righe = c => `<div class="blk"><span>Come si gioca?<small>In più di 4 sempre a perdere</small></span>${T.seg('modo', [['norm', 'A fare punti'], ['perde', 'A perdere']], c.modo || 'norm')}</div><div class="blk"><span>A quanto si arriva?</span>${T.seg('tra', [[11, '11'], [21, '21'], [31, '31']], c.tra || 21)}</div>`;
tr.leggi = () => ({ modo: T.segv('modo') || 'norm', tra: +(T.segv('tra') || 21), tel: T.on('tel') });
const daiT = st => {
  const n = st.nomi.length, resto = n === 2 ? 0 : 40 % n, fuori = ['4b', '4s', '4c', '4d', '5b'].slice(0, resto), m = T.shuffle(T.nap.tutte.filter(c => !fuori.includes(c))), q = n === 2 ? 10 : m.length / n;
  st.segreto = { mani: st.nomi.map(() => ordina(m.splice(0, q))), mazzo: m };
  Object.assign(st, { presa: [], terzi: Array(lati(st)).fill(0), acc: Array(lati(st)).fill(0), detti: st.nomi.map(() => ({})), giro: 0, mazzo: m.length, prende: null, conti: null, smazzata: st.smazzata + 1 });
  st.da = dopo(st, st.da); st.log = `Comincia ${chi(st, dopo(st, st.da))}${resto ? `. Senza ${resto > 1 ? `le ${resto} carte più basse` : 'il quattro di bastoni'}` : ''}`;
  tocca(st, dopo(st, st.da)); quante(st);
  return st;
};
tr.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, st = { cfg, nomi, perde: cfg.modo === 'perde' || n > 4, da: T.rnd(n), smazzata: 0, vinte: prima ? prima.vinte : nomi.map(() => 0) };
  st.coppie = n === 4 && !st.perde; st.tot = Array(lati(st)).fill(0);
  return daiT(st);
};
const contaT = st => {
  const p = st.terzi.map((t, q) => Math.floor(t / 3) + st.acc[q]);
  st.conti = p; st.tot = st.tot.map((x, q) => x + p[q]); st.suono = 'si';
  const max = Math.max(...st.tot), bravo = st.perde ? Math.min(...st.tot) : max, l = st.tot.flatMap((x, q) => x === bravo ? [q] : []);
  if (max >= st.cfg.tra && l.length === 1) return finita(st, st.nomi.flatMap((_, k) => lato(st, k) === l[0] ? [k] : []));
  st.fase = 'conta'; st.tocca = undefined; st.log = '';
  return true;
};
tr.scelte = (st, k = st.tocca) => ['gioca', 'copri'].includes(st.fase) ? rispondi(st, st.segreto.mani[k]).map(c => 'g ' + c) : [];
tr.privato = (st, j) => st.segreto.mani[j === null ? st.tocca : j] || [];
tr.mossa = (st, j, x, capo) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? !!daiT(st) : undefined;
  if (st.fase === 'presa') {
    if (x !== 'tempo') return;
    const q = lato(st, st.prende); st.fine = null;
    st.terzi[q] += st.presa.reduce((t, [, c]) => t + (TERZI[c[0]] || 0), 0); st.presa = []; st.giro++;
    if (S.mazzo.length) { const l = [st.prende, dopo(st, st.prende)], p = l.map(k => { const c = S.mazzo.pop(); S.mani[k].push(c); ordina(S.mani[k]); return c; }); st.mazzo = S.mazzo.length; st.log = `${chi(st, l[0])} pesca [${p[0]}], ${chi(st, l[1])} [${p[1]}]`; }
    quante(st);
    if (S.mani.some(m => m.length)) return tocca(st, st.prende);
    st.terzi[q] += 3;
    return contaT(st);
  }
  if (x === 'salta') { const l = tr.scelte(st); return tr.mossa(Object.assign(st, { fase: 'gioca' }), j, T.pick(l), 'salta'); }
  if (capo !== 'salta' && !T.tua(st, j)) return;
  if (st.fase === 'copri') return scopri(st, j, x);
  const k = st.tocca, c = String(x).slice(2);
  if (!String(x).startsWith('g ') || !rispondi(st, S.mani[k]).includes(c)) return;
  st.log = '';
  // gli accusi: nella prima presa; in due anche dopo, quando arrivano pescando
  if (!st.perde && (!st.giro || st.nomi.length === 2)) accusi(S.mani[k]).forEach(([a, n, t]) => { const gia = st.detti[k][a] || 0; if (n > gia) { st.detti[k][a] = n; st.acc[lato(st, k)] += n - gia; st.log += `${st.log ? '. ' : ''}${chi(st, k)}: *${t}*, ${n - gia} ${n - gia > 1 ? 'punti' : 'punto'}`; st.suono = 'si'; } });
  const detto = st.log, r = cala(st, k, c, batteT, st.nomi.map((_, q) => q));
  if (detto) st.suono = 'si';
  quante(st);
  return r;
};
const lui = (st, q) => st.coppie ? `${T.esc(st.nomi[q])} e ${T.esc(st.nomi[q + 2])}` : T.esc(st.nomi[q]);
tr.scena = (st, j, capo) => {
  const tab = () => `<table class="cm-conti"><tr><th></th><th>Questa</th><th>Totale</th></tr>${st.tot.map((t, q) => `<tr><th>${lui(st, q)}${st.acc[q] ? `<small>accusi ${st.acc[q]}</small>` : ''}</th><td>${st.conti[q]}</td><td><b>${t}</b></td></tr>`).join('')}</table>`;
  if (st.fase === 'fine') return vinta(st, tab() + (st.perde ? '<p class="nota">Si giocava a perdere: vince chi ha <b>meno</b> punti</p>' : ''), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Smazzata ${st.smazzata}</p>${tab()}<p class="nota">${st.perde ? `Quando uno arriva a <b>${st.cfg.tra}</b> vince chi ne ha di meno` : `Si arriva a <b>${st.cfg.tra}</b>`}</p>`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra smazzata</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const mia = st.fase === 'gioca' && T.tua(st, j), testa = `${cima(st, j, st.mazzo ? `Mazzo ${st.mazzo}` : `Presa ${st.giro + 1}`)}${st.nomi.length > 5 ? '<i class="cm-fitto" hidden></i>' : ''}`, tav = tavolo(st, st.nomi.map((_, k) => k), { sotto: k => st.tot[lato(st, k)], classe: k => st.coppie ? 'c' + k % 2 : '' });
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [testa.replace('Tocca a te!', '') + tav + a, b, alto]; }
  if (st.fase === 'presa' && j === null) return [testa + tav, '', alto];
  const m = st.mio || [], l = rispondi(st, m);
  return [testa + tav + mano(st, m, c => l.includes(c), mia), mia ? '<button class="btn big" id="ok" disabled>Tocca una carta</button>' : aspetta(st), (el, t) => { alto(el); if (mia) T.tavolo.gioca(el, t, () => 'Gioca questa'); }];
};
tr.prova = { base: { tra: 21, modo: 'norm' }, cfg: [{}, { modo: 'perde' }, { tra: 11 }], conta: st => st.fase === 'conta' || st.finita ? 40 - (st.nomi.length === 2 ? 0 : 40 % st.nomi.length) : st.segreto.mani.flat().length + st.presa.length + st.segreto.mazzo.length + st.giro * st.nomi.length };
T.scena.gioco(tr);

// ---- Briscola chiamata. In 5; in 6 chi dà le carte sta fuori, in 7 anche quello prima
const SCALA = 'A3RCF76542', VALE = { A: 11, 3: 10, R: 4, C: 3, F: 2 }, NOMEV = { A: 'l\'asso', 3: 'il tre', R: 'il re', C: 'il cavallo', F: 'il fante', 7: 'il sette', 6: 'il sei', 5: 'il cinque', 4: 'il quattro', 2: 'il due' };
const rango = c => SCALA.indexOf(c[0]);
const batteB = (b, a, st) => b[1] === a[1] ? rango(b) < rango(a) : b[1] === st.briscola;
const ordinaB = m => m.sort((a, b) => 'dcsb'.indexOf(a[1]) - 'dcsb'.indexOf(b[1]) || rango(a) - rango(b));
const quanto = p => Math.max(1, Math.floor((p - 1) / 10) - 5);   // da 71 punti in su vale doppio, da 81 triplo…
const detta = c => c.v === '2' && c.p > 61 ? `il due a ${c.p}` : NOMEV[c.v];
const bc = {
  id: 'chiamata', min: 5, max: 7, name: 'Briscola chiamata', color: 'lemon', meta: 'Da 5 a 7 · uno chiama, il compagno è segreto',
  icon: T.icon('<path d="M10 14h58a9 9 0 0 1 9 9v30a9 9 0 0 1-9 9H42L24 78V62H10a9 9 0 0 1-9-9V23a9 9 0 0 1 9-9z" transform="translate(4 2)"/><path d="M34 18c9 10 14 12 14 19 0 6-7 9-12 5l3 9H29l3-9c-5 4-12 1-12-5 0-7 5-9 14-19z" transform="translate(8 0)" fill="var(--c)"/><circle cx="82" cy="76" r="13" opacity=".5"/>'),
  rules: '<ol><li>All\'asta si chiama una <b>carta</b>: ognuno ne chiama una più <b>bassa</b> o passa. Dal più alto: asso, 3, re, cavallo, fante, 7, 6, 5, 4, 2.</li><li>Chi vince dice il <b>seme</b>: è la briscola. Chi ha quella carta è il suo <b>compagno segreto</b>. Non dirlo!</li><li>Si gioca come a Briscola: tre contro due, ma i tre non lo sanno.</li><li>I due devono fare <b>61 punti</b>. Se vincono: 2 punti a chi ha chiamato, 1 al compagno, meno 1 agli altri. Se perdono, il contrario.</li></ol><p>Arrivati al <b>due</b> si alza coi punti: «il due a 65». Da 71 in su vale doppio, da 81 triplo.</p><p>Si può chiamare una carta che si ha <b>in mano</b>: allora si gioca da soli contro quattro, e vale 4.</p>',
  cosa: 'tengono le carte sul loro'
};
bc.righe = c => T.segAuto('Quante mani?', 'mani', [[5, '5'], [10, '10'], [15, '15']], c.mani);
bc.auto = { mani: [[0, 5], [6, 6], [7, 7]] };   // almeno un giro intero: danno le carte tutti
bc.leggi = () => ({ mani: +(T.segv('mani') || 5), tel: T.on('tel') });
const daiB = st => {
  const n = st.nomi.length, m = T.shuffle(T.nap.tutte);
  st.da = dopo(st, st.da);
  const fermi = [st.da, (st.da + n - 1) % n].slice(0, n - 5), l = []; for (let q = 1; q <= n; q++) { const k = (st.da + q) % n; if (!fermi.includes(k)) l.push(k); }
  st.segreto = { mani: st.nomi.map((_, k) => l.includes(k) ? ordinaB(m.splice(0, 8)) : []), socio: null, fatti: st.nomi.map(() => 0) };
  Object.assign(st, { gioca: l, asta: null, passati: [], briscola: null, chiama: null, socio: null, presa: [], giro: 0, prende: null, conti: null, detto: st.nomi.map(() => '') });
  st.log = `${fermi.length ? `${elenco(fermi.map(k => chi(st, k)))} ${fermi.length > 1 ? 'riposano' : 'riposa'}. ` : ''}Comincia l'asta ${chi(st, l[0])}`;
  tocca(st, l[0], 'asta'); quante(st);
  return st;
};
bc.inizia = (cfg, nomi, prima) => daiB({ cfg, nomi, tot: nomi.map(() => 0), smazzata: 1, da: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) });
// quello che si può ancora chiamare: carte più basse; arrivati al due, i punti
const rilanci = st => { const a = st.asta; if (!a) return SCALA.split('').map(v => ({ v, p: 61 })); if (a.v !== '2') return SCALA.slice(SCALA.indexOf(a.v) + 1).split('').map(v => ({ v, p: 61 })); return [1, 2, 5, 10].map(d => a.p + d).filter(p => p <= 120).map(p => ({ v: '2', p })); };
bc.scelte = (st, k = st.tocca) => {
  const f = st.fase === 'copri' ? st.poi : st.fase;
  return f === 'asta' ? ['passo', ...rilanci(st).map(c => `c ${c.v} ${c.p}`)] : f === 'seme' ? 'dcsb'.split('').map(s => 's ' + s) : f === 'gioca' ? st.segreto.mani[k].map(c => 'g ' + c) : [];
};
// socio: chi guarda ha la carta chiamata (lo sa solo lui, finché non la gioca)
bc.privato = (st, j) => { const k = j === null ? st.tocca : j; return { m: st.segreto.mani[k] || [], socio: st.segreto.socio === k && k !== st.chiama }; };
const prossimoAsta = st => {
  const l = st.gioca.filter(k => !st.passati.includes(k));
  if (!l.length) { st.suono = 'no'; daiB(st); st.log = `Hanno passato tutti: si ridanno le carte. ${st.log}`; return true; }
  if (l.length === 1 && st.asta) { st.chiama = l[0]; st.log = `${chi(st, l[0])} chiama *${detta(st.asta)}*. Di che seme?`; return tocca(st, l[0], 'seme'); }
  let k = st.tocca; do k = st.gioca[(st.gioca.indexOf(k) + 1) % 5]; while (st.passati.includes(k));
  return tocca(st, k, 'asta');
};
const contaB = st => {
  const S = st.segreto, due = [...new Set([st.chiama, S.socio])], fatti = due.reduce((t, k) => t + S.fatti[k], 0), solo = due.length < 2, ok = fatti >= st.asta.p, x = quanto(st.asta.p) * (fatti === 120 || !fatti ? 2 : 1) * (ok ? 1 : -1);
  st.conti = st.nomi.map((_, k) => !st.gioca.includes(k) ? 0 : (k === st.chiama ? solo ? 4 : 2 : k === S.socio ? 1 : -1) * x);
  st.tot = st.tot.map((t, k) => t + st.conti[k]); st.socio = S.socio; st.esito = { ok, fatti, solo, x: Math.abs(x) }; st.suono = ok ? 'si' : 'no'; st.log = '';
  if (st.smazzata >= st.cfg.mani) { const max = Math.max(...st.tot); return finita(st, st.tot.flatMap((t, k) => t === max ? [k] : [])); }
  st.fase = 'conta'; st.tocca = undefined;
  return true;
};
bc.mossa = (st, j, x, capo) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') { if (x !== 'ok' || !capo) return; st.smazzata++; return !!daiB(st); }
  if (st.fase === 'presa') {
    if (x !== 'tempo') return;
    S.fatti[st.prende] += st.presa.reduce((t, [, c]) => t + (VALE[c[0]] || 0), 0); st.presa = []; st.giro++; st.fine = null;
    return st.giro < 8 ? tocca(st, st.prende) : contaB(st);
  }
  if (x === 'salta') { const l = bc.scelte(st), f = st.fase === 'copri' ? st.poi : st.fase; st.fase = f; return bc.mossa(st, j, f === 'asta' ? 'passo' : T.pick(l), 'salta'); }
  if (capo !== 'salta' && !T.tua(st, j)) return;
  if (st.fase === 'copri') return scopri(st, j, x);
  if (!bc.scelte(st).includes(x)) return;
  const k = st.tocca;
  if (st.fase === 'asta') {
    if (x === 'passo') { st.passati.push(k); st.detto[k] = 'passa'; st.log = `${chi(st, k)} passa`; st.suono = 'tic'; return prossimoAsta(st); }
    const [, v, p] = x.split(' '); st.asta = { v, p: +p }; st.detto[k] = detta(st.asta); st.log = `${chi(st, k)} chiama *${detta(st.asta)}*`; st.suono = 'si';
    return prossimoAsta(st);
  }
  if (st.fase === 'seme') {
    st.briscola = x.slice(2); st.carta = st.asta.v + st.briscola; S.socio = st.gioca.find(q => S.mani[q].includes(st.carta)); st.suono = 'si';
    st.log = `Briscola è *${semi[st.briscola]}*`;
    return tocca(st, st.gioca[0]);
  }
  st.log = '';
  const c = x.slice(2), r = cala(st, k, c, batteB, st.gioca);
  if (c === st.carta) { st.socio = k; st.suono = 'vince'; st.log = `${k === st.chiama ? `Ma la carta ce l'ha ${chi(st, k)}: gioca *da solo*!` : `Il compagno è ${chi(st, k)}!`}`; }
  quante(st);
  return r;
};
bc.scena = (st, j, capo) => {
  const tab = () => `<p class="cm-log"><b>${T.esc(st.nomi[st.chiama])}</b>${st.esito.solo ? ' da solo' : ` e <b>${T.esc(st.nomi[st.socio])}</b>`}: <b>${st.esito.fatti}</b> punti su ${st.asta.p}. ${st.esito.ok ? 'Ce l\'hanno fatta!' : 'Non ce l\'hanno fatta!'}${st.esito.x > 1 ? ` Vale per ${st.esito.x}` : ''}</p><table class="cm-conti"><tr><th></th><th>Questa</th><th>Totale</th></tr>${st.nomi.map((x, k) => `<tr><th>${T.esc(x)}</th><td>${st.conti[k] > 0 ? '+' : ''}${st.conti[k]}</td><td><b>${st.tot[k]}</b></td></tr>`).join('')}</table>`;
  if (st.fase === 'fine') return vinta(st, tab(), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.smazzata} di ${st.cfg.mani}</p>${tab()}`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const f = st.fase === 'copri' ? st.poi : st.fase, asta = f === 'asta' || f === 'seme', k = j === null ? st.tocca : j;
  const testa = `${cima(st, j, `Mano ${st.smazzata} di ${st.cfg.mani}`)}${st.briscola ? `<p class="cm-bri">${seme(st.briscola)}<span><b>${T.esc(st.nomi[st.chiama])}</b> e chi ha ${T.nap.kk(st.carta)}${st.asta.p > 61 ? ` a ${st.asta.p}` : ''}</span></p>` : ''}`;
  const tav = tavolo(st, st.gioca, { dentro: q => asta ? st.detto[q] : '', classe: q => q === st.chiama || q === st.socio ? 'c0' : '' });
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [testa + tav + a, b, alto]; }
  if (st.fase === 'presa' && j === null) return [testa + tav, '', alto];
  const { m = [], socio } = st.mio || {}, mia = T.tua(st, j), segreto = socio && st.socio === null ? '<p class="cm-segreto">Il compagno <b>sei tu</b>. Non dirlo!</p>' : '';
  if (!st.gioca.includes(k)) return [`${testa}${tav}<div class="who corto"><p class="n">Riposi</p><p>Giochi dalla prossima mano</p></div>`, aspetta(st), alto];
  const carte = mano(st, m, () => true, mia && f === 'gioca');
  if (mia && f === 'asta') return [`${testa}${tav}${carte}<div class="cm-asta">${rilanci(st).map(c => `<button class="btn alt" data-x="c ${c.v} ${c.p}">${c.p > 61 ? c.p : { A: 'Asso', R: 'Re', C: 'Cavallo', F: 'Fante' }[c.v] || c.v}</button>`).join('')}</div>`, '<button class="btn big" id="passo" data-x="passo">Passo</button>', alto];
  if (mia && f === 'seme') return [`${testa}${tav}${carte}`, `<div class="cm-semi">${'dcsb'.split('').map(s => `<button class="btn alt" data-x="s ${s}" aria-label="${semi[s]}">${seme(s)}<span>${semi[s]}</span></button>`).join('')}</div>`, alto];
  return [`${testa}${tav}${segreto}${carte}`, mia && f === 'gioca' ? '<button class="btn big" id="ok" disabled>Tocca una carta</button>' : aspetta(st), (el, t) => { alto(el); if (mia && f === 'gioca') T.tavolo.gioca(el, t, () => 'Gioca questa'); }];
};
bc.prova = { cfg: [{ mani: 5 }], conta: st => st.fase === 'conta' || st.finita ? 40 : st.segreto.mani.flat().length + st.presa.length + st.giro * 5 };
T.scena.gioco(bc);
}
