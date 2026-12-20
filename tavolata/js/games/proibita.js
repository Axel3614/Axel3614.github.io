{
const g = {
  id: 'proibita', min: 4, max: 30, squadre: true, name: 'Parola proibita', color: 'orange', meta: 'A squadre · spiega senza dire le parole vietate',
  icon: T.icon('<circle cx="50" cy="50" r="40"/><rect x="18" y="43" width="64" height="14" rx="7" fill="var(--c)" style="fill:var(--c)"/>'),
  rules: '<ol><li>Due squadre. A turno, uno della squadra prende il telefono e fa indovinare la parola ai compagni.</li><li>Non può dire la parola né le cinque vietate scritte sotto, nemmeno un pezzo. Niente gesti, niente “fa rima con…”.</li><li><b>Indovinata</b> vale un punto. Se scappa una <b>vietata</b>, o se si dice <b>passo</b>, il punto va agli avversari.</li><li>Quando finisce il tempo tocca all’altra squadra. Vince chi arriva prima al traguardo.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ t: 60, goal: 20 }, T.get('proibita', {}));
  T.view(T.screen(g.name, `<div class="set">
    <div class="blk"><span>Tempo per turno</span>${T.seg('t', [[45, '45 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']], c.t)}</div>
    <div class="blk"><span>Si vince a</span>${T.seg('goal', [[10, '10 punti'], [20, '20 punti'], [30, '30 punti']], c.goal)}</div>
  </div><p class="lead">Dividetevi in due squadre e sedetevi alternati, così il telefono passa da una squadra all'altra.</p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { t: +(T.segv('t') || 60), goal: +(T.segv('goal') || 20) };
      T.set('proibita', cfg);
      match(cfg);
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
    prev = score.slice();
    let left = cfg.t, card = deck.next(), id = null, got = 0, loro = 0;
    const draw = () => `<div class="tab" style="--c:var(--orange)"><p class="tw">${T.esc(card[0])}</p><ul>${card[1].map(x => `<li>${T.esc(x)}</li>`).join('')}</ul></div>`;
    T.view(T.screen(g.name, `<div class="timer" id="tm">${left}</div><p class="got">A voi <b id="got">0</b> · a loro <b id="loro">0</b></p><div id="card" class="spot">${draw()}</div>`,
      `<div class="actions three" style="padding:0"><button class="btn alt" id="pa">Passo</button><button class="btn" id="vi" style="background:var(--red);color:#fff">Vietata!</button><button class="btn" id="ok">Indovinata</button></div>`, false), el => {
      const box = el.querySelector('#card'), tm = el.querySelector('#tm');
      // il punto è di chi spiega o, se è vietata o passa, degli avversari
      const next = (presa, vietata) => {
        if (presa) { score[team]++; got++; } else { score[1 - team]++; loro++; }
        T.tone(presa ? 880 : vietata ? 160 : 330, .12, vietata ? 'sawtooth' : 'sine', .15);
        if (vietata) T.buzz([80, 40, 80]);
        card = deck.next(); box.innerHTML = draw();
        T.mark(box, presa);
        el.querySelector('#got').textContent = got; el.querySelector('#loro').textContent = loro;
      };
      el.querySelector('#ok').onclick = () => next(true);
      el.querySelector('#vi').onclick = () => next(false, true);
      el.querySelector('#pa').onclick = () => next(false);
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
    // dopo il primo turno c'è un punteggio da non perdere: indietro chiede prima di uscire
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

T.add(g);
}
