{
// I giochi coi dadi (0.29.0), a scena: Dadi bugiardi (ognuno i suoi, coperti) e Cinque dadi (tre lanci, poi si segna)
const tira = n => Array.from({ length: n }, () => 1 + T.rnd(6));
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');

// ================= Dadi bugiardi: quanti ce ne sono in tutto? =================
const db = {
  id: 'bugiardi', min: 2, max: 8, name: 'Dadi bugiardi', color: 'coral', meta: 'Da 2 a 8 · dadi coperti e bugie',
  icon: T.icon('<rect x="8" y="30" width="52" height="52" rx="12" opacity=".45"/><path d="M52 12h30a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H52a12 12 0 0 1-12-12V24a12 12 0 0 1 12-12zm2 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm26 24a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM67 33a6 6 0 1 0 0 12 6 6 0 0 0 0-12z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Ognuno ha i suoi dadi: li vede <b>solo lui</b>.</li><li>A turno dici quanti dadi di un numero ci sono <b>in tutto</b>, contando quelli di tutti: per esempio «quattro 5». Chi viene dopo deve dire <b>di più</b>: più dadi, o gli stessi con un numero più alto.</li><li>L\'<b>uno</b> è la matta: vale come qualsiasi numero.</li><li>Non ci credi? <b>Dubito!</b> Si scoprono tutti: chi ha torto perde un dado. Vince l\'ultimo che ne ha.</li><li>Pensi che il numero detto sia <b>preciso</b>? Bussa con <b>Esatto!</b>, anche se non tocca a te. Se ci prendi <b>riprendi un dado</b> (al massimo torni ai dadi di partenza), se sbagli ne perdi uno.</li></ol>',
  cosa: 'vedono i dadi sul loro'
};
db.righe = c => T.segAuto('Quanti dadi a testa?', 'd', [[3, '3: veloce'], [4, '4'], [5, '5: classico']], c.d) + `<label class="row" for="esatto"><span>Si bussa per il numero esatto<small>Se ci prendi riprendi un dado, se sbagli lo perdi</small></span>${T.sw('esatto', c.esatto !== false)}</label>`;
db.auto = { d: [[0, 5], [5, 4], [7, 3]] };
db.leggi = () => ({ d: +(T.segv('d') || 5), esatto: T.on('esatto') });
const dentro = st => st.nomi.map((_, k) => k).filter(k => st.quanti[k] > 0 && !(st.via || []).includes(k));
const giro = st => {
  const qui = dentro(st);
  st.segreto = { d: st.nomi.map((_, k) => qui.includes(k) ? tira(st.quanti[k]).sort() : []) };
  st.tutti = st.segreto.d.reduce((s, d) => s + d.length, 0);
  st.detta = st.esito = null; st.fase = 'copri'; st.giro++;
  if (!qui.includes(st.tocca)) st.tocca = T.dopo(st, st.tocca, k => st.quanti[k] > 0);
  st.log = `Comincia ${st.nomi[st.tocca]}`;
  return true;
};
db.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, quanti: nomi.map(() => cfg.d), tocca: T.rnd(nomi.length), giro: 0, vinte: prima ? prima.vinte : nomi.map(() => 0) }; giro(st); return st; };
db.aggiungi = (st, nome) => { st.quanti.push(Math.max(1, Math.min(...st.quanti.filter(Boolean)))); st.nomi.push(nome); st.vinte.push(0); st.segreto.d.push([]); };
db.privato = (st, j) => st.segreto.d[j === null ? st.tocca : j] || [];
const quantiDi = (n, f) => n === 1 ? `un ${f}` : `${n} dadi con il ${f}`;
const sale = (st, n, f) => Number.isInteger(n) && Number.isInteger(f) && f >= 2 && f <= 6 && n >= 1 && n <= st.tutti && (!st.detta || n > st.detta.n || n === st.detta.n && f > st.detta.f);
// si scoprono i dadi: chi ha dubitato, o chi ha bussato per il numero esatto (Perudo: «calza»). Il giro dopo lo comincia chi perde o riprende il dado
const scopri = (st, chi, esatto) => {
  const p = st.detta, d = st.segreto.d, conta = d.flat().filter(v => v === 1 || v === p.f).length, vero = esatto ? conta === p.n : conta >= p.n, k = esatto || vero ? chi : p.j, prende = esatto && vero;
  st.esito = { chi, conta, vero, esatto, perde: prende ? -1 : k, prende: prende ? k : -1, pieno: prende && st.quanti[k] >= st.cfg.d, d };
  st.quanti[k] = prende ? Math.min(st.cfg.d, st.quanti[k] + 1) : st.quanti[k] - 1;
  st.tocca = k; st.fase = 'svela'; st.suono = esatto === vero ? 'si' : 'no';
  return true;
};
// chi può bussare: chiunque abbia ancora dadi, anche fuori turno, tranne chi ha appena parlato
const bussano = st => st.cfg.esatto === false || !st.detta || !['copri', 'mano'].includes(st.fase) ? [] : dentro(st).filter(k => k !== st.detta.j);
db.gara = (st, j) => bussano(st).filter(k => k !== j);
db.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  if (st.fase === 'svela') {
    if (x !== 'salta' && (x !== 'ok' || !capo && !T.tua(st, j))) return;
    if (dentro(st).length > 1) return giro(st);
    st.vince = dentro(st)[0] ?? st.tocca; st.vinte[st.vince]++; st.fase = 'fine'; st.finita = true; st.suono = 'vince';
    return true;
  }
  if (x === 'salta') { st.log = `${st.nomi[st.tocca]} salta`; st.tocca = T.dopo(st, st.tocca, k => st.segreto.d[k].length > 0); st.fase = 'copri'; return true; }
  // «e 4 5»: bussa per «quattro 5». Dice il numero, così se intanto è cambiato non vale. Con un telefono solo in fondo c'è chi bussa
  const e = /^e (\d+) (\d)(?: (\d))?$/.exec(x), k = e && (j === null ? +(e[3] || st.tocca) : j);
  if (e) return bussano(st).includes(k) && st.detta.n === +e[1] && st.detta.f === +e[2] ? scopri(st, k, true) : undefined;
  if (!T.tua(st, j)) return;
  if (x === 'vedi') { if (j !== null) return; st.fase = 'mano'; return true; }
  if (x === 'dubito') {
    const p = st.detta;
    if (!p || p.j === st.tocca) return;
    return scopri(st, st.tocca, false);
  }
  if (j === null && st.fase !== 'mano' || !Array.isArray(x) || x[0] !== 'd' || !sale(st, x[1], x[2])) return;
  st.detta = { j: st.tocca, n: x[1], f: x[2] }; st.suono = 'tic';
  st.tocca = T.dopo(st, st.tocca, k => st.segreto.d[k].length > 0); st.fase = 'copri';
  return true;
};
// i tasti sotto cambiano da soli quando parla un altro: per un attimo non sentono, così il dito già partito non ne tocca uno nuovo
const fermi = (el, nuovo) => { const a = el.querySelector('.actions'); if (nuovo && a) { a.style.pointerEvents = 'none'; setTimeout(() => { a.style.pointerEvents = ''; }, 350); } };
const chiBussa = (st, tocca) => T.sheet(`<h3>Chi bussa?</h3><p>Dice che ${st.detta.n === 1 ? 'c\'è' : 'ci sono'} <b>esattamente ${quantiDi(st.detta.n, st.detta.f)}</b>. Se ci prende riprende un dado, se sbaglia lo perde.</p><div class="pp-lista">${bussano(st).map(k => `<button class="btn alt" data-k="${k}">${T.esc(st.nomi[k])}</button>`).join('')}</div><button class="btn" data-close>Nessuno</button>`, 'Chi bussa?',
  s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.closeSheet(); setTimeout(() => tocca(`e ${st.detta.n} ${st.detta.f} ${b.dataset.k}`), 60); }));
const dado = (v, c = '') => `<i class="dd${v === 1 ? ' matta' : ''}${c}" role="img" aria-label="${v === 1 ? 'uno, matta' : v}">${T.dado(v)}</i>`;
db.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">L'ultimo coi dadi è</p><p class="n">${T.esc(st.nomi[st.vince])}</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  const p = st.detta;
  if (st.fase === 'svela') {
    const e = st.esito;
    return [`<p class="frase">${T.esc(st.nomi[p.j])} ha detto <b>${quantiDi(p.n, p.f)}</b>${e.esatto ? `. ${T.esc(st.nomi[e.chi])} bussa: <b>esatto!</b>` : ''}</p>
      <ul class="dd-tutti">${st.nomi.map((x, k) => e.d[k] && e.d[k].length ? `<li class="${k === e.perde ? 'no' : k === e.prende ? 'ok' : ''}"><b>${T.esc(x)}</b><span>${e.d[k].map(v => dado(v, v === 1 || v === p.f ? ' si' : '')).join('')}</span></li>` : '').join('')}</ul>
      <div class="who corto"><p class="lead">${e.conta === 1 ? 'Ce n\'è' : 'Ce ne sono'}</p><p class="n">${e.conta}: ${e.esatto ? e.vero ? 'esatto!' : 'non è esatto' : e.vero ? 'era vero!' : 'bugia!'}</p><p>${e.prende >= 0 ? `<b>${T.esc(st.nomi[e.prende])}</b> ${e.pieno ? 'ha già tutti i suoi dadi' : 'riprende un dado'}` : `<b>${T.esc(st.nomi[e.perde])}</b> perde un dado${st.quanti[e.perde] ? '' : ' ed è fuori'}`}</p></div>`,
    capo || T.tua(st, j) ? `<button class="btn big" id="ok" data-x="ok">${dentro(st).length > 1 ? 'Si ritirano i dadi' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Guardate i dadi</p>', alto];
  }
  const mia = T.tua(st, j), fermo = p && p.n === st.tutti && p.f === 6;
  const tavolo = `${T.tavolo.tocca(st, j)}${T.tavolo.gente(st, { quanti: st.quanti, cosa: 'dadi', fuori: k => !st.quanti[k] })}
    ${p ? `<div class="tv-tappeto dd-detta"><p>${T.esc(st.nomi[p.j])} dice</p><p><b>${p.n}</b><span>×</span>${dado(p.f)}</p></div>` : `<p class="frase">${T.detto(st.log)}</p>`}<p class="nota"><b>${st.tutti} dadi</b> in tutto. L'uno vale come tutti.</p>`;
  if (j === null && st.fase === 'copri') return [`${tavolo}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.tocca])}</p><p class="n">${T.esc(st.nomi[st.tocca])}</p></div>`, `<button class="btn big" id="vedi" data-x="vedi">Vedi i tuoi dadi</button>${bussano(st).length ? '<button class="btn alt" id="bussa">Qualcuno bussa?</button>' : ''}`, (el, tocca) => { alto(el); const b = el.querySelector('#bussa'); if (b) b.onclick = () => chiBussa(st, tocca); }];
  const miei = `<div class="dd-miei">${(st.mio || []).map(v => dado(v)).join('') || '<p class="nota">Non hai più dadi: guarda chi vince</p>'}</div>`;
  const esatto = bussano(st).includes(j === null ? st.tocca : j) ? `<button class="btn alt" id="esa" data-x="e ${p.n} ${p.f}">Esatto!</button>` : '';
  if (!mia) return [`${tavolo}${miei}`, T.toccaRiga(st) + esatto, (el, tocca, nuovo) => { alto(el); fermi(el, nuovo); }];
  // si parte dalla prima cosa che si può dire: lo stesso numero con un dado in più
  const n0 = p ? Math.min(st.tutti, p.n + 1) : 1, f0 = !p ? 2 : p.n < st.tutti ? p.f : Math.min(6, p.f + 1);
  return [`${tavolo}${miei}${fermo ? '' : `<div class="dd-dico"><div class="step"><button id="meno" aria-label="Meno">−</button><output id="nd">${n0}</output><button id="piu" aria-label="Più">+</button></div><div class="dd-f">${[2, 3, 4, 5, 6].map(f => `<button data-f="${f}" aria-pressed="${f === f0}" aria-label="${f}">${T.dado(f)}</button>`).join('')}</div></div>`}`,
    `${fermo ? '' : '<button class="btn big" id="dico"></button>'}${p ? `${esatto ? '<div class="duo2">' : ''}<button class="btn ${fermo ? 'big' : 'alt'} vieta" id="dub" data-x="dubito">Dubito!</button>${esatto && `${esatto}</div>`}` : ''}`,
    (el, tocca, nuovo) => {
      alto(el); if (j !== null) fermi(el, nuovo);
      const b = el.querySelector('#dico');
      if (!b) return;
      let n = n0, f = f0;
      const nota = () => { el.querySelector('#nd').textContent = n; el.querySelectorAll('[data-f]').forEach(q => q.setAttribute('aria-pressed', +q.dataset.f === f)); b.disabled = !sale(st, n, f); b.textContent = b.disabled ? 'Devi dire di più' : `Dico: ${quantiDi(n, f)}`; };
      el.querySelector('#meno').onclick = () => { n = Math.max(1, n - 1); nota(); };
      el.querySelector('#piu').onclick = () => { n = Math.min(st.tutti, n + 1); nota(); };
      el.querySelectorAll('[data-f]').forEach(q => q.onclick = () => { f = +q.dataset.f; T.tone(520, .05); nota(); });
      b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; tocca(['d', n, f]); };
      nota();
    }];
};
T.scena.gioco(db);

// ================= Cinque dadi: tre lanci, si tengono i migliori, poi si segna =================
// le caselle: [nome, quanto vale]. I punti sono quelli della Generala, il gioco tradizionale
const somma = (d, f) => d.filter(v => v === f).length * f;
const gruppi = d => [1, 2, 3, 4, 5, 6].map(f => d.filter(v => v === f).length).sort((a, b) => b - a);
const CASELLE = [
  ...['Uno', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei'].map((t, i) => [t, d => somma(d, i + 1)]),
  ['Scala', d => ['12345', '23456'].includes(d.slice().sort().join('')) ? 20 : 0],
  ['Full', d => gruppi(d)[0] === 5 || gruppi(d)[0] === 3 && gruppi(d)[1] === 2 ? 30 : 0],
  ['Poker', d => gruppi(d)[0] >= 4 ? 40 : 0],
  ['Cinquina', d => gruppi(d)[0] === 5 ? 50 : 0]
];
// al primo lancio scala, full, poker e cinquina valgono 5 punti in più
const vale = (st, i) => { const v = CASELLE[i][1](st.dadi); return v && i > 5 && st.lancio === 1 ? v + 5 : v; };
const totale = t => t.reduce((s, v) => s + (v || 0), 0);
const cd = {
  id: 'cinquedadi', aiuti: 'Ogni casella ti dice quanti punti ci faresti', min: 2, max: 8, name: 'Cinque dadi', color: 'mint', meta: 'Da 2 a 8 · tre lanci, tieni i migliori',
  icon: T.icon('<rect x="6" y="8" width="38" height="38" rx="9"/><rect x="56" y="8" width="38" height="38" rx="9" opacity=".6"/><rect x="31" y="54" width="38" height="38" rx="9"/><g fill="var(--c)" style="fill:var(--c)"><circle cx="25" cy="27" r="5"/><circle cx="67" cy="19" r="4.5"/><circle cx="83" cy="35" r="4.5"/><circle cx="41" cy="64" r="4.5"/><circle cx="50" cy="73" r="4.5"/><circle cx="59" cy="82" r="4.5"/></g>'),
  rules: '<ol><li>Hai <b>tre lanci</b> con cinque dadi. Dopo ogni lancio <b>tocca quelli da tenere</b> e ritira gli altri.</li><li>Poi segni in una <b>casella libera</b>: ogni casella si usa una volta sola. Se non hai niente, segni zero.</li><li>Da Uno a Sei: si sommano i dadi di quel numero. <b>Scala</b> 20, <b>Full</b> 30, <b>Poker</b> 40, <b>Cinquina</b> 50. Al primo lancio valgono 5 in più.</li><li>Quando le caselle sono piene vince chi ha <b>più punti</b>.</li></ol>',
  cosa: 'vedono i dadi e tirano dal loro'
};
const turno = (st, k) => { Object.assign(st, { tocca: k, dadi: [1, 2, 3, 4, 5], tieni: [false, false, false, false, false], lancio: 0 }); return true; };
cd.inizia = (cfg, nomi) => { const st = { cfg, nomi, tab: nomi.map(() => CASELLE.map(() => null)), fase: 'tira', log: '' }; turno(st, T.rnd(nomi.length)); return st; };
cd.aggiungi = (st, nome) => {
  // chi arriva a metà parte con le caselle già passate a zero per tutti: ne ha libere quante chi ne ha di più
  const libere = Math.max(...st.tab.map(t => t.filter(v => v === null).length));
  st.nomi.push(nome); st.tab.push(CASELLE.map((_, i) => i < CASELLE.length - libere ? 0 : null));
};
const passa = st => {
  const libera = k => st.tab[k].includes(null), k = T.dopo(st, st.tocca, libera);
  if (libera(k) && !(st.via || []).includes(k)) return turno(st, k);
  st.fase = 'fine'; st.finita = true; st.tocca = undefined; st.suono = 'vince';
  return true;
};
cd.mossa = (st, j, x) => {
  if (st.fase === 'fine') return;
  if (x === 'salta') { const i = st.tab[st.tocca].indexOf(null); st.tab[st.tocca][i] = 0; st.log = ''; return passa(st); }
  if (!T.tua(st, j)) return;
  if (x === 'tira') {
    if (st.lancio > 2 || st.tieni.every(Boolean)) return;
    st.dadi = st.dadi.map((v, i) => st.tieni[i] && st.lancio ? v : 1 + T.rnd(6)); st.lancio++; st.suono = 'tic';
    if (st.lancio > 2) st.tieni = st.tieni.map(() => false);
    return true;
  }
  const [, c, n] = /^([ts]) (\d)$/.exec(x) || [];
  if (c === 't') { if (!st.lancio || st.lancio > 2 || n > 4) return; st.tieni[n] = !st.tieni[n]; return 'resta'; }
  if (c !== 's' || !st.lancio || st.tab[st.tocca][n] !== null) return;
  const v = vale(st, +n);
  st.tab[st.tocca][n] = v; st.log = `${st.nomi[st.tocca]}: *${v}* in ${CASELLE[n][0]}`; st.suono = v ? 'si' : 'no';
  return passa(st);
};
cd.scena = (st, j, capo) => {
  const punti = st.tab.map(totale);
  if (st.fase === 'fine') {
    const top = Math.max(...punti), w = st.nomi.filter((_, k) => punti[k] === top);
    return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(T.esc))}</p><p>con ${top} punti</p></div>${T.punteggi(st, punti, punti.indexOf(top))}`, T.fineTasti(capo)];
  }
  const mia = T.tua(st, j), k = st.tocca, t = st.tab[k], scelta = mia && st.lancio > 0;
  const dadi = `<div class="cd-dadi${st.lancio ? '' : ' fermi'}" data-l="${st.lancio}">${st.dadi.map((v, i) => `<button data-x="t ${i}" aria-pressed="${st.tieni[i]}" aria-label="${v}${st.tieni[i] ? ', tenuto' : ''}"${mia && st.lancio && st.lancio < 3 ? '' : ' disabled'}>${T.dado(v)}</button>`).join('')}</div>`;
  const caselle = `<div class="cd-tab">${CASELLE.map(([nome], i) => t[i] !== null ? `<div class="piena"><span>${nome}</span><b>${t[i]}</b></div>` : `<button data-c="${i}"${scelta ? '' : ' disabled'}><span>${nome}</span><b>${scelta && T.opz.aiuti ? vale(st, i) : ''}</b></button>`).join('')}</div>`;
  return [`${T.tavolo.turno(mia && j !== null, mia && j !== null ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[k])} ${T.esc(st.nomi[k])}`, st.lancio ? `lancio ${st.lancio} di 3` : '')}${dadi}
    <p class="nota" data-vivo>${!st.lancio ? T.detto(st.log) || 'Cinque dadi, tre lanci' : st.lancio < 3 ? mia ? 'Tocca i dadi da <b>tenere</b>, o segna' : 'Sta scegliendo cosa tenere' : 'Lanci finiti: si segna'}</p>${caselle}
    <ul class="res tanti">${st.nomi.map((x, q) => `<li class="${q === k ? 'y' : ''}">${T.esc(x)} <b class="num">${punti[q]}</b></li>`).join('')}</ul>`,
  !mia ? T.toccaRiga(st) : `<button class="btn big" id="tira"${st.lancio > 2 ? ' disabled' : ' data-x="tira"'}>${!st.lancio ? 'Tira i dadi' : st.lancio > 2 ? 'Tocca dove segnare' : 'Ritira gli altri'}</button>`,
  (el, tocca, nuovo) => {
    alto(el);
    const b = el.querySelector('#tira'), scritta = b && b.innerHTML;
    if (nuovo && st.lancio && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.querySelectorAll('.cd-dadi button').forEach(q => { if (st.lancio > 2 || q.getAttribute('aria-pressed') !== 'true') q.classList.add('gira'); });
    // due tocchi per segnare: la casella si accende, il tasto grande conferma
    el.querySelectorAll('.cd-tab [data-c]').forEach(q => q.onclick = () => {
      const su = q.classList.contains('sel'), i = +q.dataset.c;
      el.querySelectorAll('.cd-tab .sel').forEach(z => z.classList.remove('sel'));
      if (su) { b.innerHTML = scritta; b.disabled = st.lancio > 2; if (st.lancio < 3) b.dataset.x = 'tira'; return; }
      q.classList.add('sel'); T.tone(520, .05); b.disabled = false; b.dataset.x = `s ${i}`; b.textContent = `Segna ${T.opz.aiuti ? vale(st, i) + ' ' : ''}in ${CASELLE[i][0]}`;
    });
  }];
};
T.scena.gioco(cd);
}
