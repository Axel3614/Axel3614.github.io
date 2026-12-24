{
// Ultima! (0.36.0), a scena: le carte colorate. Il gioco della scatola con le sue regole (sfida al più quattro, chi non
// dice «Ultima!», i punti), dodici mazzi e dodici aggiunte (0.39.0). Carte, mazzi e testi: data/ultima.js.
// Il mazzo e le mani restano da chi apre. Una carta può dare dei compiti (st.coda), anche a un altro: avanti() li fa uno
// dopo l'altro, poi tocca a st.dopo. Per una carta nuova: la voce in CARTE e l'effetto in E, o quante ne fa pescare in PIU.
const { COLORI, CARTE, BOLLINI, MAZZI, BUIO, AGGIUNTE, RUOTA, TORRI } = T.data.ultima, CC = [...'rlvb'], NOTTE = [...'ptaw'];
const FRUTTI = Object.fromEntries(Object.entries(COLORI).map(([k, v]) => [k, v[2]])), cc = st => st.lato ? NOTTE : CC;
const jolly = c => c[0] === 'j', tipo = c => jolly(c) ? c.slice(0, 2) : c[1], bollo = c => c[2] && c[2] !== '/' ? c[2] : '', davanti = c => c.split('/')[0];
const numero = c => jolly(c) ? null : c[1] === 'D' ? 10 : /\d/.test(c[1]) ? +c[1] : null;
const valore = c => numero(c) ?? (jolly(c) ? 'C4'.includes(c[1]) ? 50 : 40 : 20);
const nomeCarta = c => jolly(c) ? CARTE[tipo(c)][1] : `${CARTE[c[1]] ? CARTE[c[1]][1] : c[1]} ${COLORI[c[0]][0]}`;
const ORDINE = 'rlvbptawj', ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(a[0]) - ORDINE.indexOf(b[0]) || a.localeCompare(b));
const segnoB = b => !b ? '' : COLORI[b] ? `<s class="c-${b}">${FRUTTI[b]}</s>` : `<s>${BOLLINI[b][0]}</s>`;
const faccia = c => { const d = CARTE[tipo(c)], s = d ? d[0] : c[1]; return `${jolly(c) ? `<i class="q">${CC.map(k => FRUTTI[k]).join('')}</i>` : `<i>${FRUTTI[c[0]]}</i>`}${s ? `<b class="${s.length > 1 && !/^[+\d]/.test(s) ? 'e' : ''}">${s}</b>` : ''}${d ? `<u>${d[1]}</u>` : ''}${segnoB(bollo(c))}`; };
const carta = (c, k = '') => `<div class="ut c-${c[0]} ${k}" role="img" aria-label="${nomeCarta(c)}">${faccia(c)}</div>`;
const colore = k => `<span class="ut-col c-${k}">${FRUTTI[k]}${COLORI[k][0]}</span>`;
const spietato = st => st.mz.startsWith('pieta'), senza = st => st.mz === 'jolly';   // senza: senza colori, va sempre tutto

// con Tutto jolly non ci sono né colori né numeri: queste carte non farebbero niente
const COLORATI = ['j0', 'j1', 'j9', 'jw', 'jf', 'jx', 'jb', 'jE', 'ju', 'jN'];
// il mazzo più le aggiunte accese; oltre le persone della scatola vera, più mazzi (al massimo tre)
const lista = (mz, cfg) => { const piu = Object.keys(AGGIUNTE).filter(x => cfg[x] && AGGIUNTE[x][2]).flatMap(x => AGGIUNTE[x][2]); return [...MAZZI[mz][3], ...(mz === 'jolly' ? piu.filter(c => jolly(c) && !COLORATI.includes(tipo(c))) : piu)]; };
const componi = (mz, cfg, n) => {
  const m = T.shuffle(Array(Math.min(3, Math.ceil(n / MAZZI[mz][2]))).fill(lista(mz, cfg)).flat());
  if (mz !== 'facce') return m;
  // dietro a ogni carta ce n'è una della notte
  const b = []; while (b.length < m.length) b.push(...T.shuffle(BUIO.slice()));
  return m.map((c, i) => `${c}/${b[i]}`);
};
const gira = c => c.split('/').reverse().join('/');

const g = {
  id: 'ultima', min: 2, max: 16, name: 'Ultima!', color: 'red', meta: 'Da 2 a 16 · stesso colore o stesso numero, e grida «Ultima!»',
  icon: T.icon('<rect x="14" y="14" width="46" height="66" rx="9" opacity=".45" transform="rotate(-12 37 47)"/><path d="M44 16h36a9 9 0 0 1 9 9v52a9 9 0 0 1-9 9H44a9 9 0 0 1-9-9V25a9 9 0 0 1 9-9zm14 10v30h9V26zm0 38v10h9V64z" fill-rule="evenodd"/>'),
  // le regole con l'esempio disegnato, poi le carte speciali del mazzo e delle aggiunte scelte
  get rules() {
    const cfg = T.get('ultima-esp', {}), v = T.scena.vista(), mz = v && v.g === g && v.st.mz || mazzoScelto(), l = mz === 'sorpresa' ? lista('classico', cfg) : [...lista(mz, cfg), ...(mz === 'facce' ? BUIO : [])];
    const una = {}, bolli = {}; l.forEach((c, i) => { if (CARTE[tipo(c)]) (una[tipo(c)] = una[tipo(c)] || []).push(c); const b = bollo(c); if (b && !COLORI[b]) bolli[b] = bolli[b] || c; });
    const guida = Object.entries(una).map(([t, x], i) => { const c = x[(i * 5) % x.length]; return `<div>${carta(c.slice(0, 2))}<p><b>${CARTE[t][1]}</b>${cosaFa(c, mz)}</p></div>`; }).join('') + Object.entries(bolli).map(([b, c]) => `<div>${carta(c)}<p><b>${BOLLINI[b][1]}</b>${BOLLINI[b][2]}</p></div>`).join('');
    return `<ol><li>${mz === 'jolly' ? 'Va <b>qualsiasi carta</b>: conta cosa fa.' : 'Metti in mezzo una carta con lo <b>stesso colore</b> o lo <b>stesso numero</b>.'}</li></ol>
      ${mz === 'jolly' ? '' : `<div class="ut-esempio"><div>${carta('b6')}<span>In mezzo</span></div><div>${carta('b2', 'si')}<span>Va: è blu</span></div><div>${carta('r6', 'si')}<span>Va: è un 6</span></div><div>${carta('v3', 'no')}<span>Non va</span></div></div>`}
      <ol start="2" class="da2"><li>${mz === 'spara' ? 'Non ne hai? Premi lo <b>sparacarte</b>: può uscire niente, o dodici carte.' : mz.startsWith('pieta') ? 'Non ne hai? <b>Peschi finché ne esce una</b> che va, e la giochi. A <b>25 carte</b> sei fuori.' : 'Non ne hai? <b>Pesca</b>: se va bene la giochi subito, se no passi.'}</li><li>Ti resta <b>una carta</b>? Tocca «<b>Ultima!</b>» prima che giochi il prossimo, o ne peschi 2.</li><li>Chi <b>finisce le carte</b> vince la mano e prende i punti di quelle rimaste agli altri.</li></ol>
      ${EXTRA[mz] ? `<h3>${MAZZI[mz][0]}</h3><p>${EXTRA[mz]}</p>` : ''}${Object.keys(AGGIUNTE).filter(x => cfg[x]).map(x => `<p><b>${AGGIUNTE[x][0]}</b>: ${REGOLA[x] || AGGIUNTE[x][1]}.</p>`).join('')}
      <h3>Le carte speciali</h3><div class="tv-guida">${guida}</div>
      ${una.j4 && mz !== 'jolly' ? '<p><b>Ti danno un Pesca 4?</b> Se pensi che bluffi, sfidalo: se aveva il colore ne pesca 4 lui, se no tu 6.</p>' : ''}`;
  },
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 7], [11, 5]], goal: [[0, 500], [5, 200], [9, 1]] };
// quello che il mazzo cambia oltre alle carte
const EXTRA = {
  pieta: 'Si risponde a un più con un più uguale o più grande: paga chi non ce l\'ha. Col <b>7</b> scambi le carte con chi vuoi, con lo <b>0</b> girano tutte. Vince anche chi resta da solo.',
  pieta2: 'Come Senza pietà, e in più ognuno ha <b>una moneta</b> da usare una volta per mano: o cambi tutte le tue carte, o raddoppi il prossimo più che giochi.',
  facce: 'Si comincia di giorno. Con <b>Gira tutto</b> si gira ogni carta: di notte i colori sono altri, e si pesca molto di più.',
  spara: 'Lo sparacarte tira fuori da <b>zero a dodici</b> carte. Metà delle volte non esce niente.',
  fulmini: 'Hai un <b>fulmine</b>: lo spendi per usare il secondo colore di una carta, o la mossa più forte delle carte col ⚡. Quando li hanno spesi tutti, tornano a tutti.',
  festa: 'Hai la <b>carta identica</b> a quella in mezzo? Giocala subito, anche se non tocca a te.',
  ruota: 'Una carta con la 🎡 fa girare la ruota al prossimo, al posto di giocare.',
  mucchi: 'Si gioca sui mucchi <b>accesi</b>. Da verde diventano gialli e poi rossi: quando scoppia, peschi da 2 a 6 carte.',
  torri: 'Una carta con un bollino ti dà quella <b>torre</b>, anche se ce l\'ha un altro. 🔴 Pesca 1, 🔵 Pesca 2, 🟢 Pesca 4, 🟡 Stop: contro di te non valgono. Con tutte e quattro ti resta <b>una carta sola</b>.'
};
const REGOLA = { corsa: 'il ⏩ alza la velocità: quel numero di carte si gioca a ogni turno, e fa effetto solo l\'ultima. Chi non ce la fa pesca, e si riparte da una', casa: 'col 📜 inventi cosa si fa quando esce quel numero. L\'ultimo che lo fa pesca una carta' };
// cosa fa una carta, detto per il mazzo che si usa
const cosaFa = (c, mz) => mz === 'jolly' && ({ jC: 'Va sempre, e non succede niente.', j2: 'Il prossimo pesca due carte e salta il turno.', j4: 'Il prossimo pesca quattro carte e salta il turno.' })[tipo(c)] || CARTE[tipo(c)][2];

const mazzoScelto = () => { const x = T.get('ultima-mazzo', 'classico'); return MAZZI[x] || x === 'sorpresa' ? x : 'classico'; };
// le carte che un mazzo o una regola aggiungono, una per tipo: quelle del classico si conoscono già
const nuove = (k, uno) => { const l = uno ? [...MAZZI[k][3], ...(k === 'facce' ? BUIO : [])] : AGGIUNTE[k][2] || [], v = {}; l.forEach(c => { const b = bollo(c), t = tipo(c); if (b) v['+' + (COLORI[b] ? 'due' : b)] ||= c; else if (CARTE[t] && !NOTE.includes(t)) v[t] ||= c; }); return Object.values(v); };
const NOTE = [...new Set(MAZZI.classico[3].map(tipo))].filter(t => CARTE[t]), VOLTI = { somma: ['r+', 'b+'], sette: ['l7', 'v0'], volo: ['r5', 'r5'], finche: ['b2', 'l9'], classico: ['r7', 'b+'], spara: ['jH', 'rX'], jolly: ['jC', 'j2'], ruota: ['r3*', 'v5*'], facce: ['p5', 'jC'] };
const ventaglio = (k, uno) => (VOLTI[k] || nuove(k, uno).slice(0, 2)).map(c => carta(c)).join('');
const spiegate = (k, uno) => { if (k === 'classico') return ''; const l = nuove(k, uno), t = uno ? EXTRA[k] : REGOLA[k] && REGOLA[k][0].toUpperCase() + REGOLA[k].slice(1) + '.'; return (t ? `<p>${t}</p>` : '') + (l.length ? `<div class="tv-guida">${l.slice(0, 4).map(c => { const b = bollo(c), B = b && (COLORI[b] ? ['', 'Due colori', 'Vale per il primo colore. Col fulmine anche per il secondo.'] : BOLLINI[b]); return `<div>${carta(c)}<p><b>${B ? B[1] : CARTE[tipo(c)][1]}</b>${B ? B[2] : cosaFa(c, k)}</p></div>`; }).join('')}</div>${l.length > 4 ? `<p class="mn-altre">E altre ${l.length - 4}: le trovi nel <b>?</b> in alto mentre giocate.</p>` : ''}` : ''); };
const ESP = T.scena.espansioni(g, Object.entries(AGGIUNTE).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['🃏', 'Classico', 'come lo conoscete tutti', []], ['🏠', 'Come a casa', 'i +2 si sommano, col 7 si scambiano le carte', ['somma', 'sette']], ['😈', 'Senza pietà', 'Pesca 6 e Pesca 10. A 25 carte sei fuori', [], 'pieta'],
    ['🎉', 'In tanti', 'carta identica? La butti anche se non tocca a te', [], 'festa'], ['🎁', 'A sorpresa', 'ogni partita un mazzo diverso', [], 'sorpresa']],
  liv: { somma: 1, sette: 1, volo: 1, finche: 1, pazze: 2, scambi: 2, pila: 2, rimbalzi: 2, casa: 2, corsa: 3, nemici: 3, speciali: 3, classico: 1, jolly: 1, spara: 1, sfide: 1, festa: 2, ruota: 2, pieta: 2, pieta2: 3, facce: 3, fulmini: 3, mucchi: 3, torri: 3 },
  img: ventaglio, piu: spiegate, mazzo: { base: 'classico', ora: mazzoScelto, metti: k => T.set('ultima-mazzo', k), voci: Object.entries(MAZZI).map(([k, [n, d]]) => [k, n, d]) }
});
g.righe = c => ESP.riga() + T.segAuto('Quando si vince?', 'goal', [[1, 'Una mano'], [200, '200 punti'], [500, '500 punti']], c.goal) + T.segAuto('Carte a testa', 'carte', [[5, '5'], [7, '7'], [10, '10']], c.carte);
g.leggi = () => ({ goal: +(T.segv('goal') || 200), carte: +(T.segv('carte') || 7), tel: T.on('tel'), mazzo: mazzoScelto(), ...ESP.leggi() });

const via = (st, k) => (st.via || []).includes(k) || st.fuori.includes(k);
const nome = (st, k) => T.esc(st.nomi[k]);
const qui = st => st.nomi.map((_, k) => k).filter(k => !via(st, k));
const quante = n => n === 1 ? 'una carta' : `${n} carte`;
const lui = (st, k) => `*${st.nomi[k]}*`, alui = (st, k) => `${T.ad(st.nomi[k])} ${lui(st, k)}`;
const dillo = (st, t) => { st.log += `. ${t}`; };
// il prossimo, nel verso in cui si gira; e tutti gli altri, in fila
const segue = (st, k) => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((k + q * st.verso) % n + n) % n; if (!via(st, x)) return x; } return k; };
const altri = (st, k) => { const l = []; for (let q = segue(st, k); q !== k && !l.includes(q); q = segue(st, q)) l.push(q); return l; };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; return true; };
const compito = (st, ...t) => st.coda.push(...t);
const mostra = (st, q, segno, titolo, testo, carte) => ({ f: 'vista', q, segno, titolo, testo, carte: carte || null });

// ---- pescare
const pescaUna = st => {
  const S = st.segreto;
  if (!S.mazzo.length && S.scarti.length > 1) { const c = S.scarti.pop(); S.mazzo = T.shuffle(S.scarti); S.scarti = [c]; }
  return S.mazzo.pop();
};
const fuori = (st, k) => { const S = st.segreto; st.fuori.push(k); S.scarti.unshift(...S.mani[k]); S.mani[k] = []; if (st.legati && st.legati.includes(k)) st.legati = null; dillo(st, `${lui(st, k)} arriva a 25 carte: è fuori!`); };
// pesca finché prova(carta) è vera (o n carte): torna quante ne ha prese
const prendi = (st, k, n, prova = () => false) => {
  const S = st.segreto; let p = 0;
  for (let c; p < n && !via(st, k) && (c = pescaUna(st));) { S.mani[k].push(c); p++; if (spietato(st) && S.mani[k].length > 24) fuori(st, k); if (prova(c)) break; }
  if (p) { st.detto[k] = false; if (st.zitto === k) st.zitto = null; }
  return p;
};
// q pesca per colpa di da: il nemico giurato ne prende due in più, chi è legato pesca anche lui
const fa = (st, da, q, n, prova) => {
  let p = prendi(st, q, n, prova);
  if (da !== q && st.nemico[da] === q) p += prendi(st, q, 2);
  const o = p && st.legati && st.legati.includes(q) ? st.legati.find(x => x !== q) : undefined;
  if (o !== undefined) { prendi(st, o, p); dillo(st, `Pesca anche ${lui(st, o)}`); }
  return p;
};
const finoA = (st, da, q, col) => fa(st, da, q, 40, c => c[0] === col);
// lo sparacarte: metà delle volte niente, se no da una a dodici
const sparo = () => Math.random() < .5 ? 0 : T.pick([1, 1, 2, 2, 3, 3, 4, 5, 6, 8, 10, 12]);

// ---- chi tocca, e i compiti
// in tanti, o con le carte che fanno pescare tutti, una mano può non finire mai: dopo tanti giri vince chi ha meno carte
const limite = st => { const n = st.nomi.length; return n * (n < 7 ? 30 : n < 11 ? 18 : 12); };
const tocca = (st, k, ancora) => {
  st.tocca = k; st.ora = null;
  if (!ancora) {
    if (++st.turni > limite(st)) { const S = st.segreto, peso = q => S.mani[q].length * 1000 + S.mani[q].reduce((a, c) => a + valore(c), 0); dillo(st, 'Tempo scaduto: vince chi ha meno carte'); return chiude(st, qui(st).sort((a, b) => peso(a) - peso(b))[0]); }
    st.resto = st.vel;
    if (st.forza && st.forza.k === k) st.forza = null;
    if (st.mucchi) { st.accesi = [0, 1, 2].filter(() => Math.random() < .6); if (!st.accesi.length) st.accesi = [T.rnd(3)]; }
  }
  st.fase = !st.cfg.tel && st.ha !== k ? 'copri' : st.pesca || st.fino ? 'paga' : 'turno'; st.segreto.nuova = null;
  return conta(st);
};
const COPERTI = ['dai', 'prendi', 'guarda', 'mucchio', 'raccogli'];   // si vedono le carte: col telefono solo prima si copre
const vai = (st, t) => {
  st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0];
  st.fase = !st.cfg.tel && st.ha !== st.tocca && COPERTI.includes(t.f) ? 'copri' : t.f;
  return conta(st);
};
const avanti = st => {
  const S = st.segreto, l = qui(st);
  // chi si ritrova con una carta senza averla giocata non deve dire niente
  l.forEach(q => { if (S.mani[q].length !== 1) { st.detto[q] = false; if (st.zitto === q) st.zitto = null; } else if (st.zitto !== q) st.detto[q] = true; });
  if (l.length < 2) return chiude(st, l[0] ?? st.chi);
  const z = st.coda[0] && st.coda[0].f === 'dai' ? undefined : [st.chi, ...l].find(q => l.includes(q) && !S.mani[q].length);
  if (z !== undefined) return chiude(st, z);
  for (let t; t = st.coda.shift();) {
    if (t.f === 'mucchio' && via(st, t.q)) t.q = segue(st, t.q);
    if (t.chi) t.chi = t.chi.filter(q => !via(st, q));
    if (t.chi ? t.chi.length : !via(st, t.q)) return vai(st, t);
  }
  return tocca(st, via(st, st.dopo) ? segue(st, st.dopo) : st.dopo);
};

// ---- la mano
const daMano = st => {
  const S = st.segreto = { mazzo: componi(st.mz, st.cfg, st.nomi.length), scarti: [], nuova: null, bluff: false, scelte: {}, pila: [] }, m = S.mazzo, p = st.apre;
  Object.assign(st, { verso: 1, lato: 0, pesca: 0, fino: null, da: -1, dado: 0, zitto: null, detto: st.nomi.map(() => false), e: null, coda: [], ora: null, dopo: p, ha: null, chi: p, fuori: [], legati: null, nemico: {}, forza: null, doppio: null, vel: 1, resto: 1, turni: 0, regole: {}, mucchi: null, accesi: null,
    torri: st.mz === 'torri' ? [null, null, null, null] : null, fulmine: st.mz === 'fulmini' ? st.nomi.map(() => true) : null, monete: st.mz === 'pieta2' ? st.nomi.map(() => true) : null });
  // si aspetta prima di pagare solo se nel mazzo c'è qualcosa con cui rispondere
  st.risp = !!st.cfg.somma || spietato(st) || m.some(c => [...RISPOSTE, ...PILA].includes(tipo(c)));
  S.mani = st.nomi.map(() => m.splice(-st.cfg.carte));
  // la prima in mezzo: niente +4 né carte strane, tornano nel mazzo
  const va1 = senza(st) ? /^jC/ : st.mz === 'classico' ? /^([rlvb][0-9SG+]|jC)$/ : /^[rlvb]\d(\/|$)/;
  const scopri = () => { let i = m.length - 1; while (i > 0 && !va1.test(m[i])) i--; return m.splice(i, 1)[0]; };
  const c = st.cima = scopri(); S.scarti = [c]; st.colore = jolly(c) ? '' : c[0];
  if (st.mz === 'mucchi') { st.mucchi = [c, scopri(), scopri()].map(x => ({ c: x, col: jolly(x) ? '' : x[0], q: 0 })); S.scarti = st.mucchi.map(x => x.c); st.mu = 0; }
  st.log = `${st.cfg.mazzo === 'sorpresa' ? `Stavolta: *${MAZZI[st.mz][0]}*` : 'Si comincia'}: tocca ${alui(st, p)}`;
  tocca(st, p);
  // se la prima è una carta speciale vale già per chi comincia
  if (c === 'jC' && !senza(st)) { st.fase = 'colore'; st.log = `Il primo colore lo sceglie ${lui(st, p)}`; }
  if (c[1] === 'S') { tocca(st, segue(st, p)); st.log = `Si comincia con uno Stop: ${lui(st, p)} salta`; }
  if (c[1] === 'G') { st.verso = -1; tocca(st, qui(st).length > 2 ? segue(st, p) : p); st.log = 'Si comincia con un Inverti: si gira al contrario'; }
  if (c[1] === '+') { prendi(st, p, 2); tocca(st, segue(st, p)); st.log = `Si comincia con un Pesca 2: ${lui(st, p)} pesca 2 e salta`; }
  return true;
};
g.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, mz: cfg.mazzo === 'sorpresa' ? T.pick(Object.keys(MAZZI)) : MAZZI[cfg.mazzo] ? cfg.mazzo : 'classico', punti: nomi.map(() => 0), mano: 1, apre: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) }; daMano(st); return st; };
// una partita lasciata a metà prima della 0.39.0 non ha i pezzi nuovi
const sano = st => { if (!st.mz) { Object.assign(st, { mz: 'classico', lato: 0, fino: null, coda: [], ora: st.fase === 'regola' ? { f: 'regola', q: st.tocca, frase: st.frase, n: 2 } : null, dopo: st.tocca ?? 0, ha: null, chi: st.tocca ?? 0, fuori: [], legati: null, nemico: {}, forza: null, doppio: null, vel: 1, resto: 1, turni: 0, regole: {}, mucchi: null, accesi: null, torri: null, fulmine: null, monete: null, risp: st.cfg.somma || st.cfg.pazze }); if (st.segreto) Object.assign(st.segreto, { scelte: {}, pila: [] }); } return st; };
g.aggiungi = (st, x) => { sano(st); st.nomi.push(x); st.punti.push(0); st.vinte.push(0); st.detto.push(false); [st.fulmine, st.monete].forEach(l => l && l.push(true)); st.segreto.mani.push([]); if (!st.finita) prendi(st, st.nomi.length - 1, st.cfg.carte); conta(st); };
g.privato = (st, j) => { sano(st); const k = j === null ? st.tocca : j, { mani, nuova } = st.segreto, t = st.ora; return { m: ordina(mani[k] || []), u: nuova && nuova[0] === k ? nuova[1] : null, v: t && k === t.q && ['prendi', 'guarda'].includes(st.fase) ? ordina(mani[t.su]) : null }; };
g.mancano = st => st.ora && st.ora.chi ? st.ora.chi : [];

// ---- cosa va
// i segni che valgono come più di uno: un «Inverti e pesca 2» va su un Inverti e su un Pesca 2
const SEGNI = { R: 'RG+', K: 'KGS', P: 'P1Q', Q: 'Q2P' }, segni = t => SEGNI[t] || t;
const sopra = (st, c, cima, col) => st.forza ? c[0] === st.forza.col : jolly(c) || !col || c[0] === col || !jolly(cima) && [...segni(c[1])].some(x => segni(cima[1]).includes(x));
const suMucchio = (st, c, i) => sopra(st, c, st.mucchi[i].c, st.mucchi[i].col);
const normale = (st, c) => st.mucchi ? st.accesi.some(i => suMucchio(st, c, i)) : sopra(st, c, st.cima, st.colore);
const vale = (st, c, k) => normale(st, c) || !!(st.fulmine && st.fulmine[k] && !st.forza && bollo(c) === st.colore);
// quante ne fa pescare (Dado e Pila a sorpresa si vedono al momento), e con cosa si risponde quando si deve pescare
const PIU = { '+': 2, F: 4, u: 1, E: 5, j2: 2, j4: 4, jV: 4, j6: 6, jT: 10, j8: 8, R: 2, P: 1, Q: 2, j3: 3 }, RISPOSTE = ['jR', 'jz', 'jp'], PILA = ['P', 'Q', 'j3', 'jN'];
const risponde = (st, c) => { const t = tipo(c); return RISPOSTE.includes(t) || !st.fino && (PILA.includes(t) || (st.cfg.somma || spietato(st)) && PIU[t] >= st.piu); };
// la carta c si può giocare adesso dal posto j? (nuova: la carta appena pescata, dopo aver pescato vale solo quella)
const va = (st, j, c, nuova) => T.tua(st, j)
  ? st.fase === 'turno' ? vale(st, c, st.tocca) : st.fase === 'paga' ? risponde(st, c) : st.fase === 'pescata' && c === nuova && vale(st, c, st.tocca)
  : (st.cfg.volo || st.mz === 'festa') && !st.mucchi && st.fase === 'turno' && !jolly(c) && davanti(c) === davanti(st.cima) || st.fase === 'paga' && tipo(c) === 'jp' && st.da !== j;
// cosa bisogna scegliere per giocare c, con n carte in mano (c compresa). come: 'p' o 'u' se si spende il fulmine
const potente = (st, k, c) => !!(st.fulmine && st.fulmine[k] && bollo(c) === '~') && (tipo(c) === 'j4' ? ['u'] : jolly(c) ? ['p', 'u'] : ['p']);
const chiede = (st, k, c, n, come) => {
  const t = tipo(c), paga = st.fase === 'paga', l = st.mucchi && !paga ? ['mu'] : [], q = come === 'u' || (st.cfg.sette || spietato(st)) && c[1] === '7' && !jolly(c) ? 'chi' : (CARTE[t] || [])[3];
  if (n > 1 && q === 'butta') l.push('butta');
  if (jolly(c) && !senza(st) && t !== 'jL') l.push('colore');
  if (n > 1 && t === 'jI' && Object.keys(st.regole).length) l.push('regola');
  if (n > (t === 'jQ' ? 2 : 1) && q && q !== 'butta' && !(paga && t === 'jp')) l.push(q);
  return l;
};
const persona = (st, q) => Number.isInteger(q) && q >= 0 && q < st.nomi.length && !via(st, q);
const dita = (st, l, tot, max, k) => Array.isArray(l) && l.length === st.nomi.length && l.every((n, q) => Number.isInteger(n) && n >= 0 && n <= max && (!n || q !== k && !via(st, q))) && l.reduce((a, b) => a + b, 0) <= tot;
const GIUSTO = {
  mu: (st, k, c, r) => st.accesi.includes(r.mu) && suMucchio(st, c, r.mu),
  butta: (st, k, c, r) => cc(st).includes(r.come), colore: (st, k, c, r) => cc(st).includes(r.col), regola: (st, k, c, r) => r.come in st.regole,
  chi: (st, k, c, r) => persona(st, r.su) && r.su !== k, due: (st, k, c, r) => Array.isArray(r.su) && r.su.length === 2 && r.su[0] !== r.su[1] && r.su.every(q => persona(st, q)),
  dividi: (st, k, c, r) => tipo(c) === 'j7' ? dita(st, r.su, 3, 3, k) : dita(st, r.su, 99, 4, k), numero: (st, k, c, r) => Number.isInteger(r.su) && r.su >= 0 && r.su < 10,
  altra: (st, k, c, r) => r.su === undefined || typeof r.su === 'string' && r.su[0] === c[0] && st.segreto.mani[k].filter(x => x === r.su).length > (r.su === c ? 1 : 0)
};

// ---- giocare una carta
const via1 = (st, k, prova) => { const S = st.segreto, l = S.mani[k].filter(prova); S.mani[k] = S.mani[k].filter(c => !prova(c)); S.scarti.unshift(...l); return l.length; };
const passano = st => { const S = st.segreto, l = qui(st), m = l.map(q => S.mani[q]); l.forEach((q, i) => { S.mani[l[((i + st.verso) % l.length + l.length) % l.length]] = m[i]; }); };
const scambia = (st, a, b) => { const S = st.segreto; [S.mani[a], S.mani[b]] = [S.mani[b], S.mani[a]]; };
const spegne = (st, k) => { st.fulmine[k] = false; if (qui(st).every(q => !st.fulmine[q])) { st.fulmine = st.fulmine.map(() => true); dillo(st, 'I fulmini tornano a tutti'); } };
// la torre che protegge p da questa carta
const TORRE = { u: 0, P: 0, '+': 1, Q: 1, j4: 2, F: 2, S: 3, jS: 3 };
const protetto = (st, p, t) => { if (!st.torri || !(t in TORRE) || st.torri[TORRE[t]] !== p) return false; dillo(st, `${lui(st, p)} ha la torre ${TORRI[TORRE[t]][1]}: non vale`); return true; };
const torre = (st, k, i) => {
  st.torri[i] = k; dillo(st, `Prende la torre ${TORRI[i][1]}`);
  if (st.torri.some(q => q !== k)) return;
  const S = st.segreto; S.mani[k] = T.shuffle(S.mani[k]); S.scarti.unshift(...S.mani[k].splice(1)); st.torri = [null, null, null, null]; dillo(st, 'Le ha tutte e quattro: gli resta *una carta sola*');
};
const torreDi = (st, k) => T.shuffle([0, 1, 2, 3].filter(i => st.torri[i] !== k)).sort((a, b) => (st.torri[a] === null) - (st.torri[b] === null))[0];
const cerca = (l, f) => { const n = {}; l.forEach(c => { const x = f(c); if (x !== null) n[x] = (n[x] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
const inTanti = (st, da, l, f) => { l.forEach((q, i) => { if (!via(st, q)) fa(st, da, q, f(q, i)); }); };
const salta1 = (st, p) => { dillo(st, `${lui(st, p)} salta`); return segue(st, p); };
const sfidine = () => T.deck('sfidine', T.data.sfidine).next();
// k: chi ha giocato; p: il prossimo; r: cosa ha scelto. Tornano a chi tocca dopo (niente: al prossimo)
const E = {
  S: (st, k, p, r, t) => protetto(st, p, t) ? p : salta1(st, p),
  G: (st, k) => { st.verso *= -1; return qui(st).length < 3 ? k : segue(st, k); },
  K: (st, k) => { st.verso *= -1; return salta1(st, segue(st, k)); },
  jJ: (st, k, p) => salta1(st, salta1(st, p)),
  A: (st, k) => { dillo(st, 'Saltano tutti'); return k; }, D: (st, k) => k, jP: (st, k) => k,
  T: (st, k) => { inTanti(st, k, altri(st, k), () => 1); dillo(st, 'Una carta a tutti gli altri'); },
  jj: (st, k) => { inTanti(st, k, altri(st, k), () => 2); dillo(st, 'Due carte a tutti gli altri'); },
  // tutte le mani insieme, mescolate e ridate a partire dal prossimo
  jM: (st, k, p) => { const S = st.segreto, l = qui(st), h = T.shuffle(l.flatMap(q => S.mani[q])); l.forEach(q => { S.mani[q] = []; }); for (let q = p; h.length; q = segue(st, q)) S.mani[q].push(h.pop()); },
  jU: (st, k) => { compito(st, { f: 'regola', q: k, titolo: 'Regola vostra', frase: T.mazzo('ultimo', 'ultimo').next(), n: 2 }); },
  jW: (st, k, p, r) => { scambia(st, k, r.su); dillo(st, `Scambia le carte con ${lui(st, r.su)}`); },
  jQ: (st, k, p, r) => { if (!persona(st, r.su)) return; const S = st.segreto, h = T.shuffle(S.mani[k]), l = h.splice(0, Math.min(2, h.length - 1)); S.mani[k] = h; S.mani[r.su].push(...l); if (h.length === 1 && !st.detto[k]) { st.zitto = k; st.zt = Date.now(); } dillo(st, `Regala ${quante(l.length)} ${alui(st, r.su)}`); },
  jL: (st, k, p) => { compito(st, { f: 'sceglie', q: p, da: k }); return segue(st, p); },
  ja: (st, k, p) => {
    const m = ordina(st.segreto.mani[k]), n = m.filter(c => numero(c) === null).length;
    compito(st, mostra(st, k, '💥', 'Attacco finale', `${n === 1 ? 'Una carta speciale' : `${n} carte speciali`}: ${n > 6 ? `${lui(st, p)} ne pesca 25, gli altri cinque` : n ? `${lui(st, p)} ne pesca ${n}` : 'non pesca nessuno'}`, m));
    const a = segue(st, p); if (n > 6) inTanti(st, k, altri(st, k), q => q === p ? 25 : 5); else fa(st, k, p, n);
    return a;
  },
  js: (st, k) => { [k, ...altri(st, k)].forEach(q => prendi(st, q, 24 - st.segreto.mani[q].length)); dillo(st, 'Tutti a 24 carte'); },
  Z: st => { const S = st.segreto; st.lato ^= 1; S.mazzo = S.mazzo.map(gira).reverse(); S.scarti = S.scarti.map(gira).reverse(); S.mani = S.mani.map(m => m.map(gira)); st.cima = S.scarti[S.scarti.length - 1]; st.colore = jolly(st.cima) ? '' : st.cima[0]; st.forza = null; dillo(st, st.lato ? 'Si fa *notte*' : 'Torna il *giorno*'); },
  jB: (st, k, p, r) => { st.fino = r.col; st.da = k; st.piu = 9; },
  jt: (st, k, p, r) => { dillo(st, `${lui(st, r.su)} pesca ${fa(st, k, r.su, 2)}`); },
  H: (st, k, p) => { const n = fa(st, k, p, sparo() + sparo()); compito(st, mostra(st, p, '🚀', n ? `${quante(n)}!` : 'Non esce niente!', `Due spari a ${lui(st, p)}`)); return segue(st, p); },
  f: (st, k, p) => { let n; do n = sparo(); while (!n); n = fa(st, k, p, n); compito(st, mostra(st, p, '🔥', `${quante(n)}!`, `Lo sparacarte ha sparato a ${lui(st, p)}`)); return segue(st, p); },
  jK: (st, k, p, r) => { const n = fa(st, k, r.su, sparo() + sparo()); compito(st, mostra(st, r.su, '🚀', n ? `${quante(n)}!` : 'Non esce niente!', `Due spari a ${lui(st, r.su)}`)); },
  jH: (st, k) => { const l = altri(st, k).map(q => [q, fa(st, k, q, sparo())]).filter(x => x[1]); compito(st, mostra(st, k, '🎆', 'Spara a tutti', l.length ? l.map(([q, n]) => `${lui(st, q)} ${n}`).join(', ') : 'Non è uscito niente a nessuno!')); },
  jY: st => { st.fulmine = st.fulmine.map((x, q) => via(st, q) ? x : !x); },
  I: (st, k) => { compito(st, st.cfg.tel ? { f: 'indica', q: k, chi: qui(st) } : { f: 'dita', q: k }); },
  jm: (st, k, p) => { const S = st.segreto; S.pila = []; for (let c; c = pescaUna(st);) { S.pila.push(c); if (!jolly(c)) break; } const c = S.pila[S.pila.length - 1]; if (c && !jolly(c)) compito(st, { f: 'mucchio', q: p, col: c[0], c, n: S.pila.length }); else { S.mazzo.unshift(...S.pila); S.pila = []; } },
  jl: (st, k, p, r) => { st.legati = r.su; dillo(st, `${lui(st, r.su[0])} e ${lui(st, r.su[1])} sono legati`); },
  d: (st, k, p) => { compito(st, { f: 'obbligo', q: p, da: k, frase: sfidine() }); return segue(st, p); },
  jO: st => { st.mucchi[st.mu].q = 0; },
  O: (st, k) => { torre(st, k, torreDi(st, k)); if (st.torri.some(q => q === k)) torre(st, k, torreDi(st, k)); },
  jZ: (st, k) => { torre(st, k, torreDi(st, k)); },
  jn: (st, k, p, r) => { st.nemico[k] = r.su; dillo(st, `Il suo nemico è ${lui(st, r.su)}`); },
  jp: (st, k, p, r) => { dillo(st, `${lui(st, r.su)} ne pesca ${fa(st, k, r.su, 3)}`); },
  je: (st, k) => { dillo(st, `Gli altri buttano ${quante(altri(st, k).reduce((s, q) => s + via1(st, q, jolly), 0))}`); },
  ji: (st, k, p, r) => { inTanti(st, k, qui(st), q => r.su[q]); dillo(st, `Pescano ${T.elenco(qui(st).filter(q => r.su[q]).map(q => `${lui(st, q)} ${r.su[q]}`)) || 'niente'}`); },
  jR: (st, k) => E.G(st, k),
  s: (st, k, p, r) => { const S = st.segreto, c = T.pick(S.mani[r.su]); S.mani[r.su].splice(S.mani[r.su].indexOf(c), 1); S.mani[k].push(c); compito(st, { f: 'dai', q: k, su: r.su }); dillo(st, `Prende una carta ${alui(st, r.su)}`); },
  n: (st, k) => { const n = via1(st, k, () => true); prendi(st, k, n); dillo(st, `Cambia ${quante(n)}`); },
  jF: (st, k, p, r) => { scambia(st, ...r.su); dillo(st, `${lui(st, r.su[0])} e ${lui(st, r.su[1])} si scambiano le carte`); },
  jo: st => { passano(st); dillo(st, 'Girano le carte di tutti'); },
  jI: (st, k, p, r) => { compito(st, { f: 'inventa', q: k, n: +(r.come ?? 1 + T.rnd(5)), idee: T.shuffle(T.data.gesti.slice()).slice(0, 3) }); },
  j0: (st, k, p, r) => { altri(st, k).forEach(q => finoA(st, k, q, r.col)); dillo(st, 'Tutti gli altri pescano fino a quel colore'); },
  j1: (st, k, p, r) => { dillo(st, `${lui(st, r.su)} pesca ${quante(finoA(st, k, r.su, r.col))}`); },
  j5: (st, k) => { inTanti(st, k, altri(st, k), (q, i) => Math.min(4, i + 1)); dillo(st, 'Pescano uno, due, tre…'); },
  j9: (st, k, p, r) => { const l = altri(st, k).filter(q => !st.segreto.mani[q].some(c => c[0] === r.col)); inTanti(st, k, l, () => 2); dillo(st, l.length ? `Non ce l'${l.length > 1 ? 'hanno' : 'ha'} ${T.elenco(l.map(q => lui(st, q)))}: due carte` : 'Ce l\'hanno tutti'); },
  jb: (st, k, p, r) => { const S = st.segreto, l = []; altri(st, k).forEach(q => { const c = S.mani[q].find(x => numero(x) === r.su); if (!c) return l.push(q); S.mani[q].splice(S.mani[q].indexOf(c), 1); S.scarti.unshift(c); }); inTanti(st, k, l, () => 3); dillo(st, `Numero *${r.su}*: ${l.length ? `non ce l'${l.length > 1 ? 'hanno' : 'ha'} ${T.elenco(l.map(q => lui(st, q)))}, tre carte` : 'ce l\'avevano tutti'}`); },
  jc: (st, k) => { const S = st.segreto, l = qui(st), n = Math.min(...l.map(q => S.mani[q].length)), q = T.pick(l.filter(x => S.mani[x].length === n)); fa(st, k, q, 4); dillo(st, `Le meno di tutti le aveva ${lui(st, q)}: ne pesca 4`); },
  jf: (st, k, p, r) => { const S = st.segreto, l = altri(st, k), c = S.mani[k].filter(x => x[0] === r.come); S.mani[k] = S.mani[k].filter(x => x[0] !== r.come); c.forEach((x, i) => S.mani[l[i % l.length]].push(x)); dillo(st, `Regala ${quante(c.length)}`); },
  jh: st => { compito(st, { f: 'raccogli', che: 'vicino', chi: qui(st) }); },
  jk: (st, k, p, r) => { const S = st.segreto, h = T.shuffle([...S.mani[k], ...S.mani[r.su]]); S.mani[k] = h.splice(0, h.length >> 1); S.mani[r.su] = h; dillo(st, `Mischia le carte con ${lui(st, r.su)}`); },
  jq: (st, k, p, r) => { compito(st, { f: 'prendi', q: k, su: r.su }); }, jr: (st, k, p, r) => { compito(st, { f: 'guarda', q: k, su: r.su }); dillo(st, `Guarda le carte di ${lui(st, r.su)}`); },
  ju: (st, k, p, r) => { compito(st, { f: 'raccogli', che: 'duello', chi: [k, r.su] }); dillo(st, `Duello con ${lui(st, r.su)}`); },
  jw: (st, k, p, r) => { st.forza = { k, col: r.col }; dillo(st, 'Vale solo quel colore'); },
  jy: (st, k) => { compito(st, { f: 'regola', q: k, titolo: 'Mano sul tavolo!', frase: 'Chi l\'ha battuta per ultimo?', n: 4 }); },
  jE: (st, k, p, r) => { let s = 0; const n = fa(st, k, r.su, 40, c => (s += numero(c) || 0) > 10); dillo(st, `${lui(st, r.su)} pesca ${quante(n)}`); }
};
Object.assign(E, { jS: E.S, jG: E.G, h: E.jW, jd: E.d, j7: E.ji });
const unaSola = (st, k, eran) => {
  const n = st.segreto.mani[k].length;
  if (n === 1 && (st.detto[k] || !st.cfg.tel && eran !== 2)) { dillo(st, '*Ultima!*'); st.detto[k] = true; }
  else if (n === 1) { st.zitto = k; st.zt = Date.now(); }
  else { st.detto[k] = false; if (st.zitto === k) st.zitto = null; }
};
// quante ne fa pescare questa carta: il dado e la pila a sorpresa si vedono adesso
const conto = (st, t) => {
  if (t === 'jD') { st.dado = 1 + T.rnd(6); dillo(st, `Il dado dice *${st.dado}*`); return st.dado; }
  if (t !== 'jN') return PIU[t] || 0;
  let n = null, c; const S = st.segreto;
  for (let z = S.mazzo.length + S.scarti.length; n === null && z-- && (c = pescaUna(st));) { S.scarti.unshift(c); n = numero(c); }   // se i numeri sono tutti in mano vale uno
  n = Math.max(1, n || 0); dillo(st, `Il mazzo dice *${n}*`); return n;
};
const GIRANO = ['jV', 'j8', 'R'];   // chi fa pescare girando il verso
const effetto = (st, k, p, c, r, t, paga, vittima) => {
  if (paga && t === 'jR') { const su = st.da; st.da = k; dillo(st, `Tocca ${alui(st, su)} pescare`); return su; }
  if (paga && t === 'jz') { st.pesca = 0; st.fino = null; dillo(st, 'Non pesca niente'); return p; }
  if (paga && t === 'jp') { st.pesca = 0; st.fino = null; dillo(st, `${lui(st, st.da)} ne pesca ${fa(st, k, st.da, 3)}`); return k === vittima ? p : vittima; }
  if (r.come === 'p') return !jolly(c) && 'SG'.includes(t) ? E[t === 'S' ? 'A' : 'K'](st, k, p, r, t) : E[t === '+' ? 'T' : 'jj'](st, k);
  if (r.come === 'u') { dillo(st, `${lui(st, r.su)} ne pesca ${fa(st, k, r.su, t === 'j4' ? 4 : 2)}`); return; }
  if (!PIU[t] && t !== 'jD' && t !== 'jN') return E[t] && E[t](st, k, p, r, t);
  if (GIRANO.includes(t)) { st.verso *= -1; p = segue(st, k); }
  let q = conto(st, t);
  if (st.doppio === k) { q *= 2; st.doppio = null; dillo(st, 'La moneta raddoppia'); }
  if (!paga && protetto(st, p, t)) return p;
  st.pesca += q; st.da = k; st.piu = PIU[t] || 1;
  if (st.risp || st.sfida) return p;
  const n = fa(st, k, p, st.pesca); st.pesca = 0; dillo(st, `${lui(st, p)} pesca ${n} e salta`);
  return segue(st, p);
};
const gioca = (st, k, c, r) => {
  const S = st.segreto, m = S.mani[k], t = tipo(c), b = bollo(c), paga = st.fase === 'paga', volo = k !== st.tocca, vittima = st.tocca, prima = st.colore, eran = m.length;
  if (st.zitto !== null && st.zitto !== k) st.zitto = null;   // il prossimo ha giocato: non lo si becca più
  st.log = `${lui(st, k)} ${volo ? 'al volo gioca' : st.fase === 'pescata' ? 'pesca e gioca' : 'gioca'} *${nomeCarta(c)}*${r.col && t !== 'jL' ? `, ora è *${COLORI[r.col][0]}*` : ''}`;
  const fulmine = r.come === 'p' || r.come === 'u' || st.fulmine && !paga && !volo && !normale(st, c);
  m.splice(m.indexOf(c), 1); S.scarti.push(c); S.nuova = null; S.bluff = m.some(x => x[0] === prima);
  st.sfida = !senza(st) && r.come !== 'u' && (t === 'j4' || t === 'jB' || t === 'j2');
  st.cima = c; st.colore = jolly(c) ? r.col || '' : c[0]; st.tocca = st.chi = k; st.suono = CARTE[t] ? 'si' : 'tic';
  if (fulmine) spegne(st, k);
  if (b === '^') st.vel = Math.min(5, st.vel + 1);
  if (t === 'jv') st.vel = Math.min(5, st.vel + 2);
  // di corsa: fa effetto solo l'ultima carta del turno
  if (!paga && !volo && --st.resto > 0 && m.length) { unaSola(st, k, 0); if (st.zitto === k) st.zitto = null; dillo(st, `Ne deve giocare ${st.resto === 1 ? 'un\'altra' : `altre ${st.resto}`}`); return tocca(st, k, true); }
  // il mucchio: più è pieno più rischia; se scoppia non si vince, si pesca
  if (st.mucchi) {
    const M = st.mucchi[paga ? st.mu : st.mu = r.mu]; Object.assign(M, { c, col: st.colore, q: M.q + 1 });
    if (M.q > 4 && Math.random() < .35 && t !== 'jO') {
      const n = 2 + T.rnd(5), l = altri(st, k); M.q = 0; st.suono = 'no';
      if (t === 'jX') { for (let i = 0; i < n; i++) fa(st, k, l[i % l.length], 1); compito(st, mostra(st, k, '🎁', 'Il mucchio scoppia!', `${quante(n)} agli altri`)); }
      else { fa(st, k, k, n); compito(st, mostra(st, k, '💥', 'Il mucchio scoppia!', `${lui(st, k)} pesca ${quante(n)}`)); dillo(st, 'Il mucchio *scoppia*'); st.pesca = 0; st.fino = null; st.dopo = segue(st, k); return avanti(st); }
    }
  }
  if (t === 'X') { const n = via1(st, k, x => x[0] === c[0]); if (n) dillo(st, `Ne butta altre ${n}`); }
  if (t === 'jx' && r.come) { const n = via1(st, k, x => x[0] === r.come); dillo(st, `Butta ${quante(n)}`); }
  if (t === 'c' && r.su) { S.mani[k].splice(S.mani[k].indexOf(r.su), 1); S.scarti.unshift(r.su); dillo(st, `Butta anche *${nomeCarta(r.su)}*`); }
  const n = S.mani[k].length, num = numero(c);
  unaSola(st, k, eran);
  // ha finito: se l'ultima fa pescare, il prossimo pesca prima di contare
  if (!n) {
    let su = segue(st, k), q = 0;
    if (GIRANO.includes(t)) { st.verso *= -1; su = segue(st, k); }
    if (paga && t === 'jR') su = st.da;
    if (paga && t === 'jp') { su = st.da; q = 3; } else if (t !== 'jz') q = (paga ? st.pesca : 0) + conto(st, t);
    const col = t === 'jB' ? r.col : paga && t === 'jR' ? st.fino : null;
    if (col) finoA(st, k, su, col); else if (q) { fa(st, k, su, q); dillo(st, `${lui(st, su)} ne pesca ancora ${q}`); }
    return chiude(st, k);
  }
  let a = effetto(st, k, segue(st, k), c, r, t, paga, vittima);
  const p = segue(st, k);
  if (num === 7 && (st.cfg.sette || spietato(st))) a = E.jW(st, k, p, r);
  if (num === 0 && (st.cfg.sette || spietato(st))) a = E.jo(st);
  if (b === '*') { compito(st, { f: 'gira', q: p }); a = segue(st, p); }
  if (/[1-4]/.test(b)) torre(st, k, b - 1);
  if (st.regole[num]) compito(st, { f: 'regola', q: k, titolo: `Regola del ${num}`, frase: `${st.regole[num]}. Chi è l'ultimo?`, n: 1 });
  if (b === '°' && !st.regole[num]) compito(st, { f: 'inventa', q: k, n: num, idee: T.shuffle(T.data.gesti.slice()).slice(0, 3) });
  st.dopo = a ?? p;
  return avanti(st);
};
// fine della mano: i punti delle carte rimaste agli altri (e 250 per ognuno fatto fuori: Senza pietà)
const chiude = (st, k) => {
  const resti = st.segreto.mani.map(m => m.reduce((a, c) => a + valore(c), 0)), p = resti.reduce((s, x, q) => q === k ? s : s + x, 0) + 250 * st.fuori.length;
  st.punti[k] += p; st.e = { k, p, resti }; st.coda = []; st.ora = null; st.pesca = 0; st.fino = null; conta(st);
  st.zitto = null; st.suono = 'vince';
  if (st.cfg.goal > 1 && st.punti[k] < st.cfg.goal) { st.fase = 'conta'; st.tocca = undefined; return true; }
  return vince(st, k);
};
const vince = (st, k) => { st.fase = 'fine'; st.finita = true; st.vince = k; st.vinte[k]++; st.tocca = undefined; st.fine = null; return true; };
const pesca = st => {
  const S = st.segreto, k = st.tocca, continua = st.cfg.finche || spietato(st);
  if (st.zitto !== null && st.zitto !== k) st.zitto = null;
  st.dopo = segue(st, k); st.suono = 'tic';
  if (st.mz === 'spara') { const n = fa(st, k, k, sparo()); st.log = `Lo sparacarte dà ${n ? quante(n) : '*niente*'} ${alui(st, k)}`; avanti(st); if (n && st.fase !== 'fine') S.nuova = [k, S.mani[k][S.mani[k].length - 1]]; return true; }
  st.log = '';
  const n = fa(st, k, k, continua ? 40 : 1, c => vale(st, c, k)), c = S.mani[k][S.mani[k].length - 1], coda = st.log;
  st.log = `${lui(st, k)} ${n ? `pesca ${quante(n)}` : 'passa: il mazzo è finito'}${coda}`;
  if (st.vel > 1) { st.vel = 1; dillo(st, 'Si riparte da *una carta* per turno'); }
  st.resto = 1;
  if (via(st, k)) return avanti(st);
  if (n) S.nuova = [k, c];
  if (n && (vale(st, c, k) || !st.cfg.tel)) { st.fase = 'pescata'; return conta(st); }
  avanti(st); if (n) S.nuova = [k, c];
  return true;
};
const tieni = st => { const { nuova } = st.segreto, k = st.tocca; st.log = `${lui(st, k)} pesca e passa`; st.dopo = segue(st, k); avanti(st); if (st.cfg.tel && st.fase !== 'fine') st.segreto.nuova = nuova; return true; };
const prende = st => {
  const k = st.tocca, col = st.fino; st.log = '';
  const n = col ? finoA(st, st.da, k, col) : fa(st, st.da, k, st.pesca); st.log = `${lui(st, k)} pesca ${quante(n)} e salta${st.log}`;
  st.pesca = 0; st.fino = null; st.suono = 'no'; st.dopo = segue(st, k);
  return avanti(st);
};
// tutti hanno scelto: una carta al vicino, o il duello
const raccolta = (st, t) => {
  const S = st.segreto, l = t.giro.filter(q => S.scelte[q] !== undefined && !via(st, q)), togli = q => { S.mani[q].splice(S.mani[q].indexOf(S.scelte[q]), 1); return S.scelte[q]; };
  if (t.che === 'vicino') { const c = l.map(togli); l.forEach((q, i) => S.mani[segue(st, q)].push(c[i])); st.log = 'Una carta a testa al vicino'; }
  if (t.che === 'duello' && l.length === 2) {
    const c = l.map(togli), v = c.map(x => numero(x) || 0), perde = v[0] === v[1] ? null : l[v[0] < v[1] ? 0 : 1];
    if (perde === null) l.forEach((q, i) => S.mani[q].push(c[i])); else S.mani[perde].push(...c);
    st.coda.unshift(mostra(st, l[0], '⚔️', perde === null ? 'Pari!' : `Vince ${st.nomi[l.find(q => q !== perde)]}`, perde === null ? 'Ognuno riprende la sua' : `${lui(st, perde)} le prende tutte e due`, c));
  }
  S.scelte = {};
  return avanti(st);
};
const puntati = (st, n) => { const l = qui(st).filter(q => n[q]); st.legati = null; st.log = ''; inTanti(st, null, l, q => Math.min(5, n[q])); st.log = `${l.length ? `Pescano ${T.elenco(l.map(q => `${lui(st, q)} ${Math.min(5, n[q])}`))}` : 'Nessuno pesca'}${st.log}`; return avanti(st); };
const scelto = (st, x) => { const c = typeof x === 'string' && /^c ([a-z])$/.exec(x); return c && cc(st).includes(c[1]) ? c[1] : null; };
const numeroDi = (x, che) => { const m = typeof x === 'string' && new RegExp(`^${che} (\\d+)$`).exec(x); return m ? +m[1] : null; };
const inMano = (st, k, x) => typeof x === 'string' && st.segreto.mani[k].includes(x);
// i compiti: cosa succede quando chi deve risponde x
const FA = {
  sceglie: (st, k, x, t) => { const c = scelto(st, x); if (!c) return; st.colore = c; st.log = ''; const n = finoA(st, t.da, k, c); st.log = `${lui(st, k)} dice *${COLORI[c][0]}* e pesca ${quante(n)}${st.log}`; st.suono = 'no'; return avanti(st); },
  regola: (st, k, x, t) => { const q = numeroDi(x, 'pesca'); if (x !== 'pesca -' && !persona(st, q)) return; st.log = ''; if (q !== null) fa(st, k, q, t.n); st.log = `${q === null ? 'Nessuno pesca' : `${lui(st, q)} pesca ${t.n}`}${st.log}`; st.suono = q === null ? 'si' : 'no'; return avanti(st); },
  inventa: (st, k, x, t) => { const f = Array.isArray(x) && x[0] === 'inv' && typeof x[1] === 'string' ? x[1].trim().slice(0, 60) : ''; if (f.length < 3) return; st.regole[t.n] = f; st.log = `Regola del *${t.n}*: ${f}`; st.suono = 'si'; return avanti(st); },
  obbligo: (st, k, x, t) => { if (x === 'faccio') { st.coda.unshift({ f: 'giudica', q: t.da, su: k, frase: t.frase }); st.log = `${lui(st, k)} fa la sfida`; return avanti(st); } if (x !== 'pesco') return; st.log = `${lui(st, k)} non la fa: pesca ${fa(st, t.da, k, 2)}`; st.suono = 'no'; return avanti(st); },
  giudica: (st, k, x, t) => { if (x !== 'si' && x !== 'no') return; st.log = x === 'si' ? `${lui(st, t.su)} ce l'ha fatta!` : `${lui(st, t.su)} non ce l'ha fatta: pesca ${fa(st, k, t.su, 2)}`; st.suono = x; return avanti(st); },
  gira: (st, k, x) => {
    if (x !== 'gira') return;
    const S = st.segreto, m = S.mani[k], e = T.pick(Object.keys(RUOTA)), [segno, titolo, testo] = RUOTA[e]; let dice = testo, carte = null;
    st.log = `${lui(st, k)} gira la ruota: *${titolo}*`;
    if (e === 'quasi') { S.mani[k] = T.shuffle(m); S.scarti.unshift(...S.mani[k].splice(2)); }
    if (e === 'numero' || e === 'colore') { const f = e === 'numero' ? numero : c => jolly(c) ? null : c[0], v = cerca(m, f), n = v === undefined ? 0 : via1(st, k, c => String(f(c)) === v); dice = n ? `${lui(st, k)} butta ${quante(n)}: ${e === 'numero' ? `i ${v}` : `il ${COLORI[v][0]}`}` : 'Non c\'è niente da buttare'; }
    if (e === 'rosso' || e === 'blu') dice = `${lui(st, k)} pesca ${quante(finoA(st, null, k, e[0]))}`;
    if (e === 'mostra') carte = ordina(m);
    if (e === 'gira') passano(st);
    if (e === 'guerra') { const l = qui(st).map(q => [q, S.mani[q].filter(c => numero(c) !== null).sort((a, b) => numero(b) - numero(a))[0]]).filter(y => y[1]), top = Math.max(...l.map(y => numero(y[1]))), v = l.filter(y => numero(y[1]) === top); v.forEach(([q, c]) => { S.mani[q].splice(S.mani[q].indexOf(c), 1); S.scarti.unshift(c); }); if (v.length) { dice = `${T.elenco(v.map(([q]) => lui(st, q)))} butta il ${top}`; carte = v.map(y => y[1]); } }
    st.coda.unshift(mostra(st, k, segno, titolo, dice, carte), ...(e === 'urlo' ? [{ f: 'urlo', q: st.chi }] : []));
    return avanti(st);
  },
  urlo: (st, k, x) => { const q = numeroDi(x, 'chi'); if (!persona(st, q)) return; const S = st.segreto, c = ordina(S.mani[q]).sort((a, b) => valore(b) - valore(a))[0]; S.mani[q].splice(S.mani[q].indexOf(c), 1); S.scarti.unshift(c); st.log = `${lui(st, q)} butta *${nomeCarta(c)}*`; return avanti(st); },
  vista: (st, k, x) => x === 'ok' && avanti(st),
  guarda: (st, k, x) => x === 'ok' && avanti(st),
  prendi: (st, k, x, t) => { const S = st.segreto, c = ordina(S.mani[t.su])[numeroDi(x, 'p')]; if (!c) return; S.mani[t.su].splice(S.mani[t.su].indexOf(c), 1); S.mani[k].push(c); st.coda.unshift({ f: 'dai', q: k, su: t.su }); return avanti(st); },
  dai: (st, k, x, t) => { const c = Array.isArray(x) && x[0] === 'dai' && x[1]; if (!inMano(st, k, c)) return; const S = st.segreto; S.mani[k].splice(S.mani[k].indexOf(c), 1); if (!via(st, t.su)) S.mani[t.su].push(c); st.log = `${lui(st, k)} dà una carta ${alui(st, t.su)}`; return avanti(st); },
  mucchio: (st, k, x, t) => {
    const S = st.segreto, m = S.mani[k], buona = c => jolly(c) || c[0] === t.col;
    if (x === 'prendo') { if (m.some(buona)) return; S.mazzo.push(...S.pila); const n = prendi(st, k, S.pila.length); S.pila = []; st.log = `${lui(st, k)} prende il mucchio: ${quante(n)}`; st.suono = 'no'; return avanti(st); }
    const c = Array.isArray(x) && x[0] === 'p' && x[1]; if (!inMano(st, k, c) || !buona(c)) return;
    m.splice(m.indexOf(c), 1); S.pila.push(c); st.log = `${lui(st, k)} mette *${nomeCarta(c)}* sul mucchio`; st.coda.unshift({ ...t, q: segue(st, k), c, n: S.pila.length });
    return avanti(st);
  },
  dita: (st, k, x) => Array.isArray(x) && x[0] === 'dita' && dita(st, x[1], qui(st).length, st.nomi.length) && puntati(st, x[1]),
  indica: (st, k, x, t) => { const q = numeroDi(x, 'ind'), S = st.segreto; if (!persona(st, q) || q === k || !t.chi.includes(k)) return; S.scelte[k] = q; t.chi = t.chi.filter(y => y !== k); if (t.chi.length) return conta(st) && 'resta'; const n = st.nomi.map((_, y) => Object.values(S.scelte).filter(z => z === y).length); S.scelte = {}; return puntati(st, n); },
  raccogli: (st, k, x, t) => { const S = st.segreto, c = Array.isArray(x) && x[0] === 'r' && x[1]; if (!t.chi.includes(k) || !inMano(st, k, c)) return; t.giro = t.giro || t.chi.slice(); S.scelte[k] = c; t.chi = t.chi.filter(y => y !== k); st.suono = 'tic'; return !t.chi.length ? raccolta(st, t) : st.cfg.tel ? conta(st) && 'resta' : vai(st, t); }
};
// chi non risponde: una scelta qualsiasi
const CASO = {
  sceglie: st => `c ${T.pick(cc(st))}`, regola: () => 'pesca -', inventa: (st, k, t) => ['inv', t.idee[0]], obbligo: () => 'pesco', giudica: () => 'si', gira: () => 'gira', urlo: st => `chi ${T.pick(qui(st))}`, prendi: () => 'p 0',
  dai: (st, k) => ['dai', T.pick(st.segreto.mani[k])], mucchio: (st, k, t) => { const c = st.segreto.mani[k].find(y => jolly(y) || y[0] === t.col); return c ? ['p', c] : 'prendo'; }, dita: st => ['dita', st.nomi.map(() => 0)],
  indica: (st, k) => `ind ${T.pick(altri(st, k))}`, raccogli: (st, k) => ['r', T.pick(st.segreto.mani[k])]
};
const mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca, t = st.ora, mia = t && t.chi && st.cfg.tel ? t.chi.includes(j) : T.tua(st, j);
  if (st.fase === 'fine') return;
  if (qui(st).length < 2) return vince(st, qui(st)[0] ?? k ?? 0);
  if (st.fase === 'conta') { if (x !== 'salta' && (x !== 'ok' || !capo)) return; st.mano++; st.apre = segue({ ...st, verso: 1, fuori: [] }, st.apre); return daMano(st); }
  if (x === 'salta') {
    if (st.fase === 'colore') { st.colore = T.pick(CC); return tocca(st, k); }
    if (st.fase === 'esito') { st.dopo = st.poi; return avanti(st); }
    if (t && t.chi) { let r; for (const q of t.chi.slice()) { if (st.ora !== t) break; r = via(st, q) ? (t.chi = t.chi.filter(y => y !== q), t.giro = t.giro || [], t.chi.length ? 'resta' : t.f === 'indica' ? puntati(st, st.nomi.map((_, y) => Object.values(S.scelte).filter(z => z === y).length)) : raccolta(st, t)) : FA[t.f](st, q, CASO[t.f](st, q, t), t); if (!st.cfg.tel) break; } return r && true; }
    if (t) return via(st, k) ? (S.mazzo.unshift(...(t.f === 'mucchio' ? S.pila.splice(0) : [])), avanti(st)) : FA[t.f](st, k, CASO[t.f] ? CASO[t.f](st, k, t) : 'ok', t);
    if (st.pesca || st.fino) return prende(st);
    if (st.fase !== 'pescata') pesca(st);
    return st.fase === 'pescata' ? tieni(st) : true;
  }
  // «Ultima!»: con due carte prima di giocare, o appena resta una sola
  if (x === 'ultima') {
    const q = j === null ? k : j;
    if (st.detto[q] || !(st.zitto === q || mia && ['turno', 'pescata', 'paga'].includes(st.fase) && S.mani[q].length === 2)) return;
    st.detto[q] = true; if (st.zitto === q) st.zitto = null;
    st.log = `${lui(st, q)}: «Ultima!»`; st.suono = 'si';
    return 'resta';
  }
  if (x === 'beccato') {
    const q = st.zitto;
    if (q === null || j === q || j !== null && Date.now() - st.zt < 1500) return;
    prendi(st, q, 2); st.log = `${lui(st, q)} non ha detto «Ultima!»: pesca 2`; st.suono = 'no';
    conta(st);
    return 'resta';
  }
  if (Array.isArray(x) && x[0] === 'g') {
    const c = x[1], q = j === null ? k : j, [, , col, su, come, mu] = x.map(y => y ?? undefined), r = { col, su, come, mu };
    if (t || !S.mani[q] || !inMano(st, q, c) || !va(st, j, c, S.nuova && S.nuova[1])) return;
    if ((come === 'p' || come === 'u') && !(st.fase !== 'paga' && (potente(st, q, c) || []).includes(come))) return;
    const l = chiede(st, q, c, S.mani[q].length, come);
    if (!l.every(d => GIUSTO[d](st, q, c, r))) return;
    // solo quello che serve: il resto non deve cambiare niente
    if (!l.includes('colore')) r.col = undefined;
    if (!l.some(d => ['chi', 'due', 'dividi', 'numero', 'altra'].includes(d))) r.su = undefined;
    if (!l.some(d => ['butta', 'regola'].includes(d)) && come !== 'p' && come !== 'u') r.come = undefined;
    return gioca(st, q, c, r);
  }
  if (st.fase === 'esito') return x === 'ok' && (mia || capo) && (st.dopo = st.poi, avanti(st));
  if (st.fase === 'vista' && x === 'ok' && capo) return avanti(st);
  if (!mia) return;
  if (st.fase === 'copri') return x === 'vedi' && (st.ha = k, st.zitto = null, st.fase = t ? t.f : st.pesca || st.fino ? 'paga' : 'turno', true);
  if (st.fase === 'colore') { const c = scelto(st, x); if (!c) return; st.colore = c; st.log = `Si parte dal *${COLORI[c][0]}*`; return tocca(st, k); }
  if (t) return FA[t.f](st, t.chi && st.cfg.tel ? j : k, x, t);
  if (st.fase === 'turno') {
    if (x === 'pesca') return pesca(st);
    // la moneta (Nessuna pietà): una volta per mano
    if (!st.monete || !st.monete[k] || x !== 'moneta m' && x !== 'moneta d') return;
    st.monete[k] = false; st.suono = 'si';
    if (x === 'moneta d') { st.doppio = k; st.log = `${lui(st, k)} usa la moneta: il prossimo più vale *doppio*`; } else { via1(st, k, () => true); prendi(st, k, st.cfg.carte); st.log = `${lui(st, k)} usa la moneta: *mano nuova*`; }
    return conta(st);
  }
  if (st.fase === 'pescata') return x === 'tieni' && !(spietato(st) && vale(st, S.nuova[1], k)) && tieni(st);
  if (st.fase !== 'paga') return;
  if (x === 'prendo') return prende(st);
  if (x !== 'sfido' || !st.sfida) return;
  // la sfida al più quattro: aveva una carta del colore di prima?
  const bluff = S.bluff, chi = bluff ? st.da : k; let n = 0;
  st.log = '';
  if (st.fino) n = finoA(st, null, chi, st.fino); else n = fa(st, null, chi, st.pesca);
  if (!bluff) n += fa(st, null, chi, 2);
  st.e = { chi: k, di: st.da, bluff, n }; st.pesca = 0; st.fino = null; st.poi = bluff ? k : segue(st, k); st.fase = 'esito'; st.suono = bluff ? 'si' : 'no'; st.log = `${lui(st, chi)} pesca ${n}${st.log}`;
  return conta(st);
};
g.mossa = (st, ...x) => mossa(sano(st), ...x);
g.prova = { chiede, va, potente, suMucchio };   // per le prove (prove/ultima-caso.js)

// ---- le schermate: il tavolo comune (tavolo.js)
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const { turno, gente: persone, tappeto, spiega, tocchi } = T.tavolo;
// cosa va adesso: il colore, o lo stesso numero (o segno) di quella in mezzo
const serve = st => st.forza ? `solo ${colore(st.forza.col)}` : st.colore ? `${colore(st.colore)}${jolly(st.cima) ? '' : ` <b class="ut-n">${CARTE[st.cima[1]] ? CARTE[st.cima[1]][1] : st.cima[1]}</b>`}` : 'qualsiasi carta';
const mucchi = st => st.mucchi ? `<div class="ut-mucchi">${st.mucchi.map((m, i) => `<div class="${st.accesi.includes(i) ? '' : 'spento'} ${m.q > 4 ? 'rosso' : m.q > 2 ? 'giallo' : 'verde'}">${carta(m.c)}<b>${jolly(m.c) && m.col ? COLORI[m.col][0] : m.q > 4 ? 'Scoppia!' : m.q > 2 ? 'Attenti' : 'Sicuro'}</b></div>`).join('')}</div>` : '';
// coi tre mucchi la carta in mezzo è già lì sotto: solo cosa è successo, così la mano resta sullo schermo
const tavolo = (st, tira) => st.mucchi ? `${st.log ? `<p class="tv-log ut-log">${T.detto(st.log)}</p>` : ''}${st.pesca ? `<p class="tv-rischio"><b>Da pescare: ${st.pesca}</b></p>` : ''}${mucchi(st)}` : tappeto({
  mazzo: st.mazzo, dorso: `<span class="ut-dorso">${cc(st).map(k => FRUTTI[k]).join('')}</span>`, tira, carta: carta(st.cima, 'grande'), chi: 'In mezzo', log: st.log, colore: st.colore ? COLORI[st.colore][1] : '',
  sotto: st.pesca || st.fino ? `<p class="tv-rischio"><b>Da pescare: ${st.fino ? `fino al ${COLORI[st.fino][0]}` : st.pesca}</b></p>` : `<p class="tv-rischio ut-serve"><span>Va:</span> ${serve(st)}</p>`
});
const gente = st => persone(st, { fuori: q => st.fuori.includes(q), classe: q => st.quante[q] === 1 ? 'una' : '' });
// quello che resta in tavola, e lo vedono tutti. k: di chi si dice il fulmine
const segni2 = (st, k) => {
  const l = [
    st.turni > limite(st) - qui(st).length && '⏳ <b>Ultimo giro</b>: vince chi ha meno carte', st.mz === 'facce' && (st.lato ? '🌙 È <b>notte</b>' : '☀️ È <b>giorno</b>'), st.vel > 1 && `⏩ <b>${st.vel} carte</b> per turno`, st.forza && `🔒 Solo <b>${COLORI[st.forza.col][0]}</b>`,
    st.legati && `🔗 <b>${nome(st, st.legati[0])}</b> e <b>${nome(st, st.legati[1])}</b>`, ...Object.entries(st.nemico).map(([a, b]) => `🥊 <b>${nome(st, +a)}</b> contro <b>${nome(st, b)}</b>`),
    ...(st.torri || []).flatMap((q, i) => q === null ? [] : [`${TORRI[i][0]} <b>${nome(st, q)}</b>`]), ...Object.entries(st.regole).map(([n, r]) => `<b>${n}</b>: ${T.esc(r)}`),
    st.fulmine && k !== undefined && (st.fulmine[k] ? '⚡ Hai il <b>fulmine</b>' : '⚡ Fulmine speso'), st.doppio !== null && `🪙 Il prossimo più di <b>${nome(st, st.doppio)}</b> vale doppio`
  ].filter(Boolean);
  return l.length ? `<p class="tv-segni">${l.map(x => `<span>${x}</span>`).join('')}</p>` : '';
};
const poi = st => qui(st).length > 2 && st.tocca !== undefined ? `poi ${nome(st, segue(st, st.tocca))}` : '';
const classeMano = l => `tv-mano ut-mano${l.length > 21 ? ' tantissime' : l.length > 12 ? ' tante' : l.length > 8 ? '' : ' poche'}`;
const mano = (l, buona, u, ferma) => `<div class="${classeMano(l)}${ferma ? ' ferma' : ''}">${l.map(c => `<button class="ut c-${c[0]}${c === u ? ' nuova' : ''}${buona(c) ? ' si' : ' no'}" data-c="${c}" aria-label="${nomeCarta(c)}${buona(c) ? '' : ', non va'}" aria-pressed="false">${faccia(c)}</button>`).join('')}</div>`;
const tasti = (st, l, che) => `<div class="scelte">${l.map(q => `<button data-x="${che} ${q}">${nome(st, q)}</button>`).join('')}</div>`;
const coloriTasti = (st, attr) => `<div class="ut-colori">${cc(st).map(k => `<button class="c-${k}" ${attr(k)}>${FRUTTI[k]}${COLORI[k][0]}</button>`).join('')}</div>`;
// cosa fa la carta, coi bollini
const spiegata = (st, c) => { const d = CARTE[tipo(c)], b = bollo(c); return [`${d ? cosaFa(c, st.mz) : `Vale ${c[1]} punti.`}${COLORI[b] ? ` Il secondo colore è <b>${COLORI[b][0]}</b>: per usarlo serve il fulmine.` : b ? ` ${BOLLINI[b][0]} ${BOLLINI[b][2]}` : ''}`, d ? d[1] : nomeCarta(c), jolly(c) ? 'ink' : COLORI[c[0]][1]]; };

// ---- le domande prima di giocare una carta, una alla volta
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k, b, s)));
const conta1 = (st, k, titolo, tot, max, fn) => {
  const n = st.nomi.map(() => 0);
  foglio(titolo, `<div class="prezzi nomi">${qui(st).filter(q => q !== k).map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} <b class="tv-q">0</b></button>`).join('')}</div><button class="btn" id="fatto" disabled>Fatto</button>`, (q, b, s) => {
    const altre = n.reduce((a, x) => a + x, 0) - n[q]; n[q] = n[q] >= max || altre + n[q] >= tot ? 0 : n[q] + 1;
    b.querySelector('b').textContent = n[q]; T.tone(520, .05);
    const f = s.querySelector('#fatto'); f.disabled = !n.some(Boolean); f.onclick = () => fn(n);
  });
};
const TITOLI = { jW: 'Con chi scambi?', h: 'Con chi scambi?', jQ: 'A chi le regali?', jK: 'A chi spari?', jn: 'Chi è il tuo nemico?', s: 'Con chi scambi?', j1: 'Chi pesca?', jk: 'Con chi le mischi?', jq: 'Di chi vuoi vedere le carte?', jr: 'Di chi vuoi vedere le carte?', ju: 'Chi sfidi?' };
const CHIEDI = {
  mu: (st, k, c, ok) => { const l = st.accesi.filter(i => suMucchio(st, c, i)); if (l.length === 1) return ok({ mu: l[0] }); foglio('Su quale mucchio?', `<div class="ut-mucchi">${l.map(i => `<button data-k="${i}">${carta(st.mucchi[i].c)}<b>${st.mucchi[i].q > 4 ? 'Scoppia!' : st.mucchi[i].q > 2 ? 'Attenti' : 'Sicuro'}</b></button>`).join('')}</div>`, i => ok({ mu: +i })); },
  colore: (st, k, c, ok) => T.sheet(`<h3>Che colore?</h3>${coloriTasti(st, x => `data-c="${x}"`)}`, 'Che colore?', s => s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => ok({ col: b.dataset.c }))),
  butta: (st, k, c, ok) => foglio(tipo(c) === 'jf' ? 'Quale colore regali?' : 'Quale colore butti?', coloriTasti(st, x => `data-k="${x}"`), x => ok({ come: x })),
  chi: (st, k, c, ok) => foglio(TITOLI[tipo(c)] || (tipo(c) === '7' ? 'Con chi scambi?' : 'Chi pesca?'), `<div class="prezzi nomi">${qui(st).filter(q => q !== k).map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} <b class="tv-q">${st.quante[q]}</b></button>`).join('')}</div>`, q => ok({ su: +q })),
  due: (st, k, c, ok) => { const l = []; foglio(tipo(c) === 'jl' ? 'Chi leghi? Due persone' : 'Chi si scambia le carte? Due persone', `<div class="prezzi nomi">${qui(st).map(q => `<button class="btn alt" data-k="${q}" aria-pressed="false">${nome(st, q)} <b class="tv-q">${st.quante[q]}</b></button>`).join('')}</div>`, (q, b) => { if (l.includes(+q)) l.splice(l.indexOf(+q), 1); else l.push(+q); b.setAttribute('aria-pressed', l.includes(+q)); T.tone(520, .05); if (l.length === 2) ok({ su: l }); }); },
  dividi: (st, k, c, ok) => tipo(c) === 'j7' ? conta1(st, k, 'Chi pesca? Hai tre carte', 3, 3, su => ok({ su })) : conta1(st, k, 'Quante a testa?', 99, 4, su => ok({ su })),
  numero: (st, k, c, ok) => foglio('Quale numero?', `<div class="ut-numeri">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button class="btn alt" data-k="${n}">${n}</button>`).join('')}</div>`, n => ok({ su: +n })),
  altra: (st, k, c, ok, m) => { const l = m.slice(); l.splice(l.indexOf(c), 1); const y = l.filter(x => x[0] === c[0]); if (!y.length) return ok({}); foglio('Ne butti un\'altra?', `<div class="ut-mano poche">${y.map(x => `<button class="ut c-${x[0]}" data-k="${x}" aria-label="${nomeCarta(x)}">${faccia(x)}</button>`).join('')}</div><button class="btn alt" data-k="">Nessun'altra</button>`, x => ok(x ? { su: x } : {})); },
  regola: (st, k, c, ok) => foglio('Quale regola cambi?', `<div class="ut-mazzi">${Object.entries(st.regole).map(([n, r]) => `<button data-k="${n}"><b>${n}</b>${T.esc(r)}</button>`).join('')}</div>`, n => ok({ come: +n }))
};
const POTENTE = { '+p': 'Tutti gli altri ne pescano una', Sp: 'Saltano tutti: giochi ancora tu', Gp: 'Si gira, e chi viene adesso salta', jCp: 'Tutti gli altri ne pescano due', jCu: 'Uno a scelta ne pesca due', j4u: 'Uno a scelta ne pesca quattro, e non può sfidarti' };
const giocata = (st, k, c, m, invia) => {
  const r = {}, fatte = [], piu = st.fase !== 'paga' && potente(st, k, c);
  const passo = () => {
    const d = chiede(st, k, c, m.length, r.come).find(x => !fatte.includes(x));
    if (!d) { T.closeSheet(); return invia(['g', c, r.col, r.su, r.come, r.mu]); }
    CHIEDI[d](st, k, c, v => { fatte.push(d); Object.assign(r, v); passo(); }, m);
  };
  if (!piu) return passo();
  foglio('Usi il fulmine?', `<div class="ut-mazzi"><button data-k=""><b>No, normale</b>${CARTE[tipo(c)][2]}</button>${piu.map(p => `<button data-k="${p}"><b>⚡ Sì</b>${POTENTE[tipo(c) + p]}</button>`).join('')}</div>`, p => { if (p) r.come = p; passo(); });
};

// ---- i compiti: cosa si legge in alto (a chi tocca, e agli altri), e cosa si fa
const DETTO = {
  sceglie: ['Scegli un colore: peschi finché non esce', 'sceglie un colore e pesca'], regola: ['Chi pesca?', 'dice chi pesca'], inventa: ['Inventa una regola', 'inventa una regola'], obbligo: ['Fai la sfida?', 'fa la sfida, o pesca due carte'],
  giudica: ['Ce l\'ha fatta?', 'dice se la sfida vale'], gira: ['Gira la ruota!', 'gira la ruota'], urlo: ['Chi ha urlato per primo?', 'dice chi ha urlato per primo'], prendi: ['Prendi una carta', 'sceglie una carta'], guarda: ['Solo tu le vedi', 'guarda le carte di uno'],
  dai: ['Scegli la carta da dare', 'sceglie una carta da dare'], mucchio: ['Metti una carta sul mucchio', 'deve mettere una carta sul mucchio'], dita: ['Tre, due, uno… indicate!', 'conta le dita'], indica: ['Indica qualcuno!', ''], raccogli: ['Scegli una carta', '']
};
const scheda = (k, t) => `<div class="card scheda" style="--c:var(--lemon)"><span class="k">${k}</span><span class="t">${t}</span></div>`;
// una carta della mano da scegliere: il tasto dice cosa succede
const sceglie1 = (st, dice, che, base) => (el, manda) => {
  alto(el); const b = el.querySelector('#ok'); let scelta = null;
  const via = c => { b.disabled = true; b.dataset.fermo = 1; manda([che, c]); };
  tocchi(el, c => spiegata(st, c), (c, si) => { scelta = si ? c : null; b.disabled = !scelta && !base; b.textContent = scelta ? `${dice} «${nomeCarta(c)}»` : base ? base[1] : 'Scegli una carta'; }, via);
  b.onclick = () => scelta ? via(scelta) : base && (b.disabled = true, b.dataset.fermo = 1, manda(base[0]));
};
const COMPITI = {
  sceglie: (st, t, mio) => [mano(mio.m, () => false, null, true), coloriTasti(st, c => `data-x="c ${c}"`)],
  regola: (st, t) => [scheda(T.esc(t.titolo), T.esc(t.frase)) + tasti(st, qui(st), 'pesca'), '<button class="btn alt" id="nessuno" data-x="pesca -">Nessuno</button>'],
  inventa: (st, t) => [`${scheda(`Quando esce un ${t.n}`, 'Cosa fanno tutti?')}<div class="ut-mazzi">${t.idee.map((x, i) => `<button data-idea="${i}"><b>${T.esc(x)}</b></button>`).join('')}</div><label class="blk scrivo"><span>Oppure scrivila tu</span><input class="campo" id="mia" maxlength="60" autocomplete="off" enterkeyhint="done"></label>`, '<button class="btn big" id="ok" disabled>Va bene questa</button>', (el, manda) => {
    alto(el); const b = el.querySelector('#ok'), x = el.querySelector('#mia'), invia = f => { b.disabled = true; b.dataset.fermo = 1; manda(['inv', f]); };
    x.oninput = () => { b.disabled = x.value.trim().length < 3; }; b.onclick = () => invia(x.value.trim());
    el.querySelectorAll('[data-idea]').forEach(y => y.onclick = () => invia(t.idee[+y.dataset.idea]));
  }],
  obbligo: (st, t) => [scheda('La sfida', T.esc(t.frase)), '<button class="btn big" id="ok" data-x="faccio">La faccio!</button><button class="btn alt" id="no" data-x="pesco">No, pesco due carte</button>'],
  giudica: (st, t) => [scheda(`La sfida di ${nome(st, t.su)}`, T.esc(t.frase)), '<button class="btn big" id="ok" data-x="si">Sì, bravi!</button><button class="btn alt" id="no" data-x="no">No: due carte</button>'],
  gira: () => ['<div class="ut-ruota" aria-hidden="true">🎡</div>', '<button class="btn big" id="ok" data-x="gira">Gira la ruota</button>'],
  urlo: st => [`${scheda('Il primo che urla', '«Ultima!»')}${tasti(st, qui(st), 'chi')}`, ''],
  prendi: (st, t, mio) => [`<p class="nota">Le carte di <b>${nome(st, t.su)}</b></p><div class="${classeMano(mio.v || [])}">${(mio.v || []).map((c, i) => `<button class="ut c-${c[0]}" data-x="p ${i}" aria-label="${nomeCarta(c)}">${faccia(c)}</button>`).join('')}</div>`, '<p class="tocca io">Tocca quella che vuoi</p>'],
  guarda: (st, t, mio) => [`<p class="nota">Le carte di <b>${nome(st, t.su)}</b></p><div class="${classeMano(mio.v || [])}">${(mio.v || []).map(c => carta(c)).join('')}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>'],
  dai: (st, t, mio) => [mano(mio.m, () => true), `${spiega(`Scegli la carta da dare ${T.ad(st.nomi[t.su])} <b>${nome(st, t.su)}</b>.`)}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, sceglie1(st, 'Dai', 'dai')],
  mucchio: (st, t, mio) => { const buona = c => jolly(c) || c[0] === t.col, si = mio.m.some(buona); return [`<div class="ut-pila">${carta(t.c, 'grande')}<p>Nel mucchio: <b>${t.n}</b><br>Serve ${colore(t.col)}</p></div>${mano(mio.m, buona)}`, `${spiega(si ? 'Metti una carta di questo colore, o un jolly.' : `Non ne hai: prendi tutto il mucchio, <b>${quante(t.n)}</b>.`)}<button class="btn big" id="ok"${si ? ' disabled' : ''}>${si ? 'Scegli una carta' : `Prendi ${quante(t.n)}`}</button>`, sceglie1(st, 'Metti', 'p', si ? null : ['prendo', `Prendi ${quante(t.n)}`])]; },
  dita: st => ['<div class="who corto"><p class="lead">Al via, tutti insieme</p><p class="n">Indicate qualcuno!</p><p>Una carta per ogni dito puntato, al massimo cinque</p></div>', '<button class="btn big" id="ok">Segna le dita</button><button class="btn alt" id="no">Nessuno</button>', (el, manda) => { alto(el); const m = n => { T.closeSheet(); manda(['dita', n]); }; el.querySelector('#ok').onclick = () => conta1(st, -1, 'Quante dita a testa?', qui(st).length, st.nomi.length, m); el.querySelector('#no').onclick = () => manda(['dita', st.nomi.map(() => 0)]); }],
  indica: (st, t, mio, j) => ['<div class="who corto"><p class="lead">Una carta per ogni dito puntato</p><p class="n">Chi indichi?</p></div>' + tasti(st, qui(st).filter(q => q !== j), 'ind'), ''],
  raccogli: (st, t, mio) => [mano(mio.m, () => true), `${spiega(t.che === 'vicino' ? 'La carta che scegli va al <b>prossimo</b>.' : 'Il numero <b>più basso</b> si prende tutte e due le carte.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, sceglie1(st, t.che === 'vicino' ? 'Passa' : 'Gioca', 'r')]
};

g.scena = (st, j, capo) => {
  sano(st);
  const k = st.tocca, t = st.ora, chi = k === undefined ? '' : nome(st, k), insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j;
  const punteggi = y => st.cfg.goal > 1 ? T.punteggi(st, st.punti, y) : '', sopra2 = tira => `${gente(st)}${segni2(st, io)}${tavolo(st, tira)}`;
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">${st.e && !st.quante[st.vince] ? 'Ultima! Vince' : st.turni > limite(st) ? 'Ha meno carte: vince' : 'Vince'}</p><p class="n">${nome(st, st.vince)}</p>${st.e && st.cfg.goal < 2 ? `<p>agli altri restavano <b>${st.e.p}</b> punti</p>` : ''}</div>${punteggi(st.vince)}${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano}</p><div class="who corto"><p class="lead">${!st.quante[st.e.k] ? 'Ha finito le carte' : st.turni > limite(st) ? 'Tempo scaduto: ha meno carte' : 'Nessun altro in gioco'}</p><p class="n">${nome(st, st.e.k)}</p><p>+${st.e.p} punti, da quello che resta agli altri</p></div>${punteggi(st.e.k)}<p class="nota">Vince chi arriva a <b>${st.cfg.goal}</b></p>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Un\'altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const beccato = st.zitto === null ? '' : j !== null && st.zitto === j ? '<button class="btn big vieta" id="ult" data-x="ultima">Ultima!</button>' : `<button class="btn alt vieta tardi" id="bec" data-x="beccato">${nome(st, st.zitto)} non ha detto «Ultima!»</button>`;
  if (st.fase === 'copri') return [`${turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, t ? '' : poi(st))}${sopra2()}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t ? `<p>${DETTO[t.f][0]}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>${beccato.replace(' tardi', '')}`, alto];
  if (st.fase === 'colore') return [`${turno(mia, mia ? 'Scegli il primo colore' : `${chi} sceglie il primo colore`)}${sopra2()}${mia ? mano(mio.m, () => false, null, true) : ''}`, mia ? coloriTasti(st, c => `data-x="c ${c}"`) : T.toccaRiga(st), alto];
  if (st.fase === 'vista') return [`<div class="who ut-vista"><p class="s" aria-hidden="true">${t.segno}</p><p class="n">${T.esc(t.titolo)}</p><p>${T.detto(t.testo)}</p></div>${t.carte ? `<div class="${classeMano(t.carte)}">${t.carte.map(c => carta(c)).join('')}</div>` : ''}${gente(st)}`, mia || capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : T.toccaRiga(st), alto];
  if (t) {
    // gli altri vedono la frase della sfida o della regola, e il tavolo
    if (!mia) return [`${insieme ? turno(false, 'Fatto! Si aspettano gli altri', '') : turno(false, `${chi} ${DETTO[t.f][1]}`)}${t.frase ? scheda(t.titolo ? T.esc(t.titolo) : 'La sfida', T.esc(t.frase)) : ''}${sopra2()}${insieme ? T.contano(st, t.chi, '') : ''}${mio.m.length ? mano(mio.m, () => false, null, true) : ''}`, insieme ? '' : T.toccaRiga(st), alto];
    const [mezzo, basso, mount] = COMPITI[t.f](st, t, mio, j);
    return [`${turno(true, DETTO[t.f][0], j === null ? chi : '')}${['sceglie', 'gira'].includes(t.f) ? sopra2() : t.f === 'mucchio' || t.f === 'raccogli' ? gente(st) : ''}${mezzo}${insieme ? T.contano(st, t.chi, '') : ''}`, basso, mount || alto];
  }
  if (st.fase === 'esito') return [`<div class="who corto${st.e.bluff ? '' : ' falso'}"><p class="lead">${nome(st, st.e.chi)} sfida ${nome(st, st.e.di)}</p><p class="n">${st.e.bluff ? 'Bluffava!' : 'Era vero!'}</p><p>${st.e.bluff ? `Aveva il colore: pesca ${quante(st.e.n)}` : `Non aveva il colore: ${nome(st, st.e.chi)} ne pesca ${st.e.n}`}</p></div>${gente(st)}`,
    mia || capo ? `<button class="btn big" id="ok" data-x="ok">Tocca ${T.ad(st.nomi[st.poi])} ${nome(st, st.poi)}</button>` : T.toccaRiga(st), alto];
  const fuori1 = j !== null && st.fuori.includes(j), paga = mia && st.fase === 'paga', pescata = mia && st.fase === 'pescata', buone = fuori1 ? [] : mio.m.filter(c => va(st, j, c, mio.u)), volo = !mia && buone.length, daPagare = st.fino ? `fino al ${COLORI[st.fino][0]}` : st.pesca;
  const riga = paga ? turno(true, `Devi pescar${st.fino ? 'e' : 'ne'} ${daPagare}!`) : pescata ? turno(true, 'Hai pescato', nomeCarta(mio.u)) : mia ? turno(true, 'Tocca a te!', st.resto > 1 ? `${st.resto} carte da giocare` : poi(st)) : volo ? turno(true, 'Al volo!', st.fase === 'paga' ? 'hai il Dispetto' : 'hai la carta identica') : turno(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, poi(st));
  const carte = pescata && j === null ? `<div class="ut-mano">${carta(mio.u, 'enorme')}</div>` : mano(mio.m, c => buone.includes(c), mio.u, !mia && !volo);
  const obbliga = pescata && spietato(st) && buone.length, spara = st.mz === 'spara';
  const testo = fuori1 ? 'Sei fuori: guarda come va a finire!' : paga ? st.sfida ? 'Pensi che avesse il colore di prima? <b>Sfidalo</b>: se è vero pesca lui.' : buone.length ? 'Pesca, oppure rispondi con una carta che <b>brilla</b>.' : 'Peschi e salti il turno.' : pescata ? obbliga ? 'Questa va: devi giocarla.' : buone.length ? 'La carta che hai pescato va: la giochi?' : 'La carta che hai pescato non va.' : mia ? buone.length ? 'Tocca una carta che <b>brilla</b> e giocala.' : spara ? 'Non hai niente che va: premi lo <b>sparacarte</b>.' : 'Non hai niente che va: <b>pesca</b>.' : volo ? 'Giocala adesso, anche se non tocca a te!' : 'Non tocca a te. Tocca una carta per leggere cosa fa.';
  const base = paga ? ['prendo', `Pesca ${daPagare}`] : obbliga ? null : pescata ? ['tieni', buone.length ? 'Tienila e passa' : 'Passa'] : mia ? ['pesca', spara ? 'Premi lo sparacarte' : 'Pesca'] : null;
  const due = mia && !st.detto[io] && mio.m.length === 2 && buone.length ? '<button class="btn alt vieta" id="ult" data-x="ultima">Ultima!</button>' : '';
  const subito = pescata && j === null && buone.length ? '<button class="btn big" id="subito">Giocala</button>' : '';
  return [`${riga}<div class="tv-vivo" data-vivo>${sopra2(mia && st.fase === 'turno')}</div>${carte}`,
    `${spiega(testo)}${subito}${base ? `<button class="btn ${subito ? 'alt' : 'big'}" id="ok">${base[1]}</button>` : volo || obbliga && j !== null ? '<button class="btn big" id="ok" disabled>Tocca la carta</button>' : ''}${paga && st.sfida ? '<button class="btn alt" id="sfido" data-x="sfido">Non ci credo: sfida</button>' : ''}${mia && st.fase === 'turno' && st.monete && st.monete[io] ? '<button class="btn alt" id="moneta">🪙 Usa la moneta</button>' : ''}<div class="gruppo" data-vivo>${beccato || due}</div>`, (el, manda) => {
      alto(el);
      const b = el.querySelector('#ok');
      let scelta = null;
      const invia = x => { if (b) { b.disabled = true; b.dataset.fermo = 1; } manda(x); }, gioco = c => giocata(st, io, c, mio.m, invia);
      // toccata due volte: via
      tocchi(el, c => { const [d, n, col] = spiegata(st, c); return [`${d}${mia && !buone.includes(c) && st.fase === 'turno' ? ' <b>Adesso non va.</b>' : ''}`, n, col]; }, (c, si) => { scelta = si ? c : null; if (!b) return; b.disabled = !si && !base; b.textContent = si ? `Gioca «${nomeCarta(c)}»` : base ? base[1] : 'Tocca la carta'; }, gioco);
      // il mazzo sta in un pezzo che si ridisegna da solo: si ascolta da fuori
      el.querySelector('.stage').addEventListener('click', e => { const m = e.target.closest('#mazzo'); if (m && !m.disabled) { m.disabled = true; invia('pesca'); } });
      const m = el.querySelector('#moneta'), s = el.querySelector('#subito');
      if (m) m.onclick = () => foglio('La tua moneta, una volta sola', '<div class="ut-mazzi"><button data-k="m"><b>Mano nuova</b>Butti tutte le tue carte e ne peschi di nuove</button><button data-k="d"><b>Doppio</b>Il prossimo più che giochi vale il doppio</button></div>', x => { T.closeSheet(); invia(`moneta ${x}`); });
      if (s) s.onclick = () => gioco(mio.u);
      if (b) b.onclick = () => scelta ? gioco(scelta) : base && invia(base[0]);
    }];
};
T.scena.gioco(g);
}
