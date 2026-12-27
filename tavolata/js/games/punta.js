{
// In punta di piedi (0.58.0), a scena, da 2 a 6: la corsa col tabellone della famiglia di Non svegliare la nonna (docs/espansioni.md, punto 1).
// Si attraversa il corridoio fino al letto. Al turno si giocano le carte che si vogliono, poi si gira un passo: dice di quanto si va avanti. La luce
// si accende e si spegne, e cambiano tutte le caselle. Chi finisce dalla nonna senza camomilla scambia il posto con l'ultimo.
// Carte, mazzetto dei passi e mani restano da chi apre (st.segreto). Il passo da girare è in fondo alla lista; '^' dopo un passo: è scoperto.
const { BUIO, LUCE, LETTO, TORNA, PASSI, GATTI, PIGIAMI, CARTE, LAMPADA } = T.data.punta, fig = c => T.fig('punta', c);
const ORDINE = Object.keys(CARTE), DOLCI = ['biscotto', 'torta', 'gelato'], TIENI = ['camomilla', 'silenzio'], ATTESA = 5000;
const SUBITO = ['ordina', 'luce', 'mescola', 'sotto', 'gatto'];   // coi telefoni si giocano anche quando non tocca a te
const POSTI = [['In cima', () => 0], ['Secondo', () => 1], ['Terzo', () => 2], ['In fondo', n => n], ['A caso', n => T.rnd(n + 1)]];
const carta = (c, o) => T.tavolo.carta(CARTE[c][0], fig(c), CARTE[c][2], { c, ...o });
const conte = (l, c) => l.filter(y => y === c).length, togli = (l, c) => { const i = l.indexOf(c); if (i >= 0) l.splice(i, 1); return i >= 0; };
const via = (st, k) => (st.via || []).includes(k), vivi = st => st.nomi.map((_, k) => k).filter(k => !via(st, k));
const nome = (st, k) => T.esc(st.nomi[k]), lui = (st, k) => `*${st.nomi[k]}*`, alui = (st, k) => `${T.ad(st.nomi[k])} *${st.nomi[k]}*`, quante = n => n === 1 ? 'una carta' : `${n} carte`;
const nudo = d => d.replace('^', ''), numero = d => +(/\d/.exec(d) || [0])[0];

const g = {
  id: 'punta', aiuti: 'Le carte che puoi giocare brillano, e ti dico dove finisci', min: 2, max: 6, name: 'In punta di piedi', color: 'sky', meta: 'Da 2 a 6 · fino al letto, senza svegliare la nonna',
  icon: T.icon('<path d="M20 30c0-22 28-22 28 0 0 10-5 14-5 24 0 16-18 16-18 0 0-10-5-14-5-24zM52 56c0-22 28-22 28 0 0 10-5 14-5 24 0 16-18 16-18 0 0-10-5-14-5-24z"/>'),
  get rules() {
    const v = T.scena.vista(), tel = !v || v.g !== g || v.st.cfg.tel, l = ORDINE.filter(c => !DOLCI.includes(c) && (tel || c !== 'silenzio'));
    return `<ol><li><b>Gioca le carte che vuoi</b>, anche nessuna.</li><li><b>Gira un passo</b>: vai avanti di quel numero.</li><li>Un numero? <b>Peschi</b> tante carte. <b>La nonna?</b> Ti rimanda al posto dell'ultimo, e tieni solo tre carte. Ti salva la <b>camomilla</b>.</li><li>Vince chi arriva <b>preciso</b> sul letto. Se lo passi, torni indietro alla freccia.</li></ol>
      <p><b>La luce</b>: quando si accende o si spegne cambiano tutte le caselle. A chi è fermo non succede niente.</p><p><b>Casella occupata</b>: vai alla prima libera dopo.</p><p><b>Senza carte</b> quando tocca a te? Ne peschi tre.</p>
      <h3>I passi</h3><div class="pu-guida">${[['3', 'Avanti di tre.'], ['o3', 'Scegli: avanti di tre, o cambia la luce.'], ['g2', 'Prima cambia la luce, poi avanti di due.'], ['sorpasso', 'Vai davanti a chi ti precede. Se sei primo resti fermo.'], ['gatto', 'Il gatto ti porta dalla prossima nonna. Lì c\'è qualcuno? Passi oltre!']].map(([d, t]) => `<div>${disco(d)}<p>${t}</p></div>`).join('')}</div>
      <h3>Le carte</h3><div class="tv-guida">${l.map(c => `<div>${carta(c)}<p>${CARTE[c][1]}</p></div>`).join('')}<div>${carta('torta')}<p>${CARTE.torta[1]}</p></div></div>`;
  },
  cosa: 'tengono le carte sul loro'
};

g.leggi = () => ({ tel: T.on('tel') });

// ---- il corridoio
const casella = (st, p, acceso = st.acceso) => (acceso ? LUCE : BUIO)[p - 1];
const poi = p => p >= LETTO ? TORNA : p + 1;
const occupata = (st, k, p) => p < LETTO && vivi(st).some(q => q !== k && st.pos[q] === p);
const libera = (st, k, p) => { while (occupata(st, k, p)) p = poi(p); return p; };   // ce ne sta uno per casella: si passa oltre, anche fino al letto
const cammina = (st, k, n) => { let p = st.pos[k]; for (let q = 0; q < n; q++) p = poi(p); return libera(st, k, p); };
const davanti = (st, k) => vivi(st).map(q => st.pos[q]).filter(p => p > st.pos[k]).sort((a, b) => a - b)[0];   // chi precede k, se c'è
const daNonna = (st, k) => { let p = poi(st.pos[k]); while (casella(st, p) !== 'N') p = poi(p); return libera(st, k, p); };
const cosaTrovi = (st, p, acceso) => { const c = p === LETTO ? 'L' : casella(st, p, acceso); return c === 'L' ? '<b>arrivi a letto e vinci!</b>' : c === 'N' ? 'ci trovi <b>la nonna</b>' : c ? `peschi <b>${quante(c)}</b>` : 'non succede niente'; };

const conta = st => {
  const S = st.segreto, p = S.passi;
  st.quante = S.mani.map(m => m.length); st.npassi = p.length; st.gatti = conte(p, 'gatto') + conte(p, 'gatto^');
  st.pross = [1, 2, 3].map(i => p.length < i ? null : p[p.length - i].endsWith('^') ? nudo(p[p.length - i]) : '');   // null: non c'è, '': coperto
  return true;
};
const pesca = (st, k, n) => {
  const S = st.segreto, l = [];
  while (l.length < n) { if (!S.mazzo.length) { S.mazzo = T.shuffle(S.scarti); S.scarti = []; } if (!S.mazzo.length) break; l.push(S.mazzo.pop()); }
  S.mani[k].push(...l); S.nuove[k] = l; return l.length;
};
const butta = (st, k, c) => { if (!togli(st.segreto.mani[k], c)) return false; st.segreto.scarti.push(c); return true; };
const rimescola = st => { st.segreto.passi = T.shuffle(st.usciti); st.usciti = []; };
// si gira un passo; finito il mazzetto si rimescolano quelli usciti
const gira = (st, fondo) => { const S = st.segreto; if (!S.passi.length) rimescola(st); const d = nudo(fondo ? S.passi.shift() : S.passi.pop()); st.usciti.push(d); return d; };

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, mazzo = T.shuffle(ORDINE.filter(c => cfg.tel || c !== 'silenzio').flatMap(c => Array(CARTE[c][3]).fill(c))), mani = nomi.map(() => mazzo.splice(0, 5));
  const st = {
    cfg, nomi, pos: nomi.map(() => 0), acceso: false, usciti: [], fuoriGatti: GATTI, di: 0, sopra: null, att: null, ora: null, ancora: false, mosso: null, vinte: prima ? prima.vinte : nomi.map(() => 0),
    segreto: { mazzo, scarti: [], mani, nuove: {}, passi: T.shuffle(PASSI) }
  };
  st.log = 'La nonna dorme, la luce è spenta.';
  return tocca(st, T.rnd(n)) && st;
};
// m: la mano; u: le ultime pescate; v: i passi che vede solo chi riordina
g.privato = (st, j) => { const S = st.segreto, k = j === null ? st.tocca : j; return { m: (S.mani[k] || []).slice().sort((a, b) => ORDINE.indexOf(a) - ORDINE.indexOf(b)), u: S.nuove[k] || [], v: st.fase === 'ordina' && k === st.tocca ? S.passi.slice(-2).reverse().map(nudo) : null }; };

// ---- i turni. st.di: di chi è il turno; st.tocca: chi deve fare qualcosa adesso (una carta fuori turno può chiedere qualcosa a un altro)
const tocca = (st, k, ancora) => {
  st.di = st.tocca = k; st.ora = null; st.segreto.nuove[k] = st.segreto.nuove[k] || [];
  if (!st.segreto.passi.length) rimescola(st);
  if (!st.segreto.mani[k].length) st.log += ` ${lui(st, k)} è senza carte: ne pesca ${pesca(st, k, 3)}.`;
  st.fase = st.cfg.tel || ancora ? 'turno' : 'copri';   // ancora: il telefono è già in mano sua
  return conta(st);
};
const torna = st => { st.fase = 'turno'; st.tocca = st.di; st.ora = null; return conta(st); };
const vince = (st, k) => { conta(st); return T.tavolo.finita(st, [k]); };
const finito = st => {
  if (vivi(st).length < 2) return vince(st, vivi(st)[0] ?? st.di);
  if (st.ancora && !via(st, st.di)) { st.ancora = false; st.log += ' Gioca ancora!'; return tocca(st, st.di, true); }
  st.ancora = false;
  return tocca(st, T.dopo(st, st.di));
};
const chiede = (st, fase, k, ora = null) => { st.fase = fase; st.tocca = k; st.ora = ora; return conta(st); };

// ---- muoversi
const arriva = (st, k, p, come) => {
  st.mosso = { k, da: st.pos[k], a: p, q: Date.now() }; st.pos[k] = p; st.suono = 'tic';
  if (p === LETTO) { st.log = `${lui(st, k)} è a letto!`; return vince(st, k); }
  const c = casella(st, p);
  if (c === 'N') {
    if (st.segreto.mani[k].includes('camomilla')) { st.log = `${come}: c'è la nonna!`; st.suono = 'tempo'; return chiede(st, 'salvi', k); }
    return becca(st, k, come);
  }
  const n = pesca(st, k, c);
  st.log = `${come}${n ? ` e pesca ${quante(n)}` : ''}.`;
  return finito(st);
};
const becca = (st, k, come) => {
  st.suono = 'boom'; st.log = `${come}. La nonna si sveglia!`;
  const min = Math.min(...vivi(st).map(q => st.pos[q])), ultimi = vivi(st).filter(q => q !== k && st.pos[q] === min);
  if (st.pos[k] <= min) { st.log += ' Era già in fondo: resta lì.'; return troppe(st, k); }
  return ultimi.length > 1 ? chiede(st, 'scambio', k, { l: ultimi }) : scambia(st, k, ultimi[0]);
};
// chi scambia il posto non fa quello che c'è scritto sulla casella nuova
const scambia = (st, k, q) => { [st.pos[k], st.pos[q]] = [st.pos[q], st.pos[k]]; st.log += ` Scambia il posto con ${lui(st, q)}.`; return troppe(st, k); };
const troppe = (st, k) => st.segreto.mani[k].length > 3 ? chiede(st, 'butta', k) : finito(st);
const cambiaLuce = st => { st.acceso = !st.acceso; };
const avantiDi = (st, k, n) => arriva(st, k, cammina(st, k, n), `${lui(st, k)} va avanti di ${n}`);
// il passo d, per chi è di turno
const passo = (st, d) => {
  const k = st.di, n = numero(d);
  if (d === 'sorpasso') { const p = davanti(st, k); if (p === undefined) { st.log = `Sorpasso! Ma ${lui(st, k)} è già davanti a tutti: non si muove.`; return finito(st); } return arriva(st, k, libera(st, k, poi(p)), `Sorpasso! ${lui(st, k)} va davanti`); }
  if (d === 'gatto') return arriva(st, k, daNonna(st, k), `${lui(st, k)} segue il gatto`);
  if (d[0] === 'o') { st.log = `${lui(st, k)} sceglie: avanti di ${n}, o la luce?`; return chiede(st, 'oppure', k, { n }); }
  if (d[0] === 'g') { cambiaLuce(st); return arriva(st, k, cammina(st, k, n), `Si ${st.acceso ? 'accende' : 'spegne'} la luce, e ${lui(st, k)} va avanti di ${n}`); }
  return avantiDi(st, k, n);
};

// ---- cosa fa ogni carta: k chi la gioca. Se non chiude il turno scrive in st.log e torna()
const dice = (st, k, x) => { st.log = `${lui(st, k)} ${x}`; return torna(st); };
const E = {
  passetto: (st, k) => avantiDi(st, k, 1),
  doppio: (st, k) => { const a = gira(st), b = gira(st), n = numero(a) + numero(b); if (n) return arriva(st, k, cammina(st, k, n), `${numero(a)} più ${numero(b)}: ${lui(st, k)} va avanti di ${n}`); st.log = `Doppio passo a vuoto: ${lui(st, k)} non si muove.`; return finito(st); },
  scatto: st => { let d; do d = gira(st); while (numero(d) < 4); return passo(st, d); },
  piano: (st, k) => { const d = gira(st), n = numero(d); if (n && n < 4) { st.ancora = true; return passo(st, d); } st.log = `Piano piano: esce ${chiama(d)}, ${lui(st, k)} non si muove.`; return finito(st); },
  fondo: st => passo(st, gira(st, true)),
  rifallo: st => passo(st, st.usciti[st.usciti.length - 1]),
  fermo: (st, k) => { st.log = `${lui(st, k)} non si muove e pesca ${quante(pesca(st, k, 3))}.`; return finito(st); },
  cinque: (st, k) => dice(st, k, `pesca ${quante(pesca(st, k, Math.max(0, 5 - st.segreto.mani[k].length)))}`),
  scopri: (st, k, n = 1) => { const p = st.segreto.passi; for (let i = 1; i <= n && i <= p.length; i++) p[p.length - i] = nudo(p[p.length - i]) + '^'; return dice(st, k, n > 1 ? 'scopre i prossimi tre passi' : 'scopre il prossimo passo'); },
  scopri3: (st, k) => E.scopri(st, k, 3),
  ordina: (st, k) => { st.log = `${lui(st, k)} riordina i prossimi due passi`; return chiede(st, 'ordina', k); },
  luce: (st, k) => { cambiaLuce(st); return dice(st, k, `${st.acceso ? 'accende' : 'spegne'} la luce!`); },
  mescola: (st, k) => { st.segreto.passi = T.shuffle(st.segreto.passi.map(nudo)); return dice(st, k, 'mescola i passi'); },
  sotto: (st, k) => { const p = st.segreto.passi, n = p.length - 1; [p[0], p[n]] = [p[n], p[0]]; return dice(st, k, 'scambia il primo e l\'ultimo passo'); },
  gatto: (st, k) => { st.log = `${lui(st, k)} nasconde un gatto tra i passi`; return chiede(st, 'dove', k); }
};
const chiama = d => ({ gatto: 'il gatto', sorpasso: 'il sorpasso' })[d] || `un ${numero(d)}`;
const PUO = { rifallo: st => st.usciti.length > 0, cinque: (st, k) => st.quante[k] < 6, gatto: st => st.fuoriGatti > 0, ordina: st => st.npassi > 1, sotto: st => st.npassi > 1 };
const puo = (st, k, c) => !DOLCI.includes(c) && !TIENI.includes(c) && (!PUO[c] || PUO[c](st, k));
const bersagli = (st, k) => vivi(st).filter(q => q !== k && st.quante[q] > 0);

// ---- una carta giocata aspetta cinque secondi, se qualcuno la vuole annullare (coi telefoni)
const succede = st => {
  const { c, k, su, n, no } = st.att, S = st.segreto;
  st.att = null; st.fine = null; st.fase = 'turno'; st.tocca = st.di; st.suono = 'tic';
  if (no) { if (c === 'gatto') st.fuoriGatti++; st.log = `*${CARTE[c][0]}* annullata`; return torna(st); }
  if (n === 2) {
    const m = S.mani[su], x = m.length ? m.splice(T.rnd(m.length), 1)[0] : null;
    if (x) { S.mani[k].push(x); S.nuove[k] = [x]; }
    return dice(st, k, `ruba una carta ${alui(st, su)}`);
  }
  return E[c](st, k);
};
const gioca = (st, k, c, n = 1, su = -1) => {
  for (let q = 0; q < n; q++) butta(st, k, c);
  if (c === 'gatto') st.fuoriGatti--;   // è già di chi la gioca: due insieme non possono prendere l'ultimo
  st.att = { c, k, su, n, u: k, no: false }; st.sopra = [c, n, k]; st.suono = 'tic';
  if (!st.cfg.tel) return succede(st);
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return conta(st);
};
const FA = {
  salvi: (st, k, x) => {
    if (x === 'no') return becca(st, k, `${lui(st, k)} si fa beccare`);
    if (x !== 'si' || !butta(st, k, 'camomilla')) return;
    st.log = `${lui(st, k)} dà la camomilla alla nonna, e resta lì.`; return finito(st);
  },
  oppure: (st, k, x) => { if (x === 'vai') return avantiDi(st, k, st.ora.n); if (x !== 'luce') return; cambiaLuce(st); st.log = `${lui(st, k)} ${st.acceso ? 'accende' : 'spegne'} la luce e non si muove.`; return finito(st); },
  scambio: (st, k, x) => { const q = +(/^chi (\d+)$/.exec(x) || [])[1]; return st.ora.l.includes(q) && !via(st, q) ? scambia(st, k, q) : undefined; },
  butta: (st, k, x) => {
    const m = st.segreto.mani[k], l = Array.isArray(x) && x[0] === 'butta' && x[1];
    if (!Array.isArray(l) || l.length !== m.length - 3 || l.some(c => conte(m, c) < conte(l, c))) return;
    l.forEach(c => butta(st, k, c)); st.log += ` Butta ${quante(l.length)}.`; return finito(st);
  },
  ordina: (st, k, x) => { const p = st.segreto.passi; if (x !== 'p 0' && x !== 'p 1') return; if (x === 'p 1' && p.length > 1) p.push(p.splice(p.length - 2, 1)[0]); return torna(st); },
  dove: (st, k, x) => { const i = +(/^metti ([0-4])$/.exec(x) || [])[1], p = st.segreto.passi; if (isNaN(i)) return; p.splice(p.length - Math.min(p.length, POSTI[i][1](p.length)), 0, 'gatto'); return torna(st); }
};
const CASO = { salvi: () => 'si', oppure: () => 'vai', scambio: st => 'chi ' + (st.ora.l.find(q => !via(st, q)) ?? st.ora.l[0]), butta: (st, k) => ['butta', T.shuffle(st.segreto.mani[k]).slice(3)], ordina: () => 'p 0', dove: () => 'metti 4' };
g.mossa = (st, j, x) => {
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'fine') return;
  if (st.fase === 'attesa') {
    if (x === 'tempo') return succede(st);
    if (x !== 'silenzio' || j === null || j === st.att.u || !butta(st, j, 'silenzio')) return;
    st.att.no = !st.att.no; st.att.u = j; st.fine = Date.now() + ATTESA; st.suono = 'no';
    return conta(st);
  }
  if (x === 'salta') {
    const f = st.fase;
    if (f === 'scambio' && st.ora.l.every(q => via(st, q))) return troppe(st, k);
    if (FA[f]) return FA[f](st, k, CASO[f](st, k));
    st.log = `${lui(st, k)} non c'è: si va avanti.`; st.ancora = false; return finito(st);
  }
  if (st.fase === 'turno' && j !== null && j >= 0 && j !== k) return Array.isArray(x) && x[0] === 'g' && SUBITO.includes(x[1]) && S.mani[j].includes(x[1]) && puo(st, j, x[1]) ? gioca(st, j, x[1]) : undefined;
  if (!T.tua(st, j)) return;
  if (st.fase === 'copri') { if (x !== 'vedi') return; st.fase = 'turno'; return true; }
  if (st.fase !== 'turno') return FA[st.fase](st, k, x);
  if (x === 'gira') { S.nuove[k] = []; return passo(st, gira(st)); }
  if (!Array.isArray(x)) return;
  const [n, c, su] = x;
  if (n === 'g') return S.mani[k].includes(c) && puo(st, k, c) ? gioca(st, k, c) : undefined;
  if (n === 2 && DOLCI.includes(c) && conte(S.mani[k], c) > 1 && bersagli(st, k).includes(su)) return gioca(st, k, c, 2, su);
};

// ---- le schermate
const luceTasto = `<i class="pu-l">${LAMPADA}</i>`;
const disco = (d, sotto = '') => `<span class="pu-d ${d === null ? 'niente' : d === '' ? 'coperto' : d === 'gatto' ? 'gatto' : d === 'sorpasso' ? 'sorpasso' : d[0] === 'o' ? 'oppure' : d[0] === 'g' ? 'prima' : ''}" aria-label="${d === null ? 'vuoto' : d === '' ? 'passo coperto' : chiama(d)}">${d === null ? '' : d === '' ? '<b>?</b>' : d === 'gatto' ? fig('micio') : d === 'sorpasso' ? '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M14 66c10-44 52-52 68-14M88 26l-5 28-26-10" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>' : `${d[0] === 'g' ? luceTasto : ''}<b>${numero(d)}</b>${d[0] === 'o' ? luceTasto : ''}`}</span>${sotto}`;
const pigiama = k => `<i class="pu-p" data-k="${k}" style="--c:var(--${PIGIAMI[k]})">${fig('p' + k)}</i>`, chi_ = q => `<i class="pu-i">${fig('p' + q)}</i>`;
// tre file a serpente (la seconda va al contrario), poi il letto: la freccia di chi lo passa sale alla casella 10, che ci sta proprio sopra
const dove = p => { const r = Math.floor((p - 1) / 7), c = (p - 1) % 7; return `grid-row:${r + 2};grid-column:${r === 1 ? 7 - c : c + 1}`; };
const tabellone = (st, acceso, arrivi) => `<div class="pu-tab${acceso ? ' acceso' : ''}${acceso === st.acceso ? '' : ' altra'}" data-lato="${acceso ? 1 : 0}"${acceso === st.acceso ? '' : ' hidden'}>
  <svg class="pu-via" viewBox="0 0 70 30" preserveAspectRatio="none" aria-hidden="true"><path d="M5 5H65V15H5V25H50" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>
  <div class="pu-in" data-n="0">${[1, 2, 3, 4].includes(vivi(st).filter(k => !st.pos[k]).length) ? '<small>Partenza</small>' : ''}<span class="pu-qui"></span><button class="pu-gira" aria-label="Guarda le caselle con la luce ${st.acceso ? 'spenta' : 'accesa'}">${acceso === st.acceso ? `👁 Luce ${st.acceso ? 'spenta' : 'accesa'}` : '👁 Torna'}</button></div>
  ${(acceso ? LUCE : BUIO).map((c, i) => `<span class="pu-c${c === 'N' ? ' nonna' : ''}${arrivi === i + 1 ? ' arrivi' : ''}${i + 1 === TORNA ? ' torna' : ''}" data-n="${i + 1}" style="${dove(i + 1)}">${c === 'N' ? fig('faccia') : `<b>${c ? '+' + c : ''}</b>`}<span class="pu-qui"></span></span>`).join('')}
  <span class="pu-letto${arrivi === LETTO ? ' arrivi' : ''}" data-n="${LETTO}"><b>${fig('letto')}</b><small>Il letto</small><span class="pu-qui"></span></span></div>`;
const DETTO = { salvi: 'decide se usare la camomilla', oppure: 'sceglie: avanti o luce', scambio: 'sceglie con chi scambiare', butta: 'butta le carte di troppo', ordina: 'riordina i passi', dove: 'nasconde il gatto' };
let visto = 0;   // l'ultima camminata già fatta vedere
const fermo = matchMedia('(prefers-reduced-motion: reduce)');
g.scena = (st, j, capo) => {
  const k = st.tocca, mio = st.mio || { m: [], u: [] };
  if (st.fase === 'fine') return T.tavolo.vinta(st, `<div class="nn-grande">${fig('dorme')}</div><p class="nota">${T.detto(st.log)} E la nonna dorme ancora.</p>`, capo);
  const mia = T.tua(st, j), io = j === null ? k : j, a = st.att, attesa = st.fase === 'attesa', turno = st.fase === 'turno', gioco = mia && turno, chi = k === undefined ? '' : nome(st, k);
  const arrivi = st.fase === 'oppure' ? cammina(st, k, st.ora.n) : null, primo = st.pross[0], numeri = primo && /^[1-5]$/.test(primo);
  const testa = T.tavolo.turno(mia && !attesa, attesa ? `${nome(st, a.k)}: ${CARTE[a.c][0]}${a.n > 1 ? ' ×2' : ''}` : gioco || mia && st.fase !== 'copri' ? { turno: 'Tocca a te!', salvi: 'La nonna si è svegliata!', oppure: 'Avanti, o la luce?', scambio: 'Con chi scambi il posto?', butta: `Tieni tre carte`, ordina: 'I prossimi due passi', dove: 'Dove metti il gatto?' }[st.fase] : ['turno', 'copri'].includes(st.fase) ? `Tocca ${T.ad(st.nomi[k])} ${chi}` : `${chi} ${DETTO[st.fase]}`, attesa ? a.no ? 'annullata' : a.su >= 0 ? `${T.ad(st.nomi[a.su])} ${nome(st, a.su)}` : '' : '');
  const persone = `<ul class="res tv-gente pu-gente${[2, 4].includes(st.nomi.length) ? ' due' : ''}">${st.nomi.map((x, q) => `<li class="${via(st, q) ? 'x' : q === st.di ? 'y' : ''}"><i style="--c:var(--${PIGIAMI[q]})">${fig('p' + q)}</i><span>${T.esc(x)}</span> <b class="num tv-q" aria-label="${st.quante[q]} carte">${st.quante[q]}</b></li>`).join('')}</ul>`;
  const sopra = `${testa}${persone}<div class="pu-mappa">${tabellone(st, false, arrivi)}${tabellone(st, true, arrivi)}</div>
    <div class="pu-passi${gioco ? ' tira' : ''}"><button id="mazzo" ${gioco ? '' : 'disabled'} aria-label="Gira un passo: ne restano ${st.npassi}"><small>Prossimi${st.gatti ? ` <i class="pu-gatti" aria-label="${st.gatti === 1 ? 'c\'è un gatto' : `ci sono ${st.gatti} gatti`} tra i passi">${fig('micio')}${st.gatti}</i>` : ''}</small><span>${st.pross.map(d => disco(d)).join('')}</span></button><div><small>Uscito</small>${disco(st.usciti.length ? st.usciti[st.usciti.length - 1] : null)}</div>
    <p class="tv-log">${attesa ? `${a.no ? 'Annullata! Si può ancora ribattere' : 'Chi ha «Annulla» può fermarla'}<span class="barra" data-p aria-hidden="true"></span>` : T.detto(st.log)}</p></div>`;
  const mostra = (el, t, nuovo) => {
    el.querySelector('.stage').classList.add('alto');
    const tab = [...el.querySelectorAll('.pu-tab')];
    tab.forEach((x, i) => { x.querySelector('.pu-gira').onclick = () => { x.hidden = true; tab[1 - i].hidden = false; T.tone(i ? 440 : 660, .05); }; });
    const metti = (q, p) => tab.forEach(x => { const c = x.querySelector(`[data-n="${p}"] .pu-qui`), v = x.querySelector(`.pu-p[data-k="${q}"]`); if (v) v.remove(); if (c) c.insertAdjacentHTML('beforeend', pigiama(q)); });
    vivi(st).forEach(q => metti(q, st.pos[q])); tab.forEach(x => x.querySelectorAll('.pu-p').forEach(y => y.classList.toggle('ora', +y.dataset.k === st.di)));
    // la camminata: passo passo dalla casella di prima
    const m = st.mosso; if (!m || m.q === visto) return;
    visto = m.q; if (!nuovo || fermo.matches || via(st, m.k)) return;
    let p = m.da, t0 = null; metti(m.k, p);
    const va = () => { if (p === m.a) { metti(m.k, st.pos[m.k]); return; } p = poi(p); metti(m.k, p); T.tone(560 + p * 8, .03, 'sine', .06); t0 = setTimeout(va, p === m.a ? 450 : 170); };
    t0 = setTimeout(va, 250);
    return () => clearTimeout(t0);
  };
  if (st.fase === 'copri') { const [s, b] = T.tavolo.passa(st); return [s + sopra.slice(testa.length), b, mostra]; }
  const scelte = (l, y) => `<div class="scelte">${l.map(([x, t]) => `<button data-x="${x}">${t}</button>`).join('')}</div>${y || ''}`;
  if (mia && st.fase === 'salvi') return [sopra, `${T.tavolo.spiega('Se usi la camomilla <b>resti lì</b>. Se no scambi il posto con l\'ultimo e tieni tre carte.')}<button class="btn big" id="si" data-x="si">Uso la camomilla</button><button class="btn alt" id="no" data-x="no">Mi faccio beccare</button>`, mostra];
  if (mia && st.fase === 'oppure') return [sopra, `${T.tavolo.spiega(`Avanti di ${st.ora.n}: ${cosaTrovi(st, arrivi)}. La luce: resti fermo e <b>cambiano tutte le caselle</b>.`)}<button class="btn big" id="si" data-x="vai">Avanti di ${st.ora.n}</button><button class="btn alt" id="no" data-x="luce">${st.acceso ? 'Spegni' : 'Accendi'} la luce</button>`, mostra];
  if (mia && st.fase === 'scambio') return [sopra, scelte(st.ora.l.map(q => ['chi ' + q, `${chi_(q)} ${nome(st, q)}`])), mostra];
  if (mia && st.fase === 'dove') return [sopra, `<p class="nota">Chi lo gira finisce dalla nonna. <b>Non farlo vedere</b></p>${scelte(POSTI.map(([n], i) => ['metti ' + i, n]))}`, mostra];
  if (mia && st.fase === 'ordina') return [sopra, `<p class="nota">Li vedi solo tu. <b>Tocca quello che deve venire prima</b></p><div class="pu-due">${(mio.v || []).map((d, i) => `<button data-x="p ${i}">${disco(d)}<span>${i ? 'Il secondo' : 'Il primo'}</span></button>`).join('')}</div>`, mostra];
  const troppe_ = mia && st.fase === 'butta', posso = attesa && j !== null && j !== a.u && mio.m.includes('silenzio'), subito = c => turno && !gioco && j !== null && SUBITO.includes(c) && puo(st, io, c);
  const si = c => troppe_ || (gioco ? DOLCI.includes(c) ? conte(mio.m, c) > 1 && bersagli(st, io).length > 0 : puo(st, io, c) : posso && c === 'silenzio' || subito(c));
  const tipi = [...new Set(mio.m)].sort((x, y) => T.opz.aiuti && si(y) - si(x) || ORDINE.indexOf(x) - ORDINE.indexOf(y)), carte = troppe_ ? mio.m : tipi;
  const mano = `<div class="tv-mano pu-mano${carte.some(si) ? '' : ' ferma'}">${carte.map(c => carta(c, { n: troppe_ ? 1 : conte(mio.m, c), tasto: true, si: si(c), nuova: mio.u.includes(c), tieni: TIENI.includes(c) ? 'tienila' : '' })).join('')}</div>`;
  const cosa = troppe_ ? `Butta <b>${quante(mio.m.length - 3)}</b>: toccale.` : gioco ? numeri ? `Il prossimo passo è <b>${primo}</b>: ${cosaTrovi(st, cammina(st, k, +primo))}.` : !T.opz.aiuti ? 'Gioca quante carte vuoi. Poi <b>gira un passo</b>.' : `${tipi.some(si) ? 'Gioca le carte che <b>brillano</b>, quante ne vuoi. Poi' : 'Niente da giocare:'} <b>gira un passo</b>.`
    : posso ? 'Vuoi annullarla? Decidi in fretta!' : attesa ? CARTE[a.c][1] : T.opz.aiuti && tipi.some(si) ? 'Non tocca a te, ma quelle che <b>brillano</b> le puoi giocare subito.' : 'Non tocca a te. Tocca una carta per leggere cosa fa.';
  return [`${sopra}${mano}`, `${T.tavolo.spiega(cosa)}${posso ? '<button class="btn big vieta" id="sil" data-x="silenzio">Annulla!</button>' : gioco || troppe_ || tipi.some(si) ? '<button class="btn big" id="ok"></button>' : ''}`, (el, tocca, nuovo) => {
    const b = el.querySelector('#ok'), manda = x => { if (!document.querySelector('#sheet').hidden) T.closeSheet(); if (b) { b.disabled = true; b.dataset.fermo = 1; } tocca(x); };
    if (troppe_) {
      const l = [...el.querySelectorAll('.pu-mano button')], su = new Set(), n = mio.m.length - 3, segna = () => { l.forEach((y, i) => y.setAttribute('aria-pressed', su.has(i))); b.disabled = su.size !== n; b.textContent = su.size === n ? `Butta ${n === 1 ? 'questa' : 'queste'}` : `Ne mancano ${n - su.size}`; };
      l.forEach((y, i) => y.onclick = () => { if (su.has(i)) su.delete(i); else if (su.size < n) su.add(i); T.tone(520, .05); segna(); });
      b.onclick = () => manda(['butta', [...su].map(i => mio.m[i])]); segna();
      return mostra(el, tocca, nuovo);
    }
    const testo = (c, va) => {
      if (!b) return;
      if (!c || !va) { b.hidden = !gioco; b.textContent = 'Gira un passo'; b.onclick = () => manda('gira'); return; }
      b.hidden = false;
      if (DOLCI.includes(c)) { b.textContent = 'Giocane 2: ruba una carta'; b.onclick = () => { const l = bersagli(st, io); l.length === 1 ? manda([2, c, l[0]]) : T.sheet(`<h3>A chi rubi una carta?</h3><div class="prezzi nomi">${l.map(q => `<button class="btn alt" data-k="${q}">${chi_(q)} ${nome(st, q)} <b class="tv-q">${st.quante[q]}</b></button>`).join('')}</div><button class="btn" data-close>Lascia stare</button>`, 'A chi rubi?', s => s.querySelectorAll('[data-k]').forEach(y => y.onclick = () => manda([2, c, +y.dataset.k]))); }; return; }
      b.textContent = `Gioca «${CARTE[c][0]}»`; b.onclick = () => manda(['g', c]);
    };
    T.tavolo.tocchi(el, c => [`${CARTE[c][1]}${T.opz.aiuti && c === 'passetto' && gioco ? ` Adesso: ${cosaTrovi(st, cammina(st, io, 1))}.` : T.opz.aiuti && c === 'rifallo' && gioco && /^[1-5]$/.test(st.usciti[st.usciti.length - 1] || '') ? ` Adesso è un ${st.usciti[st.usciti.length - 1]}: ${cosaTrovi(st, cammina(st, io, +st.usciti[st.usciti.length - 1]))}.` : gioco && !si(c) && !TIENI.includes(c) && !DOLCI.includes(c) ? ' <b>Adesso non va.</b>' : ''}`, CARTE[c][0], CARTE[c][2]], testo);
    const maz = el.querySelector('#mazzo'); if (gioco) maz.onclick = () => { maz.disabled = true; manda('gira'); };
    testo();
    return mostra(el, tocca, nuovo);
  }];
};
// per le prove (prove/prova-punta.cjs)
g.prova = { casella, puo, bersagli, SUBITO, DOLCI, CASO };
T.scena.gioco(g);
}
