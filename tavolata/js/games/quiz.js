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
  id: 'quiz', min: 4, max: 30, squadre: true, name: 'Rubaquiz', color: 'coral', meta: 'Da 4 · quiz a squadre, chi sbaglia si fa rubare',
  icon: T.icon('<path d="M50 6 61 36h32L67 55l10 31-27-19-27 19 10-31L7 36h32z"/>'),
  rules: '<ol><li>Due o più squadre. A turno, una squadra risponde a una <b>domanda</b> con tre risposte.</li><li>Giusta? <b>2 punti</b>.</li><li>Sbagliata o tempo finito? La squadra dopo può <b>rubare</b>: sceglie tra quelle rimaste e prende <b>1 punto</b>.</li><li>Vince chi arriva per primo al traguardo.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ sq: 2, cat: 'Tutte', fino: 10, t: 30 }, T.get('quiz', {}));
  const keys = Object.keys(T.data.quiz);
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(4)}
    <div class="blk"><span>Squadre</span>${T.seg('sq', [[2, '2'], [3, '3'], [4, '4']], c.sq)}</div>
    <div class="blk"><span>Domande</span>${T.seg('cat', [['Tutte', 'Tutte'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <div class="blk"><span>Punti per vincere</span>${T.seg('fino', [[10, '10'], [15, '15'], [20, '20']], c.fino)}</div>
    <div class="blk"><span>Secondi per rispondere</span>${T.seg('secondi', [[20, '20'], [30, '30'], [0, 'Senza tempo']], c.t)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { sq: +(T.segv('sq') || 2), cat: T.segv('cat') || 'Tutte', fino: +(T.segv('fino') || 10), t: +(T.segv('secondi') || 0) };
      T.set('quiz', cfg); squadre(cfg);
    };
  });
};

// con abbastanza nomi le squadre si fanno a caso (si può rimescolare)
const squadre = cfg => {
  const p = T.players();
  if (p.length < cfg.sq * 2) return partita(cfg, null);
  const membri = SQ.slice(0, cfg.sq).map(() => []);
  T.shuffle(p).forEach((x, k) => membri[k % cfg.sq].push(x));
  T.view(T.screen(g.name, `<p class="fase giorno">Le squadre</p><div class="teams">${membri.map((l, j) => `<div class="team" style="--c:var(--${SQ[j].c});--i:${j}"><h3>${SQ[j].nome}</h3><ul>${l.map((x, k) => `<li style="--j:${k}">${T.esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`,
    `<button class="btn big" id="via">Via con le domande</button><button class="btn alt" id="mix">Rimescola</button>`), el => {
    el.querySelector('#via').onclick = () => partita(cfg, membri);
    el.querySelector('#mix').onclick = () => squadre(cfg);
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
  const sq = SQ.slice(0, cfg.sq), punti = sq.map(() => 0);
  const una = cfg.cat !== 'Tutte' && T.data.quiz[cfg.cat];
  const voci = una ? T.data.quiz[cfg.cat].map(d => [cfg.cat, d]) : Object.entries(T.data.quiz).flatMap(([k, l]) => l.map(d => [k, d]));
  const mazzo = T.deck('quiz:' + (una ? cfg.cat : 'Tutte'), voci);
  let turno = T.rnd(sq.length);
  T.inCorso = true;
  const tabellone = attiva => `<div class="tabq">${sq.map((s, j) => `<span class="${j === attiva ? 'on' : ''}" style="--c:var(--${s.c})"><small>${s.nome}</small><b>${punti[j]}</b></span>`).join('')}</div>`;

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

T.add(g);
}
