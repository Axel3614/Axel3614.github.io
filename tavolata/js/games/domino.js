{
// Domino (0.46.0), a scena: da 2 a 6 col doppio sei (28 tessere), in 7 e 8 col doppio nove (55). In 4, se volete, a coppie.
// Regole da it.wikipedia.org/wiki/Domino; docs/giochi.md. Una tessera è 'a-b' con a <= b; in st.linea è [a, b] già girata
const { passa, vinta, finita, tocca: cima } = T.tavolo;
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const PUNTI = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
const COLP = ['', '#d7261e', '#2f74d0', '#1f8f4d', '#b96c00', '#7a2fd0', '#2a1216', '#c2255c', '#0b7f86', '#5b4636'];
// una metà: i pallini su una griglia 3×3 che comincia in x, y. Sdraiata, i pallini girano con lei
const meta = (v, x, y, giu) => PUNTI[v].map(p => { const c = p % 3, r = Math.floor(p / 3), [i, j] = giu ? [c, r] : [r, 2 - c]; return `<circle cx="${x + 11 + i * 14}" cy="${y + 11 + j * 14}" r="5.6" fill="${COLP[v]}"/>`; }).join('');
const faccia = (a, b, piedi) => `<svg viewBox="0 0 ${piedi ? '50 100' : '100 50'}" aria-hidden="true"><rect x="1.5" y="1.5" width="${piedi ? 47 : 97}" height="${piedi ? 97 : 47}" rx="9" fill="#fff8ef" stroke="#2a1216" stroke-width="3"/>${piedi ? '<path d="M8 50h34" stroke="#2a1216" stroke-width="3"/>' : '<path d="M50 8v34" stroke="#2a1216" stroke-width="3"/>'}${meta(a, 0, 0, piedi)}${piedi ? meta(b, 0, 50, true) : meta(b, 50, 0, false)}</svg>`;
const due = t => t.split('-').map(Number), somma = m => m.reduce((s, t) => s + due(t)[0] + due(t)[1], 0), detta = t => { const [a, b] = due(t); return a === b ? `doppio ${a}` : `${a} e ${b}`; };
const chi = (st, k) => `*${st.nomi[k]}*`, lato = (st, k) => st.coppie ? k % 2 : k;

const g = {
  id: 'domino', aiuti: 'Le tessere che vanno brillano', min: 2, max: 8, squadre: 4, name: 'Domino', color: 'sky', meta: 'Da 2 a 8 · attacca i numeri uguali, finisci per primo',
  icon: T.icon('<path d="M12 28h34v44H12a7 7 0 0 1-7-7V35a7 7 0 0 1 7-7zm42 0h34a7 7 0 0 1 7 7v30a7 7 0 0 1-7 7H54z"/><g fill="var(--c)"><circle cx="17" cy="40" r="5"/><circle cx="26" cy="50" r="5"/><circle cx="35" cy="60" r="5"/><circle cx="64" cy="40" r="5"/><circle cx="84" cy="40" r="5"/><circle cx="64" cy="60" r="5"/><circle cx="84" cy="60" r="5"/><circle cx="74" cy="50" r="5"/></g>'),
  rules: '<ol><li>Attacca una tessera a un <b>capo</b> della fila: i due numeri vicini devono essere <b>uguali</b>.</li><li>Non puoi? <b>Peschi</b> finché ne trovi una buona. Se non ce ne sono più, passi.</li><li>Chi finisce le tessere vince la mano e prende i <b>punti rimasti in mano agli altri</b>.</li><li>Nessuno può più giocare? Vince chi ha <b>meno punti</b> in mano.</li></ol><p>Comincia chi ha il doppio più alto: lo mette giù l\'app.</p>',
  cosa: 'tengono le tessere sul loro'
};
g.righe = c => `${T.segAuto('A quanto si arriva?', 'punti', [[50, '50'], [100, '100'], [200, '200']], c.punti)}<label class="row" for="coppie"><span>In 4 a coppie<small>Il 1° col 3°, il 2° col 4°</small></span>${T.sw('coppie', c.coppie !== false)}</label>`;
g.auto = { punti: [[0, 100], [5, 200]] };
g.leggi = () => ({ punti: +T.segv('punti'), coppie: T.on('coppie'), tel: T.on('tel') });
const tocca = (st, k) => { st.tocca = k; st.fase = st.cfg.tel ? 'gioca' : 'copri'; return true; };
// dove può andare una tessera: s a sinistra, d a destra (se i due capi sono uguali è lo stesso: solo a destra)
const modi = (st, t) => { const [a, b] = due(t), [s, d] = st.capi; return [...a === d || b === d ? ['d'] : [], ...s !== d && (a === s || b === s) ? ['s'] : []]; };
const metti = (st, t, f) => {
  const [a, b] = due(t);
  if (f === 's') { const [, d] = st.capi, o = b === st.capi[0] ? [a, b] : [b, a]; st.linea.unshift(o); st.capi = [o[0], d]; } else { const o = !st.linea.length || a === st.capi[1] ? [a, b] : [b, a]; st.linea.push(o); st.capi = [st.linea.length > 1 ? st.capi[0] : o[0], o[1]]; }
  st.nuova = f === 's' ? 0 : st.linea.length - 1;
};
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.pozzo = st.segreto.pozzo.length; };
const ordina = m => m.sort((x, y) => { const [a, b] = due(x), [c, d] = due(y); return a - c || b - d; });
const puo = (st, k) => st.segreto.mani[k].some(t => modi(st, t).length);
// tocca al prossimo che può giocare o pescare; se non può nessuno la mano è bloccata
const avanti = st => {
  const n = st.nomi.length, l = []; conta(st);
  for (let q = 1; q <= n; q++) { const k = (st.tocca + q) % n; if (puo(st, k) || st.pozzo) { if (l.length) st.log += `. ${T.elenco(l.map(x => chi(st, x)))} ${l.length > 1 ? 'passano' : 'passa'}`; return tocca(st, k); } l.push(k); }
  return chiudi(st, null);
};
const chiudi = (st, k) => {
  const v = st.segreto.mani.map(somma), blocco = k === null, L = st.coppie ? 2 : st.nomi.length, per = Array(L).fill(0); v.forEach((x, q) => { per[lato(st, q)] += x; });
  let q = k === null ? null : lato(st, k);
  if (blocco) { const min = Math.min(...per), l = per.flatMap((x, i) => x === min ? [i] : []); q = l.length > 1 ? null : l[0]; }
  // chi finisce prende i punti in mano agli altri (non quelli del compagno); bloccati: quelli degli altri meno i propri
  const tot = per.reduce((s, x, i) => s + (i === q ? 0 : x), 0), presi = q === null ? 0 : Math.max(0, blocco ? tot - per[q] : tot);
  st.esito = { q, k, blocco, presi, mani: st.segreto.mani.map(m => [...m]), v }; st.suono = 'si'; st.tocca = undefined;
  if (q !== null) st.tot[q] += presi;
  if (Math.max(...st.tot) >= st.cfg.punti) return finita(st, st.nomi.flatMap((_, i) => lato(st, i) === q ? [i] : []));
  st.fase = 'conta';
  return true;
};
const dai = st => {
  const n = st.nomi.length, max = n > 6 ? 9 : 6, ts = []; for (let a = 0; a <= max; a++) for (let b = a; b <= max; b++) ts.push(`${a}-${b}`);
  const m = T.shuffle(ts);
  st.segreto = { mani: st.nomi.map(() => ordina(m.splice(0, [0, 0, 7, 6, 7, 5, 4, 6, 6][n]))), pozzo: m };
  Object.assign(st, { linea: [], capi: [], esito: null, mano: st.mano + 1 });
  // il doppio più alto, o la tessera che vale di più: è già giù
  const tutte = st.segreto.mani.flatMap((l, k) => l.map(t => [t, k])), vale = ([t]) => { const [a, b] = due(t); return a === b ? 100 + a : a + b; }, [t, k] = tutte.reduce((a, b) => vale(b) > vale(a) ? b : a);
  st.segreto.mani[k].splice(st.segreto.mani[k].indexOf(t), 1); metti(st, t, 'd'); st.tocca = k; st.log = `${chi(st, k)} comincia con *${detta(t)}*`;
  avanti(st);
  return st;
};
g.inizia = (cfg, nomi, prima) => { const coppie = nomi.length === 4 && cfg.coppie !== false; return dai({ cfg, nomi, coppie, mano: 0, tot: Array(coppie ? 2 : nomi.length).fill(0), vinte: prima ? prima.vinte : nomi.map(() => 0) }); };
g.scelte = (st, k = st.tocca) => { if (k === undefined) return []; const l = st.segreto.mani[k].flatMap(t => modi(st, t).map(f => `g ${t} ${f}`)); return l.length ? l : ['pesca']; };
g.privato = (st, j) => st.segreto.mani[j === null ? st.tocca : j] || [];
g.mossa = (st, j, x, capo) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? !!dai(st) : undefined;
  const salta = x === 'salta'; if (salta) x = T.pick(g.scelte(st)); else if (!T.tua(st, j)) return;
  if (st.fase === 'copri' && !salta) { if (x !== 'vedi' || j !== null) return; st.fase = 'gioca'; return true; }
  const k = st.tocca, m = S.mani[k];
  if (!g.scelte(st).includes(x)) return;
  if (x === 'pesca') {
    let q = 0; while (S.pozzo.length && !puo(st, k)) { m.push(S.pozzo.pop()); q++; }
    ordina(m); conta(st); st.suono = 'tic'; st.log = `${chi(st, k)} pesca *${q}* ${q > 1 ? 'tessere' : 'tessera'}`;
    if (puo(st, k)) { st.fase = 'gioca'; return true; }
    st.log += ' e passa'; return avanti(st);
  }
  const [, t, f] = x.split(' ');
  m.splice(m.indexOf(t), 1); metti(st, t, f); st.suono = 'tic'; st.log = `${chi(st, k)} mette *${detta(t)}*`; conta(st);
  return m.length ? avanti(st) : chiudi(st, k);
};
// la fila gira come un serpente: una riga va a destra, quella dopo torna indietro. Un doppio sta in piedi e occupa la metà
const fila = st => {
  const fitta = st.linea.length > 20, max = fitta ? 18 : 13, righe = [[]]; let u = 0;
  st.linea.forEach((t, i) => { const w = t[0] === t[1] ? 1 : 2; if (u + w > max) { righe.push([]); u = 0; } righe[righe.length - 1].push([t, i]); u += w; });
  return `<div class="dm-fila${fitta ? ' fitta' : ''}" role="img" aria-label="La fila: ${st.linea.map(t => t.join('-')).join(', ')}">${righe.map((r, q) => `<div>${(q % 2 ? [...r].reverse() : r).map(([[a, b], i]) => { const p = a === b, capo = i === 0 || i === st.linea.length - 1; return `<i class="${p ? 'p' : ''}${i === st.nuova ? ' nuova' : ''}${capo ? ' capo' : ''}">${q % 2 ? faccia(b, a, p) : faccia(a, b, p)}</i>`; }).join('')}</div>`).join('')}</div>`;
};
const squadra = (st, q) => st.coppie ? `${T.esc(st.nomi[q])} e ${T.esc(st.nomi[q + 2])}` : T.esc(st.nomi[q]);
g.scena = (st, j, capo) => {
  const conti = () => { const e = st.esito, L = st.tot.map((_, q) => q); return `<p class="cm-log">${e.k !== null && !st.coppie ? `<b>${T.esc(st.nomi[e.k])}</b> ha finito le tessere e prende <b>${e.presi}</b> punti!` : `${e.k !== null ? `<b>${T.esc(st.nomi[e.k])}</b> ha finito le tessere!` : '<b>Bloccati!</b> Nessuno può più giocare.'} ${e.q === null ? 'Pari: nessun punto' : `${squadra(st, e.q)} ${st.coppie ? 'prendono' : 'prende'} <b>${e.presi}</b> punti`}`}</p>
    ${T.tavolo.conti(L.map(q => [squadra(st, q), e.q === q ? '+' + e.presi : '0', st.tot[q]]))}`; };
  if (st.fase === 'fine') return vinta(st, conti(), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano} · si arriva a ${st.cfg.punti}</p>${conti()}<ul class="dm-resti">${st.nomi.map((x, k) => st.esito.mani[k].length ? `<li><b>${T.esc(x)}</b> <span>${st.esito.mani[k].map(t => `<i>${faccia(...due(t), true)}</i>`).join('')}</span> ${st.esito.v[k]}</li>` : '').join('')}</ul>`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const mia = st.fase === 'gioca' && T.tua(st, j), m = st.mio || [], pesco = mia && !m.some(t => modi(st, t).length);
  const testa = `${cima(st, j, `Da pescare ${st.pozzo}`)}${T.tavolo.gente(st, { cosa: 'tessere' })}${fila(st)}<p class="cm-log">${T.detto(st.log)}</p>`;
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st, 'Vedi le tue tessere'); return [testa + a, b, alto]; }
  return [`${testa}${T.tavolo.mano(m, { svg: t => faccia(...due(t), true), nome: detta, classe: 'dt', tua: mia && !pesco, puo: t => modi(st, t).length })}`,
    pesco ? '<button class="btn big" id="pesca" data-x="pesca">Non puoi: pesca</button>' : mia ? '<button class="btn big" id="ok" disabled>Tocca una tessera</button>' : T.toccaRiga(st), (el, t) => {
      alto(el); if (mia && !pesco) T.tavolo.modi(el, t, c => modi(st, c), (c, f) => `Vicino al ${st.capi[f === 's' ? 0 : 1]}`, 'Da che parte?');
    }];
};
g.prova = { cfg: [{}, { coppie: false }], conta: st => st.fase === 'conta' || st.finita ? 0 : st.linea.length + st.segreto.mani.flat().length + st.segreto.pozzo.length - (st.nomi.length > 6 ? 55 : 28) };
T.scena.gioco(g);
}
