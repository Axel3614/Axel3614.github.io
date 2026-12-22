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
// un testo lungo nei posti di a, in w (200) e p (400): mai a metà di un'emoji
const spezza = t => { const k = /[\ud800-\udbff]/.test(t[199]) ? 199 : 200; return { w: t.slice(0, k), p: t.slice(k) }; };
// un pezzo della stanza in diretta: fn riceve il valore intero a ogni cambio
const ascolta = (p, fn, q = '') => {
  let v = null;
  const metti = (path, d) => {
    const k = path.split('/').filter(Boolean);
    if (!k.length) { v = d; return; }
    if (!v || typeof v !== 'object') v = {};
    let o = v;
    for (const x of k.slice(0, -1)) o = o[x] = o[x] && typeof o[x] === 'object' ? o[x] : {};
    if (d === null) delete o[k[k.length - 1]]; else o[k[k.length - 1]] = d;
  };
  let es, chiuso = false;
  const apri = () => {
    if (chiuso) return;
    es = new EventSource(url(p) + q);
    es.addEventListener('put', e => { const m = JSON.parse(e.data); metti(m.path, m.data); fn(v); });
    es.addEventListener('patch', e => { const m = JSON.parse(e.data); for (const k in m.data) metti(m.path + '/' + k, m.data[k]); fn(v); });
    es.addEventListener('cancel', () => fn(null));
    // di solito si riattacca da solo; se il browser ha rinunciato si riapre
    const questo = es;
    es.onerror = () => { if (questo === es && es.readyState === 2) setTimeout(() => { if (questo === es) apri(); }, 2000); };
  };
  // telefono sbloccato: il collegamento può sembrare vivo e non esserlo più. Si riapre, e arriva il valore intero
  const sveglia = () => { if (document.visibilityState === 'visible') { es.close(); apri(); } };
  document.addEventListener('visibilitychange', sveglia);
  apri();
  return () => { chiuso = true; es.close(); document.removeEventListener('visibilitychange', sveglia); };
};
// al massimo 30 lettere: di più il database non lo prende
const mioNome = () => String(T.get('mio-nome') || T.players()[0] || 'Chi apre').slice(0, 30);

// la stanza di questo telefono resta per la serata, anche cambiando gioco
let mia = T.get('mia-stanza');
const apriStanza = async gioco => {
  if (mia && Date.now() - mia.t < ORE6) {
    const x = await leggi(mia.s);
    // a: null: via segreti, carte e disegni di prima, e chi è dentro torna ad aspettare
    if (x && x.host === io) { mia.t = Date.now(); T.set('mia-stanza', mia); await manda(mia.s, { gioco, t: mia.t, a: null }, 'PATCH'); return mia.s; }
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
    T.tone(660, .1); T.buzz(20); T.vista(String(m.w || ''));
    T.view(T.screen(titolo, `<div class="reveal" style="--c:var(--sky)">${m.lead ? `<p>${T.esc(m.lead)}</p>` : ''}<p class="w${(m.w || '').length > 26 ? ' lunga' : ''}">${T.esc(m.w || '')}</p>${m.p ? `<p>${T.esc(m.p)}</p>` : ''}</div><p class="lead">Memorizza e non farti vedere.</p>`,
      `<button class="btn big" id="hide">Fatto, nascondi</button>`, false), el2 => { el2.querySelector('#hide').onclick = fatto; });
  };
});

T.rete = {};

// chi apre: il QR da inquadrare (si tocca per ingrandirlo) e il codice, chi è entrato (× per togliere chi se n'è andato),
// "Comincia" da min persone a quante ne vuole il gioco (g.max); poi(nomi, ids,
// io, stanza), in ordine di arrivo: io è il posto di chi ha aperto la stanza
T.rete.apri = (g, min, poi) => {
  T.rete.lascia();
  mioSegreto = urna = null; viva = { nome: () => g.name };
  T.view(T.screen(g.name, '<div class="who"><p class="lead">Apro la stanza…</p></div>', '', false));
  apriStanza(g.id).then(s => T.view(T.screen(g.name, `<div class="who corto entrano"><button class="qr" id="qr" aria-label="QR della stanza: ingrandisci">${T.qr(T.sito + '#' + s)}</button><div><p class="lead">Gli altri <b>inquadrano il QR</b> o scrivono</p><p class="n codice">${s}</p></div></div>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(mioNome())}"></label>
    <p class="nota" id="quanti"></p><ul class="res" id="gente"></ul>`,
    `<button class="btn big" id="via" disabled>Comincia</button>`), el => {
    el.querySelector('#qr').onclick = () => T.sheet(`<h3>Inquadrate e siete dentro</h3><div class="qr grande">${T.qr(T.sito + '#' + s)}</div><p class="n codice">${s}</p><button class="btn" data-close>Fatto</button>`, 'QR della stanza');
    let l = [];
    const via = el.querySelector('#via'), gente = el.querySelector('#gente'), nome = x => T.esc(x[1].nome);
    // l'ordine di gioco lo decide chi apre (l'utente, 2026-12-21): tocca due nomi e si scambiano.
    // Chi entra dopo va in fondo; l'ordine resta finché resta la stanza, anche cambiando gioco.
    // In 4 a coppie (Briscola, Scopa) il 1° gioca col 3°; a squadre alterne (g.alterni,
    // Parola proibita) i posti dispari contro i pari
    if (ordine.s !== s) ordine = { s, ids: [] };
    const posto = id => { const i = ordine.ids.indexOf(id); return i < 0 ? 1e9 : i; };
    const fila = () => [...l].sort((a, b) => posto(a[0]) - posto(b[0]));
    const coppie = () => g.squadre === 4 && l.length === 4;
    const scrivi = () => {
      const f = fila(), sc = gente.querySelector('[aria-pressed="true"]'), pochi = l.length < min || l.length > g.max;
      gente.innerHTML = f.map(([id, x], i) => `<li class="${id === io ? 'y' : ''}">${T.scambia.nome(id, `${i + 1}. ${T.esc(x.nome)}`, sc && sc.dataset.sc === id)}${id === io ? '' : `<button class="via" data-via="${id}" aria-label="Togli ${T.esc(x.nome)}">×</button>`}</li>`).join('');
      // le squadre in una riga, come le coppie: «Anna e Carla contro Bruno e Dario»
      const e = x => x.length > 1 ? `${x.slice(0, -1).join(', ')} e ${x[x.length - 1]}` : x.join('');
      const sq = (coppie() || g.alterni && !pochi) && [0, 1].map(q => `<b>${e(f.filter((_, i) => i % 2 === q).map(nome))}</b>`).join(' contro ');
      el.querySelector('#quanti').innerHTML = (sq || `Dentro: <b>${l.length}</b>${l.length < min ? ` · ne servono almeno ${min}` : l.length > g.max ? ` · al massimo ${g.max}` : ''}`)
        + (l.length > 1 ? '<br>Tocca due nomi per scambiarli di posto' : '');
      via.disabled = pochi;
    };
    T.scambia(gente, (a, b) => {
      const f = fila().map(x => x[0]), i = f.indexOf(a), j = f.indexOf(b);
      if (i < 0 || j < 0) return scrivi();
      [f[i], f[j]] = [f[j], f[i]]; ordine.ids = f; scrivi();
    });
    const stop = ascolta(s + '/gente', v => { l = Object.entries(v || {}).sort((a, b) => a[1].t - b[1].t); scrivi(); });
    gente.onclick = e => { const b = e.target.closest('[data-via]'); if (b) manda(`${s}/gente/${b.dataset.via}`, null).catch(() => {}); };
    el.querySelector('#mio').addEventListener('change', e => { const n = e.target.value.trim(); if (n) { T.set('mio-nome', n); manda(`${s}/gente/${io}/nome`, n).catch(() => {}); } });
    via.onclick = () => { stop(); const f = fila(), ids = f.map(x => x[0]); poi(f.map(x => x[1].nome), ids, ids.indexOf(io), s); };
    return stop;
  }), () => { viva = null; T.avviso('Niente internet: la stanza non si apre'); g.start(); });
};

// chi apre manda a ognuno il suo segreto ({lead, w, p}) e guarda il suo qui (se
// non gioca, come il narratore dei Lupi, non è tra gli ids); poi aspetta che lo vedano tutti ("Avanti lo stesso" se qualcuno si è perso)
T.rete.segreti = (g, ids, lista, poi) => {
  const s = mia.s, n = Date.now(), mio = mioSegreto = lista[ids.indexOf(io)] || null;
  manda(s + '/a', { ...pulisci(), ...Object.fromEntries(ids.map((id, i) => [id, { n, ...lista[i] }])) }, 'PATCH')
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

// l'ascolto in corso (di chi entra, o di chi fa girare una partita a carte): si
// ferma tornando alla home (T.home chiama T.rete.lascia)
let fermo = null;
const smetti = () => { if (fermo) { fermo(); fermo = null; } };
T.rete.lascia = () => { viva = null; smetti(); };
// la stanza della partita in corso, di chi apre o di chi entra: col tasto indietro
// la partita resta viva (T.pausa in core.js); nome() dice di che gioco è
let viva = null, ordine = { s: null, ids: [] };   // ordine: chi gioca dopo chi, deciso nella stanza s
T.rete.viva = () => viva;

// ---- le carte, ognuno con la sua mano sul suo telefono (2026-12-20). Chi apre fa
// girare la partita: a ogni mossa manda a ognuno la sua vista (la sua mano; degli
// altri e del mazzo solo quante carte) e aspetta la mossa di chi tocca. Passa dai
// posti dei segreti, così le regole del database restano quelle: la vista è JSON
// in w e p (600 caratteri al massimo), la mossa il numero in «visto»: n * 1000 + mossa.
// Ogni gioco dà g.disegna(s, j, gioca), g.mossa(s, m) e, se ha altro da coprire o
// da non mandare, g.nascondi(s, j). Nello stato: s.rete da chi apre, s.io da chi entra.
const CARTE = 'Aggiorna Tavolata per giocare a carte da qui';   // lo legge solo chi ha una versione vecchia
const busta = (g, s, j, n) => {
  const nomi = s.nomi.map(x => [...x].slice(0, s.nomi.length > 4 ? 10 : 14).join(''));
  const v = { ...s, nomi, mani: s.mani.map((m, i) => i === j ? m : m.length), mazzo: s.mazzo.length, prese: undefined, rete: undefined, suonato: undefined, ...(g.nascondi ? g.nascondi(s, j) : {}), io: j };
  let t = JSON.stringify([g.id, v]);
  if (t.length > 599) t = JSON.stringify([g.id, { ...v, log: '', nota: '' }]);
  return { n, lead: CARTE, ...spezza(t) };
};
// arriva da fuori: tutto quello che non è un nome o una frase (li protegge T.esc) tiene solo lettere e numeri
const apriBusta = m => {
  const t = m.w + (m.p || ''), [, x] = JSON.parse(t), [id, v] = JSON.parse(t, (_, y) => typeof y === 'string' ? y.replace(/\W/g, '') : y);
  return [T.games.find(g => g.id === id), { ...v, nomi: x.nomi, log: x.log, nota: x.nota, mani: v.mani.map(y => Array.isArray(y) ? y : Array(y).fill('')), mazzo: Array(v.mazzo).fill('') }];
};
const tuoTurno = (s, j) => { if (s.tocca === j && !['fine', 'conta'].includes(s.fase)) { T.buzz([60, 40, 60]); T.tone(660, .1); } };
T.rete.tel = s => !!s.rete || T.rete.ospite(s);
T.rete.ospite = s => s.io !== undefined;
T.rete.riga = (on, cosa = 'hanno le carte sul loro', testo = `Gli altri inquadrano un QR e ${cosa}`) => `<label class="row" for="tel"><span>Ognuno col suo telefono<small>${testo}</small></span>${T.sw('tel', on)}</label>`;
// il tasto grande dice cosa succede: con l'interruttore acceso si apre la stanza
T.rete.tasto = (el, sel, testo) => {
  // .senza-tel: quello che serve solo col telefono che passa di mano (i nomi, quanti siete)
  const b = el.querySelector(sel), scrivi = () => { const on = T.on('tel'); b.textContent = on ? 'Apri la stanza' : testo; el.querySelectorAll('.senza-tel').forEach(x => { x.hidden = on; }); };
  el.querySelector('#tel').addEventListener('click', () => setTimeout(scrivi));
  scrivi();
};
// in basso, al posto del tasto finché non si sceglie una carta
T.rete.tocca = (s, j) => s.tocca === j ? '<p class="tocca io">Tocca a te!</p>' : `<p class="tocca">Tocca ${T.ad(s.nomi[s.tocca])} ${T.esc(s.nomi[s.tocca])}</p>`;

let partita = null;   // chi apre: { n, tocca, gioca }
T.rete.partita = (g, s, gioca) => {
  const { stanza, ids } = s.rete, mio = ids.indexOf(io), n = Math.max(Date.now(), partita ? partita.n + 1 : 0);
  const p = partita = { n, tocca: ids[s.tocca], gioca };
  const viste = Object.fromEntries(ids.map((id, j) => [id, busta(g, s, j, n)]).filter(x => x[0] !== io));
  const spedisci = riprovo => manda(stanza + '/a', viste, 'PATCH').catch(() => {
    if (partita !== p) return;
    if (!riprovo) T.avviso('Niente internet: riprovo da solo');
    setTimeout(() => { if (partita === p) spedisci(true); }, 3000);
  });
  spedisci();
  if (!fermo) {
    // ripresa anche il giorno dopo: la stanza torna buona per chi deve rientrare
    manda(stanza, { t: Date.now(), gioco: g.id }, 'PATCH').catch(() => {});
    const stop = ascolta(stanza + '/visto', v => {
      const q = partita, m = q && v && v[q.tocca];
      if (m && Math.floor(m / 1000) === q.n) q.gioca(m % 1000);
    });
    fermo = () => { stop(); partita = null; };
  }
  g.disegna(s, mio, gioca); tuoTurno(s, mio);
};
// chi entra: la sua vista; la mossa va a chi ha aperto, che rimanda la vista nuova
const vistaOspite = (stanza, m) => {
  const [g, s] = apriBusta(m);
  if (!g || !g.disegna) return T.avviso(CARTE);
  T.cur = g;   // il ? mostra le regole di questo gioco
  const disegna = () => g.disegna(s, s.io, mossa => {
    const az = document.querySelector('#app .actions');
    az.innerHTML = '<p class="tocca">Un attimo…</p>';
    setTimeout(() => { if (az.isConnected) az.firstChild.textContent = 'Aspetto il telefono di chi ha aperto la stanza'; }, 6000);
    manda(`${stanza}/visto/${io}`, m.n * 1000 + mossa).catch(() => { T.avviso('Niente internet: riprova'); disegna(); });
  });
  disegna(); tuoTurno(s, s.io);
};

// ---- il disegno di tutti, ognuno sul suo telefono (Il falsario, 2026-12-21). Chi
// apre manda a ognuno la busta TAVOLO ([id del gioco, dati]) e chi entra fa
// g.tavolo(dati, stanza). I segni stanno in a/s0, a/s1… (n = la partita): chi tocca
// scrive il suo e tutti li ascoltano, chiedendo al database solo le chiavi che
// cominciano con s (i segreti degli altri non arrivano). Regole del database invariate.
const TAVOLO = 'Aggiorna Tavolata per disegnare da qui';   // lo legge solo chi ha una versione vecchia
T.rete.tavolo = (g, ids, dati) => {
  const n = Date.now();
  manda(mia.s + '/a', { ...pulisci(), ...Object.fromEntries(ids.map((id, j) => [id, { n, lead: TAVOLO, ...spezza(JSON.stringify([g.id, dati(j)])) }]).filter(x => x[0] !== io)) }, 'PATCH')
    .catch(() => T.avviso('Niente internet: sugli altri telefoni non arriva'));
};
// la bacheca (Tombola, 2026-12-21): quello che chi apre scrive per tutti, in a/b;
// n = la partita, così chi ha le cartelle di un'altra partita non la legge
T.rete.bacheca = (n, testo) => manda(mia.s + '/a/b', { n, ...spezza(testo) }).catch(() => T.avviso('Niente internet: gli altri non vedono il numero'));
T.rete.leggiBacheca = (stanza, fn) => ascolta(stanza + '/a/b', v => { if (v) fn(v.n, (v.w || '') + (v.p || '')); });
// fn(i segni della partita r, in ordine, fino al primo che manca)
T.rete.segni = (stanza, r, fn) => ascolta(stanza + '/a', v => {
  const l = [];
  for (let k = 0, x; (x = v && v['s' + k]) && x.n === r; k++) l.push((x.w || '') + (x.p || ''));
  fn(l);
}, '?orderBy=%22%24key%22&startAt=%22s%22&endAt=%22s~%22');
T.rete.segno = (stanza, r, k, testo) => manda(`${stanza}/a/s${k}`, { n: r, ...spezza(testo) });
// i pezzi lunghi (Telefono senza fili, 2026-12-21): il testo in parti da 600 lettere,
// in a/<nome>_0, a/<nome>_1… (lead: quante parti, n: la partita), tutte insieme.
// pezzi/pezziOra: solo le chiavi che cominciano con pre (in diretta o una volta)
T.rete.pezzo = (stanza, nome, r, testo) => {
  const parti = testo.match(/[\s\S]{1,600}/g) || [''];
  return manda(stanza + '/a', Object.fromEntries(parti.map((t, i) => [`${nome}_${i}`, { n: r, lead: String(parti.length), ...spezza(t) }])), 'PATCH');
};
const tra = pre => `?orderBy=%22%24key%22&startAt=%22${encodeURIComponent(pre)}%22&endAt=%22${encodeURIComponent(pre)}~%22`;
T.rete.pezzi = (stanza, pre, fn) => ascolta(stanza + '/a', v => fn(v || {}), tra(pre));
// il testo intero di un pezzo (pre: il nome col _ in fondo) della partita r, o null se manca una parte
T.rete.intero = (v, pre, r) => {
  const z = v[pre + '0'];
  if (!z || z.n !== r) return null;
  const tot = Math.min(20, +z.lead || 1), parti = [];
  for (let i = 0; i < tot; i++) { const x = v[pre + i]; if (!x || x.n !== r) return null; parti.push(String(x.w || '') + String(x.p || '')); }
  return parti.join('');
};
T.rete.pezziOra = (stanza, pre) => fetch(url(stanza + '/a') + tra(pre)).then(r => r.ok ? r.json() : Promise.reject(new Error('rete ' + r.status))).then(v => v || {});
// chi entra: il disegno sul suo telefono
const tavoloOspite = (s, m) => {
  let x = null;
  try { x = JSON.parse(m.w + (m.p || '')); } catch (e) {}
  const g = Array.isArray(x) && T.games.find(y => y.id === x[0]);
  if (!g || !g.tavolo || !x[1] || typeof x[1] !== 'object') return T.avviso(TAVOLO);
  T.cur = g;   // il ? mostra le regole di questo gioco
  g.tavolo(x[1], s);
};
T.rete.svela = svela;

// ---- il voto (2026-12-21): ognuno vota dal suo telefono e il risultato arriva a tutti
// insieme, come quando si indica al tre. Chi apre scrive il voto nel pezzo u (a/u_0…):
// {r, q la domanda, n una riga sotto, nomi, i (l'inizio dell'id di ognuno: chi entra trova il suo posto),
// o le scelte (se no i nomi), c quelle votabili, d chi vota, se (niente voto a sé), a (non
// si dice chi ha votato chi), v (a voto chiuso: posto → scelta, -1 nessuna), f (il finale
// per tutti: {lead, w, p, bad})}. Le schede in a/u<r36>_<posto> (w: la scelta). Regole
// del database invariate.
let urna = null, mioSegreto = null;   // chi apre: il voto di questo giro e il suo segreto
// segreti o tavolo nuovi: via il voto di prima (chi rientra non lo rivede, le schede non si accumulano)
const pulisci = () => {
  if (!urna) return {};
  const st = urna.st, x = {};
  urna = null;
  for (let k = 0; k < 5; k++) x['u_' + k] = null;
  st.d.forEach(j => { x[`u${st.r.toString(36)}_${j}`] = null; });
  return x;
};
const leggiUrna = v => {
  const z = v && v.u_0, t = z && T.rete.intero(v, 'u_', z.n);
  try {
    const st = t && JSON.parse(t);
    return st && st.r === z.n && Array.isArray(st.nomi) && Array.isArray(st.i) && Array.isArray(st.c) && Array.isArray(st.d) ? st : null;
  } catch (e) { return null; }
};
// le schede che valgono: posto → scelta
const schede = (v, st) => {
  const r36 = st.r.toString(36), x = {};
  for (const k in v || {}) {
    const m = k.match(/^u([0-9a-z]+)_(\d+)$/), j = m ? +m[2] : -1, c = m && m[1] === r36 && v[k] && v[k].n === st.r ? +v[k].w : NaN;
    if (st.d.includes(j) && st.c.includes(c) && !(st.se && c === j)) x[j] = c;
  }
  return x;
};
const scelta = (st, k) => T.esc(String((st.o || st.nomi)[k] ?? ''));
// il risultato, dal più votato, con chi l'ha votato (tranne a scrutinio segreto)
const esito = st => {
  const per = {};
  st.v.forEach((c, j) => { if (c >= 0) (per[c] = per[c] || []).push(j); });
  const l = Object.keys(per).sort((a, b) => per[b].length - per[a].length), top = l.length && per[l[0]].length;
  return l.length ? `<ul class="voti">${l.map(c => `<li class="${per[c].length === top ? 'y' : ''}"><span>${scelta(st, c)}</span><b class="num">${per[c].length}</b>${st.a ? '' : `<small>${per[c].map(j => T.esc(String(st.nomi[j] ?? ''))).join(', ')}</small>`}</li>`).join('')}</ul>` : '<p class="lead">Nessuno ha votato</p>';
};
// le parole della fine (La parola era: …, Il luogo era …) restano nella memoria di chi entra
const vistaFine = f => [f.w, ...String(f.p || '').split(/(?:La parola era:?|Gli impostori avevano:|Il luogo era) /).slice(1)].forEach(t => T.vista(String(t || '')));
const finale = f => f && typeof f === 'object' ? `<div class="reveal${f.bad ? ' bad' : ''}" style="--c:var(--sky)">${f.lead ? `<p>${T.esc(String(f.lead))}</p>` : ''}<p class="w">${T.esc(String(f.w || ''))}</p>${f.p ? `<p>${T.esc(String(f.p))}</p>` : ''}</div>` : '';
// la schermata del voto per il posto j, uguale per chi apre e chi entra: la scheda, poi
// quanti hanno votato, a voto chiuso il risultato. az: vota(c), chiudi (chi apre), rivedi
const schermoVoto = (titolo, st, x, j, sopra, az) => {
  const vota = !st.v && st.d.includes(j) && !(j in x);
  T.view(T.screen(titolo, `<i hidden data-urna="${st.r}"></i>${st.v ? '' : sopra || ''}${st.q ? `<p class="say">${T.esc(String(st.q))}</p>` : ''}${st.n && !st.v ? `<p class="lead">${T.esc(String(st.n))}</p>` : ''}${
    st.v ? (st.d.length ? esito(st) : '') + finale(st.f)
    : vota ? `<div class="scelte">${st.c.filter(c => !(st.se && c === j)).map(c => `<button data-c="${c}">${scelta(st, c)}</button>`).join('')}</div>`
    : `<div class="who corto"><p class="lead">${j in x ? `Hai votato <b>${scelta(st, x[j])}</b>` : 'Votano gli altri'}</p><p class="n num" id="contati">${Object.keys(x).length} su ${st.d.length}</p><p>hanno votato</p></div>`}`,
  (az.chiudi && !st.v && !vota ? '<button class="btn alt" id="chiudi">Chiudi il voto</button>' : '') + (az.rivedi ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : ''), false), el => {
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { T.tone(660, .06); T.buzz(20); az.vota(+b.dataset.c); });
    const ch = el.querySelector('#chiudi'), rv = el.querySelector('#rivedi');
    if (ch) ch.onclick = az.chiudi;
    if (rv) rv.onclick = az.rivedi;
  });
};
const contati = (st, x) => { const c = document.querySelector(`[data-urna="${st.r}"]`) && document.querySelector('#contati'); if (c) c.textContent = `${Object.keys(x).length} su ${st.d.length}`; };
const scheda = (s, st, j, c) => manda(`${s}/a/u${st.r.toString(36)}_${j}`, { n: st.r, w: String(c) });
// chi apre: apre il voto e vota anche lui, se è tra chi vota. o: {q, n, nomi, o, c, d (di solito
// tutti), se, a, b (pareggio: ballottaggio), peso (quanto vale il voto di ognuno), sopra (solo
// sul suo telefono)}. Tutti hanno votato, o «Chiudi il voto»: poi(v, html) con i voti (posto →
// scelta, -1 nessuna) e il risultato (a chi apre sempre coi nomi)
T.rete.voto = (g, ids, o, poi) => {
  smetti();   // solo l'ascolto di prima: la stanza resta viva, indietro mette in pausa anche qui
  const tutti = ids.map((_, k) => k), j = ids.indexOf(io), s = mia.s;
  const st = { r: Date.now(), q: o.q, n: o.n, nomi: o.nomi.map(String), i: ids.map(x => String(x).slice(0, 6)), o: o.o, c: o.c || tutti, d: o.d || tutti, se: !!o.se, a: !!o.a, v: null, f: null };
  let x = {}, mio = -1;
  // le schede del voto di prima (Propenso, Questa o quella: un voto a carta) non restano nella stanza
  if (urna && urna.st.d.length) manda(s + '/a', Object.fromEntries(urna.st.d.map(k => [`u${urna.st.r.toString(36)}_${k}`, null])), 'PATCH').catch(() => {});
  urna = { st };
  const scrivi = () => T.rete.pezzo(s, 'u', st.r, JSON.stringify(st)).catch(() => T.avviso('Niente internet: sugli altri telefoni non arriva'));
  const chiudi = () => {
    if (st.v) return;
    smetti();
    st.v = st.nomi.map((_, k) => k in x ? x[k] : -1);
    // pari in testa (l'utente, 2026-12-21): ballottaggio, una volta sola. Chi è pari non vota, gli
    // altri scelgono solo tra loro; se è ancora pari, il risultato resta pari e decide il gioco
    const conta = st.c.map(c => st.v.reduce((t, w, k) => t + (w === c ? (o.peso ? o.peso[k] : 1) : 0), 0));
    const pari = st.c.filter((_, i) => conta[i] && conta[i] === Math.max(...conta)), altri = st.d.filter(k => !pari.includes(k));
    if (o.b && pari.length > 1 && altri.length) {
      const l = pari.map(k => st.nomi[k]);
      return T.rete.voto(g, ids, { ...o, b: false, c: pari, d: altri, n: `Pareggio tra ${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}: si rivota.` }, poi);
    }
    scrivi(); T.tone(880, .1); T.buzz(40);
    poi(st.v, esito({ ...st, a: false }));
  };
  const mostra = () => schermoVoto(g.name, st, x, j, o.sopra, {
    vota: c => { mio = x[j] = c; mostra(); scheda(s, st, j, c).catch(() => { mio = -1; delete x[j]; T.avviso('Niente internet: riprova'); mostra(); }); },
    chiudi, rivedi: mioSegreto && (() => svela(g.name, mioSegreto, mostra))
  });
  scrivi(); mostra();
  const stop = T.rete.pezzi(s, 'u', v => {
    if (st.v) return;
    x = schede(v, st);
    if (mio >= 0) x[j] = mio;
    if (st.d.every(k => k in x)) chiudi(); else contati(st, x);
  });
  fermo = stop;
};
// chi apre: il finale sugli altri telefoni, sotto al risultato del voto di questo giro (se
// in questo giro non si è votato, da solo)
T.rete.finale = f => {
  if (!mia) return;
  if (!urna) urna = { st: { r: Date.now(), q: '', nomi: [], i: [], c: [], d: [], v: [], f: null } };
  urna.st.f = f;
  T.rete.pezzo(mia.s, 'u', urna.st.r, JSON.stringify(urna.st)).catch(() => T.avviso('Niente internet: sugli altri telefoni non arriva'));
};
// chi entra: quello che va sopra alla scheda (Il falsario: il disegno finito)
let sopraOspite = '';
T.rete.sopra = html => { sopraOspite = html; };

// chi entra: codice e nome, poi aspetta i segreti (o le carte, o il disegno). Il codice è già
// scritto se arriva dal QR (tavolata/#ABCD) o dall'ultima stanza: chi esce per sbaglio rientra con un tocco
T.rete.daQr = () => {
  const s = location.hash.slice(1);
  if (!/^[A-Z]{4}$/.test(s)) return;
  // il codice resta nell'indirizzo solo dentro: ricaricando si rientra, dalla home è sparito
  history.replaceState(null, '', location.pathname); history.pushState({ tavolata: 'pagina' }, '', '#' + s);
  T.libero('Chiudila ed entra', () => T.rete.entra(s));
};
window.addEventListener('hashchange', () => T.rete.daQr());
T.rete.entra = daQr => T.casa(T.screen('Entra con un codice', `<div class="set">
    <label class="blk"><span>Il codice della stanza</span><input class="campo codice-in" id="cod" maxlength="4" value="${daQr || (u => u && Date.now() - u.t < ORE6 ? T.esc(u.s) : '')(T.get('ultima-stanza'))}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(T.get('mio-nome') || '')}"></label>
  </div><p class="nota">Il codice è sul telefono di chi apre la partita.</p>`,
  `<button class="btn big" id="dentro">Entra</button>`, false), el => {
  const cod = el.querySelector('#cod');
  cod.addEventListener('click', () => cod.select());   // toccandolo si riscrive: 4 lettere ci sono già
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
    ospite(s, x.gioco);
  };
});

const ospite = (s, gioco) => {
  let visto = 0, ultimo = null, dopo = null, guarda = false, qui = false;
  T.set('ultima-stanza', { s, t: Date.now() });
  // il nome del gioco scelto da chi apre: la stanza cambia quando ne sceglie un altro
  const nome = () => (T.games.find(g => g.id === gioco) || { name: 'Tavolata' }).name;
  const aspetta = () => {
    if (urnaSt && urnaSt.r > visto) return votoOspite();
    if (dopo) return dopo();
    qui = true;
    T.view(T.screen(nome(), `<div class="who"><p class="lead">Sei nella stanza</p><p class="n codice">${s}</p><p>${ultimo ? 'Fatto! Ora si gioca tutti insieme' : 'Aspetta che si cominci'}</p></div>`,
      ultimo ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : '', false), el => {
      const b = el.querySelector('#rivedi');
      if (b) b.onclick = () => { qui = false; guarda = true; svela(nome(), ultimo, () => { guarda = false; aspetta(); }); };
    });
  };
  const rileggi = () => leggi(s + '/gioco').then(v => { if (v && v !== gioco) { gioco = v; if (qui) aspetta(); } }, () => {});
  // il voto e il finale: sopra a quello che c'era (l'attesa, il disegno), mai sopra al segreto aperto
  let urnaSt = null, urnaX = {};
  const votoOspite = () => {
    const st = urnaSt, j = st.i.indexOf(io.slice(0, 6));
    qui = false;
    schermoVoto(nome(), st, urnaX, j, sopraOspite, {
      vota: c => { urnaX = { ...urnaX, [j]: c }; votoOspite(); scheda(s, st, j, c).catch(() => { delete urnaX[j]; T.avviso('Niente internet: riprova'); votoOspite(); }); },
      rivedi: ultimo && (() => { guarda = true; svela(nome(), ultimo, () => { guarda = false; aspetta(); }); })
    });
  };
  const stopU = T.rete.pezzi(s, 'u', v => {
    if (!v.u_0) { if (urnaSt) { urnaSt = null; if (document.querySelector('[data-urna]')) aspetta(); } return; }
    const st = leggiUrna(v), prima = urnaSt;
    if (!st || (prima && st.r < prima.r)) return;
    if (st.f && typeof st.f === 'object') vistaFine(st.f);
    if (!prima || st.r > prima.r) [st.q, Array.isArray(st.o) && st.o.join(' / ')].forEach(t => T.vista(String(t || '')));   // la carta di Propenso o Questa o quella
    // la mia scheda appena mandata resta, anche se il database non l'ha ancora ridata
    const j = st.i.indexOf(io.slice(0, 6)), mio = prima && prima.r === st.r && j in urnaX ? urnaX[j] : -1;
    urnaSt = st; urnaX = schede(v, st);
    if (mio >= 0 && !(j in urnaX)) urnaX[j] = mio;
    if (!prima || st.r > prima.r) { if (!guarda && st.r > visto) { T.buzz([60, 40, 60]); votoOspite(); } return; }
    if (!document.querySelector(`[data-urna="${st.r}"]`)) return;
    if (JSON.stringify([st.v, st.f]) === JSON.stringify([prima.v, prima.f])) return contati(st, urnaX);
    if (st.v && !prima.v) { T.tone(880, .1); T.buzz(40); }
    votoOspite();
  });
  T.chiudi(); viva = { nome };
  const stopA = ascolta(`${s}/a/${io}`, m => {
    // il posto svuotato: chi apre ha riaperto la stanza (anche per un altro gioco), si torna ad aspettare
    if (!m) { if (visto && (ultimo || dopo || !qui)) { ultimo = dopo = urnaSt = null; guarda = false; aspetta(); rileggi(); } return; }
    if (!(m.n > visto)) return;
    visto = m.n; qui = false; sopraOspite = '';
    if (m.lead === CARTE) return vistaOspite(s, m);
    // il disegno aspetta che chi sta guardando il segreto lo nasconda
    if (m.lead === TAVOLO) { dopo = () => tavoloOspite(s, m); if (!guarda) dopo(); return; }
    ultimo = m; dopo = null; guarda = true; T.buzz([60, 40, 60]);
    svela(nome(), m, () => { guarda = false; manda(`${s}/visto/${io}`, m.n).catch(() => {}); aspetta(); });
  });
  const stopT = ascolta(`${s}/t`, t => { if (t === null) { T.chiudi(); T.avviso('La stanza è chiusa'); T.home(); } else rileggi(); });
  fermo = () => { stopA(); stopT(); stopU(); };
  aspetta();
};
}
