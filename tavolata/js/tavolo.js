{
// Il tavolo dei giochi di carte (0.37.0). L'utente, 2026-12-23: «è tutto troppo incomprensibile», e di guardare Board
// Game Arena. Sempre lo stesso ordine: a chi tocca, chi c'è e con quante carte, il tappeto (mazzo e ultima carta
// giocata), la mano. Si toccano tutte le carte: sotto si legge cosa fanno, e se non vanno perché. Quelle buone brillano solo con «Aiutami»
// (l'utente, 2026-12-27: «non devono nemmeno imboccarti con il cucchiaino»): la classe .si c'è sempre, la spegne il CSS (html:not(.aiuti)).
// la carta disegnata di un gioco (js/disegni/), dipinta la prima volta che serve; '' se non c'è. È un'immagine a parte: due disegni scritti nella
// stessa pagina si scambiano i ritagli. Appena c'è, se ne fa una foto: ridipingerla a ogni mossa costa, e su un telefono lento si sente
const dipinte = {}, foto = [];
T.fig = (gioco, id) => {
  const D = T.disegni && T.disegni[gioco], k = gioco + id; if (!D || !D[id]) return '';
  if (!dipinte[k]) {
    const i = new Image(); dipinte[k] = i.src = URL.createObjectURL(new Blob([T.matite.foglio(D[id](), D[id].l)], { type: 'image/svg+xml' }));
    i.onload = () => {
      const c = document.createElement('canvas'); c.height = 320; c.width = (D[id].l || 200) * 1.6; c.getContext('2d').drawImage(i, 0, 0, c.width, 320);
      c.toBlob(b => { if (!b) return; const p = new Image(); p.onload = () => { foto.push(p); dipinte[k] = p.src; }; p.src = URL.createObjectURL(b); });
    };
  }
  return `<img class="fig" src="${dipinte[k]}" alt="" decoding="sync">`;
};
// un segno: 'gioco:nome' è un disegno, il resto si scrive com'è
T.segno = s => { const k = s.indexOf(':'); return k > 0 && T.fig(s.slice(0, k), s.slice(k + 1)) || s; };
// i cinque giochi dello spazio hanno un mazzo di disegni solo: ognuno si chiama come la sua carta. altro: cosa mettere se non c'è
const lettere = nome => nome.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
T.spazio = (nome, altro = '') => T.fig('spazio', lettere(nome)) || altro;
// lo stesso per i quattro giochi del paese; botteghe, caselle e carte numerate si chiamano col loro id (m1, via, posta3)
T.paeseFig = (nome, altro = '') => T.fig('paese', nome) || T.fig('paese', lettere(nome)) || altro;
const T_ = T.tavolo = {
  // la riga in alto: cosa succede adesso; gialla se tocca a chi guarda
  turno: (tua, testo, nota = '') => `<p class="tv-turno${tua ? ' tua' : ''}"><b>${testo}</b>${nota ? `<span>${nota}</span>` : ''}</p>`,
  // la stessa riga, per i giochi in cui conta solo di chi è il turno. nota: a destra
  tocca: (st, j, nota) => { const tua = T.tua(st, j) && !(j === null && st.fase === 'copri'), x = st.nomi[st.tocca]; return T_.turno(tua, tua ? 'Tocca a te!' : `Tocca ${T.ad(x)} ${T.esc(x)}`, nota); },
  // chi c'è, con la cartina accanto al numero: sono le carte che ha in mano
  gente: (st, { fuori = () => false, classe = () => '', quanti = st.quante, cosa = 'carte' } = {}) => `<ul class="res tv-gente${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${fuori(q) ? 'x' : q === st.tocca ? 'y' : ''} ${classe(q)}"><span>${T.esc(x)}</span> ${fuori(q) ? '<b>fuori</b>' : `<b class="num tv-q" aria-label="${quanti[q]} ${cosa}">${quanti[q]}</b>`}</li>`).join('')}</ul>`,
  // il tappeto. mazzo: quante carte; dorso: il disegno; tira: si può pescare toccandolo; carta: l'ultima giocata
  tappeto: ({ mazzo, dorso, tira, carta, chi = 'Scarti', log, sotto = '', colore = '' }) => `<div class="tv-tappeto"${colore ? ` style="--tc:var(--${colore})"` : ''}>
    <div class="tv-posti"><button class="tv-mazzo${tira ? ' tira' : ''}" id="mazzo" ${tira ? '' : 'disabled'} aria-label="Il mazzo: ${mazzo} carte"><i>${dorso}</i><b>${mazzo}</b></button><div class="tv-scarti">${carta || '<div class="tv-vuoto"></div>'}</div>
    <div class="tv-testo">${log ? `<p class="tv-log">${T.detto(log)}</p>` : ''}${sotto}</div><span>${tira ? 'Tocca!' : 'Mazzo'}</span><span>${chi}</span></div></div>`,
  // una carta: disegno grande, nome sotto, il colore dice di che tipo è. tasto: si può toccare; si: brilla
  carta: (nome, disegno, colore, { c = '', n = 1, tasto, si, nuova, tieni, classe = '' } = {}) => `<${tasto ? `button data-c="${c}" aria-pressed="false" aria-label="${nome}${n > 1 ? `, ${n}` : ''}${si || !T.opz.aiuti ? '' : ', adesso non si gioca'}"` : 'div'} class="cg ${classe}${tasto ? si ? ' si' : tieni ? ' no tieni' : ' no' : ''}${nuova ? ' nuova' : ''}" style="--c:var(--${colore})"><i>${disegno}</i><b>${T.spezza(nome)}</b>${n > 1 ? `<em>×${n}</em>` : ''}${tieni && !si ? `<u>${tieni}</u>` : ''}</${tasto ? 'button' : 'div'}>`,
  // chi c'è attorno al tavolo, ognuno con la sua carta (o un posto vuoto): carta(k), dentro(k) nel posto vuoto, sotto(k), classe(k)
  posti: (st, l, { carta = () => '', dentro = () => '', sotto, classe = () => '' }, giu = '') => `<div class="cm-tav${l.length > 5 ? ' tanti' : ''}" style="--n:${l.length > 5 ? Math.ceil(l.length / Math.ceil(l.length / 5)) : l.length}">${l.map(k => `<figure class="${k === st.tocca ? 'ora ' : ''}${classe(k)}">${carta(k) || `<span class="cm-posto">${dentro(k)}</span>`}<figcaption>${T.esc(st.nomi[k])}${sotto ? `<b>${sotto(k)}</b>` : ''}</figcaption></figure>`).join('')}${giu}</div>`,
  // passa il telefono, quando ce n'è uno solo
  passa: (st, testo = 'Vedi le tue carte') => [`<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.tocca])}</p><p class="n">${T.esc(st.nomi[st.tocca])}</p></div>`, `<button class="btn big" id="vedi" data-x="vedi">${testo}</button>`],
  // la schermata finale: chi vince, sotto (html), quante partite ha vinto ognuno
  vinta: (st, sotto = '', capo, detto = st.vince.length > 1 ? 'Vincono' : 'Vince') => [`<div class="who corto"><p class="lead">${detto}</p><p class="n">${T.elenco(st.vince.map(k => T.esc(st.nomi[k]))) || 'Nessuno'}</p></div>${sotto}${st.vinte.reduce((a, b) => a + b) > st.vince.length ? `<p class="nota">Partite vinte: ${st.nomi.map((x, k) => `${T.esc(x)} <b>${st.vinte[k]}</b>`).join(', ')}</p>` : ''}`, T.fineTasti(capo), el => { el.querySelector('.stage').classList.add('alto'); }],
  finita: (st, l) => { Object.assign(st, { fase: 'fine', finita: true, vince: l, suono: 'vince', tocca: undefined }); l.forEach(k => { st.vinte[k]++; }); return true; },
  // una mano di carte vere (napoletane, francesi): brillano quelle che si possono giocare. o: svg, nome, classe, puo(carta), tua
  mano: (m, o) => `<div class="cm-mano${m.length > 10 ? ' tante' : m.length > 6 && o.apri ? ' ventaglio' : m.length < 4 ? ' poche' : m.length === 6 ? ' sei' : ''}${o.tua && !T.opz.aiuti ? ' cieca' : ''}" style="--q:${m.length}">${m.map(c => `<button class="oc ${o.classe || ''}${o.tua ? o.puo(c) ? ' si' : ' no-si' : ''}${o.extra ? o.extra(c) : ''}" data-c="${c}" aria-label="${o.nome(c)}" aria-pressed="false">${o.svg(c)}</button>`).join('')}</div>`,
  // si tocca una carta che brilla e si alza; ritoccata, o col tasto grande, si gioca. testo(carta): cosa dice il tasto
  gioca: (el, tocca, testo) => {
    const l = [...el.querySelectorAll('.cm-mano .si')], ok = el.querySelector('#ok');
    let su = null;
    const manda = () => { if (!su || ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca('g ' + su.dataset.c); };
    l.forEach(b => b.onclick = () => {
      if (su === b) return manda();
      su = b; l.forEach(y => { y.setAttribute('aria-pressed', y === b); y.classList.toggle('sel', y === b); });
      ok.disabled = false; ok.textContent = testo(b.dataset.c); T.tone(520, .05);
    });
    // senza aiuti non si sa prima quali vanno: lo dice il tasto
    el.querySelectorAll('.cm-mano.cieca .no-si').forEach(b => b.onclick = () => { su = null; l.forEach(y => { y.setAttribute('aria-pressed', false); y.classList.remove('sel'); }); ok.disabled = true; ok.textContent = 'Questa non va'; T.tone(170, .1); });
    ok.onclick = manda;
  },
  // la stessa cosa quando una carta si può giocare in più modi: modi(c) l'elenco, di(c, modo) cosa dice il tasto
  modi: (el, tocca, modi, di, titolo) => T_.gioca(el, x => {
    const c = x.slice(2), l = modi(c);
    if (l.length < 2) return tocca(x + (l.length ? ' ' + l[0] : ''));
    const ok = el.querySelector('#ok'); ok.disabled = false; delete ok.dataset.fermo;
    T.sheet(`<h3>${titolo}</h3><div class="cm-scelte">${l.map(f => `<button class="btn alt" data-f="${f}">${T.esc(di(c, f))}</button>`).join('')}</div>`, titolo, s => s.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { T.closeSheet(); tocca(`${x} ${b.dataset.f}`); }));
  }, c => { const l = modi(c); return l.length > 1 ? `Puoi scegliere: ${titolo[0].toLowerCase()}${titolo.slice(1)}` : di(c, l[0]); }),
  // i conti di una mano: [[nome (html), questa, totale, nota]…]
  conti: l => `<table class="cm-conti"><tr><th></th><th>Questa</th><th>Totale</th></tr>${l.map(([x, a, b, n]) => `<tr><th>${x}${n ? `<small>${n}</small>` : ''}</th><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>`,
  // il riquadro sopra ai tasti: cosa fa la carta toccata, o cosa si fa adesso
  spiega: (testo, nome = '', colore = '') => `<div class="tv-spiega" aria-live="polite"${colore ? ` style="--c:var(--${colore})"` : ''}>${T_.dentro(testo, nome)}</div>`,
  dentro: (testo, nome = '', figura = '') => `${figura}${nome ? `<b>${nome}</b>` : ''}<p>${testo}</p>`,
  // le carte si toccano: si alza quella scelta e fn dice cosa scrivere [testo, nome, colore]. dopo(carta, si può giocare)
  tocchi: (el, fn, dopo = () => {}, bis) => {
    const l = [...el.querySelectorAll('.tv-mano button')], s = el.querySelector('.tv-spiega'), prima = s && [s.innerHTML, s.getAttribute('style')];
    let scelta = null;
    l.forEach(b => b.onclick = () => {
      if (bis && scelta === b && b.classList.contains('si')) return bis(b.dataset.c);   // bis: toccata due volte
      scelta = scelta === b ? null : b; T.tone(520, .05);
      l.forEach(y => y.setAttribute('aria-pressed', y === scelta));
      if (s) { const [t, n, c] = scelta ? fn(b.dataset.c, b.classList.contains('si')) : []; const f = b.querySelector('.fig'); s.innerHTML = scelta ? T_.dentro(t, n, f ? f.outerHTML : '') : prima[0]; s.setAttribute('style', scelta ? `--c:var(--${c})` : prima[1] || ''); }
      dopo(scelta && scelta.dataset.c, scelta && scelta.classList.contains('si'));
    });
  }
};
}
