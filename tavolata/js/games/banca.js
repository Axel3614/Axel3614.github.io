{
// Banca: i soldi di qualsiasi gioco da tavolo, senza banconote di carta da
// contare. Un conto per giocatore: si incassa dalla banca, si paga alla banca
// o a un altro giocatore. Le ultime mosse restano in vista e l'ultima si
// annulla. Tutto resta salvato (tavolata:banca) finché non si fa una nuova
// partita. Parole generiche: nessun gioco in scatola in particolare.
const g = {
  id: 'banca', min: 2, max: 10, telefoni: true, name: 'Banca', color: 'mint', tool: true, meta: 'Per i giochi in scatola · i soldi senza banconote',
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
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(c.tel, '', 'Ognuno vede il suo conto sul suo telefono e paga da lì')}<div class="senza-tel">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(10, c.n)), 2, 10)}</div>
    <div class="blk"><span>Soldi a testa all'inizio</span>${T.seg('base', BASI.map(v => [v, soldi(v)]), BASI.includes(c.base) ? c.base : 1500)}</div>
  </div><p class="nota">Ognuno ha il suo conto: niente banconote da contare, e la partita resta salvata.</p>`,
  `<button class="btn big" id="go">Apri la banca</button>`, false), el => {
    el.querySelector('.stage').classList.add('alto');
    T.rete.tasto(el, '#go', 'Apri la banca');
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), base = +(T.segv('base') || 0), tel = T.on('tel');
      T.set('banca:opz', { n, base, tel });
      const via = s => { salva(s); conti(s); T.tone(659, .08); setTimeout(() => T.tone(988, .12), 90); };
      if (!tel) return via({ nomi: T.names(n), saldi: Array(n).fill(base), mosse: [], base });
      // con più telefoni i conti sono di chi è nella stanza; a ognuno arriva il suo posto
      T.rete.apri(g, 2, (nomi, ids, mio, stanza) => {
        const s = { nomi: nomi.map(x => [...x].slice(0, 14).join('')), saldi: Array(nomi.length).fill(base), mosse: [], base, tel: Date.now(), stanza, fatte: [] };
        ascoltaMosse(s); T.rete.ricorda(g);
        T.rete.tavolo(g, ids, j => ({ r: s.tel, j }));
        via(s);
      });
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
  const ult = s.mosse.slice(-3).reverse(), ctx = banca(s);
  T.view(T.screen(g.name, `${segno(ctx.r)}<p class="nota">Tocca chi <b>incassa</b> o chi <b>paga</b></p>
    <div class="conti">${s.nomi.map((nm, i) => `<button class="conto${s.saldi[i] < 0 ? ' sotto' : ''}" data-i="${i}" style="--c:var(--${COL[i % COL.length]})"><b>${T.esc(nm)}</b><span class="num" style="--n:${soldi(s.saldi[i]).length}">${T.odo(soldi(s.saldi[i]), prima ? soldi(prima[i]) : null)}</span></button>`).join('')}</div>
    ${ult.length ? `<ul class="mosse" aria-label="Ultime mosse">${ult.map((m, k) => `<li${k ? '' : ' class="ult"'}>${frase(s, m)}</li>`).join('')}</ul>` : ''}`,
  `<div class="pair"><button class="btn alt" id="annulla"${s.mosse.length ? '' : ' disabled'}>Annulla l'ultima</button><button class="btn alt" id="nuova">Tieni premuto: nuova</button></div>`, false), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelectorAll('.conto').forEach(b => b.onclick = () => importo(s, +b.dataset.i, ctx));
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
    if (ctx.r) T.rete.bacheca(s.tel, JSON.stringify([s.nomi, s.saldi, s.mosse.slice(-3).map(m => [m.da, m.a, m.x])]));
    return resta(ctx.r);
  });
};

// ---- quanto: il tastierino, poi incassa (dalla banca) o paga (a chi?)
// ctx: r la partita in stanza (0: telefono solo), via(mossa) la fa, torna() ai conti
const importo = (s, i, ctx) => {
  let x = '';
  T.view(T.screen(g.name, `${segno(ctx.r)}<div class="conto solo" style="--c:var(--${COL[i % COL.length]})"><b>${T.esc(s.nomi[i])}</b><span>ha <span class="num">${soldi(s.saldi[i])}</span></span></div>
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
    inc.onclick = () => ctx.via({ da: BANCA, a: i, x: +x });
    paga.onclick = () => aChi(s, i, +x, ctx);
    el.querySelector('#no').onclick = ctx.torna;
    return resta(ctx.r);
  });
};

// ---- a chi paga: alla banca o a un altro giocatore
const aChi = (s, i, x, ctx) => T.view(T.screen(g.name, `${segno(ctx.r)}<div class="who corto"><p class="lead">${T.esc(s.nomi[i])} paga</p><p class="n num">${soldi(x)}</p><p>A chi?</p></div>
    <div class="a-chi"><button class="banca" data-a="${BANCA}">Alla banca</button>${s.nomi.map((nm, j) => j === i ? '' : `<button data-a="${j}" style="--c:var(--${COL[j % COL.length]})">${T.esc(nm)}</button>`).join('')}</div>`,
  `<button class="btn alt" id="no">Torna indietro</button>`, false), el => {
  el.querySelector('.stage').classList.add('alto');
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => ctx.via({ da: i, a: +b.dataset.a, x }));
  el.querySelector('#no').onclick = () => importo(s, i, ctx);
  return resta(ctx.r);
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

// ---- ognuno col suo telefono (0.17.0): chi apre la stanza fa la banca e tiene tutti i conti,
// come col telefono solo; gli altri vedono il loro conto e da lì incassano o pagano. La loro
// mossa va in a/m<partita>_<posto>_<ora> («da,a,quanto», -1 la banca): la banca la controlla,
// la fa una volta sola (s.fatte resta salvato con i conti) e scrive i conti in bacheca.
let ascolto = null;   // { r: la partita, stop }: la banca o chi entra, in stanza
const segno = r => r ? `<i hidden data-banca="${r}"></i>` : '';
// cambiando schermata fuori dalla banca si smette di ascoltare
const resta = r => () => setTimeout(() => { if (r && ascolto && ascolto.r === r && !document.querySelector(`[data-banca="${r}"]`)) { ascolto.stop(); ascolto = null; } });
const banca = s => {
  const r = s.tel && ascolto && ascolto.r === s.tel ? s.tel : 0;
  return { r, via: m => muovi(s, m), torna: () => conti(s) };
};
let vivo = null;   // i conti della banca in stanza
const ascoltaMosse = s => {
  vivo = s;
  if (ascolto) ascolto.stop();
  const pre = `m${s.tel.toString(36)}_`;
  ascolto = { r: s.tel, stop: T.rete.pezzi(s.stanza, pre, v => {
    const vecchi = s.saldi.slice(), nuove = Object.keys(v).map(k => k.match(/^(m[0-9a-z]+_(\d+)_([0-9a-z]+))_0$/)).filter(x => x && !s.fatte.includes(x[1]))
      .sort((a, b) => parseInt(a[3], 36) - parseInt(b[3], 36));
    let fatte = 0;
    for (const [, k, j] of nuove) {
      const t = T.rete.intero(v, k + '_', s.tel);
      if (t == null) continue;
      s.fatte.push(k);
      // da fuori: i soldi suoi (alla banca o a un altro) o dalla banca a lui, una cifra intera
      const [da, a, x] = t.split(',').map(Number), i = +j, chi = y => Number.isInteger(y) && y >= 0 && y < s.nomi.length;
      if (!chi(i) || !Number.isInteger(x) || x <= 0 || x >= 1e9 || !(da === i && (a === BANCA || chi(a) && a !== i) || da === BANCA && a === i)) continue;
      applica(s, { da, a, x }); s.mosse.push({ da, a, x }); fatte++;
    }
    if (!fatte) return;
    s.fatte = s.fatte.slice(-500); s.mosse = s.mosse.slice(-200);
    salva(s); T.tone(784, .07);
    // sui conti si vede subito; se la banca sta scrivendo una cifra, la vede quando torna
    if (document.querySelector('.conti')) conti(s, vecchi);
    else T.rete.bacheca(s.tel, JSON.stringify([s.nomi, s.saldi, s.mosse.slice(-3).map(m => [m.da, m.a, m.x])]));
  }) };
};
// chi entra: il suo conto; i conti arrivano dalla bacheca (da fuori: tagliati e forzati a numeri, testi con T.esc)
g.tavolo = (d, stanza) => {
  const r = +d.r || 0, j = Math.abs(d.j | 0) % 10, num = v => Math.max(-1e9, Math.min(1e9, Math.round(+v) || 0));
  let st = null;
  const leggi = t => {
    let x = []; try { x = JSON.parse(t) || []; } catch (e) {}
    const nomi = (Array.isArray(x[0]) ? x[0] : []).slice(0, 10).map(v => String(v).slice(0, 14)), c = y => y === BANCA || y >= 0 && y < nomi.length;
    const mosse = (Array.isArray(x[2]) ? x[2] : []).slice(-3).filter(Array.isArray).map(m => ({ da: num(m[0]), a: num(m[1]), x: num(m[2]) })).filter(m => c(m.da) && c(m.a));
    return { nomi, saldi: nomi.map((_, i) => num(Array.isArray(x[1]) && x[1][i])), mosse };
  };
  const ctx = {
    r,
    via: m => { T.rete.pezzo(stanza, `m${r.toString(36)}_${j}_${Date.now().toString(36)}`, r, `${m.da},${m.a},${m.x}`).catch(() => T.avviso('Niente internet: la banca non l\'ha ricevuta, riprova')); T.buzz(20); mio(); },
    torna: () => mio()
  };
  const mio = prima => T.view(T.screen(g.name, segno(r) + (st && j < st.nomi.length ? `<div class="conto solo${st.saldi[j] < 0 ? ' sotto' : ''}" id="conto-mio" style="--c:var(--${COL[j % COL.length]})"><b>${T.esc(st.nomi[j])}</b><span class="num">${T.odo(soldi(st.saldi[j]), prima ? soldi(prima[j]) : null)}</span></div>
      ${st.mosse.length ? `<ul class="mosse" aria-label="Ultime mosse">${st.mosse.slice().reverse().map((m, k) => `<li${k ? '' : ' class="ult"'}>${frase(st, m)}</li>`).join('')}</ul>` : ''}
      <ul class="res">${st.nomi.map((nm, i) => i === j ? '' : `<li>${T.esc(nm)} <b class="num">${soldi(st.saldi[i])}</b></li>`).join('')}</ul>` : '<div class="who"><p class="lead">Un attimo…</p></div>'),
  st ? '<button class="btn big" id="go">Incassa o paga</button>' : '', false), el => {
    el.querySelector('.stage').classList.add('alto');
    const go = el.querySelector('#go');
    if (go) go.onclick = () => importo(st, j, ctx);
    return resta(r);
  });
  if (ascolto) ascolto.stop();
  ascolto = { r, stop: T.rete.leggiBacheca(stanza, (n, t) => {
    if (n !== r) return;
    const prima = st && st.saldi;
    st = leggi(t);
    if (prima && st.saldi[j] !== prima[j]) { const su = st.saldi[j] > prima[j]; T.tone(su ? 784 : 523, .07); setTimeout(() => T.tone(su ? 1175 : 392, .12), 80); T.buzz(20); }
    // sul conto si vede subito; mentre si scrive una cifra si aggiorna quando si torna
    if (!prima || document.getElementById('conto-mio')) mio(prima);
  }) };
  mio();
};

// chi fa la banca e ha ricaricato la pagina: i conti sono salvati, si torna ad ascoltare
g.riprendi = () => { const s = T.get('banca'); if (!s || !s.tel) return g.start(); ascoltaMosse(s); conti(s); };
// chi arriva a partita avviata apre un conto con i soldi dell'inizio
g.arriva = (id, nome) => {
  const s = T.get('banca');
  if (!s || !s.tel || !ascolto || ascolto.r !== s.tel || s.nomi.length >= g.max) return false;
  vivo.nomi.push([...nome].slice(0, 14).join('')); vivo.saldi.push(vivo.base);
  salva(vivo); T.rete.tavolo(g, [id], () => ({ r: vivo.tel, j: vivo.nomi.length - 1 }));
  if (document.querySelector('.conti')) conti(vivo);
  return true;
};
T.add(g);
}
