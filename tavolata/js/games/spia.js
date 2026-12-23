{
const all = n => [...Array(n).keys()];
const g = {
  id: 'spia', min: 4, max: 20, telefoni: true, name: 'La spia', color: 'sky', meta: 'Da 4 · scopri chi non sa dove siete',
  icon: T.icon('<path d="M14 48c10-20 62-20 72 0z"/><rect x="8" y="46" width="84" height="9" rx="4.5"/><circle cx="34" cy="70" r="12"/><circle cx="66" cy="70" r="12"/><rect x="44" y="66" width="12" height="6" rx="3"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno vede il <b>luogo segreto</b> e il suo ruolo, tranne la <b>spia</b>. Da 9 persone le spie sono due, da 14 tre.</li><li>Uno fa una domanda a chi vuole, per esempio “Ci verresti con i tuoi nonni?”. Chi risponde fa la domanda dopo, ma <b>non a chi l\'ha appena fatta a lui</b>.</li><li>Rispondete in modo da farvi riconoscere tra voi, senza far capire il luogo alla spia.</li><li><b>Accuso!</b> ferma il tempo: se siete <b>tutti d\'accordo</b> l\'accusato si svela, se no si continua. Ognuno può accusare una volta sola.</li><li>La spia vince se accusate un innocente, se non vi mettete d\'accordo, o se si ferma e <b>dice il luogo</b> giusto.</li></ol><p><b>Ognuno col suo telefono</b>: il segreto e i luoghi possibili sul proprio telefono. Per accusare ditelo a chi ha aperto la stanza: poi si vota dal telefono.</p>'
};

g.auto = { s: [[0, 1], [9, 2], [14, 3]], t: [[0, 6], [5, 8], [9, 10]] };
const maxS = n => T.perQuanti(g.auto.s, n);   // di base quante ce ne stanno: si può solo scendere

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: T.count(4), s: -1, t: -1 }, T.get('spia', {}));
  if (T.players().length >= 4) c.n = T.players().length;
  T.view(T.screen(g.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri inquadrano un QR e vedono il luogo sul loro</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(4)}
    ${T.quanti('n', c.n, 4, 20)}
    <div class="row"><span>Spie</span>${T.stepper('s', c.s < 0 ? maxS(c.n) : Math.min(c.s, maxS(c.n)), 1, maxS(c.n))}</div>
    ${T.segAuto('Durata', 't', [[6, '6 minuti'], [8, '8 minuti'], [10, '10 minuti']], c.t)}
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#n').addEventListener('change', () => { const o = el.querySelector('#s'); o.dataset.max = maxS(T.num('n')); o.textContent = maxS(T.num('n')); });
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const cfg = { n: T.num('n'), s: T.num('s') === maxS(T.num('n')) ? -1 : T.num('s'), t: +(T.segv('t') || -1), tel: T.on('tel') };
      T.set('spia', cfg);
      if (cfg.tel) T.rete.apri(g, 4, (nomi, ids) => play(cfg, nomi, ids)); else play(cfg);
    };
  });
};

const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// nell'elenco 30 luoghi, come nella scatola: quello vero e altri a caso. In pochi la spia sente poche risposte e sono
// 20, in tanti ne sente troppe e sono 40
const elenco = (luogo, n) => [luogo, ...T.shuffle(T.data.spia.map(p => p[0]).filter(x => x !== luogo)).slice(0, T.perQuanti([[0, 19], [6, 29], [9, 39]], n))].sort((a, b) => a.localeCompare(b));

// con più telefoni nomi e ids vengono dalla stanza, in ordine di arrivo
// x: la partita di prima, se la pagina si è ricaricata (g.riprendi)
const play = (cfg, nomi, ids, x) => {
  const names = nomi || T.names(cfg.n), n = names.length;
  cfg = T.auto(g, cfg, n);
  if (!x) {
    const [place, roles] = T.deck('spia', T.data.spia).next();
    x = { place, rs: T.shuffle(roles), spie: T.shuffle(all(n)).slice(0, Math.min(cfg.s, maxS(n))), luoghi: elenco(place, n), primo: T.rnd(n), left: cfg.t * 60, prese: [], i: 0 };
  }
  const { place, rs, luoghi } = x, spies = new Set(x.spie), prese = new Set(x.prese), primo = names[x.primo];
  let i = x.i, left = x.left;
  const tieni = () => { Object.assign(x, { i, left, prese: [...prese] }); T.rete.ricorda(g, { cfg, nomi: names, ids, x }, !ids); };
  tieni();
  const ruolo = j => rs[all(j).filter(k => !spies.has(k)).length % rs.length];

  const pass = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = see; });

  const see = () => {
    const spy = spies.has(i);
    const body = spy
      ? `<div class="reveal" style="--c:var(--sky)"><p>Sei</p><p class="w">la spia</p><p>Ascolta, fai domande vaghe e cerca di capire dove siete.</p></div>`
      : `<div class="reveal" style="--c:var(--sky)"><p>Siete in</p><p class="w">${T.esc(place)}</p><p>Il tuo ruolo: <b>${T.esc(ruolo(i))}</b></p></div>`;
    T.tone(660, .1); // suono e colore uguali per tutti: diversi svelerebbero la spia
    T.view(T.screen(g.name, body + `<p class="lead">Memorizza e non farti vedere.</p>`, `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; tieni(); i < n ? pass() : run(); };
    });
  };

  // ---- le domande: il tempo va finché qualcuno accusa, o la spia dice il luogo
  const plurale = spies.size > 1;
  const run = () => {
    T.inCorso = true;
    i = n; tieni();
    // chi entra: i luoghi possibili sul suo telefono (servono soprattutto alla spia) e il suo segreto. I luoghi
    // vanno col loro numero: 30 nomi non entrano sempre nei 600 caratteri, e il database rifiuta tutto (0.30.0)
    if (ids) T.rete.tavolo(g, ids, j => ({ l: luoghi.map(x => T.data.spia.findIndex(p => p[0] === x)), s: sg[j] }));
    T.view(T.screen(g.name, `<div class="timer" id="tm">${fmt(left)}</div><div class="who"><p class="lead">${left < cfg.t * 60 ? 'Il tempo riparte. Domande!' : 'Fa la prima domanda'}</p>${left < cfg.t * 60 ? '' : `<p class="n">${T.esc(primo)}</p>`}<p>Non si rifà la domanda a chi te l'ha appena fatta.</p></div>
      <details class="dt"><summary>I luoghi possibili</summary><ul class="places">${luoghi.map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></details>`,
      `<button class="btn big" id="acc">Accuso!</button><button class="btn alt" id="dice">La spia dice il luogo</button>`), el => {
      const tm = el.querySelector('#tm');
      const id = setInterval(() => {
        if (T.fermo()) return;
        left--; tm.textContent = fmt(left);
        if (left % 10 === 0) tieni();
        if (left <= 10 && left > 0) T.tone(900, .05, 'square', .1);
        if (left <= 0) { T.tone(250, .7, 'sawtooth', .18); T.buzz([300, 100, 300]); accusa(); }
      }, 1000);
      el.querySelector('#acc').onclick = () => { T.tone(440, .12); accusa(); };
      el.querySelector('#dice').onclick = dice;
      return () => clearInterval(id);
    });
  };

  // ---- l'accusa: o siete tutti d'accordo, o il tempo riparte. A tempo scaduto
  // è l'ultimo giro: se non vi mettete d'accordo su nessuno vince la spia
  const accusa = () => {
    const ultimo = left <= 0;
    if (ids) return votaSpia(ultimo);
    let j = -1;
    T.view(T.screen(g.name, `<p class="fase giorno">${ultimo ? 'Tempo scaduto: ultimo giro' : 'Tempo fermo a ' + fmt(left)}</p>
      <p class="say">Chi è la spia?</p><p class="nota">${ultimo ? `A turno, da <b>${T.esc(primo)}</b>, ognuno accusa una persona e si vota.` : 'Chi ha fermato il tempo accusa una persona e si vota.'} Dovete essere <b>tutti d'accordo</b>, tranne l'accusato.</p>
      <div class="scelte">${names.map((x, k) => prese.has(k) ? '' : `<button data-j="${k}" aria-pressed="false">${T.esc(x)}</button>`).join('')}</div>`,
    `<button class="btn big" id="si" disabled>Tutti d'accordo</button><button class="btn alt" id="no">${ultimo ? 'Nessun accordo: finisce qui' : 'No: il tempo riparte'}</button>`), el => {
      const si = el.querySelector('#si');
      el.querySelector('.stage').classList.add('alto');
      el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
        el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
        j = +b.dataset.j; si.disabled = false; si.textContent = `Tutti d'accordo: è ${names[j]}`;
      });
      si.onclick = () => decidi(j, ultimo);
      el.querySelector('#no').onclick = () => ultimo ? fine(true, 'Non vi siete messi d\'accordo!') : run();
    });
  };
  // tutti d'accordo su j: giusto o sbagliato
  const decidi = (j, ultimo) => {
    if (!spies.has(j)) return fine(true, `${names[j]} non era la spia!`);
    prese.add(j);
    if (prese.size === spies.size) return fine(false, plurale ? 'Le avete trovate tutte!' : `${names[j]} era la spia!`);
    const altre = spies.size - prese.size, poi = `era una spia: ora non gioca più. ${altre > 1 ? `Ne mancano ${altre}` : "Ne manca un'altra"}.`;
    if (ids) T.rete.finale({ lead: 'Giusto!', w: names[j], p: poi, bad: true });
    T.view(T.screen(g.name, `<div class="reveal bad"><p>Giusto!</p><p class="w">${T.esc(names[j])}</p><p>${poi}</p></div>`,
      `<button class="btn big" id="ok">Avanti</button>`), e2 => { e2.querySelector('#ok').onclick = () => ultimo ? accusa() : run(); });
  };
  // con più telefoni l'accusa si vota dal proprio: d'accordo se tutti quelli che hanno
  // votato, tranne l'accusato, hanno votato lo stesso (e almeno in due)
  const votaSpia = ultimo => {
    const liberi = all(n).filter(k => !prese.has(k));
    T.rete.voto(g, ids, { q: 'Chi è la spia?', n: "Dovete essere tutti d'accordo, tranne l'accusato.", nomi: names, c: liberi, d: liberi, se: true }, (v, html) => {
      const voti = v.map((c, k) => [k, c]).filter(([, c]) => c >= 0);
      const t = liberi.find(t => voti.filter(([, c]) => c === t).length >= 2 && voti.every(([k, c]) => k === t || c === t));
      if (t !== undefined) return decidi(t, ultimo);
      if (ultimo) return fine(true, 'Non vi siete messi d\'accordo!');
      T.rete.finale({ lead: 'Nessun accordo', w: 'Il tempo riparte' });
      T.view(T.screen(g.name, `<p class="say">Nessun accordo</p>${html}`, '<button class="btn big" id="ok">Avanti: il tempo riparte</button>'), el => { el.querySelector('#ok').onclick = run; });
    });
  };

  // ---- la spia si ferma e prova a dire dove siete
  const dice = () => T.view(T.screen(g.name, `<div class="who"><p class="lead">La spia si svela</p><p class="n">Dove siete?</p><p>Di' il luogo ad alta voce, poi svelatelo. Se sbagli hai perso.</p></div>`,
    `<button class="btn big" id="pw">Svela il luogo</button><button class="btn alt" id="torna">Ci ripenso</button>`), el => {
    el.querySelector('#torna').onclick = run;
    el.querySelector('#pw').onclick = () => T.view(T.screen(g.name, `<div class="reveal" style="--c:var(--sky)"><p>Il luogo era</p><p class="w">${T.esc(place)}</p></div><p class="say">La spia l'ha detto giusto?</p>`,
      `<div class="pair"><button class="btn" id="si">Sì</button><button class="btn alt" id="no">No</button></div>`), e2 => {
      e2.querySelector('#si').onclick = () => fine(true, 'Ha indovinato il luogo!');
      e2.querySelector('#no').onclick = () => fine(false, 'Ha sbagliato il luogo!');
    });
  });

  const fine = (vinceSpia, perche) => {
    T.inCorso = null; T.rete.scorda();
    if (vinceSpia) T.tone(200, .4, 'sawtooth', .15); else [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110));
    T.buzz(vinceSpia ? [300, 100, 300] : 80);
    if (ids) T.rete.finale({ lead: perche, w: vinceSpia ? plurale ? 'Vincono le spie' : 'Vince la spia' : 'Vince il gruppo', bad: vinceSpia,
      p: `${plurale ? 'Le spie erano' : 'La spia era'} ${T.elenco([...spies].map(x => names[x]))}. Il luogo era ${place}.` });
    T.view(T.screen(g.name, `<div class="reveal${vinceSpia ? ' bad' : ''}" style="--c:var(--lemon)"><p>${T.esc(perche)}</p><p class="w">${vinceSpia ? plurale ? 'Vincono le spie' : 'Vince la spia' : 'Vince il gruppo'}</p></div>
      <div class="who"><p class="lead">${plurale ? 'Le spie erano' : 'La spia era'} <b>${T.elenco([...spies].map(x => T.esc(names[x])))}</b></p><p class="lead">Il luogo era <b>${T.esc(place)}</b></p></div>`,
      `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => ids ? T.rete.ancora() : play(cfg);
      el.querySelector('#set').onclick = g.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in see()
  const segreto = j => spies.has(j)
    ? { lead: 'Sei', w: 'la spia', p: 'Ascolta, fai domande vaghe e cerca di capire dove siete.' }
    : { lead: 'Siete in', w: place, p: `Il tuo ruolo: ${ruolo(j)}` };
  const sg = ids ? names.map((_, j) => segreto(j)) : [];
  if (i >= n) left > 0 ? run() : accusa(); else if (ids) T.rete.segreti(g, ids, sg, run); else pass();
};
g.riprendi = d => play(d.cfg, d.nomi, d.ids, d.x);
g.via = (d, nomi, ids) => play(d.cfg, nomi, ids);

// chi entra (con più telefoni), mentre si fanno le domande: i luoghi possibili, come la
// tabella della scatola, e il suo segreto da rivedere. d arriva da fuori: solo testi, con T.esc
g.tavolo = d => {
  const l = Array.isArray(d.l) ? d.l.map(k => (T.data.spia[k] || [k])[0]).map(String) : [], mio = d.s && typeof d.s === 'object' ? d.s : null;
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Fate domande a turno</p><p>Il tempo lo tiene chi ha aperto la stanza: per accusare, diteglielo.</p></div>
    <details class="dt" open><summary>I luoghi possibili</summary><ul class="places">${l.map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></details>`,
  mio ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : ''), el => {
    if (mio) el.querySelector('#rivedi').onclick = () => T.rete.svela(g.name, mio, () => g.tavolo(d));
  });
};

g.entra = true;
T.add(g);
}
