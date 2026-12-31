{
const T = window.T = { games: [], data: {}, cur: null };
const P = 'tavolata:';
// la scrive npm run versione: si vede nelle impostazioni (per capire se l'app è aggiornata)
T.versione = '0.90.3';

// memoria locale (solo su questo telefono)
T.get = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
T.set = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
T.del = k => { try { localStorage.removeItem(P + k); } catch (e) {} };
// tutte le chiavi che cominciano con pre (senza 'tavolata:' davanti)
T.keys = pre => { try { return Object.keys(localStorage).filter(k => k.startsWith(P + pre)).map(k => k.slice(P.length)); } catch (e) { return []; } };

// le parole troppo lunghe per una carta vanno a capo in sillabe
T.spezza = s => String(s).replace(/[a-zà-ù]{13,}/gi, w => w.replace(/([aeiouàèéìòù])(?=[bcdfglmnpqrstvz][aeiouàèéìòù])/gi, '$1\u00AD'));
T.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
T.rnd = n => Math.floor(Math.random() * n);
T.pick = a => a[T.rnd(a.length)];
T.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = T.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// mazzo senza ripetizioni: ricorda le carte già uscite anche tra una serata e
// l'altra. Le ricorda per contenuto, non per posizione: le carte si possono
// aggiungere e rifare senza confondere la memoria, e i mazzi con la stessa
// chiave la condividono. Finito il mazzo si ricomincia, mai dall'ultima uscita.
// Le carte dalla posizione base in poi escono più spesso (quelle scritte da
// voi): finché ce n'è una non ancora uscita, una volta su due tocca a loro.
const firma = c => { let h = 5381; for (const x of JSON.stringify(c)) h = (Math.imul(h, 33) ^ x.codePointAt(0)) >>> 0; return h.toString(36); };
T.deck = (id, items, base = items.length) => {
  const key = 'deck:' + id, firme = items.map(firma);
  let used = new Set(T.get(key, []));
  const libere = () => items.map((_, i) => i).filter(i => !used.has(firme[i]));
  let ultima = -1;
  return {
    next() {
      used = new Set(T.get(key, []));   // la stessa memoria la cambiano anche altri mazzi e T.vista
      let free = libere();
      if (!free.length) {
        const u = [...used].pop();
        firme.forEach(f => used.delete(f));
        free = libere();
        if (free.length > 1) free = free.filter(i => firme[i] !== u);
      }
      const mie = free.filter(i => i >= base);
      const i = mie.length && Math.random() < .5 ? T.pick(mie) : T.pick(free);
      used.add(firme[i]); T.set(key, [...used]); ultima = i;
      return items[i];
    },
    // l'ultima carta uscita è una delle vostre?
    vostra: () => ultima >= base,
    left: () => libere().length,
    size: items.length
  };
};
// fino alla 0.10 la memoria erano le posizioni (numeri): non vale più
T.keys('deck:').forEach(k => { if (typeof T.get(k, [])[0] === 'number') T.del(k); });
// fino alla 0.22 ogni gioco di parole aveva la sua memoria: ora una sola (T.parole)
['imp', 'falsario', 'disegno', 'chisono'].forEach(k => { const v = T.get('deck:' + k); if (v) { T.set('deck:parole', [...new Set(T.get('deck:parole', []).concat(v))]); T.del('deck:' + k); } });
// una carta uscita su un altro telefono della stanza: qui non esce più (T.vista: quando si ha solo il testo)
T.segna = (id, c) => { if (/^[\w: -]{1,24}$/.test(id)) T.set('deck:' + id, [...new Set(T.get('deck:' + id, [])).add(firma(c))]); };
// nei file di js/data le carte si scrivono una per riga
T.righe = t => t.trim().split('\n').map(x => x.trim());
// le carte scritte da voi (www/js/vostre.js) e i mazzi che le mescolano alle altre
T.mie = key => T.get('mie:' + key, []);
T.mazzo = (id, key) => T.deck(id, T.data[key].concat(T.mie(key)), T.data[key].length);

// le categorie di parole (Impostore, Il falsario, Scarabocchi, Chi sono), con
// le vostre se sono almeno 5. Quali usare si sceglie una volta per tutti i
// giochi (l'utente: tutte, una, più di una, tutte tranne qualcuna). Si salvano
// quelle spente, così una categoria nuova nasce accesa
const VOSTRE = 'Le vostre parole';
T.categorie = () => {
  const c = Object.assign({}, T.data.cat), mie = T.mie('impostore');
  if (mie.length >= 5) c[VOSTRE] = mie;
  return c;
};
const spente = () => T.get('cat-spente', []);
const accese = cats => { const k = Object.keys(cats), on = k.filter(x => !spente().includes(x)); return on.length ? on : k; };
// il mazzo delle parole accese: carte [categoria, parola]. spesso: le categorie
// che escono più spesso (le vostre; nel Mimo anche le azioni). La memoria è una sola
// per Impostore, Il falsario, Scarabocchi e Chi sono: una parola uscita in uno non
// torna negli altri (l'utente: «stiamo trovando sempre le stesse»)
T.parole = (cats = T.categorie(), spesso = [VOSTRE]) => {
  const voci = accese(cats).flatMap(k => cats[k].map(w => [k, w]));
  const altre = voci.filter(([k]) => !spesso.includes(k));
  return T.deck('parole', altre.concat(voci.filter(([k]) => spesso.includes(k))), altre.length);
};
// una parola vista su questo telefono, anche nella stanza di un altro: qui non esce
// più. Ognuno ha il suo telefono, così chi ha già giocato insieme non la rivede,
// chiunque apra la stanza. t: la parola, o un testo che comincia con la parola e un punto;
// anche la domanda di Propenso (intera o senza «Chi è più propenso a»), e le due scelte di
// Questa o quella unite da « / »
T.vista = t => {
  const e = w => t === w || t.startsWith(w + '.'), c = Object.entries(T.categorie()).find(([, l]) => l.some(e));
  [['parole', c && [c[0], c[1].find(e)]], ['spia', T.data.spia.find(x => e(x[0]))], ['proibita', T.data.proibita.find(x => e(x[0]))],
    ['propenso', T.data.propenso.find(x => t.replace('Chi è più propenso a ', '') === x + '?')], ['questa', T.data.questa.find(x => t === x.join(' / '))]]
    .forEach(([id, x]) => { if (x) { const k = 'deck:' + id; T.set(k, [...new Set(T.get(k, [])).add(firma(x))]); } });
};
// la riga "Parole" nelle impostazioni di un gioco e il suo foglio
let catPagina = {};
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
const catTesto = () => {
  const tutte = Object.keys(catPagina), on = accese(catPagina), off = tutte.filter(k => !on.includes(k));
  return !off.length ? 'Tutte le categorie' : on.length <= 3 ? `Solo ${elenco(on)}` : off.length <= 4 ? `Tutte tranne ${elenco(off)}` : `${on.length} categorie su ${tutte.length}`;
};
T.catRiga = (cats = T.categorie()) => {
  catPagina = cats;
  return `<div class="row nomi"><span>Parole<small id="cat-t">${T.esc(catTesto())}</small></span><button class="btn alt" data-act="cat">Scegli</button></div>`;
};
T.catScegli = () => T.sheet(`<h3>Quali parole?</h3><p id="cat-n" role="status"></p>
  <div class="seg" id="cats">${Object.keys(catPagina).map(k => `<button data-v="${T.esc(k)}" aria-pressed="${accese(catPagina).includes(k)}">${T.esc(k)}</button>`).join('')}</div>
  <button class="btn alt" id="cat-tutte"></button><button class="btn" data-close>Fatto</button>`, 'Quali parole?', s => {
  const bs = [...s.querySelectorAll('#cats button')], su = b => b.getAttribute('aria-pressed') === 'true';
  const scrivi = () => {
    const n = bs.filter(su).length;
    s.querySelector('#cat-n').innerHTML = n ? `Accese: <b>${n}</b> su ${bs.length}. Toccale per accenderle o spegnerle.` : 'Nessuna accesa: <b>valgono tutte</b>.';
    s.querySelector('#cat-tutte').textContent = n === bs.length ? 'Spegnile tutte' : 'Accendile tutte';
    app.querySelector('#cat-t').textContent = catTesto();
  };
  const salva = () => {
    // le spente di altri giochi (le azioni da mimare) restano come sono
    T.set('cat-spente', [...spente().filter(k => !(k in catPagina)), ...bs.filter(b => !su(b)).map(b => b.dataset.v)]);
    scrivi();
  };
  bs.forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', !su(b)); salva(); });
  s.querySelector('#cat-tutte').onclick = () => { const on = !bs.every(su); bs.forEach(b => b.setAttribute('aria-pressed', on)); salva(); };
  scrivi();
});
// il foglio per accendere e spegnere delle voci, divise in gruppi, e scriverne di vostre (Nomi cose città, Rubaquiz).
// o: titolo, gruppi [[nome, [voci]]], ora() le accese, metti(l), min, max, e se se ne possono scrivere: mie() e mettiMie(l)
T.scelte = o => T.sheet(`<h3>${o.titolo}</h3><p id="sc-n" role="status"></p><div id="sc"></div>${o.mie ? '<div class="field"><input id="sc-mia" maxlength="28" placeholder="Scrivine una vostra" aria-label="Scrivine una vostra" autocomplete="off" enterkeyhint="done"><button class="btn" id="sc-piu">Aggiungi</button></div>' : ''}<button class="btn" data-close>Fatto</button>`, o.titolo, s => {
  const min = o.min || 1, max = o.max || 99;
  const disegna = () => {
    const su = o.ora(), v = t => `<button data-v="${T.esc(t)}" aria-pressed="${su.includes(t)}">${T.esc(t)}</button>`, mie = o.mie ? o.mie() : [];
    s.querySelector('#sc').innerHTML = [...o.gruppi, ...(mie.length ? [['Le vostre', mie]] : [])].map(([n, l]) => `${n ? `<h4>${n}</h4>` : ''}<div class="sc">${l.map(t => n === 'Le vostre' ? `<span>${v(t)}<button data-via="${T.esc(t)}" aria-label="Cancella ${T.esc(t)}">×</button></span>` : v(t)).join('')}</div>`).join('');
    s.querySelector('#sc-n').innerHTML = `Accese: <b>${su.length}</b>${max < 99 ? `, da ${min} a ${max}` : ''}. Toccale per accenderle o spegnerle.`;
  };
  const prova = (t, on) => {
    const l = o.ora().filter(x => x !== t);
    if (!on && l.length < min) return T.avviso(`Ne ${min === 1 ? 'serve' : 'servono'} almeno <b>${min}</b>`);
    if (on && l.length >= max) return T.avviso(`Al massimo <b>${max}</b>: prima spegnine una`);
    o.metti(on ? [...l, t] : l); return true;
  };
  s.querySelector('#sc').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.via !== undefined) { const t = b.dataset.via; if (o.ora().includes(t) && !prova(t, false)) return; o.mettiMie(o.mie().filter(x => x !== t)); }
    else if (prova(b.dataset.v, b.getAttribute('aria-pressed') !== 'true')) T.tone(660, .06);
    disegna();
  };
  const campo = s.querySelector('#sc-mia'), piu = () => {
    const t = campo.value.replace(/\s+/g, ' ').trim(), c = t && t[0].toUpperCase() + t.slice(1); if (!c) return campo.focus();
    const cera = [...o.gruppi.flatMap(x => x[1]), ...o.mie()].find(x => T.nuda(x) === T.nuda(c));
    if (!cera) o.mettiMie([...o.mie(), c].slice(-30));
    if (!o.ora().includes(cera || c)) prova(cera || c, true);
    campo.value = ''; disegna();
  };
  if (campo) { s.querySelector('#sc-piu').onclick = piu; campo.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); piu(); } }; }
  disegna();
});
T.tagVostra = '<span class="tag">scritta da voi</span>';

// giocatori
T.players = () => T.get('players', []);
T.setPlayers = l => T.set('players', l);
// se i nomi sono più dei posti giocano quelli toccati in T.quanti
T.names = n => { const p = T.players(), s = p.filter(x => T.get('chi', []).includes(x)); return s.length === n ? s : Array.from({ length: n }, (_, i) => p[i] || 'Giocatore ' + (i + 1)); };
// una partita salvata a metà: si continua o si ricomincia. Se era ognuno col suo
// telefono (s.rete) si può finire anche su questo, per esempio se uno si scarica
T.riprendi = (g, s, avanti, nuova) => T.view(T.screen(g.name, `<div class="who"><p class="lead">C'è una partita a metà</p><p class="n">${s.nomi.map(T.esc).join(', ')}</p><p>${s.rete ? `Gli altri rientrano col codice <b>${s.rete.stanza}</b>` : 'Riprendete da dove eravate?'}</p></div>`,
  `<button class="btn big" id="via">Continua la partita</button>${s.rete ? '<button class="btn alt" id="solo">Continua solo su questo telefono</button>' : ''}<button class="btn alt" id="nuova">Nuova partita</button>`), el => {
  el.querySelector('#via').onclick = avanti;
  el.querySelector('#nuova').onclick = nuova;
  if (s.rete) el.querySelector('#solo').onclick = () => { s.rete = undefined; avanti(); };
});
// "ad Anna", "a Bruno": la d davanti ai nomi che cominciano per a
// il disegno di un ruolo dei Lupi. Stesso spazio per tutti, anche se manca: da lontano le carte sono uguali
T.figura = (id, cl = '') => `<img class="fig ${cl}" src="ruoli/${id}.webp" alt="" decoding="sync">`;
// caricati prima di mostrarli: un'attesa diversa farebbe capire chi ha cosa
T.figure = ids => { for (const id of new Set(ids)) new Image().src = `ruoli/${id}.webp`; };
T.ad = nome => /^a/i.test(String(nome).trim()) ? 'ad' : 'a';
// a chi tocca quando lo sceglie l'app (lo psicologo, il delfino): a caso, ma
// nessuno due volte finché non è toccato a tutti. Senza nomi: null
T.aChi = id => { const p = T.players(); return p.length ? T.deck('turno:' + id, p).next() : null; };
T.count = (min = 3) => Math.max(min, T.players().length || 6);
// la riga dei nomi in cima ai giochi che li usano: si mettono o si cambiano
// senza tornare alla home (l'utente: "sennò non si capisce nulla"). min: da
// quanti nomi il gioco li usa
T.nomiRiga = (min = 2) => {
  const p = T.players(), ok = p.length >= min, lista = p.map(T.esc).join(', ');
  const testo = ok ? `Giocatori (${p.length})<small>${lista}</small>`
    : p.length ? `Giocatori (${p.length})<small>${lista}: ne servono almeno ${min}</small>`
    : 'Giocatori senza nome<small>Con i nomi si capisce a chi tocca</small>';
  return `<div class="row nomi"><span>${testo}</span><button class="btn alt${ok ? '' : ' metti'}" data-act="nomi">${ok ? 'Cambia' : p.length ? 'Aggiungi' : 'Metti i nomi'}</button></div>`;
};
// quanti giocatori: con abbastanza nomi sono loro (li conta la riga dei nomi),
// se no si sceglie con − e +. Se sono troppi si toccano quelli che giocano (0.75.0): prima prendeva i primi della fila
T.quanti = (id, n, min, max) => {
  const p = T.players(), k = p.length;
  if (k > max) {
    let s = T.get('chi', []).filter(x => p.includes(x)).slice(0, max); if (s.length < min) s = p.slice(0, max);
    T.set('chi', s);
    return `<div class="blk senza-tel"><span>Chi gioca?<small>${min === max ? `Toccate ${max === 2 ? 'due' : max} nomi` : `Fino a ${max}: toccate i nomi`}</small></span><div class="chi2" style="--c:var(--lemon)" data-chi="${id}" data-min="${min}" data-max="${max}">${p.map((x, i) => `<button data-q="${i}" aria-pressed="${s.includes(x)}">${T.esc(x)}</button>`).join('')}</div><output id="${id}" hidden>${s.length}</output></div>`;
  }
  return k >= min && k <= max ? `<output id="${id}" hidden>${k}</output>`
    : `<div class="row"><span>Quanti siete?</span>${T.stepper(id, n, min, max)}</div>`;
};

// suoni, vibrazione, schermo acceso (suoni e vibrazione si spengono nelle impostazioni)
// aiuti (l'utente, 2026-12-26: «non così tanto guidate, sennò ti levano la difficoltà»): spenti, le mosse giuste non si vedono in nessun gioco (html:not(.aiuti) nel CSS) e i numeri della tombola si segnano a mano
T.opz = { suoni: T.get('suoni', true), vibra: T.get('vibra', true), aiuti: T.get('aiuti', false) };
const conAiuti = () => document.documentElement.classList.toggle('aiuti', T.opz.aiuti);
T.setOpz = (k, v) => { T.opz[k] = v; T.set(k, v); conAiuti(); };
conAiuti();
let ac;
const actx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
// una partita in pausa non suona e non vibra: si è nella home
T.tone = (f = 440, d = .12, type = 'sine', vol = .18) => {
  if (!T.opz.suoni || T.pausa) return;
  try {
    const a = actx(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d);
  } catch (e) {}
};
T.boom = () => {
  if (!T.opz.suoni || T.pausa) return;
  try {
    const a = actx(), n = Math.floor(a.sampleRate * 1.4), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * ((1 - i / n) ** 2);
    const s = a.createBufferSource(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 800; s.buffer = b;
    s.connect(f).connect(a.destination); s.start();
  } catch (e) {}
};
T.buzz = p => { if (!T.opz.vibra || T.pausa) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let wl = null;
T.awake = async () => { try { if ('wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.cur) T.awake(); });

// schermate, in due posti: #app per i giochi (T.view), #casa per la home e le pagine
// fuori dai giochi (T.casa). Così una partita lasciata col tasto indietro resta viva,
// nascosta (T.pausa), e si riprende com'era (l'utente, 2026-12-21)
const app = document.getElementById('app'), casa = document.getElementById('casa');
const via = {};   // la pulizia della schermata di ognuno dei due posti
// c'è altro sotto al tasto fisso? (la freccia)
const altro = () => { const a = app.querySelector(':scope>.actions'); if (a) a.classList.toggle('altro', document.documentElement.scrollHeight - innerHeight - scrollY > 40); };
window.addEventListener('scroll', altro, { passive: true });
if (window.ResizeObserver) new ResizeObserver(altro).observe(app);
// il tasto appena toccato: da lì nascono il gioco e i fogli (primo reel, 7; terzo reel, 2)
let da = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest('button'); da = b && b.getBoundingClientRect(); }, true);
T.nasce = tinta => {
  if (!da) return;
  app.style.setProperty('--da', `inset(${da.top}px ${innerWidth - da.right}px ${app.offsetHeight - da.bottom}px ${da.left}px round 22px)`);
  app.style.setProperty('--tinta', tinta);
  app.classList.add('nasce');
};
app.addEventListener('animationend', e => { if (e.animationName === 'nasce') app.classList.remove('nasce'); });
const disegna = (el, html, mount) => {
  if (via[el.id]) { try { via[el.id](); } catch (e) {} via[el.id] = null; }
  el.innerHTML = html;
  if (!el.hidden) window.scrollTo(0, 0);
  if (mount) via[el.id] = mount(el) || null;
  T.pills(el);
  T.roll(el);
  altro();
};
// quando si vede il gioco, fuori non resta niente: niente id doppi
const mostra = gioco => { app.hidden = !gioco; casa.hidden = gioco; if (gioco) disegna(casa, ''); };
const qui = () => app.hidden ? casa : app;
T.pausa = null;
T.view = (html, mount) => { if (!T.pausa) mostra(true); disegna(app, html, mount); };
T.casa = (html, mount) => { mostra(false); disegna(casa, html, mount); };

// la pastiglia che scivola fra le scelte di un selettore (consigli-ui.md, primo reel, 4)
T.pill = seg => {
  const b = seg.querySelector('[aria-pressed="true"]');
  if (!b) return;
  seg.style.setProperty('--px', b.offsetLeft + 'px');
  seg.style.setProperty('--py', b.offsetTop + 'px');
  seg.style.setProperty('--pw', b.offsetWidth + 'px');
  seg.style.setProperty('--ph', b.offsetHeight + 'px');
  seg.classList.add('on');
};
// la prima volta senza animazione: la pastiglia nasce già al suo posto
T.pills = el => {
  const all = () => el.querySelectorAll('.seg').forEach(s => { s.classList.add('still'); T.pill(s); void s.offsetWidth; s.classList.remove('still'); });
  all();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(all);
};
window.addEventListener('resize', () => qui().querySelectorAll('.seg').forEach(T.pill));

// la spunta (o la croce) che si disegna sopra a el (terzo reel, 1)
T.mark = (el, ok) => {
  const m = document.createElement('div');
  m.className = 'mark ' + (ok ? 'ok' : 'no');
  m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><path d="' + (ok ? 'M29 52l14 14 29-31' : 'M35 35l30 30M65 35L35 65') + '"/></svg>';
  el.appendChild(m);
  setTimeout(() => m.remove(), 560);
};

// numeri che rotolano: ogni cifra scorre da quella di prima alla nuova (secondo reel, 2)
T.odo = (to, from) => {
  const s = String(to), f = String(from == null ? to : from).padStart(s.length, ' ').slice(-s.length);
  return `<span class="odo" role="img" aria-label="${s}">` + [...s].map((c, i) => /\d/.test(c)
    ? `<span class="od" data-to="${c}" style="--d:${/\d/.test(f[i]) ? f[i] : 0}" aria-hidden="true"><span>${[...'0123456789'].map(x => `<i>${x}</i>`).join('')}</span></span>`
    : `<span aria-hidden="true">${c}</span>`).join('') + '</span>';
};
T.roll = el => {
  const ds = el.querySelectorAll('.od');
  if (ds.length) requestAnimationFrame(() => requestAnimationFrame(() => ds.forEach(d => d.style.setProperty('--d', d.dataset.to))));
};

// tieni premuto per confermare: il bottone si riempie, se lasci prima si svuota (primo reel, 2)
T.hold = (btn, fn, ms = 900) => {
  let t = null;
  btn.classList.add('hold');
  btn.style.setProperty('--hold', ms + 'ms');
  const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', e => {
    if (e.button) return;
    btn.classList.add('holding');
    t = setTimeout(() => { stop(); T.buzz(60); fn(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => btn.addEventListener(k, stop));
  btn.addEventListener('contextmenu', e => e.preventDefault());
  // da tastiera (Invio o spazio) non si può tenere premuto: vale il clic
  btn.addEventListener('click', e => { if (e.detail === 0) fn(); });
};
// toglie una riga: si chiude, poi fn ridisegna la lista (intanto non se ne toccano altre)
T.togli = (el, fn) => { el.parentNode.style.pointerEvents = 'none'; el.classList.add('chiude'); setTimeout(fn, 180); };
// con una stanza aperta, in alto anche la stanza: il QR, chi c'è, uscire (T.rete.foglio)
const STANZA = '<button class="ib" data-act="stanza" aria-label="La stanza"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.6"/><path d="M2.5 20c0-4 2.8-6.4 6.5-6.4s6.5 2.4 6.5 6.4"/><path d="M15.5 4.7a3.6 3.6 0 0 1 0 6.6M18 14.2c2.2.9 3.5 2.9 3.5 5.8"/></svg></button>';
const inStanza = () => { const v = !T.pausa && T.rete.viva(); return v && v.s; };
T.top = (title, rules = true) =>
  `<header class="top"><button class="ib" data-act="back" aria-label="Torna ai giochi">←</button><h2>${T.esc(title)}</h2>` + (inStanza() ? STANZA : '') +
  (inStanza() && !rules ? '' : rules ? `<button class="ib" data-act="rules" aria-label="Regole">?</button>` : `<span class="ib ghost"></span>`) + `</header>`;
T.screen = (title, stage, actions = '', rules = true) =>
  T.top(title, rules) + `<main class="stage wrap">${stage}</main>` + (actions ? `<div class="actions wrap">${actions}</div>` : '');

// tocca un nome, poi un altro: si scambiano di posto (l'utente, 2026-12-21: «decidere le
// squadre come sono formate, o l'ordine di gioco»). I nomi sono T.scambia.nome dentro el: il
// primo toccato resta acceso (aria-pressed) finché si tocca il secondo, o di nuovo lui
T.scambia = (el, fatto) => el.addEventListener('click', e => {
  const b = e.target.closest('[data-sc]'), a = el.querySelector('[data-sc][aria-pressed="true"]');
  if (!b) return;
  T.tone(660, .05); T.buzz(15);
  if (a) a.setAttribute('aria-pressed', 'false');
  if (!a) b.setAttribute('aria-pressed', 'true');
  else if (a !== b) fatto(a.dataset.sc, b.dataset.sc);
});
T.scambia.nome = (k, html, acceso) => `<button class="nome" data-sc="${k}" aria-pressed="${!!acceso}">${html}</button>`;

// controlli riutilizzabili
T.stepper = (id, val, min, max) =>
  `<div class="step"><button data-s="${id}" data-d="-1" aria-label="Meno">−</button><output id="${id}" data-min="${min}" data-max="${max}">${val}</output><button data-s="${id}" data-d="1" aria-label="Più">+</button></div>`;
T.num = id => Number(document.getElementById(id).textContent);
T.seg = (name, opts, val) =>
  `<div class="seg" data-seg="${name}">` + opts.map(([v, l]) => `<button data-v="${T.esc(v)}" aria-pressed="${String(v) === String(val)}">${T.esc(l)}</button>`).join('') + `</div>`;
// «Auto» (0.33.0): la difficoltà si regola su quanti siete. Il gioco dice i valori, g.auto = { vite: [[0, 3], [6, 2]] }
// (da 6 in su 2), e nelle impostazioni la prima scelta è Auto, -1: si decide quando la partita comincia, perché con
// la stanza quanti siete si sa solo lì. Alla rivincita si rifà il conto (cfg.auto: quali ha deciso l'app)
T.perQuanti = (valori, n) => (valori.filter(([da]) => n >= da).pop() || valori[0])[1];
T.auto = (g, cfg, n) => {
  const suoi = Object.keys(g.auto || {}).filter(k => cfg[k] === undefined || cfg[k] < 0 || (cfg.auto || []).includes(k));
  return { ...cfg, ...Object.fromEntries(suoi.map(k => [k, T.perQuanti(g.auto[k], n)])), auto: suoi };
};
T.segAuto = (titolo, name, opts, val) =>
  `<div class="blk"><span>${titolo}<small>Auto: si regola su quanti siete</small></span>${T.seg(name, [[-1, 'Auto'], ...opts], val ?? -1)}</div>`;
T.segv = name => { const b = qui().querySelector(`[data-seg="${name}"] [aria-pressed="true"]`); return b ? b.dataset.v : null; };
T.sw = (id, on) => `<button class="sw" role="switch" id="${id}" aria-checked="${!!on}"><span hidden>${id}</span></button>`;
T.on = id => document.getElementById(id).getAttribute('aria-checked') === 'true';

const tocchi = e => {
  T.awake();
  // chi gioca: un nome in più prende il posto di quello toccato per primo
  const chi = e.target.closest('[data-chi] button');
  if (chi) {
    const d = chi.parentElement, p = T.players(), l = T.get('chi', []), k = l.indexOf(p[chi.dataset.q]);
    if (k < 0) { l.push(p[chi.dataset.q]); if (l.length > +d.dataset.max) l.shift(); } else if (l.length > +d.dataset.min) l.splice(k, 1);
    T.set('chi', l); const o = document.getElementById(d.dataset.chi); o.textContent = l.length; o.dispatchEvent(new Event('change', { bubbles: true }));
    qui().querySelectorAll('[data-coppie]').forEach(x => { x.innerHTML = T.coppie.testo(); });
    d.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', l.includes(p[b.dataset.q])));
  }
  const s = e.target.closest('[data-s]');
  if (s) {
    const o = document.getElementById(s.dataset.s);
    const v = Math.min(+o.dataset.max, Math.max(+o.dataset.min, +o.textContent + +s.dataset.d));
    o.textContent = v; o.dispatchEvent(new Event('change', { bubbles: true })); return;
  }
  const g = e.target.closest('[data-seg] button');
  if (g) { g.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === g)); T.pill(g.parentNode); g.parentNode.dispatchEvent(new Event('change', { bubbles: true })); return; }
  const w = e.target.closest('[role=switch]');
  if (w) { w.setAttribute('aria-checked', w.getAttribute('aria-checked') !== 'true'); return; }
  const a = e.target.closest('[data-act]');
  if (a && a.dataset.act === 'back') T.indietro();
  if (a && a.dataset.act === 'nomi') T.cambiaNomi();
  if (a && a.dataset.act === 'cat') T.catScegli();
  if (a && a.dataset.act === 'stanza') T.rete.foglio();
  if (a && a.dataset.act === 'rules' && T.cur) T.rules(T.cur);
};
app.addEventListener('click', tocchi);
casa.addEventListener('click', tocchi);

// avvisi in alto che si impilano (secondo reel, 6): il più nuovo davanti, i
// vecchi dietro più piccoli; un tocco sulla pila li apre. Con un tasto restano
// finché non lo tocchi (o la ×), senza spariscono da soli. testo può avere <b>:
// quello che scrive l'utente va passato da T.esc.
let pila = null;
const riordina = () => [...pila.children].forEach((a, k) => a.style.setProperty('--k', k));
T.avviso = (testo, tasto, fn, ms = 3500) => {
  if (!pila) {
    pila = document.createElement('div');
    pila.id = 'avvisi'; pila.setAttribute('role', 'status'); pila.setAttribute('aria-live', 'polite');
    document.body.appendChild(pila);
    pila.addEventListener('click', e => { if (!e.target.closest('button')) pila.classList.toggle('aperti'); });
  }
  const a = document.createElement('div');
  a.className = 'avviso';
  a.innerHTML = `<span>${testo}</span>${tasto ? `<button class="fai">${T.esc(tasto)}</button>` : ''}<button class="x" aria-label="Chiudi l'avviso">×</button>`;
  let andato = false;
  const via = () => {
    if (andato) return; andato = true;
    a.classList.add('via');
    setTimeout(() => { a.remove(); riordina(); if (!pila.children.length) pila.classList.remove('aperti'); }, 300);
  };
  if (tasto) a.querySelector('.fai').onclick = () => { via(); if (fn) fn(); };
  a.querySelector('.x').onclick = via;
  pila.prepend(a);
  while (pila.children.length > 3) pila.lastChild.remove();
  riordina();
  if (!tasto) setTimeout(via, ms);
  return via;
};
// una mossa che non si può fare: un suono basso e il perché, dopo il tocco. Prima non si dice niente (l'utente, 2026-12-27: il gioco impedisce, ma non imbocca)
T.vieta = testo => { T.tone(150, .12); T.buzz(30); if (pila) pila.querySelectorAll('.vietato').forEach(a => a.remove()); T.avviso(testo, '', null, 2500); pila.firstChild.classList.add('vietato'); };
// Fermi sulla home, o in attesa nella stanza entrando dal QR (ricaricando si rientra da soli), si aggiorna da sé: alla festa
// chi ha la versione vecchia non deve accorgersene. A metà di qualcosa lo si propone e basta
T.versioneNuova = () => sheet.hidden && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && (document.querySelector('main.home') || location.hash && document.querySelector('#app .codice')) ? location.reload() : T.avviso("<b>C'è una versione nuova</b> di Tavolata", 'Aggiorna', () => location.reload());

// fogli sopra la schermata (regole, impostazioni): ognuno è un passo nella
// cronologia, così il tasto indietro del telefono lo chiude
const sheet = document.getElementById('sheet');
let chiudo = false;
T.sheet = (html, label, mount) => {
  sheet.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${T.esc(label)}">${html}</div>`;
  if (sheet.hidden) history.pushState({ tavolata: 'foglio', sopra: !!(history.state && history.state.tavolata) }, '');
  sheet.hidden = false;
  const d = sheet.firstElementChild;
  if (!d.querySelector('button')) d.insertAdjacentHTML('beforeend', '<button class="btn" data-close>Chiudi</button>');   // da un foglio solo da leggere si esce sempre con un tasto
  if (mount) mount(sheet);
  if (da) d.style.transformOrigin = `${(da.left + da.right) / 2 - d.offsetLeft}px ${(da.top + da.bottom) / 2 - d.offsetTop}px`;
  const c = sheet.querySelector('[data-close]');
  if (c) c.focus({ preventScroll: true });
};
sheet.addEventListener('click', e => { if (chiudo) e.stopImmediatePropagation(); }, true);   // si sta chiudendo: il secondo di due tocchi veloci non vale
T.closeSheet = () => {
  if (sheet.hidden || chiudo) return;
  if (history.state && history.state.tavolata === 'foglio') { chiudo = true; history.back(); }
  else sheet.hidden = true;
};
// da un foglio (impostazioni) a una pagina: il passo del foglio diventa quello
// della pagina, così indietro torna alla home
// se sotto c'era già una pagina, nella cronologia ora ce ne sono due uguali: doppie, e indietro ne salta una (popstate)
let doppie = 0;
T.dalFoglio = fn => {
  sheet.hidden = true;
  if (history.state && history.state.tavolata === 'foglio') { if (history.state.sopra) doppie++; history.replaceState({ tavolata: 'pagina' }, ''); }
  fn();
};
T.rules = g => T.sheet(`<h3>${T.esc(g.name)}</h3>${g.rules}${g.aiuti ? T.rigaAiuti(g.aiuti) : ''}<button class="btn" data-close>Ho capito</button>`, 'Regole', s => { const w = s.querySelector('#o-aiuti'); if (w) w.onclick = () => { T.setOpz('aiuti', !T.opz.aiuti); w.setAttribute('aria-checked', T.opz.aiuti); }; });
T.rigaAiuti = cosa => `<label class="row" for="o-aiuti"><span>Aiutami<small>${cosa}, solo sul tuo telefono</small></span>${T.sw('o-aiuti', T.opz.aiuti)}</label>`;
// la prima volta che si apre un gioco le regole compaiono da sole
T.firstRules = g => { if (!T.get('visto:' + g.id)) { T.set('visto:' + g.id, 1); T.rules(g); } };
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) T.closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') T.closeSheet(); });

// il tasto indietro del telefono e del browser: aprire un gioco (o i
// giocatori) è un passo nella cronologia, quindi indietro torna alla home
// invece di uscire dall'app o dal sito; il ← dell'app fa lo stesso.
// chiuso un foglio, il browser rimetterebbe la pagina dov'era prima: ma intanto può essere un'altra schermata. Nella
// home invece va bene: si torna al gioco che si guardava
T.dentro = () => { if (!(history.state && history.state.tavolata)) history.pushState({ tavolata: 'pagina' }, ''); history.scrollRestoration = 'manual'; };
// T.inCorso: il gioco è a metà partita. Allora indietro non butta via niente: la
// partita resta viva e nascosta (T.pausa) e dalla home si riprende. Lo stesso con
// una stanza aperta, per chi apre e per chi entra (l'utente, 2026-12-21).
// manda un link: il foglio «Condividi» del telefono, se no lo copia; detto(html) dice com'è andata
T.condividi = async (url, testo, detto) => {
  if (navigator.share) {
    try { await navigator.share({ title: 'Tavolata', text: testo, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); detto('<b>Link copiato!</b> Incollalo nella chat degli amici.'); }
  catch (e) { detto(`Il link è <b class="url">${url}</b>`); }
};
T.inCorso = null;
// un telefono solo in pausa: il tempo dei giochi si ferma (in una stanza no, gli altri continuano)
T.fermo = () => !!T.pausa && !T.rete.viva();
const esci = () => {
  const v = T.rete.viva(), g = T.cur;
  if (!T.pausa && ((g && T.inCorso) || v)) T.pausa = { g, nome: g ? () => g.name : v.nome };
  T.cur = null; T.home();
};
T.indietro = () => {
  const dove = history.state && history.state.tavolata;
  if (dove === 'pagina' || dove === 'giocatori') history.back();
  else esci();
};
T.riprendiPausa = () => {
  const p = T.pausa;
  if (!p) return;
  T.pausa = null; T.cur = p.g;
  T.dentro(); mostra(true); window.scrollTo(0, 0); T.pills(app); T.awake();
};
// la partita finisce davvero: solo aprendone un'altra, o se lo scegli
T.chiudi = () => {
  if (via.app) { try { via.app(); } catch (e) {} via.app = null; }
  app.innerHTML = '';
  T.rete.lascia();
  T.pausa = T.cur = T.inCorso = null;
};
// prima di aprire altro con una partita in pausa: continuarla o chiuderla (tasto: cosa fa chiuderla)
T.libero = (tasto, fn) => {
  if (!T.pausa) return fn();
  T.sheet(`<h3>C'è una partita a metà</h3><p><b>${T.esc(T.pausa.nome())}</b>: se la chiudi, si perde.</p>
    <div class="actions" style="padding:0"><button class="btn" id="riprendi">Continua la partita</button><button class="btn alt" id="chiudi">${T.esc(tasto)}</button></div>`, "C'è una partita a metà", s => {
    s.querySelector('#riprendi').onclick = () => T.dalFoglio(T.riprendiPausa);
    s.querySelector('#chiudi').onclick = () => T.dalFoglio(() => { T.rete.abbandona(); T.rete.scorda(); T.chiudi(); fn(); });
    s.querySelector('#riprendi').focus({ preventScroll: true });
  });
};
window.addEventListener('popstate', () => {
  const chiuso = chiudo; chiudo = false;
  const dove = history.state && history.state.tavolata;
  // si chiude un foglio: se resta la pagina sotto (o siamo nella home), basta così
  if (!sheet.hidden) { sheet.hidden = true; if (dove || !T.cur) return; }
  // dai nomi aperti da un gioco: di nuovo al gioco
  if (T.ritorno && dove === 'pagina') { const f = T.ritorno; T.ritorno = null; f(); return; }
  if (dove) { if (doppie && !chiuso) { doppie--; history.back(); } return; }
  esci();
});
// ricaricata a metà partita: si riparte dalla home
if (history.state && history.state.tavolata) history.replaceState(null, '');
// nell'APK (plugin App di Capacitor): indietro segue la cronologia; dalla
// home l'app va in secondo piano, come le altre app
const appNativa = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
if (appNativa) appNativa.addListener('backButton', ({ canGoBack }) => { if (canGoBack) history.back(); else appNativa.minimizeApp(); });

// registra un gioco (in ordine di "festa")
const ORDER = ['impostore', 'propenso', 'ruota', 'bomba', 'nonho', 'obbligo', 'questa', 'psicologo'];
const ord = g => { const i = ORDER.indexOf(g.id); return i < 0 ? 99 : i; };
T.add = g => { T.games.push(g); T.games.sort((a, b) => ord(a) - ord(b)); };
}
