{
// Ognuno col suo telefono (2026-12-19). Un telefono apre la stanza e fa girare
// il gioco; gli altri entrano col codice di 4 lettere e vedono solo il proprio
// segreto. Le stanze passano per Firebase Realtime Database con REST ed
// EventSource: niente librerie, niente account (ogni telefono ha un id a caso,
// tavolata:io). Regole del database in docs/piu-telefoni.md.
// shortcut: le regole controllano forma e misure, non chi scrive: chi conosce codice e
// id potrebbe leggere i segreti a mano. Se diventa un problema: accesso anonimo di Firebase.
const DB = 'https://tavolata-cfb8b-default-rtdb.europe-west1.firebasedatabase.app';
const LETTERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // senza I e O, che sembrano 1 e 0
const ORE6 = 6 * 3600e3; // una stanza vale per la serata
let io = T.get('io');
if (!io) { io = crypto.randomUUID().replace(/-/g, '').slice(0, 20); T.set('io', io); }

const url = p => `${DB}/stanze/${p}.json`;
const manda = (p, v, method = 'PUT') => fetch(url(p), { method, body: JSON.stringify(v) }).then(r => { if (!r.ok) throw new Error('rete ' + r.status); });
const leggi = p => fetch(url(p)).then(r => r.ok ? r.json() : Promise.reject(new Error('rete ' + r.status)));
// un pezzo della stanza in diretta: fn riceve il valore intero a ogni cambio
const ascolta = (p, fn) => {
  let v = null;
  const metti = (path, d) => {
    const k = path.split('/').filter(Boolean);
    if (!k.length) { v = d; return; }
    if (!v || typeof v !== 'object') v = {};
    let o = v;
    for (const x of k.slice(0, -1)) o = o[x] = o[x] && typeof o[x] === 'object' ? o[x] : {};
    if (d === null) delete o[k[k.length - 1]]; else o[k[k.length - 1]] = d;
  };
  const es = new EventSource(url(p));
  es.addEventListener('put', e => { const m = JSON.parse(e.data); metti(m.path, m.data); fn(v); });
  es.addEventListener('patch', e => { const m = JSON.parse(e.data); for (const k in m.data) metti(m.path + '/' + k, m.data[k]); fn(v); });
  es.addEventListener('cancel', () => fn(null));
  return () => es.close();
};
// al massimo 30 lettere: di più il database non lo prende
const mioNome = () => String(T.get('mio-nome') || T.players()[0] || 'Chi apre').slice(0, 30);

// la stanza di questo telefono resta per la serata, anche cambiando gioco
let mia = T.get('mia-stanza');
const apriStanza = async gioco => {
  if (mia && Date.now() - mia.t < ORE6) {
    const x = await leggi(mia.s);
    if (x && x.host === io) { mia.t = Date.now(); T.set('mia-stanza', mia); await manda(mia.s, { gioco, t: mia.t }, 'PATCH'); return mia.s; }
  }
  for (;;) {
    const s = Array.from({ length: 4 }, () => LETTERE[T.rnd(LETTERE.length)]).join('');
    const x = await leggi(s);
    if (x && Date.now() - x.t < ORE6) continue;
    const t = Date.now();
    await manda(s, { t, host: io, gioco, gente: { [io]: { nome: mioNome(), t } } });
    mia = { s, t }; T.set('mia-stanza', mia);
    return s;
  }
};

// il segreto: prima la copertina (nessuno lo vede per caso), poi la carta
const svela = (titolo, m, fatto) => T.view(T.screen(titolo,
  `<div class="who"><p class="lead">È arrivato il tuo segreto</p><p class="n">Tocca per vederlo</p><p>Non farlo vedere agli altri</p></div>`,
  `<button class="btn big" id="see">Mostra</button>`, false), el => {
  el.querySelector('#see').onclick = () => {
    // suono, vibrazione e colore uguali per tutti: chi è vicino capirebbe chi è il cattivo
    T.tone(660, .1); T.buzz(20);
    T.view(T.screen(titolo, `<div class="reveal" style="--c:var(--sky)">${m.lead ? `<p>${T.esc(m.lead)}</p>` : ''}<p class="w${(m.w || '').length > 26 ? ' lunga' : ''}">${T.esc(m.w || '')}</p>${m.p ? `<p>${T.esc(m.p)}</p>` : ''}</div><p class="lead">Memorizza e non farti vedere.</p>`,
      `<button class="btn big" id="hide">Fatto, nascondi</button>`, false), el2 => { el2.querySelector('#hide').onclick = fatto; });
  };
});

T.rete = {};

// chi apre: il codice grande, chi è entrato (× per togliere chi se n'è andato),
// "Comincia" da min persone a quante ne vuole il gioco (g.max); poi(nomi, ids,
// io), in ordine di arrivo: io è il posto di chi ha aperto la stanza
T.rete.apri = (g, min, poi) => {
  T.view(T.screen(g.name, '<div class="who"><p class="lead">Apro la stanza…</p></div>', '', false));
  apriStanza(g.id).then(s => T.view(T.screen(g.name, `<div class="who corto"><p class="lead">Sugli altri telefoni: Tavolata, <b>Entra con un codice</b></p><p class="n codice">${s}</p></div>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(mioNome())}"></label>
    <p class="nota" id="quanti"></p><ul class="res" id="gente"></ul>`,
    `<button class="btn big" id="via" disabled>Comincia</button>`), el => {
    let l = [];
    const via = el.querySelector('#via');
    const stop = ascolta(s + '/gente', v => {
      l = Object.entries(v || {}).sort((a, b) => a[1].t - b[1].t);
      el.querySelector('#gente').innerHTML = l.map(([id, x]) => `<li class="${id === io ? 'y' : ''}">${T.esc(x.nome)}${id === io ? '' : ` <button class="via" data-via="${id}" aria-label="Togli ${T.esc(x.nome)}">×</button>`}</li>`).join('');
      el.querySelector('#quanti').innerHTML = `Dentro: <b>${l.length}</b>${l.length < min ? ` · ne servono almeno ${min}` : l.length > g.max ? ` · al massimo ${g.max}` : ''}`;
      via.disabled = l.length < min || l.length > g.max;
    });
    el.querySelector('#gente').onclick = e => { const b = e.target.closest('[data-via]'); if (b) manda(`${s}/gente/${b.dataset.via}`, null).catch(() => {}); };
    el.querySelector('#mio').addEventListener('change', e => { const n = e.target.value.trim(); if (n) { T.set('mio-nome', n); manda(`${s}/gente/${io}/nome`, n).catch(() => {}); } });
    via.onclick = () => { stop(); const ids = l.map(x => x[0]); poi(l.map(x => x[1].nome), ids, ids.indexOf(io)); };
    return stop;
  }), () => { T.avviso('Niente internet: la stanza non si apre'); g.start(); });
};

// chi apre manda a ognuno il suo segreto ({lead, w, p}) e guarda il suo qui (se
// non gioca, come il narratore dei Lupi, non è tra gli ids); poi aspetta che lo vedano tutti ("Avanti lo stesso" se qualcuno si è perso)
T.rete.segreti = (g, ids, lista, poi) => {
  const s = mia.s, n = Date.now(), mio = lista[ids.indexOf(io)];
  manda(s + '/a', Object.fromEntries(ids.map((id, i) => [id, { n, ...lista[i] }])), 'PATCH')
    .catch(() => T.avviso('Niente internet: i segreti non sono partiti'));
  const attesa = () => T.view(T.screen(g.name, `<div class="who corto"><p class="lead">Ognuno guarda il suo telefono</p><p class="n" id="visti">…</p><p>hanno visto il segreto</p></div>`,
    `<button class="btn big" id="via">Avanti</button>${mio ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : ''}`), el => {
    const via = el.querySelector('#via');
    const stop = ascolta(s + '/visto', v => {
      const k = ids.filter(id => v && v[id] === n).length, manca = ids.length - k;
      el.querySelector('#visti').textContent = `${k} su ${ids.length}`;
      via.textContent = manca ? `Avanti lo stesso (${manca === 1 ? 'manca 1' : `mancano ${manca}`})` : 'Tutti hanno visto: avanti';
    });
    via.onclick = () => { stop(); poi(); };
    if (mio) el.querySelector('#rivedi').onclick = () => { stop(); svela(g.name, mio, attesa); };
    return stop;
  });
  // "visto" perso (stanza chiusa, niente internet): pazienza, chi apre ha "Avanti lo stesso"
  if (!mio) return attesa();
  svela(g.name, mio, () => { manda(`${s}/visto/${io}`, n).catch(() => {}); attesa(); });
};

// chi entra: codice e nome, poi aspetta i segreti; la stanza la segue finché
// non torna alla home (T.home chiama T.rete.lascia)
let fermo = null;
T.rete.lascia = () => { if (fermo) { fermo(); fermo = null; } };
T.rete.entra = () => T.view(T.screen('Entra con un codice', `<div class="set">
    <label class="blk"><span>Il codice della stanza</span><input class="campo codice-in" id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(T.get('mio-nome') || '')}"></label>
  </div><p class="nota">Il codice è sul telefono di chi apre la partita.</p>`,
  `<button class="btn big" id="dentro">Entra</button>`, false), el => {
  const cod = el.querySelector('#cod');
  cod.addEventListener('input', () => { cod.value = cod.value.toUpperCase().replace(/[^A-Z]/g, ''); });
  el.querySelector('#dentro').onclick = async () => {
    const s = cod.value, nome = el.querySelector('#mio').value.trim();
    if (s.length !== 4) return T.avviso('Il codice ha <b>4 lettere</b>');
    if (!nome) return T.avviso('Scrivi il tuo nome');
    let x;
    try { x = await leggi(s); } catch (e) { return T.avviso('Niente internet: riprova'); }
    if (!x || Date.now() - x.t > ORE6) return T.avviso(`Nessuna stanza <b>${T.esc(s)}</b>: controlla il codice`);
    T.set('mio-nome', nome);
    // rientrando si tiene il posto nella fila
    try { await manda(`${s}/gente/${io}`, { nome, t: (x.gente && x.gente[io] && x.gente[io].t) || Date.now() }); } catch (e) { return T.avviso('Niente internet: riprova'); }
    ospite(s);
  };
});

const ospite = s => {
  let visto = 0, ultimo = null;
  const aspetta = () => T.view(T.screen('Tavolata', `<div class="who"><p class="lead">Sei nella stanza</p><p class="n codice">${s}</p><p>${ultimo ? 'Fatto! Ora si gioca tutti insieme' : 'Aspetta che si cominci'}</p></div>`,
    ultimo ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : '', false), el => {
    const b = el.querySelector('#rivedi');
    if (b) b.onclick = () => svela('Tavolata', ultimo, aspetta);
  });
  T.rete.lascia();
  const stopA = ascolta(`${s}/a/${io}`, m => {
    if (!m || !(m.n > visto)) return;
    visto = m.n; ultimo = m; T.buzz([60, 40, 60]);
    svela('Tavolata', m, () => { manda(`${s}/visto/${io}`, m.n).catch(() => {}); aspetta(); });
  });
  const stopT = ascolta(`${s}/t`, t => { if (t === null) { T.rete.lascia(); T.avviso('La stanza è chiusa'); T.home(); } });
  fermo = () => { stopA(); stopT(); };
  aspetta();
};
}
