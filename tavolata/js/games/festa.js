{
// --- Chi è più propenso: versione Impostore ---
const all = n => [...Array(n).keys()];
const pi = {
  id: 'propimp', min: 3, max: 30, telefoni: true, entra: true, name: 'Propenso: versione Impostore', color: 'coral', meta: 'Da 3 · uno ha una domanda diversa',
  icon: T.icon('<circle cx="34" cy="50" r="22"/><circle cx="72" cy="50" r="16" opacity=".55"/><path d="M50 8l7 18H43z"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno legge la domanda “Chi è più propenso a…”. L’impostore ne legge una <b>diversa</b>, ma non sa di essere l’impostore.</li><li>In tanti gli impostori sono di più: due da 9 persone, tre da 14.</li><li>Al tre, tutti indicano qualcuno.</li><li>Poi si legge ad alta voce la domanda vera: chi ha indicato in modo strano?</li><li>Si vota l’impostore e si svela. Pareggio? Si rivota solo tra loro, e loro non votano.</li></ol><p><b>Ognuno col suo telefono</b>: si indica e si vota dal telefono, e tutti vedono chi ha indicato chi.</p>'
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
// x: la partita di prima, se la pagina si è ricaricata (pi.riprendi)
const playPI = (cfg, nomi, ids, x) => {
  T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
  const names = nomi || T.names(cfg.n), n = names.length, d = T.mazzo('propenso', 'propenso');
  if (!x || !x.imps) x = { q: d.next(), q2: d.next(), imps: T.shuffle(all(n)).slice(0, T.perQuanti([[0, 1], [9, 2], [14, 3]], n)), i: 0 };
  const { q, q2, imps } = x, tanti = imps.length > 1, erano = tanti ? 'Gli impostori erano' : "L'impostore era", loro = imps.map(k => names[k]).join(', ');
  const cerca = tanti ? 'Chi è un impostore?' : "Chi è l'impostore?", vero = tanti ? 'gli impostori' : "l'impostore", diversa = `La ${tanti ? 'loro' : 'sua'} domanda: chi è più propenso a ${q2}?`;
  let i = x.i;
  const tieni = () => { x.i = i; T.rete.ricorda(pi, { cfg, nomi: names, ids, x }, !ids); };
  tieni();
  const pass = () => T.view(T.screen(pi.name, `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = see; });
  const see = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">Chi è più propenso a…</span><span class="t">${T.esc(imps.includes(i) ? q2 : q)}?</span></div><p class="lead">Pensa a chi indicheresti. Non dirlo!</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => { el.querySelector('#hide').onclick = () => { i++; tieni(); i < n ? pass() : point(); }; });
  // con più telefoni si indica dal telefono; poi la domanda vera su tutti, e si vota l'impostore
  const vota = () => T.rete.voto(pi, ids, { q: 'Chi è più propenso?', n: 'Pensa alla tua domanda: chi indichi?', nomi: names }, (v, html) => {
    T.rete.finale({ lead: 'La domanda vera era', w: `Chi è più propenso a ${q}?` });
    T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">La domanda vera era</span><span class="t">Chi è più propenso a ${T.esc(q)}?</span></div><p class="lead">Chi ha indicato in modo strano?</p>${html}`,
      `<button class="btn big" id="v2">Si ${tanti ? 'votano' : 'vota'} ${vero}</button>`), el => { el.querySelector('#v2').onclick = impostore; });
  });
  const impostore = () => T.rete.voto(pi, ids, { q: cerca, nomi: names, se: true, b: true }, (v, html) => T.view(T.screen(pi.name, `<p class="say">${cerca}</p>${html}`,
    `<button class="btn big" id="rv">Svela ${vero}</button>`), el => { el.querySelector('#rv').onclick = fine; }));
  const fine = () => {
    T.inCorso = null; T.rete.scorda();
    if (ids) T.rete.finale({ lead: erano, w: loro, p: diversa, bad: true });
    T.view(T.screen(pi.name, `<div class="reveal bad"><p>${erano}</p><p class="w">${T.esc(loro)}</p><p>${T.esc(diversa)}</p></div>`,
      `<button class="btn big" id="again">Nuovo giro</button>`), e3 => { e3.querySelector('#again').onclick = () => ids ? T.rete.ancora() : playPI(cfg); });
  };
  const via = () => { i = n; tieni(); point(); };
  const point = () => ids ? vota() : T.view(T.screen(pi.name, `<p class="say">1… 2… 3… indicate!</p><p class="lead">Poi leggete la domanda vera e cercate chi ha indicato in modo strano.</p>`,
    `<button class="btn big" id="q">Mostra la domanda vera</button>`), el => {
    el.querySelector('#q').onclick = () => T.view(T.screen(pi.name, `<div class="card" style="--c:var(--coral)"><span class="k">La domanda vera era</span><span class="t">Chi è più propenso a ${T.esc(q)}?</span></div><p class="lead">Discutete e votate ${vero}.</p>`,
      `<button class="btn big" id="rv">Svela ${vero}</button>`), e2 => {
      e2.querySelector('#rv').onclick = fine;
    });
  });
  if (i >= n) point(); else if (ids) T.rete.segreti(pi, ids, names.map((_, j) => ({ lead: 'Chi è più propenso a…', w: `${imps.includes(j) ? q2 : q}?`, p: 'Pensa a chi indicheresti. Non dirlo!' })), via);
  else pass();
};
pi.riprendi = d => playPI(d.cfg, d.nomi, d.ids, d.x);
pi.via = (d, nomi, ids) => playPI(d.cfg, nomi, ids);
T.add(pi);

// --- Prendi il microfono ---
const mic = {
  id: 'microfono', min: 2, max: 30, name: 'Prendi il microfono', color: 'lilac', meta: 'Tutti · canta una canzone con la parola',
  icon: T.icon('<rect x="34" y="6" width="32" height="52" rx="16"/><path d="M22 44a28 28 0 0 0 56 0h-8a20 20 0 0 1-40 0z"/><rect x="46" y="70" width="8" height="18"/><rect x="30" y="86" width="40" height="8" rx="4"/>'),
  rules: '<ol><li>Esce una parola.</li><li>Il primo che canta <b>cinque parole di fila</b> di una canzone che la contiene prende il punto: toccate il suo nome.</li><li>Niente canzoni già cantate in questa partita.</li><li>Nessuno ne trova una? Altra parola. Vince chi arriva a <b>5 punti</b>.</li></ol><p><b>Ognuno col suo telefono</b>: il primo che tocca «Ce l’ho!» canta, gli altri dicono se vale.</p>'
};
const TRAGUARDO = 5;
const parolaMic = st => {
  st.parola = T.deck('microfono', T.data.microfono).next(); st.viste = [['microfono', st.parola]];
  st.fase = 'cerca'; st.no = []; st.canta = -1; st.fine = null;
  return true;
};
mic.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), primo: true }; parolaMic(st); return st; };
mic.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); };
const puntoMic = (st, k) => {
  st.primo = false; st.punti[k]++; st.suono = 'si';
  if (st.punti[k] >= TRAGUARDO) { st.finita = true; st.vince = k; st.suono = 'vince'; return true; }
  return parolaMic(st);
};
mic.mossa = (st, j, x) => {
  if (x === 'altra' && st.fase === 'cerca') { st.primo = false; parolaMic(st); st.suono = 'tic'; return true; }
  // un telefono solo: si tocca il nome di chi l'ha cantata
  if (j === null) return /^\d+$/.test(x) && st.nomi[+x] !== undefined && puntoMic(st, +x);
  if (st.fase === 'cerca') {
    if (x !== 'mia' || j < 0 || st.no.includes(j)) return;
    st.canta = j; st.fase = 'canta'; st.dura = 15000; st.fine = Date.now() + st.dura; st.suono = 'si';
    return true;
  }
  if (x === 'vale' && j !== st.canta) return puntoMic(st, st.canta);
  if (x === 'tempo') { st.fine = null; st.suono = 'tempo'; return true; }   // il canto è finito: resta da dire se vale
  if (!['no', 'salta'].includes(x) || j === st.canta) return;
  // non valeva: su questa parola ci provano gli altri; se hanno provato tutti, parola nuova
  st.no.push(st.canta); st.suono = 'no'; st.fine = null; st.canta = -1; st.fase = 'cerca';
  if (st.no.length >= st.nomi.length) { parolaMic(st); }
  return true;
};
// «Ce l'ho!» è di chi lo tocca prima, non di chi ha la rete più veloce (scena.js, «chi tocca prima»)
mic.gara = (st, j) => st.fase === 'cerca' ? st.nomi.flatMap((_, k) => k !== j && !st.no.includes(k) ? [k] : []) : [];
mic.mancano = st => st.fase === 'canta' ? [st.canta] : [];
mic.scena = (st, j, capo) => {
  if (st.finita) return [`<div class="who"><p class="lead">Vince il microfono</p><p class="n">${T.esc(st.nomi[st.vince])}</p></div>${T.punteggi(st, st.punti, st.vince)}`,
    capo ? '<button class="btn big" id="again" data-x="ancora">Nuova partita</button>' : T.fineTasti(false)];
  const carta = `<div class="card canta" style="--c:var(--lilac)"><span class="k">Canta una canzone con</span><span class="t">${T.esc(st.parola)}</span></div>`;
  if (j === null) return [`${T.scena.primo(st, j, 'Il primo che tocca «Ce l’ho!» canta')}${carta}
    ${st.nomi.length > 1 ? `<p class="lead">Chi l'ha cantata? Tocca il nome.</p><div class="scelte">${st.nomi.map((x, k) => `<button data-j="${k}" data-x="${k}">${T.esc(x)} <b class="num">${st.punti[k]}</b></button>`).join('')}</div>` : '<p class="lead">Chi canta per primo prende la carta.</p>'}`,
    T.scena.tasti(st, j, `<button class="btn big" id="nx" data-x="altra">${st.nomi.length > 1 ? 'Nessuno: altra parola' : 'Prossima parola'}</button>`), T.scena.monta(mic)];
  if (st.fase === 'canta') return [`${carta}<div class="who corto"><p class="lead">${!st.fine ? 'Vale?' : j === st.canta ? 'Canta adesso!' : 'Canta'}</p><p class="n">${T.esc(st.nomi[st.canta])}</p>${st.fine ? '<p class="num" data-fine></p>' : ''}</div>`,
    j === st.canta ? `<p class="tocca io">${st.fine ? 'Cinque parole di fila!' : 'Decidono gli altri'}</p>` : '<div class="pair"><button class="btn" id="vale" data-x="vale">Vale: punto</button><button class="btn alt" id="nov" data-x="no">Non vale</button></div>'];
  return [`${carta}${T.punteggi(st)}${st.no.length ? `<p class="nota">Ci hanno provato: ${st.no.map(k => T.esc(st.nomi[k])).join(', ')}</p>` : ''}`,
    (st.no.includes(j) ? '<p class="tocca">Su questa hai già provato</p>' : '<button class="btn big" id="mia" data-x="mia">Ce l’ho!</button>') + '<button class="btn alt" id="nx" data-x="altra">Nessuno: altra parola</button>'];
};
mic.start = () => T.scena.solo(mic, mic.inizia({}, T.players().length >= 2 ? T.players() : []));
T.scena.gioco(mic);

// --- Per fortuna / Purtroppo ---
const ff = {
  id: 'fortuna', min: 2, max: 30, name: 'Per fortuna, purtroppo', color: 'lemon', meta: 'A turno · una storia a catena',
  icon: T.icon('<circle cx="34" cy="50" r="26"/><circle cx="70" cy="50" r="26" opacity=".55"/>'),
  rules: '<ol><li>Si legge l’inizio della storia.</li><li>A turno, ognuno aggiunge una frase che comincia con “Per fortuna…” o con “Purtroppo…”: l’app vi dice quale.</li><li>Chi non trova niente prima che finisca la barra, o rovina la storia, fa un obbligo.</li></ol>'
};
ff.inizia = (cfg, nomi) => {
  // {nome}: uno dei giocatori (sempre lo stesso nella storia), se no "qualcuno di noi"
  const d = T.deck('fortuna', T.data.fortuna), t = d.next(), chi = nomi.length ? T.pick(nomi) : 'qualcuno di noi';
  return { cfg, nomi, storia: t.replace(/\{nome\}/g, (m, i) => i === 0 ? chi[0].toUpperCase() + chi.slice(1) : chi), viste: [['fortuna', t]], tocca: T.rnd(nomi.length || 1), giri: 0, primo: true };
};
ff.aggiungi = (st, nome) => { st.nomi.push(nome); };
const SVELTO = 15;   // i secondi per ognuno; «Tempo scaduto» non ferma la storia: è lui che ha perso
ff.mossa = (st, j, x) => {
  if (x === 'tempo') { st.fine = null; st.scaduto = true; st.suono = 'tempo'; return true; }
  if (x === 'nuova' && (T.tua(st, j) || st.scaduto)) { const n = ff.inizia(st.cfg, st.nomi); Object.assign(st, n, { fine: null, scaduto: false }); return true; }
  if (x !== 'salta' && (x !== 'avanti' || !T.tua(st, j))) return;
  st.giri++; st.primo = st.scaduto = false; st.suono = 'tic';
  st.tocca = st.nomi.length ? T.dopo(st, st.tocca) : 0;
  st.dura = SVELTO * 1000; st.fine = Date.now() + st.dura;
  return true;
};
ff.scena = (st, j) => {
  const bene = st.giri % 2 === 0, chi = st.nomi[st.tocca], mia = T.tua(st, j);
  return [`${T.scena.primo(st, j, 'Tutti leggono la storia, chi tocca lo dice il telefono')}<div class="card" style="--c:var(--sand);min-height:0"><span class="k">La storia</span><span class="t" style="font-size:clamp(20px,5.6vw,26px)">${T.esc(st.storia)}</span></div>
      <div class="who" style="background:var(${bene ? '--lemon' : '--coral'});color:var(--wine);padding:18px 20px">${chi ? `<p>Tocca ${T.ad(chi)} <b>${T.esc(chi)}</b></p>` : ''}<p class="n" style="color:var(--wine)">${bene ? 'Per fortuna…' : 'Purtroppo…'}</p>
        ${st.scaduto ? '<p><b>Tempo scaduto!</b> Fa un obbligo, poi si va avanti.</p>' : st.fine ? '<p class="barra" data-p aria-hidden="true"></p>' : ''}</div>`,
  mia ? T.scena.tasti(st, j, '<button class="btn big" id="nx" data-x="avanti">Fatto, avanti</button><button class="btn alt" id="new" data-x="nuova">Nuova storia</button>')
    : T.toccaRiga(st) + (st.scaduto ? '<button class="btn alt" id="new" data-x="nuova">Nuova storia</button>' : ''), T.scena.monta(ff)];
};
ff.start = () => T.scena.solo(ff, ff.inizia({}, T.players()));
T.scena.gioco(ff);

// --- Addestratore di delfini ---
const df = {
  id: 'delfino', min: 4, max: 30, telefoni: true, entra: true, name: 'Addestratore di delfini', color: 'sky', meta: 'Da 4 · guidate il delfino con i “sì”',
  icon: T.icon('<path d="M8 62c18-34 58-44 84-22-10 0-16 4-20 10 6 6 8 14 6 22-8-8-18-10-28-8-14 4-28 6-42-2z"/><circle cx="72" cy="46" r="4" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Si sceglie il delfino: si allontana o si tappa le orecchie.</li><li>Gli altri leggono l’azione segreta.</li><li>Il delfino torna e prova a fare cose a caso. Gli altri non parlano: dicono solo “Sì!” (o fischiano) quando si avvicina all’azione giusta.</li><li>Il delfino vince quando fa l’azione. Poi tocca a un altro.</li></ol>'
};
df.riprendi = t => df.start(t); df.via = (_, nomi, ids) => df.start({ nomi, ids });
df.start = t => {
  const d = T.deck('delfino', T.data.delfino), who = T.aChi('delfino');
  let a = t && t.a || d.next();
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
      : { lead: 'L\'azione segreta', w: a, p: `Il delfino è ${nomi[j]}: da ora parlate solo con «Sì!».` }), () => vai(true));
  };
  // il delfino prova, poi si svela l'azione
  const vai = tel => { T.rete.ricorda(df, { a, tel }, !tel); T.view(T.screen(df.name, `<p class="say">Delfino, tocca a te!</p><p class="lead">Fai cose a caso e ascolta i “Sì!”.</p>`,
    `<button class="btn big" id="rv">Svela l'azione</button>`), e2 => {
    T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
    e2.querySelector('#rv').onclick = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">L'azione era</span><span class="t">${T.esc(a)}</span></div>`,
      `<button class="btn big" id="again">Nuovo delfino</button>`), e3 => { T.inCorso = null; T.rete.scorda(); e3.querySelector('#again').onclick = () => tel ? T.rete.ancora() : df.start(); });
  }); };
  const show = () => T.view(T.screen(df.name, `<div class="card" style="--c:var(--sky)"><span class="k">Azione segreta</span><span class="t">${T.esc(a)}</span></div><p class="lead">Da ora parlate solo con “Sì!”.</p>`,
    `<button class="btn big" id="hd">Nascondi e chiama il delfino</button><button class="btn alt" id="ch">Cambia azione</button>`), el => {
    el.querySelector('#hd').onclick = () => vai(false);
    el.querySelector('#ch').onclick = () => { a = d.next(); show(); };
  });
  t && t.a ? vai(!!t.tel) : t && t.ids ? tel(t.nomi, t.ids) : intro();
};
T.add(df);
}
