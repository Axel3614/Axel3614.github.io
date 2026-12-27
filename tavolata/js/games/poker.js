{
// Poker con le fiches finte (0.46.0), a scena: Texas hold'em (da 2 a 16) e all'italiana (cinque carte e un cambio, da 2 a 8).
// Regole da it.wikipedia.org (Texas hold 'em, Regole e meccanica del poker, Punti del poker); docs/giochi.md. Una carta è valore+seme ('10c')
const { vinta, finita, passa, tocca: cima } = T.tavolo;
const VAL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SEG = { c: '♥', q: '♦', f: '♣', p: '♠' };
const val = k => k.slice(0, -1), sem = k => k.slice(-1), num = k => VAL.indexOf(val(k)) + 2;
const nome = k => T.fra.nome(val(k), sem(k)), svg = k => T.fra.svg(val(k), sem(k)), kk = k => `<b class="kk${'cq'.includes(sem(k)) ? ' r' : ''}" role="img" aria-label="${nome(k)}">${val(k)}${SEG[sem(k)]}\uFE0E</b>`;
const chi = (st, k) => `*${st.nomi[k]}*`, somma = l => l.reduce((a, b) => a + b, 0), carta = (k, cl = '') => `<span class="oc${cl}" role="img" aria-label="${nome(k)}">${svg(k)}</span>`;

// ---- quanto vale una mano di cinque: [punto, e poi le carte che decidono a parità]. ita: colore batte full, e la scala dal più basso del mazzo
const PUNTI = ['Carta alta', 'Coppia', 'Doppia coppia', 'Tris', 'Scala', 'Colore', 'Full', 'Poker', 'Scala reale'];
const cinque = (l, ita, basso = 2) => {
  const n = l.map(num).sort((a, b) => b - a), q = {}; n.forEach(x => { q[x] = (q[x] || 0) + 1; });
  const g = Object.entries(q).map(([x, c]) => [c, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), ord = g.map(x => x[1]), f = g.map(x => x[0]).join('');
  const colore = l.every(k => sem(k) === sem(l[0])), minima = g.length === 5 && n[0] === 14 && n[1] === basso + 3 && n[4] === basso, scala = g.length === 5 && (n[0] - n[4] === 4 || minima), alta = minima ? basso + 3 : n[0];
  const p = scala && colore ? 8 : f === '41' ? 7 : f === '32' ? 6 : colore ? 5 : scala ? 4 : f === '311' ? 3 : f === '221' ? 2 : f === '2111' ? 1 : 0;
  return [ita && (p === 5 || p === 6) ? 11 - p : p, ...scala ? [alta] : ord];
};
const piu = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; };
// la migliore tra tutte le cinquine
const migliore = (l, ita, basso) => { let m = null; const n = l.length; const va = (i, s) => { if (s.length === 5) { const v = cinque(s, ita, basso); if (!m || piu(v, m) > 0) m = v; return; } for (let q = i; q < n; q++) va(q + 1, [...s, l[q]]); }; va(0, []); return m; };
const detto = (v, ita) => PUNTI[ita && (v[0] === 5 || v[0] === 6) ? 11 - v[0] : v[0]];

const g = {
  id: 'poker', aiuti: 'Ti dico che mano hai', min: 2, max: 10, name: 'Poker', color: 'red', meta: 'Da 2 a 10 · Texas o all\'italiana, con fiches finte',
  icon: T.icon('<circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="30" fill="var(--c)"/><path d="M50 26c-6 11-21 16-21 28 0 9 12 13 18 6l-4 13h14l-4-13c6 7 18 3 18-6 0-12-15-17-21-28z"/><g stroke="var(--c)" stroke-width="9"><path d="M50 6v12M50 82v12M6 50h12M82 50h12"/></g>'),
  rules: '<ol><li><b>Texas</b>: hai <b>2 carte</b> tue, e sul tavolo ne arrivano <b>5</b> di tutti. Conta la mano migliore di cinque.</li><li>Al tuo turno: <b>check</b> (passi gratis), <b>vedo</b> (metti quanto gli altri), <b>rilancio</b> o <b>lascio</b>.</li><li>Dopo ogni giro di puntate arrivano altre carte: tre, poi una, poi l\'ultima.</li><li>Vince il piatto chi ha la mano migliore, o chi resta <b>da solo</b>.</li></ol><p><b>All\'italiana</b>: 5 carte a testa, si punta, se ne <b>cambiano</b> fino a 4, si punta ancora. In pochi si tolgono le carte basse, e il colore batte il full.</p><p>Dal più forte: scala reale, poker, full, colore, scala, tris, doppia coppia, coppia, carta alta.</p><p>Le fiches sono <b>finte</b>: niente soldi.</p>',
  cosa: 'tengono le carte sul loro'
};
g.righe = c => `<div class="blk"><span>Quale poker?</span>${T.seg('modo', [['texas', 'Texas'], ['ita', 'All\'italiana']], c.modo || 'texas')}</div>${T.segAuto('Quante mani?', 'mani', [[10, '10'], [20, '20'], [0, 'Fino all\'ultimo']], c.mani)}`;
g.auto = { mani: [[0, 20], [5, 15], [9, 12]] };
g.leggi = () => ({ modo: T.segv('modo') || 'texas', mani: +T.segv('mani'), tel: T.on('tel') });
const BUI = [10, 20, 30, 50, 100, 150, 200, 300, 500, 1000], PARTENZA = 1000;
const ita = st => st.cfg.modo === 'ita' && st.nomi.length < 9, dentro = st => st.nomi.flatMap((_, k) => st.stato[k] === 'in' || st.stato[k] === 'tutto' ? [k] : []), vivi = st => st.nomi.flatMap((_, k) => st.fiches[k] > 0 ? [k] : []);
const basso = n => Math.max(2, 11 - Math.max(4, n));   // all'italiana: in 4 dal 7, in 5 dal 6… (undici meno i giocatori)
const dopo = (st, k, ok) => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const j = (k + q) % n; if (ok(j)) return j; } return null; };
const metti = (st, k, n) => { const x = Math.min(n, st.fiches[k]); st.fiches[k] -= x; st.punt[k] += x; st.messo[k] += x; if (!st.fiches[k]) st.stato[k] = 'tutto'; return x; };
const nuova = st => {
  const n = st.nomi.length, b = ita(st) ? basso(vivi(st).length) : 2, ok = k => st.fiches[k] > 0;
  st.mano++; const giro = Math.max(4, vivi(st).length); st.bb = BUI[Math.min(BUI.length - 1, Math.floor((st.mano - 1) / Math.min(giro, 6)))];
  const m = T.shuffle(VAL.filter((_, i) => i + 2 >= b).flatMap(v => Object.keys(SEG).map(s => v + s)));
  Object.assign(st, { basso: b, comuni: [], punt: Array(n).fill(0), messo: Array(n).fill(0), stato: st.fiches.map(f => f > 0 ? 'in' : 'via'), agito: Array(n).fill(false), fase2: 0, ril: st.bb, esito: null, cambi: Array(n).fill(null), segreto: { mazzo: m, mani: st.fiches.map(f => f > 0 ? m.splice(0, ita(st) ? 5 : 2) : []) } });
  st.segreto.mani.forEach(l => l.sort((x, y) => num(y) - num(x)));
  st.bottone = dopo(st, st.bottone, ok);
  // in due il bottone mette il buio piccolo e parla per primo
  const p = vivi(st).length === 2 ? st.bottone : dopo(st, st.bottone, ok), gr = dopo(st, p, ok);
  metti(st, p, st.bb / 2); metti(st, gr, st.bb); st.max = st.bb;
  st.log = `Bui: ${chi(st, p)} ${st.bb / 2}, ${chi(st, gr)} ${st.bb}`; st.tocca = gr;
  return avanti(st);
};
g.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, fiches: nomi.map(() => PARTENZA), mano: 0, bottone: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) }; nuova(st); return st; };
g.privato = (st, j) => { const k = j === null ? st.tocca : j, m = st.segreto.mani[k] || []; return { m, ho: m.length && !['conta', 'fine'].includes(st.fase) && m.length + st.comuni.length > 4 ? detto(migliore([...m, ...st.comuni], ita(st), st.basso), ita(st)) : '' }; };
const parla = (st, k, fase = 'punta') => { st.tocca = k; st.poi = fase; st.fase = st.cfg.tel ? fase : 'copri'; return true; };
// chi deve ancora parlare; se nessuno, si passa alla fase dopo
const avanti = st => {
  const d = dentro(st);
  if (d.length < 2) return chiudi(st);
  const q = dopo(st, st.tocca, k => st.stato[k] === 'in' && (!st.agito[k] || st.punt[k] < st.max));
  const soli = d.filter(k => st.stato[k] === 'in');
  if (q !== null && !(soli.length === 1 && st.punt[soli[0]] >= st.max)) return parla(st, q);
  return strada(st);
};
const strada = st => {
  const n = st.nomi.length, S = st.segreto; st.punt = Array(n).fill(0); st.agito = Array(n).fill(false); st.max = 0; st.ril = st.bb; st.fase2++;
  if (ita(st)) {
    if (st.fase2 === 1) { st.log = 'Quante carte cambi?'; return cambio(st, st.bottone); }
    if (st.fase2 > 2) return chiudi(st);
  } else {
    if (st.fase2 > 3) return chiudi(st);
    const q = st.fase2 === 1 ? 3 : 1; S.mazzo.pop(); const c = S.mazzo.splice(-q); st.comuni.push(...c); st.log = `Sul tavolo: ${c.map(x => `[${x}]`).join(' ')}`; st.suono = 'si';
  }
  // uno solo può ancora puntare: niente più giri, si scoprono le altre carte
  if (dentro(st).filter(k => st.stato[k] === 'in').length < 2) return strada(st);
  st.tocca = st.bottone;
  return avanti(st);
};
const cambio = (st, da) => { const q = dopo(st, da, k => ['in', 'tutto'].includes(st.stato[k]) && st.cambi[k] === null); return q === null ? strada(st) : parla(st, q, 'cambia'); };
// il piatto si divide a strati: chi ha messo tutto e meno degli altri vince solo la sua parte
const chiudi = st => {
  const d = dentro(st), S = st.segreto, vince = Array(st.nomi.length).fill(0), I = ita(st), mostra = d.length > 1, forza = {};
  if (mostra) d.forEach(k => { forza[k] = migliore([...S.mani[k], ...st.comuni], I, st.basso); });
  let resta = [...st.messo];
  while (resta.some(x => x > 0)) {
    const in2 = d.filter(k => resta[k] > 0);
    // i soldi di chi ha lasciato oltre l'ultimo strato vanno a chi è rimasto
    const strato = in2.length ? Math.min(...in2.map(k => resta[k])) : Math.max(...resta), p = somma(resta.map(x => Math.min(x, strato))), cand = in2.length ? in2 : d;
    const top = mostra ? cand.filter(k => cand.every(q => piu(forza[k], forza[q]) >= 0)) : cand;
    top.forEach((k, i) => { vince[k] += Math.floor(p / top.length) + (i < p % top.length ? 1 : 0); });
    resta = resta.map(x => Math.max(0, x - strato));
  }
  st.fiches = st.fiches.map((f, k) => f + vince[k]);
  st.esito = { vince, piatto: somma(st.messo), mostra: mostra ? d.map(k => ({ k, m: S.mani[k], p: detto(forza[k], I) })) : null };
  st.punt = st.punt.map(() => 0); st.messo = st.messo.map(() => 0); st.tocca = undefined; st.suono = 'si'; st.log = '';
  if (vivi(st).length < 2 || st.cfg.mani && st.mano >= st.cfg.mani) { const max = Math.max(...st.fiches); return finita(st, st.fiches.flatMap((f, k) => f === max ? [k] : [])); }
  st.fase = 'conta';
  return true;
};
// quanto si può rilanciare in tutto, almeno; chi ha già parlato su un «tutto» troppo piccolo può solo vedere
const minimo = st => st.max + st.ril, tutto = (st, k) => st.punt[k] + st.fiches[k], puoRil = (st, k) => !st.agito[k] && tutto(st, k) > st.max;
const tagli = (st, k) => { const t = tutto(st, k), piatto = somma(st.messo) + st.max - st.punt[k], cinq = x => Math.round(x / 5) * 5; return puoRil(st, k) ? [...new Map([['Il minimo', minimo(st)], ['Mezzo piatto', cinq(st.max + piatto / 2)], ['Il piatto', cinq(st.max + piatto)]].filter(x => x[1] >= minimo(st) && x[1] < t).reverse().map(x => [x[1], x])).values()].reverse().concat([['Tutto!', t]]) : []; };
g.scelte = st => {
  const f = st.fase === 'copri' ? st.poi : st.fase, k = st.tocca;
  if (f === 'cambia') { const m = st.segreto.mani[k]; return ['cambia', ...Array.from({ length: 4 }, (_, i) => 'cambia ' + m.slice(-1 - i).join())]; }
  if (f !== 'punta') return [];
  return [st.max > st.punt[k] ? 'vedo' : 'check', ...st.max > st.punt[k] ? ['lascio'] : [], ...tagli(st, k).map(x => 'ril ' + x[1])];
};
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? nuova(st) : undefined;
  const salta = x === 'salta', k = st.tocca, S = st.segreto;
  if (salta) { if (st.fase === 'copri') st.fase = st.poi; x = st.fase === 'cambia' ? 'cambia' : st.max > st.punt[k] ? 'lascio' : 'check'; }
  else if (!T.tua(st, j) || typeof x !== 'string') return;
  if (st.fase === 'copri') { if (x !== 'vedi' || j !== null) return; st.fase = st.poi; return true; }
  if (st.fase === 'cambia') {
    const l = x === 'cambia' ? [] : x.startsWith('cambia ') ? [...new Set(x.slice(7).split(','))] : null, m = S.mani[k];
    if (!l || l.length > 4 || !l.every(c => m.includes(c))) return;
    // finito il mazzo, si rimescolano le carte già cambiate
    const nuove = l.map(() => { if (!S.mazzo.length) { S.mazzo = T.shuffle(S.via || []); S.via = []; } return S.mazzo.pop(); }).filter(Boolean);
    S.via = [...S.via || [], ...l]; S.mani[k] = [...m.filter(c => !l.includes(c)), ...nuove].sort((a, b) => num(b) - num(a)); S.nuove = [k, nuove];
    st.cambi[k] = l.length; st.log = `${chi(st, k)} ${l.length ? `cambia *${l.length}* ${l.length > 1 ? 'carte' : 'carta'}` : 'è servito'}`; st.suono = 'tic';
    return cambio(st, k);
  }
  if (x === 'lascio') { st.stato[k] = 'fuori'; st.log = `${chi(st, k)} lascia`; st.suono = 'tic'; }
  else if (x === 'check') { if (st.max > st.punt[k]) return; st.log = `${chi(st, k)} fa check`; st.suono = 'tic'; }
  else if (x === 'vedo') { if (st.max <= st.punt[k]) return; const n = metti(st, k, st.max - st.punt[k]); st.log = `${chi(st, k)} ${st.stato[k] === 'tutto' ? 'mette *tutto*' : `vede *${n}*`}`; st.suono = 'tic'; }
  else if (/^ril \d+$/.test(x)) {
    const a = +x.slice(4), t = tutto(st, k);
    if (!puoRil(st, k) || a > t || a < minimo(st) && a !== t || a <= st.max) return;
    const piccolo = a < minimo(st), prima = st.max; metti(st, k, a - st.punt[k]); st.max = a; st.suono = 'si';
    // un rilancio vero rimette in gioco tutti; un «tutto» più piccolo del minimo no: gli altri possono solo vedere
    if (!piccolo) { st.ril = a - prima; st.agito = st.agito.map(() => false); }
    st.log = `${chi(st, k)} ${st.stato[k] === 'tutto' ? `mette *tutto*: ${a}!` : prima ? `rilancia a *${a}*` : `punta *${a}*`}`;
  } else return;
  st.agito[k] = true;
  return avanti(st);
};

// ---- lo schermo
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const FASI = ['Prime puntate', 'Dopo tre carte', 'Quarta carta', 'Ultima carta'], FASIT = ['Primo giro', 'Il cambio', 'Secondo giro'];
g.scena = (st, j, capo) => {
  const classifica = () => `<ul class="res">${st.nomi.map((x, k) => [x, k]).sort((a, b) => st.fiches[b[1]] - st.fiches[a[1]]).map(([x, k]) => `<li class="${st.esito && st.esito.vince[k] ? 'y' : ''}${st.fiches[k] ? '' : ' x'}">${T.esc(x)} <b>${st.fiches[k] || 'fuori'}</b></li>`).join('')}</ul>`;
  const scoperte = () => { const e = st.esito, l = e.vince.flatMap((v, k) => v ? [k] : []); return `${st.comuni.length ? `<div class="pk-com">${st.comuni.map(c => carta(c)).join('')}</div>` : ''}${e.mostra ? `<ul class="pk-mani">${[...e.mostra].sort((a, b) => e.vince[b.k] - e.vince[a.k]).map(x => `<li class="${e.vince[x.k] ? 'y' : ''}"><span><b>${T.esc(st.nomi[x.k])}</b><small>${x.p}${e.vince[x.k] ? ` · +${e.vince[x.k]}` : ''}</small></span>${x.m.map(c => carta(c)).join('')}</li>`).join('')}</ul>` : `<p class="cm-log"><b>${T.esc(st.nomi[l[0]])}</b> prende il piatto: gli altri hanno lasciato</p>`}`; };
  if (st.fase === 'fine') return vinta(st, scoperte() + classifica(), capo);
  if (st.fase === 'conta') { const l = st.esito.vince.flatMap((v, k) => v ? [k] : []), t = l.reduce((a, b) => st.esito.vince[b] > st.esito.vince[a] ? b : a); return [`<p class="fase giorno">Mano ${st.mano}${st.cfg.mani ? ` di ${st.cfg.mani}` : ''} · piatto ${st.esito.piatto}</p><div class="who corto"><p class="lead">${l.length > 1 ? 'Si dividono il piatto' : 'Vince'}</p><p class="n">${T.elenco((l.length > 1 ? l : [t]).map(k => T.esc(st.nomi[k])))}</p></div>${scoperte()}${classifica()}`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto]; }
  const I = ita(st), f = st.fase === 'copri' ? st.poi : st.fase, k = j === null ? st.tocca : j, mia = T.tua(st, j) && st.fase !== 'copri';
  // chi c'è: le fiches, cosa ha messo in questo giro, il bottone
  const gente = `<ul class="pk-gente${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${q === st.tocca ? 'ora ' : ''}${['fuori', 'via'].includes(st.stato[q]) ? 'x' : ''}"><span>${q === st.bottone ? '<i>D</i>' : ''}${T.esc(x)}</span><b>${st.stato[q] === 'via' ? 'fuori' : st.stato[q] === 'fuori' ? 'lascia' : st.stato[q] === 'tutto' ? 'tutto!' : st.fiches[q]}</b>${st.punt[q] ? `<em>${st.punt[q]}</em>` : I && st.cambi[q] !== null && st.stato[q] !== 'fuori' ? `<em class="c">${st.cambi[q] ? '−' + st.cambi[q] : 'servito'}</em>` : ''}</li>`).join('')}</ul>`;
  const tav = `${cima(st, j, `Mano ${st.mano}${st.cfg.mani ? '/' + st.cfg.mani : ''}`)}${st.nomi.length > 4 ? '' : gente}<div class="pk-tav"><p>${(I ? FASIT : FASI)[st.fase2]} · bui ${st.bb / 2}/${st.bb}<b>Piatto ${somma(st.messo)}</b></p>${I ? '' : `<div class="pk-com">${Array.from({ length: 5 }, (_, i) => st.comuni[i] ? carta(st.comuni[i]) : '<span class="cm-posto"></span>').join('')}</div>`}</div><p class="cm-log">${T.frase(st.log, st.nomi, kk)}</p>`, poi = st.nomi.length > 4 ? gente : '';   // in tanti: prima le mie carte, poi chi c'è
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [tav + a + poi, b, alto]; }
  const { m = [], ho = '' } = st.mio || {}, fuori = ['fuori', 'via'].includes(st.stato[k]);
  const mie = fuori ? `<p class="nota">${st.stato[k] === 'via' ? 'Hai finito le fiches' : 'Hai lasciato: aspetta la prossima mano'}</p>` : `<div class="cm-mano pk-mie${m.length < 4 ? ' poche' : ''}">${m.map(c => `<button class="oc" data-c="${c}" aria-label="${nome(c)}"${mia && f === 'cambia' ? ' aria-pressed="false"' : ' disabled'}>${svg(c)}</button>`).join('')}</div>${ho && T.opz.aiuti ? `<p class="pk-ho">Hai: <b>${ho}</b></p>` : ''}`;
  if (!mia) return [tav + mie + poi, T.toccaRiga(st), alto];
  if (f === 'cambia') return [tav + mie + poi, '<button class="btn big" id="ok">Le tengo tutte</button>', (el, t) => {
    alto(el); const sel = [], ok = el.querySelector('#ok');
    el.querySelectorAll('.pk-mie .oc').forEach(b => b.onclick = () => { const i = sel.indexOf(b.dataset.c); if (i >= 0) sel.splice(i, 1); else if (sel.length < 4) sel.push(b.dataset.c); else return T.avviso('Al massimo <b>4 carte</b>'); b.classList.toggle('sel', i < 0); b.setAttribute('aria-pressed', i < 0); T.tone(520, .05); ok.textContent = sel.length ? `Cambia ${sel.length} ${sel.length > 1 ? 'carte' : 'carta'}` : 'Le tengo tutte'; });
    ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; t(sel.length ? 'cambia ' + sel.join() : 'cambia'); };
  }];
  const da = Math.min(st.max - st.punt[k], st.fiches[k]), l = tagli(st, k);
  return [tav + mie + poi, `<button class="btn big" id="vedo" data-x="${da > 0 ? 'vedo' : 'check'}">${da > 0 ? da === st.fiches[k] ? `Vedo con tutto: ${da}` : `Vedo ${da}` : 'Check'}</button>${l.length || da > 0 ? `<div class="pair">${da > 0 ? '<button class="btn alt" data-x="lascio">Lascio</button>' : ''}${l.length ? `<button class="btn alt" id="ril">${st.max ? 'Rilancio' : 'Punto'}</button>` : ''}</div>` : ''}`, (el, t) => {
    alto(el); const r = el.querySelector('#ril');
    if (r) r.onclick = () => T.sheet(`<h3>${st.max ? 'Rilancio a…' : 'Punto…'}</h3><div class="cm-scelte">${l.map(([x, n]) => `<button class="btn alt pk-ril" data-r="${n}"><span>${x}</span><b>${n}</b></button>`).join('')}</div>`, 'Quanto?', s => s.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { T.closeSheet(); t('ril ' + b.dataset.r); }));
  }];
};
// per le prove: quasi sempre si vede, se no le mani finiscono subito
g.prova = { cfg: [{ modo: 'texas', mani: 8 }, { modo: 'ita', mani: 8 }, { modo: 'texas', mani: 0 }, { modo: 'ita', mani: 0 }], sceglie: (st, l) => l[0].startsWith('cambia') || Math.random() < .3 ? T.pick(l) : l[0], conta: st => somma(st.fiches) + somma(st.messo) - st.nomi.length * PARTENZA };
T.scena.gioco(g);
T.data.poker = { cinque, piu, migliore, detto };   // per le prove
}
