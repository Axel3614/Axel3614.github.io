{
const maxS = n => n >= 9 ? 2 : 1;
const all = n => [...Array(n).keys()];
const g = {
  id: 'spia', min: 4, max: 20, telefoni: true, name: 'La spia', color: 'sky', meta: 'Da 4 · scopri chi non sa dove siete',
  icon: T.icon('<path d="M14 48c10-20 62-20 72 0z"/><rect x="8" y="46" width="84" height="9" rx="4.5"/><circle cx="34" cy="70" r="12"/><circle cx="66" cy="70" r="12"/><rect x="44" y="66" width="12" height="6" rx="3"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno vede il luogo segreto e il suo ruolo, tranne la spia.</li><li>A turno, uno fa una domanda a chi vuole, per esempio “Ci verresti con i tuoi nonni?”. Chi risponde fa la domanda successiva.</li><li>Rispondete in modo da farvi riconoscere tra voi, senza far capire il luogo alla spia.</li><li>In qualsiasi momento potete accusare qualcuno: se lo votano tutti e si scopre che è la spia, vincete.</li><li>La spia può fermare il gioco e dire il luogo: se indovina, vince lei. Anche quando finisce il tempo, vince la spia.</li></ol>'
};

g.start = () => {
  const c = Object.assign({ n: T.count(4), s: 1, t: 8 }, T.get('spia', {}));
  if (T.players().length >= 4) c.n = T.players().length;
  T.view(T.screen(g.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri entrano col codice e vedono il luogo sul loro</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(4)}
    ${T.quanti('n', c.n, 4, 20)}
    <div class="row"><span>Spie</span>${T.stepper('s', Math.min(c.s, maxS(c.n)), 1, maxS(c.n))}</div>
    <div class="blk"><span>Durata</span>${T.seg('t', [[6, '6 minuti'], [8, '8 minuti'], [10, '10 minuti']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#n').addEventListener('change', () => { const o = el.querySelector('#s'); o.dataset.max = maxS(T.num('n')); o.textContent = Math.min(T.num('s'), maxS(T.num('n'))); });
    el.querySelector('#go').onclick = () => {
      const cfg = { n: T.num('n'), s: T.num('s'), t: +(T.segv('t') || 8), tel: T.on('tel') };
      T.set('spia', cfg);
      if (cfg.tel) T.rete.apri(g, 4, (nomi, ids) => play(cfg, nomi, ids)); else play(cfg);
    };
  });
};

const places = () => `<ul class="places">${T.data.spia.map(p => `<li>${T.esc(p[0])}</li>`).join('')}</ul>`;

// con più telefoni nomi e ids vengono dalla stanza, in ordine di arrivo
const play = (cfg, nomi, ids) => {
  const names = nomi || T.names(cfg.n), n = names.length;
  const [place, roles] = T.deck('spia', T.data.spia).next();
  const spies = new Set(T.shuffle(all(n)).slice(0, Math.min(cfg.s, maxS(n))));
  const rs = T.shuffle(roles);
  let i = 0, r = 0;

  const pass = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = see; });

  const see = () => {
    const spy = spies.has(i);
    const body = spy
      ? `<div class="reveal bad"><p>Sei</p><p class="w">la spia</p><p>Ascolta, fai domande vaghe e cerca di capire dove siete.</p></div>`
      : `<div class="reveal" style="--c:var(--sky)"><p>Siete in</p><p class="w">${T.esc(place)}</p><p>Il tuo ruolo: <b>${T.esc(rs[r++ % rs.length])}</b></p></div>`;
    T.tone(660, .1); // uguale per tutti: un suono diverso svelerebbe la spia
    T.view(T.screen(g.name, body + `<p class="lead">Memorizza e non farti vedere.</p>`, `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; i < n ? pass() : run(); };
    });
  };

  const run = () => {
    let left = cfg.t * 60, id = null;
    const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const first = names[T.rnd(n)];
    T.view(T.screen(g.name, `<div class="timer" id="tm">${fmt(left)}</div><div class="who"><p class="lead">Fa la prima domanda</p><p class="n">${T.esc(first)}</p></div>
      <details class="dt"><summary>Elenco dei luoghi possibili</summary>${places()}</details>`,
      `<button class="btn big" id="rv">Svela la spia</button>`), el => {
      const tm = el.querySelector('#tm');
      id = setInterval(() => {
        left--; tm.textContent = fmt(Math.max(0, left));
        if (left <= 10 && left > 0) T.tone(900, .05, 'square', .1);
        if (left <= 0) { clearInterval(id); id = null; tm.textContent = 'Tempo scaduto: vince la spia!'; T.tone(250, .7, 'sawtooth', .18); T.buzz([300, 100, 300]); }
      }, 1000);
      el.querySelector('#rv').onclick = reveal;
      return () => clearInterval(id);
    });
  };

  const reveal = () => {
    T.tone(200, .4, 'sawtooth', .15);
    T.view(T.screen(g.name, `<div class="reveal bad"><p>${spies.size > 1 ? 'Le spie erano' : 'La spia era'}</p><p class="w">${[...spies].map(x => T.esc(names[x])).join(', ')}</p></div>
      <div class="reveal" style="--c:var(--sky)"><p>Il luogo era</p><p class="w">${T.esc(place)}</p></div>`,
      `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => play(cfg, nomi, ids);
      el.querySelector('#set').onclick = g.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in see()
  const segreto = j => spies.has(j)
    ? { lead: 'Sei', w: 'la spia', p: 'Ascolta, fai domande vaghe e cerca di capire dove siete.', cattivo: true }
    : { lead: 'Siete in', w: place, p: `Il tuo ruolo: ${rs[r++ % rs.length]}` };
  if (ids) T.rete.segreti(g, ids, names.map((_, j) => segreto(j)), run); else pass();
};

T.add(g);
}
