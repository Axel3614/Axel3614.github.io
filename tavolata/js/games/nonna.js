{
// Non svegliare la nonna (0.35.0), a scena: il primo dei giochi ispirati a quelli in scatola. La meccanica è quella
// del «pesca e spera» (chi pesca la carta brutta è fuori); ambientazione, carte, testi e disegni sono nostri.
// La nonna dorme e si ruba dalla dispensa: a turno si giocano le carte che si vogliono, poi si pesca. Nel mazzo ci
// sono tante nonne quanti siete meno uno. Con la camomilla ci si salva, e la nonna torna nel mazzo dove si vuole.
// Dalla 0.36.0 ha tutto quello che c'è nella scatola: anche i dolci e le combinazioni (coppia, tris, cinque diverse).
// Il mazzo e le mani restano da chi apre (st.segreto); in fondo alla lista del mazzo c'è la prima carta da pescare.
const CARTE = {
  camomilla: ['Camomilla', 'Ti salva, da sola', 'lemon'],
  piedi: ['Punta di piedi', 'Finisci senza pescare', 'mint'],
  spinta: ['Vai avanti tu', 'Il prossimo fa due turni', 'orange'],
  sbircia: ['Sbircia', 'Vedi le prossime tre', 'sky'],
  mescola: ['Rimescola', 'Mescoli il mazzo', 'lilac'],
  piacere: ['Un piacere', 'Uno sceglie una carta da darti', 'pink'],
  tasca: ['Mani in tasca', 'Rubi una carta', 'sand'],
  fondo: ['Dal fondo', 'Peschi l\'ultima carta del mazzo', 'mint'],
  indica: ['Vai tu!', 'Due turni a chi vuoi', 'orange'],
  giro: ['Dietrofront', 'Non peschi e si gira al contrario', 'sky'],
  sistema: ['Riordina', 'Decidi l\'ordine delle prossime tre', 'lilac'],
  sotto: ['Su e giù', 'La prima e l\'ultima si scambiano', 'lemon'],
  silenzio: ['Silenzio!', 'Annulli una carta', 'coral'],
  biscotto: ['Biscotto', '', 'sky'], torta: ['Torta', '', 'mint'], gelato: ['Gelato', '', 'lemon'], ciambella: ['Ciambella', '', 'lilac'], caramella: ['Caramella', '', 'orange']
};
const DOLCI = ['biscotto', 'torta', 'gelato', 'ciambella', 'caramella'];   // da soli non fanno niente: servono per le combinazioni
const SOLE = ['piedi', 'spinta', 'sbircia', 'mescola', 'piacere', 'tasca', 'fondo', 'indica', 'giro', 'sistema', 'sotto'], CHI = ['piacere', 'tasca', 'indica'];   // CHI: serve scegliere una persona
const ORDINE = Object.keys(CARTE), ATTESA = 4000;
// quante di ogni tipo, come nella scatola; col telefono solo niente «Silenzio!», le carte in mano degli altri non si vedono
const SCATOLA = { piedi: 4, spinta: 4, piacere: 4, mescola: 4, sbircia: 5, silenzio: 5, biscotto: 4, torta: 4, gelato: 4, ciambella: 4, caramella: 4 }, DISPETTI = { tasca: 2, fondo: 3, indica: 3, giro: 3, sistema: 3, sotto: 2 };

// ---- i disegni: contorno spesso, colori pieni
const X = '#2a0f14', svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${X}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const occhiali = '<circle cx="37" cy="54" r="10" fill="#fff"/><circle cx="63" cy="54" r="10" fill="#fff"/><path d="M47 54h6" fill="none"/>';
const NONNA = f => `<circle cx="50" cy="15" r="11" fill="#d9d4e3"/><path d="M15 60c0-26 13-38 35-38s35 12 35 38c0 6-4 8-8 6H23c-4 2-8 0-8-6z" fill="#d9d4e3"/><path d="M23 56c0-17 10-23 27-23s27 6 27 23c0 22-12 36-27 36S23 78 23 56z" fill="#f6c9a0"/>${f}`;
const DISEGNI = {
  dorme: svg(NONNA('<path d="M29 54q7 6 14 0M57 54q7 6 14 0M44 75q6 4 12 0" fill="none"/><path d="M76 8h12L76 22h12" fill="none" stroke="#5ec8f2"/>')),
  nonna: svg(NONNA(`${occhiali}<circle cx="39" cy="55" r="3" fill="${X}"/><circle cx="61" cy="55" r="3" fill="${X}"/><path d="M26 39l16 5M74 39l-16 5" fill="none"/><ellipse cx="50" cy="77" rx="10" ry="8" fill="#e0263c"/>`)),
  nonno: svg(`<path d="M22 58c-10 0-12-18-2-18zM78 58c10 0 12-18 2-18z" fill="#f6c9a0"/><path d="M20 54c0-26 12-40 30-40s30 14 30 40c0 24-13 38-30 38S20 78 20 54z" fill="#f6c9a0"/><path d="M20 46c-4-10 0-20 6-24l2 22zM80 46c4-10 0-20-6-24l-2 22z" fill="#d9d4e3"/>${occhiali}<circle cx="39" cy="55" r="3" fill="${X}"/><circle cx="61" cy="55" r="3" fill="${X}"/><path d="M26 38l17 6M74 38l-17 6" fill="none"/><path d="M50 70c-6-6-20-4-24 6 8 4 18 4 24-1 6 5 16 5 24 1-4-10-18-12-24-6z" fill="#d9d4e3"/>`),
  piacere: svg('<path d="M50 88C20 66 10 48 14 32c5-16 26-18 36-1 10-17 31-15 36 1 4 16-6 34-36 56z" fill="#ff8fc7"/><circle cx="38" cy="44" r="4" fill="#2a0f14"/><circle cx="62" cy="44" r="4" fill="#2a0f14"/><path d="M42 58q8 7 16 0" fill="none"/>'),
  fondo: svg('<path d="M22 12h56v12H22zM22 28h56v12H22z" fill="#fff"/><path d="M22 44h56v12H22z" fill="#7fdba0"/><path d="M50 62v26M36 76l14 14 14-14" fill="none"/>'),
  indica: svg('<circle cx="50" cy="50" r="40" fill="#ff6b57"/><circle cx="50" cy="50" r="26" fill="#fff"/><circle cx="50" cy="50" r="11" fill="#ff6b57"/>'),
  giro: svg('<path d="M36 28h26a22 22 0 0 1 0 44H26" fill="none" stroke-width="19"/><path d="M36 28h26a22 22 0 0 1 0 44H26" fill="none" stroke="#fff" stroke-width="9"/><path d="M32 54L10 72l22 18z" fill="#fff"/>'),
  sistema: svg('<path d="M8 30h24v42H8z" fill="#fff"/><path d="M38 20h24v42H38z" fill="#ffd23f"/><path d="M68 30h24v42H68z" fill="#fff"/><path d="M20 84h58M70 76l10 8-10 8" fill="none"/>'),
  sotto: svg('<path d="M32 86V24M68 14v62" fill="none" stroke-width="17"/><path d="M32 86V30M68 14v56" fill="none" stroke="#fff" stroke-width="7"/><path d="M14 34l18-24 18 24zM50 66l18 24 18-24z" fill="#fff"/>'),
  biscotto: svg('<path d="M50 12c4 12 12 16 22 14 2 10 6 14 16 16 2 26-14 46-38 46S12 72 12 50s16-38 38-38z" fill="#d99a5b"/><path d="M36 36v.1M56 46v.1M34 60v.1M54 70v.1M72 58v.1" fill="none" stroke-width="11"/>'),
  torta: svg('<circle cx="70" cy="18" r="8" fill="#e0263c"/><path d="M10 46L68 26c14 2 22 10 22 20z" fill="#fff"/><path d="M10 46h80v36H10z" fill="#f2c48d"/><path d="M10 60h80v8H10z" fill="#ff6b57"/>'),
  gelato: svg('<path d="M28 48h44L50 94z" fill="#f2c48d"/><path d="M40 60l14 20M60 60L46 80" fill="none"/><path d="M24 48c-4-24 10-40 26-40s30 16 26 40c-6 6-10 0-14 0s-6 6-12 6-8-6-12-6-8 6-14 0z" fill="#ff8fc7"/>'),
  ciambella: svg('<circle cx="50" cy="50" r="39" fill="#f2c48d"/><path d="M50 17c20 0 34 14 33 32-4 9-11 3-16 8s-12 3-18 8-13-2-18 1-14-7-14-17c0-18 13-32 33-32z" fill="#ff8fc7"/><circle cx="50" cy="48" r="11" fill="#fff"/><path d="M33 33l5 5M61 27l-3 6M73 44l-6 1" fill="none" stroke="#fff"/>'),
  caramella: svg('<path d="M28 50L8 32v36zM72 50l20-18v36z" fill="#5ec8f2"/><circle cx="50" cy="50" r="26" fill="#ff6b57"/><path d="M38 38c6 8 6 16 0 24M56 32c8 12 8 24 0 36" fill="none" stroke="#fff"/>'),
  camomilla: svg('<path d="M36 10q-6 8 0 16M54 10q-6 8 0 16" fill="none" stroke="#fff"/><path d="M72 46h8a11 11 0 0 1 0 24h-9" fill="none"/><path d="M14 36h60v24c0 16-10 26-24 26H38C24 86 14 76 14 60z" fill="#fff"/><path d="M14 46h60v-8H14z" fill="#ffd23f"/><circle cx="44" cy="64" r="6" fill="#ffd23f"/>'),
  piedi: svg('<path d="M34 10h30v42l22 14c8 6 4 22-8 22H52c-12 0-18-8-18-18z" fill="#7fdba0"/><path d="M34 10h30v14H34z" fill="#fff"/><path d="M36 74c8-4 14 2 14 12M70 58c-4 6-2 12 6 14" fill="none"/>'),
  spinta: svg('<path d="M10 40h44V20l36 30-36 30V60H10z" fill="#ff9f1c"/><path d="M20 50h22" fill="none" stroke="#fff"/>'),
  sbircia: svg('<path d="M6 50c12-20 26-30 44-30s32 10 44 30c-12 20-26 30-44 30S18 70 6 50z" fill="#fff"/><circle cx="50" cy="50" r="17" fill="#5ec8f2"/><circle cx="50" cy="50" r="6" fill="#2a0f14"/>'),
  mescola: svg('<path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#2a0f14" stroke-width="17"/><path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#b9a6ff" stroke-width="8"/><path d="M76 12l16 14-16 14zM76 58l16 14-16 14z" fill="#b9a6ff"/>'),
  tasca: svg('<circle cx="50" cy="28" r="20" fill="#f2c48d"/><circle cx="43" cy="22" r="2" fill="#2a0f14"/><circle cx="57" cy="26" r="2" fill="#2a0f14"/><path d="M14 38h72v24c0 18-16 28-36 32-20-4-36-14-36-32z" fill="#ff8fc7"/><path d="M14 38h72v12H14z" fill="#fff"/>'),
  silenzio: svg('<path d="M12 50c10-14 24-16 38-8 14-8 28-6 38 8-10 18-24 24-38 24S22 68 12 50z" fill="#ff6b57"/><path d="M12 50h76" fill="none"/><path d="M43 92V24a7 7 0 0 1 14 0v68z" fill="#f6c9a0"/>')
};

const g = {
  id: 'nonna', min: 2, max: 16, name: 'Non svegliare la nonna', color: 'lilac', meta: 'Da 2 a 16 · pesca e spera: chi la sveglia è fuori',
  icon: T.icon('<circle cx="46" cy="18" r="11"/><path d="M12 62c0-24 12-34 34-34s34 10 34 34c0 20-14 30-34 30S12 82 12 62z" opacity=".55"/><path d="M26 58q7 6 14 0M52 58q7 6 14 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M76 6h16L76 24h16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  rules: '<ol><li>La nonna dorme e voi le svuotate la dispensa. Al tuo turno giochi <b>le carte che vuoi</b>, anche nessuna, poi <b>peschi</b>.</li><li>Peschi <b>la nonna</b>? Si è svegliata: sei <b>fuori</b>!</li><li>Se hai la <b>camomilla</b> ti salvi. E rimetti la nonna nel mazzo <b>dove vuoi tu</b>, in segreto.</li><li>Vince <b>l\'ultimo</b> che resta.</li></ol><p>Tutti partono con una camomilla e quattro carte. Cosa fa ogni carta c\'è scritto sopra.</p><p><b>Combinazioni</b>: <b>due</b> carte uguali, rubi una carta a caso. <b>Tre</b> uguali, chiedi quella che vuoi. <b>Cinque</b> diverse, riprendi una carta già giocata. I dolci servono a questo.</p>',
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 6], [6, 4], [10, 3]] };
const ESP = T.scena.espansioni(g, [
  ['dispetti', 'Dispetti', 'Sedici carte nostre: Mani in tasca, Dal fondo, Vai tu!, Dietrofront, Riordina, Su e giù'],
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
  const n = nomi.length, giro = Object.entries({ ...SCATOLA, ...(cfg.dispetti ? DISPETTI : {}) }).flatMap(([c, q]) => Array(q).fill(c)).filter(c => cfg.tel || c !== 'silenzio');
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
// la carta giocata succede davvero (nessuno ha detto «Silenzio!», o si sono annullati tra loro)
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
    st.da = k; st.tocca = su; st.fase = st.cfg.tel ? 'dai' : 'copri'; st.log = `*${chi}* chiede un piacere ${T.ad(lui)} *${lui}*`; return conta(st);
  }
  if (c === 'fondo') return pesca(st, true);
  if (c === 'giro') { st.verso = -(st.verso || 1); st.log = `*${chi}* gira al contrario`; return fineTurno(st); }
  if (c === 'indica') { const t = (st.turni > 1 ? st.turni : 0) + 2; passa(st, t, c_ ? su : undefined); st.log = `*${chi}*: «Vai tu!» ${T.ad(st.nomi[st.tocca])} *${st.nomi[st.tocca]}*, ${t} turni`; return true; }
  if (c === 'sistema') { st.fase = 'sistema'; st.log = `*${chi}* riordina le prossime carte`; }
  if (c === 'sotto') { const m = S.mazzo; [m[0], m[m.length - 1]] = [m[m.length - 1], m[0]]; st.log = `*${chi}* scambia la prima e l'ultima carta`; }
  if (c === 'piedi') { st.log = `*${chi}* se ne va in punta di piedi`; return fineTurno(st); }
  if (c === 'spinta') { const t = (st.turni > 1 ? st.turni : 0) + 2; passa(st, t); st.log = `*${chi}* manda avanti *${st.nomi[st.tocca]}*: ${t} turni`; return true; }
  if (c === 'sbircia') { st.fase = 'sbircia'; st.log = `*${chi}* sbircia le prossime carte`; }
  if (c === 'mescola') { S.mazzo = T.shuffle(S.mazzo); st.log = `*${chi}* rimescola il mazzo`; }
  return conta(st);
};
const pesca = (st, fondo) => {
  const S = st.segreto, k = st.tocca, chi = st.nomi[k], c = fondo ? S.mazzo.shift() : S.mazzo.pop();
  S.nuova = null;
  if (CARTE[c]) {
    S.mani[k].push(c); S.nuova = [k, c]; st.log = `*${chi}* pesca: tutto tranquillo`; st.suono = 'tic';
    if (st.cfg.tel) return fineTurno(st);
    st.fase = 'preso';
    return conta(st);
  }
  // il nonno: la prima volta torna nel mazzo scoperto (nonnos), la seconda la camomilla non serve
  st.chi = c === 'nonna' ? 'nonna' : 'nonno';
  if (c === 'nonno' || c === 'nonna' && scarta(st, k, 'camomilla')) { st.fase = 'nonna'; st.suono = 'tempo'; return conta(st); }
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
  st.att = { c, su, u: k, no: false, n, vuole }; st.suono = 'tic'; S.nuova = null;
  if (!st.cfg.tel) return succede(st);
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return conta(st);
};

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const figura = (c, sotto = '') => `<div class="nn-carta" style="--c:var(--${CARTE[c][2]})">${DISEGNI[c]}<b>${CARTE[c][0]}</b>${sotto}</div>`;
g.scena = (st, j, capo) => {
  const k = st.tocca, chi = k === undefined ? '' : nome(st, k), mia = T.tua(st, j), mio = st.mio || { m: [] };
  const gente = `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${st.vivi[q] ? q === k ? 'y' : '' : 'x'}">${T.esc(x)} <b>${st.vivi[q] ? st.quante[q] : 'fuori'}</b></li>`).join('')}</ul>`;
  if (st.fase === 'fine') return [`<div class="nn-grande">${DISEGNI.dorme}</div><div class="who corto"><p class="lead">La dispensa è tutta di</p><p class="n">${nome(st, st.vince)}</p><p>e la nonna non lo saprà mai</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'fuori') return [`<div class="nn-grande sveglia">${DISEGNI[st.chi || 'nonna']}</div><div class="who corto falso"><p class="lead">${st.chi === 'nonno' ? 'Il nonno' : 'La nonna'} ha beccato</p><p class="n">${chi}</p><p>${j === k ? 'Sei fuori! Adesso fai il tifo' : st.chi === 'nonno' ? 'Col nonno la camomilla non serve: è fuori!' : 'Niente camomilla: è fuori!'}</p></div>${gente}`,
    mia || capo ? '<button class="btn big" id="ok" data-x="ok">Si va avanti</button>' : T.toccaRiga(st), alto];
  if (st.fase === 'nonna') return [`<div class="nn-grande sveglia">${DISEGNI[st.chi || 'nonna']}</div><div class="who corto"><p class="lead">${st.chi === 'nonno' ? 'È passato il nonno!' : 'La nonna si è svegliata!'}</p><p class="n">${chi}</p><p>${st.chi === 'nonno' ? 'per stavolta si salva: lo rimette scoperto' : 'le dà la camomilla e si salva'}</p></div>
    ${mia ? `<p class="nota">In che punto del mazzo? <b>È un segreto</b></p><div class="scelte">${POSTI.map(([t], q) => `<button data-x="metti ${q}">${t}</button>`).join('')}</div>` : gente}`, mia ? '' : `<p class="tocca">${chi} sceglie dove rimetterl${st.chi === 'nonno' ? 'o' : 'a'}</p>`, alto];
  if (st.fase === 'preso') return [`<div class="who corto"><p class="lead">Hai pescato</p></div>${mio.u ? figura(mio.u, `<small>${CARTE[mio.u][1]}</small>`) : ''}`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>'];
  const brutta = c => `<div class="nn-carta brutta">${DISEGNI[c === 'nonna' ? c : 'nonno']}<b>${c === 'nonna' ? 'La nonna!' : 'Il nonno!'}</b></div>`;
  if (st.fase === 'sistema' && mia) return [`<p class="say piccolo">Toccale nell'ordine che vuoi tu</p><div class="nn-tre">${(mio.s || []).map((c, i) => `<button data-i="${i}" aria-pressed="false"><span>&nbsp;</span>${CARTE[c] ? figura(c) : brutta(c)}</button>`).join('')}</div>`, '<button class="btn big" id="ok" disabled>Rimettile così</button>', (el, tocca) => {
    const l = [...el.querySelectorAll('.nn-tre button')], b = el.querySelector('#ok'), p = [];
    l.forEach(q => q.onclick = () => { const i = +q.dataset.i, d = p.indexOf(i); d < 0 ? p.push(i) : p.splice(d, 1); T.tone(520, .05); l.forEach(y => { const v = p.indexOf(+y.dataset.i); y.setAttribute('aria-pressed', v >= 0); y.firstElementChild.textContent = v < 0 ? '\u00a0' : v ? `${v + 1}ª` : 'La prima'; }); b.disabled = p.length < l.length; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; tocca('ordina ' + p.join(' ')); };
  }];
  if (st.fase === 'sbircia' && mia) return [`<p class="say piccolo">Le prossime carte</p><div class="nn-tre">${(mio.s || []).map((c, i) => `<div><span>${i ? `${i + 1}ª` : 'La prima'}</span>${CARTE[c] ? figura(c) : brutta(c)}</div>`).join('')}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>'];
  const rischio = Math.max(1, Math.round(st.mazzo / Math.max(1, st.nonne)));
  const tavolo = `<div class="dub nn"><div class="nn-mazzo" role="img" aria-label="Il mazzo: ${st.mazzo} carte">${st.cima ? DISEGNI.nonno : DISEGNI.dorme}<b>${st.mazzo}</b></div><div><p class="frase">${T.detto(st.log)}</p><p class="nota">${st.cima ? '<b>La prossima carta è il nonno!</b>' : `Nonne nel mazzo: <b>${st.nonne}</b> · una carta su <b>${rischio}</b>`}</p></div></div>`;
  if (st.fase === 'copri') return [`${tavolo}${gente}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${Number.isInteger(st.da) ? `<p>Deve dare una carta ${T.ad(st.nomi[st.da])} <b>${nome(st, st.da)}</b></p>` : st.turni > 1 ? `<p>Deve fare <b>${st.turni} turni</b></p>` : ''}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', alto];
  const tipi = [...new Set(mio.m)], tante = c => mio.m.filter(y => y === c).length, dare = mia && st.fase === 'dai', attesa = st.fase === 'attesa', a = st.att, gioca = mia && st.fase === 'turno';
  const posso = attesa && j !== null && st.vivi[j] && j !== a.u && mio.m.includes('silenzio');
  // i dolci stanno in una riga di figurine, le altre carte con scritto cosa fanno
  const tasto = c => { const n = tante(c), d = DOLCI.includes(c); return `<button data-c="${c}" style="--c:var(--${CARTE[c][2]})" class="${mio.u === c ? 'nuova' : ''}" aria-pressed="false"${d ? ` aria-label="${CARTE[c][0]}, ${n}"` : ''}${dare || gioca && (SOLE.includes(c) || n > 1) ? '' : ' disabled'}><i>${DISEGNI[c]}</i>${d ? `<b>${n > 1 ? `×${n}` : '&nbsp;'}</b>` : `<span><b>${CARTE[c][0]}${n > 1 ? ` ×${n}` : ''}</b><small>${CARTE[c][1]}</small></span>`}</button>`; };
  const dolci = tipi.filter(c => DOLCI.includes(c)), mano = `<div class="nn-mano">${tipi.filter(c => !DOLCI.includes(c)).map(tasto).join('')}</div>${dolci.length ? `<div class="nn-mano nn-dolci">${dolci.map(tasto).join('')}</div>` : ''}`;
  const sopra = attesa ? `<div class="card scheda nn-att${a.no ? ' no' : ''}" style="--c:var(--${CARTE[a.c][2]})"><span class="k">${chi} gioca</span><span class="t">${titolo(a)}${a.su >= 0 ? ` ${T.ad(st.nomi[a.su])} ${nome(st, a.su)}` : ''}</span>${a.vuole ? `<span class="k">Vuole: ${CARTE[a.vuole][0]}</span>` : ''}<span class="k">${a.u !== k || a.no ? `${nome(st, a.u)}: Silenzio! ${a.no ? 'Annullata' : 'Vale di nuovo'}` : 'Qualcuno dice «Silenzio!»?'}</span><p class="barra" data-p aria-hidden="true"></p></div>` : tavolo;
  const fuori = j !== null && !st.vivi[j], daChi = Number.isInteger(st.da) ? `${T.ad(st.nomi[st.da])} ${nome(st, st.da)}` : '';
  // prima le proprie carte: in tanti i nomi le spingerebbero sotto
  return [`${sopra}${dare ? `<p class="nota">Quale carta dai <b>${daChi}</b>?</p>` : ''}${fuori ? '<p class="nota"><b>Sei fuori.</b> Guarda chi la sveglia!</p>' : mano}${gente}`,
    posso ? '<button class="btn big vieta" id="sil" data-x="silenzio">Silenzio!</button>' : attesa ? '<p class="tocca">Un attimo…</p>' : gioca || dare ? '<button class="btn big" id="ok"></button><button class="btn alt" id="due" hidden></button><button class="btn alt" id="tre" hidden></button>' : st.fase === 'sbircia' ? `<p class="tocca">${chi} sta sbirciando</p>` : st.fase === 'sistema' ? `<p class="tocca">${chi} riordina le carte</p>` : st.fase === 'dai' ? `<p class="tocca">${chi} sceglie cosa dare ${daChi}</p>` : T.toccaRiga(st), (el, tocca) => {
      alto(el);
      const b = el.querySelector('#ok'), due = el.querySelector('#due'), tre = el.querySelector('#tre');
      if (!(gioca || dare) || !b) return;
      let scelta = null;
      const scarti = ORDINE.filter(c => (st.scarti || {})[c] > 0);
      const metti = (t, s, fn) => { t.hidden = !s; t.textContent = s; t.onclick = fn; };
      const l = [...el.querySelectorAll('.nn-mano button')], testo = () => {
        const c = scelta, n = c ? tante(c) : 0;
        if (dare) { metti(b, c ? `Dai «${CARTE[c][0]}»` : 'Scegli una carta', () => manda(['dai', c])); b.disabled = !c; return; }
        const coppia = () => persona('A chi rubi una carta?', q => manda([2, c, q])), tris = () => persona('A chi la chiedi?', q => quale('Quale carta vuoi?', ORDINE.filter(y => mazzoHa(y)), y => manda([3, c, q, y])));
        if (!c) { metti(b, st.turni > 1 ? `Pesca (ancora ${st.turni} turni)` : 'Pesca!', () => manda('pesca')); metti(due, tipi.length > 4 && scarti.length ? 'Cinque diverse: riprendi una carta' : '', cinque); return metti(tre, ''); }
        if (SOLE.includes(c)) { metti(b, `Gioca «${CARTE[c][0]}»`, () => CHI.includes(c) ? persona(CARTE[c][0] + ': a chi?', q => manda(['g', c, q]), c === 'indica') : manda(['g', c])); metti(due, n > 1 ? 'Coppia: ruba una carta' : '', coppia); }
        else { metti(b, 'Coppia: ruba una carta', coppia); metti(due, ''); }
        metti(tre, n > 2 ? 'Tris: chiedi una carta' : '', tris);
      };
      l.forEach(c => c.onclick = () => { scelta = scelta === c.dataset.c ? null : c.dataset.c; l.forEach(y => y.setAttribute('aria-pressed', y.dataset.c === scelta)); T.tone(520, .05); testo(); });
      const manda = x => { if (!document.querySelector('#sheet').hidden) T.closeSheet(); b.disabled = true; b.dataset.fermo = 1; tocca(x); };
      const persona = (t, fn, tutti) => {
        const altri = vivi(st).filter(q => q !== k && (tutti || st.quante[q]));
        if (!altri.length) return T.avviso('Nessuno ha carte');
        T.sheet(`<h3>${t}</h3><div class="prezzi nomi">${altri.map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} (${st.quante[q]})</button>`).join('')}</div><button class="btn" data-close>Lascia stare</button>`, t, s =>
          s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => fn(+q.dataset.k)));
      };
      const figurine = l => l.map(c => `<button data-c="${c}" style="--c:var(--${CARTE[c][2]})"><i>${DISEGNI[c]}</i><span><b>${CARTE[c][0]}</b></span></button>`).join('');
      const quale = (t, l, fn) => T.sheet(`<h3>${t}</h3><div class="nn-mano">${figurine(l)}</div>`, t, s => s.querySelectorAll('[data-c]').forEach(q => q.onclick = () => fn(q.dataset.c)));
      const mazzoHa = c => c === 'silenzio' ? st.cfg.tel : st.cfg.dispetti || !DISPETTI[c];
      // cinque diverse: partono i dolci, ma si possono cambiare; poi si sceglie cosa riprendere
      const cinque = () => {
        const metti5 = [...dolci, ...tipi.filter(c => !DOLCI.includes(c)).reverse()].slice(0, 5);
        T.sheet(`<h3>Butta cinque carte diverse</h3><div class="nn-mano" id="via5">${figurine(tipi)}</div><button class="btn" id="ok5">Butta queste</button>`, 'Cinque diverse', s => {
          const o = s.querySelector('#ok5'), segna = () => { s.querySelectorAll('#via5 button').forEach(q => q.setAttribute('aria-pressed', metti5.includes(q.dataset.c))); o.disabled = metti5.length !== 5; o.textContent = metti5.length === 5 ? 'Butta queste' : `Ne servono 5 (${metti5.length})`; };
          s.querySelectorAll('#via5 button').forEach(q => q.onclick = () => { const i = metti5.indexOf(q.dataset.c); i < 0 ? metti5.push(q.dataset.c) : metti5.splice(i, 1); segna(); });
          o.onclick = () => quale('Quale riprendi?', scarti, y => manda([5, metti5, y]));
          segna();
        });
      };
      testo();
    }];
};
T.scena.gioco(g);
}
