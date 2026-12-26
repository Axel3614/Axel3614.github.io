{
// Otto matto: il gioco di carte tradizionale (di nessuno), con le carte
// francesi. Sulla carta in mezzo si risponde con lo stesso seme o lo stesso
// numero; l'8 va su tutto e fa scegliere il seme; vince chi resta senza
// carte. Un telefono solo (la mano si vede solo dopo "Vedi le tue carte", poi il
// telefono passa) o ognuno col suo (rete.js). Con le carte speciali il 2 fa pescare due (si
// risponde con un altro 2), l'asso fa saltare il turno, il fante cambia
// giro. La partita resta salvata (tavolata:otto), le scelte in tavolata:otto:opz.
const SEMI = { p: ['♠', 'picche'], c: ['♥', 'cuori'], f: ['♣', 'fiori'], q: ['♦', 'quadri'] };
const VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const COL = ['lemon', 'sky', 'pink', 'mint', 'orange', 'lilac', 'sand', 'coral'];
const val = k => k.slice(0, -1), sem = k => k.slice(-1);
// \uFE0E: il seme resta un carattere, non diventa un'emoji colorata
const simbolo = s => SEMI[s][0] + '\uFE0E';
const rosso = s => s === 'c' || s === 'q';
const nome = k => T.fra.nome(val(k), sem(k));
// la carta piccola dentro le frasi (7♥) e quella disegnata
const kk = k => `<b class="kk${rosso(sem(k)) ? ' r' : ''}" role="img" aria-label="${nome(k)}">${val(k)}${simbolo(sem(k))}</b>`;
// nelle frasi (T.frase): una carta, o il solo seme dopo un 8
const pezzo = k => k.length > 1 ? kk(k) : `<b class="kk${rosso(k) ? ' r' : ''}">${simbolo(k)} ${SEMI[k][1]}</b>`;
const faccia = k => T.fra.svg(val(k), sem(k));
// in mano: per seme, dall'asso al re, e gli 8 in fondo (si trovano subito)
const ordine = k => (val(k) === '8' ? 100 : 'pcfq'.indexOf(sem(k)) * 20) + VAL.indexOf(val(k));
const speciale = k => ['2', 'A', 'J'].includes(val(k));

const g = {
  id: 'otto', aiuti: 'Quelle che non vanno si spengono', min: 2, max: 8, telefoni: true, name: 'Otto matto', color: 'sky', meta: 'Da 2 a 8 · carte coperte, l\'8 cambia seme',
  icon: T.icon('<path fill-rule="evenodd" d="M28 6h44a11 11 0 0 1 11 11v66a11 11 0 0 1-11 11H28a11 11 0 0 1-11-11V17A11 11 0 0 1 28 6zM37 34a13 13 0 1 0 26 0a13 13 0 1 0-26 0zM44 34a6 6 0 1 0 12 0a6 6 0 1 0-12 0zM35 64a15 15 0 1 0 30 0a15 15 0 1 0-30 0zM43 64a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"/>'),
  rules: '<ol><li>Sulla carta in mezzo rispondi con lo <b>stesso seme</b> o lo <b>stesso numero</b>.</li><li>L\'<b>8 è matto</b>: va su tutto e scegli tu il seme.</li><li>Nessuna va bene? <b>Pesca</b>: se la carta pescata va bene la giochi, se no passi.</li><li>Vince chi resta <b>senza carte</b>. Con le carte speciali il <b>2</b> fa pescare due (si risponde con un altro 2), l\'<b>asso</b> fa saltare il turno, il <b>fante</b> cambia giro.</li></ol><p>Con un telefono solo le tue carte si vedono quando c\'è il tuo nome.</p>'
};
const salva = s => { if (!T.rete.ospite(s)) T.set('otto', s); };
const piano = matchMedia('(prefers-reduced-motion: reduce)');

g.start = () => {
  const s = T.get('otto');
  if (!s || !s.nomi || s.fase === 'fine') return setup();
  // il telefono può essere in altre mani: prima la copertina, poi le carte
  T.riprendi(g, s, () => {
    if (!s.rete && s.fase !== 'copri') { s.riprendi = s.fase; s.fase = 'copri'; }
    mostra(s);
  }, setup);
};
// chi ha aperto la stanza e ha ricaricato la pagina: dritto alle carte (T.rete.torna)
g.riprendi = () => { const s = T.get('otto'); if (s && s.rete) mostra(s); else g.start(); };

const setup = () => {
  const c = Object.assign({ n: 4, spec: true }, T.get('otto:opz', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(8, c.n)), 2, 8)}
    <label class="row" for="spec"><span>Carte speciali<small>Il 2 fa pescare due, l'asso fa saltare il turno, il fante cambia giro</small></span>${T.sw('spec', c.spec)}</label>${T.rete.riga(c.tel)}
  </div><p class="nota">7 carte a testa (<b>5</b> se siete più di 4). <span class="un-tel">Le carte si guardano solo al proprio turno.</span></p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), spec = T.on('spec'), tel = T.on('tel');
      T.set('otto:opz', { n, spec, tel });
      if (tel) T.rete.apri(g, 2, (nomi, ids, io, stanza) => mostra({ ...mano(nomi, spec), rete: { stanza, ids } })); else mostra(mano(T.names(n), spec));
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
  return { nomi, spec, mani, mazzo: m, pila: [prima], seme: sem(prima), tocca: primo, primo, verso: 1, pesca: 0, pescata: null, fase: 'copri', log: `Si comincia: in mezzo c'è [${prima}]`, nota: '', fermi: 0, vinte, vinto: -1 };
};

const cima = s => s.pila[s.pila.length - 1];
const dopo = (s, passi = 1) => { const n = s.nomi.length; return ((s.tocca + passi * s.verso) % n + n) % n; };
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
  if (s.mani[i].length === 1) s.log += `. @${i} ha *una carta sola*!`;
  s.pescata = null; s.riprendi = null;
  if (j === i) { s.fase = 'mano'; return; }
  s.nota = ''; s.tocca = j; s.fase = 'copri';
};

const gioca = (s, k) => {
  const i = s.tocca, m = s.mani[i];
  m.splice(m.indexOf(k), 1); s.pila.push(k); s.seme = sem(k); s.fermi = 0; s.nota = '';
  s.log = `@${i} ${s.pescata ? 'pesca e gioca' : 'gioca'} [${k}]`;
  if (!m.length) { s.vinto = i; s.vinte[i]++; s.fase = 'fine'; s.pescata = null; return; }
  if (val(k) === '8') { s.fase = 'seme'; s.pescata = null; return; }
  let passi = 1;
  if (s.spec && val(k) === '2') { s.pesca += 2; s.log += `: @${dopo(s)} pesca ${s.pesca} o risponde con un 2`; }
  if (s.spec && val(k) === 'A') {
    passi = 2; s.log += `: @${dopo(s)} salta il turno`;
    if (s.nomi.length === 2) s.nota = `@${dopo(s)} salta il turno: tocca ancora a te`;
  }
  if (s.spec && val(k) === 'J' && s.nomi.length > 2) { s.verso = -s.verso; s.log += ': il giro cambia verso'; }
  passa(s, dopo(s, passi));
};

const scegli = (s, x) => {
  s.seme = x;
  s.log = `@${s.tocca} gioca [${cima(s)}] e sceglie [${x}]`;
  passa(s, dopo(s));
};

const pesca = s => {
  if (s.pesca) {
    let n = 0;
    for (; n < s.pesca; n++) { const k = pescaUna(s); if (!k) break; s.mani[s.tocca].push(k); }
    s.log = `@${s.tocca} pesca ${n === 1 ? 'una carta' : n + ' carte'} e passa`;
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
  s.log = `@${s.tocca} ${pescato ? 'pesca e passa' : 'passa'}`;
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
  const mossa = m => { g.mossa(s, m); mostra(s, m < PESCA); };
  if (s.rete) return T.rete.partita(g, s, mossa);
  if (s.fase === 'copri') return copri(s, nuova);
  g.disegna(s, s.tocca, mossa);
};
g.disegna = (s, j, mossa) => s.fase === 'fine' ? fine(s) : s.fase === 'seme' && j === s.tocca ? sceltaSeme(s, mossa) : turno(s, j, mossa);
// la mossa è un numero: il posto della carta nella mano, o una di queste (SEME + 0-3: il seme dopo un 8)
const PESCA = 900, PASSO = 901, SEME = 910;
g.mossa = (s, m) => {
  const k = s.mani[s.tocca][m], x = 'pcfq'[m - SEME];
  if (s.fase === 'seme') { if (x) scegli(s, x); }
  else if (m === PESCA) { if (s.pesca || !s.pescata && puoPescare(s)) pesca(s); }
  else if (m === PASSO) { if (s.pescata || !puoPescare(s)) passo(s); }
  else if (k && buona(s, k)) gioca(s, k);
};
// per chi non risponde (T.rete.partita): una carta che va, se no pesca, se no passa
g.caso = s => {
  if (s.fase === 'seme') return SEME + T.rnd(4);
  const l = s.mani[s.tocca].map((k, i) => buona(s, k) ? i : -1).filter(i => i >= 0);
  return l.length ? T.pick(l) : s.pesca || !s.pescata && puoPescare(s) ? PESCA : PASSO;
};
// agli altri non si dice che carta hai pescato; quello che non si vede non si manda (600 caratteri in tutto)
g.nascondi = (s, j) => ({ pescata: j === s.tocca ? s.pescata : null, pila: [...(s.pila.length > 1 ? [''] : []), cima(s)], spec: undefined, verso: undefined, primo: undefined, fermi: undefined, riprendi: undefined, vinte: s.fase === 'fine' ? s.vinte : undefined });

// chi gioca, con quante carte ha (in giallo chi tocca, cerchiato chi ne ha una)
const giocatori = s => `<ul class="otto-gioc">${s.nomi.map((x, j) =>
  `<li class="${j === s.tocca ? 'ora' : ''}${s.mani[j].length === 1 ? ' una' : ''}" style="--c:var(--${COL[j % COL.length]})">${T.esc(x)} <b>${s.mani[j].length}</b></li>`).join('')}</ul>`;
// in mezzo: il mazzo (con quante ne restano), la carta in cima e, dopo un 8, il seme scelto
const tavolo = (s, nuova) => {
  const c = cima(s);
  return `<div class="otto-tav"><div class="oc dorso" role="img" aria-label="Mazzo: ${s.mazzo.length} carte"><span>${s.mazzo.length}</span></div>
    <div class="oc${nuova && !piano.matches ? ' nuova' : ''}" role="img" aria-label="In mezzo: ${nome(c)}">${faccia(c)}</div>
    ${val(c) === '8' ? `<p class="otto-seme${rosso(s.seme) ? ' r' : ''}">Seme<b>${simbolo(s.seme)}</b>${SEMI[s.seme][1]}</p>` : ''}</div>`;
};

// la copertina tra un turno e l'altro: si vede cos'è successo, non le carte
const copri = (s, nuova) => T.view(T.screen(g.name, `${giocatori(s)}${tavolo(s, nuova)}
  <p class="otto-log" aria-live="polite">${T.frase(s.log, s.nomi, pezzo)}</p>
  <div class="who corto"><p class="lead">Passa il telefono ${T.ad(s.nomi[s.tocca])}</p><p class="n">${T.esc(s.nomi[s.tocca])}</p></div>`,
  `<button class="btn big" id="vedi">Vedi le tue carte</button>`), el => {
  el.querySelector('.stage').classList.add('otto');
  el.querySelector('#vedi').onclick = () => { s.fase = s.riprendi || 'mano'; s.riprendi = null; mostra(s); };
});

// le carte di j. Ognuno col suo telefono la mano si vede sempre, e si gioca solo quando tocca
const turno = (s, j, mossa) => {
  const tel = T.rete.tel(s), mio = j === s.tocca && s.fase !== 'seme';
  const m = s.mani[j].slice().sort((a, b) => ordine(a) - ordine(b));
  const ok = mio ? m.filter(k => buona(s, k)) : [];
  const boh = ok.length || !T.opz.aiuti;   // senza aiuti non si dice se qualcosa va
  let sel = T.opz.aiuti && s.pescata && buona(s, s.pescata) ? s.pescata : null;
  const c = cima(s);
  const nota = () => {
    if (s.nota) return T.frase(s.nota, s.nomi, pezzo);
    if (s.pesca) return boh ? `Rispondi con un <b>2</b> o pesca <b>${s.pesca}</b> carte` : `Niente 2: devi pescare <b>${s.pesca}</b> carte`;
    if (s.pescata) return boh ? `Hai pescato ${kk(s.pescata)}: giocala o tienila` : `Hai pescato ${kk(s.pescata)}: non va bene, passa`;
    if (!ok.length && (T.opz.aiuti || !puoPescare(s))) return puoPescare(s) ? 'Nessuna carta va bene: <b>pesca</b>' : 'Nessuna carta va bene e il mazzo è finito: <b>passa</b>';
    const seme = pezzo(s.seme);
    return val(c) === '8' ? `Serve ${seme}. L'8 va su tutto` : `Serve ${seme} o un <b>${val(c)}</b>. L'8 va su tutto`;
  };
  const azioni = () => {
    if (!mio) return T.rete.tocca(s, j);
    const vai = sel ? `<button class="btn" id="gioca">Gioca ${kk(sel)}</button>` : '<button class="btn" id="gioca" disabled>Tocca una carta</button>';
    if (s.pesca) return boh ? `<div class="pair"><button class="btn alt" id="pesca">Pesca ${s.pesca}</button>${vai}</div>` : `<button class="btn big" id="pesca">Pesca ${s.pesca} carte</button>`;
    if (s.pescata) return boh ? `<div class="pair"><button class="btn alt" id="passo">Tienila e passa</button>${vai}</div>` : '<button class="btn big" id="passo">Passa</button>';
    if (ok.length || boh && puoPescare(s)) return puoPescare(s) ? `<div class="pair"><button class="btn alt" id="pesca">Pesca</button>${vai}</div>` : vai;
    return puoPescare(s) ? '<button class="btn big" id="pesca">Pesca una carta</button>' : '<button class="btn big" id="passo">Passa</button>';
  };
  const col = m.length > 18 ? 7 : m.length > 10 ? 6 : m.length > 8 ? 5 : 4;
  T.view(T.screen(g.name, `${giocatori(s)}${tavolo(s, tel && / gioca /.test(s.log))}
    <p class="otto-nota" aria-live="polite">${mio ? `${tel ? '<b class="te">Tocca a te!</b> ' : ''}${nota()}` : T.frase(s.log, s.nomi, pezzo)}</p>
    <div class="otto-mano" style="--col:${col}">${m.map(k => {
      const si = ok.includes(k);
      return `<button class="oc${k === sel ? ' sel' : ''}${k === s.pescata ? ' pescata' : ''}" data-k="${k}" aria-label="${nome(k)}${si || !mio ? '' : ': non va'}" ${!mio ? 'disabled' : si ? `aria-pressed="${k === sel}"` : 'aria-disabled="true"'}>${faccia(k)}</button>`;
    }).join('')}</div>`, `<div id="az">${azioni()}</div>`), el => {
    const stage = el.querySelector('.stage'), troppo = () => document.documentElement.scrollHeight > innerHeight;
    stage.classList.add('otto');
    // non si scorre: se non ci sta si rimpiccioliscono le due carte in mezzo, poi quelle in mano
    if (troppo()) stage.classList.add('fitta');
    for (let c = col; c < 7 && troppo(); c++) stage.querySelector('.otto-mano').style.setProperty('--col', c + 1);
    if (!mio) return;
    const az = el.querySelector('#az');
    const gioc = k => { suona(k); mossa(s.mani[j].indexOf(k)); };
    const fai = () => {
      const b = (id, fn) => { const x = az.querySelector('#' + id); if (x) x.onclick = fn; };
      b('gioca', () => { if (sel) gioc(sel); });
      b('pesca', () => { T.tone(330, .07, 'triangle'); T.buzz(10); mossa(PESCA); });
      b('passo', () => { T.tone(262, .08, 'triangle'); mossa(PASSO); });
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
      if (sel === k) return gioc(k);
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

const sceltaSeme = (s, mossa) => {
  const m = s.mani[s.tocca], quanti = x => m.filter(k => sem(k) === x && val(k) !== '8').length;
  T.view(T.screen(g.name, `<div class="who corto"><p class="lead">L'8 è matto</p><p class="n">Che seme vuoi?</p></div>
    <div class="otto-semi">${Object.keys(SEMI).map(x => `<button class="btn alt${rosso(x) ? ' r' : ''}" data-seme="${x}"><i aria-hidden="true">${simbolo(x)}</i>${SEMI[x][1]}<small>${quanti(x) ? `ne hai ${quanti(x)}` : 'non ne hai'}</small></button>`).join('')}</div>`, T.rete.tel(s) ? T.rete.tocca(s, s.tocca) : ''), el => {
    el.querySelectorAll('[data-seme]').forEach(b => b.onclick = () => {
      T.tone(880, .1); mossa(SEME + 'pcfq'.indexOf(b.dataset.seme));
    });
  });
};

const fine = s => {
  if (!s.suonato) { [523, 659, 784, 1046].forEach((f, q) => setTimeout(() => T.tone(f, .15), q * 110)); T.buzz([40, 40, 80]); s.suonato = true; salva(s); }
  T.view(T.screen(g.name, `<div class="who"><p class="lead">${s.bloccata ? 'Nessuno può più giocare' : 'Senza carte!'}</p><p class="n vince" style="--c:var(--${COL[s.vinto % COL.length]})">${T.esc(s.nomi[s.vinto])}</p><p>${s.bloccata ? 'Ha meno carte di tutti: vince la mano' : 'Ha vinto la mano'}</p></div>
    <p class="nota">Mani vinte</p><ul class="res">${s.nomi.map((x, j) => `<li class="${j === s.vinto ? 'y' : ''}">${T.esc(x)} <b class="num">${s.vinte[j]}</b></li>`).join('')}</ul>`,
  T.rete.ospite(s) ? '<p class="tocca">Aspetta la prossima mano</p>' : `<button class="btn big" id="ancora">Un'altra mano</button><button class="btn alt" id="set">Cambia giocatori</button>`), el => {
    if (T.rete.ospite(s)) return;
    // l'altra mano la comincia il vicino di chi ha cominciato questa
    el.querySelector('#ancora').onclick = () => mostra({ ...mano(s.nomi, s.spec, s.vinte, (s.primo + 1) % s.nomi.length), rete: s.rete });
    el.querySelector('#set').onclick = setup;
  });
};

T.add(g);
}
