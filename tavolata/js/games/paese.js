{
// «Mezzo paese è mio» (0.42.0): il tabellone coi terreni e gli affitti, da 2 a 16. In gioco ci sono al massimo otto pedine
// (p): in tanti si gioca a squadre (st.m, i posti di ognuna) e chiunque della squadra può toccare. Niente di segreto.
// Come gira: st.ora è quello che si aspetta (tira, compra, asta, carta, paga, dove, bus, quota, regalo, dopo), st.coda quello
// che viene dopo; avanti() va avanti finché non c'è da aspettare qualcuno. Case, ipoteche e scambi si fanno sempre, anche
// quando non tocca a te, e non fermano chi gioca ('resta').
// I modi (0.59.0: la ruota, la galera, tutto in vendita, gli imbrogli) stanno in paese-modi.js e paese-imbrogli.js: qui il motore chiede a
// modo(st) nei punti dove le regole cambiano. Un modo dà solo quello che gli serve; l'elenco è in fondo, sopra T.paese.
const { GRUPPI, BOTTEGHE, ALTRE, SPECIALI, GIRO, GRANDE, SORPRESE, LETTERE, SOCIETA, ESPANSIONI, MODI: NOMI, PEDINE, POSTI } = T.data.paese;
const MODI = {}, modo = st => MODI[st.cfg.modo] || {};
const g = {
  id: 'paese', min: 2, max: 16, name: 'Mezzo paese è mio', color: 'mint', meta: 'Da 2 a 16 · compra, costruisci, incassa',
  icon: T.icon('<path d="M10 46L33 26l23 20v42H10z"/><path d="M52 34L70 14l20 20v54H62V44z" opacity=".6"/><path d="M27 88V66h12v22z" fill="var(--c)" style="fill:var(--c)"/><path d="M19 50h10v9H19zM38 50h10v9H38zM70 42h11v9H70zM70 60h11v9H70z" fill="var(--c)" style="fill:var(--c)"/>'),
  cosa: 'comprano, costruiscono e scambiano dal loro'
};
// il modo è uno solo; quello che non ci sta insieme si spegne e non si vede
const nonVa = (k, e) => !!NOMI[k] && NOMI[k][3].includes(e);
const TAVOLO = {
  base: 'classico', nome: 'Il gioco', nascondi: nonVa, ora: () => { const k = T.get('paese-modo', 'classico'); return NOMI[k] ? k : 'classico'; },
  metti: k => { T.set('paese-modo', k); T.set('paese-esp', Object.fromEntries(Object.entries(T.get('paese-esp', {})).filter(([e]) => !nonVa(k, e)))); },
  voci: [['classico', 'Classico', 'Compri, costruisci, incassi'], ...Object.entries(NOMI).map(([k, [, n, d]]) => [k, n, d])]
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['varie:motorino', 'Classico', 'compri, costruisci, incassi', []], ['paese:parco', 'Come a casa', 'le tasse vanno al parco', ['casa']], ['paese:atuttogas', 'Veloce', 'un dado in più', ['casa', 'turbo']], ['paese:ilpalazzo', 'Alla grande', 'tabellone gigante', ['grande', 'turbo']], ...Object.entries(NOMI).map(([k, [i, n, , , d]]) => [i, n, d, [], k])],
  liv: { casa: 1, turbo: 1, borsa: 2, grande: 3 }, mazzo: TAVOLO, img: k => `<em>${T.paeseFig({ classico: 'via', casa: 'parco', turbo: 'atuttogas', grande: 'ilpalazzo', jackpot: 'ungiro', galera: 'dentro', tutto: 'compra', imbrogli: 'zitto' }[k] || k)}</em>`
});
g.auto = { dura: [[0, 2], [5, 1]], sq: [[0, 1], [9, 2], [13, 3]] };
g.righe = c => ESP.riga() + T.segAuto('Quanto dura?', 'dura', [[1, 'Poco'], [2, 'Il giusto'], [0, 'Fino all\'ultimo']], c.dura) + T.segAuto('Squadre', 'sq', [[1, 'Ognuno per sé'], [2, 'A coppie'], [3, 'In tre']], c.sq);
g.leggi = () => { const k = TAVOLO.ora(), e = ESP.leggi(); for (const x in e) if (nonVa(k, x)) e[x] = false; return { ...e, modo: k === 'classico' ? '' : k, tel: T.on('tel'), dura: +T.segv('dura'), sq: +T.segv('sq') }; };
// quanto dura: i giri, quante botteghe si danno all'inizio, se il palazzo arriva dopo tre case (è la partita corta della scatola)
const DURATA = { 0: { giri: 0, date: 0, tre: false }, 1: { giri: 12, date: 3, tre: true }, 2: { giri: 20, date: 2, tre: false } };
const ASTA = 9000;   // i ms per rilanciare
const LIMITI = { case: 32, palazzi: 12, grattacieli: 8 };

// ---- cosa c'è sul tabellone
const cosa = id => BOTTEGHE[id] || ALTRE[id] || SPECIALI[id] || (/^q[0-5][0-4]$/.test(id) ? SOCIETA[+id[1]] : null);
const tav = st => modo(st).giro || (st.cfg.grande ? GRANDE : GIRO);
// l'atto di una casella (con «Tutto in vendita» ce l'hanno anche il Via, la posta…: l'id ha una K davanti) e la casella di un atto
const attoDi = (st, id) => st.cfg.modo === 'tutto' && SPECIALI['K' + id] ? 'K' + id : id;
const casellaDi = (st, id) => tav(st).indexOf(SPECIALI[id] ? id.slice(1) : id);
const inVendita = st => [...new Set(tav(st).map(id => attoDi(st, id)))].filter(id => cosa(id) && !(modo(st).mai && modo(st).mai(id)));
const delGruppo = (st, gr) => tav(st).filter(id => cosa(id) && cosa(id).g === gr);
const suoi = (st, p) => Object.keys(st.di).filter(id => st.di[id] === p);
const liv = (st, id) => st.case[id] || 0;
const vivo = (st, p) => !st.fuori.includes(p), vivi = st => st.m.map((_, p) => p).filter(p => vivo(st, p));
const quantiNe = (st, p, gr) => delGruppo(st, gr).filter(id => st.di[id] === p).length;
const tutto = (st, p, gr) => quantiNe(st, p, gr) === delGruppo(st, gr).length;
// per costruire serve tutto il colore; nel Paese grande può mancarne una
const abbastanza = (st, p, gr) => tutto(st, p, gr) || !!st.cfg.grande && quantiNe(st, p, gr) === delGruppo(st, gr).length - 1;
const scala = st => modo(st).scala || [0, 1, 2, 3, ...(DURATA[st.cfg.dura].tre ? [] : [4]), 5, 6];
const gradino = (st, id) => scala(st).indexOf(liv(st, id));
const costoCasa = (st, id) => modo(st).casa ? modo(st).casa(id) : cosa(id).t === 'mezzo' ? 100 : GRUPPI[cosa(id).g][2];
// il prezzo sull'atto; quanto paga davvero p (per: 'atto', 'casa', 'banca', 'paga'); e dove vanno i soldi
const prezzo = (st, id) => (modo(st).prezzi || {})[id] ?? cosa(id).p;
const costo = (st, p, n, per) => modo(st).costo ? modo(st).costo(st, p, n, per) : n;
const spende = (st, p, n, per) => { st.soldi[p] -= costo(st, p, n, per); if (modo(st).versa) modo(st).versa(st, p, n, per); };
const quanto = (st, t) => costo(st, t.p, modo(st).gratis && modo(st).gratis(st, t) ? 0 : prezzo(st, t.id), 'atto');
// quante case ci sono in giro: finite quelle, non si costruisce
const conta = st => { const l = Object.entries(st.case).filter(([id, n]) => n && BOTTEGHE[id]).map(x => x[1]); return { case: l.reduce((s, n) => s + (n < 5 ? n : 0), 0), palazzi: l.filter(n => n === 5).length, grattacieli: l.filter(n => n === 6).length }; };
const cE = (st, n) => { const c = conta(st); return n === 5 ? c.palazzi < LIMITI.palazzi : n === 6 ? c.grattacieli < LIMITI.grattacieli : c.case < LIMITI.case; };

// quanto si paga fermandosi lì. tiro: la somma dei dadi; molt: il doppio delle carte; dieci: la carta della bolletta
const affitto = (st, id, { tiro = 7, molt = 1, dieci, p: chi } = {}) => {
  const c = cosa(id), p = st.di[id], n = liv(st, id);
  if (c.t === 'posto') return modo(st).affitto(st, id, chi);
  if (c.t === 'bottega') return n ? c.aff[n] : c.aff[0] * (tutto(st, p, c.g) ? st.cfg.grande ? 3 : 2 : abbastanza(st, p, c.g) ? 2 : 1);
  const q = quantiNe(st, p, c.g);
  if (c.t === 'mezzo') return 25 * 2 ** (q - 1) * (n ? 2 : 1) * molt;
  return Math.max([4, 10, 20][q - 1], dieci ? 10 : 0) * tiro;
};

// ---- costruire, vendere, ipotecare: ognuna dice perché no (testo) o niente se si può
const prossimo = (st, id) => cosa(id).t === 'mezzo' ? liv(st, id) ? null : 1 : scala(st)[gradino(st, id) + 1] ?? null;
const noCasa = (st, p, id) => {
  const c = cosa(id), n = prossimo(st, id);
  if (st.di[id] !== p || c.t !== 'bottega' && !(c.t === 'mezzo' && st.cfg.grande)) return 'Qui non si costruisce.';
  if (st.ip[id]) return 'È ipotecata.';
  if (n === null || n === 6 && !st.cfg.grande) return 'È già al massimo.';
  if (c.t === 'bottega') {
    const l = delGruppo(st, c.g).filter(x => st.di[x] === p);
    if (!abbastanza(st, p, c.g)) return `Per costruire ti servono tutte quelle di <b>${GRUPPI[c.g][0]}</b>${st.cfg.grande ? ' (può mancarne una)' : ''}.`;
    if (l.some(x => st.ip[x])) return 'Prima riscatta quelle ipotecate dello stesso colore.';
    if (l.some(x => gradino(st, x) < gradino(st, id))) return 'Prima fai crescere le altre dello stesso colore: si va <b>pari</b>.';
    if (n === 6 && !tutto(st, p, c.g)) return 'Per il grattacielo serve <b>tutto</b> il colore.';
    if (!modo(st).scala && !cE(st, n)) return n === 5 ? 'I palazzi sono finiti.' : n === 6 ? 'I grattacieli sono finiti.' : 'Le case sono finite: aspetta che qualcuno ne venda.';
  }
  return st.soldi[p] < costo(st, p, costoCasa(st, id), 'casa') ? 'Non hai abbastanza soldi.' : '';
};
const noVendi = (st, p, id) => {
  const c = cosa(id), no = modo(st).nonVendi;
  if (st.di[id] !== p || !liv(st, id)) return 'Qui non ci sono case.';
  if (no && no(st, p)) return no(st, p);
  return c.t === 'bottega' && delGruppo(st, c.g).some(x => st.di[x] === p && gradino(st, x) > gradino(st, id)) ? 'Prima vendi dalle altre dello stesso colore: si va <b>pari</b>.' : '';
};
const conCase = (st, id) => { const c = cosa(id); return c.t === 'bottega' ? delGruppo(st, c.g).some(x => st.di[x] === st.di[id] && liv(st, x)) : !!liv(st, id); };
const noIpoteca = (st, p, id) => st.di[id] !== p ? 'Non è tua.' : modo(st).vende ? '' : cosa(id).t === 'posto' ? 'Questa non si ipoteca.' : modo(st).nonIpoteca && modo(st).nonIpoteca(st, p) || (st.ip[id] ? 'È già ipotecata.' : conCase(st, id) ? 'Prima vendi le case di quel colore.' : '');
const metà = id => cosa(id).t === 'posto' ? 0 : cosa(id).p / 2, riscatto = id => Math.ceil(metà(id) * 1.1), interesse = id => Math.ceil(metà(id) / 10);
// un palazzo venduto torna quattro case (un grattacielo un palazzo): se non ci sono si scende finché bastano
const scendi = (st, id) => {
  const s = scala(st); let k = gradino(st, id), n = 0;
  if (cosa(id).t === 'mezzo') { delete st.case[id]; return 1; }
  delete st.case[id]; const c = conta(st);
  do { k--; n++; } while (s[k] && (s[k] === 5 ? c.palazzi >= LIMITI.palazzi : c.case + s[k] > LIMITI.case));
  if (s[k]) st.case[id] = s[k];
  return n;
};
const valeCase = (st, id) => cosa(id).t === 'bottega' ? gradino(st, id) * costoCasa(st, id) : liv(st, id) * 100;
// con gli imbrogli niente ipoteche: l'atto si rivende alla banca per quello che vale (il prezzo, o l'affitto col palazzo)
const valore = (st, id) => liv(st, id) ? affitto(st, id) : prezzo(st, id);
const patrimonio = (st, p) => st.soldi[p] + suoi(st, p).reduce((s, id) => s + (modo(st).vende ? valore(st, id) : (st.ip[id] ? metà(id) : cosa(id).p) + valeCase(st, id)), 0);
// quanto può mettere insieme vendendo e ipotecando tutto
const inTutto = (st, p) => {
  const ferme = modo(st).nonVendi && modo(st).nonVendi(st, p);   // le case non si rivendono: allora le botteghe di quel colore non si ipotecano
  return st.soldi[p] + suoi(st, p).reduce((s, id) => s + (modo(st).vende ? valore(st, id) : (conCase(st, id) && !st.ip[id] ? ferme : noIpoteca(st, p, id)) ? 0 : metà(id)) + (ferme ? 0 : valeCase(st, id) / 2), 0);
};
const vendi = (st, p, id) => { st.soldi[p] += scendi(st, id) * costoCasa(st, id) / 2; };
const ipoteca = (st, p, id) => { if (modo(st).vende) { st.soldi[p] += valore(st, id); delete st.di[id]; dico(st, `${io(st, p)} rivende *${nomeB(id)}* alla banca`); return; } st.ip[id] = 1; st.soldi[p] += metà(id); };
// i soldi li trova l'app: prima si ipoteca quello che serve meno, poi si vendono le case
const raccogli = (st, p, n) => {
  for (let k = 0; k < 300 && st.soldi[p] < n; k++) {
    const l = suoi(st, p), i = l.filter(id => !noIpoteca(st, p, id)).sort((a, b) => abbastanza(st, p, cosa(a).g) - abbastanza(st, p, cosa(b).g) || cosa(a).p - cosa(b).p)[0];
    if (i) { ipoteca(st, p, i); continue; }
    const v = l.filter(id => liv(st, id) && !noVendi(st, p, id)).sort((a, b) => costoCasa(st, a) - costoCasa(st, b))[0];
    if (!v) return;
    vendi(st, p, v);
  }
};

// ---- le parole
const soldi = n => `${String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`;
const chiama = (st, p) => st.sq ? PEDINE[p][1] : st.m[p].length > 1 ? `Squadra ${st.nomi[st.m[p][0]]}` : st.nomi[st.m[p][0]];
// «a Bruno», «alla Gallina», «di Anna», «del Polpo»
const PREP = { a: ['al', 'alla'], di: ['del', 'della'], da: ['dal', 'dalla'] };
const con = (st, w, p) => { const n = chiama(st, p); return st.sq ? `${PREP[w][n.startsWith('La ') ? 1 : 0]} *${n.slice(3)}*` : `${w === 'a' ? T.ad(n) : w} *${n}*`; };
const bassa = s => s[0].toLowerCase() + s.slice(1), nomeB = id => bassa(cosa(id).n);
const dico = (st, s) => { st.diario.push(s); if (st.diario.length > 12) st.diario.shift(); };
const io = (st, p) => `*${chiama(st, p)}*`;

// ---- i soldi. a: chi li prende (−1 la banca, −2 il parco)
const prende = (st, p, n) => { st.soldi[p] += n; };
const cassa = st => st.cfg.casa || modo(st).malloppo ? -2 : -1;
const muovi = (st, p, passi, a) => {
  const L = tav(st).length, da = st.pos[p], b = a !== undefined ? a : (da + passi + L) % L;
  st.mosse.push(a !== undefined ? [p, da, 0, b] : [p, da, passi]);
  st.pos[p] = b;
  if (a === undefined && passi > 0 && da + passi >= L) {
    const n = b === 0 && st.cfg.casa ? 400 : 200;
    prende(st, p, n); st.girato[p] = true; dico(st, `${io(st, p)} ${b === 0 ? 'si ferma sul' : 'passa dal'} Via: *+${soldi(n)}*`);
  }
  if (p === st.turno) st.mosso = true;
  if (modo(st).mosso) modo(st).mosso(st, p, da, a === undefined ? passi : 0, L);
};
const finoA = (st, p, prova) => { const t = tav(st), L = t.length; for (let k = 1; k <= L; k++) if (prova(t[(st.pos[p] + k) % L], (st.pos[p] + k) % L)) return k; return 0; };
const inGattabuia = (st, p) => {
  muovi(st, p, 0, tav(st).indexOf('dentro')); st.dentro[p] = 1; st.suono = 'no';
  if (p === st.turno) { st.ancora = false; st.coda = st.coda.filter(t => !['fiuto', 'busgrande'].includes(t.f)); }
  dico(st, `${io(st, p)} finisce *in gattabuia*`);
  if (modo(st).dentro) modo(st).dentro(st, p);
};
// la prossima carta del mazzo; quella «esci gratis» sta a chi l'ha pescata, poi torna
const carte = (st, q) => (modo(st).carte || { posta: LETTERE, sorpresa: SORPRESE })[q];
const mazzo = (st, q) => T.shuffle([...carte(st, q).map((_, k) => k), ...(st.cfg.borsa ? [16, 16, 16] : [])]).filter(k => !(carte(st, q)[k] || [''])[0].startsWith('esci') || !st.esci.some(l => l.includes(q)));
const BORSA = ['vai parco', 'Il barista sa una cosa. Corri <b>alla borsa</b>!'];
const carta = (st, q, k) => k === 16 ? BORSA : carte(st, q)[k];
const biglietto = (st, p) => {
  const S = st.segreto;
  if (!S.big.length) return dico(st, 'I biglietti sono finiti');
  const scade = S.big.pop();
  if (scade) { st.big = st.big.map(() => 0); dico(st, `${io(st, p)} prende un biglietto: *tutti gli altri scadono!*`); } else dico(st, `${io(st, p)} prende un *biglietto*`);
  st.big[p]++; st.bigResta = S.big.length;
};

// ---- le cose che succedono, una dopo l'altra
const presto = (st, ...l) => st.coda.unshift(...l);
const assegna = (st, p, id) => { st.di[id] = p; };
const libere = st => inVendita(st).filter(id => st.di[id] === undefined);
const quoteLibere = (st, c) => [0, 1, 2, 3, 4].map(k => `q${c}${k}`).filter(id => st.di[id] === undefined);
const rende = (c, n) => SOCIETA[c].p / 10 * n * n;
const FA = {
  muovi: (st, t) => muovi(st, t.p, t.n),
  paga: (st, t) => {
    if (!vivo(st, t.p) || t.a >= 0 && !vivo(st, t.a)) return;
    const n = costo(st, t.p, t.n, 'paga');
    if (st.soldi[t.p] < n) { st.ora = t; return; }
    st.soldi[t.p] -= n;
    if (t.a >= 0) prende(st, t.a, t.n); else if (t.a === -2) st.monte += t.n;
    dico(st, `${io(st, t.p)} paga *${soldi(t.n)}*${t.a >= 0 ? ` ${con(st, 'a', t.a)}` : t.a === -2 ? modo(st).malloppo ? ' nel malloppo' : ' al parco' : ''}`);
    if (modo(st).pagato) modo(st).pagato(st, t);
  },
  arriva: (st, t) => {
    const p = t.p, id = tav(st)[st.pos[p]], c = cosa(id);
    if (modo(st).arriva && modo(st).arriva(st, p, id, t)) return;
    if (c) {
      const q = st.di[id];
      if (q === undefined) return void presto(st, { f: 'compra', p, id });
      if (q === p) { dico(st, `${io(st, p)} è a casa sua: *${nomeB(id)}*`); if (modo(st).casaMia) modo(st).casaMia(st, p); return; }
      if (st.ip[id]) return dico(st, `${io(st, p)}: *${nomeB(id)}* è ipotecata, non si paga`);
      const tiro = t.dieci ? 2 + T.rnd(6) + T.rnd(6) : t.tiro;
      dico(st, `${io(st, p)} si ferma ${con(st, 'da', q)}: *${nomeB(id)}*`);
      const n = affitto(st, id, { ...t, tiro });
      return void (modo(st).affitta && modo(st).affitta(st, { p, q, id, n }) || presto(st, { f: 'paga', p, n, a: q, id }));
    }
    if (POSTI[id].x) { dico(st, `${io(st, p)}: *${bassa(POSTI[id].n)}*`); return void presto(st, { f: 'paga', p, n: POSTI[id].x, a: cassa(st) }); }
    if (id === 'posta' || id === 'sorpresa') {
      const S = st.segreto; if (!S[id].length) S[id] = mazzo(st, id);
      st.ora = { f: 'carta', p, q: id, c: S[id].pop() }; st.suono = 'tic'; return;
    }
    if (id === 'vai') return inGattabuia(st, p);
    if (id === 'dentro') dico(st, `${io(st, p)} passa a salutare *in gattabuia*`);
    if (id === 'parco' && !st.cfg.borsa && !(st.cfg.casa && st.monte)) dico(st, `${io(st, p)} si riposa *al parco*`);
    if (id === 'parco') {
      if (st.cfg.casa && st.monte) { dico(st, `${io(st, p)} vince i soldi del parco: *+${soldi(st.monte)}*`); prende(st, p, st.monte); st.monte = 0; st.suono = 'si'; }
      if (st.cfg.borsa) {
        for (const q of vivi(st)) { const n = SOCIETA.reduce((s, _, c) => { const k = [0, 1, 2, 3, 4].filter(x => st.di[`q${c}${x}`] === q && !st.ip[`q${c}${x}`]).length; return s + rende(c, k); }, 0); if (n) { prende(st, q, n); dico(st, `La borsa rende *${soldi(n)}* ${con(st, 'a', q)}`); } }
        if (SOCIETA.some((_, c) => quoteLibere(st, c).length)) presto(st, { f: 'quota', p });
      }
    }
    if (id === 'asta') { if (libere(st).length) st.ora = { f: 'dove', p, l: libere(st).map(x => casellaDi(st, x)), poi: 'asta' }; else presto(st, { f: 'fiuto', p, peggio: true }); return; }
    if (id === 'biglietto') return biglietto(st, p);
    if (id === 'festa') { if (st.segreto.big.length) st.ora = { f: 'regalo', p }; else { prende(st, p, 100); dico(st, `Buon compleanno ${io(st, p)}: *+${soldi(100)}*`); } }
  },
  compra: (st, t) => { if (st.di[t.id] === undefined) st.ora = t; },
  quota: (st, t) => { st.ora = t; },
  asta: (st, t) => { st.ora = { f: 'asta', id: t.id, b: 0, da: -1, passo: [] }; if (!inGara(st).length) return chiudiAsta(st); tempo(st); st.suono = 'tic'; },
  // il fiuto: la prossima bottega libera; se non ce n'è, la prossima dove si paga (peggio: la più cara, è la casella dell'asta)
  fiuto: (st, t) => {
    const p = t.p; if (!vivo(st, p) || st.dentro[p]) return;
    const paga = id => cosa(id) && st.di[id] !== undefined && st.di[id] !== p && !st.ip[id];
    const max = t.peggio && Math.max(0, ...tav(st).filter(paga).map(id => affitto(st, id)));
    const k = !t.peggio && finoA(st, p, id => cosa(id) && st.di[id] === undefined) || finoA(st, p, id => paga(id) && (!t.peggio || affitto(st, id) === max));
    if (!k) return;
    dico(st, t.peggio ? `Niente da mettere all'asta: ${io(st, p)} va dove si paga di più` : `Il fiuto porta ${io(st, p)} più avanti`);
    presto(st, { f: 'muovi', p, n: k }, { f: 'arriva', p, tiro: st.tiro });
  },
  busgrande: (st, t) => { if (vivo(st, t.p) && !st.dentro[t.p]) st.ora = { f: 'bus', p: t.p, l: ['biglietto', 'carta'] }; }
};
const siede = (st, p) => { const l = st.m[p], qui = l.filter(j => !(st.via || []).includes(j)), m = qui.length ? qui : l; return m[st.volte[p] % m.length]; };
const avanti = st => {
  if (!st.finita && modo(st).vinto && modo(st).vinto(st)) finisce(st);   // una carta che fa vincere vale appena succede, anche a metà turno
  for (let k = 0; k < 200 && !st.ora && !st.finita; k++) {
    if (modo(st).finito && modo(st).finito(st)) { finisce(st); break; }
    const t = st.coda.shift();
    if (t) { FA[t.f](st, t); continue; }
    const p = st.turno;
    if (vivi(st).length < 2) { finisce(st); break; }
    if (!vivo(st, p)) { passa(st); continue; }
    if (st.mosso) { st.mosso = false; if (modo(st).poi) { modo(st).poi(st, p); continue; } }
    if (st.ancora) { st.ancora = false; st.ora = { f: 'tira', p, bis: true }; } else if (st.cfg.tel && !modo(st).fermati) passa(st); else st.ora = { f: 'dopo', p };
  }
  if (st.ora) { st.fase = st.ora.f; if (st.ora.p === undefined) delete st.tocca; else st.tocca = siede(st, st.ora.p); }
  st.scambi = st.scambi.filter(s => !noScambio(st, s));
};
const passa = st => {
  let p = st.turno; const n = st.m.length;
  do { p = (p + 1) % n; if (p === st.inizio) st.giro++; } while (!vivo(st, p) || (st.arrivati || []).includes(p));
  if (DURATA[st.cfg.dura].giri && st.giro > DURATA[st.cfg.dura].giri) return finisce(st);
  st.turno = p; st.volte[p]++; st.tn++; st.mosso = false; st.doppi = 0; st.ancora = false; st.ora = { f: 'tira', p };
};
const finisce = st => {
  st.finita = true; st.ora = null; st.coda = []; st.fase = 'fine'; delete st.tocca; delete st.fine; st.suono = 'vince';
  // chi vince lo stesso (una carta), chi non può vincere (è in galera), poi chi ha di più
  const conto = p => modo(st).conto ? modo(st).conto(st, p) : patrimonio(st, p), primo = p => (p === st.vince ? 2 : 0) - (modo(st).perde && modo(st).perde(st, p) ? 1 : 0);
  st.classe = [...vivi(st).sort((a, b) => primo(b) - primo(a) || conto(b) - conto(a)), ...st.fuori.slice().reverse()].map(p => [p, vivo(st, p) ? conto(p) : 0]);
};
// chi non può più pagare: tutto va a chi doveva incassare, o torna alla banca e va all'asta
const fallisce = (st, p, a) => {
  const l = suoi(st, p); if (!modo(st).scala) l.forEach(id => { while (liv(st, id)) vendi(st, p, id); });
  if (modo(st).eredita) modo(st).eredita(st, p, a);
  dico(st, `${io(st, p)} è *al verde*: fuori!`); st.fuori.push(p); st.suono = 'boom';
  if (a >= 0) {
    prende(st, a, st.soldi[p]); st.esci[a].push(...st.esci[p]); st.big[a] += st.big[p];
    const n = l.reduce((s, id) => { assegna(st, a, id); return s + (st.ip[id] ? interesse(id) : 0); }, 0);
    dico(st, `Tutto quello che aveva va ${con(st, 'a', a)}`);
    if (n) presto(st, { f: 'paga', p: a, n, a: -1 });
  } else {
    l.forEach(id => { delete st.di[id]; delete st.ip[id]; });
    if (vivi(st).length > 1) st.coda.push(...l.map(id => ({ f: 'asta', id })));
  }
  st.soldi[p] = 0; st.esci[p] = []; st.big[p] = 0; st.dentro[p] = 0;
  if (vivi(st).length < 2) st.coda = [];
};

// ---- l'asta: chi può ancora rilanciare
const inGara = st => { const t = st.ora; return vivi(st).filter(q => q !== t.da && !t.passo.includes(q) && st.soldi[q] > t.b); };
const tempo = st => { if (st.cfg.tel) { st.dura = ASTA; st.fine = Date.now() + ASTA; } };
const chiudiAsta = st => {
  const t = st.ora; st.ora = null; delete st.fine;
  if (t.da < 0) return dico(st, `Nessuno vuole ${nomeB(t.id)}`);
  spende(st, t.da, t.b, 'atto'); assegna(st, t.da, t.id); st.suono = 'si';
  dico(st, `All'asta ${nomeB(t.id)} va ${con(st, 'a', t.da)} per *${soldi(t.b)}*`);
};

// ---- gli scambi: { da, a, dai: [id], vuoi: [id], soldi: + li mette chi propone, esci: + la carta la dà chi propone }
const noScambio = (st, s) => {
  const { da, a, dai, vuoi, soldi: x, esci, più = 0 } = s, B = modo(st).baratto;
  if (da === a || !st.m[da] || !st.m[a] || !vivo(st, da) || !vivo(st, a)) return 'Con chi?';
  if (dai.some(id => st.di[id] !== da) || vuoi.some(id => st.di[id] !== a)) return 'Qualcosa non c\'è più.';
  if (!modo(st).scala && [...dai, ...vuoi].some(id => cosa(id).t === 'bottega' && conCase(st, id))) return 'Prima si vendono le case di quel colore.';
  if (!dai.length && !vuoi.length && !esci && !più) return 'Scegli cosa scambiare.';
  if (più && (!B || B.quanti(st, più > 0 ? da : a) < Math.abs(più))) return 'Non ne ha così tanti.';
  if (esci > 0 && !st.esci[da].length || esci < 0 && !st.esci[a].length) return 'La carta non c\'è più.';
  const tassa = l => l.reduce((t, id) => t + (st.ip[id] ? interesse(id) : 0), 0);
  if (st.soldi[da] < Math.max(0, x) + tassa(vuoi)) return `${T.esc(chiama(st, da))} non ha abbastanza soldi.`;
  if (st.soldi[a] < Math.max(0, -x) + tassa(dai)) return `${T.esc(chiama(st, a))} non ha abbastanza soldi.`;
  return '';
};
const scambia = (st, s) => {
  const { da, a, dai, vuoi, soldi: x, esci, più = 0 } = s, tassa = l => l.reduce((t, id) => t + (st.ip[id] ? interesse(id) : 0), 0);
  st.soldi[da] -= x + tassa(vuoi); st.soldi[a] += x - tassa(dai);
  dai.forEach(id => assegna(st, a, id)); vuoi.forEach(id => assegna(st, da, id));
  if (più) modo(st).baratto.sposta(st, più > 0 ? da : a, più > 0 ? a : da, Math.abs(più));
  if (esci > 0) st.esci[a].push(st.esci[da].pop()); else if (esci < 0) st.esci[da].push(st.esci[a].pop());
  dico(st, `Affare fatto tra ${io(st, da)} e ${io(st, a)}`); st.suono = 'si';
};
const leggiScambio = (st, da, x) => {
  const [, a, dai, vuoi, n, esci, più = 0] = x, ids = l => Array.isArray(l) && l.length <= 40 && l.every(id => typeof id === 'string' && cosa(id)) && new Set(l).size === l.length;
  if (!Number.isInteger(a) || !ids(dai) || !ids(vuoi) || !Number.isInteger(n) || Math.abs(n) > 99999 || ![-1, 0, 1].includes(esci) || !Number.isInteger(più) || Math.abs(più) > 40) return null;
  return { da, a, dai, vuoi, soldi: n, esci, più };
};
// quello che si fa sempre, anche quando non tocca a te
const LIBERE = {
  c: (st, p, x) => { if (!cosa(x[1]) || noCasa(st, p, x[1])) return; spende(st, p, costoCasa(st, x[1]), 'casa'); st.case[x[1]] = prossimo(st, x[1]); const n = liv(st, x[1]); dico(st, `${io(st, p)} costruisce: *${nomeB(x[1])}*${cosa(x[1]).t === 'mezzo' ? ' ha un deposito' : n === 5 ? ', un palazzo!' : n === 6 ? ', un grattacielo!' : ` ha ${n === 1 ? 'una casa' : `${n} case`}`}`); return 'resta'; },
  v: (st, p, x) => { if (!cosa(x[1]) || noVendi(st, p, x[1])) return; vendi(st, p, x[1]); return 'resta'; },
  i: (st, p, x) => { if (!cosa(x[1]) || noIpoteca(st, p, x[1])) return; ipoteca(st, p, x[1]); return 'resta'; },
  r: (st, p, x) => { if (!cosa(x[1]) || st.di[x[1]] !== p || !st.ip[x[1]] || st.soldi[p] < riscatto(x[1])) return; spende(st, p, riscatto(x[1]), 'banca'); delete st.ip[x[1]]; return 'resta'; },
  s: (st, p, x) => { const s = leggiScambio(st, p, x); if (!s || noScambio(st, s)) return; st.scambi = [...st.scambi.filter(y => y.da !== p), { ...s, id: ++st.conto }]; return 'resta'; },
  // si accetta (o no) quello che si vede: id è il numero della proposta
  a: (st, p, x, solo) => { const s = st.scambi.find(y => y.id === x[1]); if (!s || !solo && s.a !== p || noScambio(st, s)) return; st.scambi = st.scambi.filter(y => y !== s); scambia(st, s); return 'resta'; },
  n: (st, p, x, solo) => { const s = st.scambi.find(y => y.id === x[1]); if (!s || !solo && s.a !== p && s.da !== p) return; st.scambi = st.scambi.filter(y => y !== s); if (solo || s.a === p) dico(st, `${io(st, s.a)} dice *no* ${con(st, 'a', s.da)}`); return 'resta'; },
  // le carte, i gettoni, gli imbrogli: li legge il modo. Se cambia quello che si aspetta è un giro nuovo
  u: (st, p, x, solo) => { const t = st.ora, c = modo(st).usa && modo(st).usa(st, p, x.slice(1), solo); return c && (st.ora === t ? 'resta' : true); }
};

// ---- le carte
const ESEGUI = {
  vai: (st, p, id) => { const k = finoA(st, p, x => x === id); presto(st, { f: 'muovi', p, n: k }, { f: 'arriva', p, tiro: st.tiro }); },
  mezzo: (st, p) => presto(st, { f: 'muovi', p, n: finoA(st, p, id => id[0] === 't' && cosa(id)) }, { f: 'arriva', p, tiro: st.tiro, molt: 2 }),
  bolletta: (st, p) => presto(st, { f: 'muovi', p, n: finoA(st, p, id => id[0] === 'u') }, { f: 'arriva', p, tiro: st.tiro, dieci: 1 }),
  '+': (st, p, n) => { prende(st, p, +n); dico(st, `${io(st, p)} prende *${soldi(n)}*`); },
  '-': (st, p, n) => presto(st, { f: 'paga', p, n: +n, a: cassa(st) }),
  dagli: (st, p, n) => presto(st, ...vivi(st).filter(q => q !== p).map(q => ({ f: 'paga', p, n: +n, a: q }))),
  datutti: (st, p, n) => presto(st, ...vivi(st).filter(q => q !== p).map(q => ({ f: 'paga', p: q, n: +n, a: p }))),
  case: (st, p, a, b) => { const l = suoi(st, p).filter(id => BOTTEGHE[id]).map(id => liv(st, id)), n = l.reduce((s, x) => s + (x > 4 ? +b : x * a), 0); if (n) presto(st, { f: 'paga', p, n, a: cassa(st) }); else dico(st, `${io(st, p)} non ha case: non paga niente`); },
  indietro: (st, p, n) => presto(st, { f: 'muovi', p, n: -n }, { f: 'arriva', p, tiro: st.tiro }),
  dentro: (st, p) => inGattabuia(st, p),
  esci: (st, p, _, __, q) => { st.esci[p].push(q); dico(st, `${io(st, p)} tiene la carta *per uscire di gattabuia*`); }
};

// ---- le risposte a quello che si aspetta. x arriva da fuori: qui si controlla
const fuoriDiQui = (st, p) => { st.dentro[p] = 0; dico(st, `${io(st, p)} esce di gattabuia`); };
const RISP = {
  tira: (st, t, x) => {
    const p = t.p, chiuso = st.dentro[p], M = modo(st);
    const suo = M.tira && M.tira(st, t, x); if (suo !== undefined) return suo;
    const passi = (n, tiro = n) => M.passi && M.passi(st, p, n) || [{ f: 'muovi', p, n }, { f: 'arriva', p, tiro }];
    if (x === 'cauzione') { if (!chiuso || st.soldi[p] < costo(st, p, 50, 'paga')) return; spende(st, p, 50, 'cauzione'); if (st.cfg.casa) st.monte += 50; fuoriDiQui(st, p); return true; }
    if (x === 'esci') { if (!chiuso || !st.esci[p].length) return; const q = st.esci[p].pop(); st.segreto[q].unshift(carte(st, q).findIndex(c => c[0] === 'esci')); fuoriDiQui(st, p); return true; }
    if (Array.isArray(x) && x[0] === 'big') {
      const k = x[1], L = tav(st).length, lato = L / 4, da = st.pos[p], fino = (Math.floor(da / lato) + 1) * lato;
      if (chiuso || !st.big[p] || !Number.isInteger(k) || k <= 0 || da + k > fino) return;
      st.big[p]--; st.ora = null; dico(st, `${io(st, p)} usa un *biglietto*`); st.tiro = 7; st.coda.push({ f: 'muovi', p, n: k }, { f: 'arriva', p, tiro: 7 }); return true;
    }
    if (x !== 'tira') return;
    const d = [1 + T.rnd(6), 1 + T.rnd(6)], somma = d[0] + d[1], doppio = d[0] === d[1];
    st.dadi = d; st.tiro = somma; st.ora = null;
    if (chiuso) {
      if (doppio) { fuoriDiQui(st, p); st.coda.push(...passi(somma)); return true; }
      if (chiuso >= (DURATA[st.cfg.dura].tre ? 1 : 3)) { dico(st, `${io(st, p)}: niente doppio, si paga e si esce`); st.dentro[p] = 0; st.coda.push({ f: 'paga', p, n: 50, a: st.di.Kvai !== undefined && st.di.Kvai !== p ? st.di.Kvai : cassa(st) }, ...passi(somma)); return true; }
      st.dentro[p]++; dico(st, `${io(st, p)}: niente doppio, resta in gattabuia`); return true;
    }
    const turbo = (st.cfg.turbo && st.girato[p] || st.cfg.grande) && 1 + T.rnd(6);
    if (turbo) d.push(turbo);
    if (doppio && turbo === d[0] && turbo < 4) { st.ancora = false; dico(st, `Tre ${turbo}! ${io(st, p)} va dove vuole`); st.ora = { f: 'dove', p, l: tav(st).map((_, k) => k).filter(k => k !== st.pos[p]), poi: 'vai' }; return true; }
    if (doppio && ++st.doppi === 3 && !M.sempreDoppi) { dico(st, `Terzo doppio di fila per ${io(st, p)}!`); inGattabuia(st, p); return true; }
    st.ancora = doppio || !!st.verde; st.verde = false;
    if (turbo === 6 && !st.cfg.grande) { st.ora = { f: 'bus', p, l: [...new Set([d[0], d[1], somma])] }; return true; }
    const n = somma + (turbo && turbo < 4 ? turbo : 0); st.tiro = n;
    st.coda.push(...passi(n));
    if (turbo === 4 || turbo === 5) st.coda.push({ f: 'fiuto', p }); else if (turbo === 6) st.coda.push({ f: 'busgrande', p });
    return true;
  },
  compra: (st, t, x) => {
    const n = quanto(st, t), gratis = modo(st).gratis && modo(st).gratis(st, t);
    if (x === 'no') { st.ora = null; if (!t.solo) presto(st, { f: 'asta', id: t.id }); return true; }
    if (x !== 'si' || st.soldi[t.p] < n) return;
    st.ora = null; if (!gratis) spende(st, t.p, prezzo(st, t.id), 'atto'); assegna(st, t.p, t.id); st.suono = 'si';
    dico(st, `${io(st, t.p)} ${gratis ? 'prende gratis' : 'compra'} *${nomeB(t.id)}*`); return true;
  },
  quota: (st, t, x) => {
    const c = Array.isArray(x) && x[0] === 'q' ? x[1] : null;
    if (x === 'no') { const l = SOCIETA.flatMap((_, k) => quoteLibere(st, k).slice(0, 1)); st.ora = null; presto(st, { f: 'asta', id: l[T.rnd(l.length)] }); return true; }
    if (!Number.isInteger(c) || !SOCIETA[c] || !quoteLibere(st, c).length || st.soldi[t.p] < SOCIETA[c].p) return;
    st.ora = null; st.soldi[t.p] -= SOCIETA[c].p; assegna(st, t.p, quoteLibere(st, c)[0]); st.suono = 'si';
    dico(st, `${io(st, t.p)} compra una quota: *${bassa(SOCIETA[c].n)}*`); return true;
  },
  carta: (st, t, x) => { if (x !== 'ok') return; const [k, a, b] = carta(st, t.q, t.c)[0].split(' '); st.ora = null; ESEGUI[k](st, t.p, a, b, t.q); return true; },
  paga: (st, t, x) => {
    if (x === 'trova') { if (inTutto(st, t.p) < t.n) return; raccogli(st, t.p, t.n); x = 'paga'; }
    if (x === 'paga') { if (st.soldi[t.p] < costo(st, t.p, t.n, 'paga')) return; st.ora = null; presto(st, t); return true; }
    if (x !== 'fallisco' || st.soldi[t.p] >= t.n) return;
    st.ora = null; fallisce(st, t.p, t.a); return true;
  },
  dove: (st, t, x) => {
    if (x === 'no' && t.no) { st.ora = null; return true; }
    const k = Array.isArray(x) && x[0] === 'd' ? x[1] : null; if (!t.l.includes(k)) return;
    const id = attoDi(st, tav(st)[k]), O = POI[t.poi]; st.ora = null;
    // mentre sceglie, una bottega può cambiare padrone o finire ipotecata: allora si sceglie di nuovo
    if (O.lista && !O.lista(st, t.p, t).includes(id)) FA.scegli(st, t); else O.fa(st, t.p, id, t, k);
    return true;
  },
  bus: (st, t, x) => {
    const k = Array.isArray(x) && x[0] === 'b' ? t.l[x[1]] : undefined; if (k === undefined) return;
    st.ora = null;
    if (k === 'biglietto') { if (st.segreto.big.length) { biglietto(st, t.p); return true; } }
    const n = typeof k === 'number' ? k : finoA(st, t.p, id => id === 'posta' || id === 'sorpresa');
    if (typeof k === 'number') st.tiro = k;
    presto(st, { f: 'muovi', p: t.p, n }, { f: 'arriva', p: t.p, tiro: st.tiro }); return true;
  },
  regalo: (st, t, x) => { if (x === 'soldi') { prende(st, t.p, 100); dico(st, `Buon compleanno ${io(st, t.p)}: *+${soldi(100)}*`); } else if (x === 'big') biglietto(st, t.p); else return; st.ora = null; return true; },
  dopo: (st, t, x) => { if (x !== 'fine') return; st.ora = null; passa(st); return true; },
  asta: (st, t, x, p) => {
    if (x === 'chiudi' && p === null) { chiudiAsta(st); return true; }
    if (!Array.isArray(x)) return;
    const q = p === null ? x[1] : p;
    if (!Number.isInteger(q) || !inGara(st).includes(q)) return;
    if (x[0] === 'o') { const n = x[2]; if (!Number.isInteger(n) || n <= t.b || n > st.soldi[q]) return; t.b = n; t.da = q; tempo(st); st.suono = 'tic'; }
    else if (x[0] === 'p') t.passo.push(q); else return;
    if (!inGara(st).length) { chiudiAsta(st); return true; }
    return 'resta';
  }
};
// scegliere una casella: a cosa serve. lista: gli atti tra cui si sceglie; dice e tasto: cosa si legge; fa: cosa succede
const POI = {
  asta: { lista: st => libere(st), dice: 'Scegli cosa mettere <b>all\'asta</b>', tasto: 'Metti all\'asta', fa: (st, p, id) => presto(st, { f: 'asta', id }) },
  vai: { dice: 'Vai <b>dove vuoi</b>', tasto: 'Vai qui', fa: (st, p, id, t, k) => { const L = tav(st).length; presto(st, { f: 'muovi', p, n: (k - st.pos[p] + L) % L }, { f: 'arriva', p, tiro: st.tiro }); } }
};
FA.scegli = (st, t) => {
  if (!vivo(st, t.p)) return;
  const l = POI[t.poi].idx ? POI[t.poi].idx(st, t.p, t) : POI[t.poi].lista ? POI[t.poi].lista(st, t.p, t).map(id => casellaDi(st, id)) : tav(st).map((_, k) => k).filter(k => k !== st.pos[t.p]);
  if (l.length) st.ora = { ...t, f: 'dove', l }; else dico(st, `${io(st, t.p)}: *non c'è niente da scegliere*`);
};
// una carta giocata a metà di qualcosa: prima la carta, poi si torna a quello che si aspettava
const sospendi = (st, ...l) => { const ora = st.ora; st.ora = null; presto(st, ...l, { f: 'riprendi', ora }); };
FA.riprendi = (st, { ora: o }) => {
  if (o.p !== undefined && !vivo(st, o.p) || o.f === 'compra' && st.di[o.id] !== undefined) return;
  if (st.dentro[o.p] && (['compra', 'carta', 'dove'].includes(o.f) || o.bis)) return;   // finito dentro nel frattempo: il resto salta
  st.ora = o;
};
// chi non risponde: il minimo per andare avanti
const PIGRO = {
  tira: (st, t) => modo(st).pigro && modo(st).pigro(st, t) || 'tira', carta: () => 'ok', dopo: () => 'fine', regalo: () => 'soldi', quota: () => 'no',
  compra: (st, t) => st.soldi[t.p] >= quanto(st, t) + 100 ? 'si' : 'no', dove: (st, t) => ['d', t.l[0]], bus: (st, t) => ['b', t.l.length - 1],
  paga: (st, t) => st.soldi[t.p] >= costo(st, t.p, t.n, 'paga') ? 'paga' : inTutto(st, t.p) >= t.n ? 'trova' : 'fallisco'
};

// ---- si comincia
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, sq = cfg.sq > 0 ? cfg.sq : 1, np = Math.max(2, Math.min(8, sq === 1 ? n : Math.round(n / sq)));
  const st = { cfg, nomi, m: [], sq: np < n, fase: 'squadre', scambi: [], diario: [], coda: [], ora: null, mosse: [], conto: 0, q: 0, segreto: {} };
  if (!st.sq) st.m = nomi.map((_, i) => [i]);
  else if (prima && prima.sq && prima.nomi.length === n && prima.m.length === np) st.m = prima.m.map(l => l.slice());
  else T.scena.squadre.mischia(st, np);
  if (!st.sq) comincia(st);
  return st;
};
const comincia = st => {
  const n = st.m.length, v = x => Array.from({ length: n }, () => x), base = st.cfg.turbo || st.cfg.grande ? 2500 : modo(st).base || 1500;
  Object.assign(st, { soldi: v(base), pos: v(0), dentro: v(0), girato: v(false), big: v(0), volte: v(0), esci: Array.from({ length: n }, () => []), di: {}, case: {}, ip: {}, fuori: [], monte: 0, giro: 1, tn: 1, mosso: false, doppi: 0, dadi: null, tiro: 7 });
  st.segreto = { posta: mazzo(st, 'posta'), sorpresa: mazzo(st, 'sorpresa'), big: st.cfg.grande ? T.shuffle(Array.from({ length: 16 }, (_, k) => k < 3)) : [] };
  if (modo(st).inizia) modo(st).inizia(st, n, v);
  // all'inizio si danno le botteghe vere, non gli atti in più; se sono poche (il paese degli imbroglioni) una a testa in meno
  const l = T.shuffle(inVendita(st).filter(id => !SPECIALI[id])), D = DURATA[st.cfg.dura].date, date = l.length < 20 ? Math.min(D, Math.floor(l.length / 2 / n)) : D;
  for (let k = 0; k < date * n; k++) assegna(st, k % n, l[k]);
  st.turno = st.inizio = T.rnd(n); st.ora = { f: 'tira', p: st.turno };
  dico(st, date ? `Si parte con *${date} botteghe* a testa e *${soldi(base)}*` : `Si parte con *${soldi(base)}* a testa`);
  avanti(st);
};
// chi arriva a partita cominciata gioca con la squadra (o la persona) che è di meno
g.aggiungi = (st, nome) => {
  st.nomi.push(nome); const l = st.m.map((x, p) => [x.length, p]).filter(([, p]) => !st.fuori || vivo(st, p)).sort((a, b) => a[0] - b[0]);
  st.m[l[0][1]].push(st.nomi.length - 1);
};
// quello che vede solo chi l'ha in mano (le carte, l'imbroglio in corso)
g.privato = (st, j) => st.ora && modo(st).privato ? modo(st).privato(st, mia(st, j)) : null;
g.mancano = st => st.ora && st.ora.f === 'asta' ? inGara(st).flatMap(p => st.m[p]) : [];
g.mossa = (st, j, x, capo) => {
  if (st.finita) return;
  if (st.fase === 'squadre') { if (!capo) return; if (x !== 'via') return T.scena.squadre.mossa(st, x); st.fermo = false; comincia(st); return true; }
  const t = st.ora, mio = j === null || j === -1 ? null : st.m.findIndex(l => l.includes(j));
  st.mosse = []; st.q++;
  if (j === -1) {
    if (t.f === 'asta') { if (x !== 'tempo' && x !== 'salta') return; chiudiAsta(st); avanti(st); return true; }
    if (x !== 'salta') return;
    for (let k = 0; k < 15 && st.ora && st.ora.p === t.p && !st.finita; k++) { RISP[st.ora.f](st, st.ora, PIGRO[st.ora.f](st, st.ora), null); avanti(st); if (st.ora && st.ora.f === 'tira' && !st.ora.bis) break; }
    return true;
  }
  if (Array.isArray(x) && LIBERE[x[0]]) {
    const p = mio === null ? t.p ?? st.turno : mio;
    if (p < 0 || !vivo(st, p)) return;
    const c = LIBERE[x[0]](st, p, x, j === null);
    if (c) avanti(st);
    return c && j === null ? true : c;
  }
  if (t.f !== 'asta' && mio !== null && mio !== t.p) return;
  const c = RISP[t.f](st, t, x, mio);
  if (c) avanti(st);
  return c;
};
g.prova = { modo, MODI, attoDi, costo, quanto: (st, t) => quanto(st, t), inVendita, cosa, tav, suoi, liv, vivi, affitto, noCasa, noVendi, noIpoteca, noScambio, patrimonio, inTutto, inGara, conta, riscatto, libere, quoteLibere, DURATA, LIMITI, PIGRO, FA, avanti, delGruppo, abbastanza, prossimo };

// ---- le schermate. Il tabellone gira in senso orario dal Via, in alto a sinistra; in mezzo c'è quello che succede adesso.
// Su ogni telefono il giallo è roba tua, il rosso è di altri (lì si paga)
const piano = matchMedia('(prefers-reduced-motion: reduce)');
const nome = (st, p) => T.esc(chiama(st, p));
const griglia = (k, L) => { const l = L / 4, x = k % l, n = l + 1, s = Math.floor(k / l); return [[1, 1 + x], [1 + x, n], [n, n - x], [n - x, 1]][s]; };
const dove = (k, L) => { const [r, c] = griglia(k, L); return `grid-row:${r};grid-column:${c}`; };
T.pedina = p => `<span class="ut-ic pa-ped">${T.fig('varie', PEDINE[p][0])}</span>`;
const faccia = p => `<i class="pa-f" style="--c:var(--${PEDINE[p][2]})">${T.pedina(p)}</i>`;
const posto = (st, id) => (modo(st).posti || {})[id] || cosa(id) || POSTI[id];
// il disegno di una casella: K davanti è l'atto di un angolo, q21 la seconda quota della società 2; f: quello che ci mette il modo
const figura = (st, id) => { const p = posto(st, id); return T.paeseFig(p.f || id.replace(/^K/, '').replace(/^(q\d)\d$/, '$1'), p.i); };
const tinta = c => c.t === 'bottega' ? GRUPPI[c.g][1] : c.t === 'mezzo' ? 'ink' : c.t === 'quota' ? 'mint' : 'lilac';
const casette = n => n ? `<u>${n < 5 ? '<b></b>'.repeat(n) : n === 5 ? '<b class="h"></b>' : '<b class="h"></b><b class="h"></b>'}</u>` : '';
const casella = (st, id, k, io, L) => {
  const a = attoDi(st, id), c = cosa(a), q = st.di[a], lato = Math.floor(k / (L / 4)), pubblica = !c || c.t === 'posto' || modo(st).mai && modo(st).mai(id);
  const stato = pubblica && q === undefined ? k % (L / 4) ? 'x' : 'ang' : q === undefined ? '' : st.ip[id] ? 'ip' : q === io ? 'mia' : 'sua';
  return `<button class="pa-c l${lato} ${stato}" data-k="${k}" style="${dove(k, L)}${c ? `;--c:var(--${tinta(c)})` : ''}" aria-label="${posto(st, id).n}">${c && c.t === 'bottega' ? '<s></s>' : ''}<i>${figura(st, id)}</i>${casette(liv(st, id))}</button>`;
};
const tabellone = (st, io, centro) => {
  const t = tav(st), L = t.length, qui = {};
  return `<div class="pa-tab${L > 40 ? ' grande' : ''}" style="--n:${L / 4 + 1}">${t.map((id, k) => casella(st, id, k, io, L)).join('')}${st.pos.map((k, p) => { if (!vivo(st, p)) return ''; const n = st.pos.filter((x, q) => x === k && vivo(st, q)).length, i = qui[k] = (qui[k] ?? -1) + 1; return `<span class="pa-p${p === st.turno ? ' ora' : ''}${st.dentro[p] ? ' cella' : ''}${n > 1 ? ' tanti' : ''}" data-p="${p}" style="${dove(k, L)};--c:var(--${PEDINE[p][2]})${n > 1 ? `;--x:${i % 3 - Math.min(n - 1, 2) / 2};--y:${Math.floor(i / 3) - Math.floor((n - 1) / 3) / 2}` : ''}">${modo(st).pedina && modo(st).pedina(st, p) || T.pedina(p)}</span>`; }).join('')}<div class="pa-centro">${centro}${st.mosse.length && !centro.includes('pa-dadi') ? `<div class="pa-tiro">${dadi(st)}</div>` : ''}</div></div>`;
};
// l'atto: quanto si paga, con la riga di adesso accesa
const atto = (st, id) => {
  const c = cosa(id), n = liv(st, id), p = st.di[id], tre = DURATA[st.cfg.dura].tre;
  let r, giu = '';
  if (c.t === 'posto') [r, giu] = modo(st).atto(st, id, p);
  else if (c.t === 'bottega') {
    const molt = p === undefined || n ? 0 : tutto(st, p, c.g) ? 2 : abbastanza(st, p, c.g) ? 1 : 0;
    r = [['Affitto', c.aff[0], !n && !molt], ...(st.cfg.grande ? [['Tutte meno una', c.aff[0] * 2, molt === 1], ['Tutto il colore', c.aff[0] * 3, molt === 2]] : [['Tutto il colore', c.aff[0] * 2, molt === 2]]), ...(modo(st).scala ? [5] : [1, 2, 3, ...(tre ? [] : [4]), 5, ...(st.cfg.grande ? [6] : [])]).map(k => [k === 5 ? 'Palazzo' : k === 6 ? 'Grattacielo' : k === 1 ? '1 casa' : `${k} case`, c.aff[k], n === k])];
    giu = `${modo(st).scala ? 'Il palazzo' : 'Una casa'} costa <b>${soldi(costoCasa(st, id))}</b>`;
  } else if (c.t === 'mezzo') { const q = p === undefined ? 0 : quantiNe(st, p, 't'); r = [1, 2, 3, 4].map(k => [k === 1 ? 'Un mezzo' : `${k} mezzi`, 25 * 2 ** (k - 1) * (n ? 2 : 1), q === k]); giu = st.cfg.grande ? n ? 'Col <b>deposito</b> vale doppio' : 'Un deposito costa <b>100 €</b>: vale doppio' : ''; }
  else if (c.t === 'bolletta') { const q = p === undefined ? 0 : quantiNe(st, p, 'u'); r = [4, 10, ...(st.cfg.grande ? [20] : [])].map((k, i) => [i ? `${i + 1} bollette` : 'Una bolletta', `dadi × ${k}`, q === i + 1]); giu = 'Si paga secondo i <b>dadi</b>'; }
  else { const k = +id[1], q = p === undefined ? 0 : [0, 1, 2, 3, 4].filter(x => st.di[`q${k}${x}`] === p).length; r = [1, 2, 3, 4, 5].map(x => [x === 1 ? '1 quota' : `${x} quote`, rende(k, x), q === x]); giu = 'La banca paga ogni volta che uno arriva <b>alla borsa</b>'; }
  return `<div class="pa-atto" style="--c:var(--${tinta(c)})"><h4><i>${figura(st, id)}</i>${c.n}</h4><ul>${r.map(([a, b, si]) => `<li class="${si ? 'si' : ''}"><span>${a}</span><b>${typeof b === 'number' ? soldi(b) : b}</b></li>`).join('')}</ul>${giu ? `<p>${giu}</p>` : ''}</div>`;
};
// quanto rende adesso, sulla cartina
const adesso = (st, id) => { const c = cosa(id); return st.ip[id] ? '–' : st.di[id] === undefined ? prezzo(st, id) : c.t === 'posto' ? modo(st).rende(st, id) : c.t === 'bolletta' ? `×${[4, 10, 20][quantiNe(st, st.di[id], 'u') - 1]}` : c.t === 'quota' ? SOCIETA[+id[1]].p / 10 : affitto(st, id); };
const ORDINE = Object.keys(BOTTEGHE).concat(Object.keys(ALTRE)), ordina = l => l.slice().sort((a, b) => (ORDINE.indexOf(a) + 1 || 99) - (ORDINE.indexOf(b) + 1 || 99) || a.localeCompare(b));
const cartina = (st, id, attr = `data-id="${id}"`, classe = '') => { const c = cosa(id); return `<button class="pa-m ${st.ip[id] ? 'ip' : ''} ${classe}" ${attr} style="--c:var(--${tinta(c)})" aria-label="${c.n}"><i>${figura(st, id)}</i><b>${adesso(st, id)}</b>${casette(liv(st, id))}</button>`; };
const cartine = (st, l, attr, classe) => l.length ? `<div class="pa-mie">${ordina(l).map(id => cartina(st, id, attr ? attr(id) : undefined, classe ? classe(id) : '')).join('')}</div>` : '';
// offre: nell'asta con un telefono solo si tocca chi rilancia
const gente = (st, io, offre) => `<div class="pa-gente q${st.m.length > 6 ? 4 : st.m.length === 3 || st.m.length > 4 ? 3 : 2}">${st.m.map((_, p) => `<button ${offre ? `data-offre="${p}" ${offre.includes(p) ? '' : 'disabled'}` : `data-chi="${p}"`} class="${offre ? p === st.ora.da ? 'y' : '' : p === st.turno && !st.finita ? 'y' : ''}${vivo(st, p) ? '' : ' x'}${p === io ? ' io' : ''}">${faccia(p)}<span>${st.sq ? T.esc(PEDINE[p][1].slice(3)) : nome(st, p)}</span><b>${vivo(st, p) ? soldi(st.soldi[p]) : 'fuori'}</b></button>`).join('')}</div>`;
const frasi = (st, n = 3) => `<div class="pa-dice">${st.diario.slice(-n).map((s, k, l) => `<p class="${k === l.length - 1 ? 'ora' : ''}">${T.detto(s)}</p>`).join('')}</div>`;
const dadi = st => st.dadi ? `<div class="pa-dadi">${st.dadi.slice(0, 2).map(v => T.dado(v)).join('')}${st.dadi[2] ? `<span class="pa-turbo">${['', '1', '2', '3', '👃', '👃', '🚌'][st.dadi[2]]}</span>` : ''}</div>` : '';
const offerta = (st, s, io) => {
  const x = (l, n, e, b) => [...ordina(l).map(id => `<li style="--c:var(--${tinta(cosa(id))})"><i>${figura(st, id)}</i>${cosa(id).n}${st.ip[id] ? ' <small>ipotecata</small>' : ''}</li>`), ...(n > 0 ? [`<li><i>${T.paeseFig('soldi', '💶')}</i>${soldi(n)}</li>`] : []), ...(e ? [`<li><i>${T.paeseFig('chiavi', '🗝️')}</i>Esci gratis di gattabuia</li>`] : []), ...(b > 0 ? [`<li><i>${modo(st).baratto.i}</i>${modo(st).baratto.nome(b)}</li>`] : [])].join('') || '<li>Niente</li>';
  return `<div class="pa-cambio"><div><b>${nome(st, s.da)} ${s.da === io ? 'dà' : 'ti dà'}</b><ul>${x(s.dai, s.soldi, s.esci > 0, s.più)}</ul></div><div><b>${s.da === io ? 'e riceve' : 'e vuole'}</b><ul>${x(s.vuoi, -s.soldi, s.esci < 0, -s.più)}</ul></div></div>`;
};

// ---- i fogli: si aggiornano da soli quando cambia qualcosa (due case di fila senza chiuderlo). aperto: come si rifà
let invia = () => {}, aperto = null, scelta = null;
const foglio = (titolo, fn, clic) => {
  aperto = fn;
  const v = T.scena.vista();
  T.sheet(`<div class="pa-foglio">${fn(v.st, v.j)}</div>`, titolo, s => s.querySelector('.pa-foglio').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && !b.hasAttribute('data-close')) clic(b, T.scena.vista().st); }));
};
const rifai = st => { if (!st.di) return; const f = document.querySelector('#sheet:not([hidden]) .pa-foglio'); if (f && aperto) f.innerHTML = aperto(st, T.scena.vista().j); };
// di chi è questo telefono: la sua pedina; col telefono solo, quella di turno
const mia = (st, j) => j === null ? (st.ora && st.ora.p) ?? st.turno : st.m.findIndex(l => l.includes(j));
const guarda = id => foglio('La bottega', (st, j) => {
  const c = cosa(id), io = mia(st, j), p = st.di[id], mio = p === io && !st.finita;
  const no = mio ? noCasa(st, io, id) : '', si = x => `<b>${x}</b>`;
  return `${atto(st, id)}<p class="pa-di">${p === undefined ? `Libera: costa ${si(soldi(prezzo(st, id)))}` : mio ? st.ip[id] ? 'È tua, ma è <b>ipotecata</b>: non rende' : 'È tua' : `È ${T.detto(con(st, 'di', p))}${st.ip[id] ? ', ipotecata: <b>non si paga</b>' : ''}`}</p>
    ${mio && (c.t === 'bottega' || c.t === 'mezzo' && st.cfg.grande) && no ? `<p class="nota">${no}</p>` : ''}<div class="pa-giu">${mio ? `${c.t === 'bottega' || c.t === 'mezzo' && st.cfg.grande ? no ? '' : `<button class="btn big" data-m="c">${c.t === 'mezzo' ? 'Deposito' : prossimo(st, id) === 5 ? 'Palazzo' : prossimo(st, id) === 6 ? 'Grattacielo' : 'Una casa in più'}: ${soldi(costo(st, io, costoCasa(st, id), 'casa'))}</button>` : ''}
    ${liv(st, id) && !noVendi(st, io, id) ? `<button class="btn alt" data-m="v">Vendi ${liv(st, id) > 4 ? 'il palazzo' : c.t === 'mezzo' ? 'il deposito' : 'una casa'}: +${soldi(costoCasa(st, id) / 2)}</button>` : ''}
    ${st.ip[id] ? `<button class="btn big" data-m="r" ${st.soldi[io] < riscatto(id) ? 'disabled' : ''}>Riscatta: ${soldi(riscatto(id))}</button>` : noIpoteca(st, io, id) ? '' : `<button class="btn alt" data-m="i">${modo(st).vende ? 'Rivendi alla banca' : 'Ipoteca'}: +${soldi(modo(st).vende ? valore(st, id) : metà(id))}</button>`}` : ''}
    <button class="btn${mio ? ' alt' : ''}" data-close>Chiudi</button></div>`;
}, b => { if (b.dataset.m) { invia([b.dataset.m, id]); T.tone(660, .06); } });
const chiE = p => foglio('Chi è', (st, j) => {
  const io = mia(st, j), l = suoi(st, p);
  return `<h3>${T.pedina(p)} ${nome(st, p)}</h3>${st.m[p].length > 1 ? `<p class="nota">${T.elenco(st.m[p].map(x => T.esc(st.nomi[x])))}</p>` : ''}${vivo(st, p) ? `<p class="pa-di">In tasca <b>${soldi(st.soldi[p])}</b> · in tutto <b>${soldi(patrimonio(st, p))}</b></p>` : '<p class="pa-di">È fuori</p>'}
    ${st.dentro[p] ? '<p class="nota">È in gattabuia</p>' : ''}${st.esci[p].length ? '<p class="nota">Ha la carta per uscire di gattabuia</p>' : ''}${st.big[p] ? `<p class="nota">Ha <b>${st.big[p]}</b> 🎫</p>` : ''}${modo(st).chi ? modo(st).chi(st, p, io) : ''}${cartine(st, l) || '<p class="nota">Non ha ancora niente</p>'}
    ${p !== io && vivo(st, p) && vivo(st, io) && !st.finita ? '<button class="btn big" data-scambia>Proponi uno scambio</button>' : ''}<button class="btn alt" data-close>Chiudi</button>`;
}, (b, st) => b.dataset.id ? guarda(b.dataset.id) : b.dataset.mo ? modo(st).clic(b.dataset.mo, b.dataset, st, T.scena.vista().j) : b.hasAttribute('data-scambia') && tratta(p));
// lo scambio: si tocca quello che si dà e quello che si vuole, poi i soldi
const tratta = a => {
  const s = { dai: [], vuoi: [], soldi: 0, esci: 0, più: 0 };
  const puo = (st, p) => suoi(st, p).filter(id => modo(st).scala || cosa(id).t !== 'bottega' || !conCase(st, id));
  foglio('Uno scambio', (st, j) => {
    const io = mia(st, j), no = noScambio(st, { da: io, a, ...s }), lista = (p, l, w) => { const y = puo(st, p); return y.length || st.esci[p].length ? `${cartine(st, y, id => `data-${w}="${id}" aria-pressed="${l.includes(id)}"`)}${st.esci[p].length ? `<button class="btn alt" data-esci="${w}" aria-pressed="${s.esci === (w === 'dai' ? 1 : -1)}">🗝️ Esci gratis di gattabuia</button>` : ''}` : '<p class="nota">Niente da scambiare</p>'; };
    return `<h3>Scambio con ${nome(st, a)}</h3><p class="fase giorno">Tu dai</p>${lista(io, s.dai, 'dai')}<p class="fase notte">Tu ricevi</p>${lista(a, s.vuoi, 'vuoi')}
      <p class="pa-di">${s.soldi > 0 ? `Tu aggiungi <b>${soldi(s.soldi)}</b>` : s.soldi < 0 ? `${nome(st, a)} aggiunge <b>${soldi(s.soldi)}</b>` : 'Senza soldi'}</p><div class="pa-passi">${[-100, -10, 10, 100].map(n => `<button class="btn alt" data-n="${n}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>${modo(st).baratto ? `<div class="pa-passi pa-piu"><button class="btn alt" data-b="-1" aria-label="Uno in meno">−</button><p>${modo(st).baratto.i} ${s.più ? `${s.più > 0 ? 'Dai' : 'Ricevi'} <b>${modo(st).baratto.nome(Math.abs(s.più))}</b>` : modo(st).baratto.nome(0)}</p><button class="btn alt" data-b="1" aria-label="Uno in più">+</button></div>` : ''}
      ${s.dai.length || s.vuoi.length || s.esci || s.più ? no ? `<p class="nota">${no}</p>` : '' : '<p class="nota">Tocca le botteghe da scambiare</p>'}<div class="pa-giu"><button class="btn alt" data-close>Lascia stare</button><button class="btn" data-ok ${no ? 'disabled' : ''}>Proponi</button></div>`;
  }, (b, st) => {
    const d = b.dataset, gira = (l, id) => l.includes(id) ? l.splice(l.indexOf(id), 1) : l.push(id);
    if (d.dai) gira(s.dai, d.dai); else if (d.vuoi) gira(s.vuoi, d.vuoi); else if (d.n) s.soldi = Math.max(-st.soldi[a], Math.min(st.soldi[mia(st, T.scena.vista().j)], s.soldi + +d.n));
    else if (d.esci) { const n = d.esci === 'dai' ? 1 : -1; s.esci = s.esci === n ? 0 : n; } else if (d.b) { const B = modo(st).baratto, n = s.più + +d.b; if (!n || B.quanti(st, n > 0 ? mia(st, T.scena.vista().j) : a) >= Math.abs(n)) s.più = n; } else if ('ok' in d) { T.closeSheet(); return invia(['s', a, s.dai, s.vuoi, s.soldi, s.esci, s.più]); }
    T.tone(520, .05); rifai(st);
  });
};
const conChi = st => { const io = mia(st, T.scena.vista().j), l = vivi(st).filter(p => p !== io); if (l.length === 1) return tratta(l[0]); foglio('Con chi?', s => `<h3>Con chi?</h3><div class="pp-lista">${l.map(p => `<button class="btn alt" data-p="${p}"><span>${T.pedina(p)} ${nome(s, p)}</span><em>${suoi(s, p).length}</em></button>`).join('')}</div>`, b => b.dataset.p && tratta(+b.dataset.p)); };
const vedi = n => foglio('Uno scambio', (st, j) => {
  const s = st.scambi.find(x => x.id === n), io = mia(st, j);
  if (!s) return '<h3>Lo scambio non c\'è più</h3><button class="btn" data-close>Chiudi</button>';
  return `<h3>${s.da === io ? `Hai proposto ${T.detto(con(st, 'a', s.a))}` : `${nome(st, s.da)} ti propone`}</h3>${offerta(st, s, io)}${s.da === io ? '<button class="btn alt" data-r="n">Ritira la proposta</button><button class="btn" data-close>Chiudi</button>' : '<button class="btn big" data-r="a">Accetto</button><button class="btn alt" data-r="n">No, grazie</button>'}`;
}, b => { if (b.dataset.r) { T.closeSheet(); invia([b.dataset.r, n]); } });
const conBiglietto = () => foglio('Il biglietto', st => {
  const t = tav(st), L = t.length, l = L / 4, p = st.ora.p, da = st.pos[p], fino = (Math.floor(da / l) + 1) * l;
  return `<h3>Dove scendi?</h3><div class="pp-lista">${Array.from({ length: fino - da }, (_, k) => { const id = t[(da + k + 1) % L], c = cosa(id); return `<button class="btn alt" data-v="${k + 1}"><span>${figura(st, id)} ${(c || POSTI[id]).n}</span><em>${!c ? '' : st.di[id] === undefined ? 'libera' : st.di[id] === p ? 'tua' : nome(st, st.di[id])}</em></button>`; }).join('')}</div>`;
}, b => { if (b.dataset.v) { T.closeSheet(); invia(['big', +b.dataset.v]); } });

// ---- in mezzo al tabellone e in basso, a seconda di cosa si aspetta. io: la pedina di questo telefono; tua: tocca a lei
const spiega = t => T.tavolo.spiega(t);
const pillola = (t, k) => `<button class="btn alt" data-x="${k}">${t}</button>`;
// il disegno di una carta della sorpresa o della posta: la sua riga; gli imbroglioni hanno le loro
const figCarta = (st, q, k) => `${q}${modo(st).carte && k < 16 ? 'I' : ''}${k}`;
const SCENE = {
  tira: (st, t, io, tua) => modo(st).scenaTira && modo(st).scenaTira(st, t, io, tua) || [`${dadi(st)}${frasi(st)}`, st.dentro[t.p]
    ? `<button class="btn big" id="ok" data-x="tira">Tira: col doppio esci</button>${st.esci[t.p].length ? pillola('Usa la carta: esci gratis', 'esci') : ''}${st.soldi[t.p] >= 50 ? pillola('Paga 50 € ed esci', 'cauzione') : ''}`
    : `<button class="btn big${!t.bis && modo(st).aspetta ? ' pa-aspetta' : ''}" id="ok" data-x="tira">${t.bis ? 'Doppio: tira ancora!' : 'Tira i dadi'}</button>${st.big[t.p] ? `<button class="btn alt" id="big">Usa un biglietto 🎫 ${st.big[t.p]}</button>` : ''}`],
  compra: (st, t, io, tua) => { const n = quanto(st, t), m = n - st.soldi[t.p], no = t.solo ? 'Lascia stare' : 'No: va all\'asta'; return [atto(st, t.id), m > 0 ? `${spiega(`Costa ${soldi(n)}: ti mancano <b>${soldi(m)}</b>. Puoi ipotecare qualcosa di tuo.`)}<button class="btn big" id="ok" data-x="no">${t.solo ? no : 'Va all\'asta'}</button>` : `<button class="btn big" id="ok" data-x="si">${n ? `Compra: ${soldi(n)}` : 'Prendila: è gratis!'}</button>${pillola(no, 'no')}`]; },
  carta: (st, t) => [`<div class="pa-carta ${t.q}"><i>${T.paeseFig(figCarta(st, t.q, t.c), POSTI[t.q].i)}</i><p>${carta(st, t.q, t.c)[1]}</p></div>`, '<button class="btn big" id="ok" data-x="ok">Va bene</button>'],
  paga: (st, t) => {
    const m = costo(st, t.p, t.n, 'paga') - st.soldi[t.p], p = inTutto(st, t.p) >= t.n;
    return [`${dadi(st)}${frasi(st, 2)}`, `${spiega(`Devi <b>${soldi(t.n)}</b>${t.a >= 0 ? ` ${T.detto(con(st, 'a', t.a))}` : ''}. ${m > 0 ? `Te ne mancano <b>${soldi(m)}</b>: tocca le tue botteghe e vendi, o lo faccio io.` : 'Adesso ce la fai.'}`)}${m <= 0 ? `<button class="btn big" id="ok" data-x="paga">Paga ${soldi(t.n)}</button>` : p ? '<button class="btn big" id="ok" data-x="trova">Trova i soldi per me</button>' : ''}${m > 0 ? `<button class="btn ${p ? 'alt' : 'big vieta'}" id="falli">Tieni premuto: sono al verde</button>` : ''}`];
  },
  dove: (st, t) => {
    const k = scelta !== null && t.l.includes(scelta) ? scelta : scelta = t.l.find(x => cosa(tav(st)[x]) && st.di[tav(st)[x]] === undefined) ?? t.l[0], id = attoDi(st, tav(st)[k]), c = cosa(id), O = POI[t.poi];
    return [c ? atto(st, id) : `<div class="pa-carta"><i>${figura(st, id)}</i><p><b>${POSTI[id].n}</b></p></div>`, `${spiega(`${O.dice}: tocca le frecce o il tabellone.`)}<div class="pa-frecce"><button class="btn alt" data-f="-1" aria-label="Prima">◀</button><button class="btn big" id="ok" data-dove="${k}">${O.tasto}</button><button class="btn alt" data-f="1" aria-label="Dopo">▶</button></div>${t.no ? pillola('Niente, grazie', 'no') : ''}`];
  },
  bus: (st, t) => [`${dadi(st)}${frasi(st, 2)}`, t.l.map((x, i) => { const id = typeof x === 'number' && tav(st)[(st.pos[t.p] + x) % tav(st).length]; return `<button class="btn ${i ? 'alt' : 'big'}" ${i ? '' : 'id="ok"'} data-b="${i}">${id ? `${x} passi: ${nomeB2(id)}` : x === 'biglietto' ? 'Prendi un biglietto 🎫' : 'Vai alla prossima carta'}</button>`; }).join('')],
  regalo: () => [`<div class="pa-carta"><i>${T.paeseFig('festa', '🎂')}</i><p>Buon compleanno! <b>Scegli il regalo.</b></p></div>`, '<button class="btn big" id="ok" data-x="soldi">100 €</button><button class="btn alt" data-x="big">Un biglietto 🎫</button>'],
  quota: (st, t) => [`<div class="pa-borsa">${SOCIETA.map((s, c) => { const l = quoteLibere(st, c).length, h = [0, 1, 2, 3, 4].filter(k => st.di[`q${c}${k}`] === t.p).length; return `<button data-q="${c}" ${l && st.soldi[t.p] >= s.p ? '' : 'disabled'}><i>${T.paeseFig('q' + c, s.i)}</i><b>${soldi(s.p)}</b><small>${l ? h ? `ne hai ${h}` : `${l} libere` : 'finite'}</small></button>`; }).join('')}</div>`, `${spiega('Compra <b>una quota</b>: tocca una società. Più ne hai della stessa, più rende.')}<button class="btn big" id="ok" data-x="no">Niente: una va all'asta</button>`],
  dopo: (st, t) => { let p = t.p; do { p = (p + 1) % st.m.length; } while (!vivo(st, p)); return [`${dadi(st)}${frasi(st)}`, `<button class="btn big" id="ok" data-x="fine">Fine turno: tocca ${T.detto(con(st, 'a', p)).replace(/<\/?b>/g, '')}</button>`]; },
  asta: (st, t, io, tua, j) => {
    const c = cosa(t.id), l = inGara(st), sopra = `<div class="pa-asta" style="--c:var(--${tinta(c)})"><h4><i>${figura(st, t.id)}</i>${c.n}</h4><p>vale ${soldi(prezzo(st, t.id))}</p><b>${t.b ? soldi(t.b) : 'Chi offre?'}</b><p>${t.da >= 0 ? `${T.pedina(t.da)} ${nome(st, t.da)}` : 'Si parte da 10 €'}</p></div>`;
    if (j === null) return [sopra, `${spiega(`Tocca <b>il nome</b> di chi rilancia, qui sopra. Di quanto?`)}<div class="pa-passi">${[10, 50, 100].map(n => `<button class="btn alt" data-piu="${n}" aria-pressed="${n === piu}">+${n}</button>`).join('')}</div><button class="btn big" id="ok" data-x="chiudi">${t.da >= 0 ? `Aggiudicata: ${T.pedina(t.da)} ${nome(st, t.da)}` : 'Nessuno la vuole'}</button>`];
    if (io === t.da) return [sopra, spiega('L\'offerta più alta è <b>la tua</b>.')];
    if (!l.includes(io)) return [sopra, spiega(!vivo(st, io) ? 'Sei fuori: guarda come va.' : t.passo.includes(io) ? 'Hai passato.' : 'Non hai abbastanza soldi per rilanciare.')];
    const o = n => t.b + n, tasto = (n, k) => `<button class="btn ${k ? 'alt' : 'big'}" ${k ? '' : 'id="ok"'} data-o="${o(n)}" ${st.soldi[io] >= o(n) ? '' : 'disabled'}>${k ? soldi(o(n)) : `Offri ${soldi(o(n))}`}</button>`;
    return [sopra, `${tasto(Math.min(10, st.soldi[io] - t.b))}<div class="pa-passi">${tasto(50, 1)}${tasto(100, 1)}<button class="btn alt" data-passo>Passo</button></div>`];
  }
};
let piu = 10;
const nomeB2 = id => bassa((cosa(id) || POSTI[id]).n);
const COSA = { tira: '', compra: 'la compra?', carta: 'legge la carta', paga: 'cerca i soldi', dove: 'sceglie dove', bus: 'sceglie quanti passi', regalo: 'sceglie il regalo', quota: 'compra una quota?', dopo: '' };

g.scena = (st, j, capo) => {
  if (st.fase === 'squadre') return T.scena.squadre.scena(st, PEDINE.map(([, n, c], q) => ({ nome: `${T.pedina(q)} ${n.slice(3)}`, c })), capo, 'Si gioca', '<p class="nota">Ogni squadra ha una pedina e una cassa sola</p>');
  const t = st.ora, io = mia(st, j), tua = !!t && (t.p === undefined || t.p === io), giri = DURATA[st.cfg.dura].giri, squadra = st.m[io].length > 1;
  if (st.finita) {
    const [v] = st.classe[0];
    return [`<div class="who corto"><p class="lead">${st.fuori.length === st.m.length - 1 ? 'Mezzo paese è' : 'Ha più di tutti'}</p><p class="n">${T.pedina(v)} ${nome(st, v)}</p>${st.m[v].length > 1 ? `<p>${T.elenco(st.m[v].map(x => T.esc(st.nomi[x])))}</p>` : ''}</div>
      <ul class="res pa-fine">${st.classe.map(([p, n], k) => `<li class="${k ? '' : 'y'}"><span>${T.pedina(p)} ${nome(st, p)}</span><b>${vivo(st, p) ? soldi(n) : 'al verde'}</b></li>`).join('')}</ul><div data-vivo>${tabellone(st, io, `<div class="pa-dice"><p>Tocca il tabellone per vedere di chi è</p></div>`)}</div>`, T.fineTasti(capo), monta];
  }
  // il telefono solo: l'altro dice sì o no prima di andare avanti
  if (j === null && st.scambi.length) { const s = st.scambi[0]; return [`${T.tavolo.turno(true, `${nome(st, s.a)}, accetti?`)}${offerta(st, s, -1)}`, '<button class="btn big" id="ok" data-r="a">Accetto</button><button class="btn alt" data-r="n">No, grazie</button>', (el, manda) => { invia = manda; el.querySelector('.stage').classList.add('alto'); el.querySelector('.actions').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) manda([b.dataset.r, s.id]); }); }]; }
  const [mezzo, basso] = SCENE[t.f](st, t, io, tua, j), chi = t.p !== undefined && (tua && j !== null ? squadra ? 'Tocca a voi!' : 'Tocca a te!' : `Tocca ${T.detto(con(st, 'a', t.p)).replace(/<\/?b>/g, '')}`);
  const sopra = t.f === 'asta' ? T.tavolo.turno(true, 'All\'asta!', st.fine ? '<span data-fine></span>' : '') : T.tavolo.turno(tua && j !== null, chi, !tua && COSA[t.f] || (squadra && tua && t.f === 'tira' && !t.bis ? `tira ${T.esc(st.nomi[st.tocca])}` : giri ? `Giro ${st.giro} di ${giri}` : `Giro ${st.giro}`));
  const mie = suoi(st, io), l = j === null ? [] : st.scambi.filter(s => s.a === io || s.da === io);
  const prop = l.map(s => `<button class="pa-prop${s.a === io ? ' si' : ''}" data-prop="${s.id}">🤝 ${s.a === io ? `<b>${nome(st, s.da)}</b> ti propone uno scambio` : `Hai proposto uno scambio ${T.detto(con(st, 'a', s.a))}`}</button>`).join('');
  const puoi = vivo(st, io) && t.f !== 'asta' && vivi(st).some(p => suoi(st, p).length);
  return [`${sopra}<div class="pa-vivo" data-vivo>${prop}${modo(st).malloppo || st.monte ? `<p class="pa-parco">${modo(st).malloppo || '🌳 Al parco ci sono'} <b>${soldi(st.monte)}</b></p>` : ''}${tabellone(st, io, mezzo)}${gente(st, j === null ? -1 : io, j === null && t.f === 'asta' && inGara(st).filter(p => st.soldi[p] >= t.b + piu))}${modo(st).sotto ? modo(st).sotto(st, io, j) : ''}${mie.length ? `<p class="fase giorno">${j === null ? `Le botteghe ${T.detto(con(st, 'di', io))}` : 'Le tue botteghe'}</p>${cartine(st, mie, null, id => noCasa(st, io, id) ? '' : 'su')}` : ''}</div>`,
    `${tua || t.f === 'asta' ? basso : vivo(st, io) ? '' : spiega('Siete <b>fuori</b>: da qui si guarda.'.replace('Siete', squadra ? 'Siete' : 'Sei'))}${puoi && (!tua || ['dopo', 'paga'].includes(t.f)) ? '<button class="btn alt" id="scambia">Proponi uno scambio</button>' : ''}${modo(st).tasti ? modo(st).tasti(st, t, io, j) : ''}`, monta];
};
// i tocchi: tutti qui, sullo stato di adesso
const monta = (el, manda) => {
  invia = manda; el.querySelector('.stage').classList.add('alto');
  const clic = e => {
    const { st, j } = T.scena.vista(), b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = b.dataset, t = st.ora;
    if (d.k !== undefined) { const id = attoDi(st, tav(st)[+d.k]); if (t && t.f === 'dove' && t.l.includes(+d.k) && (j === null || mia(st, j) === t.p)) { scelta = +d.k; ridisegna(el); } else if (cosa(id) && !(modo(st).mai && modo(st).mai(id))) guarda(id); else { const x = posto(st, id); T.avviso(`<b>${x.n}</b>${x.d ? `: ${x.d}` : ''}`); } }
    else if (d.mo) modo(st).clic(d.mo, d, st, j);
    else if (d.id) guarda(d.id); else if (d.chi) chiE(+d.chi); else if (d.prop) vedi(+d.prop); else if (b.id === 'scambia') conChi(st); else if (b.id === 'big') conBiglietto();
    else if (d.f) { const l = t.l, i = l.indexOf(scelta); scelta = l[(i + +d.f + l.length) % l.length]; ridisegna(el); }
    else if (d.piu) { piu = +d.piu; el.querySelectorAll('[data-piu]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.piu === piu)); el.querySelectorAll('[data-offre]').forEach(x => { x.disabled = !inGara(st).includes(+x.dataset.offre) || st.soldi[+x.dataset.offre] < t.b + piu; }); }
    else {
      const x = d.dove ? ['d', +d.dove] : d.b ? ['b', +d.b] : d.q ? ['q', +d.q] : d.o ? ['o', 0, +d.o] : d.offre ? ['o', +d.offre, t.b + piu] : 'passo' in d ? ['p', 0] : d.z ? JSON.parse(d.z) : null;
      if (!x) return;
      if (d.dove) scelta = null;
      if (j !== null) { b.disabled = true; b.dataset.fermo = 1; }
      manda(x);
    }
  };
  el.querySelectorAll('.stage,.actions').forEach(x => x.addEventListener('click', clic));
  const f = el.querySelector('#falli'); if (f) T.hold(f, () => manda('fallisco'));
};
// dove andare lo si sta scegliendo solo su questo telefono: si rifà il pezzo in mezzo, qui
const ridisegna = el => {
  const { st } = T.scena.vista();
  T.tone(520, .04);
  el.querySelector('.pa-centro').innerHTML = SCENE.dove(st, st.ora)[0]; el.querySelector('#ok').dataset.dove = scelta;
  segnala(el, st);
};
const segnala = (el, st) => { el.querySelectorAll('.pa-c.qui').forEach(x => x.classList.remove('qui')); if (st.ora && st.ora.f === 'dove' && scelta !== null) { const x = el.querySelector(`.pa-c[data-k="${scelta}"]`); if (x) x.classList.add('qui'); } };
// chi ha più o meno soldi di prima, e le caselle che hanno cambiato padrone, fanno un salto: chi guarda bene si accorge anche degli imbrogli
let eranoSoldi = null;
const lampeggia = (el, st) => {
  if (!st.soldi) return;
  const e = eranoSoldi; eranoSoldi = { r: st.r, s: [...(st.soldi || [])], di: { ...st.di }, case: { ...st.case } };
  if (!e || e.r !== st.r) return;
  st.soldi.forEach((n, p) => { const x = n !== e.s[p] && el.querySelector(`.pa-gente [data-chi="${p}"] b`); if (x) x.classList.add(n > e.s[p] ? 'su' : 'giu'); });
  tav(st).forEach((id, k) => { const a = attoDi(st, id), x = (st.di[a] !== e.di[a] || st.case[a] !== e.case[a]) && el.querySelector(`.pa-c[data-k="${k}"]`); if (x) x.classList.add('cambia'); });
};
// i dadi che rotolano, poi la pedina che cammina; il resto (la carta, i tasti) arriva dopo
let visto = '', giro = null;
g.effetto = (el, st, j) => {
  rifai(st); segnala(el, st); lampeggia(el, st); if (st.ora && modo(st).avvisa) modo(st).avvisa(st);
  const q = `${st.r}.${st.q}`, nuovo = visto && visto !== q; visto = q; clearTimeout(giro); el.style.setProperty('--att', '0s');
  if (!nuovo || piano.matches || !st.mosse || !st.mosse.length) return;
  const L = tav(st).length, passi = [], inizio = {};
  st.mosse.forEach(([p, da, n, a]) => { inizio[p] ??= da; if (n) for (let k = 1; k <= Math.abs(n); k++) passi.push([p, (da + Math.sign(n) * k + L) % L]); else passi.push([p, a]); });
  const ped = p => el.querySelector(`.pa-p[data-p="${p}"]`), metti = (p, k) => { const x = ped(p); if (x) { const [r, c] = griglia(k, L); x.style.gridRow = r; x.style.gridColumn = c; } };
  const passo = Math.min(130, 2200 / passi.length), dd = el.querySelector('.pa-dadi'), prima = 420;
  Object.entries(inizio).forEach(([p, k]) => metti(p, k));
  el.style.setProperty('--att', `${(prima + passi.length * passo) / 1000}s`);
  if (dd) { dd.classList.add('rolling'); setTimeout(() => dd.classList.remove('rolling'), prima); }
  let i = 0;
  const vai = () => { if (i >= passi.length || !el.isConnected) return; metti(...passi[i++]); T.tone(520 + (i % 2) * 90, .03, 'sine', .06); giro = setTimeout(vai, passo); };
  giro = setTimeout(vai, prima);
};
Object.defineProperty(g, 'rules', { get: () => {
  // chi è entrato nella stanza di un altro legge le regole di quella partita, non le sue
  const V = T.scena.vista(), e = V && V.g === g ? V.st.cfg : { ...ESP.leggi(), modo: TAVOLO.ora() }, M = MODI[e.modo] || {}, v = (c, t) => `<li style="--c:var(--${c})"><i></i>${t}</li>`;
  if (M.soloSue) return M.regole;
  return `${M.regole || ''}<ol><li>Tiri i dadi e la pedina va avanti. Bottega <b>libera</b>? La compri, o va <b>all'asta</b>.</li><li>È di un altro? Gli paghi <b>l'affitto</b>.</li><li>Quando hai <b>tutto un colore</b> costruisci le case: l'affitto sale tantissimo.</li><li>Ogni volta che passi dal <b>Via</b> prendi 200 €.</li><li>Case, ipoteche e <b>scambi</b> si fanno quando vuoi, anche se non tocca a te: tocca le tue botteghe.</li></ol>
    <ul class="pa-colori">${v('lemon', 'Tue')}${v('coral', 'Di altri: si paga')}${v('ink', 'Libere')}${v('mut', 'Ipotecate: non si paga')}</ul>
    <p>Finiti i soldi vendi o ipotechi. Se non basta sei <b>al verde</b>. Coi giri contati vince chi ha di più: soldi, botteghe e case.</p><p>Con <b>due dadi uguali</b> tiri ancora. Al terzo doppio di fila vai <b>in gattabuia</b>: esci con un doppio, con 50 € o con la carta giusta.</p>
    ${e.casa ? '<h4>Regole di casa</h4><p>Tasse e multe finiscono <b>al parco</b>: chi ci si ferma prende tutto. Chi si ferma giusto sul Via prende <b>400 €</b>.</p>' : ''}
    ${e.turbo && !e.grande ? '<h4>Dado turbo</h4><p>Dopo il primo giro tiri un dado in più. <b>1, 2, 3</b>: altri passi. <b>👃</b>: vai anche alla prossima bottega libera. <b>🚌</b>: scegli quale dado usare. <b>Tre uguali</b>: vai dove vuoi.</p>' : ''}
    ${e.borsa ? '<h4>La borsa</h4><p>È al posto del parco. Chi arriva compra una quota. Ogni volta che uno arriva, <b>tutti</b> incassano dalle loro quote. Tante della stessa società rendono molto di più.</p>' : ''}
    ${e.grande ? '<h4>Paese grande</h4><p>Un colore in cui te ne manca <b>una sola</b> basta per costruire. Dopo i palazzi ci sono i <b>grattacieli</b>. I mezzi hanno il <b>deposito</b>: affitto doppio.</p><p>Il dado in più: <b>1, 2, 3</b> altri passi, <b>👃</b> la prossima libera, <b>🚌</b> un biglietto. Il <b>biglietto</b> si usa al posto dei dadi: scendi dove vuoi sullo stesso lato.</p>' : ''}`;
} });
// Quello che serve ai modi. Un modo (MODI.nome) può dare: giro, carte { posta, sorpresa }, posti { id: { n, i, d } }, prezzi, scala, casa(id) (quanto costa),
// base (i soldi all'inizio), mai(id) (non si compra); inizia(st, n, v); i soldi: malloppo, costo, versa, gratis, vende, nonVendi, nonIpoteca,
// pagato; le caselle: arriva → true se ci pensa lui, casaMia, affitta → true, affitto, atto, rende, mosso, dentro; il turno: fermati (il turno si passa col tasto), tira →
// undefined se fa il motore, passi, sempreDoppi, poi, pigro, vinto, finito, conto, perde, eredita, usa; quello che si vede: privato, sotto, tasti, chi,
// clic, scenaTira, aspetta, avvisa, pedina, baratto { i, nome, quanti, sposta }, regole, soloSue
T.paese = { g, figCarta, MODI, modo, FA, RISP, PIGRO, SCENE, COSA, POI, ESEGUI, cosa, tav, attoDi, casellaDi, inVendita, suoi, liv, vivo, vivi, tutto, delGruppo, quantiNe, conCase, prossimo, cE, affitto, prezzo, costo, spende, valore, vendi,
  muovi, finoA, prende, presto, sospendi, assegna, libere, inGattabuia, fuoriDiQui, cassa, mazzo, carte, carta, dico, io, con, chiama, nomeB, soldi, nome, mia, frasi, dadi, spiega, pillola, atto, cartine, posto, foglio, rifai, invia: x => invia(x) };
// il Paese di imbroglioni: tra due accuse, o tra un'accusa e il tiro che la fa scadere, vale chi ha toccato prima (scena.js)
g.gara = (st, j, x) => st.accuse && (x === 'tira' || Array.isArray(x) && x[0] === 'u' && x[1] === 'j') ? st.nomi.flatMap((_, k) => { const p = mia(st, k); return k !== j && p >= 0 && vivo(st, p) && st.accuse[p] !== st.tn ? [k] : []; }) : [];
T.scena.gioco(g);
}
