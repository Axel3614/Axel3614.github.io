{
// Battaglia navale (0.28.0), a scena, in due: mare 8×8, cinque navi che non si toccano. Le navi
// stanno solo in st.segreto (e sul telefono di chi le ha: g.privato); i colpi li vedono tutti.
const L = 8, NAVI = [4, 3, 3, 2, 2], TUTTE = Array.from({ length: L * L }, (_, c) => c);
const nomeC = c => 'ABCDEFGH'[c % L] + (Math.floor(c / L) + 1);
// le caselle di una nave lunga n che comincia in c, in piedi (v) o sdraiata; null se esce
const nave = (c, n, v) => (v ? Math.floor(c / L) : c % L) + n > L ? null : Array.from({ length: n }, (_, i) => c + i * (v ? L : 1));
const intorno = l => TUTTE.filter(c => l.some(x => Math.abs(c % L - x % L) < 2 && Math.abs(Math.floor(c / L) - Math.floor(x / L)) < 2));
const libera = (altre, l) => !!l && altre.every(a => { const z = intorno(a); return !l.some(c => z.includes(c)); });
const acaso = () => {
  const navi = [];
  for (const n of NAVI) {
    const posti = TUTTE.flatMap(c => [nave(c, n, false), nave(c, n, true)]).filter(l => libera(navi, l));
    if (!posti.length) return acaso();
    navi.push(posti[T.rnd(posti.length)]);
  }
  return navi;
};
// arrivano da un altro telefono: si rifanno dalla prima casella e dal verso
const valide = x => {
  if (!Array.isArray(x) || x.length !== NAVI.length) return null;
  const navi = [];
  for (const [k, n] of NAVI.entries()) {
    const l = Array.isArray(x[k]) && TUTTE.includes(x[k][0]) ? nave(x[k][0], n, x[k][1] - x[k][0] === L) : null;
    if (!libera(navi, l)) return null;
    navi.push(l);
  }
  return navi;
};

const g = {
  id: 'battaglia', min: 2, max: 2, name: 'Battaglia navale', color: 'sky', meta: 'In 2 · colpito e affondato',
  icon: T.icon('<path d="M8 62h84l-12 22H22z"/><path d="M24 44h40v14H24z" opacity=".7"/><path d="M36 26h14v14H36z" opacity=".45"/><path d="M64 48h26v7H64z"/>'),
  rules: '<ol><li>Ognuno nasconde <b>5 navi</b> nel suo mare. Le navi non si toccano, nemmeno di spigolo.</li><li>A turno si spara su una casella del mare dell\'altro. <b>Colpito</b>? Spari ancora. <b>Acqua</b>? Tocca all\'altro.</li><li>Una nave colpita in tutte le caselle è <b>affondata</b>: l\'acqua intorno si segna da sola.</li><li>Vince chi le affonda <b>tutte</b>.</li></ol>',
  cosa: 'nascondono le navi sul loro'
};
g.inizia = (cfg, nomi, prima) => {
  const c = prima ? 1 - prima.comincia : T.rnd(2);
  return { cfg, nomi, comincia: c, fase: 'posa', posto: 0, aperto: false, pronti: [false, false], colpi: [{}, {}], giu: [[], []], ultimo: null, vinte: prima ? prima.vinte : [0, 0], segreto: { navi: [null, null] } };
};
g.mancano = st => st.fase === 'posa' ? [0, 1].filter(k => !st.pronti[k]) : [];
g.privato = (st, j) => st.segreto.navi[j === null ? (st.fase === 'posa' ? st.posto : st.tocca) : j] || null;
const via = st => { st.fase = 'spara'; st.tocca = st.comincia; st.aperto = false; st.suono = 'si'; return true; };
g.mossa = (st, j, x) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  if (st.fase === 'posa') {
    if (x === 'salta') { [0, 1].forEach(k => { if (!st.pronti[k]) { S.navi[k] = acaso(); st.pronti[k] = true; } }); return via(st); }
    const k = j === null ? st.posto : j;
    if (x === 'io') { if (j !== null || st.aperto) return; st.aperto = true; return true; }
    if (!(k === 0 || k === 1) || st.pronti[k] || !Array.isArray(x) || x[0] !== 'n' || j === null && !st.aperto) return;
    const navi = valide(x[1]);
    if (!navi) return;
    S.navi[k] = navi; st.pronti[k] = true;
    if (st.pronti[0] && st.pronti[1]) return via(st);
    st.posto = 1; st.aperto = false;
    return j === null ? true : 'resta';
  }
  if (x === 'salta') { st.tocca = 1 - st.tocca; st.aperto = false; return true; }
  if (!T.tua(st, j)) return;
  if (x === 'io') { if (j !== null || st.aperto) return; st.aperto = true; return true; }
  if (j === null && !st.aperto || typeof x !== 'string' || !/^\d{1,2}$/.test(x)) return;
  const c = +x, t = st.tocca, a = 1 - t, colpi = st.colpi[a];
  if (c >= L * L || c in colpi) return;
  const n = S.navi[a].find(l => l.includes(c));
  colpi[c] = n ? 'c' : 'a';
  st.ultimo = { t, c, e: 'a' };
  if (!n) { st.tocca = a; st.aperto = false; st.suono = 'no'; return true; }
  st.ultimo.e = 'c'; st.suono = 'si';
  if (n.every(k => colpi[k] === 'c')) {
    intorno(n).forEach(k => { if (!(k in colpi)) colpi[k] = 'a'; });
    n.forEach(k => { colpi[k] = 'x'; });
    st.giu[a].push(n.length); st.ultimo.e = 'x';
    if (st.giu[a].length === NAVI.length) {
      st.fase = 'fine'; st.finita = true; st.vince = t; st.vinte[t]++; st.tocca = undefined; st.aperto = false; st.navi = S.navi; st.suono = 'vince';
    }
  }
  return true;
};

const DETTO = { a: 'acqua', c: 'colpito', x: 'affondata' };
// tocco: si può sparare; ult: l'ultima casella colpita
const mare = (colpi, navi, { tocco, ult, piccolo, id } = {}) => {
  const mie = new Set((navi || []).flat());
  return `<div class="mare${piccolo ? ' piccolo' : ''}"${id ? ` id="${id}"` : ''}>${TUTTE.map(c => {
    const e = colpi[c], cls = [mie.has(c) ? 'nave' : '', e || '', c === ult ? 'ult' : ''].filter(Boolean).join(' '), al = `${nomeC(c)}${e ? ', ' + DETTO[e] : mie.has(c) ? ', nave' : ''}`;
    return tocco ? `<button data-x="${c}" class="${cls}" aria-label="${al}"${e ? ' disabled' : ''}></button>` : `<i class="${cls}"></i>`;
  }).join('')}</div>`;
};
// le navi ancora da trovare; quelle affondate si spengono
const flotta = giu => {
  const via = [...giu];
  return `<div class="flotta" role="img" aria-label="Navi affondate: ${giu.length} su ${NAVI.length}">${NAVI.map(n => { const k = via.indexOf(n); if (k >= 0) via.splice(k, 1); return `<span class="${k >= 0 ? 'giu' : ''}">${'<i></i>'.repeat(n)}</span>`; }).join('')}</div>`;
};
const alto = el => { el.querySelector('.stage').classList.add('alto'); };

// si mettono le navi: si parte da una disposizione a caso, si tocca una nave e poi dove va
// (o di nuovo lei per girarla). bozza: se la schermata si rifà, quello che hai spostato resta
let bozza = { k: '', navi: null };
const posa = (st, k) => {
  const chiave = `${st.r}/${k}`;
  if (bozza.k !== chiave) bozza = { k: chiave, navi: acaso() };
  return [`<p class="frase">${T.esc(st.nomi[k])}, le tue navi</p><div id="posa"></div><p class="nota" id="come">Tocca una nave per spostarla</p>`,
    '<button class="btn big" id="ok">Pronto</button><button class="btn alt" id="mix">Mischia</button>', (el, tocca) => {
      const p = el.querySelector('#posa'), come = el.querySelector('#come');
      let sel = -1;
      const mostra = () => {
        p.innerHTML = `<div class="mare">${TUTTE.map(c => { const i = bozza.navi.findIndex(l => l.includes(c)); return `<button data-c="${c}" class="${i < 0 ? '' : 'nave'}${i >= 0 && i === sel ? ' sel' : ''}" aria-label="${nomeC(c)}${i < 0 ? '' : `, nave da ${NAVI[i]}`}"></button>`; }).join('')}</div>`;
        come.textContent = sel < 0 ? 'Tocca una nave per spostarla' : 'Tocca dove va, o di nuovo lei per girarla';
      };
      const metti = l => {
        if (!libera(bozza.navi.filter((_, i) => i !== sel), l)) return false;
        bozza.navi[sel] = l; T.tone(520, .05); T.buzz(15);
        return true;
      };
      p.onclick = e => {
        const b = e.target.closest('[data-c]');
        if (!b) return;
        const c = +b.dataset.c, i = bozza.navi.findIndex(l => l.includes(c));
        if (i >= 0 && i !== sel) { sel = i; T.tone(660, .04); return mostra(); }
        if (sel < 0) return;
        const l = bozza.navi[sel], n = l.length, v = l[1] - l[0] === L, gira = i === sel;
        // girata o spostata in modo che copra la casella toccata: si prova da ogni sua casella
        const va = l.some((_, q) => { const da = c - q * (gira !== v ? L : 1), nuova = da >= 0 ? nave(da, n, gira !== v) : null; return nuova && nuova.includes(c) && metti(nuova); });
        if (!va) { T.tone(150, .12); T.buzz(30); T.avviso('Lì non ci sta: le navi non si toccano'); }
        mostra();
      };
      el.querySelector('#mix').onclick = () => { bozza.navi = acaso(); sel = -1; T.tone(520, .05); mostra(); };
      const ok = el.querySelector('#ok');
      ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; tocca(['n', bozza.navi]); };
      mostra(); alto(el);
    }];
};
const passa = (st, k, sopra = '') => [`${sopra}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${T.esc(st.nomi[k])}</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>', sopra ? alto : null];

g.scena = (st, j, capo) => {
  const nome = k => T.esc(st.nomi[k]), u = st.ultimo;
  if (st.fase === 'posa') {
    if (j === null) return st.aperto ? posa(st, st.posto) : passa(st, st.posto);
    if (!st.pronti[j]) return posa(st, j);
    return [`<p class="frase">Le tue navi sono pronte</p>${mare({}, st.mio)}`, `<p class="tocca">Aspettiamo ${nome(1 - j)}</p>`, alto];
  }
  if (st.fase === 'fine') return [`<div class="who corto"><p class="lead">${nome(1 - st.vince)} non ha più navi</p><p class="n">Vince ${nome(st.vince)}!</p></div>
    <div class="duo2 mari">${[0, 1].map(k => `<div><p class="lead">${nome(k)} <b class="num">${st.vinte[k]}</b></p>${mare(st.colpi[k], st.navi[k], { piccolo: true })}</div>`).join('')}</div>`, T.fineTasti(capo)];
  // cosa è successo con l'ultimo colpo
  const riga = u ? `<b>${nomeC(u.c)}</b>: ${u.e === 'a' ? 'acqua' : u.e === 'c' ? 'colpito!' : 'affondata!'}` : `Comincia ${nome(st.tocca)}`;
  if (j === null && !st.aperto) return passa(st, st.tocca, u && u.e === 'a' ? `<p class="frase">${nome(u.t)} spara in ${riga}</p>${mare(st.colpi[1 - u.t], null, { ult: u.c })}` : u ? '' : `<p class="frase">${riga}</p>`);
  const io = j === null ? st.tocca : j, alt = 1 - io, spara = st.tocca === io;
  // grande il mare dove succede qualcosa: il suo se tocca a me, il mio se tocca all'altro
  const suo = p => mare(st.colpi[alt], null, { tocco: !p, piccolo: p, ult: u && u.t === io ? u.c : -1 }), mioM = p => mare(st.colpi[io], st.mio, { piccolo: p, ult: u && u.t === alt ? u.c : -1 });
  return [`<p class="frase">${u ? `${u.t === io ? 'Hai sparato' : `${nome(u.t)} spara`} in ${riga}` : riga}</p>
    ${spara ? suo(false) : mioM(false)}
    <div class="sottomare"><div><p class="lead">${spara ? 'Il tuo mare' : `Il mare di ${nome(alt)}`}</p>${spara ? mioM(true) : suo(true)}</div><div><p class="lead">Navi di ${nome(alt)}</p>${flotta(st.giu[alt])}</div></div>`,
  spara ? '<p class="tocca">Tocca dove sparare</p>' : T.toccaRiga(st), alto];
};
T.scena.gioco(g);
}
