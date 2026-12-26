{
// Frasacce (0.48.0), a scena: una frase col buco, ognuno ci mette la risposta più scema che ha in mano, chi legge sceglie. La
// meccanica è quella dei giochi di frasi in scatola, le carte sono nostre (data/frasacce.js). docs/giochi.md
const { elenco, contano } = T;
const via = (st, k) => (st.via || []).includes(k), alto = el => { el.querySelector('.stage').classList.add('alto'); };
const nome = (st, k) => T.esc(st.nomi[k]), buchi = t => t.split('___').length - 1;
// la frase con le risposte dentro (in maiuscolo dopo un punto); i buchi vuoti restano una riga
const piena = (t, l = []) => { let k = 0; return T.esc(t).replace(/___([».,:?!]*)/g, (_, poi, q, s) => { const r = l[k++]; return r === undefined ? `<span><u></u>${poi}</span>` : `<b>${T.esc(/(^|[.?!] |«)$/.test(s.slice(0, q)) ? r[0].toUpperCase() + r.slice(1) : r)}</b>${poi}`; }); };
const carta = (t, l, sotto = '') => `<div class="fr-d"><p>${piena(t, l)}</p>${sotto}</div>`;

const g = {
  id: 'frasacce', min: 3, max: 16, name: 'Frasacce', color: 'pink', meta: 'Da 3 a 16 · riempi il buco con la risposta più scema',
  icon: T.icon('<path d="M10 14h80v52H50L30 86V66H10z" opacity=".45"/><path d="M22 28h30v8H22zM22 44h14v8H22zM42 50h34v5H42zM60 28h18v8H60z"/>'),
  rules: '<ol><li>Uno <b>legge</b> una frase col buco. Gli altri hanno delle risposte in mano.</li><li>Scegli <b>la più scema</b> per quella frase. Nessuno sa chi l\'ha messa.</li><li>Chi legge le scopre <b>una alla volta</b>, ad alta voce, e sceglie quella che fa più ridere.</li><li>Chi l\'ha scritta prende <b>1 punto</b> e legge la prossima.</li></ol><p>Due buchi? Due carte, nell\'ordine giusto.</p>',
  cosa: 'scelgono la risposta dal loro'
};
const esp = T.scena.espansioni(g, [
  ['web', 'Tutti connessi', 'Un mazzo su chat, foto, video e videochiamate'],
  ['feste', 'Parenti serpenti', 'Un mazzo su Natale, compleanni, matrimoni e pranzi infiniti'],
  ['voto', 'Votano tutti', 'Gioca anche chi legge, e la migliore la scegliete insieme']
], { img: k => `<em>${T.fig('varie', { web: 'telefono', feste: 'albero', voto: 'carta' }[k])}</em>` });
g.auto = { goal: [[0, 5], [6, 4], [9, 3], [13, 2]] };
g.righe = c => T.segAuto('Vince chi arriva a', 'goal', [[2, '2'], [3, '3'], [5, '5'], [7, '7']], c.goal) + esp.riga();
g.leggi = () => ({ goal: +(T.segv('goal') || 5), tel: T.on('tel'), ...esp.leggi() });

// i mazzi: le nostre, le espansioni accese e quelle scritte da voi. Una memoria sola: non tornano nelle prossime sere
const mazzo = (st, q) => { const l = ['base', 'web', 'feste'].filter(k => k === 'base' || st.cfg[k]).flatMap(k => T.data.frasacce[k][q]), id = q ? 'rispostacce' : 'frasacce'; return T.deck(id, l.concat(T.mie(id)), l.length); };
const scrive = (st, k) => st.cfg.voto || k !== st.lettore;
const primo = (st, k) => { while (k < st.nomi.length && !scrive(st, k)) k++; return k; };
// ognuno torna ad avere tutte le carte: via quelle giocate, dentro le nuove (mai una che è già in mano a qualcuno)
const dai = st => {
  const { mani } = st.segreto, d = mazzo(st, 1), fuori = new Set(mani.flat()), q = st.cfg.tel ? 10 : 6;
  mani.forEach((m, k) => { if (!via(st, k)) while (m.length < q) { let c, giri = 0; do c = d.next(); while (fuori.has(c) && ++giri < 800); fuori.add(c); m.push(c); } });
};
const nuova = st => {
  Object.assign(st, { giro: st.giro + 1, d: mazzo(st, 0).next(), fase: 'scrivi', fatto: st.nomi.map(() => false), turno: 0, aperto: false, l: [], q: 0, voti: null, e: null, tocca: undefined });
  st.m = buchi(st.d); st.turno = primo(st, 0); st.viste = [['frasacce', st.d]];
  st.segreto = { mani: st.segreto.mani, l: st.nomi.map(() => null), o: [] };
  dai(st);
  return true;
};
g.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0, lettore: T.rnd(nomi.length), belle: [], segreto: { mani: nomi.map(() => []) } }; nuova(st); return st; };
g.aggiungi = (st, x) => { st.nomi.push(x); st.punti.push(0); st.segreto.mani.push([]); st.segreto.l.push(null); st.fatto.push(st.fase !== 'scrivi'); if (st.voti) st.voti.push(null); dai(st); };
// m: le carte in mano; io: quale risposta è la sua, quando si vota
g.privato = (st, j) => { const { mani = [], o = [] } = st.segreto, k = j !== null ? j : st.fase === 'scrivi' && st.aperto ? st.turno : -1; return { m: mani[k] || [], io: j !== null && st.voti ? o.indexOf(j) : -1 }; };
const posti = st => st.nomi.map((_, k) => k);
g.mancano = st => st.fase === 'scrivi' ? posti(st).filter(k => scrive(st, k) && !via(st, k) && !st.fatto[k]) : st.fase === 'scegli' && st.voti ? posti(st).filter(k => !via(st, k) && st.voti[k] === null) : [];
// tutti hanno scelto: si mescolano e si scoprono una alla volta
const chiudi = st => {
  const S = st.segreto;
  S.o = T.shuffle(posti(st).filter(k => S.l[k]));
  if (!S.o.length) { st.lettore = T.dopo(st, st.lettore); return nuova(st); }
  S.o.forEach(k => { S.mani[k] = S.mani[k].filter(c => !S.l[k].includes(c)); });
  st.q = S.o.length; st.fase = 'leggi'; st.tocca = st.lettore; st.suono = 'si';
  return true;
};
const scegliete = st => { st.l = st.segreto.o.map(k => st.segreto.l[k]); st.fase = 'scegli'; if (st.cfg.voto && st.cfg.tel && st.q > 1) { st.voti = st.nomi.map(() => null); st.tocca = undefined; } return true; };
// w: le risposte che vincono (di solito una; votando possono essere pari)
const premia = (st, w) => {
  const { o, l } = st.segreto, chi = w.map(i => o[i]);
  chi.forEach(k => { st.punti[k]++; });
  st.belle.push(...w.map(i => [st.d, l[o[i]], o[i]]));
  st.e = { w, chi, o, voti: st.voti && st.l.map((_, i) => st.voti.filter(v => v === i).length) };
  st.voti = null; st.tocca = undefined; st.suono = 'vince';
  if (Math.max(...st.punti) >= st.cfg.goal) { st.fase = 'fine'; st.finita = true; st.segreto = {}; } else st.fase = 'esito';
  return true;
};
const conta = st => { const n = st.l.map((_, i) => st.voti.filter(v => v === i).length), max = Math.max(...n); return max ? premia(st, n.flatMap((x, i) => x === max ? [i] : [])) : premia(st, []); };
g.mossa = (st, j, x, capo) => {
  const legge = j === null || j === st.lettore;
  if (st.fase === 'scrivi') {
    if (x === 'salta') return chiudi(st);
    if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
    const k = j === null ? st.turno : j;
    if (x === 'cambia') { if (j === null || !st.fatto[k]) return; st.fatto[k] = false; st.segreto.l[k] = null; return 'resta'; }
    const m = st.segreto.mani[k];
    if (!Array.isArray(x) || x[0] !== 's' || !scrive(st, k) || st.fatto[k] || x.length !== st.m + 1 || new Set(x).size < x.length || !x.slice(1).every(i => Number.isInteger(i) && m[i])) return;
    st.segreto.l[k] = x.slice(1).map(i => m[i]); st.fatto[k] = true; st.suono = 'tic';
    if (j === null) { st.turno = primo(st, st.turno + 1); st.aperto = false; return st.turno < st.nomi.length || chiudi(st); }
    return g.mancano(st).length ? 'resta' : chiudi(st);
  }
  if (st.fase === 'leggi') {
    if (x === 'salta') return scegliete(st);
    if (x !== 'altra' || !legge) return;
    if (st.l.length >= st.q) return scegliete(st);
    st.l.push(st.segreto.l[st.segreto.o[st.l.length]]); st.suono = 'tic';
    return true;
  }
  if (st.fase === 'scegli') {
    if (x === 'salta') return st.voti ? conta(st) : premia(st, []);
    const [, i] = /^v (\d{1,2})$/.exec(x) || [];
    if (!i || !st.l[i]) return;
    if (!st.voti) return legge ? premia(st, [+i]) : undefined;
    if (j === null || st.segreto.o[i] === j) return;
    st.voti[j] = +i;
    return g.mancano(st).length ? 'resta' : conta(st);
  }
  if (st.fase !== 'esito' || !(x === 'salta' || x === 'ok' && (capo || legge))) return;
  const w = st.e.chi[0];
  st.lettore = w === undefined || via(st, w) ? T.dopo(st, st.lettore) : w;
  return nuova(st);
};

// la mano: si toccano le carte e la frase si riempie; con due buchi conta l'ordine
const mano = (st, chiave) => (el, tocca) => {
  alto(el);
  const l = [...el.querySelectorAll('.fr-mano button')], ok = el.querySelector('#ok'), p = el.querySelector('.fr-d p'), { m } = st.mio;
  let su = chiave ? T.bozza(chiave).filter(i => m[i]) : [];
  const vedi = () => {
    l.forEach((b, i) => { const q = su.indexOf(i); b.setAttribute('aria-pressed', q >= 0); b.dataset.q = st.m > 1 && q >= 0 ? q + 1 : ''; });
    p.innerHTML = piena(st.d, su.map(i => m[i])); ok.disabled = su.length < st.m;
  };
  l.forEach((b, i) => b.onclick = () => {
    if (ok.dataset.fermo) return;
    su = su.includes(i) ? su.filter(x => x !== i) : st.m === 1 ? [i] : [...su, i].slice(-st.m); T.tone(560, .05); if (chiave) T.bozza(chiave, su); vedi();
  });
  ok.onclick = () => { if (ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['s', ...su]); };
  vedi();
};
g.scena = (st, j, capo) => {
  const lettore = nome(st, st.lettore), io = j === st.lettore, legge = j === null || io, testa = `<p class="fase giorno">Si vince a ${st.cfg.goal} · frase ${st.giro}</p>`;
  if (st.fase === 'fine') {
    const top = Math.max(...st.punti), w = posti(st).filter(k => st.punti[k] === top);
    return [`<div class="who corto"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(k => nome(st, k)))}</p></div>${T.punteggi(st, st.punti, w[0])}<p class="fase giorno">Le più belle</p>${st.belle.slice().reverse().map(([d, l, k]) => carta(d, l, `<small>${nome(st, k)}</small>`)).join('')}`, T.fineTasti(capo), alto];
  }
  if (st.fase === 'scrivi') {
    if (j === null && !st.aperto) {
      const x = st.nomi[st.turno], inizio = st.turno === primo(st, 0);
      return [`${testa}${inizio ? `<p class="nota"><b>${lettore}</b> legge ad alta voce</p>` : ''}${carta(st.d)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(x)}</p><p class="n">${T.esc(x)}</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
    }
    if (j !== null && !scrive(st, j)) return [`${testa}<p class="nota"><b>Leggila ad alta voce!</b></p>${carta(st.d)}${contano(st, g.mancano(st), 'Ci siete tutti')}`, '<p class="tocca">Gli altri scelgono la risposta</p>'];
    const chiave = j === null ? '' : `fr${st.r}-${st.giro}`;
    if (j !== null && st.fatto[j]) return [`${testa}${carta(st.d, T.bozza(chiave).map(i => st.mio.m[i]).filter(Boolean))}${contano(st, g.mancano(st), 'Ci siete tutti')}`, '<button class="btn alt" id="cambia" data-x="cambia">Cambia</button>'];
    return [`${carta(st.d)}<div class="fr-mano">${st.mio.m.map(c => `<button aria-pressed="false">${T.esc(c[0].toUpperCase() + c.slice(1))}</button>`).join('')}</div>`, `<button class="btn big" id="ok" disabled>${st.m > 1 ? 'Gioca queste due' : 'Gioca questa'}</button>`, mano(st, chiave)];
  }
  if (st.fase === 'leggi') {
    const n = st.l.length;
    return [`${testa}${n ? `<p class="nota">Risposta <b>${n}</b> di <b>${st.q}</b></p>` : j === null ? `<p class="nota">Il telefono torna ${T.ad(st.nomi[st.lettore])} <b>${lettore}</b></p>` : ''}<div class="fr-una">${carta(st.d, n ? st.l[n - 1] : [])}</div>`,
      legge ? `<button class="btn big" id="altra" data-x="altra">${!n ? 'Scopri la prima' : n < st.q ? 'Scopri la prossima' : st.cfg.voto ? 'Votate la migliore' : 'Scegli la migliore'}</button>` : `<p class="tocca">Legge ${lettore}</p>`];
  }
  if (st.fase === 'scegli') {
    const voto = st.voti ? st.voti[j] : null, puo = st.voti || legge;
    return [`${carta(st.d)}<p class="nota"><b>${st.voti ? 'Vota la più bella (non la tua)' : j === null && st.cfg.voto ? 'Quale fa più ridere? Per alzata di mano' : legge ? 'Quale fa più ridere?' : `Sceglie ${lettore}`}</b></p>
      <div class="fr-mano larga">${st.l.map((l, i) => { const t = l.map(c => T.esc(c[0].toUpperCase() + c.slice(1))).join('<br>'); return puo ? `<button data-x="v ${i}" aria-pressed="${voto === i}"${st.voti && st.mio.io === i ? ' disabled' : ''}>${t}</button>` : `<div>${t}</div>`; }).join('')}</div>`,
    st.voti ? contano(st, g.mancano(st), 'Ci siete tutti') : legge ? '<p class="tocca io">Tocca la migliore</p>' : `<p class="tocca">Sceglie ${lettore}</p>`, alto];
  }
  const { w, chi, o, voti } = st.e, altre = st.l.flatMap((l, i) => w.includes(i) ? [] : [`<li><span>${l.map(T.esc).join(' + ')}</span> <small>${nome(st, o[i])}${voti && voti[i] ? ` · ${voti[i]}` : ''}</small></li>`]);
  return [`${testa}${w.length ? w.map((i, q) => carta(st.d, st.l[i], `<small>${nome(st, chi[q])} +1</small>`)).join('') : '<div class="who corto"><p class="n">Nessun punto</p></div>'}${T.punteggi(st, st.punti, chi[0])}${altre.length ? `<ul class="fr-altre">${altre.join('')}</ul>` : ''}`,
    capo || legge ? `<button class="btn big" id="ok" data-x="ok">${chi.length ? `Avanti: legge ${nome(st, chi[0])}` : 'Avanti'}</button>` : `<p class="tocca">Va avanti ${lettore}</p>`, alto];
};
// per le prove
T.data.frasacceProva = { piena, buchi };
T.scena.gioco(g);
}
