{
const g = {
  id: 'proibita', min: 4, max: 30, squadre: true, alterni: true, name: 'Parola proibita', color: 'orange', meta: 'A squadre · spiega senza dire le parole vietate',
  icon: T.icon('<circle cx="50" cy="50" r="40"/><rect x="18" y="43" width="64" height="14" rx="7" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Due squadre. A turno, uno della squadra prende il telefono e fa indovinare la parola ai compagni.</li><li>Non può dire la parola né le cinque vietate scritte sotto, nemmeno un pezzo. Niente gesti, niente “fa rima con…”.</li><li><b>Indovinata</b> vale un punto. Se scappa una <b>vietata</b>, il punto va agli avversari. Ogni turno hai <b>3 passo</b>: cambi carta e nessuno prende punti.</li><li>Quando finisce il tempo tocca all’altra squadra. Tocco sbagliato? Si corregge a fine turno. Vince chi arriva prima al traguardo.</li></ol><p><b>Ognuno col suo telefono</b>: chi spiega usa il suo, gli avversari vedono la stessa carta sul loro e toccano «Vietata!». Le squadre sono a posti alterni: chi apre la stanza le cambia toccando due nomi.</p>'
};
// 3 passo gratis a turno (l'utente, 2026-12-21): cambi carta senza punti a nessuno, poi non si passa più
const PASSI = 3, SQ = [{ nome: 'Squadra 1', c: 'lemon' }, { nome: 'Squadra 2', c: 'sky' }], squadre = T.scena.squadre;

// in tanti si va più avanti, così spiegano tutti
g.auto = { goal: [[0, 20], [10, 30]] };
g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ t: 60, goal: -1 }, T.get('proibita', {})), p = T.players(), conNomi = p.length >= g.min;
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(g.min)}${T.rete.riga(c.tel, '', 'Chi spiega usa il suo, gli avversari vedono la carta sul loro')}
    <div class="blk"><span>Tempo per turno</span>${T.seg('t', [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']], c.t)}</div>
    ${T.segAuto('Si vince a', 'goal', [[10, '10 punti'], [20, '20 punti'], [30, '30 punti']], c.goal)}
  </div>${conNomi ? '' : '<p class="lead senza-tel">Dividetevi in due squadre e sedetevi alternati, così il telefono passa da una squadra all\'altra.</p>'}`,
  '<button class="btn big" id="go">Inizia</button>'), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { t: +(T.segv('t') || 60), goal: +(T.segv('goal') || 20) }, tel = T.on('tel');
      T.set('proibita', { ...cfg, tel });
      if (tel) return T.scena.apri(g, cfg);
      const st = g.inizia(cfg, conNomi ? p : []);
      if (conNomi) st.fase = 'squadre';
      T.scena.solo(g, st);
    };
  });
};

// col telefono solo e senza nomi nomi è vuoto: tocca alla squadra, senza dire chi spiega
g.inizia = (cfg, nomi, prima) => {
  // squadre a posti alterni, nell'ordine dei giocatori o della stanza; nella rivincita restano quelle di prima
  const st = { cfg, nomi, m: prima ? prima.m : [0, 1].map(q => nomi.map((_, i) => i).filter(i => i % 2 === q)), punti: [0, 0], giro: [0, 0], team: prima ? 1 - prima.team : 0 };
  turno(st);
  return st;
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); squadre.entra(st); };
const turno = st => {
  const l = st.m[st.team], qui = l.filter(i => !(st.via || []).includes(i)), m = qui.length ? qui : l;
  st.tocca = m.length ? m[st.giro[st.team] % m.length] : undefined;
  st.fase = 'pronto'; st.res = []; st.c = null; st.fine = null;
  return true;
};
const pesca = st => { st.c = T.deck('proibita', T.data.proibita).next(); st.viste = [['proibita', st.c]]; };
// i punti del turno: [a chi spiega, agli avversari]
const conto = st => [1, -1].map(v => st.res.filter(x => x[1] === v).length);
const totale = st => { const [a, b] = conto(st), p = st.punti.slice(); p[st.team] += a; p[1 - st.team] += b; return p; };
// nello stesso turno possono arrivarci tutte e due: vince chi ne ha di più, in parità si continua
const chiVince = st => { const p = totale(st); return Math.max(...p) >= st.cfg.goal && p[0] !== p[1] ? +(p[1] > p[0]) : -1; };
const passi = st => PASSI - st.res.filter(x => !x[1]).length;
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'squadre') { if (x !== 'via') return capo && squadre.mossa(st, x); return capo && turno(st); }
  if (st.fase === 'pronto') {
    if (x === 'salta') { st.giro[st.team]++; st.team = 1 - st.team; return turno(st); }
    if (x !== 'via' || !T.tua(st, j)) return;
    st.fase = 'gioca'; st.dura = st.cfg.t * 1000; st.fine = Date.now() + st.dura; pesca(st);
    return true;
  }
  if (st.fase === 'gioca') {
    if (x === 'tempo') { st.fase = 'fine'; st.fine = null; st.suono = 'tempo'; return true; }
    // spiega uno; «Vietata!» la toccano anche gli avversari, dal loro telefono
    const v = { si: 1, vi: -1, passo: 0 }[x];
    if (v === undefined || !(T.tua(st, j) || (v < 0 && j >= 0 && squadre.sua(st, j) !== st.team)) || (!v && !passi(st))) return;
    st.res.push([st.c[0], v]); st.suono = v > 0 ? 'si' : v ? 'no' : 'tic';
    pesca(st);
    return true;
  }
  if (x === 'avanti' || x === 'salta') {
    const w = chiVince(st);
    st.punti = totale(st);
    if (w >= 0) { st.vince = w; st.finita = true; st.suono = 'vince'; return true; }
    st.giro[st.team]++; st.team = 1 - st.team;
    return turno(st);
  }
  // un tocco sbagliato: la parola passa da indovinata a vietata, a passo, e di nuovo indovinata
  const k = /^gira \d+$/.test(x) ? +x.slice(5) : -1;
  if (!st.res[k]) return;
  st.res[k][1] = { 1: -1, '-1': 0, 0: 1 }[st.res[k][1]];
  return true;
};

const tabellone = (st, p, su = st.team) => `<div class="score">${[0, 1].map(q => `<span class="${q === su ? 'on' : ''}">Squadra ${q + 1} <b>${p[q]}</b></span>`).join('')}</div>`;
g.scena = (st, j, capo) => {
  if (st.fase === 'squadre') return squadre.scena(st, SQ, capo, 'Si comincia');
  const t = st.team, mia = T.tua(st, j), sua = j === null ? t : squadre.sua(st, j), chi = st.nomi[st.tocca] && T.esc(st.nomi[st.tocca]);
  const nomi = q => st.m[q].map(i => T.esc(st.nomi[i])).join(', ');
  if (st.finita) return [`${tabellone(st, st.punti, st.vince)}<div class="who"><p class="lead">Ha vinto la</p><p class="n">Squadra ${st.vince + 1}</p>${st.nomi.length ? `<p>${nomi(st.vince)}</p>` : ''}</div>`,
    capo ? '<button class="btn big" id="again" data-x="ancora">Rivincita</button><button class="btn alt" id="set" data-x="set">Impostazioni</button>' : T.fineTasti(false)];
  if (st.fase === 'pronto') return [`${tabellone(st, st.punti)}<div class="who">${j === null ? `<p class="lead">Tocca alla</p><p class="n">Squadra ${t + 1}</p><p>${chi ? `Spiega <b>${chi}</b>: prende il telefono.` : 'Chi spiega prende il telefono.'} Gli avversari controllano le parole vietate.</p>`
      : mia ? '<p class="lead">Tocca a te</p><p class="n">Spieghi tu</p><p>Gli avversari vedono la carta sul loro telefono.</p>'
      : `<p class="lead">Spiega</p><p class="n">${chi}</p><p>${sua === t ? 'Indovinate ad alta voce!' : 'La carta arriva qui: controllate le parole vietate.'}</p>`}</div>
      ${st.nomi.length ? `<ul class="res">${[0, 1].map(q => `<li class="${q === t ? 'y' : ''}">Squadra ${q + 1}: ${nomi(q)}</li>`).join('')}</ul>` : ''}`,
    mia ? '<button class="btn big" id="go" data-x="via">Via!</button>' : ''];
  const [a, b] = conto(st), voi = sua === t;
  if (st.fase === 'gioca') {
    const vede = mia || !voi, n = passi(st);
    return [`<div class="timer" id="tm" data-fine></div><p class="got" data-vivo>${voi ? `A voi <b id="got">${a}</b> · a loro <b id="loro">${b}</b>` : `A loro <b id="got">${a}</b> · a voi <b id="loro">${b}</b>`}</p>
      ${vede ? `<div id="card" class="spot" data-vivo><div class="tab" style="--c:var(--orange)"><p class="tw">${T.esc(st.c[0])}</p><ul>${st.c[1].map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></div></div>` : `<div class="who"><p class="lead">Spiega</p><p class="n">${chi}</p><p>Indovinate ad alta voce!</p></div>`}`,
    mia ? `<div class="actions three" style="padding:0" data-vivo><button class="btn alt" id="pa" data-x="passo"${n ? '' : ' disabled'}>Passo (${n})</button><button class="btn vieta" id="vi" data-x="vi">Vietata!</button><button class="btn" id="ok" data-x="si">Indovinata</button></div>`
      : voi ? '' : '<button class="btn big vieta" id="vi" data-x="vi">Vietata!</button>'];
  }
  const w = chiVince(st), voto = { 1: 'y', '-1': 'v', 0: 'x' };
  return [`${tabellone(st, totale(st))}<div class="who corto"><p class="lead">Tempo scaduto</p><p class="n">${j === null ? `+${a} a voi, +${b} a loro` : `+${a} alla Squadra ${t + 1}`}</p>${j === null ? '' : `<p>+${b} alla Squadra ${2 - t}</p>`}</div>
    <ul class="res giri">${st.res.map(([x, v], k) => `<li class="${voto[v]}"><button class="nome" data-x="gira ${k}">${T.esc(x)}${v < 0 ? ' (vietata)' : ''}</button></li>`).join('')}</ul>${st.res.length ? '<p class="nota">Tocco sbagliato? Tocca la parola e cambia.</p>' : ''}`,
  `<button class="btn big" id="nx" data-x="avanti">${w >= 0 ? 'Chi ha vinto?' : `Tocca alla Squadra ${2 - t}`}</button>`];
};
g.effetto = (el, st) => { const c = el.querySelector('#card'), u = st.res[st.res.length - 1]; if (c && u && st.fase === 'gioca') T.mark(c, u[1] > 0); };

T.scena.gioco(g);
}
