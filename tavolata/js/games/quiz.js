{
// Rubaquiz: quiz a squadre col furto. Tocca a una squadra: una domanda e tre
// risposte. Giusta: 2 punti. Sbagliata (o tempo finito): la squadra dopo può
// rubare scegliendo tra quelle rimaste, per 1 punto. Vince chi arriva prima
// al traguardo. Con i nomi dei giocatori le squadre si fanno da sole.
const SQ = [
  { nome: 'Rossi', i: 'i', ai: 'ai', c: 'coral' },
  { nome: 'Azzurri', i: 'gli', ai: 'agli', c: 'sky' },
  { nome: 'Gialli', i: 'i', ai: 'ai', c: 'lemon' },
  { nome: 'Viola', i: 'i', ai: 'ai', c: 'lilac' }
];
const LETTERE = 'ABC', squadre = T.scena.squadre;

const g = {
  id: 'quiz', min: 4, max: 30, squadre: true, name: 'Rubaquiz', color: 'coral', meta: 'Da 4 · quiz a squadre, chi sbaglia si fa rubare',
  icon: T.icon('<path d="M50 6 61 36h32L67 55l10 31-27-19-27 19 10-31L7 36h32z"/>'),
  rules: '<ol><li>Due o più squadre. A turno, una squadra risponde a una <b>domanda</b> con tre risposte.</li><li>Giusta? <b>2 punti</b>.</li><li>Sbagliata o tempo finito? La squadra dopo può <b>rubare</b>: sceglie tra quelle rimaste e prende <b>1 punto</b>.</li><li>Vince chi arriva per primo al traguardo.</li></ol><p><b>Ognuno col suo telefono</b>: la domanda arriva a tutti, risponde dal suo telefono chi è della squadra di turno. Vale la prima risposta che arriva.</p>'
};

g.auto = { sq: [[0, 2], [9, 3], [14, 4]] };
g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ sq: -1, cat: 'Tutte', fino: 10, t: 30 }, T.get('quiz', {}));
  const keys = Object.keys(T.data.quiz), ora = () => { const l = [].concat(T.get('quiz-cat', c.cat)).filter(k => keys.includes(k)); return l.length ? l : keys; }, testo = () => { const l = ora(); return l.length === keys.length ? 'Tutte le categorie' : l.join(', '); };
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(c.tel, '', 'Ognuno risponde dal suo, come nei quiz in TV')}<div class="senza-tel">${T.nomiRiga(4)}</div>
    ${T.segAuto('Squadre', 'sq', [[2, '2'], [3, '3'], [4, '4']], c.sq)}
    <div class="row nomi"><span>Domande<small id="qz-t">${testo()}</small></span><button class="btn alt" id="qz">Scegli</button></div>
    <div class="blk"><span>Punti per vincere</span>${T.seg('fino', [[10, '10'], [15, '15'], [20, '20']], c.fino)}</div>
    <div class="blk"><span>Secondi per rispondere</span>${T.seg('secondi', [[20, '20'], [30, '30'], [0, 'Senza tempo']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#qz').onclick = () => T.scelte({ titolo: 'Quali domande?', gruppi: [['', keys]], ora, metti: l => { T.set('quiz-cat', l); el.querySelector('#qz-t').textContent = testo(); } });
    el.querySelector('#go').onclick = () => {
      const cfg = { sq: +(T.segv('sq') || 2), cat: ora().length === keys.length ? 'Tutte' : ora().length === 1 ? ora()[0] : ora(), fino: +(T.segv('fino') || 10), t: +(T.segv('secondi') || 0) }, tel = T.on('tel'), p = T.players();
      T.set('quiz', { ...cfg, tel });
      // con abbastanza nomi le squadre si fanno a caso; se no si gioca a squadre senza nomi
      tel ? T.scena.apri(g, cfg) : T.scena.solo(g, g.inizia(cfg, p.length >= T.auto(g, cfg, p.length).sq * 2 ? p : []));
    };
  });
};

// le domande della categoria scelta, senza ripetizioni anche tra serate
const memoria = cfg => 'quiz:' + (cfg.cat !== 'Tutte' && T.data.quiz[cfg.cat] ? cfg.cat : 'Tutte');
const domande = cfg => {
  const una = cfg.cat !== 'Tutte' && T.data.quiz[cfg.cat];
  return T.deck(memoria(cfg), una ? una.map(d => [cfg.cat, d]) : Object.entries(T.data.quiz).filter(([k]) => !Array.isArray(cfg.cat) || cfg.cat.includes(k)).flatMap(([k, l]) => l.map(d => [k, d])));
};
const domanda = st => {
  const carta = domande(st.cfg).next(), [cat, [testo, ...risposte]] = carta, ordine = T.shuffle([0, 1, 2]);
  Object.assign(st, { fase: 'prima', q: [cat, testo, ...ordine.map(i => risposte[i])], e: [], giusta: -1, pt: 0, chi: -1, perche: '', viste: [[memoria(st.cfg), carta]], segreto: { x: ordine.indexOf(0) } });
  return tempo(st, st.cfg.t);
};
const tempo = (st, sec) => { st.dura = sec * 1000; st.fine = st.cfg.t ? Date.now() + st.dura : null; return true; };
// chi risponde adesso: la squadra di turno, poi quella dopo può rubare
const attiva = st => (st.turno + (st.fase === 'ruba' ? 1 : 0)) % st.cfg.sq;

g.inizia = (cfg, nomi, prima) => {
  const st = { cfg, nomi, m: prima ? prima.m : [], punti: Array(cfg.sq).fill(0), turno: T.rnd(cfg.sq) };
  if (prima || !nomi.length) domanda(st); else { squadre.mischia(st, cfg.sq); st.fase = 'squadre'; }
  return st;
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); squadre.entra(st); };
// senza tempo una squadra che non risponde fermerebbe tutti: chi apre può andare avanti
g.mancano = st => ['prima', 'ruba'].includes(st.fase) ? st.m[attiva(st)] : [];
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'squadre') return capo && (x === 'via' ? domanda(st) : squadre.mossa(st, x));
  // va avanti chi apre, o chi deve rispondere dopo
  if (st.fase === 'fine') {
    if (x !== 'avanti' || !(capo || squadre.sua(st, j) === (st.turno + 1) % st.cfg.sq)) return;
    const w = st.punti.findIndex(p => p >= st.cfg.fino);
    if (w >= 0) { st.fase = 'vince'; st.vince = w; st.finita = true; st.suono = 'vince'; return true; }
    st.turno++;
    return domanda(st);
  }
  const fine = (chi, pt) => { st.fase = 'fine'; st.fine = null; st.giusta = st.segreto.x; st.chi = chi; st.pt = pt; if (pt) st.punti[chi] += pt; return true; };
  const scaduto = x === 'tempo' || x === 'salta', r = scaduto ? -1 : ['0', '1', '2'].indexOf(x);
  if (!scaduto && (r < 0 || st.e.includes(r) || !(j === null || squadre.sua(st, j) === attiva(st)))) return;
  if (r >= 0 && r === st.segreto.x) { st.suono = 'si'; return fine(attiva(st), st.fase === 'prima' ? 2 : 1); }
  st.perche = scaduto ? 't' : 's'; st.suono = scaduto ? 'tempo' : 'no';
  if (!scaduto) st.e.push(r);
  if (st.fase === 'ruba') return fine(-1, 0);
  st.fase = 'ruba';
  return tempo(st, Math.max(10, Math.round(st.cfg.t / 2)));
};

const tabella = (sq, punti, su) => `<div class="tabq">${sq.map((s, j) => `<span class="${j === su ? 'on' : ''}" style="--c:var(--${s.c})"><small>${s.nome}</small><b>${punti[j]}</b></span>`).join('')}</div>`;
g.scena = (st, j, capo) => {
  const sq = SQ.slice(0, st.cfg.sq), io = j === null ? -1 : squadre.sua(st, j), sei = io < 0 ? '' : `Sei ${sq[io].i === 'gli' ? 'degli' : 'dei'} ${sq[io].nome}`;
  if (st.fase === 'squadre') return squadre.scena(st, sq, capo, 'Via con le domande', sei && `<p class="nota">${sei}</p>`);
  if (st.fase === 'vince') return [`<div class="who" style="--c:var(--${sq[st.vince].c})"><p class="lead">Vincono</p><p class="n vince">${sq[st.vince].i} ${sq[st.vince].nome}!</p>
      ${st.nomi.length ? `<p>${st.m[st.vince].map(i => T.esc(st.nomi[i])).join(', ')}</p>` : ''}</div>${tabella(sq, st.punti, st.vince)}`, T.fineTasti(capo)];
  const su = attiva(st), s = sq[su], ruba = st.fase === 'ruba', finita = st.fase === 'fine', mia = !finita && (j === null || io === su), dopo = (st.turno + 1) % sq.length;
  const esito = finita ? st.pt ? `${st.pt === 2 ? 'Giusta!' : 'Rubata!'} <b>+${st.pt} ${sq[st.chi].ai} ${sq[st.chi].nome}</b>` : `${st.perche === 't' ? 'Tempo scaduto' : 'Sbagliata anche questa'}: <b>nessun punto</b>`
    : (ruba ? st.perche === 't' ? 'Tempo scaduto!' : 'Sbagliata!' : '') + (io < 0 ? '' : mia ? ' Tocca a voi!' : ruba ? '' : sei);
  return [`<div data-vivo>${tabella(sq, st.punti, finita && st.pt ? st.chi : su)}</div>
    <div class="qhead" data-vivo><span class="qchi" id="qchi" style="--c:var(--${s.c})">${ruba ? 'Rubano' : 'Rispondono'} ${s.i} ${s.nome}${ruba ? '!' : ''}</span>${st.fine ? `<span class="tempo num" id="tm" data-fine>${st.dura / 1000}</span>` : ''}</div>
    <div class="domanda"><small>${T.esc(st.q[0])}</small><p>${T.esc(st.q[1])}</p></div>
    <div class="risposte" data-vivo>${LETTERE.split('').map((l, k) => `<button data-r="${k}" data-x="${k}" class="${k === st.giusta ? 'giusta' : st.e.includes(k) ? 'sbagliata' : ''}"${mia && !st.e.includes(k) ? '' : ' disabled'}><i>${l}</i><span>${T.esc(st.q[2 + k])}</span></button>`).join('')}</div>
    <p class="qesito" id="qe" aria-live="polite" data-vivo>${esito.trim()}</p>`,
  `<div class="gruppo" data-vivo>${!finita ? '' : capo || io === dopo ? `<button class="btn big" id="ok" data-x="avanti">${st.punti.some(p => p >= st.cfg.fino) ? 'Chi ha vinto?' : `Tocca ${sq[dopo].ai} ${sq[dopo].nome}`}</button>` : `<p class="tocca" id="ok">Ora tocca ${sq[dopo].ai} ${sq[dopo].nome}</p>`}</div>`,
  el => { el.querySelector('.stage').classList.add('alto'); }];
};
// il segno sulla risposta e i punti che girano
g.effetto = (el, st) => {
  const box = el.querySelector('.risposte');
  if (box && (st.fase === 'ruba' && st.perche === 's' || st.fase === 'fine' && (st.pt || st.perche === 's'))) T.mark(box, st.pt > 0);
  if (st.fase === 'fine' && st.pt) { const t = el.querySelectorAll('.tabq b')[st.chi]; t.innerHTML = T.odo(st.punti[st.chi], st.punti[st.chi] - st.pt); T.roll(t); }
};

T.scena.gioco(g);
}
