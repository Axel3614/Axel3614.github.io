{
// Due giochi con la lavagna (disegnare col dito sullo schermo):
// - Scarabocchi: chi ha il telefono disegna la parola segreta, gli altri
//   indovinano ad alta voce. Con i nomi fa i turni e tiene i punti.
// - Telefono senza fili disegnato: il telefono senza fili coi disegni. Una frase, il
//   primo la disegna, il secondo vede solo il disegno e scrive cosa è, il
//   terzo disegna quella scritta... alla fine si guarda tutta la catena.
const COLORI = [['ink', 'Bianco'], ['lemon', 'Giallo'], ['coral', 'Rosso'], ['sky', 'Azzurro'], ['mint', 'Verde'], ['orange', 'Arancione'], ['lilac', 'Viola'], ['sand', 'Sabbia']];
// la matita (media, sottile, grossa) su una lavagna larga 340: cresce con la lavagna, così
// il disegno è uguale su ogni telefono. La gomma è un tratto che cancella, larga il triplo
const SPESSORI = [7, 3, 16], GOMMA = 'gomma';
const largo = t => SPESSORI[t.s || 0] * (t.c === GOMMA ? 3 : 1) / 340;
const MATITE = [[1, 'sottile'], [0, 'media'], [2, 'grossa']];
const matite = () => MATITE.map(([s, n]) => `<button class="ib mat" data-m="${s}" aria-pressed="${s === 0}" aria-label="Matita ${n}"><i style="--m:${[13, 7, 22][s]}px"></i></button>`).join('');

// ---- la lavagna, in comune: lavagnaHtml(barra in alto, attrezzi), poi lavagna(el)
const lavagnaHtml = (su, attrezzi, sotto = '', pari) => `<div class="lav">
    <div class="lav-su">${su}</div>${sotto}
    <div class="tela${pari ? ' pari' : ''}"><canvas id="tela" aria-label="Lavagna: disegna qui col dito"></canvas></div>
    ${attrezzi != null ? attrezzi : `<div class="attrezzi colori">${COLORI.map(([c, n], i) => `<button class="col" style="--c:var(--${c})" data-c="${c}" aria-pressed="${i === 0}" aria-label="${n}"></button>`).join('')}</div>
      <div class="attrezzi">${matite()}
      <button class="ib" id="gomma" aria-pressed="false" aria-label="Gomma"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 19.5 3.8 14.8a1.8 1.8 0 0 1 0-2.6l8.4-8.4a1.8 1.8 0 0 1 2.6 0l5.4 5.4a1.8 1.8 0 0 1 0 2.6l-7.7 7.7zM8.5 8l7.7 7.7M8.5 19.5H20"/></svg></button>
      <button class="ib" id="annulla" aria-label="Annulla l'ultimo segno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
      <button class="ib" id="pulisci" aria-label="Cancella tutto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>`}
  </div>`;

// fa funzionare la lavagna; restituisce foto() (il disegno ritagliato) e ferma().
// opz.turni (Il falsario): si disegna solo nel proprio turno (prossimo(colore); prossimo(null):
// ferma), con l'inchiostro del turno: opz.inchiostro, 1 = la larghezza della lavagna, e ogni
// tocco ne costa un po'. Il dito si stacca quante volte si vuole (l'utente, 2026-12-21: col
// segno unico, per tornare indietro si sprecava inchiostro); finito l'inchiostro la lavagna
// si ferma. rifai() toglie l'ultimo tratto del turno e ridà il suo inchiostro; opz.dopo(finito)
// a ogni tratto, opz.bloccata() se si prova a disegnare a lavagna ferma, opz.resta(x) quanto
// inchiostro resta, da 1 a 0. opz.cambia(): un segno finito, annullato o cancellato
// (Scarabocchi con più telefoni lo manda agli altri). opz.alta: quanto era alta (sulla
// larghezza) la lavagna di chi disegna: se la mia è più bassa il disegno si rimpicciolisce.
const lavagna = (el, opz = {}) => {
  el.querySelector('.stage').classList.add('alto');
  const box = el.querySelector('.tela'), tela = el.querySelector('#tela'), ctx = tela.getContext('2d');
  const stile = getComputedStyle(document.documentElement), tinta = {};
  const tintaDi = c => tinta[c] || (tinta[c] = stile.getPropertyValue('--' + c).trim() || '#fff');
  let tratti = [], colore = opz.colore || 'ink', matita = 0, dpr = 1, r = null, bloccata = false;
  const storia = [], vivi = new Map();
  // con più telefoni (Il falsario): i segni arrivati (fuori: x sulla larghezza, y dal
  // centro, in proporzione alla larghezza) e i miei ancora da mandare (locali)
  let fuori = [], locali = [];
  const scala = () => opz.alta ? Math.min(1, r.height / r.width / opz.alta) : 1;
  const rimetti = () => { const q = r.width * scala(); tratti = fuori.map(t => ({ c: t.c, s: t.s, p: t.p.map(([u, v]) => [r.width / 2 + (u - .5) * q, r.height / 2 + v * q]) })).concat(locali); };
  const pennello = t => {
    ctx.globalCompositeOperation = t.c === GOMMA ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = t.c === GOMMA ? '#000' : tintaDi(t.c); ctx.lineWidth = largo(t) * r.width * scala() * dpr; ctx.lineCap = ctx.lineJoin = 'round';
  };
  const puntino = (t, [x, y]) => { pennello(t); ctx.beginPath(); ctx.arc(x * dpr, y * dpr, ctx.lineWidth / 2, 0, 7); ctx.fill(); };
  const pezzo = (t, [x0, y0], [x1, y1]) => { pennello(t); ctx.beginPath(); ctx.moveTo(x0 * dpr, y0 * dpr); ctx.lineTo(x1 * dpr, y1 * dpr); ctx.stroke(); };
  const ridisegna = () => {
    ctx.clearRect(0, 0, tela.width, tela.height);
    tratti.forEach(t => {
      if (t.p.length === 1) return puntino(t, t.p[0]);
      pennello(t); ctx.beginPath(); ctx.moveTo(t.p[0][0] * dpr, t.p[0][1] * dpr);
      t.p.forEach(([x, y]) => ctx.lineTo(x * dpr, y * dpr)); ctx.stroke();
    });
  };
  // nitida anche sugli schermi densi; se cambia misura si ridisegna
  const misura = () => {
    r = box.getBoundingClientRect(); dpr = window.devicePixelRatio || 1;
    tela.width = Math.round(r.width * dpr); tela.height = Math.round(r.height * dpr);
    if (fuori.length) rimetti();
    ridisegna();
  };
  misura();
  // a turni: l'inchiostro e i tratti del turno
  let inchiostro = Infinity, turno = [];
  const pieno = () => { inchiostro = opz.inchiostro ? opz.inchiostro * r.width : Infinity; turno = []; };
  pieno();
  const ro = window.ResizeObserver ? new ResizeObserver(misura) : null;
  if (ro) ro.observe(box);
  const punto = e => [e.clientX - r.left, e.clientY - r.top];
  tela.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (opz.turni && (bloccata || vivi.size || inchiostro <= 0)) { if (!vivi.size && opz.bloccata) opz.bloccata(); return; }
    r = box.getBoundingClientRect();
    try { tela.setPointerCapture(e.pointerId); } catch (err) {}
    const t = { c: colore, s: matita, p: [punto(e)], prima: inchiostro };
    if (opz.inchiostro) { inchiostro -= .02 * opz.inchiostro * r.width; if (opz.resta) opz.resta(Math.max(0, inchiostro / (opz.inchiostro * r.width))); }
    tratti.push(t); storia.push(t); locali.push(t); turno.push(t); vivi.set(e.pointerId, t);
    puntino(t, t.p[0]);
  });
  tela.addEventListener('pointermove', e => {
    const t = vivi.get(e.pointerId);
    if (!t) return;
    const tutti = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of tutti.length ? tutti : [e]) {
      const a = t.p[t.p.length - 1];
      let q = punto(ev);
      const d = Math.hypot(q[0] - a[0], q[1] - a[1]), finito = d >= inchiostro;
      if (finito) q = a.map((v, i) => v + (q[i] - v) * Math.max(0, inchiostro) / d);
      pezzo(t, a, q); t.p.push(q); inchiostro -= d;
      if (opz.resta) opz.resta(Math.max(0, inchiostro / (opz.inchiostro * r.width)));
      if (finito) { inchiostro = 0; alza(e); break; }
    }
  });
  const alza = e => {
    const t = vivi.get(e.pointerId);
    vivi.delete(e.pointerId);
    if (t && opz.turni && opz.dopo) opz.dopo(inchiostro <= 0);
    if (t && opz.cambia) opz.cambia();
  };
  tela.addEventListener('pointerup', alza);
  tela.addEventListener('pointercancel', alza);
  // un colore (o la gomma) e una grandezza accesi: la grandezza vale anche per la gomma
  const go = el.querySelector('#gomma'), accendi = (sel, b) => el.querySelectorAll(sel).forEach(x => x.setAttribute('aria-pressed', x === b));
  el.querySelectorAll('.col').forEach(b => b.onclick = () => { colore = b.dataset.c; accendi('.col, #gomma', b); });
  el.querySelectorAll('.mat').forEach(b => b.onclick = () => { matita = +b.dataset.m; accendi('.mat', b); });
  // ritoccando la gomma si torna al colore di prima
  if (go) go.onclick = () => {
    if (colore === GOMMA) return el.querySelector(`.col[data-c="${go.dataset.prima}"]`).click();
    go.dataset.prima = colore; colore = GOMMA; accendi('.col, #gomma', go);
  };
  // annulla toglie l'ultimo segno; dopo "cancella tutto" lo riporta indietro
  const annulla = () => {
    const u = storia.pop();
    if (!u) return;
    if (Array.isArray(u)) tratti = u; else { tratti.splice(tratti.lastIndexOf(u), 1); locali = locali.filter(x => x !== u); }
    ridisegna();
    if (opz.cambia) opz.cambia();
  };
  const an = el.querySelector('#annulla'), pu = el.querySelector('#pulisci');
  if (an) an.onclick = annulla;
  if (pu) pu.onclick = () => {
    if (!tratti.length) return;
    storia.push(tratti); tratti = []; ridisegna(); T.buzz(30);
    if (opz.cambia) opz.cambia();
  };
  // il disegno per le schermate dopo: solo la parte disegnata, ritagliata
  const foto = () => {
    const veri = tratti.filter(t => t.c !== GOMMA);
    if (!veri.length) return '';
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    veri.forEach(t => { const m = largo(t) * r.width / 2 + 9; t.p.forEach(([x, y]) => { x0 = Math.min(x0, x - m); y0 = Math.min(y0, y - m); x1 = Math.max(x1, x + m); y1 = Math.max(y1, y + m); }); });
    x0 = Math.max(0, x0); y0 = Math.max(0, y0);
    const w = Math.min(r.width, x1) - x0, h = Math.min(r.height, y1) - y0;
    try {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
      c.getContext('2d').drawImage(tela, x0 * dpr, y0 * dpr, w * dpr, h * dpr, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    } catch (err) { return ''; }
  };
  return {
    foto, ferma: () => { if (ro) ro.disconnect(); },
    // a turni: rifai toglie l'ultimo tratto del turno e ridà il suo inchiostro (torna true
    // se nel turno resta qualcosa), prossimo passa la mano
    rifai: () => {
      if (!turno.length || vivi.size) return !!turno.length;
      const u = turno.pop();
      tratti = tratti.filter(t => t !== u); locali = locali.filter(t => t !== u);
      storia.length = 0; inchiostro = u.prima; ridisegna();
      if (opz.resta) opz.resta(Math.max(0, inchiostro / (opz.inchiostro * r.width)));
      return !!turno.length;
    },
    alta: () => +(r.height / r.width).toFixed(3),
    prossimo: c => { if (c) { colore = c; pieno(); } bloccata = !c; },   // prossimo(null): ferma finché non tocca a me
    blocca: on => { bloccata = on; },   // il turno è partito: niente altri tratti finché non arriva agli altri
    // con più telefoni: i segni arrivati, il mio da mandare (x, y in proporzione), poi via dai miei
    metti: l => { fuori = l; rimetti(); ridisegna(); },
    mio: () => turno.map(t => ({ s: t.s, p: t.p.map(([x, y]) => [x / r.width, (y - r.height / 2) / r.width]) })),
    inviato: () => { locali = []; turno = []; storia.length = 0; },
    // tutto il disegno (Telefono senza fili con più telefoni), in proporzione alla larghezza
    tutti: () => tratti.map(t => ({ c: t.c, s: t.s, p: t.p.map(([x, y]) => [x / r.width, (y - r.height / 2) / r.width]) }))
  };
};

// il tempo in alto: rosso negli ultimi 10 secondi, bip negli ultimi 5, poi fine()
const cronometro = (sec, tm, fine) => {
  let scade = Date.now() + sec * 1000, ultimo = Date.now(), resta = sec, id = null;
  const ferma = () => { clearInterval(id); id = null; };
  id = setInterval(() => {
    if (T.fermo()) scade += Date.now() - ultimo;
    ultimo = Date.now();
    const s = Math.max(0, Math.ceil((scade - ultimo) / 1000));
    if (s !== resta) {
      resta = s; tm.textContent = s;
      if (s <= 10) tm.classList.add('poco');
      if (s <= 5 && s > 0) T.tone(900, .05, 'square', .1);
    }
    if (s <= 0) { ferma(); T.tone(300, .6, 'sawtooth', .15); T.buzz([300, 100, 300]); fine(); }
  }, 200);
  return { ferma, resta: () => resta };
};

// ======== Scarabocchi
const g = {
  id: 'disegno', min: 3, max: 30, name: 'Scarabocchi', color: 'sky', meta: 'Da 3 · disegna col dito, gli altri indovinano',
  icon: T.icon('<g transform="rotate(-40 50 50)"><rect x="8" y="38" width="60" height="24" rx="5"/><path d="M72 38 94 50 72 62Z"/></g>'),
  rules: '<ol><li>Chi disegna guarda la <b>parola</b> di nascosto.</li><li><b>Via!</b> Disegna col dito sullo schermo. Niente lettere, niente numeri, non si parla.</li><li>Gli altri indovinano ad alta voce. Presa? Tocca <b>Indovinata!</b></li><li>Con i nomi dei giocatori: un punto a chi indovina e uno a chi ha disegnato.</li></ol><p><b>Ognuno col suo telefono</b>: chi disegna lo fa sul suo, gli altri vedono il disegno crescere sul loro. Solo chi disegna vede la parola.</p>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ t: 90 }, T.get('disegno', {}));
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(c.tel, 'vedono il disegno sul loro')}<div class="senza-tel">${T.nomiRiga(2)}</div>
    ${T.catRiga()}
    <div class="blk"><span>Minuti per disegnare</span>${T.seg('minuti', [[60, '1'], [90, '1 e ½'], [120, '2']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { t: +(T.segv('minuti') || 90), tel: T.on('tel') };
      T.set('disegno', cfg);
      // con più telefoni al massimo 16: i nomi di tutti stanno nella busta di ognuno (600 caratteri)
      if (cfg.tel) T.rete.apri({ ...g, max: 16 }, 3, (nomi, ids, mio, stanza) => turniTel(cfg, nomi, ids, mio, stanza));
      else partita(cfg);
    };
  });
};

const partita = cfg => {
  const mazzo = T.parole();
  const nomi = T.players(), conNomi = nomi.length >= 2, punti = nomi.map(() => 0);
  let turno = T.rnd(nomi.length || 1);
  T.inCorso = true;   // anche il primo disegno: indietro lo mette in pausa
  const chi = () => turno % nomi.length;

  // ---- 1. chi disegna prende il telefono e guarda la parola
  const passa = () => T.view(T.screen(g.name,
    `<div class="who">${conNomi ? `<p class="lead">Disegna</p><p class="n">${T.esc(nomi[chi()])}</p>` : '<p class="n">Chi disegna?</p><p class="lead">Prende il telefono</p>'}<p>Gli altri non guardano!</p></div>`,
    `<button class="btn big" id="see">${conNomi ? 'Sono io: mostra la parola' : 'Mostra la parola'}</button>`), el => {
    el.querySelector('#see').onclick = () => mostra(mazzo.next(), true);
  });

  const mostra = ([cat, parola], cambio) => {
    const tag = mazzo.vostra() ? T.tagVostra : '';
    T.view(T.screen(g.name, `<div class="reveal" style="--c:var(--sky)"><p>${tag} ${T.esc(cat)}</p><p class="w">${T.esc(parola)}</p>
      <p class="fa">Niente lettere, niente numeri, non si parla.</p></div>`,
    `<button class="btn big" id="via">Via! Disegna</button>${cambio ? '<button class="btn alt" id="ch">Cambia parola</button>' : ''}`), el => {
      el.querySelector('#via').onclick = () => disegna(cat, parola);
      const ch = el.querySelector('#ch');
      if (ch) ch.onclick = () => mostra(mazzo.next(), false);
    });
  };

  // ---- 2. la lavagna: tutto lo spazio al disegno, il tempo in alto
  const disegna = (cat, parola) => T.view(T.screen(g.name,
    lavagnaHtml(`<span class="tempo num" id="tm">${cfg.t}</span><span class="lav-cat">${T.esc(cat)}</span>`),
    `<button class="btn big" id="presa">Indovinata!</button>`), el => {
    const lav = lavagna(el);
    const crono = cronometro(cfg.t, el.querySelector('#tm'), () => { const f = lav.foto(); lav.ferma(); esito(parola, -1, f); });
    el.querySelector('#presa').onclick = () => { const f = lav.foto(); crono.ferma(); lav.ferma(); esito(parola, cfg.t - crono.resta(), f); };
    return () => { crono.ferma(); lav.ferma(); };
  });

  // ---- 3. com'è andata: chi l'ha presa (con i nomi) e la classifica
  const esito = (parola, sec, foto) => {
    const presa = sec >= 0, d = chi();
    if (presa) { [523, 659, 784].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110)); T.buzz(60); }
    let preso = -1;
    const classifica = () => {
      const p = punti.map((n, j) => n + (preso >= 0 && (j === preso || j === d) ? 1 : 0));
      const top = Math.max(...p);
      return top ? nomi.map((n, j) => [n, p[j], j]).filter(x => x[1]).sort((a, b) => b[1] - a[1])
        .map(([n, v]) => `<li class="${v === top ? 'y' : ''}">${T.esc(n)} <b class="num">${v}</b></li>`).join('') : '';
    };
    const prossimo = conNomi ? nomi[(turno + 1) % nomi.length] : '';
    T.view(T.screen(g.name, `<div class="who"><p class="lead">${presa ? `Indovinata in ${sec} ${sec === 1 ? 'secondo' : 'secondi'}!` : 'Tempo scaduto! Era'}</p><p class="n">${T.esc(parola)}</p></div>
      ${foto ? `<img class="opera" src="${foto}" alt="Il disegno">` : ''}
      ${presa && conNomi ? `<p class="nota">Chi l'ha indovinata? Tocca il nome.</p><div class="scelte">${nomi.map((n, j) => j === d ? '' : `<button data-j="${j}" aria-pressed="false">${T.esc(n)}</button>`).join('')}</div>` : ''}
      ${conNomi ? `<ul class="res" id="cl">${classifica()}</ul>` : ''}`,
    `<button class="btn big" id="ok">${conNomi ? `Tocca ${T.ad(prossimo)} ${T.esc(prossimo)}` : 'Tocca al prossimo'}</button>`), el => {
      el.querySelector('.stage').classList.add('alto');
      el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
        el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
        preso = +b.dataset.j;
        el.querySelector('#cl').innerHTML = classifica();
      });
      el.querySelector('#ok').onclick = () => {
        if (preso >= 0) { punti[preso]++; punti[d]++; T.inCorso = true; }
        turno++; passa();
      };
    });
  };

  passa();
};

// ---- ognuno col suo telefono (0.16.0): chi disegna lo fa sul suo, il disegno cresce
// sui telefoni degli altri. Chi apre fa girare i turni e tiene i punti: a ognuno manda
// la sua busta (solo chi disegna ha la parola). Del turno k, in a/q<partita>_<k>_…
// (T.rete.pezzo): d il disegno intero (dopo ogni segno, annulla o cancella), v il via
// (la categoria e l'ora), e l'esito (chi l'ha presa, in quanti secondi, la parola).
// prima: lo stato salvato (T.rete.ricorda), se chi apre ha ricaricato la pagina
const corto = x => [...x].slice(0, 14).join('');
const turniTel = (cfg, nomi, ids, mio, stanza, prima) => {
  const mazzo = T.parole(), r = prima ? prima.r : Date.now(), m = nomi.map(corto), punti = prima ? prima.punti : nomi.map(() => 0);
  let k = prima ? prima.k + 1 : 0, d = prima ? prima.d : T.rnd(nomi.length);
  T.inCorso = true;
  const turno = () => {
    // chi è arrivato adesso entra in fila, chi è uscito si salta
    T.rete.arrivi(ids, 16).forEach(([id, x]) => { ids.push(id); nomi.push(x); m.push(corto(x)); punti.push(0); });
    while (T.rete.via(ids[d])) d = (d + 1) % ids.length;
    T.rete.ricorda(g, { cfg, nomi, ids, mio, stanza, r, k, d, punti });
    const [c, w] = mazzo.next(), [c2, w2] = mazzo.next();
    const busta = j => ({ r, k, j, m, p: punti, d, t: cfg.t, ...(j === d ? { c, w, c2, w2 } : {}) });
    T.rete.tavolo(g, ids, busta);
    g.tavolo(busta(mio), stanza, { avanti });
  };
  // l'esito lo manda chi disegna; i punti li conta chi apre (null: turno saltato)
  const avanti = e => {
    if (e && e.s >= 0 && e.g >= 0 && e.g < nomi.length && e.g !== d) { punti[e.g]++; punti[d]++; }
    k++; d = (d + 1) % nomi.length; turno();
  };
  turno();
};
// d arriva da fuori: r la partita, k il turno, j il mio posto, m i nomi, p i punti, d chi
// disegna, t i secondi; chi disegna ha anche c, w (categoria e parola) e c2, w2 per
// cambiarla (testi solo con T.esc). capo.avanti(esito): solo chi apre, a turno finito
g.tavolo = (d, stanza, capo) => {
  const n = Math.max(2, Math.min(16, Array.isArray(d.m) ? d.m.length : 0)), j = Math.abs(d.j | 0) % n, dis = Math.abs(d.d | 0) % n;
  const r = +d.r || 0, sec = [60, 90, 120].includes(d.t) ? d.t : 90, pre = `q${r.toString(36)}_${Math.abs(d.k | 0)}_`;
  const m = Array.from({ length: n }, (_, q) => String((Array.isArray(d.m) && d.m[q]) || 'Giocatore ' + (q + 1)).slice(0, 14));
  const p = Array.from({ length: n }, (_, q) => Math.max(0, Math.min(999, (Array.isArray(d.p) && +d.p[q]) || 0)));
  const testo = x => String(x || '').slice(0, 60);
  // l'esito arriva da fuori: numeri controllati
  const esito = x => { let e = {}; try { e = JSON.parse(x) || {}; } catch (err) {} const s = Math.round(+e.s); return { s: s >= 0 && s <= sec ? s : -1, g: Number.isInteger(e.g) && e.g >= 0 && e.g < n && e.g !== dis ? e.g : -1, w: testo(e.w) }; };
  const classifica = e => {
    const q = p.map((v, i) => v + (e && e.s >= 0 && e.g >= 0 && (i === e.g || i === dis) ? 1 : 0)), top = Math.max(...q);
    return top ? `<ul class="res">${m.map((x, i) => [x, q[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([x, v]) => `<li class="${v === top ? 'y' : ''}">${T.esc(x)} <b class="num">${v}</b></li>`).join('')}</ul>` : '';
  };
  // il segno di questo turno nella pagina: cambiando schermata fuori dal turno si smette di ascoltare
  const id = pre + j, segno = `<i hidden data-turno="${id}"></i>`;
  let stop = () => {};
  const resta = () => () => setTimeout(() => { if (!document.querySelector(`[data-turno="${id}"]`)) stop(); });
  let ultimo = '';
  const risultato = e => {
    T.vista(e.w);
    if (e.s >= 0) { [523, 659, 784].forEach((f, q) => setTimeout(() => T.tone(f, .15), q * 110)); T.buzz(60); }
    const dopo = m[(dis + 1) % n];
    T.view(T.screen(g.name, segno + `<div class="who"><p class="lead">${e.s < 0 ? 'Tempo scaduto! Era' : e.g >= 0 ? `${T.esc(m[e.g])} l'ha presa in ${e.s} ${e.s === 1 ? 'secondo' : 'secondi'}!` : `Indovinata in ${e.s} ${e.s === 1 ? 'secondo' : 'secondi'}!`}</p><p class="n">${T.esc(e.w)}</p></div>
      ${ultimo ? `<img class="opera" src="${immagine(ultimo)}" alt="Il disegno">` : ''}${classifica(e)}`,
    capo ? `<button class="btn big" id="ok">Tocca ${T.ad(dopo)} ${T.esc(dopo)}</button>` : '<p class="tocca">Il prossimo turno lo fa partire chi ha aperto la stanza</p>'), el => {
      el.querySelector('.stage').classList.add('alto');
      if (capo) el.querySelector('#ok').onclick = () => capo.avanti(e);
      return resta();
    });
  };

  // ---- chi disegna: la parola, la lavagna, chi l'ha presa
  const mia = () => T.view(T.screen(g.name, segno + `<div class="who"><p class="lead">Tocca a te</p><p class="n">Disegni tu</p><p>Gli altri vedono il disegno sul loro telefono.</p></div>${classifica()}`,
    '<button class="btn big" id="see">Mostra la parola</button>'), el => { el.querySelector('#see').onclick = () => parola(testo(d.c), testo(d.w), true); return resta(); });
  const parola = (cat, w, cambio) => T.view(T.screen(g.name, segno + `<div class="reveal" style="--c:var(--sky)"><p>${T.esc(cat)}</p><p class="w">${T.esc(w)}</p><p class="fa">Niente lettere, niente numeri, non si parla.</p></div>`,
    `<button class="btn big" id="via">Via! Disegna</button>${cambio && d.w2 ? '<button class="btn alt" id="ch">Cambia parola</button>' : ''}`), el => {
    T.vista(w);
    el.querySelector('#via').onclick = () => lavagnaMia(cat, w);
    const ch = el.querySelector('#ch');
    if (ch) ch.onclick = () => parola(testo(d.c2), testo(d.w2), false);
    return resta();
  });
  const lavagnaMia = (cat, w) => T.view(T.screen(g.name, segno + lavagnaHtml(`<span class="tempo num" id="tm">${sec}</span><span class="lav-cat">${T.esc(cat)}</span>`),
    '<button class="btn big" id="presa">Indovinata!</button>'), el => {
    let tm = null;
    // il disegno intero, al massimo ogni 300 ms
    const manda = () => { tm = null; ultimo = disegnoATesto(lav.tutti()); T.rete.pezzo(stanza, pre + 'd', r, ultimo).catch(() => {}); };
    const lav = lavagna(el, { cambia: () => { if (!tm) tm = setTimeout(manda, 300); } });
    T.rete.pezzo(stanza, pre + 'v', r, JSON.stringify({ c: cat, ts: Date.now(), h: lav.alta() })).catch(() => T.avviso('Niente internet: gli altri non vedono il disegno'));
    const chiudi = s => { crono.ferma(); clearTimeout(tm); manda(); lav.ferma(); s < 0 ? fine({ s, g: -1, w }) : chi(s, w); };
    const crono = cronometro(sec, el.querySelector('#tm'), () => chiudi(-1));
    el.querySelector('#presa').onclick = () => chiudi(sec - crono.resta());
    const via = resta();
    return () => { crono.ferma(); clearTimeout(tm); lav.ferma(); via(); };
  });
  const chi = (s, w) => T.view(T.screen(g.name, segno + `<div class="who"><p class="lead">Indovinata in ${s} ${s === 1 ? 'secondo' : 'secondi'}!</p><p class="n">${T.esc(w)}</p></div>
    <p class="nota">Chi l'ha indovinata? Tocca il nome.</p><div class="scelte">${m.map((x, i) => i === j ? '' : `<button data-j="${i}" aria-pressed="false">${T.esc(x)}</button>`).join('')}</div>`,
  '<button class="btn big" id="ok">Fatto</button>'), el => {
    el.querySelector('.stage').classList.add('alto');
    let preso = -1;
    el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => { el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b)); preso = +b.dataset.j; });
    el.querySelector('#ok').onclick = e => { e.target.disabled = true; fine({ s, g: preso, w }, e.target); };
    return resta();
  });
  // senza rete: col tasto si riprova; a tempo scaduto si riprova da soli, poi si va avanti lo stesso
  const fine = (e, b, n = 0) => T.rete.pezzo(stanza, pre + 'e', r, JSON.stringify(e)).then(() => risultato(e), () => {
    T.avviso('Niente internet: riprova');
    if (b) b.disabled = false; else if (n < 4) setTimeout(() => fine(e, null, n + 1), 2000); else risultato(e);
  });

  // ---- chi indovina: aspetta il via, guarda il disegno crescere, poi l'esito
  const salta = capo ? '<button class="btn alt" id="salta">Salta questo turno</button>' : '';
  const legaSalta = el => { const b = el.querySelector('#salta'); if (b) b.onclick = () => capo.avanti(null); };
  let lav = null, via = null, finito = false;
  const aspetta = () => T.view(T.screen(g.name, segno + `<div class="who"><p class="lead">Disegna</p><p class="n">${T.esc(m[dis])}</p><p>Il disegno arriva qui: indovinate ad alta voce!</p></div>${classifica()}`, salta),
    el => { legaSalta(el); return resta(); });
  const guarda = () => {
    const left = Math.max(1, Math.min(sec, Math.round(sec - (Date.now() - via.ts) / 1000) || sec));
    T.view(T.screen(g.name, segno + lavagnaHtml(`<span class="tempo num" id="tm">${left}</span><span class="lav-cat">${T.esc(via.c)}</span>`, ''), salta || '<p class="tocca">Indovinate ad alta voce!</p>'), el => {
      legaSalta(el);
      lav = lavagna(el, { turni: true, alta: via.h }); lav.prossimo(null);
      if (ultimo) lav.metti(tratti(ultimo));
      const crono = cronometro(left, el.querySelector('#tm'), () => {}), via2 = resta();
      return () => { crono.ferma(); lav.ferma(); lav = null; via2(); };
    });
  };
  if (j === dis) return T.rete.pezziOra(stanza, pre + 'e_').then(v => { const x = intero(v, pre + 'e_', r); if (x != null) risultato(esito(x)); else mia(); }, mia);
  aspetta();
  stop = T.rete.pezzi(stanza, pre, v => {
    const t = intero(v, pre + 'd_', r), x = intero(v, pre + 'v_', r), e = intero(v, pre + 'e_', r);
    if (t != null && t !== ultimo) { ultimo = t; if (lav) lav.metti(tratti(t)); }
    if (e != null) { if (!finito) { finito = true; risultato(esito(e)); } return; }
    if (x != null && !via) { try { via = JSON.parse(x); } catch (err) {} via = { c: testo(via && via.c), ts: +(via && via.ts) || Date.now(), h: via && via.h > .3 && via.h < 4 ? +via.h : 0 }; guarda(); }
  });
};
g.telefoni = g.entra = true;
g.riprendi = x => turniTel(x.cfg, x.nomi, x.ids, x.mio, x.stanza, x);
g.via = (d, ...a) => turniTel(d.cfg, ...a);
T.add(g);

// ======== Telefono senza fili disegnato
const g2 = {
  id: 'catena', min: 3, max: 16, telefoni: true, name: 'Telefono senza fili disegnato', color: 'lemon', meta: 'Da 3 a 16 · disegna quello che leggi, scrivi quello che vedi',
  icon: T.icon('<g transform="rotate(-25 50 50)" fill-rule="evenodd"><path d="M24 32h18a18 18 0 0 1 0 36H24a18 18 0 0 1 0-36zm0 12a6 6 0 0 0 0 12h18a6 6 0 0 0 0-12z"/><path d="M58 32h18a18 18 0 0 1 0 36H58a18 18 0 0 1 0-36zm0 12a6 6 0 0 0 0 12h18a6 6 0 0 0 0-12z"/></g>'),
  rules: '<ol><li>Il primo legge una <b>frase</b> e la disegna.</li><li>Il secondo vede solo il <b>disegno</b> e scrive cosa è.</li><li>Il terzo vede solo quella <b>scritta</b> e la disegna. E così via, passando il telefono.</li><li>Alla fine si guarda tutta la <b>catena</b> insieme, un pezzo alla volta.</li></ol><p><b>Ognuno col suo telefono</b>: una catena a testa e tutti insieme, come i quaderni della scatola. Ognuno disegna la sua frase, poi il quaderno passa al vicino. Alla fine si guardano <b>tutte insieme</b>, una alla volta: ognuno mostra la sua.</p>'
};

g2.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 6, t: 60 }, T.get('catena', {}));
  const p = T.players(), conNomi = p.length >= 3;
  T.view(T.screen(g2.name, `<div class="set">${T.rete.riga(c.tel, 'disegnano tutti insieme, ognuno sul suo')}<div class="senza-tel">${T.nomiRiga(3)}</div>
    ${conNomi ? '' : `<div class="row senza-tel"><span>Quanti siete?<small>Ognuno fa un pezzo di catena</small></span>${T.stepper('n', Math.max(3, Math.min(16, c.n)), 3, 16)}</div>`}
    <div class="blk"><span>Secondi per ogni disegno</span>${T.seg('secondi', [[45, '45'], [60, '60'], [90, '90']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { n: conNomi ? p.length : T.num('n'), t: +(T.segv('secondi') || 60), tel: T.on('tel') };
      T.set('catena', cfg);
      if (cfg.tel) T.rete.apri(g2, 3, (nomi, ids, mio, stanza) => avvia(cfg, nomi, ids, mio, stanza));
      else catena(cfg, conNomi ? p : null, T.rnd(cfg.n));
    };
    T.rete.tasto(el, '#go', 'Inizia');
  });
};

// ---- le schermate di un pezzo, in comune coi telefoni: disegnare una frase in sec
// secondi (fatto(lav, ok) col tasto o a tempo finito) e scrivere cosa è un disegno
const disegnaFrase = (testo, sec, fatto) => T.view(T.screen(g2.name, lavagnaHtml(`<span class="lav-frase">${testo ? T.esc(testo) : 'Niente scritta: disegna quello che vuoi'}</span><span class="tempo num" id="tm">${sec}</span>`),
  `<button class="btn big" id="ok">Fatto</button>`), el => {
  const lav = lavagna(el), ok = el.querySelector('#ok');
  const via = () => { crono.ferma(); fatto(lav, ok); };
  const crono = cronometro(sec, el.querySelector('#tm'), via);
  ok.onclick = via;
  return () => { crono.ferma(); lav.ferma(); };
});
const scriviCosa = (img, fatto) => T.view(T.screen(g2.name, `${img ? `<img class="opera grande" src="${img}" alt="Il disegno da indovinare">` : '<p class="nota">Niente disegno: il tempo è finito prima. Inventa tu!</p>'}
    <form class="scritta" id="f"><label for="cosa">Cos'è? Scrivilo</label><input id="cosa" type="text" maxlength="60" placeholder="Una frase breve" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></form>`,
  `<button class="btn big" id="ok" disabled>Fatto</button>`), el => {
  el.querySelector('.stage').classList.add('alto');
  const inp = el.querySelector('#cosa'), ok = el.querySelector('#ok');
  inp.addEventListener('input', () => { ok.disabled = !inp.value.trim(); });
  const vai = e => {
    if (e) e.preventDefault();
    let v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v || ok.disabled) return;
    v = v.charAt(0).toUpperCase() + v.slice(1);
    inp.blur(); fatto(v, ok);
  };
  el.querySelector('#f').onsubmit = vai;
  ok.onclick = () => vai();
});

const catena = (cfg, nomi, inizio) => {
  const n = cfg.n, frasi = T.mazzo('catena', 'catena');
  const chi = k => nomi ? nomi[(inizio + k) % nomi.length] : '';
  // i pezzi della catena: la frase di partenza, poi a turno disegni e scritte
  const pezzi = [{ testo: frasi.next(), vostra: frasi.vostra() }];
  let k = 0;
  T.inCorso = true;

  const passa = () => T.view(T.screen(g2.name,
    `<div class="who"><p class="lead">${k ? 'Passa il telefono' + (nomi ? ' ' + T.ad(chi(k)) : '') : 'Comincia'}</p><p class="n">${nomi ? T.esc(chi(k)) : k ? 'al vicino' : 'chi vuole'}</p>
      <p>${k % 2 ? 'Vedrai solo un <b>disegno</b>: scrivi cosa è.' : `Vedrai una <b>frase</b>: disegnala in ${cfg.t} secondi.`}</p><p class="count">${k + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">${nomi ? 'Sono io' : 'Ci sono'}</button>`), el => {
    el.querySelector('#see').onclick = () => k % 2 ? scrivi() : disegna();
  });
  const avanti = () => { k++; k < n ? passa() : svela(); };

  // disegna l'ultima frase della catena; scrive cosa vede nell'ultimo disegno
  const disegna = () => disegnaFrase(pezzi[pezzi.length - 1].testo, cfg.t, lav => { pezzi.push({ disegno: lav.foto(), da: chi(k) }); avanti(); });
  const scrivi = () => scriviCosa(pezzi[pezzi.length - 1].disegno, v => { pezzi.push({ testo: v, da: chi(k) }); avanti(); });

  const svela = () => svelaCatena(pezzi, az => {
    az.innerHTML = '<button class="btn big" id="again">Nuova catena</button><button class="btn alt" id="set">Impostazioni</button>';
    az.querySelector('#again').onclick = () => catena(cfg, nomi, inizio + 1);
    az.querySelector('#set').onclick = g2.start;
  });

  passa();
};

// ---- la catena svelata un pezzo alla volta, in comune coi telefoni: il pezzo j della catena
const voce = (x, j) => j === 0
  ? `<li class="frase"><small>Si parte da</small><b>${T.esc(x.testo)}</b>${x.vostra ? T.tagVostra : ''}</li>`
  : 'disegno' in x
    ? `<li class="dis"><small>${x.da ? `${T.esc(x.da)} ha disegnato` : 'Disegno'}</small>${x.disegno ? `<img class="opera" src="${x.disegno}" alt="Disegno">` : '<b>(niente: tempo finito)</b>'}</li>`
    : `<li class="frase"><small>${x.da ? `${T.esc(x.da)} ha capito` : 'Hanno capito'}</small><b>${T.esc(x.testo)}</b></li>`;
const squillo = () => [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => T.tone(f, .18), j * 120));
// un pezzo in più: si scorre fino in fondo, il pezzo nuovo resta in vista subito sopra al tasto
const aggiungi = (el, x, j) => {
  const cat = el.querySelector('#cat');
  cat.insertAdjacentHTML('beforeend', voce(x, j));
  const img = cat.lastElementChild.querySelector('img');
  const scorri = () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (img && !img.complete) img.onload = scorri; else if (j) scorri();
};
// su un telefono solo; fine(az) mette i tasti in fondo
const svelaCatena = (pezzi, fine) => {
  let v = 1;
  squillo();
  T.view(T.screen(g2.name, `<p class="fase giorno">Ecco la catena!</p><ol class="catena" id="cat">${voce(pezzi[0], 0)}</ol>`,
    `<button class="btn big" id="ok">Avanti</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelector('#ok').onclick = () => {
      const j = v++;
      if (v >= pezzi.length) { T.inCorso = null; fine(el.querySelector('.actions')); }   // prima i tasti: sono più alti, e il pezzo deve restare sopra
      aggiungi(el, pezzi[j], j);
      T.tone(v % 2 ? 660 : 520, .1);
    };
  });
};

T.add(g2);

// ---- ognuno col suo telefono (0.16.0): una catena a testa, tutte insieme, come i
// quaderni della scatola. Al giro k chi è al posto p lavora sulla catena (p - k) mod n:
// al giro 0 disegna la sua frase, poi a turno scrive cosa vede o disegna cosa legge.
// I pezzi stanno in a/d<partita>_<catena>_<giro>_<parte> (lead: quante parti, n: la
// partita): ognuno chiede al database solo il pezzo che gli serve. Alla fine (l'utente,
// 2026-12-24: «si dovrebbero vedere uno alla volta tutte le catene») si guardano tutte
// insieme: le frasi di partenza in …_f, a che punto si è in …_v. Regole del database invariate.
// shortcut: i pezzi delle catene finite restano nella stanza finché chi apre non la riapre; se pesano, cancellarli a ogni catena nuova
// chi apre: una frase a testa, a ognuno il suo posto; poi gioca come gli altri
const avvia = (cfg, nomi, ids, mio, stanza) => {
  const frasi = T.mazzo('catena', 'catena'), x = { cfg, nomi, ids, mio, stanza, r: Date.now(), f: nomi.map(() => frasi.next()) };
  T.rete.ricorda(g2, x);
  T.rete.pezzo(stanza, `d${x.r.toString(36)}_f`, x.r, JSON.stringify(x.f)).catch(() => {});   // se non parte, lo dice già il tavolo qui sotto
  T.rete.tavolo(g2, ids, j => dati(x, j));
  gioca(x);
};
const dati = (x, j) => ({ r: x.r, j, n: x.nomi.length, t: x.cfg.t, m: x.nomi.map(y => [...y].slice(0, 12).join('')), f: x.f[j] });
const gioca = x => { T.inCorso = true; g2.tavolo(dati(x, x.mio), x.stanza, T.rete.ancora); };
g2.entra = true; g2.riprendi = x => gioca(x); g2.via = (d, ...a) => avvia(d.cfg, ...a);
// tutto il disegno come testo: i tratti separati da un punto, ognuno con una cifra in base
// 36 (il colore, 8 la gomma, più 9 volte la matita: 0-3 come prima della 0.25) e poi i
// punti; al massimo 9000 lettere (15 posti): se no meno punti, poi meno tratti
const disegnoATesto = tr => {
  let s = '';
  for (let passo = .01; passo < .2; passo *= 1.5) {
    s = tr.map(t => ((t.c === GOMMA ? 8 : Math.max(0, COLORI.findIndex(x => x[0] === t.c))) + 9 * (t.s || 0)).toString(36) + aTesto(t.p, passo)).join('.');
    if (s.length <= 9000) return s;
  }
  const l = s.split('.');
  while (l.join('.').length > 9000) l.pop();
  return l.join('.');
};
// un disegno arrivato come testo: un'immagine ritagliata come foto(), 600 punti per la
// larghezza della lavagna di chi l'ha fatto
const tratti = s => String(s || '').split('.').map(x => { const v = parseInt(x[0], 36) || 0; return { c: v % 9 === 8 ? GOMMA : COLORI[v % 9][0], s: Math.floor(v / 9) % 3, p: daTesto(x.slice(1)) }; }).filter(t => t.p.length);
const immagine = s => {
  const tr = tratti(s), veri = tr.filter(t => t.c !== GOMMA);
  if (!veri.length) return '';
  const S = 600, m = Math.max(...veri.map(largo)) / 2 + 9 / 340, q = veri.flatMap(t => t.p), xs = q.map(a => a[0]), ys = q.map(a => a[1]);
  const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m;
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), stile = getComputedStyle(document.documentElement);
  c.width = Math.max(1, Math.round((Math.max(...xs) + m - x0) * S)); c.height = Math.max(1, Math.round((Math.max(...ys) + m - y0) * S));
  ctx.lineCap = ctx.lineJoin = 'round';
  tr.forEach(t => {
    ctx.lineWidth = largo(t) * S;
    ctx.globalCompositeOperation = t.c === GOMMA ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = stile.getPropertyValue('--' + t.c).trim() || '#fff';
    const P = t.p.map(([u, v]) => [(u - x0) * S, (v - y0) * S]);
    ctx.beginPath();
    if (P.length === 1) { ctx.arc(P[0][0], P[0][1], ctx.lineWidth / 2, 0, 7); ctx.fill(); return; }
    ctx.moveTo(...P[0]); P.forEach(a => ctx.lineTo(...a)); ctx.stroke();
  });
  return c.toDataURL('image/png');
};
// il testo intero di un pezzo (pre: d…_catena_giro_) della partita r, o null se manca una parte
const intero = T.rete.intero;
// d arriva da fuori: r la partita, j il mio posto, n quanti, t i secondi, m i nomi, f la
// mia frase (numeri forzati, testi solo con T.esc). nuova(): solo chi apre, alla fine
g2.tavolo = (d, stanza, nuova) => {
  // in tanti ogni catena passa da 8 di voi: disegnano sempre tutti insieme, ma non dura mezz'ora
  const n = Math.max(2, Math.min(16, d.n | 0)), L = Math.min(8, n), j = Math.abs(d.j | 0) % n, r = +d.r || 0, sec = [45, 60, 90].includes(d.t) ? d.t : 60;
  const m = Array.from({ length: n }, (_, q) => String((Array.isArray(d.m) && d.m[q]) || 'Giocatore ' + (q + 1)).slice(0, 14));
  const frase = String(d.f || '').slice(0, 140) || 'Una cosa a scelta';
  const base = 'd' + r.toString(36), cat = k => (j - k + n) % n, pre = (c, k) => `${base}_${c}_${k}_`;
  const prima = m[(j - 1 + n) % n];
  // il mio pezzo del giro k; se non parte si riprova dal tasto
  const manda = (k, testo, ok) => {
    ok.disabled = true;
    T.rete.pezzo(stanza, pre(cat(k), k).slice(0, -1), r, testo).then(() => giro(k + 1), () => { T.avviso('Niente internet: riprova'); ok.disabled = false; });
  };
  const giro = k => {
    if (k >= L) return finale();
    if (!k) return disegnaFrase(frase, sec, (lav, ok) => manda(k, disegnoATesto(lav.tutti()), ok));
    aspetta(k, testo => k % 2
      ? scriviCosa(immagine(testo), (v, ok) => manda(k, v, ok))
      : disegnaFrase(testo, sec, (lav, ok) => manda(k, disegnoATesto(lav.tutti()), ok)));
  };
  // il pezzo che mi serve lo fa chi mi sta prima; se non risponde, dopo un po' si può saltare: al suo posto va un pezzo vuoto
  const salta = (el, k) => {
    const b = el.querySelector('#salta'), t = setTimeout(() => { b.hidden = false; }, 25000);
    b.onclick = () => T.rete.pezzo(stanza, pre(cat(k), k - 1).slice(0, -1), r, '').catch(() => T.avviso('Niente internet: riprova'));
    return () => clearTimeout(t);
  };
  const aspetta = (k, fn) => T.view(T.screen(g2.name, `<div class="who"><p class="lead">Aspetta</p><p class="n">${T.esc(prima)}</p><p>${k % 2 ? 'sta disegnando' : 'sta scrivendo'}: poi tocca a te</p><p class="count">${k + 1} di ${L}</p></div>`, `<button class="btn alt" id="salta" hidden>Salta: ${T.esc(prima)} non risponde</button>`), el => {
    const p = pre(cat(k), k - 1), ferma = salta(el, k);
    const stop = T.rete.pezzi(stanza, p, v => { const x = intero(v, p, r); if (x != null) { stop(); fn(x); } });
    return () => { ferma(); stop(); };
  });
  // alla fine si guardano tutte le catene, una alla volta, uguali su ogni telefono. Il passo p conta i pezzi
  // scoperti in tutto (P a catena: la frase e gli L pezzi): lo riscrive in …_v chi ha la catena, con «Avanti»;
  // se non lo tocca per un po' può farlo chiunque. Il passo va solo avanti: due tocchi insieme valgono uno
  const finale = () => T.view(T.screen(g2.name, '<div class="who"><p class="lead">Fatto!</p><p class="n">Aspettiamo gli altri</p><p>Poi si guardano <b>tutte le catene insieme</b>, una alla volta.</p><p class="count" id="quanti"></p></div>',
    '<button class="btn alt" id="salta" hidden></button>'), el => {
    const P = L + 1, stage = el.querySelector('.stage'), az = el.querySelector('.actions');
    let v = {}, p = -1, t, aiuto = -1, fermi = '';
    const pezzo = (c, k) => {
      if (!k) { let f = null; try { f = JSON.parse(intero(v, base + '_f_', r)); } catch (e) {} return { testo: String((Array.isArray(f) && f[c]) || (c === j ? frase : 'Una cosa a scelta')).slice(0, 140) }; }
      const x = intero(v, pre(c, k - 1), r), da = m[(c + k - 1) % n];
      return k % 2 ? { disegno: immagine(x), da } : { testo: x || '(niente)', da };
    };
    const tasti = () => {
      const c = Math.floor(p / P), dopo = Math.floor((p + 1) / P), chi = T.esc(m[dopo]);
      if (dopo >= n) {
        T.inCorso = null;
        az.innerHTML = nuova ? '<button class="btn big" id="again">Nuova catena</button><button class="btn alt" id="set">Impostazioni</button>' : '<p class="tocca">La prossima la fa partire chi ha aperto la stanza</p>';
        // viste tutte: niente più «Riprendi» nella home
        if (nuova) { T.rete.scorda(); az.querySelector('#again').onclick = nuova; az.querySelector('#set').onclick = g2.start; }
        return;
      }
      az.innerHTML = dopo === j ? `<button class="btn big" id="ok">${dopo === c ? 'Avanti' : 'Mostra la tua catena'}</button>`
        : aiuto === dopo ? `<button class="btn alt" id="ok">Avanti: ${chi} non risponde</button>`
        : `<p class="tocca">${dopo === c ? `La mostra ${chi}` : `Ora tocca ${T.ad(m[dopo])} ${chi}`}</p>`;
      const ok = az.querySelector('#ok'), q = p + 1;
      if (ok) ok.onclick = () => { ok.disabled = true; T.rete.pezzo(stanza, base + '_v', r, String(q)).then(() => mostra(q), () => { T.avviso('Niente internet: riprova'); ok.disabled = false; }); };
      else t = setTimeout(() => { aiuto = dopo; tasti(); }, 25000);
    };
    const mostra = q => {
      if (q <= p || !stage.isConnected) return;
      const c = Math.floor(q / P), altra = p < 0 || Math.floor(p / P) !== c, da = altra ? 0 : p % P + 1;
      clearTimeout(t); p = q;
      if (altra) {
        stage.classList.add('alto'); squillo();
        stage.innerHTML = `<p class="fase giorno">La catena di ${T.esc(m[c])}</p><p class="count">${c + 1} di ${n}</p><ol class="catena" id="cat"></ol>`;
        window.scrollTo(0, 0);
      } else T.tone(q % P % 2 ? 520 : 660, .1);
      tasti();
      for (let k = da; k <= q % P; k++) aggiungi(el, pezzo(c, k), k);
      if (q % P === L && Math.floor((q + 1) / P) === j) T.buzz([60, 40, 60]);   // ora tocca alla mia
    };
    // chi è più indietro di tutti: se non arriva niente per un po' si può saltare
    const attesa = () => {
      const manca = Array.from({ length: n }, (_, c) => { let k = 0; while (k < L && intero(v, pre(c, k), r) != null) k++; return k; }), k = Math.min(...manca);
      if (k === L) return mostra(0);
      if (fermi === manca.join()) return;
      fermi = manca.join(); clearTimeout(t);
      const l = manca.flatMap((x, c) => x === k ? [c] : []), nomi = l.map(c => m[(c + k) % n]), uno = l.length === 1, b = el.querySelector('#salta');
      el.querySelector('#quanti').textContent = (uno ? 'Manca ' : 'Mancano ') + nomi.join(', ');
      b.hidden = true; b.textContent = uno ? `Salta: ${nomi[0]} non risponde` : 'Salta chi non risponde';
      b.onclick = () => l.forEach(c => T.rete.pezzo(stanza, pre(c, k).slice(0, -1), r, '').catch(() => T.avviso('Niente internet: riprova')));
      t = setTimeout(() => { b.hidden = false; }, 25000 + (k % 2 ? 0 : sec * 1000));
    };
    const stop = T.rete.pezzi(stanza, base + '_', x => {
      v = x;
      const q = intero(v, base + '_v_', r);
      if (q != null) mostra(Math.max(0, Math.min(n * P - 1, q | 0))); else if (p < 0) attesa();
    });
    return () => { clearTimeout(t); stop(); };
  });
  // chi rientra (telefono spento, uscito per sbaglio) riparte dal primo pezzo suo che manca
  T.rete.pezziOra(stanza, base + '_').then(v => { let k = 0; while (k < L && intero(v, pre(cat(k), k), r) != null) k++; giro(k); }, () => giro(0));
};

// ======== Il falsario: tutti sanno la parola tranne uno. Un segno a testa sullo
// stesso disegno, ognuno col suo colore; alla fine si indica il falsario.
const PALETTE = ['lemon', 'sky', 'coral', 'mint', 'lilac', 'pink', 'orange', 'ink', 'sand', 'red', 'blu', 'prato', 'viola', 'grigio', 'acqua', 'lime'];
// un segno a testa: solo categorie con cose facili da disegnare (niente attori,
// film o interrogazioni)
const FACILI = ['Cibo', 'Frutta e verdura', 'Animali', 'In casa', 'Mestieri', 'Luoghi', 'Vestiti', 'Natura e mare', 'Mezzi', 'Fiabe e mostri', 'Le vostre parole'];
const facili = () => Object.fromEntries(Object.entries(T.categorie()).filter(([k]) => FACILI.includes(k)));
const pallino = c => `<span class="pall" style="--c:var(--${c})" aria-hidden="true"></span>`;
// con più telefoni un segno viaggia come testo: 4 lettere a punto (x e y, 4096
// posizioni l'una), un punto almeno ogni 1% della larghezza, al massimo 140 (sta in w e p)
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const cifra = v => { const q = Math.max(0, Math.min(4095, Math.round(v * 4095))); return B64[q >> 6] + B64[q & 63]; };
const aTesto = (p, passo = .01) => {
  let l = p.slice(0, 1);
  for (const a of p.slice(1)) { const b = l[l.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) >= passo) l.push(a); }
  if (p.length > 1) l.push(p[p.length - 1]);
  if (l.length > 140) { const k = Math.ceil(l.length / 139); l = l.filter((_, i) => i % k === 0 || i === l.length - 1); }
  return l.map(([u, v]) => cifra(u) + cifra((v + 1) / 2)).join('');
};
const daTesto = s => {
  const d = i => (Math.max(0, B64.indexOf(s[i])) * 64 + Math.max(0, B64.indexOf(s[i + 1]))) / 4095, p = [];
  for (let i = 0; i + 3 < s.length; i += 4) p.push([d(i), d(i + 2) * 2 - 1]);
  return p;
};
// i tratti di un turno (Il falsario), uno dopo l'altro separati da un punto: al massimo
// 600 lettere (il posto in w e p), se no punti più radi. Davanti la matita, se non è la media
const turnoTesto = l => { for (let passo = .01; ; passo *= 1.6) { const s = l.map(t => (t.s || '') + aTesto(t.p, passo)).join('.'); if (s.length <= 600 || passo > 2) return s.slice(0, 600); } };
const daTurno = (s, c) => s.split('.').map(x => x.length % 4 === 1 ? { c, s: +x[0] % 3 || 0, p: daTesto(x.slice(1)) } : { c, p: daTesto(x) }).filter(t => t.p.length);
// gli attrezzi del Falsario: la matita e «Annulla» (l'ultimo tratto, con il suo inchiostro)
const attrezziF = () => `<div class="attrezzi">${matite()}<button class="btn alt" id="rifai" disabled>Annulla</button></div>`;
// il disegno finito e chi c'era coi suoi colori; quadro anche la domanda; alVoto: sopra alla scheda, coi colori davanti ai nomi
const opera = (foto, nomi) => `${foto ? `<img class="opera grande" src="${foto}" alt="Il disegno di tutti">` : ''}
    <ul class="res${nomi.length > 8 ? ' tanti' : ''}">${nomi.map((x, j) => `<li>${pallino(PALETTE[j])} ${T.esc(x)}</li>`).join('')}</ul>`;
const alVoto = (foto, nomi) => [opera(foto, nomi), PALETTE.map(pallino)];
// con i telefoni niente riga sotto (che si vota lo dice il tasto, il pareggio la scheda): a 360x640 sta sotto al disegno
const quadro = (foto, nomi, tel) => opera(foto, nomi) + `<div class="who"><p class="n">Chi è il falsario?</p>${tel ? '' : '<p>Discutete, poi contate fino a tre e indicatelo tutti insieme. Pareggio? Si rivota solo tra loro, e loro non votano.</p>'}</div>`;
const g3 = {
  id: 'falsario', min: 3, max: PALETTE.length, telefoni: true, entra: true, name: 'Il falsario', color: 'mint', meta: 'Da 3 a 16 · poco inchiostro a testa, uno bluffa',
  icon: T.icon('<g transform="rotate(40 50 50)"><rect x="43" y="4" width="14" height="52" rx="7"/><path d="M38 60h24v6c0 16-5 26-12 30-7-4-12-14-12-30z"/></g>'),
  rules: '<ol><li>Tutti vedono la <b>parola segreta</b>, tranne il <b>falsario</b>: lui ha solo un <b>indizio</b> vago.</li><li>A turno, ognuno disegna sullo stesso foglio: puoi staccare il dito, ma l\'inchiostro è <b>poco</b>. Poi tocca al prossimo.</li><li>Finiti i giri, al tre tutti indicano il <b>falsario</b>. Pareggio? Si rivota solo tra loro, e loro non votano: se è ancora pari, la scampa.</li><li>Se lo scoprite ha un\'ultima possibilità: se indovina la parola, vince lui.</li></ol><p><b>Ognuno col suo telefono</b>: ognuno disegna sul suo quando tocca a lui, poi si vota dal telefono.</p>'
};

// in 3 i segni sono pochi e il falsario ha visto poco: tre segni e due indizi. In 16 un segno a testa riempie il foglio
g3.auto = { giri: [[0, 3], [4, 2], [11, 1]] };
g3.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 5, giri: -1 }, T.get('falsario', {}));
  const p = T.players(), conNomi = p.length >= 3 && p.length <= PALETTE.length;
  T.view(T.screen(g3.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri inquadrano un QR: ognuno vede la parola e disegna sul suo</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(3)}
    ${conNomi ? '' : `<div class="row"><span>Quanti siete?<small>Da 3 a 16, ognuno col suo colore</small></span>${T.stepper('n', Math.max(3, Math.min(PALETTE.length, c.n)), 3, PALETTE.length)}</div>`}
    ${T.catRiga(facili())}
    ${T.segAuto('Segni a testa', 'giri', [[1, '1'], [2, '2'], [3, '3']], c.giri)}
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const cfg = { n: conNomi ? p.length : T.num('n'), giri: +(T.segv('giri') || 2), tel: T.on('tel') };
      T.set('falsario', cfg);
      if (cfg.tel) T.rete.apri(g3, 3, (nomi, ids, mio, stanza) => falsario(cfg, nomi, { ids, mio, stanza })); else falsario(cfg);
    };
  });
};

// con più telefoni gente viene dalla stanza, in ordine di arrivo; tel: { ids, mio (il
// posto di chi apre), stanza }. Il falsario ha solo un indizio vago, quello dell'Impostore, e
// la categoria non la vede nessuno (l'utente, 2026-12-21: indizio più categoria era troppo
// facile; la categoria da sola o troppo facile, «Mezzi» per il treno, o troppo difficile)
// x: la partita di prima, se la pagina si è ricaricata (g3.riprendi): stessa parola e stesso falsario; col
// telefono solo il foglio riparte bianco, con più telefoni i segni tornano dal database
const falsario = (cfg, gente, tel, x) => {
  const nomi = gente || T.names(cfg.n), n = nomi.length;
  cfg = T.auto(g3, cfg, n);
  if (!x) {
    const parola = T.parole(facili()).next()[1];
    x = { parola, fals: T.rnd(n), i: 0, ind: T.indizio(parola, n <= 4 ? 2 : 1) };
  }
  const { parola, fals } = x, indizio = x.ind || '';
  let i = x.i;
  const tieni = () => { x.i = i; T.rete.ricorda(g3, { cfg, nomi, tel, x }, !tel); };
  T.inCorso = true; tieni();

  // ---- 1. ognuno guarda di nascosto: la parola (o "sei il falsario") e il suo colore
  const passa = () => T.view(T.screen(g3.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(nomi[i])}</p><p class="n">${T.esc(nomi[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => {
    el.querySelector('#see').onclick = guarda;
  });
  const guarda = () => {
    const io = i === fals;
    T.tone(660, .1); // suono e colore uguali per tutti: diversi svelerebbero il falsario
    T.view(T.screen(g3.name, (io
      ? `<div class="reveal" style="--c:var(--mint)"><p>Sei</p><p class="w">il falsario</p>${indizio ? `<p>Il tuo indizio: <b>${T.esc(indizio)}</b></p>` : ''}<p class="fa">Non sai la parola: disegna come se la sapessi!</p></div>`
      : `<div class="reveal" style="--c:var(--mint)"><p>La parola segreta è</p><p class="w">${T.esc(parola)}</p><p class="fa">Disegna qualcosa che c'entri: né troppo facile, né troppo difficile.</p></div>`)
      + `<p class="lead">Il tuo colore ${pallino(PALETTE[i])}</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; tieni(); i < n ? passa() : disegno(); };
    });
  };

  // ---- 2. il disegno comune: un po' d'inchiostro a testa, il telefono gira
  const disegno = () => {
    const primo = T.rnd(n), tot = n * cfg.giri;
    const chi = k => (primo + k) % n;
    let k = 0;
    T.view(T.screen(g3.name, lavagnaHtml('<span class="lav-turno" id="turno"></span>',
      attrezziF(), '<div class="inchiostro" id="inc" aria-hidden="true"></div>'),
    `<button class="btn big" id="fatto" disabled></button>`), el => {
      const fatto = el.querySelector('#fatto'), rifai = el.querySelector('#rifai'), inc = el.querySelector('#inc');
      const pronto = on => { fatto.disabled = !on; rifai.disabled = !on; };
      const lav = lavagna(el, {
        turni: true, colore: PALETTE[chi(0)], inchiostro: 1, resta: x => inc.style.setProperty('--i', x),
        dopo: finito => { pronto(true); if (finito) T.tone(520, .06); },
        // inchiostro finito: il tasto si scuote per dire "passa il telefono"
        bloccata: () => { T.buzz(40); fatto.classList.remove('shake'); void fatto.offsetWidth; fatto.classList.add('shake'); }
      });
      const scrivi = () => {
        const j = chi(k), dopo = chi(k + 1);
        el.querySelector('#turno').innerHTML = `${pallino(PALETTE[j])} ${T.esc(nomi[j])}<small>giro ${Math.floor(k / n) + 1} di ${cfg.giri}</small>`;
        fatto.textContent = k === tot - 1 ? 'Fatto: disegno finito' : `Fatto: passa ${T.ad(nomi[dopo])} ${nomi[dopo]}`;
        inc.style.cssText = `--c:var(--${PALETTE[j]});--i:1`;
        pronto(false);
      };
      scrivi();
      rifai.onclick = () => pronto(lav.rifai());
      fatto.onclick = () => {
        k++;
        if (k >= tot) { const f = lav.foto(); lav.ferma(); return vota(f); }
        lav.prossimo(PALETTE[chi(k)]); scrivi(); T.buzz(30);
      };
      return () => lav.ferma();
    });
  };

  // ---- 2b. ognuno col suo telefono: si disegna sul proprio (g3.tavolo), si vota da chi apre
  const tavolo = () => {
    const d = x.d = x.d || { r: Date.now(), q: T.rnd(n), t: n * cfg.giri, m: nomi.map(x => [...x].slice(0, 12).join('')) };
    i = n; tieni();
    T.rete.tavolo(g3, tel.ids, j => ({ ...d, j }));
    g3.tavolo({ ...d, j: tel.mio }, tel.stanza, vota, tel.ids);
  };

  // ---- 3. si vota, poi si svela. Con più telefoni si vota dal proprio, col disegno sopra:
  // scoperto se il falsario ha più voti di ognuno degli altri (pari anche dopo il ballottaggio: la scampa)
  const vota = foto => T.view(T.screen(g3.name, quadro(foto, nomi, !!tel),
  `<button class="btn big" id="sv">${tel ? 'Si vota' : 'Svela il falsario'}</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelector('#sv').onclick = () => tel ? T.rete.voto(g3, tel.ids, { q: 'Chi è il falsario?', n: "Se c'è un pareggio, si rivota.", nomi, se: true, b: true, sopra: alVoto(foto, nomi) }, (v, html) => {
      const conta = nomi.map((_, k) => v.filter(c => c === k).length), preso = conta.every((x, k) => k === fals || x < conta[fals]);
      T.view(T.screen(g3.name, `<p class="say">Chi è il falsario?</p>${html}`, '<button class="btn big" id="sv">Svela il falsario</button>'), e2 => { e2.querySelector('#sv').onclick = () => svela(preso); });
    }) : svela();
  });

  // preso: com'è andato il voto dai telefoni (col telefono solo lo dite voi)
  const svela = preso => {
    T.tone(200, .4, 'sawtooth', .15);
    if (tel) T.rete.finale({ lead: 'Il falsario era', w: nomi[fals], bad: true, p: preso ? 'Scoperto! Ora prova a dire la parola.' : 'Non l\'avete scoperto!' });
    T.view(T.screen(g3.name, `<div class="reveal bad"><p>Il falsario era</p><p class="w">${pallino(PALETTE[fals])} ${T.esc(nomi[fals])}</p></div>
      <p class="say">${tel ? preso ? 'Scoperto!' : 'Non l\'avete scoperto!' : 'L\'avevate scoperto?'}</p>`,
    tel ? `<button class="btn big" id="ok">${preso ? 'Ultima possibilità' : 'Avanti'}</button>` : `<div class="pair"><button class="btn" id="si">Sì</button><button class="btn alt" id="no">No</button></div>`), el => {
      if (tel) { el.querySelector('#ok').onclick = () => preso ? ultima() : fine(true, 'Non l\'avete scoperto!'); return; }
      el.querySelector('#si').onclick = ultima;
      el.querySelector('#no').onclick = () => fine(true, 'Non l\'avete scoperto!');
    });
  };
  const ultima = () => T.view(T.screen(g3.name, `<div class="who"><p class="lead">Ultima possibilità</p><p class="n">${T.esc(nomi[fals])}</p>
    <p>Di' ad alta voce qual era la parola. Poi svelatela.</p></div>`,
  `<button class="btn big" id="pw">Svela la parola</button>`), el => {
    el.querySelector('#pw').onclick = () => {
      if (tel) T.rete.finale({ lead: 'La parola era', w: parola });
      T.view(T.screen(g3.name, `<div class="reveal" style="--c:var(--mint)"><p>La parola era</p><p class="w">${T.esc(parola)}</p></div>
      <p class="say">${T.esc(nomi[fals])} l'ha detta giusta?</p>`,
      `<div class="pair"><button class="btn" id="si">Sì</button><button class="btn alt" id="no">No</button></div>`), e2 => {
        e2.querySelector('#si').onclick = () => fine(true, 'Scoperto, ma ha indovinato la parola!');
        e2.querySelector('#no').onclick = () => fine(false, 'Scoperto, e la parola non la sapeva!');
      });
    };
  });

  const fine = (vinceLui, perche) => {
    T.inCorso = null; T.rete.scorda();
    if (vinceLui) T.tone(300, .5, 'sawtooth', .15); else [523, 659, 784, 1046].forEach((f, j) => setTimeout(() => T.tone(f, .15), j * 110));
    T.buzz(vinceLui ? [300, 100, 300] : 80);
    if (tel) T.rete.finale({ lead: perche, w: vinceLui ? `Vince ${nomi[fals]}` : 'Vincono gli artisti', bad: vinceLui, p: `La parola era: ${parola}${indizio ? `. L'indizio del falsario: ${indizio}` : ''}` });
    T.view(T.screen(g3.name, `<div class="who"><p class="lead">${perche}</p><p class="n">${vinceLui ? `Vince ${T.esc(nomi[fals])}` : 'Vincono gli artisti'}</p>
      <p>La parola era <b>${T.esc(parola)}</b>${indizio ? `. L'indizio del falsario: <b>${T.esc(indizio)}</b>` : ''}</p></div>`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => tel ? T.rete.ancora() : falsario(cfg);
      el.querySelector('#set').onclick = g3.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in guarda()
  const segreto = j => j === fals
    ? { lead: 'Sei', w: 'il falsario', p: `${indizio ? `Il tuo indizio: ${indizio}. ` : ''}Non sai la parola: disegna come se la sapessi!` }
    : { lead: 'La parola segreta è', w: parola, p: 'Disegna qualcosa che c\'entri: né troppo facile, né troppo difficile.' };
  if (i >= n) tel ? tavolo() : disegno(); else if (tel) T.rete.segreti(g3, tel.ids, nomi.map((_, j) => segreto(j)), tavolo); else passa();
};
g3.riprendi = d => falsario(d.cfg, d.nomi, d.tel, d.x);
g3.via = (d, nomi, ids, mio, stanza) => falsario(d.cfg, nomi, { ids, mio, stanza });

// ---- con più telefoni (chi apre e chi entra): ognuno fa il suo segno sul suo quando
// tocca a lui, e vede arrivare quelli degli altri. d arriva da fuori: r la partita,
// j chi sono, q chi comincia, t quanti turni in tutto, m i nomi (numeri forzati, testi
// solo con T.esc). poi(foto) e ids solo per chi apre: si vota e si svela da lui, e può saltare chi non c'è
g3.tavolo = (d, stanza, poi, ids) => {
  const m = (Array.isArray(d.m) ? d.m : []).slice(0, PALETTE.length).map(String), n = Math.max(1, m.length), io = d.j | 0;
  const chi = k => ((d.q | 0) + k) % n, tot = Math.min(d.t | 0, 3 * n), giri = Math.ceil(tot / n);
  let fatti = -1, nonSalta = () => {};
  T.view(T.screen(g3.name, lavagnaHtml('<span class="lav-turno" id="turno"></span>',
    attrezziF(), '<div class="inchiostro" id="inc" aria-hidden="true"></div>', true),
  '<p class="tocca" id="tocca">Un attimo…</p><button class="btn big" id="fatto" hidden></button>'), el => {
    const fatto = el.querySelector('#fatto'), rifai = el.querySelector('#rifai'), inc = el.querySelector('#inc'), tocca = el.querySelector('#tocca');
    const pronto = on => { fatto.disabled = !on; rifai.disabled = !on; };
    const lav = lavagna(el, {
      turni: true, colore: PALETTE[io], inchiostro: 1, resta: x => inc.style.setProperty('--i', x),
      dopo: finito => { pronto(true); if (finito) T.tone(520, .06); },
      // non tocca a te, o l'inchiostro è finito: la riga in basso si scuote
      bloccata: () => { T.buzz(40); const b = fatto.hidden ? tocca : fatto; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    });
    lav.prossimo(null);
    const stop = T.rete.segni(stanza, d.r, l => {
      if (l.length !== fatti) lav.inviato();   // il mio è arrivato: ora è tra quelli di tutti
      lav.metti(l.flatMap((s, k) => daTurno(s, PALETTE[chi(k)])));
      if (l.length === fatti) return;
      fatti = l.length; nonSalta();
      if (fatti >= tot) { stop(); const f = lav.foto(); return poi ? poi(f) : fineOspite(f, m); }
      const j = chi(fatti), mio = j === io, dopo = m[chi(fatti + 1)];
      el.querySelector('#turno').innerHTML = `${pallino(PALETTE[j])} ${mio ? 'Tocca a te!' : T.esc(m[j])}<small>giro ${Math.floor(fatti / n) + 1} di ${giri}</small>`;
      inc.style.cssText = `--c:var(--${PALETTE[j]});--i:1`;
      fatto.textContent = fatti === tot - 1 ? 'Fatto: disegno finito' : `Fatto: tocca ${T.ad(dopo)} ${dopo}`;
      tocca.textContent = `Tocca ${T.ad(m[j])} ${m[j]}`;
      fatto.hidden = !mio; tocca.hidden = mio; rifai.style.visibility = mio ? '' : 'hidden';
      lav.prossimo(mio && PALETTE[io]); pronto(false);
      if (mio) { T.buzz([60, 40, 60]); T.tone(660, .1); }
      else if (poi) nonSalta = T.rete.salta(el, ids[j], `Salta il turno di ${m[j]}`, () => T.rete.segno(stanza, d.r, fatti, '').catch(() => T.avviso('Niente internet: riprova')));
    });
    rifai.onclick = () => pronto(lav.rifai());
    fatto.onclick = () => {
      const p = lav.mio();
      if (!p.length) return;
      pronto(false); lav.blocca(true);
      T.rete.segno(stanza, d.r, fatti, turnoTesto(p)).catch(() => { T.avviso('Niente internet: riprova'); pronto(true); lav.blocca(false); });
    };
    return () => { stop(); nonSalta(); lav.ferma(); };
  });
};
// chi entra, a disegno finito: si discute, poi il voto arriva da chi ha aperto la stanza, col disegno sopra
const fineOspite = (foto, m) => {
  T.rete.sopra(alVoto(foto, m));
  T.view(T.screen(g3.name, quadro(foto, m, true), '<p class="tocca">Tra poco si vota</p>'), el => { el.querySelector('.stage').classList.add('alto'); });
};

T.add(g3);
}
