{
// A occhio e croce e Prima o dopo? (0.27.0), a scena: numeri e date da indovinare, senza saperli.
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
const anno = n => n < 0 ? `${-n} a.C.` : String(n);
// 384400 → 384.400, ma gli anni senza punto
const cifre = (st, n) => /^In che anno/.test(st.d) ? String(n) : n.toLocaleString('it-IT', { useGrouping: 'always' });

// ================= A occhio e croce: ognuno dice un numero, vince chi va più vicino =================
const oc = {
  id: 'occhio', min: 2, max: 16, name: 'A occhio e croce', color: 'orange', meta: 'Da 2 a 16 · un numero a testa, vince il più vicino',
  icon: T.icon('<path d="M50 22c24 0 40 18 46 28-6 10-22 28-46 28S10 60 4 50c6-10 22-28 46-28zM50 33a17 17 0 1 0 0 34 17 17 0 0 0 0-34z" fill-rule="evenodd"/><circle cx="50" cy="50" r="8"/>'),
  rules: '<ol><li>Una domanda con un <b>numero</b> per risposta: nessuno lo sa di preciso.</li><li>Ognuno dice il suo, <b>a occhio</b>. Due numeri uguali? Vanno bene.</li><li><b>2 punti</b> a chi va più vicino, <b>5</b> se lo indovina preciso.</li></ol>',
  cosa: 'scrivono il numero sul loro'
};
oc.righe = c => T.segAuto('Quante domande?', 'giri', [[5, '5'], [8, '8'], [12, '12']], c.giri);
oc.auto = { giri: [[0, 8], [10, 6]] };
oc.leggi = () => ({ giri: +(T.segv('giri') || 8) });
const domanda = st => {
  const c = T.deck('numeri', T.data.numeri).next();
  Object.assign(st, { fase: 'scrivi', giro: st.giro + 1, d: c[0], u: c[2], detto: st.nomi.map(() => false), turno: 0, segreto: { c, n: c[1], l: st.nomi.map(() => null) } });
  return true;
};
oc.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0 }; domanda(st); return st; };
oc.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); st.detto.push(false); (st.segreto.l || st.l).push(null); if (st.l) st.p.push(0); };
oc.mancano = st => st.fase === 'scrivi' ? st.nomi.flatMap((_, k) => st.detto[k] || (st.via || []).includes(k) ? [] : [k]) : [];
const svela = st => {
  const { n, l } = st.segreto, dist = l.map(x => x === null ? Infinity : Math.abs(x - n)), min = Math.min(...dist);
  st.viste = [['numeri', st.segreto.c]];
  st.giusto = n; st.l = l; st.p = dist.map(d => d === min && min < Infinity ? d ? 2 : 5 : 0);
  st.p.forEach((x, k) => { st.punti[k] += x; });
  st.fase = 'esito'; st.suono = 'si'; st.segreto = {};
  return true;
};
oc.mossa = (st, j, x, capo) => {
  if (st.fase === 'scrivi') {
    if (x === 'salta') return svela(st);
    if (x === 'indietro') { if (j !== null || !st.turno) return; st.turno--; st.detto[st.turno] = false; st.segreto.l[st.turno] = null; return true; }
    const k = j === null ? st.turno : j, n = /^n \d{1,9}$/.test(x) ? +x.slice(2) : -1;
    if (n < 0) return;
    st.segreto.l[k] = n; st.detto[k] = true; st.suono = 'tic';
    if (j === null) { st.turno++; return st.turno < st.nomi.length || svela(st); }
    return oc.mancano(st).length ? 'resta' : svela(st);
  }
  if (x !== 'ok' || !capo || st.fase !== 'esito') return;
  if (st.giro < st.cfg.giri) { st.l = st.p = null; return domanda(st); }
  st.fase = 'fine'; st.finita = true; st.suono = 'vince';
  return true;
};
const vinto = st => {
  const top = Math.max(...st.punti), w = st.nomi.filter((_, k) => st.punti[k] === top);
  return `<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(T.esc))}</p></div>${T.punteggi(st, st.punti, st.punti.indexOf(top))}`;
};
oc.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [vinto(st), T.fineTasti(capo)];
  const testa = `<p class="fase giorno">Domanda ${st.giro} di ${st.cfg.giri}</p><div class="card scheda" style="--c:var(--orange)"><span class="t">${T.esc(st.d)}</span></div>`, u = st.u ? ` ${T.esc(st.u)}` : '';
  if (st.fase === 'esito') {
    const ord = st.nomi.map((_, k) => k).filter(k => st.l[k] !== null).sort((a, b) => Math.abs(st.l[a] - st.giusto) - Math.abs(st.l[b] - st.giusto));
    return [`${testa}<div class="who corto"><p class="lead">Risposta</p><p class="n">${cifre(st, st.giusto)}${u}</p></div>
      <ul class="res colonna tre">${ord.map(k => `<li class="${st.p[k] ? 'y' : ''}"><span>${T.esc(st.nomi[k])}</span><b>${cifre(st, st.l[k])}</b><span>${st.p[k] ? `+${st.p[k]} = ` : ''}${st.punti[k]}</span></li>`).join('')}</ul>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', el => { el.querySelector('.stage').classList.add('alto'); }];
  }
  const k = j === null ? st.turno : j, manca = oc.mancano(st);
  // un campo solo per tutti: cambia chi parla
  return [`${testa}<label class="blk"><span>${j === null ? `Che numero dice ${T.esc(st.nomi[k])}?` : 'Il tuo numero'}${u && ` <small>in${u}</small>`}</span><input class="campo cifra" id="cifra" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="0"></label>
    ${j === null ? '' : `<p class="nota" data-vivo>${st.detto[j] ? 'Mandato! Puoi ancora cambiarlo.<br>' : ''}${manca.length && manca.length < st.nomi.length ? `Manca${manca.length > 1 ? 'no' : ''} ${elenco(manca.map(q => `<b>${q === j ? 'il tuo' : T.esc(st.nomi[q])}</b>`))}` : ''}</p>`}`,
  `<button class="btn big" id="ok" disabled>Dico questo</button>${j === null && k ? '<button class="btn alt" id="indietro" data-x="indietro">Torna indietro di uno</button>' : ''}`,
  (el, tocca) => {
    const c = el.querySelector('#cifra'), ok = el.querySelector('#ok');
    // i puntini delle migliaia mentre si scrive: 384400 → 384.400
    c.oninput = () => { const n = c.value.replace(/\D/g, '').slice(0, 9); c.value = n && cifre(st, +n); ok.disabled = !n; };
    ok.onclick = () => { const n = c.value.replace(/\D/g, ''); if (!n) return; ok.disabled = true; ok.dataset.fermo = 1; tocca('n ' + n); };
    c.onkeydown = e => { if (e.key === 'Enter') ok.click(); };
    el.querySelector('.stage').classList.add('alto');
  }];
};
T.scena.gioco(oc);

// ================= Prima o dopo?: ogni fatto al suo posto nella fila del tempo =================
const LUNGA = 5;   // più di così la fila non sta sullo schermo: escono i più vecchi arrivati
const pd = {
  id: 'primadopo', min: 2, max: 16, name: 'Prima o dopo?', color: 'lilac', meta: 'Da 2 a 16 · metti i fatti in fila nel tempo',
  icon: T.icon('<path d="M6 46h88v8H6z"/><circle cx="22" cy="50" r="12"/><circle cx="50" cy="50" r="12" opacity=".5"/><circle cx="78" cy="50" r="12"/>'),
  rules: '<ol><li>In mezzo c\'è un fatto con il suo <b>anno</b>.</li><li>A turno ne arriva uno nuovo, senza anno: tocca <b>dove va</b>, prima o dopo gli altri.</li><li>Giusto? <b>1 punto</b>. La fila si allunga e diventa più difficile. Vince chi arriva primo al traguardo.</li></ol>',
  cosa: 'mettono i fatti in fila dal loro'
};
pd.righe = c => T.segAuto('Punti per vincere', 'fino', [[3, '3'], [5, '5'], [8, '8']], c.fino);
pd.auto = { fino: [[0, 5], [6, 4], [9, 3], [13, 2]] };
pd.leggi = () => ({ fino: +(T.segv('fino') || 5) });
const evento = () => T.deck('eventi', T.data.eventi).next();
const altro = st => {
  let e;
  do e = evento(); while (st.fila.some(x => x[1] === e[1]));
  st.segreto = { a: e[1] }; st.e = e[0]; st.fase = 'metti'; st.giusto = null; st.qui = -1;
  return true;
};
pd.inizia = (cfg, nomi) => {
  const st = { cfg, nomi, punti: nomi.map(() => 0), tocca: T.rnd(nomi.length), fila: [], ordine: [] };
  const e = evento();
  st.fila.push(e); st.ordine.push(e[1]);
  altro(st);
  return st;
};
pd.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); };
pd.mossa = (st, j, x, capo) => {
  const passa = () => { st.tocca = T.dopo(st, st.tocca); return altro(st); };
  if (x === 'salta') return passa();
  if (st.fase === 'visto') return x === 'ok' && (capo || T.tua(st, j)) && passa();
  if (st.fase !== 'metti' || !T.tua(st, j)) return;
  const q = /^m \d$/.test(x) ? +x.slice(2) : -1, a = st.segreto.a;
  if (q < 0 || q > st.fila.length) return;
  const vero = st.fila.filter(e => e[1] < a).length;
  st.viste = [['eventi', [st.e, a]]];
  st.giusto = q === vero; st.fila.splice(vero, 0, [st.e, a]); st.ordine.push(a); st.qui = a; st.segreto = {};
  if (st.fila.length > LUNGA) { const v = st.ordine.shift(); st.fila = st.fila.filter(e => e[1] !== v); }
  st.fase = 'visto'; st.suono = st.giusto ? 'si' : 'no';
  if (st.giusto && ++st.punti[st.tocca] >= st.cfg.fino) { st.fase = 'fine'; st.finita = true; st.suono = 'vince'; }
  return true;
};
pd.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [vinto(st), T.fineTasti(capo)];
  const mia = T.tua(st, j), nome = st.nomi[st.tocca], metti = st.fase === 'metti';
  const posto = q => metti ? `<button class="posto" data-q="${q}"${mia ? '' : ' disabled'} aria-label="Mettilo qui"></button>` : '';
  return [`<div class="card scheda" style="--c:var(--lilac)"><span class="k">${metti ? 'Quando è successo?' : st.giusto ? 'Giusto!' : 'Era più in là'}</span><span class="t">${T.esc(st.e)}${metti ? '' : `: ${anno(st.qui)}`}</span></div>
    <div class="fila${metti && mia ? ' aperta' : ''}">${posto(0)}${st.fila.map((e, q) => `<div class="fatto${e[1] === st.qui && !metti ? st.giusto ? ' si' : ' no' : ''}"><b>${anno(e[1])}</b><span>${T.esc(e[0])}</span></div>${posto(q + 1)}`).join('')}</div>${T.punteggi(st, st.punti, st.tocca)}`,
  metti ? mia ? '<button class="btn big" id="ok" disabled>Tocca dove va</button>' : T.toccaRiga(st)
    : mia || capo ? `<button class="btn big" id="ok" data-x="ok">Tocca ${T.ad(st.nomi[T.dopo(st, st.tocca)])} ${T.esc(st.nomi[T.dopo(st, st.tocca)])}</button>` : T.toccaRiga(st),
  (el, tocca) => {
    el.querySelector('.stage').classList.add('alto');
    if (!metti || !mia) return;
    const ok = el.querySelector('#ok'), l = [...el.querySelectorAll('.posto')];
    let q = -1;
    l.forEach((b, i) => b.onclick = () => {
      q = i; T.tone(520, .05); l.forEach(x => x.classList.toggle('qui', x === b));
      const prima = st.fila[i], dopo = st.fila[i - 1];
      ok.disabled = false; ok.textContent = !dopo ? `Prima del ${anno(prima[1])}` : !prima ? `Dopo il ${anno(dopo[1])}` : `Tra ${anno(dopo[1])} e ${anno(prima[1])}`;
    });
    ok.onclick = () => { if (q < 0) return; ok.disabled = true; ok.dataset.fermo = 1; tocca('m ' + q); };
  }];
};
T.scena.gioco(pd);
}
