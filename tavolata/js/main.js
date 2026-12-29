{
T.icon = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;

// la home divisa per tipo di gioco
// Una voce è un gioco, o una famiglia [nome, cosa fa, [giochi]]: una casella sola, e dentro si sceglie quale (l'utente,
// 2026-12-24: «anziché sovraffollare la home li raggrupperei in un solo gioco dove poi scegli la versione»)
const GROUPS = [
  ['Bluff e indagini', [['Impostori', 'Uno di voi bluffa: trovatelo', ['impostore', 'falsario', 'spia', 'propimp']], 'guasta', 'lupi', 'occhiolino', 'psicologo', 'bugia', 'bugiardi']],
  ['Come quelli in scatola', [['Mezzo paese è mio', '(Monopoly) Il tabellone, le carte, le aste o i dadi', ['paese', 'affari', 'asta', 'maresciallo']], ['Canaglie dello spazio', '(BANG!) Carte, dadi, ladri, pirati o un duello', ['polpette', 'poldadi', 'cuscini', 'pirati', 'duello']], ['Ultima!', '(UNO) Il classico, due mucchi, chi fa meno punti o il torneo', ['ultima', 'ultimedue', 'zero', 'torneo']], ['Non svegliare la nonna', '(Exploding Kittens) Col mazzo di carte, o in corsa sul tabellone', ['nonna', 'punta']], 'eroi', 'asini', 'isola', 'museo', 'sommersa', ['Chi è la mummia?', '(Saboteur) La piramide, le tombe nel deserto, la fuga o una sfida in due', ['mummia', 'tombe', 'fuga', 'piramide']], ['Il palazzo dei mostri', '(Munchkin) A caccia di mostri, nei loro panni, contro una setta o con la ditta', ['palazzo', 'noi', 'setta', 'antimostri']], 'frasacce', 'torre']],
  ['Domande e confessioni', ['propenso', 'nonho', 'obbligo', 'questa', 'quanti', 'firma', 'botta']],
  ['Parole e velocità', ['ruota', 'nomicose', 'bomba', 'filo', 'proibita', 'cappello', 'sinono', 'impiccato', 'dizionario', 'lettere', 'testa', 'indizio', 'valigia', 'fortuna', 'biglietti', 'microfono']],
  ['Mimo, disegni e risate', [['Chi sono?', 'Con le domande, sulla fronte o mimando', ['indovina', 'chisono']], ['Disegni', 'Disegnate col dito, gli altri indovinano', ['disegno', 'catena']], 'canzoni', 'sasso', 'riflessi', 'delfino']],
  ['Quiz e numeri', ['quiz', 'verofalso', 'scala', 'occhio', 'solitario', 'primadopo']],
  ['Carte', [['Briscola', 'In 2 o in 4, o col compagno segreto', ['briscola', 'chiamata']], 'scopa', 'scala40', 'burraco', 'poker', 'tressette', 'rubamazzo', 'camicia', 'uomonero', 'otto', 'dubito', 'settemezzo', 'cucu', 'fiera', 'altobasso']],
  ['Dadi e tabelloni', ['tombola', 'oca', 'nonarrabbiare', 'damacinese', 'domino', 'cinquedadi', 'quadratini']],
  ['Sfide a due', ['battaglia', 'scacchi', 'dama', 'quattro', 'ribalta', 'tris', 'mulino', 'backgammon']],
  ['Strumenti da tavolo', ['punti', 'banca', 'primo', 'squadre', 'dadi', 'clessidra']]
];

// "Nuovo" sulle carte dei giochi arrivati con l'aggiornamento: la lista la
// mette T.novitaSeServe (solo a chi aveva già Tavolata), si toglie aprendoli
const nuovi = () => T.get('nuovi', []);
// i preferiti: la stella sulla carta, e il gioco va anche in cima alla home
const pref = () => T.get('preferiti', []);
const gioco = id => T.games.find(g => g.id === id);
const STELLA = T.icon('<path d="M50 7l12.6 25.6 28.2 4.1-20.4 19.9 4.8 28.1L50 71.4 24.8 84.7l4.8-28.1L9.2 36.7l28.2-4.1z"/>');
const card = (g, i) =>
  `<div class="gc" style="--c:var(--${g.color});--i:${i}" data-gc="${g.id}"><button class="g" data-g="${g.id}">${g.icon}${nuovi().includes(g.id) ? '<i class="tag-nuovo">Nuovo</i>' : ''}<b>${g.name}</b>${T.vero(g.id) ? `<small class="vero">(${T.vero(g.id)})</small>` : ''}<small>${g.meta}</small>${g.esp ? `<em>${g.esp} extra</em>` : ''}</button>` +
  `<button class="stella" data-fav="${g.id}" aria-pressed="${pref().includes(g.id)}" aria-label="${T.esc(g.name)} nei preferiti">${STELLA}</button></div>`;

const NUOVO = l => l.some(g => nuovi().includes(g.id)) ? '<i class="tag-nuovo">Nuovo</i>' : '';
const famiglia = ([nome, cosa, ids], i) => {
  const l = ids.map(gioco);
  return `<details class="fam" style="--c:var(--${l[0].color});--i:${i}"><summary class="g">${l[0].icon}${NUOVO(l)}<b>${nome}</b><small>${cosa}</small><em>${l.length} giochi</em></summary><div class="grid">${l.map(card).join('')}</div></details>`;
};
// un gruppo: chiuso è una riga sola, e se ne apre uno alla volta (il resto è in T.home). Resta aperto l'ultimo
const gruppo = ([titolo, tutte]) => {
  const voci = tutte.filter(v => Array.isArray(v) || gioco(v));   // un gioco ancora in lavorazione sul sito non c'è
  const l = voci.flatMap(v => Array.isArray(v) ? v[2].map(gioco) : gioco(v));
  return `<details class="grp" data-grp="${titolo}"${T.get('aperto') === titolo ? ' open' : ''}><summary style="--c:var(--${l[0].color})"><i class="ic">${l[0].icon}</i><span><h2 class="sec">${titolo}</h2><small>${voci.map(v => Array.isArray(v) ? v[0] : gioco(v).name).join(', ')}</small></span>${NUOVO(l)}<em>${l.length}</em></summary>
    <div class="grid">${voci.map((v, i) => Array.isArray(v) ? famiglia(v, i) : card(gioco(v), i)).join('')}</div></details>`;
};

// i filtri della home (l'utente, 2026-12-18: con 31 giochi "non si trova
// niente"): cerca, quanti siete, a squadre. Restano finché l'app è aperta. I
// dati sono nei giochi: min, max e squadre in T.add
// (squadre: true, o il numero da cui si gioca a squadre: Briscola e Scopa 4)
const F = { q: '', n: 0, sq: false, tel: false };
const attivi = () => !!(F.q.trim() || F.n || F.sq || F.tel);
// ricerca che perdona (consigli-ui.md, quarto reel, 5): niente accenti né
// maiuscole; ogni parola cercata è l'inizio di una parola del gioco. Se così
// non c'è niente (forse), da 4 lettere in su vale anche con un errore di
// battitura ("impostora", "lupo"); prima no, se no "lupi" trova anche "lui"
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const parole = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const somiglia = (q, w, forse) => w.startsWith(q) || forse && q.length >= 4 && [0, -1, 1].some(d => lev(q, w.slice(0, q.length + d)) <= 1);
const trova = (g, q, forse) => { const ws = parole(`${g.name} ${T.vero(g.id)} ${g.meta}`); return parole(q).every(x => ws.some(w => somiglia(x, w, forse))); };
const passa = (g, forse) => (!F.q.trim() || trova(g, F.q, forse)) && (!F.n || (g.min || 1) <= F.n && F.n <= (g.max || 99)) && (!F.sq || !!g.squadre && !(F.n && F.n < g.squadre)) && (!F.tel || !!g.telefoni);
const quanti = (n, uno, tanti) => `<b>${n}</b> ${n === 1 ? uno : tanti}`;

// nasconde le carte che non passano i filtri (senza ridisegnare: il campo di
// ricerca resta col suo testo e la tastiera aperta). Filtrando, i preferiti
// non si ripetono in cima: restano nei loro gruppi
const filtra = el => {
  const on = attivi(), forse = !T.games.some(g => passa(g, false)), main = el.querySelector('main'), era = main.classList.contains('filtrata');
  main.classList.toggle('filtrata', on);
  let giochi = 0, strumenti = 0;
  el.querySelectorAll('.grp').forEach(s => {
    const inPref = s.id === 'pref';
    const vis = [...s.querySelectorAll('.gc')].filter(c => { c.hidden = !passa(gioco(c.dataset.gc), forse); return !c.hidden; });
    // con un numero dispari di carte la prima è larga, in ogni griglia (anche in quella di una famiglia)
    [s, ...s.querySelectorAll('.fam')].forEach(x => { const v = vis.filter(c => c.parentNode === x.querySelector('.grid')); v.forEach((c, i) => c.classList.toggle('wide', v.length % 2 === 1 && i === 0)); });
    // filtrando è tutto aperto, e delle famiglie restano solo i giochi giusti; tolti i filtri torna com'era
    s.querySelectorAll('.fam').forEach(f => { f.hidden = !vis.some(c => f.contains(c)); if (on || era) f.open = on; });
    if (!inPref && (on || era)) s.open = on || s.dataset.grp === T.get('aperto');
    s.hidden = !vis.length || (inPref && on);
    if (!inPref) vis.forEach(c => { if (gioco(c.dataset.gc).tool) strumenti++; else giochi++; });
  });
  el.querySelector('#trovati').hidden = !on;
  el.querySelector('#trovati-t').innerHTML = giochi ? quanti(giochi, 'gioco', 'giochi') + (strumenti ? ` e ${strumenti} ${strumenti === 1 ? 'strumento' : 'strumenti'}` : '')
    : strumenti ? quanti(strumenti, 'strumento', 'strumenti') : '<b>Nessun gioco</b> così';
};
// «Scegli tu!»: un gioco a caso tra quelli che si vedono, adatto a quanti siete (coi filtri spenti
// contano i nomi dei giocatori). Gli ultimi 8 usciti no, così non torna sempre lo stesso
// (da «Da provare», js/giro.js, si pesca tra quelli della pagina: ids)
const scegliTu = T.scegliTu = ids => {
  const fra = Array.isArray(ids) && ids, n = !fra && F.n || T.players().length, usciti = T.get('scelti', []);
  const vanno = T.games.filter(g => !g.tool && (fra ? fra.includes(g.id) : passa(g, true)) && (n < 2 || (g.min || 1) <= n && n <= (g.max || 99))), nuovi = vanno.filter(g => !usciti.includes(g.id));
  if (!vanno.length) return T.avviso(fra ? `In ${n} non se ne gioca nessuno di questi` : 'Nessun gioco così: togliete un filtro');
  const l = nuovi.length ? nuovi : vanno, g = l[T.rnd(l.length)];
  T.set('scelti', [g.id, ...usciti.filter(x => x !== g.id)].slice(0, 8));
  T.tone(660, .08);
  T.sheet(`<div class="scelto" style="--c:var(--${g.color})">${g.icon}<h3>${g.name}</h3><p>${g.meta}</p></div><div class="actions" style="padding:0"><button class="btn" id="si">Giochiamo!</button><button class="btn alt" id="altro">Un altro</button></div>`, 'Il gioco scelto', s => {
    // con una partita in pausa T.open chiede prima, in questo stesso foglio
    s.querySelector('#si').onclick = () => T.pausa ? T.open(g) : T.dalFoglio(() => T.open(g));
    s.querySelector('#altro').onclick = () => scegliTu(ids);
    s.querySelector('#si').focus({ preventScroll: true });
  });
};
// i preferiti sono un gruppo come gli altri, il primo: chiuso è una riga (l'utente, 2026-12-25: «mettere una categoria anche per i preferiti»)
const PREF = 'Preferiti';
const disegnaPref = el => {
  const l = pref().map(gioco).filter(Boolean);
  el.querySelector('#pref').innerHTML = `<summary style="--c:var(--lemon)"><i class="ic">${STELLA}</i><span><h2 class="sec">${PREF}</h2><small>${l.map(g => g.name).join(', ')}</small></span><em>${l.length}</em></summary><div class="grid">${l.map(card).join('')}</div>`;
};
// la stella: la carta resta dov'è (la pagina non salta), il gioco va o esce dai preferiti in cima
const stella = (el, b) => {
  const id = b.dataset.fav, l = pref(), on = !l.includes(id), y = b.getBoundingClientRect().top, inPref = !!b.closest('#pref');
  T.set('preferiti', on ? [...l, id] : l.filter(x => x !== id));
  el.querySelector('main').classList.add('fermo');
  if (inPref && !on && !pref().length && T.pc()) return T.home();   // l'ultimo tolto: sul PC a destra resterebbe vuoto
  disegnaPref(el); filtra(el);
  el.querySelectorAll(`[data-fav="${id}"]`).forEach(s => s.setAttribute('aria-pressed', on));
  if (!inPref) window.scrollBy(0, b.getBoundingClientRect().top - y);
  b.classList.toggle('piena', on);
  T.buzz(30);
  if (on && !inPref) T.avviso(`<b>${T.esc(gioco(id).name)}</b> è nei preferiti, in cima`);
};
const LENTE = T.icon('<circle cx="42" cy="42" r="27"/><path d="M62 62l24 24"/>');

// dalla riga dei nomi di un gioco: i giocatori, poi di nuovo al gioco
T.cambiaNomi = () => { const g = T.cur; T.playersView(g ? () => T.open(g) : null); };

// apre un gioco: si ricorda qual è (per "Rigioca") e la prima volta mostra le regole
// (gli strumenti da tavolo no: si capiscono da soli)
T.open = g => {
  if (T.pausa) return T.libero(T.pausa.g === g ? 'Nuova partita' : `Chiudila e apri ${g.name}`, () => T.open(g));
  T.chiudi(); T.cur = g; T.diario.nota('apre ' + g.name); if (!g.tool) T.set('ultimo', g.id);
  if (nuovi().includes(g.id)) T.set('nuovi', nuovi().filter(id => id !== g.id));
  T.dentro(); T.awake(); g.start(); T.nasce(`var(--${g.color})`); if (!g.tool) T.firstRules(g);
};

// come averla come app: su Android l'APK, su iPhone "Aggiungi alla schermata Home".
// Non si mostra dentro l'app né quando è già installata.
// (anche per l'ultimo passo di «Come funziona», js/guida.js)
T.installabile = () => { const ua = navigator.userAgent; return window.Capacitor || matchMedia('(display-mode: standalone)').matches || navigator.standalone || location.protocol !== 'https:' ? '' : /android/i.test(ua) ? 'android' : /iphone|ipad/i.test(ua) ? 'iphone' : ''; };
const installa = () => {
  const dove = T.installabile();
  if (dove === 'android') return `<a class="inst" href="Tavolata.apk" download><b>Scarica l'app per Android</b><span>Funziona anche senza internet</span></a>`;
  if (dove === 'iphone') return `<p class="inst"><b>Vuoi Tavolata come app?</b><span>Tocca <b>Condividi</b> in basso, poi <b>Aggiungi alla schermata Home</b></span></p>`;
  return '';
};

// la × accanto a «Riprendi»: prima chiede, poi la partita finisce davvero
const chiudiPausa = () => T.sheet(`<h3>Chiudere la partita?</h3><p><b>${T.esc(T.pausa.nome())}</b>: se la chiudi, si perde.</p>
  <button class="btn" data-close>Tienila</button><button class="btn alt" id="chiudi">Chiudila</button>`, 'Chiudere la partita?', s => {
  s.querySelector('#chiudi').onclick = () => { T.rete.abbandona(); T.chiudi(); T.closeSheet(); T.home(); };
});

T.home = () => {
  if (!T.pausa) T.chiudi();
  const p = T.players(), pausa = T.pausa, torna = !pausa && T.rete.torna();
  const last = T.games.find(g => g.id === T.get('ultimo'));
  T.casa(`<header class="hero"><div class="wrap"><div class="hrow"><h1>Tavolata</h1><button class="ib" id="guida" aria-label="Come funziona">?</button><button class="ib opz" id="opz" aria-label="Impostazioni">${T.icon('<circle cx="50" cy="50" r="37" class="denti"/><circle cx="50" cy="50" r="24" class="anello"/>')}</button></div>
    <p>${T.games.filter(g => !g.tool).length} giochi da fare seduti a tavola: un telefono solo, o ognuno col suo.</p>
    <div class="chips">${!pausa && !torna && last ? `<button class="chip last" id="last" style="--c:var(--${last.color})"><span class="play" aria-hidden="true"></span>Rigioca ${T.esc(last.name)}</button>` : ''}
    <button class="chip" id="pl">${p.length ? p.length + ' giocatori' : 'Giocatori'}</button>
    <button class="chip" id="entra">Entra con un codice</button></div></div></header>
    <main class="wrap home"><div class="filtri" role="search">
      <label class="cerca">${LENTE}<input type="search" id="q" value="${T.esc(F.q)}" placeholder="Cerca un gioco" autocomplete="off" enterkeyhint="search" aria-label="Cerca un gioco"><button class="x" id="q-x" aria-label="Cancella la ricerca"${F.q ? '' : ' hidden'}>×</button></label>
      <div class="fl-row"><button class="fl" id="f-n" aria-pressed="false">Quanti siete?</button><button class="fl" id="f-sq" aria-pressed="false">A squadre</button><button class="fl" id="f-tel" aria-pressed="false">Più telefoni</button><button class="fl caso" id="f-caso">Scegli tu!</button></div>
      <div class="row f-quanti" id="f-quanti" hidden><span>Quanti siete?</span>${T.stepper('fn', F.n || (p.length >= 2 ? Math.min(30, p.length) : 4), 2, 30)}</div>
      <div class="trovati" id="trovati" hidden><p id="trovati-t" role="status"></p><button class="btn alt" id="f-via">Togli i filtri</button></div></div>
    <div class="gruppi"><details class="grp" id="pref" data-grp="${PREF}"${T.get('aperto') === PREF ? ' open' : ''}></details>${T.giro.riga()}${GROUPS.map(gruppo).join('')}</div>
    ${installa()}<p class="foot">Le carte non si ripetono finché non le avete viste tutte.</p></main>
    ${pausa || torna ? `<div class="actions wrap ripresa"><button class="btn big" id="${pausa ? 'last' : 'torna'}">${pausa ? `Riprendi ${T.esc(pausa.nome())}` : torna.testo}</button><button class="btn alt" id="lascia" aria-label="${pausa ? 'Chiudi la partita' : 'Non mi serve più'}">×</button></div>` : ''}`, el => {
    el.querySelector('#pl').onclick = () => T.playersView();
    el.querySelector('#entra').onclick = () => T.libero('Chiudila ed entra', () => { T.dentro(); T.rete.entra(); });
    el.querySelector('#opz').onclick = T.opzioni;
    el.querySelector('#guida').onclick = T.guida.apri;
    // la partita in pausa: il tasto grande in basso, sempre in vista anche tornando giù nella lista
    if (torna) el.querySelector('#torna').onclick = torna.fn;
    const lascia = el.querySelector('#lascia');
    if (lascia) lascia.onclick = () => torna ? (torna.via(), T.home()) : chiudiPausa();
    if (pausa) el.querySelector('#last').onclick = T.riprendiPausa;
    else if (last && !torna) el.querySelector('#last').onclick = () => T.open(last);
    const q = el.querySelector('#q'), x = el.querySelector('#q-x'), fn = el.querySelector('#f-n'), fsq = el.querySelector('#f-sq');
    // dal primo tocco sui filtri niente più entrate animate: una carta che
    // ricompare ripartirebbe col suo ritardo (fino a un secondo)
    const fermo = () => el.querySelector('main').classList.add('fermo');
    ['input', 'click'].forEach(k => el.querySelector('.filtri').addEventListener(k, fermo, true));
    const aggiorna = () => {
      x.hidden = !F.q;
      fn.setAttribute('aria-pressed', !!F.n); fn.textContent = F.n ? `Siete in ${F.n}` : 'Quanti siete?';
      fsq.setAttribute('aria-pressed', F.sq); el.querySelector('#f-tel').setAttribute('aria-pressed', F.tel);
      el.querySelector('#f-quanti').hidden = !F.n;
      filtra(el);
    };
    q.oninput = () => { F.q = q.value; aggiorna(); };
    // Invio chiude la tastiera, così si vedono i giochi trovati
    q.onkeydown = e => { if (e.key === 'Enter') q.blur(); };
    x.onclick = () => { F.q = q.value = ''; aggiorna(); q.focus(); };
    fn.onclick = () => { F.n = F.n ? 0 : T.num('fn'); aggiorna(); };
    el.querySelector('#fn').addEventListener('change', () => { F.n = T.num('fn'); aggiorna(); });
    fsq.onclick = () => { F.sq = !F.sq; aggiorna(); };
    el.querySelector('#f-tel').onclick = () => { F.tel = !F.tel; aggiorna(); };
    el.querySelector('#f-caso').onclick = scegliTu;
    el.querySelector('#giro').onclick = T.giro.apri;
    el.querySelector('#f-via').onclick = () => { F.q = q.value = ''; F.n = 0; F.sq = false; F.tel = false; aggiorna(); };
    el.querySelector('main').addEventListener('click', e => {
      const s = e.target.closest('[data-fav]');
      if (s) return stella(el, s);
      const r = e.target.closest('.grp>summary');
      // uno alla volta, e la riga toccata resta sotto al dito anche se si chiude un gruppo più in alto
      if (r) {
        const y = r.getBoundingClientRect().top;
        el.querySelectorAll('details.grp[open]').forEach(d => { if (d !== r.parentNode) d.open = false; });
        T.set('aperto', r.parentNode.open ? '' : r.parentNode.dataset.grp);
        window.scrollBy(0, r.getBoundingClientRect().top - y);
        return;
      }
      const b = e.target.closest('[data-g]');
      if (b) T.open(gioco(b.dataset.g));
    });
    disegnaPref(el); aggiorna();
  });
};

// poi: dove tornare con "Fatto" (per esempio di nuovo alle squadre); senza, si
// torna alla home. Aperta da un gioco è un passo in più nella cronologia: anche
// il tasto indietro del telefono torna al gioco
T.playersView = poi => {
  poi = typeof poi === 'function' ? poi : null;
  T.cur = null;
  const torna = poi && history.state && history.state.tavolata === 'pagina';
  if (torna) { history.pushState({ tavolata: 'giocatori' }, ''); T.ritorno = poi; } else T.dentro();
  const draw = (focus, msg = '') => {
    const p = T.players();
    T.casa(T.screen('Giocatori', `<div class="set">
      <form class="field" id="f"><input type="text" id="nome" maxlength="18" placeholder="Scrivi un nome" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-describedby="msg"><button class="btn">Aggiungi</button></form>
      <p class="msg" id="msg" role="status">${msg}</p>
      <div class="list">${p.length
        ? p.map((n, i) => `<span class="pill">${T.scambia.nome(i, T.esc(n))}<button data-x="${i}" aria-label="Togli ${T.esc(n)}">×</button></span>`).join('')
        : '<p class="empty">Nessun nome ancora. Servono per i turni, ma si gioca anche senza.</p>'}</div>
      ${p.length > 1 ? '<p class="nota">Tocca due nomi per scambiarli: è l\'ordine di gioco</p>' : ''}
      ${p.length > 1 ? `<div class="actions two" style="padding:0"><button class="btn alt" id="mix">Mescola l'ordine</button><button class="btn alt" id="clr">Tieni premuto: togli tutti</button></div>` : ''}</div>`,
      `<button class="btn" ${poi && !torna ? 'id="fatto"' : 'data-act="back"'}>Fatto (${p.length})</button>`, false), el => {
      if (poi && !torna) el.querySelector('#fatto').onclick = () => poi();
      const inp = el.querySelector('#nome');
      if (focus) inp.focus();
      el.querySelector('#f').onsubmit = e => {
        e.preventDefault();
        const v = inp.value.trim().replace(/\s+/g, ' ');
        if (!v) return;
        const l = T.players();
        // controllo subito, accanto al campo: due nomi uguali confondono i turni
        const gia = l.find(n => n.toLowerCase() === v.toLowerCase());
        if (gia) { el.querySelector('#msg').textContent = `${gia} c'è già: aggiungi l'iniziale del cognome.`; inp.select(); return; }
        l.push(v); T.setPlayers(l); draw(true);
      };
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => T.togli(b.parentNode, () => { const l = T.players(); l.splice(+b.dataset.x, 1); T.setPlayers(l); draw(); }));
      // l'ordine di gioco (l'utente, 2026-12-21): due nomi toccati si scambiano di posto
      if (p.length > 1) T.scambia(el.querySelector('.list'), (a, b) => { const l = T.players(); [l[a], l[b]] = [l[b], l[a]]; T.setPlayers(l); draw(); });
      const m = el.querySelector('#mix');
      if (m) m.onclick = () => { T.setPlayers(T.shuffle(T.players())); draw(); };
      const c = el.querySelector('#clr');
      if (c) T.hold(c, () => { T.setPlayers([]); draw(true, 'Tutti tolti: scrivi i nomi della nuova tavolata.'); });
    });
  };
  draw();
};

// novità: dopo un aggiornamento, la prima volta, un foglio con le cose nuove
// in passi grandi. Chi apre Tavolata per la prima volta non lo vede (per lui
// è tutto nuovo). Da riscrivere a ogni versione con funzioni nuove.
const NOVITA = [
  '🎉 <b>Il guastafeste</b>: gioco nuovo, <b>in giro per casa</b>! Ognuno ha i suoi compiti nelle stanze vere, ma uno finge e addormenta gli altri. Da 4 a 15, un telefono a testa.',
  '🔢 <b>Contami</b>: una volta al giorno Tavolata dice che è stata aperta, per sapere in quanti la usate. Mai chi siete. Si spegne dalle impostazioni.',
  '💣 <b>Quale filo taglio?</b> Gioco nuovo! Uno ha la bomba, gli altri il manuale: ci si salva solo <b>parlando</b>. Da 2 in su, meglio ognuno col suo telefono.',
  '🎲 <b>Dadi bugiardi: Esatto!</b> Pensi che il numero detto sia preciso? Bussa, anche se non tocca a te. Se ci prendi <b>riprendi un dado</b>, se sbagli lo perdi.',
  '🌊 <b>La città sommersa</b>: gioco nuovo! Scegliete di nascosto chi essere, prendete monete e costruite la città più bella in fondo al mare. Da 2 a 8.',
  '🏢 <b>I quattro palazzi si mescolano</b>: tutti insieme, o solo i pezzi che volete. Da <b>Come si gioca?</b>, poi <b>Scelgo io</b>.',
  '🔌 <b>Squadra antimostri</b>: gioco nuovo! Nel palazzo si è svegliata ogni cosa con la spina, e la ditta siete voi. Da 3 a 6.',
  '🙋 <b>Nel palazzo gli aiutanti</b> si chiamano anche in mezzo alla lotta.',
  '🕯️ <b>La setta della cantina</b>: gioco nuovo! Su per il palazzo, coi tentacoli alle spalle. Ma chi diventa <b>adepto</b> non torna indietro. Da 3 a 6.',
  '🐺 <b>Lupi: chi fa il narratore?</b> Ora lo scegliete voi, anche ognuno col suo telefono: nella stanza tocca <b>Cambia</b>.',
  '🩺 <b>Lupi: il medico c\'è sempre</b>, come il lupo.',
  '🧟 <b>I mostri siamo noi</b>: gioco nuovo! Stavolta i mostri siete voi, e quelli che entrano in casa sono gli umani. Da 3 a 6.',
  '🧩 <b>Le espansioni le scegli tu</b>: una sola, qualcuna o tutte insieme. Nessuna ne accende più un\'altra.',
  '🧠 <b>Meno aiuti</b>: le mosse giuste non brillano più. Se sbagli, il gioco ti ferma e ti dice perché. Rivuoi gli aiuti? Tocca <b>?</b> mentre giochi.',
  '👋 <b>Come funziona</b>: la guida dell\'app in sei disegni. È il <b>?</b> in cima.',
  '🕯️ <b>Fuga dalla piramide</b>: gioco nuovo! La sabbia sale: trovate l\'uscita e scappate con l\'oro. Attenti agli scarabei! Da 2 a 8.',
  '🐪 <b>Le tombe perdute</b>: gioco nuovo! Due spedizioni nel deserto, quattro tombe da svuotare e qualcuno che fa il furbo. Da 3 a 9.',
  '⚔️ <b>Due nella piramide</b>: gioco nuovo! Uno contro uno: chi porta via più pepite? Solo in 2.'
];
// i giochi arrivati con le ultime versioni (per chi le ha saltate)
const NUOVI = ['guasta', 'filo', 'sommersa', 'antimostri', 'setta', 'noi', 'fuga', 'tombe', 'piramide', 'palazzo', 'mummia', 'museo', 'isola', 'asini', 'eroi', 'asta', 'maresciallo', 'affari', 'punta', 'ultimedue', 'zero', 'torneo', 'pirati', 'duello', 'paese', 'fiera', 'settemezzo', 'nomicose', 'dizionario', 'botta', 'firma', 'bugia', 'occhio', 'primadopo', 'impiccato', 'dubito', 'battaglia', 'dama', 'cappello', 'cucu', 'bugiardi', 'cinquedadi', 'quadratini', 'sinono', 'occhiolino', 'scacchi', 'biglietti', 'quanti', 'testa', 'solitario', 'scala', 'sasso', 'verofalso', 'indizio', 'riflessi', 'valigia', 'nonna', 'ultima', 'polpette', 'poldadi', 'cuscini'];
T.novitaSeServe = () => {
  const vista = T.get('versione-vista');
  if (vista === T.versione) return;
  T.set('versione-vista', T.versione);
  // solo se cambia la seconda cifra (funzioni nuove): dopo una correzione no
  const xy = v => String(v || '').split('.').slice(0, 2).join('.');
  if (vista && xy(vista) === xy(T.versione)) return;
  if (!T.get('auto')) {
    // una volta sola (0.33.0): le difficoltà scelte prima si dimenticano, se no «Auto» non si accenderebbe mai
    T.games.forEach(g => { const c = g.auto && T.get(g.id); if (c) T.set(g.id, Object.fromEntries(Object.entries(c).filter(([k]) => !(k in g.auto)))); });
    T.set('auto', 1);
  }
  const tornato = vista || T.get('ultimo') || T.keys('visto:').length || T.players().length;
  // "Nuovo" solo sui giochi che non avete mai aperto (la Tombola magari sì)
  if (tornato) T.set('nuovi', [...new Set([...nuovi(), ...NUOVI])].filter(id => T.games.some(g => g.id === id) && !T.get('visto:' + id)));
  T.guida.prima = !tornato;   // per chi è nuovo c'è «Come funziona»
  if (tornato) T.sheet(`<h3>Novità della ${T.versione}</h3><ol>${NOVITA.map(n => `<li>${n}</li>`).join('')}</ol><button class="btn" data-close>Bello, giochiamo</button>`, 'Novità');
};

// impostazioni: poche cose, grandi (consigli-ui.md: niente "8 mila tasti")
const SITO = T.sito = 'https://axel3614.github.io/tavolata/';
T.opzioni = () => {
  const carte = () => T.keys('deck:').reduce((n, k) => n + T.get(k, []).length, 0);
  const testoCarte = n => n
    ? `Carte già uscite: <b>${n}</b>. Non tornano finché il mazzo non finisce.`
    : 'Nessuna carta uscita: i mazzi sono tutti nuovi.';
  T.sheet(`<h3>Impostazioni</h3>
    <label class="row" for="o-suoni"><span>Suoni</span>${T.sw('o-suoni', T.opz.suoni)}</label>
    <label class="row" for="o-vibra"><span>Vibrazione</span>${T.sw('o-vibra', T.opz.vibra)}</label>
    ${T.rigaAiuti('Le carte giuste brillano')}
    <div class="blocco"><p>Scrivete <b>carte vostre</b>: escono insieme alle altre.</p>
    <button class="btn alt" id="o-vostre">Le vostre carte (${T.quanteVostre()})</button></div>
    <div class="blocco"><p id="o-carte" role="status">${testoCarte(carte())}</p>
    <button class="btn alt" id="o-mazzi">Tieni premuto: rimetti le carte</button></div>
    <div class="blocco"><p id="o-regole-t" role="status">Le regole si aprono da sole solo la prima volta.</p>
    <button class="btn alt" id="o-regole">Riaprile alla prossima partita</button></div>
    <div class="blocco"><p id="o-link" role="status">Fate giocare anche gli altri: il link apre Tavolata sul loro telefono.</p>
    <button class="btn alt" id="o-cond">Manda il link agli amici</button></div>
    <div class="blocco"><label class="row" for="o-diario"><span>Manda gli errori</span>${T.sw('o-diario', T.get('diario', true))}</label><p>A chi fa Tavolata arrivano gli <b>errori</b>, il tuo nome e a cosa giochi. <b>Mai</b> carte, ruoli o quello che scrivi.</p>
    ${T.get('diario-chiave') ? '<button class="btn alt" id="o-diagnosi">Diagnosi</button>' : ''}</div>
    <div class="blocco"><label class="row" for="o-conta"><span>Contami</span>${T.sw('o-conta', T.get('conta-acceso', true))}</label><p>Una volta al giorno Tavolata dice che è stata aperta, per contare in quanti la usate. <b>Mai</b> il nome, il telefono o a cosa giochi.</p></div>
    <p class="ver">Tavolata ${T.versione}</p><p class="nota">I nomi tra parentesi sono di altri giochi e di chi li vende: servono solo a capirsi.</p>
    <button class="btn" data-close>Fatto</button>`, 'Impostazioni', s => {
    s.querySelectorAll('[role=switch]').forEach(w => w.onclick = () => {
      const on = w.getAttribute('aria-checked') !== 'true', k = w.id.slice(2);
      w.setAttribute('aria-checked', on);
      if (k === 'diario') return T.set('diario', on);
      if (k === 'conta') return T.set('conta-acceso', on);
      T.setOpz(k, on);
      // appena acceso si sente (o si sente vibrare): così si capisce che va
      if (on && k === 'suoni') T.tone(660, .12);
      if (on && k === 'vibra') T.buzz(80);
    });
    const dg = s.querySelector('#o-diagnosi'); if (dg) dg.onclick = () => T.dalFoglio(() => T.diagnosi());
    s.querySelector('#o-vostre').onclick = () => T.dalFoglio(() => T.vostre());
    T.hold(s.querySelector('#o-mazzi'), () => {
      T.keys('deck:').forEach(T.del);
      s.querySelector('#o-carte').innerHTML = 'Fatto: <b>tutte le carte</b> sono di nuovo nei mazzi.';
    });
    s.querySelector('#o-regole').onclick = () => {
      T.keys('visto:').forEach(T.del);
      s.querySelector('#o-regole-t').innerHTML = 'Fatto: le regole si aprono <b>all\'inizio di ogni gioco</b>, come la prima volta.';
    };
    s.querySelector('#o-cond').onclick = () => T.condividi(SITO, 'Tavolata: i giochi da fare insieme a tavola', h => { s.querySelector('#o-link').innerHTML = h; });
  });
};
}
