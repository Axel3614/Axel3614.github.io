{
// Indovina la canzone: chi ha il telefono vede una canzone e la canticchia senza
// parole (a bocca chiusa, con «na na na» o fischiando); gli altri indovinano
// il titolo. Un minuto a testa, come Mimo: a destra presa, a sinistra passo.
// Con i nomi fa i turni e la classifica delle canzoni fatte indovinare.
let punti = {}, turno = 0;
const g = {
  id: 'canzoni', min: 3, max: 30, name: 'Indovina la canzone', color: 'orange', meta: 'Da 3 · canta senza parole, gli altri indovinano',
  icon: T.icon('<path d="M38 14 86 4v58a13 11 0 1 1-8-10V22L46 29v43a13 11 0 1 1-8-10z"/>'),
  rules: '<ol><li>Chi canta guarda la <b>canzone</b> sul telefono, senza farla vedere.</li><li>La canticchia <b>senza parole</b>: a bocca chiusa, con «na na na» o fischiando.</li><li>Gli altri gridano il titolo. Presa? Tocca la metà <b>destra</b>. Troppo difficile? La metà <b>sinistra</b> per passare.</li><li>Più canzoni fai indovinare prima che finisca il tempo, più punti.</li></ol>'
};

g.start = () => { punti = {}; turno = T.rnd(T.players().length || 1); setup(); };

const setup = () => {
  T.inCorso = null;
  const c = Object.assign({ cat: 'Tutte', t: 60 }, T.get('canzoni', {}));
  const keys = Object.keys(T.data.canzoni);
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    <div class="blk"><span>Canzoni</span>${T.seg('cat', [['Tutte', 'Tutte'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <div class="blk"><span>Secondi a testa</span>${T.seg('secondi', [[45, '45'], [60, '60'], [90, '90']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { cat: T.segv('cat') || 'Tutte', t: +(T.segv('secondi') || 60) };
      T.set('canzoni', cfg); pronto(cfg);
    };
  });
};

const nomi = () => T.players();
const conNomi = () => nomi().length >= 2;
const chi = () => conNomi() ? nomi()[turno % nomi().length] : '';

const pronto = cfg => T.view(T.screen(g.name, `<div class="who">${conNomi() ? `<p class="lead">Canta</p><p class="n">${T.esc(chi())}</p>` : '<p class="n">Chi canta?</p>'}
    <p>Guarda la canzone e canticchiala <b>senza parole</b>: a bocca chiusa, con «na na na» o fischiando.</p>
    <p>A destra se la prendono, a sinistra per passare.</p></div>`,
  `<button class="btn big" id="go">Pronti: via!</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
  el.querySelector('#go').onclick = () => conta(cfg, 3);
  el.querySelector('#set').onclick = setup;
});

const conta = (cfg, n) => {
  if (!n) return canta(cfg);
  T.tone(500, .12);
  T.view(`<div class="hs go"><p class="hsw">${n}</p></div>`, () => {
    const id = setTimeout(() => conta(cfg, n - 1), 800);
    return () => clearTimeout(id);
  });
};

const canta = cfg => {
  const una = cfg.cat !== 'Tutte' && T.data.canzoni[cfg.cat];
  // in «Tutte» quelle di Natale escono solo a dicembre e a gennaio
  const inverno = [0, 11].includes(new Date().getMonth());
  const voci = una || Object.entries(T.data.canzoni).flatMap(([k, l]) => k === 'Natale e feste' && !inverno ? [] : l);
  const mazzo = T.deck('canzoni:' + (una ? cfg.cat : 'Tutte'), voci);
  const res = [];
  let [titolo, chiLaCanta] = mazzo.next(), left = cfg.t, id = null, lock = false;
  T.inCorso = true;
  T.view(`<div class="hs canta" id="hs"><div class="hst" id="hst">${left}</div>
    <div class="hsc"><p class="hsw" id="w">${T.esc(titolo)}</p><p class="hsa" id="a">${T.esc(chiLaCanta)}</p></div>
    <button class="hsb no" id="no" aria-label="Passo">Passo</button><button class="hsb ok" id="ok" aria-label="Presa">Presa!</button></div>`, el => {
    const hs = el.querySelector('#hs');
    const next = ok => {
      if (lock) return;
      lock = true;
      res.push([titolo, ok]);
      hs.classList.add(ok ? 'flash-ok' : 'flash-no');
      T.mark(hs, ok);
      T.tone(ok ? 880 : 220, .15, ok ? 'sine' : 'square', .15); T.buzz(ok ? 60 : [40, 40, 40]);
      setTimeout(() => {
        hs.classList.remove('flash-ok', 'flash-no');
        [titolo, chiLaCanta] = mazzo.next();
        el.querySelector('#w').textContent = titolo; el.querySelector('#a').textContent = chiLaCanta;
        lock = false;
      }, 450);
    };
    el.querySelector('#ok').onclick = () => next(true);
    el.querySelector('#no').onclick = () => next(false);
    id = setInterval(() => {
      left--; el.querySelector('#hst').textContent = left;
      if (left <= 5 && left > 0) T.tone(900, .05, 'square', .1);
      if (left <= 0) { clearInterval(id); id = null; fine(cfg, res); }
    }, 1000);
    return () => clearInterval(id);
  });
};

const fine = (cfg, res) => {
  T.tone(300, .5, 'sawtooth', .15); T.buzz([300, 100, 300]);
  const prese = res.filter(r => r[1]).length;
  if (conNomi() && prese) punti[chi()] = (punti[chi()] || 0) + prese;
  T.inCorso = Object.keys(punti).length ? true : null;
  const lista = Object.entries(punti).sort((a, b) => b[1] - a[1]), top = lista.length ? lista[0][1] : 0;
  const prossimo = conNomi() ? nomi()[(turno + 1) % nomi().length] : '';
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Tempo scaduto!${conNomi() ? ` ${T.esc(chi())} ha fatto indovinare` : ''}</p><p class="n">${T.odo(prese, 0)} ${prese === 1 ? 'canzone' : 'canzoni'}</p></div>
    <ul class="res">${res.map(([w, k]) => `<li class="${k ? 'y' : 'x'}">${T.esc(w)}</li>`).join('') || '<li>Nessuna canzone</li>'}</ul>
    ${conNomi() && lista.length ? `<p class="fase giorno">Classifica</p><ul class="res">${lista.map(([x, v]) => `<li class="${v === top ? 'y' : ''}">${T.esc(x)} <b class="num">${v}</b></li>`).join('')}</ul>` : ''}`,
  `<button class="btn big" id="again">${conNomi() ? `Tocca ${T.ad(prossimo)} ${T.esc(prossimo)}` : 'Tocca al prossimo'}</button>`), el => {
    el.querySelector('#again').onclick = () => { turno++; pronto(cfg); };
  });
};

T.add(g);
}
