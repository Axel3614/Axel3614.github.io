{
// Nomi, cose, città (0.27.0), a scena. Ognuno col suo telefono: si scrive sul suo, chi finisce dice
// Stop, poi i punti li fa l'app e il tavolo corregge toccando le risposte. Con un telefono solo si
// scrive su un foglio: il telefono dà la lettera, il tempo e tiene i punti.
const LETTERE = 'ABCDEFGILMNOPRSTV', RESTANO = 10, TEMPO = 180;   // decide lo Stop; i 3 minuti sono per chi si incanta
const CLASSICHE = ['Nomi', 'Cose', 'Città', 'Animali', 'Mestieri', 'Frutta e verdura'];
// tutte quelle tra cui scegliere (l'utente, 2026-12-24: «selezionare altre categorie, o toglierne alcune: sono sempre le stesse»)
const GRUPPI = [['Di sempre', CLASSICHE],
  ['Famosi', ['Personaggi famosi', 'Cantanti', 'Attori', 'Sportivi', 'Film e serie', 'Canzoni', 'Cartoni animati', 'Libri e fumetti', 'Videogiochi', 'Marche']],
  ['Da mangiare', ['Cose da mangiare', 'Dolci', 'Bevande', 'Cose in cucina']],
  ['Il mondo', ['Paesi del mondo', 'Fiumi, laghi e monti', 'Fiori e piante', 'Mezzi di trasporto']],
  ['Cose', ['Vestiti', 'Sport e giochi', 'Strumenti musicali', 'Parti del corpo', 'Cose in valigia', 'Cose in bagno', 'Cose da spiaggia', 'Cose a scuola', 'Cose di Natale', 'Cose che volano', 'Cose rosse', 'Cose rotonde', 'Regali']],
  ['Per ridere', ['Insulti gentili', 'Parole d\'amore', 'Cose che fanno paura', 'Cose che puzzano', 'Cose della nonna', 'Soprannomi', 'Scuse per non uscire']],
  ['Parole', ['Verbi', 'Aggettivi', 'Parole straniere']]];
const DIFFICILI = ['Fiumi, laghi e monti', 'Strumenti musicali', 'Scuse per non uscire', 'Cose di Natale'];   // a sorpresa non escono: con certe lettere non c'è niente
const mie = () => T.get('nc-mie', []), scelte = () => { const l = T.get('nc-scelte', CLASSICHE), ci = [...GRUPPI.flatMap(x => x[1]), ...mie()], ok = l.filter(x => ci.includes(x)); return ok.length < 3 ? CLASSICHE : ok; };

const { nuda } = T;

const g = {
  id: 'nomicose', min: 2, max: 16, name: 'Nomi, cose, città', color: 'lemon', meta: 'Da 2 a 16 · una lettera, tante categorie',
  icon: T.icon('<path d="M18 8h50l16 16v68H18z" opacity=".45"/><path d="M28 34h34v7H28zM28 52h44v7H28zM28 70h26v7H28z"/>'),
  rules: '<ol><li>Esce una <b>lettera</b>: per ogni categoria scrivi una parola che comincia così.</li><li>Chi le ha tutte dice <b>Stop!</b> Gli altri hanno ancora 10 secondi.</li><li><b>10 punti</b> a ogni parola giusta, <b>5</b> se l\'ha scritta anche un altro, <b>20</b> se l\'hai solo tu.</li><li>Una lettera non torna finché non sono uscite tutte. Quando torna, <b>le parole già usate non valgono</b>.</li><li>I dubbi li decide <b>chi ha aperto la stanza</b>: se una parola vale, e se due sono <b>la stessa</b> scritta in modo diverso.</li></ol>',
  cosa: 'scrivono sul loro'
};
const quali = m => m === 's' ? 'Sei a caso, diverse a ogni lettera' : (m === 'v' ? scelte() : CLASSICHE).join(', ');
g.righe = c => { const m = 'csv'.includes(c.cat) ? c.cat : 'c'; return `<div class="blk"><span>Categorie</span>${T.seg('cat', [['c', 'Classiche'], ['s', 'A sorpresa'], ['v', 'Scelgo io']], m)}
    <p class="nota sc-q" id="nc-q">${T.esc(quali(m))}</p><button class="btn alt" id="nc-scegli"${m === 'v' ? '' : ' hidden'}>Cambia categorie</button></div>
  ${T.segAuto('Quante lettere?', 'giri', [[3, '3'], [5, '5'], [8, '8']], c.giri)}`; };
g.auto = { giri: [[0, 5], [9, 4], [12, 3]] };
g.leggi = () => { const cat = T.segv('cat') || 'c'; return { cat, giri: +(T.segv('giri') || 5), ...(cat === 'v' ? { l: scelte() } : cat === 's' ? { l: [...GRUPPI.flatMap(x => x[1]).filter(x => !DIFFICILI.includes(x)), ...mie()] } : {}) }; };

// La memoria della serata, sul telefono di chi apre: le lettere uscite non tornano finché non sono finite tutte, anche facendo una partita
// nuova; quando tornano, le parole che hanno già dato punti in quella categoria non valgono più (l'utente, 2026-12-24)
const SERA = 12 * 36e5, ricordi = () => { const m = { l: '', d: {}, t: 0, ...T.get('nc-ricordi', {}) }; if (Date.now() - m.t > SERA) m.d = {}; return m; };

const lettera = st => {
  const m = ricordi(), libere = no => [...LETTERE].filter(x => !no.includes(x)); let l = libere(m.l + st.usate);
  if (!l.length) { m.l = ''; l = libere(st.usate); }
  if (!l.length) l = [...LETTERE];
  st.l = T.pick(l); st.usate += st.l; m.l += st.l; m.t = Date.now(); T.set('nc-ricordi', m);
  st.giro++; st.fase = 'pronti'; st.fine = null; st.stop = -1;
  const lista = (st.cfg.l || []).length > 2 && st.cfg.l;
  if (lista && st.cfg.cat === 's') { const d = T.deck('nc-cat', lista), c = new Set(); while (c.size < Math.min(6, lista.length)) c.add(d.next()); st.cat = [...c]; } else st.cat = lista || CLASSICHE;
  st.dette = st.cat.map(c => m.d[`${st.l}|${c}`] || []);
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
// L'arbitro (l'utente, 2026-12-24: «ziggurat e ziqqurat sono la stessa parola, devono contare la metà», e decide chi apre).
// L'app non unisce da sola: chiede quando due parole si somigliano. Se le conosce tutte e due e sono diverse (pala e palla) non chiede.
const fono = t => nuda(t).replace(/ph/g, 'f').replace(/[kq]/g, 'c').replace(/[yj]/g, 'i').replace(/w/g, 'v').replace(/x/g, 's').replace(/h/g, '').replace(/(.)\1+/g, '$1');
const lontane = (a, b) => { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let k = 1; k <= b.length; k++) n[k] = Math.min(r[k] + 1, n[k - 1] + 1, r[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); r = n; } return r[b.length]; };
const simili = (cat, a, b, l) => {
  const x = fono(a), y = fono(b), ga = giudizio(cat, a, l), gb = giudizio(cat, b, l), rad = t => spezza(t).map(w => radice(w, cat)).join('');
  if (ga === 'no' || gb === 'no' || nuda(a) === nuda(b)) return false;
  if (precisa(cat)) return x === y;
  return rad(a) === rad(b) || !(elenco(cat) && ga === 'si' && gb === 'si') && (x === y || Math.min(x.length, y.length) > 4 && lontane(x, y) <= (x.length > 8 ? 2 : 1));
};
g.simili = simili;
// i punti di ogni risposta: x = [testo, cosa ha deciso l'arbitro (null: niente), la chiave: uguale per le parole che contano come una]; i: la categoria
const chiave = (cat, t) => spezza(t).map(w => radice(w, cat)).join(''), gia = (st, i, t) => ((st.dette || [])[i] || []).some(d => d[0] === chiave(st.cat[i], t));
const dice = (st, i, x) => gia(st, i, x[0]) ? 'no' : giudizio(st.cat[i], x[0], st.l.toLowerCase());
const vale = (st, i, x) => !!x && (x[1] === null ? st.r1[i].some(y => y && y[2] === x[2] && dice(st, i, y) === 'si') : x[1]);
const dubbia = (st, i, x) => !!x && x[1] === null && !vale(st, i, x) && dice(st, i, x) === 'forse';
// chi ha scritto la stessa parola di k: una riga sola, e un tocco vale per tutti loro
const stessa = (c, k) => c.map((_, q) => q).filter(q => c[q] && c[q][2] === c[k][2]);
const scritte = (c, k) => [...new Map(stessa(c, k).map(q => [nuda(c[q][0]), c[q][0]])).values()].map(T.esc).join(' / ');   // «Ziggurat / Ziqqurat»
// le parole unite: quelle che ha chiesto l'app (coppie: [categoria, uno, l'altro, sì o no]) e quelle unite a mano
const unisci = st => {
  st.r1.forEach(c => c.forEach((x, k) => { if (x) x[2] = nuda(x[0]) || 'v' + k; }));
  [...st.coppie.filter(x => x[3]), ...st.unite].forEach(([i, a, b]) => { const c = st.r1[i], da = c[a][2], al = c[b][2]; c.forEach(x => { if (x && x[2] === da) x[2] = al; }); });
};
const conta = st => {
  unisci(st);
  st.p = st.nomi.map(() => 0);
  st.v = st.r1.map((c, i) => {
    const buone = c.filter(x => vale(st, i, x));
    return c.map((x, k) => {
      const n = !vale(st, i, x) ? 0 : buone.length === 1 ? 20 : buone.filter(y => y[2] === x[2]).length > 1 ? 5 : 10;
      st.p[k] += n;
      return n;
    });
  });
};
const pronte = st => {
  st.fase = 'punti'; st.fine = null;
  st.r1 = st.cat.map((_, c) => st.nomi.map((_, k) => st.segreto.t[k][c] ? [st.segreto.t[k][c], null] : null));
  st.coppie = []; st.unite = []; unisci(st);
  st.r1.forEach((c, i) => { const l = c.flatMap((x, k) => x && stessa(c, k)[0] === k ? [k] : []); l.forEach((a, q) => l.slice(q + 1).forEach(b => { if (st.coppie.length < 20 && simili(st.cat[i], c[a][0], c[b][0], st.l.toLowerCase())) st.coppie.push([i, a, b, null]); })); });
  conta(st);
  return true;
};
const ferma = (st, chi) => { st.fase = 'stop'; st.stop = chi; st.dura = RESTANO * 1000; st.fine = Date.now() + st.dura; st.suono = 'tempo'; return true; };
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'pronti') {
    if (x !== 'via' || !capo) return;
    st.fase = 'scrivi'; st.solo = j === null; st.capo = j; st.suono = 'si';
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
  // decide solo l'arbitro: chi ha aperto la stanza
  if (st.r1 && !capo) return;
  const [, c, k] = /^no (\d+) (\d+)$/.exec(x) || [];
  if (c && st.r1 && st.r1[c] && st.r1[c][k]) { const v = !vale(st, +c, st.r1[c][k]); stessa(st.r1[c], +k).forEach(q => { st.r1[c][q][1] = v; }); conta(st); return 'resta'; }
  // una parola che l'app non conosce: vale o no, per tutti quelli che l'hanno scritta
  const [, dc, dk, si] = /^d (\d+) (\d+) ([01])$/.exec(x) || [];
  if (dc && st.r1 && st.r1[dc] && st.r1[dc][dk]) { stessa(st.r1[dc], +dk).forEach(q => { st.r1[dc][q][1] = si === '1'; }); st.suono = si === '1' ? 'si' : 'no'; conta(st); return 'resta'; }
  // due parole sono la stessa: quelle chieste (s), quelle unite a mano (u), e il ripensamento (div)
  const [, sq, ss] = /^s (\d+) ([01])$/.exec(x) || [];
  if (sq && st.r1 && st.coppie[sq]) { st.coppie[sq][3] = ss === '1'; st.suono = 'tic'; conta(st); return 'resta'; }
  const [, uc, ua, ub] = /^u (\d+) (\d+) (\d+)$/.exec(x) || [];
  if (uc && st.r1 && st.r1[uc] && st.r1[uc][ua] && st.r1[uc][ub] && st.r1[uc][ua][2] !== st.r1[uc][ub][2]) { st.unite.push([+uc, +ua, +ub]); st.suono = 'tic'; conta(st); return 'resta'; }
  const [, vc, vk] = /^div (\d+) (\d+)$/.exec(x) || [];
  if (vc && st.r1 && st.r1[vc] && st.r1[vc][vk]) { const l = stessa(st.r1[vc], +vk), dentro = y => y[0] === +vc && l.includes(y[1]); st.coppie.forEach(y => { if (y[3] && dentro(y)) y[3] = false; }); st.unite = st.unite.filter(y => !dentro(y)); st.suono = 'tic'; conta(st); return 'resta'; }
  const [, q, d] = /^p (\d+) (-?5)$/.exec(x) || [];
  if (q && j === null && +q < st.nomi.length) { st.p[q] = Math.max(0, st.p[q] + +d); return 'resta'; }
  if (x !== 'ok' || !capo) return;
  st.p.forEach((n, i) => { st.punti[i] += n; });
  if (st.r1) { const m = ricordi(); st.cat.forEach((c, i) => { const k = `${st.l}|${c}`, l = m.d[k] = m.d[k] || []; st.r1[i].forEach(x => { if (vale(st, i, x) && !l.some(d => d[0] === chiave(c, x[0]))) l.push([chiave(c, x[0]), x[0]]); }); }); m.t = Date.now(); T.set('nc-ricordi', m); }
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
  if (st.fase === 'pronti') return [`${testa(st)}<div class="who"><p class="lead">Le categorie</p><p>${st.cat.map(T.esc).join(' · ')}</p>${j === null ? '<p>Ognuno le scrive su un foglio.</p>' : ''}</div>`,
    capo ? '<button class="btn big" id="via" data-x="via">Scopri la lettera</button>' : '<p class="tocca">La lettera la scopre chi ha aperto la stanza</p>'];
  const orologio = st.fine ? `<span class="timer num" id="tm" data-fine>${Math.ceil(st.dura / 1000)}</span>` : '';
  if (st.fase === 'raccolta') return [`${testa(st)}${grande(st)}<div class="who"><p class="n">Fermi tutti!</p><p>Si leggono le risposte</p></div>`, '', (el, tocca) => { setTimeout(() => tocca(['t', 0, ...T.bozza(`${st.r}-${st.giro}`)]), 0); }];
  if (st.fase === 'scrivi' || st.fase === 'stop') {
    if (j === null) return [`${testa(st)}${grande(st)}${orologio}<ul class="res">${st.cat.map(c => `<li>${T.esc(c)}</li>`).join('')}</ul>`,
      st.fase === 'scrivi' ? '<button class="btn big" id="stop" data-x="stop">Stop! Ho finito</button>' : '<p class="tocca io">Stop! Ultimi 10 secondi</p><button class="btn alt" id="giu" data-x="stop">Penne giù: contiamo</button>', el => { el.querySelector('.stage').classList.add('alto'); }];
    return [`<div class="nc-testa">${grande(st)}<div data-vivo>${orologio}${st.fase === 'stop' ? `<p class="nota"><b>${st.stop === j ? 'Hai detto Stop!' : `${T.esc(st.nomi[st.stop] || '')} ha finito!`}</b></p>` : ''}</div></div>
      <div class="nc">${st.cat.map((c, i) => `<label><span>${T.esc(c)}</span><input class="campo" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" placeholder="${st.l}…" data-i="${i}">${(st.dette || [])[i] && st.dette[i].length ? `<small>Già usate: ${st.dette[i].map(d => T.esc(d[1])).join(', ')}</small>` : ''}</label>`).join('')}</div>`,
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
  if (j !== null && !st.coppie) { st.coppie = []; st.unite = []; unisci(st); }   // una partita in pausa dalla 0.46.0
  // i punti: col telefono solo si contano sui fogli
  const riga = st.giro < st.cfg.giri ? 'Un\'altra lettera' : 'Chi ha vinto?', basso = capo ? `<button class="btn big" id="ok" data-x="ok">${riga}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto = el => { el.querySelector('.stage').classList.add('alto'); };
  if (j === null) return [`${testa(st)}${grande(st)}<p class="nota">Leggete a turno e contate: 10 giusta, 5 doppia, 20 solo tua</p><ul class="res conta5" data-vivo>${st.nomi.map((x, k) => `<li><span>${T.esc(x)}</span><button class="ib" data-x="p ${k} -5" aria-label="Meno 5">−5</button><b class="num">${st.p[k]}</b><button class="ib" data-x="p ${k} 5" aria-label="Più 5">+5</button></li>`).join('')}</ul>`, basso, alto];
  // i dubbi: due tasti a chi decide; gli altri vedono il «?» accanto alla parola. Quelli decisi restano al loro posto: se sparissero, chi sta toccando prenderebbe quello dopo
  const chi = (c, k) => stessa(c, k).map(q => T.esc(st.nomi[q])).join(', '), nome = T.esc(st.nomi[st.capo] || 'chi ha aperto la stanza');
  const dubbio = (testo, sotto, x, v, cosa) => `<div><p><b>${testo}</b><small>${sotto}</small></p><button data-x="${x} 1" class="si" aria-pressed="${v === true}" aria-label="${cosa}: sì">Sì</button><button data-x="${x} 0" class="no" aria-pressed="${v === false}" aria-label="${cosa}: no">No</button></div>`;
  const uguali = st.coppie.map(([i, a, b, v], q) => { const c = st.r1[i], x = T.esc(c[a][0]), y = T.esc(c[b][0]); return dubbio(`${x} = ${y}?`, `${T.esc(st.cat[i])} · ${T.esc(st.nomi[a])}, ${T.esc(st.nomi[b])}`, `s ${q}`, v, `${x} e ${y} sono la stessa parola`); });
  const forse = st.r1.flatMap((c, i) => c.flatMap((x, k) => x && dice(st, i, x) === 'forse' && !c.slice(0, k).some(y => y && nuda(y[0]) === nuda(x[0])) ? [dubbio(T.esc(x[0]), `${T.esc(st.cat[i])} · ${chi(c, k)}`, `d ${i} ${k}`, x[1] === null && vale(st, i, x) ? true : x[1], `${T.esc(x[0])} vale`)] : []));
  const box = (titolo, l) => l.length ? `<h3>${titolo}</h3>${l.join('')}` : '';
  return [`${testa(st)}${grande(st)}<div class="nc-punti" data-vivo>${capo && (uguali.length || forse.length) ? `<div class="nc-forse"><h2>Decidi tu</h2>${box('È la stessa parola?', uguali)}${box('Vale?', forse)}</div>` : ''}
        <p class="nota">${capo ? '<b>L\'arbitro sei tu</b>: tocca una parola per cambiarla' : `L'arbitro è <b>${nome}</b>: se qualcosa non va, ditelo!`}</p>${st.cat.map((c, i) => `<section><h3>${T.esc(c)}</h3>${st.r1[i].map((x, k) => x && stessa(st.r1[i], k)[0] === k ? `<${capo ? `button data-p="${i} ${k}"` : 'div'} class="pz ${dubbia(st, i, x) ? 'boh' : st.v[i][k] ? '' : 'zero'}"><small>${chi(st.r1[i], k)}${gia(st, i, x[0]) ? ' · <b>già usata</b>' : ''}</small><span>${scritte(st.r1[i], k)}</span><b>${dubbia(st, i, x) ? '?' : st.v[i][k]}</b></${capo ? 'button' : 'div'}>` : '').join('') || '<p>Nessuno</p>'}</section>`).join('')}
        ${T.punteggi(st, st.p.map((n, k) => `+${n} = ${n + st.punti[k]}`))}</div>`, basso, (el, tocca) => {
    alto(el);
    // l'arbitro tocca una parola: vale o no, ed è la stessa di un'altra
    if (capo) el.querySelector('.stage').addEventListener('click', e => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      const st = T.scena.vista().st, [i, k] = b.dataset.p.split(' ').map(Number), c = st.r1[i], x = c[k], altre = c.flatMap((y, q) => y && y[2] !== x[2] && stessa(c, q)[0] === q ? [q] : []), t = scritte(c, k);
      T.sheet(`<h3>${t}</h3><div class="cm-scelte"><button class="btn ${vale(st, i, x) ? 'alt' : ''}" data-m="no ${i} ${k}">${vale(st, i, x) ? 'Non vale' : 'Vale'}</button>${scritte(c, k).includes(' / ') ? `<button class="btn alt" data-m="div ${i} ${k}">Sono parole diverse: dividi</button>` : ''}</div>${altre.length ? `<p class="nota">È la stessa parola di…</p><div class="cm-scelte">${altre.map(q => `<button class="btn alt" data-m="u ${i} ${q} ${k}">${scritte(c, q)}</button>`).join('')}</div>` : ''}`, t, s => s.querySelectorAll('[data-m]').forEach(m => m.onclick = () => { T.closeSheet(); tocca(m.dataset.m); }));
    });
  }];
};
T.scena.gioco(g);
const parte = g.start;
g.start = () => {
  parte();
  const app = document.getElementById('app'), q = app.querySelector('#nc-q'), b = app.querySelector('#nc-scegli'), scrivi = () => { const m = T.segv('cat'); q.textContent = quali(m); b.hidden = m !== 'v'; };
  const foglio = b.onclick = () => T.scelte({ titolo: 'Quali categorie?', gruppi: GRUPPI, min: 3, max: 10, ora: scelte, metti: l => { T.set('nc-scelte', l); scrivi(); }, mie, mettiMie: l => T.set('nc-mie', l) });
  app.querySelector('[data-seg="cat"]').addEventListener('click', () => setTimeout(() => { scrivi(); if (T.segv('cat') === 'v') foglio(); }));
};
}
