{
// Backgammon (0.46.0), a scena, in due: 15 pedine a testa, due dadi, cubo del raddoppio. Regole da it.wikipedia.org/wiki/Regole_del_backgammon.
// st.ped[k][p]: quante pedine ha k sulla SUA punta p (1…24, 25 = mangiate, 0 = fuori). La punta p di uno è la 25-p dell'altro
const { vinta, finita } = T.tavolo, COL = ['lemon', 'sky'];
const chi = (st, k) => `*${st.nomi[k]}*`, d6 = () => 1 + T.rnd(6), somma = l => l.reduce((a, b) => a + b, 0);
const VINTE = ['', 'Vittoria semplice', 'Gammon: vale doppio', 'Backgammon: vale triplo'];

// ---- le mosse
// da dove si può muovere col numero d. Prima si rientra dalla barra; si esce solo con tutte in casa
const da = (io, lui, d) => {
  const libera = t => lui[25 - t] < 2;
  if (io[25]) return libera(25 - d) ? [25] : [];
  const casa = !io.some((n, p) => n && p > 6), l = [];
  for (let p = 24; p > 0; p--) { const t = p - d; if (io[p] && (t > 0 ? libera(t) : casa && (!t || !io.some((n, q) => n && q > p && q < 25)))) l.push(p); }
  return l;
};
const dopo = (io, lui, p, d) => { const a = [...io], b = [...lui], t = Math.max(0, p - d); a[p]--; a[t]++; const x = t > 0 && b[25 - t] === 1; if (x) { b[25 - t] = 0; b[25]++; } return [a, b, x]; };
const senza = (l, d) => { const r = [...l]; r.splice(r.indexOf(d), 1); return r; };
// quanti dadi si riescono a usare, al massimo
const usa = (io, lui, l) => {
  let max = 0;
  for (const d of new Set(l)) for (const p of da(io, lui, d)) { const [a, b] = dopo(io, lui, p, d), n = 1 + usa(a, b, senza(l, d)); if (n > max) max = n; if (max === l.length) return max; }
  return max;
};
// si devono usare tutti i dadi che si può; se se ne può usare uno solo, il più alto
const mosse = st => {
  const io = st.ped[st.tocca], lui = st.ped[1 - st.tocca], l = st.dadi, max = usa(io, lui, l), r = [];
  if (!max) return r;
  for (const d of new Set(l)) for (const p of da(io, lui, d)) { const [a, b] = dopo(io, lui, p, d); if (1 + usa(a, b, senza(l, d)) === max) r.push([p, d]); }
  if (max === 1 && l.length === 2 && l[0] !== l[1]) { const alto = r.filter(m => m[1] === Math.max(...l)); if (alto.length) return alto; }
  return r;
};

const g = {
  id: 'backgammon', aiuti: 'Brillano le pedine che puoi muovere, e dove possono andare', min: 2, max: 2, name: 'Backgammon', color: 'sand', meta: 'In 2 · corri a casa, e mangia chi resta da solo',
  icon: T.icon('<path d="M6 8h16l-8 46zm24 0h16l-8 46zm24 0h16l-8 46zm24 0h16l-8 46z" opacity=".5"/><circle cx="26" cy="80" r="14"/><circle cx="58" cy="80" r="14" opacity=".75"/><circle cx="84" cy="68" r="10"/>'),
  rules: '<ol><li>Tira <b>due dadi</b>: ogni numero è una mossa. Con due numeri uguali ne fai <b>quattro</b>.</li><li>Le tue pedine corrono verso la tua <b>casa</b>, l\'ultimo quarto. Non puoi fermarti dove l\'altro ne ha <b>due o più</b>.</li><li>Una pedina <b>sola</b> si può mangiare: riparte da capo, e finché non rientra non muovi altro.</li><li>Quando sono <b>tutte in casa</b> le porti fuori. Vince chi le toglie tutte per primo.</li></ol><p>L\'altro non ne ha tolta nessuna? È <b>gammon</b>, vale 2. Se ne ha ancora una mangiata o in casa tua, <b>backgammon</b>: vale 3.</p><p>Col <b>cubo</b>, prima di tirare puoi raddoppiare la posta: l\'altro accetta, o perde subito.</p>',
  cosa: 'vede il tabellone dalla sua parte'
};
g.righe = c => `<div class="blk"><span>A quanti punti?<small>Una partita vale 1, 2 o 3 punti</small></span>${T.seg('punti', [[1, 'Una sola'], [3, '3'], [5, '5'], [7, '7']], c.punti || 1)}</div><label class="row" for="cubo"><span>Cubo del raddoppio<small>Solo se si gioca a più punti</small></span>${T.sw('cubo', c.cubo)}</label>`;
g.leggi = () => ({ punti: +(T.segv('punti') || 1), cubo: T.on('cubo'), tel: T.on('tel') });
const nuova = st => {
  const p = () => { const l = Array(26).fill(0); l[24] = 2; l[13] = 5; l[8] = 3; l[6] = 5; return l; };
  let a, b; do { a = d6(); b = d6(); } while (a === b);
  // la partita dopo che uno arriva a un punto dalla fine si gioca senza cubo (regola di Crawford)
  st.crawford = !st.gia && st.tot.includes(st.cfg.punti - 1); if (st.crawford) st.gia = true;
  Object.assign(st, { ped: [p(), p()], tiro: [a, b], dadi: [a, b], prima: null, fatte: 0, cubo: { v: 1, di: null }, esito: null, ultima: null, partita: st.partita + 1, tocca: a > b ? 0 : 1, fase: 'muovi' });
  st.log = `${chi(st, 0)} fa *${a}*, ${chi(st, 1)} fa *${b}*: comincia ${chi(st, st.tocca)}`;
  return st;
};
g.inizia = (cfg, nomi, prima) => nuova({ cfg: { punti: 1, ...cfg }, nomi, tot: [0, 0], partita: 0, gia: cfg.punti < 2, vinte: prima ? prima.vinte : [0, 0] });
const conCubo = (st, k) => st.cfg.cubo && st.cfg.punti > 1 && !st.crawford && st.fase === 'tira' && (st.cubo.di === null || st.cubo.di === k);
g.scelte = st => st.fase === 'tira' ? ['tira', ...conCubo(st, st.tocca) ? ['raddoppio'] : []] : st.fase === 'offerta' ? ['accetto', 'lascio'] : st.fase === 'muovi' ? (l => l.length ? l.map(m => `m ${m.join(' ')}`) : ['fatto'])(mosse(st)) : [];
const chiudi = (st, k, tipo) => {
  const x = tipo * st.cubo.v; st.tot[k] += x; st.esito = { k, tipo, x }; st.suono = 'vince'; st.prima = null;
  if (st.tot[k] >= st.cfg.punti) return finita(st, [k]);
  st.fase = 'conta'; st.tocca = undefined;
  return true;
};
const passa = st => { st.tocca = 1 - st.tocca; st.fase = 'tira'; st.prima = null; st.fatte = 0; st.dadi = []; return true; };
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? !!nuova(st) : undefined;
  const k = st.tocca, lui = 1 - k;
  if (x === 'salta') return chiudi(st, lui, 1);   // se n'è andato: la partita è dell'altro
  if (!T.tua(st, j)) return;
  if (x === 'annulla') { if (st.fase !== 'muovi' || !st.prima) return; const p = JSON.parse(st.prima); Object.assign(st, { ped: p.ped, dadi: p.dadi, prima: null, fatte: 0, ultima: null, log: `${chi(st, k)} ricomincia la mossa` }); return true; }
  if (!g.scelte(st).includes(x)) return;
  if (x === 'raddoppio') { st.fase = 'offerta'; st.tocca = lui; st.suono = 'si'; st.log = `${chi(st, k)} raddoppia: si gioca per *${st.cubo.v * 2}*`; return true; }
  if (x === 'accetto') { st.cubo = { v: st.cubo.v * 2, di: k }; st.tocca = lui; st.fase = 'tira'; st.log = `${chi(st, k)} accetta: si gioca per *${st.cubo.v}*`; return true; }
  if (x === 'lascio') { st.log = `${chi(st, k)} lascia`; return chiudi(st, lui, 1); }
  if (x === 'fatto') return passa(st);
  if (x === 'tira') {
    const a = d6(), b = d6(); st.tiro = [a, b]; st.dadi = a === b ? [a, a, a, a] : [a, b]; st.fase = 'muovi'; st.fatte = 0; st.prima = null; st.ultima = null; st.suono = 'tic';
    st.log = `${chi(st, k)} fa *${a}* e *${b}*${a === b ? ': quattro mosse!' : ''}`;
    if (!mosse(st).length) { st.log += '. Non può muovere'; const t = st.tiro; passa(st); st.tiro = t; }
    return true;
  }
  const [, p, d] = x.split(' ').map(Number);
  if (!st.prima) st.prima = JSON.stringify({ ped: st.ped, dadi: st.dadi });
  const [a, b, preso] = dopo(st.ped[k], st.ped[lui], p, d); st.ped[k] = a; st.ped[lui] = b; st.dadi = senza(st.dadi, d); st.fatte++; st.ultima = [k, Math.max(0, p - d)];
  st.suono = preso ? 'boom' : 'tic'; st.log = preso ? `${chi(st, k)} mangia una pedina!` : p - d <= 0 ? `${chi(st, k)} ne porta fuori una` : st.log;
  // tutte fuori: conta com'è messo l'altro
  if (a[0] === 15) return chiudi(st, k, b[0] ? 1 : b[25] || b.some((n, q) => n && q > 18) ? 3 : 2);
  return true;
};

// ---- il tabellone, visto da chi guarda (io): la sua casa è in basso a destra
const LARGO = 14.1, ALTO = 12.2, colonna = p => p > 18 ? p - 12 : p > 12 ? p - 13 : p > 6 ? 12 - p : 13 - p;
const tavola = (st, io, via) => {
  const cx = p => colonna(p) + .5, giu = p => p < 13, lui = 1 - io, c = k => `var(--${COL[k]})`; let s = '';
  for (let p = 1; p < 25; p++) { const x = colonna(p); s += `<path d="M${x + .04} ${giu(p) ? ALTO : 0}h.92L${x + .5} ${giu(p) ? ALTO - 5 : 5}z" fill="${p % 2 ? '#c98a4b' : '#7c4a2a'}"/>`; }
  // una pila: fino a cinque si vedono tutte, poi c'è il numero
  const pila = (k, n, x, y0, verso, id) => Array.from({ length: Math.min(n, 5) }, (_, i) => { const y = y0 + verso * (.52 + i * .98), ultima = i === Math.min(n, 5) - 1; return `<g class="bg-p${ultima && st.ultima && st.ultima[0] === k && id === st.ultima[1] ? ' ora' : ''}" style="--c:${c(k)}"><circle cx="${x}" cy="${y}" r=".45"/><circle cx="${x}" cy="${y}" r=".27" class="bg-l"/>${ultima && n > 5 ? `<text x="${x}" y="${y + .22}">${n}</text>` : ''}</g>`; }).join('');
  for (const k of [lui, io]) st.ped[k].forEach((n, q) => { if (!n || !q) return; if (q === 25) s += pila(k, n, 6.5, ALTO / 2, k === io ? 1 : -1, 25); else { const p = k === io ? q : 25 - q; s += pila(k, n, cx(p), giu(p) ? ALTO : 0, giu(p) ? -1 : 1, q); } });
  // fuori: le stecche a destra
  const fuori = (k, sotto) => Array.from({ length: st.ped[k][0] }, (_, i) => `<rect x="13.18" y="${sotto ? ALTO - .36 - i * .36 : .06 + i * .36}" width=".84" height=".28" rx=".08" fill="${c(k)}"/>`).join('');
  s += fuori(io, true) + fuori(lui, false);
  if (via) for (let q = 0; q < 26; q++) { const z = q === 25 ? [6.02, st.tocca === io ? ALTO / 2 : 0, ALTO / 2] : q === 0 ? [13.1, st.tocca === io ? ALTO / 2 : 0, ALTO / 2] : (p => [colonna(p), giu(p) ? ALTO / 2 : 0, ALTO / 2])(st.tocca === io ? q : 25 - q); s += `<rect class="bg-z" data-z="${q}" x="${z[0]}" y="${z[1] + .05}" width=".98" height="${z[2] - .1}" rx=".25"/>`; }
  return `<svg class="bg-tav" viewBox="-.12 -.12 ${LARGO + .24} ${ALTO + .24}" role="img" aria-label="Il tabellone"><rect x="-.12" y="-.12" width="${LARGO + .24}" height="${ALTO + .24}" rx=".5" fill="#4a2616"/><rect width="6" height="${ALTO}" fill="#e9c891"/><rect x="7" width="6" height="${ALTO}" fill="#e9c891"/><rect x="13.1" width="1" height="${ALTO}" rx=".2" fill="#2f170c"/>${s}</svg>`;
};
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
g.scena = (st, j, capo) => {
  const io = j === null ? 0 : j, uno = st.cfg.punti > 1;
  const chip = k => `<li class="${k === st.tocca ? 'y' : ''}"><i class="pd-c" style="--c:var(--${COL[k]})"></i><span>${T.esc(st.nomi[k])}</span> <b>${uno ? st.tot[k] : `${st.ped[k][0]}/15`}</b></li>`, gente = `<ul class="res pd-gente">${chip(1 - io)}${chip(io)}</ul>`;
  const detto = () => `<p class="cm-log"><b>${VINTE[st.esito.tipo]}</b>${st.cubo.v > 1 ? `, col cubo a ${st.cubo.v}` : ''}${uno ? `: ${T.esc(st.nomi[st.esito.k])} prende <b>${st.esito.x}</b> ${st.esito.x > 1 ? 'punti' : 'punto'}` : ''}</p>${uno ? T.tavolo.conti([0, 1].map(k => [T.esc(st.nomi[k]), k === st.esito.k ? '+' + st.esito.x : 0, st.tot[k]])) : ''}`;
  if (st.fase === 'fine') return vinta(st, detto(), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Partita ${st.partita} · si arriva a ${st.cfg.punti}</p><div class="who corto"><p class="lead">Vince</p><p class="n">${T.esc(st.nomi[st.esito.k])}</p></div>${detto()}`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra partita</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const mia = T.tua(st, j), muovo = mia && st.fase === 'muovi', l = muovo ? mosse(st) : [];
  // i dadi: quelli già usati sono spenti
  const resta = [...st.dadi], due = st.fase === 'muovi' ? (st.tiro[0] === st.tiro[1] ? Array(4).fill(st.tiro[0]) : st.tiro).map(d => { const i = resta.indexOf(d); if (i >= 0) resta.splice(i, 1); return `<i class="${i < 0 ? 'usato' : ''}">${T.dado(d)}</i>`; }).join('') : '';
  const testa = T.tavolo.turno(mia, `<i class="pd-c" style="--c:var(--${COL[st.tocca]})"></i>${j !== null && mia ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}`}`, st.cubo.v > 1 || conCubo(st, st.tocca) ? `Cubo ${st.cubo.v}` : '');
  const giu = !mia ? T.toccaRiga(st) : st.fase === 'offerta' ? `<button class="btn big" data-x="accetto">Accetto: vale ${st.cubo.v * 2}</button><button class="btn alt" data-x="lascio">Lascio: perdo ${st.cubo.v > 1 ? st.cubo.v + ' punti' : '1 punto'}</button>`
    : st.fase === 'tira' ? `<button class="btn big" id="tira" data-x="tira">Tira i dadi</button>${conCubo(st, st.tocca) ? '<button class="btn alt" data-x="raddoppio">Raddoppia la posta</button>' : ''}`
      : `${l.length ? '<p class="tocca" id="cosa">Quale pedina muovi?</p>' : '<button class="btn big" id="fatto" data-x="fatto">Fatto</button>'}${st.prima ? '<button class="btn alt" data-x="annulla">Annulla</button>' : ''}`;
  return [`${testa}${gente}${tavola(st, io, muovo)}<div class="pd-dadi">${due}<p class="cm-log">${T.detto(st.log)}</p></div>`, giu, (el, t) => {
    alto(el); if (!l.length) return;
    const z = q => el.querySelector(`[data-z="${q}"]`), cosa = el.querySelector('#cosa'); let su = null;
    const segna = () => { el.querySelectorAll('.bg-z').forEach(x => x.classList.remove('si', 'su', 'va')); if (su === null) new Set(l.map(m => m[0])).forEach(p => z(p).classList.add('si')); else { z(su).classList.add('su'); l.filter(m => m[0] === su).forEach(([p, d]) => z(Math.max(0, p - d)).classList.add('va')); } cosa.textContent = su === null ? T.opz.aiuti ? 'Tocca una pedina che brilla' : 'Quale pedina muovi?' : 'Ora tocca dove va'; };
    const manda = m => { cosa.dataset.fermo = 1; t(`m ${m.join(' ')}`); };
    el.querySelector('.bg-tav').addEventListener('click', e => {
      const q = e.target.closest('[data-z]'); if (!q || cosa.dataset.fermo) return;   // mandata, si aspetta (scena.js lo toglie)
      const p = +q.dataset.z;
      const va = su !== null && l.filter(m => m[0] === su && Math.max(0, m[0] - m[1]) === p); if (va && va.length) return manda(va[0]);
      const sue = l.filter(m => m[0] === p), mie = st.ped[st.tocca]; if (p === su) { su = null; return segna(); }
      if (!sue.length) { if (su !== null) T.vieta('Con questi dadi lì <b>non ci arriva</b>'); else if (p && mie[p]) T.vieta(mie[25] ? 'Prima fai rientrare quella <b>mangiata</b>' : 'Con questi dadi <b>non può muoversi</b>'); return; }
      if (T.opz.aiuti && new Set(sue.map(m => Math.max(0, m[0] - m[1]))).size === 1) return manda(sue[0]);   // può andare in un posto solo: ci va
      su = p; T.tone(520, .05); segna();
    });
    segna();
  }];
};
g.prova = { cfg: [{ punti: 1 }, { punti: 5, cubo: true }], conta: st => { const v = st.ped.map(somma).join(); return v === '15,15' && st.ped[0].every((n, p) => p < 1 || p > 24 || !n || !st.ped[1][25 - p]) ? 0 : 1; }, tocca: () => { const l = [...document.querySelectorAll('.bg-z.va')], s = [...document.querySelectorAll('.bg-z.si')]; return l.length ? l : s; } };
T.scena.gioco(g);
}
