{
// «Mezzo paese è mio» (0.42.0): il tabellone coi terreni e gli affitti, da 2 a 16. In gioco ci sono al massimo otto pedine
// (p): in tanti si gioca a squadre (st.m, i posti di ognuna) e chiunque della squadra può toccare. Niente di segreto.
// Come gira: st.ora è quello che si aspetta (tira, compra, asta, carta, paga, dove, bus, quota, regalo, dopo), st.coda quello
// che viene dopo; avanti() va avanti finché non c'è da aspettare qualcuno. Case, ipoteche e scambi si fanno sempre, anche
// quando non tocca a te, e non fermano chi gioca ('resta').
const { GRUPPI, BOTTEGHE, ALTRE, GIRO, GRANDE, SORPRESE, LETTERE, SOCIETA, ESPANSIONI, PEDINE, POSTI } = T.data.paese;
const g = {
  id: 'paese', min: 2, max: 16, name: 'Mezzo paese è mio', color: 'mint', meta: 'Da 2 a 16 · compra, costruisci, incassa',
  icon: T.icon('<path d="M10 46L33 26l23 20v42H10z"/><path d="M52 34L70 14l20 20v54H62V44z" opacity=".6"/><path d="M27 88V66h12v22z" fill="var(--c)" style="fill:var(--c)"/><path d="M19 50h10v9H19zM38 50h10v9H38zM70 42h11v9H70zM70 60h11v9H70z" fill="var(--c)" style="fill:var(--c)"/>'),
  cosa: 'comprano, costruiscono e scambiano dal loro'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['🛵', 'Classico', 'compri, costruisci, incassi', []], ['🏠', 'Come a casa', 'le tasse vanno al parco: chi ci arriva prende tutto', ['casa']], ['🚀', 'Veloce', 'un dado in più, e scegli dove andare', ['casa', 'turbo']], ['🏙️', 'Alla grande', 'tabellone gigante, grattacieli e aste', ['grande', 'turbo']]],
  liv: { casa: 1, turbo: 1, borsa: 2, grande: 3 }, img: k => `<em>${{casa:'🏠',turbo:'🚀',borsa:'📈',grande:'🏙️'}[k]}</em>`
});
g.auto = { dura: [[0, 2], [5, 1]], sq: [[0, 1], [9, 2], [13, 3]] };
g.righe = c => ESP.riga() + T.segAuto('Quanto dura?', 'dura', [[1, 'Poco'], [2, 'Il giusto'], [0, 'Fino all\'ultimo']], c.dura) + T.segAuto('Squadre', 'sq', [[1, 'Ognuno per sé'], [2, 'A coppie'], [3, 'In tre']], c.sq);
g.leggi = () => ({ ...ESP.leggi(), tel: T.on('tel'), dura: +T.segv('dura'), sq: +T.segv('sq') });
// quanto dura: i giri, quante botteghe si danno all'inizio, se il palazzo arriva dopo tre case (è la partita corta della scatola)
const DURATA = { 0: { giri: 0, date: 0, tre: false }, 1: { giri: 12, date: 3, tre: true }, 2: { giri: 20, date: 2, tre: false } };
const ASTA = 9000;   // i ms per rilanciare
const LIMITI = { case: 32, palazzi: 12, grattacieli: 8 };

// ---- cosa c'è sul tabellone
const cosa = id => BOTTEGHE[id] || ALTRE[id] || (/^q[0-5][0-4]$/.test(id) ? SOCIETA[+id[1]] : null);
const tav = st => st.cfg.grande ? GRANDE : GIRO;
const delGruppo = (st, gr) => tav(st).filter(id => cosa(id) && cosa(id).g === gr);
const suoi = (st, p) => Object.keys(st.di).filter(id => st.di[id] === p);
const liv = (st, id) => st.case[id] || 0;
const vivo = (st, p) => !st.fuori.includes(p), vivi = st => st.m.map((_, p) => p).filter(p => vivo(st, p));
const quantiNe = (st, p, gr) => delGruppo(st, gr).filter(id => st.di[id] === p).length;
const tutto = (st, p, gr) => quantiNe(st, p, gr) === delGruppo(st, gr).length;
// per costruire serve tutto il colore; nel Paese grande può mancarne una
const abbastanza = (st, p, gr) => tutto(st, p, gr) || !!st.cfg.grande && quantiNe(st, p, gr) === delGruppo(st, gr).length - 1;
const scala = st => [0, 1, 2, 3, ...(DURATA[st.cfg.dura].tre ? [] : [4]), 5, 6];
const gradino = (st, id) => scala(st).indexOf(liv(st, id));
const costoCasa = id => cosa(id).t === 'mezzo' ? 100 : GRUPPI[cosa(id).g][2];
// quante case ci sono in giro: finite quelle, non si costruisce
const conta = st => { const l = Object.entries(st.case).filter(([id, n]) => n && BOTTEGHE[id]).map(x => x[1]); return { case: l.reduce((s, n) => s + (n < 5 ? n : 0), 0), palazzi: l.filter(n => n === 5).length, grattacieli: l.filter(n => n === 6).length }; };
const cE = (st, n) => { const c = conta(st); return n === 5 ? c.palazzi < LIMITI.palazzi : n === 6 ? c.grattacieli < LIMITI.grattacieli : c.case < LIMITI.case; };

// quanto si paga fermandosi lì. tiro: la somma dei dadi; molt: il doppio delle carte; dieci: la carta della bolletta
const affitto = (st, id, { tiro = 7, molt = 1, dieci } = {}) => {
  const c = cosa(id), p = st.di[id], n = liv(st, id);
  if (c.t === 'bottega') return n ? c.aff[n] : c.aff[0] * (tutto(st, p, c.g) ? st.cfg.grande ? 3 : 2 : abbastanza(st, p, c.g) ? 2 : 1);
  const q = quantiNe(st, p, c.g);
  if (c.t === 'mezzo') return 25 * 2 ** (q - 1) * (n ? 2 : 1) * molt;
  return Math.max([4, 10, 20][q - 1], dieci ? 10 : 0) * tiro;
};

// ---- costruire, vendere, ipotecare: ognuna dice perché no (testo) o niente se si può
const prossimo = (st, id) => cosa(id).t === 'mezzo' ? liv(st, id) ? null : 1 : scala(st)[gradino(st, id) + 1] ?? null;
const noCasa = (st, p, id) => {
  const c = cosa(id), n = prossimo(st, id);
  if (st.di[id] !== p || c.t === 'quota' || c.t === 'bolletta' || c.t === 'mezzo' && !st.cfg.grande) return 'Qui non si costruisce.';
  if (st.ip[id]) return 'È ipotecata.';
  if (n === null || n === 6 && !st.cfg.grande) return 'È già al massimo.';
  if (c.t === 'bottega') {
    const l = delGruppo(st, c.g).filter(x => st.di[x] === p);
    if (!abbastanza(st, p, c.g)) return `Per costruire ti servono tutte quelle di <b>${GRUPPI[c.g][0]}</b>${st.cfg.grande ? ' (può mancarne una)' : ''}.`;
    if (l.some(x => st.ip[x])) return 'Prima riscatta quelle ipotecate dello stesso colore.';
    if (l.some(x => gradino(st, x) < gradino(st, id))) return 'Prima fai crescere le altre dello stesso colore: si va <b>pari</b>.';
    if (n === 6 && !tutto(st, p, c.g)) return 'Per il grattacielo serve <b>tutto</b> il colore.';
    if (!cE(st, n)) return n === 5 ? 'I palazzi sono finiti.' : n === 6 ? 'I grattacieli sono finiti.' : 'Le case sono finite: aspetta che qualcuno ne venda.';
  }
  return st.soldi[p] < costoCasa(id) ? 'Non hai abbastanza soldi.' : '';
};
const noVendi = (st, p, id) => {
  const c = cosa(id);
  if (st.di[id] !== p || !liv(st, id)) return 'Qui non ci sono case.';
  return c.t === 'bottega' && delGruppo(st, c.g).some(x => st.di[x] === p && gradino(st, x) > gradino(st, id)) ? 'Prima vendi dalle altre dello stesso colore: si va <b>pari</b>.' : '';
};
const conCase = (st, id) => { const c = cosa(id); return c.t === 'bottega' ? delGruppo(st, c.g).some(x => st.di[x] === st.di[id] && liv(st, x)) : !!liv(st, id); };
const noIpoteca = (st, p, id) => st.di[id] !== p ? 'Non è tua.' : st.ip[id] ? 'È già ipotecata.' : conCase(st, id) ? 'Prima vendi le case di quel colore.' : '';
const metà = id => cosa(id).p / 2, riscatto = id => Math.ceil(metà(id) * 1.1), interesse = id => Math.ceil(metà(id) / 10);
// un palazzo venduto torna quattro case (un grattacielo un palazzo): se non ci sono si scende finché bastano
const scendi = (st, id) => {
  const s = scala(st); let k = gradino(st, id), n = 0;
  if (cosa(id).t === 'mezzo') { delete st.case[id]; return 1; }
  delete st.case[id]; const c = conta(st);
  do { k--; n++; } while (s[k] && (s[k] === 5 ? c.palazzi >= LIMITI.palazzi : c.case + s[k] > LIMITI.case));
  if (s[k]) st.case[id] = s[k];
  return n;
};
const valeCase = (st, id) => cosa(id).t === 'bottega' ? gradino(st, id) * costoCasa(id) : liv(st, id) * 100;
const patrimonio = (st, p) => st.soldi[p] + suoi(st, p).reduce((s, id) => s + (st.ip[id] ? metà(id) : cosa(id).p) + valeCase(st, id), 0);
// quanto può mettere insieme vendendo e ipotecando tutto
const inTutto = (st, p) => st.soldi[p] + suoi(st, p).reduce((s, id) => s + (st.ip[id] ? 0 : metà(id)) + valeCase(st, id) / 2, 0);
const vendi = (st, p, id) => { st.soldi[p] += scendi(st, id) * costoCasa(id) / 2; };
const ipoteca = (st, p, id) => { st.ip[id] = 1; st.soldi[p] += metà(id); };
// i soldi li trova l'app: prima si ipoteca quello che serve meno, poi si vendono le case
const raccogli = (st, p, n) => {
  for (let k = 0; k < 300 && st.soldi[p] < n; k++) {
    const l = suoi(st, p), i = l.filter(id => !noIpoteca(st, p, id)).sort((a, b) => abbastanza(st, p, cosa(a).g) - abbastanza(st, p, cosa(b).g) || cosa(a).p - cosa(b).p)[0];
    if (i) { ipoteca(st, p, i); continue; }
    const v = l.filter(id => liv(st, id) && !noVendi(st, p, id)).sort((a, b) => costoCasa(a) - costoCasa(b))[0];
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
const cassa = st => st.cfg.casa ? -2 : -1;
const muovi = (st, p, passi, a) => {
  const L = tav(st).length, da = st.pos[p], b = a !== undefined ? a : (da + passi + L) % L;
  st.mosse.push(a !== undefined ? [p, da, 0, b] : [p, da, passi]);
  st.pos[p] = b;
  if (a === undefined && passi > 0 && da + passi >= L) {
    const n = b === 0 && st.cfg.casa ? 400 : 200;
    prende(st, p, n); st.girato[p] = true; dico(st, `${io(st, p)} ${b === 0 ? 'si ferma sul' : 'passa dal'} Via: *+${soldi(n)}*`);
  }
};
const finoA = (st, p, prova) => { const t = tav(st), L = t.length; for (let k = 1; k <= L; k++) if (prova(t[(st.pos[p] + k) % L], (st.pos[p] + k) % L)) return k; return 0; };
const inGattabuia = (st, p) => {
  muovi(st, p, 0, tav(st).indexOf('dentro')); st.dentro[p] = 1; st.ancora = false; st.suono = 'no';
  st.coda = st.coda.filter(t => !['fiuto', 'busgrande'].includes(t.f));
  dico(st, `${io(st, p)} finisce *in gattabuia*`);
};
// la prossima carta del mazzo; quella «esci gratis» sta a chi l'ha pescata, poi torna
const mazzo = (st, q) => T.shuffle([...(q === 'posta' ? LETTERE : SORPRESE).map((_, k) => k), ...(st.cfg.borsa ? [16, 16, 16] : [])]).filter(k => !((q === 'posta' ? LETTERE : SORPRESE)[k] || [''])[0].startsWith('esci') || !st.esci.some(l => l.includes(q)));
const BORSA = ['vai parco', 'Il barista sa una cosa. Corri <b>alla borsa</b>!'];
const carta = (q, k) => k === 16 ? BORSA : (q === 'posta' ? LETTERE : SORPRESE)[k];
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
const libere = st => tav(st).filter(id => cosa(id) && st.di[id] === undefined);
const quoteLibere = (st, c) => [0, 1, 2, 3, 4].map(k => `q${c}${k}`).filter(id => st.di[id] === undefined);
const rende = (c, n) => SOCIETA[c].p / 10 * n * n;
const FA = {
  muovi: (st, t) => muovi(st, t.p, t.n),
  paga: (st, t) => {
    if (!vivo(st, t.p) || t.a >= 0 && !vivo(st, t.a)) return;
    if (st.soldi[t.p] < t.n) { st.ora = t; return; }
    st.soldi[t.p] -= t.n;
    if (t.a >= 0) prende(st, t.a, t.n); else if (t.a === -2) st.monte += t.n;
    dico(st, `${io(st, t.p)} paga *${soldi(t.n)}*${t.a >= 0 ? ` ${con(st, 'a', t.a)}` : t.a === -2 ? ' al parco' : ''}`);
  },
  arriva: (st, t) => {
    const p = t.p, id = tav(st)[st.pos[p]], c = cosa(id);
    if (c) {
      const q = st.di[id];
      if (q === undefined) return void presto(st, { f: 'compra', p, id });
      if (q === p) return dico(st, `${io(st, p)} è a casa sua: *${nomeB(id)}*`);
      if (st.ip[id]) return dico(st, `${io(st, p)}: *${nomeB(id)}* è ipotecata, non si paga`);
      const tiro = t.dieci ? 2 + T.rnd(6) + T.rnd(6) : t.tiro;
      dico(st, `${io(st, p)} si ferma ${con(st, 'da', q)}: *${nomeB(id)}*`);
      return void presto(st, { f: 'paga', p, n: affitto(st, id, { ...t, tiro }), a: q, id });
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
    if (id === 'asta') { if (libere(st).length) st.ora = { f: 'dove', p, l: libere(st).map(x => tav(st).indexOf(x)), poi: 'asta' }; else presto(st, { f: 'fiuto', p, peggio: true }); return; }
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
  for (let k = 0; k < 200 && !st.ora && !st.finita; k++) {
    const t = st.coda.shift();
    if (t) { FA[t.f](st, t); continue; }
    const p = st.turno;
    if (vivi(st).length < 2) { finisce(st); break; }
    if (!vivo(st, p)) { passa(st); continue; }
    if (st.ancora) { st.ancora = false; st.ora = { f: 'tira', p, bis: true }; } else if (st.cfg.tel) passa(st); else st.ora = { f: 'dopo', p };
  }
  if (st.ora) { st.fase = st.ora.f; if (st.ora.p === undefined) delete st.tocca; else st.tocca = siede(st, st.ora.p); }
  st.scambi = st.scambi.filter(s => !noScambio(st, s));
};
const passa = st => {
  let p = st.turno; const n = st.m.length;
  do { p = (p + 1) % n; if (p === st.inizio) st.giro++; } while (!vivo(st, p));
  if (DURATA[st.cfg.dura].giri && st.giro > DURATA[st.cfg.dura].giri) return finisce(st);
  st.turno = p; st.volte[p]++; st.doppi = 0; st.ancora = false; st.ora = { f: 'tira', p };
};
const finisce = st => {
  st.finita = true; st.ora = null; st.coda = []; st.fase = 'fine'; delete st.tocca; delete st.fine; st.suono = 'vince';
  st.classe = [...vivi(st).sort((a, b) => patrimonio(st, b) - patrimonio(st, a)), ...st.fuori.slice().reverse()].map(p => [p, vivo(st, p) ? patrimonio(st, p) : 0]);
};
// chi non può più pagare: tutto va a chi doveva incassare, o torna alla banca e va all'asta
const fallisce = (st, p, a) => {
  const l = suoi(st, p); l.forEach(id => { while (liv(st, id)) vendi(st, p, id); });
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
  st.soldi[t.da] -= t.b; assegna(st, t.da, t.id); st.suono = 'si';
  dico(st, `All'asta ${nomeB(t.id)} va ${con(st, 'a', t.da)} per *${soldi(t.b)}*`);
};

// ---- gli scambi: { da, a, dai: [id], vuoi: [id], soldi: + li mette chi propone, esci: + la carta la dà chi propone }
const noScambio = (st, s) => {
  const { da, a, dai, vuoi, soldi: x, esci } = s;
  if (da === a || !st.m[da] || !st.m[a] || !vivo(st, da) || !vivo(st, a)) return 'Con chi?';
  if (dai.some(id => st.di[id] !== da) || vuoi.some(id => st.di[id] !== a)) return 'Qualcosa non c\'è più.';
  if ([...dai, ...vuoi].some(id => cosa(id).t === 'bottega' && conCase(st, id))) return 'Prima si vendono le case di quel colore.';
  if (!dai.length && !vuoi.length && !esci) return 'Scegli cosa scambiare.';
  if (esci > 0 && !st.esci[da].length || esci < 0 && !st.esci[a].length) return 'La carta non c\'è più.';
  const tassa = l => l.reduce((t, id) => t + (st.ip[id] ? interesse(id) : 0), 0);
  if (st.soldi[da] < Math.max(0, x) + tassa(vuoi)) return `${T.esc(chiama(st, da))} non ha abbastanza soldi.`;
  if (st.soldi[a] < Math.max(0, -x) + tassa(dai)) return `${T.esc(chiama(st, a))} non ha abbastanza soldi.`;
  return '';
};
const scambia = (st, s) => {
  const { da, a, dai, vuoi, soldi: x, esci } = s, tassa = l => l.reduce((t, id) => t + (st.ip[id] ? interesse(id) : 0), 0);
  st.soldi[da] -= x + tassa(vuoi); st.soldi[a] += x - tassa(dai);
  dai.forEach(id => assegna(st, a, id)); vuoi.forEach(id => assegna(st, da, id));
  if (esci > 0) st.esci[a].push(st.esci[da].pop()); else if (esci < 0) st.esci[da].push(st.esci[a].pop());
  dico(st, `Affare fatto tra ${io(st, da)} e ${io(st, a)}`); st.suono = 'si';
};
const leggiScambio = (st, da, x) => {
  const [, a, dai, vuoi, n, esci] = x, ids = l => Array.isArray(l) && l.length <= 40 && l.every(id => typeof id === 'string' && cosa(id)) && new Set(l).size === l.length;
  if (!Number.isInteger(a) || !ids(dai) || !ids(vuoi) || !Number.isInteger(n) || Math.abs(n) > 99999 || ![-1, 0, 1].includes(esci)) return null;
  return { da, a, dai, vuoi, soldi: n, esci };
};
// quello che si fa sempre, anche quando non tocca a te
const LIBERE = {
  c: (st, p, x) => { if (!cosa(x[1]) || noCasa(st, p, x[1])) return; st.soldi[p] -= costoCasa(x[1]); st.case[x[1]] = prossimo(st, x[1]); const n = liv(st, x[1]); dico(st, `${io(st, p)} costruisce: *${nomeB(x[1])}*${cosa(x[1]).t === 'mezzo' ? ' ha un deposito' : n === 5 ? ', un palazzo!' : n === 6 ? ', un grattacielo!' : ` ha ${n === 1 ? 'una casa' : `${n} case`}`}`); return 'resta'; },
  v: (st, p, x) => { if (!cosa(x[1]) || noVendi(st, p, x[1])) return; vendi(st, p, x[1]); return 'resta'; },
  i: (st, p, x) => { if (!cosa(x[1]) || noIpoteca(st, p, x[1])) return; ipoteca(st, p, x[1]); return 'resta'; },
  r: (st, p, x) => { if (!cosa(x[1]) || st.di[x[1]] !== p || !st.ip[x[1]] || st.soldi[p] < riscatto(x[1])) return; st.soldi[p] -= riscatto(x[1]); delete st.ip[x[1]]; return 'resta'; },
  s: (st, p, x) => { const s = leggiScambio(st, p, x); if (!s || noScambio(st, s)) return; st.scambi = [...st.scambi.filter(y => y.da !== p), { ...s, id: ++st.conto }]; return 'resta'; },
  // si accetta (o no) quello che si vede: id è il numero della proposta
  a: (st, p, x, solo) => { const s = st.scambi.find(y => y.id === x[1]); if (!s || !solo && s.a !== p || noScambio(st, s)) return; st.scambi = st.scambi.filter(y => y !== s); scambia(st, s); return 'resta'; },
  n: (st, p, x, solo) => { const s = st.scambi.find(y => y.id === x[1]); if (!s || !solo && s.a !== p && s.da !== p) return; st.scambi = st.scambi.filter(y => y !== s); if (solo || s.a === p) dico(st, `${io(st, s.a)} dice *no* ${con(st, 'a', s.da)}`); return 'resta'; }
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
    const p = t.p, chiuso = st.dentro[p];
    if (x === 'cauzione') { if (!chiuso || st.soldi[p] < 50) return; st.soldi[p] -= 50; if (st.cfg.casa) st.monte += 50; fuoriDiQui(st, p); return true; }
    if (x === 'esci') { if (!chiuso || !st.esci[p].length) return; const q = st.esci[p].pop(); st.segreto[q].unshift((q === 'posta' ? LETTERE : SORPRESE).findIndex(c => c[0] === 'esci')); fuoriDiQui(st, p); return true; }
    if (Array.isArray(x) && x[0] === 'big') {
      const k = x[1], L = tav(st).length, lato = L / 4, da = st.pos[p], fino = (Math.floor(da / lato) + 1) * lato;
      if (chiuso || !st.big[p] || !Number.isInteger(k) || k <= 0 || da + k > fino) return;
      st.big[p]--; st.ora = null; dico(st, `${io(st, p)} usa un *biglietto*`); st.tiro = 7; st.coda.push({ f: 'muovi', p, n: k }, { f: 'arriva', p, tiro: 7 }); return true;
    }
    if (x !== 'tira') return;
    const d = [1 + T.rnd(6), 1 + T.rnd(6)], somma = d[0] + d[1], doppio = d[0] === d[1];
    st.dadi = d; st.tiro = somma; st.ora = null;
    if (chiuso) {
      if (doppio) { fuoriDiQui(st, p); st.coda.push({ f: 'muovi', p, n: somma }, { f: 'arriva', p, tiro: somma }); return true; }
      if (chiuso >= (DURATA[st.cfg.dura].tre ? 1 : 3)) { dico(st, `${io(st, p)}: niente doppio, si paga e si esce`); st.dentro[p] = 0; st.coda.push({ f: 'paga', p, n: 50, a: cassa(st) }, { f: 'muovi', p, n: somma }, { f: 'arriva', p, tiro: somma }); return true; }
      st.dentro[p]++; dico(st, `${io(st, p)}: niente doppio, resta in gattabuia`); return true;
    }
    const turbo = (st.cfg.turbo && st.girato[p] || st.cfg.grande) && 1 + T.rnd(6);
    if (turbo) d.push(turbo);
    if (doppio && turbo === d[0] && turbo < 4) { st.ancora = false; dico(st, `Tre ${turbo}! ${io(st, p)} va dove vuole`); st.ora = { f: 'dove', p, l: tav(st).map((_, k) => k).filter(k => k !== st.pos[p]), poi: 'vai' }; return true; }
    if (doppio && ++st.doppi === 3) { dico(st, `Terzo doppio di fila per ${io(st, p)}!`); inGattabuia(st, p); return true; }
    st.ancora = doppio;
    if (turbo === 6 && !st.cfg.grande) { st.ora = { f: 'bus', p, l: [...new Set([d[0], d[1], somma])] }; return true; }
    const n = somma + (turbo && turbo < 4 ? turbo : 0); st.tiro = n;
    st.coda.push({ f: 'muovi', p, n }, { f: 'arriva', p, tiro: n });
    if (turbo === 4 || turbo === 5) st.coda.push({ f: 'fiuto', p }); else if (turbo === 6) st.coda.push({ f: 'busgrande', p });
    return true;
  },
  compra: (st, t, x) => {
    const c = cosa(t.id);
    if (x === 'no') { st.ora = null; presto(st, { f: 'asta', id: t.id }); return true; }
    if (x !== 'si' || st.soldi[t.p] < c.p) return;
    st.ora = null; st.soldi[t.p] -= c.p; assegna(st, t.p, t.id); st.suono = 'si';
    dico(st, `${io(st, t.p)} compra *${nomeB(t.id)}*`); return true;
  },
  quota: (st, t, x) => {
    const c = Array.isArray(x) && x[0] === 'q' ? x[1] : null;
    if (x === 'no') { const l = SOCIETA.flatMap((_, k) => quoteLibere(st, k).slice(0, 1)); st.ora = null; presto(st, { f: 'asta', id: l[T.rnd(l.length)] }); return true; }
    if (!Number.isInteger(c) || !SOCIETA[c] || !quoteLibere(st, c).length || st.soldi[t.p] < SOCIETA[c].p) return;
    st.ora = null; st.soldi[t.p] -= SOCIETA[c].p; assegna(st, t.p, quoteLibere(st, c)[0]); st.suono = 'si';
    dico(st, `${io(st, t.p)} compra una quota: *${bassa(SOCIETA[c].n)}*`); return true;
  },
  carta: (st, t, x) => { if (x !== 'ok') return; const [k, a, b] = carta(t.q, t.c)[0].split(' '); st.ora = null; ESEGUI[k](st, t.p, a, b, t.q); return true; },
  paga: (st, t, x) => {
    if (x === 'trova') { if (inTutto(st, t.p) < t.n) return; raccogli(st, t.p, t.n); x = 'paga'; }
    if (x === 'paga') { if (st.soldi[t.p] < t.n) return; st.ora = null; presto(st, t); return true; }
    if (x !== 'fallisco' || st.soldi[t.p] >= t.n) return;
    st.ora = null; fallisce(st, t.p, t.a); return true;
  },
  dove: (st, t, x) => {
    const k = Array.isArray(x) && x[0] === 'd' ? x[1] : null; if (!t.l.includes(k)) return;
    const L = tav(st).length; st.ora = null;
    if (t.poi === 'asta') presto(st, { f: 'asta', id: tav(st)[k] }); else presto(st, { f: 'muovi', p: t.p, n: (k - st.pos[t.p] + L) % L }, { f: 'arriva', p: t.p, tiro: st.tiro });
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
// chi non risponde: il minimo per andare avanti
const PIGRO = {
  tira: () => 'tira', carta: () => 'ok', dopo: () => 'fine', regalo: () => 'soldi', quota: () => 'no',
  compra: (st, t) => st.soldi[t.p] >= cosa(t.id).p + 100 ? 'si' : 'no', dove: (st, t) => ['d', t.l[0]], bus: (st, t) => ['b', t.l.length - 1],
  paga: (st, t) => st.soldi[t.p] >= t.n ? 'paga' : inTutto(st, t.p) >= t.n ? 'trova' : 'fallisco'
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
  const n = st.m.length, v = x => Array.from({ length: n }, () => x), base = st.cfg.turbo || st.cfg.grande ? 2500 : 1500;
  Object.assign(st, { soldi: v(base), pos: v(0), dentro: v(0), girato: v(false), big: v(0), volte: v(0), esci: Array.from({ length: n }, () => []), di: {}, case: {}, ip: {}, fuori: [], monte: 0, giro: 1, doppi: 0, dadi: null, tiro: 7 });
  st.segreto = { posta: mazzo(st, 'posta'), sorpresa: mazzo(st, 'sorpresa'), big: st.cfg.grande ? T.shuffle(Array.from({ length: 16 }, (_, k) => k < 3)) : [] };
  const l = T.shuffle(tav(st).filter(cosa)), date = DURATA[st.cfg.dura].date;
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
g.prova = { cosa, tav, suoi, liv, vivi, affitto, noCasa, noVendi, noIpoteca, noScambio, patrimonio, inTutto, inGara, conta, riscatto, libere, quoteLibere, DURATA, LIMITI, PIGRO, FA, avanti, delGruppo, abbastanza, prossimo };

// ---- le schermate. Il tabellone gira in senso orario dal Via, in alto a sinistra; in mezzo c'è quello che succede adesso.
// Su ogni telefono il giallo è roba tua, il rosso è di altri (lì si paga)
const piano = matchMedia('(prefers-reduced-motion: reduce)');
const nome = (st, p) => T.esc(chiama(st, p));
const griglia = (k, L) => { const l = L / 4, x = k % l, n = l + 1, s = Math.floor(k / l); return [[1, 1 + x], [1 + x, n], [n, n - x], [n - x, 1]][s]; };
const dove = (k, L) => { const [r, c] = griglia(k, L); return `grid-row:${r};grid-column:${c}`; };
const faccia = p => `<i class="pa-f" style="--c:var(--${PEDINE[p][2]})">${PEDINE[p][0]}</i>`;
const tinta = c => c.t === 'bottega' ? GRUPPI[c.g][1] : c.t === 'mezzo' ? 'ink' : c.t === 'quota' ? 'mint' : 'lilac';
const casette = n => n ? `<u>${n < 5 ? '<b></b>'.repeat(n) : n === 5 ? '<b class="h"></b>' : '<b class="h"></b><b class="h"></b>'}</u>` : '';
const casella = (st, id, k, io, L) => {
  const c = cosa(id), q = st.di[id], lato = Math.floor(k / (L / 4));
  const stato = !c ? k % (L / 4) ? 'x' : 'ang' : q === undefined ? '' : st.ip[id] ? 'ip' : q === io ? 'mia' : 'sua';
  return `<button class="pa-c l${lato} ${stato}" data-k="${k}" style="${dove(k, L)}${c ? `;--c:var(--${tinta(c)})` : ''}" aria-label="${(c || POSTI[id]).n}">${c && c.t === 'bottega' ? '<s></s>' : ''}<i>${(c || POSTI[id]).i}</i>${casette(liv(st, id))}</button>`;
};
const tabellone = (st, io, centro) => {
  const t = tav(st), L = t.length, qui = {};
  return `<div class="pa-tab${L > 40 ? ' grande' : ''}" style="--n:${L / 4 + 1}">${t.map((id, k) => casella(st, id, k, io, L)).join('')}${st.pos.map((k, p) => { if (!vivo(st, p)) return ''; const n = st.pos.filter((x, q) => x === k && vivo(st, q)).length, i = qui[k] = (qui[k] ?? -1) + 1; return `<span class="pa-p${p === st.turno ? ' ora' : ''}${n > 1 ? ' tanti' : ''}" data-p="${p}" style="${dove(k, L)};--c:var(--${PEDINE[p][2]})${n > 1 ? `;--x:${i % 3 - Math.min(n - 1, 2) / 2};--y:${Math.floor(i / 3) - Math.floor((n - 1) / 3) / 2}` : ''}">${PEDINE[p][0]}</span>`; }).join('')}<div class="pa-centro">${centro}${st.mosse.length && !centro.includes('pa-dadi') ? `<div class="pa-tiro">${dadi(st)}</div>` : ''}</div></div>`;
};
// l'atto: quanto si paga, con la riga di adesso accesa
const atto = (st, id) => {
  const c = cosa(id), n = liv(st, id), p = st.di[id], tre = DURATA[st.cfg.dura].tre;
  let r, giu = '';
  if (c.t === 'bottega') {
    const molt = p === undefined || n ? 0 : tutto(st, p, c.g) ? 2 : abbastanza(st, p, c.g) ? 1 : 0;
    r = [['Affitto', c.aff[0], !n && !molt], ...(st.cfg.grande ? [['Tutte meno una', c.aff[0] * 2, molt === 1], ['Tutto il colore', c.aff[0] * 3, molt === 2]] : [['Tutto il colore', c.aff[0] * 2, molt === 2]]), ...[1, 2, 3, ...(tre ? [] : [4]), 5, ...(st.cfg.grande ? [6] : [])].map(k => [k === 5 ? 'Palazzo' : k === 6 ? 'Grattacielo' : k === 1 ? '1 casa' : `${k} case`, c.aff[k], n === k])];
    giu = `Una casa costa <b>${soldi(GRUPPI[c.g][2])}</b>`;
  } else if (c.t === 'mezzo') { const q = p === undefined ? 0 : quantiNe(st, p, 't'); r = [1, 2, 3, 4].map(k => [k === 1 ? 'Un mezzo' : `${k} mezzi`, 25 * 2 ** (k - 1) * (n ? 2 : 1), q === k]); giu = st.cfg.grande ? n ? 'Col <b>deposito</b> vale doppio' : 'Un deposito costa <b>100 €</b>: vale doppio' : ''; }
  else if (c.t === 'bolletta') { const q = p === undefined ? 0 : quantiNe(st, p, 'u'); r = [4, 10, ...(st.cfg.grande ? [20] : [])].map((k, i) => [i ? `${i + 1} bollette` : 'Una bolletta', `dadi × ${k}`, q === i + 1]); giu = 'Si paga secondo i <b>dadi</b>'; }
  else { const k = +id[1], q = p === undefined ? 0 : [0, 1, 2, 3, 4].filter(x => st.di[`q${k}${x}`] === p).length; r = [1, 2, 3, 4, 5].map(x => [x === 1 ? '1 quota' : `${x} quote`, rende(k, x), q === x]); giu = 'La banca paga ogni volta che uno arriva <b>alla borsa</b>'; }
  return `<div class="pa-atto" style="--c:var(--${tinta(c)})"><h4><i>${c.i}</i>${c.n}</h4><ul>${r.map(([a, b, si]) => `<li class="${si ? 'si' : ''}"><span>${a}</span><b>${typeof b === 'number' ? soldi(b) : b}</b></li>`).join('')}</ul>${giu ? `<p>${giu}</p>` : ''}</div>`;
};
// quanto rende adesso, sulla cartina
const adesso = (st, id) => { const c = cosa(id); return st.ip[id] ? '–' : c.t === 'bolletta' ? `×${[4, 10, 20][quantiNe(st, st.di[id], 'u') - 1]}` : c.t === 'quota' ? SOCIETA[+id[1]].p / 10 : affitto(st, id); };
const ORDINE = Object.keys(BOTTEGHE).concat(Object.keys(ALTRE)), ordina = l => l.slice().sort((a, b) => (ORDINE.indexOf(a) + 1 || 99) - (ORDINE.indexOf(b) + 1 || 99) || a.localeCompare(b));
const cartina = (st, id, attr = `data-id="${id}"`, classe = '') => { const c = cosa(id); return `<button class="pa-m ${st.ip[id] ? 'ip' : ''} ${classe}" ${attr} style="--c:var(--${tinta(c)})" aria-label="${c.n}"><i>${c.i}</i><b>${adesso(st, id)}</b>${casette(liv(st, id))}</button>`; };
const cartine = (st, l, attr, classe) => l.length ? `<div class="pa-mie">${ordina(l).map(id => cartina(st, id, attr ? attr(id) : undefined, classe ? classe(id) : '')).join('')}</div>` : '';
// offre: nell'asta con un telefono solo si tocca chi rilancia
const gente = (st, io, offre) => `<div class="pa-gente q${st.m.length > 6 ? 4 : st.m.length === 3 || st.m.length > 4 ? 3 : 2}">${st.m.map((_, p) => `<button ${offre ? `data-offre="${p}" ${offre.includes(p) ? '' : 'disabled'}` : `data-chi="${p}"`} class="${offre ? p === st.ora.da ? 'y' : '' : p === st.turno && !st.finita ? 'y' : ''}${vivo(st, p) ? '' : ' x'}${p === io ? ' io' : ''}">${faccia(p)}<span>${st.sq ? T.esc(PEDINE[p][1].slice(3)) : nome(st, p)}</span><b>${vivo(st, p) ? soldi(st.soldi[p]) : 'fuori'}</b></button>`).join('')}</div>`;
const frasi = (st, n = 3) => `<div class="pa-dice">${st.diario.slice(-n).map((s, k, l) => `<p class="${k === l.length - 1 ? 'ora' : ''}">${T.detto(s)}</p>`).join('')}</div>`;
const dadi = st => st.dadi ? `<div class="pa-dadi">${st.dadi.slice(0, 2).map(v => T.dado(v)).join('')}${st.dadi[2] ? `<span class="pa-turbo">${['', '1', '2', '3', '👃', '👃', '🚌'][st.dadi[2]]}</span>` : ''}</div>` : '';
const offerta = (st, s, io) => {
  const x = (l, n, e) => [...ordina(l).map(id => `<li style="--c:var(--${tinta(cosa(id))})"><i>${cosa(id).i}</i>${cosa(id).n}${st.ip[id] ? ' <small>ipotecata</small>' : ''}</li>`), ...(n > 0 ? [`<li><i>💶</i>${soldi(n)}</li>`] : []), ...(e ? ['<li><i>🗝️</i>Esci gratis di gattabuia</li>'] : [])].join('') || '<li>Niente</li>';
  return `<div class="pa-cambio"><div><b>${nome(st, s.da)} ${s.da === io ? 'dà' : 'ti dà'}</b><ul>${x(s.dai, s.soldi, s.esci > 0)}</ul></div><div><b>${s.da === io ? 'e riceve' : 'e vuole'}</b><ul>${x(s.vuoi, -s.soldi, s.esci < 0)}</ul></div></div>`;
};

// ---- i fogli: si aggiornano da soli quando cambia qualcosa (due case di fila senza chiuderlo). aperto: come si rifà
let invia = () => {}, aperto = null, scelta = null;
const foglio = (titolo, fn, clic) => {
  aperto = fn;
  const v = T.scena.vista();
  T.sheet(`<div class="pa-foglio">${fn(v.st, v.j)}</div>`, titolo, s => s.querySelector('.pa-foglio').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && !b.hasAttribute('data-close')) clic(b, T.scena.vista().st); }));
};
const rifai = st => { const f = document.querySelector('#sheet:not([hidden]) .pa-foglio'); if (f && aperto) f.innerHTML = aperto(st, T.scena.vista().j); };
// di chi è questo telefono: la sua pedina; col telefono solo, quella di turno
const mia = (st, j) => j === null ? (st.ora && st.ora.p) ?? st.turno : st.m.findIndex(l => l.includes(j));
const guarda = id => foglio('La bottega', (st, j) => {
  const c = cosa(id), io = mia(st, j), p = st.di[id], mio = p === io && !st.finita;
  const no = mio ? noCasa(st, io, id) : '', si = x => `<b>${x}</b>`;
  return `${atto(st, id)}<p class="pa-di">${p === undefined ? `Libera: costa ${si(soldi(c.p))}` : mio ? st.ip[id] ? 'È tua, ma è <b>ipotecata</b>: non rende' : 'È tua' : `È ${T.detto(con(st, 'di', p))}${st.ip[id] ? ', ipotecata: <b>non si paga</b>' : ''}`}</p>
    ${mio && (c.t === 'bottega' || c.t === 'mezzo' && st.cfg.grande) && no ? `<p class="nota">${no}</p>` : ''}<div class="pa-giu">${mio ? `${c.t === 'bottega' || c.t === 'mezzo' && st.cfg.grande ? no ? '' : `<button class="btn big" data-m="c">${c.t === 'mezzo' ? 'Deposito' : prossimo(st, id) === 5 ? 'Palazzo' : prossimo(st, id) === 6 ? 'Grattacielo' : 'Una casa in più'}: ${soldi(costoCasa(id))}</button>` : ''}
    ${liv(st, id) && !noVendi(st, io, id) ? `<button class="btn alt" data-m="v">Vendi ${liv(st, id) > 4 ? 'il palazzo' : c.t === 'mezzo' ? 'il deposito' : 'una casa'}: +${soldi(costoCasa(id) / 2)}</button>` : ''}
    ${st.ip[id] ? `<button class="btn big" data-m="r" ${st.soldi[io] < riscatto(id) ? 'disabled' : ''}>Riscatta: ${soldi(riscatto(id))}</button>` : noIpoteca(st, io, id) ? '' : `<button class="btn alt" data-m="i">Ipoteca: +${soldi(metà(id))}</button>`}` : ''}
    <button class="btn${mio ? ' alt' : ''}" data-close>Chiudi</button></div>`;
}, b => { if (b.dataset.m) { invia([b.dataset.m, id]); T.tone(660, .06); } });
const chiE = p => foglio('Chi è', (st, j) => {
  const io = mia(st, j), l = suoi(st, p);
  return `<h3>${PEDINE[p][0]} ${nome(st, p)}</h3>${st.m[p].length > 1 ? `<p class="nota">${T.elenco(st.m[p].map(x => T.esc(st.nomi[x])))}</p>` : ''}${vivo(st, p) ? `<p class="pa-di">In tasca <b>${soldi(st.soldi[p])}</b> · in tutto <b>${soldi(patrimonio(st, p))}</b></p>` : '<p class="pa-di">È fuori</p>'}
    ${st.dentro[p] ? '<p class="nota">È in gattabuia</p>' : ''}${st.esci[p].length ? '<p class="nota">Ha la carta per uscire di gattabuia</p>' : ''}${st.big[p] ? `<p class="nota">Ha <b>${st.big[p]}</b> 🎫</p>` : ''}${cartine(st, l) || '<p class="nota">Non ha ancora niente</p>'}
    ${p !== io && vivo(st, p) && vivo(st, io) && !st.finita ? '<button class="btn big" data-scambia>Proponi uno scambio</button>' : ''}<button class="btn alt" data-close>Chiudi</button>`;
}, b => b.dataset.id ? guarda(b.dataset.id) : b.hasAttribute('data-scambia') && tratta(p));
// lo scambio: si tocca quello che si dà e quello che si vuole, poi i soldi
const tratta = a => {
  const s = { dai: [], vuoi: [], soldi: 0, esci: 0 };
  const puo = (st, p) => suoi(st, p).filter(id => cosa(id).t !== 'bottega' || !conCase(st, id));
  foglio('Uno scambio', (st, j) => {
    const io = mia(st, j), no = noScambio(st, { da: io, a, ...s }), lista = (p, l, w) => { const y = puo(st, p); return y.length || st.esci[p].length ? `${cartine(st, y, id => `data-${w}="${id}" aria-pressed="${l.includes(id)}"`)}${st.esci[p].length ? `<button class="btn alt" data-esci="${w}" aria-pressed="${s.esci === (w === 'dai' ? 1 : -1)}">🗝️ Esci gratis di gattabuia</button>` : ''}` : '<p class="nota">Niente da scambiare</p>'; };
    return `<h3>Scambio con ${nome(st, a)}</h3><p class="fase giorno">Tu dai</p>${lista(io, s.dai, 'dai')}<p class="fase notte">Tu ricevi</p>${lista(a, s.vuoi, 'vuoi')}
      <p class="pa-di">${s.soldi > 0 ? `Tu aggiungi <b>${soldi(s.soldi)}</b>` : s.soldi < 0 ? `${nome(st, a)} aggiunge <b>${soldi(s.soldi)}</b>` : 'Senza soldi'}</p><div class="pa-passi">${[-100, -10, 10, 100].map(n => `<button class="btn alt" data-n="${n}">${n > 0 ? '+' : '−'}${Math.abs(n)}</button>`).join('')}</div>
      ${s.dai.length || s.vuoi.length || s.esci ? no ? `<p class="nota">${no}</p>` : '' : '<p class="nota">Tocca le botteghe da scambiare</p>'}<div class="pa-giu"><button class="btn alt" data-close>Lascia stare</button><button class="btn" data-ok ${no ? 'disabled' : ''}>Proponi</button></div>`;
  }, (b, st) => {
    const d = b.dataset, gira = (l, id) => l.includes(id) ? l.splice(l.indexOf(id), 1) : l.push(id);
    if (d.dai) gira(s.dai, d.dai); else if (d.vuoi) gira(s.vuoi, d.vuoi); else if (d.n) s.soldi = Math.max(-st.soldi[a], Math.min(st.soldi[mia(st, T.scena.vista().j)], s.soldi + +d.n));
    else if (d.esci) { const n = d.esci === 'dai' ? 1 : -1; s.esci = s.esci === n ? 0 : n; } else if ('ok' in d) { T.closeSheet(); return invia(['s', a, s.dai, s.vuoi, s.soldi, s.esci]); }
    T.tone(520, .05); rifai(st);
  });
};
const conChi = st => { const io = mia(st, T.scena.vista().j), l = vivi(st).filter(p => p !== io); if (l.length === 1) return tratta(l[0]); foglio('Con chi?', s => `<h3>Con chi?</h3><div class="pp-lista">${l.map(p => `<button class="btn alt" data-p="${p}"><span>${PEDINE[p][0]} ${nome(s, p)}</span><em>${suoi(s, p).length}</em></button>`).join('')}</div>`, b => b.dataset.p && tratta(+b.dataset.p)); };
const vedi = n => foglio('Uno scambio', (st, j) => {
  const s = st.scambi.find(x => x.id === n), io = mia(st, j);
  if (!s) return '<h3>Lo scambio non c\'è più</h3><button class="btn" data-close>Chiudi</button>';
  return `<h3>${s.da === io ? `Hai proposto ${T.detto(con(st, 'a', s.a))}` : `${nome(st, s.da)} ti propone`}</h3>${offerta(st, s, io)}${s.da === io ? '<button class="btn alt" data-r="n">Ritira la proposta</button><button class="btn" data-close>Chiudi</button>' : '<button class="btn big" data-r="a">Accetto</button><button class="btn alt" data-r="n">No, grazie</button>'}`;
}, b => { if (b.dataset.r) { T.closeSheet(); invia([b.dataset.r, n]); } });
const conBiglietto = () => foglio('Il biglietto', st => {
  const t = tav(st), L = t.length, l = L / 4, p = st.ora.p, da = st.pos[p], fino = (Math.floor(da / l) + 1) * l;
  return `<h3>Dove scendi?</h3><div class="pp-lista">${Array.from({ length: fino - da }, (_, k) => { const id = t[(da + k + 1) % L], c = cosa(id); return `<button class="btn alt" data-v="${k + 1}"><span>${(c || POSTI[id]).i} ${(c || POSTI[id]).n}</span><em>${!c ? '' : st.di[id] === undefined ? 'libera' : st.di[id] === p ? 'tua' : nome(st, st.di[id])}</em></button>`; }).join('')}</div>`;
}, b => { if (b.dataset.v) { T.closeSheet(); invia(['big', +b.dataset.v]); } });

// ---- in mezzo al tabellone e in basso, a seconda di cosa si aspetta. io: la pedina di questo telefono; tua: tocca a lei
const spiega = t => T.tavolo.spiega(t);
const pillola = (t, k) => `<button class="btn alt" data-x="${k}">${t}</button>`;
const SCENE = {
  tira: (st, t, io, tua) => [`${dadi(st)}${frasi(st)}`, st.dentro[t.p]
    ? `<button class="btn big" id="ok" data-x="tira">Tira: col doppio esci</button>${st.esci[t.p].length ? pillola('Usa la carta: esci gratis', 'esci') : ''}${st.soldi[t.p] >= 50 ? pillola('Paga 50 € ed esci', 'cauzione') : ''}`
    : `<button class="btn big" id="ok" data-x="tira">${t.bis ? 'Doppio: tira ancora!' : 'Tira i dadi'}</button>${st.big[t.p] ? `<button class="btn alt" id="big">Usa un biglietto 🎫 ${st.big[t.p]}</button>` : ''}`],
  compra: (st, t, io, tua) => { const c = cosa(t.id), m = c.p - st.soldi[t.p]; return [atto(st, t.id), m > 0 ? `${spiega(`Costa ${soldi(c.p)}: ti mancano <b>${soldi(m)}</b>. Puoi ipotecare qualcosa di tuo.`)}<button class="btn big" id="ok" data-x="no">Va all'asta</button>` : `<button class="btn big" id="ok" data-x="si">Compra: ${soldi(c.p)}</button>${pillola('No: va all\'asta', 'no')}`]; },
  carta: (st, t) => [`<div class="pa-carta ${t.q}"><i>${POSTI[t.q].i}</i><p>${carta(t.q, t.c)[1]}</p></div>`, '<button class="btn big" id="ok" data-x="ok">Va bene</button>'],
  paga: (st, t) => {
    const m = t.n - st.soldi[t.p], p = inTutto(st, t.p) >= t.n;
    return [`${dadi(st)}${frasi(st, 2)}`, `${spiega(`Devi <b>${soldi(t.n)}</b>${t.a >= 0 ? ` ${T.detto(con(st, 'a', t.a))}` : ''}. ${m > 0 ? `Te ne mancano <b>${soldi(m)}</b>: tocca le tue botteghe e vendi, o lo faccio io.` : 'Adesso ce la fai.'}`)}${m <= 0 ? `<button class="btn big" id="ok" data-x="paga">Paga ${soldi(t.n)}</button>` : p ? '<button class="btn big" id="ok" data-x="trova">Trova i soldi per me</button>' : ''}${m > 0 ? `<button class="btn ${p ? 'alt' : 'big vieta'}" id="falli">Tieni premuto: sono al verde</button>` : ''}`];
  },
  dove: (st, t) => {
    const k = scelta !== null && t.l.includes(scelta) ? scelta : scelta = t.l.find(x => cosa(tav(st)[x]) && st.di[tav(st)[x]] === undefined) ?? t.l[0], id = tav(st)[k], c = cosa(id);
    return [c ? atto(st, id) : `<div class="pa-carta"><i>${POSTI[id].i}</i><p><b>${POSTI[id].n}</b></p></div>`, `${spiega(t.poi === 'asta' ? 'Scegli cosa mettere <b>all\'asta</b>: tocca le frecce o il tabellone.' : 'Vai <b>dove vuoi</b>: tocca le frecce o il tabellone.')}<div class="pa-frecce"><button class="btn alt" data-f="-1" aria-label="Prima">◀</button><button class="btn big" id="ok" data-dove="${k}">${t.poi === 'asta' ? 'Metti all\'asta' : 'Vai qui'}</button><button class="btn alt" data-f="1" aria-label="Dopo">▶</button></div>`];
  },
  bus: (st, t) => [`${dadi(st)}${frasi(st, 2)}`, t.l.map((x, i) => { const id = typeof x === 'number' && tav(st)[(st.pos[t.p] + x) % tav(st).length]; return `<button class="btn ${i ? 'alt' : 'big'}" ${i ? '' : 'id="ok"'} data-b="${i}">${id ? `${x} passi: ${nomeB2(id)}` : x === 'biglietto' ? 'Prendi un biglietto 🎫' : 'Vai alla prossima carta'}</button>`; }).join('')],
  regalo: () => ['<div class="pa-carta"><i>🎂</i><p>Buon compleanno! <b>Scegli il regalo.</b></p></div>', '<button class="btn big" id="ok" data-x="soldi">100 €</button><button class="btn alt" data-x="big">Un biglietto 🎫</button>'],
  quota: (st, t) => [`<div class="pa-borsa">${SOCIETA.map((s, c) => { const l = quoteLibere(st, c).length, h = [0, 1, 2, 3, 4].filter(k => st.di[`q${c}${k}`] === t.p).length; return `<button data-q="${c}" ${l && st.soldi[t.p] >= s.p ? '' : 'disabled'}><i>${s.i}</i><b>${soldi(s.p)}</b><small>${l ? h ? `ne hai ${h}` : `${l} libere` : 'finite'}</small></button>`; }).join('')}</div>`, `${spiega('Compra <b>una quota</b>: tocca una società. Più ne hai della stessa, più rende.')}<button class="btn big" id="ok" data-x="no">Niente: una va all'asta</button>`],
  dopo: (st, t) => { let p = t.p; do { p = (p + 1) % st.m.length; } while (!vivo(st, p)); return [`${dadi(st)}${frasi(st)}`, `<button class="btn big" id="ok" data-x="fine">Fine turno: tocca ${T.detto(con(st, 'a', p)).replace(/<\/?b>/g, '')}</button>`]; },
  asta: (st, t, io, tua, j) => {
    const c = cosa(t.id), l = inGara(st), sopra = `<div class="pa-asta" style="--c:var(--${tinta(c)})"><h4><i>${c.i}</i>${c.n}</h4><p>vale ${soldi(c.p)}</p><b>${t.b ? soldi(t.b) : 'Chi offre?'}</b><p>${t.da >= 0 ? `${PEDINE[t.da][0]} ${nome(st, t.da)}` : 'Si parte da 10 €'}</p></div>`;
    if (j === null) return [sopra, `${spiega(`Tocca <b>il nome</b> di chi rilancia, qui sopra. Di quanto?`)}<div class="pa-passi">${[10, 50, 100].map(n => `<button class="btn alt" data-piu="${n}" aria-pressed="${n === piu}">+${n}</button>`).join('')}</div><button class="btn big" id="ok" data-x="chiudi">${t.da >= 0 ? `Aggiudicata: ${PEDINE[t.da][0]} ${nome(st, t.da)}` : 'Nessuno la vuole'}</button>`];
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
  if (st.fase === 'squadre') return T.scena.squadre.scena(st, PEDINE.map(([e, n, c]) => ({ nome: `${e} ${n.slice(3)}`, c })), capo, 'Si gioca', '<p class="nota">Ogni squadra ha una pedina e una cassa sola</p>');
  const t = st.ora, io = mia(st, j), tua = !!t && (t.p === undefined || t.p === io), giri = DURATA[st.cfg.dura].giri, squadra = st.m[io].length > 1;
  if (st.finita) {
    const [v] = st.classe[0];
    return [`<div class="who corto"><p class="lead">${st.fuori.length === st.m.length - 1 ? 'Mezzo paese è' : 'Ha più di tutti'}</p><p class="n">${PEDINE[v][0]} ${nome(st, v)}</p>${st.m[v].length > 1 ? `<p>${T.elenco(st.m[v].map(x => T.esc(st.nomi[x])))}</p>` : ''}</div>
      <ul class="res pa-fine">${st.classe.map(([p, n], k) => `<li class="${k ? '' : 'y'}"><span>${PEDINE[p][0]} ${nome(st, p)}</span><b>${vivo(st, p) ? soldi(n) : 'al verde'}</b></li>`).join('')}</ul><div data-vivo>${tabellone(st, io, `<div class="pa-dice"><p>Tocca il tabellone per vedere di chi è</p></div>`)}</div>`, T.fineTasti(capo), monta];
  }
  // il telefono solo: l'altro dice sì o no prima di andare avanti
  if (j === null && st.scambi.length) { const s = st.scambi[0]; return [`${T.tavolo.turno(true, `${nome(st, s.a)}, accetti?`)}${offerta(st, s, -1)}`, '<button class="btn big" id="ok" data-r="a">Accetto</button><button class="btn alt" data-r="n">No, grazie</button>', (el, manda) => { invia = manda; el.querySelector('.stage').classList.add('alto'); el.querySelector('.actions').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) manda([b.dataset.r, s.id]); }); }]; }
  const [mezzo, basso] = SCENE[t.f](st, t, io, tua, j), chi = t.p !== undefined && (tua && j !== null ? squadra ? 'Tocca a voi!' : 'Tocca a te!' : `Tocca ${T.detto(con(st, 'a', t.p)).replace(/<\/?b>/g, '')}`);
  const sopra = t.f === 'asta' ? T.tavolo.turno(true, 'All\'asta!', st.fine ? '<span data-fine></span>' : '') : T.tavolo.turno(tua && j !== null, chi, !tua && COSA[t.f] || (squadra && tua && t.f === 'tira' && !t.bis ? `tira ${T.esc(st.nomi[st.tocca])}` : giri ? `Giro ${st.giro} di ${giri}` : `Giro ${st.giro}`));
  const mie = suoi(st, io), l = j === null ? [] : st.scambi.filter(s => s.a === io || s.da === io);
  const prop = l.map(s => `<button class="pa-prop${s.a === io ? ' si' : ''}" data-prop="${s.id}">🤝 ${s.a === io ? `<b>${nome(st, s.da)}</b> ti propone uno scambio` : `Hai proposto uno scambio ${T.detto(con(st, 'a', s.a))}`}</button>`).join('');
  const puoi = vivo(st, io) && t.f !== 'asta' && vivi(st).some(p => suoi(st, p).length);
  return [`${sopra}<div class="pa-vivo" data-vivo>${prop}${st.monte ? `<p class="pa-parco">🌳 Al parco ci sono <b>${soldi(st.monte)}</b></p>` : ''}${tabellone(st, io, mezzo)}${gente(st, j === null ? -1 : io, j === null && t.f === 'asta' && inGara(st).filter(p => st.soldi[p] >= t.b + piu))}${mie.length ? `<p class="fase giorno">${j === null ? `Le botteghe ${T.detto(con(st, 'di', io))}` : 'Le tue botteghe'}</p>${cartine(st, mie, null, id => noCasa(st, io, id) ? '' : 'su')}` : ''}</div>`,
    `${tua || t.f === 'asta' ? basso : vivo(st, io) ? '' : spiega('Siete <b>fuori</b>: da qui si guarda.'.replace('Siete', squadra ? 'Siete' : 'Sei'))}${puoi && (!tua || ['dopo', 'paga'].includes(t.f)) ? '<button class="btn alt" id="scambia">Proponi uno scambio</button>' : ''}`, monta];
};
// i tocchi: tutti qui, sullo stato di adesso
const monta = (el, manda) => {
  invia = manda; el.querySelector('.stage').classList.add('alto');
  const clic = e => {
    const { st, j } = T.scena.vista(), b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = b.dataset, t = st.ora;
    if (d.k !== undefined) { const id = tav(st)[+d.k]; if (t && t.f === 'dove' && t.l.includes(+d.k) && (j === null || mia(st, j) === t.p)) { scelta = +d.k; ridisegna(el); } else if (cosa(id)) guarda(id); else T.avviso(`<b>${POSTI[id].n}</b>`); }
    else if (d.id) guarda(d.id); else if (d.chi) chiE(+d.chi); else if (d.prop) vedi(+d.prop); else if (b.id === 'scambia') conChi(st); else if (b.id === 'big') conBiglietto();
    else if (d.f) { const l = t.l, i = l.indexOf(scelta); scelta = l[(i + +d.f + l.length) % l.length]; T.tone(520, .04); ridisegna(el); }
    else if (d.piu) { piu = +d.piu; el.querySelectorAll('[data-piu]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.piu === piu)); el.querySelectorAll('[data-offre]').forEach(x => { x.disabled = !inGara(st).includes(+x.dataset.offre) || st.soldi[+x.dataset.offre] < t.b + piu; }); }
    else {
      const x = d.dove ? ['d', +d.dove] : d.b ? ['b', +d.b] : d.q ? ['q', +d.q] : d.o ? ['o', 0, +d.o] : d.offre ? ['o', +d.offre, t.b + piu] : 'passo' in d ? ['p', 0] : null;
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
  el.querySelector('.pa-centro').innerHTML = SCENE.dove(st, st.ora)[0]; el.querySelector('#ok').dataset.dove = scelta;
  segnala(el, st);
};
const segnala = (el, st) => { el.querySelectorAll('.pa-c.qui').forEach(x => x.classList.remove('qui')); if (st.ora && st.ora.f === 'dove' && scelta !== null) { const x = el.querySelector(`.pa-c[data-k="${scelta}"]`); if (x) x.classList.add('qui'); } };
// i dadi che rotolano, poi la pedina che cammina; il resto (la carta, i tasti) arriva dopo
let visto = '', giro = null;
g.effetto = (el, st, j) => {
  rifai(st); segnala(el, st);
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
  const e = ESP.leggi(), v = (c, t) => `<li style="--c:var(--${c})"><i></i>${t}</li>`;
  return `<ol><li>Tiri i dadi e la pedina va avanti. Bottega <b>libera</b>? La compri, o va <b>all'asta</b>.</li><li>È di un altro? Gli paghi <b>l'affitto</b>.</li><li>Quando hai <b>tutto un colore</b> costruisci le case: l'affitto sale tantissimo.</li><li>Ogni volta che passi dal <b>Via</b> prendi 200 €.</li><li>Case, ipoteche e <b>scambi</b> si fanno quando vuoi, anche se non tocca a te: tocca le tue botteghe.</li></ol>
    <ul class="pa-colori">${v('lemon', 'Tue')}${v('coral', 'Di altri: si paga')}${v('ink', 'Libere')}${v('mut', 'Ipotecate: non si paga')}</ul>
    <p>Finiti i soldi vendi o ipotechi. Se non basta sei <b>al verde</b>. Coi giri contati vince chi ha di più: soldi, botteghe e case.</p><p>Con <b>due dadi uguali</b> tiri ancora. Al terzo doppio di fila vai <b>in gattabuia</b>: esci con un doppio, con 50 € o con la carta giusta.</p>
    ${e.casa ? '<h4>Regole di casa</h4><p>Tasse e multe finiscono <b>al parco</b>: chi ci si ferma prende tutto. Chi si ferma giusto sul Via prende <b>400 €</b>.</p>' : ''}
    ${e.turbo && !e.grande ? '<h4>Dado turbo</h4><p>Dopo il primo giro tiri un dado in più. <b>1, 2, 3</b>: altri passi. <b>👃</b>: vai anche alla prossima bottega libera. <b>🚌</b>: scegli quale dado usare. <b>Tre uguali</b>: vai dove vuoi.</p>' : ''}
    ${e.borsa ? '<h4>La borsa</h4><p>È al posto del parco. Chi arriva compra una quota. Ogni volta che uno arriva, <b>tutti</b> incassano dalle loro quote. Tante della stessa società rendono molto di più.</p>' : ''}
    ${e.grande ? '<h4>Paese grande</h4><p>Un colore in cui te ne manca <b>una sola</b> basta per costruire. Dopo i palazzi ci sono i <b>grattacieli</b>. I mezzi hanno il <b>deposito</b>: affitto doppio.</p><p>Il dado in più: <b>1, 2, 3</b> altri passi, <b>👃</b> la prossima libera, <b>🚌</b> un biglietto. Il <b>biglietto</b> si usa al posto dei dadi: scendi dove vuoi sullo stesso lato.</p>' : ''}`;
} });
T.scena.gioco(g);
}
