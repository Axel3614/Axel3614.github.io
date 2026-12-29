{
// I giochi «a scena» (2026-12-22): le stesse funzioni per un telefono che passa di mano o per
// tanti, ognuno col suo. Qui non c'è niente da tenere coperto in mano (per le carte: T.rete.partita).
// Un gioco dà:
//   inizia(cfg, nomi, prima) → lo stato (JSON). Dentro: nomi, cfg; tocca: il posto di chi tocca;
//     fine e dura: quando scade il tempo e quanto era (ms); segreto: resta su chi apre; suono: SUONI;
//     primo: la partita non è ancora cominciata (indietro non la mette in pausa);
//     viste: [[mazzo, carta]…] uscite ora, da non ripetere sui telefoni che le vedono; finita
//   mossa(st, j, x, capo) → cambia lo stato per il tocco x (testo, o una lista) del posto j (null: telefono solo; -1: x è
//     'tempo' o 'salta'; capo: è chi ha aperto). Torna true (giro nuovo: i tocchi partiti da prima non valgono più), 'resta'
//     (stesso giro: aspetta anche gli altri) o niente se non vale. x arriva da fuori: va controllato
//     (nomi presi dal motore: r, k, n, adesso, via)
//   scena(st, j, capo) → [in mezzo, in basso, mount]. data-x="tocco" su un tasto lo manda; data-fine:
//     i secondi che restano; data-p: --p da 1 a 0; data-vivo: pezzo che cambia senza rifare la schermata
//   privato(st, j) → quello che vede solo il posto j (le sue carte): la scena lo trova in st.mio (0.27.0)
//   salva(st): se il gioco si salva da solo e propone lui «Continua la partita» (Oca)
//   effetto(el, st, j): dopo ogni stato nuovo, anche quando cambiano solo i pezzi vivi (il segno verde, i punti che girano)
//   aggiungi(st, nome): chi arriva a partita avviata (se manca, aspetta la prossima)
//   gara(st, j, x, ms) → chi altro potrebbe aver toccato prima di j (i posti; vuoto: vale subito). Vedi «chi tocca prima» (0.60.0)
//   chiaveGara(st, j): da quando conta il timer di j, se non è st.k (più tavoli insieme, torneo.js)
//   qui(st, j) → { tocca, fase, suono } di chi guarda, se non è uguale per tutti (più tavoli insieme, torneo.js)
//   righe(c), leggi(), sotto, chiave: le impostazioni; cosa: cosa fanno gli altri dal loro telefono
// Chi apre tiene lo stato: lo manda a tutti (a/g_0…, n cresce) e riceve i tocchi (a/h<posto>_…).
// Regole del database invariate.
const nota = (...l) => l.forEach(([f, d, t = 0, y = 'sine', v = .15]) => t ? setTimeout(() => T.tone(f, d, y, v), t) : T.tone(f, d, y, v));
const SUONI = {
  tic: () => nota([520, .06]),
  si: () => { nota([660, .1], [880, .14, 90]); T.buzz(30); },
  no: () => { nota([170, .4, 0, 'sawtooth', .13]); T.buzz([100, 60, 100]); },
  tempo: () => { nota([300, .5, 0, 'sawtooth', .15]); T.buzz([300, 100, 300]); },
  vince: () => { nota([523, .15], [659, .15, 110], [784, .15, 220], [1046, .15, 330]); T.buzz([40, 40, 80]); },
  boom: () => { T.boom(); T.buzz([500, 100, 500]); }
};
// le frasi nello stato sono testo (da fuori non arriva mai HTML): *così* in evidenza
// quello che uno sta scrivendo (k: per quale domanda): resta anche se la pagina si ricarica
let bozza = T.get('bozza', { k: '', t: [] });
T.bozza = (k, t) => { if (t) T.set('bozza', bozza = { k, t }); return bozza.k === k ? bozza.t : []; };
T.detto = s => T.esc(String(s ?? '')).replace(/\*([^*]+)\*/g, '<b>$1</b>');
const pulito = t => JSON.parse(t, (_, v) => typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/"/g, '”') : v);
const app = document.getElementById('app');
// la scena che si vede: { g, st, j, html, vivi, era }. era: com'era lo stato, perché chi apre cambia sempre lo stesso oggetto
// (fino alla 0.41 si guardava st: sul suo telefono niente suoni, niente pedina che cammina, niente «tocca a te»)
let ora = null;
let spegni = null;   // chi apre o chi entra: ferma gli ascolti della partita
T.scena = { spegni: () => { if (spegni) { spegni(); spegni = null; } ora = null; }, vista: () => ora, scarto: () => scarto };   // vista: la scena che si vede; scarto: per chi conta il tempo da sé (filo.js)
// tocca a chi guarda (col telefono solo sempre)
T.tua = (st, j) => j === null || j === st.tocca;
// il posto dopo j, saltando chi è uscito dalla stanza e chi non passa la prova
T.dopo = (st, j, prova = () => true) => {
  const n = st.nomi.length;
  for (let k = 1; k <= n; k++) { const x = (j + k) % n; if (!(st.via || []).includes(x) && prova(x)) return x; }
  return j;
};
// per confrontare le parole scritte: senza accenti, articoli e maiuscole
T.nuda = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^(il|lo|la|i|gli|le|un|uno|una) |^(l|un)['’]/, '').replace(/[^a-z0-9]/g, '');
T.elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
// chi non ha ancora risposto (chi: i posti), o cosa se ci sono tutti
T.contano = (st, chi, cosa) => `<p class="nota" data-vivo>${chi.length ? `Manca${chi.length > 1 ? 'no' : ''} ${chi.length > 4 ? `<b>${chi.length}</b> persone` : `<b>${T.elenco(chi.map(k => T.esc(st.nomi[k])))}</b>`}` : cosa}</p>`;
T.toccaRiga = st => `<p class="tocca">Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}</p>`;
// i tasti della fine: ricomincia chi apre, gli altri aspettano
T.fineTasti = capo => capo ? '<button class="btn big" id="again" data-x="ancora">Nuova partita</button><button class="btn alt" id="set" data-x="set">Impostazioni</button>' : '<p class="tocca">Aspettate la prossima</p>';
T.punteggi = (st, v = st.punti, y = -1) => `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${k === y ? 'y' : ''}">${T.esc(x)} <b class="num">${v[k]}</b></li>`).join('')}</ul>`;

// i pezzi data-vivo tolti dal resto: se cambiano solo quelli, la schermata (e quello che uno scrive) resta
const spoglia = h => {
  const t = document.createElement('template');
  t.innerHTML = h;
  const vivi = [...t.content.querySelectorAll('[data-vivo]')].map(x => { const v = x.innerHTML; x.innerHTML = ''; return v; });
  return [t.innerHTML, vivi];
};
// scarto: di quanto l'orologio di qui è avanti su quello di chi apre (si conta solo se è tanto)
let scarto = 0;
// i punti cambiati rotolano dal numero di prima, in ogni gioco (secondo reel, 2); poi tornano testo semplice
let visti = { r: 0, v: [] };
const rotola = st => {
  const l = [...app.querySelectorAll('.res b.num')], v = l.map(b => b.textContent), prima = visti;
  if (v.length !== st.nomi.length || v.some(x => !/^\d+$/.test(x))) return;
  visti = { r: st.r, v };
  if (prima.r === st.r) l.forEach((b, k) => { if (prima.v[k] !== undefined && prima.v[k] !== v[k]) { b.innerHTML = T.odo(v[k], prima.v[k]); T.roll(b); setTimeout(() => { b.textContent = v[k]; }, 950); } });
};
// ---- chi tocca prima (0.60.0; l'utente, 2026-12-25: «non viene premiato quello che ha la connessione più veloce»). Ogni telefono ha il
// suo timer: parte quando la situazione nuova (chiaveGara) appare LÌ, e il tocco porta con sé i suoi millesimi. Se qualcun altro poteva
// toccare prima (g.gara), chi apre non decide subito: chiede (st.gara: il tempo da battere, chi manca, che gara è). Ogni telefono risponde
// da solo 'niente' appena ci ha messo di più; poi i tocchi si fanno in ordine di tempo
const ASPETTA = 1500;   // un telefono che dorme non ferma il gioco: poi non lo si aspetta più, finché non si rifà vivo
const chiaveGara = (g, st, j) => g.chiaveGara ? g.chiaveGara(st, j) : st.k;
let visto = { q: null, t: 0 }, giu = 0;
document.addEventListener('pointerdown', () => { giu = performance.now(); }, true);   // conta quando il dito tocca, non quando si alza
const vedi = (g, st, j) => { const q = `${st.r}|${chiaveGara(g, st, j)}`; if (visto.q !== q) visto = { q, t: performance.now() }; };
const passati = () => { const t = performance.now(); return Math.round((giu > visto.t && t - giu < 800 ? giu : t) - visto.t); };
let risposta = null;
const rispondi = (st, j, di) => {
  clearTimeout(risposta);
  if (st.gara && st.gara[1].includes(j)) risposta = setTimeout(di, Math.max(0, st.gara[0] - (performance.now() - visto.t)) + 1);
};
// quanto ci hanno messo, se hanno toccato in due o più: si vede che ha vinto davvero il più veloce
let corsa = null;
const tempi = st => {
  if (!Array.isArray(st.corsa) || corsa === st.corsa[0]) return;
  corsa = st.corsa[0]; T.avviso(`⏱️ ${st.corsa.slice(1).map(([k, ms], i) => `${i ? '' : '<b>'}${T.esc(st.nomi[k])} ${(ms / 1000).toFixed(2).replace('.', ',')}${i ? '' : '</b>'}`).join(' · ')}`);
};
// chi ha due carte e non dice «Ultima!»: lo si può beccare finché il prossimo non gioca (Ultima!, Ultime due!, Quasi zero)
T.scena.zitti = (st, j, x, ms, amico) => st.zitto === null || ms < 1400 ? [] : st.nomi.flatMap((_, k) => k !== j && (x !== 'beccato' || k === st.zitto || k === amico) ? [k] : []);
// «Ultima!» e «Non l'ha detto!»: i due tasti ci sono sempre, uguali per tutti, e nessuno ti avvisa (l'utente, 2026-12-26: «c'è il bottone
// rosso che ti dice di premere, è impossibile che la gente se lo scordi»). A vuoto si paga, tranne quando si è solo arrivati un attimo dopo (st.ut)
T.scena.voci = (j, copri, testo = 'Ultima!') => `<div class="voci">${j === null && copri ? '' : `<button class="btn alt" id="ult" data-x="ultima">${testo}</button>`}${j === null && !copri ? '' : `<button class="btn alt" id="bec" data-x="beccato">${copri ? `Non ha detto «${testo}»` : 'Non l\'ha detto!'}</button>`}</div>`;
T.scena.scade = (st, k) => { if (st.zitto !== null && st.zitto !== k) { st.zitto = null; st.ut = Date.now(); } };   // il prossimo ha giocato: non lo si becca più
T.scena.aVuoto = (st, fasi) => fasi.includes(st.fase) && Date.now() - (st.ut || 0) > 3000;
// i tasti spenti da un tocco: tornano accesi quando la mossa è passata senza cambiare lo schermo, o non è valsa (se no la partita resta ferma lì)
const riaccendi = () => app.querySelectorAll('[data-fermo]').forEach(b => { b.disabled = false; b.removeAttribute('data-fermo'); });
const disegna = (g, st, j, capo, manda, sopra) => {
  const nuovo = !ora || ora.g !== g || ora.era.r !== st.r || ora.era.n !== st.n, prima = ora, qui = g.qui ? g.qui(st, j) : st;
  // le carte coperte: a chi entra arrivano da sole in st.mio, chi apre le prende dal suo stato
  const [s, a = '', mount] = g.scena(g.privato && st.mio === undefined ? { ...st, mio: g.privato(st, j) } : st, j, capo), [html, vivi] = spoglia(`${s}<hr>${a}`);
  if (nuovo && qui.suono && SUONI[qui.suono]) SUONI[qui.suono]();
  if (nuovo && j !== null && !st.finita && qui.tocca === j && !(prima && prima.era.r === st.r && prima.era.tocca === j)) { T.buzz([60, 40, 60]); T.tone(660, .1); }
  ora = { g, st, j, html, vivi, era: { r: st.r, n: st.n, fase: qui.fase, tocca: qui.tocca } };
  vedi(g, st, j); tempi(st);
  if (prima && prima.html === html && prima.j === j && app.querySelector('#scena')) {
    app.querySelectorAll('[data-vivo]').forEach((x, k) => { if (prima.vivi[k] !== vivi[k]) x.innerHTML = vivi[k]; });
    riaccendi();
    if (nuovo && g.effetto) g.effetto(app, st, j);
    return;
  }
  // la stessa schermata che si aggiorna (un amico ha risposto): resta dove uno era sceso, se no torna su da sola
  const y = prima && prima.g === g && prima.era.r === st.r && prima.era.fase === qui.fase && prima.era.tocca === qui.tocca ? scrollY : 0;
  T.view(T.screen(g.name, s, a + '<i hidden id="scena"></i>'), el => {
    if (y) scrollTo(0, y);
    const tocca = (x, zitto) => { if (!zitto) T.buzz(15); manda(x); };   // zitto: la torre, dove la vibrazione conta come mano che trema
    const clic = e => { const b = e.target.closest('[data-x]'), n = e.target.closest('[data-no]'); if (e.preso) return; if (b && !b.disabled) { e.preso = true; tocca(b.dataset.x); } else if (n) { e.preso = true; T.vieta(n.dataset.no); } };   // preso: una riga di tasti dentro .actions sente il tocco due volte. data-no: perché quella mossa non va
    el.querySelectorAll('.stage,.actions').forEach(x => x.addEventListener('click', clic));
    const smonta = mount && mount(el, tocca, nuovo), togli = sopra && sopra(el);
    if (nuovo && g.effetto) g.effetto(el, st, j);
    let ultimo = Date.now(), detto = -1;
    // il tempo: scorre su tutti, ma quando è finito lo dice solo chi fa girare la partita
    const tempo = () => {
      const st = ora && ora.st, t = Date.now(), dentro = st && (st.fine || st.segreto && st.segreto.fine);
      // un telefono solo, in pausa o addormentato: il tempo si ferma con lui
      if (dentro && j === null && (T.pausa || t - ultimo > 1500)) { if (st.fine) st.fine += t - ultimo; else st.segreto.fine += t - ultimo; }
      ultimo = t;
      if (!dentro) return;
      const ms = (st.fine || st.segreto.fine) + scarto - t, sec = Math.max(0, Math.ceil(ms / 1000));
      if (st.fine) {
        el.querySelectorAll('[data-fine]').forEach(x => { const s = x.dataset.fine === 'm' && sec > 99 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : String(sec); if (x.textContent !== s) x.textContent = s; x.classList.toggle('poco', sec <= 5); });
        el.querySelectorAll('[data-p]').forEach(x => x.style.setProperty('--p', Math.max(0, Math.min(1, ms / st.dura))));
        if (sec !== detto && sec > 0 && sec <= 5 && st.dura >= 5000 && (T.tua(st, j) || st.tocca === undefined)) T.tone(900, .05, 'square', .1);
        detto = sec;
      }
      if (capo && ms <= (j === null ? 0 : -300)) manda('tempo', -1);   // un tocco partito all'ultimo ha il tempo di arrivare
    };
    tempo();
    const id = setInterval(tempo, 100);
    return () => { clearInterval(id); if (smonta) smonta(); if (togli) togli(); };
  });
  if (nuovo) rotola(st);
};

// ---- un telefono solo. Lo stato resta salvato: chiusa la pagina, dalla home si riprende (T.rete.torna)
T.scena.solo = (g, st) => {
  T.scena.spegni();
  scarto = 0;
  st.r = st.r || Date.now(); st.k = st.k || 0;
  const mostra = () => {
    st.n = (st.n || 0) + 1;
    T.inCorso = !st.finita && st.primo !== true && !g.salva;   // primo true: ancora niente da perdere (un numero è un'altra cosa: chi ha cominciato la mano); salva: la riprende il gioco
    if (g.salva) g.salva(st);
    else if (!T.inCorso) T.rete.scorda();
    else T.set('tel-partita', { g: g.id, t: Date.now(), solo: 1, d: { st } });
    disegna(g, st, null, true, manda);
  };
  const manda = (x, j = null) => {
    if (x === 'ancora') { st = { ...g.inizia(st.cfg, st.nomi, st), r: Date.now(), k: 0 }; return mostra(); }
    if (x === 'set') return g.start();
    st.suono = st.viste = null;
    const c = g.mossa(st, j, x, true);
    if (c) { if (c !== 'resta') st.k++; mostra(); } else riaccendi();
  };
  mostra();
};

// ---- chi apre la stanza
const palco = (g, st, ids, stanza) => {
  T.scena.spegni();
  scarto = 0;
  const mio = ids.indexOf(T.get('io')), viste = {}, mandati = {};   // mandati: le ultime carte coperte arrivate a ogni posto
  let vivo = true, invio = false, sporco = false, avvisato = false, gara = null, muti = [];
  st.r = st.r || Date.now(); st.k = st.k || 0; delete st.gara;
  // uno alla volta e sempre l'ultimo: due invii insieme possono arrivare in disordine
  const spedisci = async () => {
    if (invio) { sporco = true; return; }
    invio = true;
    do {
      sporco = false;
      const { segreto, ...pub } = st, n = st.n;
      // prima le carte coperte cambiate, ognuna al suo posto; mn dice a ognuno qual è l'ultima
      const nuove = g.privato ? ids.flatMap((_, k) => { const t = JSON.stringify(g.privato(st, k) ?? null); return k === mio || mandati[k] && mandati[k].t === t ? [] : [[k, { t, n: Date.now() }]]; }) : [];
      try {
        await Promise.all(nuove.map(([k, x]) => T.rete.pezzo(stanza, 'm' + k, x.n, x.t).then(() => { mandati[k] = x; })));
        if (g.privato) pub.mn = ids.map((_, k) => mandati[k] ? mandati[k].n : 0);
        await T.rete.pezzo(stanza, 'g', n, JSON.stringify(pub)); avvisato = false;
      }
      catch (e) {
        if (!avvisato && vivo) T.avviso('Niente internet: riprovo da solo');
        avvisato = sporco = true;
        await new Promise(ok => setTimeout(ok, 2500));
      }
    } while (sporco && vivo);
    invio = false;
  };
  const chiManca = () => st.tocca !== undefined && !st.finita ? [st.tocca] : g.mancano ? g.mancano(st) : [];
  // chi tocca non risponde (o è uscito): chi apre lo salta
  const salta = el => {
    if (st.fine || st.segreto && st.segreto.fine) return;   // c'è il tempo: va avanti da solo
    if (el.querySelector('.actions [data-x]:not(.alt):not(:disabled)')) return;   // può andare avanti anche chi apre
    const m = chiManca().filter(j => j !== mio);
    if (!m.length || m.length < chiManca().length) return;
    return T.rete.salta(el, ids[m[0]], st.tocca !== undefined ? `Salta ${st.nomi[st.tocca]}` : 'Avanti lo stesso', () => gara || fai(-1, 'salta'));
  };
  const mostra = () => {
    st.n = (st.n || 0) + 1; st.adesso = Date.now();
    if (st.finita) T.rete.scorda(); else T.rete.ricorda(g, { st, ids, stanza });
    spedisci();
    disegna(g, st, mio, true, manda, salta); rispondi(st, mio, () => prova(mio, 'niente', 0));
  };
  const fai = (j, x) => {
    st.via = ids.flatMap((id, k) => T.rete.via(id) ? [k] : []);
    const prima = [st.suono, st.viste]; st.suono = st.viste = null;
    const c = g.mossa(st, j, x, j === mio);
    if (!c && j === mio) [st.suono, st.viste] = prima;   // non è successo niente: resta uguale agli altri telefoni
    if (c && c !== 'resta') st.k++;
    if (c || j !== mio) mostra(); else riaccendi();   // un tocco che non vale: chi l'ha fatto rivede com'è
    return c;
  };
  // un tocco vero, coi suoi millesimi (vedi «chi tocca prima»)
  const decidi = () => {
    if (!gara || !vivo) return;
    clearTimeout(gara.t); muti.push(...gara.manca);
    const { l } = gara; gara = null; delete st.gara; l.sort((a, b) => a.ms - b.ms);
    if (l.length > 1) st.corsa = [st.n, ...l.map(c => [c.j, Math.min(c.ms, 99e3)])];
    // il primo che vale cambia il giro: gli altri sono arrivati dopo
    if (!l.map(c => chiaveGara(g, st, c.j) === c.q && (fai(c.j, c.x) || c.j !== mio)).some(Boolean)) mostra();
  };
  const prova = (j, x, ms) => {
    const q = chiaveGara(g, st, j), c = { j, x, ms, q };
    muti = muti.filter(k => k !== j);
    if (gara) {
      if (!gara.chi.includes(j)) return q === gara.q ? undefined : fai(j, x);   // un altro tavolo va avanti
      if (!gara.manca.includes(j)) return;
      gara.manca = gara.manca.filter(k => k !== j);
      if (x !== 'niente') { gara.l.push(c); if (ms < st.gara[0]) { st.gara = [ms, gara.manca]; if (gara.manca.length) mostra(); } }
      return gara.manca.length ? undefined : decidi();
    }
    if (x === 'niente') return;
    delete st.corsa;
    const altri = g.gara ? g.gara(st, j, x, ms).filter(k => k !== j && !muti.includes(k) && !T.rete.via(ids[k])) : [];
    if (!altri.length) return fai(j, x);
    gara = { q, l: [c], chi: [j, ...altri], manca: altri, t: setTimeout(decidi, ASPETTA) };
    st.suono = st.viste = null; st.gara = [ms, altri]; mostra();
  };
  const manda = (x, j = mio) => {
    // le stesse persone: si ricomincia qui (e il gioco può tenere le squadre); se no si rifà la fila
    if (x === 'ancora') return ids.some(id => T.rete.via(id)) || T.rete.arrivi(ids, g.max).length ? T.rete.ancora() : palco(g, g.inizia(st.cfg, st.nomi, st), ids, stanza);
    if (x === 'set') return g.start();
    if (j === -1) return !gara && (st.fine || st.segreto && st.segreto.fine) ? fai(j, x) : undefined;
    prova(j, x, passati());
  };
  const invita = (id, j) => T.rete.tavolo(g, [id], () => ({ r: st.r, j }));
  const arriva = (id, nome) => {
    let j = ids.indexOf(id);
    if (j < 0) {
      if (st.finita || !g.aggiungi || ids.length >= (g.tetto ? g.tetto(st) : g.max)) return false;
      g.aggiungi(st, nome); ids.push(id); j = ids.length - 1;
    }
    invita(id, j); mostra();
    return true;
  };
  T.rete.tavolo(g, ids, j => ({ r: st.r, j }));
  const stop = T.rete.pezzi(stanza, 'h', v => ids.forEach((_, j) => {
    const z = v[`h${j}_0`];
    if (!z || j === mio || !(z.n > (viste[j] || 0))) return;
    const t = T.rete.intero(v, `h${j}_`, z.n);
    if (t === null) return;
    viste[j] = z.n;
    let m = null;
    try { m = pulito(t); } catch (e) {}
    if (!Array.isArray(m) || m[0] !== st.r || !['string', 'object'].includes(typeof m[2]) || !m[2] || /^(salta|tempo)$/.test(m[2])) return;   // quelle due le dice solo chi apre
    if (m[1] === st.k || g.sempre && g.sempre.test(m[2])) prova(j, m[2], Number.isFinite(m[3]) ? Math.max(0, m[3]) : 1e9); else mostra();   // un tocco vecchio: gli si rimanda com'è
  }));
  spegni = () => { vivo = false; stop(); g.arriva = null; clearTimeout(risposta); if (gara) clearTimeout(gara.t); };
  g.arriva = arriva;
  mostra();
  T.rete.arrivi(ids, g.max).forEach(([id, nome]) => arriva(id, nome));   // chi è entrato mentre si ricaricava la pagina
};

// ---- chi entra: disegna quello che arriva e manda i suoi tocchi
const platea = (g, d, stanza) => {
  T.scena.spegni();
  let st = null, minimo = Infinity, attesa = null, volo = false;   // volo: un mio tocco è partito e non so ancora com'è andata
  const j = +d.j;
  const manda = (x, chi) => {
    if (chi === -1) return;
    // finché chi apre non risponde i tasti stanno fermi; se dorme, si riaccendono e si dice perché
    app.querySelectorAll('[data-x]:not(:disabled)').forEach(b => { b.disabled = true; b.dataset.fermo = 1; });
    const sveglia = perche => { riaccendi(); if (perche) T.avviso(perche); };
    clearTimeout(attesa);
    attesa = setTimeout(() => sveglia(app.querySelector('[data-fermo]') && 'Aspetto il telefono di chi ha aperto la stanza'), 6000);
    volo = true; clearTimeout(risposta);
    T.rete.pezzo(stanza, 'h' + j, Date.now(), JSON.stringify([d.r, st.k, x, passati()])).catch(() => { volo = false; sveglia('Niente internet: riprova'); });
  };
  const niente = () => { T.rete.pezzo(stanza, 'h' + j, Date.now(), JSON.stringify([d.r, st.k, 'niente', 0])).catch(() => {}); };
  T.view(T.screen(g.name, '<div class="who"><p class="lead">Si comincia…</p></div>'));
  let vg = {}, vm = {};
  const arriva = () => {
    const t = vg.g_0 && T.rete.intero(vg, 'g_', vg.g_0.n);
    let x = null;
    try { x = t && pulito(t); } catch (e) {}
    if (!x || x.r !== d.r || !Array.isArray(x.nomi) || st && !(x.n > st.n)) return;
    if (g.privato) {
      const m = Array.isArray(x.mn) && T.rete.intero(vm, `m${j}_`, x.mn[j]);
      if (!m) return;   // le sue carte non sono ancora arrivate: ci pensa l'altro ascolto
      try { x.mio = pulito(m); } catch (e) { return; }
    }
    const stesso = st && chiaveGara(g, x, j) === chiaveGara(g, st, j), fermi = stesso && x.gara;   // si aspetta chi è stato più veloce: la schermata è quella di prima
    st = x;
    if (!x.gara || !stesso) volo = false;
    if (fermi) return volo || rispondi(st, j, niente);
    // i telefoni hanno l'ora giusta quasi sempre: lo scarto conta solo oltre 5 secondi
    minimo = Math.min(minimo, Date.now() - x.adesso);
    scarto = Math.abs(minimo) < 5000 ? 0 : minimo;
    clearTimeout(attesa);
    if (Array.isArray(x.viste)) x.viste.forEach(w => Array.isArray(w) && T.segna(String(w[0]), w[1]));
    disegna(g, st, j, false, manda); if (!volo) rispondi(st, j, niente);
  };
  const stop = T.rete.pezzi(stanza, 'g', v => { vg = v; arriva(); }), stopM = g.privato && T.rete.pezzi(stanza, `m${j}_`, v => { vm = v; arriva(); });
  spegni = () => { clearTimeout(attesa); clearTimeout(risposta); stop(); if (stopM) stopM(); };
};

// le squadre (st.m: i posti di ognuna): a caso, poi chi apre tocca due nomi e si scambiano (l'utente, 2026-12-21)
T.scena.squadre = {
  mischia(st, n) { st.m = Array.from({ length: n }, () => []); T.shuffle(st.nomi.map((_, i) => i)).forEach((i, k) => st.m[k % n].push(i)); },
  // chi arriva dopo va dove sono di meno
  entra(st) { const l = st.m.map(x => x.length); st.m[l.indexOf(Math.min(...l))].push(st.nomi.length - 1); },
  sua: (st, j) => st.m.findIndex(l => l.includes(j)),
  mossa(st, x) {
    if (x === 'mischia') { this.mischia(st, st.m.length); st.fermo = false; return true; }
    const [, a, b] = /^scambia (\d+) (\d+)$/.exec(x) || [], da = this.sua(st, +a), al = this.sua(st, +b);
    if (da < 0 || al < 0) return;
    const ka = st.m[da].indexOf(+a), kb = st.m[al].indexOf(+b);
    st.m[da][ka] = +b; st.m[al][kb] = +a; st.fermo = true;   // fermo: dopo uno scambio niente entrata
    return true;
  },
  // sq: [{ nome, c }]; via: il tasto per cominciare
  scena: (st, sq, capo, via, nota = '') => [`<p class="fase giorno">Le squadre</p><div class="teams${st.fermo ? ' fermo' : ''}">${st.m.map((l, q) => `<div class="team" style="--c:var(--${sq[q].c});--i:${q}"><h3>${sq[q].nome}</h3><ul>${l.map((x, k) => `<li style="--j:${k}">${capo ? T.scambia.nome(x, T.esc(st.nomi[x])) : T.esc(st.nomi[x])}</li>`).join('')}</ul></div>`).join('')}</div>${nota}${capo ? '<p class="nota">Tocca due nomi per scambiarli</p>' : ''}`,
    capo ? `<button class="btn big" id="via" data-x="via">${via}</button><button class="btn alt" id="mix" data-x="mischia">Rimescola</button>` : '<p class="tocca">Il via lo dà chi ha aperto la stanza</p>',
    (el, tocca) => { if (capo) T.scambia(el.querySelector('.teams'), (a, b) => tocca(`scambia ${a} ${b}`)); }]
};

// per i giochi che partono senza impostazioni: l'interruttore nella prima schermata; acceso, al posto
// dei tasti c'è «Apri la stanza»
T.scena.primo = (st, j, testo) => st.primo && j === null ? T.nomiRiga(2) + T.rete.riga(false, '', testo) : '';
T.scena.tasti = (st, j, html) => st.primo && j === null ? `<div class="senza-tel gruppo">${html}</div><button class="btn big con-tel" id="apri" hidden>Apri la stanza</button>` : html;
T.scena.monta = (g, cfg = {}) => el => { const b = el.querySelector('#apri'); if (b) { T.rete.tasto(el, '#apri', 'Apri la stanza'); b.onclick = () => T.scena.apri(g, cfg); } };

// ---- un gioco fatto così: le impostazioni, la stanza, la ripresa
T.scena.apri = (g, cfg) => T.rete.apri(g, g.minTel || g.min, (nomi, ids, io, stanza) => palco(g, g.inizia(cfg, nomi), ids, stanza));
T.scena.gioco = g => {
  if (g.auto) { const { inizia } = g; g.inizia = (cfg, nomi, prima) => inizia(T.auto(g, cfg, nomi.length), nomi, prima); }
  g.telefoni = g.entra = true;
  g.tavolo = (d, stanza) => platea(g, d, stanza);
  g.riprendi = d => d.ids ? palco(g, d.st, d.ids, d.stanza) : T.scena.solo(g, d.st);
  g.via = (d, nomi, ids, io, stanza) => palco(g, g.inizia(d.st.cfg, nomi), ids, stanza);
  g.start = g.start || (() => T.scena.impostazioni(g));
  T.add(g);
};
// le regole in più dietro a un tasto solo (espansioni, mazzi), spente di partenza. l: [[chiave, nome, cosa fa]…]
// m, tutto facoltativo: pronti [[disegno, nome, com'è, [cosa accende], mazzo]] (le partite già fatte, si tocca e via), liv {k: 1 facile, 2 medio, 3 da
// esperti; 0 = solo nelle pronte}, img(k) il disegno, segno(x) quello delle partite pronte, e mazzo { base, ora(), metti(k), voci: [[k, nome, com'è]], nome: come si chiama la prima
// linguetta, nascondi(mazzo, k): le regole che con quel mazzo non vanno }, e contro { k: [altre] }: quelle che si escludono (se ne accendi una, l'altra si
// spegne e si dice). Solo se è impossibile farle stare insieme: ogni espansione deve andare da sola e con tutte le altre (l'utente, 2026-12-27)
// Una cosa alla volta (l'utente, 2026-12-24: «un wall of text con 8740 spunte… troppo confusionario»): prima le partite pronte; «Scelgo io» apre delle
// caselle con disegno, nome e nome vero (T.vero); liv può essere anche un titolo, messo in gruppi: le caselle di altri giochi, chiuse sotto a un tasto solo (altri: cosa c'è scritto).
// Cosa fa si legge in un posto solo, in basso, quando se ne tocca una. titoli: gli altri valori di liv, coi loro titoli al posto di «Facili»…; nota: una riga sopra le
// caselle; mazzo.altro: come si chiama la seconda linguetta; mazzo.solo: il nome vero di una partita pronta è quello del suo mazzo (la città sommersa)
const LIVELLI = ['', 'Facili', 'Un po\' di più', 'Per esperti'];
T.extra = (id, l, titolo, senza, m = {}) => {
  const ora = () => T.get(id, {}), accese = () => l.filter(([k]) => ora()[k]).map(x => x[0]), mz = m.mazzo, base = mz && mz.base, gioco = id.replace(/-esp$/, ''), voglio = m.pronti && (mz || l.length > 1);   // una cosa sola è già tra le pronte
  const uguale = ([, , , su, c = base]) => su.length === accese().length && su.every(k => ora()[k]) && (!mz || mz.ora() === c), pronta = () => (m.pronti || []).find(uguale);
  const tra = v => v ? `(${v})` : '', vero = k => tra(T.vero(gioco, k));
  // di una partita pronta: le espansioni vere che accende; il classico è il gioco vero
  const veri = ([, , , su, c = base]) => { const x = [...new Set([c, ...(mz && mz.solo ? [] : su)].map(k => k && T.vero(gioco, k)).filter(Boolean))]; return tra(su.length > 1 && su.every(k => k.startsWith('con_')) ? `${su.length + 1} giochi insieme` : x.length > 2 ? `${su.length} espansioni` : x.join(' + ') || (su.length || c !== base ? '' : T.vero(gioco))); };
  const testo = () => { const p = pronta(); return p ? `${p[1]} ${veri(p)}` : [mz && mz.ora() !== base && (mz.voci.find(x => x[0] === mz.ora()) || [])[1], ...l.filter(([k]) => ora()[k] && !(mz && mz.ora() === k)).map(x => x[1])].filter(Boolean).join(', ') || senza; };
  const voce = ([k, n], uno) => `<button class="mn-v" ${uno ? `role="radio" data-m="${k}"` : `role="switch" id="e-${k}"`}>${m.img ? `<span class="mn-i">${m.img(k, uno)}</span>` : ''}<b>${n}</b><small>${vero(k)}</small></button>`;
  const sotto = (v, uno, liv) => liv.map(q => { const x = m.liv && !(uno && m.titoli) ? v.filter(([k]) => m.liv[k] === q) : v; return x.length ? `${q ? `<p class="mn-l">${LIVELLI[q] || q}</p>` : ''}<div class="mn-g">${x.map(y => voce(y, uno)).join('')}</div>` : ''; }).join(''), caselle = (v, uno) => (m.nota && !uno ? `<p>${m.nota}</p>` : '') + sotto(v, uno, m.titoli ? uno ? [0] : m.titoli : m.liv ? [1, 2, 3] : [0]) + (m.gruppi && !uno ? `<details class="mn-altri"${v.some(([k]) => ora()[k] && m.gruppi.includes(m.liv[k])) ? ' open' : ''}><summary>${m.altri}</summary>${sotto(v, uno, m.gruppi)}</details>` : '');
  const foglio = () => T.sheet(`<h3>${titolo}</h3>${m.pronti ? `<div class="mn-pronti">${m.pronti.map((p, i) => `<button data-p="${i}"><i>${(m.segno || T.segno)(p[0])}</i><span><b>${p[1]}</b><small>${veri(p)}</small>${p[2]}</span></button>`).join('')}</div>` : ''}${voglio ? `<details class="mn-voi"${pronta() ? '' : ' open'}><summary>Scelgo io</summary>` : ''}
    ${m.pronti && !voglio ? '' : mz ? `<div class="mn-tab"><button data-t="0" aria-pressed="true">${mz.nome || 'Il mazzo'}</button><button data-t="1" aria-pressed="false">${mz.altro || 'Regole in più'}</button></div><div class="mn-pag">${caselle(mz.voci, true)}</div><div class="mn-pag" hidden>${caselle(l)}</div>` : caselle(l)}${voglio ? '</details>' : ''}
    <div class="mn-fondo"><p id="mn-dice" role="status" hidden></p><button class="btn" data-close>Fatto</button></div>`, titolo, s => {
    const dice = s.querySelector('#mn-dice'), voi = s.querySelector('.mn-voi');
    const segna = () => {
      const p = pronta(); s.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', m.pronti[b.dataset.p] === p));
      s.querySelectorAll('.mn-v').forEach(b => { b.setAttribute('aria-checked', b.dataset.m ? mz.ora() === b.dataset.m : !!ora()[b.id.slice(2)]); b.hidden = !!mz && !b.dataset.m && (mz.ora() === b.id.slice(2) || !!mz.nascondi && mz.nascondi(mz.ora(), b.id.slice(2))); });   // è già il mazzo
      app.querySelector('#esp-t').textContent = testo();
    };
    if (voi) voi.ontoggle = () => { dice.hidden = true; s.firstElementChild.scrollTop = 0; };
    s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); s.querySelectorAll('.mn-pag').forEach((x, i) => { x.hidden = i !== +b.dataset.t; }); dice.hidden = true; s.firstElementChild.scrollTop = 0; });
    s.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [, , , su, c] = m.pronti[b.dataset.p]; T.set(id, Object.fromEntries(su.map(k => [k, true]))); if (mz) mz.metti(c || base); T.tone(660, .06); segna(); T.closeSheet(); });
    s.querySelectorAll('.mn-v').forEach(b => b.onclick = () => {
      const k = b.dataset.m || b.id.slice(2), su = b.getAttribute('aria-checked') !== 'true', [, n, d] = (b.dataset.m ? mz.voci : l).find(x => x[0] === k);
      if (b.dataset.m) mz.metti(k); const o = { ...ora() }; if (!b.dataset.m) o[k] = su;
      const C = m.contro || {}, via = su && !b.dataset.m ? l.filter(([x]) => o[x] && ((C[k] || []).includes(x) || (C[x] || []).includes(k))) : []; via.forEach(([x]) => delete o[x]);
      l.forEach(([x]) => { if (m.liv && !m.liv[x]) delete o[x]; }); T.set(id, o);   // quelle solo «pronte» (A sorpresa) si spengono appena scegli tu
      dice.innerHTML = `<b>${n}</b> ${d}.${via.length ? ` Al posto di <b>${T.elenco(via.map(x => x[1]))}</b>: insieme non si può.` : ''}`; dice.hidden = false; T.tone(su ? 660 : 440, .06); segna(); 
      const giu = b.getBoundingClientRect().bottom + 10 - dice.parentNode.getBoundingClientRect().top; if (giu > 0) s.firstElementChild.scrollTop += giu;   // la riga che spiega non copre la casella toccata
    });
    segna();
  });
  return {
    riga: () => `<div class="row nomi"><span>${titolo}<small id="esp-t">${testo()}</small></span><button class="btn alt" id="esp">Scegli</button></div>`,
    leggi: () => Object.fromEntries(l.map(([k]) => [k, !!ora()[k]])),
    attacca: () => { app.querySelector('#esp').onclick = foglio; }
  };
};
// le espansioni di un gioco, da accendere nelle impostazioni (spente: è quello della scatola)
T.scena.espansioni = (g, l, m = {}, titolo = m.pronti ? 'Come si gioca?' : 'Espansioni', senza = 'Nessuna: il gioco classico') => {
  const x = T.extra(g.id + '-esp', l, titolo, senza, m);
  g.esp = l.length; g.pezzi = { l: l.map(x => x[0]), contro: m.contro, ...(m.mazzo && { mazzi: m.mazzo.voci.map(x => x[0]), base: m.mazzo.base, metti: m.mazzo.metti, no: m.mazzo.nascondi }) };   // pezzi: per prova-espansioni
  g.start = () => { T.scena.impostazioni(g); x.attacca(); };
  return x;
};
T.scena.impostazioni = g => {
  T.inCorso = null;
  const chiave = g.chiave || g.id, c = T.get(chiave, {}), max = Math.min(g.max, 30);
  // soloTel: con un telefono solo non si può fare (Il guastafeste): si apre subito la stanza
  if (g.soloTel) return T.view(T.screen(g.name, `<div class="set"><p class="lead">Serve <b>un telefono a testa</b>, con Tavolata aperta e lo schermo acceso.</p>${g.righe(c)}</div>`, '<button class="btn big" id="go">Apri la stanza</button>'), el => {
    el.querySelector('#go').onclick = () => { const cfg = g.leggi(); T.set(chiave, { ...cfg, tel: true }); T.scena.apri(g, cfg); };
  });
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(g.min)}${T.rete.riga(c.tel, g.cosa)}
    ${T.quanti('n', Math.max(g.min, Math.min(max, c.n || 4)), g.min, max)}${g.righe ? g.righe(c) : ''}</div>${g.sotto || ''}`,
  '<button class="btn big" id="go">Inizia</button>'), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), cfg = g.leggi ? g.leggi() : {}, tel = T.on('tel');
      T.set(chiave, { ...cfg, n, tel });
      tel ? T.scena.apri(g, cfg) : T.scena.solo(g, g.inizia(cfg, T.names(n)));
    };
  });
};
}
