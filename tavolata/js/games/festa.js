{
// --- Chi è più propenso: versione Impostore ---
const all = n => [...Array(n).keys()];
const pi = {
  id: 'propimp', min: 3, max: 30, telefoni: true, entra: true, name: 'Propenso: versione Impostore', color: 'coral', meta: 'Da 3 · uno ha una domanda diversa',
  icon: T.icon('<circle cx="34" cy="50" r="22"/><circle cx="72" cy="50" r="16" opacity=".55"/><path d="M50 8l7 18H43z"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno legge la domanda “Chi è più propenso a…”. L’impostore ne legge una <b>diversa</b>, ma non sa di essere l’impostore.</li><li>Al tre, tutti indicano qualcuno.</li><li>Poi si legge ad alta voce la domanda vera: chi ha indicato in modo strano?</li><li>Si vota l’impostore e si svela. Pareggio? Si rivota solo tra loro, e loro non votano.</li></ol><p><b>Ognuno col suo telefono</b>: si indica e si vota dal telefono, e tutti vedono chi ha indicato chi.</p>'
};
pi.start = () => {
  const c = Object.assign({ n: T.count(3) }, T.get('propimp', {}));
  if (T.players().length >= 3) c.n = T.players().length;
  T.view(T.screen(pi.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri inquadrano un QR e leggono la domanda sul loro</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(3)}${T.quanti('n', c.n, 3, 30)}</div>`,
    `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { n: T.num('n'), tel: T.on('tel') };
      T.set('propimp', cfg);
      if (cfg.tel) T.rete.apri(pi, 3, (nomi, ids) => playPI(cfg, nomi, ids)); else playPI(cfg);
    };
  });
};
// con più telefoni nomi e ids vengono dalla stanza, in ordine di arrivo
const playPI = (cfg, nomi, ids) => {
  T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
  const names = nomi || T.names(cfg.n), n = names.length, d = T.mazzo('propenso', 'propenso');
  const q = d.next(), q2 = d.next(), imp = T.rnd(n);
  let i = 0;
  const pass = () => T.view(T.screen(pi.name, `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = see; });
  const see = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">Chi è più propenso a…</span><span class="t">${T.esc(i === imp ? q2 : q)}?</span></div><p class="lead">Pensa a chi indicheresti. Non dirlo!</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => { el.querySelector('#hide').onclick = () => { i++; i < n ? pass() : point(); }; });
  // con più telefoni si indica dal telefono; poi la domanda vera su tutti, e si vota l'impostore
  const vota = () => T.rete.voto(pi, ids, { q: 'Chi è più propenso?', n: 'Pensa alla tua domanda: chi indichi?', nomi: names }, (v, html) => {
    T.rete.finale({ lead: 'La domanda vera era', w: `Chi è più propenso a ${q}?` });
    T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">La domanda vera era</span><span class="t">Chi è più propenso a ${T.esc(q)}?</span></div><p class="lead">Chi ha indicato in modo strano?</p>${html}`,
      `<button class="btn big" id="v2">Si vota l'impostore</button>`), el => { el.querySelector('#v2').onclick = impostore; });
  });
  const impostore = () => T.rete.voto(pi, ids, { q: "Chi è l'impostore?", nomi: names, se: true, b: true }, (v, html) => T.view(T.screen(pi.name, `<p class="say">Chi è l'impostore?</p>${html}`,
    `<button class="btn big" id="rv">Svela l'impostore</button>`), el => { el.querySelector('#rv').onclick = fine; }));
  const fine = () => {
    T.inCorso = null;
    if (ids) T.rete.finale({ lead: "L'impostore era", w: names[imp], p: `La sua domanda: chi è più propenso a ${q2}?`, bad: true });
    T.view(T.screen(pi.name, `<div class="reveal bad"><p>L'impostore era</p><p class="w">${T.esc(names[imp])}</p><p>La sua domanda: chi è più propenso a ${T.esc(q2)}?</p></div>`,
      `<button class="btn big" id="again">Nuovo giro</button>`), e3 => { e3.querySelector('#again').onclick = () => ids ? T.rete.ancora() : playPI(cfg); });
  };
  const point = () => ids ? vota() : T.view(T.screen(pi.name, `<p class="say">1… 2… 3… indicate!</p><p class="lead">Poi leggete la domanda vera e cercate chi ha indicato in modo strano.</p>`,
    `<button class="btn big" id="q">Mostra la domanda vera</button>`), el => {
    el.querySelector('#q').onclick = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">La domanda vera era</span><span class="t">Chi è più propenso a ${T.esc(q)}?</span></div><p class="lead">Discutete e votate l'impostore.</p>`,
      `<button class="btn big" id="rv">Svela l'impostore</button>`), e2 => {
      e2.querySelector('#rv').onclick = fine;
    });
  });
  if (ids) T.rete.segreti(pi, ids, names.map((_, j) => ({ lead: 'Chi è più propenso a…', w: `${j === imp ? q2 : q}?`, p: 'Pensa a chi indicheresti. Non dirlo!' })), point);
  else pass();
};
T.add(pi);

// --- Prendi il microfono ---
const mic = {
  id: 'microfono', min: 2, max: 30, name: 'Prendi il microfono', color: 'lilac', meta: 'Tutti · canta una canzone con la parola',
  icon: T.icon('<rect x="34" y="6" width="32" height="52" rx="16"/><path d="M22 44a28 28 0 0 0 56 0h-8a20 20 0 0 1-40 0z"/><rect x="46" y="70" width="8" height="18"/><rect x="30" y="86" width="40" height="8" rx="4"/>'),
  rules: '<ol><li>Esce una parola.</li><li>Il primo che canta <b>cinque parole di fila</b> di una canzone che la contiene prende il punto: toccate il suo nome.</li><li>Niente canzoni già cantate in questa partita.</li><li>Nessuno ne trova una? Altra parola. Vince chi arriva a <b>5 punti</b>.</li></ol>'
};
const TRAGUARDO = 5;
mic.start = () => {
  const d = T.deck('microfono', T.data.microfono), p = T.players(), punti = p.length >= 2 ? p.map(() => 0) : [];
  T.inCorso = null;
  const show = primo => T.view(T.screen(mic.name, `${primo === true ? T.nomiRiga(2) : ''}<div class="card canta" style="--c:var(--lilac)"><span class="k">Canta una canzone con</span><span class="t">${T.esc(d.next())}</span></div>
    ${punti.length ? `<p class="lead">Chi l'ha cantata? Tocca il nome.</p><div class="scelte">${p.map((x, j) => `<button data-j="${j}">${T.esc(x)} <b class="num">${punti[j]}</b></button>`).join('')}</div>` : '<p class="lead">Chi canta per primo prende il telefono!</p>'}`,
    `<button class="btn big" id="nx">${punti.length ? 'Nessuno: altra parola' : 'Prossima parola'}</button>`), el => {
    el.querySelector('#nx').onclick = () => { T.tone(440, .06); show(); };
    el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
      const j = +b.dataset.j;
      T.inCorso = ++punti[j] < TRAGUARDO;
      T.tone(880, .12); T.buzz(40);
      T.inCorso ? show() : vince(j);
    });
  });
  const vince = j => {
    [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .16), k * 120));
    T.view(T.screen(mic.name, `<div class="who"><p class="lead">Vince il microfono</p><p class="n">${T.esc(p[j])}</p></div>
      <ul class="res${p.length > 6 ? ' tanti' : ''}">${p.map((x, k) => `<li class="${k === j ? 'y' : ''}">${T.esc(x)} <b class="num">${punti[k]}</b></li>`).join('')}</ul>`,
    `<button class="btn big" id="again">Nuova partita</button>`), el => { el.querySelector('#again').onclick = mic.start; });
  };
  show(true);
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
  const via = T.rnd(p.length || 1);
  let k = 0;
  const step = () => {
    const good = k % 2 === 0, who = p.length ? p[(via + k) % p.length] : null;
    T.inCorso = k > 0;   // storia cominciata: indietro la mette in pausa
    T.view(T.screen(ff.name, `${k === 0 ? T.nomiRiga(2) : ''}<div class="card" style="--c:var(--sand);min-height:0"><span class="k">La storia</span><span class="t" style="font-size:clamp(20px,5.6vw,26px)">${T.esc(story)}</span></div>
      <div class="who" style="background:var(${good ? '--lemon' : '--coral'});color:var(--wine);padding:18px 20px">${who ? `<p>Tocca ${T.ad(who)} <b>${T.esc(who)}</b></p>` : ''}<p class="n" style="color:var(--wine)">${good ? 'Per fortuna…' : 'Purtroppo…'}</p></div>`,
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
  id: 'delfino', min: 4, max: 30, telefoni: true, entra: true, name: 'Addestratore di delfini', color: 'sky', meta: 'Da 4 · guidate il delfino con i “sì”',
  icon: T.icon('<path d="M8 62c18-34 58-44 84-22-10 0-16 4-20 10 6 6 8 14 6 22-8-8-18-10-28-8-14 4-28 6-42-2z"/><circle cx="72" cy="46" r="4" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Si sceglie il delfino: si allontana o si tappa le orecchie.</li><li>Gli altri leggono l’azione segreta.</li><li>Il delfino torna e prova a fare cose a caso. Gli altri non parlano: dicono solo “Sì!” (o fischiano) quando si avvicina all’azione giusta.</li><li>Il delfino vince quando fa l’azione. Poi tocca a un altro.</li></ol>'
};
df.start = () => {
  const d = T.deck('delfino', T.data.delfino), who = T.aChi('delfino');
  let a = d.next();
  const intro = () => T.view(T.screen(df.name, `${T.nomiRiga(2)}${T.rete.riga(T.get('delfino', {}).tel, 'leggono l\'azione sul loro, il delfino no')}<div class="who"><p class="lead">Il delfino è</p><p class="n">${who ? T.esc(who) : 'chi volete voi'}</p><p>Delfino: tappati le orecchie e chiudi gli occhi.</p></div>`,
    `<button class="btn big" id="sh">Il delfino non guarda: mostra l'azione</button>`), el => {
    T.rete.tasto(el, '#sh', 'Il delfino non guarda: mostra l\'azione');
    el.querySelector('#sh').onclick = () => {
      T.set('delfino', { tel: T.on('tel') });
      if (T.on('tel')) T.rete.apri(df, 4, tel); else show();
    };
  });
  // ognuno col suo telefono: l'azione arriva a tutti tranne che al delfino
  const tel = (nomi, ids) => {
    const j = nomi.indexOf(T.deck('turno:delfino', nomi).next());
    a = d.next();
    T.rete.segreti(df, ids, nomi.map((_, k) => k === j
      ? { lead: 'Sei', w: 'il delfino', p: 'Fai cose a caso e ascolta i «Sì!»: quando sei vicino all\'azione giusta, li senti.' }
      : { lead: 'L\'azione segreta', w: a, p: `Il delfino è ${nomi[j]}: da ora parlate solo con «Sì!».` }), () => vai(T.rete.ancora));
  };
  // il delfino prova, poi si svela l'azione
  const vai = ancora => T.view(T.screen(df.name, `<p class="say">Delfino, tocca a te!</p><p class="lead">Fai cose a caso e ascolta i “Sì!”.</p>`,
    `<button class="btn big" id="rv">Svela l'azione</button>`), e2 => {
    T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
    e2.querySelector('#rv').onclick = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">L'azione era</span><span class="t">${T.esc(a)}</span></div>`,
      `<button class="btn big" id="again">Nuovo delfino</button>`), e3 => { T.inCorso = null; e3.querySelector('#again').onclick = () => ancora(); });
  });
  const show = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">Azione segreta</span><span class="t">${T.esc(a)}</span></div><p class="lead">Da ora parlate solo con “Sì!”.</p>`,
    `<button class="btn big" id="hd">Nascondi e chiama il delfino</button><button class="btn alt" id="ch">Cambia azione</button>`), el => {
    el.querySelector('#hd').onclick = () => vai(df.start);
    el.querySelector('#ch').onclick = () => { a = d.next(); show(); };
  });
  intro();
};
T.add(df);
}
