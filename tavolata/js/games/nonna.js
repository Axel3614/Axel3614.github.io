{
// Non svegliare la nonna (0.35.0), a scena: il primo dei giochi ispirati a quelli in scatola. La meccanica è quella
// del «pesca e spera» (chi pesca la carta brutta è fuori); ambientazione, carte, testi e disegni sono nostri.
// La nonna dorme e si ruba dalla dispensa: a turno si giocano le carte che si vogliono, poi si pesca. Nel mazzo ci
// sono tante nonne quanti siete meno uno. Con la camomilla ci si salva, e la nonna torna nel mazzo dove si vuole.
// Dalla 0.38.0 ha tutte le espansioni che esistono (docs/espansioni.md): carte, testi e disegni in data/nonna.js.
// Il mazzo e le mani restano da chi apre (st.segreto); in fondo alla lista del mazzo c'è la prima carta da pescare.
// Il tavolo: tavolo.js.
const { TIPI, CARTE, MAZZI, ZAMPA, ESPANSIONI, BUSTE } = T.data.nonna, fig = c => T.fig('nonna', c);
const DOLCI = ['biscotto', 'torta', 'gelato', 'ciambella', 'caramella'];   // da soli non fanno niente: servono per le combinazioni
const TIENI = ['camomilla', 'minestra', 'armadio', 'trappola', 'silenzio', 'occhio', 'lascia'];   // non si giocano al proprio turno: si usano da sole o quando serve
const SOLO_TEL = ['silenzio', 'occhio', 'lascia'], SUBITO = ['sistemaora', 'mescolaora', 'merenda'];   // con un telefono solo non c'è modo; coi telefoni valgono anche fuori turno
const ORDINE = Object.keys(CARTE), ATTESA = 5000;
const SOLE = ORDINE.filter(c => !DOLCI.includes(c) && !TIENI.includes(c) && !['misto', 'buona', 'nonna'].includes(c));
const BRUTTE = { nonna: 'La nonna!', nonno: 'Il nonno!', nonnos: 'Il nonno!' };
const colore = c => TIPI[CARTE[c][2]][1], carta = (c, o) => T.tavolo.carta(CARTE[c][0], fig(c), colore(c), { c, ...o });
const DUE = 'Due uguali: scegli uno e gli rubi una carta a caso.', TRE = 'Tre uguali: scegli uno e gli chiedi la carta che vuoi.';
const spiega = (c, n = 1) => DOLCI.includes(c) ? n > 2 ? TRE : n > 1 ? DUE : 'Da solo non fa niente: te ne servono due uguali.' : CARTE[c][1];
const accese = () => { const e = T.get('nonna-esp', {}); return Object.keys(ESPANSIONI).filter(x => e[x]); };
const mazzoScelto = () => { const x = T.get('nonna-mazzo', 'classico'); return MAZZI[x] ? x : 'classico'; }, mazzoDi = st => st.mz || 'classico', nomeMazzo = k => k === 'classico' ? 'Classico' : ESPANSIONI[k][0];
// le carte che si possono incontrare. mz: il mazzo; un'espansione con lo stesso nome del mazzo c'è già tutta dentro
const nelGioco = (mz, esp, tel = true) => ORDINE.filter(c => (c === 'camomilla' && mz !== 'ritorno' || c === 'minestra' && esp.includes('ritorno') || MAZZI[mz][1][c] || c === 'buona' && esp.includes('zie') || esp.includes('fortuna') && BUSTE.includes(c) || esp.some(x => x !== mz && ESPANSIONI[x][2][c])) && (tel || !SOLO_TEL.includes(c)));

const g = {
  id: 'nonna', min: 2, max: 12, name: 'Non svegliare la nonna', color: 'lilac', meta: 'Da 2 a 12 · pesca e spera: chi la sveglia è fuori',
  icon: T.icon('<circle cx="46" cy="18" r="11"/><path d="M12 62c0-24 12-34 34-34s34 10 34 34c0 20-14 30-34 30S12 82 12 62z" opacity=".55"/><path d="M26 58q7 6 14 0M52 58q7 6 14 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M76 6h16L76 24h16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  get rules() {
    // le espansioni della partita aperta (chi è entrato nella stanza di un altro non ha le sue impostazioni), se no quelle accese
    const v = T.scena.vista(), st = v && v.g === g && v.st, mz = st ? mazzoDi(st) : mazzoScelto(), esp = st ? st.esp || [] : [...new Set([...accese(), ...(mz === 'classico' ? [] : [mz])])], l = nelGioco(mz, esp).filter(c => !DOLCI.includes(c));
    return `<ol><li><b>Gioca le carte che brillano</b>, quante ne vuoi. Anche nessuna.</li><li>Poi <b>pesca</b> una carta e il turno finisce.</li><li>Peschi <b>la nonna</b>? Sei fuori! Ti salva solo la ${mz === 'ritorno' ? '<b>minestra</b>' : `<b>camomilla</b>${esp.includes('ritorno') ? ' o la <b>minestra</b>' : ''}`}: la nonna torna nel mazzo, dove decidi tu.</li><li>Vince <b>l'ultimo</b> che resta.</li></ol>
      <p><b>Quanti siete?</b> ${mz === 'classico' ? 'Fino a 10 basta il gioco classico. In 11 e in 12 si accendono da sole le espansioni che aggiungono persone.' : 'Questo mazzo va fino a 5 persone. Se siete di più, si mescola con quello classico.'}</p>${esp.map(x => `<p><b>${ESPANSIONI[x][0]}</b>: ${ESPANSIONI[x][1]}.</p>`).join('')}
      <h3>Le carte</h3><div class="tv-guida">${l.map(c => `<div>${carta(c)}<p><b>${TIPI[CARTE[c][2]][0]}</b>${CARTE[c][1]}</p></div>`).join('')}<div>${carta('torta')}<p><b>${TIPI.dolce[0]}</b>${DUE} ${TRE}</p></div></div>${mz === 'classico' ? '<p><b>Cinque carte diverse</b>: le butti e riprendi una carta già giocata.</p>' : ''}`;
  },
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 6], [6, 4], [11, 3]] };
const VOLTO = { classico: 'camomilla', nonno: 'sistema', cane: 'cestino', ritorno: 'minestra', armadio: 'armadio', zie: 'litigio', bassi: 'contro', ciabatta: 'trappola', notte: 'guardafondo', fortuna: 'gatto', rare: 'moneta' };
const ESP = T.scena.espansioni(g, [['sorpresa', 'A sorpresa', 'A ogni partita ne esce una a caso'], ...Object.entries(ESPANSIONI).map(([x, [n, d]]) => [x, n, d])], {
  pronti: [['nonna:dorme', 'Classico', 'peschi, e speri', []], ['nonna:minestra', 'Chi esce torna', 'nessuno resta a guardare', [], 'ritorno'], ['nonna:cane', 'Più dispetti', 'il cane ruba le carte', ['cane', 'nonno']], ['nonna:tesoro', 'A sorpresa', 'ogni partita una diversa', ['sorpresa']]],
  liv: { sorpresa: 0, classico: 1, nonno: 1, cane: 1, ritorno: 1, armadio: 2, zie: 2, bassi: 2, ciabatta: 2, notte: 3, fortuna: 3, rare: 3 },
  img: k => carta(VOLTO[k]), mazzo: { base: 'classico', ora: mazzoScelto, metti: k => T.set('nonna-mazzo', k), voci: Object.keys(MAZZI).map(k => [k, nomeMazzo(k), `${MAZZI[k][0]}. ${k === 'classico' ? 'Fino a 10 persone' : 'Fino a 5 persone: se siete di più si mescola col classico'}`]) }
});
g.righe = c => ESP.riga() + T.segAuto('Quanto dura?', 'carte', [[3, 'Poco'], [4, 'Il giusto'], [6, 'Tanto']], c.carte);
g.leggi = () => ({ carte: +(T.segv('carte') || 4), tel: T.on('tel'), mazzo: mazzoScelto(), ...ESP.leggi() });

const via = (st, k) => (st.via || []).includes(k), vivo = (st, k) => st.vivi[k] && !via(st, k);
const nome = (st, k) => T.esc(st.nomi[k]);
const vivi = st => st.nomi.map((_, k) => k).filter(k => vivo(st, k)), fuori = st => st.nomi.map((_, k) => k).filter(k => !st.vivi[k] && !via(st, k));
const lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} *${st.nomi[q]}*`;
const conte = (l, c) => l.filter(y => y === c).length, togli = (l, c) => { const i = l.indexOf(c); if (i >= 0) l.splice(i, 1); return i >= 0; };
const SEGNI = () => ({ buio: {}, mia: {}, gufo: {}, gatto: {}, corno: {}, quadri: {}, vetrina: {}, ferme: {} });
// cima: la prossima carta è il nonno scoperto, e lo vedono tutti
const conta = st => { const { mani, mazzo } = st.segreto; st.quante = mani.map(m => m.length); st.mazzo = mazzo.length; st.cima = mazzo[mazzo.length - 1] === 'nonnos'; return true; };

// ---- il mazzo. Le carte delle espansioni sono poche: di ognuna ce n'è almeno una, fino a metà mazzo
const UNICHE = ['armadio', 'cestino', 'cane'];   // mai doppie; i cani vanno a coppie
// quante persone aggiunge ogni espansione alle 5 della scatola base (docs/espansioni.md): 5+4+1+1+1 = 12
const PERSONE = { ritorno: 4, nonno: 1, armadio: 1, cane: 1 };
// i mazzi da soli: quante camomille (o minestre) in più finiscono nel mazzo, oltre a quella che ha ognuno
const IN_PIU = { ritorno: n => +(n === 4), zie: n => n < 5 ? 2 : 1, ciabatta: n => n < 3 ? 2 : 6 - n, fortuna: n => Math.min(2, 6 - n) };
g.inizia = (cfg, nomi, prima) => {
  // oltre le 5 persone un mazzo da solo non basta: si unisce al classico, come un'espansione
  const n = nomi.length, voluto = cfg.sorpresa || !MAZZI[cfg.mazzo] ? 'classico' : cfg.mazzo, mz = n > 5 ? 'classico' : voluto, solo = mz !== 'classico';
  const tutte = Object.keys(ESPANSIONI), esp = cfg.sorpresa ? [T.pick(tutte)] : tutte.filter(x => cfg[x] || x === voluto), partite = prima ? (prima.partite || 0) + 1 : 0;
  // fino a 10 basta il mazzo grande; oltre si accendono da sole le espansioni che aggiungono persone, quante ne servono
  const scelte = esp.length, posti = () => esp.reduce((s, x) => s + (PERSONE[x] || 0), 5);
  if (n > 10) for (const x in PERSONE) if (posti() < n && !esp.includes(x)) esp.push(x);
  const piu = esp.length - scelte;
  const tutto = o => Object.entries(o).flatMap(([c, q]) => Array(q).fill(c)), lista = o => tutto(o).filter(c => cfg.tel || !SOLO_TEL.includes(c));
  const buste = Object.fromEntries(BUSTE.slice(0, 2 + partite).map(c => [c, 3])), scatola = { ...MAZZI[mz][1], ...(mz === 'fortuna' ? buste : {}) };
  if (mz === 'ritorno' && n < 4) for (const c in scatola) scatola[c] = n < 3 ? ZAMPA[c] || 0 : scatola[c] - (ZAMPA[c] || 0);
  const giro = lista(scatola), extra = esp.filter(x => x !== mz).flatMap(x => lista({ ...ESPANSIONI[x][2], ...(x === 'fortuna' ? buste : {}) }));
  // «Tanto» è almeno la scatola intera; un mazzo da solo è sempre intero (con un telefono le carte «Annulla» mancano: al loro posto altre)
  const serve = solo ? tutto(scatola).length + (cfg.carte > 5 ? extra.length : 0) : Math.max(cfg.carte > 5 ? giro.length + extra.length : 0, n * (4 + cfg.carte)), sicure = [];
  for (const c of T.shuffle([...new Set(extra)])) if (sicure.length < serve / 2) sicure.push(...(c === 'cane' ? [c, c] : [c]));
  // prima una scatola giusta, poi da capo
  const altre = [...giro, ...extra.filter(c => !UNICHE.includes(c))], resto = altre.slice(); sicure.forEach(c => togli(resto, c));
  const pieno = T.shuffle(resto); while (pieno.length < serve + 6) pieno.push(...T.shuffle(altre));
  const m = T.shuffle([...sicure, ...pieno.splice(0, Math.max(0, serve - sicure.length))]), sal = Array.from({ length: n + (solo ? IN_PIU[mz](n) : n < 6 ? Math.min(6 - n, n) : Math.round(n / 4)) }, (_, i) => i < 5 && esp.includes('ritorno') ? 'minestra' : 'camomilla');   // le minestre sono cinque in tutto, come nella scatola
  const prime = T.shuffle(sal.splice(0, n)), mani = nomi.map((_, i) => [prime[i], ...m.splice(0, solo ? 7 : 4)]);
  const nonne = n - 1 + esp.includes('armadio'), pila = T.shuffle([...m, ...sal]), di = T.rnd(n);
  if (solo && (cfg.carte < 4 || mz === 'ciabatta' && n < 3)) pila.splice(0, Math.round(pila.length / 3));   // la partita veloce: via un terzo
  const mazzo = T.shuffle([...pila, ...Array(nonne).fill('nonna')]);
  if (esp.includes('nonno')) mazzo[mazzo.indexOf('nonna')] = 'nonno';
  const st = {
    cfg, nomi, mz, esp, partite, vivi: nomi.map(() => true), nonne, di, turni: 1, verso: 1, da: null, scarti: {}, att: null, vinte: prima ? prima.vinte : nomi.map(() => 0),
    segni: SEGNI(), coda: [], chiudi: false, salto: null, conNonna: {}, cane: null, cestino: null, zia: null, sorte: false, ciab: esp.includes('ciabatta') ? (di + n - 1) % n : null, ha: null,   // la ciabatta ce l'ha chi gioca per ultimo
    segreto: { mazzo, mani, nuova: null, vista: null, ferme: {}, scelte: {}, sa: {}, cesto: sicure.includes('cestino') ? pieno.splice(0, 6) : [] }
  };
  st.tocca = st.di; st.fase = cfg.tel ? 'turno' : 'copri'; st.poi = 'turno';
  st.log = `${cfg.sorpresa ? `Stavolta c'è *${ESPANSIONI[esp[0]][0]}*.` : 'La nonna dorme.'}${voluto !== mz ? ` Siete in ${n}: *${nomeMazzo(voluto)}* si mescola col mazzo classico.` : ''}${piu ? ` Siete in ${n}: ${piu > 1 ? `ci sono ${piu} espansioni in più` : 'c\'è un\'espansione in più'}, leggi le regole.` : ''} Comincia ${lui(st, st.di)}`;
  conta(st);
  return st;
};
// m: la mano; b: al buio, solo quante; v: quello che vede solo chi tocca; u: l'ultima presa; f: le bloccate; cima: col cornetto; sa: dove è finita la nonna
g.privato = (st, j) => {
  const k = j === null ? st.tocca : j, { mazzo, mani, nuova, vista, ferme, sa } = st.segreto, m = mani[k] || [], buio = st.segni && st.segni.buio[k];
  return {
    m: buio ? [] : m.slice().sort((a, b) => ORDINE.indexOf(a) - ORDINE.indexOf(b)), b: buio ? m.length : 0, u: !buio && nuova && nuova[0] === k ? nuova[1] : null, f: ferme && ferme[k] || [],
    v: vista && vista.fase === st.fase && k === st.tocca ? vista : null, cima: st.segni && st.segni.corno[k] && st.di === k ? mazzo[mazzo.length - 1] : null, sa: sa && sa[k] || null
  };
};

// ---- di chi è il turno (st.di) e a chi tocca fare qualcosa adesso (st.tocca). Una carta può dare un compito, anche a
// un altro (st.coda): finiti i compiti avanti() torna al turno, o lo chiude (st.chiudi), o lo passa (st.salto).
const dopo = st => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((st.di + q * st.verso) % n + n) % n; if (vivo(st, x)) return x; } return st.di; };
// con un telefono solo, se tocca a un altro prima glielo si passa (st.ha: chi ce l'ha in mano)
const vai = (st, q, fase, ora = null) => { const passa = !st.cfg.tel && st.ha !== q && !['fuori', 'svela'].includes(fase); st.tocca = q; st.ora = ora; st.poi = passa ? fase : null; st.fase = passa ? 'copri' : fase; return conta(st); };
const passa = (st, turni, a = dopo(st)) => { st.di = vivo(st, a) ? a : dopo(st); st.turni = turni; st.sotto = turni > 1; st.chiudi = false; st.salto = null; if (st.sorte) { st.sorte = false; return vai(st, st.di, 'dove', { che: 'sorte' }); } return vai(st, st.di, 'turno'); };
const cala = st => ['corno', 'gatto', 'gufo'].forEach(x => { const o = st.segni[x]; if (o[st.di] && !--o[st.di]) delete o[st.di]; });
// resta uno solo al tavolo (gli altri sono fuori o sono usciti dalla stanza): vince
const resta = st => { const l = vivi(st); if (l.length > 1) return; Object.assign(st, { fase: 'fine', finita: true, att: null, fine: null, ora: null, vince: l.length ? l[0] : st.di, tocca: undefined, suono: 'vince' }); st.vivi[st.vince] = true; st.vinte[st.vince]++; return conta(st); };
const avanti = st => {
  const S = st.segreto;
  S.vista = null; st.mostra = null; st.da = null;
  for (let t; (t = st.coda.shift());) {
    if (t.fase !== 'fuori' && vivi(st).length < 2) continue;
    if (t.fase === 'raccogli') {
      t.chi = t.chi.filter(q => (t.morti ? !st.vivi[q] && !via(st, q) : vivo(st, q)) && (t.che === 'insieme' || S.mani[q].some(c => buona(t, c)))); S.scelte = {};
      if (!t.chi.length) { raccolta(st, t); continue; }
      if (!st.cfg.tel) return vai(st, t.chi[0], 'raccogli', t);
      st.tocca = undefined; st.ora = t; st.fase = 'raccogli'; return conta(st);
    }
    if (t.fase !== 'fuori' && !vivo(st, t.q)) { if (['nonna', 'salvi'].includes(t.fase)) rimette(st, t, 5); continue; }
    if (APRE[t.fase] && APRE[t.fase](st, t) === false) continue;
    if (t.da !== undefined) st.da = t.da;
    return vai(st, t.q, t.fase, t);
  }
  if (resta(st)) return true;
  if (!vivo(st, st.di)) { st.vivi[st.di] = false; return passa(st, 1); }
  if (st.salto) { const [n, a] = st.salto; cala(st); return passa(st, n, a); }
  if (!st.chiudi) return vai(st, st.di, 'turno');
  cala(st); st.chiudi = false;
  if (st.turni < 2) return passa(st, 1);
  st.turni--; return vai(st, st.di, 'turno');
};

// ---- le carte che si muovono
// c è appena uscita dalla mano di q: se era in vetrina o bloccata non lo è più; senza l'armadio la nonna si sveglia
const esce = (st, q, c) => {
  const S = st.segreto, m = S.mani[q], v = st.segni.vetrina[q], f = S.ferme[q];
  if (v && conte(v, c) > conte(m, c)) { togli(v, c); if (!v.length) delete st.segni.vetrina[q]; }
  if (f && conte(f, c) > conte(m, c)) { togli(f, c); st.segni.ferme[q] = f.length; }
  if (c === 'buona') st.zia = null;
  if (c === 'armadio' && togli(m, 'nonna')) scoppia(st, q, 'armadio', 'nonna');
};
const scarta = (st, k, c) => { if (!togli(st.segreto.mani[k], c)) return false; if (c !== 'buona') st.scarti[c] = (st.scarti[c] || 0) + 1; esce(st, k, c); return true; };
// chi ha il gufo addosso tiene al massimo quattro carte
const taglia = (st, q) => { const m = st.segreto.mani[q]; let n = 0; while (st.segni.gufo[q] && m.length > 4) { const l = m.filter(c => !['nonna', 'camomilla', 'minestra'].includes(c)); scarta(st, q, T.pick(l.length ? l : m.filter(c => c !== 'nonna'))); n++; } if (n) st.log += `. Il gufo gliene fa buttare ${n === 1 ? 'una' : n}`; };
// una carta passa da su a k (c: proprio quella). Chi ha il cestino dà quelle; la marmellata e la nonna scoppiano in mano a chi le prende
const ruba = (st, k, su, c) => {
  const S = st.segreto, m = S.mani[su];
  let x = null;
  if (st.cestino === su && S.cesto.length) { x = S.cesto.pop(); if (!S.cesto.length) st.cestino = null; }
  else { const i = c ? m.indexOf(c) : T.rnd(m.length); if (i < 0 || !m.length) return null; x = m.splice(i, 1)[0]; esce(st, su, x); }
  if (x === 'nonna') scoppia(st, k, 'nonna', 'nonna');
  else if (x === 'trappola') { st.scarti[x] = (st.scarti[x] || 0) + 1; scoppia(st, k, 'trappola'); }
  else { S.mani[k].push(x); S.nuova = [k, x]; if (x === 'buona') st.zia = k; taglia(st, k); }
  return x;
};
// q pesca la carta c, già tolta dal mazzo. Con «La tua è mia» addosso va a un altro, nel bene e nel male
const pescata = (st, q, c) => {
  const S = st.segreto, G = st.segni, p = G.mia[q];
  S.nuova = null; st.suono = 'tic';
  if (c === undefined) { st.log = 'Il mazzo è finito'; return; }
  delete G.buio[q]; delete G.ferme[q]; delete S.ferme[q]; delete G.mia[q];
  const d = p !== undefined && vivo(st, p) ? p : q, chi = d === q ? `${lui(st, q)} pesca` : `${lui(st, q)} pesca per ${lui(st, d)}`;
  if (c === 'nonno') { st.log = `${chi}: è passato il nonno!`; st.suono = 'tempo'; st.coda.unshift({ fase: 'nonna', q: d, brutta: c }); return; }
  if (c === 'nonnos') return scoppia(st, d, 'nonno', c);
  if (c === 'nonna' && (!S.mani[d].includes('armadio') || S.mani[d].includes('nonna'))) return scoppia(st, d, 'nonna', c);
  S.mani[d].push(c); S.nuova = [d, c]; st.log = `${chi}: tutto tranquillo`; taglia(st, d);
  if (!st.cfg.tel && d === st.ha) st.coda.push({ fase: 'preso', q: d });
};
// q è nei guai. che: cosa è successo; brutta: la carta che, se si salva, deve rimettere nel mazzo; vuole: 'si' o 'no', se gliel'abbiamo già chiesto
const scoppia = (st, q, che, brutta, vuole) => {
  if (!vivo(st, q)) { if (brutta) rimette(st, { q, brutta: brutta === 'nonna' ? brutta : 'nonno' }, 5); return; }
  const S = st.segreto, m = S.mani[q], G = st.segni;
  if (brutta === 'nonna' && G.quadri[q]) { delete G.quadri[q]; st.suono = 'tempo'; st.log = `${lui(st, q)} pesca la nonna, ma ha il quadrifoglio!`; st.coda.unshift({ fase: 'nonna', q, brutta, con: 'quadrifoglio' }); return; }
  const [su, quanti, , copiata] = st.sopra || [], clone = q === st.di && quanti === 1 && !copiata && ['camomilla', 'minestra'].includes(su) && m.includes('copione');
  const con = brutta === 'nonnos' ? null : clone ? 'copione' : ['camomilla', 'minestra', 'buona'].find(c => m.includes(c)), vale = clone ? su : con;
  // con la minestra si può anche uscire apposta: tanto si rientra. Se restano in due no: vincerebbe l'altro
  if (vale === 'minestra' && brutta && !vuole && vivi(st).length > 2) { st.suono = 'tempo'; st.log = `${lui(st, q)} ha svegliato la nonna!`; st.coda.unshift({ fase: 'salvi', q, che, brutta }); return; }
  if (con && vuole !== 'no') {
    scarta(st, q, con); st.sopra = [vale, 1, q, clone]; st.suono = 'tempo'; st.log = `${lui(st, q)} si salva: *${CARTE[con][0]}*`;
    if (vale === 'minestra' && fuori(st).length) st.coda.unshift({ fase: 'rientra', q });
    if (brutta) st.coda.unshift({ fase: 'nonna', q, brutta, con });
    return;
  }
  st.vivi[q] = false; st.suono = 'boom'; st.log = `${lui(st, q)} è fuori`;
  if (brutta) { st.nonne--; st.conNonna[q] = true; }
  // la nonna chiusa nell'armadio, la zia e le cose che aveva addosso tornano al loro posto
  if (togli(m, 'nonna')) S.mazzo.splice(T.rnd(S.mazzo.length + 1), 0, 'nonna');
  if (togli(m, 'buona')) st.zia = null;
  Object.values(G).forEach(o => delete o[q]); delete S.ferme[q];
  Object.keys(G.mia).forEach(x => { if (G.mia[x] === q) delete G.mia[x]; });
  if (st.cane === q) { st.cane = null; st.scarti.cane = (st.scarti.cane || 0) + 1; }
  if (st.cestino === q) st.cestino = null;
  if (st.ciab === q) { const di = st.di; st.di = q; st.ciab = dopo(st); st.di = di; }
  if (!st.esp.includes('ritorno')) S.mani[q] = [];   // con «Chi esce torna» le carte restano sue
  st.coda.unshift({ fase: 'fuori', q, che });
};
// i posti nel mazzo: quante carte restano sopra
const POSTI = [['In cima', () => 0], ['Seconda', () => 1], ['Terza', () => 2], ['A metà', n => n >> 1], ['In fondo', n => n], ['A caso', n => T.rnd(n + 1)]];
const rimette = (st, t, i) => {
  const S = st.segreto, m = S.mazzo, c = t.che === 'rimetti' ? S.posa : t.brutta === 'nonno' ? 'nonnos' : 'nonna', sopra = Math.min(m.length, POSTI[i][1](m.length));
  m.splice(m.length - sopra, 0, c); S.posa = null;
  st.log = t.che === 'rimetti' ? `${lui(st, t.q)} rimette una carta nel mazzo` : t.brutta === 'nonno' ? `${lui(st, t.q)} ha rimesso a letto il nonno. Adesso è scoperto!` : `${lui(st, t.q)} ha riaddormentato la nonna. Dov'è finita?`;
  (t.occhi || []).forEach(q => { S.sa[q] = `Hai visto: la nonna era la ${sopra + 1}ª carta`; });
};
const blocca = (st, q, n) => { const S = st.segreto, f = S.ferme[q] || [], l = S.mani[q].slice(); f.forEach(c => togli(l, c)); S.ferme[q] = [...f, ...T.shuffle(l).slice(0, n)]; st.segni.ferme[q] = S.ferme[q].length; };

// ---- cosa fa ogni carta. Torna quello che si scrive sul tappeto dopo il nome di chi l'ha giocata (niente: l'ha già scritto lei)
const prossime = (S, n) => S.mazzo.slice(-n).reverse();
const compito = (st, t) => { st.coda.push(t); };
const attacca = (st, n, a = dopo(st)) => { const t = (st.sotto ?? st.turni > 1 ? st.turni : 0) + n; st.salto = [t, a]; return `attacca ${lui(st, a)}: ${t} turni`; };
const inverti = st => { st.verso = -st.verso; };
const inGiro = (st, k) => { const n = st.nomi.length; return st.nomi.map((_, q) => ((k + q * st.verso) % n + n) % n); };   // tutti, da k in poi nel verso del gioco
const E = {
  piedi: st => { st.chiudi = true; return 'salta: non pesca'; },
  basta: st => { st.turni = 1; st.chiudi = true; return 'salta tutti i suoi turni'; },
  giro: st => { inverti(st); st.chiudi = true; return 'gira al contrario'; },
  spinta: st => attacca(st, 2),
  contro: st => { inverti(st); return 'gira al contrario e ' + attacca(st, 2); },
  indica: (st, k, su) => attacca(st, 2, su),
  indica3: (st, k, su) => attacca(st, 3, su),
  tre: st => { st.turni += 2; st.sotto = true; return 'si prende tre turni'; },
  tifo: st => attacca(st, Math.min(9, 3 * fuori(st).length)),
  sbircia: (st, k) => { compito(st, { fase: 'sbircia', q: k, n: 3 }); return 'guarda le prossime 3 carte'; },
  sbircia5: (st, k) => { compito(st, { fase: 'sbircia', q: k, n: 5 }); return 'guarda le prossime 5 carte'; },
  radar: (st, k) => { compito(st, { fase: 'sbircia', q: k, che: 'radar' }); return 'cerca la nonna'; },
  mano: (st, k, su) => { compito(st, { fase: 'sbircia', q: k, che: 'mano', su }); return `guarda le carte di ${lui(st, su)}`; },
  svela: (st, k) => { compito(st, { fase: 'svela', q: k }); return 'mostra le prossime 3 carte'; },
  occhiata: (st, k) => { compito(st, { fase: 'bivio', q: k, che: 'occhiata' }); return 'guarda la prossima carta'; },
  guardafondo: (st, k) => { compito(st, { fase: 'bivio', q: k, che: 'guardafondo' }); return 'guarda l\'ultima carta'; },
  indue: (st, k) => { compito(st, { fase: 'sistema', q: k, n: 3, mostra: true }); return 'riordina le prossime 3 carte'; },
  sistema: (st, k) => { compito(st, { fase: 'sistema', q: k, n: 3 }); return 'riordina le prossime 3 carte'; },
  sistemaora: (st, k) => E.sistema(st, k),
  sistema5: (st, k) => { compito(st, { fase: 'sistema', q: k, n: 5 }); return 'riordina le prossime 5 carte'; },
  // la finta si vede come una mescolata vera: in cima ci va una carta a caso
  mescola: st => { const S = st.segreto, m = S.mazzo; if (S.finta && m.length) m.push(m.splice(T.rnd(m.length), 1)[0]); else S.mazzo = T.shuffle(m); S.finta = false; return 'mescola il mazzo'; },
  mescolaora: st => E.mescola(st),
  rovescia: st => { st.segreto.mazzo.reverse(); return 'capovolge il mazzo'; },
  sotto: st => { const m = st.segreto.mazzo, n = m.length - 1; [m[0], m[n]] = [m[n], m[0]]; return 'scambia la prima e l\'ultima carta'; },
  tutte: st => { const S = st.segreto, no = S.mazzo.filter(c => c !== 'nonna'); S.mazzo = [...T.shuffle(no), ...Array(S.mazzo.length - no.length).fill('nonna')]; st.chiudi = true; return 'mette tutte le nonne in cima!'; },
  fondo: (st, k) => { st.chiudi = true; pescata(st, k, st.segreto.mazzo.shift()); },
  dove: (st, k) => { compito(st, { fase: 'dove', q: k }); return 'pesca da dove vuole'; },
  scava: (st, k) => { st.chiudi = true; compito(st, { fase: 'bivio', q: k, che: 'scava' }); return 'guarda la carta prima di pescarla'; },
  sopra: (st, k) => { st.chiudi = true; compito(st, { fase: 'bivio', q: k, che: 'sopra' }); return 'prende l\'ultima carta'; },
  rimetti: (st, k) => { st.chiudi = true; st.segreto.posa = st.segreto.mazzo.pop(); compito(st, { fase: 'nonna', q: k, che: 'rimetti' }); return 'pesca e rimette nel mazzo'; },
  piacere: (st, k, su) => { if (st.cestino === su) return E.tasca(st, k, su); compito(st, { fase: 'dai', q: su, da: k }); return `chiede un favore ${alui(st, su)}`; },
  tasca: (st, k, su) => { st.log = `${lui(st, k)} ruba una carta ${alui(st, su)}`; ruba(st, k, su); },
  mia: (st, k, su) => { st.segni.mia[su] = k; return `si prende la prossima carta di ${lui(st, su)}`; },
  scopri: (st, k, su) => { if (st.cestino === su) return E.tasca(st, k, su); compito(st, { fase: 'due', q: su, da: k }); return `si fa mostrare due carte da ${lui(st, su)}`; },
  scegli: (st, k, su) => { compito(st, { fase: 'male', q: su, da: k }); return `mette alle strette ${lui(st, su)}`; },
  tesoro: (st, k) => { const S = st.segreto; vivi(st).filter(q => q !== k).forEach(q => { const c = T.pick(S.mani[q].filter(y => y !== 'buona')); if (c) { togli(S.mani[q], c); S.mazzo.unshift(c); esce(st, q, c); } }); return 'manda in fondo una carta di ogni altro'; },
  pulizie: st => { compito(st, { fase: 'raccogli', che: 'pulizie', chi: vivi(st) }); return 'fa rimettere una carta a tutti'; },
  ognuno: (st, k) => { compito(st, { fase: 'raccogli', che: 'ognuno', chi: inGiro(st, k), giro: inGiro(st, k) }); return 'fa mettere una carta in cima a tutti'; },
  insieme: (st, k) => { const giro = [...inGiro(st, k).slice(1), k]; st.chiudi = true; compito(st, { fase: 'raccogli', che: 'insieme', chi: giro, giro: giro.slice() }); return 'mette tutti alla prova'; },
  merenda: (st, k, su) => { compito(st, { fase: 'raccogli', che: 'merenda', chi: vivi(st).filter(q => q !== k), su }); return `fa dare una carta ${alui(st, su)}`; },
  restituite: st => { compito(st, { fase: 'raccogli', che: 'restituite', chi: fuori(st), morti: true }); return 'si fa ridare una carta da chi è fuori'; },
  buio: (st, k, su) => { st.segni.buio[su] = true; return `spegne la luce ${alui(st, su)}`; },
  sorte: st => { st.sorte = true; return 'decide: il prossimo pesca e basta'; },
  quattro: (st, k) => { const a = dopo(st); blocca(st, a, 4); st.chiudi = true; return `blocca quattro carte ${alui(st, a)}`; },
  dispetto: (st, k, su) => { blocca(st, su, 2); return `blocca due carte ${alui(st, su)}`; },
  vetrina: (st, k, su) => { const l = st.segreto.mani[su].filter(c => c !== 'nonna'), v = st.segni.vetrina[su] || []; v.forEach(c => togli(l, c)); if (!l.length) return `non trova niente da mostrare`; const c = T.pick(l); st.segni.vetrina[su] = [...v, c]; return `mette in vetrina una carta di ${lui(st, su)}: *${CARTE[c][0]}*`; },
  // il secondo cane trova il primo: davanti a uno, o in mano a uno. Chi li ha tutti e due sceglie la vittima
  cane: (st, k, su) => {
    const S = st.segreto, altro = st.cane !== null && st.cane !== k ? st.cane : vivi(st).find(q => q !== k && S.mani[q].includes('cane'));
    if (st.cane === k || S.mani[k].includes('cane')) { if (st.cane === k) { st.cane = null; st.scarti.cane = (st.scarti.cane || 0) + 1; } else scarta(st, k, 'cane'); if (!vivo(st, su)) su = dopo(st); st.log = `${lui(st, k)} ha tutti e due i cani: addosso ${alui(st, su)}!`; scoppia(st, su, 'cane'); return; }
    if (altro === undefined) { st.scarti.cane--; st.cane = k; return 'mette giù il cane. L\'altro dov\'è?'; }
    if (st.cane === altro) { st.cane = null; st.scarti.cane = (st.scarti.cane || 0) + 1; } else scarta(st, altro, 'cane');
    st.log = `Il cane di ${lui(st, k)} ha trovato ${lui(st, altro)}!`; scoppia(st, altro, 'cane');
  },
  cestino: (st, k) => { if (!st.segreto.cesto.length) return 'mette giù un cestino vuoto'; st.cestino = k; return 'mette il cestino davanti alle sue carte'; },
  copione: () => {},   // vale come la carta sotto: ci pensa la mossa
  litigio: (st, k, su) => { st.chiudi = true; compito(st, { fase: 'zia1', q: k, su }); return `fa litigare le zie con ${lui(st, su)}`; },
  moneta: (st, k, su) => { const q = T.rnd(2) ? k : su; pescata(st, q, st.segreto.mazzo.pop()); st.log = `Testa o croce: tocca ${alui(st, q)} pescare. ${st.log}`; },
  corno: (st, k) => { st.segni.corno[k] = 3; return 'tiene il cornetto per tre turni'; },
  quadrifoglio: (st, k) => { st.segni.quadri[k] = 1; return 'ha il quadrifoglio'; },
  gufo: (st, k, su) => { st.segni.gufo[su] = 3; st.log = `${lui(st, k)} manda il gufo ${alui(st, su)}`; taglia(st, su); },
  gatto: (st, k, su) => { st.segni.gatto[su] = 3; return `manda il gatto nero ${alui(st, su)}`; },
  sale: (st, k) => { ['gufo', 'gatto', 'ferme', 'buio'].forEach(x => delete st.segni[x][k]); delete st.segreto.ferme[k]; return 'butta il sale: niente più malocchio'; }
};
// a chi si può giocare una carta che chiede una persona
const CHI = Object.fromEntries('piacere tasca mano scopri scegli dispetto vetrina buio indica indica3 mia moneta gufo gatto litigio merenda'.split(' ').map((c, i) => [c, i < 8 ? 'carte' : 'tutti']));
const vuoleChi = (st, k, c, m) => c in CHI || c === 'cane' && (st.cane === k || conte(m, 'cane') > 1);
const bersagli = (st, k, c) => c === 'merenda' ? fuori(st) : vivi(st).filter(q => q !== k && (CHI[c] !== 'carte' || st.quante[q] > 0) && !(c === 'mia' && q in st.segni.mia) && !(c === 'buio' && st.segni.buio[q]));
// la carta che «Copia» diventa: l'ultima giocata, se è di quelle che si giocano da sole
const NO_COPIA = ['copione', 'cane', 'cestino'];   // stanno sul tavolo, o non hanno senso copiate
const copia = (st, k, m) => { const [c, n, , copiata] = st.sopra || []; return n === 1 && !copiata && !NO_COPIA.includes(c) && puo(st, k, c, m) ? c : null; };
const PUO = {
  tifo: st => fuori(st).length, merenda: st => fuori(st).length, restituite: st => fuori(st).some(q => st.quante[q]), litigio: st => st.zia === null && st.esp.includes('zie'),
  copione: (st, k, m) => copia(st, k, m), rimetti: (st, k) => !(k in st.segni.mia), sale: (st, k) => ['gufo', 'gatto', 'ferme', 'buio'].some(x => st.segni[x][k])
};
const puo = (st, k, c, m) => SOLE.includes(c) && (!PUO[c] || !!PUO[c](st, k, m)) && (!vuoleChi(st, k, c, m) || bersagli(st, k, c).length > 0);

// ---- i compiti: cosa si vede (APRE, solo a chi tocca), cosa si può rispondere (FA) e cosa succede se uno non c'è (CASO)
const APRE = {
  sbircia: (st, t) => { const S = st.segreto, i = [...S.mazzo].reverse().findIndex(c => c.startsWith('nonn')); S.vista = { fase: 'sbircia', ...(t.che === 'radar' ? { n: i } : { c: t.che === 'mano' ? S.mani[t.su].slice() : prossime(S, t.n) }) }; },
  sistema: (st, t) => { if (!st.segreto.mazzo.length) return false; st.segreto.vista = { fase: 'sistema', c: prossime(st.segreto, t.n) }; },
  svela: st => { st.mostra = prossime(st.segreto, 3); },
  bivio: (st, t) => { const m = st.segreto.mazzo; if (!m.length) return false; st.segreto.vista = { fase: 'bivio', c: [m[['guardafondo', 'sopra'].includes(t.che) ? 0 : m.length - 1]] }; },
  nonna: (st, t) => { if (t.che === 'rimetti') { if (!st.segreto.posa) return false; st.segreto.vista = { fase: 'nonna', c: [st.segreto.posa] }; } },
  // chi ne ha una o due le mostra e basta
  due: (st, t) => { const S = st.segreto, l = S.mani[t.q].filter(c => c !== 'nonna'); if (l.length > 2) return; if (l.length) { S.due = l; st.coda.unshift({ fase: 'prendi', q: t.da, su: t.q }); } return false; },
  prendi: (st, t) => { const S = st.segreto, l = S.due || T.shuffle(S.mani[t.su]).slice(0, 2); S.due = null; if (!l.length) return false; st.segreto.vista = { fase: 'prendi', c: l }; },
  dai: (st, t) => st.segreto.mani[t.q].length > 0, rientra: st => fuori(st).length > 0,
  male: (st, t) => { if (st.segreto.mani[t.q].filter(c => c !== 'nonna').length < 2 || st.cestino === t.q) { E.tasca(st, t.da, t.q); return false; } },
  dove: st => st.segreto.mazzo.length > 0
};
const ok = (st, q, x) => x === 'ok' && avanti(st);
const posto = x => { const [, i] = /^metti ([0-5])$/.exec(x) || []; return i === undefined ? -1 : +i; };
const FA = {
  preso: ok, sbircia: ok, svela: ok, fuori: ok,
  sistema: (st, q, x, t) => {
    const S = st.segreto, l = prossime(S, t.n), p = typeof x === 'string' && x.startsWith('ordina') ? x.split(' ').slice(1).map(Number) : [];
    if (p.length !== l.length || l.some((_, i) => !p.includes(i))) return;
    S.mazzo.splice(S.mazzo.length - l.length, l.length, ...p.map(i => l[i]).reverse());
    if (t.mostra) st.coda.unshift({ fase: 'sbircia', q: dopo(st), n: 3, che: 'mostra' });
    return avanti(st);
  },
  bivio: (st, q, x, t) => {
    if (x !== 'si' && x !== 'no') return;
    const m = st.segreto.mazzo, no = x === 'no';
    if (t.che === 'occhiata') { if (no) m.unshift(m.pop()); }
    else if (t.che === 'guardafondo') { if (no) m.push(m.shift()); }
    else if (t.che === 'scava') pescata(st, q, no && m.length > 1 ? m.splice(m.length - 2, 1)[0] : m.pop());
    else if (no) { m.push(m.shift()); st.log = `${lui(st, q)} mette l'ultima carta in cima`; } else pescata(st, q, m.shift());
    return avanti(st);
  },
  nonna: (st, q, x, t) => { const i = posto(x); if (i < 0) return; rimette(st, t, i); return avanti(st); },
  dove: (st, q, x) => { const i = posto(x), m = st.segreto.mazzo; if (i < 0) return; st.chiudi = true; pescata(st, q, m.splice(m.length - 1 - Math.min(m.length - 1, POSTI[i][1](m.length - 1)), 1)[0]); return avanti(st); },
  dai: (st, q, x, t) => {
    const m = st.segreto.mani[q], c = Array.isArray(x) && x[0] === 'dai' && (st.segni.buio[q] ? T.pick(m) : x[1]);
    if (!m.includes(c)) return;
    st.log = `${lui(st, q)} dà una carta ${alui(st, t.da)}`; ruba(st, t.da, q, c); return avanti(st);
  },
  male: (st, q, x, t) => {
    if (x === 'ruba') { E.tasca(st, t.da, q); return avanti(st); }
    if (!Array.isArray(x) || x[0] !== 'butta' || !Array.isArray(x[1]) || x[1].length !== 2) return;
    const [a, b] = x[1], m = st.segreto.mani[q];
    if (a === 'nonna' || b === 'nonna' || conte(m, a) < (a === b ? 2 : 1) || !m.includes(b)) return;
    st.log = `${lui(st, q)} butta due carte`; scarta(st, q, a); scarta(st, q, b); return avanti(st);
  },
  salvi: (st, q, x, t) => { if (x !== 'si' && x !== 'no') return; scoppia(st, q, t.che, t.brutta, x); return avanti(st); },
  due: (st, q, x, t) => {
    const S = st.segreto, m = S.mani[q].filter(c => c !== 'nonna'), l = Array.isArray(x) && x[0] === 'due' && (st.segni.buio[q] || x[1] === '?' ? T.shuffle(m).slice(0, 2) : x[1]);
    if (!Array.isArray(l) || l.length !== 2 || conte(m, l[0]) < (l[0] === l[1] ? 2 : 1) || !m.includes(l[1])) return;
    S.due = l; st.coda.unshift({ fase: 'prendi', q: t.da, su: q }); return avanti(st);
  },
  prendi: (st, q, x, t) => { const c = /^p [01]$/.test(x) && st.segreto.vista && st.segreto.vista.c[x[2]]; if (!c) return; st.log = `${lui(st, q)} prende una carta ${alui(st, t.su)}`; ruba(st, q, t.su, c); return avanti(st); },
  rientra: (st, q, x) => {
    const a = +(/^chi (\d+)$/.exec(x) || [])[1];
    if (!fuori(st).length) return avanti(st);   // intanto è uscito dalla stanza
    if (!fuori(st).includes(a)) return;
    st.vivi[a] = true; st.log = `${lui(st, a)} rientra in gioco!`;
    if (st.conNonna[a]) { delete st.conNonna[a]; st.nonne++; st.coda.unshift({ fase: 'nonna', q, brutta: 'nonna', con: 'rientro' }); }
    return avanti(st);
  },
  // le due zie: chi le mette giù sa dove sono, l'altro sceglie senza saperlo
  zia1: (st, q, x, t) => { if (x !== 'tieni' && x !== 'dai') return; st.segreto.zie = x === 'tieni' ? q : t.su; st.coda.unshift({ fase: 'zia2', q: t.su, con: q }); return avanti(st); },
  zia2: (st, q, x, t) => {
    if (x !== 'tengo' && x !== 'scambio') return;
    const S = st.segreto, b = (S.zie === q) === (x === 'tengo') ? q : t.con, c = b === q ? t.con : q;
    if (vivo(st, b)) { S.mani[b].push('buona'); S.nuova = [b, 'buona']; st.zia = b; }
    scoppia(st, c, 'cattiva'); st.log = `La zia buona va ${alui(st, b)}, la cattiva ${alui(st, c)}. ${st.log}`;
    return avanti(st);
  }
};
const CASO = {
  sistema: (st, q, t) => 'ordina ' + prossime(st.segreto, t.n).map((_, i) => i).join(' '), bivio: () => 'si', nonna: () => 'metti 5', dove: () => 'metti 0', dai: (st, q) => ['dai', T.pick(st.segreto.mani[q])],
  male: () => 'ruba', due: () => ['due', '?'], salvi: () => 'si', prendi: () => 'p 0', rientra: st => 'chi ' + fuori(st)[0], zia1: () => 'tieni', zia2: () => 'tengo'
};
// tutti insieme scelgono una carta (o, in «Pesca o butta», pescano)
const buona = (t, c) => c !== 'buona' && (c !== 'nonna' || ['pulizie', 'ognuno'].includes(t.che));
const raccolta = (st, t) => {
  const S = st.segreto, l = Object.entries(S.scelte).map(([q, c]) => [+q, c]);
  if (t.che === 'ognuno' || t.che === 'insieme') l.sort((a, b) => t.giro.indexOf(a[0]) - t.giro.indexOf(b[0]));
  l.forEach(([q, c]) => {
    if (c === 'pesca') { if (vivo(st, q)) pescata(st, q, S.mazzo.pop()); return; }
    if (t.che === 'insieme') return void scarta(st, q, c);
    if (!togli(S.mani[q], c)) return;
    if (t.che === 'merenda') { S.mani[t.su].push(c); } else S.mazzo.push(c);
    esce(st, q, c);
  });
  if (t.che === 'pulizie' || t.che === 'restituite') S.mazzo = T.shuffle(S.mazzo);
  st.log = { pulizie: 'Carte rimesse, mazzo mescolato', ognuno: 'Una carta a testa in cima al mazzo', insieme: 'Chi ha pescato e chi ha buttato', merenda: `${lui(st, t.su ?? 0)} ha fatto merenda`, restituite: 'Chi è fuori ha ridato le carte' }[t.che];
  S.scelte = {};
};
g.mancano = st => st.fase === 'raccogli' ? st.ora.chi : [];

// ---- le mosse
const titolo = a => a.n > 3 ? 'Cinque diverse' : `${{ 2: 'Coppia: ', 3: 'Tris: ' }[a.n] || ''}${CARTE[a.c][0]}`;
// la carta giocata succede davvero (nessuno ha detto «Annulla», o si sono annullati tra loro)
const succede = st => {
  const { c, k, su, no, n, vuole } = st.att, S = st.segreto;
  st.att = null; st.fine = null;
  if (no) { S.finta = false; st.log = `*${titolo({ c, n })}* annullata: tocca ancora ${T.ad(st.nomi[st.di])} ${st.nomi[st.di]}`; return avanti(st); }
  if (n === 5) { if (st.scarti[vuole] > 0) { st.scarti[vuole]--; S.mani[k].push(vuole); S.nuova = [k, vuole]; } st.log = `${lui(st, k)} riprende *${CARTE[vuole][0]}*`; taglia(st, k); return avanti(st); }
  if (su >= 0 && !(c === 'merenda' && n === 1 ? fuori(st).includes(su) : vivo(st, su))) { st.log = `${lui(st, su)} non c'è più`; return avanti(st); }
  if (n === 3) { st.log = `${lui(st, k)} chiede *${CARTE[vuole][0]}* ${alui(st, su)}: ${S.mani[su].includes(vuole) && st.cestino !== su ? 'ce l\'aveva!' : 'non ce l\'ha'}`; ruba(st, k, su, vuole); return avanti(st); }
  const t = n === 2 ? E.tasca(st, k, su) : E[c](st, k, su);
  if (t) st.log = `${lui(st, k)} ${t}`;
  return avanti(st);
};
const gioca = (st, k, a) => {
  const { copiata = false, ...x } = a;
  st.att = { su: -1, n: 1, ...x, k, u: k, no: false }; st.sopra = [a.c, a.n || 1, k, copiata]; st.suono = 'tic'; st.segreto.nuova = null;
  if (!st.cfg.tel || a.c === 'cane' && !a.n) return succede(st);   // il cane non si annulla
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return conta(st);
};
// una carta sola, dalla mano di k. come: cosa diventa la zia buona
const sola = (st, k, c, su, come) => {
  const m = st.segreto.mani[k];
  let x = c === 'buona' ? come : c;
  if (!m.includes(c) || c === 'buona' && (!nelGioco(mazzoDi(st), st.esp, st.cfg.tel).includes(x) || NO_COPIA.includes(x)) || !puo(st, k, x, m)) return;
  const copiata = x === 'copione';
  if (copiata) x = copia(st, k, m);
  if (vuoleChi(st, k, x, m)) { if (!bersagli(st, k, x).includes(su)) return; } else su = -1;
  scarta(st, k, c);
  if (x === 'finta') { st.segreto.finta = true; if (c === 'finta') { if (!--st.scarti.finta) delete st.scarti.finta;   // negli scarti pubblici si vedrebbe
    st.scarti.mescola = (st.scarti.mescola || 0) + 1; } x = 'mescola'; }
  return gioca(st, k, { c: x, su, copiata });
};
g.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca, mia = T.tua(st, j), t = st.ora || {};
  if (st.fase === 'fine') return;
  if (st.fase === 'attesa') {
    if (x === 'tempo') return succede(st);
    if (x !== 'silenzio' || j === null || j === st.att.u || st.segni.gatto[j] || !scarta(st, j, 'silenzio')) return;
    st.att.no = !st.att.no; st.att.u = j; st.fine = Date.now() + ATTESA; st.suono = 'no';
    return conta(st);
  }
  if (x === 'salta') {
    if (st.fase === 'raccogli' && st.cfg.tel) { t.chi.forEach(q => { S.scelte[q] = T.pick(S.mani[q].filter(c => buona(t, c))) || 'pesca'; }); t.chi = []; raccolta(st, t); return avanti(st); }
    const f = st.fase === 'copri' ? st.poi : st.fase;
    if (f === 'turno') { st.log = `${lui(st, k)} non c'è: si va avanti`; if (via(st, k)) st.vivi[k] = false; return resta(st) || passa(st, 1); }
    if (f === 'raccogli') x = ['r', T.pick(S.mani[k].filter(c => buona(t, c))) || 'pesca']; else return FA[f](st, k, CASO[f] ? CASO[f](st, k, t) : 'ok', t);
  }
  if (st.fase === 'raccogli' || st.fase === 'copri' && Array.isArray(x)) {
    const q = j === null || j < 0 ? k : j, c = Array.isArray(x) && x[0] === 'r' && (st.segni.buio[q] && x[1] !== 'pesca' ? T.pick(S.mani[q].filter(y => buona(t, y))) : x[1]);
    if (!t.chi || !t.chi.includes(q) || !(c === 'pesca' ? t.che === 'insieme' : S.mani[q].includes(c) && buona(t, c))) return;
    S.scelte[q] = c; t.chi = t.chi.filter(y => y !== q);
    if (!t.chi.length) { raccolta(st, t); return avanti(st); }
    return st.cfg.tel ? conta(st) && 'resta' : vai(st, t.chi[0], 'raccogli', t);
  }
  // la nonna sta tornando nel mazzo: chi ha la carta giusta guarda, o la rimette lui
  if (st.fase === 'nonna' && j !== null && j !== k && t.brutta && (x === 'occhio' || x === 'lascia')) {
    if (x === 'lascia' && !vivo(st, j) || (t.occhi || []).includes(j) || !scarta(st, j, x)) return;
    if (x === 'occhio') t.occhi = [...(t.occhi || []), j]; else { st.log = `${lui(st, j)}: la rimetto io!`; t.q = st.tocca = j; }
    return conta(st);
  }
  // fuori turno, coi telefoni: le carte «subito». Quelle di chi è fuori valgono con «Chi esce torna»
  if (st.fase === 'turno' && j !== null && j !== k) return Array.isArray(x) && x[0] === 'g' && SUBITO.includes(x[1]) && !st.segni.buio[j] && (st.vivi[j] || x[1] !== 'sistemaora') && !(S.ferme[j] || []).includes(x[1]) && sola(st, j, x[1], Number.isInteger(x[2]) ? x[2] : -1);
  if (!mia && !(capo && ['fuori', 'svela'].includes(st.fase))) return;
  if (st.fase === 'copri') { if (x !== 'vedi') return; st.ha = k; st.fase = st.poi; st.poi = null; return conta(st); }
  if (st.fase !== 'turno') return FA[st.fase](st, k, x, t);
  if (x === 'pesca') { st.chiudi = true; pescata(st, k, S.mazzo.pop()); return avanti(st); }
  if (!Array.isArray(x)) return;
  const m = S.mani[k], libere = m.slice(), [n, c, su = -1, y] = x;
  (S.ferme[k] || []).forEach(z => togli(libere, z));
  if (n === 'ciabatta') { if (st.ciab !== k || !bersagli(st, k, 'tasca').includes(c)) return; st.ciab = c; st.log = `${lui(st, k)} tira la ciabatta ${alui(st, c)} e gli ruba una carta`; ruba(st, k, c); return avanti(st); }
  // al buio si gioca a caso: se la carta non si può usare è persa
  if (st.segni.buio[k]) {
    if (n !== 'caso' || !libere.length) return;
    const z = T.pick(libere.filter(q => q !== 'nonna')), b = z && bersagli(st, k, z);
    if (!z) return;
    if (z !== 'buona' && puo(st, k, z, m)) return sola(st, k, z, b.length ? T.pick(b) : -1);
    st.log = `${lui(st, k)} gioca al buio *${CARTE[z][0]}*: sprecata`; scarta(st, k, z); return avanti(st);
  }
  if (n === 'g') return libere.includes(c) && sola(st, k, c, su, y);
  if (st.segni.gatto[k]) return;   // col gatto nero niente combinazioni
  if (n === 5) {
    if (mazzoDi(st) !== 'classico' || !Array.isArray(c) || c.length !== 5 || new Set(c).size !== 5 || !c.every(z => libere.includes(z) && z !== 'nonna' && z !== 'buona') || !(st.scarti[su] > 0)) return;
    c.forEach(z => scarta(st, k, z));
    return gioca(st, k, { c: c[0], n, vuole: su });
  }
  // il vassoio vale come un dolce qualsiasi; «Copia» sopra un dolce fa la coppia
  const sue = conte(libere, c), jolly = DOLCI.includes(c) ? conte(libere, 'misto') : 0, clone = n === 2 && DOLCI.includes(c) && libere.includes('copione');
  if (n !== 2 && n !== 3 || !sue || c === 'nonna' || sue + jolly + clone < n || !bersagli(st, k, 'tasca').includes(su) || n === 3 && !ORDINE.includes(y)) return;
  for (let q = 0; q < n; q++) scarta(st, k, q < sue ? c : q < sue + jolly ? 'misto' : 'copione');
  return gioca(st, k, { c, su, n, vuole: y });
};

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const { turno, gente, tappeto, tocchi } = T.tavolo;
const vista = c => BRUTTE[c] ? T.tavolo.carta(BRUTTE[c], fig(c === 'nonna' ? c : 'nonno'), 'red', { classe: 'brutta' }) : carta(c);
const POSTO = i => i ? `${i + 1}ª` : 'Prossima';
// i compiti: cosa si legge se tocca a te, e cosa leggono gli altri
const DETTO = {
  sbircia: ['Le prossime carte', 'guarda le carte'], sistema: ['Le prossime carte', 'riordina le prossime carte'], bivio: ['Guarda e scegli', 'guarda una carta'], preso: ['Hai pescato', 'ha pescato'],
  prendi: ['Prendine una', 'sceglie una carta da prendere'], dove: ['Da dove peschi?', 'sceglie da dove pescare'], dai: ['Dai una carta', 'sceglie una carta da dare'], male: ['Cosa preferisci?', 'butta due carte o si fa rubare'], due: ['Quali due mostri?', 'sceglie due carte da mostrare'], salvi: ['La nonna si è svegliata!', 'decide se salvarsi'],
  rientra: ['Chi fai rientrare?', 'sceglie chi rientra'], zia1: ['Le due zie', 'mette giù le due zie'], zia2: ['Le due zie', 'tiene o scambia la zia']
};
const TUTTI = { pulizie: 'Rimetti una carta nel mazzo', ognuno: 'Metti una carta in cima', insieme: 'Pesca, o butta una carta', merenda: 'Dai una carta', restituite: 'Ridai una carta' };
const BIVIO = { occhiata: ['È la prossima', 'Lasciala lì', 'Mettila in fondo'], guardafondo: ['È l\'ultima', 'Lasciala lì', 'Mettila in cima'], scava: ['È la prossima', 'Prendila', 'Lasciala e prendi la seconda'], sopra: ['È l\'ultima', 'Prendila', 'Mettila in cima'] };
const BECCATO = { nonna: 'La nonna ha beccato', nonno: 'Il nonno ha beccato', cane: 'Il cane ha trovato', trappola: 'La marmellata era di', cattiva: 'La zia cattiva ha preso', armadio: 'L\'armadio si è aperto!' };
// quello che resta addosso a uno, e lo vedono tutti
const segni = (st, io) => {   // io: chi ha già il tasto della ciabatta
  const G = st.segni, ogni = (o, f) => Object.keys(o).map(q => f(+q, o[q])), l = [
    ...ogni(G.vetrina, (q, v) => `<b>${nome(st, q)}</b> ha ${v.map(c => CARTE[c][0]).join(', ')}`), ...ogni(G.mia, (q, a) => `<b>${nome(st, q)}</b> pesca per ${nome(st, a)}`), ...ogni(G.buio, q => `<b>${nome(st, q)}</b> è al buio`),
    ...ogni(G.ferme, (q, n) => `<b>${nome(st, q)}</b>: ${n === 1 ? 'una bloccata' : `${n} bloccate`}`), ...ogni(G.gufo, q => `<b>${nome(st, q)}</b>: massimo 4 carte`), ...ogni(G.gatto, q => `<b>${nome(st, q)}</b>: gatto nero`), ...ogni(G.quadri, q => `<b>${nome(st, q)}</b>: quadrifoglio`)
  ];
  [['cane', 'ha il cane'], ['cestino', 'ha il cestino'], ['zia', 'ha la zia buona'], ['ciab', 'ha la ciabatta']].forEach(([x, d]) => { if (st[x] !== null && !(x === 'ciab' && st.ciab === io)) l.push(`<b>${nome(st, st[x])}</b> ${d}`); });
  if (st.sorte) l.push('Il prossimo pesca e basta');
  return l.length ? `<p class="tv-segni">${l.map(x => `<span>${x}</span>`).join('')}</p>` : '';
};
// una partita lasciata a metà prima della 0.38.0 non ha i pezzi nuovi
const sano = st => { if (!st.segni) { Object.assign(st, { segni: SEGNI(), coda: [], esp: [], di: st.tocca, conNonna: {}, cane: null, cestino: null, zia: null, ciab: null, ha: null, poi: st.fase === 'copri' ? 'turno' : null }); if (st.segreto) Object.assign(st.segreto, { ferme: {}, scelte: {}, sa: {}, cesto: [] }); } return st; };
const mossa = g.mossa; g.mossa = (st, ...x) => mossa(sano(st), ...x);
g.scena = (st, j, capo) => {
  sano(st);
  const k = st.tocca, t = st.ora || {}, chi = k === undefined ? '' : nome(st, k), mio = st.mio || { m: [], f: [] }, v = mio.v || {}, maschio = t.brutta === 'nonno', raccoglie = st.fase === 'raccogli';
  const mia = raccoglie && j !== null ? t.chi.includes(j) : T.tua(st, j), persone = gente(st, { fuori: q => !st.vivi[q] }), addosso = segni(st, mia && st.fase === 'turno' ? k : -1);
  if (st.fase === 'fine') return [`<div class="nn-grande">${fig('dorme')}</div><div class="who corto"><p class="lead">Vince</p><p class="n">${nome(st, st.vince)}</p><p>La dispensa è tutta sua, e la nonna non lo saprà mai</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'fuori') return [`<div class="nn-grande sveglia">${fig(t.che) || fig('nonna')}</div><div class="who corto falso"><p class="lead">${BECCATO[t.che] || BECCATO.nonna}</p><p class="n">${chi}</p><p>${j === k ? st.esp.includes('ritorno') ? 'Sei fuori! Ma tieni le carte: puoi rientrare' : 'Sei fuori! Adesso fai il tifo' : t.che === 'nonno' ? 'Col nonno non si salva nessuno: è fuori!' : 'Non aveva niente per salvarsi: è fuori!'}</p></div>${persone}`,
    mia || capo ? '<button class="btn big" id="ok" data-x="ok">Si va avanti</button>' : T.toccaRiga(st), alto];
  const posti = `<div class="scelte">${POSTI.map(([n], q) => `<button data-x="metti ${q}">${n}</button>`).join('')}</div>`;
  if (st.fase === 'nonna' && t.che !== 'rimetti') {
    const altri = j !== null && !mia ? ['occhio', 'lascia'].filter(c => mio.m.includes(c) && (c === 'occhio' || st.vivi[j]) && !(t.occhi || []).includes(j)) : [];
    return [`<div class="nn-grande sveglia">${fig(maschio ? 'nonno' : 'nonna')}</div><div class="who corto"><p class="lead">${maschio ? 'È passato il nonno!' : t.con === 'rientro' ? 'Rientra anche la sua nonna' : 'La nonna si è svegliata!'}</p><p class="n">${chi}</p><p>${maschio ? 'Per stavolta si salva. Il nonno torna nel mazzo, scoperto' : t.con && CARTE[t.con] ? `Si salva: ${CARTE[t.con][0].toLowerCase()}! La nonna torna nel mazzo` : 'La nonna torna nel mazzo'}</p></div>
    ${mia ? `<p class="nota">Dove ${maschio ? 'lo' : 'la'} rimetti? <b>Non farlo vedere a nessuno</b></p>${posti}` : persone}`, mia ? '' : altri.length ? altri.map(c => `<button class="btn alt" data-x="${c}">${c === 'occhio' ? 'Occhio lungo: guardo dove la mette' : 'Faccio io: la rimetto io'}</button>`).join('') : `<p class="tocca">${chi} sceglie dove rimetterl${maschio ? 'o' : 'a'}</p>`, alto];
  }
  if (st.fase === 'salvi') return [`<div class="nn-grande sveglia">${fig('nonna')}</div><div class="who corto"><p class="lead">La nonna si è svegliata!</p><p class="n">${chi}</p><p>${mia ? 'Ti salvi con la minestra? Se esci tieni le carte, e un altro può farti rientrare' : 'Si salva, o esce apposta?'}</p></div>${persone}`,
    mia ? '<button class="btn big" id="si" data-x="si">Mi salvo</button><button class="btn alt" id="no" data-x="no">Esco e tengo le carte</button>' : T.toccaRiga(st), alto];
  const una = c => `<div class="tv-una">${vista(c)}<p class="frase">${BRUTTE[c] ? 'Se la prendi si sveglia!' : spiega(c)}</p></div>`, tre = (l, posto, tasto) => `<div class="tv-${l.length > 3 ? 'mano' : 'tre'}">${l.map((c, i) => `<${tasto ? `button data-x="p ${i}"` : 'div'}>${posto ? `<span>${POSTO(i)}</span>` : ''}${vista(c)}</${tasto ? 'button' : 'div'}>`).join('')}</div>`;
  const bene = '<button class="btn big" id="ok" data-x="ok">Ho visto</button>';
  if (st.fase === 'svela') return [`${turno(false, 'Le prossime carte', 'le vedono tutti')}${tre(st.mostra || [], true)}`, mia || capo ? bene : T.toccaRiga(st)];
  // quello che vede e decide solo chi tocca
  if (mia && k !== undefined && !raccoglie) {
    const alta = turno(true, st.fase === 'sbircia' && t.che === 'mano' ? `Le carte di ${nome(st, t.su)}` : t.che === 'rimetti' ? 'Hai pescato' : (DETTO[st.fase] || [''])[0]), due = (a, xa, b, xb) => `<button class="btn big" id="si" data-x="${xa}">${a}</button><button class="btn alt" id="no" data-x="${xb}">${b}</button>`;
    if (st.fase === 'preso') return [`${alta}${mio.u ? una(mio.u) : ''}`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>'];
    if (st.fase === 'sbircia') return [`${alta}${t.che === 'radar' ? `<div class="who"><p class="lead">La nonna</p><p class="n">${v.n > 0 ? `è la ${v.n + 1}ª carta` : 'è la prossima!'}</p></div>` : `<p class="nota">Le vedi solo tu</p>${tre(v.c || [], t.che !== 'mano')}`}`, bene];
    if (st.fase === 'sistema') return [`${alta}<p class="nota">Toccale nell'ordine in cui vuoi che escano</p><div class="tv-tre nn-ordina">${(v.c || []).map((c, i) => `<button data-i="${i}" aria-pressed="false"><span>&nbsp;</span>${vista(c)}</button>`).join('')}</div>`, `<button class="btn big" id="ok" disabled>${t.mostra ? `Così, e mostrale ${T.ad(st.nomi[dopo(st)])} ${nome(st, dopo(st))}` : 'Rimettile così'}</button>`, (el, tocca) => {
      const l = [...el.querySelectorAll('.nn-ordina button')], b = el.querySelector('#ok'), p = [];
      l.forEach(q => q.onclick = () => { const i = +q.dataset.i, d = p.indexOf(i); d < 0 ? p.push(i) : p.splice(d, 1); T.tone(520, .05); l.forEach(y => { const w = p.indexOf(+y.dataset.i); y.setAttribute('aria-pressed', w >= 0); y.firstElementChild.textContent = w < 0 ? '\u00a0' : POSTO(w); }); b.disabled = p.length < l.length; });
      b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; tocca('ordina ' + p.join(' ')); };
    }];
    if (st.fase === 'bivio') { const [n, a, b] = BIVIO[t.che]; return [`${turno(true, n, 'la vedi solo tu')}${v.c ? una(v.c[0]) : ''}`, due(a, 'si', b, 'no')]; }
    if (st.fase === 'nonna') return [`${alta}${v.c ? una(v.c[0]) : ''}<p class="nota">Dove la rimetti? <b>Non farlo vedere a nessuno</b></p>${posti}`, '', alto];
    if (st.fase === 'dove') return [`${alta}${t.che === 'sorte' ? '<p class="nota">Questo turno niente carte: <b>peschi e basta</b></p>' : ''}<div class="nn-grande">${fig('dorme')}</div>${posti}`, '', alto];
    if (st.fase === 'prendi') return [`${alta}<p class="nota">Sono di <b>${nome(st, t.su)}</b>. Tocca quella che vuoi</p>${tre(v.c || [], false, true)}`, ''];
    if (st.fase === 'rientra') return [`${alta}<div class="scelte">${fuori(st).map(q => `<button data-x="chi ${q}">${nome(st, q)}</button>`).join('')}</div>`, ''];
    if (st.fase === 'zia1') return [`${alta}<p class="nota">Una va davanti a te, una davanti a <b>${nome(st, t.su)}</b>, coperte. Poi ${nome(st, t.su)} sceglie se <b>scambiare</b></p><div class="tv-tre nn-zie"><div><span>Vale tutto</span>${carta('buona')}</div><div><span>Sei fuori</span>${T.tavolo.carta('Zia cattiva', fig('cattiva'), 'red', { classe: 'brutta' })}</div></div>`, due('Tengo io la zia buona', 'tieni', `La buona va ${T.ad(st.nomi[t.su])} ${nome(st, t.su)}`, 'dai')];
    if (st.fase === 'zia2') return [`${alta}<div class="who corto"><p class="lead">Davanti a te c'è una zia coperta</p><p class="n">Buona o cattiva?</p><p><b>${nome(st, t.con)}</b> lo sa. Guarda che faccia fa!</p></div>`, due('Tengo la mia', 'tengo', 'Scambio', 'scambio')];
  }
  // il tavolo
  const attesa = st.fase === 'attesa', a = st.att, dare = mia && ['dai', 'male', 'due'].includes(st.fase) || raccoglie && mia, gioca = mia && st.fase === 'turno', morto = j !== null && !st.vivi[j], guarda = morto && !mio.m.length;
  const chiuse = c => conte(mio.f || [], c), tante = c => conte(mio.m, c) - chiuse(c), jolly = c => DOLCI.includes(c) ? tante('misto') : 0, quante = c => { const q = tante(c) + jolly(c); return q === 1 && DOLCI.includes(c) && tante('copione') ? 2 : q; };
  const gatto = q => !!st.segni.gatto[q], io = j === null ? k : j, daChi = Number.isInteger(st.da) ? `${T.ad(st.nomi[st.da])} ${nome(st, st.da)}` : '', altro = vivi(st).length > 1 && k !== undefined ? `poi ${nome(st, dopo(st))}` : '';
  const riga = attesa ? turno(false, `${nome(st, a.k)}: ${titolo(a)}`, a.no ? 'annullata' : a.su >= 0 ? `${T.ad(st.nomi[a.su])} ${nome(st, a.su)}` : '')
    : raccoglie ? turno(mia, mia ? TUTTI[t.che] : `Mancano ${t.chi.length} ${t.chi.length === 1 ? 'persona' : 'persone'}`, t.che === 'merenda' ? `per ${nome(st, t.su)}` : '')
      : dare ? turno(true, DETTO[st.fase][0], st.fase === 'dai' ? daChi : '') : gioca ? turno(true, 'Tocca a te!', st.turni > 1 ? `fai ${st.turni} turni` : altro)
        : ['copri', 'turno'].includes(st.fase) ? turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, st.turni > 1 && st.di === k ? `fa ${st.turni} turni` : altro) : turno(false, `${chi} ${st.fase === 'nonna' ? 'rimette la carta' : (DETTO[st.fase] || [])[1] || ''}`);
  const rischio = Math.max(1, Math.round(st.mazzo / Math.max(1, st.nonne))), [c1, n1, k1] = st.sopra || [];
  const tavolo = tappeto({
    mazzo: st.mazzo, dorso: st.cima ? fig('nonno') : fig('dorme'), tira: gioca, log: attesa ? a.vuole ? `Chiede: *${CARTE[a.vuole][0]}*` : '' : mio.sa || st.log,
    carta: c1 && CARTE[c1] ? carta(c1, { n: n1 > 1 ? n1 : 1, classe: attesa ? a.no ? 'annullata' : 'cala' : '' }) : '', chi: c1 ? nome(st, k1) : 'Scarti',
    sotto: attesa ? '<p class="barra" data-p aria-hidden="true"></p>' : `<p class="tv-rischio">${st.cima ? '<b>La prossima carta è il nonno!</b>' : gioca && mio.cima ? `<span>Col cornetto vedi la prossima: <b>${BRUTTE[mio.cima] || CARTE[mio.cima][0]}</b></span>` : `<i>${fig('faccia')}</i><span><b>${st.nonne}</b> ${st.esp.includes('armadio') ? 'in giro' : 'nel mazzo'}<br><b>1</b> ogni ${rischio}</span>`}</p>`
  });
  if (st.fase === 'copri') return [`${riga}${persone}${addosso}${tavolo}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${st.poi === 'raccogli' ? `<p>${TUTTI[t.che]}</p>` : st.poi && st.poi !== 'turno' ? `<p>${st.poi === 'nonna' ? 'Deve rimettere la nonna nel mazzo' : `${(DETTO[st.poi] || ['', ''])[1]}`} <b>${daChi}</b></p>` : ''}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', alto];
  const puoi = c => puo(st, io, c, mio.m), coppia = c => c !== 'nonna' && quante(c) > 1 && !gatto(io) && bersagli(st, io, 'tasca').length > 0;
  const posso = attesa && j !== null && j !== a.u && mio.m.includes('silenzio') && !gatto(j), subito = c => st.fase === 'turno' && !gioca && j !== null && SUBITO.includes(c) && tante(c) > 0 && (st.vivi[j] || c !== 'sistemaora') && puoi(c);
  const si = c => dare ? st.fase === 'dai' || raccoglie && buona(t, c) : gioca ? tante(c) > 0 && (puoi(c) || c === 'buona') || tante(c) > 0 && coppia(c) : posso && c === 'silenzio' || subito(c);
  // prima quelle che si possono giocare, i dolci in fondo
  const tipi = [...new Set(mio.m)].sort((x, y) => si(y) - si(x) || DOLCI.includes(x) - DOLCI.includes(y)), libere = tipi.filter(c => tante(c) > 0 && !['nonna', 'buona'].includes(c));
  const mano = mio.b ? `<div class="tv-mano nn-mano">${Array(mio.b).fill(`<div class="cg dorso"><i>${fig('buio')}</i></div>`).join('')}</div>`
    : `<div class="tv-mano nn-mano${gioca || dare || posso || tipi.some(si) ? '' : ' ferma'}">${tipi.map(c => c === 'nonna' ? vista(c) : carta(c, { n: conte(mio.m, c), tasto: true, si: si(c), nuova: mio.u === c, tieni: chiuse(c) && !tante(c) ? 'bloccata' : TIENI.includes(c) ? 'tienila' : '' })).join('')}</div>`;
  const cosa = guarda ? 'Sei fuori: guarda chi la sveglia!' : mio.b && (gioca || dare) ? 'Sei al buio: non vedi le tue carte finché non peschi.' : raccoglie ? mia ? t.che === 'insieme' ? 'Tocca una carta per buttarla, oppure <b>pesca</b>.' : `Scegli tu quale. ${TUTTI[t.che]}.` : 'Fatto! Si aspettano gli altri.' : st.fase === 'male' && mia ? `Butta due carte, o <b>${nome(st, st.da)}</b> te ne ruba una a caso.` : st.fase === 'due' && mia ? `Scegli due carte da mostrare: <b>${nome(st, st.da)}</b> ne prende una.` : dare ? `Scegli la carta da dare ${daChi}.`
    : gioca ? tipi.some(si) ? 'Gioca le carte che <b>brillano</b>, quante ne vuoi. Poi <b>pesca</b>.' : 'Niente da giocare: <b>pesca</b>.' : posso ? 'Vuoi annullarla? Decidi in fretta!' : attesa ? a.n > 3 ? 'Butta cinque carte diverse e ne riprende una già giocata.' : a.n > 2 ? TRE : a.n > 1 ? DUE : CARTE[a.c][1] : tipi.some(si) ? 'Non tocca a te, ma quella che <b>brilla</b> la puoi giocare subito.' : 'Non tocca a te. Tocca una carta per leggere cosa fa.';
  const scarti = ORDINE.filter(c => st.scarti[c] > 0), ciab = gioca && !mio.b ? `${st.ciab === k && bersagli(st, k, 'tasca').length ? '<button class="btn alt" id="ciab">Tira la ciabatta: rubi una carta</button>' : ''}` : '', extra = gioca && !mio.b ? `${mazzoDi(st) === 'classico' && libere.length > 4 && scarti.length && !gatto(io) ? '<button class="btn alt" id="cinque">Butta 5 carte diverse<small>e riprendi una carta già giocata</small></button>' : ''}` : '';
  const attivo = gioca || dare || tipi.some(subito);
  return [`${riga}${persone}${addosso}${tavolo}${ciab}${guarda ? '' : mano}${extra}`,
    `${T.tavolo.spiega(cosa)}${posso ? '<button class="btn big vieta" id="sil" data-x="silenzio">Annulla!</button>' : attivo ? `<button class="btn big" id="ok"></button><button class="btn alt" id="due" hidden></button><button class="btn alt" id="tre" hidden></button>` : ''}`, (el, tocca) => {
      alto(el);
      const b = el.querySelector('#ok'), due = el.querySelector('#due'), tris = el.querySelector('#tre');
      const manda = x => { if (!document.querySelector('#sheet').hidden) T.closeSheet(); if (b) { b.disabled = true; b.dataset.fermo = 1; } tocca(x); };
      const metti = (e, s, fn, no) => { e.hidden = !s; e.innerHTML = s; e.onclick = fn; e.disabled = !!no; };
      const persona = (n, l, fn) => T.sheet(`<h3>${n}</h3><div class="prezzi nomi">${l.map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} <b class="tv-q">${st.quante[q]}</b></button>`).join('')}</div><button class="btn" data-close>Lascia stare</button>`, n, s =>
        s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => fn(+q.dataset.k)));
      const figurine = l => l.map(c => carta(c, { tasto: true, si: true })).join('');
      const quale = (n, l, fn) => T.sheet(`<h3>${n}</h3><div class="tv-mano">${figurine(l)}</div>`, n, s => s.querySelectorAll('[data-c]').forEach(q => q.onclick = () => fn(q.dataset.c)));
      const vittime = bersagli(st, io, 'tasca'), diChi = c => ({ indica: 'Chi fa due turni?', indica3: 'Chi fa tre turni?', merenda: 'A chi va la merenda?', cane: 'Addosso a chi?' })[c] || `${CARTE[c][0]}: a chi?`;
      // n carte dalla mano (partono quelle già scelte, si possono cambiare)
      const alcune = (n, l, prese, titolo, fn, che = 'Butta queste') => T.sheet(`<h3>${titolo}</h3><div class="tv-mano" id="via5">${figurine(l)}</div><button class="btn" id="ok5">${che}</button>`, titolo, s => {
        const o = s.querySelector('#ok5'), q5 = [...s.querySelectorAll('#via5 button')], segna = () => { q5.forEach((q, i) => q.setAttribute('aria-pressed', prese.includes(i))); o.disabled = prese.length !== n; o.textContent = prese.length === n ? che : `Ne servono ${n} (${prese.length})`; };
        q5.forEach((q, i) => q.onclick = () => { const d = prese.indexOf(i); d < 0 ? prese.push(i) : prese.splice(d, 1); segna(); });
        o.onclick = () => fn(prese.map(i => l[i]));
        segna();
      });
      const una = (c, come) => { const x = come || c, y = x === 'copione' ? copia(st, io, mio.m) : x, m = come ? ['g', c, -1, come] : ['g', c, -1]; if (!vuoleChi(st, io, y, mio.m)) return manda(m); persona(diChi(y), bersagli(st, io, y), q => { m[2] = q; manda(m); }); };
      const testo = (c, va) => {
        if (!b) return;
        metti(due, ''); metti(tris, '');
        if (st.fase === 'male') { metti(b, 'Fatti rubare una carta', () => manda('ruba')); return metti(due, 'Butta due carte', () => alcune(2, mio.m.filter(y => y !== 'nonna'), [], 'Quali due butti?', l => manda(['butta', l]))); }
        if (st.fase === 'due') return metti(b, mio.b ? 'Due a caso' : 'Scegli quali due', () => mio.b ? manda(['due', '?']) : alcune(2, mio.m.filter(y => y !== 'nonna'), [], 'Quali due mostri?', l => manda(['due', l]), 'Mostra queste'));
        if (raccoglie) return t.che === 'insieme' && !va ? metti(b, 'Pesca', () => manda(['r', 'pesca'])) : metti(b, mio.b ? 'Una a caso' : va ? `${t.che === 'insieme' ? 'Butta' : 'Dai'} «${CARTE[c][0]}»` : 'Scegli una carta', () => manda(['r', c || '?']), !va && !mio.b);
        if (dare) return metti(b, mio.b ? 'Una a caso' : c ? `Dai «${CARTE[c][0]}»` : 'Scegli una carta', () => manda(['dai', c || '?']), !c && !mio.b);
        if (!gioca) return metti(b, va ? `Gioca subito «${CARTE[c][0]}»` : '', () => una(c));
        if (!c || !va) { metti(b, st.turni > 1 ? `Pesca (ancora ${st.turni} turni)` : 'Pesca', () => manda('pesca')); if (mio.b) metti(due, 'Gioca una carta a caso', () => manda(['caso'])); return; }
        const ruba2 = () => persona('A chi rubi una carta?', vittime, q => manda([2, c, q])), chiedi = () => persona('A chi la chiedi?', vittime, q => quale('Quale carta vuoi?', nelGioco(mazzoDi(st), st.esp, st.cfg.tel), y => manda([3, c, q, y]))), n = coppia(c) ? quante(c) : 1;
        if (c === 'buona') metti(b, 'Falla valere come…', () => quale('Che carta diventa?', nelGioco(mazzoDi(st), st.esp, st.cfg.tel).filter(y => puoi(y) && !NO_COPIA.includes(y)), y => una('buona', y)));
        else if (puoi(c)) { metti(b, `Gioca «${CARTE[c][0]}»`, () => una(c)); metti(due, n > 1 ? 'Giocane 2: ruba una carta' : '', ruba2); }
        else metti(b, 'Giocane 2: ruba una carta', ruba2);
        metti(tris, n > 2 ? 'Giocane 3: chiedi una carta' : '', chiedi);
      };
      tocchi(el, c => { const y = c === 'copione' && copia(st, io, mio.m); return [`${spiega(c, quante(c))}${y ? ` Adesso è <b>${CARTE[y][0]}</b>.` : ''}${gioca && !si(c) && SOLE.includes(c) ? ' <b>Adesso non va.</b>' : ''}`, CARTE[c][0], colore(c)]; }, testo);
      const maz = el.querySelector('#mazzo'); if (gioca) maz.onclick = () => { maz.disabled = true; manda('pesca'); };
      testo();
      const b5 = el.querySelector('#cinque'), bc = el.querySelector('#ciab'), primi = [...libere.filter(c => DOLCI.includes(c)), ...libere.filter(c => !DOLCI.includes(c)).reverse()];
      if (b5) b5.onclick = () => alcune(5, primi, [0, 1, 2, 3, 4], 'Butta cinque carte diverse', l => quale('Quale riprendi?', scarti, y => manda([5, l, y])));
      if (bc) bc.onclick = () => persona('A chi tiri la ciabatta?', vittime, q => manda(['ciabatta', q]));
    }];
};
T.scena.gioco(g);
}
