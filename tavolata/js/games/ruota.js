{
const g = {
  id: 'ruota', min: 2, max: 30, name: 'Ruota delle lettere', color: 'sky', meta: 'Da 2 · parole contro il tempo',
  icon: T.icon('<circle cx="50" cy="50" r="13"/>' + [...Array(10).keys()].map(i => { const a = i * Math.PI / 5; return `<circle cx="${(50 + 36 * Math.cos(a)).toFixed(1)}" cy="${(50 + 36 * Math.sin(a)).toFixed(1)}" r="9"/>`; }).join('')),
  rules: '<ol><li>Esce una categoria, per esempio “Un animale”.</li><li>Chi è di turno dice una parola della categoria che inizia con una lettera ancora libera, poi tocca quella lettera.</li><li>La lettera si spegne e tocca al prossimo, con il tempo che riparte.</li><li>Se il tempo finisce prima che tocchi una lettera, sei fuori.</li><li>L’ultimo che resta vince il round, e il primo a <b>3 round</b> vince la partita. Se finiscono le lettere si riparte con un’altra categoria e meno secondi.</li></ol>'
};

g.righe = c => `<div class="blk"><span>Secondi per turno</span>${T.seg('t', [[6, '6'], [8, '8'], [10, '10'], [15, '15']], c.t || 10)}</div>`;
g.sotto = '<p class="lead">Di\' una parola della categoria che inizia con una lettera libera, poi tocca la lettera.</p>';
g.cosa = 'vedono la ruota e giocano dal loro';
g.leggi = () => ({ t: +(T.segv('t') || 10) });

const L = T.data.lettere, VINCE = 3;
// lettere tutte accese e categoria nuova: con la stessa si ripeterebbero le parole già dette (l'utente, 2026-12-24)
const gira = st => { st.libere = L.join(''); st.cat = T.deck('ruota', T.data.ruota).next(); st.viste = [['ruota', st.cat]]; };
const round = st => {
  st.vivi = st.nomi.map((_, i) => i).filter(i => !(st.via || []).includes(i));
  st.tocca = T.pick(st.vivi); gira(st);
  st.sec = st.cfg.t; st.fase = 'pronto'; st.msg = ''; st.fine = null;
  return true;
};
g.inizia = (cfg, nomi) => { const st = { cfg, nomi, vinti: nomi.map(() => 0) }; round(st); return st; };
// chi arriva a round cominciato gioca dal prossimo
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.vinti.push(0); };
const passa = st => { st.tocca = T.dopo(st, st.tocca, x => st.vivi.includes(x)); };
const pronto = (st, msg) => { st.fase = 'pronto'; st.fine = null; st.msg = msg; return true; };
const fuori = st => {
  const via = st.tocca;
  passa(st); st.vivi = st.vivi.filter(x => x !== via); st.suono = 'no';
  if (st.vivi.length > 1) return pronto(st, `${st.nomi[via]} è fuori!`);
  st.vince = st.vivi[0]; st.fine = null; st.fase = 'round'; st.finita = ++st.vinti[st.vince] >= VINCE; st.suono = 'vince';
  return true;
};
g.mossa = (st, j, x) => {
  if (st.fase === 'round') return x === 'round' && round(st);
  if (x === 'salta') return fuori(st);
  if (st.fase === 'pronto') { if (x !== 'via' || !T.tua(st, j)) return; st.fase = 'gioca'; st.dura = st.sec * 1000; st.fine = Date.now() + st.dura; return true; }
  if (x === 'tempo') return fuori(st);
  if (!T.tua(st, j) || String(x).length !== 1 || !st.libere.includes(x)) return;
  st.libere = st.libere.replace(x, ''); st.suono = 'tic';
  passa(st);
  if (!st.libere) { gira(st); st.sec = Math.max(4, st.sec - 2); return pronto(st, `Lettere finite! Categoria nuova, ${st.sec} secondi.`); }
  st.fine = Date.now() + st.dura;
  return true;
};

g.scena = (st, j, capo) => {
  const mia = T.tua(st, j), chi = T.esc(st.nomi[st.tocca]), cat = T.esc(st.cat);
  if (st.fase === 'round') return [`<div class="who"><p class="lead">${st.finita ? 'Vince la partita' : 'Vince il round'}</p><p class="n">${T.esc(st.nomi[st.vince])}</p><p>Categoria: ${cat}</p></div>
    <p class="fase giorno">${st.finita ? 'Round vinti' : `Vince chi arriva a ${VINCE}`}</p>${T.punteggi(st, st.vinti, st.vince)}`,
  st.finita ? T.fineTasti(capo) : '<button class="btn big" id="again" data-x="round">Nuovo round</button>' + (capo ? '<button class="btn alt" id="set" data-x="set">Impostazioni</button>' : '')];
  const gioca = st.fase === 'gioca';
  const ruota = L.map((l, i) => {
    const a = i / L.length * 2 * Math.PI - Math.PI / 2;
    return `<button class="l" data-l="${l}" data-x="${l}" style="left:${(50 + 41 * Math.cos(a)).toFixed(2)}%;top:${(50 + 41 * Math.sin(a)).toFixed(2)}%"${st.libere.includes(l) ? '' : ' disabled'}>${l}</button>`;
  }).join('');
  // in gioco cambiano solo i pezzi vivi: la ruota non salta a ogni lettera
  return [`<div class="cat">${cat}</div>
     <div class="turn" data-vivo>${gioca || !st.msg ? '' : `<span id="tm">${T.esc(st.msg)}</span>`}${mia && j !== null ? '<b id="tn">Tocca a te!</b>' : `<span>Tocca ${T.ad(st.nomi[st.tocca])}</span><b id="tn">${chi}</b>`}</div>
     <div class="wheel"><div data-vivo>${ruota}</div><div class="mid" id="mid" data-p><span id="sec" data-fine>${gioca ? '' : st.sec | 0}</span></div></div>
     <p class="out" data-vivo>${st.nomi.map((x, i) => st.vivi.includes(i) ? T.esc(x) : `<s>${T.esc(x)}</s>`).join(' · ')}</p>`,
  gioca ? '' : mia ? '<button class="btn big" id="go" data-x="via">Via!</button>' : T.toccaRiga(st)];
};

T.scena.gioco(g);
}
