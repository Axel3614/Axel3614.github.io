{
// Nomi, cose, città (0.27.0), a scena. Ognuno col suo telefono: si scrive sul suo, chi finisce dice
// Stop, poi i punti li fa l'app e il tavolo corregge toccando le risposte. Con un telefono solo si
// scrive su un foglio: il telefono dà la lettera, il tempo e tiene i punti.
const LETTERE = 'ABCDEFGILMNOPRSTV', RESTANO = 10, TEMPO = 180;   // decide lo Stop; i 3 minuti sono per chi si incanta
const CLASSICHE = ['Nomi', 'Cose', 'Città', 'Animali', 'Mestieri', 'Frutta e verdura'];
const TANTE = [...CLASSICHE, 'Personaggi famosi', 'Film e serie', 'Cose da mangiare', 'Sport e giochi'];
const SORPRESA = [...TANTE, 'Cose in cucina', 'Cose in valigia', 'Cantanti', 'Marche', 'Parti del corpo', 'Cose che volano', 'Parole d\'amore', 'Regali', 'Cose rosse', 'Paesi del mondo', 'Verbi', 'Cose da spiaggia', 'Cose a scuola', 'Fiori e piante', 'Cose che fanno paura', 'Insulti gentili'];

// per confrontare le risposte: senza accenti, articoli e maiuscole
const nuda = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^(il|lo|la|i|gli|le|un|uno|una) |^(l|un)['’]/, '').replace(/[^a-z0-9]/g, '');

const g = {
  id: 'nomicose', min: 2, max: 12, name: 'Nomi, cose, città', color: 'lemon', meta: 'Da 2 a 12 · una lettera, tante categorie',
  icon: T.icon('<path d="M18 8h50l16 16v68H18z" opacity=".45"/><path d="M28 34h34v7H28zM28 52h44v7H28zM28 70h26v7H28z"/>'),
  rules: '<ol><li>Esce una <b>lettera</b>: per ogni categoria scrivi una parola che comincia così.</li><li>Chi le ha tutte dice <b>Stop!</b> Gli altri hanno ancora 10 secondi.</li><li><b>10 punti</b> a ogni parola giusta, <b>5</b> se l\'ha scritta anche un altro, <b>20</b> se l\'hai solo tu.</li><li>Una parola non vale? Toccatela e si toglie.</li></ol>',
  cosa: 'scrivono sul loro'
};
g.righe = c => `<div class="blk"><span>Categorie</span>${T.seg('cat', [['c', 'Classiche'], ['t', 'Tante'], ['s', 'A sorpresa']], c.cat || 'c')}</div>
  <div class="blk"><span>Quante lettere?</span>${T.seg('giri', [[3, '3'], [5, '5'], [8, '8']], c.giri || 5)}</div>`;
g.leggi = () => ({ cat: T.segv('cat') || 'c', giri: +(T.segv('giri') || 5) });

const lettera = st => {
  if (st.usate.length >= LETTERE.length) st.usate = '';
  st.l = T.pick([...LETTERE].filter(x => !st.usate.includes(x))); st.usate += st.l;
  st.giro++; st.fase = 'pronti'; st.fine = null; st.stop = -1;
  st.cat = st.cfg.cat === 's' ? T.shuffle(SORPRESA).slice(0, 6) : st.cfg.cat === 't' ? TANTE : CLASSICHE;
  st.segreto = { t: st.nomi.map(() => []) }; st.resi = null;
  return true;
};
g.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0, usate: '' }; lettera(st); return st; };
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); st.segreto.t.push([]); if (st.fase === 'punti') { st.r1.forEach(c => c.push(null)); st.p.push(0); } };

// i punti di ogni risposta: x = [testo, cosa ha deciso il tavolo (se l'ha toccata)]
const vale = (st, x) => !!x && (x[1] === null ? nuda(x[0]).startsWith(st.l.toLowerCase()) : x[1]);
// chi ha scritto la stessa parola di k: una riga sola, e un tocco vale per tutti loro
const stessa = (c, k) => c.map((_, q) => q).filter(q => c[q] && (q === k || nuda(c[q][0]) && nuda(c[q][0]) === nuda(c[k][0])));
const conta = st => {
  st.p = st.nomi.map(() => 0);
  st.v = st.r1.map(c => {
    const buone = c.filter(x => vale(st, x));
    return c.map((x, k) => {
      const n = !vale(st, x) ? 0 : buone.length === 1 ? 20 : buone.filter(y => nuda(y[0]) === nuda(x[0])).length > 1 ? 5 : 10;
      st.p[k] += n;
      return n;
    });
  });
};
const pronte = st => {
  st.fase = 'punti'; st.fine = null;
  st.r1 = st.cat.map((_, c) => st.nomi.map((_, k) => st.segreto.t[k][c] ? [st.segreto.t[k][c], null] : null));
  conta(st);
  return true;
};
const ferma = (st, chi) => { st.fase = 'stop'; st.stop = chi; st.dura = RESTANO * 1000; st.fine = Date.now() + st.dura; st.suono = 'tempo'; return true; };
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'pronti') {
    if (x !== 'via' || !capo) return;
    st.fase = 'scrivi'; st.solo = j === null; st.suono = 'si';
    st.dura = TEMPO * 1000; st.fine = Date.now() + st.dura;
    return true;
  }
  if (st.fase === 'scrivi' || st.fase === 'stop' || st.fase === 'raccolta') {
    if (Array.isArray(x) && x[0] === 't' && j !== null && x.length <= st.cat.length + 2) {
      st.segreto.t[j] = x.slice(2).map(t => String(t).replace(/\s+/g, ' ').trim().slice(0, 30));
      // chi dice Stop le ha tutte
      if (x[1] === 1 && st.fase === 'scrivi' && st.segreto.t[j].filter(Boolean).length === st.cat.length) return ferma(st, j);
      // finito il tempo si aspettano tutti i telefoni, ma non all'infinito
      if (st.fase === 'raccolta') { st.resi[j] = true; if (st.nomi.every((_, k) => st.resi[k] || (st.via || []).includes(k))) return pronte(st); }
      return 'resta';
    }
    if (x === 'stop' && j === null && st.fase === 'scrivi') return ferma(st, -1);
    // col telefono solo gli ultimi 10 secondi si possono saltare: avete già posato le penne
    if (x !== 'tempo' && !(x === 'stop' && j === null && st.fase === 'stop')) return;
    // finito il tempo: ogni telefono manda quello che c'è scritto, poi si conta
    if (st.solo) { st.fase = 'punti'; st.fine = null; st.p = st.nomi.map(() => 0); return true; }
    if (st.fase !== 'raccolta') { st.fase = 'raccolta'; st.resi = st.nomi.map(() => false); st.dura = 8000; st.fine = Date.now() + st.dura; st.suono = 'tempo'; return true; }
    return pronte(st);
  }
  if (st.fase !== 'punti') return;
  const [, c, k] = /^no (\d+) (\d+)$/.exec(x) || [];
  if (c && st.r1 && st.r1[c] && st.r1[c][k]) { const v = !vale(st, st.r1[c][k]); stessa(st.r1[c], +k).forEach(q => { st.r1[c][q][1] = v; }); conta(st); return 'resta'; }
  const [, q, d] = /^p (\d+) (-?5)$/.exec(x) || [];
  if (q && j === null && +q < st.nomi.length) { st.p[q] = Math.max(0, st.p[q] + +d); return 'resta'; }
  if (x !== 'ok' || !capo) return;
  st.p.forEach((n, i) => { st.punti[i] += n; });
  if (st.giro < st.cfg.giri) return lettera(st);
  st.fase = 'fine'; st.finita = true; st.suono = 'vince';
  return true;
};

const testa = st => `<p class="fase giorno">Lettera ${st.giro} di ${st.cfg.giri}</p>`;
const grande = st => `<p class="lettera" aria-label="La lettera">${st.l}</p>`;
g.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const top = Math.max(...st.punti), w = st.nomi.filter((_, k) => st.punti[k] === top);
    return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${w.map(T.esc).join(' e ')}</p></div>${T.punteggi(st, st.punti, st.punti.indexOf(top))}`, T.fineTasti(capo)];
  }
  if (st.fase === 'pronti') return [`${testa(st)}<div class="who"><p class="lead">Le categorie</p><p>${st.cat.join(' · ')}</p>${j === null ? '<p>Ognuno le scrive su un foglio.</p>' : ''}</div>`,
    capo ? '<button class="btn big" id="via" data-x="via">Scopri la lettera</button>' : '<p class="tocca">La lettera la scopre chi ha aperto la stanza</p>'];
  const orologio = st.fine ? `<span class="timer num" id="tm" data-fine>${Math.ceil(st.dura / 1000)}</span>` : '';
  if (st.fase === 'raccolta') return [`${testa(st)}${grande(st)}<div class="who"><p class="n">Fermi tutti!</p><p>Si leggono le risposte</p></div>`, '', (el, tocca) => { setTimeout(() => tocca(['t', 0, ...T.bozza(`${st.r}-${st.giro}`)]), 0); }];
  if (st.fase === 'scrivi' || st.fase === 'stop') {
    if (j === null) return [`${testa(st)}${grande(st)}${orologio}<ul class="res">${st.cat.map(c => `<li>${c}</li>`).join('')}</ul>`,
      st.fase === 'scrivi' ? '<button class="btn big" id="stop" data-x="stop">Stop! Ho finito</button>' : '<p class="tocca io">Stop! Ultimi 10 secondi</p><button class="btn alt" id="giu" data-x="stop">Penne giù: contiamo</button>', el => { el.querySelector('.stage').classList.add('alto'); }];
    return [`<div class="nc-testa">${grande(st)}<div data-vivo>${orologio}${st.fase === 'stop' ? `<p class="nota"><b>${st.stop === j ? 'Hai detto Stop!' : `${T.esc(st.nomi[st.stop] || '')} ha finito!`}</b></p>` : ''}</div></div>
      <div class="nc">${st.cat.map((c, i) => `<label><span>${c}</span><input class="campo" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" placeholder="${st.l}…" data-i="${i}"></label>`).join('')}</div>`,
    '<button class="btn big" id="stop" disabled>Stop!</button>', (el, tocca) => {
      const k = `${st.r}-${st.giro}`, l = [...el.querySelectorAll('.nc input')], stop = el.querySelector('#stop');
      const mie = T.bozza(k), testi = () => l.map(x => x.value);
      const piene = () => { stop.disabled = l.some(x => !x.value.trim()); };
      l.forEach((x, i) => {
        x.value = mie[i] || '';
        x.oninput = () => { T.bozza(k, testi()); piene(); };
        x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); (l.slice(i + 1).find(y => !y.value) || l[i + 1] || x).focus(); } };
      });
      stop.onclick = () => { stop.disabled = true; stop.dataset.fermo = 1; tocca(['t', 1, ...testi()]); };
      piene();
      el.querySelector('.stage').classList.add('alto');
    }];
  }
  // i punti: col telefono solo si contano sui fogli
  const righe = j === null
    ? `<p class="nota">Leggete a turno e contate: 10 giusta, 5 doppia, 20 solo tua</p><ul class="res conta5" data-vivo>${st.nomi.map((x, k) => `<li><span>${T.esc(x)}</span><button class="ib" data-x="p ${k} -5" aria-label="Meno 5">−5</button><b class="num">${st.p[k]}</b><button class="ib" data-x="p ${k} 5" aria-label="Più 5">+5</button></li>`).join('')}</ul>`
    : `<p class="nota">Una non vale? Toccatela</p><div class="nc-punti" data-vivo>${st.cat.map((c, i) => `<section><h3>${c}</h3>${st.r1[i].map((x, k) => x && stessa(st.r1[i], k)[0] === k ? `<button data-x="no ${i} ${k}" class="${st.v[i][k] ? '' : 'zero'}"><small>${stessa(st.r1[i], k).map(q => T.esc(st.nomi[q])).join(', ')}</small><span>${T.esc(x[0])}</span><b>${st.v[i][k]}</b></button>` : '').join('') || '<p>Nessuno</p>'}</section>`).join('')}
        ${T.punteggi(st, st.p.map((n, k) => `+${n} = ${n + st.punti[k]}`))}</div>`;
  return [`${testa(st)}${grande(st)}${righe}`,
    capo ? `<button class="btn big" id="ok" data-x="ok">${st.giro < st.cfg.giri ? 'Un\'altra lettera' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', el => { el.querySelector('.stage').classList.add('alto'); }];
};
T.scena.gioco(g);
}
