{
// Altri giochi per tavolate grandi (0.34.0), a scena:
//   Vero o falso: rispondono tutti insieme, chi sbaglia perde una vita
//   Un indizio a testa: uno indovina, gli altri scrivono un indizio; quelli uguali si cancellano
//   La valigia: «nella mia valigia ho messo…», ognuno ripete tutto e aggiunge una cosa
// Il quarto, Riflessi, è in insieme.js
const { nuda, contano, elenco } = T;
const via = (st, k) => (st.via || []).includes(k);
const posti = st => st.nomi.map((_, k) => k);
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const nome = (st, k) => T.esc(st.nomi[k]);
const cuori = n => '♥'.repeat(n) || '—';
const vivi = st => posti(st).filter(k => st.vite[k] > 0);
const tabella = (st, y = [], v = st.vite) => `<ul class="res vite${st.nomi.length > 6 ? ' tanti' : ''}">${posti(st).map(k => `<li class="${y.includes(k) ? 'y' : ''}${v[k] ? '' : ' x'}">${nome(st, k)} <b>${cuori(v[k])}</b></li>`).join('')}</ul>`;
const avanti = '<p class="tocca">Va avanti chi ha aperto la stanza</p>';
const vinta = (st, k) => { st.fase = 'fine'; st.finita = true; st.vince = k; st.suono = 'vince'; return true; };
// chi arriva a partita avviata ha le vite di chi ne ha di meno
const entra = (st, x) => { const l = vivi(st).map(k => st.vite[k]); st.nomi.push(x); st.vite.push(Math.min(...l, st.cfg.vite)); };
const fineVite = (st, capo) => [`<div class="who"><p class="lead">Vince</p><p class="n">${nome(st, st.vince)}</p></div>${tabella(st, [st.vince])}`, T.fineTasti(capo)];

// ================= Vero o falso =================
const TEMPO = 20;
const vf = {
  id: 'verofalso', min: 3, max: 30, name: 'Vero o falso', color: 'mint', meta: 'Da 3 a 30 · chi sbaglia perde una vita',
  icon: T.icon('<path d="M8 52l16-16 14 14 22-26 16 14-38 44z"/><path d="M64 62l8-8 8 8 8-8 8 8-8 8 8 8-8 8-8-8-8 8-8-8 8-8z" opacity=".5"/>'),
  rules: '<ol><li>Esce una frase: è <b>vera o falsa</b>? Rispondono tutti insieme.</li><li>Chi sbaglia, o non risponde in tempo, perde <b>una vita</b>.</li><li>Se sbagliano <b>tutti</b>, nessuno perde niente.</li><li>Vince l\'<b>ultimo</b> che resta.</li></ol>',
  cosa: 'rispondono dal loro'
};
vf.auto = { vite: [[0, 3], [8, 2]] };
vf.righe = c => T.segAuto('Vite a testa', 'vite', [[1, '1'], [2, '2'], [3, '3']], c.vite);
// col telefono solo si alza la mano: niente tempo
vf.leggi = () => ({ vite: +(T.segv('vite') || 3), tempo: T.on('tel') });
const frase = st => {
  const [x, t, p] = T.deck('verofalso', T.data.verofalso).next().split('|');
  Object.assign(st, { fase: 'scegli', giro: st.giro + 1, d: t, fatto: st.nomi.map(() => false), e: null, dura: TEMPO * 1000, fine: st.cfg.tempo ? Date.now() + TEMPO * 1000 : null });
  st.segreto = { v: +(x === 'V'), p, s: st.nomi.map(() => null) };
  return true;
};
vf.inizia = (cfg, nomi) => { const st = { cfg, nomi, vite: nomi.map(() => cfg.vite), giro: 0 }; frase(st); return st; };
vf.aggiungi = (st, x) => { entra(st, x); st.fatto.push(false); if (st.segreto.s) st.segreto.s.push(null); };
vf.privato = (st, j) => j === null || !st.segreto.s ? null : st.segreto.s[j] ?? null;
vf.mancano = st => st.fase === 'scegli' ? vivi(st).filter(k => !via(st, k) && !st.fatto[k]) : [];
const scopre = st => {
  const { v, p, s } = st.segreto, c = `${v ? 'V' : 'F'}|${st.d}|${p}`;
  st.e = { v, p, s, no: st.cfg.tempo ? vivi(st).filter(k => !via(st, k) && s[k] !== v) : [] };
  st.viste = [['verofalso', c]]; st.fase = 'esito'; st.fine = null; st.segreto = {}; st.suono = 'si';
  return true;
};
// le vite dopo questa frase: se hanno sbagliato tutti non conta
const restano = st => { const l = vivi(st).filter(k => !via(st, k)), tutti = l.every(k => st.e.no.includes(k)); return st.vite.map((n, k) => !tutti && st.e.no.includes(k) ? n - 1 : n); };
vf.mossa = (st, j, x, capo) => {
  if (st.fase === 'scegli') {
    if (x === 'tempo' || x === 'salta' || (x === 'scopri' && j === null)) return scopre(st);
    const [, s] = /^s ([01])$/.exec(x) || [];
    if (!s || j === null || !(st.vite[j] > 0)) return;
    st.segreto.s[j] = +s; st.fatto[j] = true;
    return vf.mancano(st).length ? 'resta' : scopre(st);
  }
  if (st.fase !== 'esito') return;
  // un telefono solo: si tocca chi ha sbagliato
  const [, k] = /^no (\d+)$/.exec(x) || [];
  if (k && j === null && st.vite[k] > 0) { const l = st.e.no, i = l.indexOf(+k); i < 0 ? l.push(+k) : l.splice(i, 1); return 'resta'; }
  if (x !== 'ok' || !capo) return;
  st.vite = restano(st);
  const l = vivi(st).filter(q => !via(st, q));
  return l.length < 2 ? vinta(st, l.length ? l[0] : vivi(st)[0]) : frase(st);
};
vf.scena = (st, j, capo) => {
  if (st.fase === 'fine') return fineVite(st, capo);
  const testa = `<p class="fase giorno">Frase ${st.giro}</p>`, carta = `<div class="card scheda" style="--c:var(--lemon)"><span class="t">${T.esc(st.d)}</span></div>`;
  if (st.fase === 'scegli') {
    if (j === null) return [`${testa}${carta}<p class="nota">Al tre, tutti insieme:<br><b>pollice su</b> se è vero, <b>pollice giù</b> se è falso</p>${tabella(st)}`, '<button class="btn big" id="scopri" data-x="scopri">Scopri</button>', alto];
    const fuori = !(st.vite[j] > 0);
    return [`${testa}<div class="timer" data-fine></div>${carta}
      ${fuori ? '<p class="nota">Sei fuori: fai il tifo!</p>' : `<div class="duo2 si-no" data-vivo>${[[1, 'Vero'], [0, 'Falso']].map(([v, t]) => `<button data-x="s ${v}" aria-pressed="${st.mio === v}">${t}</button>`).join('')}</div>`}${contano(st, vf.mancano(st), '')}`,
    `<p class="tocca" data-vivo>${fuori ? 'Rispondono gli altri' : st.fatto[j] ? 'Scelto: puoi ancora cambiare' : 'Scegli!'}</p>`, alto];
  }
  const { v, p, no } = st.e, l = vivi(st).filter(k => !via(st, k)), tutti = no.length && l.every(k => no.includes(k)), r = restano(st);
  const io = j !== null && st.vite[j] > 0 && !via(st, j) ? no.includes(j) ? tutti ? 'Hai sbagliato, ma come tutti' : 'Hai sbagliato: una vita in meno' : 'Giusto!' : '';
  return [`${testa}${carta}<div class="who corto${v ? '' : ' falso'}"><p class="lead">È</p><p class="n">${v ? 'Vero' : 'Falso'}</p>${p ? `<p>${T.esc(p)}</p>` : ''}</div>
    ${j === null ? `<p class="nota">Tocca <b>chi ha sbagliato</b></p><div class="scelte" data-vivo>${l.map(k => `<button data-x="no ${k}" aria-pressed="${no.includes(k)}">${nome(st, k)} ${cuori(r[k])}</button>`).join('')}</div>`
      : `<p class="nota">${io ? `<b>${io}</b>` : ''}${tutti && !io ? 'Hanno sbagliato tutti: non conta' : ''}</p>${tabella(st, l.filter(k => !no.includes(k)), r)}`}`,
  capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : avanti, alto];
};
T.scena.gioco(vf);

// ================= Un indizio a testa =================
const PREMI = [[2, 3], [4, 2]];   // punti: fino a due indizi aperti 3, fino a quattro 2, poi 1
const ui = {
  id: 'indizio', min: 3, max: 16, name: 'Un indizio a testa', color: 'sky', meta: 'Da 3 a 16 · tutti insieme: gli indizi uguali si cancellano', 
  icon: T.icon('<rect x="8" y="14" width="50" height="26" rx="8"/><rect x="42" y="48" width="50" height="26" rx="8" opacity=".55"/><path d="M14 58l22 22M36 58L14 80" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>'),
  rules: '<ol><li>Uno <b>indovina</b>. Tutti gli altri vedono la parola e scrivono <b>un indizio</b>, una parola sola, senza parlarsi.</li><li>Due indizi <b>uguali</b>? Si cancellano. Scegline uno che non viene in mente a tutti!</li><li>Chi indovina ne vede due, poi ne può aprire altri. Meno ne apre, più punti prendete: <b>3, 2 o 1</b>.</li><li>Un tentativo solo. Si vince <b>tutti insieme</b>.</li></ol><p>In 3 o 4 gli indizi sono due a testa.</p>',
  cosa: 'scrivono l\'indizio sul loro'
};
ui.auto = { giri: [[0, 6], [6, 8], [9, 10]] };
ui.righe = c => T.catRiga() + T.segAuto('Quante parole?', 'giri', [[6, '6'], [10, '10'], [16, '16']], c.giri);
ui.leggi = () => ({ giri: +(T.segv('giri') || 10) });
const INDIZI = [[0, 2], [5, 1]];
// singolare e plurale sono lo stesso indizio (zucca e zucche, occhio e occhi)
const radice = t => { const n = nuda(t), r = n.replace(/[aeiouh]+$/, ''); return n.length < 4 ? n : r.length > 2 ? r : n.slice(0, -1); };
const vietato = (t, w) => [w, ...w.split(/[\s'’]+/).filter(x => x.length > 3)].some(x => radice(x) === radice(t));
const perche = (l, w) => l.some(t => /\s/.test(t)) ? 'Una parola sola' : l.some(t => t && vietato(t, w)) ? 'È la parola da indovinare!' : new Set(l.map(radice)).size < l.length && l.every(Boolean) ? 'Due indizi diversi' : '';
const scrive = (st, k) => k !== st.chi;
const parola = st => {
  const w = T.parole().next()[1];
  st.giro++; st.chi = st.giro === 1 ? T.rnd(st.nomi.length) : T.dopo(st, st.chi);
  st.m = T.perQuanti(INDIZI, posti(st).filter(k => !via(st, k)).length);
  Object.assign(st, { fase: 'scrivi', fatto: st.nomi.map(() => false), turno: primo(st, 0), aperto: false, ind: [], tocca: undefined, e: null });
  st.segreto = { w, l: st.nomi.map(() => null), coda: [], tolti: [] };
  return true;
};
const primo = (st, k) => { while (k < st.nomi.length && !scrive(st, k)) k++; return k; };
ui.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: 0, giro: 0 }; parola(st); return st; };
ui.aggiungi = (st, x) => { st.nomi.push(x); st.fatto.push(st.fase !== 'scrivi'); if (st.segreto.l) st.segreto.l.push(null); };
// la parola la vede chi scrive (col telefono solo, quello che ce l'ha in mano); mai chi indovina
ui.privato = (st, j) => !st.segreto.w ? null : j === null ? (st.fase === 'scrivi' && st.aperto || st.fase === 'giudica' ? st.segreto.w : null) : scrive(st, j) ? st.segreto.w : null;
ui.mancano = st => st.fase === 'scrivi' ? posti(st).filter(k => scrive(st, k) && !via(st, k) && !st.fatto[k]) : [];
// tutti hanno scritto: via gli indizi uguali, i primi due sono già aperti
const leggi = st => {
  const g = [];
  st.segreto.l.forEach((l, k) => (l || []).forEach(t => { const r = radice(t), x = g.find(y => y.r === r); x ? x.k.push(k) : g.push({ r, t, k: [k] }); }));
  st.segreto.tolti = g.filter(x => x.k.length > 1).map(x => [x.t, x.k]);
  st.segreto.coda = T.shuffle(g.filter(x => x.k.length === 1).map(x => [x.t, x.k[0]]));
  st.tolti = st.segreto.tolti.length; st.ind = st.segreto.coda.splice(0, 2); st.resta = st.segreto.coda.length;
  if (!st.ind.length) return chiude(st, false);
  st.fase = 'leggi'; st.tocca = st.chi; st.suono = 'si';
  return true;
};
const premio = st => (PREMI.find(([n]) => st.ind.length <= n) || [0, 1])[1];
const chiude = (st, ok) => {
  const { w, coda, tolti } = st.segreto, p = ok ? premio(st) : 0;
  st.e = { w, ok, p, altri: coda, tolti }; st.punti += p; st.segreto = {}; st.fase = 'esito'; st.tocca = undefined;
  st.suono = ok ? 'vince' : 'no';
  return true;
};
ui.mossa = (st, j, x, capo) => {
  if (st.fase === 'scrivi') {
    if (x === 'salta') return leggi(st);
    if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
    const k = j === null ? st.turno : j;
    if (x === 'cambia') { if (j === null || !st.fatto[k]) return; st.fatto[k] = false; return 'resta'; }
    if (!Array.isArray(x) || x[0] !== 's' || !scrive(st, k) || st.fatto[k]) return;
    const l = Array.from({ length: st.m }, (_, i) => String(x[i + 1] ?? '').trim().slice(0, 24));
    if (l.some(t => !nuda(t)) || perche(l, st.segreto.w)) return;
    st.segreto.l[k] = l; st.fatto[k] = true; st.suono = 'tic';
    if (j === null) { st.turno = primo(st, st.turno + 1); st.aperto = false; if (st.turno < st.nomi.length) return true; return leggi(st); }
    return ui.mancano(st).length ? 'resta' : leggi(st);
  }
  if (st.fase === 'leggi' || st.fase === 'giudica') {
    const indovina = j === null || j === st.chi;
    if (x === 'salta' || (x === 'no' && (indovina || scrive(st, j)))) return chiude(st, false);
    if (x === 'apri' && indovina && st.fase === 'leggi' && st.segreto.coda.length) { st.ind.push(st.segreto.coda.shift()); st.resta--; st.suono = 'tic'; return true; }
    if (x === 'scopri' && j === null) { st.fase = 'giudica'; return true; }
    if (x === 'si' && (j === null ? st.fase === 'giudica' : scrive(st, j))) return chiude(st, true);
    return;
  }
  if (st.fase !== 'esito' || x !== 'ok' || !capo) return;
  if (st.giro < st.cfg.giri) return parola(st);
  st.fase = 'fine'; st.finita = true; st.suono = 'vince';
  return true;
};
ui.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const q = st.punti / (st.giro * 3);
    return [`<div class="who"><p class="lead">${q >= .85 ? 'Vi leggete nel pensiero!' : q >= .6 ? 'Che squadra!' : q >= .4 ? 'Niente male' : 'Dovete parlarvi di più'}</p><p class="n">${st.punti} su ${st.giro * 3}</p><p>punti, tutti insieme</p></div>`, T.fineTasti(capo)];
  }
  const chi = nome(st, st.chi), io = j === st.chi, testa = `<p class="fase giorno">Parola ${st.giro} di ${st.cfg.giri} · ${st.punti} ${st.punti === 1 ? 'punto' : 'punti'}</p>`;
  const segreta = `<div class="who corto"><p class="lead">La parola è</p><p class="n">${T.esc(st.mio || '')}</p></div>`;
  if (st.fase === 'scrivi') {
    if (io) return [`${testa}<div class="who"><p class="lead">Tocca a te</p><p class="n">Indovini tu</p><p>Gli altri ti stanno scrivendo gli indizi.</p></div>${contano(st, ui.mancano(st), '')}`, '<p class="tocca">Non guardare i loro telefoni!</p>'];
    if (j === null && !st.aperto) {
      const x = st.nomi[st.turno];
      return [`${testa}<div class="who"><p class="lead">Passa il telefono ${T.ad(x)}</p><p class="n">${T.esc(x)}</p><p>Indovina <b>${chi}</b>: non farti vedere!</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
    }
    const chiave = `ui${st.r}-${st.giro}`, prima = j === null ? [] : T.bozza(chiave);
    if (j !== null && st.fatto[j]) return [`${testa}${segreta}<div class="who corto"><p class="lead">Il tuo indizio</p><p class="scritto">${T.esc(prima.join(' · '))}</p></div>${contano(st, ui.mancano(st), 'Ci siete tutti')}`, '<button class="btn alt" id="cambia" data-x="cambia">Cambia</button>'];
    return [`${testa}${segreta}${Array.from({ length: st.m }, (_, i) => `<label class="blk scrivo"><span>${st.m > 1 ? ['Un indizio', 'Un altro indizio'][i] : `Il tuo indizio per ${chi}`}</span><input class="campo" maxlength="24" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></label>`).join('')}
      <p class="nota" id="perche">Una parola sola, che non scriva nessun altro</p>`, '<button class="btn big" id="ok" disabled>Fatto</button>', (el, tocca) => {
      const l = [...el.querySelectorAll('.campo')], ok = el.querySelector('#ok'), nota = el.querySelector('#perche'), testo = nota.textContent, w = st.mio;
      const vede = () => { const t = l.map(c => c.value.trim()), no = perche(t, w); nota.textContent = no || testo; ok.disabled = !!no || t.some(y => !nuda(y)); if (j !== null) T.bozza(chiave, t); };
      const manda = () => { if (ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['s', ...l.map(c => c.value.trim())]); };
      l.forEach((c, i) => { c.value = prima[i] || ''; c.oninput = vede; c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l[i + 1] ? l[i + 1].focus() : manda(); } }; });
      ok.onclick = manda; alto(el); vede();
    }];
  }
  const aperti = `<ul class="indizi">${st.ind.map(([t, k], i) => `<li style="--i:${i}"><b>${T.esc(t)}</b><small>${nome(st, k)}</small></li>`).join('')}</ul>`;
  if (st.fase === 'leggi' || st.fase === 'giudica') {
    const p = premio(st), sotto = `<p class="nota">Vale <b>${p} ${p === 1 ? 'punto' : 'punti'}</b>${st.resta ? ` · ${st.resta === 1 ? 'resta un indizio' : `restano ${st.resta} indizi`}` : ''}${st.tolti ? ` · ${st.tolti === 1 ? 'uno cancellato' : `${st.tolti} cancellati`}` : ''}</p>`;
    const giudica = '<div class="pair"><button class="btn" id="si" data-x="si">Giusta!</button><button class="btn alt" id="no" data-x="no">Sbagliata</button></div>';
    if (st.fase === 'giudica') return [`${testa}${segreta}${aperti}`, giudica, alto];
    if (io || j === null) return [`${testa}<div class="turn riga"><span>Indovina</span><b>${chi}</b></div>${aperti}${sotto}<p class="nota">Dilla <b>ad alta voce</b>: un tentativo solo</p>`,
      `${j === null ? '<button class="btn big" id="scopri" data-x="scopri">L\'ho detta: scopri</button>' : ''}${st.resta ? `<button class="btn ${j === null ? 'alt' : 'big'}" id="apri" data-x="apri">Apri un altro indizio</button>` : ''}${j === null ? '' : '<button class="btn alt" id="no" data-x="no">Mi arrendo</button>'}`, alto];
    return [`${testa}${segreta}${aperti}${sotto}<p class="nota"><b>${chi}</b> l'ha detta?</p>`, giudica, alto];
  }
  const { w, ok, p, altri, tolti } = st.e, vuoto = !st.ind.length;
  const riga = (t, l) => l.length ? `<p class="nota">${t}</p><ul class="res${l.length > 6 ? ' tanti' : ''}">${l.map(([x, k]) => `<li class="${Array.isArray(k) ? 'x' : ''}">${T.esc(x)} <small>${elenco([].concat(k).map(q => nome(st, q)))}</small></li>`).join('')}</ul>` : '';
  return [`${testa}<div class="who corto"><p class="lead">${ok ? `${chi} indovina: +${p}` : vuoto ? 'Tutti gli indizi uguali!' : 'Niente da fare. Era'}</p><p class="n">${T.esc(w)}</p></div>${riga('Cancellati perché uguali', tolti)}${riga('Mai aperti', altri)}${ok || vuoto ? '' : riga('Aperti', st.ind)}`,
    capo ? `<button class="btn big" id="ok" data-x="ok">${st.giro < st.cfg.giri ? 'Avanti' : 'Come siete andati?'}</button>` : avanti, alto];
};
// la parola non torna nelle prossime sere nemmeno sugli altri telefoni
ui.effetto = (el, st) => { if (st.fase === 'esito') T.vista(st.e.w); };
T.scena.gioco(ui);

// ================= La valigia =================
const va = {
  id: 'valigia', min: 3, max: 16, name: 'La valigia', color: 'orange', meta: 'Da 3 a 16 · ripeti tutto e aggiungi una cosa',
  icon: T.icon('<path d="M36 28V16a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v12h-9V17H45v11z"/><rect x="8" y="28" width="84" height="58" rx="12" opacity=".55"/><path d="M26 28h10v58H26zM64 28h10v58H64z"/>'),
  rules: '<ol><li>Uno comincia: «Nella mia valigia ho messo… <b>un cappello</b>».</li><li>Chi viene dopo <b>ripete tutto</b>, nell\'ordine, e aggiunge <b>una cosa sua</b>.</li><li>Il telefono ce l\'ha chi ha appena parlato: vede la lista e <b>controlla</b>.</li><li>Chi sbaglia perde una vita. Vince <b>l\'ultimo</b> che resta.</li></ol>',
  cosa: 'controllano la lista quando tocca a loro'
};
va.auto = { vite: [[0, 3], [6, 2], [10, 1]] };
va.righe = c => T.segAuto('Vite a testa', 'vite', [[1, '1'], [2, '2'], [3, '3']], c.vite);
va.leggi = () => ({ vite: +(T.segv('vite') || 3) });
// parla: chi ripete; tocca: chi controlla, è lui che usa il telefono (se esce si salta e controlla un altro)
const prossimo = st => T.dopo(st, st.parla, k => st.vite[k] > 0);
// controlla chi viene prima di chi parla (anche se è fuori: così ha qualcosa da fare)
const giudice = st => { const n = st.nomi.length; for (let q = 1; q < n; q++) { const k = (st.parla - q + n) % n; if (!via(st, k)) return k; } return st.parla; };
const turno = (st, k) => { st.parla = k; st.tocca = giudice(st); st.fase = 'turno'; st.aperto = false; return true; };
va.inizia = (cfg, nomi) => { const st = { cfg, nomi, vite: nomi.map(() => cfg.vite), d: T.deck('valigia', T.data.valigia).next(), quante: 0, segreto: { l: [] } }; turno(st, T.rnd(nomi.length)); return st; };
va.aggiungi = (st, x) => { entra(st, x); };
// la lista la vede solo chi controlla
va.privato = (st, j) => st.finita || st.fase === 'perso' ? null : j === null ? (st.aperto ? st.segreto.l : null) : j === st.tocca ? st.segreto.l : null;
va.mossa = (st, j, x) => {
  if (st.fase === 'turno') {
    if (x === 'salta') return turno(st, via(st, st.parla) ? prossimo(st) : st.parla);
    if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
    if (!T.tua(st, j)) return;
    const l = st.segreto.l;
    if (Array.isArray(x) && x[0] === 'si') {
      const t = String(x[1] ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!nuda(t)) return;
      l.push(t); st.quante = l.length; st.u = t; st.suono = 'si';
      return turno(st, prossimo(st));
    }
    if (Array.isArray(x) && x[0] === 'no' && l.length) {
      const i = x[1], k = st.parla;
      st.vite[k]--; st.perde = k; st.suono = 'no';
      st.manca = Number.isInteger(i) && i >= 0 && i < l.length ? { t: l[i], dopo: i ? l[i - 1] : '' } : null;
      const v = vivi(st).filter(q => !via(st, q));
      if (v.length < 2) { st.lista = l; st.segreto = {}; return vinta(st, v.length ? v[0] : vivi(st)[0]); }
      st.fase = 'perso'; st.poi = prossimo(st);
      return true;
    }
    return;
  }
  if (st.fase === 'perso' && (x === 'ok' || x === 'salta')) return turno(st, st.vite[st.poi] > 0 ? st.poi : prossimo(st));
};
va.scena = (st, j, capo) => {
  const n = st.quante, cose = `${n} ${n === 1 ? 'cosa' : 'cose'}`, chi = nome(st, st.parla), giud = nome(st, st.tocca);
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">Vince</p><p class="n">${nome(st, st.vince)}</p><p>con ${cose} da ricordare</p></div><p class="nota">${T.esc(st.d)}…</p><ul class="res tanti">${(st.lista || []).map(t => `<li>${T.esc(t)}</li>`).join('')}</ul>`, T.fineTasti(capo)];
  if (st.fase === 'perso') return [`<div class="who"><p class="lead">Sbaglia</p><p class="n">${nome(st, st.perde)}</p><p>${st.vite[st.perde] > 0 ? 'perde una vita' : '<b>è fuori!</b>'}</p></div>
    ${st.manca ? `<p class="nota">${st.manca.dopo ? `Dopo <b>${T.esc(st.manca.dopo)}</b> veniva <b>${T.esc(st.manca.t)}</b>` : `La prima cosa era <b>${T.esc(st.manca.t)}</b>`}</p>` : ''}${tabella(st)}`,
  `<button class="btn big" id="ok" data-x="ok">Ora ${T.ad(st.nomi[st.poi])} ${nome(st, st.poi)}: la lista resta</button>`];
  const titolo = `<p class="fase giorno">${T.esc(st.d)}…</p>`, mano = j === null ? st.aperto : j === st.tocca;
  if (j === null && !st.aperto) return [`${titolo}<div class="who"><p class="lead">Telefono ${T.ad(st.nomi[st.tocca])}</p><p class="n">${giud}</p><p>Controlla la lista mentre parla <b>${chi}</b></p></div>${tabella(st, [st.parla])}`, '<button class="btn big" id="io" data-x="io">Ce l\'ho io</button>'];
  if (!mano) return [`${titolo}<div class="who"><p class="lead">${j === st.parla ? 'Tocca a te' : 'Tocca a'}</p><p class="n">${j === st.parla ? n ? `Ripeti ${cose}` : 'Comincia tu' : chi}</p><p>${j === st.parla ? n ? 'poi aggiungine una tua, ad alta voce' : 'di\' una cosa ad alta voce' : n ? `deve ripetere ${cose}. Ascoltate bene!` : 'dice la prima cosa. Ascoltate bene!'}</p></div>${tabella(st, [st.parla])}`, `<p class="tocca">Controlla ${giud}</p>`];
  const l = st.mio || [];
  return [`${titolo}<div class="turn riga"><span>Parla</span><b>${chi}</b></div>
    ${l.length ? `<p class="nota">Tocca le cose <b>man mano che le dice</b></p><ol class="lista-v">${l.map((t, i) => `<li><button data-i="${i}" aria-pressed="false"><i>${i + 1}</i>${T.esc(t)}</button></li>`).join('')}</ol>` : ''}
    <label class="blk scrivo"><span>${l.length ? 'E la cosa nuova?' : 'Cosa ha detto?'}</span><input class="campo" id="nuova" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></label>`,
  `<button class="btn big" id="ok" disabled>${l.length ? 'Tutto giusto!' : 'Fatto'}</button>${l.length ? '<button class="btn alt" id="no">Ha sbagliato</button>' : ''}`, (el, tocca) => {
    let detti = 0;
    const c = el.querySelector('#nuova'), ok = el.querySelector('#ok'), b = [...el.querySelectorAll('.lista-v button')], no = el.querySelector('#no');
    const manda = () => { if (ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['si', c.value]); };
    // toccarne una vuol dire «fin qui le ha dette»
    b.forEach((x, i) => x.onclick = () => { detti = detti === i + 1 ? i : i + 1; b.forEach((y, q) => y.setAttribute('aria-pressed', q < detti)); T.tone(520 + i * 12, .05); });
    c.oninput = () => { ok.disabled = !nuda(c.value); };
    c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); manda(); } };
    ok.onclick = manda;
    if (no) no.onclick = () => { no.disabled = true; no.dataset.fermo = 1; tocca(['no', detti && detti < l.length ? detti : -1]); };
    alto(el);
  }];
};
T.scena.gioco(va);
}
