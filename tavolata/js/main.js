{
T.icon = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;

// la home divisa per tipo di gioco
// Una voce è un gioco, o una famiglia [nome, cosa fa, [giochi]]: una casella sola, e dentro si sceglie quale (l'utente,
// 2026-12-24: «anziché sovraffollare la home li raggrupperei in un solo gioco dove poi scegli la versione»)
const GROUPS = [
  ['Bluff e indagini', [['Impostori', 'Uno di voi bluffa: trovatelo', ['impostore', 'falsario', 'spia', 'propimp']], 'lupi', 'occhiolino', 'psicologo', 'bugia', 'bugiardi']],
  ['Come quelli in scatola', ['paese', 'polpette', 'ultima', 'nonna', 'frasacce', 'torre']],
  ['Domande e confessioni', ['propenso', 'nonho', 'obbligo', 'questa', 'quanti', 'firma', 'botta']],
  ['Parole e velocità', ['ruota', 'nomicose', 'bomba', 'proibita', 'cappello', 'sinono', 'impiccato', 'dizionario', 'lettere', 'testa', 'indizio', 'valigia', 'fortuna', 'biglietti', 'microfono']],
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
  `<div class="gc" style="--c:var(--${g.color});--i:${i}" data-gc="${g.id}"><button class="g" data-g="${g.id}">${g.icon}${nuovi().includes(g.id) ? '<i class="tag-nuovo">Nuovo</i>' : ''}<b>${g.name}</b><small>${g.meta}</small>${g.esp ? `<em>${g.esp} espansioni</em>` : ''}</button>` +
  `<button class="stella" data-fav="${g.id}" aria-pressed="${pref().includes(g.id)}" aria-label="${T.esc(g.name)} nei preferiti">${STELLA}</button></div>`;

const NUOVO = l => l.some(g => nuovi().includes(g.id)) ? '<i class="tag-nuovo">Nuovo</i>' : '';
const famiglia = ([nome, cosa, ids], i) => {
  const l = ids.map(gioco);
  return `<details class="fam" style="--c:var(--${l[0].color});--i:${i}"><summary class="g">${l[0].icon}${NUOVO(l)}<b>${nome}</b><small>${cosa}</small><em>${l.length} giochi</em></summary><div class="grid">${l.map(card).join('')}</div></details>`;
};
// un gruppo: chiuso è una riga sola, e se ne apre uno alla volta (il resto è in T.home). Resta aperto l'ultimo
const gruppo = ([titolo, voci]) => {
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
const trova = (g, q, forse) => { const ws = parole(g.name + ' ' + g.meta); return parole(q).every(x => ws.some(w => somiglia(x, w, forse))); };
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
const scegliTu = () => {
  const n = F.n || T.players().length, usciti = T.get('scelti', []);
  const vanno = T.games.filter(g => !g.tool && passa(g, true) && (n < 2 || (g.min || 1) <= n && n <= (g.max || 99))), nuovi = vanno.filter(g => !usciti.includes(g.id));
  if (!vanno.length) return T.avviso('Nessun gioco così: togliete un filtro');
  const l = nuovi.length ? nuovi : vanno, g = l[T.rnd(l.length)];
  T.set('scelti', [g.id, ...usciti.filter(x => x !== g.id)].slice(0, 8));
  T.tone(660, .08);
  T.sheet(`<div class="scelto" style="--c:var(--${g.color})">${g.icon}<h3>${g.name}</h3><p>${g.meta}</p></div><div class="actions" style="padding:0"><button class="btn" id="si">Giochiamo!</button><button class="btn alt" id="altro">Un altro</button></div>`, 'Il gioco scelto', s => {
    // con una partita in pausa T.open chiede prima, in questo stesso foglio
    s.querySelector('#si').onclick = () => T.pausa ? T.open(g) : T.dalFoglio(() => T.open(g));
    s.querySelector('#altro').onclick = scegliTu;
    s.querySelector('#si').focus({ preventScroll: true });
  });
};
const disegnaPref = el => {
  el.querySelector('#pref .grid').innerHTML = pref().map(gioco).filter(Boolean).map(card).join('');
};
// la stella: la carta resta dov'è (la pagina non salta), il gioco va o esce dai preferiti in cima
const stella = (el, b) => {
  const id = b.dataset.fav, l = pref(), on = !l.includes(id), y = b.getBoundingClientRect().top, inPref = !!b.closest('#pref');
  T.set('preferiti', on ? [...l, id] : l.filter(x => x !== id));
  el.querySelector('main').classList.add('fermo');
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
const installa = () => {
  const ua = navigator.userAgent, dentro = window.Capacitor || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (dentro || location.protocol !== 'https:') return '';
  if (/android/i.test(ua)) return `<a class="inst" href="Tavolata.apk" download><b>Scarica l'app per Android</b><span>Funziona anche senza internet</span></a>`;
  if (/iphone|ipad/i.test(ua)) return `<p class="inst"><b>Vuoi Tavolata come app?</b><span>Tocca <b>Condividi</b> in basso, poi <b>Aggiungi alla schermata Home</b></span></p>`;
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
  T.casa(`<header class="hero"><div class="wrap"><div class="hrow"><h1>Tavolata</h1><button class="ib opz" id="opz" aria-label="Impostazioni">${T.icon('<circle cx="50" cy="50" r="37" class="denti"/><circle cx="50" cy="50" r="24" class="anello"/>')}</button></div>
    <p>${T.games.filter(g => !g.tool).length} giochi da fare seduti a tavola: un telefono solo, o ognuno col suo.</p>
    <div class="chips">${!pausa && !torna && last ? `<button class="chip last" id="last" style="--c:var(--${last.color})"><span class="play" aria-hidden="true"></span>Rigioca ${T.esc(last.name)}</button>` : ''}
    <button class="chip" id="pl">${p.length ? p.length + ' giocatori' : 'Giocatori'}</button>
    <button class="chip" id="entra">Entra con un codice</button></div></div></header>
    <main class="wrap home">${T.festa.scheda()}<div class="filtri" role="search">
      <label class="cerca">${LENTE}<input type="search" id="q" value="${T.esc(F.q)}" placeholder="Cerca un gioco" autocomplete="off" enterkeyhint="search" aria-label="Cerca un gioco"><button class="x" id="q-x" aria-label="Cancella la ricerca"${F.q ? '' : ' hidden'}>×</button></label>
      <div class="fl-row"><button class="fl" id="f-n" aria-pressed="false">Quanti siete?</button><button class="fl" id="f-sq" aria-pressed="false">A squadre</button><button class="fl" id="f-tel" aria-pressed="false">Più telefoni</button><button class="fl caso" id="f-caso">Scegli tu!</button></div>
      <div class="row f-quanti" id="f-quanti" hidden><span>Quanti siete?</span>${T.stepper('fn', F.n || (p.length >= 2 ? Math.min(30, p.length) : 4), 2, 30)}</div>
      <div class="trovati" id="trovati" hidden><p id="trovati-t" role="status"></p><button class="btn alt" id="f-via">Togli i filtri</button></div></div>
    <section class="grp pref" id="pref"><h2 class="sec">I vostri preferiti</h2><div class="grid"></div></section>
    ${GROUPS.map(gruppo).join('')}
    ${installa()}<p class="foot">Le carte non si ripetono finché non le avete viste tutte.</p></main>
    ${pausa || torna ? `<div class="actions wrap ripresa"><button class="btn big" id="${pausa ? 'last' : 'torna'}">${pausa ? `Riprendi ${T.esc(pausa.nome())}` : torna.testo}</button><button class="btn alt" id="lascia" aria-label="${pausa ? 'Chiudi la partita' : 'Non mi serve più'}">×</button></div>` : ''}`, el => {
    el.querySelector('#pl').onclick = () => T.playersView();
    el.querySelector('#entra').onclick = () => T.libero('Chiudila ed entra', () => { T.dentro(); T.rete.entra(); });
    const festa = el.querySelector('#festa');
    if (festa) festa.onclick = T.festa.apri;
    el.querySelector('#opz').onclick = T.opzioni;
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
    q.onkeydown = e => { if (e.key === 'Enter') { q.blur(); T.festa.prova(q.value, () => { F.q = q.value = ''; aggiorna(); }); } };
    x.onclick = () => { F.q = q.value = ''; aggiorna(); q.focus(); };
    fn.onclick = () => { F.n = F.n ? 0 : T.num('fn'); aggiorna(); };
    el.querySelector('#fn').addEventListener('change', () => { F.n = T.num('fn'); aggiorna(); });
    fsq.onclick = () => { F.sq = !F.sq; aggiorna(); };
    el.querySelector('#f-tel').onclick = () => { F.tel = !F.tel; aggiorna(); };
    el.querySelector('#f-caso').onclick = scegliTu;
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
  '<b>Gioco nuovo: Frasacce</b>. Una frase col buco, e ognuno ci mette la risposta più scema che ha in mano. Quasi <b>800 carte</b>, anche le vostre. Fino a 16.',
  '<b>Gioco nuovo: La torre che trema</b>. Sfila un pezzo col dito, <b>piano e dritto</b>, col telefono fermo in mano. Chi la fa cadere perde!',
  '<b>Straccia camicia</b>: escono due carte uguali? Il più veloce che <b>batte sul mucchio</b> lo prende tutto. Se batti a vuoto, ci metti <b>2 carte</b>.',
  '<b>Lettera dopo lettera</b>: tocchi la lettera, la vedi, poi <b>Metti</b>. Una volta messa <b>non si torna più indietro</b>: basta furbate.',
  '<b>Nomi, cose, città</b> ha un <b>arbitro</b>: chi ha aperto la stanza. Decide se una parola vale, e se due sono la stessa scritta in modo diverso (<b>5 punti</b> a testa).',
  '<b>Dodici giochi tradizionali nuovi</b>, tutti anche <b>ognuno col suo telefono</b>. Li trovi in <b>Carte</b>, <b>Dadi e tabelloni</b> e <b>Sfide a due</b>.',
  '<b>Carte</b>: Scala 40, Burraco, Poker (fiches finte), Tressette, Briscola chiamata, Rubamazzo, Straccia camicia, Uomo nero.',
  '<b>Tabelloni</b>: Non t\'arrabbiare fino a <b>8</b>, Dama cinese, Domino, Backgammon.',
  '<b>Scopa</b> ha le <b>Regole in più</b>: asso piglia tutto, a quindici, napola, re bello.',
  '<b>La home è in ordine</b>: i giochi stanno in dieci gruppi. <b>Tocca un gruppo</b> e si apre. I giochi simili, come gli Impostori, stanno in una casella sola.',
  '<b>Guerra di polpette</b>: <b>Il trenino della festa</b>. Gira per casa, e a ogni fermata paghi e prendi un <b>vagone</b>. Al capolinea succede qualcosa a tutti!',
  '<b>Se qualcosa si rompe</b>, Tavolata lo dice a chi la fa: arrivano l\'errore, il tuo nome e a cosa giochi. <b>Mai</b> carte, ruoli o quello che scrivi. Si spegne nelle impostazioni.',
  '<b>Guerra di polpette</b>: <b>Giocattoli a pile</b>. Ventotto carte che si caricano e si scaricano, e undici invitati nuovi.',
  '<b>Guerra di polpette</b>: la partita non si blocca più se gli ultimi rimasti se ne vanno o devono saltare il turno.',
  '<b>Gioco nuovo: Mezzo paese è mio</b>. Compri botteghe, costruisci case e incassi gli affitti. Da 2 a 16, in tanti <b>a squadre</b>.',
  '<b>Suoni e pedine</b>: mancavano sul telefono di chi apre la stanza. Adesso ci sono, e nel <b>Gioco dell\'oca</b> la pedina cammina.',
  '<b>Guerra di polpette</b>: tre espansioni nuove. <b>Luci spente</b> (fantasmi e vespe), <b>La bancarella</b> (caramelle e oggetti) e <b>Che spettacolo!</b> (regole pazze). E 24 invitati in più.',
  '<b>Telefono senza fili disegnato</b>: alla fine le catene si guardano <b>tutti insieme</b>, una alla volta, su ogni telefono.',
  '<b>Gioco nuovo: Guerra di polpette</b>. Ruoli segreti, distanze, duelli: chi rovina la festa? Da 3 a 16, meglio <b>ognuno col suo telefono</b>.',
  '<b>Lettera dopo lettera</b>: se non sai come continuare, adesso c\'è scritto cosa puoi fare. <b>Bluffa</b> o <b>sfida</b>!',
  '<b>Ultima!</b> ha <b>dodici mazzi</b>: Senza pietà, Due facce, Sparacarte, Festa, Tre mucchi… E dodici espansioni. O <b>A sorpresa</b>: ne esce uno a caso.',
  '<b>Ruota delle lettere</b>: finite le lettere cambia la categoria, così non si ripetono le stesse parole.',
  '<b>Nomi, cose, città</b> controlla le parole: una lettera sola non vale più, e quelle che non conosce le decidete voi con <b>Sì</b> o <b>No</b>.',
  '<b>Chi l\'ha scritto?</b> rifatto: le risposte escono tutte insieme, dai un nome a ognuna e alla fine si scopre tutto. La tua non te la chiede più.',
  '<b>Non svegliare la nonna</b>: dieci espansioni, più di 50 carte nuove. Il cane, le due zie, la ciabatta… O <b>A sorpresa</b>: ne esce una a caso.',
  '<b>Tavolo nuovo</b> per <b>Non svegliare la nonna</b> e <b>Ultima!</b>: carte grandi col disegno. Quelle che <b>brillano</b> si possono giocare.',
  '<b>Tocca una carta</b> e leggi cosa fa. Il mazzo si tocca per pescare.',
  '<b>Nomi chiari</b>: Salta, Attacca, Ruba, Annulla. Nelle regole («?») ci sono tutte le carte disegnate.',
  '<b>Espansioni</b>: carte in più nostre per Ultima! e per la nonna. Si accendono nelle impostazioni del gioco.',
  '<b>Quattro giochi nuovi</b>: Vero o falso, Un indizio a testa, Riflessi, La valigia. Tutti fino a 16.',
  '<b>Ognuno col suo telefono è più veloce</b>: si entra e si comincia subito, e se la rete cade riprova da solo.',
  '<b>La difficoltà si regola da sola</b> su quanti siete: indizi, impostori, vite, giri e tempi. Nelle impostazioni è <b>Auto</b>.',
  '<b>Impostore</b>: prima si svela chi è, poi la parola. Così l\'ultima possibilità vale davvero.',
  '<b>Cinque giochi per tavolate grandi</b>: Quanti di voi, Stessa testa, Da 1 a 100, Il numero solitario, Sasso carta forbici coi tifosi.',
  '<b>Fino a 16</b>: Falsario, Scarabocchi, Nomi cose città, Mercante in fiera, Sette e mezzo, Cucù e altri dieci.',
  '<b>Il falsario</b> e gli altri disegni: matite e tasti sempre in vista, niente più tagliato sotto.',
  '<b>Segnapunti</b>: in tanti, i punti di tutti in una schermata sola.'
];
// i giochi arrivati con le ultime versioni (per chi le ha saltate)
const NUOVI = ['paese', 'fiera', 'settemezzo', 'nomicose', 'dizionario', 'botta', 'firma', 'bugia', 'occhio', 'primadopo', 'impiccato', 'dubito', 'battaglia', 'dama', 'cappello', 'cucu', 'bugiardi', 'cinquedadi', 'quadratini', 'sinono', 'occhiolino', 'scacchi', 'biglietti', 'quanti', 'testa', 'solitario', 'scala', 'sasso', 'verofalso', 'indizio', 'riflessi', 'valigia', 'nonna', 'ultima', 'polpette'];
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
    <p class="ver">Tavolata ${T.versione}</p>
    <button class="btn" data-close>Fatto</button>`, 'Impostazioni', s => {
    s.querySelectorAll('[role=switch]').forEach(w => w.onclick = () => {
      const on = w.getAttribute('aria-checked') !== 'true', k = w.id.slice(2);
      w.setAttribute('aria-checked', on);
      if (k === 'diario') return T.set('diario', on);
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
