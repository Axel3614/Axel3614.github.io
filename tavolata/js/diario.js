{
// Il diario (0.43.0; l'utente, 2026-12-24: «una roba dove guardare chi si è connesso… quando è successo, in che gioco,
// che cosa è successo»). Ogni telefono scrive una riga al giorno (chi è, a cosa gioca e quanto) e una per ogni errore.
// Tutto cifrato con una chiave pubblica: lo legge solo chi ha la parola d'ordine (docs/diagnosi.md). Mai ruoli o carte.
// Sta nel database delle stanze, in una «stanza» al giorno che comincia per IO: i codici veri non hanno I né O.
// Non deve mai dar fastidio al gioco: niente avvisi, niente tentativi a raffica, ogni errore qui dentro si butta.
const PUBBLICA = 'BHERcjeGdGren1tD26smSeF/U3YkPw7PoXLmNQHBPVaayKMHUbe+S5WkTq/ow//l4D44iEiJpMpOSqFsQkRd/6w=';
const CHIUSA = ['LVzV5K7OtNEM3ZsL4tAnLw==', 'DXbmrqYDK+jBLM7+', '+/wbmOfkr/myBG5Pr6jsJD2Rpl4cAXP96hdAFwYIoCFdnV1OgoU9UGbd7EAfeD4OcrX0iSPnwtMAUAQarL4CcPvtRXpEucmtoiR5eFbOeRoT9CUp5jfYnymK9gVdz5wjVfrm++lapxiCOnYCy0hv9FZACAtwtxROLrGtdNReWNbSdQFgY5LSjg7y+mUTnGzDzvscjLmzvKwxLH67mZVEBely3JmtMLs='];
const b64 = b => { let s = ''; new Uint8Array(b).forEach(x => { s += String.fromCharCode(x); }); return btoa(s); }, da64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const EC = { name: 'ECDH', namedCurve: 'P-256' }, AES = { name: 'AES-GCM', length: 256 }, ZERO = { name: 'AES-GCM', iv: new Uint8Array(12) };   // la chiave è nuova ogni volta: il resto può essere fisso
const cifra = async o => {
  const c = crypto.subtle, k = await c.generateKey(EC, true, ['deriveKey']), pub = await c.importKey('raw', da64(PUBBLICA), EC, false, []);
  const chiave = await c.deriveKey({ name: 'ECDH', public: pub }, k.privateKey, AES, false, ['encrypt']), mia = new Uint8Array(await c.exportKey('raw', k.publicKey)), testo = new Uint8Array(await c.encrypt(ZERO, chiave, new TextEncoder().encode(JSON.stringify(o))));
  const x = new Uint8Array(65 + testo.length); x.set(mia); x.set(testo, 65); return b64(x);
};
const decifra = async (s, privata) => {
  const c = crypto.subtle, x = da64(s), sua = await c.importKey('raw', x.slice(0, 65), EC, false, []), chiave = await c.deriveKey({ name: 'ECDH', public: sua }, privata, AES, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await c.decrypt(ZERO, chiave, x.slice(65))));
};
const giorno = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5);
const stanza = g => 'IO' + String.fromCharCode(65 + Math.floor(g / 26) % 26, 65 + g % 26);
// una riga lunga va in più pezzi: le regole del database danno 800 lettere a ogni posto
const inPezzi = (k, s) => { const n = Math.ceil(s.length / 800), v = {}; for (let i = 0; i < n; i++) { const p = s.slice(i * 800, i * 800 + 800); v[`a/${k}-${i}`] = { n, lead: p.slice(0, 200), w: p.slice(200, 400), p: p.slice(400) }; } return v; };

const telefono = () => {
  const u = navigator.userAgent, x = (l, no) => (l.find(([r]) => r.test(u)) || [0, no])[1];
  return `${x([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac/, 'Mac']], 'Altro')} · ${window.Capacitor ? 'app' : matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'installata' : x([[/Instagram/, 'Instagram'], [/FBAN|FBAV/, 'Facebook'], [/SamsungBrowser/, 'Samsung'], [/Firefox|FxiOS/, 'Firefox'], [/Edg/, 'Edge'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']], 'browser')}`;
};
// sul sito e nell'app (https); nelle prove, che girano in http, solo se lo chiedono
const acceso = () => T.get('diario', true) && (location.protocol === 'https:' || T.get('diario-prova')) && !!(window.crypto && crypto.subtle);
const chiSono = () => String(T.get('mio-nome') || '').slice(0, 30);
const gioco = () => { const v = T.rete && T.rete.viva && T.rete.viva(); return v ? v.nome() : T.cur ? T.cur.name : ''; };
const dove = () => { const v = T.scena && T.scena.vista && T.scena.vista(); return v && v.st ? `${v.st.fase || ''} ${v.st.n || ''}`.trim() : ''; };
const ora = () => new Date().toTimeString().slice(0, 8);

const tracce = [];   // le ultime cose fatte: vanno insieme a un errore
let io = T.get('diario-io');   // non l'id delle stanze: questo sta in un posto che si può indovinare
if (!io) { io = 'd' + Math.random().toString(36).slice(2, 12); T.set('diario-io', io); }
let oggi = null, sporco = false, ultimo = 0, viaggio = false;
const leggiOggi = () => {
  const g = giorno(); if (oggi && oggi.g === g) return oggi;
  const x = T.get('diario-oggi'); return oggi = x && x.g === g ? x : { g, a: Date.now(), c: 0, m: {}, e: 0 };
};
const tieni = () => { sporco = true; T.set('diario-oggi', oggi); };
const coda = () => T.get('diario-coda', []);
const spedisci = async (forza) => {
  if (!acceso() || !T.rete || !T.rete.grezzo || viaggio || !sporco && !coda().length || !forza && Date.now() - ultimo < 6e4) return;
  viaggio = true; ultimo = Date.now();
  try {
    const o = leggiOggi(), l = coda(), per = {};
    const metti = async (g, k, x) => Object.assign(per[g] = per[g] || { t: 0, host: 'diario' }, inPezzi(k, await cifra(x)));   // t: 0, così come stanza vera è sempre scaduta
    if (sporco) await metti(o.g, io, { n: chiSono(), d: telefono(), v: T.versione, a: o.a, z: Date.now(), c: o.c, m: o.m, e: o.e });
    sporco = false;
    for (const x of l) await metti(x.g, x.k, { ...x, n: x.n || chiSono() });
    for (const g in per) await T.rete.grezzo(stanza(+g), per[g]);
    T.set('diario-coda', coda().filter(x => !l.some(y => y.k === x.k && y.q === x.q)));   // q: quante volte. Se intanto è successo ancora, si rimanda
  } catch (e) { sporco = true; }
  viaggio = false;
};
// che: 'errore' (il codice) o 'rete'. Lo stesso errore nello stesso giorno è una riga sola, contata; al massimo 15 al giorno
const errore = (che, m, s = '') => {
  try {
    if (!acceso()) return;
    m = String(m || '?').replace(/^Uncaught /, '').slice(0, 300); const o = leggiOggi(), h = giocoSicuro(), l = coda(), viste = T.get('diario-visti', {}), id = `${o.g}|${che}|${m}|${h}`;
    if (viste.g !== o.g) { viste.g = o.g; viste.l = {}; }
    let x = viste.l[id];
    if (!x) { if (Object.keys(viste.l).length >= 15) return; x = viste.l[id] = { k: `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, q: 0, t: Date.now() }; o.e++; tieni(); }
    x.q++; T.set('diario-visti', viste);
    const riga = { g: o.g, k: x.k, q: x.q, t: x.t, z: Date.now(), che, m, s: String(s).slice(0, 500), h, f: dove(), v: T.versione, d: telefono(), r: tracce.slice(-10) };
    T.set('diario-coda', [...l.filter(y => y.k !== x.k), riga].slice(-20));
    setTimeout(spedisci, 3000);
  } catch (e) {}
};
const giocoSicuro = () => { try { return gioco(); } catch (e) { return ''; } };
T.diario = {
  nota: x => { tracce.push(`${ora()} ${x}`); if (tracce.length > 20) tracce.shift(); },
  rete: e => { const m = e && (e.name === 'TimeoutError' ? 'non risponde da 8 secondi' : e.message) || '?'; T.diario.nota('rete: ' + m); errore('rete', m); }
};
// di un disegno non si dice quale: il nome del file direbbe il ruolo
addEventListener('error', e => { const x = e.target; if (x && x !== window && (x.src || x.href)) return errore('rete', 'non arrivato: ' + (x.tagName === 'IMG' ? 'un disegno' : String(x.src || x.href).split('/').pop())); if (e.message && !/ResizeObserver/.test(e.message)) errore('errore', e.message, `${String(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}\n${e.error && e.error.stack || ''}`); }, true);
addEventListener('unhandledrejection', e => { const r = e.reason; if (r && r.name === 'AbortError') return; errore(r && (/^rete \d|fetch|network|load failed/i.test(r.message) || r.name === 'TimeoutError') ? 'rete' : 'errore', r && r.message || r, r && r.stack || ''); });
// quanto si gioca a cosa: un minuto alla volta, solo a schermo acceso. Ogni quattro minuti si dice «ci sono»
const visibile = () => document.visibilityState === 'visible';
setInterval(() => { try { if (!visibile() || !acceso()) return; const o = leggiOggi(), h = giocoSicuro(); if (h) { o.m[h] = (o.m[h] || 0) + 1; tieni(); } if (Date.now() - ultimo > 24e4) sporco = true; spedisci(); } catch (e) {} }, 6e4);
document.addEventListener('visibilitychange', () => { if (!visibile()) { T.diario.nota('schermo spento o altra app'); if (oggi) sporco = true; spedisci(true); } else T.diario.nota('di nuovo qui'); });
addEventListener('online', () => setTimeout(spedisci, 2000));
addEventListener('load', () => { try { leggiOggi().c++; tieni(); setTimeout(() => spedisci(true), 2500); if (location.hash === '#diagnosi') { history.replaceState(null, '', location.pathname); T.diagnosi(); } } catch (e) {} });
addEventListener('hashchange', () => { if (location.hash === '#diagnosi') { history.replaceState(null, '', location.pathname); T.diagnosi(); } });

// ---- la pagina per leggerlo: tavolata/#diagnosi, con la parola d'ordine (una volta sola per telefono)
const apriChiave = async parola => {
  const c = crypto.subtle, [sale, iv, dati] = CHIUSA.map(da64), base = await c.importKey('raw', new TextEncoder().encode(parola.trim().toLowerCase().replace(/\s+/g, ' ')), 'PBKDF2', false, ['deriveKey']);
  const k = await c.deriveKey({ name: 'PBKDF2', salt: sale, iterations: 600000, hash: 'SHA-256' }, base, AES, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await c.decrypt({ name: 'AES-GCM', iv }, k, dati)));
};
const leggi = async (g, chiave) => {
  const p = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ext: true, ...chiave }, EC, false, ['deriveKey']), x = await T.rete.grezzo(stanza(g)), a = x && x.a || {}, gente = [], errori = [];
  for (const k of new Set(Object.keys(a).map(y => y.split('-')[0]))) {
    const primo = a[k + '-0']; if (!primo) continue;
    try { const o = await decifra(Array.from({ length: primo.n }, (_, i) => { const y = a[`${k}-${i}`]; return (y.lead || '') + (y.w || '') + (y.p || ''); }).join(''), p); (o.che ? errori : gente).push(o); } catch (e) {}   // un pezzo a metà, o scritto da chissà chi
  }
  return { gente: gente.sort((q, w) => w.z - q.z), errori: errori.sort((q, w) => w.z - q.z) };
};
const alle = t => new Date(t).toTimeString().slice(0, 5), E = x => T.esc(String(x ?? '')), qualcuno = x => E(x.n || 'Senza nome');
const scritto = x => `${x.che === 'rete' ? 'Rete' : 'Errore'}: ${x.m}\n${new Date(x.t).toLocaleString('it')}${x.q > 1 ? ` (${x.q} volte, l'ultima alle ${alle(x.z)})` : ''}\nGioco: ${x.h || 'nessuno'}${x.f ? ` (${x.f})` : ''}\nChi: ${x.n || '?'} · ${x.d} · Tavolata ${x.v}\n${(x.r || []).length ? `Prima:\n${x.r.join('\n')}\n` : ''}${x.s || ''}`;
const pagina = (chiave, g = giorno()) => {
  const n = giorno() - g, titolo = n ? n === 1 ? 'Ieri' : new Date(Date.now() - n * 864e5).toLocaleDateString('it', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Oggi';
  T.casa(T.screen('Diagnosi', `<div class="dg-g"><button class="btn alt" id="prima" aria-label="Il giorno prima">‹</button><b>${titolo}</b><button class="btn alt" id="dopo" aria-label="Il giorno dopo" ${n ? '' : 'disabled'}>›</button></div><div id="dg"><p class="nota">Leggo…</p></div>`, '<button class="btn big" id="ancora">Aggiorna</button>', false), async el => {
    el.querySelector('#prima').onclick = () => pagina(chiave, g - 1); el.querySelector('#dopo').onclick = () => pagina(chiave, g + 1); el.querySelector('#ancora').onclick = () => pagina(chiave, g);
    const d = el.querySelector('#dg'); let x; try { x = await leggi(g, chiave); } catch (e) { d.innerHTML = '<p class="nota">Niente internet: riprova</p>'; return; }
    const adesso = y => Date.now() - y.z < 36e4, vivi = x.gente.filter(adesso).length, rotti = x.errori.filter(y => y.che !== 'rete'), rete = x.errori.filter(y => y.che === 'rete');
    const riga = y => `<button class="dg-e" data-i="${x.errori.indexOf(y)}"><b>${E(y.h || 'Fuori dai giochi')}</b><em>${alle(y.z)}${y.q > 1 ? ` · ${y.q} volte` : ''}</em><span>${E(y.m)}</span><i>${qualcuno(y)} · ${E(y.d)}</i></button>`;
    const minuti = m => Object.entries(m || {}).sort((q, w) => w[1] - q[1]).map(([k, v]) => `${E(k)} <b>${v} min</b>`).join(', ');
    d.innerHTML = `<div class="dg-n"><p><b>${x.gente.length}</b>${x.gente.length === 1 ? 'telefono' : 'telefoni'}</p><p><b>${vivi}</b>adesso</p><p class="${rotti.length ? 'male' : ''}"><b>${rotti.length}</b>${rotti.length === 1 ? 'errore' : 'errori'}</p></div>
      ${rotti.length ? `<p class="fase giorno">Cosa si è rotto</p>${rotti.map(riga).join('')}` : ''}${rete.length ? `<p class="fase giorno">Problemi di rete</p>${rete.map(riga).join('')}` : ''}
      ${x.gente.length ? `<p class="fase giorno">Chi c'era</p>${x.gente.map(y => `<div class="dg-p"><b>${adesso(y) ? '🟢 ' : ''}${qualcuno(y)}</b><em>${alle(y.a)}–${alle(y.z)}</em><span>${minuti(y.m) || 'Ha solo aperto'}</span><i>${E(y.d)} · ${E(y.v)}</i></div>`).join('')}` : '<p class="nota">Nessuno ha aperto Tavolata</p>'}`;
    d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const y = x.errori[+b.dataset.i]; T.sheet(`<h3>${E(y.m)}</h3><pre class="dg-t">${E(scritto(y))}</pre><button class="btn" id="copia">Copia</button><button class="btn alt" data-close>Chiudi</button>`, 'Dettagli', s => { const c = s.querySelector('#copia'); c.onclick = () => navigator.clipboard.writeText(scritto(y)).then(() => { c.textContent = 'Copiato!'; }, () => {}); }); });
  });
};
T.diagnosi = () => {
  T.dentro(); const k = T.get('diario-chiave'); if (k) return pagina(k);
  T.casa(T.screen('Diagnosi', '<div class="set"><label class="blk"><span>La parola d\'ordine</span><input class="campo" id="parola" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div><p class="nota">Cinque parole, con gli spazi. Si scrive una volta sola.</p>', '<button class="btn big" id="apri">Apri</button>', false), el => {
    const b = el.querySelector('#apri'); b.onclick = async () => {
      b.disabled = true; b.textContent = 'Apro…';
      try { const c = await apriChiave(el.querySelector('#parola').value); T.set('diario-chiave', c); pagina(c); } catch (e) { b.disabled = false; b.textContent = 'Apri'; T.avviso('Parola d\'ordine <b>sbagliata</b>'); }
    };
  });
};
}
