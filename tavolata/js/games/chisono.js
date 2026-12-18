{
// Chi sono? (telefono sulla fronte) e Mimo: stesso motore, due modi
const cats = () => Object.assign({}, T.data.chisono, T.categorie());
const g = {
  id: 'chisono', min: 3, max: 30, name: 'Chi sono? e Mimo', color: 'pink', meta: 'Da 3 · telefono sulla fronte o mimo',
  icon: T.icon('<circle cx="50" cy="62" r="30"/><rect x="18" y="10" width="64" height="30" rx="8"/>'),
  rules: '<p><b>Chi sono?</b></p><ol><li>Chi gioca si mette il telefono sulla fronte, con lo schermo verso gli altri.</li><li>Gli altri spiegano la parola senza dirla: con frasi, versi o mimi.</li><li>Indovinata? Tocca la metà <b>destra</b> dello schermo. Troppo difficile? Tocca la metà <b>sinistra</b> per passare.</li></ol><p><b>Mimo</b></p><ol><li>Chi ha il telefono guarda la parola e la mima, senza parlare.</li><li>Gli altri provano a indovinarla. Destra se indovinano, sinistra per passare.</li></ol><p>Vince chi indovina più parole prima che finisca il tempo.</p>'
};

g.start = () => {
  const c = Object.assign({ m: 'fronte', cat: 'Tutto', t: 60 }, T.get('chisono', {}));
  const keys = Object.keys(cats());
  T.view(T.screen(g.name, `<div class="set">
    <div class="blk"><span>Come si gioca</span>${T.seg('m', [['fronte', 'Chi sono? (sulla fronte)'], ['mimo', 'Mimo']], c.m)}</div>
    <div class="blk"><span>Parole</span>${T.seg('cat', [['Tutto', 'Tutto'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutto')}</div>
    <div class="blk"><span>Tempo</span>${T.seg('t', [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { m: T.segv('m') || 'fronte', cat: T.segv('cat') || 'Tutto', t: +(T.segv('t') || 60) };
      T.set('chisono', cfg); ready(cfg);
    };
  });
};

const ready = cfg => {
  const fronte = cfg.m === 'fronte';
  T.view(T.screen(g.name, `<div class="who"><p class="n">${fronte ? 'Telefono sulla fronte' : 'Pronto a mimare?'}</p>
    <p>${fronte ? 'Schermo verso gli altri. Tocca a destra se indovini, a sinistra per passare.' : 'Leggi la parola e mimala senza parlare. Destra se indovinano, sinistra per passare.'}</p></div>`,
    `<button class="btn big" id="go">Pronti: via!</button>`), el => {
    el.querySelector('#go').onclick = () => count(cfg, 3);
  });
};

const count = (cfg, n) => {
  if (!n) return play(cfg);
  T.tone(500, .12);
  T.view(`<div class="hs go"><p class="hsw">${n}</p></div>`, () => {
    const id = setTimeout(() => count(cfg, n - 1), 800);
    return () => clearTimeout(id);
  });
};

const play = cfg => {
  const all = cats();
  const pool = cfg.cat === 'Tutto' || !all[cfg.cat] ? Object.values(all).flat() : all[cfg.cat];
  const deck = T.deck('chisono:' + cfg.cat, pool);
  const res = [];
  let word = deck.next(), left = cfg.t, id = null, lock = false;
  T.view(`<div class="hs" id="hs"><div class="hst" id="hst">${left}</div><p class="hsw" id="w">${T.esc(word)}</p>
    <button class="hsb no" id="no" aria-label="Passo">Passo</button><button class="hsb ok" id="ok" aria-label="Indovinata">Preso!</button></div>`, el => {
    const hs = el.querySelector('#hs'), w = el.querySelector('#w'), tt = el.querySelector('#hst');
    const next = ok => {
      if (lock) return;
      lock = true;
      res.push([word, ok]);
      hs.classList.add(ok ? 'flash-ok' : 'flash-no');
      T.mark(hs, ok);
      T.tone(ok ? 880 : 220, .15, ok ? 'sine' : 'square', .15); T.buzz(ok ? 60 : [40, 40, 40]);
      setTimeout(() => { hs.classList.remove('flash-ok', 'flash-no'); word = deck.next(); w.textContent = word; lock = false; }, 450);
    };
    el.querySelector('#ok').onclick = () => next(true);
    el.querySelector('#no').onclick = () => next(false);
    id = setInterval(() => {
      left--; tt.textContent = left;
      if (left <= 5 && left > 0) T.tone(900, .05, 'square', .1);
      if (left <= 0) { clearInterval(id); id = null; end(cfg, res); }
    }, 1000);
    return () => clearInterval(id);
  });
};

const end = (cfg, res) => {
  T.tone(300, .5, 'sawtooth', .15); T.buzz([300, 100, 300]);
  const ok = res.filter(r => r[1]).length;
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Tempo scaduto!</p><p class="n">${T.odo(ok, 0)} ${ok === 1 ? 'parola' : 'parole'}</p></div>
    <ul class="res">${res.map(([w, k]) => `<li class="${k ? 'y' : 'x'}">${T.esc(w)}</li>`).join('') || '<li>Nessuna parola giocata</li>'}</ul>`,
    `<button class="btn big" id="again">Tocca al prossimo</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
    el.querySelector('#again').onclick = () => ready(cfg);
    el.querySelector('#set').onclick = g.start;
  });
};

T.add(g);
}
