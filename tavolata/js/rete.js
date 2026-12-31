{
// Ognuno col suo telefono (2026-12-19). Un telefono apre la stanza e fa girare
// il gioco; gli altri entrano col codice di 4 lettere e vedono solo il proprio
// segreto. Le stanze passano per Firebase Realtime Database con REST e un
// WebSocket: niente librerie, niente account (ogni telefono ha un id a caso,
// tavolata:io). Regole del database in docs/piu-telefoni.md.
// shortcut: le regole controllano forma e misure, non chi scrive: chi conosce codice e
// id potrebbe leggere i segreti a mano. Se diventa un problema: accesso anonimo di Firebase.
const DB = 'https://tavolata-cfb8b-default-rtdb.europe-west1.firebasedatabase.app';
const LETTERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // senza I e O, che sembrano 1 e 0
const ORE6 = 6 * 3600e3; // una stanza vale per la serata
let io = T.get('io');
if (!io) { io = crypto.randomUUID().replace(/-/g, '').slice(0, 20); T.set('io', io); }

const url = p => `${DB}/stanze/${p}.json`;
// con tanta gente sullo stesso Wi-Fi una richiesta può restare appesa: dopo 8 secondi si lascia perdere e chi l'ha
// fatta riprova o lo dice (se no chi ha aperto la stanza fermava tutti, provato in 16). I browser vecchi aspettano
const limite = () => AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
// se la rete cade un attimo si riprova da soli, dopo 0,4 e 0,8 secondi. Un «no» del database (rete 4xx) invece resta un no.
// Se non arriva proprio (la notte del 25 dicembre una VPN ha fermato chi aveva aperto la stanza, e con lui tutti) l'avviso resta
// su e dice cosa fare, finché non si torna collegati
let giu = 0, cartello = null;
const collegato = si => {
  giu = si ? 0 : giu + 1;
  if (giu > 1 && !cartello) cartello = T.avviso('Il tuo telefono <b>non si collega</b>. Spegni la <b>VPN</b>, o passa dal Wi-Fi ai dati', '', null, 1e9);
  else if (si && cartello) { cartello(); cartello = null; T.avviso('<b>Di nuovo collegato</b>'); }
};
const ritenta = (fn, volte = 2, tra = 400) => fn().then(x => { collegato(true); return x; }, e => {
  const no = /^rete 4/.test(e.message);
  if (no || !volte) { collegato(no); T.diario.rete(e); throw e; }
  return new Promise(ok => setTimeout(ok, tra)).then(() => ritenta(fn, volte - 1, tra * 2));
});
// ultimi: chi ha scritto per ultimo ogni posto. Riprovando si lascia stare quello che intanto è stato riscritto
const ultimi = new Map();
let scritture = 0;
const manda = (p, v, method = 'PUT') => {
  const mia = ++scritture, posti = method === 'PATCH' ? Object.keys(v).map(k => [k, `${p}/${k}`]) : [['', p]];
  posti.forEach(([, x]) => ultimi.set(x, mia));
  return ritenta(() => {
    const miei = posti.filter(([, x]) => ultimi.get(x) === mia);
    if (!miei.length) return Promise.resolve();
    const corpo = method === 'PATCH' ? Object.fromEntries(miei.map(([k]) => [k, v[k]])) : v;
    return fetch(url(p), { method, body: JSON.stringify(corpo), signal: limite() }).then(r => { if (!r.ok) throw new Error('rete ' + r.status); });
  });
};
// «ho visto»: se la rete salta proprio lì si riprova per mezzo minuto (perso, chi ha aperto aspettava per niente)
let inViaggio = 0;
const hoVisto = (s, n, volte = 12) => { inViaggio = n; return manda(`${s}/visto/${io}`, n).catch(() => { if (volte) setTimeout(() => { if (inViaggio === n) hoVisto(s, n, volte - 1); }, 2500); }); };
const leggi = p => ritenta(() => fetch(url(p), { signal: limite() }).then(r => r.ok ? r.json() : Promise.reject(new Error('rete ' + r.status))));
// per il diario (diario.js): una volta sola, senza riprovare
const grezzo = (s, v) => fetch(url(s), v ? { method: 'PATCH', body: JSON.stringify(v), signal: limite(), keepalive: true } : { signal: limite() }).then(r => r.ok ? r.json() : Promise.reject(new Error('rete ' + r.status)));
// un testo lungo nei posti di a, in w (200) e p (400): mai a metà di un'emoji
const spezza = t => { const k = /[\ud800-\udbff]/.test(t[199]) ? 199 : 200; return { w: t.slice(0, k), p: t.slice(k) }; };
// ---- in diretta: un collegamento solo a telefono (0.33.0). Il piano gratis ne regge 100 insieme: uno per ogni cosa
// ascoltata faceva 77 in 16, più i «fantasmi» di chi perde il Wi-Fi, che restano contati per minuti (402 a tutti).
// È il WebSocket della libreria ufficiale di Firebase (v=5), solo «ascolta» (q) e «smetti» (n). Se su questo telefono
// non si è mai aperto (una rete che lo blocca) si torna al modo di prima, con EventSource.
const voci = new Map();   // le cose ascoltate: { p, q: [da, a] o niente, t: il suo numero, v: il valore, pronto, fn, es }
let ws = null, dentro = false, falliti = 0, riserva = false, conta = 0, sentito = 0, ping = 0, casa = DB.split('//')[1];
const dentroA = (e, path, d) => {
  const k = path.split('/').filter(Boolean);
  if (!k.length) { e.v = d; return; }
  if (!e.v || typeof e.v !== 'object') e.v = {};
  let o = e.v;
  for (const x of k.slice(0, -1)) o = o[x] = o[x] && typeof o[x] === 'object' ? o[x] : {};
  if (d === null) delete o[k[k.length - 1]]; else o[k[k.length - 1]] = d;
};
const dillo = e => { e.pronto = true; [...e.fn].forEach(fn => fn(e.v)); };
const tra = q => q ? `?orderBy=%22%24key%22&startAt=%22${encodeURIComponent(q[0])}%22&endAt=%22${encodeURIComponent(q[1])}%22` : '';
const daPre = pre => [pre, pre + '~'];
// se lì non c'è niente il database risponde solo «ok», senza il valore: arrivato resta falso e il valore è null
const senti = e => { e.arrivato = false; e.r = chiedi('q', { ...cosa(e), h: '' }); };
const chiedi = (a, b) => { ws.send(JSON.stringify({ t: 'd', d: { r: ++conta, a, b } })); return conta; };
const cosa = e => ({ p: '/' + e.p, ...(e.q ? { q: { sp: e.q[0], ep: e.q[1], i: '.key' }, t: e.t } : {}) });
const arrivato = (a, { p, d, t }) => {
  p = p.replace(/^\/|\/$/g, '');
  for (const e of [...voci.values()]) {
    if (t === undefined ? e.q : e.t !== t) continue;
    if (p === e.p || p.startsWith(e.p + '/')) { const via = p.slice(e.p.length); if (a === 'm') for (const k in d) dentroA(e, via + '/' + k, d[k]); else dentroA(e, via, d); }
    else if (a === 'd' && e.p.startsWith(p + '/')) e.v = e.p.slice(p.length + 1).split('/').reduce((o, k) => o && o[k] !== undefined ? o[k] : null, d);
    else continue;
    e.arrivato = true; dillo(e);
  }
};
const collega = () => {
  const w = ws = new WebSocket(`wss://${casa}/.ws?v=5&ns=${DB.split('//')[1].split('.')[0]}`), tardi = setTimeout(() => w.close(), 8000);
  let attesi = 0, pila = '';
  dentro = false; ping = 0;
  w.onmessage = ev => {
    if (w !== ws) return;
    sentito = Date.now();
    // un messaggio lungo arriva a pezzi: prima quanti, poi i pezzi
    let s = ev.data;
    if (attesi) { pila += s; if (--attesi) return; s = pila; pila = ''; }
    else if (/^\d{1,6}$/.test(s)) { attesi = +s; return; }
    const { t, d } = JSON.parse(s);
    if (t === 'c') {
      if (d.t === 'h') { clearTimeout(tardi); if (falliti) T.diario.nota('ricollegato'); dentro = true; falliti = 0; if (!T.get('filo')) T.set('filo', 1); voci.forEach(senti); }
      else if (d.t === 'r') { casa = d.d; riapri(); }
    }
    else if (d.a) arrivato(d.a, d.b);
    else if (d.r) for (const e of [...voci.values()]) if (e.r === d.r) { if (d.b.s !== 'ok') setTimeout(riapri, 3000); else if (!e.arrivato) { e.v = null; dillo(e); } }
  };
  w.onclose = () => {
    clearTimeout(tardi);
    if (w !== ws) return;
    ws = null; dentro = false;
    if (!voci.size) return;
    T.diario.nota('collegamento caduto');
    if (++falliti >= 3 && !T.get('filo')) { riserva = true; return voci.forEach(conRiserva); }
    setTimeout(() => { if (!ws && voci.size) collega(); }, Math.min(8000, 300 * falliti ** 2));
  };
};
const riapri = () => { const w = ws; ws = null; dentro = false; if (w) w.close(); if (voci.size && !riserva) collega(); };
// vivo? Ogni 5 secondi, se tace da un po', gli si chiede una cosa da niente: se non risponde si riapre
setInterval(() => {
  if (!dentro) return;
  if (!voci.size) return riapri();   // non serve più: si chiude
  if (ping > sentito) riapri();
  else if (Date.now() - sentito > 5000) { ping = Date.now(); chiedi('s', { c: {} }); }
}, 5000);
// telefono sbloccato, o rete tornata: il collegamento può sembrare vivo e non esserlo più. Si riapre, e arriva tutto da capo
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && voci.size) riapri(); });
addEventListener('online', () => { if (voci.size) riapri(); });
const conRiserva = e => { e.es = ascoltaES(e.p.slice(7), v => { e.v = v; dillo(e); }, e.q); };
// un pezzo della stanza in diretta: fn riceve il valore intero a ogni cambio; q: solo le chiavi da q[0] a q[1]
const ascolta = (p, fn, q) => {
  const k = p + tra(q);
  let e = voci.get(k);
  if (e) { e.fn.add(fn); if (e.pronto) Promise.resolve().then(() => e.fn.has(fn) && fn(e.v)); }
  else {
    voci.set(k, e = { p: 'stanze/' + p, q, t: q && ++conta, v: null, pronto: false, fn: new Set([fn]) });
    if (riserva) conRiserva(e); else if (dentro) senti(e); else if (!ws) collega();
  }
  return () => {
    if (!e.fn.delete(fn) || e.fn.size) return;
    voci.delete(k);
    if (e.es) e.es(); else if (dentro) chiedi('n', cosa(e));
  };
};
// il modo di prima, un collegamento per ogni cosa
const ascoltaES = (p, fn, q) => {
  const e = { v: null };
  let es, chiuso = false;
  const apri = () => {
    if (chiuso) return;
    es = new EventSource(url(p) + tra(q));
    es.addEventListener('put', x => { const m = JSON.parse(x.data); dentroA(e, m.path, m.data); fn(e.v); });
    es.addEventListener('patch', x => { const m = JSON.parse(x.data); for (const k in m.data) dentroA(e, m.path + '/' + k, m.data[k]); fn(e.v); });
    es.addEventListener('cancel', () => fn(null));
    // di solito si riattacca da solo; se il browser ha rinunciato si riapre
    const questo = es;
    es.onerror = () => { if (questo === es && es.readyState === 2) setTimeout(() => { if (questo === es) apri(); }, 2000); };
  };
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
    // mia.a: l'avevo passata a un altro (vedi T.rete.passa) e adesso la riprendo
    if (x && (x.host === io || mia.a)) { mia = { s: mia.s, t: Date.now(), ...(mia.da ? { da: mia.da } : {}) }; T.set('mia-stanza', mia); await manda(mia.s, { host: io, gioco, t: mia.t, a: null }, 'PATCH'); return mia.s; }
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
const svela = (titolo, m, fatto) => {
  // nei Lupi il ruolo ha il suo disegno: si trova dal nome (le regole del database non fanno passare altro)
  const fig = titolo === 'Lupi' && Object.keys(T.data.ruoli).find(k => T.data.ruoli[k].nome === m.w);
  if (fig) T.figure([fig]);
  T.view(T.screen(titolo,
  `<div class="who"><p class="lead">È arrivato il tuo segreto</p><p class="n">Tocca per vederlo</p><p>Non farlo vedere agli altri</p></div>`,
  `<button class="btn big" id="see">Mostra</button>`, false), el => {
  el.querySelector('#see').onclick = () => {
    // suono, vibrazione e colore uguali per tutti: chi è vicino capirebbe chi è il cattivo
    T.tone(660, .1); T.buzz(20); T.vista(String(m.w || ''));
    T.view(T.screen(titolo, `<div class="reveal${fig ? ' con-fig' : ''}" style="--c:var(--sky)">${fig ? T.figura(fig) : ''}${m.lead ? `<p>${T.esc(m.lead)}</p>` : ''}<p class="w${(m.w || '').length > (fig ? 12 : 26) ? ' lunga' : ''}">${T.esc(m.w || '')}</p>${m.p ? `<p>${T.esc(m.p)}</p>` : ''}</div><p class="lead">Memorizza e non farti vedere.</p>`,
      `<button class="btn big" id="hide">Fatto, nascondi</button>`, false), el2 => { el2.querySelector('#hide').onclick = fatto; });
  };
  });
};

T.rete = { grezzo };

// ---- chi c'è, a partita avviata (0.25.0). Chi apre ascolta «gente»: chi esce (o lo si toglie)
// si salta, chi arriva dopo entra dal giro dopo (g.entra) o facendo ricominciare tutti.
// ultima: come si è aperta la stanza ({g, min, poi}), per ripartire con chi c'è adesso
let presenti = null, stopGente = null, ultima = null, saltando = null;
const usciti = new Set();   // chi era qui e non c'è più: se torna si dice «è di nuovo qui»
const perOra = v => Object.entries(v || {}).filter(x => x[1] && x[1].nome).sort((a, b) => a[1].t - b[1].t);
const chiE = id => presenti && presenti[id] ? T.esc(presenti[id].nome) : '';
const tieni = (s, g, poi) => {
  if (stopGente) stopGente();
  presenti = null; usciti.clear();
  // la stanza me l'ha passata un altro: se la riprende, torno a essere uno che è entrato
  const stopH = mia && mia.da ? ascolta(s + '/host', v => { if (v && v !== io) cedi(s, g); }) : () => {};
  const stopG = ascolta(s + '/gente', v => {
    const ora = Object.fromEntries(perOra(v)), prima = presenti;
    if (!ora[io]) return;   // la stanza che si riapre: niente da dire
    if (prima) for (const id in prima) if (!ora[id]) { usciti.add(id); T.avviso(`<b>${chiE(id)}</b> non è più nella stanza`); }
    presenti = ora;
    if (!prima && poi) poi();
    if (prima) for (const id in ora) if (!prima[id]) {
      if (usciti.delete(id)) T.avviso(`<b>${chiE(id)}</b> è di nuovo qui`);
      else if (g.arriva && g.arriva(id, ora[id].nome)) T.avviso(`<b>${chiE(id)}</b> è entrato in partita`);
      else if (g.entra) T.avviso(`<b>${chiE(id)}</b> è qui: gioca dal prossimo giro`);
      else T.avviso(`<b>${chiE(id)}</b> vuole giocare`, ultima ? 'Ricomincia con tutti' : '', chiediRifai);
    }
    if (saltando && T.rete.via(saltando.id)) saltando.b.hidden = false;
  });
  stopGente = () => { stopG(); stopH(); };
};
T.rete.via = id => !!id && !!presenti && !presenti[id];
// chi è arrivato a partita avviata e non è tra gli ids: [[id, nome]…], fino a riempire i posti
T.rete.arrivi = (ids, max = 30) => perOra(presenti).filter(x => !ids.includes(x[0])).slice(0, Math.max(0, max - ids.length)).map(x => [x[0], x[1].nome]);
// i giochi a voto (Propenso, Questa o quella): dalla carta dopo, chi c'è adesso
T.rete.aggiorna = t => {
  T.rete.arrivi(t.ids, 30).forEach(([id, n]) => { t.ids.push(id); t.nomi.push(n); });
  const ok = t.ids.map(id => !T.rete.via(id));
  t.nomi = t.nomi.filter((_, k) => ok[k]); t.ids = t.ids.filter((_, k) => ok[k]);
};
// un'altra partita con le stesse impostazioni e chi c'è adesso; se siete troppo pochi si torna alla stanza
T.rete.ancora = () => {
  if (!ultima) return T.cur.start();   // ripresa dopo aver ricaricato la pagina
  const { g, min, poi } = ultima, f = inFila(perOra(presenti));
  if (f.length < min || f.length > g.max) return T.rete.apri(g, min, poi);
  const ids = f.map(x => x[0]);
  poi(f.map(x => x[1].nome), ids, ids.indexOf(io), mia.s);
};
const chiediRifai = () => T.sheet(`<h3>Ricominciate con tutti?</h3><p>Questa partita <b>finisce</b> e i punti ripartono da zero.</p>
  <button class="btn" id="rifai">Ricomincia</button><button class="btn alt" data-close>Lascia stare</button>`, 'Ricominciate con tutti?', s => {
  s.querySelector('#rifai').onclick = () => { T.closeSheet(); if (T.pausa) T.riprendiPausa(); T.rete.apri(ultima.g, ultima.min, ultima.poi); };
});
// chi apre: il tasto per andare avanti senza chi tocca (telefono spento, uscito). Compare
// dopo 20 secondi, subito se non è più nella stanza. Restituisce la pulizia
T.rete.salta = (el, id, testo, fn) => {
  const b = document.createElement('button'), t = setTimeout(() => { b.hidden = false; }, 20000);
  b.className = 'btn alt'; b.id = 'salta'; b.hidden = !T.rete.via(id);
  b.textContent = testo;
  b.onclick = () => { b.disabled = true; fn(); };
  el.querySelector('.actions').append(b);
  const x = saltando = { id, b };
  return () => { clearTimeout(t); b.remove(); if (saltando === x) saltando = null; };
};
// chi è lontano dal QR: il link della stanza, da mandare in chat
const invita = s => T.condividi(T.sito + '#' + s, `Entra nella mia stanza di Tavolata (codice ${s})`, h => T.avviso(h));
// la stanza in un foglio, dal tasto in alto durante la partita: il QR per chi arriva, chi c'è,
// uscire (chi è entrato) o ricominciare con chi c'è (chi apre)
T.rete.foglio = () => {
  const { s, capo } = viva;
  T.sheet(`<h3>La stanza</h3><div class="who corto entrano"><div class="qr">${T.qr(T.sito + '#' + s)}</div><div><p class="lead">Per entrare</p><p class="n codice">${s}</p><button class="chip" id="link">Manda il link</button></div></div>
    <p class="nota" id="chi-c">…</p>
    ${capo ? ultima ? '<button class="btn alt" id="rifai">Ricomincia con chi c\'è</button>' : '' : '<button class="btn alt" id="esci">Tieni premuto: esci dalla stanza</button>'}
    <button class="btn" data-close>Continua a giocare</button>`, 'La stanza', el => {
    leggi(s + '/gente').then(v => { const c = el.querySelector('#chi-c'); if (c) c.innerHTML = `Dentro: ${perOra(v).map(x => `<b>${T.esc(x[1].nome)}</b>`).join(', ')}`; }, () => {});
    el.querySelector('#link').onclick = () => invita(s);
    const r = el.querySelector('#rifai'), e = el.querySelector('#esci');
    if (r) r.onclick = chiediRifai;
    // prima si chiude il foglio (un passo della cronologia), poi si esce
    if (e) T.hold(e, () => { window.addEventListener('popstate', () => esciOspite(), { once: true }); T.closeSheet(); });
  });
};
// chi è entrato ed esce apposta: non è più nella stanza, e la home non gli propone di rientrare
const esciOspite = () => { T.rete.abbandona(); T.chiudi(); T.indietro(); };
// la partita chiusa apposta (dalla home): chi è entrato esce dalla stanza; se è di chi apre, gli altri tornano ad aspettare
T.rete.abbandona = () => {
  if (!viva || !viva.s) return;
  T.del(viva.capo ? 'tel-partita' : 'ultima-stanza');
  // la stanza era di un altro: torna a lui, e io esco
  if (viva.capo && mia && mia.da) {
    const { s, da } = mia, g = T.games.find(x => x.name === viva.nome());
    mia = null; T.del('mia-stanza');
    return void manda(s, { t: Date.now(), a: { [da]: passaggio(g, null) } }, 'PATCH').then(() => manda(`${s}/gente/${io}`, null)).catch(() => {});
  }
  (viva.capo ? manda(viva.s, { t: Date.now(), a: null }, 'PATCH') : manda(`${viva.s}/gente/${io}`, null)).catch(() => {});
};
// chi apre e ricarica la pagina (o il telefono la chiude da solo) non perde i punti: ogni gioco a
// turni dà qui il suo stato e lo riprende con g.riprendi(d); senza, si apre il gioco, che si salva da solo.
// g.via(d, nomi, ids, io, stanza): da capo con le stesse impostazioni, anche dopo aver ripreso
// solo: un telefono solo (la partita col segreto già dato, i turni dei Lupi)
T.rete.ricorda = (g, d, solo) => T.set('tel-partita', solo ? { g: g.id, t: Date.now(), solo: 1, d } : { g: g.id, t: Date.now(), s: mia && mia.s, d, u: ultima && { min: ultima.min, max: ultima.g.max, alterni: ultima.g.alterni } });
T.rete.scorda = () => T.del('tel-partita');
// cosa si può riprendere dalla home dopo aver ricaricato: {testo, fn, via} o null
T.rete.torna = () => {
  const p = T.get('tel-partita'), u = T.get('ultima-stanza'), vale = x => x && Date.now() - x.t < ORE6;
  const g = vale(p) && (p.solo || mia && mia.s === p.s) && T.games.find(x => x.id === p.g);
  if (g && !(vale(u) && u.t > p.t)) return { testo: `Riprendi ${g.name}`, via: () => T.del('tel-partita'), fn: () => {
    if (!g.riprendi) return T.open(g);
    T.chiudi(); T.cur = g; T.dentro(); T.awake();
    if (p.solo) return g.riprendi(p.d);
    ultima = g.via && p.u ? { g: { ...g, ...p.u }, min: p.u.min, poi: (...a) => g.via(p.d, ...a) } : null;
    viva = { nome: () => g.name, s: p.s, capo: true }; T.inCorso = true;
    mia.t = Date.now(); T.set('mia-stanza', mia); manda(p.s, { t: mia.t, gioco: g.id }, 'PATCH').catch(() => {});
    // prima si guarda chi c'è (chi è arrivato o uscito intanto); se internet non va, si riprende lo stesso
    let fatto = false;
    const via = () => { if (!fatto && viva && viva.s === p.s) { fatto = true; g.riprendi(p.d); } };
    T.view(T.screen(g.name, '<div class="who"><p class="lead">Riapro la stanza…</p></div>', '', false));
    tieni(p.s, g, via); setTimeout(via, 4000);
  } };
  return vale(u) ? { testo: `Rientra nella stanza ${T.esc(u.s)}`, via: () => T.del('ultima-stanza'), fn: () => { T.dentro(); T.rete.entra(u.s, true); } } : null;
};
// senza internet gli altri non si vedono più: meglio dirlo subito
['offline', 'online'].forEach(k => window.addEventListener(k, () => { if (viva && viva.s) T.avviso(k === 'offline' ? '<b>Niente internet</b>: gli altri telefoni non arrivano' : 'Internet è tornato'); }));

// ---- la stanza passa a un altro telefono (2026-12-28, l'utente: «si deve poter scegliere chi deve fare il narratore»). Nei Lupi
// la partita gira sul telefono del narratore: chi ha aperto gli manda la busta PASSA ([gioco, di chi è la stanza, impostazioni]),
// lui scrive il suo id in host e da lì fa girare tutto lui; chi ha aperto diventa uno che è entrato. Al contrario (impostazioni
// null) la stanza torna a chi l'aveva aperta. mia.a: è mia ma l'ho passata; mia.da: è di un altro. Regole del database invariate.
// Un gioco che lo fa dà g.guida(impostazioni) → poi(nomi, ids, io), e apre la stanza con g.passa: impostazioni.
const PASSA = 'Aggiorna Tavolata per fare il narratore';   // lo legge solo chi ha una versione vecchia
const passaggio = (g, dati) => ({ n: Date.now(), lead: PASSA, ...spezza(JSON.stringify([g.id, mia && (mia.da || io), dati])) });
const cedi = (s, g) => {
  T.rete.scorda(); ultima = null;
  if (mia && mia.da) { mia = null; T.del('mia-stanza'); } else if (mia) { mia.a = 1; T.set('mia-stanza', mia); }
  ospite(s, g.id);
};
// no: cosa fare se l'altro telefono non risponde (spento, o con una versione vecchia): la stanza resta qui
T.rete.passa = (g, id, nome, dati, no) => {
  const s = mia.s;
  let stop = () => {}, t = null, fatto = false;
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Passo la stanza ${T.ad(nome)}</p><p class="n">${T.esc(nome)}</p><p>Un attimo…</p></div>`, '', false));
  const fine = ok => {
    if (fatto) return;
    fatto = true; stop(); clearTimeout(t);
    if (ok) return mia && cedi(s, g);
    manda(s, { host: io, t: Date.now(), a: null }, 'PATCH').catch(() => {});
    T.avviso(`Il telefono di <b>${T.esc(nome)}</b> non risponde. Deve tenere aperta Tavolata, <b>aggiornata</b>`, '', null, 7000); no();
  };
  stop = ascolta(s + '/host', v => { if (v === id) fine(true); });
  t = setTimeout(() => fine(false), 15000);
  manda(s + '/a', { [id]: passaggio(g, dati) }, 'PATCH').catch(() => fine(false));
};
// di chi è la stanza che sto guidando io ('' se è mia, o se chi l'ha aperta è uscito)
T.rete.prestata = () => mia && mia.da && presenti && presenti[mia.da] ? presenti[mia.da].nome : '';
T.rete.rendi = g => T.rete.passa(g, mia.da, T.rete.prestata(), null, g.start);
// l'altro telefono: la busta è arrivata
const prendi = async (s, m, gioco) => {
  let x = null;
  try { x = JSON.parse(m.w + (m.p || '')); } catch (e) {}
  const g = Array.isArray(x) && T.games.find(y => y.id === x[0]), dati = x && x[2];
  if (!g || dati && !g.guida) return T.avviso(PASSA);
  smetti();
  try { await manda(s, { host: io, t: Date.now(), a: null }, 'PATCH'); } catch (e) { T.avviso('Niente internet: riprova'); return ospite(s, gioco); }
  mia = { s, t: Date.now(), ...(dati && x[1] && x[1] !== io ? { da: String(x[1]) } : {}) };
  T.set('mia-stanza', mia); T.del('ultima-stanza'); T.buzz([60, 40, 60]); T.tone(660, .1);
  history.replaceState(history.state, '', location.pathname);   // via il codice dall'indirizzo: ricaricando riprende la partita, non rientra da ospite
  if (!T.pausa) T.cur = g;
  if (!dati) { viva = null; T.avviso('La stanza è di nuovo <b>tua</b>'); return g.start(); }
  viva = { nome: () => g.name, s, capo: true }; ultima = { g: { ...g, passa: dati }, min: g.min, poi: g.guida(dati) };
  tieni(s, g, () => T.view(T.screen(g.name, '<div class="who"><p class="lead">Stavolta il narratore</p><p class="n">sei tu!</p><p>Non giochi: il tuo telefono ti dice cosa leggere.</p></div>',
    `<button class="btn big" id="via">Comincia</button>${T.rete.prestata() ? '<button class="btn alt" id="rendi">Non voglio farlo io</button>' : ''}`), el => {
    el.querySelector('#via').onclick = T.rete.ancora;
    const r = el.querySelector('#rendi'); if (r) r.onclick = () => T.rete.rendi(g);
  }));
};

// chi apre: il QR da inquadrare (si tocca per ingrandirlo) e il codice, chi è entrato (× per togliere chi se n'è andato),
// "Comincia" da min persone a quante ne vuole il gioco (g.max); poi(nomi, ids,
// io, stanza), in ordine di arrivo: io è il posto di chi ha aperto la stanza
T.rete.apri = (g, min, poi) => {
  T.rete.lascia(); T.diario.nota('apre la stanza: ' + g.name);
  mioSegreto = urna = null; viva = { nome: () => g.name, capo: true }; ultima = { g, min, poi };
  T.rete.scorda();
  // con la rete lenta la stanza arriva dopo secondi: chi intanto è andato via non se la deve ritrovare sopra a un altro gioco (0.90.3)
  const questa = viva, resta = fn => x => { if (viva === questa) fn(x); };
  T.view(T.screen(g.name, '<div class="who"><p class="lead">Apro la stanza…</p></div>', '', false));
  apriStanza(g.id).then(resta(s => T.view(T.screen(g.name, `<div class="who corto entrano"><button class="qr" id="qr" aria-label="QR della stanza: ingrandisci">${T.qr(T.sito + '#' + s)}</button><div><p class="lead">Gli altri <b>inquadrano il QR</b> o scrivono</p><p class="n codice">${s}</p><button class="chip" id="link">Manda il link</button></div></div>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(mioNome())}"></label>
    ${g.passa ? '<div class="row nomi"><span>Narratore: <b id="narr-n">tu</b></span><button class="btn alt" id="narr">Cambia</button></div>' : ''}
    <p class="nota" id="quanti"></p><ul class="res" id="gente"></ul>`,
    `<button class="btn big" id="via" disabled>Comincia</button>`), el => {
    el.querySelector('#qr').onclick = () => T.sheet(`<h3>Inquadrate e siete dentro</h3><div class="qr grande">${T.qr(T.sito + '#' + s)}</div><p class="n codice">${s}</p><button class="btn" data-close>Fatto</button>`, 'QR della stanza');
    el.querySelector('#link').onclick = () => invita(s);
    let l = [], narr = io;
    const chiN = () => l.find(x => x[0] === narr && narr !== io), dilloN = () => { const q = el.querySelector('#narr-n'); if (q) q.textContent = chiN() ? chiN()[1].nome : 'tu'; };
    if (g.passa) el.querySelector('#narr').onclick = () => T.sheet(`<h3>Chi fa il narratore?</h3><p>Non gioca: il suo telefono gli dice cosa leggere.</p><div class="scelte">${fila().map(([id, x]) => `<button data-n="${id}" aria-pressed="${id === (chiN() ? narr : io)}">${T.esc(x.nome)}${id === io ? ' (tu)' : ''}</button>`).join('')}</div>`, 'Chi fa il narratore?', f => {
      f.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { narr = b.dataset.n; dilloN(); T.closeSheet(); });
    });
    const via = el.querySelector('#via'), gente = el.querySelector('#gente'), nome = x => T.esc(x[1].nome);
    // l'ordine di gioco lo decide chi apre (l'utente, 2026-12-21): tocca due nomi e si scambiano.
    // Chi entra dopo va in fondo; l'ordine resta finché resta la stanza, anche cambiando gioco.
    // In 4 a coppie (Briscola, Scopa) il 1° gioca col 3°; a squadre alterne (g.alterni,
    // Parola proibita) i posti dispari contro i pari
    if (ordine.s !== s) ordine = { s, ids: [] };
    const fila = () => inFila(l);
    const coppie = () => g.squadre === 4 && l.length === 4;
    const scrivi = () => {
      const f = fila(), sc = gente.querySelector('[aria-pressed="true"]'), pochi = l.length < min || l.length > g.max;
      gente.innerHTML = f.map(([id, x], i) => `<li class="${id === io ? 'y' : ''}">${T.scambia.nome(id, `${i + 1}. ${T.esc(x.nome)}`, sc && sc.dataset.sc === id)}${id === io ? '' : `<button class="via" data-via="${id}" aria-label="Togli ${T.esc(x.nome)}">×</button>`}</li>`).join('');
      // le squadre in una riga, come le coppie: «Anna e Carla contro Bruno e Dario»
      const e = x => x.length > 1 ? `${x.slice(0, -1).join(', ')} e ${x[x.length - 1]}` : x.join('');
      const sq = (coppie() || g.alterni && !pochi) && [0, 1].map(q => `<b>${e(f.filter((_, i) => i % 2 === q).map(nome))}</b>`).join(' contro ');
      // a coppie, ognuno con chi gli sta di fronte (g.coppie: in Ultima! dipende dal mazzo)
      const m = l.length / 2, due = g.coppie && g.coppie(l.length) && f.slice(0, m).map((x, i) => `<b>${e([x, f[i + m]].map(nome))}</b>`).join(' contro ');
      el.querySelector('#quanti').innerHTML = (sq || due || `Dentro: <b>${l.length}</b>${l.length < min ? ` · ne servono almeno ${min}` : l.length > g.max ? ` · questo gioco è fino a ${g.max}: fate due stanze` : ''}`)
        + (l.length > 1 ? '<br>Tocca due nomi per scambiarli di posto' : '');
      via.disabled = pochi; dilloN();
    };
    T.scambia(gente, (a, b) => {
      const f = fila().map(x => x[0]), i = f.indexOf(a), j = f.indexOf(b);
      if (i < 0 || j < 0) return scrivi();
      [f[i], f[j]] = [f[j], f[i]]; ordine.ids = f; scrivi();
    });
    const stop = ascolta(s + '/gente', v => { l = perOra(v); scrivi(); });
    gente.onclick = e => { const b = e.target.closest('[data-via]'); if (b) manda(`${s}/gente/${b.dataset.via}`, null).catch(() => {}); };
    el.querySelector('#mio').addEventListener('change', e => { const n = e.target.value.trim(); if (n) { T.set('mio-nome', n); manda(`${s}/gente/${io}/nome`, n).catch(() => {}); } });
    via.onclick = () => {
      stop();
      if (chiN()) return T.rete.passa(g, narr, chiN()[1].nome, g.passa, () => T.rete.apri(g, min, poi));
      viva.s = s; tieni(s, g); const f = fila(), ids = f.map(x => x[0]); poi(f.map(x => x[1].nome), ids, ids.indexOf(io), s);
    };
    return stop;
  })), resta(() => { viva = null; T.avviso('Niente internet: la stanza non si apre'); g.start(); }));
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
  // "visto" perso anche riprovando (stanza chiusa, niente internet): pazienza, chi apre ha "Avanti lo stesso"
  if (!mio) return attesa();
  svela(g.name, mio, () => { hoVisto(s, n); attesa(); });
};

// l'ascolto in corso (di chi entra, o di chi fa girare una partita a carte): si
// ferma tornando alla home (T.home chiama T.rete.lascia)
let fermo = null;
const smetti = () => { T.scena.spegni(); if (fermo) { fermo(); fermo = null; } };
T.rete.lascia = () => { viva = saltando = null; smetti(); if (stopGente) { stopGente(); stopGente = null; } };
// la stanza della partita in corso, di chi apre o di chi entra: col tasto indietro
// la partita resta viva (T.pausa in core.js); nome() dice di che gioco è
let viva = null, ordine = { s: null, ids: [] };   // ordine: chi gioca dopo chi, deciso nella stanza s
T.rete.viva = () => viva;
const inFila = l => { const posto = id => { const i = ordine.ids.indexOf(id); return i < 0 ? 1e9 : i; }; return [...l].sort((a, b) => posto(a[0]) - posto(b[0])); };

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
  // .senza-tel: quello che serve solo col telefono che passa di mano (i nomi, quanti siete); .con-tel: solo ognuno col suo
  const b = el.querySelector(sel), scrivi = () => { const on = T.on('tel'); b.textContent = on ? 'Apri la stanza' : testo; el.querySelectorAll('.senza-tel').forEach(x => { x.hidden = on; }); el.querySelectorAll('.con-tel').forEach(x => { x.hidden = !on; }); };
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
    if (!viva) { viva = { nome: () => g.name, s: stanza, capo: true }; ultima = null; tieni(stanza, g); }
    const stop = ascolta(stanza + '/visto', v => {
      const q = partita, m = q && v && v[q.tocca];
      if (m && Math.floor(m / 1000) === q.n) q.gioca(m % 1000);
    });
    fermo = () => { stop(); partita = null; };
  }
  g.disegna(s, mio, gioca); tuoTurno(s, mio);
  if (s.fase === 'fine') T.rete.scorda(); else T.rete.ricorda(g);
  // chi tocca non risponde: gioca il telefono di chi apre, una carta a caso (g.caso)
  if (s.tocca !== mio && !['fine', 'conta'].includes(s.fase)) T.rete.salta(document.getElementById('app'), ids[s.tocca], `Gioca a caso per ${s.nomi[s.tocca]}`, () => {
    // tutto il turno, anche se è fatto di più mosse (Otto matto: pesca, poi gioca o passa)
    const j = s.tocca;
    for (let k = 0; ; k++) { const m = g.caso(s), x = structuredClone(s); g.mossa(x, m); if (k > 4 || x.tocca !== j || x.fase === 'fine' || x.fase === 'conta') return gioca(m); g.mossa(s, m); }
  });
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
    inViaggio = 0; manda(`${stanza}/visto/${io}`, m.n * 1000 + mossa).catch(() => { T.avviso('Niente internet: riprova'); disegna(); });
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
}, daPre('s'));
T.rete.segno = (stanza, r, k, testo) => manda(`${stanza}/a/s${k}`, { n: r, ...spezza(testo) });
// i pezzi lunghi (Telefono senza fili, 2026-12-21): il testo in parti da 599 lettere,
// in a/<nome>_0, a/<nome>_1… (lead: quante parti, n: la partita), tutte insieme.
// pezzi/pezziOra: solo le chiavi che cominciano con pre (in diretta o una volta)
T.rete.pezzo = (stanza, nome, r, testo) => {
  const parti = T.rete.parti(testo);
  return manda(stanza + '/a', Object.fromEntries(parti.map((t, i) => [`${nome}_${i}`, { n: r, lead: String(parti.length), ...spezza(t) }])), 'PATCH');
};
// un testo lungo in parti che entrano in w + p: 599, non 600 (se spezza sposta un'emoji in p, lì ce ne
// stanno 400 e il database rifiuta tutto), e mai a metà di un'emoji
T.rete.parti = t => {
  const l = [];
  for (let i = 0; i < t.length || !i;) { const k = i + (/[\ud800-\udbff]/.test(t[i + 598]) ? 598 : 599); l.push(t.slice(i, k)); i = k; }
  return l;
};
T.rete.pezzi = (stanza, pre, fn) => ascolta(stanza + '/a', v => fn(v || {}), daPre(pre));
// il testo intero di un pezzo (pre: il nome col _ in fondo) della partita r, o null se manca una parte
T.rete.intero = (v, pre, r) => {
  const z = v[pre + '0'];
  if (!z || z.n !== r) return null;
  const tot = Math.min(20, +z.lead || 1), parti = [];
  for (let i = 0; i < tot; i++) { const x = v[pre + i]; if (!x || x.n !== r) return null; parti.push(String(x.w || '') + String(x.p || '')); }
  return parti.join('');
};
T.rete.pezziOra = (stanza, pre) => ritenta(() => fetch(url(stanza + '/a') + tra(daPre(pre)), { signal: limite() }).then(r => r.ok ? r.json() : Promise.reject(new Error('rete ' + r.status)))).then(v => v || {});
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
// sopra: [cosa va sopra alla scheda, il segno davanti a ogni nome (Il falsario: il suo colore)]
const schermoVoto = (titolo, st, x, j, [sopra = '', segni = []] = [], az) => {
  const vota = !st.v && st.d.includes(j) && !(j in x);
  T.view(T.screen(titolo, `<i hidden data-urna="${st.r}"></i>${st.v ? '' : sopra}${st.q ? `<p class="say">${T.esc(String(st.q))}</p>` : ''}${st.n && !st.v ? `<p class="lead">${T.esc(String(st.n))}</p>` : ''}${
    st.v ? (st.d.length ? esito(st) : '') + finale(st.f)
    : vota ? `<div class="scelte">${st.c.filter(c => !(st.se && c === j)).map(c => `<button data-c="${c}">${segni[c] || ''}${scelta(st, c)}</button>`).join('')}</div>`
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
    if (st.d.every(k => k in x || T.rete.via(ids[k]))) chiudi(); else contati(st, x);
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
let sopraOspite = [];
T.rete.sopra = x => { sopraOspite = x; };

// chi entra: codice e nome, poi aspetta i segreti (o le carte, o il disegno). Il codice è già
// scritto se arriva dal QR (tavolata/#ABCD) o dall'ultima stanza: chi esce per sbaglio rientra con un tocco
T.rete.daQr = () => {
  const s = location.hash.slice(1);
  if (!/^[A-Z]{4}$/.test(s)) return;
  // il codice resta nell'indirizzo solo dentro: ricaricando si rientra, dalla home è sparito
  history.replaceState(null, '', location.pathname); history.pushState({ tavolata: 'pagina' }, '', '#' + s);
  T.libero('Chiudila ed entra', () => T.rete.entra(s, true));
};
window.addEventListener('hashchange', () => T.rete.daQr());
// subito: chi ha già un nome entra senza passare dal modulo (dal QR, o rientrando dalla home)
T.rete.entra = (codice, subito) => T.casa(T.screen('Entra con un codice', `<div class="set">${T.conFotocamera ? `<button class="btn alt" id="inquadra">${T.icon('<path d="M12 34V20a8 8 0 0 1 8-8h14M66 12h14a8 8 0 0 1 8 8v14M88 66v14a8 8 0 0 1-8 8H66M34 88H20a8 8 0 0 1-8-8V66" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M30 30h16v16H30zM54 30h16v16H54zM30 54h16v16H30zM56 56h12v12H56z"/>')} Inquadra il QR</button>` : ''}
    <label class="blk"><span>Il codice della stanza</span><input class="campo codice-in" id="cod" maxlength="4" value="${codice || (u => u && Date.now() - u.t < ORE6 ? T.esc(u.s) : '')(T.get('ultima-stanza'))}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <label class="blk"><span>Il tuo nome</span><input class="campo" id="mio" maxlength="30" value="${T.esc(T.get('mio-nome') || '')}"></label>
  </div><p class="nota">QR e codice sono sul telefono di chi apre la partita.</p>`,
  `<button class="btn big" id="dentro">Entra</button>`, false), el => {
  const cod = el.querySelector('#cod');
  cod.addEventListener('click', () => cod.select());   // toccandolo si riscrive: 4 lettere ci sono già
  cod.addEventListener('input', () => { cod.value = cod.value.toUpperCase().replace(/[^A-Z]/g, ''); });
  const dentro = el.querySelector('#dentro'), qr = el.querySelector('#inquadra');
  if (qr) qr.onclick = () => T.inquadra(s => { cod.value = s; if (el.querySelector('#mio').value.trim()) dentro.click(); else { T.avviso('Trovata! Scrivi il tuo nome e tocca <b>Entra</b>'); el.querySelector('#mio').focus(); } });
  // un'entrata alla volta (chi ha già un nome entra da solo, e magari tocca anche il tasto), e se
  // intanto uno è tornato indietro resta fuori
  let va = false;
  dentro.onclick = async () => { if (va) return; va = true; await prova(); va = false; };
  const prova = async () => {
    const s = cod.value, nome = el.querySelector('#mio').value.trim().replace(/\s+/g, ' ');
    if (s.length !== 4) return T.avviso('Il codice ha <b>4 lettere</b>');
    if (!nome) return T.avviso('Scrivi il tuo nome');
    let x;
    try { x = await leggi(s); } catch (e) { return T.avviso('Niente internet: riprova'); }
    if (!x || Date.now() - x.t > ORE6) { T.del('ultima-stanza'); return T.avviso(`Nessuna stanza <b>${T.esc(s)}</b>: controlla il codice`); }
    // due nomi uguali: non si capisce a chi tocca, e nel voto nemmeno chi si vota
    if (perOra(x.gente).some(([id, y]) => id !== io && y.nome.toLowerCase() === nome.toLowerCase())) return T.avviso(`Nella stanza c'è già <b>${T.esc(nome)}</b>: aggiungi l'iniziale del cognome`);
    T.set('mio-nome', nome);
    // rientrando si tiene il posto nella fila
    try { await manda(`${s}/gente/${io}`, { nome, t: (x.gente && x.gente[io] && x.gente[io].t) || Date.now() }); } catch (e) { return T.avviso('Niente internet: riprova'); }
    if (!dentro.isConnected) { if (!(x.gente && x.gente[io])) manda(`${s}/gente/${io}`, null).catch(() => {}); return; }
    ospite(s, x.gioco, !!x.a && !x.a[io] && x.host !== io);
  };
  if (subito && T.get('mio-nome')) dentro.click();
});

// tardi: la partita è già cominciata senza di me
const ospite = (s, gioco, tardi) => {
  let visto = 0, ultimo = null, dopo = null, guarda = false, qui = false, gente = [];
  T.set('ultima-stanza', { s, t: Date.now() });
  // il nome del gioco scelto da chi apre: la stanza cambia quando ne sceglie un altro
  const nome = () => (T.games.find(g => g.id === gioco) || { name: 'Tavolata' }).name;
  const chi = () => gente.length ? `Dentro: ${gente.map(x => `<b>${T.esc(x[1].nome)}</b>`).join(', ')}` : '';
  const aspetta = () => {
    if (urnaSt && urnaSt.r > visto) return votoOspite();
    if (dopo) return dopo();
    qui = true;
    T.view(T.screen(nome(), `<div class="who${ultimo ? '' : ' ferma'}"><p class="lead">Sei nella stanza</p><p class="n codice">${s}</p><p>${ultimo ? 'Fatto! Ora si gioca tutti insieme' : tardi ? 'Stanno già giocando: entri dal prossimo giro' : 'Aspetta che si cominci'}</p></div><p class="nota" id="dentro-l">${chi()}</p>`,
      ultimo ? '<button class="btn alt" id="rivedi">Rivedi il tuo segreto</button>' : '<button class="btn alt" id="esci">Esci dalla stanza</button>', false), el => {
      const b = el.querySelector('#rivedi'), e = el.querySelector('#esci');
      if (e) e.onclick = esciOspite;
      if (b) b.onclick = () => { qui = false; guarda = true; svela(nome(), ultimo, () => { guarda = false; aspetta(); }); };
    });
  };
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
  T.chiudi(); viva = { nome, s }; T.diario.nota('entra nella stanza: ' + nome());
  const stopA = ascolta(`${s}/a/${io}`, m => {
    // il posto svuotato: chi apre ha riaperto la stanza (anche per un altro gioco), si torna ad aspettare
    if (!m) { T.scena.spegni(); if (visto && (ultimo || dopo || !qui)) { ultimo = dopo = urnaSt = null; guarda = false; aspetta(); } return; }
    if (!(m.n > visto)) return;
    visto = m.n; qui = tardi = false; sopraOspite = []; T.scena.spegni();
    if (m.lead === PASSA) return prendi(s, m, gioco);
    if (m.lead === CARTE) return vistaOspite(s, m);
    // il disegno aspetta che chi sta guardando il segreto lo nasconda
    if (m.lead === TAVOLO) { dopo = () => tavoloOspite(s, m); if (!guarda) dopo(); return; }
    ultimo = m; dopo = null; guarda = true; T.buzz([60, 40, 60]);
    svela(nome(), m, () => { guarda = false; hoVisto(s, m.n); aspetta(); });
  });
  const fuori = perche => { T.del('ultima-stanza'); T.chiudi(); T.avviso(perche); T.home(); };
  // la stanza senza i segreti (le chiavi da gente a t) in un ascolto solo: il piano gratis del
  // database regge 100 collegamenti insieme. Che gioco è, chi c'è, e se ci sono ancora io
  const stopS = ascolta(s, v => {
    // prima di buttare fuori qualcuno si ricontrolla: una risposta storta del database non è una stanza chiusa
    if (!v || !v.t) return leggi(s + '/t').then(t => { if (!t) fuori('La stanza è chiusa'); }, () => {});
    gente = perOra(v.gente);
    if (v.gente && !v.gente[io]) return fuori('Non sei più nella stanza: per tornare inquadra di nuovo il QR');
    if (v.gioco && v.gioco !== gioco) { if (gioco) T.closeSheet(); gioco = v.gioco; if (qui) return aspetta(); }   // un foglio del gioco di prima coprirebbe quello nuovo
    const l = document.querySelector('#dentro-l'); if (l) l.innerHTML = chi();
  }, ['gente', 't']);
  fermo = () => { stopA(); stopU(); stopS(); };
  aspetta();
};
}
