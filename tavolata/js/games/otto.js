{
// Otto matto: il gioco di carte tradizionale (di nessuno), con le carte
// francesi. Sulla carta in mezzo si risponde con lo stesso seme o lo stesso
// numero; l'8 va su tutto e fa scegliere il seme; vince chi resta senza
// carte. Un telefono solo: la mano si vede solo dopo "Vedi le tue carte",
// poi il telefono passa. Con le carte speciali il 2 fa pescare due (si
// risponde con un altro 2), l'asso fa saltare il turno, il fante cambia
// giro. La partita resta salvata (tavolata:otto), le scelte in tavolata:otto:opz.
const SEMI = { p: ['♠', 'picche'], c: ['♥', 'cuori'], f: ['♣', 'fiori'], q: ['♦', 'quadri'] };
const VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NOMI = { A: 'asso', J: 'fante', Q: 'donna', K: 're' };
const COL = ['lemon', 'sky', 'pink', 'mint', 'orange', 'lilac', 'sand', 'coral'];
const val = k => k.slice(0, -1), sem = k => k.slice(-1);
// \uFE0E: il seme resta un carattere, non diventa un'emoji colorata
const simbolo = s => SEMI[s][0] + '\uFE0E';
const rosso = s => s === 'c' || s === 'q';
const nome = k => `${NOMI[val(k)] || val(k)} di ${SEMI[sem(k)][1]}`;
// la carta piccola dentro le frasi (7♥) e quella disegnata
const kk = k => `<b class="kk${rosso(sem(k)) ? ' r' : ''}" role="img" aria-label="${nome(k)}">${val(k)}${simbolo(sem(k))}</b>`;
const faccia = k => `<b aria-hidden="true">${val(k)}</b><i aria-hidden="true">${simbolo(sem(k))}</i>`;
// in mano: per seme, dall'asso al re, e gli 8 in fondo (si trovano subito)
const ordine = k => (val(k) === '8' ? 100 : 'pcfq'.indexOf(sem(k)) * 20) + VAL.indexOf(val(k));
const speciale = k => ['2', 'A', 'J'].includes(val(k));

const g = {
  id: 'otto', min: 2, max: 8, name: 'Otto matto', color: 'sky', meta: 'Da 2 a 8 · carte coperte, l\'8 cambia seme',
  icon: T.icon('<path fill-rule="evenodd" d="M28 6h44a11 11 0 0 1 11 11v66a11 11 0 0 1-11 11H28a11 11 0 0 1-11-11V17A11 11 0 0 1 28 6zM37 34a13 13 0 1 0 26 0a13 13 0 1 0-26 0zM44 34a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM35 64a15 15 0 1 0 30 0a15 15 0 1 0-30 0zM43 64a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"/>'),
  rules: '<ol><li>Sulla carta in mezzo rispondi con lo <b>stesso seme</b> o lo <b>stesso numero</b>.</li><li>L\'<b>8 è matto</b>: va su tutto e scegli tu il seme.</li><li>Nessuna va bene? <b>Pesca</b>: se la carta pescata va bene la giochi, se no passi.</li><li>Vince chi resta <b>senza carte</b>. Con le carte speciali il <b>2</b> fa pescare due (si risponde con un altro 2), l\'<b>asso</b> fa saltare il turno, il <b>fante</b> cambia giro.</li></ol><p>Il telefono passa di mano: le tue carte si vedono solo quando c\'è il tuo nome.</p>'
};
const salva = s => T.set('otto', s);
const piano = matchMedia('(prefers-reduced-motion: reduce)');

g.start = () => {
  const s = T.get('otto');
  if (!s || !s.nomi || s.fase === 'fine') return setup();
  T.view(T.screen(g.name, `<div class="who"><p class="lead">C'è una partita a metà</p><p class="n">${s.nomi.map(T.esc).join(', ')}</p><p>Riprendete da dove eravate?</p></div>`,
    `<button class="btn big" id="via">Continua la partita</button><button class="btn alt" id="nuova">Nuova partita</button>`), el => {
    // il telefono può essere in altre mani: prima la copertina, poi le carte
    el.querySelector('#via').onclick = () => {
      if (s.fase !== 'copri') { s.riprendi = s.fase; s.fase = 'copri'; }
      mostra(s);
    };
    el.querySelector('#nuova').onclick = setup;
  });
};

const setup = () => {
  const c = Object.assign({ n: 4, spec: true }, T.get('otto:opz', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(8, c.n)), 2, 8)}
    <label class="row" for="spec"><span>Carte speciali<small>Il 2 fa pescare due, l'asso fa saltare il turno, il fante cambia giro</small></span>${T.sw('spec', c.spec)}</label>
  </div><p class="nota">7 carte a testa (<b>5</b> se siete più di 4). Le carte si guardano solo al proprio turno.</p>`,
  `<button class="btn big" id="go">Distribuisci</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), spec = T.on('spec');
      T.set('otto:opz', { n, spec });
      mostra(mano(T.names(n), spec));
    };
  });
};

// una mano nuova: le carte, la prima in mezzo (niente 8, e niente carte
// speciali se ci sono: non tocca a nessuno subirle) e chi comincia
const mano = (nomi, spec, vinte = nomi.map(() => 0), primo = T.rnd(nomi.length)) => {
  const m = T.shuffle(Object.keys(SEMI).flatMap(s => VAL.map(v => v + s)));
  const quante = nomi.length > 4 ? 5 : 7;
  const mani = nomi.map(() => m.splice(-quante));
  let i = m.length - 1;
  while (i > 0 && (val(m[i]) === '8' || (spec && speciale(m[i])))) i--;
  const prima = m.splice(i, 1)[0];
  return { nomi, spec, mani, mazzo: m, pila: [prima], seme: sem(prima), tocca: primo, primo, verso: 1, pesca: 0, pescata: null, fase: 'copri', log: `Si comincia: in mezzo c'è ${kk(prima)}`, nota: '', fermi: 0, vinte, vinto: -1 };
};

const cima = s => s.pila[s.pila.length - 1];
const dopo = (s, passi = 1) => { const n = s.nomi.length; return ((s.tocca + passi * s.verso) % n + n) % n; };
const chi = (s, i = s.tocca) => `<b>${T.esc(s.nomi[i])}</b>`;
// va bene: col 2 da pagare solo un altro 2; se no stesso seme, stesso numero o un 8
const va = (s, k) => s.pesca ? val(k) === '2' : val(k) === '8' || sem(k) === s.seme || val(k) === val(cima(s));
// dopo aver pescato si può giocare solo la carta pescata
const buona = (s, k) => (s.pescata ? k === s.pescata : true) && va(s, k);
const puoPescare = s => s.mazzo.length > 0 || s.pila.length > 1;

// finito il mazzo, gli scarti (tranne quella in cima) si rimescolano
const pescaUna = s => {
  if (!s.mazzo.length && s.pila.length > 1) { const c = s.pila.pop(); s.mazzo = T.shuffle(s.pila); s.pila = [c]; }
  return s.mazzo.pop() || null;
};

// il turno passa a j (in due, dopo un asso, j è ancora chi ha giocato)
const passa = (s, j) => {
  const i = s.tocca;
  if (s.mani[i].length === 1) s.log += `. ${chi(s, i)} ha <b>una carta sola</b>!`;
  s.pescata = null; s.riprendi = null;
  if (j === i) { s.fase = 'mano'; return; }
  s.nota = ''; s.tocca = j; s.fase = 'copri';
};

const gioca = (s, k) => {
  const i = s.tocca, m = s.mani[i];
  m.splice(m.indexOf(k), 1); s.pila.push(k); s.seme = sem(k); s.fermi = 0; s.nota = '';
  s.log = `${chi(s)} ${s.pescata ? 'pesca e gioca' : 'gioca'} ${kk(k)}`;
  if (!m.length) { s.vinto = i; s.vinte[i]++; s.fase = 'fine'; s.pescata = null; return; }
  if (val(k) === '8') { s.fase = 'seme'; s.pescata = null; return; }
  let passi = 1;
  if (s.spec && val(k) === '2') { s.pesca += 2; s.log += `: ${chi(s, dopo(s))} pesca ${s.pesca} o risponde con un 2`; }
  if (s.spec && val(k) === 'A') {
    passi = 2; s.log += `: ${chi(s, dopo(s))} salta il turno`;
    if (s.nomi.length === 2) s.nota = `${chi(s, dopo(s))} salta il turno: tocca ancora a te`;
  }
  if (s.spec && val(k) === 'J' && s.nomi.length > 2) { s.verso = -s.verso; s.log += ': il giro cambia verso'; }
  passa(s, dopo(s, passi));
};

const scegli = (s, x) => {
  s.seme = x;
  s.log = `${chi(s)} gioca ${kk(cima(s))} e sceglie <b class="kk${rosso(x) ? ' r' : ''}">${simbolo(x)} ${SEMI[x][1]}</b>`;
  passa(s, dopo(s));
};

const pesca = s => {
  if (s.pesca) {
    let n = 0;
    for (; n < s.pesca; n++) { const k = pescaUna(s); if (!k) break; s.mani[s.tocca].push(k); }
    s.log = `${chi(s)} pesca ${n === 1 ? 'una carta' : n + ' carte'} e passa`;
    s.pesca = 0; s.fermi = 0;
    return passa(s, dopo(s));
  }
  const k = pescaUna(s);
  if (!k) return passo(s);
  s.mani[s.tocca].push(k); s.pescata = k; s.fermi = 0; s.nota = '';
};

// passo senza giocare: se nessuno può più né giocare né pescare (tutte le
// carte in mano) dopo un giro intero vince chi ne ha di meno
const passo = s => {
  const pescato = !!s.pescata;
  s.log = `${chi(s)} ${pescato ? 'pesca e passa' : 'passa'}`;
  if (!pescato && !puoPescare(s) && ++s.fermi >= s.nomi.length) {
    const meno = Math.min(...s.mani.map(m => m.length));
    s.vinto = s.mani.findIndex(m => m.length === meno); s.vinte[s.vinto]++;
    s.fase = 'fine'; s.bloccata = true; return;
  }
  passa(s, dopo(s));
};

const suona = k => {
  if (val(k) === '8') { T.tone(784, .09); setTimeout(() => T.tone(1046, .12), 90); }
  else if (speciale(k)) { T.tone(392, .1, 'square', .07); setTimeout(() => T.tone(523, .1, 'square', .07), 80); }
  else T.tone(587, .07);
  T.buzz(15);
};

const mostra = (s, nuova) => {
  salva(s);
  if (s.fase === 'fine') return fine(s);
  if (s.fase === 'copri') return copri(s, nuova);
  if (s.fase === 'seme') return sceltaSeme(s);
  return turno(s);
};

// chi gioca, con quante carte ha (in giallo chi tocca, cerchiato chi ne ha una)
const giocatori = s => `<ul class="otto-gioc">${s.nomi.map((x, j) =>
  `<li class="${j === s.tocca ? 'ora' : ''}${s.mani[j].length === 1 ? ' una' : ''}" style="--c:var(--${COL[j % COL.length]})">${T.esc(x)} <b>${s.mani[j].length}</b></li>`).join('')}</ul>`;
// in mezzo: il mazzo (con quante ne restano), la carta in cima e, dopo un 8, il seme scelto
const tavolo = (s, nuova) => {
  const c = cima(s);
  return `<div class="otto-tav"><div class="oc dorso" role="img" aria-label="Mazzo: ${s.mazzo.length} carte"><span>${s.mazzo.length}</span></div>
    <div class="oc${rosso(sem(c)) ? ' r' : ''}${nuova && !piano.matches ? ' nuova' : ''}" role="img" aria-label="In mezzo: ${nome(c)}">${faccia(c)}</div>
    ${val(c) === '8' ? `<p class="otto-seme${rosso(s.seme) ? ' r' : ''}">Seme<b>${simbolo(s.seme)}</b>${SEMI[s.seme][1]}</p>` : ''}</div>`;
};

// la copertina tra un turno e l'altro: si vede cos'è successo, non le carte
const copri = (s, nuova) => T.view(T.screen(g.name, `${giocatori(s)}${tavolo(s, nuova)}
  <p class="otto-log" aria-live="polite">${s.log}</p>
  <div class="who corto"><p class="lead">Passa il telefono ${T.ad(s.nomi[s.tocca])}</p><p class="n">${T.esc(s.nomi[s.tocca])}</p></div>`,
  `<button class="btn big" id="vedi">Vedi le tue carte</button>`), el => {
  el.querySelector('.stage').classList.add('otto');
  el.querySelector('#vedi').onclick = () => { s.fase = s.riprendi || 'mano'; s.riprendi = null; mostra(s); };
});

const turno = s => {
  const m = s.mani[s.tocca].slice().sort((a, b) => ordine(a) - ordine(b));
  const ok = m.filter(k => buona(s, k));
  let sel = s.pescata && buona(s, s.pescata) ? s.pescata : null;
  const c = cima(s);
  const nota = () => {
    if (s.nota) return s.nota;
    if (s.pesca) return ok.length ? `Rispondi con un <b>2</b> o pesca <b>${s.pesca}</b> carte` : `Niente 2: devi pescare <b>${s.pesca}</b> carte`;
    if (s.pescata) return ok.length ? `Hai pescato ${kk(s.pescata)}: giocala o tienila` : `Hai pescato ${kk(s.pescata)}: non va bene, passa`;
    if (!ok.length) return puoPescare(s) ? 'Nessuna carta va bene: <b>pesca</b>' : 'Nessuna carta va bene e il mazzo è finito: <b>passa</b>';
    const seme = `<b class="kk${rosso(s.seme) ? ' r' : ''}">${simbolo(s.seme)} ${SEMI[s.seme][1]}</b>`;
    return val(c) === '8' ? `Serve ${seme}. L'8 va su tutto` : `Serve ${seme} o un <b>${val(c)}</b>. L'8 va su tutto`;
  };
  const azioni = () => {
    const vai = sel ? `<button class="btn" id="gioca">Gioca ${kk(sel)}</button>` : '<button class="btn" id="gioca" disabled>Tocca una carta</button>';
    if (s.pesca) return ok.length ? `<div class="pair"><button class="btn alt" id="pesca">Pesca ${s.pesca}</button>${vai}</div>` : `<button class="btn big" id="pesca">Pesca ${s.pesca} carte</button>`;
    if (s.pescata) return ok.length ? `<div class="pair"><button class="btn alt" id="passo">Tienila e passa</button>${vai}</div>` : '<button class="btn big" id="passo">Passa</button>';
    if (ok.length) return puoPescare(s) ? `<div class="pair"><button class="btn alt" id="pesca">Pesca</button>${vai}</div>` : vai;
    return puoPescare(s) ? '<button class="btn big" id="pesca">Pesca una carta</button>' : '<button class="btn big" id="passo">Passa</button>';
  };
  const col = m.length > 18 ? 7 : m.length > 10 ? 6 : 5;
  T.view(T.screen(g.name, `${giocatori(s)}${tavolo(s)}
    <p class="otto-nota" aria-live="polite">${nota()}</p>
    <div class="otto-mano" style="--col:${col}">${m.map(k => {
      const si = ok.includes(k);
      return `<button class="oc${rosso(sem(k)) ? ' r' : ''}${k === sel ? ' sel' : ''}${k === s.pescata ? ' pescata' : ''}" data-k="${k}" aria-label="${nome(k)}${si ? '' : ': non va'}" ${si ? `aria-pressed="${k === sel}"` : 'aria-disabled="true"'}>${faccia(k)}</button>`;
    }).join('')}</div>`, `<div id="az">${azioni()}</div>`), el => {
    // da tre righe di carte in su le due in mezzo si rimpiccioliscono: anche a 360x640 con 8 giocatori non si scorre
    el.querySelector('.stage').classList.add('otto', ...(Math.ceil(m.length / col) >= 3 ? ['fitta'] : []));
    const az = el.querySelector('#az');
    const fai = () => {
      const b = (id, fn) => { const x = az.querySelector('#' + id); if (x) x.onclick = fn; };
      b('gioca', () => { if (!sel) return; suona(sel); gioca(s, sel); mostra(s, true); });
      b('pesca', () => { T.tone(330, .07, 'triangle'); T.buzz(10); pesca(s); mostra(s); });
      b('passo', () => { T.tone(262, .08, 'triangle'); passo(s); mostra(s); });
    };
    fai();
    el.querySelectorAll('.otto-mano .oc').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (!ok.includes(k)) {
        T.tone(150, .1); T.buzz(30);
        if (!piano.matches) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
        return;
      }
      // toccata due volte: si gioca
      if (sel === k) { suona(k); gioca(s, k); return mostra(s, true); }
      sel = k; T.tone(660, .03);
      el.querySelectorAll('.otto-mano .oc').forEach(x => {
        const su = x.dataset.k === k;
        x.classList.toggle('sel', su);
        if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', su);
      });
      az.innerHTML = azioni(); fai();
    });
  });
};

const sceltaSeme = s => {
  const m = s.mani[s.tocca], quanti = x => m.filter(k => sem(k) === x && val(k) !== '8').length;
  T.view(T.screen(g.name, `<div class="who corto"><p class="lead">L'8 è matto</p><p class="n">Che seme vuoi?</p></div>
    <div class="otto-semi">${Object.keys(SEMI).map(x => `<button class="btn alt${rosso(x) ? ' r' : ''}" data-seme="${x}"><i aria-hidden="true">${simbolo(x)}</i>${SEMI[x][1]}<small>${quanti(x) ? `ne hai ${quanti(x)}` : 'non ne hai'}</small></button>`).join('')}</div>`), el => {
    el.querySelectorAll('[data-seme]').forEach(b => b.onclick = () => {
      T.tone(880, .1); scegli(s, b.dataset.seme); mostra(s);
    });
  });
};

const fine = s => {
  if (!s.suonato) { [523, 659, 784, 1046].forEach((f, q) => setTimeout(() => T.tone(f, .15), q * 110)); T.buzz([40, 40, 80]); s.suonato = true; salva(s); }
  T.view(T.screen(g.name, `<div class="who"><p class="lead">${s.bloccata ? 'Nessuno può più giocare' : 'Senza carte!'}</p><p class="n vince" style="--c:var(--${COL[s.vinto % COL.length]})">${T.esc(s.nomi[s.vinto])}</p><p>${s.bloccata ? 'Ha meno carte di tutti: vince la mano' : 'Ha vinto la mano'}</p></div>
    <p class="nota">Mani vinte</p><ul class="res">${s.nomi.map((x, j) => `<li class="${j === s.vinto ? 'y' : ''}">${T.esc(x)} <b class="num">${s.vinte[j]}</b></li>`).join('')}</ul>`,
  `<button class="btn big" id="ancora">Un'altra mano</button><button class="btn alt" id="set">Cambia giocatori</button>`), el => {
    // l'altra mano la comincia il vicino di chi ha cominciato questa
    el.querySelector('#ancora').onclick = () => mostra(mano(s.nomi, s.spec, s.vinte, (s.primo + 1) % s.nomi.length));
    el.querySelector('#set').onclick = setup;
  });
};

T.add(g);
}
