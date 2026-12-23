{
// Il tavolo dei giochi di carte (0.37.0). L'utente, 2026-12-23: «è tutto troppo incomprensibile», e di guardare Board
// Game Arena. Sempre lo stesso ordine: a chi tocca, chi c'è e con quante carte, il tappeto (mazzo e ultima carta
// giocata), la mano. Brillano le carte che si possono giocare, ma si toccano tutte: sotto si legge cosa fanno.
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
  carta: (nome, disegno, colore, { c = '', n = 1, tasto, si, nuova, tieni, classe = '' } = {}) => `<${tasto ? `button data-c="${c}" aria-pressed="false" aria-label="${nome}${n > 1 ? `, ${n}` : ''}${si ? '' : ', adesso non si gioca'}"` : 'div'} class="cg ${classe}${tasto ? si ? ' si' : tieni ? ' no tieni' : ' no' : ''}${nuova ? ' nuova' : ''}" style="--c:var(--${colore})"><i>${disegno}</i><b>${nome}</b>${n > 1 ? `<em>×${n}</em>` : ''}${tieni && !si ? `<u>${tieni}</u>` : ''}</${tasto ? 'button' : 'div'}>`,
  // il riquadro sopra ai tasti: cosa fa la carta toccata, o cosa si fa adesso
  spiega: (testo, nome = '', colore = '') => `<div class="tv-spiega" aria-live="polite"${colore ? ` style="--c:var(--${colore})"` : ''}>${T_.dentro(testo, nome)}</div>`,
  dentro: (testo, nome = '') => `${nome ? `<b>${nome}</b>` : ''}<p>${testo}</p>`,
  // le carte si toccano: si alza quella scelta e fn dice cosa scrivere [testo, nome, colore]. dopo(carta, si può giocare)
  tocchi: (el, fn, dopo = () => {}, bis) => {
    const l = [...el.querySelectorAll('.tv-mano button')], s = el.querySelector('.tv-spiega'), prima = s && [s.innerHTML, s.getAttribute('style')];
    let scelta = null;
    l.forEach(b => b.onclick = () => {
      if (bis && scelta === b && b.classList.contains('si')) return bis(b.dataset.c);   // bis: toccata due volte
      scelta = scelta === b ? null : b; T.tone(520, .05);
      l.forEach(y => y.setAttribute('aria-pressed', y === scelta));
      if (s) { const [t, n, c] = scelta ? fn(b.dataset.c) : []; s.innerHTML = scelta ? T_.dentro(t, n) : prima[0]; s.setAttribute('style', scelta ? `--c:var(--${c})` : prima[1] || ''); }
      dopo(scelta && scelta.dataset.c, scelta && scelta.classList.contains('si'));
    });
  }
};
}
