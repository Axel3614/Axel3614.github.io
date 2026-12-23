{
// Non svegliare la nonna (0.35.0), a scena: il primo dei giochi ispirati a quelli in scatola. La meccanica è quella
// del «pesca e spera» (chi pesca la carta brutta è fuori); ambientazione, carte, testi e disegni sono nostri.
// La nonna dorme e si ruba dalla dispensa: a turno si giocano le carte che si vogliono, poi si pesca. Nel mazzo ci
// sono tante nonne quanti siete meno uno. Con la camomilla ci si salva, e la nonna torna nel mazzo dove si vuole.
// Dalla 0.36.0 ha tutto quello che c'è nella scatola: anche i dolci e le combinazioni (coppia, tris, cinque diverse).
// Il mazzo e le mani restano da chi apre (st.segreto); in fondo alla lista del mazzo c'è la prima carta da pescare.
// Carte, spiegazioni e disegni: data/nonna.js. Il tavolo: tavolo.js.
const { TIPI, CARTE, BASE, DISEGNI } = T.data.nonna;
const DOLCI = ['biscotto', 'torta', 'gelato', 'ciambella', 'caramella'];   // da soli non fanno niente: servono per le combinazioni
const SOLE = ['piedi', 'giro', 'spinta', 'indica', 'sbircia', 'sistema', 'mescola', 'sotto', 'fondo', 'piacere', 'tasca'], CHI = ['piacere', 'tasca', 'indica'];   // CHI: serve scegliere una persona
const ORDINE = Object.keys(CARTE), ATTESA = 5000;
const DISPETTI = { tasca: 2, fondo: 3, indica: 3, giro: 3, sistema: 3, sotto: 2 };
const colore = c => TIPI[CARTE[c][2]][1], carta = (c, o) => T.tavolo.carta(CARTE[c][0], DISEGNI[c], colore(c), { c, ...o });
const BRUTTE = { nonna: 'La nonna!', nonno: 'Il nonno!', nonnos: 'Il nonno!' };
const DUE = 'Due uguali: scegli uno e gli rubi una carta a caso.', TRE = 'Tre uguali: scegli uno e gli chiedi la carta che vuoi.', TIENI = ['camomilla', 'silenzio'];
const spiega = (c, n = 1) => DOLCI.includes(c) ? n > 2 ? TRE : n > 1 ? DUE : 'Da solo non fa niente: te ne servono due uguali.' : CARTE[c][1];

const g = {
  id: 'nonna', min: 2, max: 16, name: 'Non svegliare la nonna', color: 'lilac', meta: 'Da 2 a 16 · pesca e spera: chi la sveglia è fuori',
  icon: T.icon('<circle cx="46" cy="18" r="11"/><path d="M12 62c0-24 12-34 34-34s34 10 34 34c0 20-14 30-34 30S12 82 12 62z" opacity=".55"/><path d="M26 58q7 6 14 0M52 58q7 6 14 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M76 6h16L76 24h16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  get rules() {
    const e = T.get('nonna-esp', {}), l = [...Object.keys({ camomilla: 1, ...BASE, ...(e.dispetti ? DISPETTI : {}) })].filter(c => !DOLCI.includes(c));
    return `<ol><li><b>Gioca le carte che brillano</b>, quante ne vuoi. Anche nessuna.</li><li>Poi <b>pesca</b> una carta e il turno finisce.</li><li>Peschi <b>la nonna</b>? Sei fuori! Ti salva solo la <b>camomilla</b>: la nonna torna nel mazzo, dove decidi tu.</li><li>Vince <b>l'ultimo</b> che resta.</li></ol>
      <h3>Le carte</h3><div class="tv-guida">${l.map(c => `<div>${carta(c)}<p><b>${TIPI[CARTE[c][2]][0]}</b>${CARTE[c][1]}</p></div>`).join('')}<div>${carta('torta')}<p><b>${TIPI.dolce[0]}</b>${DUE} ${TRE}</p></div></div>
      <p><b>Cinque carte diverse</b>: le butti e riprendi una carta già giocata.</p>`;
  },
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 6], [6, 4], [10, 3]] };
const ESP = T.scena.espansioni(g, [
  ['dispetti', 'Dispetti', 'Sedici carte in più: Ruba, Pesca sotto, Attacca chi vuoi, Inverti, Riordina 3, Scambia'],
  ['nonno', 'Arriva il nonno', 'Una nonna diventa il nonno. La prima volta torna nel mazzo scoperto, la seconda sei fuori: niente camomilla']
]);
g.righe = c => ESP.riga() + T.segAuto('Quanto dura?', 'carte', [[3, 'Poco'], [4, 'Il giusto'], [6, 'Tanto']], c.carte);
g.leggi = () => ({ carte: +(T.segv('carte') || 4), tel: T.on('tel'), ...ESP.leggi() });

const via = (st, k) => (st.via || []).includes(k);
const nome = (st, k) => T.esc(st.nomi[k]);
const vivi = st => st.nomi.map((_, k) => k).filter(k => st.vivi[k] && !via(st, k));
// cima: la prossima carta è il nonno scoperto, e lo vedono tutti
const conta = st => { const { mani, mazzo } = st.segreto; st.quante = mani.map(m => m.length); st.mazzo = mazzo.length; st.cima = mazzo[mazzo.length - 1] === 'nonnos'; return true; };
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, giro = Object.entries({ ...BASE, ...(cfg.dispetti ? DISPETTI : {}) }).flatMap(([c, q]) => Array(q).fill(c)).filter(c => cfg.tel || c !== 'silenzio');
  // «Tanto» è almeno la scatola intera
  const serve = Math.max(cfg.carte > 5 ? giro.length : 0, n * (4 + cfg.carte)), m = T.shuffle(Array(Math.ceil(serve / giro.length)).fill(giro).flat()).slice(0, serve), mani = nomi.map(() => ['camomilla', ...m.splice(0, 4)]);
  const mazzo = T.shuffle([...m, ...Array(n < 6 ? Math.min(6 - n, n) : Math.round(n / 4)).fill('camomilla'), ...Array(n - 1).fill('nonna')]);
  if (cfg.nonno) mazzo[mazzo.indexOf('nonna')] = 'nonno';
  const st = { cfg, nomi, vivi: nomi.map(() => true), nonne: n - 1, tocca: T.rnd(n), turni: 1, verso: 1, da: null, scarti: {}, fase: cfg.tel ? 'turno' : 'copri', att: null, vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { mazzo, mani, nuova: null } };
  st.log = `La nonna dorme. Comincia *${nomi[st.tocca]}*`;
  conta(st);
  return st;
};
// m: la mano; s: le tre carte sbirciate; u: l'ultima pescata
g.privato = (st, j) => {
  const k = j === null ? st.tocca : j, { mazzo, mani, nuova } = st.segreto;
  return { m: (mani[k] || []).slice().sort((a, b) => ORDINE.indexOf(a) - ORDINE.indexOf(b)), s: ['sbircia', 'sistema'].includes(st.fase) && k === st.tocca ? mazzo.slice(-3).reverse() : null, u: nuova && nuova[0] === k ? nuova[1] : null };
};
// il prossimo ancora in gioco, nel verso in cui si gira
const dopo = st => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((st.tocca + q * (st.verso || 1)) % n + n) % n; if (st.vivi[x] && !via(st, x)) return x; } return st.tocca; };
const passa = (st, turni, a = dopo(st)) => { st.tocca = a; st.da = null; st.turni = turni; st.fase = st.cfg.tel ? 'turno' : 'copri'; return conta(st); };
const fineTurno = st => { if (st.turni < 2) return passa(st, 1); st.turni--; st.fase = 'turno'; return conta(st); };
// resta uno solo al tavolo (gli altri sono fuori o sono usciti dalla stanza): vince
const resta = (st, l = vivi(st)) => { if (l.length > 1) return; st.fase = 'fine'; st.finita = true; st.att = st.fine = null; st.vince = l.length ? l[0] : st.tocca; st.vivi[st.vince] = true; st.vinte[st.vince]++; st.tocca = undefined; st.suono = 'vince'; return conta(st); };
const scarta = (st, k, c) => { const m = st.segreto.mani[k], i = m.indexOf(c); if (i < 0) return false; m.splice(i, 1); st.scarti = st.scarti || {}; st.scarti[c] = (st.scarti[c] || 0) + 1; return true; };
// come si chiama quello che uno ha giocato (n: 1 carta, 2 coppia, 3 tris, 5 diverse)
const titolo = a => a.n > 3 ? 'Cinque diverse' : `${{ 2: 'Coppia: ', 3: 'Tris: ' }[a.n] || ''}${CARTE[a.c][0]}`;
const ruba = (st, k, su, c) => { const S = st.segreto, m = S.mani[su], i = c ? m.indexOf(c) : T.rnd(m.length), x = i < 0 ? null : m.splice(i, 1)[0]; if (x) { S.mani[k].push(x); S.nuova = [k, x]; } return x; };
// la carta giocata succede davvero (nessuno ha detto «Annulla», o si sono annullati tra loro)
const succede = st => {
  const { c, su, no, n, vuole } = st.att, k = st.tocca, S = st.segreto, chi = st.nomi[k];
  st.att = null; st.fine = null; st.fase = 'turno';
  if (no) { st.log = `*${titolo({ c, n })}* annullata: tocca ancora ${T.ad(chi)} ${chi}`; return conta(st); }
  const lui = st.nomi[su], c_ = su >= 0 && st.vivi[su] && !via(st, su);   // c_: c'è ancora
  if (n === 5) { if (st.scarti[vuole] > 0) { st.scarti[vuole]--; S.mani[k].push(vuole); S.nuova = [k, vuole]; } st.log = `*${chi}* riprende *${CARTE[vuole][0]}*`; return conta(st); }
  if (n === 3) { st.log = `*${chi}* chiede *${CARTE[vuole][0]}* ${T.ad(lui)} *${lui}*: ${ruba(st, k, su, vuole) ? 'ce l\'aveva!' : 'non ce l\'ha'}`; return conta(st); }
  if (n === 2 || c === 'tasca') { ruba(st, k, su); st.log = `*${chi}* ruba una carta ${T.ad(lui)} *${lui}*`; return conta(st); }
  if (c === 'piacere') {
    if (!c_ || !S.mani[su].length) { st.log = `*${lui}* non ha più carte da dare`; return conta(st); }
    st.da = k; st.tocca = su; st.fase = st.cfg.tel ? 'dai' : 'copri'; st.log = `*${chi}* chiede un favore ${T.ad(lui)} *${lui}*`; return conta(st);
  }
  if (c === 'fondo') return pesca(st, true);
  if (c === 'giro') { st.verso = -(st.verso || 1); st.log = `*${chi}* gira al contrario`; return fineTurno(st); }
  if (c === 'indica') { const t = (st.turni > 1 ? st.turni : 0) + 2; passa(st, t, c_ ? su : undefined); st.log = `*${chi}* attacca *${st.nomi[st.tocca]}*: ${t} turni`; return true; }
  if (c === 'sistema') { st.fase = 'sistema'; st.log = `*${chi}* riordina le prossime carte`; }
  if (c === 'sotto') { const m = S.mazzo; [m[0], m[m.length - 1]] = [m[m.length - 1], m[0]]; st.log = `*${chi}* scambia la prima e l'ultima carta`; }
  if (c === 'piedi') { st.log = `*${chi}* salta: non pesca`; return fineTurno(st); }
  if (c === 'spinta') { const t = (st.turni > 1 ? st.turni : 0) + 2; passa(st, t); st.log = `*${chi}* attacca *${st.nomi[st.tocca]}*: ${t} turni`; return true; }
  if (c === 'sbircia') { st.fase = 'sbircia'; st.log = `*${chi}* guarda le prossime carte`; }
  if (c === 'mescola') { S.mazzo = T.shuffle(S.mazzo); st.log = `*${chi}* mescola il mazzo`; }
  return conta(st);
};
const pesca = (st, fondo) => {
  const S = st.segreto, k = st.tocca, chi = st.nomi[k], c = fondo ? S.mazzo.shift() : S.mazzo.pop();
  S.nuova = null;
  if (c && !BRUTTE[c]) {   // la nonna ha anche lei una voce in CARTE: non basta guardare lì
    S.mani[k].push(c); S.nuova = [k, c]; st.log = `*${chi}* pesca: tutto tranquillo`; st.suono = 'tic';
    if (st.cfg.tel) return fineTurno(st);
    st.fase = 'preso';
    return conta(st);
  }
  // il nonno: la prima volta torna nel mazzo scoperto (nonnos), la seconda la camomilla non serve
  st.chi = c === 'nonna' ? 'nonna' : 'nonno';
  if (c === 'nonno' || c === 'nonna' && scarta(st, k, 'camomilla')) { if (c === 'nonna') st.sopra = ['camomilla', 1, k]; st.fase = 'nonna'; st.suono = 'tempo'; return conta(st); }
  st.vivi[k] = false; st.nonne--; S.mani[k] = []; st.fase = 'fuori'; st.suono = 'boom';
  return conta(st);
};
// la nonna torna nel mazzo: quante carte ha sopra
const POSTI = [['In cima', () => 0], ['Seconda', () => 1], ['Terza', () => 2], ['A metà', n => n >> 1], ['In fondo', n => n], ['A caso', n => T.rnd(n + 1)]];
const rimette = (st, q) => { const m = st.segreto.mazzo; m.splice(m.length - Math.min(m.length, POSTI[q][1](m.length)), 0, st.chi === 'nonno' ? 'nonnos' : 'nonna'); st.log = `*${st.nomi[st.tocca]}* ha ${st.chi === 'nonno' ? 'rimesso a letto il nonno. Adesso è scoperto!' : 'riaddormentato la nonna. Dov\'è finita?'}`; };
// il piacere: chi deve dare la carta l'ha scelta, e si torna a chi l'ha chiesta
const dai = (st, c) => { const su = st.tocca, k = st.da; ruba(st, k, su, c); st.tocca = k; st.da = null; st.fase = st.cfg.tel ? 'turno' : 'copri'; st.log = `*${st.nomi[su]}* dà una carta ${T.ad(st.nomi[k])} *${st.nomi[k]}*`; return conta(st); };
g.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca, mia = T.tua(st, j);
  if (!['fine', 'fuori'].includes(st.fase) && vivi(st).length < 2) return resta(st);
  if (st.fase === 'attesa') {
    if (x === 'tempo') return succede(st);
    if (x !== 'silenzio' || j === null || !st.vivi[j] || j === st.att.u || !scarta(st, j, 'silenzio')) return;
    st.att.no = !st.att.no; st.att.u = j; st.fine = Date.now() + ATTESA; st.suono = 'no';
    return conta(st);
  }
  if (st.fase === 'fine') return;
  if (st.fase === 'fuori') return (x === 'ok' && (mia || capo) || x === 'salta') && (resta(st) || passa(st, 1));
  if (st.fase === 'dai' && (x === 'salta' || via(st, k))) { if (via(st, k)) st.vivi[k] = false; return resta(st) || dai(st); }
  // chi è uscito dalla stanza: si va avanti senza
  if (x === 'salta') { if (st.fase === 'nonna') rimette(st, 5); else st.log = `*${st.nomi[k]}* non c'è: si va avanti`; if (via(st, k)) st.vivi[k] = false; return resta(st) || passa(st, 1); }
  if (!mia) return;
  if (st.fase === 'copri') return x === 'vedi' && (st.fase = Number.isInteger(st.da) ? 'dai' : 'turno', true);
  if (st.fase === 'dai') return Array.isArray(x) && x[0] === 'dai' && S.mani[k].includes(x[1]) && dai(st, x[1]);
  if (st.fase === 'sistema') {
    const l = S.mazzo.slice(-3).reverse(), p = typeof x === 'string' && x.startsWith('ordina ') ? x.slice(7).split(' ').map(Number) : [];
    if (p.length !== l.length || l.some((_, i) => !p.includes(i))) return;
    S.mazzo.splice(-l.length, l.length, ...p.map(i => l[i]).reverse()); st.fase = 'turno';
    return conta(st);
  }
  if (st.fase === 'preso') return x === 'ok' && fineTurno(st);
  if (st.fase === 'sbircia') return x === 'ok' && (st.fase = 'turno', true);
  if (st.fase === 'nonna') { const [, q] = /^metti ([0-5])$/.exec(x) || []; if (!q) return; rimette(st, +q); return fineTurno(st); }
  if (x === 'pesca') return pesca(st);
  // ['g', carta, a chi], [2, carta, a chi], [3, carta, a chi, cosa chiedo], [5, [cinque carte], cosa riprendo]
  if (!Array.isArray(x)) return;
  let [n, c, su = -1, vuole] = x;
  const m = S.mani[k], tante = y => m.filter(z => z === y).length;
  if (n === 5) {
    if (!Array.isArray(c) || c.length !== 5 || new Set(c).size !== 5 || !c.every(y => m.includes(y)) || !ORDINE.includes(su) || !((st.scarti || {})[su] > 0)) return;
    vuole = su; su = -1; c.forEach(y => scarta(st, k, y)); c = c[0];
  } else {
    if (n === 'g' ? !SOLE.includes(c) : !(n === 2 || n === 3) || tante(c) < n) return;
    if ((n !== 'g' || CHI.includes(c)) && !(Number.isInteger(su) && su !== k && st.vivi[su] && !via(st, su) && (c === 'indica' && n === 'g' || S.mani[su].length))) return;
    if (n === 3 && !ORDINE.includes(vuole) || !m.includes(c)) return;
    for (let q = 0; q < (n === 'g' ? 1 : n); q++) scarta(st, k, c);
    if (n === 'g') { n = 1; if (!CHI.includes(c)) su = -1; }
  }
  st.att = { c, su, u: k, no: false, n, vuole }; st.sopra = [c, n, k]; st.suono = 'tic'; S.nuova = null;
  if (!st.cfg.tel) return succede(st);
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return conta(st);
};

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const { turno, gente, tappeto, tocchi } = T.tavolo;
const vista = c => BRUTTE[c] ? T.tavolo.carta(BRUTTE[c], DISEGNI[c === 'nonna' ? c : 'nonno'], 'red', { classe: 'brutta' }) : carta(c);
const POSTO = i => i ? `${i + 1}ª` : 'Prossima';
// cosa sta facendo chi tocca, detto agli altri
const FA = { sbircia: 'guarda le prossime carte', sistema: 'riordina le prossime carte', dai: 'sceglie una carta da dare', preso: 'ha pescato' };
g.scena = (st, j, capo) => {
  const k = st.tocca, chi = k === undefined ? '' : nome(st, k), mia = T.tua(st, j), mio = st.mio || { m: [] }, col = st.chi === 'nonno' ? 'Il nonno' : 'La nonna';
  const persone = gente(st, { fuori: q => !st.vivi[q] });
  if (st.fase === 'fine') return [`<div class="nn-grande">${DISEGNI.dorme}</div><div class="who corto"><p class="lead">Vince</p><p class="n">${nome(st, st.vince)}</p><p>La dispensa è tutta sua, e la nonna non lo saprà mai</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'fuori') return [`<div class="nn-grande sveglia">${DISEGNI[st.chi || 'nonna']}</div><div class="who corto falso"><p class="lead">${col} ha beccato</p><p class="n">${chi}</p><p>${j === k ? 'Sei fuori! Adesso fai il tifo' : st.chi === 'nonno' ? 'Col nonno la camomilla non serve: è fuori!' : 'Non aveva la camomilla: è fuori!'}</p></div>${persone}`,
    mia || capo ? '<button class="btn big" id="ok" data-x="ok">Si va avanti</button>' : T.toccaRiga(st), alto];
  if (st.fase === 'nonna') return [`<div class="nn-grande sveglia">${DISEGNI[st.chi || 'nonna']}</div><div class="who corto"><p class="lead">${st.chi === 'nonno' ? 'È passato il nonno!' : 'La nonna si è svegliata!'}</p><p class="n">${chi}</p><p>${st.chi === 'nonno' ? 'Per stavolta si salva. Il nonno torna nel mazzo, scoperto' : 'Si salva con la camomilla. La nonna torna nel mazzo'}</p></div>
    ${mia ? `<p class="nota">Dove ${st.chi === 'nonno' ? 'lo' : 'la'} rimetti? <b>Non farlo vedere a nessuno</b></p><div class="scelte">${POSTI.map(([t], q) => `<button data-x="metti ${q}">${t}</button>`).join('')}</div>` : persone}`, mia ? '' : `<p class="tocca">${chi} sceglie dove rimetterl${st.chi === 'nonno' ? 'o' : 'a'}</p>`, alto];
  if (st.fase === 'preso') return [`${turno(true, 'Hai pescato')}${mio.u ? `<div class="tv-una">${carta(mio.u)}<p class="frase">${spiega(mio.u)}</p></div>` : ''}`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>'];
  if (st.fase === 'sistema' && mia) return [`${turno(true, 'Le prossime carte')}<p class="nota">Toccale nell'ordine in cui vuoi che escano</p><div class="tv-tre">${(mio.s || []).map((c, i) => `<button data-i="${i}" aria-pressed="false"><span>&nbsp;</span>${vista(c)}</button>`).join('')}</div>`, '<button class="btn big" id="ok" disabled>Rimettile così</button>', (el, tocca) => {
    const l = [...el.querySelectorAll('.tv-tre button')], b = el.querySelector('#ok'), p = [];
    l.forEach(q => q.onclick = () => { const i = +q.dataset.i, d = p.indexOf(i); d < 0 ? p.push(i) : p.splice(d, 1); T.tone(520, .05); l.forEach(y => { const v = p.indexOf(+y.dataset.i); y.setAttribute('aria-pressed', v >= 0); y.firstElementChild.textContent = v < 0 ? '\u00a0' : POSTO(v); }); b.disabled = p.length < l.length; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; tocca('ordina ' + p.join(' ')); };
  }];
  if (st.fase === 'sbircia' && mia) return [`${turno(true, 'Le prossime carte')}<p class="nota">Le vedi solo tu</p><div class="tv-tre">${(mio.s || []).map((c, i) => `<div><span>${POSTO(i)}</span>${vista(c)}</div>`).join('')}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>'];
  // il tavolo
  const attesa = st.fase === 'attesa', a = st.att, dare = mia && st.fase === 'dai', gioca = mia && st.fase === 'turno', fuori = j !== null && !st.vivi[j], tante = c => mio.m.filter(y => y === c).length;
  const daChi = Number.isInteger(st.da) ? `${T.ad(st.nomi[st.da])} ${nome(st, st.da)}` : '', altro = vivi(st).length > 1 && k !== undefined ? `poi ${nome(st, dopo(st))}` : '';
  const riga = attesa ? turno(false, `${chi}: ${titolo(a)}`, a.no ? 'annullata' : a.su >= 0 ? `${T.ad(st.nomi[a.su])} ${nome(st, a.su)}` : '')
    : dare ? turno(true, 'Dai una carta', daChi) : gioca ? turno(true, 'Tocca a te!', st.turni > 1 ? `fai ${st.turni} turni` : altro)
      : st.fase === 'copri' || st.fase === 'turno' ? turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, st.turni > 1 ? `fa ${st.turni} turni` : altro) : turno(false, `${chi} ${FA[st.fase] || ''}`);
  const rischio = Math.max(1, Math.round(st.mazzo / Math.max(1, st.nonne))), [c1, n1, k1] = st.sopra || [];
  const tavolo = tappeto({
    mazzo: st.mazzo, dorso: st.cima ? DISEGNI.nonno : DISEGNI.dorme, tira: gioca, log: attesa ? a.vuole ? `Chiede: *${CARTE[a.vuole][0]}*` : '' : st.log,
    carta: c1 && CARTE[c1] ? carta(c1, { n: n1 > 1 ? n1 : 1, classe: attesa ? a.no ? 'annullata' : 'cala' : '' }) : '', chi: c1 ? nome(st, k1) : 'Scarti',
    sotto: attesa ? '<p class="barra" data-p aria-hidden="true"></p>' : `<p class="tv-rischio">${st.cima ? '<b>La prossima carta è il nonno!</b>' : `<i>${DISEGNI.nonna}</i><span><b>${st.nonne}</b> nel mazzo<br><b>1</b> ogni ${rischio}</span>`}</p>`
  });
  if (st.fase === 'copri') return [`${riga}${persone}${tavolo}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${daChi ? `<p>Deve dare una carta <b>${daChi}</b></p>` : ''}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', alto];
  const posso = attesa && j !== null && st.vivi[j] && j !== a.u && mio.m.includes('silenzio'), si = c => dare || gioca && (SOLE.includes(c) || tante(c) > 1) || posso && c === 'silenzio';
  // prima quelle che si possono giocare, i dolci in fondo
  const tipi = [...new Set(mio.m)].sort((x, y) => si(y) - si(x) || DOLCI.includes(x) - DOLCI.includes(y));
  const mano = `<div class="tv-mano nn-mano${gioca || dare || posso ? '' : ' ferma'}">${tipi.map(c => carta(c, { n: tante(c), tasto: true, si: si(c), nuova: mio.u === c, tieni: TIENI.includes(c) })).join('')}</div>`;
  const cosa = fuori ? 'Sei fuori: guarda chi la sveglia!' : dare ? `Scegli la carta da dare ${daChi}.` : gioca ? tipi.some(si) ? 'Gioca le carte che <b>brillano</b>, quante ne vuoi. Poi <b>pesca</b>.' : 'Niente da giocare: <b>pesca</b>.' : posso ? 'Vuoi annullarla? Decidi in fretta!' : attesa ? a.n > 3 ? 'Butta cinque carte diverse e ne riprende una già giocata.' : a.n > 2 ? TRE : a.n > 1 ? DUE : CARTE[a.c][1] : 'Non tocca a te. Tocca una carta per leggere cosa fa.';
  return [`${riga}${persone}${tavolo}${fuori ? '' : mano}${gioca && tipi.length > 4 && Object.values(st.scarti || {}).some(q => q > 0) ? '<button class="btn alt" id="cinque">Butta 5 carte diverse<small>e riprendi una carta già giocata</small></button>' : ''}`,
    `${T.tavolo.spiega(cosa)}${posso ? '<button class="btn big vieta" id="sil" data-x="silenzio">Annulla!</button>' : gioca || dare ? '<button class="btn big" id="ok"></button><button class="btn alt" id="due" hidden></button><button class="btn alt" id="tre" hidden></button>' : ''}`, (el, tocca) => {
      alto(el);
      const b = el.querySelector('#ok'), due = el.querySelector('#due'), tre = el.querySelector('#tre'), scarti = ORDINE.filter(c => (st.scarti || {})[c] > 0);
      const manda = x => { if (!document.querySelector('#sheet').hidden) T.closeSheet(); if (b) { b.disabled = true; b.dataset.fermo = 1; } tocca(x); };
      const metti = (t, s, fn, no) => { t.hidden = !s; t.innerHTML = s; t.onclick = fn; t.disabled = !!no; };
      const testo = (c, va) => {
        if (!b) return;
        const n = c ? tante(c) : 0;
        if (dare) return metti(b, c ? `Dai «${CARTE[c][0]}»` : 'Scegli una carta', () => manda(['dai', c]), !c);
        const coppia = () => persona('A chi rubi una carta?', q => manda([2, c, q])), tris = () => persona('A chi la chiedi?', q => quale('Quale carta vuoi?', ORDINE.filter(y => mazzoHa(y)), y => manda([3, c, q, y])));
        if (!c || !va) { metti(b, st.turni > 1 ? `Pesca (ancora ${st.turni} turni)` : 'Pesca', () => manda('pesca')); metti(due, ''); return metti(tre, ''); }
        if (SOLE.includes(c)) { metti(b, `Gioca «${CARTE[c][0]}»`, () => CHI.includes(c) ? persona(CARTE[c][0] + ': a chi?', q => manda(['g', c, q]), c === 'indica') : manda(['g', c])); metti(due, n > 1 ? 'Giocane 2: ruba una carta' : '', coppia); }
        else { metti(b, 'Giocane 2: ruba una carta', coppia); metti(due, ''); }
        metti(tre, n > 2 ? 'Giocane 3: chiedi una carta' : '', tris);
      };
      tocchi(el, c => [spiega(c, tante(c)), CARTE[c][0], colore(c)], testo);
      const maz = el.querySelector('#mazzo'); if (gioca) maz.onclick = () => { maz.disabled = true; manda('pesca'); };
      const persona = (t, fn, tutti) => {
        const altri = vivi(st).filter(q => q !== k && (tutti || st.quante[q]));
        if (!altri.length) return T.avviso('Nessuno ha carte');
        T.sheet(`<h3>${t}</h3><div class="prezzi nomi">${altri.map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} <b class="tv-q">${st.quante[q]}</b></button>`).join('')}</div><button class="btn" data-close>Lascia stare</button>`, t, s =>
          s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => fn(+q.dataset.k)));
      };
      const figurine = l => l.map(c => carta(c, { tasto: true, si: true })).join('');
      const quale = (t, l, fn) => T.sheet(`<h3>${t}</h3><div class="tv-mano">${figurine(l)}</div>`, t, s => s.querySelectorAll('[data-c]').forEach(q => q.onclick = () => fn(q.dataset.c)));
      const mazzoHa = c => c === 'silenzio' ? st.cfg.tel : c === 'camomilla' || BASE[c] || st.cfg.dispetti && DISPETTI[c];
      // cinque diverse: partono i dolci, ma si possono cambiare; poi si sceglie cosa riprendere
      const cinque = () => {
        const dolci = tipi.filter(c => DOLCI.includes(c)), metti5 = [...dolci, ...tipi.filter(c => !DOLCI.includes(c)).reverse()].slice(0, 5);
        T.sheet(`<h3>Butta cinque carte diverse</h3><div class="tv-mano" id="via5">${figurine(tipi)}</div><button class="btn" id="ok5">Butta queste</button>`, 'Cinque diverse', s => {
          const o = s.querySelector('#ok5'), segna = () => { s.querySelectorAll('#via5 button').forEach(q => q.setAttribute('aria-pressed', metti5.includes(q.dataset.c))); o.disabled = metti5.length !== 5; o.textContent = metti5.length === 5 ? 'Butta queste' : `Ne servono 5 (${metti5.length})`; };
          s.querySelectorAll('#via5 button').forEach(q => q.onclick = () => { const i = metti5.indexOf(q.dataset.c); i < 0 ? metti5.push(q.dataset.c) : metti5.splice(i, 1); segna(); });
          o.onclick = () => quale('Quale riprendi?', scarti, y => manda([5, metti5, y]));
          segna();
        });
      };
      testo();
      const b5 = el.querySelector('#cinque'); if (b5) b5.onclick = cinque;
    }];
};
T.scena.gioco(g);
}
