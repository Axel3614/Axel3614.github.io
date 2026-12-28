{
// Quale filo taglio? (0.89.0; Keep Talking and Nobody Explodes, chiesto dall'utente il 29 dicembre 2026). Uno ha la bomba, gli altri il manuale: ci si
// salva solo parlando. Enigmi e manuale in data/filo.js. Chi disinnesca fa tutto sul suo telefono, senza aspettare la rete: a chi apre manda solo a che
// punto è (errori e fatti, sempre tutti: se un messaggio si perde non fa niente); il tempo lo tiene chi apre
const F = T.filo, E = F.E, BASE = ['fili', 'bottone', 'simboli'], TIPI = Object.keys(E), VERI = TIPI.filter(t => !E[t].secca);
const g = {
  id: 'filo', min: 2, max: 12, name: 'Quale filo taglio?', color: 'red', meta: 'Da 2 a 12 · uno vede la bomba, gli altri il manuale',
  icon: T.icon('<path d="M10 34h80v50a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6zm12 12v14h26V46z" fill-rule="evenodd"/><path d="M34 34V22c0-8 6-12 14-12h18c8 0 10 6 10 12" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M60 46v32M74 46v10M74 68v10" stroke="var(--c,#000)" stroke-width="7" stroke-linecap="round" style="mix-blend-mode:screen"/>'),
  rules: '<ol><li>Uno <b>disinnesca</b>: vede la bomba, e nessun altro può guardarla.</li><li>Gli altri hanno il <b>manuale</b>. Lui dice cosa vede, loro gli dicono cosa fare.</li><li>Ogni enigma risolto accende una luce <b>verde</b>. Tutte verdi: siete salvi.</li><li>Se sbaglia, il tempo corre <b>più veloce</b>. Al terzo errore, o a tempo finito, <b>scoppia</b>.</li></ol>',
  cosa: 'hanno il manuale sul loro'
};
g.auto = { enigmi: [[0, 3], [3, 4], [5, 5], [8, 7]] };
const REGOLE = [['secco', 'Un errore e scoppia', 'Niente terza possibilità: al primo sbaglio, bum.'], ['nuovo', 'Manuale nuovo ogni volta', 'Le regole cambiano a ogni bomba: chi le sa a memoria non è più avvantaggiato.'], ['intero', 'Ognuno ha tutto il manuale', 'Di solito le pagine sono divise tra voi, e serve chi ha quella giusta.'], ['scherzi', 'Luce e sveglia', 'Ogni tanto va via la luce, o suona una sveglia da spegnere.']];
const COSA = {
  fili: 'Se ne taglia uno solo. Ma quale?', bottone: 'Un tocco, o si tiene premuto? E quando si molla?', simboli: 'Quattro disegni strani, da toccare nell\'ordine giusto.', colori: 'Le luci lampeggiano, ma si tocca un altro colore.',
  parole: '«Ho», «oh» o «o»? Spiegarsi a voce è il difficile.', memoria: 'Cinque giri: bisogna ricordarsi cosa si è premuto prima.', morse: 'Una luce che lampeggia in codice Morse.', stelle: 'Fili di due colori, stelle e lucine: quali si tagliano?', sequenza: 'Quattro pannelli di fili da contare, uno dopo l\'altro.',
  labirinto: 'I muri li vede solo chi ha il manuale.', parola: 'Cinque lettere da girare finché esce la parola giusta.', gas: 'Una domanda, ogni tanto: rispondi in fretta.', leva: 'Si carica da sola: ogni tanto va scaricata.', manopola: 'Ogni tanto va girata dalla parte giusta.'
};
const ESP = T.scena.espansioni(g, [...TIPI.map(t => [t, E[t].nome, COSA[t]]), ...REGOLE], {
  pronti: [
    ['filo:fili', 'La prima bomba', 'I fili, il bottone e i simboli: si impara subito', []],
    ['filo:parole', 'Capirsi a voce', 'Parole che si confondono, colori e memoria', ['fili', 'colori', 'parole', 'memoria']],
    ['filo:labirinto', 'Testa fredda', 'Il labirinto, la parola d\'ordine e i fili con le stelle', ['bottone', 'simboli', 'stelle', 'labirinto', 'parola']],
    ['filo:gas', 'Non ti distrarre', 'Il gas, la leva e la manopola si svegliano ogni tanto', ['fili', 'simboli', 'colori', 'parole', 'gas', 'leva', 'manopola']],
    ['filo:morse', 'Da professionisti', 'Il Morse, i fili in fila e tutto il difficile', ['parole', 'memoria', 'morse', 'stelle', 'sequenza', 'labirinto', 'parola']],
    ['filo:bomba', 'Tutto insieme', 'Ogni enigma e ogni seccatura', TIPI]
  ],
  liv: { fili: 1, bottone: 1, simboli: 1, colori: 1, parole: 2, memoria: 2, stelle: 2, labirinto: 2, parola: 2, morse: 3, sequenza: 3, gas: 'Seccature: si risvegliano sempre', leva: 'Seccature: si risvegliano sempre', manopola: 'Seccature: si risvegliano sempre', secco: 'Regole', nuovo: 'Regole', intero: 'Regole', scherzi: 'Regole' },
  titoli: [1, 2, 3, 'Seccature: si risvegliano sempre', 'Regole'], img: k => T.fig('filo', k)
}, 'Come si gioca?', 'La prima bomba');
g.righe = c => ESP.riga() + T.segAuto('Quanti enigmi?', 'enigmi', [[3, '3'], [5, '5'], [7, '7'], [9, '9'], [11, '11']], c.enigmi) + `<div class="blk"><span>Quanto tempo?<small>Auto: dipende da quanti enigmi ci sono</small></span>${T.seg('min', [[0, 'Auto'], [3, '3 minuti'], [5, '5'], [8, '8'], [12, '12']], c.min || 0)}</div>`;
g.leggi = () => ({ ...ESP.leggi(), enigmi: +(T.segv('enigmi') || -1), min: +(T.segv('min') || 0) });

// ---- la partita
const accesi = cfg => { const l = TIPI.filter(t => cfg[t]); return l.some(t => !E[t].secca) ? l : [...BASE, ...l]; };
const vel = e => 1 + e * .25;   // dopo ogni errore il tempo corre di più
// le pagine: divise tra chi ha il manuale, almeno due a testa
const dividi = st => {
  const chi = st.nomi.flatMap((_, k) => k === st.q ? [] : [k]); st.pag = st.nomi.map(() => []);
  if (st.cfg.intero || chi.length < 2) { chi.forEach(k => { st.pag[k] = st.tipi; }); return; }
  const giro = T.shuffle(chi); T.shuffle(st.tipi).forEach((t, i) => st.pag[giro[i % giro.length]].push(t));
  giro.forEach(k => { while (st.pag[k].length < Math.min(2, st.tipi.length)) st.pag[k].push(T.pick(st.tipi.filter(t => !st.pag[k].includes(t)))); });
};
g.inizia = (cfg, nomi, prima) => {
  const seme = cfg.nuovo ? 2 + T.rnd(1e6) : 1, tipi = accesi(cfg), b = F.bomba(F.manuale(seme), tipi, cfg.enigmi || 3), veri = b.l.filter(m => !E[m.t].secca).length;
  const st = { cfg, nomi, seme, tipi, q: prima ? (prima.q + 1) % nomi.length : T.rnd(nomi.length), max: cfg.secco ? 1 : 3, err: 0, fatti: [], veri, n0: b.l.length, sec: cfg.min ? cfg.min * 60 : 180 + 40 * veri, bene: prima ? prima.bene : 0, male: prima ? prima.male : 0, fase: 'prepara', primo: !prima, segreto: { b } };
  if (!cfg.tel && !cfg.min) st.sec = Math.round(st.sec * 1.5);   // il telefono che va avanti e indietro mangia tempo
  dividi(st); return st;
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.pag.push(st.tipi); };   // chi arriva dopo legge tutto
g.privato = (st, j) => {
  if (st.finita) return 0;
  if (j === null) return { b: st.segreto.b, p: st.tipi };
  if (j === st.q) return { b: st.segreto.b };
  const via = st.via || [], primo = st.nomi.findIndex((_, k) => k !== st.q && !via.includes(k));   // le pagine di chi è andato via le prende il primo che c'è
  return { p: [...new Set([...st.pag[j], ...(j === primo ? via.flatMap(k => st.pag[k]) : [])])] };
};
g.qui = (st, j) => ({ fase: st.fase, suono: j !== null && j === st.q && !st.finita ? null : st.suono });   // chi disinnesca li ha già sentiti, senza aspettare la rete
const resta = st => Math.max(0, (st.fine + T.scena.scarto() - Date.now()) * vel(st.err));
const chiude = (st, vinta, perche) => { st.rimasti = Math.round(vinta ? resta(st) / 1000 : 0); st.vinta = vinta; st.perche = perche; st[vinta ? 'bene' : 'male']++; delete st.fine; st.fase = 'fine'; st.finita = true; st.suono = vinta ? 'vince' : 'boom'; st.tm = st.segreto.b.l.map(m => m.t); return true; };
g.mossa = (st, j, x, capo) => {
  if (st.finita || typeof x !== 'string') return;
  if (x === 'tempo') return st.fase === 'gioca' && st.fine ? chiude(st, false, 'tempo') : undefined;
  const mia = j === null || j === st.q;
  if (st.fase === 'prepara') {
    if (x === 'via' && mia) { st.fase = 'gioca'; st.primo = false; st.dura = st.sec * 1000; st.fine = Date.now() + st.dura; st.suono = 'tic'; return true; }
    const [, k] = /^chi (\d{1,2})$/.exec(x) || []; if (!k || !capo || !st.nomi[k]) return;
    st.q = +k; dividi(st); return true;
  }
  const m = /^b (\d{1,2}) (\d{1,2}) ([\d,]*)$/.exec(x); if (!m || !mia) return;
  const l = st.segreto.b.l, err = Math.min(+m[1], st.max), fatti = [...new Set([...st.fatti, ...m[3].split(',').filter(Boolean).map(Number).filter(i => l[i] && !E[l[i].t].secca)])];
  if (err <= st.err && fatti.length === st.fatti.length) return;
  if (err > st.err) { const r = resta(st); st.err = err; st.fine = Date.now() + r / vel(err); st.dove = l[+m[2]] ? l[+m[2]].t : ''; st.suono = 'no'; }
  else st.suono = 'si';
  st.fatti = fatti;
  if (st.err >= st.max) return chiude(st, false, 'errori');
  return fatti.length === st.veri ? chiude(st, true, '') : 'resta';
};

// ---- le schermate. Bomba e manuale vivono dentro #fl: la scena non cambia mai, e qui si ridisegna solo quello che serve
const COL = { rosso: '#e5383b', blu: '#3567e0', giallo: '#ffc928', nero: '#2a2530', bianco: '#fdf8ee', verde: '#2fae66' };
const GL = {
  luna: 'M30 5A19 19 0 1 0 43 33 16 16 0 0 1 30 5z', banana: 'M9 7C11 26 24 37 43 34 42 43 15 47 8 24 6 16 7 10 9 7zM43 34l2-4', sole: 'M24 15a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM24 4v5M24 39v5M4 24h5M39 24h5M10 10l3 3M35 35l3 3M38 10l-3 3M13 35l-3 3',
  ingranaggio: 'M20 5h8l1 6 5 2 5-4 5 6-4 5 1 4 5 2-2 8-6 0-3 4 2 6-7 3-4-5h-4l-4 5-7-3 2-6-3-4-6 0-2-8 5-2 1-4-4-5 5-6 5 4 5-2zM24 18a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', lampadina: 'M24 4A14 14 0 0 0 16 29c2 2 2 4 2 6h12c0-2 0-4 2-6A14 14 0 0 0 24 4zM19 40h10M21 45h6M20 22l4 4 4-4',
  pera: 'M24 11c-6 0-6 8-9 13-6 8 0 20 9 20s15-12 9-20c-3-5-3-13-9-13zM24 11c0-4 2-7 7-8', fungo: 'M5 25C5 12 14 5 24 5s19 7 19 20zM18 25v15c0 5 12 5 12 0V25M14 15h1M27 12h1M34 19h1', ombrello: 'M5 25C5 12 14 5 24 5s19 7 19 20c-4-5-9-5-13 0-4-5-8-5-12 0-4-5-9-5-13 0zM24 25v14c0 6-9 6-9 0',
  gatto: 'M9 7l8 7h14l8-7v21c0 17-30 17-30 0zM17 25v2M31 25v2M22 33l2 2 2-2M3 29l8 1M45 29l-8 1', gufo: 'M9 6l8 5h14l8-5v23c0 19-30 19-30 0zM17 17a5 5 0 1 0 0 11 5 5 0 0 0 0-11zM31 17a5 5 0 1 0 0 11 5 5 0 0 0 0-11zM24 28l-2 4h4z', campana: 'M24 6c-9 0-11 8-11 16 0 9-3 10-7 14h36c-4-4-7-5-7-14 0-8-2-16-11-16zM20 41a4 4 0 0 0 8 0M24 6V2',
  fantasma: 'M24 5C14 5 11 13 11 21v23l6-5 7 5 7-5 6 5V21c0-8-3-16-13-16zM19 19v3M29 19v3M22 29h4', cuore: 'M24 43C3 28 4 7 15 7c5 0 8 4 9 8 1-4 4-8 9-8 11 0 12 21-9 36z', mela: 'M24 14C20 8 7 9 7 23c0 11 8 21 13 21 2 0 2-1 4-1s2 1 4 1c5 0 13-10 13-21C41 9 28 8 24 14zM24 14c0-5 2-9 7-10', pesce: 'M3 24c9-15 23-15 31 0 4-5 7-8 11-9-2 6-2 12 0 18-4-1-7-4-11-9-8 15-22 15-31 0zM13 21v2',
  razzo: 'M24 3c8 8 9 20 6 30H18C15 23 16 11 24 3zM17 25L8 36l9-2M31 25l9 11-9-2M20 38l4 7 4-7M24 15a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', chiave: 'M15 6a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM22 21l21 21M34 33l5-5M39 38l4-4', lente: 'M20 6a14 14 0 1 0 0 28 14 14 0 0 0 0-28zM30 30l14 14M12 18a8 8 0 0 1 7-6',
  forchetta: 'M12 4v13c0 8 24 8 24 0V4M20 4v14M28 4v14M24 23v22', tridente: 'M9 12v9c0 9 30 9 30 0v-9M24 8v37M5 14l4-7 4 7M20 11l4-7 4 7M35 14l4-7 4 7M16 37h16', ancora: 'M24 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM24 14v30M14 22h20M5 29c2 11 11 15 19 15s17-4 19-15M5 29l-2 6M43 29l2 6', occhio: 'M3 24C13 7 35 7 45 24 35 41 13 41 3 24zM24 16a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM24 23v2',
  uovo: 'M10 13C19 2 34 5 38 14c10 4 8 20-2 24-8 9-24 5-28-6C1 26 4 16 10 13zM23 16a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', nota: 'M18 38V10l21-6v28M12 33c-9 2-7 12 0 11s7-6 6-9-3-3-6-2zM33 27c-9 2-7 12 0 11s7-6 6-9-3-3-6-2z', ciliegie: 'M14 32C15 20 23 10 36 5M35 31C33 20 34 11 36 5M14 31a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM35 30a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  saetta: 'M29 3L9 27h13l-4 18 21-26H26z', clessidra: 'M10 4h28M10 44h28M13 4c0 12 8 15 8 20s-8 8-8 20M35 4c0 12-8 15-8 20s8 8 8 20M20 38h8', papillon: 'M20 24L5 11v26zM28 24L43 11v26zM24 19a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'
};
const glifo = n => `<svg class="fl-gl" viewBox="0 0 48 48" aria-hidden="true"><path d="${GL[n]}"/></svg>`;
const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const filo = (d, c, c2) => `<path d="${d}" class="fl-presa"/><path d="${d}" stroke="#24101a" stroke-width="17"/><path d="${d}" stroke="${COL[c]}" stroke-width="10"/>${c2 ? `<path d="${d}" stroke="${COL[c2]}" stroke-width="10" stroke-dasharray="15 15" stroke-linecap="butt"/>` : ''}`;
const svg = (w, h, s) => `<svg class="fl-svg" viewBox="0 0 ${w} ${h}">${s}</svg>`, tocco = (x, nome, s) => `<g data-t="${x}" role="button" tabindex="0" aria-label="${nome}">${s}</g>`;
const luci = (n, su) => `<p class="fl-luci" aria-label="${su} su ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < su ? 'si' : ''}"></i>`).join('')}</p>`;
const STELLA = 'M0-13L4-4 13-4 6 2 9 12 0 6-9 12-6 2-13-4-4-4z';

// com'è ogni enigma aperto; d: com'è fatto, q: a che punto è
const VISTA = {
  fili: (d, q) => svg(300, d.l.length * 48 + 12, `<rect x="4" y="2" width="26" height="${d.l.length * 48 + 8}" rx="8" class="fl-ferro"/><rect x="270" y="2" width="26" height="${d.l.length * 48 + 8}" rx="8" class="fl-ferro"/>` + d.l.map((c, i) => { const y = 30 + i * 48, a = i % 2 ? 12 : -12; return tocco(i, 'Filo ' + c, q.t.includes(i) ? filo(`M22 ${y}C60 ${y + a} 90 ${y} 112 ${y + 13}`, c) + filo(`M278 ${y}C240 ${y - a} 214 ${y} 190 ${y - 13}`, c) : filo(`M22 ${y}C100 ${y + a * 1.5} 200 ${y - a * 1.5} 278 ${y}`, c)); }).join('')),
  bottone: d => `<div class="fl-bott"><button id="fl-tasto" style="--b:${COL[d.c]};--t:${d.c === 'blu' || d.c === 'rosso' ? '#fff' : '#24101a'}">${d.p}</button><i id="fl-striscia" aria-label="La striscia"></i></div>`,
  simboli: (d, q) => `<div class="fl-due">${d.g.map((s, i) => `<button data-t="${i}" class="fl-sim${q.p.includes(i) ? ' ok' : ''}" aria-label="Simbolo ${i + 1}">${glifo(s)}</button>`).join('')}</div>`,
  colori: (d, q) => `<div class="fl-rombo">${F.LAMPADE.map((c, i) => `<button data-t="${i}" data-l="${i}" style="--b:${COL[c]}" aria-label="${c}"></button>`).join('')}</div>${luci(d.s.length, q.n - 1)}`,
  parole: (d, q) => { const f = d.f[q.f] || d.f[2]; return `<p class="fl-schermo">${f.d || '&nbsp;'}</p><div class="fl-due">${f.b.map((x, i) => `<button data-t="${i}" class="fl-tasto">${x}</button>`).join('')}</div>${luci(3, q.f)}`; },
  memoria: (d, q) => { const f = d.g[q.g % 4][Math.min(4, q.p.length)]; return `<p class="fl-schermo grande">${f.d}</p><div class="fl-quattro">${f.b.map((x, i) => `<button data-t="${i}" class="fl-tasto">${x}</button>`).join('')}</div>${luci(5, q.p.length)}`; },
  morse: (d, q) => `<p class="fl-lampo"><i id="fl-lampo"></i></p><div class="fl-radio"><button data-t="meno" class="fl-tasto" aria-label="Canale prima">◀</button><p class="fl-schermo">${F.CANALI[q.c]}</p><button data-t="piu" class="fl-tasto" aria-label="Canale dopo">▶</button></div><button data-t="via" class="fl-tasto largo">Trasmetti</button>`,
  stelle: (d, q) => svg(300, 290, '<rect x="2" y="226" width="296" height="60" rx="10" class="fl-ferro"/><rect x="2" y="4" width="296" height="52" rx="10" class="fl-ferro"/>' + d.l.map((w, i) => { const x = 150 + (i - (d.l.length - 1) / 2) * 49, a = i % 2 ? 9 : -9, c = w.a || 'bianco'; return `<circle cx="${x}" cy="30" r="13" class="fl-led${w.luce ? ' su' : ''}"/><g transform="translate(${x} 257)"><rect x="-19" y="-20" width="38" height="40" rx="7" fill="#fff6e4" stroke="#24101a" stroke-width="3"/>${w.stella ? `<path d="${STELLA}" fill="#24101a"/>` : ''}</g>` + tocco(i, `Filo ${i + 1}: ${w.a || 'bianco'}${w.b ? ' e ' + w.b : ''}`, q.t.includes(i) ? filo(`M${x} 56C${x + a} 80 ${x} 96 ${x + 9} 112`, c, w.b) + filo(`M${x} 224C${x - a} 204 ${x} 186 ${x - 9} 168`, c, w.b) : filo(`M${x} 56C${x + a * 1.6} 110 ${x - a * 1.6} 170 ${x} 224`, c, w.b)); }).join('')),
  sequenza: (d, q) => svg(300, 216, '<rect x="2" y="2" width="46" height="212" rx="10" class="fl-ferro"/><rect x="252" y="2" width="46" height="212" rx="10" class="fl-ferro"/>' + [0, 1, 2].map(i => `<text x="25" y="${45 + i * 68}">${q.v * 3 + i + 1}</text><text x="275" y="${45 + i * 68}">${'ABC'[i]}</text>`).join('') + d.p[q.v].map((w, i) => { const y = 37 + i * 68, z = 37 + 'ABC'.indexOf(w.l) * 68, k = f => `${46 + 208 * f} ${(y + (z - y) * f).toFixed(1)}`; return tocco(i, `Filo ${q.v * 3 + i + 1}: ${w.c}, va alla ${w.l}`, q.t.includes(q.v * 3 + i) ? filo(`M${k(0)}L${k(.24)}`, w.c) + filo(`M${k(1)}L${k(.8)}`, w.c) : filo(`M${k(0)}L${k(1)}`, w.c)); }).join('')) + `<div class="fl-due"><button data-t="su" class="fl-tasto"${q.v ? '' : ' disabled'}>▲ Prima</button><button data-t="giu" class="fl-tasto">${q.v === 3 ? 'Finito' : '▼ Dopo'}</button></div>${luci(4, q.v)}`,
  labirinto: (d, q, M) => { const P = c => [25 + c % 6 * 50, 25 + Math.floor(c / 6) * 50]; return svg(300, 300, Array.from({ length: 36 }, (_, i) => `<circle cx="${P(i)[0]}" cy="${P(i)[1]}" r="5" fill="#8f86a3"/>`).join('') + M.labirinto[d.m].s.map(c => `<circle cx="${P(c)[0]}" cy="${P(c)[1]}" r="18" fill="none" stroke="#5fdc8c" stroke-width="6"/>`).join('') + `<path d="M${P(d.a)[0]} ${P(d.a)[1] - 13}l14 24h-28z" fill="#ff4d4d"/><rect x="${P(q.c)[0] - 10}" y="${P(q.c)[1] - 10}" width="20" height="20" rx="4" fill="#fff"/>`).replace('fl-svg', 'fl-svg scuro') + `<div class="fl-frecce">${[['o', '◀', 'Sinistra'], ['n', '▲', 'Su'], ['s', '▼', 'Giù'], ['e', '▶', 'Destra']].map(([v, s, n]) => `<button data-t="${v}" class="fl-tasto" aria-label="${n}">${s}</button>`).join('')}</div>`; },
  parola: (d, q) => `<div class="fl-cinque">${d.c.map((c, i) => `<div><button data-t="+${i}" class="fl-tasto" aria-label="Lettera dopo">▲</button><b>${c[q.i[i]]}</b><button data-t="-${i}" class="fl-tasto" aria-label="Lettera prima">▼</button></div>`).join('')}</div><button data-t="via" class="fl-tasto largo">Invia</button>`,
  gas: (d, q) => q.a ? `<p class="fl-schermo">${F.DOMANDE[d.s[q.n % 6]][0]}</p><div class="fl-due"><button data-t="si" class="fl-tasto">Sì</button><button data-t="no" class="fl-tasto">No</button></div>` : '<p class="fl-schermo">Tutto tranquillo</p>',
  leva: (d, q) => `<div class="fl-leva"><p class="fl-carica"><i style="--p:${q.a ? 1 - q.a / 45e3 : 0}"></i></p><button id="fl-leva"${q.a ? '' : ' disabled'}>${q.a ? 'Tieni giù' : 'Scarica'}</button></div>`,
  manopola: (d, q, M) => { const p = M.manopola[d.s[q.n % 8]][0]; return `<p class="fl-dodici">${[...p].map(x => `<i class="${q.a && x === '1' ? 'si' : ''}"></i>`).join('')}</p><button data-t="gira" class="fl-mano" aria-label="Gira la manopola"><b style="--r:${d.r * 90}deg"><span style="--r:${-d.r * 90}deg">SU</span></b><i style="--r:${q.v * 90}deg"></i></button>`; }
};
const PILA = '<svg viewBox="0 0 40 74" class="fl-pila"><path d="M13 3h14v8H13z" class="fl-ferro"/><rect x="3" y="10" width="34" height="60" rx="6" fill="#ffc928" stroke="#24101a" stroke-width="4"/><path d="M5 34h30v34H5z" fill="#2a2530"/><path d="M20 16v12M14 22h12" stroke="#24101a" stroke-width="4"/></svg>';
const PRESA = {
  cuffie: '<circle cx="45" cy="30" r="19" fill="#5fdc8c"/><circle cx="45" cy="30" r="8" fill="#24101a"/>', corrente: '<rect x="8" y="10" width="74" height="40" rx="18" fill="#fdf8ee"/><circle cx="27" cy="30" r="5" fill="#24101a"/><circle cx="45" cy="30" r="5" fill="#24101a"/><circle cx="63" cy="30" r="5" fill="#24101a"/>',
  telefono: '<path d="M20 12h50v36H20z" fill="#c9c2d4"/><path d="M28 20h34v20H52v5H38v-5H28z" fill="#24101a"/><path d="M33 20v8M39 20v8M45 20v8M51 20v8M57 20v8" stroke="#ffc928" stroke-width="3"/>', USB: '<rect x="10" y="16" width="70" height="28" rx="4" fill="#c9c2d4"/><rect x="18" y="29" width="54" height="9" fill="#3567e0"/>'
};
const presa = p => `<span class="fl-pr"><svg viewBox="0 0 90 60" stroke="#24101a" stroke-width="4">${PRESA[p]}</svg></span>`;
const spia = ([s, su]) => `<span class="fl-spia${su ? ' su' : ''}"><i></i>${s}</span>`;
const fianco = l => `<div class="fl-lato"><p class="fl-serie"><small>Numero di serie</small>${l.serie}</p><div class="fl-pile">${l.pile ? PILA.repeat(l.pile) : '<p>Nessuna pila</p>'}</div><div class="fl-spie">${l.spie.map(spia).join('') || '<p>Nessuna spia</p>'}</div><div class="fl-prese">${l.prese.map(presa).join('') || '<p>Nessuna presa</p>'}</div></div>`;

// ---- il manuale: una pagina per enigma
const lista = l => `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`, alto = s => s[0].toUpperCase() + s.slice(1), tab = (testa, righe, c = '') => `<table class="${c}">${testa.length ? `<tr>${testa.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${righe.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</table>`;
const pallino = c => `<i class="fl-pal" style="--b:${COL[c]}"></i>`;
const TESTO_FILI = { nessuno: c => `Non ci sono fili <b>${F.TANTI[c]}</b>`, uno: c => `C'è <b>un solo</b> filo <b>${c}</b>`, piu: c => `Ci sono <b>almeno due</b> fili <b>${F.TANTI[c]}</b>`, ultimo: c => `L'<b>ultimo</b> filo è <b>${c}</b>`, primo: c => `Il <b>primo</b> filo è <b>${c}</b>` };
const PAG = {
  fili: M => `<p>Conta i fili. Leggi dall'alto: vale la <b>prima frase vera</b>. Il primo filo è quello in cima. Se ne taglia <b>uno solo</b>.</p>${[3, 4, 5, 6].map(n => `<h4>${n} fili</h4>${lista(M.fili[n].map(q => `${q.t ? TESTO_FILI[q.t](q.c) + (q.s ? ` e il numero di serie finisce con una cifra <b>${q.s === 1 ? 'dispari' : 'pari'}</b>` : '') : 'Se no'}: taglia ${q.a.u ? `l'<b>ultimo filo ${q.a.u}</b>` : q.a === n ? 'l\'<b>ultimo</b>' : `il <b>${F.ORD[q.a - 1]}</b>`}.`))}`).join('')}`,
  bottone: M => `<p>Leggi dall'alto: vale la <b>prima frase vera</b>.</p>${lista(M.bottone.l.map(q => `${alto([q.c && `il bottone è <b>${q.c}</b>`, q.p && `c'è scritto <b>${q.p}</b>`, q.b && `ci sono <b>almeno ${q.b} pile</b>`, q.l && `la spia <b>${q.l}</b> è <b>accesa</b>`].filter(Boolean).join(' e ') || 'se no')}: ${q.tieni ? '<b>tieni premuto</b>.' : '<b>un tocco</b> e molla subito.'}`))}<h4>Se lo tieni premuto</h4><p>Si accende una <b>striscia</b> colorata. Molla quando nel tempo si vede questa cifra, in un posto qualsiasi:</p>${tab([], Object.entries(M.bottone.striscia).map(([c, n]) => [pallino(c) + alto(c), `<b class="grosso">${n}</b>`]))}`,
  simboli: M => `<p>Trova la <b>colonna</b> che ha tutti e quattro i simboli della bomba. Poi si toccano nell'ordine della colonna, <b>dall'alto in basso</b>.</p><div class="fl-colonne">${M.simboli.map(c => `<div>${c.map(glifo).join('')}</div>`).join('')}</div>`,
  colori: M => `<p>Le luci lampeggiano in fila. Per ognuna si tocca <b>un altro colore</b>, quello scritto qui. Poi la fila si allunga di uno, e si rifà tutta.</p>${[1, 0].map(v => `<h4>Il numero di serie ${v ? 'ha' : 'non ha'} una vocale</h4>${tab(['Luce', '0 errori', '1 errore', '2 errori'], F.LAMPADE.map((c, i) => [pallino(c) + alto(c), ...M.colori[v].map(p => pallino(F.LAMPADE[p[i]]) + alto(F.LAMPADE[p[i]]))]), 'stretta')}`).join('')}`,
  parole: M => `<p><b>1.</b> Cosa c'è scritto sullo <b>schermo</b>? Qui trovi quale tasto fargli leggere.</p><div class="fl-sch">${F.SCHERMO.map((p, i) => `<div><b>${p || '(niente)'}</b>${posto(M.parole.schermo[i])}</div>`).join('')}</div><p><b>2.</b> Cosa c'è scritto su <b>quel tasto</b>? Cercalo qui: si tocca la <b>prima parola</b> della sua fila che c'è sulla bomba.</p>${F.GRUPPI.flat().map(p => `<div class="fl-fila"><b>${p}</b><span>${M.parole.liste[p].join(', ')}</span></div>`).join('')}<p>Si fa tre volte.</p>`,
  memoria: M => `<p>Cinque giri. A ogni giro guarda il <b>numero sullo schermo</b>. Segnatevi <b>posto</b> e <b>numero</b> del tasto toccato: servono dopo. Se sbagli si ricomincia dal primo giro.</p>${M.memoria.map((l, f) => `<h4>Giro ${f + 1}</h4>${tab([], l.map((x, i) => [i + 1, x.pos ? `il tasto al <b>${F.ORD[x.pos - 1]} posto</b>` : x.num ? `il tasto col numero <b>${x.num}</b>` : x.stessa ? `lo stesso <b>posto</b> del giro ${x.stessa}` : `lo stesso <b>numero</b> del giro ${x.stesso}`]))}`).join('')}`,
  morse: M => `<p>La luce lampeggia una parola: <b>punto</b> corto, <b>linea</b> lunga. Dopo una pausa lunga ricomincia. Trovata la parola, mettete il suo <b>canale</b> e trasmettete.</p><div class="fl-morse">${Object.entries(F.MORSE).map(([l, m]) => `<div><b>${l}</b><span>${[...m].map(x => `<i class="${x === '-' ? 'l' : ''}"></i>`).join('')}</span></div>`).join('')}</div>${tab(['Parola', 'Canale'], F.BIP.map((w, i) => [w, i]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([w, i]) => [w, `<b>${F.CANALI[M.morse[i]]}</b>`]))}`,
  stelle: M => `<p>Per ogni filo: di che <b>colore</b> è, se sotto c'è una <b>stella</b>, se sopra la <b>luce</b> è accesa. Se ne possono tagliare più di uno.</p>${tab(['', 'Niente', 'Solo stella', 'Solo luce', 'Tutte e due'], ['Bianco', 'Rosso', 'Blu', 'Rosso e blu'].map((n, r) => [n, ...[0, 1, 2, 3].map(c => `<b class="grosso">${M.stelle.t[r * 4 + c]}</b>`)]), 'stretta')}<div class="fl-leg">${[['T', 'Taglia'], ['N', 'Lascia stare'], ['S', 'Taglia se il numero di serie finisce con una cifra <b>pari</b>'], ['P', `Taglia se c'è la presa ${{ cuffie: 'delle <b>cuffie</b>', corrente: 'della <b>corrente</b>', telefono: 'del <b>telefono</b>', USB: '<b>USB</b>' }[M.stelle.presa]}`], ['B', 'Taglia se ci sono <b>almeno due pile</b>']].map(([l, x]) => `<p><b class="grosso">${l}</b><span>${x}</span></p>`).join('')}</div>`,
  sequenza: M => `<p>Quattro pannelli, tre fili alla volta. Contate i fili <b>di ogni colore</b> dal primo pannello, senza mai ricominciare. Si taglia solo se il filo va a una delle lettere scritte. Finito un pannello, si passa a quello dopo.</p>${Object.entries(M.sequenza).map(([c, l]) => `<h4>${pallino(c)}Fili ${F.TANTI[c]}</h4>${tab([], l.map((x, i) => [`${i + 1}º`, `<b>${[...x].join(', ')}</b>`]), 'fitta')}`).join('')}`,
  labirinto: M => `<p>Trova il labirinto coi <b>due cerchi verdi</b> negli stessi posti. Porta il <b>quadrato bianco</b> al <b>triangolo rosso</b>. Le righe sono muri: chi disinnesca <b>non li vede</b>. Toccane uno per ingrandirlo.</p><div class="fl-labi">${M.labirinto.map((l, i) => `<button data-zoom aria-label="Labirinto ${i + 1}">${muri(l)}</button>`).join('')}</div>`,
  parola: M => `<p>Ogni lettera ha sei possibilità. Solo <b>una</b> di queste parole si può comporre:</p><div class="fl-parole">${M.parola.map(p => `<b>${p}</b>`).join('')}</div>`,
  gas: () => '<p>Ogni tanto si sveglia e fa una domanda. Avete <b>40 secondi</b>.</p><ul><li>Se rispondendo il gas <b>esce</b>, bene.</li><li>Se rispondendo il gas <b>resta dentro</b> o si scoppia, male.</li></ul><p>Leggete bene: a volte la risposta giusta è <b>no</b>. Poi si riaddormenta, ma torna.</p>',
  leva: () => '<p>Ogni tanto comincia a <b>caricarsi</b>. Se arriva in cima è un errore.</p><p>Per scaricarla si <b>tiene giù</b> la leva finché è vuota. Poi si riaddormenta, ma torna.</p>',
  manopola: M => `<p>Ogni tanto si accendono delle <b>luci</b>. Quando il suo tempo finisce, la freccia deve puntare dalla parte scritta qui. Attenti: <b>«su» è dove c'è scritto SU</b>, e non è sempre in alto.</p><div class="fl-mano-l">${M.manopola.slice().sort((a, b) => a[1] - b[1]).map(([p, v]) => `<div><p class="fl-dodici">${[...p].map(x => `<i class="${x === '1' ? 'si' : ''}"></i>`).join('')}</p><b>${{ su: 'Su', destra: 'Destra', giu: 'Giù', sinistra: 'Sinistra' }[F.VERSI[v]]}</b></div>`).join('')}</div>`
};
g.pagine = PAG; g.viste = VISTA;   // per le prove: chi legge e chi guarda, senza sapere le regole del codice
const posto = k => `<svg viewBox="0 0 40 46" class="fl-posto">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${2 + i % 2 * 19}" y="${2 + Math.floor(i / 2) * 15}" width="16" height="12" rx="3" class="${i === k ? 'si' : ''}"/>`).join('')}</svg>`;
const muri = l => { const s = []; l.m.forEach((m, c) => { const x = 4 + c % 6 * 20, y = 4 + Math.floor(c / 6) * 20; if (!(m & 2)) s.push(`M${x + 20} ${y}v20`); if (!(m & 4)) s.push(`M${x} ${y + 20}h20`); }); return `<svg viewBox="0 0 128 128"><path d="M4 4h120v120H4z${s.join('')}"/>${l.s.map(c => `<circle cx="${14 + c % 6 * 20}" cy="${14 + Math.floor(c / 6) * 20}" r="6"/>`).join('')}</svg>`; };
const SCATOLA = () => `<p>Chi disinnesca gira la bomba col tasto <b>Gira</b> e trova queste cose.</p><h4>Pile</h4><div class="fl-pile">${PILA}</div><p>Si contano.</p><h4>Spie</h4><div class="fl-spie">${spia(['TIC', 1])}${spia(['BUM', 0])}</div><p>Hanno un nome. La prima è <b>accesa</b>, la seconda è spenta.</p><h4>Prese</h4>${tab([], F.PRESE.map(p => [presa(p), alto(p)]))}`;

const manuali = {}, man = s => manuali[s] = manuali[s] || F.manuale(s);
const adesso = () => { const v = T.scena.vista(); return v && v.g === g ? v.st : null; };
const testa = (st, noie = '') => `<div class="fl-testa"><b class="fl-ora" role="timer">${st.fase === 'gioca' ? mmss(resta(st)) : mmss(st.sec * 1000)}</b><span class="fl-err" aria-label="Errori: ${st.err} su ${st.max}">${Array.from({ length: st.max }, (_, i) => `<i class="${i < st.err ? 'si' : ''}">✗</i>`).join('')}</span><span class="fl-noie">${noie}</span></div>`;
let Q = null, P = null;   // Q: a che punto è chi disinnesca, P: che pagina guarda chi legge. Solo su questo telefono
const monta = (st0, j, capo) => (el, tocca) => {
  const box = el.querySelector('#fl'), giu = el.querySelector('#fl-giu'), M = man(st0.seme), solo = j === null, mia = solo || j === st0.q, b = st0.mio.b, u = [];
  if (!P || P.r !== st0.r) P = { r: st0.r, pag: '' };
  if (mia && (!Q || Q.r !== st0.r)) Q = { r: st0.r, ap: -1, gira: false, lato: 'bomba', err: st0.err, dove: 0, fatti: new Set(st0.fatti), q: b.l.map(m => E[m.t].q(m.d)), scherzo: 35e3 };
  const legge = () => !mia || Q.lato === 'manuale', d = i => b.l[i].d, noia = i => !!E[b.l[i].t].secca, sveglie = () => b.l.flatMap((m, i) => noia(i) && Q.q[i].a ? [i] : []);
  const chips = () => sveglie().filter(i => i !== Q.ap).map(i => `<button data-ap="${i}" aria-label="${E[b.l[i].t].nome}">${T.fig('filo', b.l[i].t)}<b data-sec="${i}">${Math.ceil(Q.q[i].a / 1000)}</b></button>`).join('');
  const manda = () => tocca(`b ${Q.err} ${Q.dove} ${[...Q.fatti].join(',')}`, true);
  // ---- chi legge
  const pagine = st => {
    const mie = mia ? st.tipi : (st.mio || g.privato(st, j)).p, di = t => st.nomi.filter((_, k) => k !== st.q && st.pag[k].includes(t)).map(T.esc).join(', ');
    if (P.pag) { box.innerHTML = `${testa(st)}<article class="fl-carta"><h3>${P.pag === 'scatola' ? 'La scatola' : E[P.pag].nome}</h3>${P.pag === 'scatola' ? SCATOLA() : PAG[P.pag](M)}</article>`; giu.innerHTML = solo ? '<div class="duo2"><button class="btn alt" data-pag="">Indice</button><button class="btn" data-lato="copre-b">Passa a chi disinnesca</button></div>' : '<button class="btn" data-pag="">Torna all\'indice</button>'; return; }
    box.innerHTML = `${testa(st)}<div class="fl-carta indice"><h3>${st.fase === 'prepara' ? `${T.esc(st.nomi[st.q])} ha la bomba, voi il manuale` : 'Il manuale'}</h3><div class="fl-ind">${st.tipi.map(t => `<button data-pag="${t}"${mie.includes(t) ? '' : ' disabled'}>${T.fig('filo', t)}<b>${E[t].nome}</b>${mie.includes(t) ? '' : `<small>Ce l'ha ${di(t)}</small>`}</button>`).join('')}<button data-pag="scatola">${T.fig('filo', 'scatola')}<b>La scatola</b></button></div></div>`;
    giu.innerHTML = st.fase === 'prepara' && !mia ? `<p class="tocca">${T.esc(st.nomi[st.q])} sta per accenderla</p>${capo ? '<button class="btn alt" id="fl-chi">Disinnesca un altro</button>' : ''}` : '';
    if (solo) giu.insertAdjacentHTML('beforeend', '<button class="btn" data-lato="copre-b">Passa a chi disinnesca</button>');
  };
  // ---- chi disinnesca
  const bomba = st => {
    if (Q.gira) { box.innerHTML = `${testa(st, chips())}<div class="fl-scatola">${fianco(b.lato)}</div>`; giu.innerHTML = '<button class="btn" data-gira>Rigira la bomba</button>'; return; }
    if (Q.ap < 0) {
      box.innerHTML = `${testa(st)}<div class="fl-scatola"><div class="fl-griglia${b.l.length > 9 ? ' fitta' : b.l.length < 5 ? ' larga' : ''}">${b.l.map((m, i) => `<button class="fl-mod${Q.fatti.has(i) ? ' ok' : ''}${Q.q[i].a ? ' sveglia' : ''}" data-ap="${i}" aria-label="${E[m.t].nome}${Q.fatti.has(i) ? ': fatto' : ''}">${T.fig('filo', m.t)}${noia(i) ? `<b data-sec="${i}">${Q.q[i].a ? Math.ceil(Q.q[i].a / 1000) : ''}</b>` : '<i></i>'}</button>`).join('')}</div></div>`;
      giu.innerHTML = `<div class="${solo ? 'duo2' : ''}"><button class="btn alt" data-gira>Gira la bomba</button>${solo ? '<button class="btn" data-lato="copre-m">Passa a chi legge</button>' : ''}</div>`;
      return;
    }
    const m = b.l[Q.ap]; box.innerHTML = `${testa(st, chips())}<div class="fl-scatola aperta${Q.fatti.has(Q.ap) ? ' ok' : ''}"><h3>${E[m.t].nome}<i class="fl-verde"></i></h3><div class="fl-enigma" data-tipo="${m.t}">${VISTA[m.t](m.d, Q.q[Q.ap], M)}</div></div>`;
    giu.innerHTML = `<div class="duo2"><button class="btn${solo ? ' alt' : ''}" data-ap="-1">Indietro</button>${solo ? '<button class="btn" data-lato="copre-m">Passa a chi legge</button>' : '<button class="btn alt" data-gira>Gira la bomba</button>'}</div>`;
    presi();
  };
  const copre = () => { const m = Q.lato === 'copre-m'; box.innerHTML = `${testa(adesso())}<div class="who"><p class="lead">Passa il telefono</p><p class="n">${m ? 'A chi legge' : 'A chi disinnesca'}</p><p>${m ? 'La bomba non si guarda!' : 'Il manuale non si guarda!'}</p></div>`; giu.innerHTML = `<button class="btn big" data-lato="${m ? 'manuale' : 'bomba'}">${m ? 'Apri il manuale' : 'Guarda la bomba'}</button>`; };
  const dip = () => { const st = adesso(); if (!st) return; if (solo && Q.lato.startsWith('copre')) copre(); else if (legge()) pagine(st); else bomba(st); };
  const fatto = (i, c) => {
    if (!c) return;
    if (c === 'no') { Q.err++; Q.dove = i; T.buzz([80, 50, 80]); if (j !== null) T.tone(150, .3, 'sawtooth', .13); manda(); }
    if (c === 'ok') { Q.fatti.add(i); T.buzz(40); if (j !== null) { T.tone(660, .1); setTimeout(() => T.tone(880, .14), 90); } manda(); setTimeout(() => { if (Q.ap === i && box.isConnected && !legge()) { Q.ap = -1; dip(); } }, 900); }
    if (Q.ap < 0 || Q.ap === i) dip();
    if (c === 'no') { box.classList.remove('scossa'); box.offsetWidth; box.classList.add('scossa'); }   // eslint-disable-line no-unused-expressions
  };
  const prova = (i, x) => {
    const st = adesso(); if (!st || st.fase !== 'gioca' || Q.err >= st.max || Q.fatti.has(i)) return;
    const c = E[b.l[i].t].tocco(d(i), Q.q[i], x, { M, lato: b.lato, err: Q.err, ora: mmss(resta(st)) });
    if (c === 1) T.tone(520, .05); Q.q[i].t0 = performance.now() + (c === 1 && b.l[i].t === 'colori' ? 1600 : 700); fatto(i, c);
  };
  // il bottone e la leva si tengono premuti
  const presi = () => {
    const t = box.querySelector('#fl-tasto'), l = box.querySelector('#fl-leva'), i = Q.ap, q = Q.q[i];
    const tieni = (n, giuFn, suFn) => { n.oncontextmenu = () => false; n.onpointerdown = e => { try { n.setPointerCapture(e.pointerId); } catch (_) {} n.classList.add('giu'); giuFn(); }; n.onpointerup = () => { if (n.classList.contains('giu')) { n.classList.remove('giu'); suFn(true); } }; n.onpointercancel = () => { n.classList.remove('giu'); suFn(false); }; };
    if (t) tieni(t, () => { q.da = performance.now(); q.tiene = false; }, vero => { const x = q.tiene ? 'molla' : 'tocca'; q.da = 0; q.tiene = false; const s = box.querySelector('#fl-striscia'); if (s) s.style.background = ''; if (vero) prova(i, x); });
    if (l) tieni(l, () => { q.giu = true; }, () => { q.giu = false; });
  };
  const LAMPO = {};   // il Morse di ogni luce: quando è accesa, in millesimi
  const lampi = w => LAMPO[w] = LAMPO[w] || (() => { const l = []; let t = 0; for (const c of F.BIP[w]) { for (const s of F.MORSE[c]) { const k = s === '-' ? 840 : 260; l.push([t, t + k]); t += k + 300; } t += 900; } return { l, tot: t + 2200 }; })();
  const anima = () => {
    const i = Q.ap; if (i < 0 || Q.gira || legge() || Q.lato !== 'bomba') return; const m = b.l[i], q = Q.q[i], t = performance.now(); if (q.t0 === undefined) q.t0 = t + 500; const e = t - q.t0;
    if (m.t === 'colori' && !Q.fatti.has(i)) { const k = Math.floor(e / 700), su = e >= 0 && k < q.n && e % 700 < 460 ? m.d.s[k] : -1; if (e > q.n * 700 + 2200) q.t0 = t; box.querySelectorAll('[data-l]').forEach((x, n) => { if (x.classList.contains('su') !== (n === su)) { x.classList.toggle('su', n === su); if (n === su) T.tone([330, 415, 523, 659][n], .3, 'sine', .12); } }); }
    if (m.t === 'morse') { const L = lampi(m.d.w), k = e >= 0 && !Q.fatti.has(i) && L.l.some(([a, z]) => e >= a && e < z), n = box.querySelector('#fl-lampo'); if (n) n.classList.toggle('su', k); if (e > L.tot) q.t0 = t; }
    if (m.t === 'bottone' && q.da && !q.tiene && t - q.da > 500) { q.tiene = true; T.buzz(25); const s = box.querySelector('#fl-striscia'); if (s) { s.style.background = COL[m.d.s]; s.dataset.c = m.d.s; } }
    if (m.t === 'leva') { const n = box.querySelector('.fl-carica i'); if (n) n.style.setProperty('--p', q.a ? 1 - q.a / 45e3 : 0); }
  };
  // gli scherzi: la luce che va via, la sveglia da spegnere
  const scherza = ms => {
    if (Q.drin) { if ((Q.drin += ms) % 700 < ms) { T.tone(1400, .08, 'square', .1); T.tone(1100, .16, 'square', .08); } return; }
    if ((Q.scherzo -= ms) > 0) return; Q.scherzo = 30e3 + Math.random() * 35e3;
    if (Math.random() < .5) { box.classList.add('buio'); T.tone(90, .4, 'sawtooth', .1); setTimeout(() => box.classList.remove('buio'), 4500); }
    else { Q.drin = 1; const n = document.createElement('button'); n.className = 'fl-sveglia'; n.setAttribute('aria-label', 'Spegni la sveglia'); n.innerHTML = T.fig('filo', 'sveglia'); n.onclick = () => { Q.drin = 0; n.remove(); }; el.querySelector('main').append(n); u.push(() => { Q.drin = 0; n.remove(); }); }
  };
  let prima = performance.now(), detto = '';
  const batti = () => {
    const st = adesso(), t = performance.now(), ms = Math.min(t - prima, 1000); prima = t; if (!st || st.fase !== 'gioca' || st.finita || T.pausa) return;
    const s = mmss(resta(st)); if (s !== detto) { detto = s; box.querySelectorAll('.fl-ora').forEach(x => { x.textContent = s; x.classList.toggle('poco', resta(st) < 30e3); }); if (mia && !Q.drin) T.tone(st.err ? 1000 + 120 * st.err : 880, .03, 'square', .05); }
    if (!mia || Q.err >= st.max) return;
    b.l.forEach((m, i) => {
      if (!noia(i)) return; const c = F.passa(m.t, m.d, Q.q[i], ms, { M, lato: b.lato, err: Q.err }), n = Q.q[i].a;
      if (c === 'sveglia') { [0, 160, 320].forEach(z => setTimeout(() => T.tone(740, .1, 'square', .12), z)); T.buzz([60, 60, 60]); if (legge() || Q.lato !== 'bomba') return; if (Q.ap < 0 || Q.ap === i) dip(); else box.querySelector('.fl-noie').innerHTML = chips(); }
      else if (c) { if (legge() || Q.lato !== 'bomba') { if (c === 'no') { Q.err++; Q.dove = i; manda(); } } else { if (c === 1) T.tone(660, .08); fatto(i, c); const z = box.querySelector('.fl-noie'); if (z && Q.ap >= 0) z.innerHTML = chips(); } }
      else if (n) box.querySelectorAll(`[data-sec="${i}"]`).forEach(x => { x.textContent = Math.ceil(n / 1000); });
      else if (m.t === 'leva' && Q.ap === i && box.querySelector('#fl-leva:not(:disabled)')) { T.tone(660, .08); dip(); }   // scaricata tutta
    });
    anima(); if (st.cfg.scherzi && !legge()) scherza(ms);
  };
  const clic = e => {
    const n = e.target.closest('button,[data-t]'); if (!n || n.disabled) return; const D = n.dataset;
    if (D.ap !== undefined) { const i = +D.ap; if (i >= 0 && Q.fatti.has(i)) return; Q.ap = i; Q.gira = false; if (i >= 0) Q.q[i].t0 = undefined; T.tone(600, .04); dip(); scrollTo(0, 0); }
    else if (D.t !== undefined) prova(Q.ap, D.t);
    else if (D.gira !== undefined) { Q.gira = !Q.gira; dip(); box.classList.remove('volta'); box.offsetWidth; box.classList.add('volta'); scrollTo(0, 0); }   // eslint-disable-line no-unused-expressions
    else if (D.lato) { Q.lato = D.lato; dip(); scrollTo(0, 0); }
    else if (D.pag !== undefined) { P.pag = D.pag; dip(); scrollTo(0, 0); }
    else if (D.zoom !== undefined) n.classList.toggle('grande');
    else if (n.id === 'fl-chi') scegliChi(adesso(), tocca);
  };
  box.addEventListener('click', clic); giu.addEventListener('click', clic);
  box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'g') { e.preventDefault(); prova(Q.ap, e.target.dataset.t); } });
  box._dip = () => { const st = adesso(); if (st && legge() && !P.pag) dip(); const n = box.querySelector('.fl-err'); if (n && st) n.outerHTML = testa(st).match(/<span class="fl-err".*?<\/span>/)[0]; };   // arriva uno stato nuovo: cambiano solo errori e indice
  dip(); const id = setInterval(batti, 100);
  return () => { clearInterval(id); u.forEach(f => f()); };
};
g.effetto = el => { const n = el.querySelector('#fl'); if (n && n._dip) n._dip(); };
const scegliChi = (st, tocca) => T.sheet(`<h3>Chi disinnesca?</h3><div class="pp-lista${st.nomi.length > 5 ? ' due' : ''}">${st.nomi.map((x, k) => k === st.q ? '' : `<button class="btn alt" data-k="${k}">${T.esc(x)}</button>`).join('')}</div>`, 'Chi disinnesca?', s => s.querySelectorAll('[data-k]').forEach(n => n.onclick = () => { T.closeSheet(); setTimeout(() => tocca('chi ' + n.dataset.k), 60); }));
g.scena = (st, j, capo) => {
  if (st.finita) {
    const perche = st.vinta ? `Mancavano <b>${mmss(st.rimasti * 1000)}</b>${st.err ? ` e avevate fatto ${st.err === 1 ? 'un errore' : st.err + ' errori'}` : ', e senza un errore!'}` : st.perche === 'tempo' ? 'Il tempo è finito' : `${st.max === 1 ? 'Un errore' : 'Terzo errore'}${E[st.dove] ? `: <b>${E[st.dove].nome}</b>` : ''}`;
    return [`<div class="fl-fine">${T.fig('filo', st.vinta ? 'salvi' : 'scoppiata')}<p class="n">${st.vinta ? 'Disinnescata!' : 'BUM!'}</p><p>${perche}</p><div class="fl-tm">${st.tm.map((t, i) => E[t].secca ? '' : `<span class="${st.fatti.includes(i) ? 'ok' : ''}">${T.fig('filo', t)}</span>`).join('')}</div><p class="nota">Disinnescate <b>${st.bene}</b> · Scoppiate <b>${st.male}</b><br>La prossima tocca ${T.ad(st.nomi[(st.q + 1) % st.nomi.length])} <b>${T.esc(st.nomi[(st.q + 1) % st.nomi.length])}</b></p></div>`, T.fineTasti(capo)];
  }
  const mia = j === null || j === st.q;
  if (st.fase === 'prepara' && mia) return [`<div class="fl-fine">${T.fig('filo', 'bomba')}<p class="n">${j === null ? T.esc(st.nomi[st.q]) : 'Tu disinneschi'}</p><p>${j === null ? 'Prende il telefono e <b>non fa vedere</b> lo schermo a nessuno. Il manuale lo legge un altro, a turno.' : '<b>Solo tu</b> vedi la bomba. Di\' agli altri cosa c\'è: il manuale ce l\'hanno loro.'}</p><p class="fl-dati"><b>${st.veri}</b> enigmi · <b>${mmss(st.sec * 1000)}</b> · ${st.max === 1 ? 'al primo errore scoppia' : 'al terzo errore scoppia'}</p></div>`,
    `<button class="btn big" id="via" data-x="via">Accendi la bomba</button>${capo ? '<button class="btn alt" id="chi">Disinnesca un altro</button>' : ''}`, (el, tocca) => { const n = el.querySelector('#chi'); if (n) n.onclick = () => scegliChi(st, tocca); }];
  return [`<div id="fl" class="fl-gioco" data-r="${mia ? 'b' : 'm'}"></div>`, '<div id="fl-giu"></div>', monta(st, j, capo)];
};
T.scena.gioco(g);
}
