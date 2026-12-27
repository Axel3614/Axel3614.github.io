{
// I tabelloni con le pedine (0.46.0), a scena, tutto scoperto: Non t'arrabbiare e Dama cinese. Regole da it e en.wikipedia.org
// (Non t'arrabbiare, Mensch ärgere Dich nicht, Dama cinese, Chinese checkers); docs/giochi.md
const { vinta, finita } = T.tavolo, COL = ['lemon', 'sky', 'pink', 'mint', 'orange', 'lilac', 'sand', 'coral'];
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const chi = (st, k) => `*${st.nomi[k]}*`, n2 = x => +x.toFixed(2);
// in cima: a chi tocca, col suo colore. Col telefono solo c'è il nome: tutti guardano lo stesso tabellone
const cima = (st, j, nota) => T.tavolo.turno(T.tua(st, j) && !st.finita, `<i class="pd-c" style="--c:var(--${COL[st.tocca]})"></i>${j !== null && T.tua(st, j) ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}`}`, nota);
const prossimo = st => { let k = st.tocca; do k = (k + 1) % st.nomi.length; while ((st.via || []).includes(k) && k !== st.tocca); return k; };

// ---- Non t'arrabbiare. Un braccio a testa (almeno 4): 10 caselle per braccio, e 4 d'arrivo in mezzo a ognuno.
// st.ped[k][i]: -1 in casa, 0…L-1 i passi dalla propria partenza, L…L+3 l'arrivo
const bracci = n => Math.max(4, n), giro = st => 10 * bracci(st.nomi.length), braccio = (st, k) => st.nomi.length === 2 ? k * 2 : k;
const casella = (st, k, p) => (braccio(st, k) * 10 + p) % giro(st);
const chiSta = (st, c) => { for (const [k, l] of st.ped.entries()) for (const [i, p] of l.entries()) if (p >= 0 && p < giro(st) && casella(st, k, p) === c) return [k, i, p]; return null; };
const na = {
  id: 'nonarrabbiare', aiuti: 'Brillano le pedine che puoi muovere', min: 2, max: 8, name: 'Non t\'arrabbiare', color: 'coral', meta: 'Da 2 a 8 · mangia gli altri e porta tutti a casa',
  icon: T.icon('<circle cx="50" cy="26" r="17"/><path d="M50 40c-13 0-17 10-20 24-2 9-6 13-10 18v8h60v-8c-4-5-8-9-10-18-3-14-7-24-20-24z"/><circle cx="16" cy="24" r="8" opacity=".5"/><circle cx="84" cy="24" r="8" opacity=".5"/>'),
  rules: '<ol><li>Per far uscire una pedina serve un <b>6</b>. Se non ne hai in giro, hai <b>tre tentativi</b>.</li><li>Col <b>6</b> tiri ancora.</li><li>Arrivi su una pedina di un altro? La <b>mangi</b>: torna a casa sua.</li><li>Fai tutto il giro ed entra nelle tue caselle colorate, col <b>numero giusto</b>. Lì non si salta.</li><li>Vince chi porta dentro <b>tutte</b> le pedine per primo.</li></ol><p>Chi sta sulla sua casella di partenza non si può mangiare.</p>',
  cosa: 'vedono il tabellone sul loro'
};
na.righe = c => T.segAuto('Quante pedine a testa?', 'ped', [[2, '2'], [3, '3'], [4, '4']], c.ped);
na.auto = { ped: [[0, 4], [4, 3], [6, 2]] };
na.leggi = () => ({ ped: +T.segv('ped'), tel: T.on('tel') });
na.inizia = (cfg, nomi, prima) => ({ cfg, nomi, ped: nomi.map(() => Array(cfg.ped).fill(-1)), tocca: T.rnd(nomi.length), fase: 'tira', dadi: [], ultima: null, log: 'Per uscire serve un *6*', vinte: prima ? prima.vinte : nomi.map(() => 0) });
// quali pedine si possono muovere col numero d: chi può uscire esce, e la partenza si libera appena si può
const possibili = (st, k, d) => {
  const L = giro(st), l = st.ped[k], casa = l.indexOf(-1), mie = p => l.includes(p);
  if (d === 6 && casa >= 0 && !mie(0)) return [casa];
  const ok = i => {
    const p = l[i], a = p + d;
    if (p < 0 || a > L + 3 || mie(a)) return false;
    if (a >= L) return !l.some(q => q >= L && q > p && q < a);
    const x = chiSta(st, casella(st, k, a)); return !x || x[2] !== 0;   // sulla propria partenza non si mangia
  };
  const v = l.map((_, i) => i).filter(ok), fuori = l.indexOf(0);
  return casa >= 0 && fuori >= 0 && v.includes(fuori) ? [fuori] : v;
};
const muovi = (st, i) => {
  const k = st.tocca, l = st.ped[k], d = st.dadi[st.dadi.length - 1], da = l[i], a = da < 0 ? 0 : da + d, L = giro(st), x = a < L && chiSta(st, casella(st, k, a));
  st.log = `${chi(st, k)} fa *${st.dadi.join(', ')}*`; st.suono = 'tic';
  if (x) { st.ped[x[0]][x[1]] = -1; st.log += ` e mangia ${chi(st, x[0])}!`; st.suono = 'boom'; } else if (da < 0) { st.log += ': esce!'; st.suono = 'si'; } else if (a >= L && da < L) { st.log += ': è arrivata!'; st.suono = 'si'; }
  l[i] = a; st.ultima = [k, i];
  if (l.every(p => p >= L)) return finita(st, [k]);
  return passo(st, d);
};
const passo = (st, d) => { st.fase = 'tira'; if (d !== 6) st.tocca = prossimo(st); else st.log += '. Tira ancora!'; return true; };
na.scelte = st => st.fase === 'muovi' ? possibili(st, st.tocca, st.dadi[st.dadi.length - 1]).map(i => 'm ' + i) : st.fase === 'tira' ? ['tira'] : [];
na.mossa = (st, j, x) => {
  if (st.fase === 'fine') return;
  const salta = x === 'salta'; if (salta) { st.fase = 'tira'; st.log = `${chi(st, st.tocca)} salta`; st.tocca = prossimo(st); return true; }
  if (!T.tua(st, j) || !na.scelte(st).includes(x)) return;
  const k = st.tocca, L = giro(st);
  if (x !== 'tira') return muovi(st, +x.slice(2));
  // nessuna in giro: fino a tre tentativi, tutti insieme
  const quanti = st.ped[k].some(p => p >= 0 && p < L) ? 1 : 3; let l; st.dadi = [];
  do { st.dadi.push(1 + T.rnd(6)); l = possibili(st, k, st.dadi[st.dadi.length - 1]); } while (!l.length && st.dadi.length < quanti);
  st.suono = 'tic';
  if (!l.length) { st.log = `${chi(st, k)} fa *${st.dadi.join(', ')}*: ${quanti > 1 ? 'niente 6' : 'non può muovere'}`; return passo(st, st.dadi[st.dadi.length - 1]); }
  if (l.length === 1) return muovi(st, l[0]);
  st.log = `${chi(st, k)} fa *${st.dadi.join(', ')}*. Quale pedina?`; st.fase = 'muovi';
  return true;
};
// il disegno: i bracci a raggiera; con 4 è la croce di sempre
const croce = (st, mia) => {
  const K = bracci(st.nomi.length), L = giro(st), d0 = 1 / Math.tan(Math.PI / K), R = d0 + (K === 4 ? 4.62 : 5.08);   // da 5 bracci le case sporgono di più
  const pos = (a, dist, off) => { const t = 2 * Math.PI * a / K - Math.PI / 2, c = Math.cos(t), s = Math.sin(t); return [n2(c * dist - s * off), n2(s * dist + c * off)]; };
  const pista = c => { const a = Math.floor(c / 10), q = c % 10; return q < 5 ? pos(a, d0 + 4 - q, 1) : q < 9 ? pos(a + 1, d0 + q - 4, -1) : pos(a + 1, d0 + 4, 0); };
  const arrivo = (a, i) => pos(a, d0 + 3 - i, 0), casa = (a, i) => { const [x, y] = pos(a + .5, K === 4 ? d0 + 3.9 : d0 + 4.1, 0), g = K > 6 ? .44 : .52; return [n2(x + (i % 2 ? g : -g)), n2(y + (i > 1 ? g : -g))]; };
  const suo = Array(K).fill(null); st.nomi.forEach((_, k) => { suo[braccio(st, k)] = k; });
  const c = k => `var(--${COL[k]})`, tondo = ([x, y], r, cl, st2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cl}"${st2 ? ` style="${st2}"` : ''}/>`;
  const via = st.fase === 'muovi' ? possibili(st, st.tocca, st.dadi[st.dadi.length - 1]) : [];
  let s = ''; for (let q = 0; q < L; q++) { const k = q % 10 ? null : suo[q / 10]; s += tondo(pista(q), .43, 'pd-b', k === null ? '' : `fill:${c(k)}`); }
  suo.forEach((k, a) => { if (k === null) return; for (let i = 0; i < 4; i++) if (i >= 4 - st.cfg.ped || st.cfg.ped === 4) s += tondo(arrivo(a, i), .4, 'pd-b', `fill:color-mix(in srgb,${c(k)} 62%,#2a0f14)`); for (let i = 0; i < st.cfg.ped; i++) s += tondo(casa(a, i), K > 6 ? .36 : .42, 'pd-b', `fill:color-mix(in srgb,${c(k)} 38%,#2a0f14)`); });
  const pedina = (k, i) => { const p = st.ped[k][i], [x, y] = p < 0 ? casa(braccio(st, k), i) : p < L ? pista(casella(st, k, p)) : arrivo(braccio(st, k), p - L), si = k === st.tocca && via.includes(i), ora = st.ultima && st.ultima[0] === k && st.ultima[1] === i; return `<g class="pd-p${si ? ' si' : ''}${ora ? ' ora' : ''}" style="--c:${c(k)}"${si ? ` data-x="m ${i}" role="button" tabindex="0" aria-label="Muovi questa pedina"` : mia && st.fase === 'muovi' && k === st.tocca ? ` data-no="${p >= 0 ? 'Con questo numero <b>non può muoversi</b>' : st.dadi[st.dadi.length - 1] === 6 ? 'La tua partenza è <b>occupata</b>' : 'Per uscire serve un <b>6</b>'}"` : ''}>${si ? `<circle cx="${x}" cy="${y}" r=".78" class="pd-t"/>` : ''}<circle cx="${x}" cy="${y}" r=".33"/><circle cx="${n2(x - .09)}" cy="${n2(y - .1)}" r=".1" class="pd-l"/></g>`; };
  return `<svg class="pd-tav" viewBox="${-R} ${-R} ${2 * R} ${2 * R}" role="img" aria-label="Il tabellone">${s}${st.ped.map((l, k) => l.map((_, i) => pedina(k, i)).join('')).join('')}</svg>`;
};
na.scena = (st, j, capo) => {
  const L = giro(st), dentro = k => st.ped[k].filter(p => p >= L).length;
  if (st.fase === 'fine') return vinta(st, croce(st), capo);
  const mia = T.tua(st, j), gente = `<ul class="res pd-gente${st.nomi.length > 3 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${k === st.tocca ? 'y' : ''}"><i class="pd-c" style="--c:var(--${COL[k]})"></i><span>${T.esc(x)}</span> <b>${dentro(k)}${st.nomi.length > 3 ? '' : '/' + st.cfg.ped}</b></li>`).join('')}</ul>`;
  return [`${cima(st, j)}${gente}${croce(st, mia)}<div class="pd-dadi">${st.dadi.map(d => `<i>${T.dado(d)}</i>`).join('')}<p class="cm-log">${T.detto(st.log)}</p></div>`,
    !mia ? T.toccaRiga(st) : st.fase === 'tira' ? '<button class="btn big" id="tira" data-x="tira">Tira il dado</button>' : `<p class="tocca">${T.opz.aiuti ? 'Tocca una pedina che brilla' : 'Quale pedina muovi?'}</p>`, alto];
};
na.prova = { cfg: [{ ped: -1 }, { ped: 2 }], conta: st => st.ped.flat().length + (st.ped.some(l => new Set(l.filter(p => p >= 0)).size < l.filter(p => p >= 0).length) ? 100 : 0) };
T.scena.gioco(na);

// ---- Dama cinese: la stella a sei punte, 121 buchi. Un buco è [x, z] (la terza, y, è -x-z); il suo numero è il posto in B
const B = []; for (let z = -8; z <= 8; z++) for (let x = -8; x <= 8; x++) { const y = -x - z; if (Math.max(x, y, z) <= 4 || Math.min(x, y, z) >= -4) B.push([x, z]); }
const dove = Object.fromEntries(B.map(([x, z], i) => [x + ',' + z, i])), VERSI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
// le sei punte in senso orario dall'alto: quella di fronte è tre più in là
const PUNTE = [([, z]) => -z, ([x]) => x, ([x, z]) => x + z, ([, z]) => z, ([x]) => -x, ([x, z]) => -x - z].map(f => B.map((b, i) => [i, f(b)]).filter(b => b[1] > 4).sort((a, b) => b[1] - a[1]).map(b => b[0]));
const POSTI = { 2: [3, 0], 3: [0, 2, 4], 4: [1, 2, 4, 5], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
const vicini = B.map(([x, z]) => VERSI.map(([a, b]) => [dove[`${x + a},${z + b}`], dove[`${x + 2 * a},${z + 2 * b}`]]));
const dc = {
  id: 'damacinese', aiuti: 'Si accendono i posti dove può andare la pedina che tocchi', min: 2, max: 6, name: 'Dama cinese', color: 'mint', meta: 'Da 2 a 6 · salta sopra tutti e arriva di fronte',
  icon: T.icon('<path d="M50 4 63 28h27L77 51l13 23H63L50 98 37 74H10l13-23-13-23h27z"/><g fill="var(--c)"><circle cx="50" cy="28" r="6"/><circle cx="50" cy="51" r="6"/><circle cx="31" cy="40" r="6"/><circle cx="69" cy="40" r="6"/><circle cx="31" cy="62" r="6"/><circle cx="69" cy="62" r="6"/></g>'),
  rules: '<ol><li>Porta le tue <b>10 pedine</b> nella punta <b>di fronte</b>.</li><li>Al tuo turno ne muovi una: di <b>un passo</b>, oppure <b>saltando</b> sopra a una pedina vicina, tua o di un altro.</li><li>Dopo un salto puoi saltare <b>ancora</b>, quante volte vuoi.</li><li>Non si mangia nessuno. Vince chi riempie la sua punta per <b>primo</b>.</li></ol><p>Tocca una pedina, e poi <b>dove va</b>.</p>',
  cosa: 'vedono il tabellone sul loro'
};
dc.righe = () => ''; dc.leggi = () => ({ tel: T.on('tel') });
dc.inizia = (cfg, nomi, prima) => {
  const p = POSTI[nomi.length], buchi = Array(B.length).fill(-1); p.forEach((a, k) => PUNTE[a].forEach(c => { buchi[c] = k; }));
  return { cfg, nomi, punte: p, buchi, tocca: T.rnd(nomi.length), fase: 'muovi', giro: 0, strada: null, log: 'Tocca una pedina, poi dove va', vinte: prima ? prima.vinte : nomi.map(() => 0) };
};
// dove può arrivare la pedina in c: { arrivo: la strada }. Un passo, o quanti salti si vuole
const mete = (b, c) => {
  const s = {}, giri = [[c]];
  vicini[c].forEach(([a]) => { if (a !== undefined && b[a] < 0) s[a] = [c, a]; });
  while (giri.length) { const l = giri.pop(); vicini[l[l.length - 1]].forEach(([a, d]) => { if (d !== undefined && d !== c && b[a] >= 0 && a !== c && b[d] < 0 && (!s[d] || s[d].length === 2 && s[d].salti === undefined && !l.includes(d))) { s[d] = [...l, d]; s[d].salti = true; giri.push(s[d]); } }); }
  return s;
};
dc.scelte = st => { if (st.fase !== 'muovi') return []; const l = st.buchi.flatMap((k, c) => k === st.tocca ? Object.keys(mete(st.buchi, c)).map(a => `m ${c} ${a}`) : []); return l.length ? l : ['passo']; };
dc.mossa = (st, j, x) => {
  if (st.fase === 'fine') return;
  const k = st.tocca, avanti = () => { const q = prossimo(st); if (q <= k) st.giro++; st.tocca = q; return true; };
  if (x === 'salta' || x === 'passo') { if (x === 'passo' && (!T.tua(st, j) || dc.scelte(st)[0] !== 'passo')) return; st.log = `${chi(st, k)} salta il turno`; st.strada = null; return avanti(); }
  const [, da, a] = /^m (\d+) (\d+)$/.exec(x) || [];
  if (!T.tua(st, j) || st.buchi[da] !== k) return;
  const s = mete(st.buchi, +da)[a]; if (!s) return;
  st.buchi[a] = k; st.buchi[da] = -1; st.strada = [...s]; st.suono = 'tic';
  const salti = s.salti ? s.length - 1 : 0; st.log = `${chi(st, k)} ${salti > 1 ? `fa *${salti} salti*!` : salti ? 'fa un salto' : 'fa un passo'}`;
  // la punta di fronte è piena delle mie. Dopo 40 giri valgono anche le pedine di chi non è mai uscito da casa sua: se no si resta bloccati
  const p = PUNTE[(st.punte[k] + 3) % 6], fermo = st.punte.indexOf((st.punte[k] + 3) % 6);
  if (p.some(c => st.buchi[c] === k) && p.every(c => st.buchi[c] === k || st.giro >= 40 && fermo >= 0 && st.buchi[c] === fermo)) return finita(st, [k]);
  return avanti();
};
const xy = c => [n2(B[c][0] + B[c][1] / 2), n2(B[c][1] * .866)];
const stella = (st, mia) => {
  const c = k => `var(--${COL[k]})`, punta = {}; st.punte.forEach((a, k) => PUNTE[a].forEach(q => { punta[q] = k; }));
  return `<svg class="pd-tav pd-stella" viewBox="-6.6 -7.6 13.2 15.2" role="img" aria-label="Il tabellone a stella">${B.map((_, q) => { const [x, y] = xy(q); return `<circle cx="${x}" cy="${y}" r=".4" class="pd-b" data-b="${q}"${punta[q] === undefined ? '' : ` style="fill:color-mix(in srgb,${c(punta[q])} 42%,#2a0f14)"`}/>`; }).join('')}${st.strada ? `<polyline class="pd-s" points="${st.strada.map(q => xy(q).join()).join(' ')}"/>` : ''}${st.buchi.map((k, q) => { if (k < 0) return ''; const [x, y] = xy(q); return `<g class="pd-p${mia && k === st.tocca ? ' mia' : ''}${st.strada && st.strada[st.strada.length - 1] === q ? ' ora' : ''}" style="--c:${c(k)}" data-q="${q}"><circle cx="${x}" cy="${y}" r=".4"/><circle cx="${n2(x - .1)}" cy="${n2(y - .12)}" r=".11" class="pd-l"/></g>`; }).join('')}</svg>`;
};
dc.scena = (st, j, capo) => {
  const mia = T.tua(st, j) && st.fase === 'muovi';
  if (st.fase === 'fine') return vinta(st, stella(st), capo);
  const gente = `<ul class="res pd-gente${st.nomi.length > 3 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${k === st.tocca ? 'y' : ''}"><i class="pd-c" style="--c:var(--${COL[k]})"></i><span>${T.esc(x)}</span> <b>${PUNTE[(st.punte[k] + 3) % 6].filter(c => st.buchi[c] === k).length}${st.nomi.length > 3 ? '' : '/10'}</b></li>`).join('')}</ul>`, ferma = mia && dc.scelte(st)[0] === 'passo';
  return [`${cima(st, j)}${gente}${stella(st, mia)}<p class="cm-log">${T.detto(st.log)}</p>`, !mia ? T.toccaRiga(st) : ferma ? '<button class="btn big" id="passo" data-x="passo">Non puoi muovere: passo</button>' : '<p class="tocca" id="cosa">Tocca una tua pedina</p>', (el, t) => {
    alto(el); if (!mia || ferma) return;
    const svg = el.querySelector('.pd-stella'), cosa = el.querySelector('#cosa'); let su = null, m = {};
    svg.addEventListener('click', e => {
      const p = e.target.closest('[data-q]'), b = e.target.closest('[data-b]'); if (cosa.dataset.fermo) return;   // mandata, si aspetta (scena.js lo toglie)
      if (p && st.buchi[+p.dataset.q] === st.tocca) {
        su = +p.dataset.q === su ? null : +p.dataset.q; m = su === null ? {} : mete(st.buchi, su); T.tone(520, .05);
        svg.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('sel', +x.dataset.q === su)); svg.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('si', !!m[x.dataset.b]));
        cosa.textContent = su === null ? 'Tocca una tua pedina' : Object.keys(m).length ? 'Ora tocca dove va' : 'Questa non può muoversi';
      } else if (b && m[b.dataset.b]) { cosa.dataset.fermo = 1; t(`m ${su} ${b.dataset.b}`); } else if (su !== null && (b || p)) T.vieta('Lì <b>non ci arriva</b>');
    });
  }];
};
// per le prove: quasi sempre verso la punta di fronte, se no a caso non si finisce mai
const lontano = (c, a) => { const [x, z] = B[c], [p, q] = B[PUNTE[a][0]], dx = x - p, dz = z - q; return Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx + dz)); };
dc.prova = { conta: st => st.buchi.filter(k => k >= 0).length, sceglie: (st, l) => { if (Math.random() < .25 || l[0] === 'passo') return T.pick(l); const a = (st.punte[st.tocca] + 3) % 6, v = x => { const [, d, q] = x.split(' '); return (lontano(+d, a) - lontano(+q, a)) + lontano(+d, a) * .06 + Math.random() * .3; }; return l.reduce((b, x) => v(x) > v(b) ? x : b); } };
T.scena.gioco(dc);
}
