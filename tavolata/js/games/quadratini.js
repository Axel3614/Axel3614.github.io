{
// I quadratini (0.29.0), a scena: il gioco del quaderno. Una riga a testa; chi chiude un quadrato lo prende e tira ancora
const COL = ['lemon', 'sky', 'pink', 'mint'], P = 100, M = 14;
const g = {
  id: 'quadratini', min: 2, max: 4, name: 'I quadratini', color: 'sky', meta: 'Da 2 a 4 · chi chiude il quadrato lo prende',
  icon: T.icon('<rect x="20" y="20" width="30" height="30" rx="3"/><path d="M20 20h60v60H20zM50 20v60M20 50h60" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="30 0" opacity=".55"/><g><circle cx="20" cy="20" r="8"/><circle cx="50" cy="20" r="8"/><circle cx="80" cy="20" r="8"/><circle cx="20" cy="50" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="80" cy="50" r="8"/><circle cx="20" cy="80" r="8"/><circle cx="50" cy="80" r="8"/><circle cx="80" cy="80" r="8"/></g>'),
  rules: '<ol><li>A turno si tocca lo spazio fra due puntini vicini: si disegna una <b>riga</b>.</li><li>Chi mette la quarta riga <b>chiude il quadrato</b>: lo prende e gioca ancora.</li><li>Quando le righe sono finite vince chi ha <b>più quadrati</b>. Attenti a non regalare il terzo lato!</li></ol>',
  cosa: 'vedono il foglio e tirano le righe dal loro'
};
g.righe = c => `<div class="blk"><span>Quanto è grande il foglio?</span>${T.seg('l', [[4, '4 × 4: veloce'], [5, '5 × 5'], [6, '6 × 6']], c.l || 5)}</div>`;
g.leggi = () => ({ l: +(T.segv('l') || 5) });
// le righe: 'o' orizzontali (l per ognuna delle l+1 file), 'v' verticali (l+1 per ognuna delle l file)
g.inizia = (cfg, nomi, prima) => { const l = cfg.l; return { cfg, nomi, o: Array(l * (l + 1)).fill(-1), v: Array(l * (l + 1)).fill(-1), q: Array(l * l).fill(-1), punti: nomi.map(() => 0), vinte: prima ? prima.vinte : nomi.map(() => 0), tocca: T.rnd(nomi.length), fase: 'gioca', ult: '' }; };
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); st.vinte.push(0); };
// i quattro lati del quadrato k
const lati = (l, k) => { const r = Math.floor(k / l), c = k % l; return [['o', r * l + c], ['o', (r + 1) * l + c], ['v', r * (l + 1) + c], ['v', r * (l + 1) + c + 1]]; };
g.mossa = (st, j, x) => {
  if (st.finita) return;
  if (x === 'salta') { st.tocca = T.dopo(st, st.tocca); return true; }
  const [, d, n] = /^([ov]) (\d{1,2})$/.exec(x) || [], l = st.cfg.l;
  if (!d || !T.tua(st, j) || st[d][n] !== -1) return;
  st[d][n] = st.tocca; st.ult = x;
  const presi = st.q.map((_, k) => k).filter(k => st.q[k] < 0 && lati(l, k).every(([a, i]) => st[a][i] >= 0));
  presi.forEach(k => { st.q[k] = st.tocca; }); st.punti[st.tocca] += presi.length; st.suono = presi.length ? 'si' : 'tic';
  if (st.q.includes(-1)) { if (!presi.length) st.tocca = T.dopo(st, st.tocca); return true; }
  const top = Math.max(...st.punti); st.vincono = st.nomi.map((_, k) => k).filter(k => st.punti[k] === top); st.vincono.forEach(k => { st.vinte[k]++; });
  st.fase = 'fine'; st.finita = true; st.tocca = undefined; st.suono = 'vince';
  return true;
};
g.scena = (st, j, capo) => {
  const l = st.cfg.l, L = l * P + M * 2, mia = !st.finita && T.tua(st, j), c = k => `var(--${COL[k]})`;
  const riga = (d, i) => {
    const w = d === 'o' ? l : l + 1, a = i % w * P + M, b = Math.floor(i / w) * P + M, [x2, y2] = d === 'o' ? [a + P, b] : [a, b + P], di = st[d][i], mx = (a + x2) / 2, my = (b + y2) / 2;
    if (di >= 0) return `<line x1="${a}" y1="${b}" x2="${x2}" y2="${y2}" style="stroke:${c(di)}"${st.ult === `${d} ${i}` ? ' class="ult"' : ''}/>`;
    // il pezzo da toccare è un rombo: copre tutto lo spazio fino al centro dei quadrati vicini
    return `<g${mia ? ` data-x="${d} ${i}" role="button" aria-label="Riga ${d === 'o' ? 'orizzontale' : 'verticale'} ${i + 1}"` : ''}><polygon points="${a},${b} ${d === 'o' ? `${mx},${my - P / 2}` : `${mx + P / 2},${my}`} ${x2},${y2} ${d === 'o' ? `${mx},${my + P / 2}` : `${mx - P / 2},${my}`}"/><line class="vuota" x1="${a}" y1="${b}" x2="${x2}" y2="${y2}"/></g>`;
  };
  const foglio = `<svg class="qd${st.finita ? ' fatto' : ''}" viewBox="0 0 ${L} ${L}" role="group" aria-label="Il foglio">${st.q.map((p, k) => p < 0 ? '' : `<g class="preso" style="fill:${c(p)}"><rect x="${k % l * P + M + 9}" y="${Math.floor(k / l) * P + M + 9}" width="82" height="82" rx="14"/><text x="${k % l * P + M + 50}" y="${Math.floor(k / l) * P + M + 66}">${T.esc([...st.nomi[p].trim()][0] || '?').toUpperCase()}</text></g>`).join('')}${['v', 'o'].map(d => st[d].map((_, i) => riga(d, i)).join('')).join('')}${Array.from({ length: (l + 1) ** 2 }, (_, i) => `<circle cx="${i % (l + 1) * P + M}" cy="${Math.floor(i / (l + 1)) * P + M}" r="10"/>`).join('')}</svg>`;
  const conti = `<ul class="res qd-p">${st.nomi.map((x, k) => `<li class="${k === st.tocca || st.finita && st.vincono.includes(k) ? 'ora' : ''}" style="--p:${c(k)}">${T.esc(x)} <b class="num">${st.punti[k]}</b></li>`).join('')}</ul>`;
  if (st.finita) return [`<div class="who corto"><p class="lead">${st.vincono.length > 1 ? 'Pari fra' : 'Vince'}</p><p class="n">${st.vincono.map(k => T.esc(st.nomi[k])).join(' e ')}</p></div>${conti}${foglio}`, T.fineTasti(capo)];
  return [`${conti}<div class="spazio">${foglio}</div>`, mia ? `<p class="tocca">${j === null ? `Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}: tira una riga` : 'Tocca a te: tira una riga'}</p>` : T.toccaRiga(st)];
};
T.scena.gioco(g);
}
