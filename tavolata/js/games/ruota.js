{
const g = {
  id: 'ruota', min: 2, max: 30, name: 'Ruota delle lettere', color: 'sky', meta: 'Da 2 · parole contro il tempo',
  icon: T.icon('<circle cx="50" cy="50" r="13"/>' + [...Array(10).keys()].map(i => { const a = i * Math.PI / 5; return `<circle cx="${(50 + 36 * Math.cos(a)).toFixed(1)}" cy="${(50 + 36 * Math.sin(a)).toFixed(1)}" r="9"/>`; }).join('')),
  rules: '<ol><li>Esce una categoria, per esempio “Un animale”.</li><li>Chi è di turno dice una parola della categoria che inizia con una lettera ancora libera, poi tocca quella lettera.</li><li>La lettera si spegne e tocca al prossimo, con il tempo che riparte.</li><li>Se il tempo finisce prima che tocchi una lettera, sei fuori.</li><li>L’ultimo che resta vince il round, e il primo a <b>3 round</b> vince la partita. Se finiscono le lettere si riparte con meno secondi.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: T.count(2), t: 10 }, T.get('ruota', {}));
  if (T.players().length >= 2) c.n = T.players().length;
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', c.n, 2, 30)}
    <div class="blk"><span>Secondi per turno</span>${T.seg('t', [[6, '6'], [8, '8'], [10, '10'], [15, '15']], c.t)}</div>
  </div><p class="lead">Di' una parola della categoria che inizia con una lettera libera, poi tocca la lettera.</p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { n: T.num('n'), t: +(T.segv('t') || 10) };
      T.set('ruota', cfg); play(cfg);
    };
  });
};

const play = cfg => {
  T.inCorso = true;   // anche il primo giro: indietro lo mette in pausa
  const names = T.names(cfg.n), deck = T.deck('ruota', T.data.ruota), L = T.data.lettere;
  const vinti = names.map(() => 0);
  let alive, cur, letters, cat, sec, left, run = false, id = null, beep = 0;

  const stop = () => { clearInterval(id); id = null; run = false; };
  const wheel = () => L.map((l, i) => {
    const a = i / L.length * 2 * Math.PI - Math.PI / 2;
    return `<button class="l" data-l="${l}" style="left:${(50 + 41 * Math.cos(a)).toFixed(2)}%;top:${(50 + 41 * Math.sin(a)).toFixed(2)}%"${letters.has(l) ? '' : ' disabled'}>${l}</button>`;
  }).join('');

  const render = (msg, label) => T.view(T.screen(g.name,
    `<div class="cat">${T.esc(cat)}</div>
     <div class="turn"><span id="tm">${msg}</span><b id="tn">${T.esc(names[alive[cur]])}</b></div>
     <div class="wheel">${wheel()}<div class="mid" id="mid" style="--p:${left / sec}"><span id="sec">${Math.ceil(left)}</span></div></div>
     <p class="out">${names.map((nm, i) => alive.includes(i) ? T.esc(nm) : `<s>${T.esc(nm)}</s>`).join(' · ')}</p>`,
    `<button class="btn big" id="go">${label}</button>`), el => {
    el.querySelectorAll('.l').forEach(b => b.onclick = () => tap(b));
    const go = el.querySelector('#go');
    go.onclick = () => {
      go.hidden = true;
      el.querySelector('#tm').textContent = 'Tocca ' + T.ad(names[alive[cur]]);
      left = sec; beep = 0; run = true;
      id = setInterval(tick, 100);
    };
    return stop;
  });

  const tick = () => {
    left -= .1;
    const s = document.getElementById('sec'), m = document.getElementById('mid');
    if (s) s.textContent = Math.max(0, Math.ceil(left));
    if (m) m.style.setProperty('--p', Math.max(0, left / sec));
    const k = Math.ceil(left);
    if (left <= 3 && k > 0 && k !== beep) { beep = k; T.tone(880, .07, 'square', .12); }
    if (left <= 0) out();
  };

  const tap = b => {
    const l = b.dataset.l;
    if (!run || !letters.has(l)) return;
    letters.delete(l); b.disabled = true;
    T.tone(660, .06);
    cur = (cur + 1) % alive.length;
    if (!letters.size) {
      stop(); letters = new Set(L); sec = Math.max(4, sec - 2); left = sec;
      render(`Lettere finite! Si riparte con ${sec} secondi. Tocca ${T.ad(names[alive[cur]])}`, 'Via!');
      return;
    }
    left = sec; beep = 0;
    document.getElementById('tn').textContent = names[alive[cur]];
    document.getElementById('tm').textContent = 'Tocca ' + T.ad(names[alive[cur]]);
  };

  const out = () => {
    stop();
    T.buzz([200, 80, 200]); T.tone(150, .5, 'sawtooth', .2);
    const gone = alive[cur];
    alive.splice(cur, 1);
    if (cur >= alive.length) cur = 0;
    if (alive.length === 1) return win();
    left = sec;
    render(`${T.esc(names[gone])} è fuori! Ora tocca ${T.ad(names[alive[cur]])}`, 'Continua');
  };

  const win = () => {
    const j = alive[0], finita = ++vinti[j] >= 3;
    T.inCorso = !finita;
    [523, 659, 784].forEach((f, i) => setTimeout(() => T.tone(f, .2), i * 150));
    T.view(T.screen(g.name,
      `<div class="who"><p class="lead">${finita ? 'Vince la partita' : 'Vince il round'}</p><p class="n">${T.esc(names[j])}</p><p>Categoria: ${T.esc(cat)}</p></div>
       <p class="fase giorno">${finita ? 'Round vinti' : 'Vince chi arriva a 3'}</p>
       <ul class="res${names.length > 6 ? ' tanti' : ''}">${names.map((x, k) => `<li class="${k === j ? 'y' : ''}">${T.esc(x)} <b class="num">${vinti[k]}</b></li>`).join('')}</ul>`,
      `<button class="btn big" id="again">${finita ? 'Nuova partita' : 'Nuovo round'}</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => finita ? play(cfg) : round();
      el.querySelector('#set').onclick = g.start;
    });
  };

  const round = () => {
    alive = names.map((_, i) => i); cur = T.rnd(alive.length);
    letters = new Set(L); cat = deck.next(); sec = cfg.t; left = sec;
    render('Comincia', 'Via!');
  };

  round();
};

T.add(g);
}
