{
// Quando scoppia lo decide il caso e non si vede da niente: di solito tra 15 e
// 50 secondi, ogni tanto prestissimo o tardissimo, così non ci si abitua.
const miccia = () => {
  const r = Math.random(), [a, b] = r < .15 ? [6, 15] : r < .85 ? [15, 50] : [50, 75];
  return (a + Math.random() * (b - a)) * 1000;
};
// il ticchettio cambia velocità a caso ogni pochi secondi, senza legame con lo scoppio
const RITMI = [700, 520, 380, 260];
const BOMB = `<svg class="bomb" viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="104" r="94" fill="var(--lemon)"/>
  <circle cx="92" cy="120" r="58" fill="#1d0a0e"/>
  <path d="M60 104a34 34 0 0 1 30-30" stroke="#fff" stroke-opacity=".25" stroke-width="9" stroke-linecap="round" fill="none"/>
  <rect x="104" y="52" width="30" height="24" rx="6" transform="rotate(38 119 64)" fill="#55252e"/>
  <path d="M128 52c8-16 18-16 22-14" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g class="spark"><circle cx="150" cy="38" r="10" fill="var(--orange)"/><circle cx="150" cy="38" r="4.5" fill="#fff"/></g>
</svg>`;

const g = {
  id: 'bomba', min: 3, max: 30, name: 'Passa la bomba', color: 'lemon', meta: 'Da 3 · parole veloci, scoppio a sorpresa',
  icon: T.icon('<circle cx="44" cy="58" r="34"/><rect x="58" y="16" width="18" height="16" rx="4" transform="rotate(38 67 24)"/><circle cx="86" cy="12" r="8"/>'),
  rules: '<ol><li>Esce una sfida: una <b>categoria</b>, una <b>lettera</b> o una <b>sillaba</b>, che può stare all\'inizio, alla fine o in mezzo alla parola.</li><li>Chi ha il telefono dice una parola giusta e lo passa a chi sta alla sua destra.</li><li>Niente parole già dette in questo round: se sbagli, devi dirne un\'altra prima di passarlo.</li><li>La bomba scoppia a sorpresa. Chi ha il telefono in mano si prende una <b>bomba</b> e comincia il round dopo: <b>alla terza ha perso</b> (alla seconda, se siete in 8 o più).</li></ol><p><b>Ognuno col suo telefono</b>: detta la parola, tocca «Passa»: la bomba salta sul telefono del prossimo. Parola sbagliata? Gli altri la rimandano indietro.</p>'
};

// con quante bombe si perde: in 16 con tre una partita non finirebbe più
const massimo = nomi => nomi.length >= 8 ? 2 : 3;
// la partita coi nomi: le bombe di ognuno e chi comincia il round. Senza nomi
// (meno di 3) si gioca a round staccati, senza conti
let st = null;
const nuova = () => {
  const p = T.players(), nomi = p.length >= 3 ? p : [];
  return { nomi, bombe: nomi.map(() => 0), chi: T.rnd(nomi.length || 1) };
};
const tacche = (n, max) => `<small role="img" aria-label="${n} bombe su ${max}">${'●'.repeat(n)}${'○'.repeat(max - n)}</small>`;

g.start = () => { T.inCorso = null; st = nuova(); setup(); };
const setup = () => {
  const c = Object.assign({ m: 'cat' }, T.get('bomba', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(3)}
    ${T.rete.riga(c.tel, '', 'La bomba salta da un telefono all\'altro')}
    <div class="blk"><span>Sfida</span>${T.seg('m', [['cat', 'Categoria'], ['sil', 'Sillaba'], ['let', 'Lettera']], c.m)}</div>
  </div>${BOMB}<p class="nota">La miccia è <b>a sorpresa</b>: può scoppiare in qualsiasi momento.</p>`, `<button class="btn big" id="go">Accendi la miccia</button>`), el => {
    T.rete.tasto(el, '#go', 'Accendi la miccia');
    el.querySelector('#go').onclick = () => {
      const cfg = { m: T.segv('m') || 'cat' }, tel = T.on('tel');
      T.set('bomba', { ...cfg, tel }); tel ? T.scena.apri(g, cfg) : play(cfg);
    };
  });
};

const DOVE = {
  inizio: s => ['Una parola che comincia con', s + '…'],
  fine: s => ['Una parola che finisce con', '…' + s],
  ovunque: s => ['Una parola che contiene', '…' + s + '…']
};
const sfida = m => {
  if (m === 'let') return DOVE.inizio(T.deck('bomba-lettere', T.data.lettere).next());
  if (m === 'cat') return ['Di\' qualcosa di questa categoria', T.deck('bomba', T.data.ruota).next()];
  const [dove, s] = T.deck('bomba-sillabe', T.data.sillabe).next();
  return DOVE[dove](s);
};

const play = cfg => {
  T.inCorso = true;   // anche il primo giro: indietro lo mette in pausa
  const [k, t] = sfida(cfg.m), chi = st.nomi[st.chi];
  const t0 = Date.now(), fine = t0 + miccia(), cambia = () => Date.now() + 2000 + Math.random() * 5000;
  let id = null, hi = false, ritmo = T.pick(RITMI), dopo = cambia();
  const loop = () => {
    const ora = Date.now();
    if (ora >= fine - 5) return boom(cfg);
    if (ora >= dopo) { ritmo = T.pick(RITMI.filter(x => x !== ritmo)); dopo = cambia(); }
    hi = !hi; T.tone(hi ? 1200 : 900, .03, 'square', .08);
    id = setTimeout(loop, Math.min(ritmo, fine - ora));
  };
  T.view(T.screen(g.name,
    `<div class="card" style="--c:var(--lemon);min-height:0"><span class="k">${T.esc(k)}</span><span class="t">${T.esc(t)}</span></div>${BOMB}<p class="lead">${chi ? `Comincia <b>${T.esc(chi)}</b>: di' una parola` : 'Di\' una parola'} e passa il telefono a destra!</p>`,
    ''), () => { loop(); return () => clearTimeout(id); });
};

const boom = cfg => {
  T.boom(); T.buzz([500, 100, 500]);
  const conNomi = st.nomi.length > 0;
  T.view(`<div class="boom shake"><h2>BOOM!</h2><p class="say">${conNomi ? 'Chi ce l\'ha in mano?' : 'Ha perso chi ha il telefono in mano'}</p>
    ${conNomi ? `<div class="scelte">${st.nomi.map((x, j) => `<button data-j="${j}" aria-pressed="false">${T.esc(x)} ${tacche(st.bombe[j], massimo(st.nomi))}</button>`).join('')}</div>` : ''}</div>
    <div class="actions wrap"><button class="btn big" id="again"${conNomi ? ' disabled' : ''}>${conNomi ? 'Tocca il nome' : 'Altro round'}</button><button class="btn alt" id="set">Impostazioni</button></div>`, el => {
    const ok = el.querySelector('#again');
    let j = -1;
    el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
      el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
      j = +b.dataset.j; ok.disabled = false;
      ok.textContent = st.bombe[j] + 1 >= massimo(st.nomi) ? 'È l\'ultima: fine!' : `Altro round: comincia ${st.nomi[j]}`;
    });
    ok.onclick = () => {
      if (!conNomi) return play(cfg);
      st.bombe[j]++; st.chi = j; T.inCorso = true;
      st.bombe[j] >= massimo(st.nomi) ? perde(cfg) : play(cfg);
    };
    el.querySelector('#set').onclick = setup;
  });
};

const perde = cfg => {
  T.inCorso = null;
  T.tone(200, .5, 'sawtooth', .15);
  const meno = Math.min(...st.bombe);
  const lista = st.nomi.map((x, j) => [x, st.bombe[j]]).sort((a, b) => a[1] - b[1]);
  T.view(T.screen(g.name, `<div class="reveal bad"><p>${st.bombe[st.chi] > 2 ? 'Tre' : 'Due'} bombe: ha perso</p><p class="w">${T.esc(st.nomi[st.chi])}</p><p>Fa un obbligo scelto da voi.</p></div>
    <p class="fase giorno">Vince chi ne ha meno</p>
    <ul class="res${lista.length > 6 ? ' tanti' : ''}">${lista.map(([x, n]) => `<li class="${n === meno ? 'y' : ''}">${T.esc(x)} <b class="num">${n}</b></li>`).join('')}</ul>`,
  `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
    el.querySelector('#again').onclick = () => { st = nuova(); play(cfg); };
    el.querySelector('#set').onclick = g.start;
  });
};

// ---- ognuno col suo telefono: la bomba salta da uno all'altro e, quando scoppia, l'app sa già chi l'aveva
const accendi = st => {
  st.sfida = sfida(st.cfg.m); st.fase = 'accesa'; st.prima = -1; st.segreto = { fine: Date.now() + miccia() };
  if (st.cfg.m === 'cat') st.viste = [['bomba', st.sfida[1]]];
  return true;
};
g.inizia = (cfg, nomi) => ({ cfg, nomi, bombe: nomi.map(() => 0), tocca: T.rnd(nomi.length), fase: 'pronto', prima: -1, segreto: {} });
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.bombe.push(0); };
g.mossa = (st, j, x) => {
  if (st.fase !== 'accesa') {
    if (x === 'salta') { st.tocca = T.dopo(st, st.tocca); return true; }
    return x === 'via' && T.tua(st, j) && accendi(st);
  }
  if (x === 'salta' || (x === 'passa' && T.tua(st, j))) { st.prima = st.tocca; st.tocca = T.dopo(st, st.tocca); st.suono = 'tic'; return true; }
  // la parola non valeva: gli altri rimandano la bomba a chi l'ha appena passata (una volta)
  if (x === 'torna' && st.prima >= 0 && j !== st.prima) { st.tocca = st.prima; st.prima = -1; st.suono = 'no'; return true; }
  if (x !== 'tempo') return;
  st.segreto = {}; st.fase = 'boom'; st.suono = 'boom';
  if (++st.bombe[st.tocca] >= massimo(st.nomi)) st.finita = true;
  return true;
};
g.scena = (st, j, capo) => {
  const chi = T.esc(st.nomi[st.tocca]), mia = T.tua(st, j), [k, t] = st.sfida || ['', ''];
  const lista = `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, i) => `<li class="${i === st.tocca ? 'y' : ''}">${T.esc(x)} <b>${tacche(Math.min(massimo(st.nomi), st.bombe[i] | 0), massimo(st.nomi))}</b></li>`).join('')}</ul>`;
  if (st.finita) {
    const meno = Math.min(...st.bombe);
    return [`<div class="reveal bad"><p>${st.bombe[st.tocca] > 2 ? 'Tre' : 'Due'} bombe: ha perso</p><p class="w">${chi}</p><p>Fa un obbligo scelto da voi.</p></div>
      <p class="fase giorno">Vince chi ne ha meno</p>${T.punteggi(st, st.bombe, st.bombe.indexOf(meno))}`, T.fineTasti(capo)];
  }
  if (st.fase === 'boom') return [`<div class="reveal bad shake"><p>Scoppia in mano a</p><p class="w">${chi}</p></div>${lista}`,
    mia ? '<button class="btn big" id="via" data-x="via">Accendi la prossima</button>' : `<p class="tocca">Il prossimo giro lo comincia ${chi}</p>`];
  if (st.fase === 'pronto') return [`${BOMB}<p class="lead">Comincia <b>${chi}</b></p>${lista}`, mia ? '<button class="btn big" id="via" data-x="via">Accendi la miccia</button>' : T.toccaRiga(st)];
  return [`<div class="card" style="--c:var(--lemon);min-height:0"><span class="k">${T.esc(k)}</span><span class="t">${T.esc(t)}</span></div>
    ${mia ? `${BOMB}<p class="say">Ce l'hai tu!</p>` : `<div class="who"><p class="lead">La bomba ce l'ha</p><p class="n">${chi}</p></div>${lista}`}`,
  mia ? '<button class="btn big" id="passa" data-x="passa">Detta! Passa la bomba</button>'
    : st.prima >= 0 && j !== st.prima ? `<button class="btn alt" id="torna" data-x="torna">Non vale: torna a ${T.esc(st.nomi[st.prima])}</button>` : T.toccaRiga(st),
  // il ticchettio, senza legame con lo scoppio: solo sul telefono che ha la bomba
  () => {
    if (!mia) return;
    let id, hi = false, ritmo = T.pick(RITMI), dopo = Date.now() + 2000 + Math.random() * 5000;
    const giro = () => {
      if (Date.now() >= dopo) { ritmo = T.pick(RITMI); dopo = Date.now() + 2000 + Math.random() * 5000; }
      hi = !hi; T.tone(hi ? 1200 : 900, .03, 'square', .08); id = setTimeout(giro, ritmo);
    };
    giro();
    return () => clearTimeout(id);
  }];
};

T.scena.gioco(g);
}
