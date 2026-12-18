{
// Banca: i soldi di qualsiasi gioco da tavolo, senza banconote di carta da
// contare. Un conto per giocatore: si incassa dalla banca, si paga alla banca
// o a un altro giocatore. Le ultime mosse restano in vista e l'ultima si
// annulla. Tutto resta salvato (tavolata:banca) finché non si fa una nuova
// partita. Parole generiche: nessun gioco in scatola in particolare.
const g = {
  id: 'banca', min: 2, max: 10, name: 'Banca', color: 'mint', tool: true, meta: 'Per i giochi in scatola · i soldi senza banconote',
  icon: T.icon('<rect x="18" y="12" width="74" height="44" rx="9" opacity=".55"/><path fill-rule="evenodd" d="M17 34h66a9 9 0 0 1 9 9v32a9 9 0 0 1-9 9H17a9 9 0 0 1-9-9V43a9 9 0 0 1 9-9zM38 59a12 12 0 1 0 24 0a12 12 0 1 0-24 0z"/>')
};
const BASI = [0, 500, 1000, 1500, 2000, 5000, 10000, 20000];
const COL = ['lemon', 'sky', 'pink', 'lilac', 'orange', 'mint', 'sand', 'coral'];
const BANCA = -1;
// 1500 → "1.500", -200 → "−200"
const soldi = v => (v < 0 ? '−' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const salva = s => T.set('banca', s);

g.start = () => {
  const s = T.get('banca');
  if (s && s.nomi && s.nomi.length > 1) conti(s); else setup();
};

// ---- prima di cominciare: chi gioca e quanti soldi a testa
const setup = () => {
  const c = Object.assign({ n: 4, base: 1500 }, T.get('banca:opz', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(10, c.n)), 2, 10)}
    <div class="blk"><span>Soldi a testa all'inizio</span>${T.seg('base', BASI.map(v => [v, soldi(v)]), BASI.includes(c.base) ? c.base : 1500)}</div>
  </div><p class="nota">Ognuno ha il suo conto: niente banconote da contare, e la partita resta salvata.</p>`,
  `<button class="btn big" id="go">Apri la banca</button>`, false), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), base = +(T.segv('base') || 0);
      T.set('banca:opz', { n, base });
      const s = { nomi: T.names(n), saldi: Array(n).fill(base), mosse: [], base };
      salva(s); conti(s);
      T.tone(659, .08); setTimeout(() => T.tone(988, .12), 90);
    };
  });
};

// una mossa a parole: "Anna paga 28 a Bruno"
const chi = (s, i) => `<b>${T.esc(s.nomi[i])}</b>`;
const frase = (s, m) => m.da === BANCA ? `${chi(s, m.a)} incassa ${soldi(m.x)}`
  : m.a === BANCA ? `${chi(s, m.da)} paga ${soldi(m.x)} alla banca`
  : `${chi(s, m.da)} paga ${soldi(m.x)} ${T.ad(s.nomi[m.a])} ${chi(s, m.a)}`;
// verso 1 fa la mossa, verso -1 la disfa
const applica = (s, m, verso = 1) => {
  if (m.da !== BANCA) s.saldi[m.da] -= m.x * verso;
  if (m.a !== BANCA) s.saldi[m.a] += m.x * verso;
};

// ---- i conti: un riquadro per giocatore, si tocca chi incassa o paga
const conti = (s, prima) => {
  const ult = s.mosse.slice(-3).reverse();
  T.view(T.screen(g.name, `<p class="nota">Tocca chi <b>incassa</b> o chi <b>paga</b></p>
    <div class="conti">${s.nomi.map((nm, i) => `<button class="conto${s.saldi[i] < 0 ? ' sotto' : ''}" data-i="${i}" style="--c:var(--${COL[i % COL.length]})"><b>${T.esc(nm)}</b><span class="num">${T.odo(soldi(s.saldi[i]), prima ? soldi(prima[i]) : null)}</span></button>`).join('')}</div>
    ${ult.length ? `<ul class="mosse" aria-label="Ultime mosse">${ult.map((m, k) => `<li${k ? '' : ' class="ult"'}>${frase(s, m)}</li>`).join('')}</ul>` : ''}`,
  `<div class="pair"><button class="btn alt" id="annulla"${s.mosse.length ? '' : ' disabled'}>Annulla l'ultima</button><button class="btn alt" id="nuova">Tieni premuto: nuova</button></div>`, false), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelectorAll('.conto').forEach(b => b.onclick = () => importo(s, +b.dataset.i));
    el.querySelector('#annulla').onclick = () => {
      const m = s.mosse.pop();
      if (!m) return;
      const vecchi = s.saldi.slice();
      applica(s, m, -1); salva(s);
      T.avviso(`Annullata: ${frase(s, m)}`);
      T.tone(392, .1);
      conti(s, vecchi);
    };
    T.hold(el.querySelector('#nuova'), () => { T.set('banca', null); setup(); });
  });
};

// ---- quanto: il tastierino, poi incassa (dalla banca) o paga (a chi?)
const importo = (s, i) => {
  let x = '';
  T.view(T.screen(g.name, `<div class="conto solo" style="--c:var(--${COL[i % COL.length]})"><b>${T.esc(s.nomi[i])}</b><span>ha <span class="num">${soldi(s.saldi[i])}</span></span></div>
    <output class="importo num" id="imp" aria-live="polite">0</output>
    <div class="tasti-num">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k => `<button data-k="${k}"${k === '⌫' ? ' aria-label="Cancella"' : ''}>${k}</button>`).join('')}</div>`,
  `<div class="pair"><button class="btn su" id="inc" disabled>+ Incassa</button><button class="btn giu" id="paga" disabled>− Paga</button></div>
   <button class="btn alt" id="no">Torna ai conti</button>`, false), el => {
    el.querySelector('.stage').classList.add('alto');
    const out = el.querySelector('#imp'), inc = el.querySelector('#inc'), paga = el.querySelector('#paga');
    const mostra = () => { const v = +x || 0; out.textContent = soldi(v); inc.disabled = paga.disabled = !v; };
    el.querySelector('.tasti-num').addEventListener('click', e => {
      const k = e.target.closest('[data-k]');
      if (!k) return;
      const t = k.dataset.k;
      if (t === '⌫') x = x.slice(0, -1);
      else if ((x + t).replace(/^0+/, '').length <= 8) x = (x + t).replace(/^0+/, '');
      T.tone(700, .03, 'sine', .08);
      mostra();
    });
    inc.onclick = () => muovi(s, { da: BANCA, a: i, x: +x });
    paga.onclick = () => aChi(s, i, +x);
    el.querySelector('#no').onclick = () => conti(s);
  });
};

// ---- a chi paga: alla banca o a un altro giocatore
const aChi = (s, i, x) => T.view(T.screen(g.name, `<div class="who corto"><p class="lead">${T.esc(s.nomi[i])} paga</p><p class="n num">${soldi(x)}</p><p>A chi?</p></div>
    <div class="a-chi"><button class="banca" data-a="${BANCA}">Alla banca</button>${s.nomi.map((nm, j) => j === i ? '' : `<button data-a="${j}" style="--c:var(--${COL[j % COL.length]})">${T.esc(nm)}</button>`).join('')}</div>`,
  `<button class="btn alt" id="no">Torna indietro</button>`, false), el => {
  el.querySelector('.stage').classList.add('alto');
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => muovi(s, { da: i, a: +b.dataset.a, x }));
  el.querySelector('#no').onclick = () => importo(s, i);
});

const muovi = (s, m) => {
  const vecchi = s.saldi.slice();
  applica(s, m); s.mosse.push(m);
  if (s.mosse.length > 200) s.mosse.shift();
  salva(s);
  // soldi che entrano: suono che sale; soldi che escono verso la banca: scende
  const su = m.da === BANCA;
  T.tone(su ? 784 : 523, .07); setTimeout(() => T.tone(su ? 1175 : m.a === BANCA ? 392 : 784, .12), 80); T.buzz(20);
  if (m.da !== BANCA && s.saldi[m.da] < 0) T.avviso(`${T.esc(s.nomi[m.da])} è sotto zero`);
  conti(s, vecchi);
};

T.add(g);
}
