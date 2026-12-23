{
// Occhiolino assassino (0.29.0), a scena: uno di voi, in segreto, uccide con l'occhiolino. Si gioca guardandosi in faccia
const g = {
  id: 'occhiolino', min: 4, max: 20, name: 'Occhiolino assassino', color: 'red', meta: 'Da 4 in su · uno uccide con l\'occhiolino',
  icon: T.icon('<path d="M6 38c8-15 30-15 38 0-8 15-30 15-38 0zm19-8a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" fill-rule="evenodd"/><path d="M57 36c10 11 27 11 37 0M62 45l-4 8M76 49v9M90 45l4 8M26 72c14 12 34 12 48 0" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'),
  rules: '<ol><li>L\'app sceglie in segreto un <b>assassino</b>. Poi il telefono si posa e ci si guarda tutti <b>in faccia</b>.</li><li>L\'assassino uccide facendo l\'<b>occhiolino</b>. Se lo fa a te, conta fino a cinque e di\' <b>«sono fuori»</b>. Niente nomi!</li><li>Hai capito chi è? Di\' <b>«accuso»</b>. Se hai ragione hai vinto, se sbagli sei fuori.</li><li>L\'assassino vince quando restate in <b>pochi</b>: in 2, o fino a 5 se siete in tanti. Il numero è sullo schermo.</li></ol>',
  cosa: 'vedono il loro ruolo sul loro'
};
g.righe = () => ''; g.leggi = () => ({});
g.inizia = (cfg, nomi, prima) => ({ cfg, nomi, vivi: nomi.map(() => true), sbagli: [], vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { k: T.rnd(nomi.length), t: 0 }, fase: 'gioca', log: '', visti: 0 });
g.privato = (st, j) => ({ a: (j === null ? st.visti : j) === st.segreto.k });
const chiude = (st, vince, assassino) => { const k = st.segreto.k; st.era = k; st.vince = vince; st.assassino = assassino; if (vince >= 0) st.vinte[vince]++; st.fase = 'fine'; st.finita = true; st.suono = assassino ? 'boom' : 'vince'; return true; };
// a quanti in gioco vince l'assassino, lui compreso
const pochi = st => T.perQuanti([[0, 2], [7, 3], [10, 4], [14, 5]], st.nomi.length);
const fuori = st => st.vivi.filter(Boolean).length <= pochi(st) ? chiude(st, st.segreto.k, true) : true;
g.mossa = (st, j, x) => {
  if (st.finita || st.fase !== 'gioca') return;
  const k = st.segreto.k;
  if ((st.via || []).includes(k)) return chiude(st, -1, false);
  if (j === null && st.visti < st.nomi.length) {   // il telefono fa il giro: ognuno guarda il suo ruolo
    if (x === 'vedi' && !st.ap) { st.ap = 1; return true; }
    if (x === 'fatto' && st.ap) { st.ap = 0; st.visti++; return true; }
    return;
  }
  const [, c, a, b] = /^([ma]) (\d{1,2})(?: (\d{1,2}))?$/.exec(x) || [], chi = j === null ? +a : j, su = j === null ? +b : +a;
  if (!c || !st.vivi[chi]) return;
  if (c === 'm') {
    if (chi === k) return chiude(st, -1, false);   // si è tradito da solo
    st.vivi[chi] = false; st.log = `*${st.nomi[chi]}* è fuori`; st.suono = 'no';
    return fuori(st);
  }
  if (!st.vivi[su] || su === chi) return;
  if (su === k) return chiude(st, chi, false);
  st.vivi[chi] = false; st.log = `${st.nomi[chi]} ha accusato ${st.nomi[su]}: *sbagliato*, è fuori`; st.suono = 'no';
  return fuori(st);
};
const ruolo = a => `<div class="reveal occ-r"><p>${a ? 'Sei tu' : 'Non sei tu'}</p><p class="w">${a ? 'L\'assassino' : 'Innocente'}</p><p>${a ? 'Uccidi con l\'occhiolino, senza farti beccare' : 'Occhi aperti: scopri chi fa l\'occhiolino'}</p></div>`;
g.scena = (st, j, capo) => {
  if (st.finita) return [`<div class="who"><p class="lead">L'assassino era</p><p class="n">${T.esc(st.nomi[st.era])}</p><p>${st.assassino ? 'Ha vinto: li ha fatti fuori quasi tutti' : st.vince >= 0 ? `L'ha scoperto <b>${T.esc(st.nomi[st.vince])}</b>` : 'Si è tradito da solo'}</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  if (j === null && st.visti < st.nomi.length) {
    const nome = T.esc(st.nomi[st.visti]);
    return st.ap ? [ruolo(st.mio.a), '<button class="btn big" id="fatto" data-x="fatto">Fatto, nascondi</button>']
      : [`<div class="who"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.visti])}</p><p class="n">${nome}</p><p>Guarda senza farti vedere</p></div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi chi sei</button>'];
  }
  const vivi = st.vivi.filter(Boolean).length, lista = `<ul class="res${st.nomi.length > 8 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${st.vivi[k] ? '' : 'x'}">${T.esc(x)}</li>`).join('')}</ul>`;
  const testa = `<p class="fase giorno">In gioco: ${vivi} su ${st.nomi.length}</p>${lista}<p class="frase">${st.log ? T.detto(st.log) : 'Guardatevi tutti in faccia'}</p><p class="nota">Se restate in <b>${pochi(st)}</b> vince l'assassino</p>`;
  const nomi = (no, d) => st.nomi.map((x, k) => k === no || !st.vivi[k] ? '' : `<button class="btn alt" data-${d}="${k}">${T.esc(x)}</button>`).join('');
  const scegli = (titolo, no, poi) => T.sheet(`<h3>${titolo}</h3><div class="prezzi nomi">${nomi(no, 'k')}</div><button class="btn" data-close>Niente</button>`, titolo.replace(/<[^>]*>/g, ''), s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.closeSheet(); poi(+b.dataset.k); }));
  if (j !== null && !st.vivi[j]) return [`${testa}<div class="who"><p class="n">Sei fuori</p><p>Non dire chi è stato!</p></div>`, ''];
  return [`${testa}${j === null ? '<div class="who corto"><p>Posate il telefono in mezzo al tavolo</p></div>' : `<button class="occ-g" id="ruolo" aria-label="Tieni premuto per vedere chi sei"><span class="su">Tieni premuto<br>per vedere chi sei</span><span class="giu">${ruolo(st.mio.a)}</span></button>`}`,
    '<button class="btn alt big" id="morto">Sono fuori</button><button class="btn big vieta" id="accuso">Accuso!</button>',
    (el, tocca) => {
      const r = el.querySelector('#ruolo');
      if (r) { r.oncontextmenu = () => false; r.onpointerdown = () => r.classList.add('ap'); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(e => r.addEventListener(e, () => r.classList.remove('ap'))); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') r.classList.add('ap'); }; r.onkeyup = () => r.classList.remove('ap'); }
      el.querySelector('#morto').onclick = () => j === null ? scegli('Chi è fuori?', -1, k => tocca(`m ${k}`)) : T.sheet('<h3>Ti ha fatto l\'occhiolino?</h3><p class="lead">Conta fino a cinque prima di dirlo, così non si capisce chi è stato.</p><button class="btn vieta" id="si-m">Sì, sono fuori</button><button class="btn alt" data-close>No, gioco ancora</button>', 'Sei fuori?', s => { s.querySelector('#si-m').onclick = () => { T.closeSheet(); tocca(`m ${j}`); }; });
      el.querySelector('#accuso').onclick = () => j === null ? scegli('Chi accusa?', -1, a => setTimeout(() => scegli(`Chi accusa ${T.esc(st.nomi[a])}?`, a, b => tocca(`a ${a} ${b}`)), 320)) : scegli('Chi è l\'assassino?', j, b => tocca(`a ${b}`));
    }];
};
T.scena.gioco(g);
}
