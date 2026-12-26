{
// Il giro dei giochi (0.60.0; l'utente, 2026-12-25: «uno storico di tutti i giochi che io abbia mai giocato… per capire come provarli tutti»).
// Ogni telefono segna da solo a cosa ha giocato, quando e con quale versione, e resta lì: giocati = { gioco: { n volte, t ultima, v versione } }.
// Se dopo quella versione è stato corretto un difetto (js/data/sistemati.js, terzo posto) torna tra quelli da riprovare; se è arrivato solo
// qualcosa in più resta tra i provati, con scritto cosa.
const SECONDI = 45;   // meno di così è una sbirciata, non una partita
// la prima volta: i giochi aperti prima d'ora si sanno solo dalle regole già viste (senza data né versione)
if (!T.get('giocati')) T.set('giocati', Object.fromEntries(T.keys('visto:').map(k => [k.slice(6), { n: 0 }])));
// chi entrava nella stanza di un altro fino alla 0.65 non era contato: dove si può, si vede dalle parole che gli sono rimaste
if (!T.get('giro-stanze')) {
  T.set('giro-stanze', 1); const l = T.get('giocati');
  ['spia', 'proibita', 'propenso', 'questa'].forEach(id => { if (!l[id] && T.get('deck:' + id, []).length) l[id] = { n: 0 }; }); T.set('giocati', l);
}
const giochi = () => T.games.filter(g => !g.tool), giocati = () => T.get('giocati', {});
const numero = v => String(v || 0).split('.').reduce((a, x) => a * 1000 + +x, 0);
const difetto = s => !s ? 0 : s[2] === 1 ? s[0] : s[2];   // la versione dell'ultimo difetto corretto
const come = g => { const x = giocati()[g.id]; return !x ? 'mai' : numero(x.v) < numero(difetto(T.data.sistemati[g.id])) ? 'riprova' : 'si'; };
const novita = g => { const x = giocati()[g.id], s = T.data.sistemati[g.id]; return s && come(g) === 'si' && numero(x.v) < numero(s[0]) ? s[1] : ''; };
const segna = (id, volta) => { const l = giocati(), x = l[id] || { n: 0 }; T.set('giocati', { ...l, [id]: { n: x.n + (volta && Date.now() - (x.t || 0) > 6e5 ? 1 : 0), t: Date.now(), v: T.versione } }); };
// si gioca davvero: non le impostazioni, non la stanza che si riempie
// chi è entrato in una stanza: il gioco è quello scelto da chi l'ha aperta
const mio = () => { const v = T.rete.viva(); return v && !v.capo ? T.games.find(g => g.name === v.nome()) || null : T.cur; };
const gioca = () => { const g = mio(), a = document.getElementById('app'); return !!g && !g.tool && !a.hidden && !a.querySelector('#go,.set,.entrano,.ferma'); };
let qui = { g: null, s: 0 };
setInterval(() => {
  const g = mio(); if (g !== qui.g) qui = { g, s: 0 };
  if (gioca() && document.visibilityState === 'visible' && ++qui.s === SECONDI) segna(g.id, true);
}, 1000);

const quando = t => new Date(t).toLocaleDateString('it', { day: 'numeric', month: 'long' });
const ICONA = T.icon('<path d="M14 24h44v12H14zM14 46h30v12H14zM14 68h24v12H14z"/><path d="m50 68 13 13 25-31" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>');
const TAV = { riprova: 'Da riprovare', mai: 'Mai provati', si: 'Provati' };
const VUOTO = { riprova: 'Niente da riprovare. Qui arrivano i giochi dove si corregge un <b>difetto</b> dopo che li avete giocati.', mai: 'Li avete provati <b>tutti</b>!', si: 'Ancora nessuno: i giochi si segnano <b>da soli</b> quando ci giocate.' };
const dividi = () => { const l = { riprova: [], mai: [], si: [] }; giochi().forEach(g => l[come(g)].push(g)); return l; };
const sotto = (g, k) => { const x = giocati()[g.id]; return k === 'riprova' ? T.data.sistemati[g.id][1] : k === 'mai' ? g.meta : novita(g) ? `Novità: ${novita(g)}` : !x.t ? 'Aperto in passato' : `${x.n > 1 ? `${x.n} volte, l'ultima` : 'Giocato'} il ${quando(x.t)}`; };
const pagina = (k, y = 0) => {
  const d = dividi(), tutti = giochi().length, fatti = tutti - d.mai.length, x = giocati(), n = T.players().length, va = g => n < 2 || (g.min || 1) <= n && n <= (g.max || 99);
  k = k || (d.riprova.length ? 'riprova' : 'mai');
  const l = k === 'si' ? d.si.sort((a, b) => (x[b.id].t || 0) - (x[a.id].t || 0)) : k === 'mai' ? d.mai.sort((a, b) => va(b) - va(a)) : d.riprova.sort((a, b) => numero(T.data.sistemati[b.id][0]) - numero(T.data.sistemati[a.id][0]));
  T.cur = null;
  T.casa(T.screen('Da provare', `<div class="gi-testa"><p>Provati <b>${fatti}</b> su ${tutti}</p><i><i style="width:${100 * fatti / tutti}%"></i></i></div>
    <div class="seg gi-tav">${Object.keys(TAV).map(t => `<button data-t="${t}" aria-pressed="${t === k}">${TAV[t]} <b>${d[t].length}</b></button>`).join('')}</div>
    ${l.length ? `<ul class="gi-l">${l.map(g => `<li style="--c:var(--${g.color})"><button data-g="${g.id}"><i>${g.icon}</i><span><b>${g.name}</b><small>${sotto(g, k)}</small></span></button><button class="gi-ok" data-ok="${g.id}" aria-pressed="${k === 'si'}" aria-label="${T.esc(g.name)}: ${k === 'si' ? 'rimettilo tra quelli da provare' : 'segnalo come provato'}">✓</button></li>`).join('')}</ul>` : `<p class="nota">${VUOTO[k]}</p>`}`,
    `${l.length ? '<button class="btn big" id="pesca">Pescane uno!</button>' : '<button class="btn big" data-act="back">Fatto</button>'}`, false), el => {
    el.querySelector('.stage').classList.add('alto'); if (y) scrollTo(0, y);
    el.querySelector('.gi-tav').onclick = e => { const b = e.target.closest('[data-t]'); if (b) pagina(b.dataset.t); };
    const p = el.querySelector('#pesca'); if (p) p.onclick = () => T.scegliTu(l.map(g => g.id));
    const u = el.querySelector('.gi-l'); if (u) u.onclick = e => {
      const b = e.target.closest('[data-g]'), ok = e.target.closest('[data-ok]');
      if (b) return T.open(T.games.find(g => g.id === b.dataset.g));
      if (!ok) return;
      const g = T.games.find(q => q.id === ok.dataset.ok), qua = scrollY; T.buzz(20);
      if (k === 'si') { const o = giocati(); delete o[g.id]; T.set('giocati', o); T.avviso(`<b>${g.name}</b> è di nuovo tra quelli da provare`); } else { segna(g.id); T.avviso(`<b>${g.name}</b> è tra i provati`); }
      T.togli(ok.parentNode, () => pagina(k, qua));
    };
  });
};
T.giro = {
  gioca, come,
  apri: () => { T.dentro(); pagina(); },
  riga: () => { const d = dividi(), da = d.mai.length + d.riprova.length; return `<button class="gi-riga" id="giro" style="--c:var(--mint)"><i class="ic">${ICONA}</i><span><b class="sec">Da provare</b><small>${d.riprova.length ? `${d.riprova.length} da riprovare, ` : ''}${d.mai.length} mai provati</small></span><em>${da}</em></button>`; }
};
}
