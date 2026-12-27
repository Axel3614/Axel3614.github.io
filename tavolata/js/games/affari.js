{
// Affari di paese (0.60.0), a scena: il gioco di carte del paese. Tre quartieri completi, di colori diversi, e hai vinto. Due mazzi, come le due
// scatole: «Il classico» e «Senza cuore» (coi favori: chi non può pagare dà un gettone e poi una carta della mano). Regole e numeri dal foglio
// ufficiale E3113 (docs/espansioni.md, punto 4); botteghe, nomi e testi sono nostri. Nostro dove il foglio tace: la casa e il palazzo di un
// quartiere che si rompe vanno in banca come soldi; una bottega presa va da sola dove serve di più (il jolly si sposta nel proprio turno).
// Una carta: codice.copia. $5 soldi, m1 la bottega (gli id del tabellone), Wbv jolly di due colori, W* di tutti, Fbv affitto, Dbv affitto doppio.
const P = T.data.paese, luogo = c => P.BOTTEGHE[c] || P.ALTRE[c];
const COL = Object.fromEntries([['m', 1, [1, 2], 'm1 m2'], ['a', 1, [1, 2, 3], 'a1 a2 a3'], ['r', 2, [1, 2, 4], 'r1 r2 r3'], ['o', 2, [1, 3, 5], 'o1 o2 o3'], ['s', 3, [2, 3, 6], 's1 s2 s3'],
  ['g', 3, [2, 4, 6], 'g1 g2 g3'], ['v', 4, [2, 4, 7], 'v1 v2 v3'], ['b', 4, [3, 8], 'b1 b2'], ['t', 2, [1, 2, 3, 4], 't1 t2 t3 t4'], ['u', 2, [1, 2], 'u1 u2']
].map(([k, v, aff, l]) => [k, { n: k === 't' ? 'Mezzi' : k === 'u' ? 'Bollette' : P.GRUPPI[k][0], c: k === 't' ? 'grigio' : k === 'u' ? 'mint' : P.GRUPPI[k][1], v, aff, l: l.split(' '), i: luogo(l.split(' ')[0]).i }]));
const TUTTI = Object.keys(COL);
// quanto vale in banca | disegno | nome | cosa fa
const ACT = {
  no: [4, '✋', 'Neanche per sogno!', 'Ferma una carta giocata <b>contro di te</b>. Tienila per il turno degli altri.'],
  colpo: [5, '💥', 'Il colpo grosso', 'Prendi a qualcuno un <b>quartiere completo</b>, con tutto quello che c\'è sopra.'],
  mano: [3, '🧤', 'Questa è mia', 'Prendi <b>una bottega</b> a qualcuno. Non da un quartiere completo.'],
  cambio: [3, '🔄', 'Facciamo cambio', 'Scambi una tua bottega con una di un altro. Niente quartieri completi.'],
  conto: [3, '🧾', 'Il conto, grazie', 'Chi scegli ti paga <b>5 €</b>.'],
  festa: [2, '🎂', 'È la mia festa!', 'Tutti ti regalano <b>2 €</b>.'],
  due: [1, '🃏', 'Altre due', 'Peschi <b>due carte</b>.'],
  casa: [3, '🏠', 'La casa', 'Su un quartiere completo: <b>3 €</b> d\'affitto in più. Non su mezzi e bollette.'],
  palazzo: [4, '🏢', 'Il palazzo', 'Dove c\'è già la casa: altri <b>4 €</b> d\'affitto.'],
  doppio: [1, '☀️', 'Alta stagione', 'Si gioca <b>insieme a un affitto</b>, che vale il doppio. Conta come una carta giocata.'],
  dammi: [3, '🤑', 'Dammi dieci!', 'Chi scegli ti paga <b>10 €</b>.'],
  favore: [2, '🤝', 'Mi devi un favore', 'Chi scegli ti dà un <b>gettone</b>: nel suo turno dovrà darti una carta della sua mano.'],
  ancora: [1, '🔁', 'Ancora io!', 'Chiude il tuo turno, e ne fai <b>subito un altro</b>.'],
  rapina: [3, '🏦', 'La rapina', 'Prendi a tutti la <b>carta più grossa</b> che hanno in banca.'],
  giro: [3, '🚚', 'Passo a prendere', 'Prendi <b>una bottega a ognuno</b>, anche dai quartieri completi.'],
  sette: [1, '🖐️', 'Mano piena', 'Peschi finché hai <b>sette carte</b>.'],
  sfratto: [5, '📦', 'Lo sfratto', 'Chi scegli tiene <b>una bottega sola</b>. Le altre le dà a chi vuole.'],
  veranda: [3, '⛺', 'La veranda', 'Su un tuo quartiere, anche da finire: <b>5 €</b> d\'affitto in più.'],
  razzia: [5, '🌪️', 'La razzia', 'Scegli un colore: prendi a tutti <b>tutte le botteghe</b> di quel colore.'],
  fisco: [4, '🕵️', 'Il fisco', 'Chi scegli tiene <b>una carta in banca</b>. Le altre le dà a chi vuole.'],
  sfortuna: [3, '🌧️', 'Che sfortuna', 'Botteghe, soldi o azioni: chi scegli ti dà <b>tutte quelle che ha in mano</b>.'],
  portafogli: [4, '👛', 'Cambio portafogli', 'Scambi <b>tutta la tua banca</b> con quella di un altro.']
};
const volte = s => s.trim().split(/\s+/).flatMap(x => { const [c, n] = x.split('x'); return Array(+n || 1).fill(c); });
const LUOGHI = Object.values(COL).flatMap(c => c.l), JOLLY = volte('Wbv Wvt Wat Wam Wrox2 Wsgx2 Wut W*x2');
const MAZZI = {
  classico: ['Il classico', 'Tre quartieri e hai vinto. Si ruba, si cambia, si paga l\'affitto', [...volte('$1x6 $2x5 $3x3 $4x3 $5x2 $10 Fbvx2 Fsgx2 Frox2 Famx2 Futx2 F*x3 nox3 colpox2 manox3 cambiox3 contox3 festax3 duex10 casax3 palazzox2 doppiox2'), ...LUOGHI, ...JOLLY]],
  cuore: ['Senza cuore', 'Più cattivo: affitti doppi, razzie, sfratti. Chi non può pagare resta in debito', [...volte('$1x5 $2x4 $3x3 $4x3 $5x2 $10 Fbv Fsg Fro Fam Fut Dbv Dsg Dro Dam Dut F*x3 D*x3 colpox3 favorex3 ancorax3 rapinax3 nox5 girox3 settex4 sfrattox2 verandax3 razziax3 fiscox2 sfortunax3 portafoglix2 dammix3'), ...LUOGHI, ...JOLLY]]
};
const cod = id => id.split('.')[0], viste = {}, euro = n => `${n} €`, dim = c => COL[c].aff.length;
const def = c => {
  if (c[0] === '$') return { t: 'soldi', v: +c.slice(1), n: euro(c.slice(1)), i: '', c: 'prato', x: 'Mettili in <b>banca</b>: servono a pagare gli altri.' };
  if (/^[WFD]/.test(c)) {
    const cols = c[1] === '*' ? TUTTI : [...c.slice(1)], due = cols.length > 2 ? 'di tutti i colori' : cols.map(k => COL[k].n).join(' o ');
    if (c[0] === 'W') return { t: 'luogo', jolly: true, cols, v: cols.length > 2 ? 0 : { bv: 4, vt: 4, at: 4, am: 1, ro: 2, sg: 3, ut: 2 }[c.slice(1)], n: 'Jolly', i: '🃏', x: `Vale come una bottega: <b>${due}</b>. Nel tuo turno lo sposti quando vuoi.${cols.length > 2 ? ' Non serve a pagare.' : ''}` };
    return { t: 'affitto', volte: c[0] === 'D' ? 2 : 1, cols, v: cols.length > 2 ? 3 : 1, n: c[0] === 'D' ? 'Affitto doppio' : 'L\'affitto', i: '🔑', x: `${c === 'F*' ? '<b>Uno solo</b>, scelto da te, ti paga' : 'Tutti ti pagano'} l'affitto${c[0] === 'D' ? ' <b>doppio</b>' : ''} di un tuo quartiere: <b>${cols.length > 2 ? 'quello che vuoi' : due}</b>.` };
  }
  if (ACT[c]) { const [v, i, n, x] = ACT[c]; return { t: 'azione', k: c, v, i, n, x, c: c === 'no' ? 'coral' : 'sand' }; }
  const l = luogo(c), q = COL[c[0]];
  return { t: 'luogo', cols: [c[0]], v: q.v, n: l.n, i: l.i, c: q.c, x: `<b>${q.n}</b>, ne servono ${q.aff.length}. Affitto: ${q.aff.map((a, i) => `${i + 1} per ${euro(a)}`).join(', ')}.` };
};
const carta = id => viste[cod(id)] = viste[cod(id)] || def(cod(id));
const cuore = st => st.cfg.modo === 'cuore', testo = (id, st) => st && cuore(st) && cod(id) === 'F*' ? 'Tutti ti pagano l\'affitto di un tuo quartiere: <b>quello che vuoi</b>.' : carta(id).x;

// ---- i quartieri: { c: colore, l: le botteghe, casa, pal, ver (le carte sopra) }
const vera = q => q.l.some(id => cod(id) !== 'W*'), intero = q => q.l.length >= dim(q.c) && vera(q);
const rende = q => vera(q) ? COL[q.c].aff[q.l.length - 1] + (q.casa ? 3 : 0) + (q.pal ? 4 : 0) + (q.ver ? 5 : 0) : 0;
const affitto = (st, k, c) => Math.max(0, ...st.q[k].filter(q => q.c === c).map(rende));
const finiti = (st, k) => new Set(st.q[k].filter(intero).map(q => q.c)).size;
const somma = l => l.reduce((a, id) => a + carta(id).v, 0);
const lui = (st, k) => `*${st.nomi[k]}*`, altri = (st, k) => st.nomi.map((_, j) => j).filter(j => j !== k);
const mano = (st, k) => st.segreto ? st.segreto.mani[k] : (st.mio || {}).m || [];
const dice = (st, t) => { st.log = [t, ...st.log].slice(0, 3); };

// chi perde un pezzo: la casa va in banca, i pezzi dello stesso colore si riuniscono, la veranda resta con l'ultima bottega
const sistema = (st, j) => {
  for (const q of st.q[j]) if (!intero(q)) for (const x of ['casa', 'pal']) if (q[x]) { st.banca[j].push(q[x]); q[x] = null; }
  for (const c of TUTTI) {
    const l = st.q[j].filter(q => q.c === c && !intero(q)).sort((a, b) => !!b.ver - !!a.ver);
    l.forEach((a, i) => l.slice(i + 1).forEach(b => { while (a.l.length < dim(c) && b.l.length) a.l.push(b.l.pop()); }));
  }
  const vuoti = st.q[j].filter(q => !q.l.length && q.ver);
  st.q[j] = st.q[j].filter(q => q.l.length);
  vuoti.forEach(q => veranda(st, j, q.c, q.ver));
};
const veranda = (st, j, c, id) => { const q = st.q[j].find(x => x.c === c && !x.ver); if (q) q.ver = id; else st.banca[j].push(id); };
// il posto migliore per una bottega: dove manca meno, meglio se finisce un colore nuovo
const meglio = (st, j, id) => {
  const voto = c => { const q = st.q[j].find(x => x.c === c && x.l.length < dim(c)), n = (q ? q.l.length : 0) + 1; return n / dim(c) - (q ? 0 : cod(id) === 'W*' ? 2 : .4) + (n >= dim(c) ? st.q[j].some(x => x.c === c && intero(x)) ? -1 : 2 : 0); };
  return carta(id).cols.reduce((a, b) => voto(b) > voto(a) ? b : a);
};
const metti = (st, j, id, c = meglio(st, j, id)) => {
  const q = st.q[j].find(x => x.c === c && x.l.length < dim(c));
  if (q) q.l.push(id); else st.q[j].push({ c, l: [id] });
  sistema(st, j);
  return c;
};
// toglie una carta dal tavolo di j; torna la veranda, se era sull'ultima bottega
const stacca = (st, j, id) => {
  let orfana = null;
  if (st.banca[j].includes(id)) st.banca[j] = st.banca[j].filter(x => x !== id);
  else for (const q of st.q[j]) {
    for (const x of ['casa', 'pal', 'ver']) if (q[x] === id) q[x] = null;
    if (!q.casa && q.pal) { st.banca[j].push(q.pal); q.pal = null; }
    if (q.l.includes(id)) { q.l = q.l.filter(x => x !== id); if (!q.l.length && q.ver) { orfana = q.ver; q.ver = null; } }
  }
  sistema(st, j);
  return orfana;
};
const dai = (st, da, a, id, c) => {
  const orfana = stacca(st, da, id);
  if (carta(id).t === 'luogo') { c = metti(st, a, id, c); if (orfana) veranda(st, a, c, orfana); } else st.banca[a].push(id);
};

// ---- pagare: con quello che c'è sul tavolo, e senza resto
const pagabili = (st, j) => [...st.banca[j], ...st.q[j].flatMap(q => [...q.l, q.casa, q.pal, q.ver])].filter(id => id && carta(id).v);
// la proposta: prima la banca, buttando via il meno possibile; poi le botteghe che contano di meno
const proponi = (st, j, q) => {
  const l = pagabili(st, j);
  if (somma(l) <= q) return l;
  const costo = id => { const x = st.q[j].find(x => x.l.includes(id) || [x.casa, x.pal, x.ver].includes(id)); return carta(id).v * 10 + 1 + (!x ? 0 : intero(x) ? 9000 : 1000 + 300 * x.l.length / dim(x.c)); };
  const m = Array(q + 1).fill(null); m[0] = [0, []];
  for (const id of l) for (let s = q; s >= 0; s--) if (m[s]) { const a = Math.min(q, s + carta(id).v), c = m[s][0] + costo(id); if (!m[a] || c < m[a][0]) m[a] = [c, [...m[s][1], id]]; }
  return m[q][1];
};

// ---- cosa si sceglie giocando una carta: [{ t: la domanda, o(args): le risposte { v, chi, id, q, col, h } }]. Vale per i tasti e per il controllo
const passi = (st, k, id) => {
  const d = carta(id), al = altri(st, k), chi = (t, f = () => true) => ({ t, o: () => al.filter(f).map(j => ({ v: j, chi: j })) });
  const prese = (l, tutte) => l.flatMap(j => st.q[j].filter(q => tutte || !intero(q)).flatMap(q => q.l.map(id => ({ v: id, id, chi: j })))), miei = f => ({ t: 'Su quale quartiere?', o: () => st.q[k].flatMap((q, i) => f(q) ? [{ v: i, q }] : []) });
  if (d.t === 'affitto') {
    const doppi = cuore(st) ? 0 : Math.min(mano(st, k).filter(x => cod(x) === 'doppio').length, 2 - st.giocate), quanto = c => affitto(st, k, c) * d.volte;
    return [{ t: 'Quale affitto?', o: () => d.cols.filter(quanto).map(c => ({ v: c, col: c, h: euro(quanto(c)) })) },
      ...doppi > 0 ? [{ t: 'Usi l\'alta stagione?', o: ([c]) => Array.from({ length: doppi + 1 }, (_, i) => ({ v: i, h: i ? `☀️ Sì${i > 1 ? ', due volte' : ''}: ${euro(quanto(c) * 2 ** i)}` : `No: ${euro(quanto(c))}` })) }] : [],
      ...!cuore(st) && d.cols.length > 2 ? [chi('Chi ti paga?')] : []];
  }
  return ({
    casa: () => [miei(q => intero(q) && !'tu'.includes(q.c) && !q.casa)], palazzo: () => [miei(q => intero(q) && q.casa && !q.pal)], veranda: () => [miei(q => !q.ver)],
    mano: () => [{ t: 'Quale prendi?', o: () => prese(al) }],
    cambio: () => [{ t: 'Quale dai?', o: () => prese([k]) }, { t: 'E quale prendi?', o: () => prese(al) }],
    colpo: () => [{ t: 'Quale quartiere prendi?', o: () => al.flatMap(j => st.q[j].flatMap((q, i) => intero(q) ? [{ v: `${j}-${i}`, q, chi: j }] : [])) }],
    conto: () => [chi('Chi ti paga?', j => pagabili(st, j).length)], dammi: () => [chi('Chi ti paga?')], favore: () => [chi('A chi lo chiedi?', j => st.deb[j].length < 3)],
    giro: () => al.filter(j => st.q[j].length).map(j => ({ t: `Cosa prendi ${T.ad(st.nomi[j])} ${st.nomi[j]}?`, o: () => prese([j], true) })),
    sfratto: () => [chi('Chi sfratti?', j => prese([j], true).length > 1)], fisco: () => [chi('A chi lo mandi?', j => st.banca[j].length > 1)],
    razzia: () => [{ t: 'Che colore?', o: () => TUTTI.map(c => [c, prese(al, true).filter(x => carta(x.id).cols.includes(c)).length]).filter(x => x[1]).map(([c, n]) => ({ v: c, col: c, h: n > 1 ? `${n} botteghe` : 'una bottega' })) }],
    sfortuna: () => [chi('A chi?', j => st.quante[j]), { t: 'Cosa ti fai dare?', o: () => [['luogo', '🏪 Le botteghe'], ['soldi', '💶 I soldi'], ['azione', '⚡ Azioni e affitti']].map(([v, h]) => ({ v, h })) }],
    portafogli: () => st.banca[k].length ? [chi('Con chi?', j => st.banca[j].length)] : []
  }[d.k] || (() => []))();
};
const puo = (st, k, id) => {
  const c = cod(id), al = altri(st, k);
  if (['no', 'doppio'].includes(c) || ['soldi', 'luogo'].includes(carta(id).t)) return false;
  if (c === 'due') return true;
  if (c === 'ancora') return st.fase === 'turno';
  if (c === 'sette') return st.fase !== 'turno' || mano(st, k).length < 8;
  if (c === 'festa') return al.some(j => pagabili(st, j).length);
  if (c === 'rapina') return al.some(j => st.banca[j].length);
  const l = passi(st, k, id);
  return l.length > 0 && l.every(p => p.o([]).length);
};
const valide = (l, args) => Array.isArray(args) && args.length === l.length && l.every((p, i) => p.o(args.slice(0, i)).some(o => o.v === args[i]));

const g = {
  id: 'affari', aiuti: 'Brillano le carte che puoi giocare', min: 2, max: 5, name: 'Affari di paese', color: 'mint', meta: 'Da 2 a 5 · carte: tre quartieri e hai vinto',
  icon: T.icon('<rect x="8" y="20" width="44" height="62" rx="9" transform="rotate(-9 30 51)"/><rect x="46" y="16" width="46" height="66" rx="9"/><path d="M57 55h24M57 66h24" stroke-width="7"/><path d="M57 32h24v12H57z" fill="currentColor"/>'),
  get rules() {
    const v = T.scena.vista(), m = v && v.g === g ? v.st.cfg.modo : T.get('affari', {}).modo === 'cuore' ? 'cuore' : 'classico', st = { cfg: { modo: m } };
    const l = [...new Set(MAZZI[m][2].filter(c => ACT[c]))], ch = (q, n) => pezzo({ c: q, l: COL[q].l.slice(0, n) });
    return `<ol><li>Vince chi completa <b>tre quartieri</b> di colori diversi.</li></ol><div class="af-qq esempio">${ch('o', 3)}${ch('s', 3)}${ch('b', 2)}</div>
      <ol start="2"><li>Nel tuo turno peschi due carte da solo, e ne giochi <b>fino a tre</b>.</li><li>Una carta può andare <b>in paese</b> (le botteghe), <b>in banca</b> (i soldi, e le azioni che non ti servono) o si <b>gioca</b> per quello che fa.</li>
      <li>Si paga solo con quello che hai <b>sul tavolo</b>, mai con la mano. <b>Niente resto</b>.</li><li>A fine turno puoi tenere <b>sette carte</b>.</li>
      ${m === 'cuore' ? '<li>Non puoi pagare tutto? Dai un <b>gettone</b> 🤝. Nel tuo turno, per riaverlo, dai una carta della mano: conta come giocata.</li>' : ''}</ol>
      <h3>Le carte</h3><div class="tv-guida">${['Wbv', 'W*', 'Fsg', 'F*', ...m === 'cuore' ? ['Dsg'] : [], ...l].map(c => `<div>${faccia(c)}<p><b>${carta(c).n}</b>${testo(c, st)}</p></div>`).join('')}</div>`;
  },
  cosa: 'tengono le carte sul loro'
};
g.righe = c => `<div class="blk"><span>Con quale mazzo?</span>${T.seg('modo', Object.entries(MAZZI).map(([k, d]) => [k, d[0]]), c.modo || 'classico')}<p class="nota" id="af-modo">${MAZZI[c.modo || 'classico'][1]}</p></div>`;
g.leggi = () => ({ modo: MAZZI[T.segv('modo')] ? T.segv('modo') : 'classico', tel: T.on('tel') });
g.start = () => { T.scena.impostazioni(g); const n = document.getElementById('af-modo'); if (n) n.parentNode.addEventListener('click', () => { n.textContent = MAZZI[T.segv('modo')][1]; }); };

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, copie = {}, mazzo = T.shuffle(MAZZI[cfg.modo][2].map(c => `${c}.${copie[c] = (copie[c] || 0) + 1}`));
  const st = { nomi, cfg, banca: nomi.map(() => []), q: nomi.map(() => []), deb: nomi.map(() => []), vinte: prima ? prima.vinte : nomi.map(() => 0), log: [], att: null, regalo: null, nAtt: 0, giocate: 0, ha: null,
    segreto: { mazzo, scarti: [], mani: nomi.map(() => mazzo.splice(0, 5)), nuove: [] } };
  inizio(st, prima ? (prima.primoDi + 1) % n : T.rnd(n)); st.primoDi = st.turno;
  avanti(st);
  return st;
};
g.aggiungi = (st, x) => { const m = []; st.nomi.push(x); for (const y of ['banca', 'q', 'deb']) st[y].push([]); st.vinte.push(0); st.segreto.mani.push(m); pesca(st, st.nomi.length - 1, 5); pronto(st); };
g.privato = (st, j) => { const k = j === null ? st.tocca : j; return { m: st.segreto.mani[k] || [], nuove: k === st.turno ? st.segreto.nuove : [] }; };
g.qui = (st, j) => ({ tocca: (st.chi || []).includes(j) ? j : st.tocca, fase: st.fase, suono: st.suono });

const pesca = (st, k, n) => {
  const S = st.segreto, l = [];
  while (l.length < n) { if (!S.mazzo.length) S.mazzo = T.shuffle(S.scarti.splice(0)); if (!S.mazzo.length) break; l.push(S.mazzo.pop()); }
  S.mani[k].push(...l);
  return l;
};
const inizio = (st, k) => {
  st.turno = k; st.giocate = 0; st.ancora = false; st.saldo = true; st.fase = 'turno'; st.att = st.regalo = null;
  st.segreto.nuove = pesca(st, k, st.segreto.mani[k].length ? 2 : 5);
};
// chi tocca adesso, e quanto ha in mano ognuno
const pronto = st => {
  const S = st.segreto, a = st.att;
  st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length;
  st.chi = st.fase === 'att' ? [...new Set(a.l.map(e => e.contro ? a.da : e.j))].sort((x, y) => (y === a.da) - (x === a.da) || x - y) : [st.fase === 'regalo' ? st.regalo.a : st.turno];
  st.tocca = st.chi[0];
  return true;
};
const giraJolly = (st, k) => st.q[k].some(q => q.l.some(id => carta(id).jolly));
// si va avanti: ha vinto qualcuno? c'è da rispondere? da saldare? o tocca al prossimo
const avanti = st => {
  const S = st.segreto;
  for (let giri = 0; giri < 99; giri++) {
    const k = st.turno, w = [k, ...altri(st, k)].find(j => finiti(st, j) > 2);
    if (w !== undefined) { pronto(st); st.att = null; return T.tavolo.finita(st, [w]); }
    if (st.att && !st.att.l.length) st.att = null;
    // non c'è più niente da pescare e nessuno ha carte in mano (quasi impossibile): vince chi ha più quartieri, poi chi ha più soldi
    if (!st.att && !st.regalo && !S.mazzo.length && !S.scarti.length && S.mani.every(m => !m.length)) { const v = st.nomi.map((_, j) => finiti(st, j) * 1000 + somma(st.banca[j])), x = Math.max(...v); pronto(st); dice(st, 'Sono finite le carte: conta chi ha più quartieri'); return T.tavolo.finita(st, v.flatMap((y, j) => y === x ? [j] : [])); }
    if (st.att) st.fase = 'att';
    else if (st.regalo) st.fase = 'regalo';
    else if (st.saldo && st.deb[k].length && S.mani[k].length && st.giocate < 3) st.fase = 'debito';
    else {
      st.saldo = false;
      if (!(st.ancora || (st.giocate > 2 || !S.mani[k].length) && !giraJolly(st, k)) && !st.basta) st.fase = 'turno';
      else if (S.mani[k].length > 7) { st.basta = true; st.fase = 'scarta'; }
      else { const p = st.ancora ? k : T.dopo(st, k); st.basta = false; inizio(st, p); continue; }
    }
    pronto(st);
    if (!(st.via || []).includes(st.tocca) || (st.via || []).length >= st.nomi.length) return true;
    daSolo(st);   // chi è uscito dalla stanza non ferma gli altri
  }
  return pronto(st);
};
// quando uno non c'è o viene saltato: paga, accetta, passa
const daSolo = st => {
  const k = st.tocca, S = st.segreto, poco = [...S.mani[k]].sort((a, b) => carta(a).v - carta(b).v);
  if (st.fase === 'att') { const e = tocca(st, k); if (e.contro) st.att.l = st.att.l.filter(x => x !== e); else compi(st, e, solito(st, e)); }
  else if (st.fase === 'regalo') { st.banca[k].push(st.regalo.id); st.regalo = null; }
  else if (st.fase === 'debito') rendi(st, st.deb[k][0], poco[0]);
  else if (st.fase === 'scarta') butta(st, k, poco.slice(0, poco.length - 7));
  else st.basta = true;
};
const butta = (st, k, l) => { const S = st.segreto; S.mani[k] = S.mani[k].filter(id => !l.includes(id)); S.scarti.push(...l); };
const tocca = (st, k) => st.att.l.find(e => e.contro ? st.att.da === k : e.j === k);
// la risposta già pronta: come paga, o cosa tiene e a chi dà il resto
const solito = (st, e) => e.che === 'paga' ? proponi(st, e.j, e.q) : e.che === 'dividi' ? (l => { const al = altri(st, e.j), tiene = l.reduce((a, b) => carta(b).v > carta(a).v ? b : a); return l.filter(x => x !== tiene).map((id, i) => [id, al[i % al.length]]); })(daDividere(st, e.j)) : null;
const daDividere = (st, j) => cod(st.att.id) === 'fisco' ? st.banca[j] : st.q[j].flatMap(q => q.l);

// una carta giocata per quello che fa. Contro qualcuno: st.att { da, id, arg, l: [{ j, che, q (quanto), id, contro }] }
const gioca = (st, k, id, arg) => {
  const S = st.segreto, d = carta(id), c = cod(id), al = altri(st, k), io = lui(st, k), nome = `*${d.n}*`;
  const contro = l => { st.att = { n: ++st.nAtt, da: k, id, arg, l }; st.suono = 'si'; };
  const pagano = (l, q) => { const vuoti = l.filter(j => !pagabili(st, j).length && !(cuore(st) && st.deb[j].length < 3)); contro(l.filter(j => !vuoti.includes(j)).map(j => ({ j, che: 'paga', q }))); if (vuoti.length) dice(st, `${T.elenco(vuoti.map(j => lui(st, j)))} non ${vuoti.length > 1 ? 'hanno' : 'ha'} niente da dare`); };
  if (!['casa', 'palazzo', 'veranda'].includes(c)) S.scarti.push(id);
  st.suono = 'tic';
  if (d.t === 'affitto') {
    const [col, ...r] = arg, conDoppi = !cuore(st) && passi(st, k, id).length > (d.cols.length > 2 ? 2 : 1), n = conDoppi ? r.shift() : 0, q = affitto(st, k, col) * d.volte * 2 ** n;
    const usati = S.mani[k].filter(x => cod(x) === 'doppio').slice(0, n); butta(st, k, usati); st.giocate += n;
    dice(st, `${io} chiede l'affitto di *${COL[col].n}*: *${euro(q)}*${n ? ', è alta stagione' : ''}`);
    return pagano(r.length ? r : al, q);
  }
  const [x, y] = arg, chi = Number.isInteger(x) && al.includes(x) ? lui(st, x) : '';
  const fa = {
    due: () => { S.nuove = pesca(st, k, 2); dice(st, `${io} pesca altre due carte`); },
    sette: () => { S.nuove = pesca(st, k, 7 - S.mani[k].length); dice(st, `${io} si riempie la mano`); },
    ancora: () => { st.ancora = true; st.suono = 'si'; dice(st, `${io}: *ancora io!* Fa un altro turno`); },
    casa: () => { st.q[k][x].casa = id; dice(st, `${io} costruisce una *casa* in *${COL[st.q[k][x].c].n}*`); },
    palazzo: () => { st.q[k][x].pal = id; dice(st, `${io} costruisce un *palazzo* in *${COL[st.q[k][x].c].n}*`); },
    veranda: () => { st.q[k][x].ver = id; dice(st, `${io} tira su una *veranda* in *${COL[st.q[k][x].c].n}*`); },
    festa: () => { dice(st, `${io}: *è la mia festa!* 2 € a testa`); pagano(al, 2); },
    conto: () => { dice(st, `${io} porta il conto ${T.ad(st.nomi[x])} ${chi}: *5 €*`); pagano([x], 5); },
    dammi: () => { dice(st, `${io} vuole *10 €* da ${chi}`); pagano([x], 10); },
    mano: () => { const j = padrone(st, x); dice(st, `${io} vuole *${carta(x).n}* di ${lui(st, j)}`); contro([{ j }]); },
    cambio: () => { const j = padrone(st, y); dice(st, `${io} vuole *${carta(y).n}* di ${lui(st, j)}, e dà *${carta(x).n}*`); contro([{ j }]); },
    colpo: () => { const [j, i] = x.split('-').map(Number); dice(st, `${io} fa il *colpo grosso*: vuole *${COL[st.q[j][i].c].n}* di ${lui(st, j)}`); contro([{ j, i }]); },
    favore: () => { dice(st, `${io} chiede un favore ${T.ad(st.nomi[x])} ${chi}`); contro([{ j: x }]); },
    rapina: () => { dice(st, `${io} fa una *rapina* in tutte le banche`); contro(al.filter(j => st.banca[j].length).map(j => ({ j }))); },
    giro: () => { dice(st, `${io} *passa a prendere* una bottega a ognuno`); contro(arg.map(id => ({ j: padrone(st, id), id }))); },
    razzia: () => { dice(st, `${io} fa una *razzia*: vuole tutto *${COL[x].n}*`); contro(al.filter(j => diColore(st, j, x).length).map(j => ({ j }))); },
    sfratto: () => { dice(st, `${io} manda lo *sfratto* ${T.ad(st.nomi[x])} ${chi}`); contro([{ j: x, che: 'dividi' }]); },
    fisco: () => { dice(st, `${io} manda il *fisco* ${T.ad(st.nomi[x])} ${chi}`); contro([{ j: x, che: 'dividi' }]); },
    sfortuna: () => { dice(st, `${io} vuole tutt${y === 'soldi' ? 'i i soldi' : y === 'luogo' ? 'e le botteghe' : 'e le azioni'} che ${chi} ha in mano`); contro([{ j: x }]); },
    portafogli: () => { dice(st, `${io} vuole scambiare la banca con ${chi}`); contro([{ j: x }]); }
  }[c];
  fa(); if (!['due', 'sette', 'ancora', 'casa', 'palazzo', 'veranda'].includes(c)) st.suono = 'si';
};
const padrone = (st, id) => st.q.findIndex(l => l.some(q => q.l.includes(id)));
const diColore = (st, j, c) => st.q[j].flatMap(q => q.l).filter(id => carta(id).cols.includes(c));
// j ha detto sì (o ha pagato): succede quello che dice la carta
const compi = (st, e, arg) => {
  const a = st.att, k = a.da, { j } = e, S = st.segreto, [x, y] = a.arg || [], chi = lui(st, j), io = lui(st, k);
  a.l = a.l.filter(z => z !== e);
  if (e.che === 'paga') {
    const q = somma(arg), manca = q < e.q && cuore(st) && st.deb[j].length < 3;
    [...arg].sort((a, b) => (carta(a).t === 'luogo') - (carta(b).t === 'luogo')).forEach(id => dai(st, j, k, id)); if (manca) st.deb[j].push(k);
    return dice(st, `${chi} dà *${arg.length ? euro(q) : 'niente'}* ${T.ad(st.nomi[k])} ${io}${manca ? ', e un gettone 🤝' : ''}`);
  }
  if (e.che === 'dividi') { arg.forEach(([id, a]) => dai(st, j, a, id)); return dice(st, `${chi} tiene una carta sola e dà via il resto`); }
  ({
    mano: () => { dai(st, j, k, x); dice(st, `${io} prende *${carta(x).n}* ${T.ad(st.nomi[j])} ${chi}`); },
    cambio: () => { dai(st, j, k, y); dai(st, k, j, x); dice(st, `Scambio fatto: *${carta(y).n}* va ${T.ad(st.nomi[k])} ${io}, *${carta(x).n}* ${T.ad(st.nomi[j])} ${chi}`); },
    colpo: () => { const [q] = st.q[j].splice(e.i, 1); st.q[k].push(q); sistema(st, j); sistema(st, k); dice(st, `${io} si prende tutto *${COL[q.c].n}* di ${chi}!`); },
    favore: () => { st.deb[j].push(k); dice(st, `${chi} deve un favore ${T.ad(st.nomi[k])} ${io}`); },
    rapina: () => { const id = st.banca[j].reduce((a, b) => carta(b).v > carta(a).v ? b : a); dai(st, j, k, id); dice(st, `${io} prende *${euro(carta(id).v)}* dalla banca di ${chi}`); },
    giro: () => { dai(st, j, k, e.id); dice(st, `${io} prende *${carta(e.id).n}* ${T.ad(st.nomi[j])} ${chi}`); },
    razzia: () => { const l = diColore(st, j, x); l.forEach(id => dai(st, j, k, id, x)); dice(st, `${io} prende ${l.length > 1 ? `${l.length} botteghe` : 'una bottega'} ${T.ad(st.nomi[j])} ${chi}`); },
    sfortuna: () => { const l = S.mani[j].filter(id => carta(id).t === y || y === 'azione' && carta(id).t === 'affitto'); S.mani[j] = S.mani[j].filter(id => !l.includes(id)); S.mani[k].push(...l); if (k === st.turno) S.nuove = l; dice(st, `${chi} dà ${l.length > 1 ? `${l.length} carte` : l.length ? 'una carta' : 'zero carte'} ${T.ad(st.nomi[k])} ${io}`); },
    portafogli: () => { [st.banca[j], st.banca[k]] = [st.banca[k], st.banca[j]]; dice(st, `${io} e ${chi} si scambiano la banca`); }
  })[cod(a.id)]();
};
// il debito: una carta della mano a chi ha il gettone, che la usa o la mette via
const rendi = (st, a, id) => {
  const k = st.turno, d = carta(id);
  st.segreto.mani[k] = st.segreto.mani[k].filter(x => x !== id); st.deb[k].splice(st.deb[k].indexOf(a), 1); st.giocate++;
  dice(st, `${lui(st, k)} dà *${d.n}* ${T.ad(st.nomi[a])} ${lui(st, a)} e riprende il gettone`); st.suono = 'tic';
  if (d.t === 'luogo') return metti(st, a, id);
  st.fase = 'regalo';
  if (d.t === 'soldi' || ['ancora', 'veranda'].includes(d.k) || !puo(st, a, id)) st.banca[a].push(id); else st.regalo = { a, id };
};

g.mossa = (st, j, x) => {
  if (st.fase === 'fine') return;
  const S = st.segreto, prima = st.att && st.att.n;
  if (x === 'salta') { dice(st, `${lui(st, st.tocca)} salta`); daSolo(st); return avanti(st); }
  const k = j === null ? st.tocca : j, m = S.mani[k];
  if (j === null && st.ha !== st.tocca) { if (x !== 'vedi') return; st.ha = st.tocca; return true; }
  if (!st.chi.includes(k)) return;
  const [che, id, arg] = Array.isArray(x) ? x : [x], fatto = () => { avanti(st); return prima && st.att && st.att.n === prima ? 'resta' : true; };
  if (st.fase === 'att') {
    const e = tocca(st, k);
    if (che === 'no') {
      const n = m.find(c => cod(c) === 'no'); if (!n) return;
      butta(st, k, [n]); e.contro = !e.contro; st.suono = 'no'; dice(st, `${lui(st, k)}: *neanche per sogno${e.contro ? '' : ', nemmeno a me'}!*`);
      return fatto();
    }
    if (che !== 'si') return;
    if (e.contro) { st.att.l = st.att.l.filter(z => z !== e); st.suono = 'tic'; return fatto(); }
    if (e.che === 'paga') { const l = pagabili(st, k); if (!Array.isArray(id) || new Set(id).size !== id.length || !id.every(c => l.includes(c)) || somma(id) < e.q && id.length < l.length) return; }
    if (e.che === 'dividi') { const l = daDividere(st, k); if (!Array.isArray(id) || id.length !== l.length - 1 || new Set(id.map(z => z && z[0])).size !== id.length || !id.every(z => Array.isArray(z) && l.includes(z[0]) && altri(st, k).includes(z[1]))) return; }
    compi(st, e, id); st.suono = 'si';
    return fatto();
  }
  if (st.fase === 'regalo') {
    const c = st.regalo.id;
    if (che === 'banca') { st.regalo = null; st.banca[k].push(c); st.suono = 'tic'; dice(st, `${lui(st, k)} mette *${carta(c).n}* in banca`); return avanti(st); }
    if (che !== 'gioca' || id !== c || !valide(passi(st, k, c), arg || [])) return;
    st.regalo = null; gioca(st, k, c, arg || []); return avanti(st);
  }
  if (st.fase === 'debito') { if (che !== 'rendi' || !st.deb[k].includes(id) || !m.includes(arg)) return; rendi(st, id, arg); return avanti(st); }
  if (st.fase === 'scarta') { if (che !== 'butta' || !Array.isArray(id) || new Set(id).size !== m.length - 7 || id.length !== m.length - 7 || !id.every(c => m.includes(c))) return; butta(st, k, id); st.suono = 'tic'; dice(st, `${lui(st, k)} scarta ${id.length > 1 ? `${id.length} carte` : 'una carta'}`); return avanti(st); }
  if (che === 'basta') { st.basta = true; return avanti(st); }
  if (che === 'sposta') {
    const q = st.q[k].find(q => q.l.includes(id)); if (!q || !carta(id).jolly || !carta(id).cols.includes(arg) || arg === q.c) return;
    const o = stacca(st, k, id); metti(st, k, id, arg); if (o) veranda(st, k, arg, o);
    st.suono = 'tic'; dice(st, `${lui(st, k)} sposta un jolly in *${COL[arg].n}*`);
    return avanti(st);
  }
  if (st.giocate > 2 || !m.includes(id)) return;
  const d = carta(id), via = () => { S.mani[k] = m.filter(c => c !== id); st.giocate++; st.suono = 'tic'; };
  if (che === 'banca' && d.t !== 'luogo') { via(); st.banca[k].push(id); dice(st, `${lui(st, k)} mette *${euro(d.v)}* in banca`); return avanti(st); }
  if (che === 'posa' && d.t === 'luogo' && (d.cols.length < 2 || d.cols.includes(arg))) { via(); const c = metti(st, k, id, d.cols.length < 2 ? d.cols[0] : arg); dice(st, `${lui(st, k)} apre *${d.n}*, quartiere *${COL[c].n}*`); return avanti(st); }
  if (che !== 'gioca' || !puo(st, k, id) || !valide(passi(st, k, id), arg || [])) return;
  S.mani[k] = m.filter(c => c !== id); gioca(st, k, id, arg || []); st.giocate++;   // giocate dopo: le «alte stagioni» si contano prima di questa
  return avanti(st);
};

// ---- come si vede
const { turno, spiega, dentro } = T.tavolo, nomeH = (st, k) => T.esc(st.nomi[k]), a_ = (st, k) => `${T.ad(st.nomi[k])} ${nomeH(st, k)}`;
const strisce = l => l.map((c, i) => `var(--${COL[c].c}) ${100 * i / l.length}% ${100 * (i + 1) / l.length}%`).join(',');
const figura = id => { const d = carta(id); return T.paeseFig(d.jolly ? 'jolly' : d.t === 'luogo' ? cod(id) : d.t === 'affitto' ? d.volte > 1 ? 'affittodoppio' : 'affitto' : d.t === 'soldi' ? 'soldi' : d.n, d.i); };
const faccia = (id, o = {}) => {
  const d = carta(id), sotto = d.jolly ? `<span class="af-tutta" style="background:linear-gradient(120deg,${strisce(d.cols)})"></span>` : d.t === 'affitto' ? `<span class="af-barra" style="background:linear-gradient(90deg,${strisce(d.cols)})"></span>` : d.t === 'luogo' ? `<span class="af-pip">${'<s></s>'.repeat(dim(d.cols[0]))}</span>` : '';
  return T.tavolo.carta(d.n, `${figura(id)}${sotto}${d.volte > 1 ? '<span class="af-x2">×2</span>' : ''}${d.t !== 'soldi' && d.v && !(T.cur && T.cur.id === 'asta') ? `<span class="af-v">${d.v}</span>` : ''}`, d.c || 'sand', { c: id, ...o, classe: `af ${d.t === 'soldi' ? 'af-soldi' : ''}` });
};
// un quartiere in piccolo: il disegno, un quadratino per bottega, cosa c'è sopra
const pezzo = (q, grande) => { const d = COL[q.c]; return `<i class="af-q${intero(q) ? ' ok' : ''}${grande ? ' grande' : ''}" style="--c:var(--${d.c})" role="img" aria-label="${d.n}: ${q.l.length} su ${dim(q.c)}">${T.paeseFig(d.l[0], d.i)}<em>${d.n}</em><span>${d.aff.map((_, i) => `<s${i < q.l.length ? '' : ' class="no"'}></s>`).join('')}</span>${q.casa ? T.paeseFig('casa', '🏠') : ''}${q.pal ? T.paeseFig('ilpalazzo', '🏢') : ''}${q.ver ? T.paeseFig('laveranda', '⛺') : ''}</i>`; };
const riga = (st, k, io) => `<button class="af-g${st.chi.includes(k) && st.fase !== 'fine' ? ' y' : ''}${io ? ' io' : ''}" data-tav="${k}" aria-label="Il tavolo di ${nomeH(st, k)}"><b>${nomeH(st, k)}</b>${st.deb[k].length ? `<span>${'🤝'.repeat(st.deb[k].length)}</span>` : ''}<span class="af-b">🏦 ${euro(somma(st.banca[k]))}</span><span class="num tv-q" aria-label="${st.quante[k]} carte">${st.quante[k]}</span><span class="af-qq">${st.q[k].map(q => pezzo(q)).join('') || '<u>Ancora niente</u>'}</span></button>`;
const diario = (st, n = 2) => `<div class="af-log" data-vivo>${st.log.slice(0, n).map(x => `<p>${T.detto(x)}</p>`).join('')}</div>`;
const tavola = (st, io) => { const n = st.nomi.length; return `<div class="af-tav" data-vivo>${st.nomi.map((_, i) => (io + i) % n).map(k => riga(st, k, k === io)).join('')}</div>`; };
// il tavolo di uno, da vicino
const apriTavolo = (st, k) => {
  const banca = [...st.banca[k]].sort((a, b) => carta(b).v - carta(a).v);
  T.sheet(`<h3>${nomeH(st, k)}</h3>${st.q[k].map(q => `<p class="af-di"><b>${COL[q.c].n}</b>: ${intero(q) ? 'completo' : `${q.l.length} su ${dim(q.c)}`}, affitto ${euro(rende(q))}</p><div class="tv-mano">${[...q.l, q.casa, q.pal, q.ver].filter(Boolean).map(id => faccia(id)).join('')}</div>`).join('') || '<p>Ancora nessuna bottega.</p>'}
    <p class="af-di"><b>In banca</b>: ${banca.length ? euro(somma(banca)) : 'niente'}</p>${banca.length ? `<div class="af-monete">${banca.map(id => `<span>${euro(carta(id).v)}</span>`).join('')}</div>` : ''}<button class="btn" data-close>Chiudi</button>`, st.nomi[k]);
};
// si sceglie tra le risposte di un passo: carte, quartieri, colori o persone, divise per chi le ha
const scegliTra = (st, titolo, l, fn) => {
  const chi = l[0].id || l[0].q ? [...new Set(l.map(o => o.chi))] : [undefined];
  const voce = (o, i) => o.id ? faccia(o.id).replace('<div', `<button data-i="${i}"`).replace(/<\/div>$/, '</button>') : `<button class="af-voce" data-i="${i}"${o.col ? ` style="--c:var(--${COL[o.col].c})"` : ''}>${o.q ? `${pezzo(o.q, true)}<b>${COL[o.q.c].n}</b><span>affitto ${euro(rende(o.q))}</span>` : o.col ? `${T.paeseFig(COL[o.col].l[0], COL[o.col].i)}<b>${COL[o.col].n}</b><span>${o.h}</span>` : o.chi !== undefined ? `<b>${nomeH(st, o.chi)}</b><span>🏦 ${euro(somma(st.banca[o.chi]))}</span><span class="af-qq">${st.q[o.chi].map(q => pezzo(q)).join('')}</span>` : `<b>${o.h}</b>`}</button>`;
  T.sheet(`<h3>${T.esc(titolo)}</h3>${chi.map(j => `${j !== undefined ? `<p class="af-di">Di <b>${nomeH(st, j)}</b></p>` : ''}<div class="${l[0].id ? 'tv-mano' : 'af-scelte'}">${l.map((o, i) => chi.length < 2 || o.chi === j ? voce(o, i) : '').join('')}</div>`).join('')}<button class="btn alt" data-close>Lascia stare</button>`, titolo,
    s => s.querySelectorAll('[data-i]').forEach(b => b.onclick = () => fn(l[b.dataset.i].v)));
};
// tutti i passi di una carta, uno dopo l'altro; quelli con una risposta sola si saltano
const percorso = (st, l, fn, args = []) => {
  const p = l[args.length];
  if (!p) { T.closeSheet(); return fn(args); }
  const o = p.o(args);
  if (o.length === 1) return percorso(st, l, fn, [...args, o[0].v]);
  scegliTra(st, p.t, o, v => percorso(st, l, fn, [...args, v]));
};
// dove può andare un jolly
const dove = (st, k, id, tranne) => [{ t: 'In quale quartiere?', o: () => carta(id).cols.filter(c => c !== tranne).map(c => { const q = st.q[k].find(q => q.c === c && q.l.length < dim(c)), n = (q ? q.l.length : 0) + 1; return { v: c, col: c, h: `${n} su ${dim(c)}` }; }).sort((a, b) => parseInt(b.h) / dim(b.v) - parseInt(a.h) / dim(a.v)) }];
const ORDINE = ['luogo', 'azione', 'affitto', 'soldi'], ordina = l => [...l].sort((a, b) => ORDINE.indexOf(carta(a).t) - ORDINE.indexOf(carta(b).t) || (carta(a).cols || [''])[0].localeCompare((carta(b).cols || [''])[0]) || carta(b).v - carta(a).v);
const ventaglio = (l, f) => `<div class="tv-mano af-mano${l.length > 8 ? ' tante' : ''}">${ordina(l).map(id => faccia(id, { tasto: true, ...f(id) })).join('')}</div>`;
const ferme = l => l.length ? `<div class="tv-mano af-ferme">${l.map(id => faccia(id)).join('')}</div>` : '';
let scelta = { n: '', l: [] };   // come sto pagando, o a chi do cosa: resta anche se intanto paga un altro
const tieni = (n, l) => { if (scelta.n !== n) scelta = { n, l }; return scelta; };

// cosa vuole chi ha giocato la carta: la frase e le carte di cui si parla
const vuole = (st, e) => {
  const a = st.att, [x, y] = a.arg || [], j = e.j, chi = `<b>${nomeH(st, a.da)}</b>`;
  return ({
    mano: () => [`${chi} vuole questa bottega.`, [x]], giro: () => [`${chi} vuole questa bottega.`, [e.id]],
    cambio: () => [`${chi} vuole <b>${carta(y).n}</b>, e in cambio ti dà <b>${carta(x).n}</b>.`, [y, x]],
    colpo: () => [`${chi} vuole <b>tutto il quartiere</b>!`, st.q[j][e.i] ? st.q[j][e.i].l : []],
    favore: () => [`${chi} vuole un <b>gettone</b>: nel tuo turno dovrai dare una carta della mano.`, []],
    rapina: () => [`${chi} vuole la carta più grossa della tua banca: <b>${euro(Math.max(...st.banca[j].map(id => carta(id).v)))}</b>.`, []],
    razzia: () => [`${chi} vuole tutte le tue botteghe di <b>${COL[x].n}</b>.`, diColore(st, j, x)],
    sfortuna: () => [`${chi} vuole <b>${y === 'soldi' ? 'tutti i soldi' : y === 'luogo' ? 'tutte le botteghe' : 'tutte le azioni'}</b> che hai in mano.`, []],
    portafogli: () => [`${chi} vuole scambiare la banca: tu hai <b>${euro(somma(st.banca[j]))}</b>, lì ci sono <b>${euro(somma(st.banca[a.da]))}</b>.`, []]
  })[cod(a.id)]();
};
const alto = el => {
  el.querySelector('.stage').classList.add('alto');
  const t = el.querySelector('.af-tav'); if (t) t.addEventListener('click', e => { const b = e.target.closest('[data-tav]'), v = T.scena.vista(); if (b && v) apriTavolo(v.st, +b.dataset.tav); });
};

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const w = st.vince[0], [a, b, m] = T.tavolo.vinta(st, `<div class="af-qq esempio">${st.q[w].filter(intero).map(q => pezzo(q, true)).join('')}</div>${tavola(st, w)}`, capo);
    return [a, b, el => { m(el); alto(el); }];
  }
  const solo = j === null, k = solo ? st.tocca : j, m = (st.mio || {}).m || [], nuove = (st.mio || {}).nuove || [], e = st.att && tocca(st, k), nome = nomeH(st, st.tocca), da = st.att && nomeH(st, st.att.da);
  const mia = st.chi.includes(k), restano = 3 - st.giocate, haNo = m.some(c => cod(c) === 'no'), tasto = (no, testo) => no ? `<button class="btn alt vieta" id="no" data-x="no">${testo}</button>` : '';
  if (solo && st.ha !== st.tocca) {
    const [a, b] = T.tavolo.passa(st, e ? 'Vedi cosa succede' : 'Vedi le tue carte');
    return [`${a}${diario(st, 3)}${tavola(st, k)}`, b, alto];
  }
  if (!mia) {
    const chi = T.elenco(st.chi.map(q => `<b>${nomeH(st, q)}</b>`));
    return [`<div data-vivo>${turno(false, st.fase === 'att' ? 'Aspettiamo la risposta' : `Tocca ${a_(st, st.turno)}`, st.fase === 'turno' ? `ancora ${restano}` : '')}</div>${diario(st)}${ventaglio(m, () => ({ si: true }))}${tavola(st, k)}`, `${spiega('Non tocca a te. Tocca una carta per sapere cosa fa.')}<p class="tocca" data-vivo><span>${st.fase === 'att' ? `Deve${st.chi.length > 1 ? 'vono' : ''} rispondere ${chi}` : st.fase === 'regalo' ? `${chi} sceglie cosa fare della carta` : `Gioca ${chi}`}</span></p>`, el => {
      alto(el); T.tavolo.tocchi(el, c => [testo(c, st), carta(c).n]);
    }];
  }
  // qualcuno dice di no a me
  if (e && e.contro) return [`${turno(true, 'Neanche per sogno!')}<div class="who corto"><p class="lead">${nomeH(st, e.j)} ferma la tua carta</p></div>${ferme([st.att.id])}${tavola(st, k)}`, `<button class="btn big" id="ok" data-x="si">Pazienza</button>${tasto(haNo, 'Neanche per sogno nemmeno a te!')}`, alto];
  if (e && e.che === 'paga') {
    const l = pagabili(st, k), tot = somma(l), s = tieni(`${st.r}-${st.att.n}-${k}`, proponi(st, k, e.q));
    s.l = s.l.filter(id => l.includes(id));
    return [`${turno(true, `Paga ${euro(e.q)}`, `${a_(st, st.att.da)}`)}${l.length ? ventaglio(l, id => ({ si: true })) : ''}${tavola(st, k)}`, `${spiega('')}<button class="btn big" id="ok"></button>${tasto(haNo, 'Neanche per sogno!')}`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), carte = [...el.querySelectorAll('.af-mano button')];
      const segna = () => {
        const q = somma(s.l), tutto = s.l.length === l.length, va = q >= e.q || tutto;
        carte.forEach(b => b.setAttribute('aria-pressed', s.l.includes(b.dataset.c)));
        sp.innerHTML = dentro(tot < e.q ? cuore(st) && st.deb[k].length < 3 ? `Non basta: dai ${l.length ? 'tutto e ' : ''}<b>un gettone</b> 🤝. Nel tuo turno dovrai una carta ${a_(st, st.att.da)}.` : l.length ? 'Non basta: dai <b>tutto quello che hai</b>.' : 'Non hai niente da dare.' : !va ? `Mancano <b>${euro(e.q - q)}</b>.` : q > e.q ? `Dai <b>${euro(q)}</b>: niente resto. Per cambiare, tocca le carte.` : 'Paghi giusto. Per cambiare, tocca le carte.');
        ok.disabled = !va; ok.textContent = s.l.length ? `Dai ${euro(q)}` : tutto ? 'Va bene' : 'Tocca le carte da dare';
      };
      carte.forEach(b => b.onclick = () => { const c = b.dataset.c; s.l = s.l.includes(c) ? s.l.filter(y => y !== c) : [...s.l, c]; T.tone(520, .05); segna(); });
      ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['si', s.l]); };
      segna();
    }];
  }
  if (e && e.che === 'dividi') {
    const l = daDividere(st, k), al = altri(st, k), s = tieni(`${st.r}-${st.att.n}-${k}`, solito(st, e)), soldi = cod(st.att.id) === 'fisco';
    return [`${turno(true, soldi ? 'Il fisco!' : 'Lo sfratto!', `da ${da}`)}<p class="nota">Tieni <b>una</b> carta. Le altre dalle a chi vuoi: tocca per cambiare.</p><div class="af-dividi">${l.map(id => `<div>${faccia(id)}<button class="btn alt" data-d="${id}"></button></div>`).join('')}</div>${tavola(st, k)}`, `<button class="btn big" id="ok">Fatto</button>${tasto(haNo, 'Neanche per sogno!')}`, (el, manda) => {
      alto(el);
      const segna = () => el.querySelectorAll('[data-d]').forEach(b => { const x = s.l.find(z => z[0] === b.dataset.d); b.textContent = x ? `${T.ad(st.nomi[x[1]])} ${st.nomi[x[1]]}` : 'La tieni'; b.setAttribute('aria-pressed', !x); });
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
        const id = b.dataset.d, x = s.l.find(z => z[0] === id), i = x ? al.indexOf(x[1]) : -1; T.tone(520, .05);
        if (x && i < al.length - 1) x[1] = al[i + 1];
        else { const tenuta = l.find(c => !s.l.some(z => z[0] === c)), nuova = x ? id : l[(l.indexOf(id) + 1) % l.length]; s.l = [...s.l.filter(z => z[0] !== nuova), [tenuta, al[0]]]; }
        segna();
      });
      const ok = el.querySelector('#ok'); ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['si', s.l]); };
      segna();
    }];
  }
  if (e) {
    const [t, l] = vuole(st, e);
    return [`${turno(true, `${figura(st.att.id)} ${carta(st.att.id).n}`)}${ferme(l)}${tavola(st, k)}`, `${spiega(t)}<button class="btn big" id="ok" data-x="si">Va bene</button>${tasto(haNo, 'Neanche per sogno!')}`, alto];
  }
  if (st.fase === 'regalo') {
    const c = st.regalo.id, d = carta(c);
    return [`${turno(true, 'Ti ridanno il favore')}${ferme([c])}${tavola(st, k)}`, `${spiega(testo(c, st), d.n)}<button class="btn big" id="ok">Usala subito</button><button class="btn alt" id="ba">In banca: vale ${euro(d.v)}</button>`, (el, manda) => {
      alto(el);
      el.querySelector('#ok').onclick = () => percorso(st, passi(st, k, c), a => manda(['gioca', c, a])); el.querySelector('#ba').onclick = () => manda(['banca', c]);
    }];
  }
  const scarta = st.fase === 'scarta', debito = st.fase === 'debito', via = m.length - 7, si = id => scarta || debito || restano > 0 && (['luogo', 'soldi'].includes(carta(id).t) || puo(st, k, id));
  const jolly = !scarta && !debito && giraJolly(st, k);
  const base = scarta ? [`Tocca ${via > 1 ? `${via} carte` : 'una carta'} da buttare: a fine turno ne tieni sette.`] : debito ? [`Devi un favore: scegli <b>una carta</b> da dare. Conta come giocata.`] : restano > 0 ? ['Tocca una carta: qui leggi cosa fa.'] : ['Hai giocato tre carte.'];
  return [`${turno(true, scarta ? 'Hai troppe carte' : debito ? `Un favore ${a_(st, st.deb[k][0])}` : 'Tocca a te!', scarta || debito ? '' : restano > 0 ? `ancora ${restano}` : '')}${diario(st)}${ventaglio(m, id => ({ si: si(id), nuova: nuove.includes(id) && !st.giocate }))}${jolly ? '<button class="btn alt af-sposta" id="sp">🃏 Sposta un jolly</button>' : ''}${tavola(st, k)}`,
    `${spiega(base[0])}<button class="btn big" id="ok" disabled>Tocca una carta</button>${scarta || debito ? '' : '<button class="btn alt" id="due">Finisci il turno</button>'}`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), due = el.querySelector('#due'), sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, carte = [...el.querySelectorAll('.af-mano button')];
      const invia = x => { el.querySelectorAll('.actions button').forEach(b => { b.disabled = true; b.dataset.fermo = 1; }); manda(x); };
      let su = [];
      const segna = () => {
        carte.forEach(b => b.setAttribute('aria-pressed', su.includes(b.dataset.c)));
        const id = su.at(-1), d = id && carta(id);
        sp.innerHTML = d && !scarta ? dentro(testo(id, st), d.n, figura(id)) : prima;
        if (scarta) { ok.disabled = su.length !== via; ok.textContent = su.length === via ? 'Butta' : `Ancora ${via - su.length}`; ok.onclick = () => invia(['butta', su]); return; }
        if (debito) { ok.disabled = !d; ok.textContent = d ? 'Dai questa' : 'Tocca una carta'; ok.onclick = () => percorso(st, [{ t: 'A chi la dai?', o: () => [...new Set(st.deb[k])].map(v => ({ v, chi: v })) }], ([a]) => invia(['rendi', a, id])); return; }
        const puoi = d && restano > 0, gioca = puoi && puo(st, k, id), banca = puoi && d.t !== 'luogo', inBanca = () => invia(['banca', id]), fine = () => invia('basta');
        const fa = !puoi ? null : d.t === 'luogo' ? ['Mettila in paese', () => d.cols.length < 2 ? invia(['posa', id]) : percorso(st, dove(st, k, id), ([c]) => invia(['posa', id, c]))] : gioca ? ['Gioca', () => percorso(st, passi(st, k, id), a => invia(['gioca', id, a]))] : [`In banca: ${euro(d.v)}`, inBanca];
        const alt = gioca && banca ? [`In banca: vale ${euro(d.v)}`, inBanca] : restano > 0 ? ['Finisci il turno', fine] : null;
        ok.disabled = !fa && restano > 0; [ok.textContent, ok.onclick] = fa || (restano > 0 ? ['Tocca una carta', null] : ['Finisci il turno', fine]);
        due.hidden = !alt; if (alt) [due.textContent, due.onclick] = alt;
      };
      carte.forEach(b => b.onclick = () => { const c = b.dataset.c; su = su.includes(c) ? su.filter(x => x !== c) : scarta ? [...su, c].slice(-via) : [c]; T.tone(520, .05); segna(); });
      const g2 = el.querySelector('#sp');
      if (g2) g2.onclick = () => {
        const miei = st.q[k].flatMap(q => q.l.filter(id => carta(id).jolly).map(id => ({ v: id, id, da: q.c })));
        percorso(st, [{ t: 'Quale jolly?', o: () => miei }, { t: 'In quale quartiere?', o: ([id]) => dove(st, k, id, miei.find(x => x.v === id).da)[0].o() }], ([id, c]) => invia(['sposta', id, c]));
      };
      segna();
    }];
};
// per asta.js (le stesse carte e gli stessi quartieri), e per le prove
T.affari = { carta, cod, COL, TUTTI, dim, somma, intero, finiti, metti, sistema, dove, passi, faccia, pezzo, percorso, ventaglio, puo, affitto, pagabili, proponi, solito, daDividere, avanti, pronto, inizio, MAZZI };
T.scena.gioco(g);
}
