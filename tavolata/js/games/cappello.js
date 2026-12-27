{
// Il cappello (0.29.0), a scena e a squadre: le stesse parole tornano per tre giri, ogni volta più difficile.
// shortcut: le parole le mette l'app (le vostre entrano da «Le vostre carte»), se le volete scrivere sul momento serve una fase in più
const GIRI = [['A parole', 'Di\' quello che vuoi, tranne la parola o un suo pezzo.'], ['Una parola sola', 'Le parole sono le stesse di prima: per ognuna dici <b>una parola sola</b>.'], ['Solo mimi', 'Sempre le stesse parole, ma adesso <b>zitti</b>: solo gesti.']];
const SQ = [{ nome: 'Squadra 1', c: 'lemon' }, { nome: 'Squadra 2', c: 'sky' }], squadre = T.scena.squadre;
const g = {
  id: 'cappello', min: 4, max: 20, squadre: true, alterni: true, name: 'Il cappello', color: 'lemon', meta: 'A squadre · le stesse parole per tre giri',
  icon: T.icon('<path d="M27 20c0-9 46-9 46 0l3 44H24z"/><path d="M6 68c0-7 12-9 18-10 3 9 49 9 52 0 6 1 18 3 18 10 0 11-20 18-44 18S6 79 6 68z"/><path d="M26 48c10 7 38 7 48 0" fill="none" stroke="var(--c)" style="stroke:var(--c)" stroke-width="7"/>'),
  rules: '<ol><li>Due squadre. Nel cappello ci sono delle <b>parole</b>: a turno uno le pesca e le fa indovinare ai suoi, più che può prima che scada il tempo.</li><li><b>Primo giro</b>: spieghi a parole. <b>Secondo giro</b>: le stesse parole, ma ne dici una sola. <b>Terzo giro</b>: solo mimi.</li><li>Il giro finisce quando il cappello è <b>vuoto</b>. Non ti viene? <b>Passo</b>: la parola torna nel cappello.</li><li>Ogni parola indovinata vale <b>un punto</b>. Dopo tre giri vince chi ne ha di più.</li></ol>',
  cosa: 'chi spiega usa il suo'
};
g.righe = c => `<div class="blk"><span>Tempo per turno</span>${T.seg('t', [[30, '30 secondi'], [45, '45 secondi'], [60, '1 minuto']], c.t || 45)}</div>
  ${T.segAuto('Quante parole?', 'q', [[20, '20: veloce'], [30, '30'], [40, '40'], [50, '50']], c.q)}${T.catRiga()}`;
g.auto = { q: [[0, 30], [8, 40], [13, 50]] };
g.leggi = () => ({ t: +(T.segv('t') || 45), q: +(T.segv('q') || 30) });

const turno = st => {
  const l = st.m[st.team], qui = l.filter(i => !(st.via || []).includes(i)), m = qui.length ? qui : l;
  st.tocca = m[st.fatti[st.team] % m.length]; st.fase = 'pronto'; st.res = []; st.fine = null; st.segreto.c = null;
  return true;
};
const cambio = st => { st.fatti[st.team]++; st.team = 1 - st.team; return turno(st); };
g.inizia = (cfg, nomi, prima) => {
  const mazzo = T.parole(), tutte = new Map();
  for (let k = 0; tutte.size < cfg.q && k < cfg.q * 4; k++) { const [c, w] = mazzo.next(); tutte.set(w, c); }
  const parole = [...tutte].map(([w, c]) => [c, w]);
  return { cfg, nomi, m: prima ? prima.m : [0, 1].map(q => nomi.map((_, i) => i).filter(i => i % 2 === q)), punti: [0, 0], fatti: [0, 0], team: prima ? 1 - prima.team : 0, giro: 0, fase: 'squadre', res: [], tot: parole.length, dentro: parole.length, segreto: { parole, sacco: T.shuffle(parole.map((_, i) => i)), c: null } };
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); squadre.entra(st); };
const parola = st => st.segreto.c === null ? null : st.segreto.parole[st.segreto.c][1];
g.privato = (st, j) => ['gioca', 'fine'].includes(st.fase) && (j === null || j === st.tocca) ? parola(st) : null;
const pesca = st => { st.segreto.c = st.segreto.sacco.length ? st.segreto.sacco.pop() : null; st.dentro = st.segreto.sacco.length + (st.segreto.c === null ? 0 : 1); };
const presa = st => { const s = st.segreto, p = s.parole[s.c]; st.res.push([p[1], 1, s.c]); st.viste = [['parole', p]]; };
g.mossa = (st, j, x, capo) => {
  if (st.finita) return;
  const s = st.segreto;
  if (st.fase === 'squadre') { if (!capo) return; if (x !== 'via') return squadre.mossa(st, x); st.fase = 'giro'; return true; }
  if (st.fase === 'giro') { if (x === 'salta' || x === 'via' && capo) return turno(st); return; }
  if (st.fase === 'pronto') {
    if (x === 'salta') return cambio(st);
    if (x !== 'via' || !T.tua(st, j)) return;
    st.fase = 'gioca'; st.dura = st.cfg.t * 1000; st.fine = Date.now() + st.dura; pesca(st);
    return true;
  }
  if (st.fase === 'gioca') {
    if (x === 'tempo') { st.fase = 'fine'; st.fine = null; st.suono = 'tempo'; return true; }
    if (!T.tua(st, j)) return;
    if (x === 'si') { presa(st); st.suono = 'si'; pesca(st); if (s.c === null) { st.fase = 'fine'; st.fine = null; } return true; }
    if (x !== 'passo') return;
    s.sacco.splice(T.rnd(s.sacco.length + 1), 0, s.c); const c = s.c; s.c = s.sacco.pop(); st.suono = 'tic';
    // appena passata non torna subito, se ce n'è un'altra
    if (s.c === c && s.sacco.length) { s.sacco.unshift(c); s.c = s.sacco.pop(); }
    return true;
  }
  if (!T.tua(st, j) && !capo) return;
  if (x === 'ultimo') { if (s.c === null) return; presa(st); s.c = null; st.dentro = s.sacco.length; st.suono = 'si'; return true; }
  if (x === 'avanti' || x === 'salta') {
    if (s.c !== null) s.sacco.push(s.c);
    st.res.forEach(([, v, i]) => { if (v) st.punti[st.team]++; else s.sacco.push(i); });
    s.c = null; s.sacco = T.shuffle(s.sacco); st.dentro = s.sacco.length;
    if (st.dentro) return cambio(st);
    if (st.giro === 2) { st.finita = true; st.tocca = undefined; st.vince = st.punti[0] === st.punti[1] ? -1 : +(st.punti[1] > st.punti[0]); st.suono = 'vince'; return true; }
    s.sacco = T.shuffle(s.parole.map((_, i) => i)); st.dentro = st.tot; st.giro++;
    cambio(st); st.fase = 'giro';
    return true;
  }
  const k = /^gira \d+$/.test(x) ? +x.slice(5) : -1;
  if (!st.res[k]) return;
  st.res[k][1] = 1 - st.res[k][1];
  return true;
};

const tabellone = (p, su) => `<div class="score">${[0, 1].map(q => `<span class="${q === su ? 'on' : ''}">Squadra ${q + 1} <b>${p[q]}</b></span>`).join('')}</div>`;
g.scena = (st, j, capo) => {
  if (st.fase === 'squadre') return squadre.scena(st, SQ, capo, 'Si comincia');
  const t = st.team, mia = T.tua(st, j), sua = j === null ? t : squadre.sua(st, j), nomi = q => st.m[q].map(i => T.esc(st.nomi[i])).join(', ');
  if (st.finita) return [`${tabellone(st.punti, st.vince)}<div class="who">${st.vince < 0 ? '<p class="n">Pari!</p>' : `<p class="lead">Ha vinto la</p><p class="n">Squadra ${st.vince + 1}</p><p>${nomi(st.vince)}</p>`}</div>`,
    capo ? '<button class="btn big" id="again" data-x="ancora">Rivincita</button><button class="btn alt" id="set" data-x="set">Impostazioni</button>' : T.fineTasti(false)];
  const testa = `<p class="fase giorno">Giro ${st.giro + 1} di 3: ${GIRI[st.giro][0].toLowerCase()}</p>`;
  if (st.fase === 'giro') return [`${tabellone(st.punti)}<div class="who"><p class="lead">Giro ${st.giro + 1} di 3</p><p class="n">${GIRI[st.giro][0]}</p><p>${GIRI[st.giro][1]}</p></div>`,
    capo ? '<button class="btn big" id="via" data-x="via">Pronti</button>' : '<p class="tocca">Il via lo dà chi ha aperto la stanza</p>'];
  const chi = T.esc(st.nomi[st.tocca]), nel = `Nel cappello: <b>${st.dentro}</b>`;
  if (st.fase === 'pronto') return [`${testa}${tabellone(st.punti, t)}<div class="who">${mia && j !== null ? '<p class="lead">Tocca a te</p><p class="n">Spieghi tu</p>' : `<p class="lead">${j === null ? `Squadra ${t + 1}: il telefono va ${T.ad(st.nomi[st.tocca])}` : 'Spiega'}</p><p class="n">${chi}</p>`}<p>${mia ? GIRI[st.giro][1] : sua === t ? 'Indovinate ad alta voce!' : 'Zitti: tocca agli altri'}</p></div><p class="nota">${nel}</p>`,
    mia ? '<button class="btn big" id="go" data-x="via">Via!</button>' : ''];
  if (st.fase === 'gioca') return [`${testa}<div class="timer" id="tm" data-fine></div><p class="got" data-vivo>Prese <b id="got">${st.res.length}</b> · nel cappello <b>${st.dentro}</b></p>
    ${mia ? `<div id="card" class="spot" data-vivo><div class="reveal" style="--c:var(--lemon)"><p class="w${String(st.mio).length > 14 ? ' lunga' : ''}">${T.esc(st.mio)}</p></div></div>` : `<div class="who"><p class="lead">Spiega</p><p class="n">${chi}</p><p>${sua === t ? 'Indovinate ad alta voce!' : 'Zitti: tocca agli altri'}</p></div>`}`,
  mia ? '<div class="duo2"><button class="btn alt big" id="pa" data-x="passo">Passo</button><button class="btn big" id="ok" data-x="si">Presa!</button></div>' : ''];
  const n = st.res.filter(r => r[1]).length, puo = mia || capo, ultima = mia && st.mio;
  return [`${testa}<div class="who corto"><p class="lead">${st.dentro ? 'Tempo scaduto' : 'Cappello vuoto!'}</p><p class="n">+${n} alla Squadra ${t + 1}</p></div>
    <ul class="res giri">${st.res.map(([w, v], k) => `<li class="${v ? 'y' : 'x'}">${puo ? `<button class="nome" data-x="gira ${k}">${T.esc(w)}</button>` : T.esc(w)}</li>`).join('')}</ul>${st.res.length && puo ? '<p class="nota">Una non vale? Toccala e torna nel cappello.</p>' : ''}`,
  puo ? `<button class="btn big" id="nx" data-x="avanti">Avanti</button>${ultima ? `<button class="btn alt" id="ult" data-x="ultimo">Presa all'ultimo: ${T.esc(ultima)}</button>` : ''}` : `<p class="tocca">Conta ${chi}</p>`];
};
g.effetto = (el, st) => { const c = el.querySelector('#card'); if (c && st.fase === 'gioca' && st.suono === 'si') T.mark(c, true); };
T.scena.gioco(g);
}
