{
// I giochi di carte uguali (0.46.0), a scena, con le 40 napoletane: Rubamazzo e Uomo nero. In tanti si usano due mazzi.
// Regole da it.wikipedia.org (Rubamazzetto); l'Uomo nero come si gioca in casa. docs/giochi.md
const { svg, nome, kk } = T.nap, { passa, vinta, finita, posti, tocca: cima } = T.tavolo;
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const togli = (l, k) => { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); return i >= 0; };
const chi = (st, k) => `*${st.nomi[k]}*`, log = st => st.log ? `<p class="cm-log">${T.frase(st.log, st.nomi, c => c === 'NN' ? '<b>l\'Uomo nero</b>' : kk(c))}</p>` : '';
const carta = (k, cl = '') => `<span class="oc np${cl}" role="img" aria-label="${nome(k)}">${svg(k)}</span>`;
const tocca = (st, k, fase = 'gioca') => { st.tocca = k; st.fase = st.cfg.tel ? fase : 'copri'; return true; };
const mazzi = n => T.shuffle(n > 1 ? [...T.nap.tutte, ...T.nap.tutte] : [...T.nap.tutte]);

// ---- Rubamazzo
const ru = {
  id: 'rubamazzo', min: 2, max: 8, name: 'Rubamazzo', color: 'orange', meta: 'Da 2 a 8 · carta uguale, e il mazzetto è tuo',
  icon: T.icon('<rect x="12" y="30" width="44" height="60" rx="8" opacity=".4"/><rect x="18" y="22" width="44" height="60" rx="8" opacity=".7"/><rect x="24" y="14" width="44" height="60" rx="8"/><path d="M96 40 78 24v10H56v12h22v10z" fill="var(--c)" stroke="currentColor" stroke-width="4"/>'),
  rules: '<ol><li>Hai <b>3 carte</b>. Al tuo turno ne giochi una.</li><li>Sul tavolo c\'è una carta <b>uguale</b>? Prendi tutte e due: vanno nel tuo mazzetto.</li><li>La carta in cima al mazzetto di un altro è uguale alla tua? <b>Rubi tutto il mazzetto!</b></li><li>Niente di uguale? La tua carta resta sul tavolo.</li><li>Vince chi alla fine ha <b>più carte</b>.</li></ol><p>Le carte rimaste sul tavolo vanno a chi ha preso per ultimo.</p>',
  cosa: 'tengono le carte sul loro'
};
ru.righe = c => `<label class="row" for="asso"><span>Asso piglia tutto<small>L'asso prende il tavolo, o il mazzetto di chi gioca dopo</small></span>${T.sw('asso', c.asso)}</label>`;
ru.leggi = () => ({ asso: T.on('asso'), tel: T.on('tel') });
const dai = st => { const S = st.segreto, q = Math.min(3, Math.floor(S.mazzo.length / st.nomi.length)); if (q) S.mani = st.nomi.map(() => S.mazzo.splice(-q)); st.resto = Math.floor(S.mazzo.length / st.nomi.length); return q; };
ru.inizia = (cfg, nomi, prima) => {
  const m = mazzi(nomi.length > 4 ? 2 : 1), st = { cfg, nomi, tavolo: m.splice(-4), cime: nomi.map(() => ''), quanti: nomi.map(() => 0), ultimo: null, vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { mazzo: m, mani: [] } };
  dai(st); tocca(st, T.rnd(nomi.length)); st.log = `Comincia ${chi(st, st.tocca)}`;
  return st;
};
// cosa può fare la carta c: t prende la carta uguale dal tavolo, a tutto il tavolo, m<posto> ruba un mazzetto; niente: resta sul tavolo
const prese = (st, k, c) => {
  const l = [], n = st.nomi.length, ultima = !st.resto && st.segreto.mani.every(m => m.length < 2);   // con le ultime carte in mano l'asso è una carta qualunque
  if (st.cfg.asso && c[0] === 'A' && !ultima) { if (st.tavolo.length) l.push('a'); if (st.cime[(k + 1) % n] && st.cime[(k + 1) % n][0] !== 'A') l.push('m' + (k + 1) % n); } else if (st.tavolo.some(x => x[0] === c[0])) l.push('t');
  st.cime.forEach((x, q) => { if (q !== k && x && x[0] === c[0]) l.push('m' + q); });
  return l;
};
ru.scelte = (st, k = st.tocca) => st.segreto.mani[k].flatMap(c => { const l = prese(st, k, c); return l.length ? l.map(x => `g ${c} ${x}`) : ['g ' + c]; });
// cosa fa ogni mia carta: lo sa solo chi le ha in mano
ru.privato = (st, j) => { const k = j === null ? st.tocca : j; return (st.segreto.mani[k] || []).map(c => [c, prese(st, k, c)]); };
ru.mossa = (st, j, x) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  const salta = x === 'salta'; if (salta) { const l = ru.scelte(st); if (l.length) x = T.pick(l); }
  if (!salta && !T.tua(st, j)) return;
  if (st.fase === 'copri' && !salta) { if (x !== 'vedi' || j !== null) return; st.fase = 'gioca'; return true; }
  if (!ru.scelte(st).includes(x)) return;
  const k = st.tocca, [, c, f] = x.split(' '); togli(S.mani[k], c); st.suono = f ? 'si' : 'tic';
  if (!f) { st.tavolo.push(c); st.log = `${chi(st, k)} lascia [${c}] sul tavolo`; }
  else {
    st.ultimo = k;
    if (f[0] === 'm') { const v = +f.slice(1); st.log = `${chi(st, k)} ruba il mazzetto ${T.ad(st.nomi[v])} ${chi(st, v)}: *${st.quanti[v]}* carte!`; st.quanti[k] += st.quanti[v] + 1; st.quanti[v] = 0; st.cime[v] = ''; st.suono = 'boom'; }
    else if (f === 'a') { st.log = `${chi(st, k)} prende tutto con [${c}]`; st.quanti[k] += st.tavolo.length + 1; st.tavolo = []; }
    else { const p = st.tavolo.find(y => y[0] === c[0]); togli(st.tavolo, p); st.quanti[k] += 2; st.log = `${chi(st, k)} prende [${p}]`; }
    st.cime[k] = c;
  }
  if (S.mani.every(m => !m.length) && !dai(st)) {
    if (st.ultimo !== null) { st.quanti[st.ultimo] += st.tavolo.length; st.tavolo = []; }
    const max = Math.max(...st.quanti); return finita(st, st.nomi.flatMap((_, q) => st.quanti[q] === max ? [q] : []));
  }
  return tocca(st, (k + 1) % st.nomi.length);
};
ru.scena = (st, j, capo) => {
  if (st.fase === 'fine') return vinta(st, `<ul class="res">${st.nomi.map((x, k) => [x, k]).sort((a, b) => st.quanti[b[1]] - st.quanti[a[1]]).map(([x, k]) => `<li class="${st.vince.includes(k) ? 'y' : ''}">${T.esc(x)} <b>${st.quanti[k]} carte</b></li>`).join('')}</ul>`, capo);
  const mia = st.fase === 'gioca' && T.tua(st, j), k = j === null ? st.tocca : j, copri = j === null && st.fase === 'copri';
  const tav = `${cima(st, j, st.resto ? `Altri giri ${Math.ceil(st.resto / 3)}` : 'Ultimo giro')}${st.nomi.length > 4 || st.tavolo.length > 5 ? '<i class="cm-fitto" hidden></i>' : ''}${posti(st, st.nomi.map((_, q) => q), { carta: q => st.cime[q] && carta(st.cime[q]), sotto: q => st.quanti[q] })}
    <div class="ru-tav" aria-label="Sul tavolo">${st.tavolo.map(c => carta(c)).join('') || '<p class="cm-vuoto">Il tavolo è vuoto</p>'}</div>${log(st)}`;
  if (copri) { const [a, b] = passa(st); return [tav + a, b, alto]; }
  const m = st.mio || [], di = (c, f) => !f ? 'Lasciala sul tavolo' : f === 'a' ? 'Prendi tutto il tavolo!' : f === 't' ? 'Prendi quella uguale' : `Ruba ${T.ad(st.nomi[+f.slice(1)])} ${st.nomi[+f.slice(1)]} (${st.quanti[+f.slice(1)]})`, puo = c => m.find(x => x[0] === c)[1];
  return [`${tav}${T.tavolo.mano(m.map(x => x[0]), { svg, nome, classe: 'np', tua: mia, puo: () => true, extra: c => mia && !puo(c).length ? ' fioca' : '' })}`, mia ? '<button class="btn big" id="ok" disabled>Tocca una carta</button>' : T.toccaRiga(st), (el, t) => {
    alto(el); if (mia) T.tavolo.modi(el, t, puo, di, 'Cosa prendi?');
  }];
};
ru.prova = { cfg: [{}, { asso: true }], conta: st => st.quanti.reduce((a, b) => a + b) + st.tavolo.length + st.segreto.mani.flat().length + st.segreto.mazzo.length };
T.scena.gioco(ru);

// ---- Straccia camicia (l'utente, 2026-12-24: «strazza cammise»): si girano carte alla cieca; asso, due e tre si fanno pagare 1, 2 o 3 carte.
// Regole da it.wikipedia.org/wiki/Straccia_camicia. Si vede tutto: niente telefono da passare di nascosto.
// Si batte sulla coppia (l'utente, 2026-12-24): due uguali di fila, e chi batte sul mucchio lo prende; a vuoto ci mette 2 carte.
const PAGA = { A: 1, 2: 2, 3: 3 }, BASTA = n => n > 3 ? 300 : 500;   // certe partite non finirebbero mai: dopo tante carte girate vince chi ne ha di più
const ca = {
  id: 'camicia', min: 2, max: 8, name: 'Straccia camicia', color: 'red', meta: 'Da 2 a 8 · due uguali? Batti sul mucchio!',
  icon: T.icon('<path d="M34 8 8 22l8 24 10-4v48h48V42l10 4 8-24L66 8c-3 9-9 13-16 13S37 17 34 8z"/><path d="m50 30-8 14 13 8-12 13 11 8-6 17" fill="none" stroke="var(--c)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'),
  rules: '<ol><li>Le carte si dividono tra tutti, <b>coperte</b>. A turno se ne gira una nel mucchio.</li><li>Esce un <b>asso</b>, un <b>due</b> o un <b>tre</b>? Il prossimo <b>paga</b> 1, 2 o 3 carte, poi il mucchio va a chi l\'ha fatto pagare. Ma se pagando gli esce un asso, un due o un tre, tocca pagare a <b>chi viene dopo</b>.</li><li><b>Due carte uguali</b> di fila? Il più veloce che <b>batte sul mucchio</b> lo prende tutto!</li><li>Batti e la coppia non c\'è? <b>2 carte</b> tue finiscono sotto al mucchio.</li><li>Vince chi prende tutte le carte. Le hai finite? Puoi ancora <b>rientrare battendo</b>.</li></ol><p>In dialetto: strazza cammisa. Se non finisce più, dopo un po\' vince chi ha <b>più carte</b>.</p>',
  cosa: 'girano le carte dal loro'
};
ca.righe = () => ''; ca.leggi = () => ({ tel: T.on('tel') });
const quanteCa = st => { st.quante = st.segreto.mani.map(m => m.length); };
ca.inizia = (cfg, nomi, prima) => {
  const mani = nomi.map(() => []); mazzi(nomi.length > 6 ? 2 : 1).forEach((c, i) => mani[i % nomi.length].push(c));
  const st = { cfg, nomi, tocca: T.rnd(nomi.length), fase: 'gioca', mucchio: [], sotto: 0, muti: [], colpo: '', preso: false, paga: null, girate: 0, vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { mani } };
  st.log = `Comincia ${chi(st, st.tocca)}`; quanteCa(st);
  return st;
};
// sotto: le carte di chi ha battuto a vuoto, in fondo al mucchio: non fanno coppia
const coppia = st => { const [a, b] = st.mucchio.slice(st.sotto).slice(-2); return !!b && a[0] === b[0]; };
ca.scelte = st => st.fase !== 'gioca' ? [] : coppia(st) ? ['gira', 'batti 0'] : ['gira'];
// il prossimo che ha ancora carte (null: non ce n'è)
const dopoCa = (st, k) => { const n = st.nomi.length; for (let q = 1; q < n; q++) { const j = (k + q) % n; if (st.quante[j]) return j; } return null; };
const prende = (st, k, preso = false) => { Object.assign(st, { prende: k, preso, fase: 'prende', tocca: undefined, dura: 1700, fine: Date.now() + 1700, log: '', suono: 'boom' }); return true; };
// ognuno col suo telefono: si aspettano un attimo gli altri, e vince chi ci ha messo meno da quando ha visto la carta (la rete non conta)
const veloce = st => prende(st, st.colpi.sort((a, b) => a[1] - b[1])[0][0], true);
const batte = (st, k, ms, solo) => {
  const { fase } = st;
  if (!st.nomi[k] || st.preso || !st.mucchio.length || st.muti.includes(k)) return;
  if (coppia(st)) {
    if (fase !== 'batte') Object.assign(st, { fase: 'batte', colpi: [], colpo: '', tocca: undefined, dura: 300, fine: Date.now() + 300 });
    if (st.colpi.some(([q]) => q === k)) return;
    st.colpi.push([k, ms]); st.suono = 'si';
    return solo ? veloce(st) : 'resta';
  }
  const l = st.segreto.mani[k].splice(0, 2); st.mucchio.unshift(...l); st.sotto += l.length; quanteCa(st); st.suono = 'no';
  if (!l.length) st.muti.push(k);   // senza carte non ha niente da perdere: aspetta il prossimo mucchio
  st.colpo = `${chi(st, k)} batte a vuoto: ${l.length ? `*${l.length > 1 ? '2 carte' : '1 carta'}* nel mucchio` : 'aspetta il prossimo mucchio'}`;
  if (fase !== 'gioca' || st.quante[st.tocca]) return 'resta';
  // chi toccava ha finito le carte così
  const q = dopoCa(st, st.tocca);
  if (st.paga || q === null) return prende(st, st.paga ? st.paga.a : st.tocca);
  st.tocca = q;
  return true;
};
ca.mossa = (st, j, x) => {
  const S = st.segreto;
  if (st.fase === 'fine') return;
  const [, b] = /^batti (\d{1,6})$/.exec(x) || [];   // il numero: chi batte (un telefono solo), o in quanti millesimi
  if (b) return j === null ? batte(st, +b, 0, true) : batte(st, j, +b);
  if (st.fase === 'batte') return x === 'tempo' ? veloce(st) : undefined;
  if (st.fase === 'prende') {
    if (x !== 'tempo') return;
    const k = st.prende; S.mani[k].push(...st.mucchio); quanteCa(st);
    Object.assign(st, { mucchio: [], sotto: 0, muti: [], colpo: '', preso: false, paga: null, fine: null });
    if (dopoCa(st, k) === null) return finita(st, [k]);
    if (st.girate >= BASTA(st.nomi.length)) { const max = Math.max(...st.quante); return finita(st, st.quante.flatMap((q, i) => q === max ? [i] : [])); }
    st.fase = 'gioca'; st.tocca = k; st.log = `Riparte ${chi(st, k)}`;
    return true;
  }
  if (x === 'salta') x = 'gira'; else if (!T.tua(st, j)) return;
  if (x !== 'gira') return;
  const k = st.tocca, c = S.mani[k].shift(), v = PAGA[c[0]]; st.mucchio.push(c); st.girate++; quanteCa(st);
  const q = dopoCa(st, k); st.suono = 'tic'; st.log = st.colpo = '';
  if (v) { if (q === null) return prende(st, k); st.paga = { n: v, a: k }; st.tocca = q; st.suono = 'si'; return true; }
  if (st.paga) { st.paga.n--; if (!st.paga.n || !st.quante[k]) return prende(st, st.paga.a); return true; }
  if (q === null) return prende(st, k);
  st.tocca = q;
  return true;
};
// quando questo telefono ha visto l'ultima carta; e prima di girarne un'altra passa un attimo, uguale per tutti, se no non si batte mai
let vista = { q: '', t: 0 }, colpo = { k: '', t: 0 };
const ATTIMO = 700;
const monta = st => (el, tocca) => {
  alto(el);
  const q = `${st.r}-${st.girate}`, da = () => Math.round(performance.now() - vista.t), g = el.querySelector('#gira'), m = el.querySelector('#batti');
  if (vista.q !== q) vista = { q, t: performance.now() };
  let id;
  if (g) g.onclick = e => { const n = ATTIMO - da(); if (n <= 0) return; e.stopPropagation(); clearTimeout(id); id = setTimeout(() => g.click(), n); };
  // un tocco doppio per sbaglio non si paga due volte
  const doppio = k => { const t = performance.now(), d = colpo.k === k && t - colpo.t < 400; if (!d) colpo = { k, t }; return d; };
  if (m) m.onclick = () => { if (doppio('io')) return; m.disabled = true; m.dataset.fermo = 1; tocca(`batti ${Math.min(da(), 99999)}`); };
  el.querySelectorAll('.ca-nomi button').forEach(b => b.addEventListener('click', e => { if (doppio(b.dataset.x)) e.stopPropagation(); }));
  return () => clearTimeout(id);
};
ca.scena = (st, j, capo) => {
  if (!st.muti) Object.assign(st, { muti: [], sotto: 0, colpo: '' });   // una partita in pausa dalla 0.46.0
  if (st.fase === 'fine') return vinta(st, `<ul class="res">${st.nomi.map((x, k) => `<li class="${st.vince.includes(k) ? 'y' : ''}">${T.esc(x)} <b>${st.quante[k]} carte</b></li>`).join('')}</ul><p class="nota">Carte girate: <b>${st.girate}</b></p>`, capo);
  const p = st.fase === 'gioca' && st.paga, mia = st.fase === 'gioca' && T.tua(st, j), n = st.mucchio.length, chie = k => `<b>${T.esc(st.nomi[k])}</b>`;
  const testa = st.fase === 'batte' ? T.tavolo.turno(true, 'Battuta!', `Nel mucchio ${n}`) : st.fase === 'prende' ? T.tavolo.turno(false, `Prende ${T.esc(st.nomi[st.prende])}`) : T.tavolo.turno(mia, j !== null && mia ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}`, `Nel mucchio ${n}`);
  const nota = `<p class="ca-nota${st.colpo ? ' no' : ''}">${st.colpo ? T.frase(st.colpo, st.nomi, kk) : j === null ? 'Due uguali? <b>Batti sul tuo nome!</b>' : 'Due uguali? <b>Batti sul mucchio!</b>'}</p>`;
  // col telefono solo, in mezzo al tavolo, si batte sul proprio nome; ognuno col suo, sul mucchio
  const puo = n && !st.preso, tag = j !== null && puo && !st.muti.includes(j) ? 'button' : 'div', fuori = q => !st.quante[q] && !(st.paga && st.paga.a === q);
  const nomi = `<div class="ca-nomi" style="--n:${st.nomi.length > 4 ? Math.ceil(st.nomi.length / 2) : st.nomi.length > 3 ? 2 : st.nomi.length}">${st.nomi.map((x, k) => `<button data-x="batti ${k}" class="${k === st.tocca ? 'y' : ''}${fuori(k) ? ' x' : ''}"${puo && !st.muti.includes(k) ? '' : ' disabled'} aria-label="Batte ${T.esc(x)}"><span>${T.esc(x)}</span><b>${st.quante[k]}</b></button>`).join('')}</div>`;
  return [`${testa}${j === null ? '' : T.tavolo.gente(st, { fuori })}<${tag} class="cm-tav ca-muc${st.fase === 'prende' ? ' prende' : ''}${j === null && st.nomi.length > 4 ? ' basso' : ''}"${tag === 'button' ? ' id="batti" aria-label="Batti sul mucchio"' : ''}>${st.mucchio.slice(-4).map((c, i, l) => `<span class="oc np${i === l.length - 1 ? ' nuova' : ''}" style="--i:${i - l.length + 1}" role="img" aria-label="${nome(c)}">${svg(c)}</span>`).join('') || '<span class="cm-posto"></span>'}</${tag}>
    <p class="ca-dice">${st.fase === 'batte' ? 'Chi è il più veloce?' : st.fase === 'prende' ? `${chie(st.prende)} ${st.preso ? 'batte e ' : ''}prende il mucchio: <b>${n}</b> carte!` : p ? `${j !== null && mia ? 'Devi' : `${chie(st.tocca)} deve`} pagare <b>${p.n}</b> ${p.n > 1 ? 'carte' : 'carta'} ${T.ad(st.nomi[p.a])} ${chie(p.a)}` : T.frase(st.log, st.nomi, kk)}</p>${nota}${j === null ? nomi : ''}`,
  mia ? `<button class="btn big" id="gira" data-x="gira">${p ? 'Paga una carta' : 'Gira una carta'}</button>` : st.fase === 'gioca' ? T.toccaRiga(st) : '<p class="tocca">Un attimo…</p>', monta(st)];
};
ca.prova = { conta: st => st.segreto.mani.flat().length + st.mucchio.length };
T.scena.gioco(ca);

// ---- Uomo nero: si pesca coperta da chi c'è prima, le coppie si scartano, chi resta con l'Uomo nero perde
const UOMO = '<svg viewBox="0 0 100 160" aria-hidden="true"><rect width="100" height="160" rx="13" fill="#2a1216"/><circle cx="50" cy="66" r="43" fill="#ffd23f"/><path d="M8 160c0-34 17-51 42-51s42 17 42 51z" fill="#120609"/><path d="M50 116 36 104l-9 30 23-10 23 10-9-30z" fill="#d7261e"/><ellipse cx="50" cy="80" rx="22" ry="27" fill="#120609"/><path d="M12 62c12 7 64 7 76 0l-13-6-5-33c-12-7-28-7-40 0l-5 33z" fill="#120609"/><path d="M29 47c12 5 30 5 42 0l1 8c-13 5-31 5-44 0z" fill="#d7261e"/><path d="M34 76l13 5-11 5zM66 76l-13 5 11 5z" fill="#ffd23f"/><path d="M40 95c6 5 14 5 20 0" stroke="#ffd23f" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
const NN = 'NN', uSvg = c => c === NN ? UOMO : svg(c), uNome = c => c === NN ? 'Uomo nero' : nome(c), VAL = 'A234567FCRN';
const un = {
  id: 'uomonero', min: 3, max: 16, name: 'Uomo nero', color: 'coral', meta: 'Da 3 a 16 · non restare con la carta sbagliata',
  icon: T.icon('<path d="M10 40c18 9 62 9 80 0l-14-7-6-24c-12-6-28-6-40 0l-6 24z"/><path d="M28 48c-1 26 8 38 22 38s23-12 22-38c-13 4-31 4-44 0zm8 12 12 4-10 6zm28 0-12 4 10 6z" fill-rule="evenodd"/><path d="M12 98c3-14 12-19 24-20l14 14 14-14c12 1 21 6 24 20z" opacity=".6"/>'),
  rules: '<ol><li>Le carte <b>uguali</b> si scartano da sole, a coppie: due re, due sette…</li><li>Al tuo turno <b>peschi una carta coperta</b> da chi gioca prima di te.</li><li>Se fai una coppia, la scarti. Finite le carte? Sei <b>salvo</b>!</li><li>Una carta non ha coppia: l\'<b>Uomo nero</b>. Chi resta con lui in mano <b>perde</b>.</li></ol><p>Se ce l\'hai, faccia tosta: non farti scoprire!</p>',
  cosa: 'tengono le carte sul loro'
};
un.righe = () => ''; un.leggi = () => ({ tel: T.on('tel') });
const ordina = m => m.sort((a, b) => VAL.indexOf(a[0]) - VAL.indexOf(b[0]) || a.localeCompare(b));
// via le coppie: resta una carta per ogni numero che ne aveva dispari
const coppie = m => { const l = []; m.forEach(c => { const i = l.findIndex(x => x[0] === c[0]); if (i >= 0 && c !== NN) l.splice(i, 1); else l.push(c); }); return ordina(l); };
const con = st => st.nomi.flatMap((_, k) => st.quante[k] ? [k] : []);
const prossimo = (st, k, verso) => { const n = st.nomi.length; let q = k; do q = (q + verso + n) % n; while (!st.quante[q] && q !== k); return q; };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.segreto.mani.forEach((m, k) => { if (!m.length && !st.salvi.includes(k)) st.salvi.push(k); }); return con(st).length < 2; };
const perde = st => { const k = con(st)[0]; st.perde = k; st.perse[k]++; return finita(st, st.nomi.flatMap((_, q) => q === k ? [] : [q])); };
const avanti = (st, k) => { st.da = null; const q = prossimo(st, k, 1); st.da = prossimo(st, q, -1); st.segreto.mani[st.da] = T.shuffle(st.segreto.mani[st.da]); return tocca(st, q); };
un.inizia = (cfg, nomi, prima) => {
  let st;
  do {   // capita, in tre: qualcuno resta subito senza carte. Allora si ridanno
    const m = T.shuffle([...mazzi(nomi.length > 9 ? 2 : 1), NN]), mani = nomi.map(() => []); m.forEach((c, i) => mani[i % nomi.length].push(c));
    st = { cfg, nomi, salvi: [], presa: null, vinte: prima ? prima.vinte : nomi.map(() => 0), perse: prima ? prima.perse : nomi.map(() => 0), segreto: { mani: mani.map(coppie), ora: null } };
    conta(st);
  } while (st.salvi.length);
  avanti(st, T.rnd(nomi.length)); st.log = `Coppie scartate! Comincia ${chi(st, st.tocca)}`;
  return st;
};
un.scelte = st => st.fase === 'visto' ? ['ok'] : st.segreto.mani[st.da].map((_, i) => 'p ' + i);
// m: le mie carte in ordine (quelle vere sono mescolate, così non si sa dov'è cosa); ora: cosa ho appena pescato
un.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto; return { m: ordina([...S.mani[k] || []]), ora: S.ora && S.ora[0] === k ? S.ora[1] : null }; };
un.mossa = (st, j, x) => {
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'fine') return;
  if (x === 'salta') {   // se n'è andato: le sue carte vanno agli altri, una a testa
    if (st.fase === 'visto') return avanti(st, k);
    const l = con(st).filter(q => q !== k && !(st.via || []).includes(q)); if (!l.length) return;
    S.mani[k].splice(0).forEach((c, i) => { const q = l[i % l.length]; S.mani[q] = coppie([...S.mani[q], c]); });
    st.log = `Le carte di ${chi(st, k)} vanno agli altri`; S.ora = null;
    return conta(st) ? perde(st) : avanti(st, k);
  }
  if (!T.tua(st, j)) return;
  if (st.fase === 'copri') { if (x !== 'vedi' || j !== null) return; st.fase = 'gioca'; return true; }
  if (st.fase === 'visto') return x === 'ok' && avanti(st, k);
  const i = /^p \d+$/.test(x) ? +x.slice(2) : -1, da = st.da, c = S.mani[da][i];
  if (!c) return;
  S.mani[da].splice(i, 1);
  const p = c !== NN && S.mani[k].find(y => y[0] === c[0]); S.ora = [k, c];
  if (p) togli(S.mani[k], p); else S.mani[k].push(c);
  st.log = `${chi(st, k)} pesca da ${chi(st, da)}: ${p ? `coppia! [${p}] [${c}]` : 'niente coppia'}`; st.suono = 'tic';
  const prima = st.salvi.length, ultimo = conta(st);
  if (st.salvi.length > prima) { st.log += `. ${T.elenco(st.salvi.slice(prima).map(q => chi(st, q)))} ${st.salvi.length - prima > 1 ? 'sono salvi' : 'è in salvo'}!`; st.suono = 'si'; }
  if (ultimo) return perde(st);
  if (st.cfg.tel) return avanti(st, k);
  st.fase = 'visto';
  return true;
};
un.scena = (st, j, capo) => {
  if (st.fase === 'fine') return vinta({ ...st, vince: [st.perde], vinte: [0] }, `<div class="un-lui"><span class="oc np">${UOMO}</span></div>${st.perse.reduce((a, b) => a + b) > 1 ? `<p class="nota">Volte con l'Uomo nero: ${st.nomi.flatMap((x, k) => st.perse[k] ? [`${T.esc(x)} <b>${st.perse[k]}</b>`] : []).join(', ')}</p>` : ''}`, capo, 'L\'Uomo nero è rimasto a');
  const mia = T.tua(st, j) && st.fase === 'gioca', k = j === null ? st.tocca : j;
  const testa = `${cima(st, j, `In gioco ${con(st).length}`)}${st.nomi.length > 6 ? '<i class="cm-fitto" hidden></i>' : ''}${T.tavolo.gente(st, { fuori: q => !st.quante[q] })}${log(st)}`;
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [testa + a, b, alto]; }
  const { m = [], ora } = st.mio || {}, mano = m.length ? T.tavolo.mano(m, { svg: uSvg, nome: uNome, classe: 'np', apri: true, extra: c => c === ora ? ' pescata' : '' }) : `<div class="who corto"><p class="n">Sei salvo!</p></div>`;
  const vista = ora && !(mia && j === null) ? `<p class="un-ora"><span class="oc np">${uSvg(ora)}</span><span>Hai pescato <b>${uNome(ora)}</b></span></p>` : '';
  if (st.fase === 'visto') return [`${testa}${vista}${mano}`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>', alto];
  return [`${testa}${mia ? `<p class="fase giorno">Pesca da ${T.esc(st.nomi[st.da])}</p><div class="cm-mano un-dorsi${st.quante[st.da] > 5 ? ' tante' : ''}">${Array.from({ length: st.quante[st.da] }, (_, i) => `<button class="oc np dorso" data-x="p ${i}" aria-label="Carta coperta ${i + 1}"></button>`).join('')}</div>` : vista}${m.length ? '<p class="nota">Le tue carte</p>' : ''}${mano}`, mia ? '<p class="tocca">Tocca una carta coperta</p>' : T.toccaRiga(st), alto];
};
un.prova = { conta: st => st.segreto.mani.flat().length % 2 };
T.scena.gioco(un);
}
