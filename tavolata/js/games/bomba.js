{
// Quando scoppia lo decide il caso e non si vede da niente: di solito tra 15 e
// 50 secondi, ogni tanto prestissimo o tardissimo, così non ci si abitua.
const miccia = () => {
  const r = Math.random(), [a, b] = r < .15 ? [6, 15] : r < .85 ? [15, 50] : [50, 75];
  return (a + Math.random() * (b - a)) * 1000;
};
// il ticchettio cambia velocità a caso ogni pochi secondi, senza legame con lo scoppio
const RITMI = [700, 520, 380, 260];
const BOMB = `<svg class="bomb" viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="104" r="94" fill="var(--lemon)"/>
  <circle cx="92" cy="120" r="58" fill="#1d0a0e"/>
  <path d="M60 104a34 34 0 0 1 30-30" stroke="#fff" stroke-opacity=".25" stroke-width="9" stroke-linecap="round" fill="none"/>
  <rect x="104" y="52" width="30" height="24" rx="6" transform="rotate(38 119 64)" fill="#55252e"/>
  <path d="M128 52c8-16 18-16 22-14" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round" fill="none"/>
  <g class="spark"><circle cx="150" cy="38" r="10" fill="var(--orange)"/><circle cx="150" cy="38" r="4.5" fill="#fff"/></g>
</svg>`;

const g = {
  id: 'bomba', min: 3, max: 30, name: 'Passa la bomba', color: 'lemon', meta: 'Da 3 · parole veloci, scoppio a sorpresa',
  icon: T.icon('<circle cx="44" cy="58" r="34"/><rect x="58" y="16" width="18" height="16" rx="4" transform="rotate(38 67 24)"/><circle cx="86" cy="12" r="8"/>'),
  rules: '<ol><li>Esce una sfida, per esempio “Una cosa rossa” o “Una parola che contiene CA”.</li><li>Chi ha il telefono dice una parola giusta e lo passa a chi sta alla sua destra.</li><li>Niente ripetizioni: se sbagli, devi dirne un’altra prima di passarlo.</li><li>La bomba scoppia a sorpresa, nessuno sa quando: chi ha il telefono in mano perde il round.</li></ol>'
};

g.start = () => {
  const c = Object.assign({ m: 'cat' }, T.get('bomba', {}));
  T.view(T.screen(g.name, `<div class="set">
    <div class="blk"><span>Sfida</span>${T.seg('m', [['cat', 'Categoria'], ['sil', 'Sillaba'], ['let', 'Lettera iniziale']], c.m)}</div>
  </div>${BOMB}<p class="nota">La miccia è <b>a sorpresa</b>: può scoppiare dopo pochi secondi o dopo più di un minuto.</p>`, `<button class="btn big" id="go">Accendi la miccia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { m: T.segv('m') || 'cat' };
      T.set('bomba', cfg); play(cfg);
    };
  });
};

const prompt = m =>
  m === 'sil' ? ['Una parola che contiene', T.pick(T.data.sillabe)]
  : m === 'let' ? ['Una parola che inizia con', T.pick(T.data.lettere)]
  : ['Di\' qualcosa di questa categoria', T.deck('bomba', T.data.ruota).next()];

const play = cfg => {
  const [k, t] = prompt(cfg.m);
  const t0 = Date.now(), fine = t0 + miccia(), cambia = () => Date.now() + 2000 + Math.random() * 5000;
  let id = null, hi = false, ritmo = T.pick(RITMI), dopo = cambia();
  const loop = () => {
    const ora = Date.now();
    if (ora >= fine - 5) return boom();
    if (ora >= dopo) { ritmo = T.pick(RITMI.filter(x => x !== ritmo)); dopo = cambia(); }
    hi = !hi; T.tone(hi ? 1200 : 900, .03, 'square', .08);
    id = setTimeout(loop, Math.min(ritmo, fine - ora));
  };
  T.view(T.screen(g.name,
    `<div class="card" style="--c:var(--lemon);min-height:0"><span class="k">${T.esc(k)}</span><span class="t">${T.esc(t)}</span></div>${BOMB}<p class="lead">Di' una parola e passa il telefono a destra!</p>`,
    ''), () => { loop(); return () => clearTimeout(id); });
};

const boom = () => {
  T.boom(); T.buzz([500, 100, 500]);
  T.view(`<div class="boom shake"><h2>BOOM!</h2><p class="say">Ha perso chi ha il telefono in mano</p></div>
    <div class="actions wrap"><button class="btn big" id="again">Altro round</button><button class="btn alt" id="set">Impostazioni</button></div>`, el => {
    el.querySelector('#again').onclick = () => play(T.get('bomba', { m: 'cat' }));
    el.querySelector('#set').onclick = g.start;
  });
};

T.add(g);
}
