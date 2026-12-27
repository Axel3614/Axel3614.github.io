{
// Quasi zero (0.56.0), a scena, con le carte colorate di Ultima!: sei carte coperte davanti a ognuno, su due righe. Se ne cambia
// una per turno e vince chi alla fine ha meno punti. Due uguali nella stessa colonna, per numero o per colore, spariscono.
// Regole dal foglio ufficiale di UNO Golf (UNO Zero), docs/espansioni.md. Il foglio dice 112 carte e non quante di ognuna: 28 per
// colore, due di tutto, fanno 112. Nessuno sa le proprie carte coperte, quindi niente resta da nascondere tra i telefoni.
const { disegna, COLORI, CC, dorso } = T.ut;
// segno, nome, punti, cosa fa quando finisce scoperta sugli scarti
const SPEC = {
  G: ['inverti', 'Inverti', 10, 'Si gioca nell\'altro verso.'],
  S: ['stop', 'Stop', 11, 'Il prossimo salta il turno.'],
  '+': ['+2', 'Pesca 2', 12, 'Il prossimo si ritrova due carte coperte in più, e salta il turno.'],
  D: ['+4', 'Quattro da dare', 22, 'Dai quattro carte coperte a chi vuoi, o due a testa a due persone. Nessuno salta.']
};
const punti = c => SPEC[c[1]] ? SPEC[c[1]][2] : +c[1];
const nomeCarta = c => `${SPEC[c[1]] ? SPEC[c[1]][1] : c[1]} ${COLORI[c[0]][0]}`;
const faccia = c => { const d = SPEC[c[1]]; return disegna(c[0], d ? d[0] : c[1], d ? `<u>${d[1]}</u>` : '', d ? `<s>${d[2]}</s>` : ''); };
const carta = (c, k = '') => `<div class="ut c-${c[0]} ${k}" role="img" aria-label="${nomeCarta(c)}">${faccia(c)}</div>`;
const pari = (a, b) => !!a && !!b && (a[0] === b[0] || a[1] === b[1]);
const MAZZO = CC.flatMap(k => [...'00112233445566778899GGSS++DD'].map(x => k + x));

const g = {
  id: 'zero', aiuti: 'Brilla dove fai coppia', min: 2, max: 8, name: 'Quasi zero', color: 'blu', meta: 'Da 2 a 8 · sei carte coperte: vince chi fa meno punti',
  icon: T.icon('<path d="M14 10h20a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6zM14 54h20a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V60a6 6 0 0 1 6-6z" opacity=".45"/><path d="M70 14c14 0 22 14 22 36S84 86 70 86 48 72 48 50s8-36 22-36zm0 13c-6 0-9 9-9 23s3 23 9 23 9-9 9-23-3-23-9-23z" fill-rule="evenodd"/>'),
  get rules() {
    return `<ol><li>Hai davanti <b>sei carte coperte</b>, su due righe. Non le conosci nemmeno tu: se ne vede una sola.</li>
      <li>Quando tocca a te <b>peschi dal mazzo</b> o <b>prendi l'ultima scartata</b>, e la metti al posto di una delle tue. Se quella pescata non ti piace la butti, e scopri una tua carta.</li></ol>
      <div class="qz-esempio"><div class="qz-gr" style="--n:3">${[['b6', 'l6'], ['r4', 'r9'], ['v8', 'b1']].map((l, i) => `<div class="qz-col${i < 2 ? ' via' : ''}">${l.map(c => carta(c)).join('')}</div>`).join('')}</div><div class="qz-dice"><span>Due 6: via!</span><span>Due rosse: via!</span><span>Restano: 9 punti</span></div></div>
      <ol start="3"><li>Due carte <b>una sopra l'altra</b> con lo stesso numero o lo stesso colore <b>spariscono</b>.</li>
      <li>Ti resta <b>una sola carta coperta</b>? <b>Ricordati</b> di toccare «<b>Ultima!</b>»: se un altro se ne accorge prima, prendi due carte in più. Lo stesso se lo dici per niente, o accusi a torto.</li>
      <li>Appena uno ha <b>tutte le carte scoperte</b> la mano finisce: si gira tutto e si contano i punti. Dopo l'ultima mano vince chi ne ha <b>di meno</b>.</li></ol>
      <h3>Le carte speciali</h3><p>Fanno effetto quando restano <b>in cima agli scarti</b> alla fine del turno. Se ti restano davanti valgono tanti punti: il numero in alto.</p>
      <div class="tv-guida">${Object.entries(SPEC).map(([k, d], i) => `<div>${carta(CC[i] + k)}<p><b>${d[1]}</b>${d[3]}</p></div>`).join('')}</div>`;
  },
  cosa: 'cambiano le carte dal loro'
};
g.auto = { mani: [[0, 9], [4, 5], [6, 3]] };
g.righe = c => T.segAuto('Quante mani?', 'mani', [[3, '3'], [5, '5'], [9, '9']], c.mani);
g.leggi = () => ({ mani: +(T.segv('mani') || 9), tel: T.on('tel') });

const via = (st, k) => (st.via || []).includes(k);
const lui = (st, k) => `*${st.nomi[k]}*`;
const segue = (st, k) => { const n = st.nomi.length; for (let q = 1; q <= n; q++) { const x = ((k + q * st.verso) % n + n) % n; if (!via(st, x)) return x; } return k; };
// st.gr è quello che vedono tutti: '' è una carta coperta. Quelle vere sono in st.segreto.gr
const coperte = (st, k) => st.gr[k].flat().filter(c => !c).length;
const somma = l => l.flat().reduce((a, c) => a + (c ? punti(c) : 0), 0);
const pesca = st => {
  const S = st.segreto;
  if (!S.mazzo.length && S.scarti.length > 1) { const c = S.scarti.pop(); S.mazzo = T.shuffle(S.scarti); S.scarti = [c]; }
  return S.mazzo.pop();
};
// una colonna in più, coperta
const cresce = (st, q) => { const a = pesca(st), b = pesca(st); if (!b) { if (a) st.segreto.mazzo.push(a); return; } st.segreto.gr[q].push([a, b]); st.gr[q].push(['', '']); st.detto[q] = false; if (st.zitto === q) st.zitto = null; };
const pronto = st => { st.mazzo = st.segreto.mazzo.length; st.cima = st.segreto.scarti.at(-1); return true; };
const mano = (st, primo) => {
  const m = T.shuffle(MAZZO), n = st.nomi.length, gr = st.nomi.map(() => [0, 1, 2].map(() => [m.pop(), m.pop()]));
  let c; while (SPEC[(c = m.pop())[1]]) m.unshift(c);
  Object.assign(st, { fase: 'turno', tocca: primo, primo, verso: 1, inMano: null, coppia: null, zitto: null, nuova: null, turni: 0, detto: Array(n).fill(false), segreto: { mazzo: m, scarti: [c], gr }, gr: gr.map(l => l.map(() => ['', ''])) });
  gr.forEach((l, k) => { const q = T.rnd(3); st.gr[k][q][0] = l[q][0]; });
  st.log = `Comincia ${lui(st, primo)}`;
  return pronto(st);
};
g.inizia = (cfg, nomi, prima) => {
  const st = { cfg, nomi, mano: 1, punti: nomi.map(() => 0), vinte: prima ? prima.vinte : nomi.map(() => 0) };
  mano(st, T.rnd(nomi.length));
  return st;
};
// chi arriva a metà parte con la media dei punti degli altri
g.aggiungi = (st, x) => {
  const media = Math.round(st.punti.reduce((a, b) => a + b, 0) / st.punti.length);
  st.nomi.push(x); st.punti.push(media); st.vinte.push(0); st.detto.push(false); st.gr.push([]); st.segreto.gr.push([]);
  if (st.e) st.e.di.push(0);
  if (!st.finita && st.fase !== 'conta') { const k = st.nomi.length - 1; for (let q = 0; q < 3; q++) cresce(st, k); if (st.gr[k][0]) st.gr[k][0][0] = st.segreto.gr[k][0][0]; }
  pronto(st);
};

// la mano è finita: si gira tutto, le coppie se ne vanno, si contano i punti
const conta = (st, k, lunga) => {
  st.gr = st.segreto.gr.map(l => l.filter(([a, b]) => !pari(a, b)));
  const di = st.gr.map(somma), meno = Math.min(...di);
  di.forEach((x, q) => { st.punti[q] += x; });
  st.e = { k, di, lunga, w: di[k] === meno ? k : di.indexOf(meno) }; st.zitto = null; st.nuova = null; st.suono = 'vince';
  if (st.mano < st.cfg.mani) { st.fase = 'conta'; st.tocca = undefined; return pronto(st); }
  pronto(st);
  const min = Math.min(...st.punti);
  return T.tavolo.finita(st, st.punti.flatMap((x, q) => x === min ? [q] : []));
};
// shortcut: dopo 40 turni a testa la mano si conta com'è (in due, a furia di pescare carte, può non chiudersi mai); da togliere se dà fastidio
const passa = (st, k, dopo) => {
  if (!coperte(st, k)) return conta(st, k);
  if (++st.turni > 40 * st.nomi.length) return conta(st, k, true);
  if (coperte(st, k) > 1) { st.detto[k] = false; if (st.zitto === k) st.zitto = null; } else if (!st.detto[k]) st.zitto = k;
  st.tocca = dopo; st.fase = 'turno'; st.inMano = null;
  return pronto(st);
};
// la carta rimasta in cima agli scarti fa effetto, poi tocca al prossimo
const chiudi = (st, k) => {
  const d = SPEC[st.segreto.scarti.at(-1)[1]];
  let p = segue(st, k);
  if (!d) return passa(st, k, p);
  st.suono = 'si';
  if (d === SPEC.G) { st.verso *= -1; st.log += '. Si gira al contrario'; p = segue(st, k); }
  if (d === SPEC.S) { st.log += `. ${lui(st, p)} salta`; p = segue(st, p); }
  if (d === SPEC['+']) { cresce(st, p); st.log += `. ${lui(st, p)} prende due carte e salta`; p = segue(st, p); }
  if (d === SPEC.D) {
    const altri = st.nomi.map((_, q) => q).filter(q => q !== k && !via(st, q));
    if (altri.length > 1) { st.fase = 'dai'; return pronto(st); }
    if (altri.length) { cresce(st, altri[0]); cresce(st, altri[0]); st.log += `. ${lui(st, altri[0])} prende quattro carte`; }
  }
  return passa(st, k, p);
};
// una colonna di due uguali sparisce; se quale resta sopra cambia qualcosa, lo sceglie chi gioca
const sparisce = (st, k, q) => {
  const col = st.gr[k][q];
  if (!pari(...col)) return chiudi(st, k);
  st.gr[k].splice(q, 1); st.segreto.gr[k].splice(q, 1); st.nuova = null;
  st.log += `. *Via la colonna*: ${nomeCarta(col[0])} e ${nomeCarta(col[1])}`; st.suono = 'si';
  if (col[0][1] !== col[1][1] && col.some(c => SPEC[c[1]])) { st.coppia = col; st.fase = 'sopra'; return pronto(st); }
  st.segreto.scarti.push(...col);
  return chiudi(st, k);
};
// il posto i: colonna per due, più la riga
const mette = (st, k, i, c) => {
  const q = i >> 1, r = i & 1, S = st.segreto, era = S.gr[k][q][r], coperta = !st.gr[k][q][r];
  S.gr[k][q][r] = st.gr[k][q][r] = c; S.scarti.push(era); st.nuova = [k, i]; st.inMano = null;
  st.log = `${lui(st, k)} mette *${nomeCarta(c)}* al posto di ${coperta ? 'una coperta: era ' : ''}*${nomeCarta(era)}*`;
  return sparisce(st, k, q);
};
const vuoto = (st, q, cosa) => { if (!T.scena.aVuoto(st, ['turno', 'presa'])) return; cresce(st, q); st.log = `${lui(st, q)} ${cosa}: due carte in più`; st.suono = 'no'; st.ut = Date.now(); pronto(st); return 'resta'; };
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine' || typeof x !== 'string') return;
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'conta') { if (x !== 'ok' || !capo) return; st.mano++; return mano(st, via(st, st.e.w) ? segue(st, st.e.w) : st.e.w); }
  if (x === 'beccato') {
    const q = st.zitto;
    if (q === null) return vuoto(st, j === null ? k : j, 'accusa a torto');
    if (j === q) return;
    st.ut = Date.now(); cresce(st, q); st.log = `${lui(st, q)} non ha detto «Ultima!»: due carte in più`; st.suono = 'no'; st.zitto = null;
    return pronto(st);
  }
  const mia = T.tua(st, j);
  if (x === 'ultima') {
    const q = j === null ? k : j;
    if (st.detto[q]) return;
    if (st.zitto !== q && coperte(st, q) > 1 && !(mia && coperte(st, q) === 2)) return vuoto(st, q, 'dice «Ultima!» ma non è vero');
    st.detto[q] = true; st.ut = Date.now(); if (st.zitto === q) st.zitto = null; st.log = `${lui(st, q)}: *Ultima!*`; st.suono = 'tic';
    return 'resta';
  }
  if (x === 'salta') {
    if (st.fase === 'sopra') { S.scarti.push(...st.coppia); st.coppia = null; }
    if (st.inMano) { S.scarti.push(st.inMano); st.inMano = null; }
    st.log = `${lui(st, k)} salta`;
    return passa(st, k, segue(st, k));
  }
  if (!mia) return;
  const [cosa, a, b] = x.split(' '), i = +a, c0 = st.gr[k][i >> 1], buono = Number.isInteger(i) && i >= 0 && !!c0;
  if (st.fase === 'sopra') { if (x !== 'sopra 0' && x !== 'sopra 1') return; const c = st.coppia; st.coppia = null; S.scarti.push(c[1 - i], c[i]); return chiudi(st, k); }
  if (st.fase === 'dai') {
    const l = [i, +b];
    if (cosa !== 'dai' || !l.every(q => Number.isInteger(q) && q >= 0 && q < st.nomi.length && q !== k && !via(st, q))) return;
    l.forEach(q => cresce(st, q));
    st.log = `${lui(st, k)} dà ${l[0] === l[1] ? `quattro carte ${T.ad(st.nomi[l[0]])} ${lui(st, l[0])}` : `due carte ${T.ad(st.nomi[l[0]])} ${lui(st, l[0])} e due ${T.ad(st.nomi[l[1]])} ${lui(st, l[1])}`}`; st.suono = 'no';
    return passa(st, k, segue(st, k));
  }
  if (st.fase === 'turno') {
    if (x === 'pesca' || cosa === 's' && buono) T.scena.scade(st, null);   // il prossimo ha cominciato: non lo si becca più
    if (x === 'pesca') { const c = pesca(st); if (!c) return passa(st, k, segue(st, k)); st.inMano = c; st.fase = 'presa'; st.nuova = null; st.suono = 'tic'; st.log = `${lui(st, k)} pesca *${nomeCarta(c)}*`; return pronto(st); }
    if (cosa === 's' && buono) return mette(st, k, i, S.scarti.pop());
    return;
  }
  if (st.fase !== 'presa' || !buono) return;
  if (cosa === 'm') return mette(st, k, i, st.inMano);
  if (cosa !== 'b' || c0[i & 1]) return;
  // la butta e scopre una delle sue
  const c = st.inMano; S.scarti.push(c); st.inMano = null;
  c0[i & 1] = S.gr[k][i >> 1][i & 1]; st.nuova = [k, i];
  st.log = `${lui(st, k)} butta *${nomeCarta(c)}* e scopre *${nomeCarta(c0[i & 1])}*`;
  return sparisce(st, k, i >> 1);
};

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const { turno, spiega, tappeto } = T.tavolo;
// le carte di uno, in grande (tasti: si toccano) o in piccolo
const griglia = (st, k, tasti) => `<div class="qz-gr" style="--n:${Math.max(3, st.gr[k].length)}">${st.gr[k].map((l, q) => `<div class="qz-col">${l.map((c, r) => {
  const i = q * 2 + r, n = st.nuova && st.nuova[0] === k && st.nuova[1] === i ? ' nuova' : '';
  return `<${tasti ? `button data-i="${i}" aria-pressed="false" aria-label="${c ? nomeCarta(c) : 'Carta coperta'}"` : 'div'} class="ut ${c ? 'c-' + c[0] : 'qz-dorso'}${n}">${c ? faccia(c) : dorso}</${tasti ? 'button' : 'div'}>`;
}).join('')}</div>`).join('') || '<p class="nota">Non hai più carte!</p>'}</div>`;
const mini = (st, k) => `<figure class="${k === st.tocca ? 'ora' : ''}${coperte(st, k) === 1 && st.fase !== 'conta' && st.fase !== 'fine' ? ' una' : ''}"><figcaption><span>${T.esc(st.nomi[k])}</span> <b>${somma(st.gr[k])}</b></figcaption><div>${st.gr[k].map(l => `<span>${l.map(c => `<i class="${c ? 'c-' + c[0] : 'qz-dorso'}">${c ? SPEC[c[1]] ? T.fig('ultima', SPEC[c[1]][0]) || SPEC[c[1]][0] : c[1] : ''}</i>`).join('')}</span>`).join('') || T.fig('ultima', 'stella')}</div></figure>`;
const altri = (st, io) => `<div class="qz-altri${st.nomi.length > 5 ? ' tanti' : ''}">${st.nomi.map((_, q) => q === io || via(st, q) ? '' : mini(st, q)).join('')}</div>`;
const tabella = st => { const l = [...st.nomi.keys()].sort((a, b) => st.punti[a] - st.punti[b]); return T.tavolo.conti(l.map(q => [T.esc(st.nomi[q]), st.e.di[q], st.punti[q]])); };

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') return T.tavolo.vinta(st, `<p class="nota">Con <b>${st.punti[st.vince[0]]}</b> punti in ${st.mano === 1 ? 'una mano' : `${st.mano} mani`}</p>${tabella(st)}`, capo);
  if (st.fase === 'conta') return [`${turno(false, `Mano ${st.mano} di ${st.cfg.mani}`, st.e.lunga ? 'era troppo lunga: si conta' : `chiude ${T.esc(st.nomi[st.e.k])}`)}${altri(st, -1)}${tabella(st)}<p class="nota">Vince chi ha <b>meno punti</b></p>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Un\'altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const k = st.tocca, mia = T.tua(st, j), io = j === null ? k : j, chi = T.esc(st.nomi[k]), pescata = st.fase === 'presa';
  const voci = `<div class="voci"><button class="btn alt" id="ult" data-x="ultima">Ultima!</button><button class="btn alt" id="bec" data-x="beccato">Non l'ha detto!</button></div>`;
  const sopra = `${turno(mia, mia && j !== null ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[k])} ${chi}`, `mano ${st.mano} di ${st.cfg.mani}`)}${altri(st, io)}`;
  const tavolo = tappeto({ mazzo: st.mazzo, dorso, tira: mia && st.fase === 'turno', carta: carta(st.cima, 'grande'), log: mia ? '' : st.log, sotto: mia ? `<div class="qz-presa">${pescata ? carta(st.inMano, 'nuova') : ''}<div class="tv-spiega" aria-live="polite"></div></div>` : '' });
  const mie = `<div class="qz-mie"><p>${j === null ? `Le carte di <b>${chi}</b>` : 'Le tue carte'}<b class="num">${somma(st.gr[io])}</b></p>${griglia(st, io, mia && ['turno', 'presa'].includes(st.fase))}</div>`;
  if (st.fase === 'sopra' && mia) return [`${turno(true, 'Via la colonna!', 'quale metti sopra?')}${altri(st, io)}<div class="qz-sopra">${st.coppia.map((c, i) => `<button data-x="sopra ${i}">${carta(c, 'grande')}<span><b>Sopra ${SPEC[c[1]] ? 'il ' + SPEC[c[1]][1] : 'il ' + c[1]}</b>${SPEC[c[1]] ? SPEC[c[1]][3] : 'Non succede niente.'}</span></button>`).join('')}</div>`, '', alto];
  if (st.fase === 'dai' && mia) return [`${turno(true, 'Quattro carte da dare', 'due alla volta')}${altri(st, io)}<div class="prezzi nomi qz-dai">${st.nomi.map((x, q) => q === k || via(st, q) ? '' : `<button class="btn alt" data-q="${q}" aria-pressed="false">${T.esc(x)}<b></b></button>`).join('')}</div>`,
    `${spiega('Tocca <b>due persone</b>, o due volte la stessa.')}<button class="btn big" id="ok" disabled>Dai le carte</button>`, (el, tocca) => {
      alto(el);
      const l = [], b = el.querySelector('#ok'), tasti = [...el.querySelectorAll('[data-q]')];
      tasti.forEach(t => t.onclick = () => {
        if (l.length === 2) l.shift();
        l.push(+t.dataset.q); T.tone(520, .05); b.disabled = l.length < 2;
        tasti.forEach(y => { const n = l.filter(q => q === +y.dataset.q).length; y.setAttribute('aria-pressed', n > 0); y.querySelector('b').textContent = n ? ` +${n * 2}` : ''; });
      });
      b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; tocca(`dai ${l[0]} ${l[1]}`); };
    }];
  if (!mia) return [`${sopra}${tavolo}${mie}`, `${T.toccaRiga(st)}${voci}`, alto];
  return [`${sopra}${tavolo}${mie}`, `<div class="qz-tasti"><button class="btn big" id="ok"></button><button class="btn alt" id="no"></button></div>${voci}`, (el, tocca) => {
    alto(el);
    const ok = el.querySelector('#ok'), no = el.querySelector('#no'), s = el.querySelector('.tv-spiega'), l = [...el.querySelectorAll('.qz-mie [data-i]')], scarti = el.querySelector('.tv-scarti');
    let modo = pescata ? 'm' : '', su = null;   // m: metto quella pescata; b: la butto; s: prendo dagli scarti
    const libero = b => modo && (modo !== 'b' || b.classList.contains('qz-dorso'));
    const invia = x => { ok.disabled = no.disabled = true; ok.dataset.fermo = no.dataset.fermo = 1; tocca(x); };
    const altra = i => st.gr[k][i >> 1][1 - (i & 1)];
    const segna = () => {
      const c = modo === 's' ? st.cima : st.inMano;
      l.forEach(b => { const i = +b.dataset.i; b.classList.toggle('si', !!libero(b)); b.classList.toggle('coppia', !!modo && modo !== 'b' && pari(c, altra(i))); b.classList.toggle('no', !!modo && !libero(b)); b.setAttribute('aria-pressed', b === su); });
      scarti.classList.toggle('scelta', modo === 's');
      const i = su && +su.dataset.i, qui = su && st.gr[k][i >> 1][i & 1];
      ok.disabled = !!modo && !su;
      ok.textContent = !modo ? 'Pesca dal mazzo' : su ? modo === 'b' ? 'Scopri questa' : 'Metti qui' : 'Tocca una carta';
      no.textContent = !modo ? `Prendi ${nomeCarta(st.cima)}` : modo === 'm' ? 'Non la voglio' : 'Ci ripenso';
      s.innerHTML = `<p>${!modo ? T.detto(st.log) : modo === 'b' ? 'La butti: tocca una <b>coperta</b> da scoprire.' : su && pari(c, altra(i)) ? '<b>Fa coppia!</b> La colonna sparisce.' : su && !qui ? 'È coperta: può essere bassa, o altissima.' : su ? `Da <b>${punti(qui)}</b> a <b>${punti(c)}</b> punti.` : T.opz.aiuti && l.some(b => b.classList.contains('coppia')) ? 'Dove <b>brilla</b> fa coppia e sparisce.' : `Dove metti <b>${nomeCarta(c)}</b>?`}</p>`;
    };
    const prendi = () => { modo = 's'; su = null; T.tone(520, .05); segna(); };
    l.forEach(b => b.onclick = () => { if (!libero(b)) { if (modo === 'b') T.vieta('Questa è già scoperta: tocca una <b>coperta</b>'); return; } if (su === b) return invia(`${modo} ${b.dataset.i}`); su = b; T.tone(520, .05); segna(); });
    ok.onclick = () => !modo ? invia('pesca') : su && invia(`${modo} ${su.dataset.i}`);
    no.onclick = () => { if (!modo) return prendi(); modo = modo === 'm' ? 'b' : pescata ? 'm' : ''; su = null; const c = l.filter(libero); if (modo === 'b' && c.length === 1) su = c[0]; segna(); };
    const m = el.querySelector('#mazzo');
    if (m && !m.disabled) { m.onclick = () => { m.disabled = true; invia('pesca'); }; scarti.onclick = () => modo || prendi(); }
    segna();
  }];
};
g.gara = T.scena.zitti;
T.scena.gioco(g);
}
