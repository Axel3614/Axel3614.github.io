{
// Scala 40 e Burraco (0.46.0), a scena, con le carte francesi e i jolly. Regole da it.wikipedia.org (Scala 40, Burraco); docs/giochi.md.
// Una carta è valore+seme+mazzo ('10c1'), i jolly 'X0', 'X1'… Un gioco giù: { t: 'c' uguali | 's' scala, c: carte in ordine, w: dov'è la matta (-1), da }
const { passa, vinta, finita, tocca: cima } = T.tavolo;
const VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SEG = { p: '♠', c: '♥', f: '♣', q: '♦' };
const jolly = k => k[0] === 'X', val = k => jolly(k) ? 'X' : k.slice(0, -2), sem = k => jolly(k) ? '' : k.slice(-2, -1), num = k => VAL.indexOf(val(k)) + 1;
const JOLLY = '<svg viewBox="0 0 100 140" aria-hidden="true"><g stroke="#2a1216" stroke-width="3" stroke-linejoin="round"><path d="M50 40C38 22 20 24 14 40c10-2 16 4 17 18h38c1-14 7-20 17-18-6-16-24-18-36 0z" fill="#a044f0"/><path d="M50 40c-6-12-4-22 0-28 4 6 6 16 0 28z" fill="#ffd23f"/><circle cx="14" cy="42" r="6" fill="#ffd23f"/><circle cx="86" cy="42" r="6" fill="#ffd23f"/><circle cx="50" cy="12" r="6" fill="#e8341f"/><path d="M29 58h42v18c0 14-9 24-21 24s-21-10-21-24z" fill="#ffe3c7"/></g><path d="M40 74h.1M60 74h.1" stroke="#2a1216" stroke-width="7" stroke-linecap="round"/><path d="M39 85c6 7 16 7 22 0" stroke="#d7261e" stroke-width="4" fill="none" stroke-linecap="round"/><text x="50" y="127" text-anchor="middle" font-size="22" fill="#a044f0">JOLLY</text></svg>';
const svg = k => jolly(k) ? JOLLY : T.fra.svg(val(k), sem(k)), nome = k => jolly(k) ? 'jolly' : T.fra.nome(val(k), sem(k));
const breve = k => jolly(k) ? '★' : val(k) + SEG[sem(k)] + '\uFE0E', rossa = k => 'cq'.includes(sem(k) || '-'), kk = k => `<b class="kk${rossa(k) ? ' r' : ''}" role="img" aria-label="${nome(k)}">${breve(k)}</b>`;
const chi = (st, k) => `*${st.nomi[k]}*`, somma = l => l.reduce((a, b) => a + b, 0);
const mazzo = n => T.shuffle(Array.from({ length: n }, (_, d) => [...Object.keys(SEG).flatMap(s => VAL.map(v => v + s + d)), 'X' + 2 * d, 'X' + (2 * d + 1)]).flat());

// ---- un gioco valido? B: è Burraco (i due sono matte, le carte uguali quante se ne vuole)
const gioco = (l, B) => {
  if (l.length < 3) return null;
  const j = l.filter(jolly), due = B ? l.filter(k => val(k) === '2') : [], nat = l.filter(k => !j.includes(k) && !due.includes(k)), m = l.length - nat.length;
  if (!nat.length) return null;
  if (nat.length > 1 && m < 2 && nat.every(k => val(k) === val(nat[0])) && (B || l.length < 5 && new Set(nat.map(sem)).size === nat.length)) return { t: 'c', c: [...nat, ...j, ...due], w: m ? l.length - 1 : -1 };
  const s = sem(nat[0]);
  for (const q of [null, ...due]) {   // un due del suo seme vale due, o fa da matta
    const matte = [...j, ...due.filter(k => k === q || sem(k) !== s)], n = l.filter(k => !matte.includes(k));
    if (matte.length > 1 || n.some(k => sem(k) !== s)) continue;
    const assi = n.filter(k => val(k) === 'A'), altri = n.filter(k => val(k) !== 'A').map(k => [num(k), k]);
    for (const dove of assi.length > 1 ? [[1, 14]] : assi.length ? [[1], [14]] : [[]]) {
      if (assi.length > 2) continue;
      const p = [...altri, ...assi.map((k, i) => [dove[i], k])].sort((a, b) => a[0] - b[0]), min = p[0][0], max = p[p.length - 1][0], buchi = max - min + 1 - p.length;
      if (new Set(p.map(x => x[0])).size < p.length || buchi > matte.length) continue;
      if (!B && max - min > 12) continue;
      if (matte.length) { const d = buchi ? p.find((x, i) => p[i + 1] && p[i + 1][0] > x[0] + 1)[0] + 1 : max < 14 && (B || max - min < 12) ? max + 1 : min - 1; if (d < 1) continue; p.push([d, matte[0]]); p.sort((a, b) => a[0] - b[0]); }
      const c = p.map(x => x[1]);
      return { t: 's', c, w: matte.length ? c.indexOf(matte[0]) : -1, da: p[0][0] };
    }
  }
  return null;
};
const ordini = { seme: (a, b) => 'pcfq'.indexOf(sem(a) || '-') - 'pcfq'.indexOf(sem(b) || '-') || num(a) - num(b), num: (a, b) => num(a) - num(b) || 'pcfq'.indexOf(sem(a)) - 'pcfq'.indexOf(sem(b)) };
const togli = (m, l) => m.filter(k => !l.includes(k));

// ---- in comune: il turno (si pesca, si cala, si scarta) e «Annulla», che rimette tutto com'era dopo aver pescato
const tocca = (st, k) => { st.tocca = k; st.mosso = false; st.devi = null; st.vieta = null; st.segreto.prima = null; st.segreto.presa = null; st.fase = st.cfg.tel ? 'pesca' : 'copri'; conta(st); return true; };
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; };
const foto = st => { st.segreto.prima = JSON.stringify({ mani: st.segreto.mani, giochi: st.giochi }); st.mosso = false; };
const annulla = st => { const p = JSON.parse(st.segreto.prima); st.segreto.mani = p.mani; st.giochi = p.giochi; st.mosso = false; st.devi = null; conta(st); };
const privato = (st, j) => { const k = j === null ? st.tocca : j; return { m: [...st.segreto.mani[k] || []].sort(ordini.seme), presa: st.segreto.presa && k === st.tocca ? st.segreto.presa : [] }; };
const lista = x => [...new Set(String(x).split(','))];
// tutti i giochi da tre che si possono fare con queste carte (per le prove)
const tris = (m, B) => { const l = m.length > 15 ? T.shuffle(m).slice(0, 15) : m, r = []; for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) for (let c = b + 1; c < l.length; c++) { const g = gioco([l[a], l[b], l[c]], B); if (g) r.push(g); } return r; };

// ---- lo schermo in comune
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const mini = (g, i, B, nota = '') => `<button class="rm-g${g.c.length > 6 && B ? ' burraco' : ''}" data-i="${i}" aria-label="${g.c.map(nome).join(', ')}">${g.c.map((k, q) => `<b class="${rossa(k) ? 'r' : ''}${q === g.w ? ' w' : ''}">${breve(k)}</b>`).join('')}${nota ? `<span>${nota}</span>` : ''}</button>`;
const inMano = (st, m, presa) => `<div class="rm-ord"><span>Le tue carte: <b>${m.length}</b></span><button class="btn alt" id="ord">${T.get('ramini-ordine') === 'num' ? 'Metti per seme' : 'Metti per numero'}</button></div><div class="cm-mano rm-mano${m.length > 21 ? ' tantissime' : ''}">${[...m].sort(ordini[T.get('ramini-ordine', 'seme')] || ordini.seme).map(k => `<button class="oc${presa.includes(k) ? ' pescata' : ''}" data-c="${k}" aria-label="${nome(k)}" aria-pressed="false">${svg(k)}</button>`).join('')}</div>`;
// si toccano le carte e il tasto dice cosa fanno. dice(sel) → [testo, mossa o null]; va(i, sel): la mossa per attaccarle al gioco i, o null
const gioca = (el, t, m, mia, dice, va) => {
  alto(el);
  const box = el.querySelector('.rm-mano'), ord = el.querySelector('#ord'), ok = el.querySelector('#ok'), sel = [];
  if (ord) ord.onclick = () => { const o = T.get('ramini-ordine') === 'num' ? 'seme' : 'num'; T.set('ramini-ordine', o); ord.textContent = o === 'num' ? 'Metti per seme' : 'Metti per numero'; [...m].sort(ordini[o]).forEach(k => box.append(box.querySelector(`[data-c="${k}"]`))); };
  if (!mia || !ok) return;
  const manda = x => { if (ok.dataset.fermo) return; ok.disabled = true; ok.dataset.fermo = 1; t(x); };   // data-fermo: mandata, si aspetta (scena.js lo toglie)
  const segna = () => {
    const [testo, x] = dice(sel); ok.innerHTML = testo; ok.disabled = !x; ok.onclick = () => x && manda(x);
    el.querySelectorAll('.rm-g').forEach(b => { const y = sel.length ? va(+b.dataset.i, sel) : null; b.classList.toggle('si', !!y); b.onclick = () => { if (y) manda(y); else if (sel.length) T.vieta('Qui <b>non si attacca</b>'); }; });
  };
  box.querySelectorAll('.oc').forEach(b => b.onclick = () => { if (ok.dataset.fermo) return; const k = b.dataset.c, i = sel.indexOf(k); if (i >= 0) sel.splice(i, 1); else sel.push(k); b.classList.toggle('sel', i < 0); b.setAttribute('aria-pressed', i < 0); T.tone(520, .05); segna(); });
  segna();
};

// ---- Scala 40
const sc = {
  id: 'scala40', aiuti: 'Brillano i giochi dove puoi attaccare le carte', min: 2, max: 6, name: 'Scala 40', color: 'coral', meta: 'Da 2 a 6 · tris e scale, si apre con 40 punti',
  icon: T.icon('<rect x="4" y="34" width="36" height="52" rx="6" opacity=".45"/><rect x="24" y="24" width="36" height="52" rx="6" opacity=".7"/><rect x="46" y="12" width="46" height="66" rx="8"/><text x="69" y="56" text-anchor="middle" font-size="32" font-weight="700" fill="var(--c)">40</text>'),
  rules: '<ol><li>Hai <b>13 carte</b>. Al tuo turno ne <b>peschi</b> una e alla fine ne <b>scarti</b> una.</li><li>Metti giù <b>tris</b> (3 o 4 carte uguali, semi diversi) e <b>scale</b> (almeno 3 di fila, stesso seme).</li><li>La <b>prima volta</b> devono valere almeno <b>40 punti</b> in un turno solo.</li><li>Dopo aver aperto puoi <b>attaccare</b> carte ai giochi di tutti, e prendere l\'ultimo scarto.</li><li>Chi finisce le carte chiude. Gli altri contano quello che hanno in mano: chi <b>passa il limite</b> è fuori.</li></ol><p>Il <b>jolly</b> vale la carta che sostituisce, uno solo per gioco. Hai la carta vera? Tocca il gioco e prendi il jolly: va usato subito.</p><p>In mano: jolly 25, asso 11, figure 10. Una carta che si attacca a un gioco non si può scartare.</p>',
  cosa: 'tengono le carte sul loro'
};
sc.righe = c => `<div class="blk"><span>Quando si è fuori?</span>${T.seg('limite', [[101, 'A 101'], [201, 'A 201']], c.limite || 101)}</div>`;
sc.leggi = () => ({ limite: +(T.segv('limite') || 101), tel: T.on('tel') });
const vale = k => jolly(k) ? 25 : num(k) === 1 ? 11 : Math.min(10, num(k)), posto = p => p === 14 ? 11 : Math.min(10, p);
const puntiS = g => g.t === 'c' ? g.c.length * vale(g.c.find(k => !jolly(k))) : somma(g.c.map((_, i) => posto(g.da + i)));
const nuovi = st => somma(st.giochi.filter(g => g.di === st.tocca && g.nuovo).map(puntiS)), aperta = (st, k) => st.aperto[k] || nuovi(st) >= 40;
// il jolly del gioco g si può prendere dando la carta k?
const libera = (g, k) => g.w >= 0 && !jolly(k) && (g.t === 's' ? sem(k) === sem(g.c.find(x => !jolly(x))) && (num(k) === g.da + g.w || num(k) === 1 && g.da + g.w === 14) : g.c.length === 4 && num(k) === num(g.c[0]) && !g.c.some(x => sem(x) === sem(k)));
const attaccaS = (st, i, l) => { const g = st.giochi[i]; return !g || !aperta(st, st.tocca) ? null : l.length === 1 && libera(g, l[0]) ? 'jolly' : gioco([...g.c, ...l]) ? 'attacca' : null; };
// non si scarta una carta che si attacca a un gioco (se si attaccano tutte, pazienza)
const attacca1 = (st, k) => st.giochi.some(g => gioco([...g.c, k]) || libera(g, k));
const scartabile = (st, m, k) => m.length < 2 || !attacca1(st, k) || m.every(x => attacca1(st, x));
const vivi = st => st.nomi.flatMap((_, k) => st.fuori.includes(k) ? [] : [k]);
const dopoS = (st, k) => { do k = (k + 1) % st.nomi.length; while (st.fuori.includes(k)); return k; };
const daiS = st => {
  const v = vivi(st), m = mazzo(2), mani = st.nomi.map((_, k) => v.includes(k) ? m.splice(0, 13) : []);
  let i = m.length - 1; while (jolly(m[i])) i--;   // la prima scoperta non può essere un jolly
  const pozzo = m.splice(i, 1);
  Object.assign(st, { giochi: [], aperto: st.nomi.map(() => false), scarto: pozzo[0], scarti: 1, conti: null, mano: st.mano + 1, segreto: { mani, mazzo: m, pozzo } });
  st.da = dopoS(st, st.da); tocca(st, dopoS(st, st.da)); st.log = `Comincia ${chi(st, st.tocca)}`;
  return st;
};
sc.inizia = (cfg, nomi, prima) => daiS({ cfg: { limite: 101, ...cfg }, nomi, tot: nomi.map(() => 0), fuori: [], mano: 0, da: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) });
sc.privato = privato;
const chiudiS = (st, k) => {
  st.conti = st.segreto.mani.map(m => somma(m.map(vale))); st.tot = st.tot.map((t, q) => t + st.conti[q]); st.chiude = k; st.suono = 'si'; st.tocca = undefined;
  const nuoviFuori = vivi(st).filter(q => st.tot[q] >= st.cfg.limite); st.fuori.push(...nuoviFuori); st.appena = nuoviFuori;
  if (vivi(st).length < 2) return finita(st, [k]);
  st.fase = 'conta';
  return true;
};
sc.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? !!daiS(st) : undefined;
  if (x === 'salta') { if (S.prima) annulla(st); st.log = `${chi(st, k)} salta`; return tocca(st, dopoS(st, k)); }
  if (!T.tua(st, j) || typeof x !== 'string') return;
  if (st.fase === 'copri') { if (x !== 'vedi' || j !== null) return; st.fase = 'pesca'; return true; }
  const m = S.mani[k];
  if (st.fase === 'pesca') {
    if (x === 'mazzo') { S.presa = [S.mazzo.pop()]; if (!S.mazzo.length) { S.mazzo = T.shuffle(S.pozzo); S.pozzo = []; st.scarto = null; st.scarti = 0; } st.log = `${chi(st, k)} pesca dal mazzo`; }
    else if (x === 'pozzo' && st.aperto[k] && S.pozzo.length) { S.presa = [S.pozzo.pop()]; st.scarto = S.pozzo[S.pozzo.length - 1] || null; st.scarti = S.pozzo.length; st.log = `${chi(st, k)} prende [${S.presa[0]}]`; }
    else return;
    m.push(...S.presa); st.fase = 'gioca'; st.suono = 'tic'; foto(st); conta(st);
    return true;
  }
  const [cosa, a, b] = x.split(' ');
  if (cosa === 'annulla') { if (!st.mosso) return; annulla(st); st.log = `${chi(st, k)} ci ripensa`; return true; }
  const l = lista(cosa === 'attacca' || cosa === 'jolly' ? b : a);
  if (!l.every(c => m.includes(c))) return;
  if (cosa === 'cala') {
    const g = gioco(l); if (!g || m.length <= l.length) return;
    st.giochi.push({ ...g, di: k, nuovo: !st.aperto[k] }); st.log = `${chi(st, k)} cala ${l.length} carte`;
  } else if (cosa === 'attacca' || cosa === 'jolly') {
    if (attaccaS(st, +a, l) !== cosa) return;
    const g = st.giochi[+a];
    if (cosa === 'jolly') { const w = g.c[g.w]; g.c[g.w] = l[0]; g.w = -1; m.push(w); st.devi = w; st.log = `${chi(st, k)} prende il jolly con [${l[0]}]`; }
    else { if (m.length <= l.length) return; Object.assign(g, gioco([...g.c, ...l])); st.log = `${chi(st, k)} attacca ${l.length > 1 ? l.length + ' carte' : `[${l[0]}]`}`; }
  } else if (cosa === 'scarta') {
    if (l.length !== 1 || nuovi(st) && !aperta(st, k) || st.devi && m.includes(st.devi) || !scartabile(st, m, l[0])) return;
    if (nuovi(st)) { st.aperto[k] = true; st.giochi.forEach(g => { delete g.nuovo; }); }
    S.mani[k] = togli(m, l); S.pozzo.push(l[0]); st.scarto = l[0]; st.scarti = S.pozzo.length; st.suono = 'tic'; st.log = `${chi(st, k)} scarta [${l[0]}]`;
    if (!S.mani[k].length) return chiudiS(st, k);
    return tocca(st, dopoS(st, k));
  } else return;
  S.mani[k] = togli(S.mani[k], l); if (st.devi && !S.mani[k].includes(st.devi)) st.devi = null;
  st.mosso = true; st.suono = 'si'; conta(st);
  return true;
};
const intesta = (st, j, B) => `${cima(st, j, `Mazzo ${st.mazzo}`)}${T.tavolo.gente(st, { fuori: q => !!st.fuori && st.fuori.includes(q), classe: q => B ? 'rm-q' + q % st.lati : '' })}`;
const riga = st => st.log ? `<p class="cm-log">${T.frase(st.log, st.nomi, kk)}</p>` : '';
sc.scena = (st, j, capo) => {
  const conti = () => `${T.tavolo.conti(st.nomi.map((x, k) => [T.esc(x), st.appena.includes(k) || !st.fuori.includes(k) ? '+' + st.conti[k] : '', st.tot[k], st.appena.includes(k) ? 'è fuori!' : st.fuori.includes(k) ? 'fuori' : k === st.chiude ? 'ha chiuso' : '']))}`;
  if (st.fase === 'fine') return vinta(st, conti(), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano} · fuori a ${st.cfg.limite}</p>${conti()}`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const k = j === null ? st.tocca : j, mia = T.tua(st, j), ap = st.aperto[k], q = mia ? nuovi(st) : 0;
  const tav = `${intesta(st, j)}<div class="rm-tav">${st.giochi.map((g, i) => mini(g, i)).join('') || '<p class="cm-vuoto">Ancora nessun gioco giù</p>'}</div><div class="rm-pozzo"><span>Ultimo scarto</span>${st.scarto ? `<span class="oc">${svg(st.scarto)}</span>` : '<span class="cm-posto"></span>'}${riga(st)}</div>`;
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [tav + a, b, alto]; }
  if (st.fuori.includes(k)) return [`${tav}<div class="who corto"><p class="n">Sei fuori</p></div>`, T.toccaRiga(st), alto];
  const { m = [], presa = [] } = st.mio || {}, avviso = ap ? '' : `<p class="nota">${q ? `Hai calato <b>${q}</b> punti su 40${q < 40 ? ': ancora non basta' : ', hai aperto!'}` : 'Per aprire servono <b>40 punti</b> in un turno'}</p>`;
  const giu = !mia ? T.toccaRiga(st) : st.fase === 'pesca' ? `<button class="btn big" id="mazzo" data-x="mazzo">Pesca dal mazzo</button>${ap && st.scarto ? `<button class="btn alt" id="pozzo" data-x="pozzo">Prendi lo scarto ${kk(st.scarto)}</button>` : ''}`
    : `<button class="btn big" id="ok" disabled>Tocca le carte</button>${st.mosso ? '<button class="btn alt" data-x="annulla">Annulla</button>' : ''}`;
  return [`${tav}${avviso}${inMano(st, m, presa)}`, giu, (el, t) => gioca(el, t, m, mia && st.fase === 'gioca', sel => {
    if (!sel.length) return [st.devi ? 'Devi usare il jolly' : q && q < 40 ? `Ti mancano ${40 - q} punti` : 'Tocca le carte', null];
    if (sel.length === 1) return st.devi && m.includes(st.devi) ? ['Prima usa il jolly', null] : q && q < 40 ? [`Ti mancano ${40 - q} punti`, null] : scartabile(st, m, sel[0]) ? [`Scarta ${kk(sel[0])}`, 'scarta ' + sel[0]] : ['Si attacca: non puoi scartarla', null];
    const g = gioco(sel); return g ? m.length > sel.length ? [`Cala: ${puntiS(g)} punti`, 'cala ' + sel.join()] : ['Una carta ti serve da scartare', null] : [T.opz.aiuti && st.giochi.some((_, i) => attaccaS(st, i, sel)) ? 'Tocca il gioco dove attaccarle' : 'Non è un gioco nuovo', null];
  }, (i, sel) => { const y = attaccaS(st, i, sel); return !y || y === 'attacca' && m.length <= sel.length ? null : `${y} ${i} ${sel.join()}`; })];
};
// per le prove: cala quando può, apre solo se arriva a 40
const apre = (st, m) => { let meglio = null; for (let q = 0; q < 5; q++) { let r = m, p = nuovi(st); const l = []; for (;;) { const t = tris(r).sort((a, b) => puntiS(b) - puntiS(a)), g = t[q ? T.rnd(Math.min(4, t.length)) : 0]; if (!g || r.length < 4) break; l.push(g); p += puntiS(g); r = togli(r, g.c); if (p >= 40) break; } if (p >= 40 && l.length) { meglio = l[0]; break; } } return meglio; };
sc.scelte = st => {
  if (st.fase === 'pesca') return ['mazzo', ...st.aperto[st.tocca] && st.scarto ? ['pozzo'] : []];
  if (st.fase !== 'gioca') return [];
  const m = st.segreto.mani[st.tocca], r = [];
  if (!aperta(st, st.tocca)) { const g = apre(st, m); if (g) return ['cala ' + g.c.join()]; if (st.mosso) return ['annulla']; }
  else { if (m.length > 3) r.push(...tris(m).map(g => 'cala ' + g.c.join())); m.forEach(c => st.giochi.forEach((_, i) => { const y = attaccaS(st, i, [c]); if (y === 'jolly' && !st.devi && m.length > 3 && tris(m).some(g => g.w >= 0) || y === 'attacca' && m.length > 1) r.push(`${y} ${i} ${c}`); })); if (r.length) return r; }
  if (st.devi && m.includes(st.devi)) return ['annulla'];
  return m.filter(c => scartabile(st, m, c)).map(c => 'scarta ' + c);
};
const soli = (m, k) => jolly(k) ? 99 : m.filter(x => x !== k && (val(x) === val(k) || sem(x) === sem(k) && Math.abs(num(x) - num(k)) < 3)).length;
const scegli = (st, l) => { const m = st.segreto.mani[st.tocca]; return l[0].startsWith('scarta') ? T.shuffle(l).reduce((a, b) => soli(m, b.slice(7)) < soli(m, a.slice(7)) ? b : a) : T.pick(l); };
sc.prova = { sceglie: scegli, conta: st => st.fase === 'conta' || st.finita ? 0 : somma(st.segreto.mani.map(m => m.length)) + st.segreto.mazzo.length + st.segreto.pozzo.length + somma(st.giochi.map(g => g.c.length)) - (st.nomi.length > 6 ? 162 : 108) };
T.scena.gioco(sc);

// ---- Burraco: in 4 e in 6 a coppie, se no ognuno per sé. Un pozzetto per squadra
const bu = {
  id: 'burraco', aiuti: 'Brillano i giochi dove puoi attaccare le carte', min: 2, max: 6, squadre: 4, name: 'Burraco', color: 'lilac', meta: 'Da 2 a 6 · sette carte fanno burraco, poi il pozzetto',
  icon: T.icon('<rect x="2" y="24" width="30" height="46" rx="5" opacity=".35"/><rect x="15" y="22" width="30" height="46" rx="5" opacity=".5"/><rect x="29" y="20" width="30" height="46" rx="5" opacity=".65"/><rect x="43" y="18" width="30" height="46" rx="5" opacity=".8"/><rect x="58" y="16" width="38" height="54" rx="6"/><text x="77" y="54" text-anchor="middle" font-size="32" font-weight="700" fill="var(--c)">7</text><path d="M14 82h72" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>'),
  rules: '<ol><li>Hai <b>11 carte</b>. Al tuo turno <b>peschi</b> una carta, o prendi <b>tutti gli scarti</b>. Alla fine ne scarti una.</li><li>Cala <b>carte uguali</b> (almeno 3) o <b>scale</b> dello stesso seme, e attacca carte ai giochi della tua squadra.</li><li><b>Sette carte</b> in un gioco fanno un <b>burraco</b>.</li><li>Finisci le carte? Prendi il <b>pozzetto</b>: altre 11.</li><li>Finisci anche quelle, con almeno un burraco? <b>Hai chiuso!</b></li></ol><p>I <b>jolly</b> e i <b>due</b> valgono qualsiasi carta: uno solo per gioco. L\'ultimo scarto non può essere uno di loro.</p><p>Burraco pulito (senza matte) 200, semipulito 150, sporco 100. Chi chiude +100, pozzetto non preso −100. Le carte rimaste in mano si tolgono.</p>',
  cosa: 'tengono le carte sul loro'
};
bu.righe = c => `<div class="blk"><span>A quanto si arriva?</span>${T.seg('punti', [[505, '505'], [1005, '1005'], [2005, '2005']], c.punti || 1005)}</div>`;
bu.leggi = () => ({ punti: +(T.segv('punti') || 1005), tel: T.on('tel') });
const matta = k => jolly(k) || val(k) === '2', valeB = k => jolly(k) ? 30 : val(k) === '2' ? 20 : val(k) === 'A' ? 15 : num(k) > 7 ? 10 : 5, sq = (st, k) => k % st.lati;
const premio = g => { if (g.c.length < 7) return 0; if (g.w < 0) return 200; return g.t === 'c' ? g.c.length > 7 ? 150 : 100 : Math.max(g.w, g.c.length - 1 - g.w) > 6 ? 150 : 100; };
const NOMEP = { 200: 'pulito', 150: 'semipulito', 100: 'sporco' };
// si può chiudere? Serve un burraco; in 6 uno pulito e uno no
const pronta = (st, q, giochi = st.giochi) => { const p = giochi.filter(g => g.q === q).map(premio).filter(Boolean); return st.nomi.length === 6 ? p.includes(200) && p.some(x => x < 200) : p.length > 0; };
// con r carte in mano si può restare? Preso il pozzetto, bisogna averne almeno una da scartare, e poter chiudere se è l'ultima
const resta = (st, q, r, giochi) => !st.preso[q] || r.length > 1 || r.length === 1 && pronta(st, q, giochi) && !matta(r[0]);
const pozzetto = (st, k) => { const q = sq(st, k); st.segreto.mani[k] = st.segreto.pozzetti.pop(); st.preso[q] = true; st.suono = 'boom'; st.log = `${chi(st, k)} prende il *pozzetto*!`; };
const daiB = st => {
  const n = st.nomi.length, m = mazzo(n > 4 ? 3 : 2), mani = st.nomi.map(() => m.splice(0, 11)), pozzetti = Array.from({ length: st.lati }, () => m.splice(0, 11));
  Object.assign(st, { giochi: [], monte: [m.pop()], preso: Array(st.lati).fill(false), conti: null, mano: st.mano + 1, segreto: { mani, mazzo: m, pozzetti } });
  st.da = (st.da + 1) % n; tocca(st, (st.da + 1) % n); st.log = `Comincia ${chi(st, st.tocca)}`;
  return st;
};
bu.inizia = (cfg, nomi, prima) => { const lati = [4, 6].includes(nomi.length) ? nomi.length / 2 : nomi.length; return daiB({ cfg: { punti: 1005, ...cfg }, nomi, lati, tot: Array(lati).fill(0), mano: 0, da: T.rnd(nomi.length), vinte: prima ? prima.vinte : nomi.map(() => 0) }); };
bu.privato = privato;
const contaB = (st, k) => {
  const S = st.segreto, L = Array.from({ length: st.lati }, (_, q) => q);
  if (k === null && !st.preso.some(Boolean)) { st.mano--; daiB(st); st.log = `Finito il mazzo e nessun pozzetto: si rifà. ${st.log}`; return true; }
  st.conti = L.map(q => { const g = st.giochi.filter(x => x.q === q), b = g.map(premio).filter(Boolean), c = somma(g.flatMap(x => x.c.map(valeB))), m = somma(st.nomi.flatMap((_, i) => sq(st, i) === q ? S.mani[i].map(valeB) : [])); return { b, c, m, x: k !== null && sq(st, k) === q ? 100 : 0, p: st.preso[q] ? 0 : -100, t: somma(b) + c - m + (k !== null && sq(st, k) === q ? 100 : 0) - (st.preso[q] ? 0 : 100) }; });
  st.tot = st.tot.map((t, q) => t + st.conti[q].t); st.chiude = k; st.suono = 'si'; st.tocca = undefined; st.log = '';
  const max = Math.max(...st.tot), l = L.filter(q => st.tot[q] === max);
  if (max >= st.cfg.punti && l.length === 1) return finita(st, st.nomi.flatMap((_, i) => sq(st, i) === l[0] ? [i] : []));
  st.fase = 'conta';
  return true;
};
const avantiB = (st, k) => st.segreto.mazzo.length < 3 ? contaB(st, null) : tocca(st, (k + 1) % st.nomi.length);
const attaccaB = (st, i, l) => { const g = st.giochi[i]; return g && g.q === sq(st, st.tocca) ? gioco([...g.c, ...l], true) : null; };
// come verrebbero i giochi giù calando l (gioco g nuovo, o attaccandole al gioco i)
const come = (st, l, i) => i === undefined ? (g => g && [...st.giochi, { ...g, q: sq(st, st.tocca) }])(gioco(l, true)) : (g => g && st.giochi.map((x, n) => n === i ? { ...g, q: x.q } : x))(attaccaB(st, i, l));
bu.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca;
  if (st.fase === 'fine') return;
  if (st.fase === 'conta') return x === 'ok' && capo ? !!daiB(st) : undefined;
  if (x === 'salta') { if (S.prima && st.mosso) annulla(st); st.log = `${chi(st, k)} salta`; return avantiB(st, k); }
  if (!T.tua(st, j) || typeof x !== 'string') return;
  if (st.fase === 'copri') { if (x !== 'vedi' || j !== null) return; st.fase = 'pesca'; return true; }
  const q = sq(st, k); let m = S.mani[k];
  if (st.fase === 'pesca') {
    if (x === 'mazzo') { S.presa = [S.mazzo.pop()]; st.log = `${chi(st, k)} pesca dal mazzo`; }
    else if (x === 'pozzo' && st.monte.length) { S.presa = st.monte; st.log = `${chi(st, k)} prende ${st.monte.length > 1 ? `gli scarti: *${st.monte.length}* carte` : `[${st.monte[0]}]`}`; if (st.monte.length === 1) st.vieta = st.monte[0]; st.monte = []; }
    else return;
    m.push(...S.presa); st.fase = 'gioca'; st.suono = 'tic'; foto(st); conta(st);
    return true;
  }
  const [cosa, a, b] = x.split(' ');
  if (cosa === 'annulla') { if (!st.mosso) return; annulla(st); st.log = `${chi(st, k)} ci ripensa`; return true; }
  const l = lista(cosa === 'attacca' ? b : a);
  if (!l.every(c => m.includes(c))) return;
  const r = togli(m, l);
  if (cosa === 'scarta') {
    if (l.length !== 1 || l[0] === st.vieta) return;
    if (!r.length && st.preso[q] && (!pronta(st, q) || matta(l[0]))) return;
    S.mani[k] = r; st.monte.push(l[0]); st.suono = 'tic'; st.log = `${chi(st, k)} scarta [${l[0]}]`;
    if (!r.length) { if (st.preso[q]) return contaB(st, k); pozzetto(st, k); }   // lo guarda e lo gioca dal prossimo turno
    return avantiB(st, k);
  }
  const g = cosa === 'cala' ? come(st, l) : cosa === 'attacca' ? come(st, l, +a) : null;
  if (!g || !resta(st, q, r, g)) return;
  st.giochi = g; S.mani[k] = r; st.mosso = true; st.suono = 'si';
  const ora = g[cosa === 'cala' ? g.length - 1 : +a], era = ora.c.length - l.length; st.log = ora.c.length > 6 && (cosa === 'cala' || era < 7) ? `${chi(st, k)} fa *burraco*!` : cosa === 'cala' ? `${chi(st, k)} cala ${l.length} carte` : `${chi(st, k)} attacca ${l.length > 1 ? l.length + ' carte' : `[${l[0]}]`}`;
  if (!r.length) { pozzetto(st, k); S.presa = [...S.mani[k]]; foto(st); }   // in diretta: si gioca subito
  conta(st);
  return true;
};
const lati = st => Array.from({ length: st.lati }, (_, q) => q), nomeL = (st, q) => T.elenco(st.nomi.filter((_, k) => sq(st, k) === q).map(T.esc));
bu.scena = (st, j, capo) => {
  const conti = () => T.tavolo.conti(lati(st).map(q => { const c = st.conti[q], n = [...[200, 150, 100].flatMap(x => { const v = c.b.filter(y => y === x).length; return v ? [v > 1 ? `${v} burraco ${NOMEP[x].slice(0, -1)}i` : `burraco ${NOMEP[x]}`] : []; }), c.x ? 'chiusura' : '', c.p ? 'senza pozzetto' : '', c.m ? `in mano −${c.m}` : ''].filter(Boolean); return [nomeL(st, q), (c.t > 0 ? '+' : '') + c.t, st.tot[q], n.join(', ')]; }));
  if (st.fase === 'fine') return vinta(st, conti(), capo);
  if (st.fase === 'conta') return [`<p class="fase giorno">Mano ${st.mano} · si arriva a ${st.cfg.punti}</p><p class="cm-log">${st.chiude === null ? 'È finito il mazzo' : `<b>${T.esc(st.nomi[st.chiude])}</b> ha chiuso!`}</p>${conti()}`, capo ? '<button class="btn big" id="ok" data-x="ok">Altra mano</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const k = j === null ? st.tocca : j, io = sq(st, k), mia = T.tua(st, j), gruppo = q => { const l = st.giochi.map((g, i) => [g, i]).filter(x => x[0].q === q); return `<div class="rm-tav rm-q${q % 3}${q === io ? ' mio' : ''}"><p><b>${q === io ? st.lati < st.nomi.length ? 'I vostri' : 'I tuoi' : nomeL(st, q)}</b><span>${st.tot[q]}${st.preso[q] ? '' : ' · senza pozzetto'}</span></p>${l.map(([g, i]) => mini(g, i, true, premio(g) ? NOMEP[premio(g)] : '')).join('')}</div>`; };
  const tav = `${intesta(st, j, true)}${gruppo(io)}<div class="rm-pozzo"><span>Scarti</span><div class="rm-monte">${st.monte.map(c => `<b class="${rossa(c) ? 'r' : ''}">${breve(c)}</b>`).join('') || '—'}</div></div>${riga(st)}`, loro = lati(st).filter(q => q !== io).map(gruppo).join('');   // i giochi degli altri sotto la mano: servono meno
  if (j === null && st.fase === 'copri') { const [a, b] = passa(st); return [tav + a + loro, b, alto]; }
  const { m = [], presa = [] } = st.mio || {}, n = st.monte.length;
  const giu = !mia ? T.toccaRiga(st) : st.fase === 'pesca' ? `<button class="btn big" id="mazzo" data-x="mazzo">Pesca dal mazzo</button>${n ? `<button class="btn alt" id="pozzo" data-x="pozzo">${n > 1 ? `Prendi tutti gli scarti (${n})` : `Prendi lo scarto ${kk(st.monte[0])}`}</button>` : ''}`
    : `<button class="btn big" id="ok" disabled>Tocca le carte</button>${st.mosso ? '<button class="btn alt" data-x="annulla">Annulla</button>' : ''}`;
  const puoi = (g, sel) => g && resta(st, io, togli(m, sel), g);
  return [`${tav}${inMano(st, m, presa)}${loro}`, giu, (el, t) => gioca(el, t, m, mia && st.fase === 'gioca', sel => {
    if (!sel.length) return ['Tocca le carte', null];
    if (sel.length === 1) return sel[0] === st.vieta ? ['L\'hai appena presa', null] : m.length === 1 && st.preso[io] && (!pronta(st, io) || matta(sel[0])) ? ['Non puoi ancora chiudere', null] : [m.length === 1 && st.preso[io] ? `Chiudi con ${kk(sel[0])}` : `Scarta ${kk(sel[0])}`, 'scarta ' + sel[0]];
    const g = come(st, sel); return g ? puoi(g, sel) ? ['Cala questo gioco', 'cala ' + sel.join()] : ['Prima serve un burraco', null] : [T.opz.aiuti && st.giochi.some((_, i) => come(st, sel, i)) ? 'Tocca il gioco dove attaccarle' : 'Non è un gioco nuovo', null];
  }, (i, sel) => puoi(come(st, sel, i), sel) ? `attacca ${i} ${sel.join()}` : null)];
};
bu.scelte = st => {
  if (st.fase === 'pesca') return ['mazzo', ...st.monte.length > 2 ? ['pozzo'] : []];
  if (st.fase !== 'gioca') return [];
  const q = sq(st, st.tocca), m = st.segreto.mani[st.tocca], r = [], ok = (g, l) => { const y = togli(m, l); return g && resta(st, q, y, g) && !(y.length === 1 && y[0] === st.vieta); };   // non restare con la sola carta che non si può scartare
  m.forEach(c => st.giochi.forEach((g, i) => { if (g.q === q && ok(come(st, [c], i), [c])) r.push(`attacca ${i} ${c}`); }));
  if (!r.length) tris(m, true).forEach(g => { if (ok(come(st, g.c), g.c)) r.push('cala ' + g.c.join()); });
  if (r.length) return r;
  return m.filter(c => c !== st.vieta && (m.length > 1 || !st.preso[q] || pronta(st, q) && !matta(c))).map(c => 'scarta ' + c);
};
bu.prova = { sceglie: scegli, cfg: [{ punti: 505 }], conta: st => st.fase === 'conta' || st.finita ? 0 : somma(st.segreto.mani.map(m => m.length)) + st.segreto.mazzo.length + st.monte.length + somma(st.segreto.pozzetti.map(p => p.length)) + somma(st.giochi.map(g => g.c.length)) - (st.nomi.length > 4 ? 162 : 108) };
T.scena.gioco(bu);
T.data.ramini = { gioco, puntiS, premio, attaccaS, libera };   // per le prove
}
