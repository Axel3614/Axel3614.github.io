{
// Ultime due! (0.56.0), a scena, con le carte colorate di Ultima!: due mucchi in mezzo, e due carte insieme possono fare la
// somma. Due modi, come le due edizioni di DOS: «Due mucchi» (seconda edizione) e «La fila» (la prima). Regole dai fogli
// ufficiali (HNN01 e FRM36, docs/espansioni.md); nostro solo dove il foglio tace: le due carte speciali insieme (prima si
// gira, poi il resto va al prossimo), e in due l'Inverti salta come in Ultima!.
// Una carta: colore e numero (r7, rD = 10, rG, rS, r+, r# = un numero a scelta), j2 il due di tutti i colori, jP «Giocane due».
const { disegna, COLORI, CC, classeMano, dorso, scegliColore } = T.ut;
const SPEC = {
  j2: ['2', 'Due', 'Vale 2, di che colore vuoi. Da sola va su un altro 2; se no si somma a un\'altra carta.'],
  jP: ['due', 'Giocane due', 'Va sempre, e scegli il colore. Il prossimo deve giocare almeno due carte: se non può ne pesca due e salta.'],
  '+': ['+2', 'Pesca 2', 'Il prossimo pesca due carte e salta il turno.'],
  G: ['inverti', 'Inverti', 'Si gioca nell\'altro verso.'],
  S: ['stop', 'Stop', 'Il prossimo salta il turno.'],
  '#': ['#', 'Un numero', 'Vale il numero che vuoi, da 1 a 10, del suo colore.']
};
const spec = c => SPEC[c] || SPEC[c[1]], numero = c => c === 'j2' ? 2 : c[1] === 'D' ? 10 : /\d/.test(c[1]) ? +c[1] : null;
const nomeCarta = c => `${spec(c) ? spec(c)[1] : numero(c)}${c[0] === 'j' ? '' : ' ' + COLORI[c[0]][0]}`;
const faccia = c => { const d = spec(c); return disegna(c[0], d ? d[0] : String(numero(c)), d ? `<u>${d[1]}</u>` : ''); };
const carta = (c, k = '') => `<div class="ut c-${c[0]} ${k}" role="img" aria-label="${nomeCarta(c)}">${faccia(c)}</div>`;
const ordina = l => l.sort((a, b) => 'rlvbj'.indexOf(a[0]) - 'rlvbj'.indexOf(b[0]) || (numero(a) ?? 99) - (numero(b) ?? 99) || a.localeCompare(b));
const quante = n => n === 1 ? 'una carta' : `${n} carte`;
const colori = s => CC.flatMap(k => [...s].map(x => k + x)), molte = (c, n) => Array(n).fill(c);
// nome, com'è, le carte, quanto valgono quelle speciali rimaste in mano
const MODI = {
  mucchi: ['Due mucchi', 'Due mucchi in mezzo, con Stop, Inverti e Pesca 2', [...colori('11133344455667789D++GGSS'), ...molte('j2', 12), ...molte('jP', 4)], { j: 50, '+': 20, G: 20, S: 20 }],
  fila: ['La fila', 'Contano i numeri. Se fai anche il colore, ti liberi di una carta in più', [...colori('11133344455566778899DD##'), ...molte('j2', 12)], { j: 20, '#': 40 }]
};
const fila = st => st.cfg.modo === 'fila';
const vale = (st, c) => { const p = MODI[st.cfg.modo][3]; return p[c[0]] || p[c[1]] || numero(c); };

const g = {
  id: 'ultimedue', aiuti: 'Le carte che vanno brillano', min: 2, max: 4, name: 'Ultime due!', color: 'orange', meta: 'Da 2 a 4 · due mucchi, e due carte si sommano',
  icon: T.icon('<rect x="6" y="16" width="38" height="56" rx="8"/><rect x="56" y="16" width="38" height="56" rx="8"/><path d="M46 78h8v7h7v8h-7v7h-8v-7h-7v-8h7z" transform="translate(0 -4)"/>'),
  get rules() {
    const v = T.scena.vista(), f = (v && v.g === g ? v.st.cfg.modo : T.get('ultimedue', {}).modo) === 'fila', una = [...new Set(MODI[f ? 'fila' : 'mucchi'][2].filter(spec).map(c => c[0] === 'j' ? c : c[1]))];
    const esempio = (sotto, l, dice, si) => `<div>${carta(sotto)}<div class="ud-piu">${l.map(c => carta(c, si ? 'si' : 'no')).join('')}</div><span>${dice}</span></div>`;
    return f ? `<ol><li>In mezzo c'è una <b>fila di carte</b>. Mettici sopra una carta con lo <b>stesso numero</b>, di qualsiasi colore, o <b>due carte</b> che sommate fanno quel numero.</li></ol>
      <div class="ud-esempi">${esempio('b7', ['r7'], 'Un 7 sul 7', 1)}${esempio('b7', ['r3', 'l4'], '3 più 4: va', 1)}${esempio('b7', ['b3'], 'Non va', 0)}</div>
      <ol start="2"><li>Puoi giocare su <b>tutte</b> le carte della fila, una volta su ognuna.</li><li>È giusto <b>anche il colore</b>? Alla fine del turno metti in fila un'altra tua carta. Se le carte erano due, tutti gli altri ne <b>pescano una</b>.</li><li>Non puoi? <b>Pesca</b>. Se quella non va, metti in fila una carta.</li><li>Ti restano <b>due carte</b>? <b>Ricordati</b> di toccare «<b>Ultime due!</b>»: se un altro se ne accorge prima, ne peschi 2. Detto per niente, o accusa a torto? Ne peschi 1.</li></ol><h3>Le carte speciali</h3><div class="tv-guida">${guida(una)}</div>`
      : `<ol><li>In mezzo ci sono <b>due mucchi</b>. Su ognuno puoi mettere una carta con lo <b>stesso colore</b> o lo <b>stesso numero</b>.</li><li>Oppure <b>due carte dello stesso colore</b> che sommate fanno quel numero.</li></ol>
      <div class="ud-esempi">${esempio('b7', ['b1'], 'Va: è blu', 1)}${esempio('b7', ['r3', 'r4'], '3 più 4: va', 1)}${esempio('b7', ['r3', 'l4'], 'Colori diversi: no', 0)}</div>
      <ol start="3"><li>Nello stesso turno puoi giocare su <b>tutti e due</b> i mucchi.</li><li>Non hai niente che va? <b>Pesca</b>: se è buona la giochi subito.</li><li>Ti restano <b>due carte</b>? <b>Ricordati</b> di toccare «<b>Ultime due!</b>»: se un altro se ne accorge prima, ne peschi 2. Detto per niente, o accusa a torto? Ne peschi 1.</li></ol><h3>Le carte speciali</h3><div class="tv-guida">${guida(una)}</div>`;
  },
  cosa: 'tengono le carte sul loro'
};
const guida = l => l.map((k, i) => `<div>${carta(k.length > 1 ? k : CC[i % 4] + k)}<p><b>${SPEC[k][1]}</b>${SPEC[k][2]}</p></div>`).join('');
g.auto = { goal: [[0, 200], [4, 500]] };
g.righe = c => `<div class="blk"><span>Come si gioca?</span>${T.seg('modo', Object.entries(MODI).map(([k, d]) => [k, d[0]]), c.modo || 'mucchi')}<p class="nota" id="ud-modo">${MODI[c.modo || 'mucchi'][1]}</p></div>${T.segAuto('Quando si vince?', 'goal', [[1, 'Una mano'], [200, '200 punti'], [500, '500 punti']], c.goal)}`;
g.leggi = () => ({ modo: MODI[T.segv('modo')] ? T.segv('modo') : 'mucchi', goal: +(T.segv('goal') || 200), tel: T.on('tel') });
g.start = () => { T.scena.impostazioni(g); const n = document.getElementById('ud-modo'); if (n) n.parentNode.addEventListener('click', () => { n.textContent = MODI[T.segv('modo')][1]; }); };

const via = (st, k) => (st.via || []).includes(k);
const lui = (st, k) => `*${st.nomi[k]}*`, qui = st => st.nomi.map((_, k) => k).filter(k => !via(st, k));
const segue = (st, k) => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((k + q * st.verso) % n + n) % n; if (!via(st, x)) return x; } return k; };
const pronto = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; return true; };
const pescaUna = st => { const S = st.segreto; if (!S.mazzo.length) S.mazzo = T.shuffle(S.scarti.splice(0)); return S.mazzo.pop(); };
const prendi = (st, k, n) => { let p = 0, c; for (; p < n && (c = pescaUna(st)); p++) st.segreto.mani[k].push(c); if (st.segreto.mani[k].length > 2) { st.detto[k] = false; if (st.zitto === k) st.zitto = null; } ordina(st.segreto.mani[k]); return p; };

// ---- cosa va dove. La cima di un mucchio: { c, col (quello scelto se è un jolly), su (le carte appena messe, solo La fila) }
const vali = c => c[1] === '#' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : numero(c) === null ? [] : [numero(c)];
const colorata = (l, col) => CC.some(k => [...l.map(c => c[0]), col].every(x => x === 'j' || x === k));
// l: una carta, o due che si sommano (quella toccata per seconda resta sopra)
const combacia = (st, l, m) => {
  if (!m || m.su || !l.length || l.length > 2) return false;
  const [a, b] = l, giu = vali(m.c);
  if (b) return (fila(st) || a[0] === b[0] || a[0] === 'j' || b[0] === 'j') && vali(a).some(x => vali(b).some(y => giu.includes(x + y)));
  if (fila(st)) return vali(a).some(x => giu.includes(x));
  if (a === 'jP') return true;
  if (a === 'j2') return giu.includes(2);
  return a[0] === m.col || a[1] === m.c[1] || giu.length > 0 && giu[0] === numero(a);
};
// tutti i modi di giocare una mano sui mucchi liberi
const giocate = (st, m) => {
  const r = [];
  st.cime.forEach((x, i) => { if (st.fatti.includes(i)) return; m.forEach((a, p) => { if (combacia(st, [a], x)) r.push([i, [a]]); m.forEach((b, q) => { if (q > p && combacia(st, [a, b], x)) r.push([i, [a, b]]); }); }); });
  return r;
};
const senza = (m, l) => { const r = m.slice(); l.forEach(c => { const i = r.indexOf(c); if (i >= 0) r.splice(i, 1); }); return r; };
// dopo «Giocane due» si può giocare solo se si arriva davvero a due carte
const basta2 = (st, m, i, l) => st.messe + l.length >= st.deve || giocate({ ...st, fatti: [...st.fatti, i] }, senza(m, l)).length > 0;
const buone = (st, m) => { const nuova = st.fase === 'pescata' && st.nuovaC; return giocate(st, m).filter(([i, l]) => (!nuova || l.includes(nuova)) && basta2(st, m, i, l)); };

const mano = (st, primo) => {
  const m = T.shuffle(MODI[st.cfg.modo][2].slice()), mani = st.nomi.map(() => ordina(m.splice(-7))), cime = [];
  while (cime.length < 2) { const c = m.pop(); if (!fila(st) && numero(c) === null || !fila(st) && c === 'j2') m.unshift(c); else cime.push({ c, col: c[0] }); }
  Object.assign(st, { tocca: primo, verso: 1, cime, fatti: [], messe: 0, deve: 0, pena: 0, att: [], bonus: 0, zitto: null, detto: st.nomi.map(() => false), e: null, turni: 0, segreto: { mani, mazzo: m, scarti: [] } });
  st.log = `Comincia ${lui(st, primo)}`; st.fase = 'copri';
  return pronto(st);
};
g.inizia = (cfg, nomi, prima) => {
  const st = { cfg: { ...cfg, modo: MODI[cfg.modo] ? cfg.modo : 'mucchi' }, nomi, mano: 1, punti: nomi.map(() => 0), vinte: prima ? prima.vinte : nomi.map(() => 0) };
  mano(st, T.rnd(nomi.length));
  return st;
};
g.aggiungi = (st, x) => { st.nomi.push(x); st.punti.push(0); st.vinte.push(0); st.detto.push(false); st.segreto.mani.push([]); if (!['conta', 'fine'].includes(st.fase)) prendi(st, st.nomi.length - 1, 7); pronto(st); };
g.privato = (st, j) => ({ m: st.segreto.mani[j === null ? st.tocca : j] || [], u: st.fase === 'pescata' && (j === null || j === st.tocca) ? st.segreto.nuova : null });

const chiude = (st, k) => {
  const p = st.segreto.mani.reduce((s, m, q) => q === k ? s : s + m.reduce((a, c) => a + vale(st, c), 0), 0);
  st.punti[k] += p; st.e = { k, p, resti: st.segreto.mani.map(m => m.reduce((a, c) => a + vale(st, c), 0)), vuota: !st.segreto.mani[k].length }; st.zitto = null; st.suono = 'vince'; pronto(st);
  if (st.cfg.goal > 1 && st.punti[k] < st.cfg.goal) { st.fase = 'conta'; st.tocca = undefined; return true; }
  return T.tavolo.finita(st, [k]);
};
// shortcut: dopo 40 turni a testa la mano si chiude con chi ha meno carte (nella fila si può andare avanti a lungo); da togliere se dà fastidio
const tocca = (st, k) => {
  if (++st.turni > 40 * st.nomi.length) { const l = qui(st); return chiude(st, l.reduce((a, b) => st.segreto.mani[b].length < st.segreto.mani[a].length ? b : a)); }
  st.tocca = k; st.fase = 'copri'; st.fatti = []; st.messe = 0; st.att = []; st.bonus = 0; st.segreto.nuova = null;
  return pronto(st);
};
const dueSole = (st, k) => { const n = st.segreto.mani[k].length; if (n > 2) { st.detto[k] = false; if (st.zitto === k) st.zitto = null; } else if (n && !st.detto[k]) st.zitto = k; };
// il turno è finito. Due mucchi: le carte speciali vanno tutte al prossimo. La fila: si tolgono le carte coperte e se ne mettono di nuove
const chiudi = (st, k) => {
  const S = st.segreto, vuota = !S.mani[k].length;
  st.deve = st.pena = 0;
  if (fila(st)) {
    st.cime.filter(m => m.su).forEach(m => S.scarti.push(m.c, ...m.su));
    st.cime = st.cime.filter(m => !m.su);
    for (let c; st.cime.length < 2 && (c = pescaUna(st));) st.cime.push({ c, col: c[0] });
    if (vuota) return chiude(st, k);
    if (st.bonus) { st.fase = 'posa'; st.fatti = []; return pronto(st); }
    dueSole(st, k);
    return tocca(st, segue(st, k));
  }
  const quanti = t => st.att.filter(x => x === t).length;
  if (quanti('G') % 2) { st.verso *= -1; st.log += '. Si gira al contrario'; }
  let p = segue(st, k), salta = quanti('S') > 0 || quanti('+') > 0 || quanti('G') % 2 > 0 && qui(st).length === 2;
  if (quanti('+')) { const n = prendi(st, p, 2 * quanti('+')); st.log += `. ${lui(st, p)} pesca ${quante(n)} e salta`; } else if (salta && p !== k) st.log += `. ${lui(st, p)} salta`;
  if (vuota) return chiude(st, k);
  dueSole(st, k);
  if (salta) p = segue(st, p);
  else if (quanti('P')) { st.deve = 2; st.pena = 2 * quanti('P'); st.log += `. ${lui(st, p)} deve giocarne due`; }
  return tocca(st, p);
};
const metti = (st, k, i, l, col) => {
  const S = st.segreto, m = st.cime[i], su = l.at(-1), nuova = st.fase === 'pescata';
  S.mani[k] = senza(S.mani[k], l); st.messe += l.length; st.fatti.push(i); st.suono = l.some(spec) ? 'si' : 'tic';
  st.log = `${st.fatti.length > 1 ? `${st.log}${st.log.endsWith('!*') ? '' : '.'} Poi` : `${lui(st, k)} ${nuova ? 'pesca e gioca' : 'gioca'}`} *${l.map(nomeCarta).join(' più ')}*`;
  if (fila(st)) {
    m.su = l;
    if (colorata(l, m.c[0])) {
      st.bonus++; st.log += ', *anche il colore!*';
      if (l.length > 1) { S.mani.forEach((_, q) => { if (q !== k && !via(st, q)) prendi(st, q, 1); }); st.log += ' Gli altri pescano una carta'; }
    }
  } else {
    S.scarti.push(m.c, ...l.slice(0, -1));
    st.cime[i] = { c: su, col: su[0] !== 'j' ? su[0] : l.length > 1 && l[0][0] !== 'j' ? l[0][0] : col };
    if (su[0] === 'j' && l.length < 2 || l.every(c => c[0] === 'j')) st.log += `, ora è *${COLORI[st.cime[i].col][0]}*`;
    const t = su === 'jP' ? 'P' : su[1]; if ('+GSP'.includes(t)) st.att.push(t);
  }
  st.segreto.nuova = null;
  if (!S.mani[k].length || nuova || !buone({ ...st, fase: 'turno' }, S.mani[k]).length) return chiudi(st, k);
  st.fase = 'turno';
  return pronto(st);
};
// una carta messa in fila: il premio del colore, o quando si è pescato e non va
const posa = (st, k, c) => {
  const S = st.segreto;
  S.mani[k] = senza(S.mani[k], [c]); st.cime.push({ c, col: c[0] }); st.bonus--; st.suono = 'tic'; st.log += `. Mette in fila *${nomeCarta(c)}*`;
  if (!S.mani[k].length) return chiude(st, k);
  if (st.bonus > 0) return pronto(st);
  dueSole(st, k);
  return tocca(st, segue(st, k));
};
const vuoto = (st, q, cosa) => { if (!T.scena.aVuoto(st, ['turno', 'pescata', 'posa', 'copri'])) return; const n = prendi(st, q, 1); st.log = `${lui(st, q)} ${cosa}: pesca ${n ? quante(n) : '*niente*'}`; st.suono = 'no'; st.ut = Date.now(); pronto(st); return 'resta'; };
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'conta') { if (x !== 'ok' || !capo) return; st.mano++; return mano(st, segue(st, st.e.k)); }   // chi ha vinto dà le carte: comincia quello dopo
  if (x === 'beccato') {
    const q = st.zitto;
    if (q === null) return vuoto(st, j === null ? k : j, 'accusa a torto');
    if (j === q) return;
    st.zitto = null; st.ut = Date.now(); const n = prendi(st, q, 2); st.log = `${lui(st, q)} non ha detto «Ultime due!»: pesca ${quante(n)}`; st.suono = 'no';
    return pronto(st);
  }
  const mia = T.tua(st, j);
  if (x === 'ultima') {
    const q = j === null ? k : j;
    if (st.detto[q]) return;
    if (st.zitto !== q && S.mani[q].length > 2 && !(mia && S.mani[q].length < 5)) return vuoto(st, q, 'dice «Ultime due!» ma non è vero');
    st.detto[q] = true; st.ut = Date.now(); if (st.zitto === q) st.zitto = null; st.log = `${lui(st, q)}: *Ultime due!*`; st.suono = 'tic';
    return 'resta';
  }
  if (x === 'salta') { if (st.fase === 'posa') st.bonus = 0; st.log = `${lui(st, k)} salta`; st.att = []; return st.fase === 'posa' ? tocca(st, segue(st, k)) : chiudi(st, k); }
  if (!mia) return;
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.zitto = null; st.fase = 'turno'; return true; }
  if (st.fase === 'copri') { if (j === null) return; st.fase = 'turno'; }
  const m = S.mani[k];
  T.scena.scade(st, k);
  if (x === 'pesca' && st.fase === 'turno' && !st.messe) {
    if (st.deve) { const n = prendi(st, k, st.pena); st.log = `${lui(st, k)} non ne gioca due: ne pesca ${n}`; st.suono = 'no'; st.deve = st.pena = 0; st.att = []; return tocca(st, segue(st, k)); }
    const c = pescaUna(st); st.log = `${lui(st, k)} pesca`;
    if (!c) return fila(st) ? (st.bonus = 1, st.fase = 'posa', pronto(st)) : tocca(st, segue(st, k));
    m.push(c); ordina(m); if (m.length > 2) st.detto[k] = false; S.nuova = c; st.fase = 'pescata'; st.suono = 'tic';
    return pronto(st);
  }
  // basta così; o la carta pescata si tiene (nella fila allora se ne mette giù una)
  if (x === 'basta') {
    if (st.fase === 'turno' && st.messe >= Math.max(1, st.deve)) return chiudi(st, k);
    if (st.fase !== 'pescata') return;
    S.nuova = null;
    if (fila(st)) { st.bonus = 1; st.fase = 'posa'; return pronto(st); }
    dueSole(st, k);
    return tocca(st, segue(st, k));
  }
  if (!Array.isArray(x)) return;
  if (x[0] === 'p') return st.fase === 'posa' && m.includes(x[1]) ? posa(st, k, x[1]) : undefined;
  const [, i, l, col] = x;
  if (x[0] !== 'g' || !['turno', 'pescata'].includes(st.fase) || !Array.isArray(l) || !Number.isInteger(i) || senza(m, l).length !== m.length - l.length) return;
  if (st.fatti.includes(i) || !combacia(st, l, st.cime[i]) || st.fase === 'pescata' && !l.includes(S.nuova) || st.fase === 'turno' && !basta2(st, m, i, l)) return;
  if (!fila(st) && l.every(c => c[0] === 'j') && !CC.includes(col)) return;
  return metti(st, k, i, l, col);
};

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const { turno, spiega, gente } = T.tavolo;
const banco = (st, tira) => `<div class="tv-tappeto ud-banco"><button class="tv-mazzo${tira ? ' tira' : ''}" id="mazzo" ${tira ? '' : 'disabled'} aria-label="Il mazzo: ${st.mazzo} carte"><i>${dorso}</i><b>${st.mazzo}</b></button>
  <div class="ud-fila${st.cime.length > 6 ? ' tantissime' : st.cime.length > 3 ? ' tante' : ''}">${st.cime.map((m, i) => `<button data-i="${i}" disabled aria-label="${nomeCarta(m.c)}">${carta(m.c)}${m.su ? `<span class="ud-su">${m.su.map(c => carta(c)).join('')}</span>` : ''}${m.c[0] === 'j' && m.col !== 'j' ? `<span class="ut-col c-${m.col}">${COLORI[m.col][0]}</span>` : ''}</button>`).join('')}</div>${st.log ? `<p class="tv-log">${T.detto(st.log)}</p>` : ''}</div>`;
g.scena = (st, j, capo) => {
  const punteggi = y => st.cfg.goal > 1 ? T.punteggi(st, st.punti, y) : '';
  if (st.fase === 'fine') return T.tavolo.vinta(st, `<p class="nota">${st.e.vuota ? 'Ha finito le carte' : 'Aveva meno carte'}: agli altri restavano <b>${st.e.p}</b> punti</p>${punteggi(st.vince[0])}`, capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano}</p><div class="who corto"><p class="lead">${st.e.vuota ? 'Ha finito le carte' : 'Tempo scaduto: ha meno carte'}</p><p class="n">${T.esc(st.nomi[st.e.k])}</p><p>+${st.e.p} punti, da quello che resta agli altri</p></div>${punteggi(st.e.k)}<p class="nota">Vince chi arriva a <b>${st.cfg.goal}</b></p>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Un\'altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const k = st.tocca, mia = T.tua(st, j), io = j === null ? k : j, chi = T.esc(st.nomi[k]), m = (st.mio || {}).m || [], u = (st.mio || {}).u;
  const chiCe = `<div class="ud-chi">${gente(st, { classe: q => st.quante[q] < 3 ? 'una' : '' })}</div>`;
  const A = T.opz.aiuti, voci = T.scena.voci(j, false, 'Ultime due!');
  if (st.fase === 'copri' && j === null) { const [a, b] = T.tavolo.passa(st); return [`${turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, st.deve ? 'deve giocarne due' : '')}${chiCe}${banco(st)}${a}`, b + T.scena.voci(null, true, 'Ultime due!'), alto]; }
  const s = { ...st, fase: st.fase === 'copri' ? 'turno' : st.fase, nuovaC: u }, l = mia && s.fase !== 'posa' ? buone(s, m) : [], posare = mia && s.fase === 'posa', usate = new Set(posare ? m : l.flatMap(x => x[1]));
  const mazzoSi = mia && s.fase === 'turno' && !st.messe;
  const riga = !mia ? turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, st.deve ? 'deve giocarne due' : '') : posare ? turno(true, 'Metti in fila una carta', st.bonus > 1 ? `${st.bonus} da mettere` : '') : s.fase === 'pescata' ? turno(true, 'Hai pescato', nomeCarta(u)) : turno(true, st.messe ? 'Puoi continuare' : 'Tocca a te!', st.deve > st.messe ? 'giocane due' : '');
  const mano = `<div class="${classeMano(m)}${mia ? '' : ' ferma'}${A ? '' : ' cieca'}">${m.map(c => `<button class="ut c-${c[0]}${c === u ? ' nuova' : ''}${usate.has(c) ? ' si' : ' no'}" data-c="${c}" aria-label="${nomeCarta(c)}${usate.has(c) ? '' : ', non va'}" aria-pressed="false">${faccia(c)}</button>`).join('')}</div>`;
  const testo = !mia ? 'Non tocca a te. Tocca una carta per sapere cosa fa.' : posare ? st.messe ? 'Hai fatto anche il colore: <b>liberati di una carta</b>, quella che vuoi.' : 'Non hai giocato: metti in fila la carta che vuoi.' : st.deve && !st.messe ? !A ? `Devi giocare <b>almeno due carte</b>. Non puoi? Ne peschi <b>${st.pena}</b> e salti.` : l.length ? 'Devi giocare <b>almeno due carte</b>: insieme, o una per mucchio.' : `Non puoi giocarne due: ne peschi <b>${st.pena}</b> e salti.` : s.fase === 'pescata' ? !A ? 'Hai pescato questa: se va, toccala e giocala.' : l.length ? 'Va! Toccala e giocala.' : fila(st) ? 'Non va: adesso metti in fila una carta.' : 'La carta che hai pescato non va.' : !A ? 'Tocca <b>una carta</b>, o <b>due</b> che sommate fanno il numero. Se no <b>pesca</b>.' : l.length ? 'Tocca <b>una carta</b>, o <b>due</b> che sommate fanno il numero.' : 'Non hai niente che va: <b>pesca</b>.';
  const base = posare ? null : s.fase === 'pescata' ? ['basta', fila(st) ? !A || l.length ? 'Non la gioco: ne metto una in fila' : 'Metti una carta in fila' : !A || l.length ? 'Tienila e passa' : 'Passa'] : st.messe ? st.messe >= st.deve ? ['basta', 'Basta così'] : null : ['pesca', st.deve ? `Pesca ${st.pena} e salta` : 'Pesca'];
  return [`${riga}${chiCe.replace('>', ' data-vivo>')}${banco(st, mazzoSi)}${mano}`, `${spiega(testo)}${mia ? `<button class="btn big" id="ok"${base ? '' : ' disabled'}>${base ? base[1] : 'Tocca una carta'}</button>` : T.toccaRiga(st)}${voci}`, (el, manda) => {
    alto(el);
    const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), prima = sp.innerHTML, carte = [...el.querySelectorAll('.ut-mano button')], mucchi = [...el.querySelectorAll('.ud-fila button')];
    let su = [];
    const invia = x => { if (ok) { ok.disabled = true; ok.dataset.fermo = 1; } manda(x); };
    const scelte = () => su.map(b => b.dataset.c), dove = () => { const c = scelte(); return posare || !c.length ? [] : st.cime.map((_, i) => i).filter(i => !st.fatti.includes(i) && combacia(s, c, st.cime[i]) && (s.fase !== 'pescata' || c.includes(u)) && basta2(s, m, i, c)); };
    const gioca = i => { const c = scelte(); if (!fila(st) && c.every(x => x[0] === 'j')) return scegliColore(col => invia(['g', i, c, col])); invia(['g', i, c]); };
    const segna = () => {
      const d = mia ? dove() : [], c = scelte(), somma = c.length > 1 && c.every(x => x[1] !== '#') ? c.reduce((a, x) => a + numero(x), 0) : 0;
      carte.forEach(b => b.setAttribute('aria-pressed', su.includes(b)));
      mucchi.forEach((b, i) => { b.disabled = !d.includes(i); });
      const x = c.length === 1 && spec(c[0]);
      sp.innerHTML = !c.length ? prima : T.tavolo.dentro(d.length > 1 ? 'Va in più posti: <b>tocca dove</b> la metti.' : posare ? 'La metti in fila, e te ne liberi.' : x ? x[2] : mia && !d.length ? c.length > 1 ? 'Queste due insieme non vanno.' : usate.has(c[0]) ? 'Da sola non va: <b>aggiungine un\'altra</b> e si sommano.' : 'Adesso non va.' : mia ? 'Va! Giocala.' : 'Vale quel numero.', c.map(nomeCarta).join(' più ') + (somma ? ` = ${somma}` : ''));
      if (!ok) return;
      ok.disabled = c.length ? !(posare || d.length === 1) : !base;
      ok.textContent = c.length ? posare ? 'Mettila in fila' : d.length > 1 ? 'Tocca dove' : d.length ? c.length > 1 ? 'Gioca queste due' : 'Gioca' : 'Così non va' : base ? base[1] : 'Tocca una carta';
    };
    carte.forEach(b => b.onclick = () => {
      if (su.includes(b)) su = su.filter(y => y !== b);
      else { const max = mia && !posare && carte.some(y => y !== b) ? 2 : 1; su = max < 2 || su.length > 1 ? [b] : [...su, b]; if (su.length > 1 && mia && !dove().length) su = [b]; }   // la seconda che non c'entra prende il posto della prima
      T.tone(520, .05); segna();
    });
    mucchi.forEach((b, i) => b.onclick = () => gioca(i));
    const mz = el.querySelector('#mazzo'); if (!mz.disabled) mz.onclick = () => { mz.disabled = true; invia('pesca'); };
    if (ok) ok.onclick = () => su.length ? posare ? invia(['p', scelte()[0]]) : gioca(dove()[0]) : base && invia(base[0]);
  }];
};
g.gara = T.scena.zitti;
T.scena.gioco(g);
}
