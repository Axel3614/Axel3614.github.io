{
// Scopa: il gioco di carte tradizionale (di nessuno), con le 40 carte
// napoletane disegnate da noi (T.nap, in mazzi.js). Tre carte a testa e quattro
// sul tavolo: si prende la carta uguale o quelle che sommate fanno lo stesso
// numero; chi porta via tutto fa scopa. Regole in più (0.46.0, s.regole): asso piglia tutto, a quindici, napola, re bello. Finito il mazzo si contano carte,
// denari, settebello, primiera e scope: vince chi arriva a 11. Un telefono solo
// come in Briscola, o ognuno col suo (rete.js); in 4 a coppie, anche a Scopone
// (dieci carte a testa e niente sul tavolo: s.scopone). La partita resta
// salvata (tavolata:scopa).
const { kk, nome, carta } = T.nap;
const { COL, coppie, lati, sq, dopo, nomeSq } = T.coppie;
const TRAGUARDO = 11;
const vale = k => 'A234567FCR'.indexOf(k[0]) + 1;                                           // asso 1 … fante 8, cavallo 9, re 10
const PRIMIERA = { 7: 21, 6: 18, A: 16, 5: 15, 4: 14, 3: 13, 2: 12, F: 10, C: 10, R: 10 };
const ordine = k => vale(k) * 10 + 'cdbs'.indexOf(k[1]);
const e = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0];

// cosa si può prendere con k: la carta uguale se c'è (è la regola: si prende
// quella), se no tutte le somme giuste. La presa più ricca per prima. A quindici: la carta più quelle prese fanno 15.
// Asso piglia tutto: l'asso prende tutto, ma se sul tavolo c'è un altro asso prende solo quello
const ricca = l => l.reduce((t, k) => t + 1 + (k[1] === 'd' ? 2 : 0) + (k[0] === '7' ? 2 : 0) + (k === '7d' ? 9 : 0), 0);
const REGOLE = T.extra('scopa-esp', [['asso', 'Asso piglia tutto', 'L\'asso prende tutto il tavolo. Non vale come scopa'], ['quindici', 'Scopa a quindici', 'Prendi le carte che, con la tua, fanno 15'],
  ['napola', 'Napola', 'Asso, 2 e 3 di denari: 3 punti, e uno in più per ogni denaro di fila'], ['re', 'Re bello', 'Un punto a chi prende il re di denari']], 'Regole in più', 'Nessuna: la Scopa classica', { img: k => ({ asso: ['Ad'], quindici: ['7b', 'Fc'], napola: ['2d', '3d'], re: ['Rd'] })[k].map(c => carta(c)).join('') });
const tutto = (k, s) => !!(s.regole || {}).asso && k[0] === 'A' && !s.tavolo.some(x => x[0] === 'A');   // l'asso che piglia tutto
const prese = (k, s) => {
  const tav = s.tavolo, r = s.regole || {}, q = r.quindici;
  if (tutto(k, s)) return tav.length ? [[...tav]] : [];
  const uguali = q && !(r.asso && k[0] === 'A') ? [] : tav.filter(x => vale(x) === vale(k)).map(x => [x]), somme = [];
  const cerca = (i, resto, l) => {
    if (!resto) { somme.push(l); return; }
    for (let q = i; q < tav.length; q++) if (vale(tav[q]) <= resto) cerca(q + 1, resto - vale(tav[q]), [...l, tav[q]]);
  };
  if (!uguali.length) cerca(0, q ? 15 - vale(k) : vale(k), []);
  return [...uguali, ...somme].sort((a, b) => ricca(b) - ricca(a));
};

const salva = s => { if (!T.rete.ospite(s)) T.set('scopa', s); };
const g = {
  id: 'scopa', aiuti: 'Ti dico subito cosa prende ogni carta', min: 2, max: 4, squadre: 4, telefoni: true, name: 'Scopa', color: 'orange', meta: 'Da 2 a 4 · fino a 11 punti, in 4 anche Scopone',
  icon: T.icon('<path d="M45 2h10v38H45zM31 44h38v9H31zM31 57h10l-5 41H19zM45 57h10v41H45zM59 57h10l12 41H64z"/>'),
  rules: '<ol><li>Gioca una carta e prendi dal tavolo quella <b>uguale</b>, o quelle che <b>sommate</b> fanno lo stesso numero.</li><li>Non prendi niente? La tua carta <b>resta sul tavolo</b>.</li><li>Porti via <b>tutto</b>? È <b>scopa</b>: un punto!</li><li>Finito il mazzo, un punto a chi ha <b>più carte</b>, <b>più denari</b>, il <b>settebello</b> (7 di denari) e la <b>primiera</b>. Vince chi arriva a <b>11</b>.</li></ol><p>Se c\'è la carta uguale si prende quella, non la somma. Primiera: conta la carta migliore di ogni seme. Dalla migliore: <b>7, 6, asso</b>, 5, 4, 3, 2, figure. In 4 si gioca a coppie, anche a <b>Scopone</b>: dieci carte a testa e tavolo vuoto.</p>'
};

g.start = () => {
  const s = T.get('scopa');
  if (!s || !s.nomi || s.fase === 'conta' && s.vince >= 0) return setup();
  // il telefono può essere in altre mani: prima la copertina, poi le carte
  T.riprendi(g, s, () => { if (s.fase === 'mano') s.fase = 'copri'; mostra(s); }, setup);
};
// chi ha aperto la stanza e ha ricaricato la pagina: dritto alle carte (T.rete.torna)
g.riprendi = () => { const s = T.get('scopa'); if (s && s.rete) mostra(s); else g.start(); };

const setup = () => {
  const c = T.get('scopa:opz', {});
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(4, c.n || 2)), 2, 4)}${T.rete.riga(c.tel)}
    <label class="row" for="scopone"><span>Scopone<small>Solo in 4: dieci carte a testa e tavolo vuoto</small></span>${T.sw('scopone', c.scopone)}</label>${REGOLE.riga()}
  </div><p class="nota">Vince chi arriva a <b>${TRAGUARDO} punti</b>. <span class="un-tel">In 4 si gioca a coppie: <span data-coppie>${T.coppie.testo()}</span>.</span></p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    REGOLE.attacca();
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), tel = T.on('tel'), scopone = T.on('scopone'), r = REGOLE.leggi();
      T.set('scopa:opz', { n, tel, scopone });
      if (tel) T.rete.apri(g, 2, (nomi, ids, io, stanza) => mostra({ ...mano(nomi, null, undefined, scopone, r), rete: { stanza, ids } })); else mostra(mano(T.names(n), null, undefined, scopone, r));
    };
  });
};

// una mano nuova. Con tre o quattro re sul tavolo si ridanno le carte (nessuno potrebbe più fare scopa)
const mano = (nomi, tot, primo = T.rnd(nomi.length), scopone, regole = {}) => {
  const s = { regole, scopone: !!scopone && nomi.length === 4, nomi, tocca: primo, primo, fase: 'copri', ultimo: -1, nuova: '' };
  do { s.mazzo = T.shuffle(T.nap.tutte); s.tavolo = s.scopone ? [] : s.mazzo.splice(-4); } while (s.tavolo.filter(k => k[0] === 'R').length > 2);
  s.mani = nomi.map(() => s.mazzo.splice(s.scopone ? -10 : -3));
  s.prese = Array.from({ length: lati(s) }, () => []);
  s.scope = s.prese.map(() => 0); s.tot = tot || s.prese.map(() => 0);
  s.log = `Comincia @${primo}`;
  return s;
};

// porta via tutto il tavolo: scopa, ma non con l'ultima carta della mano
const scopa = (s, presa, k) => !!presa && !tutto(k, s) && presa.length === s.tavolo.length && (s.mazzo.length > 0 || s.mani.flat().length > 1);
// chi tocca gioca k e prende `presa` (niente: la carta resta sul tavolo)
const gioca = (s, k, presa) => {
  const j = s.tocca, q = sq(s, j);
  if (scopa(s, presa, k)) s.scope[q]++;
  s.mani[j].splice(s.mani[j].indexOf(k), 1);
  const vuote = s.mani.every(m => !m.length), ultima = vuote && !s.mazzo.length;
  s.nuova = '';
  if (presa) {
    s.tavolo = s.tavolo.filter(x => !presa.includes(x));
    s.prese[q].push(k, ...presa); s.ultimo = q;
    s.log = `@${j} prende ${e(presa.map(x => `[${x}]`))} con [${k}]`;
  } else { s.tavolo.push(k); s.nuova = k; s.log = `@${j} lascia [${k}] sul tavolo`; }
  s.tocca = dopo(s);
  if (ultima) return chiudi(s);
  if (vuote) { s.mani = s.nomi.map(() => s.mazzo.splice(-3)); s.log += '. Altre tre carte a testa'; }
  s.fase = 'copri';
};

// la primiera di un mucchio: la carta migliore di ogni seme; senza un seme non vale
const primiera = l => {
  const m = [...'cdbs'].map(x => Math.max(0, ...l.filter(k => k[1] === x).map(k => PRIMIERA[k[0]])));
  return m.every(Boolean) ? m.reduce((a, b) => a + b, 0) : 0;
};
// fine della mano: le carte rimaste vanno a chi ha preso per ultimo, poi i punti.
// s.conti: [voce, quanto per ogni lato, i punti di ogni lato]
const chiudi = s => {
  if (s.ultimo >= 0) s.prese[s.ultimo].push(...s.tavolo);
  s.tavolo = [];
  // il punto va a chi ne ha di più da solo: in pareggio a nessuno
  const uno = l => { const max = Math.max(...l); return l.map(x => x === max && max > 0 && l.filter(y => y === max).length === 1 ? 1 : 0); };
  const voce = (nome, f) => { const l = s.prese.map(f); return [nome, l, uno(l)]; };
  s.conti = [
    voce('Carte', l => l.length), voce('Denari', l => l.filter(k => k[1] === 'd').length),
    voce('Settebello', l => l.includes('7d') ? 1 : 0), voce('Primiera', primiera), ['Scope', s.scope, s.scope]
  ];
  const r = s.regole || {}, nap = l => { let n = 0; while (n < 10 && l.includes('A234567FCR'[n] + 'd')) n++; return n < 3 ? 0 : n; };
  if (r.re) s.conti.push(voce('Re bello', l => l.includes('Rd') ? 1 : 0));
  if (r.napola) { const l = s.prese.map(nap); s.conti.push(['Napola', l, l]); }
  s.punti = s.prese.map((_, q) => s.conti.reduce((t, c) => t + c[2][q], 0));
  s.tot = s.tot.map((x, q) => x + s.punti[q]);
  const max = Math.max(...s.tot);
  s.vince = max >= TRAGUARDO && s.tot.filter(x => x === max).length === 1 ? s.tot.indexOf(max) : -1;   // pari oltre gli 11: un'altra mano
  s.fase = 'conta';
};

const piano = matchMedia('(prefers-reduced-motion: reduce)');
const mostra = s => {
  salva(s);
  const mossa = m => { g.mossa(s, m); mostra(s); };
  if (s.rete) return T.rete.partita(g, s, mossa);
  if (s.fase === 'copri') return copri(s);
  g.disegna(s, s.tocca, mossa);
};
g.disegna = (s, j, mossa) => s.fase === 'conta' ? conta(s) : turno(s, j, mossa);
// la mossa è un numero: il posto della carta nella mano * 100 + quale presa
g.mossa = (s, m) => {
  const k = s.mani[s.tocca][Math.floor(m / 100)];
  if (k) { const l = prese(k, s); gioca(s, k, l[m % 100] || l[0]); }
};

g.caso = s => T.rnd(s.mani[s.tocca].length) * 100;   // per chi non risponde (T.rete.partita)

const titolo = s => s.scopone ? 'Scopone' : g.name;

// le carte sul tavolo. presa: quelle scelte, altre: quelle che si potrebbero prendere
const tavolo = (s, presa = [], altre = []) => s.tavolo.map(k => altre.includes(k)
  ? `<button class="oc np ${presa.includes(k) ? 'sel' : T.opz.aiuti ? 'puo' : ''}" data-t="${k}" aria-label="${nome(k)}" aria-pressed="${presa.includes(k)}">${T.nap.svg(k)}</button>`
  : carta(k, k === s.nuova && s.fase === 'copri' && !piano.matches ? ' nuova' : '')).join('')
  || `<p class="sco-vuoto">${s.fase === 'copri' && s.ultimo >= 0 ? '<b>Scopa!</b>' : 'Il tavolo è vuoto'}</p>`;
// da 6 carte in su il tavolo va su due righe; --col: quante per riga
const sco = (s, dentro, cl = '') => { const n = s.tavolo.length, due = n > 5; return `<div class="sco${due ? ' due' : ''}${cl}" style="--col:${Math.max(3, due ? Math.ceil(n / 2) : n)}"><div class="sco-tav" id="tav">${tavolo(s)}</div>${dentro}</div>`; };

// quante carte restano e le scope; sul proprio telefono (j) «tu» e gli altri, in coppia «voi» e «loro»
const conto = (s, j) => {
  const di = q => j === undefined ? nomeSq(s, q) : q === sq(s, j) ? (coppie(s) ? 'voi' : 'tu') : coppie(s) ? 'loro' : nomeSq(s, q);
  return `<p class="nota">${s.scopone ? `Carte in mano: <b>${s.mani[s.tocca].length}</b>` : `Mazzo: <b>${s.mazzo.length}</b>`}${s.scope.some(Boolean) ? ` · Scope: ${s.scope.map((x, q) => x ? `${di(q)} <b>${x}</b>` : '').filter(Boolean).join(', ')}` : ''}</p>`;
};

// la copertina tra un turno e l'altro: il tavolo e cos'è successo, non le carte in mano
const copri = s => T.view(T.screen(titolo(s), `${sco(s, '')}
  <p class="otto-log" aria-live="polite">${T.frase(s.log, s.nomi, kk)}</p>
  ${conto(s)}
  <div class="who corto"><p class="lead">Passa il telefono ${T.ad(s.nomi[s.tocca])}</p><p class="n">${T.esc(s.nomi[s.tocca])}</p></div>`,
  `<button class="btn big" id="vedi">Vedi le tue carte</button>`), el => {
  el.querySelector('.stage').classList.add('otto');
  el.querySelector('#vedi').onclick = () => { s.fase = 'mano'; mostra(s); };
});

// le carte di j. Ognuno col suo telefono la mano si vede sempre, e si gioca solo quando tocca
const turno = (s, j, mossa) => {
  const tel = T.rete.tel(s), mio = j === s.tocca;
  let sel = null, modi = [], q = 0;   // la carta toccata, le prese possibili e quella scelta
  const aiuti = T.opz.aiuti; let mie = [];   // senza aiuti le carte da prendere le trova chi gioca
  T.view(T.screen(titolo(s), sco(s, `<div class="otto-nota"><p id="no" aria-live="polite">${tel ? T.frase(s.log, s.nomi, kk) : 'Tocca una delle tue carte'}</p></div>${tel ? conto(s, j) : ''}
    <div class="sco-mano">${s.mani[j].slice().sort((a, b) => ordine(a) - ordine(b)).map(k => `<button class="oc np" data-k="${k}" aria-label="${nome(k)}" ${mio ? 'aria-pressed="false"' : 'disabled'}>${T.nap.svg(k)}</button>`).join('')}</div>`, (tel ? ' turno tel' : ' turno') + (s.mani[j].length > 5 ? ' piena file' : s.mani[j].length > 3 ? ' piena' : '')),
    tel ? T.rete.tocca(s, j) : '<button class="btn big" id="gioca" disabled>Gioca</button>'), el => {
    el.querySelector('.stage').classList.add('otto');
    if (!mio) return;
    const az = el.querySelector('.actions'), tav = el.querySelector('#tav');
    const via = () => {
      if (!aiuti) {
        const i = modi.findIndex(p => p.length === mie.length && p.every(k => mie.includes(k)));
        if (i < 0 && (modi.length || mie.length)) return T.vieta(!modi.length ? 'Con questa <b>non prendi</b> quelle' : !mie.length ? 'Con questa <b>si prende</b>: tocca le carte sul tavolo' : s.tavolo.some(k => k[0] === sel[0]) && modi.every(p => p.length < 2) ? 'C\'è la carta <b>uguale</b>: si prende quella' : 'I conti <b>non tornano</b>');
        q = Math.max(0, i);
      }
      const p = modi[q];
      if (!p) T.tone(440, .07); else if (scopa(s, p, sel)) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => T.tone(f, .12), i * 90)); else { T.tone(587, .08); setTimeout(() => T.tone(784, .1), 80); }
      T.buzz(15);
      mossa(s.mani[j].indexOf(sel) * 100 + q);
    };
    const disegna = () => {
      if (!aiuti) {
        tav.innerHTML = tavolo(s, mie, s.tavolo); if (s.tavolo.length) el.querySelector('#no').innerHTML = 'Tocca sul tavolo quello che <b>prendi</b>';
        az.innerHTML = `<button class="btn big" id="gioca">${mie.length ? 'Prendi con' : 'Gioca'} ${kk(sel)}</button>`; az.firstChild.onclick = via; return;
      }
      const p = modi[q];
      tav.innerHTML = tavolo(s, p, modi.flat());
      el.querySelector('#no').innerHTML = modi.length > 1 ? `Puoi prendere in <b>${modi.length} modi</b>: tocca sul tavolo le carte che vuoi` : p ? `Prendi ${e(p.map(kk))}` : 'Non prende niente: resta sul tavolo';
      az.innerHTML = `<button class="btn big" id="gioca">${scopa(s, p, sel) ? 'Fai scopa con' : p ? 'Prendi con' : 'Lascia'} ${kk(sel)}</button>`;
      az.firstChild.onclick = via;
    };
    el.querySelectorAll('.sco-mano .oc').forEach(b => b.onclick = () => {
      if (sel === b.dataset.k) return via();   // toccata due volte: si gioca
      sel = b.dataset.k; modi = prese(sel, s); q = 0; mie = []; T.tone(660, .03);
      el.querySelectorAll('.sco-mano .oc').forEach(x => { const su = x === b; x.classList.toggle('sel', su); x.setAttribute('aria-pressed', su); });
      disegna();
    });
    // toccando una carta sul tavolo si passa alla prossima presa che la contiene
    tav.onclick = ev => {
      const b = ev.target.closest('[data-t]'), n = modi.length;
      if (b && !aiuti) { const k = b.dataset.t; mie = mie.includes(k) ? mie.filter(x => x !== k) : [...mie, k]; T.tone(660, .03); return disegna(); }
      const i = b && n > 1 ? modi.map((_, x) => (q + 1 + x) % n).find(x => modi[x].includes(b.dataset.t)) : undefined;
      if (i >= 0) { q = i; T.tone(660, .03); disegna(); }
    };
  });
};

const conta = s => {
  const fine = s.vince >= 0, max = Math.max(...s.tot), primi = s.tot.map((x, q) => x === max ? q : -1).filter(q => q >= 0);
  const pari = primi.length > 1, lead = fine ? (coppie(s) ? 'Vincono la partita' : 'Vince la partita') : `${pari ? 'Dopo questa mano' : 'In testa'} · si arriva a ${TRAGUARDO}`;
  if (!s.suonato) { [523, 659, 784, 1046].slice(0, fine ? 4 : 2).forEach((f, i) => setTimeout(() => T.tone(f, .15), i * 110)); T.buzz(fine ? [40, 40, 80] : 40); s.suonato = true; salva(s); }
  const cella = (v, x, pt) => `<td${pt ? ' class="si"' : ''}>${v === 'Settebello' || v === 'Re bello' ? (x ? kk(v === 'Re bello' ? 'Rd' : '7d') : '–') : v === 'Primiera' && !x ? '–' : x}</td>`;
  T.view(T.screen(titolo(s), `<div class="who corto"><p class="lead">${lead}</p><p class="n vince" style="--c:var(--${pari ? 'ink' : COL[primi[0]]})">${pari ? 'Pari!' : nomeSq(s, primi[0])}</p></div>
    <table class="sco-conti"><thead><tr><td></td>${s.tot.map((_, q) => `<th scope="col" style="--c:var(--${COL[q]})">${nomeSq(s, q)}</th>`).join('')}</tr></thead>
    <tbody>${s.conti.map(([v, l, pt]) => `<tr><th scope="row">${v}</th>${l.map((x, q) => cella(v, x, pt[q])).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">Punti</th>${s.punti.map(x => `<td>+${x}</td>`).join('')}</tr><tr><th scope="row">Totale</th>${s.tot.map(x => `<td>${x}</td>`).join('')}</tr></tfoot></table>`,
  T.rete.ospite(s) ? '<p class="tocca">Aspetta la prossima mano</p>'
    : `<button class="btn big" id="ancora">${fine ? 'Nuova partita' : 'Un\'altra mano'}</button>${fine ? '<button class="btn alt" id="set">Cambia giocatori</button>' : ''}`), el => {
    if (T.rete.ospite(s)) return;
    // la mano dopo la comincia il vicino di chi ha cominciato questa
    el.querySelector('#ancora').onclick = () => mostra({ ...mano(s.nomi, fine ? null : s.tot, dopo(s, s.primo), s.scopone, s.regole), rete: s.rete });
    if (fine) el.querySelector('#set').onclick = setup;
  });
};

T.add(g);
}
