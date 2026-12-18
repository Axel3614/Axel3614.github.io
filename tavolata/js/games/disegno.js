{
// Scarabocchi: chi ha il telefono disegna col dito la parola segreta, gli
// altri indovinano ad alta voce prima che finisca il tempo. Con i nomi dei
// giocatori l'app fa i turni e tiene i punti: uno a chi indovina, uno a chi
// ha disegnato. Le parole sono quelle dell'Impostore (anche le vostre).
const COLORI = [['ink', 'Bianco'], ['lemon', 'Giallo'], ['coral', 'Rosso'], ['sky', 'Azzurro']];
const SPESSORE = 7;
const g = {
  id: 'disegno', name: 'Scarabocchi', color: 'sky', meta: 'Da 3 · disegna col dito, gli altri indovinano',
  icon: T.icon('<g transform="rotate(-40 50 50)"><rect x="8" y="38" width="60" height="24" rx="5"/><path d="M72 38 94 50 72 62Z"/></g>'),
  rules: '<ol><li>Chi disegna guarda la <b>parola</b> di nascosto.</li><li><b>Via!</b> Disegna col dito sullo schermo. Niente lettere, niente numeri, non si parla.</li><li>Gli altri indovinano ad alta voce. Presa? Tocca <b>Indovinata!</b></li><li>Con i nomi dei giocatori: un punto a chi indovina e uno a chi ha disegnato.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ cat: 'Tutte', t: 90 }, T.get('disegno', {}));
  const keys = Object.keys(T.categorie());
  T.view(T.screen(g.name, `<div class="set">
    <div class="blk"><span>Parole</span>${T.seg('cat', [['Tutte', 'Tutte'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <div class="blk"><span>Minuti per disegnare</span>${T.seg('minuti', [[60, '1'], [90, '1 e ½'], [120, '2']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { cat: T.segv('cat') || 'Tutte', t: +(T.segv('minuti') || 90) };
      T.set('disegno', cfg); partita(cfg);
    };
  });
};

const partita = cfg => {
  const CAT = T.categorie(), una = cfg.cat !== 'Tutte' && CAT[cfg.cat];
  const voci = una ? CAT[cfg.cat].map(w => [cfg.cat, w]) : Object.entries(CAT).flatMap(([k, ws]) => ws.map(w => [k, w]));
  // le vostre parole stanno in fondo: T.deck le fa uscire più spesso e le segna
  const mazzo = T.deck('disegno:' + (una ? cfg.cat : 'Tutte'), voci, voci.filter(([k]) => k !== 'Le vostre parole').length);
  const nomi = T.players(), conNomi = nomi.length >= 2, punti = nomi.map(() => 0);
  let turno = 0;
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
  const disegna = (cat, parola) => T.view(T.screen(g.name, `<div class="lav">
      <div class="lav-su"><span class="tempo num" id="tm">${cfg.t}</span><span class="lav-cat">${T.esc(cat)}</span></div>
      <div class="tela"><canvas id="tela" aria-label="Lavagna: disegna qui col dito"></canvas></div>
      <div class="attrezzi">${COLORI.map(([c, n], i) => `<button class="col" style="--c:var(--${c})" data-c="${c}" aria-pressed="${i === 0}" aria-label="${n}"></button>`).join('')}
        <button class="ib" id="annulla" aria-label="Annulla l'ultimo segno"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
        <button class="ib" id="pulisci" aria-label="Cancella tutto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>
    </div>`, `<button class="btn big" id="presa">Indovinata!</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    const box = el.querySelector('.tela'), tela = el.querySelector('#tela'), ctx = tela.getContext('2d');
    const stile = getComputedStyle(document.documentElement), tinta = {};
    COLORI.forEach(([c]) => { tinta[c] = stile.getPropertyValue('--' + c).trim(); });
    let tratti = [], colore = 'ink', dpr = 1, r = null;
    const storia = [], vivi = new Map();
    const pennello = c => { ctx.strokeStyle = ctx.fillStyle = tinta[c]; ctx.lineWidth = SPESSORE * dpr; ctx.lineCap = ctx.lineJoin = 'round'; };
    const puntino = (c, [x, y]) => { pennello(c); ctx.beginPath(); ctx.arc(x * dpr, y * dpr, SPESSORE * dpr / 2, 0, 7); ctx.fill(); };
    const pezzo = (c, [x0, y0], [x1, y1]) => { pennello(c); ctx.beginPath(); ctx.moveTo(x0 * dpr, y0 * dpr); ctx.lineTo(x1 * dpr, y1 * dpr); ctx.stroke(); };
    const ridisegna = () => {
      ctx.clearRect(0, 0, tela.width, tela.height);
      tratti.forEach(t => {
        if (t.p.length === 1) return puntino(t.c, t.p[0]);
        pennello(t.c); ctx.beginPath(); ctx.moveTo(t.p[0][0] * dpr, t.p[0][1] * dpr);
        t.p.forEach(([x, y]) => ctx.lineTo(x * dpr, y * dpr)); ctx.stroke();
      });
    };
    // la lavagna nitida anche sugli schermi densi; se cambia misura si ridisegna
    const misura = () => {
      r = box.getBoundingClientRect(); dpr = window.devicePixelRatio || 1;
      tela.width = Math.round(r.width * dpr); tela.height = Math.round(r.height * dpr);
      ridisegna();
    };
    misura();
    const ro = window.ResizeObserver ? new ResizeObserver(misura) : null;
    if (ro) ro.observe(box);
    const punto = e => [e.clientX - r.left, e.clientY - r.top];
    tela.addEventListener('pointerdown', e => {
      e.preventDefault();
      r = box.getBoundingClientRect();
      try { tela.setPointerCapture(e.pointerId); } catch (err) {}
      const t = { c: colore, p: [punto(e)] };
      tratti.push(t); storia.push(t); vivi.set(e.pointerId, t);
      puntino(t.c, t.p[0]);
    });
    tela.addEventListener('pointermove', e => {
      const t = vivi.get(e.pointerId);
      if (!t) return;
      const tutti = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (tutti.length ? tutti : [e]).forEach(ev => { const q = punto(ev); pezzo(t.c, t.p[t.p.length - 1], q); t.p.push(q); });
    });
    const alza = e => { vivi.delete(e.pointerId); };
    tela.addEventListener('pointerup', alza);
    tela.addEventListener('pointercancel', alza);
    el.querySelectorAll('.col').forEach(b => b.onclick = () => {
      colore = b.dataset.c;
      el.querySelectorAll('.col').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    // annulla toglie l'ultimo segno; dopo "cancella tutto" lo riporta indietro
    el.querySelector('#annulla').onclick = () => {
      const u = storia.pop();
      if (!u) return;
      if (Array.isArray(u)) tratti = u; else tratti.splice(tratti.lastIndexOf(u), 1);
      ridisegna();
    };
    el.querySelector('#pulisci').onclick = () => {
      if (!tratti.length) return;
      storia.push(tratti); tratti = []; ridisegna(); T.buzz(30);
    };

    const scade = Date.now() + cfg.t * 1000, tm = el.querySelector('#tm');
    let resta = cfg.t, id = null;
    const ferma = () => { clearInterval(id); id = null; if (ro) ro.disconnect(); };
    // il disegno per la schermata dopo: solo la parte disegnata, ritagliata
    const foto = () => {
      if (!tratti.length) return '';
      const xs = tratti.flatMap(t => t.p.map(q => q[0])), ys = tratti.flatMap(t => t.p.map(q => q[1])), m = SPESSORE + 6;
      const x0 = Math.max(0, Math.min(...xs) - m), y0 = Math.max(0, Math.min(...ys) - m);
      const w = Math.min(r.width, Math.max(...xs) + m) - x0, h = Math.min(r.height, Math.max(...ys) + m) - y0;
      try {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr));
        c.getContext('2d').drawImage(tela, x0 * dpr, y0 * dpr, w * dpr, h * dpr, 0, 0, c.width, c.height);
        return c.toDataURL('image/png');
      } catch (err) { return ''; }
    };
    id = setInterval(() => {
      const s = Math.max(0, Math.ceil((scade - Date.now()) / 1000));
      if (s !== resta) {
        resta = s; tm.textContent = s;
        if (s <= 10) tm.classList.add('poco');
        if (s <= 5 && s > 0) T.tone(900, .05, 'square', .1);
      }
      if (s <= 0) { const f = foto(); ferma(); T.tone(300, .6, 'sawtooth', .15); T.buzz([300, 100, 300]); esito(parola, -1, f); }
    }, 200);
    el.querySelector('#presa').onclick = () => { const f = foto(); ferma(); esito(parola, cfg.t - resta, f); };
    return ferma;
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
    `<button class="btn big" id="ok">${conNomi ? `Tocca a ${T.esc(prossimo)}` : 'Tocca al prossimo'}</button>`), el => {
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

T.add(g);
}
