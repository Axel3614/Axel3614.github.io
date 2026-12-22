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
const LETTERE = 'ABC';

const g = {
  id: 'quiz', min: 4, max: 30, squadre: true, telefoni: true, name: 'Rubaquiz', color: 'coral', meta: 'Da 4 · quiz a squadre, chi sbaglia si fa rubare',
  icon: T.icon('<path d="M50 6 61 36h32L67 55l10 31-27-19-27 19 10-31L7 36h32z"/>'),
  rules: '<ol><li>Due o più squadre. A turno, una squadra risponde a una <b>domanda</b> con tre risposte.</li><li>Giusta? <b>2 punti</b>.</li><li>Sbagliata o tempo finito? La squadra dopo può <b>rubare</b>: sceglie tra quelle rimaste e prende <b>1 punto</b>.</li><li>Vince chi arriva per primo al traguardo.</li></ol><p><b>Ognuno col suo telefono</b>: la domanda arriva a tutti, risponde dal suo telefono chi è della squadra di turno. Vale la prima risposta che arriva.</p>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ sq: 2, cat: 'Tutte', fino: 10, t: 30 }, T.get('quiz', {}));
  const keys = Object.keys(T.data.quiz);
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(c.tel, '', 'Ognuno risponde dal suo, come nei quiz in TV')}<div class="senza-tel">${T.nomiRiga(4)}</div>
    <div class="blk"><span>Squadre</span>${T.seg('sq', [[2, '2'], [3, '3'], [4, '4']], c.sq)}</div>
    <div class="blk"><span>Domande</span>${T.seg('cat', [['Tutte', 'Tutte'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <div class="blk"><span>Punti per vincere</span>${T.seg('fino', [[10, '10'], [15, '15'], [20, '20']], c.fino)}</div>
    <div class="blk"><span>Secondi per rispondere</span>${T.seg('secondi', [[20, '20'], [30, '30'], [0, 'Senza tempo']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { sq: +(T.segv('sq') || 2), cat: T.segv('cat') || 'Tutte', fino: +(T.segv('fino') || 10), t: +(T.segv('secondi') || 0), tel: T.on('tel') };
      T.set('quiz', cfg);
      // con più telefoni al massimo 12: i nomi di tutti stanno nella busta di ognuno
      if (cfg.tel) T.rete.apri({ ...g, max: 12 }, 4, (nomi, ids, mio, stanza) => turniTel(cfg, nomi, ids, mio, stanza));
      else squadre(cfg);
    };
  });
};

// le squadre; con le chiavi (ch[squadra][posto]) i nomi si toccano per scambiarli (T.scambia)
const elenco = (membri, ch) => `<div class="teams">${membri.map((l, j) => `<div class="team" style="--c:var(--${SQ[j].c});--i:${j}"><h3>${SQ[j].nome}</h3><ul>${l.map((x, k) => `<li style="--j:${k}">${ch ? T.scambia.nome(ch[j][k], T.esc(x)) : T.esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
const tabella = (sq, punti, attiva) => `<div class="tabq">${sq.map((s, j) => `<span class="${j === attiva ? 'on' : ''}" style="--c:var(--${s.c})"><small>${s.nome}</small><b>${punti[j]}</b></span>`).join('')}</div>`;
// le domande della categoria scelta, senza ripetizioni anche tra serate
const domande = cfg => {
  const una = cfg.cat !== 'Tutte' && T.data.quiz[cfg.cat];
  const voci = una ? T.data.quiz[cfg.cat].map(d => [cfg.cat, d]) : Object.entries(T.data.quiz).flatMap(([k, l]) => l.map(d => [k, d]));
  return T.deck('quiz:' + (una ? cfg.cat : 'Tutte'), voci);
};

// con abbastanza nomi le squadre si fanno a caso: si rimescolano, o si toccano due nomi per
// scambiarli (membri: le squadre di prima, dopo uno scambio)
const squadre = (cfg, membri) => {
  const p = T.players(), fermo = !!membri;
  if (p.length < cfg.sq * 2) return partita(cfg, null);
  if (!membri) { membri = SQ.slice(0, cfg.sq).map(() => []); T.shuffle(p).forEach((x, k) => membri[k % cfg.sq].push(x)); }
  T.view(T.screen(g.name, `<p class="fase giorno">Le squadre</p>${elenco(membri, membri.map((l, q) => l.map((_, k) => q + '-' + k)))}<p class="nota">Tocca due nomi per scambiarli</p>`,
    `<button class="btn big" id="via">Via con le domande</button><button class="btn alt" id="mix">Rimescola</button>`), el => {
    if (fermo) el.querySelector('.teams').classList.add('fermo');
    el.querySelector('#via').onclick = () => partita(cfg, membri);
    el.querySelector('#mix').onclick = () => squadre(cfg);
    T.scambia(el.querySelector('.teams'), (a, b) => {
      const [qa, ka] = a.split('-').map(Number), [qb, kb] = b.split('-').map(Number);
      [membri[qa][ka], membri[qb][kb]] = [membri[qb][kb], membri[qa][ka]];
      squadre(cfg, membri);
    });
  });
};

// il tempo per rispondere: rosso negli ultimi 5 secondi, poi fine()
const conto = (sec, tm, fine) => {
  let s = sec;
  tm.textContent = s; tm.classList.remove('poco');
  const id = setInterval(() => {
    s--; tm.textContent = Math.max(0, s);
    if (s <= 5) { tm.classList.add('poco'); if (s > 0) T.tone(900, .05, 'square', .1); }
    if (s <= 0) { clearInterval(id); fine(); }
  }, 1000);
  return () => clearInterval(id);
};

const partita = (cfg, membri) => {
  const sq = SQ.slice(0, cfg.sq), punti = sq.map(() => 0), mazzo = domande(cfg);
  let turno = T.rnd(sq.length);
  T.inCorso = true;
  const tabellone = attiva => tabella(sq, punti, attiva);

  const domanda = () => {
    const [cat, [testo, ...risposte]] = mazzo.next();
    const chi = turno % sq.length, ladro = (turno + 1) % sq.length;
    let fase = 'prima', ferma = () => {};
    T.view(T.screen(g.name, `${tabellone(chi)}
      <div class="qhead"><span class="qchi" id="qchi" style="--c:var(--${sq[chi].c})">Rispondono ${sq[chi].i} ${sq[chi].nome}</span>${cfg.t ? `<span class="tempo num" id="tm">${cfg.t}</span>` : ''}</div>
      <div class="domanda"><small>${T.esc(cat)}</small><p>${T.esc(testo)}</p></div>
      <div class="risposte">${T.shuffle([0, 1, 2]).map((r, k) => `<button data-r="${r}"><i>${LETTERE[k]}</i><span>${T.esc(risposte[r])}</span></button>`).join('')}</div>
      <p class="qesito" id="qe" aria-live="polite"></p>`,
    `<button class="btn big" id="ok" hidden></button>`), el => {
      el.querySelector('.stage').classList.add('alto');
      const bott = [...el.querySelectorAll('.risposte button')], qchi = el.querySelector('#qchi'), qe = el.querySelector('#qe'), ok = el.querySelector('#ok'), tm = el.querySelector('#tm');
      const giusta = bott.find(b => b.dataset.r === '0');
      const via = () => { if (tm) ferma = conto(fase === 'prima' ? cfg.t : Math.max(10, Math.round(cfg.t / 2)), tm, scaduto); };
      // fine della domanda: tutto bloccato, la giusta in giallo, il tasto per andare avanti
      const chiudi = (testoEsito, chiPrende) => {
        ferma(); fase = 'fine';
        bott.forEach(b => { b.disabled = true; });
        giusta.classList.add('giusta');
        qe.innerHTML = testoEsito;
        if (chiPrende != null) { const t = el.querySelectorAll('.tabq b')[chiPrende]; t.innerHTML = T.odo(punti[chiPrende], +t.textContent); T.roll(t); }
        const vinta = punti.findIndex(p => p >= cfg.fino);
        const dopo = sq[(turno + 1) % sq.length];
        ok.textContent = vinta >= 0 ? 'Chi ha vinto?' : `Tocca ${dopo.ai} ${dopo.nome}`;
        ok.hidden = false;
        ok.onclick = () => { if (vinta >= 0) return vittoria(vinta); turno++; domanda(); };
      };
      const ruba = perche => {
        fase = 'ruba';
        qchi.style.setProperty('--c', `var(--${sq[ladro].c})`);
        qchi.textContent = `Rubano ${sq[ladro].i} ${sq[ladro].nome}!`;
        el.querySelectorAll('.tabq span').forEach((x, j) => x.classList.toggle('on', j === ladro));
        qchi.style.animation = 'none'; void qchi.offsetWidth; qchi.style.animation = '';
        qe.innerHTML = perche;
        via();
      };
      const scaduto = () => {
        T.tone(220, .3, 'square', .12); T.buzz([60, 40, 60]);
        if (fase === 'prima') ruba('Tempo scaduto!');
        else if (fase === 'ruba') chiudi('Tempo scaduto: <b>nessun punto</b>');
      };
      bott.forEach(b => b.onclick = () => {
        if (fase === 'fine') return;
        const bene = b.dataset.r === '0';
        T.mark(b.parentNode, bene);
        if (bene) {
          [523, 659, 784].forEach((f, k) => setTimeout(() => T.tone(f, .14), k * 100)); T.buzz(60);
          if (fase === 'prima') { punti[chi] += 2; chiudi(`Giusta! <b>+2 ${sq[chi].ai} ${sq[chi].nome}</b>`, chi); }
          else { punti[ladro] += 1; chiudi(`Rubata! <b>+1 ${sq[ladro].ai} ${sq[ladro].nome}</b>`, ladro); }
          return;
        }
        T.tone(160, .35, 'sawtooth', .12); T.buzz([80, 50, 80]);
        b.classList.add('sbagliata'); b.disabled = true;
        ferma();
        if (fase === 'prima') ruba('Sbagliata!'); else chiudi('Sbagliata anche questa: <b>nessun punto</b>');
      });
      via();
      return () => ferma();
    });
  };

  const vittoria = j => {
    T.inCorso = null;
    [523, 659, 784, 1046, 1318].forEach((f, k) => setTimeout(() => T.tone(f, .16), k * 120)); T.buzz([80, 60, 160]);
    T.view(T.screen(g.name, `<div class="who" style="--c:var(--${sq[j].c})"><p class="lead">Vincono</p><p class="n vince">${sq[j].i} ${sq[j].nome}!</p>
      ${membri ? `<p>${membri[j].map(T.esc).join(', ')}</p>` : ''}</div>${tabellone(j)}`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => partita(cfg, membri);
      el.querySelector('#set').onclick = g.start;
    });
  };

  domanda();
};

// ---- ognuno col suo telefono (0.17.0): la domanda arriva su tutti i telefoni, rispondono
// quelli della squadra di turno (poi di chi ruba), come nei quiz in TV. Chi apre fa le
// squadre a caso, fa girare le domande, tiene i punti e decide: vale la prima risposta che
// arriva dalla squadra giusta. Della domanda k, in a/z<partita>_<k>_… (T.rete.pezzo):
// t<posto> la risposta di ognuno, v com'è la domanda (la fase, l'ora, le sbagliate, chi
// prende i punti), scritto solo da chi apre.
// prima: lo stato salvato (T.rete.ricorda), se chi apre ha ricaricato la pagina
const turniTel = (cfg, nomi, ids, mio, stanza, prima) => {
  const corto = x => [...x].slice(0, 14).join('');
  const r = prima ? prima.r : Date.now(), m = nomi.map(corto), n = cfg.sq, punti = prima ? prima.punti : Array(n).fill(0), mazzo = domande(cfg);
  let k = prima ? prima.k : 0, s = prima ? prima.s : [], turno = prima ? prima.turno : T.rnd(n);
  // chi è arrivato adesso va nella squadra con meno gente
  const nuovi = () => T.rete.arrivi(ids).forEach(([id, x]) => {
    ids.push(id); nomi.push(x); m.push(corto(x));
    const quanti = Array.from({ length: n }, (_, q) => s.filter(y => y === q).length);
    s.push(quanti.indexOf(Math.min(...quanti)));
  });
  T.inCorso = true;
  // a ognuno la sua busta; la risposta giusta (x) solo a chi apre
  const manda = (d, x) => {
    k++;
    T.rete.ricorda(g, { cfg, nomi, ids, mio, stanza, r, k, s, punti, turno });
    const busta = j => ({ r, k, j, m, s, n, p: punti, f: cfg.fino, t: cfg.t, ...d });
    T.rete.tavolo(g, ids, busta);
    g.tavolo({ ...busta(mio), x }, stanza, capo);
  };
  const mescola = () => { nuovi(); s = []; T.shuffle(m.map((_, i) => i)).forEach((i, q) => { s[i] = q % n; }); manda({ o: 'sq' }); };
  const domanda = () => {
    nuovi();
    const [cat, [testo, ...risposte]] = mazzo.next(), ordine = T.shuffle([0, 1, 2]);
    manda({ o: 'q', c: turno % n, q: [cat, testo, ...ordine.map(i => risposte[i])] }, ordine.indexOf(0));
  };
  const capo = {
    mescola, domanda,
    // due nomi toccati da chi apre si scambiano la squadra: le squadre nuove a tutti
    scambia: (a, b) => { [s[a], s[b]] = [s[b], s[a]]; manda({ o: 'sq', e: 1 }); },
    // com'è finita la domanda kk (lo stesso tocco non conta due volte): i punti, poi la prossima o chi ha vinto
    avanti: (kk, v) => {
      if (kk !== k) return;
      if (v.c >= 0) punti[v.c] += v.pt;
      const w = punti.findIndex(x => x >= cfg.fino);
      if (w >= 0) return manda({ o: 'v', w });
      turno++; domanda();
    },
    nuova: () => { punti.fill(0); turno = T.rnd(n); domanda(); }
  };
  if (s.length) domanda(); else mescola();
};
// d arriva da fuori: r la partita, k la busta, j il mio posto, m i nomi, s la squadra di
// ognuno, n quante squadre, p i punti, f a quanto si vince, t i secondi; o cosa mostrare:
// 'sq' le squadre, 'q' la domanda (c chi risponde; q categoria, testo, tre risposte), 'v'
// chi ha vinto (w). Solo chi apre ha x (la giusta) e capo. Numeri forzati, testi con T.esc
g.tavolo = (d, stanza, capo) => {
  const n = [2, 3, 4].includes(d.n) ? d.n : 2, sq = SQ.slice(0, n), r = +d.r || 0, k = Math.abs(d.k | 0);
  const m = (Array.isArray(d.m) ? d.m : []).slice(0, 12).map((x, i) => String(x || 'Giocatore ' + (i + 1)).slice(0, 14));
  const s = m.map((_, i) => Math.abs((Array.isArray(d.s) && d.s[i]) | 0) % n), j = Math.abs(d.j | 0) % Math.max(1, m.length), mia = s[j] || 0;
  const p = sq.map((_, q) => Math.max(0, Math.min(999, (Array.isArray(d.p) && +d.p[q]) || 0)));
  const fino = [10, 15, 20].includes(d.f) ? d.f : 10, sec = [20, 30].includes(d.t) ? d.t : 0;
  const membri = sq.map((_, q) => m.filter((_, i) => s[i] === q)), sei = `Sei ${sq[mia].i === 'gli' ? 'degli' : 'dei'} ${sq[mia].nome}`;
  const aspetta = cosa => `<p class="tocca">${cosa} lo fa partire chi ha aperto la stanza</p>`;

  if (d.o === 'sq') return T.view(T.screen(g.name, `<p class="fase giorno">Le squadre</p>${elenco(membri, capo && sq.map((_, q) => m.map((_, i) => i).filter(i => s[i] === q)))}<p class="nota">${sei}</p>${capo ? '<p class="nota">Tocca due nomi per scambiarli</p>' : ''}`,
    capo ? '<button class="btn big" id="via">Via con le domande</button><button class="btn alt" id="mix">Rimescola</button>' : aspetta('Il via')), el => {
    if (d.e) el.querySelector('.teams').classList.add('fermo');   // dopo uno scambio niente entrata
    if (capo) { el.querySelector('#via').onclick = capo.domanda; el.querySelector('#mix').onclick = capo.mescola; T.scambia(el.querySelector('.teams'), (a, b) => capo.scambia(+a, +b)); }
  });
  if (d.o === 'v') {
    const w = Math.abs(d.w | 0) % n;
    [523, 659, 784, 1046, 1318].forEach((f, q) => setTimeout(() => T.tone(f, .16), q * 120)); T.buzz([80, 60, 160]);
    return T.view(T.screen(g.name, `<div class="who" style="--c:var(--${sq[w].c})"><p class="lead">Vincono</p><p class="n vince">${sq[w].i} ${sq[w].nome}!</p><p>${membri[w].map(x => T.esc(x)).join(', ')}</p></div>${tabella(sq, p, w)}`,
      capo ? '<button class="btn big" id="again">Nuova partita</button>' : aspetta('La nuova partita')), el => {
      if (capo) el.querySelector('#again').onclick = capo.nuova;
    });
  }

  // ---- la domanda: rispondono solo i telefoni della squadra di turno
  const q = (Array.isArray(d.q) ? d.q : []).slice(0, 5).map(x => String(x || '').slice(0, 200)), chi = Math.abs(d.c | 0) % n, ladro = (chi + 1) % n;
  const giusta = capo ? Math.abs(d.x | 0) % 3 : -1, pre = `z${r.toString(36)}_${k}_`, id = pre + j, durata = f => f ? Math.max(10, Math.round(sec / 2)) : sec;
  // com'è la domanda, da fuori: f la fase (0 rispondono, 1 rubano, 2 finita), ts l'ora della fase, e le sbagliate,
  // y perché si ruba o non prende nessuno (s sbagliata, t tempo), g la giusta, c chi prende pt punti
  const leggi = x => {
    let o = {}; try { o = JSON.parse(x) || {}; } catch (err) {}
    return { f: [0, 1, 2].includes(o.f) ? o.f : 0, ts: +o.ts || Date.now(), e: (Array.isArray(o.e) ? o.e : []).filter(a => [0, 1, 2].includes(a)), y: o.y === 't' ? 't' : 's', g: [0, 1, 2].includes(o.g) ? o.g : 0, c: Number.isInteger(o.c) && o.c >= 0 && o.c < n ? o.c : -1, pt: [1, 2].includes(o.pt) ? o.pt : 0 };
  };
  let v = { f: 0, ts: Date.now(), e: [] }, scelta = -1, sceltaF = -1, stop = () => {}, fermaT = () => {};
  T.view(T.screen(g.name, `<i hidden data-turno="${id}"></i>${tabella(sq, p, chi)}
    <div class="qhead"><span class="qchi" id="qchi" style="--c:var(--${sq[chi].c})">Rispondono ${sq[chi].i} ${sq[chi].nome}</span>${sec ? `<span class="tempo num" id="tm">${sec}</span>` : ''}</div>
    <div class="domanda"><small>${T.esc(q[0])}</small><p>${T.esc(q[1])}</p></div>
    <div class="risposte">${[0, 1, 2].map(x => `<button data-r="${x}" disabled><i>${LETTERE[x]}</i><span>${T.esc(q[2 + x])}</span></button>`).join('')}</div>
    <p class="qesito" id="qe" aria-live="polite"></p>`,
  capo ? '<button class="btn big" id="ok" hidden></button>' : '<p class="tocca" id="ok" hidden>Il prossimo turno lo fa partire chi ha aperto la stanza</p>'), el => {
    el.querySelector('.stage').classList.add('alto');
    const bott = [...el.querySelectorAll('.risposte button')], qchi = el.querySelector('#qchi'), qe = el.querySelector('#qe'), ok = el.querySelector('#ok'), tm = el.querySelector('#tm');
    let vista = '';
    const mostra = () => {
      const att = v.f === 1 ? ladro : chi, tocca = mia === att && v.f < 2 && sceltaF !== v.f;
      bott.forEach((b, x) => { b.disabled = !tocca || v.e.includes(x); b.classList.toggle('sbagliata', v.e.includes(x)); b.classList.toggle('scelta', x === scelta && sceltaF === v.f && v.f < 2); });
      el.querySelectorAll('.tabq span').forEach((x, q) => x.classList.toggle('on', q === att));
      // il resto una volta sola per fase (e quando arriva l'ora vera di chi apre)
      if (vista === v.f + ':' + v.ts) return;
      const prima = vista; vista = v.f + ':' + v.ts;
      fermaT();
      if (v.f === 0) qe.textContent = mia === chi ? 'Tocca a voi!' : sei;
      if (v.f === 1 && !prima.startsWith('1:')) {
        qchi.style.setProperty('--c', `var(--${sq[ladro].c})`);
        qchi.textContent = `Rubano ${sq[ladro].i} ${sq[ladro].nome}!`;
        qchi.style.animation = 'none'; void qchi.offsetWidth; qchi.style.animation = '';
        qe.textContent = (v.y === 't' ? 'Tempo scaduto!' : 'Sbagliata!') + (mia === ladro ? ' Tocca a voi!' : '');
        if (v.y === 't') { T.tone(220, .3, 'square', .12); T.buzz([60, 40, 60]); } else { T.tone(160, .35, 'sawtooth', .12); T.buzz([80, 50, 80]); T.mark(el.querySelector('.risposte'), false); }
      }
      if (v.f < 2) { if (tm) fermaT = conto(Math.max(1, Math.min(durata(v.f), Math.round(durata(v.f) - (Date.now() - v.ts) / 1000))), tm, () => { if (capo) decidi(-1); }); return; }
      // finita: la giusta in giallo, i punti, il tasto per andare avanti
      bott[v.g].classList.add('giusta');
      T.mark(el.querySelector('.risposte'), v.pt > 0);
      if (v.pt) { [523, 659, 784].forEach((f, q) => setTimeout(() => T.tone(f, .14), q * 100)); T.buzz(60); } else { T.tone(160, .35, 'sawtooth', .12); T.buzz([80, 50, 80]); }
      qe.innerHTML = v.pt ? `${v.pt === 2 ? 'Giusta!' : 'Rubata!'} <b>+${v.pt} ${sq[v.c].ai} ${sq[v.c].nome}</b>` : `${v.y === 't' ? 'Tempo scaduto' : 'Sbagliata anche questa'}: <b>nessun punto</b>`;
      if (v.c >= 0) { const t = el.querySelectorAll('.tabq b')[v.c]; t.innerHTML = T.odo(p[v.c] + v.pt, p[v.c]); T.roll(t); }
      const dopo = sq[(chi + 1) % n];
      if (capo) { ok.textContent = v.c >= 0 && p[v.c] + v.pt >= fino ? 'Chi ha vinto?' : `Tocca ${dopo.ai} ${dopo.nome}`; ok.onclick = () => capo.avanti(k, v); }
      ok.hidden = false;
    };
    // chi apre decide e lo scrive per tutti; x: la risposta arrivata (-1: tempo scaduto)
    const scrivi = (t = 0) => T.rete.pezzo(stanza, pre + 'v', r, JSON.stringify(v)).catch(() => t < 5 ? setTimeout(() => scrivi(t + 1), 1500) : T.avviso('Niente internet: gli altri non vedono la risposta'));
    const decidi = x => {
      if (v.f === 2) return;
      const y = x < 0 ? 't' : 's', e = x < 0 ? v.e : [...v.e, x];
      if (x === giusta) v = { ...v, f: 2, g: giusta, c: v.f ? ladro : chi, pt: v.f ? 1 : 2 };
      else if (v.f === 0) v = { ...v, f: 1, ts: Date.now(), y, e };
      else v = { ...v, f: 2, g: giusta, c: -1, pt: 0, y, e };
      scrivi(); mostra();
    };
    bott.forEach((b, x) => b.onclick = () => {
      if (b.disabled) return;
      scelta = x; sceltaF = v.f; T.buzz(30); mostra();
      T.rete.pezzo(stanza, pre + 't' + j, r, `${v.f}${x}`).catch(() => { sceltaF = -1; mostra(); T.avviso('Niente internet: riprova'); });
    });
    const visti = new Set();
    stop = T.rete.pezzi(stanza, pre, dati => {
      // chi rientra: la sua risposta c'è già
      const mio = T.rete.intero(dati, pre + 't' + j + '_', r);
      if (mio && sceltaF < 0) { sceltaF = +mio[0]; scelta = +mio[1]; }
      if (!capo) { const x = T.rete.intero(dati, pre + 'v_', r); if (x != null) v = leggi(x); return mostra(); }
      for (let i = 0; i < m.length; i++) {
        const t = !visti.has(i) && T.rete.intero(dati, pre + 't' + i + '_', r);
        if (!t) continue;
        visti.add(i);
        const f = +t[0], a = +t[1];
        if (f === v.f && v.f < 2 && s[i] === (v.f ? ladro : chi) && [0, 1, 2].includes(a) && !v.e.includes(a)) decidi(a);
      }
      mostra();
    });
    if (capo) scrivi();
    mostra();
    // senza tempo una squadra che non risponde fermerebbe tutti: chi apre può andare avanti
    if (capo && !sec) T.rete.salta(el, '', 'Non rispondono: tempo scaduto', () => { el.querySelector('#salta').disabled = false; decidi(-1); });
    return () => { fermaT(); setTimeout(() => { if (!document.querySelector(`[data-turno="${id}"]`)) stop(); }); };
  });
};

g.entra = true;
g.riprendi = x => turniTel(x.cfg, x.nomi, x.ids, x.mio, x.stanza, x);
g.via = (d, ...a) => turniTel(d.cfg, ...a);
T.add(g);
}
