{
// Cucù (0.29.0), a scena, con le 40 carte napoletane: il gioco delle feste con una carta sola.
// La si tiene o la si scambia col vicino; alla fine la più bassa perde una vita. Il re non si scambia.
const VAL = 'A234567FCR', alta = k => VAL.indexOf(k[0]);
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
const cuori = n => n > 0 ? '♥\uFE0E'.repeat(n) : 'fuori';
const carta = (k, w, c = '') => `<span class="oc np${c}" style="--w:${w}px" role="img" aria-label="${T.nap.nome(k)}">${T.nap.svg(k)}</span>`;

const g = {
  id: 'cucu', min: 3, max: 16, name: 'Cucù', color: 'lilac', meta: 'Da 3 a 16 · una carta sola: la tieni o la scambi?',
  icon: T.icon('<path d="M50 8L92 40V88a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5V40zM50 34a21 21 0 1 0 0 42 21 21 0 0 0 0-42z" fill-rule="evenodd"/><path d="M50 43v13l9 6" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>'),
  rules: '<ol><li>Una carta a testa: guardala solo tu. La più bassa è l\'<b>asso</b>, la più alta il <b>re</b>.</li><li>A turno: <b>tieni</b> la carta, o la <b>scambi</b> con chi viene dopo, che non può dire di no. L\'ultimo scambia col mazzo.</li><li>Chi ha il <b>re</b> dice <b>«Cucù!»</b> e lo scambio non si fa.</li><li>Alla fine si scoprono tutte: la più <b>bassa</b> perde una vita. Vince l\'ultimo che resta.</li></ol>',
  cosa: 'vedono la carta sul loro'
};
g.righe = c => T.segAuto('Quante vite?', 'v', [[1, '1'], [2, '2'], [3, '3'], [5, '5']], c.v);
g.auto = { v: [[0, 3], [8, 2], [12, 1]] };
g.leggi = () => ({ v: +(T.segv('v') || 3) });

const inGioco = st => st.nomi.map((_, k) => k).filter(k => st.vite[k] > 0 && !(st.via || []).includes(k));
const mano = st => {
  const qui = inGioco(st);
  // dà le carte uno diverso ogni volta: gioca per ultimo, e può cambiare col mazzo
  do st.da = (st.da + 1) % st.nomi.length; while (!qui.includes(st.da));
  const i = qui.indexOf(st.da), mazzo = T.shuffle(T.nap.tutte);
  st.ordine = [...qui.slice(i + 1), ...qui.slice(0, i + 1)];
  st.segreto = { c: st.nomi.map((_, k) => qui.includes(k) ? mazzo.pop() : null), mazzo };
  st.fatto = st.nomi.map(() => ''); st.perde = st.carte = null; st.mano++;
  st.tocca = st.ordine[0]; st.fase = 'copri'; st.log = `Le carte le ha date ${st.nomi[st.da]}`;
  return true;
};
g.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, vite: nomi.map(() => cfg.v), da: T.rnd(nomi.length), mano: 0, vinte: prima ? prima.vinte : nomi.map(() => 0) }; mano(st); return st; };
// chi arriva a metà entra dalla mano dopo, con le vite di chi ne ha di meno
g.aggiungi = (st, nome) => { st.vite.push(Math.max(1, Math.min(...st.vite.filter(Boolean)))); st.nomi.push(nome); st.fatto.push('dopo'); st.vinte.push(0); st.segreto.c.push(null); if (st.carte) st.carte.push(null); };
g.privato = (st, j) => st.segreto.c[j === null ? st.tocca : j] || null;
const scopri = st => {
  const c = st.segreto.c, qui = st.ordine, min = Math.min(...qui.map(k => alta(c[k]))), giu = qui.filter(k => alta(c[k]) === min);
  st.carte = c.slice();
  // tutti con la stessa carta: non perde nessuno
  st.perde = giu.length === qui.length ? [] : giu;
  st.perde.forEach(k => { st.vite[k]--; });
  st.tocca = undefined; st.fase = 'scopri'; st.suono = 'no';
  return true;
};
const avanti = st => {
  const k = st.ordine[st.ordine.indexOf(st.tocca) + 1];
  if (k === undefined) return scopri(st);
  st.tocca = k; st.fase = 'copri';
  return true;
};
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  if (st.fase === 'scopri') {
    if (x !== 'ok' || !capo) return;
    const l = inGioco(st);
    if (l.length > 1) return mano(st);
    st.vince = l.length ? l[0] : st.ordine.find(k => st.vite[k] > 0) ?? st.ordine[0];
    st.vinte[st.vince]++; st.fase = 'fine'; st.finita = true; st.suono = 'vince';
    return true;
  }
  const k = st.tocca, nome = st.nomi[k], { c, mazzo } = st.segreto;
  if (x === 'salta') { st.fatto[k] = 'tiene'; st.log = `${nome} tiene`; return avanti(st); }
  if (!T.tua(st, j)) return;
  if (x === 'vedi') { if (j !== null || st.fase !== 'copri') return; st.fase = 'mano'; return true; }
  if (st.fase === 'preso') return x === 'ok' && avanti(st);
  if (j === null && st.fase !== 'mano') return;
  if (x === 'tengo') { st.fatto[k] = 'tiene'; st.log = `${nome} *tiene* la sua`; st.suono = 'tic'; return avanti(st); }
  if (x !== 'scambio' || alta(c[k]) === 9) return;
  const v = st.ordine[st.ordine.indexOf(k) + 1], altra = v === undefined ? mazzo[mazzo.length - 1] : c[v];
  if (alta(altra) === 9) {
    st.fatto[k] = 'cucù!'; st.suono = 'boom'; st.log = v === undefined ? `*Cucù!* Dal mazzo esce un re: ${nome} resta con la sua` : `*Cucù!* ${st.nomi[v]} ha il re: ${nome} resta con la sua`;
  } else {
    if (v === undefined) c[k] = mazzo.pop(); else [c[k], c[v]] = [c[v], c[k]];
    st.fatto[k] = 'scambia'; st.suono = 'tic'; st.log = v === undefined ? `${nome} ha cambiato col *mazzo*` : `${nome} ha scambiato con *${st.nomi[v]}*`;
  }
  // col telefono solo chi ha scambiato guarda la carta nuova prima di passarlo
  if (j === null) { st.fase = 'preso'; return true; }
  return avanti(st);
};

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
g.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">Vince</p><p class="n">${T.esc(st.nomi[st.vince])}</p><p>dopo ${st.mano} ${st.mano === 1 ? 'mano' : 'mani'}</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  const testa = `<p class="fase giorno">Mano ${st.mano}</p>`;
  if (st.fase === 'scopri') {
    const n = st.ordine.length, w = n > 8 ? 52 : n > 3 ? 68 : 86;
    return [`${testa}<div class="who corto">${st.perde.length ? `<p class="lead">${st.perde.length > 1 ? 'Perdono' : 'Perde'} una vita</p><p class="n">${elenco(st.perde.map(k => T.esc(st.nomi[k])))}</p>` : '<p class="n">Tutti uguali!</p><p>Non perde nessuno</p>'}</div><div class="cu-giro">${st.ordine.map((k, i) => `<div class="${st.perde.includes(k) ? 'giu' : ''}" style="--i:${i}">${carta(st.carte[k], w, st.perde.includes(k) ? ' perde' : '')}<b>${T.esc(st.nomi[k])}</b><span>${cuori(st.vite[k])}</span></div>`).join('')}</div>`,
    capo ? `<button class="btn big" id="ok" data-x="ok">${inGioco(st).length > 1 ? 'Un\'altra mano' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  }
  const tavolo = `<ul class="sm-tav cu-tav${st.nomi.length > 6 ? ' tanti' : ''}">${[...st.ordine, ...st.nomi.map((_, k) => k).filter(k => !st.ordine.includes(k))].map(k => `<li class="${k === st.tocca ? 'ora' : ''}${st.vite[k] > 0 ? '' : ' no'}"><p><b>${T.esc(st.nomi[k])}</b><span>${cuori(st.vite[k])}</span></p><p class="cu-f">${st.vite[k] > 0 ? st.fatto[k] === 'dopo' ? 'entra dopo' : st.fatto[k] || (k === st.da ? 'dà le carte' : '…') : ''}</p></li>`).join('')}</ul>`;
  const frase = `<p class="frase">${T.detto(st.log)}</p>`;
  if (j === null && st.fase === 'copri') return [`${testa}${tavolo}${frase}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.tocca])}</p><p class="n">${T.esc(st.nomi[st.tocca])}</p></div>`,
    '<button class="btn big" id="vedi" data-x="vedi">Vedi la tua carta</button>', alto];
  const mia = T.tua(st, j), k = j === null ? st.tocca : j;
  if (!st.mio) return [`${testa}${tavolo}${frase}<div class="who corto"><p class="n">${st.vite[k] > 0 ? 'Entri dalla prossima mano' : 'Sei fuori'}</p>${st.vite[k] > 0 ? '' : '<p>Guarda chi vince</p>'}</div>`, T.toccaRiga(st), alto];
  const v = st.ordine[st.ordine.indexOf(k) + 1], re = alta(st.mio) === 9;
  const mostra = `<div class="sm-mia">${carta(st.mio, 118, st.fase === 'preso' ? ' nuova' : '')}</div>`;
  if (st.fase === 'preso') return [`${testa}${frase}${mostra}<p class="sm-tot">${st.fatto[k] === 'scambia' ? 'Ecco la tua carta nuova' : 'Resti con questa'}</p>`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>', alto];
  // in tanti la propria carta viene prima della tavolata, se no finisce sotto allo schermo
  const sotto = j !== null && st.nomi.length > 6;
  return [`${testa}${j === null || sotto ? '' : tavolo}${frase}${mostra}${re ? '<p class="nota">Hai il <b>re</b>: nessuno te lo può togliere</p>' : mia && v === undefined ? '<p class="nota">Sei l\'ultimo: puoi cambiare col <b>mazzo</b></p>' : ''}${sotto ? tavolo : ''}`,
    !mia ? T.toccaRiga(st) : re ? '<button class="btn big" id="tengo" data-x="tengo">Tengo il re</button>'
      : `<div class="duo2"><button class="btn big" id="tengo" data-x="tengo">Tengo</button><button class="btn big alt" id="scambio" data-x="scambio">Scambio<small>${v === undefined ? 'col mazzo' : `con ${T.esc(st.nomi[v])}`}</small></button></div>`, alto];
};
T.scena.gioco(g);
}
