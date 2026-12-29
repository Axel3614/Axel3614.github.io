{
// Il guastafeste (0.90.0; Among Us, chiesto dall'utente il 29 dicembre 2026). Dal vivo, in giro per casa: ognuno ha i suoi compiti nelle stanze vere, uno
// (o più) finge e addormenta gli altri toccandoli sulla spalla. Solo ognuno col suo telefono. Stanze, compiti e ruoli in data/guasta.js, i giochini in
// guasta-compiti.js. Regola prima di tutte: lo schermo del guastafeste è uguale a quello degli altri (stesse pagine, tasti, suoni), cambia solo qualche parola
const D = T.guasta, S = D.STANZE, C = D.COMPITI, R = D.RUOLI, POTERI = Object.keys(R), AIUTO = POTERI.filter(k => !R[k][1]), CATTIVI = POTERI.filter(k => R[k][1]);
const g = {
  id: 'guasta', min: 4, max: 15, soloTel: true, name: 'Il guastafeste', color: 'viola', meta: 'Da 4 a 15 · in giro per casa, un telefono a testa',
  icon: T.icon('<path d="M50 6l9 19 21-5-9 20 19 10-19 10 9 20-21-5-9 19-9-19-21 5 9-20L10 50l19-10-9-20 21 5z"/><path d="M38 44l8 5M62 44l-8 5M38 64q12-9 24 0" fill="none" stroke="var(--c,#000)" stroke-width="6" stroke-linecap="round" style="mix-blend-mode:screen"/>'),
  rules: '<ol><li>State preparando una <b>festa</b>: ognuno ha dei compiti da fare <b>nelle stanze vere</b> di casa, col suo telefono.</li><li>Tra voi c\'è un <b>guastafeste</b>: finge di lavorare e, quando nessuno guarda, ti <b>tocca la spalla</b>. Tu ti addormenti lì dove sei, in silenzio.</li><li>Chi trova uno che dorme tocca il <b>suo telefono</b>: suona l\'allarme, ci si raduna e si <b>vota</b>.</li><li>Finite i compiti o cacciate il guastafeste: <b>festa salva</b>. Se vi addormenta quasi tutti, è rovinata.</li></ol>',
  cosa: 'giocano dal loro'
};
g.auto = { quanti: [[0, 1], [8, 2], [13, 3]], compiti: [[0, 6], [6, 5], [10, 4]], attesa: [[0, 45], [7, 35], [10, 30]], parla: [[0, 60], [7, 90], [11, 120]] };
const modo = () => T.get('guasta-modo', 'festa') === 'nascondino' ? 'nascondino' : 'festa';
const GUASTI = ['luce', 'arrosto', 'stereo', 'porte'];
const ESP = T.scena.espansioni(g, [
  ['luce', 'Salta la luce', 'Il guastafeste stacca la corrente: schermi al buio finché qualcuno non va al contatore'], ['arrosto', "Brucia l'arrosto", 'Un minuto per aggiustare in due stanze diverse, se no la festa è rovinata'],
  ['stereo', 'Musica a tutto volume', 'I compiti spariscono e la campanella non si sente, finché qualcuno non abbassa lo stereo'], ['porte', 'Porte bloccate', 'Il guastafeste blocca una stanza: per mezzo minuto lì non si fa niente'],
  ...POTERI.slice(0, 3).map(k => [k, R[k][0], R[k][2]]), ['angelo', D.ANGELO[0], 'Il primo che si addormenta può proteggere una persona per 30 secondi'], ...POTERI.slice(3).map(k => [k, R[k][0], R[k][2]]),
  ['sentono', 'La trombetta', 'Un compito uguale per tutti che si sente in tutta la casa. Ma solo se lo fa uno che aiuta davvero'], ['barra', 'La barra sta ferma', 'Quanti compiti mancano si vede solo quando ci si raduna'],
  ['segreto', 'Voto segreto', 'Si sa quanti voti ha preso ognuno, non chi ha votato chi'], ['nonsidice', 'Non si dice chi era', 'Chi viene cacciato se ne va senza svelare se era il guastafeste']
], {
  pronti: [
    ['guasta:aiutante', 'La prima festa', 'Compiti, nanna e voto: si impara subito', []],
    ['guasta:arrosto', 'Si rompe tutto', 'Il guastafeste stacca la luce, brucia l\'arrosto, alza la musica e blocca le porte', [...GUASTI, 'sentono']],
    ['guasta:detective', 'Ognuno il suo potere', 'Con i ruoli speciali, da tutte e due le parti', [...GUASTI, ...AIUTO, 'angelo', ...CATTIVI]],
    ['guasta:nonsidice', 'Non ti fidare', 'Voto segreto, barra ferma e nessuno dice chi era', ['luce', 'arrosto', 'barra', 'segreto', 'nonsidice']],
    ['guasta:nascondino', 'Nascondino', 'Uno cerca e si sa chi è. Gli altri si nascondono, e i compiti accorciano il tempo', [], 'nascondino']
  ],
  liv: { ...Object.fromEntries(GUASTI.map(k => [k, 'Cosa si rompe'])), ...Object.fromEntries([...AIUTO, 'angelo'].map(k => [k, 'Chi aiuta'])), ...Object.fromEntries(CATTIVI.map(k => [k, 'Chi rovina'])), sentono: 'Regole', barra: 'Regole', segreto: 'Regole', nonsidice: 'Regole' },
  titoli: ['Cosa si rompe', 'Chi aiuta', 'Chi rovina', 'Regole'], img: k => T.fig('guasta', { festa: 'aiutante', sentono: 'trombetta' }[k] || k),
  mazzo: { base: 'festa', nome: 'Il gioco', altro: 'Cosa c\'è dentro', ora: modo, metti: k => T.set('guasta-modo', k), voci: [['festa', 'Il guastafeste', 'Uno rovina la festa di nascosto'], ['nascondino', 'Nascondino', 'Uno cerca, gli altri si nascondono. Il resto qui non serve']], nascondi: m => m === 'nascondino' }
}, 'Come si gioca?', 'La prima festa');
g.righe = c => { const su = c.stanze && c.stanze.length > 2 ? c.stanze : D.SOLITE; return `<div class="blk"><span>Le stanze<small>Quelle vere, almeno tre. Tocca quelle che avete</small></span><div class="gf-st">${Object.entries(S).map(([k, x]) => `<button data-st="${k}" aria-pressed="${su.includes(k)}">${x[0]}</button>`).join('')}</div></div>`
  + ESP.riga() + T.segAuto('Quanti guastafeste?', 'quanti', [[1, '1'], [2, '2'], [3, '3']], c.quanti) + T.segAuto('Compiti a testa', 'compiti', [[3, '3'], [5, '5'], [7, '7']], c.compiti)
  + T.segAuto('Tra una nanna e l\'altra', 'attesa', [[20, '20 secondi'], [40, '40'], [60, '60']], c.attesa) + T.segAuto('Quanto si parla?', 'parla', [[30, '30 secondi'], [60, '60'], [120, '120'], [0, 'Quanto volete']], c.parla); };
g.leggi = () => ({ ...ESP.leggi(), nascondino: modo() === 'nascondino', stanze: [...document.querySelectorAll('.gf-st [aria-pressed="true"]')].map(b => b.dataset.st), ...Object.fromEntries(['quanti', 'compiti', 'attesa', 'parla'].map(k => [k, +(T.segv(k) ?? -1)])) });
{ const apri = g.start; g.start = () => { apri(); const l = document.querySelector('.gf-st'); l.onclick = e => { const b = e.target.closest('button'); if (!b) return; const su = b.getAttribute('aria-pressed') === 'true'; if (su && l.querySelectorAll('[aria-pressed="true"]').length < 4) return T.vieta('Servono almeno tre stanze'); b.setAttribute('aria-pressed', !su); T.tone(su ? 440 : 660, .05); }; }; }

// ---- la partita. Pubblico (st): fase, giro, noti (0 sveglio, 1 a nanna, 2 mandato a casa: quello che sanno tutti), barra, guasto, porta. Il resto in st.segreto
const TORNA = 20e3, ROMPE = 30e3, via = (st, j) => (st.via || []).includes(j);
const cattivo = (st, j) => st.segreto.g.includes(j), sveglio = (st, j) => !via(st, j) && !st.noti[j] && !st.segreto.nanna[j];
const posti = st => st.nomi.map((_, k) => k), svegli = st => posti(st).filter(j => sveglio(st, j)), ha = (st, j, k) => st.segreto.ruoli[j] === k;
const conto = st => { const l = posti(st).filter(j => !cattivo(st, j) && !via(st, j)); return [l.reduce((t, j) => t + st.segreto.fatti[j].length, 0), l.reduce((t, j) => t + st.segreto.compiti[j].length, 0)]; };
const segnaBarra = st => { const [f, tot] = conto(st); st.barra = [Math.min(f + st.segreto.trucco, Math.max(f, tot - 1)), tot]; };
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, nas = !!cfg.nascondino, stanze = (cfg.stanze || []).filter(s => S[s]), qui = stanze.length > 2 ? stanze : D.SOLITE, t = Date.now();
  const giro = T.shuffle(nomi.map((_, k) => k)), q = nas ? 1 : Math.max(1, Math.min(cfg.quanti || 1, Math.floor((n - 1) / 2))), cat = giro.slice(0, q), buoni = giro.slice(q), ruoli = {};
  if (!nas) [[AIUTO, buoni], [CATTIVI, cat]].forEach(([l, chi]) => T.shuffle(l.filter(k => cfg[k])).slice(0, chi.length).forEach((k, i) => { ruoli[chi[i]] = k; }));
  const st = { cfg: { ...cfg, stanze: qui }, nomi, nas, fase: 'ruoli', giro: 0, noti: nomi.map(() => 0), pronti: nomi.map(() => false), quanti: q, barra: [0, 1], guasto: null, porta: null, vinte: prima && prima.vinte.length === n ? prima.vinte : nomi.map(() => 0),
    segreto: { g: cat, ruoli, compiti: D.assegna(n, cfg.compiti > 0 ? cfg.compiti : 5, qui, { sentono: !nas && cfg.sentono, corti: nas }), fatti: nomi.map(() => []), nanna: nomi.map(() => null), dove: nomi.map(() => ''), nota: nomi.map(() => null), camp: nomi.map(() => 1), pot: nomi.map(() => 0), finto: nomi.map(() => 0), trucco: 0, voti: {}, pronto: t, rompe: t, chiude: t, scudo: null, angelo: -1, crono: [] } };
  if (nas) st.cerca = cat[0];
  segnaBarra(st); return st;
};
g.privato = (st, j) => {
  const z = st.segreto, c = cattivo(st, j), k = z.angelo === j ? 'angelo' : z.ruoli[j] || '';
  if (st.finita) return { f: [] };
  return { g: c, soci: c ? z.g.filter(x => x !== j) : [], ruolo: k, c: z.compiti[j], f: z.fatti[j], nanna: z.nanna[j], nota: z.nota[j], camp: z.camp[j], pot: z.pot[j], voto: z.voti[j] ?? null, indizio: ha(st, j, 'detective') && z.indizio || null, ...(c && { pronto: z.pronto, rompe: z.rompe, chiude: z.chiude }) };
};
g.sempre = /^/;   // qui si gioca tutti insieme: ogni messaggio dice da sé a che giro è (vedi RX)
// la leggono anche gli altri telefoni, che non hanno st.segreto: al raduno chi dorme è già in noti
g.mancano = st => ['ruoli', 'raduno'].includes(st.fase) ? posti(st).filter(j => !st.pronti[j] && !via(st, j) && !st.noti[j]) : [];
g.qui = (st, j) => ({ fase: st.fase, suono: st.finita && st.era ? st.era.includes(j) === (st.vince === 'g') ? 'vince' : 'no' : st.nas && st.fase === 'cerca' && j !== st.cerca && !st.noti[j] ? null : st.suono });   // chi è nascosto non fa rumore
const nota = (st, j, t) => { st.segreto.nota[j] = { n: (st.n || 0) + 1, t }; };
const finisce = (st, chi, perche) => {
  const z = st.segreto; st.vince = chi; st.perche = perche; st.era = z.g; st.ruoli = z.ruoli; st.nanna = z.nanna.map((x, j) => x ? 1 : 0); st.crono = z.crono.slice(-6); segnaBarra(st);
  posti(st).forEach(j => { if (z.g.includes(j) === (chi === 'g')) st.vinte[j]++; });
  delete st.fine; st.guasto = st.porta = null; st.fase = 'fine'; st.finita = true; return true;
};
// ha vinto qualcuno?
const controlla = st => {
  if (st.nas) { const l = posti(st).filter(j => j !== st.cerca && !st.noti[j] && !via(st, j)); return via(st, st.cerca) ? finisce(st, 'a', 'via') : !l.length ? finisce(st, 'g', 'presi') : false; }
  const s = svegli(st), c = s.filter(j => cattivo(st, j)).length, [f, tot] = conto(st);
  return !c ? finisce(st, 'a', 'presi') : c >= s.length - c ? finisce(st, 'g', 'nanna') : tot && f >= tot ? finisce(st, 'a', 'compiti') : false;
};
const riparte = st => {
  const t = Date.now(), z = st.segreto; st.giro++; st.fase = 'giro'; delete st.fine; st.esito = null; st.chiama = null;
  if (st.nas) { st.fase = 'conta'; st.fine = t + 30e3; st.dura = 30e3; st.suono = 'si'; return true; }
  z.pronto = t + st.cfg.attesa * 1000 / st.quanti; z.rompe = z.chiude = st.campana = t + TORNA; z.finto = z.finto.map(() => 0); z.scudo = null;
  posti(st).forEach(j => { z.pot[j] = z.ruoli[j] === 'giudice' && z.pot[j] < 0 ? -1 : 0; });
  segnaBarra(st); st.suono = 'si'; return true;
};
// tutti al tavolo. come: la campanella, o qualcuno trovato a dormire
const raduna = (st, chi, come) => {
  const z = st.segreto; st.nuovi = posti(st).filter(j => z.nanna[j] && !st.noti[j]); st.nuovi.forEach(j => { st.noti[j] = 1; });
  st.fase = 'raduno'; st.chiama = { chi, come }; st.pronti = st.nomi.map(() => false); st.porta = null; if (st.guasto && st.guasto.t === 'arrosto') st.guasto = null; delete st.fine;
  if (come === 'trovato') { const s = svegli(st), c = s.filter(j => cattivo(st, j)), d = s.find(j => ha(st, j, 'detective')); z.indizio = T.shuffle([T.pick(c), ...T.shuffle(s.filter(j => !c.includes(j) && j !== d)).slice(0, 2)]); }
  segnaBarra(st); return true;
};
const allaParola = st => { st.fase = 'parla'; if (st.cfg.parla > 0) { st.dura = st.cfg.parla * 1000; st.fine = Date.now() + st.dura; } st.suono = 'tic'; return true; };
const alVoto = (st, cand, chi, ballo) => { st.fase = 'voto'; st.cand = cand; st.votano = chi; st.ballo = ballo; st.hanno = 0; st.segreto.voti = {}; st.dura = 60e3; st.fine = Date.now() + st.dura; st.suono = 'tic'; return true; };
// pari in testa: ballottaggio, una volta sola (la regola di tutti i voti dell'app). Se vince «nessuno», o è pari con lui, resta tutto com'è
const spoglio = (st, annullato) => {
  const z = st.segreto, v = z.voti, q = k => Object.values(v).filter(x => x === k).length, m = Math.max(0, ...st.cand.map(q)), pari = st.cand.filter(k => q(k) === m); delete st.fine;
  const nessuno = annullato || !m || q(-1) >= m;
  if (!nessuno && pari.length > 1 && !st.ballo) { const altri = svegli(st).filter(k => !pari.includes(k)); if (altri.length) return alVoto(st, pari, altri, true); }
  const k = nessuno || pari.length > 1 ? -1 : pari[0];
  st.fase = 'esito'; st.esito = { k, annullato: !!annullato, era: k < 0 || st.cfg.nonsidice ? null : cattivo(st, k), pari: !nessuno && pari.length > 1, voti: [...st.cand, -1].flatMap(c => { const l = Object.keys(v).filter(x => v[x] === c); return l.length ? [[c, st.cfg.segreto ? l.length : l.map(Number)]] : []; }) };
  if (k >= 0) { st.noti[k] = 2; z.crono.push([k, 'casa']); }
  st.suono = k < 0 ? 'no' : 'si'; return controlla(st) || true;
};
const RX = /^(\d{1,3})\|([a-z]+)(?: (\w+))?(?: (\d))?\|([\d,]*)\|([a-z]*)$/;
g.mossa = (st, j, x, capo) => {
  if (st.finita) return;
  const z = st.segreto, t = Date.now();
  if (st.fase !== 'ruoli' && j !== -1 && controlla(st)) return true;   // uno se n'è andato, e bastava lui
  if (j === -1) {
    if (st.fase === 'ruoli' || st.fase === 'raduno') return st.fase === 'ruoli' ? riparte(st) : allaParola(st);
    if (x !== 'tempo') return;
    if (st.fase === 'giro') return st.guasto && finisce(st, 'g', 'arrosto');
    if (st.fase === 'conta') { const n = st.nomi.length; st.fase = 'cerca'; st.dura = (150 + 25 * n) * 1000; st.fine = t + st.dura; st.suono = 'tempo'; return true; }
    if (st.fase === 'cerca') return finisce(st, 'a', 'tempo');
    return st.fase === 'parla' ? alVoto(st, svegli(st), svegli(st)) : st.fase === 'voto' ? spoglio(st) : undefined;
  }
  if (x === 'capito') {
    if (!['ruoli', 'raduno'].includes(st.fase) || st.pronti[j]) return; st.pronti[j] = true;
    return g.mancano(st).length ? 'resta' : st.fase === 'ruoli' ? riparte(st) : allaParola(st);
  }
  if (x === 'sivota') return capo && st.fase === 'parla' ? alVoto(st, svegli(st), svegli(st)) : undefined;
  if (x === 'avanti') return capo && st.fase === 'esito' ? riparte(st) : undefined;
  if (x === 'annulla') { if (st.fase !== 'voto' || !ha(st, j, 'giudice') || !sveglio(st, j) || z.pot[j] < 0) return; z.pot[j] = -1; return spoglio(st, true); }
  const vt = /^v (-1|\d{1,2})$/.exec(x);
  if (vt) {
    const k = +vt[1]; if (st.fase !== 'voto' || !st.votano.includes(j) || !(k < 0 || st.cand.includes(k)) || k === j) return;
    z.voti[j] = k; st.hanno = Object.keys(z.voti).length; return st.votano.every(q => q in z.voti || via(st, q)) ? spoglio(st) : 'resta';
  }
  const m = RX.exec(x); if (!m) return;
  const [, giro, az, a, b, fatti, dove] = m; let cambia = false;
  // i compiti arrivano sempre tutti insieme: se un messaggio si perde non fa niente. Finché si dorme non si lavora
  const attivi = ['giro', 'cerca'].includes(st.fase) && !(st.nas && st.noti[j]) && (!z.nanna[j] || st.noti[j]);
  if (attivi) fatti.split(',').filter(Boolean).map(Number).forEach(i => {
    if (!z.compiti[j][i] || z.fatti[j].includes(i)) return; z.fatti[j].push(i); cambia = true; const c = z.compiti[j][i], vero = !cattivo(st, j) || z.finto[j] === 1;
    if (cattivo(st, j) && z.finto[j] === 1) { z.finto[j] = 2; z.trucco++; }
    if (c.t === 'trombetta' && vero) st.tromba = [(st.n || 0) + 1, c.s];
    if (st.nas) st.fine -= Math.round(st.dura * .5 / Math.max(1, conto(st)[1]));
  });
  if (cambia) { if (S[dove]) z.dove[j] = dove; if (!st.cfg.barra || st.nas) segnaBarra(st); if (controlla(st)) return true; }
  if (+giro !== st.giro) return cambia && 'resta';
  if (st.nas) { if (st.fase === 'cerca' && az === 'tocco' && j !== st.cerca && !st.noti[j]) { st.noti[j] = 1; z.crono.push([j, 'preso']); st.suono = 'no'; return controlla(st) || 'resta'; } return cambia && 'resta'; }
  if (st.fase !== 'giro') return cambia && 'resta';
  const su = sveglio(st, j), c = cattivo(st, j), si = () => 'resta';
  if (az === 'tocco' && su && !c) {
    if (t < z.pronto) { nota(st, j, '*Troppo presto!* Chi ti ha toccato non poteva ancora. Non dormi… e adesso sai chi è.'); return si(); }
    z.pronto = t + st.cfg.attesa * 1000 / st.quanti;
    if (z.scudo && z.scudo.k === j && t < z.scudo.fine) { nota(st, j, '*L\'angelo custode* ti proteggeva: non dormi. E adesso sai chi è stato.'); return si(); }
    const ce = k => posti(st).some(q => cattivo(st, q) && sveglio(st, q) && ha(st, q, k));
    z.nanna[j] = { t: t + (ce('felpato') ? 15e3 : 0), su: ce('sonnambulo') ? t + 40e3 : 0, urlo: ha(st, j, 'urlo') }; z.crono.push([j, 'nanna']);
    if (st.cfg.angelo && z.angelo < 0) { z.angelo = j; z.pot[j] = 0; }
    return controlla(st) || si();
  }
  if (az === 'trovato' && z.nanna[j] && !st.noti[j]) return raduna(st, j, 'trovato');
  if (az === 'campana' && su && z.camp[j] > 0 && t >= st.campana && !st.guasto) { z.camp[j]--; return raduna(st, j, 'campana'); }
  // anche chi è già fuori può continuare a rompere, e ad aggiustare: si muove, ma zitto
  if (z.nanna[j] && !st.noti[j]) return cambia && 'resta';
  if (az === 'guasto' && c && a !== 'porte' && GUASTI.includes(a) && st.cfg[a] && !st.guasto && t >= z.rompe) {
    const l = T.shuffle(st.cfg.stanze); st.guasto = { t: a, n: (st.n || 0) + 1, dove: a === 'arrosto' ? [l.includes('cucina') ? 'cucina' : l[0], l.find(s => s !== 'cucina' && s !== (l.includes('cucina') ? 'cucina' : l[0]))] : [l[0]], ok: a === 'arrosto' ? [0, 0] : [0] };
    if (a === 'arrosto') { st.dura = 60e3; st.fine = t + st.dura; }
    st.suono = 'tempo'; return si();
  }
  if (az === 'porta' && c && st.cfg.porte && st.cfg.stanze.includes(a) && t >= z.chiude) { st.porta = { s: a, fine: t + 30e3 }; z.chiude = t + 60e3; return si(); }
  const aggiusta = i => { const q = st.guasto; q.ok[i] = 1; if (!q.ok.every(Boolean)) return; st.guasto = null; delete st.fine; z.rompe = t + ROMPE; st.suono = 'si'; };
  if (az === 'ripara' && st.guasto && +a === st.guasto.n && st.guasto.ok[+b] === 0) { aggiusta(+b); return si(); }
  if (az === 'potere') {
    const k = z.angelo === j ? 'angelo' : z.ruoli[j], p = z.pot[j]; if (!k || p < 0 || t < p || (k === 'angelo' ? !st.noti[j] : !su) || st.guasto && st.guasto.t === 'stereo' && k !== 'tuttofare') return cambia && 'resta';
    const chi = +a, buono = Number.isInteger(chi) && chi !== j && st.nomi[chi] !== undefined;
    if (k === 'sitter') { const l = posti(st).filter(q => z.nanna[q] && !st.noti[q]); nota(st, j, l.length ? `Adesso ${l.length > 1 ? 'dormono' : 'dorme'}: *${T.elenco(l.map(q => st.nomi[q]))}*` : '*Nessuno dorme*, per ora.'); z.pot[j] = t + 40e3; return si(); }
    if (k === 'tuttofare') { if (!st.guasto) return cambia && 'resta'; aggiusta(st.guasto.ok.indexOf(0)); z.pot[j] = -1; return si(); }
    if (k === 'segugio' && buono) { nota(st, j, S[z.dove[chi]] ? `L'ultimo compito di *${st.nomi[chi]}* è stato *${S[z.dove[chi]][1]}*` : `*${st.nomi[chi]}* non ha ancora finito nessun compito`); z.pot[j] = t + 45e3; return si(); }
    if (k === 'angelo' && buono) { z.scudo = { k: chi, fine: t + 30e3 }; z.pot[j] = t + 60e3; return si(); }
    if (k === 'trasforma') { z.finto[j] = 1; z.pot[j] = -1; return si(); }
  }
  return cambia && 'resta';
};

// ---- le schermate
const N = (st, k) => T.esc(st.nomi[k]), fig = k => T.fig('guasta', k), fra = t => Math.max(0, Math.ceil((t + T.scena.scarto() - Date.now()) / 1000));
const adesso = () => { const v = T.scena.vista(); return v && v.g === g ? v.st : null; }, mio = (st, j) => st.mio || g.privato(st, j);
const chiSei = (st, m) => {
  const r = m.ruolo === 'angelo' ? D.ANGELO : R[m.ruolo], testo = m.g ? 'Fingi di fare i compiti. Quando uno è da solo, <b>toccagli la spalla</b>: si addormenta.' : 'Fai i tuoi compiti nelle stanze. Occhio a chi hai <b>alle spalle</b>.';
  return `<div class="gf-carta">${fig(r ? m.ruolo : m.g ? 'guastafeste' : 'aiutante')}<h3>${m.g ? 'Guastafeste' : 'Aiutante'}${r ? `<small>${r[0]}</small>` : ''}</h3><p>${testo}</p>${r ? `<p class="gf-pot">${r[2]}.</p>` : ''}${m.soci.length ? `<p>Con te: <b>${T.elenco(m.soci.map(k => N(st, k)))}</b></p>` : ''}</div>`;
};
const invito = (aperto, dentro) => aperto ? dentro : `<button class="gf-carta chiusa" id="gf-apri">${fig('invito')}<h3>Il tuo invito</h3><p>Dentro c'è scritto <b>chi sei</b>. Aprilo senza farti vedere.</p></button>`;
const barra = st => `<div class="gf-barra" role="img" aria-label="Compiti fatti: ${st.barra[0]} su ${st.barra[1]}"><i style="--p:${st.barra[0] / Math.max(1, st.barra[1])}"></i><b>La festa è pronta al ${Math.round(100 * st.barra[0] / Math.max(1, st.barra[1]))}%</b></div>`;
const chiCe = st => `<ul class="gf-chi">${st.nomi.map((_, k) => `<li class="${['', 'z', 'x'][st.noti[k]]}">${N(st, k)}${st.noti[k] ? `<small>${st.noti[k] === 1 ? 'a nanna' : 'a casa'}</small>` : ''}</li>`).join('')}</ul>`;

let L = null;   // le cose di questo telefono: che pagina guarda, che compito ha aperto, la torta in forno. Restano se la pagina si ricarica
const mia = (st, m) => { if (!L || L.r !== st.r) { const x = T.get('guasta-l', {}); L = { pag: 'compiti', ap: null, su: false, forno: 0, regalo: 0, nota: 0, tromba: 0, urla: 0, inv: 0, ...(x.r === st.r ? x : {}), r: st.r, coda: [] }; } L.fatti = new Set([...(L.fatti || []), ...m.f]); };
const tieni = () => T.set('guasta-l', { r: L.r, forno: L.forno, regalo: L.regalo, fatti: [...L.fatti], nota: L.nota });
// la sirena: uguale su tutti i telefoni, si deve sentire dalle altre stanze
const sirena = (n = 5) => { for (let i = 0; i < n; i++) setTimeout(() => { T.tone(i % 2 ? 740 : 990, .32, 'square', .35); T.buzz(250); }, i * 340); };

const casa = (st0, j) => (el, tocca) => {
  const su = el.querySelector('#gf-su'), box = el.querySelector('#gf'), giu = el.querySelector('#gf-giu'), metti = (n, h) => { if (n._h !== h) { n._h = h; n.innerHTML = h; return true; } };
  mia(st0, mio(st0, j)); let ferma = null, scade = 0;
  const spegni = () => { if (ferma) ferma(); ferma = null; };
  // una alla volta: due messaggi troppo vicini si coprono
  const dice = az => { L.coda.push(az); svuota(); };
  const svuota = () => { const st = adesso(); if (!st || !L.coda.length || Date.now() - L.inv < 600) return; L.inv = Date.now(); tocca(`${st.giro}|${L.coda.shift()}|${[...L.fatti].join(',')}|${L.dove || ''}`, true); };
  const zitta = st => st.nas ? () => {} : T.tone;
  const compito = (st, m, i) => { const c = m.c[i], due = c.t === 'regalo' && L.regalo; return { ...c, s: due ? c.s2 : c.s, passo: c.t === 'torta' && L.forno || due ? 2 : 1 }; };
  const nonVa = (st, s) => st.porta && st.porta.s === s && fra(st.porta.fine) ? `La porta è bloccata: ancora ${fra(st.porta.fine)} secondi` : '';
  const elenco = (st, m) => {
    if (st.guasto && st.guasto.t === 'stereo') return `<div class="gf-scena">${fig('stereo')}<p class="n">Con questa musica non si capisce niente</p><p>Prima bisogna abbassarla.</p></div>`;
    const ord = m.c.map((_, i) => i).sort((a, b) => st.cfg.stanze.indexOf(compito(st, m, a).s) - st.cfg.stanze.indexOf(compito(st, m, b).s));
    return `<div class="gf-lista">${ord.map(i => { const c = compito(st, m, i), ok = L.fatti.has(i); return `<button data-ap="${i}" class="${ok ? 'ok' : ''}"${ok ? ' disabled' : ''}>${fig(c.t)}<b>${S[c.s][0]}</b><small>${ok ? 'Fatto' : c.t === 'torta' && L.forno ? `<span data-forno>In forno</span>` : C[c.t][0]}</small></button>`; }).join('')}</div>`;
  };
  const stato = (st, k) => st.guasto && st.guasto.t === k ? 'Rotto!' : k === 'porte' && st.porta && fra(st.porta.fine) ? `${S[st.porta.s][0]}: chiusa` : 'Tutto bene';
  const attrezzi = (st, m) => { const l = GUASTI.filter(k => st.cfg[k]); return `${l.length ? `<div class="gf-lista cose">${l.map(k => `<button data-cosa="${k}" class="${stato(st, k) === 'Tutto bene' ? '' : 'rotto'}">${fig(k)}<b>${D.GUASTI[k][0]}</b><small>${stato(st, k)}</small></button>`).join('')}</div><p class="nota" id="gf-pronto"></p>` : ''}<div class="gf-scena ${l.length ? 'corta' : ''}">${fig('campana')}<p>${l.length ? '' : 'Hai un sospetto? '}<b>Torna al tavolo</b> e suona la campanella: ci si raduna tutti. ${m.camp ? 'Ce l\'hai una volta sola.' : 'L\'hai già usata.'}</p></div>`; };
  const bannerGuasto = st => {
    const q = st.guasto; if (!q) return ''; const passi = D.GUASTI[q.t][2].split('|');
    return `<div class="gf-guasto">${fig(q.t)}<div><b>${D.GUASTI[q.t][1]}</b>${q.t === 'arrosto' ? '<span class="gf-sec" data-fine></span>' : ''}<div>${q.dove.map((s, i) => q.ok[i] ? `<span class="gia">${S[s][0]}: fatto</span>` : `<button data-rip="${i}">${passi[i] || passi[0]} <b>${S[s][1]}</b></button>`).join('')}</div></div></div>`;
  };
  // il giochino: prima si va nella stanza, poi si dice «ci sono»
  const apri = (st, m) => {
    const rip = L.ap.rip !== undefined, q = st.guasto, c = rip ? { s: q.dove[L.ap.rip], t: q.t === 'arrosto' ? ['gas', 'finestra'][L.ap.rip] : { luce: 'contatore', stereo: 'volume' }[q.t] } : compito(st, m, L.ap.i), nome = rip ? (D.GUASTI[q.t][2].split('|')[L.ap.rip]) : c.t === 'regalo' ? c.passo === 1 ? 'Prendi il regalo' : 'Posa il regalo' : c.t === 'torta' && c.passo === 2 ? 'Sforna la torta' : C[c.t][0];
    if (!L.ap.qui) {
      spegni(); metti(box, `<div class="gf-scena">${fig(rip ? q.t : c.t)}<p class="n">Vai ${S[c.s][1]}</p><p>${nome}</p></div>`);
      return metti(giu, `<div class="duo2"><button class="btn alt" data-indietro>Indietro</button><button class="btn" data-qui>Ci sono</button></div>`);
    }
    if (ferma) return;
    box._h = ''; box.innerHTML = `<div class="gf-gioco" data-t="${c.t}"><h3>${nome}<small>${S[c.s][0]}</small></h3><div class="gf-tavolo"></div></div>`; const tav = box.querySelector('.gf-tavolo'), ap = L.ap;
    ferma = D.GIOCHI[c.t](tav, { passo: c.passo || 1, suona: zitta(st), fatto: () => {
      if (L.ap !== ap) return; L.ap = null; L.dove = c.s; T.buzz(40); zitta(st)(660, .1); setTimeout(() => zitta(st)(880, .14), 90);
      tav.insertAdjacentHTML('beforeend', '<div class="gf-fatto"><b>Fatto!</b></div>');
      if (rip) dice(`ripara ${q.n} ${ap.rip}`);
      else if (c.t === 'torta' && c.passo === 1) L.forno = Date.now(); else if (c.t === 'regalo' && c.passo === 1) L.regalo = 1;
      else { L.fatti.add(ap.i); dice('ok'); }
      tieni(); setTimeout(() => { if (!L.ap && box.isConnected) { spegni(); dip(); scrollTo(0, 0); } }, 750);
    } }) || (() => {});
    metti(giu, `<div class="duo2"><button class="btn alt" data-indietro>Lascia stare</button>${presi(st)}</div>`); attacca();
  };
  const presi = st => st.noti[j] ? '' : `<button class="btn vieta" id="gf-tocco">${st.nas ? 'Mi ha preso' : 'Mi hanno toccato'}</button>`;
  const schede = () => `<div class="gf-schede">${[['compiti', 'Compiti'], ['casa', 'Casa'], ['io', 'Chi sei']].map(([k, n]) => `<button data-pag="${k}" aria-pressed="${L.pag === k}">${n}</button>`).join('')}</div>`;
  const potere = (st, m) => { const r = m.ruolo === 'angelo' ? D.ANGELO : R[m.ruolo]; return L.su && r && r[3] ? `<button class="btn" id="gf-pot">${r[3]}</button>` : `<button class="btn alt" id="gf-gira">${L.su ? 'Chiudi l\'invito' : 'Apri l\'invito'}</button>`; };
  // tenuti premuti, se no partono per sbaglio in tasca
  const attacca = () => {
    const a = giu.querySelector('#gf-tocco'), b = giu.querySelector('#gf-suona'), c = box.querySelector('#gf-trovato');
    if (a && !a._ok) { a._ok = 1; T.hold(a, () => { const st = adesso(); if (!st) return; if (mio(st, j).g) return T.vieta('Tu non ti addormenti mai'); dice('tocco'); }); }
    if (b && !b._ok) { b._ok = 1; T.hold(b, () => { const st = adesso(); if (!st) return; const no = !mio(st, j).camp ? 'L\'hai già suonata' : st.guasto ? 'Prima si aggiusta quello che è rotto' : fra(st.campana) ? `Ancora ${fra(st.campana)} secondi` : ''; no ? T.vieta(no) : dice('campana'); }); }
    if (c && !c._ok) { c._ok = 1; T.hold(c, () => dice('trovato')); }
  };
  const dip = () => {
    const st = adesso(); if (!st || !box.isConnected) return; const m = mio(st, j), z = m.nanna && !st.noti[j]; m.f.forEach(i => L.fatti.add(i));
    box.classList.toggle('buio', !!(st.guasto && st.guasto.t === 'luce') && !z); el.querySelector('main').classList.toggle('dorme', !!z);
    if (z) {
      spegni(); L.ap = null; metti(su, ''); const pre = fra(m.nanna.t), va = m.nanna.su && !fra(m.nanna.su);
      metti(box, `<div class="gf-scena">${fig(va ? 'sonnambulo' : 'nanna')}<p class="n">${pre ? 'Ti viene sonno…' : va ? 'Cammini nel sonno' : 'Dormi!'}</p><p>${pre ? `Fai finta di niente ancora <b data-pre>${pre}</b> secondi, poi siediti dove sei.` : va ? 'Alzati, vai <b>in un\'altra stanza</b> in silenzio. Nessuno può più trovarti.' : 'Siediti dove sei, <b>in silenzio</b>, col telefono in vista.'}</p></div>${pre || va ? '' : '<button class="btn big vieta" id="gf-trovato">L\'ho trovato! Tieni premuto</button>'}`);
      metti(giu, `<p class="tocca">${pre || va ? 'Non dire chi è stato!' : 'Il tasto è per chi ti trova'}</p>`); return attacca();
    }
    metti(su, (st.noti[j] ? `<p class="gf-pig">${st.noti[j] === 1 ? 'Sei in pigiama' : 'Ti hanno mandato a casa'}: <b>non parlare</b>, ma ${m.g ? 'puoi ancora rompere le cose' : 'finisci i compiti'}</p>` : '') + (st.guasto && st.guasto.t === 'stereo' || st.nas && L.ap ? '' : barra(st)) + (L.ap && L.ap.rip !== undefined ? '' : bannerGuasto(st)));
    if (L.ap && L.ap.rip !== undefined && !(st.guasto && !st.guasto.ok[L.ap.rip])) { spegni(); L.ap = null; }
    if (L.ap && L.ap.i !== undefined && !L.ap.qui && st.guasto && st.guasto.t === 'stereo') L.ap = null;
    if (L.ap) return apri(st, m);
    if (ferma) return;   // «Fatto!» è ancora sullo schermo
    if (st.nas) { metti(box, elenco(st, m)); metti(giu, presi(st)); return attacca(); }
    metti(box, L.pag === 'compiti' ? elenco(st, m) : L.pag === 'casa' ? attrezzi(st, m) : invito(L.su, chiSei(st, m)));
    metti(giu, (L.pag === 'compiti' ? presi(st) : L.pag === 'casa' ? st.noti[j] ? '' : '<button class="btn" id="gf-suona">Suona la campanella</button>' : potere(st, m)) + schede()); attacca(); batti();
  };
  const chiedi = (titolo, l, fn) => T.sheet(`<h3>${titolo}</h3><div class="pp-lista${l.length > 5 ? ' due' : ''}">${l.map(([k, n]) => `<button class="btn alt" data-k="${k}">${n}</button>`).join('')}</div>`, titolo, s => s.querySelectorAll('[data-k]').forEach(n => n.onclick = () => { T.closeSheet(); setTimeout(() => fn(n.dataset.k), 60); }));
  const usa = (st, m) => {
    const p = m.pot, k = m.ruolo, no = p < 0 ? k === 'giudice' ? 'L\'hai già usato' : 'Per questo giro l\'hai già usato' : fra(p) ? `Ancora ${fra(p)} secondi` : k === 'angelo' && !st.noti[j] ? 'Prima ti devono trovare' : k !== 'angelo' && st.noti[j] ? 'Da qui non puoi più' : st.guasto && st.guasto.t === 'stereo' && k !== 'tuttofare' ? 'Con questa musica non si può' : k === 'tuttofare' && !st.guasto ? 'Non c\'è niente di rotto' : '';
    if (no) return T.vieta(no);
    if (k === 'segugio' || k === 'angelo') return chiedi(R[k] ? R[k][3] : D.ANGELO[3], st.nomi.flatMap((_, q) => q === j || st.noti[q] ? [] : [[q, N(st, q)]]), q => { dice('potere ' + q); if (k === 'angelo') T.avviso('Per 30 secondi è al sicuro'); });
    dice('potere'); if (k === 'trasforma') T.avviso('Il prossimo compito che finisci sembrerà vero');
  };
  const clic = e => {
    const n = e.target.closest('button'); if (!n || n.disabled) return; const d = n.dataset, st = adesso(); if (!st) return; const m = mio(st, j);
    if (d.ap !== undefined) { const c = compito(st, m, +d.ap), f = c.t === 'torta' && L.forno && Math.ceil((L.forno + D.ASPETTA * 1000 - Date.now()) / 1000); if (f > 0) return T.vieta(`È ancora cruda: torna tra ${f} secondi`); L.ap = { i: +d.ap }; }
    else if (d.rip !== undefined) { spegni(); L.ap = { rip: +d.rip }; }
    else if (d.indietro !== undefined) { spegni(); L.ap = null; }
    else if (d.qui !== undefined) { const s = L.ap.rip !== undefined ? '' : compito(st, m, L.ap.i).s, no = nonVa(st, s); if (no) return T.vieta(no); L.ap.qui = true; }
    else if (d.pag) { L.pag = d.pag; L.su = false; }
    else if (n.id === 'gf-apri' || n.id === 'gf-gira') { L.su = !L.su; scade = Date.now() + 8000; }
    else if (n.id === 'gf-pot') return usa(st, m);
    else if (d.cosa) {
      const k = d.cosa; if (stato(st, k) !== 'Tutto bene') return; if (!m.g) return T.avviso('Funziona, per ora');
      const a = fra(k === 'porte' ? m.chiude : m.rompe); if (a) return T.vieta(`Ancora ${a} secondi`); if (k !== 'porte' && st.guasto) return T.vieta('C\'è già una cosa rotta');
      return k === 'porte' ? chiedi('Quale stanza?', st.cfg.stanze.map(s => [s, S[s][0]]), s => dice('porta ' + s)) : dice('guasto ' + k);
    } else return;
    zitta(st)(600, .04); T.buzz(15); dip(); if (d.pag || d.ap !== undefined || d.rip !== undefined || d.qui !== undefined || d.indietro !== undefined) scrollTo(0, 0);
  };
  [su, box, giu].forEach(n => n.addEventListener('click', clic));
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); box.style.setProperty('--x', e.clientX - r.left + 'px'); box.style.setProperty('--y', e.clientY - r.top + 'px'); });   // al buio si vede solo intorno al dito
  let sec = 0;
  const batti = () => {
    const st = adesso(); if (!st || !box.isConnected || T.pausa) return; const m = mio(st, j), t = Date.now(), s = Math.floor(t / 1000), nuovo = s !== sec; sec = s; svuota();
    if ([...L.fatti].some(i => !m.f.includes(i)) && !L.coda.length && t - L.inv > 4000 && !(m.nanna && !st.noti[j])) dice('ok');   // non è arrivato: si rimanda
    if (!nuovo) return;
    if (m.nanna && !st.noti[j]) { if (m.nanna.urlo && !fra(m.nanna.t + 4000) && L.urla < 6) { L.urla++; sirena(3); } const p = box.querySelector('[data-pre]'); if (p || m.nanna.su) { if (p && fra(m.nanna.t)) p.textContent = fra(m.nanna.t); else dip(); } return; }
    if (L.su && t > scade && L.pag === 'io') { L.su = false; dip(); }
    const f = box.querySelector('[data-forno]'), a = L.forno && Math.ceil((L.forno + D.ASPETTA * 1000 - t) / 1000), x = a > 0 ? `In forno: ${a}` : 'È cotta!'; if (f && f.textContent !== x) f.textContent = x;
    const p = box.querySelector('#gf-pronto'); if (p) { const r = m.g ? fra(m.rompe) : 0; p.textContent = m.g ? r ? `Per romperne una: ${r} secondi` : 'Tocca quella da rompere' : 'Se una si rompe, si vede qui'; }
    const c = box.querySelector('.gf-carta:not(.chiusa)'); if (c && m.g) { let n = c.querySelector('.gf-tra'); if (!n) { n = document.createElement('p'); n.className = 'gf-tra'; c.append(n); } n.textContent = fra(m.pronto) ? `Puoi toccare qualcuno tra ${fra(m.pronto)} secondi` : 'Adesso puoi toccare qualcuno'; }
    if (st.porta && box.querySelector('.cose')) dip();
    if (st.guasto && st.guasto.t === 'arrosto') T.tone(s % 2 ? 880 : 700, .12, 'square', .16);
    // nascondino: nell'ultimo minuto chi è nascosto ogni tanto fischia
    if (st.nas && st.fine && !st.noti[j]) { const r = fra(st.fine); if (r <= 60 && r % 10 === 0) sirena(2); }
  };
  box._dip = dip; dip(); const id = setInterval(batti, 200);
  return () => { clearInterval(id); spegni(); el.querySelector('main') && el.querySelector('main').classList.remove('dorme'); };
};
let sentito = { r: 0, fase: '', guasto: 0 };
g.effetto = (el, st, j) => {
  const m = mio(st, j); mia(st, m); const n = el.querySelector('#gf'); if (sentito.r !== st.r) sentito = { r: st.r, fase: '', guasto: 0 };
  if (st.fase !== sentito.fase) { sentito.fase = st.fase; if (st.fase === 'raduno') { T.closeSheet(); sirena(10); } if (st.fase === 'giro') T.avviso(st.giro === 1 ? '<b>Sparpagliatevi!</b> Ognuno ai suoi compiti' : 'Si riparte: ognuno ai suoi compiti'); }
  if (st.guasto && st.guasto.n !== sentito.guasto) { sentito.guasto = st.guasto.n; sirena(st.guasto.t === 'arrosto' ? 6 : 3); }
  if (st.tromba && L.tromba !== st.tromba[0]) { L.tromba = st.tromba[0]; [523, 523, 523, 698].forEach((f, i) => setTimeout(() => T.tone(f, i === 3 ? .5 : .12, 'sawtooth', .25), i * 170)); T.avviso(`<b>Trombetta!</b> Suona ${S[st.tromba[1]][1]}`); }
  if (m.nota && L.nota !== m.nota.n && !st.finita) { L.nota = m.nota.n; tieni(); T.sheet(`<p class="say">${T.detto(m.nota.t)}</p><button class="btn" data-close>Va bene</button>`, 'Per te'); }
  if (n && n._dip) n._dip();
};
const spazio = '<div id="gf-su"></div><div id="gf"></div>', attesa = '<p class="tocca">Aspettiamo gli altri</p>';
const fuoriGioco = (st, j) => st.noti[j] > 0;
const PERCHE = { compiti: 'Tutti i compiti sono finiti: si balla!', presi: 'Di guastafeste non ce n\'è più nessuno', via: 'Chi cercava se n\'è andato', nanna: 'Dormono quasi tutti: chi balla adesso?', arrosto: 'L\'arrosto è bruciato: c\'è fumo dappertutto', tempo: 'Tempo finito: qualcuno non si è fatto trovare' };
g.scena = (st, j, capo) => {
  const m = mio(st, j), tempo = '<p class="gf-tempo" data-fine="m" role="timer"></p>';
  if (st.finita) {
    const v = st.vince === 'a', e = st.esito && st.esito.k >= 0 && !st.nas ? `<p><b>${N(st, st.esito.k)}</b> torna a casa: ${st.era.includes(st.esito.k) ? 'era un guastafeste' : 'non c\'entrava niente'}.</p>` : '';
    return [`<div class="gf-scena">${fig(st.nas ? v ? 'nascondino' : 'guastafeste' : v ? 'festa' : 'rovinata')}<p class="n">${st.nas ? v ? 'Vince chi si nascondeva' : `${N(st, st.cerca)} li ha presi tutti!` : v ? 'La festa è salva!' : 'Festa rovinata!'}</p>${e}<p>${st.nas && !v ? 'Non si nasconde più nessuno' : PERCHE[st.perche]}</p></div>
      <ul class="gf-chi fine">${st.nomi.map((_, k) => `<li class="${st.era.includes(k) ? 'gf-lui' : ''}">${N(st, k)}<small>${st.nas ? st.era.includes(k) ? 'cercava' : st.noti[k] ? 'fuori' : 'mai fuori' : `${st.era.includes(k) ? 'guastafeste' : R[st.ruoli[k]] ? '' : st.noti[k] === 2 ? 'a casa' : st.nanna[k] ? 'a nanna' : 'in piedi'}${R[st.ruoli[k]] ? `${st.era.includes(k) ? ' · ' : ''}${R[st.ruoli[k]][0]}` : ''}`}</small><b class="num">${st.vinte[k]}</b></li>`).join('')}</ul><p class="nota">Il numero: partite vinte</p>`, T.fineTasti(capo)];
  }
  if (st.fase === 'ruoli') {
    if (st.pronti[j]) return [`<div class="gf-scena">${fig('invito')}<p class="n">Fatto</p><p>Quando siete tutti pronti, si parte.</p></div>${T.contano(st, g.mancano(st), 'Si parte!')}`, attesa];
    const dentro = st.nas ? `<div class="gf-carta">${fig(j === st.cerca ? 'segugio' : 'nascondino')}<h3>${j === st.cerca ? 'Cerchi tu' : 'Ti nascondi'}</h3><p>${j === st.cerca ? 'Conti fino a 30 a occhi chiusi, poi li cerchi. Per prenderli basta <b>toccarli</b>.' : `Cerca <b>${N(st, st.cerca)}</b>. Fai i compiti senza farti trovare: ognuno <b>accorcia il tempo</b>.`}</p></div>` : chiSei(st, m);
    return ['<div id="gf-inv"></div>', '<button class="btn big" id="ok" data-x="capito" disabled>Ho capito</button>', el => {
      const box = el.querySelector('#gf-inv'), ok = el.querySelector('#ok'); let su = false; const fai = () => { box.innerHTML = invito(su, `<button class="gf-gira">${dentro}</button>`); };
      box.onclick = e => { if (!e.target.closest('button')) return; su = !su; if (su) ok.disabled = false; T.tone(600, .04); fai(); }; fai();
    }];
  }
  if (st.fase === 'conta') return [`<div class="gf-scena">${fig(j === st.cerca ? 'segugio' : 'nascondino')}<p class="n">${j === st.cerca ? 'Chiudi gli occhi e conta' : 'Nasconditi!'}</p>${tempo}<p>${j === st.cerca ? 'Ad alta voce, così ti sentono' : `Tra poco <b>${N(st, st.cerca)}</b> viene a cercarti. Il telefono qui non fa rumore, fino all'ultimo minuto`}</p></div>`, ''];
  if (st.fase === 'cerca' && (j === st.cerca || st.noti[j])) { const l = st.nomi.flatMap((_, k) => k !== st.cerca && !st.noti[k] ? [N(st, k)] : []); return [`<div class="gf-scena">${fig(j === st.cerca ? 'segugio' : 'nanna')}<p class="n">${j === st.cerca ? 'Trovali tutti!' : 'Ti ha trovato!'}</p>${tempo}<p data-vivo>Si nascondono ancora: <b>${T.elenco(l)}</b></p></div><div data-vivo>${barra(st)}</div>`, j === st.cerca ? '<p class="tocca">Chi tocchi lo dice al suo telefono</p>' : '<p class="tocca">Non dire dove sono gli altri</p>']; }
  if (st.fase === 'giro' || st.fase === 'cerca') return [(st.nas ? tempo : '') + spazio, '<div id="gf-giu"></div>', casa(st, j)];
  if (st.fase === 'raduno') return [`<div class="gf-scena">${fig('campana')}<p class="n">Tutti al tavolo!</p><p>${st.chiama.come === 'trovato' ? `Qualcuno ha trovato <b>${N(st, st.chiama.chi)}</b> che dormiva` : `<b>${N(st, st.chiama.chi)}</b> ha suonato la campanella`}</p>${st.nuovi.length ? `<p>A nanna: <b>${T.elenco(st.nuovi.map(k => N(st, k)))}</b></p>` : '<p>Non si è addormentato nessuno</p>'}</div>${barra(st)}${T.contano(st, g.mancano(st), 'Ci siete tutti')}`,
    fuoriGioco(st, j) ? '<p class="tocca">Vieni anche tu, ma in silenzio</p>' : st.pronti[j] ? attesa : '<button class="btn big" id="ok" data-x="capito">Sono al tavolo</button>'];
  const mioPotere = st.cfg.giudice || st.cfg.detective ? '<button class="btn alt" id="gf-mio">Il mio potere</button>' : '';
  const apreMio = (el, tocca) => { const b = el.querySelector('#gf-mio'); if (b) b.onclick = () => { const s = adesso(), x = mio(s, j), giudice = x.ruolo === 'giudice' && !s.noti[j] && x.pot >= 0; T.sheet(`<h3>${x.ruolo && R[x.ruolo] ? R[x.ruolo][0] : 'Niente potere'}</h3><p>${x.indizio && !s.noti[j] ? `Uno di questi è un guastafeste: <b>${T.elenco(x.indizio.map(k => N(s, k)))}</b>` : giudice ? s.fase === 'voto' ? 'Puoi annullare questa votazione. Una volta sola in tutta la partita.' : 'Quando si vota potrai annullare tutto, una volta sola.' : 'Adesso non hai niente da usare.'}</p>${giudice && s.fase === 'voto' ? '<button class="btn vieta" id="annulla">Annulla la votazione</button>' : ''}<button class="btn alt" data-close>Chiudi</button>`, 'Il mio potere', f => { const a = f.querySelector('#annulla'); if (a) a.onclick = () => { T.closeSheet(); tocca('annulla'); }; }); }; };
  if (st.fase === 'parla') return [`<p class="n gf-tit">Chi è il guastafeste?</p>${st.fine ? tempo : ''}<p class="lead">Dove eravate? Chi avete visto?</p>${chiCe(st)}${barra(st)}`, (capo ? '<button class="btn big" id="sivota" data-x="sivota">Si vota</button>' : fuoriGioco(st, j) ? '<p class="tocca">Tu ascolti e basta</p>' : '<p class="tocca">Tra poco si vota dai telefoni</p>') + (fuoriGioco(st, j) ? '' : mioPotere), apreMio];
  if (st.fase === 'voto') {
    const pari = st.ballo ? `<p class="lead">Pareggio! Si rivota solo tra <b>${T.elenco(st.cand.map(k => N(st, k)))}</b></p>` : '', conta = `<p class="nota" data-vivo>Hanno votato <b>${st.hanno}</b> su ${st.votano.length}</p>`;
    if (!st.votano.includes(j) || m.voto !== null) return [`<p class="n gf-tit">${m.voto !== null ? 'Hai votato' : fuoriGioco(st, j) ? 'Tu non voti' : 'Votano gli altri'}</p>${tempo}${pari}${conta}`, fuoriGioco(st, j) ? attesa : attesa + mioPotere, apreMio];
    return [`<p class="n gf-tit">Chi mandate a casa?</p>${tempo}${pari}<div class="pp-lista gf-voto${st.cand.length > 5 ? ' due' : ''}">${st.cand.filter(k => k !== j).map(k => `<button class="btn alt" data-k="${k}" aria-pressed="false">${N(st, k)}</button>`).join('')}<button class="btn alt" data-k="-1" aria-pressed="false">Nessuno</button></div>${conta}`, `<button class="btn big" id="voto" disabled>Tocca un nome</button>${mioPotere}`, (el, tocca) => {
      apreMio(el, tocca); let k = null; const b = el.querySelector('#voto');
      el.querySelector('.gf-voto').onclick = e => { const n = e.target.closest('[data-k]'); if (!n) return; k = n.dataset.k; el.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === n)); b.disabled = false; b.textContent = k === '-1' ? 'Voto nessuno' : `Voto ${st.nomi[k]}`; T.tone(600, .04); };
      b.onclick = () => { if (k !== null) { b.disabled = true; tocca('v ' + k); } };
    }];
  }
  const e = st.esito;
  return [`<div class="gf-scena">${fig(e.k < 0 ? 'campana' : 'fuori')}<p class="n">${e.k < 0 ? 'Restano tutti' : `${N(st, e.k)} torna a casa`}</p><p>${e.annullato ? 'Il <b>Giudice</b> ha annullato la votazione' : e.k < 0 ? e.pari ? 'Ancora pari' : 'Nessuno ha preso abbastanza voti' : e.era === null ? 'Chi era davvero? Non si dice' : e.era ? '<b>Era un guastafeste!</b>' : '<b>Non era un guastafeste…</b>'}</p></div>
    <ul class="gf-voti">${e.voti.map(([k, l]) => `<li><b>${k < 0 ? 'Nessuno' : N(st, k)}</b> <span>${Array.isArray(l) ? l.map(x => N(st, x)).join(', ') : `${l} ${l === 1 ? 'voto' : 'voti'}`}</span></li>`).join('')}</ul>`, capo ? '<button class="btn big" id="avanti" data-x="avanti">Si riparte</button>' : '<p class="tocca">Il via lo dà chi ha aperto la stanza</p>'];
};
T.scena.gioco(g);
}
