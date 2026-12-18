{
T.icon = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;

// la home divisa per tipo di gioco
const GROUPS = [
  ['Bluff e indagini', ['impostore', 'falsario', 'spia', 'lupi', 'propimp', 'psicologo']],
  ['Domande e confessioni', ['propenso', 'nonho', 'obbligo', 'questa']],
  ['Parole e velocità', ['ruota', 'bomba', 'proibita', 'lettere', 'fortuna', 'microfono']],
  ['Mimo, disegni e risate', ['indovina', 'chisono', 'canzoni', 'disegno', 'catena', 'delfino']],
  ['Quiz, carte e tombola', ['quiz', 'altobasso', 'tombola']],
  ['Sfide a due', ['tris', 'quattro', 'ribalta', 'mulino']],
  ['Strumenti da tavolo', ['punti', 'primo', 'squadre', 'dadi', 'clessidra']]
];

const card = (g, wide, i) =>
  `<button class="g${wide ? ' wide' : ''}" style="--c:var(--${g.color});--i:${i}" data-g="${g.id}">${g.icon}<b>${g.name}</b><small>${g.meta}</small></button>`;

// dalla riga dei nomi di un gioco: i giocatori, poi di nuovo al gioco
T.cambiaNomi = () => { const g = T.cur; T.playersView(g ? () => T.open(g) : null); };

// apre un gioco: si ricorda qual è (per "Rigioca") e la prima volta mostra le regole
// (gli strumenti da tavolo no: si capiscono da soli)
T.open = g => {
  T.inCorso = null; T.cur = g; if (!g.tool) T.set('ultimo', g.id);
  T.dentro(); T.awake(); g.start(); if (!g.tool) T.firstRules(g);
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

T.home = () => {
  T.inCorso = null;
  const p = T.players(), seen = new Set();
  const last = T.games.find(g => g.id === T.get('ultimo'));
  let k = 0;
  const sections = GROUPS.map(([title, ids]) => {
    const list = ids.map(id => T.games.find(g => g.id === id)).filter(Boolean);
    list.forEach(g => seen.add(g.id));
    return [title, list];
  });
  const rest = T.games.filter(g => !seen.has(g.id));
  if (rest.length) sections.push(['Altri giochi', rest]);
  T.view(`<header class="hero"><div class="wrap"><div class="hrow"><h1>Tavolata</h1><button class="ib opz" id="opz" aria-label="Impostazioni">${T.icon('<circle cx="50" cy="50" r="37" class="denti"/><circle cx="50" cy="50" r="24" class="anello"/>')}</button></div>
    <p>${T.games.filter(g => !g.tool).length} giochi da fare seduti a tavola, con un telefono solo.</p>
    <div class="chips">${last ? `<button class="chip last" id="last" style="--c:var(--${last.color})"><span class="play" aria-hidden="true"></span>Rigioca ${T.esc(last.name)}</button>` : ''}
    <button class="chip" id="pl">${p.length ? p.length + ' giocatori · modifica' : 'Aggiungi i giocatori'}</button></div></div></header>
    <main class="wrap home">${sections.map(([title, list]) =>
      `<h2 class="sec">${title}</h2><div class="grid">${list.map((g, i) => card(g, list.length % 2 === 1 && i === 0, k++)).join('')}</div>`).join('')}
    ${installa()}<p class="foot">Le carte non si ripetono finché non le avete viste tutte.</p></main>`, el => {
    el.querySelector('#pl').onclick = () => T.playersView();
    el.querySelector('#opz').onclick = T.opzioni;
    if (last) el.querySelector('#last').onclick = () => T.open(last);
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => T.open(T.games.find(g => g.id === b.dataset.g)));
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
    T.view(T.screen('Giocatori', `<div class="set">
      <form class="field" id="f"><input type="text" id="nome" maxlength="18" placeholder="Scrivi un nome" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-describedby="msg"><button class="btn">Aggiungi</button></form>
      <p class="msg" id="msg" role="status">${msg}</p>
      <div class="list">${p.length
        ? p.map((n, i) => `<span class="pill">${T.esc(n)}<button data-x="${i}" aria-label="Togli ${T.esc(n)}">×</button></span>`).join('')
        : '<p class="empty">Nessun nome ancora. Servono per i turni, ma si gioca anche senza.</p>'}</div>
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
      el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const l = T.players(); l.splice(+b.dataset.x, 1); T.setPlayers(l); draw(); });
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
  '<b>Passa la bomba</b> scoppia a sorpresa: nessuno sa quando, nemmeno dal ticchettio.',
  '<b>Impostore</b>: l\'indizio ora è una parola collegata a quella segreta, non la categoria.',
  '<b>I vostri nomi</b> si mettono e si cambiano da ogni gioco, con la riga in alto.',
  'Gioco nuovo: la <b>Tombola</b>, con la smorfia e le cartelle da segnare sul telefono.'
];
T.novitaSeServe = () => {
  const vista = T.get('versione-vista');
  if (vista === T.versione) return;
  T.set('versione-vista', T.versione);
  // solo se cambia la seconda cifra (funzioni nuove): dopo una correzione no
  const xy = v => String(v || '').split('.').slice(0, 2).join('.');
  if (vista && xy(vista) === xy(T.versione)) return;
  const tornato = vista || T.get('ultimo') || T.keys('visto:').length || T.players().length;
  if (tornato) T.sheet(`<h3>Novità della ${T.versione}</h3><ol>${NOVITA.map(n => `<li>${n}</li>`).join('')}</ol><button class="btn" data-close>Bello, giochiamo</button>`, 'Novità');
};

// impostazioni: poche cose, grandi (consigli-ui.md: niente "8 mila tasti")
const SITO = 'https://axel3614.github.io/tavolata/';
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
    <p class="ver">Tavolata ${T.versione} · tutto resta su questo telefono</p>
    <button class="btn" data-close>Fatto</button>`, 'Impostazioni', s => {
    s.querySelectorAll('[role=switch]').forEach(w => w.onclick = () => {
      const on = w.getAttribute('aria-checked') !== 'true', k = w.id.slice(2);
      w.setAttribute('aria-checked', on);
      T.setOpz(k, on);
      // appena acceso si sente (o si sente vibrare): così si capisce che va
      if (on && k === 'suoni') T.tone(660, .12);
      if (on && k === 'vibra') T.buzz(80);
    });
    s.querySelector('#o-vostre').onclick = () => T.dalFoglio(() => T.vostre());
    T.hold(s.querySelector('#o-mazzi'), () => {
      T.keys('deck:').forEach(T.del);
      s.querySelector('#o-carte').innerHTML = 'Fatto: <b>tutte le carte</b> sono di nuovo nei mazzi.';
    });
    s.querySelector('#o-regole').onclick = () => {
      T.keys('visto:').forEach(T.del);
      s.querySelector('#o-regole-t').innerHTML = 'Fatto: le regole si aprono <b>all\'inizio di ogni gioco</b>, come la prima volta.';
    };
    s.querySelector('#o-cond').onclick = async () => {
      const scrivi = h => { s.querySelector('#o-link').innerHTML = h; };
      if (navigator.share) {
        try { await navigator.share({ title: 'Tavolata', text: 'Tavolata: giochi da fare a tavola con un telefono solo', url: SITO }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      try { await navigator.clipboard.writeText(SITO); scrivi('<b>Link copiato!</b> Incollalo nella chat degli amici.'); }
      catch (e) { scrivi(`Il link è <b class="url">${SITO}</b>`); }
    };
  });
};
}
