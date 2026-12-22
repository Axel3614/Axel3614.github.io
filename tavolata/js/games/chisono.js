{
// Chi sono? (telefono sulla fronte), Mimo e Indovina la canzone: lo stesso giro a tempo. Uno è di
// turno, si va a parole finché scade il tempo, poi la classifica. T.aTempo(g, o) riempie il gioco:
//   o.mazzo(cfg) → il mazzo; o.parola(carta) → [grande, sotto]; o.id(cfg): la memoria del mazzo
//   o.fronte(cfg): vero se chi è di turno indovina (gli altri vedono la parola e fanno la spunta)
//   o.cosa(n), o.colore, o.prima(cfg, nome): il testo prima di cominciare
T.aTempo = (g, o) => {
  g.inizia = (cfg, nomi) => ({ cfg, nomi, punti: nomi.map(() => 0), tocca: T.rnd(nomi.length || 1), fase: 'pronto', res: [], w: null });
  g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); };
  const pesca = st => { const c = o.mazzo(st.cfg).next(); st.w = o.parola(c); st.viste = [[o.id(st.cfg), c]]; };
  // chi vede la parola tocca «Presa» o «Passo»: nel Mimo chi mima, con la parola sulla fronte gli altri
  const vede = (st, j) => j === null || (o.fronte(st.cfg) ? j !== st.tocca : j === st.tocca);
  const pronto = st => { st.tocca = st.nomi.length ? T.dopo(st, st.tocca) : 0; st.fase = 'pronto'; st.res = []; st.w = st.fine = null; return true; };
  g.mossa = (st, j, x) => {
    if (x === 'salta' && st.fase !== 'gioca') return pronto(st);
    if (st.fase === 'pronto') { if (x !== 'via' || !T.tua(st, j)) return; st.fase = 'conta'; st.dura = 2400; st.fine = Date.now() + 2400; return true; }
    if (st.fase === 'conta') { if (x !== 'tempo') return; st.fase = 'gioca'; st.dura = st.cfg.t * 1000; st.fine = Date.now() + st.dura; pesca(st); st.suono = 'si'; return true; }
    if (st.fase === 'gioca') {
      if (x === 'tempo' || x === 'salta') {
        st.fase = 'fine'; st.fine = null; st.suono = 'tempo';
        if (st.nomi.length) st.punti[st.tocca] += st.res.filter(r => r[1]).length;
        return true;
      }
      if (!vede(st, j) || (x !== 'si' && x !== 'no')) return;
      st.res.push([st.w[0], x === 'si' ? 1 : 0]); st.suono = x;
      pesca(st);
      return true;
    }
    if (x === 'dopo') return pronto(st);
    // un tocco sbagliato si corregge alla fine: la parola toccata cambia da presa a passata
    const k = /^gira \d+$/.test(x) ? +x.slice(5) : -1;
    if (!st.res[k]) return;
    st.res[k][1] = st.res[k][1] ? 0 : 1;
    if (st.nomi.length) st.punti[st.tocca] += st.res[k][1] ? 1 : -1;
    return true;
  };
  g.scena = (st, j, capo) => {
    const chi = T.esc(st.nomi[st.tocca] || ''), mia = T.tua(st, j), fronte = o.fronte(st.cfg), prese = st.res.filter(r => r[1]).length;
    if (st.fase === 'pronto') {
      const [cosa, come] = o.prima(st.cfg, j);
      return [`<div class="who">${chi ? `<p class="lead">${cosa}</p><p class="n">${chi}</p>` : `<p class="n">${cosa}</p>`}<p>${come}</p></div>${st.nomi.length && st.punti.some(Boolean) ? `<p class="fase giorno">Classifica</p>${T.punteggi(st, st.punti, st.punti.indexOf(Math.max(...st.punti)))}` : ''}`,
        mia ? `<button class="btn big" id="go" data-x="via">Pronti: via!</button>${capo ? '<button class="btn alt" id="set" data-x="set">Impostazioni</button>' : ''}` : T.toccaRiga(st)];
    }
    if (st.fase === 'conta') return ['<div class="hs go"><p class="hsw" id="tre">3</p></div>', '', el => {
      // tre, due, uno: ognuno conta sul suo telefono
      let n = 3; T.tone(500, .12);
      const id = setInterval(() => { if (--n > 0) { el.querySelector('#tre').textContent = n; T.tone(500, .12); } else clearInterval(id); }, 800);
      return () => clearInterval(id);
    }];
    if (st.fase === 'gioca') {
      const ult = st.res[st.res.length - 1], su = `<div class="hst" id="hst" data-fine></div>`;
      if (!vede(st, j)) return [`<div class="hs ${o.colore}">${su}<div class="hsc"><p class="hsw ${ult ? 'media' : ''}">${fronte ? 'Indovina!' : chi}</p><p class="hsa">${fronte ? 'Ascolta gli indizi e di\' chi sei' : o.guarda}</p>
        <p class="hsa">${prese} ${o.cosa(prese)}${ult ? `<br>${ult[1] ? 'Presa' : 'Passata'}: <b>${T.esc(ult[0])}</b>` : ''}</p></div></div>`];
      return [`<div class="hs ${o.colore}" id="hs">${su}<div class="hsc"><p class="hsw" id="w">${T.esc(st.w[0])}</p><p class="hsa" id="a">${T.esc(st.w[1] || '')}</p>${fronte && j !== null ? `<p class="hsa">Fatela dire a <b>${chi}</b></p>` : ''}</div>
        <button class="hsb no" id="no" data-x="no">Passo</button><button class="hsb ok" id="ok" data-x="si">Presa!</button></div>`, '', (el, _, nuovo) => {
        if (!nuovo || !ult) return;
        // la parola appena giocata resta un attimo, con la spunta o la croce: poi quella nuova
        const hs = el.querySelector('#hs'), w = el.querySelector('#w'), a = el.querySelector('#a'), bs = el.querySelectorAll('.hsb'), [p, q] = [w.textContent, a.textContent];
        w.textContent = ult[0]; a.textContent = ''; bs.forEach(b => { b.disabled = true; });
        hs.classList.add(ult[1] ? 'flash-ok' : 'flash-no'); T.mark(hs, !!ult[1]);
        const t = setTimeout(() => { hs.classList.remove('flash-ok', 'flash-no'); w.textContent = p; a.textContent = q; bs.forEach(b => { b.disabled = false; }); }, 450);
        return () => clearTimeout(t);
      }];
    }
    const poi = st.nomi[T.dopo(st, st.tocca)];
    return [`<div class="who"><p class="lead">Tempo scaduto!${chi ? ` ${chi} ${o.fatto}` : ''}</p><p class="n">${prese} ${o.cosa(prese)}</p></div>
      <ul class="res giri">${st.res.map(([w, k], i) => `<li class="${k ? 'y' : 'x'}"><button class="nome" data-x="gira ${i}">${T.esc(w)}</button></li>`).join('') || `<li>${o.niente}</li>`}</ul>${st.res.length ? '<p class="nota">Tocco sbagliato? Tocca la parola e cambia.</p>' : ''}
      ${chi ? `<p class="fase giorno">Classifica</p>${T.punteggi(st, st.punti, st.punti.indexOf(Math.max(1, ...st.punti)))}` : ''}`,
    `<button class="btn big" id="again" data-x="dopo">${poi ? `Tocca ${T.ad(poi)} ${T.esc(poi)}` : 'Tocca al prossimo'}</button>${capo ? '<button class="btn alt" id="set" data-x="set">Impostazioni</button>' : ''}`];
  };
  T.scena.gioco(g);
};

const cats = () => Object.assign({}, T.data.chisono, T.categorie());
const g = {
  id: 'chisono', min: 3, max: 30, name: 'Chi sono? e Mimo', color: 'pink', meta: 'Da 3 · telefono sulla fronte o mimo',
  icon: T.icon('<circle cx="50" cy="62" r="30"/><rect x="18" y="10" width="64" height="30" rx="8"/>'),
  rules: '<p><b>Chi sono?</b></p><ol><li>Chi gioca si mette il telefono sulla fronte, con lo schermo verso gli altri.</li><li>Gli altri spiegano la parola senza dirla: con frasi, versi o mimi.</li><li>Indovinata? Tocca la metà <b>destra</b> dello schermo. Troppo difficile? Tocca la metà <b>sinistra</b> per passare.</li></ol><p><b>Mimo</b></p><ol><li>Chi ha il telefono guarda la parola e la mima, senza parlare.</li><li>Gli altri provano a indovinarla. Destra se indovinano, sinistra per passare.</li></ol><p>Vince chi indovina più parole prima che finisca il tempo.</p>'
};

// le azioni escono più spesso nel Mimo: sono le più belle da mimare
const TEMPI = [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']];
g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ m: 'fronte', t: 60 }, T.get('chisono', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(3)}${T.rete.riga(c.tel, '', 'La parola compare sui telefoni giusti: niente telefono in fronte')}
    <div class="blk"><span>Come si gioca</span>${T.seg('m', [['fronte', 'Chi sono? (sulla fronte)'], ['mimo', 'Mimo']], c.m)}</div>
    ${T.catRiga(cats())}
    <div class="blk"><span>Tempo</span>${T.seg('t', TEMPI, c.t)}</div>
  </div>`, '<button class="btn big" id="go">Inizia</button>'), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { m: T.segv('m') || 'fronte', t: +(T.segv('t') || 60) }, tel = T.on('tel');
      T.set('chisono', { ...cfg, tel });
      tel ? T.scena.apri(g, cfg) : T.scena.solo(g, g.inizia(cfg, T.players().length >= 3 ? T.players() : []));
    };
  });
};

T.aTempo(g, {
  id: () => 'parole', colore: '', guarda: 'Guarda e indovina ad alta voce', niente: 'Nessuna parola giocata', fatto: 'ha fatto',
  mazzo: cfg => T.parole(cats(), cfg.m === 'mimo' ? ['Azioni da mimare', 'Le vostre parole'] : undefined),
  parola: c => [c[1], ''], fronte: cfg => cfg.m === 'fronte',
  cosa: n => n === 1 ? 'parola' : 'parole',
  prima: (cfg, j) => cfg.m === 'mimo' ? ['Mima', 'Leggi la parola e mimala <b>senza parlare</b>. Destra se la prendono, sinistra per passare.']
    : j === null ? ['Telefono sulla fronte', 'Schermo verso gli altri. Tocca a destra se indovini, a sinistra per passare.']
    : ['Indovina', 'Gli altri vedono la parola sul loro telefono e la spiegano <b>senza dirla</b>. Toccano loro «Presa» o «Passo».']
});
}
