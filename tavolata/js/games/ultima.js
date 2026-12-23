{
// Ultima! (0.36.0), a scena: le carte colorate. Tutte le carte e le regole della scatola (112 carte, sfida al più
// quattro, chi non dice «Ultima!», i punti), con nome, frutti e disegni nostri; più due espansioni nostre.
// Una carta è scritta in due lettere: il colore (r l v b, j = jolly) e cosa fa. Il mazzo e le mani restano da chi apre.
const COLORI = { r: ['rosso', 'red'], l: ['giallo', 'lemon'], v: ['verde', 'prato'], b: ['blu', 'blu'] }, CC = Object.keys(COLORI);
const X = '#2a0f14', svg = d => `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${X}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const FRUTTI = {
  r: svg('<path d="M13 24C14 14 20 8 30 5M27 24C26 15 27 10 30 5" fill="none"/><circle cx="12" cy="28" r="8" fill="#ff6b57"/><circle cx="28" cy="29" r="8" fill="#ff6b57"/>'),
  l: svg('<path d="M5 22c2-10 10-15 18-14 3 0 5-2 8-3l1 6c4 5 3 13-3 19-6 5-14 5-18 2-3 0-5 1-7 1 0-3 2-5 2-6-1-2-1-3-1-5z" fill="#ffe680"/>'),
  v: svg('<path d="M20 12c0-4 2-7 5-8" fill="none"/><path d="M20 10c5 0 6 5 7 9 2 4 5 6 5 10 0 6-6 8-12 8S8 35 8 29c0-4 3-6 5-10 1-4 2-9 7-9z" fill="#8fe06a"/>'),
  b: svg('<circle cx="14" cy="25" r="10" fill="#7fa4ff"/><circle cx="28" cy="18" r="9" fill="#7fa4ff"/><path d="M11 22l3 3 3-3M25 15l3 3 3-3" fill="none"/>')
};
// segno sulla carta, nome, cosa fa. Quelle col pallino (p) sono le nostre espansioni
const CARTE = {
  S: ['✋', 'Stop', 'Il prossimo salta il turno'],
  G: ['⇄', 'Dietrofront', 'Si gira dall\'altra parte'],
  '+': ['+2', 'Più due', 'Il prossimo pesca 2 e salta'],
  jC: ['', 'Cambia colore', 'Scegli tu il colore'],
  j4: ['+4', 'Più quattro', 'Il prossimo pesca 4. Se hai il colore di prima è un bluff!'],
  jM: ['🌀', 'Rimescola le mani', 'Tutte le carte insieme, mescolate e ridate'],
  jU: ['✍️', 'Regola vostra', 'Esce una regola a sorpresa: qualcuno pesca 2'],
  X: ['🧹', 'Pulizia', 'Butti tutte le tue carte di questo colore', 1],
  A: ['👑', 'Ancora io', 'Saltano tutti: giochi di nuovo tu', 1],
  T: ['🌧️', 'Piove', 'Tutti gli altri pescano una carta', 1],
  jD: ['🎲', 'Dado', 'Il prossimo pesca quello che dice il dado', 1],
  jW: ['🤝', 'Scambio', 'Scambi le carte con chi vuoi', 1],
  jR: ['🏓', 'Rimbalzo', 'Se devi pescare, pesca chi te l\'ha tirata', 1],
  jQ: ['🎁', 'Regalo', 'Dai due carte a caso a chi vuoi', 1]
};
const jolly = c => c[0] === 'j', tipo = c => jolly(c) ? c : c[1];
const valore = c => jolly(c) ? 'C4'.includes(c[1]) ? 50 : 40 : CARTE[c[1]] ? 20 : +c[1];
const nomeCarta = c => jolly(c) ? CARTE[c][1] : `${CARTE[c[1]] ? CARTE[c[1]][1] : c[1]} ${COLORI[c[0]][0]}`;
const ORDINE = 'rlvbj', ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(a[0]) - ORDINE.indexOf(b[0]) || a.localeCompare(b));
const faccia = c => { const s = CARTE[tipo(c)] ? CARTE[tipo(c)][0] : c[1]; return `${jolly(c) ? `<i class="q">${CC.map(k => FRUTTI[k]).join('')}</i>` : `<i>${FRUTTI[c[0]]}</i>`}${s ? `<b class="${s.length > 1 && s[0] !== '+' ? 'e' : ''}">${s}</b>` : ''}`; };
const carta = (c, k = '') => `<div class="ut c-${c[0]} ${k}" role="img" aria-label="${nomeCarta(c)}">${faccia(c)}</div>`;
const colore = k => `<span class="ut-col c-${k}">${FRUTTI[k]}${COLORI[k][0]}</span>`;

// 112 carte come nella scatola: per colore uno 0, due di ogni 1-9, Stop, Dietrofront e Più due; poi i jolly
const mazzo = (n, pazze) => {
  const m = [...CC.flatMap(k => [...'0112233445566778899SSGG++'].map(x => k + x)), ...[...'CCCC4444MUUU'].map(x => 'j' + x), ...(pazze ? [...CC.flatMap(k => [...'XAT'].map(x => k + x)), ...[...'DDWWRRQQ'].map(x => 'j' + x)] : [])];
  return T.shuffle(n > 10 ? [...m, ...m] : m);   // la scatola arriva a 10 persone: oltre, due mazzi
};

const g = {
  id: 'ultima', min: 2, max: 16, name: 'Ultima!', color: 'red', meta: 'Da 2 a 16 · stesso colore o stesso numero, e grida «Ultima!»',
  icon: T.icon('<rect x="14" y="14" width="46" height="66" rx="9" opacity=".45" transform="rotate(-12 37 47)"/><path d="M44 16h36a9 9 0 0 1 9 9v52a9 9 0 0 1-9 9H44a9 9 0 0 1-9-9V25a9 9 0 0 1 9-9zm14 10v30h9V26zm0 38v10h9V64z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Metti una carta con lo <b>stesso colore</b>, lo <b>stesso numero</b> o lo stesso segno di quella in mezzo. I jolly vanno sempre.</li><li>Non ne hai? <b>Peschi</b>: se va bene la giochi subito, se no passi.</li><li>Quando resti con <b>una carta</b> tocca «<b>Ultima!</b>» prima che giochi il prossimo. Se ti beccano, ne peschi 2.</li><li>Ti hanno dato un <b>+4</b>? Se pensi che bluffi, <b>sfidalo</b>: se aveva il colore, ne pesca 4 lui. Se no, tu 6.</li><li>Chi finisce le carte prende i <b>punti</b> di quelle rimaste agli altri.</li></ol><p>Tocca una carta e leggi cosa fa.</p>',
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 7], [11, 5]], goal: [[0, 500], [5, 200], [9, 1]] };
// le espansioni: spente, è il gioco della scatola
const ESP = T.scena.espansioni(g, [
  ['pazze', 'Carte pazze', 'Venti carte nostre: Pulizia, Ancora io, Piove, Dado, Scambio, Rimbalzo, Regalo'],
  ['somma', 'I più si sommano', 'A un +2 si risponde con un +2 o un +4: paga chi non ne ha più'],
  ['sette', 'Sette e zero', 'Col 7 scambi le carte con chi vuoi, con lo 0 girano tutte'],
  ['volo', 'Al volo', 'Hai la carta identica? Giocala anche se non tocca a te. Solo coi telefoni di tutti'],
  ['finche', 'Pesca finché va', 'Se non puoi giocare peschi finché esce una carta buona']
]);
g.righe = c => ESP.riga() + T.segAuto('Quando si vince?', 'goal', [[1, 'Una mano'], [200, '200 punti'], [500, '500 punti']], c.goal) + T.segAuto('Carte a testa', 'carte', [[5, '5'], [7, '7'], [10, '10']], c.carte);
g.leggi = () => ({ goal: +(T.segv('goal') || 200), carte: +(T.segv('carte') || 7), tel: T.on('tel'), ...ESP.leggi() });

const via = (st, k) => (st.via || []).includes(k);
const nome = (st, k) => T.esc(st.nomi[k]);
const qui = st => st.nomi.map((_, k) => k).filter(k => !via(st, k));
const quante = n => n === 1 ? 'una carta' : `${n} carte`;
// il prossimo, nel verso in cui si gira
const segue = (st, k) => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((k + q * st.verso) % n + n) % n; if (!via(st, x)) return x; } return k; };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; return true; };
// tocca a k: col telefono solo prima la copertina
const tocca = (st, k) => { st.tocca = k; st.fase = !st.cfg.tel ? 'copri' : st.pesca ? 'paga' : 'turno'; st.segreto.nuova = null; return conta(st); };
const pescaUna = st => {
  const S = st.segreto;
  if (!S.mazzo.length && S.scarti.length > 1) { const c = S.scarti.pop(); S.mazzo = T.shuffle(S.scarti); S.scarti = [c]; }
  return S.mazzo.pop();
};
const prendi = (st, k, n) => {
  let p = 0;
  for (let c; p < n && (c = pescaUna(st)); p++) st.segreto.mani[k].push(c);
  if (p) { st.detto[k] = false; if (st.zitto === k) st.zitto = null; }
  return p;
};
// le mani cambiate di posto: chi si ritrova con una carta non deve dire niente
const mescolate = st => { st.zitto = null; st.detto = st.segreto.mani.map(m => m.length === 1); };
const daMano = st => {
  const m = mazzo(st.nomi.length, st.cfg.pazze), mani = st.nomi.map(() => m.splice(-st.cfg.carte));
  // la prima in mezzo: niente +4 né carte strane, tornano nel mazzo
  let i = m.length - 1;
  while (i > 0 && !/^([rlvb][0-9SG+]|jC)$/.test(m[i])) i--;
  const c = m.splice(i, 1)[0], p = st.apre;
  Object.assign(st, { verso: 1, cima: c, colore: jolly(c) ? '' : c[0], pesca: 0, da: -1, dado: 0, zitto: null, detto: st.nomi.map(() => false), e: null, frase: null, segreto: { mazzo: m, scarti: [c], mani, nuova: null, bluff: false } });
  st.log = `Si comincia: tocca ${T.ad(st.nomi[p])} *${st.nomi[p]}*`;
  tocca(st, p);
  // se la prima è una carta speciale vale già per chi comincia
  if (c === 'jC') { st.fase = 'colore'; st.log = `Il primo colore lo sceglie *${st.nomi[p]}*`; }
  if (c[1] === 'S') { tocca(st, segue(st, p)); st.log = `Si comincia con uno Stop: *${st.nomi[p]}* salta`; }
  if (c[1] === 'G') { st.verso = -1; tocca(st, qui(st).length > 2 ? segue(st, p) : p); st.log = 'Si comincia con un Dietrofront: si gira al contrario'; }
  if (c[1] === '+') { prendi(st, p, 2); tocca(st, segue(st, p)); st.log = `Si comincia con un Più due: *${st.nomi[p]}* pesca 2 e salta`; }
  return true;
};
g.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, punti: nomi.map(() => 0), mano: 1, apre: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) }; daMano(st); return st; };
g.aggiungi = (st, x) => { st.nomi.push(x); st.punti.push(0); st.vinte.push(0); st.detto.push(false); st.segreto.mani.push([]); if (!st.finita) prendi(st, st.nomi.length - 1, st.cfg.carte); conta(st); };
g.privato = (st, j) => { const k = j === null ? st.tocca : j, { mani, nuova } = st.segreto; return { m: ordina(mani[k] || []), u: nuova && nuova[0] === k ? nuova[1] : null }; };

const vale = (st, c) => jolly(c) || c[0] === st.colore || !jolly(st.cima) && c[1] === st.cima[1];
// cosa si può rispondere quando si deve pescare
const risponde = (st, c) => st.cfg.pazze && c === 'jR' || st.cfg.somma && (c === 'j4' || c[1] === '+' && st.cima !== 'j4');
// la carta c si può giocare adesso dal posto j? (nuova: la carta appena pescata, dopo aver pescato vale solo quella)
const va = (st, j, c, nuova) => T.tua(st, j)
  ? st.fase === 'turno' ? vale(st, c) : st.fase === 'paga' ? risponde(st, c) : st.fase === 'pescata' && c === nuova && vale(st, c)
  : st.cfg.volo && st.fase === 'turno' && !jolly(c) && c === st.cima;
// bisogna scegliere uno con cui scambiare o a cui regalare? (n: le carte in mano, questa compresa; per regalare ne serve una in più)
const conChi = (st, c, n) => c === 'jQ' ? n > 2 : n > 1 && (c === 'jW' || st.cfg.sette && !jolly(c) && c[1] === '7');

const gioca = (st, k, c, col, su) => {
  const S = st.segreto, m = S.mani[k], chi = `*${st.nomi[k]}*`, t = tipo(c), paga = st.fase === 'paga';
  if (jolly(c) && !CC.includes(col)) return;
  const con = conChi(st, c, m.length);
  if (con && !(Number.isInteger(su) && su !== k && st.nomi[su] && !via(st, su))) return;
  const dopoPescato = st.fase === 'pescata', volo = k !== st.tocca, prima = st.colore;
  if (st.zitto !== null && st.zitto !== k) st.zitto = null;   // il prossimo ha giocato: non lo si becca più
  m.splice(m.indexOf(c), 1); S.scarti.push(c); S.nuova = null;
  S.bluff = c === 'j4' && m.some(x => x[0] === prima);
  st.cima = c; st.colore = jolly(c) ? col : c[0]; st.tocca = k; st.frase = null; st.suono = CARTE[t] ? 'si' : 'tic';
  let log = `${chi} ${volo ? 'al volo gioca' : dopoPescato ? 'pesca e gioca' : 'gioca'} *${nomeCarta(c)}*${jolly(c) ? `, ora è *${COLORI[col][0]}*` : ''}`;
  if (t === 'X') { const via2 = m.filter(x => x[0] === c[0]); S.mani[k] = m.filter(x => x[0] !== c[0]); S.scarti.unshift(...via2); if (via2.length) log += ` e ne butta altre ${via2.length}`; }
  const n = S.mani[k].length, p = segue(st, k), poi = st.nomi[p];
  if (n === 1 && (st.detto[k] || !st.cfg.tel && t === 'X')) { log += '. *Ultima!*'; st.detto[k] = true; }
  else if (n === 1) { st.zitto = k; st.zt = Date.now(); }
  else { st.detto[k] = false; if (st.zitto === k) st.zitto = null; }
  // ha finito: se l'ultima fa pescare, il prossimo pesca prima di contare
  if (!n) {
    const altre = (paga ? st.pesca : 0) + ({ '+': 2, j4: 4, jD: 1 + T.rnd(6) }[t] || 0), su2 = t === 'jR' && paga ? st.da : p;
    if (altre) { prendi(st, su2, altre); log += `. *${st.nomi[su2]}* ne pesca ancora ${altre}`; }
    st.pesca = 0; st.log = log;
    return chiude(st, k);
  }
  const scambia = q => { [S.mani[k], S.mani[q]] = [S.mani[q], S.mani[k]]; mescolate(st); };
  let a = p;
  if (t === 'S') { a = segue(st, p); log += `: *${poi}* salta`; }
  if (t === 'G') { st.verso *= -1; a = qui(st).length < 3 ? k : segue(st, k); }
  if (t === '+' && !st.cfg.somma && !st.cfg.pazze) { prendi(st, p, 2); a = segue(st, p); log += `: *${poi}* pesca 2 e salta`; }
  else if (t === '+' || t === 'j4') { st.pesca += t === '+' ? 2 : 4; st.da = k; }
  if (t === 'jD') { st.dado = 1 + T.rnd(6); st.pesca += st.dado; st.da = k; log += `. Il dado dice *${st.dado}*`; }
  if (t === 'jR' && paga) { a = st.da; st.da = k; log += `: tocca ${T.ad(st.nomi[a])} *${st.nomi[a]}* pescare`; }
  if (t === 'A') { a = k; log += ': saltano tutti'; }
  if (t === 'T') { qui(st).forEach(q => { if (q !== k) prendi(st, q, 1); }); log += ': una carta a tutti gli altri'; }
  if (con && t !== 'jQ') { scambia(su); log += `: scambia le carte con *${st.nomi[su]}*`; }
  if (t === '0' && st.cfg.sette) { const l = qui(st), v = l.map(q => S.mani[q]); l.forEach((q, i) => { S.mani[l[((i + st.verso) % l.length + l.length) % l.length]] = v[i]; }); mescolate(st); log += ': girano le carte di tutti'; }
  if (con && t === 'jQ') { const h = T.shuffle(S.mani[k]), r = h.splice(0, Math.min(2, h.length - 1)); S.mani[k] = h; S.mani[su].push(...r); st.detto[su] = false; if (st.zitto === su) st.zitto = null; if (h.length === 1 && st.zitto !== k && !st.detto[k]) { st.zitto = k; st.zt = Date.now(); } log += `: regala ${quante(r.length)} ${T.ad(st.nomi[su])} *${st.nomi[su]}*`; }
  // tutte le mani insieme, mescolate e ridate a partire dal prossimo
  if (t === 'jM') { const l = qui(st), h = T.shuffle(l.flatMap(q => S.mani[q])); l.forEach(q => { S.mani[q] = []; }); for (let q = p; h.length; q = segue(st, q)) S.mani[q].push(h.pop()); mescolate(st); }
  st.log = log;
  if (t === 'jU') { st.fase = 'regola'; st.frase = T.mazzo('ultimo', 'ultimo').next(); return conta(st); }
  return tocca(st, a);
};
// fine della mano: i punti delle carte rimaste agli altri
const chiude = (st, k) => {
  const p = st.segreto.mani.reduce((s, m, q) => q === k ? s : s + m.reduce((a, c) => a + valore(c), 0), 0);
  st.punti[k] += p; st.e = { k, p, resti: st.segreto.mani.map(m => m.reduce((a, c) => a + valore(c), 0)) }; conta(st);
  st.zitto = null; st.suono = 'vince';
  if (st.cfg.goal > 1 && st.punti[k] < st.cfg.goal) { st.fase = 'conta'; st.tocca = undefined; return true; }
  return vince(st, k);
};
const vince = (st, k) => { st.fase = 'fine'; st.finita = true; st.vince = k; st.vinte[k]++; st.tocca = undefined; st.fine = null; return true; };
const pesca = st => {
  const S = st.segreto, k = st.tocca;
  if (st.zitto !== null && st.zitto !== k) st.zitto = null;
  let n = 0, c;
  do { if (!prendi(st, k, 1)) break; n++; c = S.mani[k][S.mani[k].length - 1]; } while (st.cfg.finche && !vale(st, c) && n < 40);
  st.log = `*${st.nomi[k]}* ${n ? `pesca ${quante(n)}` : 'passa: il mazzo è finito'}`; st.suono = 'tic';
  if (n) S.nuova = [k, c];
  if (n && (vale(st, c) || !st.cfg.tel)) { st.fase = 'pescata'; return conta(st); }
  tocca(st, segue(st, k)); if (n) S.nuova = [k, c];
  return true;
};
const tieni = st => { const { nuova } = st.segreto, k = st.tocca; st.log = `*${st.nomi[k]}* pesca e passa`; tocca(st, segue(st, k)); if (st.cfg.tel) st.segreto.nuova = nuova; return true; };
const prende = st => { const k = st.tocca, n = prendi(st, k, st.pesca); st.log = `*${st.nomi[k]}* pesca ${quante(n)} e salta`; st.pesca = 0; st.suono = 'no'; return tocca(st, segue(st, k)); };
g.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca, mia = T.tua(st, j);
  if (st.fase === 'fine') return;
  if (qui(st).length < 2) return vince(st, qui(st)[0] ?? k ?? 0);
  if (st.fase === 'conta') { if (x !== 'salta' && (x !== 'ok' || !capo)) return; st.mano++; st.apre = segue({ ...st, verso: 1 }, st.apre); return daMano(st); }
  if (x === 'salta') {
    if (st.fase === 'colore') { st.colore = T.pick(CC); return tocca(st, k); }
    if (st.fase === 'esito') return tocca(st, st.poi);
    if (st.fase === 'regola') return tocca(st, segue(st, k));
    if (st.fase === 'paga' || st.pesca) return prende(st);
    if (st.fase !== 'pescata') pesca(st);
    return st.fase === 'pescata' ? tieni(st) : true;
  }
  // «Ultima!»: con due carte prima di giocare, o appena resta una sola
  if (x === 'ultima') {
    const q = j === null ? k : j;
    if (st.detto[q] || !(st.zitto === q || mia && ['turno', 'pescata', 'paga'].includes(st.fase) && S.mani[q].length === 2)) return;
    st.detto[q] = true; if (st.zitto === q) st.zitto = null;
    st.log = `*${st.nomi[q]}*: «Ultima!»`; st.suono = 'si';
    return 'resta';
  }
  if (x === 'beccato') {
    const q = st.zitto;
    if (q === null || j === q || j !== null && Date.now() - st.zt < 1500) return;
    prendi(st, q, 2); st.log = `*${st.nomi[q]}* non ha detto «Ultima!»: pesca 2`; st.suono = 'no';
    conta(st);
    return 'resta';
  }
  if (Array.isArray(x) && x[0] === 'g') {
    const c = x[1], q = j === null ? k : j;
    return typeof c === 'string' && S.mani[q] && S.mani[q].includes(c) && va(st, j, c, S.nuova && S.nuova[1]) ? gioca(st, q, c, x[2], x[3]) : undefined;
  }
  if (st.fase === 'esito') return x === 'ok' && (mia || capo) && tocca(st, st.poi);
  if (!mia) return;
  if (st.fase === 'copri') return x === 'vedi' && (st.fase = st.pesca ? 'paga' : 'turno', st.zitto = null, true);
  if (st.fase === 'colore') { const [, c] = /^c ([rlvb])$/.exec(x) || []; if (!c) return; st.colore = c; st.log = `Si parte dal *${COLORI[c][0]}*`; return tocca(st, k); }
  if (st.fase === 'regola') {
    const [, q] = /^pesca (\d+|-)$/.exec(x) || [];
    if (!q || q !== '-' && !(+q < st.nomi.length)) return;
    if (q !== '-') prendi(st, +q, 2);
    st.log = q === '-' ? 'Nessuno pesca' : `*${st.nomi[q]}* pesca 2`; st.suono = q === '-' ? 'si' : 'no';
    return tocca(st, segue(st, k));
  }
  if (st.fase === 'turno') return x === 'pesca' && pesca(st);
  if (st.fase === 'pescata') return x === 'tieni' && tieni(st);
  if (st.fase !== 'paga') return;
  if (x === 'prendo') return prende(st);
  if (x !== 'sfido' || st.cima !== 'j4') return;
  // la sfida al più quattro: aveva una carta del colore di prima?
  const bluff = S.bluff, n = st.pesca + (bluff ? 0 : 2), chi = bluff ? st.da : k;
  prendi(st, chi, n);
  st.e = { chi: k, di: st.da, bluff, n }; st.pesca = 0; st.poi = bluff ? k : segue(st, k); st.fase = 'esito'; st.suono = bluff ? 'si' : 'no'; st.log = `*${st.nomi[chi]}* pesca ${n}`;
  return conta(st);
};

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const tavolo = st => `<div class="ut-tav"><div class="ut dorso" role="img" aria-label="Il mazzo: ${st.mazzo} carte"><span>${st.mazzo}</span></div>${carta(st.cima, 'grande' + (st.colore && jolly(st.cima) ? ' con' : ''))}
  <div>${st.colore ? colore(st.colore) : ''}<p class="frase">${T.detto(st.log)}</p></div></div>`;
const gente = st => `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${q === st.tocca ? 'y' : ''}${st.quante[q] === 1 ? ' una' : ''}">${T.esc(x)} <b class="num">${st.quante[q]}</b></li>`).join('')}</ul>`;
const dopo = st => qui(st).length > 2 && st.tocca !== undefined ? `<p class="nota">Poi tocca ${T.ad(st.nomi[segue(st, st.tocca)])} <b>${nome(st, segue(st, st.tocca))}</b></p>` : '';
const sceglieColore = (fn, titolo = 'Che colore?') => T.sheet(`<h3>${titolo}</h3><div class="ut-colori">${CC.map(k => `<button class="c-${k}" data-c="${k}">${FRUTTI[k]}${COLORI[k][0]}</button>`).join('')}</div>`, titolo, s => s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => fn(b.dataset.c)));
g.scena = (st, j, capo) => {
  const k = st.tocca, chi = k === undefined ? '' : nome(st, k), mia = T.tua(st, j), mio = st.mio || { m: [] };
  const punteggi = y => st.cfg.goal > 1 ? T.punteggi(st, st.punti, y) : '';
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">${st.e && st.e.k === st.vince ? 'Ultima! Vince' : 'Vince'}</p><p class="n">${nome(st, st.vince)}</p>${st.e && st.cfg.goal < 2 ? `<p>agli altri restavano <b>${st.e.p}</b> punti</p>` : ''}</div>${punteggi(st.vince)}${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano}</p><div class="who corto"><p class="lead">Ha finito le carte</p><p class="n">${nome(st, st.e.k)}</p><p>+${st.e.p} punti, da quello che resta agli altri</p></div>${punteggi(st.e.k)}<p class="nota">Vince chi arriva a <b>${st.cfg.goal}</b></p>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Un\'altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const beccato = st.zitto === null ? '' : j !== null && st.zitto === j ? '<button class="btn big vieta" id="ult" data-x="ultima">Ultima!</button>' : `<button class="btn alt vieta tardi" id="bec" data-x="beccato">${nome(st, st.zitto)} non ha detto «Ultima!»</button>`;
  if (st.fase === 'copri') return [`${tavolo(st)}${gente(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${st.pesca ? `<p>Deve pescarne <b>${st.pesca}</b></p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>${beccato.replace(' tardi', '')}`, alto];
  if (st.fase === 'colore') return [`${tavolo(st)}<div class="who corto"><p class="lead">Il primo colore lo sceglie</p><p class="n">${chi}</p></div>${mia ? `<div class="ut-mano">${mio.m.map(c => carta(c)).join('')}</div>` : gente(st)}`, mia ? `<div class="ut-colori">${CC.map(c => `<button class="c-${c}" data-x="c ${c}">${FRUTTI[c]}${COLORI[c][0]}</button>`).join('')}</div>` : T.toccaRiga(st), alto];
  if (st.fase === 'regola') return [`<div class="card scheda" style="--c:var(--lemon)"><span class="k">Regola vostra</span><span class="t">${T.esc(st.frase)}</span></div>
    ${mia ? `<p class="nota">Chi pesca <b>due carte</b>?</p><div class="scelte">${qui(st).map(q => `<button data-x="pesca ${q}">${nome(st, q)}</button>`).join('')}</div>` : `<p class="nota">Lo decide <b>${chi}</b></p>`}`, mia ? '<button class="btn alt" id="nessuno" data-x="pesca -">Nessuno</button>' : T.toccaRiga(st), alto];
  if (st.fase === 'esito') return [`<div class="who corto${st.e.bluff ? '' : ' falso'}"><p class="lead">${nome(st, st.e.chi)} sfida ${nome(st, st.e.di)}</p><p class="n">${st.e.bluff ? 'Bluffava!' : 'Era vero!'}</p><p>${st.e.bluff ? `Aveva il colore: pesca ${st.e.n} carte` : `Non aveva il colore: ${nome(st, st.e.chi)} ne pesca ${st.e.n}`}</p></div>${gente(st)}`,
    mia || capo ? `<button class="btn big" id="ok" data-x="ok">Tocca ${T.ad(st.nomi[st.poi])} ${nome(st, st.poi)}</button>` : T.toccaRiga(st), alto];
  // la mano: si toccano le carte che vanno, il tasto in basso cambia
  const paga = mia && st.fase === 'paga', pescata = mia && st.fase === 'pescata', buone = mio.m.filter(c => va(st, j, c, mio.u));
  const mano = pescata && j === null ? `<div class="ut-mano">${carta(mio.u, 'grande')}</div>`
    : `<div class="ut-mano${mia || buone.length ? '' : ' ferma'}${mio.m.length > 21 ? ' tantissime' : mio.m.length > 12 ? ' tante' : mio.m.length > 8 ? '' : ' poche'}">${mio.m.map(c => `<button class="ut c-${c[0]}${c === mio.u ? ' nuova' : ''}" data-c="${c}" aria-label="${nomeCarta(c)}" aria-pressed="false"${buone.includes(c) ? '' : ' disabled'}>${faccia(c)}</button>`).join('')}</div>`;
  const testo = paga ? st.cima === 'j4' ? `Devi pescarne <b>${st.pesca}</b>. Bluffa? <b>Sfidalo</b>` : `Devi pescarne <b>${st.pesca}</b>${buone.length ? ', oppure rispondi' : ''}` : pescata ? buone.length ? `Hai pescato <b>${nomeCarta(mio.u)}</b>: la giochi?` : `Hai pescato <b>${nomeCarta(mio.u)}</b>: non va` : mia ? buone.length ? 'Tocca a te: scegli una carta' : 'Tocca a te: niente che va, pesca' : buone.length ? '<b>Al volo!</b> Hai la carta identica' : `Tocca ${T.ad(st.nomi[k])} <b>${chi}</b>`;
  const base = paga ? ['prendo', `Pesca ${st.pesca}`] : pescata ? ['tieni', buone.length ? 'Tienila e passa' : 'Passa'] : mia ? ['pesca', 'Pesca'] : null;
  const due = mia && !st.detto[j === null ? k : j] && mio.m.length === 2 && buone.length ? '<button class="btn alt vieta" id="ult" data-x="ultima">Ultima!</button>' : '';
  return [`<div data-vivo>${tavolo(st)}</div><p class="nota ut-dice">${testo}</p>${mano}<div data-vivo>${gente(st)}${dopo(st)}</div>`,
    `${base ? `<button class="btn big" id="ok">${base[1]}</button>` : buone.length ? '<button class="btn big" id="ok" disabled>Tocca la carta</button>' : ''}${paga && st.cima === 'j4' ? '<button class="btn alt" id="sfido" data-x="sfido">Non ci credo: sfida</button>' : ''}<div class="gruppo" data-vivo>${beccato || due}</div>`, (el, manda) => {
      alto(el);
      const b = el.querySelector('#ok'), nota = el.querySelector('.ut-dice');
      if (!b) return;
      let scelta = null;
      const l = [...el.querySelectorAll('.ut-mano button')], invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); };
      const con = (c, col) => {
        if (!conChi(st, c, mio.m.length)) return invia(['g', c, col]);
        T.sheet(`<h3>${c === 'jQ' ? 'A chi le regali?' : 'Con chi scambi?'}</h3><div class="prezzi nomi">${qui(st).filter(q => q !== (j === null ? k : j)).map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} (${st.quante[q]})</button>`).join('')}</div>`, 'Con chi?', s => s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => { T.closeSheet(); invia(['g', c, col, +q.dataset.k]); }));
      };
      const gioco = c => { if (!jolly(c)) return con(c); sceglieColore(col => { if (conChi(st, c, mio.m.length)) return con(c, col); T.closeSheet(); invia(['g', c, col]); }); };
      l.forEach(q => q.onclick = () => {
        const c = q.dataset.c;
        if (scelta === q) return gioco(c);   // toccata due volte: via
        scelta = q; l.forEach(y => { y.classList.toggle('sel', y === q); y.setAttribute('aria-pressed', y === q); }); T.tone(520, .05);
        const d = CARTE[tipo(c)]; nota.innerHTML = d ? `<b>${d[1]}</b>: ${d[2]}` : `<b>${nomeCarta(c)}</b>`; b.disabled = false; b.textContent = 'Gioca';
      });
      if (pescata && j === null && buone.length) { b.insertAdjacentHTML('beforebegin', '<button class="btn big" id="subito">Giocala</button>'); b.classList.replace('big', 'alt'); el.querySelector('#subito').onclick = () => gioco(mio.u); }
      b.onclick = () => scelta ? gioco(scelta.dataset.c) : base && invia(base[0]);
    }];
};
T.scena.gioco(g);
}
