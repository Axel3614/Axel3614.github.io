{
// --- Chi è più propenso: versione Impostore ---
const all = n => [...Array(n).keys()];
const pi = {
  id: 'propimp', min: 4, max: 30, name: 'Propenso: versione Impostore', color: 'coral', meta: 'Da 4 · uno ha una domanda diversa',
  icon: T.icon('<circle cx="34" cy="50" r="22"/><circle cx="72" cy="50" r="16" opacity=".55"/><path d="M50 8l7 18H43z"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno legge la domanda “Chi è più propenso a…”. L’impostore ne legge una <b>diversa</b>, ma non sa di essere l’impostore.</li><li>Al tre, tutti indicano qualcuno.</li><li>Poi si legge ad alta voce la domanda vera: chi ha indicato in modo strano?</li><li>Si vota l’impostore e si svela.</li></ol>'
};
pi.start = () => {
  const c = Object.assign({ n: T.count(4) }, T.get('propimp', {}));
  if (T.players().length >= 4) c.n = T.players().length;
  T.view(T.screen(pi.name, `<div class="set">${T.nomiRiga(4)}${T.quanti('n', c.n, 4, 30)}</div>`,
    `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => { const cfg = { n: T.num('n') }; T.set('propimp', cfg); playPI(cfg); };
  });
};
const playPI = cfg => {
  const n = cfg.n, names = T.names(n), d = T.deck('propenso', T.data.propenso);
  const q = d.next(), q2 = d.next(), imp = T.rnd(n);
  let i = 0;
  const pass = () => T.view(T.screen(pi.name, `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = see; });
  const see = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">Chi è più propenso a…</span><span class="t">${T.esc(i === imp ? q2 : q)}?</span></div><p class="lead">Pensa a chi indicheresti. Non dirlo!</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => { el.querySelector('#hide').onclick = () => { i++; i < n ? pass() : point(); }; });
  const point = () => T.view(T.screen(pi.name, `<p class="say">1… 2… 3… indicate!</p><p class="lead">Poi leggete la domanda vera e cercate chi ha indicato in modo strano.</p>`,
    `<button class="btn big" id="q">Mostra la domanda vera</button>`), el => {
    el.querySelector('#q').onclick = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">La domanda vera era</span><span class="t">Chi è più propenso a ${T.esc(q)}?</span></div><p class="lead">Discutete e votate l'impostore.</p>`,
      `<button class="btn big" id="rv">Svela l'impostore</button>`), e2 => {
      e2.querySelector('#rv').onclick = () => T.view(T.screen(pi.name, `<div class="reveal bad"><p>L'impostore era</p><p class="w">${T.esc(names[imp])}</p><p>La sua domanda: chi è più propenso a ${T.esc(q2)}?</p></div>`,
        `<button class="btn big" id="again">Nuovo giro</button>`), e3 => { e3.querySelector('#again').onclick = () => playPI(cfg); });
    });
  });
  pass();
};
T.add(pi);

// --- Prendi il microfono ---
const mic = {
  id: 'microfono', min: 2, max: 30, name: 'Prendi il microfono', color: 'lilac', meta: 'Tutti · canta una canzone con la parola',
  icon: T.icon('<rect x="34" y="6" width="32" height="52" rx="16"/><path d="M22 44a28 28 0 0 0 56 0h-8a20 20 0 0 1-40 0z"/><rect x="46" y="70" width="8" height="18"/><rect x="30" y="86" width="40" height="8" rx="4"/>'),
  rules: '<ol><li>Esce una parola.</li><li>Il primo che canta un pezzo di una canzone che contiene quella parola prende il telefono e fa un punto.</li><li>Niente canzoni già cantate in questa partita.</li><li>Vince chi arriva per primo a 10 punti, o chi fa ridere di più.</li></ol>'
};
mic.start = () => {
  const d = T.deck('microfono', T.data.microfono);
  const show = () => T.view(T.screen(mic.name, `<div class="card" style="--c:var(--lilac);align-items:center;text-align:center"><span class="k">Canta una canzone con</span><span class="t" style="font-size:clamp(40px,13vw,64px)">${T.esc(d.next())}</span></div><p class="lead">Chi canta per primo prende il telefono!</p>`,
    `<button class="btn big" id="nx">Prossima parola</button>`), el => { el.querySelector('#nx').onclick = () => { T.tone(660, .06); show(); }; });
  show();
};
T.add(mic);

// --- Per fortuna / Purtroppo ---
const ff = {
  id: 'fortuna', min: 2, max: 30, name: 'Per fortuna, purtroppo', color: 'lemon', meta: 'A turno · una storia a catena',
  icon: T.icon('<circle cx="34" cy="50" r="26"/><circle cx="70" cy="50" r="26" opacity=".55"/>'),
  rules: '<ol><li>Si legge l’inizio della storia.</li><li>A turno, ognuno aggiunge una frase che comincia con “Per fortuna…” o con “Purtroppo…”: l’app vi dice quale.</li><li>Chi si blocca più di dieci secondi o rovina la storia fa un obbligo.</li></ol>'
};
ff.start = () => {
  const p = T.players(), d = T.deck('fortuna', T.data.fortuna);
  // {nome}: uno dei giocatori (sempre lo stesso nella storia), se no "qualcuno di noi"
  const chi = p.length ? T.pick(p) : 'qualcuno di noi';
  const story = d.next().replace(/\{nome\}/g, (m, i) => i === 0 ? chi[0].toUpperCase() + chi.slice(1) : chi);
  let k = 0;
  const step = () => {
    const good = k % 2 === 0, who = p.length ? p[k % p.length] : null;
    T.view(T.screen(ff.name, `${k === 0 ? T.nomiRiga(2) : ''}<div class="card" style="--c:var(--sand);min-height:0"><span class="k">La storia</span><span class="t" style="font-size:clamp(20px,5.6vw,26px)">${T.esc(story)}</span></div>
      <div class="who" style="background:var(${good ? '--lemon' : '--coral'});color:var(--wine)">${who ? `<p>Tocca ${T.ad(who)} <b>${T.esc(who)}</b></p>` : ''}<p class="n" style="color:var(--wine)">${good ? 'Per fortuna…' : 'Purtroppo…'}</p></div>`,
      `<button class="btn big" id="nx">Fatto, avanti</button><button class="btn alt" id="new">Nuova storia</button>`), el => {
      el.querySelector('#nx').onclick = () => { k++; T.tone(good ? 520 : 780, .08); step(); };
      el.querySelector('#new').onclick = ff.start;
    });
  };
  step();
};
T.add(ff);

// --- Addestratore di delfini ---
const df = {
  id: 'delfino', min: 4, max: 30, name: 'Addestratore di delfini', color: 'sky', meta: 'Da 4 · guidate il delfino con i “sì”',
  icon: T.icon('<path d="M8 62c18-34 58-44 84-22-10 0-16 4-20 10 6 6 8 14 6 22-8-8-18-10-28-8-14 4-28 6-42-2z"/><circle cx="72" cy="46" r="4" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Si sceglie il delfino: si allontana o si tappa le orecchie.</li><li>Gli altri leggono l’azione segreta.</li><li>Il delfino torna e prova a fare cose a caso. Gli altri non parlano: dicono solo “Sì!” (o fischiano) quando si avvicina all’azione giusta.</li><li>Il delfino vince quando fa l’azione. Poi tocca a un altro.</li></ol>'
};
df.start = () => {
  const d = T.deck('delfino', T.data.delfino), p = T.players();
  const who = p.length ? T.pick(p) : null;
  let a = d.next();
  const intro = () => T.view(T.screen(df.name, `${T.nomiRiga(2)}<div class="who"><p class="lead">Il delfino è</p><p class="n">${who ? T.esc(who) : 'chi volete voi'}</p><p>Delfino: tappati le orecchie e chiudi gli occhi.</p></div>`,
    `<button class="btn big" id="sh">Il delfino non guarda: mostra l'azione</button>`), el => { el.querySelector('#sh').onclick = show; });
  const show = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">Azione segreta</span><span class="t">${T.esc(a)}</span></div><p class="lead">Da ora parlate solo con “Sì!”.</p>`,
    `<button class="btn big" id="hd">Nascondi e chiama il delfino</button><button class="btn alt" id="ch">Cambia azione</button>`), el => {
    el.querySelector('#hd').onclick = () => T.view(T.screen(df.name, `<p class="say">Delfino, tocca a te!</p><p class="lead">Fai cose a caso e ascolta i “Sì!”.</p>`,
      `<button class="btn big" id="rv">Svela l'azione</button>`), e2 => {
      e2.querySelector('#rv').onclick = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">L'azione era</span><span class="t">${T.esc(a)}</span></div>`,
        `<button class="btn big" id="again">Nuovo delfino</button>`), e3 => { e3.querySelector('#again').onclick = df.start; });
    });
    el.querySelector('#ch').onclick = () => { a = d.next(); show(); };
  });
  intro();
};
T.add(df);
}
