{
T.icon = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;

// la home divisa per tipo di gioco
const GROUPS = [
  ['Bluff e indagini', ['impostore', 'spia', 'propimp', 'psicologo']],
  ['Domande e confessioni', ['propenso', 'nonho', 'obbligo', 'questa']],
  ['Parole e velocità', ['ruota', 'bomba', 'proibita', 'fortuna', 'microfono']],
  ['Mimo e risate', ['chisono', 'delfino']]
];

const card = (g, wide, i) =>
  `<button class="g${wide ? ' wide' : ''}" style="--c:var(--${g.color});--i:${i}" data-g="${g.id}">${g.icon}<b>${g.name}</b><small>${g.meta}</small></button>`;

// apre un gioco: si ricorda qual è (per "Rigioca") e la prima volta mostra le regole
T.open = g => {
  T.cur = g; T.set('ultimo', g.id);
  T.awake(); g.start(); T.firstRules(g);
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
  T.view(`<header class="hero"><div class="wrap"><h1>Tavolata</h1>
    <p>${T.games.length} giochi da fare seduti a tavola, con un telefono solo.</p>
    <div class="chips">${last ? `<button class="chip last" id="last" style="--c:var(--${last.color})"><span class="play" aria-hidden="true"></span>Rigioca ${T.esc(last.name)}</button>` : ''}
    <button class="chip" id="pl">${p.length ? p.length + ' giocatori · modifica' : 'Aggiungi i giocatori'}</button></div></div></header>
    <main class="wrap home">${sections.map(([title, list]) =>
      `<h2 class="sec">${title}</h2><div class="grid">${list.map((g, i) => card(g, list.length % 2 === 1 && i === 0, k++)).join('')}</div>`).join('')}
    ${installa()}<p class="foot">Le carte non si ripetono finché non le avete viste tutte.</p></main>`, el => {
    el.querySelector('#pl').onclick = T.playersView;
    if (last) el.querySelector('#last').onclick = () => T.open(last);
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => T.open(T.games.find(g => g.id === b.dataset.g)));
  });
};

T.playersView = () => {
  T.cur = null;
  const draw = (focus, msg = '') => {
    const p = T.players();
    T.view(T.screen('Giocatori', `<div class="set">
      <form class="field" id="f"><input type="text" id="nome" maxlength="18" placeholder="Scrivi un nome" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-describedby="msg"><button class="btn">Aggiungi</button></form>
      <p class="msg" id="msg" role="status">${msg}</p>
      <div class="list">${p.length
        ? p.map((n, i) => `<span class="pill">${T.esc(n)}<button data-x="${i}" aria-label="Togli ${T.esc(n)}">×</button></span>`).join('')
        : '<p class="empty">Nessun nome ancora. Servono per i turni, ma si gioca anche senza.</p>'}</div>
      ${p.length > 1 ? `<div class="actions two" style="padding:0"><button class="btn alt" id="mix">Mescola l'ordine</button><button class="btn alt" id="clr">Tieni premuto: togli tutti</button></div>` : ''}</div>`,
      `<button class="btn" data-act="back">Fatto (${p.length})</button>`, false), el => {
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
}
