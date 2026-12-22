{
const g = {
  id: 'proibita', min: 4, max: 30, squadre: true, telefoni: true, name: 'Parola proibita', color: 'orange', meta: 'A squadre · spiega senza dire le parole vietate',
  icon: T.icon('<circle cx="50" cy="50" r="40"/><rect x="18" y="43" width="64" height="14" rx="7" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Due squadre. A turno, uno della squadra prende il telefono e fa indovinare la parola ai compagni.</li><li>Non può dire la parola né le cinque vietate scritte sotto, nemmeno un pezzo. Niente gesti, niente “fa rima con…”.</li><li><b>Indovinata</b> vale un punto. Se scappa una <b>vietata</b>, il punto va agli avversari. Ogni turno hai <b>3 passo</b>: cambi carta e nessuno prende punti.</li><li>Quando finisce il tempo tocca all’altra squadra. Vince chi arriva prima al traguardo.</li></ol><p><b>Ognuno col suo telefono</b>: chi spiega usa il suo, gli avversari vedono la stessa carta sul loro e toccano «Vietata!». Le squadre sono a posti alterni: chi apre la stanza le cambia toccando due nomi.</p>'
};
// 3 passo gratis a turno (l'utente, 2026-12-21): cambi carta senza punti a nessuno, poi non si passa più
const PASSI = 3, passo = n => `<button class="btn alt" id="pa"${n ? '' : ' disabled'}>Passo (${n})</button>`;
const ripassa = (el, n) => { const b = el.querySelector('#pa'); b.textContent = `Passo (${n})`; b.disabled = !n; };

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ t: 60, goal: 20 }, T.get('proibita', {}));
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(c.tel, '', 'Chi spiega usa il suo, gli avversari vedono la carta sul loro')}
    <div class="blk"><span>Tempo per turno</span>${T.seg('t', [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']], c.t)}</div>
    <div class="blk"><span>Si vince a</span>${T.seg('goal', [[10, '10 punti'], [20, '20 punti'], [30, '30 punti']], c.goal)}</div>
  </div><p class="lead senza-tel">Dividetevi in due squadre e sedetevi alternati, così il telefono passa da una squadra all'altra.</p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { t: +(T.segv('t') || 60), goal: +(T.segv('goal') || 20), tel: T.on('tel') };
      T.set('proibita', cfg);
      // con più telefoni al massimo 12: i nomi di tutti stanno nella busta di ognuno
      if (cfg.tel) T.rete.apri({ ...g, max: 12, alterni: true }, 4, (nomi, ids, mio, stanza) => turniTel(cfg, nomi, ids, mio, stanza));
      else match(cfg);
    };
  });
};

const match = cfg => {
  const deck = T.deck('proibita', T.data.proibita), score = [0, 0];
  let team = 0, prev = [0, 0];
  const board = () => `<div class="score"><span class="${team === 0 ? 'on' : ''}">Squadra 1 <b>${T.odo(score[0], prev[0])}</b></span><span class="${team === 1 ? 'on' : ''}">Squadra 2 <b>${T.odo(score[1], prev[1])}</b></span></div>`;

  const turn = () => T.view(T.screen(g.name, board() + `<div class="who"><p class="lead">Tocca alla</p><p class="n">Squadra ${team + 1}</p><p>Chi spiega prende il telefono. Gli avversari controllano le parole vietate.</p></div>`,
    `<button class="btn big" id="go">Via!</button>`), el => { el.querySelector('#go').onclick = play; });

  const play = () => {
    T.inCorso = true;   // anche il primo turno: indietro lo mette in pausa
    prev = score.slice();
    let left = cfg.t, card = deck.next(), id = null, got = 0, loro = 0, passi = PASSI;
    const draw = () => `<div class="tab" style="--c:var(--orange)"><p class="tw">${T.esc(card[0])}</p><ul>${card[1].map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></div>`;
    T.view(T.screen(g.name, `<div class="timer" id="tm">${left}</div><p class="got">A voi <b id="got">0</b> · a loro <b id="loro">0</b></p><div id="card" class="spot">${draw()}</div>`,
      `<div class="actions three" style="padding:0">${passo(PASSI)}<button class="btn" id="vi" style="background:var(--red);color:#fff">Vietata!</button><button class="btn" id="ok">Indovinata</button></div>`, false), el => {
      const box = el.querySelector('#card'), tm = el.querySelector('#tm');
      // il punto è di chi spiega o, se scappa una vietata, degli avversari; il passo non dà punti
      const next = (presa, vietata) => {
        if (presa) { score[team]++; got++; } else if (vietata) { score[1 - team]++; loro++; } else ripassa(el, --passi);
        T.tone(presa ? 880 : vietata ? 160 : 330, .12, vietata ? 'sawtooth' : 'sine', .15);
        if (vietata) T.buzz([80, 40, 80]);
        card = deck.next(); box.innerHTML = draw();
        T.mark(box, presa);
        el.querySelector('#got').textContent = got; el.querySelector('#loro').textContent = loro;
      };
      el.querySelector('#ok').onclick = () => next(true);
      el.querySelector('#vi').onclick = () => next(false, true);
      el.querySelector('#pa').onclick = () => passi && next(false);
      id = setInterval(() => {
        left--; tm.textContent = left;
        if (left <= 5 && left > 0) T.tone(900, .05, 'square', .1);
        if (left <= 0) { clearInterval(id); id = null; done(got, loro); }
      }, 1000);
      return () => clearInterval(id);
    });
  };

  const done = (got, loro) => {
    T.tone(300, .5, 'sawtooth', .15); T.buzz([300, 100, 300]);
    // nello stesso turno possono arrivarci tutte e due: vince chi ne ha di più, in parità si continua
    const win = Math.max(...score) >= cfg.goal && score[0] !== score[1] ? +(score[1] > score[0]) : -1;
    // partita vinta: indietro la chiude; se no la mette in pausa
    T.inCorso = win < 0;
    if (win >= 0) {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => T.tone(f, .2), i * 140));
      return T.view(T.screen(g.name, board() + `<div class="who"><p class="lead">Ha vinto la</p><p class="n">Squadra ${win + 1}</p></div>`,
        `<button class="btn big" id="again">Nuova partita</button>`), el => { el.querySelector('#again').onclick = () => match(cfg); });
    }
    T.view(T.screen(g.name, board() + `<div class="who"><p class="lead">Tempo scaduto</p><p class="n">+${got} a voi, +${loro} a loro</p><p>Ora tocca alla Squadra ${team === 0 ? 2 : 1}.</p></div>`,
      `<button class="btn big" id="nx">Avanti</button>`), el => { el.querySelector('#nx').onclick = () => { team = 1 - team; turn(); }; });
  };

  turn();
};

// ---- ognuno col suo telefono (0.17.0): chi spiega usa il suo, gli avversari vedono la
// stessa carta sul loro (e fischiano «Vietata!»), i compagni solo il tempo e i punti.
// Squadre a posti alterni, nell'ordine della stanza (chi apre lo cambia toccando due nomi);
// comincia la squadra del primo. Chi apre fa girare i turni e tiene i punti. Le carte le pesca chi spiega, dal suo mazzo. Del
// turno k, in a/p<partita>_<k>_… (T.rete.pezzo): s com'è il turno (la carta, i punti,
// l'ora, la fine: lo scrive chi spiega), f l'ultimo fischio degli avversari.
// prima: lo stato salvato (T.rete.ricorda), se chi apre ha ricaricato la pagina
const turniTel = (cfg, nomi, ids, mio, stanza, prima) => {
  const corto = x => [...x].slice(0, 14).join('');
  const r = prima ? prima.r : Date.now(), m = nomi.map(corto), score = prima ? prima.score : [0, 0], giro = prima ? prima.giro : [0, 0];
  let k = prima ? prima.k + 1 : 0, team = prima ? prima.team : 0;
  T.inCorso = true;
  const manda = () => {
    // chi è arrivato adesso va in fondo (nell'altra squadra rispetto all'ultimo), chi è uscito non spiega
    T.rete.arrivi(ids).forEach(([id, x]) => { ids.push(id); nomi.push(x); m.push(corto(x)); });
    T.rete.ricorda(g, { cfg, nomi, ids, mio, stanza, r, k, team, score, giro });
    const tutti = m.map((_, i) => i).filter(i => i % 2 === team), qui = tutti.filter(i => !T.rete.via(ids[i])), membri = qui.length ? qui : tutti, e = membri[giro[team] % membri.length];
    const busta = j => ({ r, k, j, m, s: score, t: cfg.t, w: cfg.goal, e });
    T.rete.tavolo(g, ids, busta);
    g.tavolo(busta(mio), stanza, { avanti });
  };
  // x: com'è finito il turno kk (null: saltato); lo stesso turno non si conta due volte
  const avanti = (x, kk, nuova) => {
    if (kk !== k) return;
    if (x) { score[team] += x.a; score[1 - team] += x.b; }
    if (nuova) score[0] = score[1] = 0;
    giro[team]++; team = 1 - team; k++;
    manda();
  };
  manda();
};
// d arriva da fuori: r la partita, k il turno, j il mio posto, m i nomi, s i punti, t i
// secondi, w a quanto si vince, e chi spiega (numeri forzati, testi solo con T.esc)
g.tavolo = (d, stanza, capo) => {
  const nomi = Array.isArray(d.m) ? d.m : [], n = Math.max(2, Math.min(12, nomi.length)), j = Math.abs(d.j | 0) % n, e = Math.abs(d.e | 0) % n;
  const r = +d.r || 0, k = Math.abs(d.k | 0), sec = [45, 60, 90].includes(d.t) ? d.t : 60, goal = [10, 20, 30].includes(d.w) ? d.w : 20;
  const m = Array.from({ length: n }, (_, q) => String(nomi[q] || 'Giocatore ' + (q + 1)).slice(0, 14));
  const s = [0, 1].map(q => Math.max(0, Math.min(999, (Array.isArray(d.s) && +d.s[q]) || 0)));
  const t = e % 2, ruolo = j === e ? 'spiega' : j % 2 === t ? 'indovina' : 'controlla', pre = `p${r.toString(36)}_${k}_`;
  const num = (x, max) => Math.max(0, Math.min(max, Math.round(+x) || 0)), parola = x => String(x || '').slice(0, 40);
  // com'è il turno, da fuori: numeri forzati, la carta solo testo
  const leggi = x => {
    let o = {}; try { o = JSON.parse(x) || {}; } catch (err) {}
    const c = Array.isArray(o.c) ? o.c : [];
    return { i: num(o.i, 999), a: num(o.a, 99), b: num(o.b, 99), p: num(o.p, PASSI), ts: +o.ts || Date.now(), fine: !!o.fine, c: [parola(c[0]), (Array.isArray(c[1]) ? c[1] : []).slice(0, 5).map(parola)] };
  };
  const carta = c => `<div class="tab" style="--c:var(--orange)"><p class="tw">${T.esc(c[0])}</p><ul>${c[1].map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></div>`;
  const squadre = `<ul class="res">${[0, 1].map(q => `<li class="${q === t ? 'y' : ''}">Squadra ${q + 1}: ${m.filter((_, i) => i % 2 === q).map(x => T.esc(x)).join(', ')}</li>`).join('')}</ul>`;
  const board = x => `<div class="score">${[0, 1].map(q => `<span class="${q === t ? 'on' : ''}">Squadra ${q + 1} <b>${x[q]}</b></span>`).join('')}</div>`;
  // il segno di questo turno nella pagina: cambiando schermata fuori dal turno si smette di ascoltare
  const id = pre + j, segno = `<i hidden data-turno="${id}"></i>`;
  let stop = () => {}, st = null, fischia = null;
  const resta = () => () => setTimeout(() => { if (!document.querySelector(`[data-turno="${id}"]`)) stop(); });
  const resto = () => Math.max(0, Math.min(sec, Math.round(sec - (Date.now() - st.ts) / 1000)));
  // il tasto per saltare chi non risponde, solo per chi apre
  const salta = nascosto => capo && ruolo !== 'spiega' ? `<button class="btn alt" id="salta"${nascosto ? ' hidden' : ''}>Salta questo turno</button>` : '';
  const legaSalta = el => { const b = el.querySelector('#salta'); if (b) b.onclick = () => capo.avanti(null, k); };
  const scrivi = (n = 0) => T.rete.pezzo(stanza, pre + 's', r, JSON.stringify(st)).catch(() => { if (st.fine && n < 5) setTimeout(() => scrivi(n + 1), 2000); });

  const fineTurno = () => {
    const x = s.slice(); x[t] += st.a; x[1 - t] += st.b;
    // nello stesso turno possono arrivarci tutte e due: vince chi ne ha di più, in parità si continua
    const win = Math.max(...x) >= goal && x[0] !== x[1] ? +(x[1] > x[0]) : -1;
    T.tone(300, .5, 'sawtooth', .15); T.buzz([300, 100, 300]);
    if (win >= 0) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => T.tone(f, .2), 600 + i * 140));
    T.view(T.screen(g.name, segno + board(x) + `<div class="who">${win >= 0 ? `<p class="lead">Ha vinto la</p><p class="n">Squadra ${win + 1}</p>`
      : `<p class="lead">Tempo scaduto</p><p class="n">+${st.a} alla Squadra ${t + 1}</p><p>+${st.b} alla Squadra ${2 - t}. Ora tocca alla Squadra ${2 - t}.</p>`}</div>`,
    capo ? `<button class="btn big" id="ok">${win >= 0 ? 'Nuova partita' : 'Avanti'}</button>` : '<p class="tocca">Il prossimo turno lo fa partire chi ha aperto la stanza</p>'), el => {
      if (capo) el.querySelector('#ok').onclick = () => capo.avanti(st, k, win >= 0);
      return resta();
    });
  };

  // ---- chi spiega: «Via!», poi la carta e i tre tasti, come col telefono solo
  const deck = ruolo === 'spiega' ? T.deck('proibita', T.data.proibita) : null;
  const pronto = () => T.view(T.screen(g.name, segno + board(s) + `<div class="who"><p class="lead">Tocca a te</p><p class="n">Spieghi tu</p><p>Gli avversari vedono la carta sul loro telefono.</p></div>${squadre}`,
    '<button class="btn big" id="go">Via!</button>'), el => {
    el.querySelector('#go').onclick = () => { st = { i: 0, a: 0, b: 0, p: 0, ts: Date.now(), fine: false, c: deck.next() }; scrivi(); spiega(); };
    return resta();
  });
  const spiega = () => T.view(T.screen(g.name, segno + `<div class="timer" id="tm">${resto()}</div><p class="got">A voi <b id="got">${st.a}</b> · a loro <b id="loro">${st.b}</b></p><div id="card" class="spot">${carta(st.c)}</div>`,
    `<div class="actions three" style="padding:0">${passo(PASSI - st.p)}<button class="btn" id="vi" style="background:var(--red);color:#fff">Vietata!</button><button class="btn" id="ok">Indovinata</button></div>`, false), el => {
    const box = el.querySelector('#card'), tm = el.querySelector('#tm');
    // il punto è di chi spiega o, se scappa una vietata, degli avversari; il passo non dà punti
    const next = (presa, vietata) => {
      if (st.fine) return;
      if (presa) st.a++; else if (vietata) st.b++; else ripassa(el, PASSI - ++st.p);
      st.i++; st.c = deck.next(); scrivi();
      T.tone(presa ? 880 : vietata ? 160 : 330, .12, vietata ? 'sawtooth' : 'sine', .15);
      if (vietata) T.buzz([80, 40, 80]);
      box.innerHTML = carta(st.c); T.mark(box, presa);
      el.querySelector('#got').textContent = st.a; el.querySelector('#loro').textContent = st.b;
    };
    fischia = () => next(false, true);
    el.querySelector('#ok').onclick = () => next(true);
    el.querySelector('#vi').onclick = () => next(false, true);
    el.querySelector('#pa').onclick = () => st.p < PASSI && next(false);
    const tic = setInterval(() => {
      const x = resto(); tm.textContent = x;
      if (x <= 5 && x > 0) T.tone(900, .05, 'square', .1);
      if (x <= 0) { clearInterval(tic); st.fine = true; scrivi(); fineTurno(); }
    }, 1000);
    const via = resta();
    return () => { clearInterval(tic); fischia = null; via(); };
  });

  // ---- gli altri: aspettano il via; gli avversari vedono la carta e fischiano, i compagni indovinano
  const aspetta = () => T.view(T.screen(g.name, segno + board(s) + `<div class="who"><p class="lead">Spiega</p><p class="n">${T.esc(m[e])}</p><p>${ruolo === 'controlla' ? 'La carta arriva qui: controllate le parole vietate.' : 'Indovinate ad alta voce!'}</p></div>${squadre}`, salta()),
    el => { legaSalta(el); return resta(); });
  // «Salta» compare solo se la fine non arriva: accanto a «Vietata!» si toccherebbe per sbaglio
  const guarda = () => T.view(T.screen(g.name, segno + `<div class="timer" id="tm">${resto()}</div><p class="got">${ruolo === 'controlla' ? `A loro <b id="got">${st.a}</b> · a voi <b id="loro">${st.b}</b>` : `A voi <b id="got">${st.a}</b> · a loro <b id="loro">${st.b}</b>`}</p>
    ${ruolo === 'controlla' ? `<div id="card" class="spot">${carta(st.c)}</div>` : `<div class="who"><p class="lead">Spiega</p><p class="n">${T.esc(m[e])}</p><p>Indovinate ad alta voce!</p></div>`}`,
  (ruolo === 'controlla' ? '<button class="btn big" id="vi" style="background:var(--red);color:#fff">Vietata!</button>' : '') + salta(true), false), el => {
    legaSalta(el);
    const vi = el.querySelector('#vi');
    if (vi) vi.onclick = () => { T.buzz(40); T.rete.pezzo(stanza, pre + 'f', r, `${st.i}:${Math.random().toString(36).slice(2, 8)}`).catch(() => T.avviso('Niente internet: il fischio non arriva')); };
    const tm = el.querySelector('#tm'), sb = el.querySelector('#salta');
    const tic = setInterval(() => { tm.textContent = resto(); if (sb && Date.now() - st.ts > (sec + 8) * 1000) sb.hidden = false; }, 1000), via = resta();
    return () => { clearInterval(tic); via(); };
  });
  const aggiorna = prima => {
    const box = document.getElementById('card');
    if (box && st.i !== prima.i) { box.innerHTML = carta(st.c); T.mark(box, st.a > prima.a); }
    const a = document.getElementById('got'), b = document.getElementById('loro');
    if (a) a.textContent = st.a;
    if (b) b.textContent = st.b;
  };

  let primo = true, ultimoF = '';
  stop = T.rete.pezzi(stanza, pre, v => {
    const x = T.rete.intero(v, pre + 's_', r), f = T.rete.intero(v, pre + 'f_', r) || '';
    if (ruolo === 'spiega') {
      // al primo arrivo si riprende da dov'era (chi rientra); poi contano solo i fischi nuovi
      if (primo) { primo = false; ultimoF = f; if (x == null) return pronto(); st = leggi(x); return st.fine ? fineTurno() : spiega(); }
      if (f !== ultimoF) { ultimoF = f; if (st && +f.split(':')[0] === st.i && fischia) fischia(); }
      return;
    }
    if (primo && x == null) { primo = false; return aspetta(); }
    primo = false;
    if (x == null) return;
    const prima = st;
    st = leggi(x);
    if (st.c[0]) T.vista(String(st.c[0]));   // avversari e compagni: non gli torna quando spiegano loro
    if (st.fine) { if (!prima || !prima.fine) fineTurno(); return; }
    if (!prima) guarda(); else aggiorna(prima);
  });
  // finché non arriva niente dal database
  T.view(T.screen(g.name, segno + '<div class="who"><p class="lead">Un attimo…</p></div>'), resta);
};

g.entra = true;
g.riprendi = x => turniTel(x.cfg, x.nomi, x.ids, x.mio, x.stanza, x);
g.via = (d, ...a) => turniTel(d.cfg, ...a);
T.add(g);
}
