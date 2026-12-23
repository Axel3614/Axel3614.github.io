{
// Nomi, cose, città (0.27.0), a scena. Ognuno col suo telefono: si scrive sul suo, chi finisce dice
// Stop, poi i punti li fa l'app e il tavolo corregge toccando le risposte. Con un telefono solo si
// scrive su un foglio: il telefono dà la lettera, il tempo e tiene i punti.
const LETTERE = 'ABCDEFGILMNOPRSTV', RESTANO = 10, TEMPO = 180;   // decide lo Stop; i 3 minuti sono per chi si incanta
const CLASSICHE = ['Nomi', 'Cose', 'Città', 'Animali', 'Mestieri', 'Frutta e verdura'];
const TANTE = [...CLASSICHE, 'Personaggi famosi', 'Film e serie', 'Cose da mangiare', 'Sport e giochi'];
const SORPRESA = [...TANTE, 'Cose in cucina', 'Cose in valigia', 'Cantanti', 'Marche', 'Parti del corpo', 'Cose che volano', 'Parole d\'amore', 'Regali', 'Cose rosse', 'Paesi del mondo', 'Verbi', 'Cose da spiaggia', 'Cose a scuola', 'Fiori e piante', 'Cose che fanno paura', 'Insulti gentili'];

const { nuda } = T;

const g = {
  id: 'nomicose', min: 2, max: 16, name: 'Nomi, cose, città', color: 'lemon', meta: 'Da 2 a 16 · una lettera, tante categorie',
  icon: T.icon('<path d="M18 8h50l16 16v68H18z" opacity=".45"/><path d="M28 34h34v7H28zM28 52h44v7H28zM28 70h26v7H28z"/>'),
  rules: '<ol><li>Esce una <b>lettera</b>: per ogni categoria scrivi una parola che comincia così.</li><li>Chi le ha tutte dice <b>Stop!</b> Gli altri hanno ancora 10 secondi.</li><li><b>10 punti</b> a ogni parola giusta, <b>5</b> se l\'ha scritta anche un altro, <b>20</b> se l\'hai solo tu.</li><li>Le parole che l\'app non conosce le decidete voi: <b>Sì</b> o <b>No</b>. Toccando una parola si cambia idea.</li></ol>',
  cosa: 'scrivono sul loro'
};
g.righe = c => `<div class="blk"><span>Categorie</span>${T.seg('cat', [['c', 'Classiche'], ['t', 'Tante'], ['s', 'A sorpresa']], c.cat || 'c')}</div>
  ${T.segAuto('Quante lettere?', 'giri', [[3, '3'], [5, '5'], [8, '8']], c.giri)}`;
g.auto = { giri: [[0, 5], [9, 4], [12, 3]] };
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

// La parola va bene? 'no': lettera sbagliata, o una lettera sola (l'utente, 2026-12-24: «ho messo solo la lettera e, e mi ha
// dato 10 punti»). 'forse': non è negli elenchi (data/nomicose.js), lo decide il tavolo («erba non è né frutta né verdura»).
// Le categorie senza elenco (personaggi, film…) non finiscono mai: lì vale, e chi non è d'accordo tocca.
const ARTICOLI = ['il', 'lo', 'la', 'i', 'gli', 'le', 'l', 'un', 'uno', 'una'];
const spezza = t => { const w = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean); return w.length > 1 && ARTICOLI.includes(w[0]) ? w.slice(1) : w; };
// «mele» è come «mela», «funghi» come «fungo»; i nomi e le città sono precisi
const precisa = cat => cat === 'Nomi' || cat === 'Città', radice = (w, cat) => precisa(cat) || w.length < 4 ? w : w.replace(/h?[aeiou]+$/, '');
const elenchi = {}, elenco = cat => { const d = T.data.elenchiDi[cat]; return elenchi[cat] = elenchi[cat] || d && new Set([...d[0].flatMap(x => T.data.elenchi[x]), ...d[1].flatMap(x => T.data.cat[x] || [])].map(t => spezza(t).map(w => radice(w, cat)).join(''))); };
const giudizio = (cat, t, l) => {
  const n = nuda(t), w = spezza(t).map(x => radice(x, cat)), e = elenco(cat), inizia = n.startsWith(l) || cat === 'Città' && t.toLowerCase().trim().startsWith(l);
  if (!inizia || n.length < 2 || !/[aeiouy]/.test(n) || /^(.)\1+$/.test(n)) return 'no';
  return !e || e.has(w.join('')) || w.length > 1 && cat !== 'Città' && e.has(w[0]) ? 'si' : 'forse';
};
g.giudizio = giudizio;   // per le prove
// i punti di ogni risposta: x = [testo, cosa ha deciso il tavolo (null: niente)]; i: la categoria
const dice = (st, i, x) => giudizio(st.cat[i], x[0], st.l.toLowerCase());
const vale = (st, i, x) => !!x && (x[1] === null ? dice(st, i, x) === 'si' : x[1]);
const dubbia = (st, i, x) => !!x && x[1] === null && dice(st, i, x) === 'forse';
// chi ha scritto la stessa parola di k: una riga sola, e un tocco vale per tutti loro
const stessa = (c, k) => c.map((_, q) => q).filter(q => c[q] && (q === k || nuda(c[q][0]) && nuda(c[q][0]) === nuda(c[k][0])));
const conta = st => {
  st.p = st.nomi.map(() => 0);
  st.v = st.r1.map((c, i) => {
    const buone = c.filter(x => vale(st, i, x));
    return c.map((x, k) => {
      const n = !vale(st, i, x) ? 0 : buone.length === 1 ? 20 : buone.filter(y => nuda(y[0]) === nuda(x[0])).length > 1 ? 5 : 10;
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
  if (c && st.r1 && st.r1[c] && st.r1[c][k]) { const v = !vale(st, +c, st.r1[c][k]); stessa(st.r1[c], +k).forEach(q => { st.r1[c][q][1] = v; }); conta(st); return 'resta'; }
  // una parola che l'app non conosce: vale o no, per tutti quelli che l'hanno scritta
  const [, dc, dk, si] = /^d (\d+) (\d+) ([01])$/.exec(x) || [];
  if (dc && st.r1 && st.r1[dc] && st.r1[dc][dk]) { stessa(st.r1[dc], +dk).forEach(q => { st.r1[dc][q][1] = si === '1'; }); st.suono = si === '1' ? 'si' : 'no'; conta(st); return 'resta'; }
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
  // quelle decise restano al loro posto: se sparissero, chi sta toccando prenderebbe la parola dopo
  const forse = j === null ? [] : st.r1.flatMap((c, i) => c.flatMap((x, k) => x && dice(st, i, x) === 'forse' && stessa(c, k)[0] === k ? [[i, k, x[0], x[1], stessa(c, k).map(q => T.esc(st.nomi[q])).join(', ')]] : []));
  const righe = j === null
    ? `<p class="nota">Leggete a turno e contate: 10 giusta, 5 doppia, 20 solo tua</p><ul class="res conta5" data-vivo>${st.nomi.map((x, k) => `<li><span>${T.esc(x)}</span><button class="ib" data-x="p ${k} -5" aria-label="Meno 5">−5</button><b class="num">${st.p[k]}</b><button class="ib" data-x="p ${k} 5" aria-label="Più 5">+5</button></li>`).join('')}</ul>`
    : `<div class="nc-punti" data-vivo>${forse.length ? `<div class="nc-forse"><h3>Valgono?</h3>${forse.map(([i, k, t, v, chi]) => `<div><p><b>${T.esc(t)}</b><small>${st.cat[i]} · ${chi}</small></p><button data-x="d ${i} ${k} 1" class="si" aria-pressed="${v === true}" aria-label="${T.esc(t)}: sì, vale">Sì</button><button data-x="d ${i} ${k} 0" class="no" aria-pressed="${v === false}" aria-label="${T.esc(t)}: no">No</button></div>`).join('')}</div>` : ''}<p class="nota"><b>Non siete d'accordo?</b> Toccate la parola</p>${st.cat.map((c, i) => `<section><h3>${c}</h3>${st.r1[i].map((x, k) => x && stessa(st.r1[i], k)[0] === k ? `<button data-x="no ${i} ${k}" class="${dubbia(st, i, x) ? 'boh' : st.v[i][k] ? '' : 'zero'}"><small>${stessa(st.r1[i], k).map(q => T.esc(st.nomi[q])).join(', ')}</small><span>${T.esc(x[0])}</span><b>${dubbia(st, i, x) ? '?' : st.v[i][k]}</b></button>` : '').join('') || '<p>Nessuno</p>'}</section>`).join('')}
        ${T.punteggi(st, st.p.map((n, k) => `+${n} = ${n + st.punti[k]}`))}</div>`;
  return [`${testa(st)}${grande(st)}${righe}`,
    capo ? `<button class="btn big" id="ok" data-x="ok">${st.giro < st.cfg.giri ? 'Un\'altra lettera' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', el => { el.querySelector('.stage').classList.add('alto'); }];
};
T.scena.gioco(g);
}
