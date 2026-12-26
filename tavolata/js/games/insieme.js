{
// I giochi per tavolate grandi (0.32.0), a scena: nessuno aspetta il turno. Tutti scelgono in segreto nello
// stesso momento, poi si scopre. Con un telefono solo passa di mano. Cambia solo cosa si sceglie e cosa vale:
//   Quanti di voi?: un sì o un no, e quanti sì ci saranno
//   Stessa testa: la parola che scriveranno anche gli altri
//   Il numero solitario: il più basso che nessun altro ha scelto
//   Da 1 a 100: una cosa per il proprio numero segreto, poi si mettono in fila tutti insieme
//   Riflessi: toccare per primi quando esce la figura giusta
// In fondo Sasso, carta, forbici: a coppie, chi perde fa il tifo per chi l'ha battuto
const { nuda, contano, elenco } = T;
const via = (st, k) => (st.via || []).includes(k);
const posti = st => st.nomi.map((_, k) => k);
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const scheda = (t, k = '') => `<div class="card scheda" style="--c:var(--lemon)">${k && `<span class="k">${k}</span>`}<span class="t">${T.esc(t)}</span></div>`;
const aspetta = '<p class="tocca">Va avanti chi ha aperto la stanza</p>';

// o: mazzo; giri (le scelte), quanti, nomeGiro; nuova(st): cosa c'è da scegliere; vale(st, x) → la scelta buona, o niente;
// modulo(st, prima, pronto) → [html, mount(el)]: pronto(x) quando c'è una scelta, pronto(null) quando manca;
// hai(st, x): cosa hai scelto; conta(st, l): riempie st.e e i punti st.p; esito(st, j): com'è andata;
// daSolo: la scelta parte da sola (niente «Fatto») e non si cambia più;
// dopo(st): se dopo la scelta c'è un'altra fase; mossa(st, x, capo), scena(st, j, capo): quello che è solo suo
const insieme = (g, o) => {
  const chiave = st => `${st.r}-${st.giro}`;
  const nuova = st => {
    Object.assign(st, { fase: 'scegli', giro: st.giro + 1, fatto: st.nomi.map(() => false), turno: 0, aperto: false, e: null, p: null });
    st.segreto = { l: st.nomi.map(() => null) };
    o.nuova(st);
    return true;
  };
  const svela = g.svela = st => {
    st.fase = 'esito'; st.suono = 'si'; st.p = st.nomi.map(() => 0);
    if (o.mazzo) st.viste = [[o.mazzo, st.segreto.c]];
    o.conta(st, st.segreto.l);
    st.segreto = {};   // chi ha detto sì non lo sa più nemmeno il telefono
    return true;
  };
  const chiudi = st => o.dopo ? o.dopo(st) : svela(st);
  g.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0 }; nuova(st); return st; };
  g.aggiungi = (st, nome) => {
    st.nomi.push(nome); st.punti.push(0); st.fatto.push(st.fase !== 'scegli');
    if (st.p) st.p.push(0);
    if (st.fase === 'scegli') { st.segreto.l.push(null); if (o.entra) o.entra(st); }
  };
  g.mancano = st => st.fase === 'scegli' ? posti(st).filter(k => !via(st, k) && !st.fatto[k]) : [];
  g.mossa = (st, j, x, capo) => {
    if (st.fase === 'scegli') {
      if (x === 'salta') return chiudi(st);
      if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
      const k = j === null ? st.turno : j;
      if (x === 'cambia') { if (j === null || !st.fatto[k] || o.daSolo) return; st.fatto[k] = false; return 'resta'; }
      if (!Array.isArray(x) || x[0] !== 's' || st.fatto[k]) return;
      const v = o.vale(st, x.slice(1));
      if (v === undefined) return;
      st.segreto.l[k] = v; st.fatto[k] = true; st.suono = 'tic';
      if (j === null) { st.turno++; st.aperto = false; return st.turno < st.nomi.length || chiudi(st); }
      return g.mancano(st).length ? 'resta' : chiudi(st);
    }
    if (st.fase !== 'esito' || x !== 'ok') return o.mossa && st.fase !== 'fine' ? o.mossa(st, x, capo) : undefined;
    if (!capo) return;
    st.p.forEach((n, k) => { st.punti[k] += n; });
    if (st.giro < st.cfg.giri) return nuova(st);
    st.fase = 'fine'; st.finita = true; st.suono = 'vince';
    return true;
  };
  g.scena = (st, j, capo) => {
    if (st.fase === 'fine') {
      if (o.fine) return [o.fine(st), T.fineTasti(capo)];
      const top = Math.max(...st.punti), w = posti(st).filter(k => st.punti[k] === top);
      return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(k => T.esc(st.nomi[k])))}</p></div>${T.punteggi(st, st.punti, w[0])}`, T.fineTasti(capo)];
    }
    const testa = `<p class="fase giorno">${o.nomeGiro} ${st.giro} di ${st.cfg.giri}</p>`;
    if (st.fase === 'scegli') {
      if (j === null && !st.aperto) {
        const x = st.nomi[st.turno];
        return [`${testa}<div class="who"><p class="lead">Passa il telefono ${T.ad(x)}</p><p class="n">${T.esc(x)}</p><p>${o.daSolo ? 'Dito pronto, si parte subito' : 'Scegli senza far vedere'}</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
      }
      if (j !== null && st.fatto[j]) return [`${testa}<div class="who"><p class="lead">Fatto!</p><p class="scritto">${o.hai(st, T.bozza(chiave(st)))}</p></div>${contano(st, g.mancano(st), 'Ci siete tutti')}`, o.daSolo ? '' : '<button class="btn alt" id="cambia" data-x="cambia">Cambia</button>'];
      // la scelta resta anche se la pagina si ricarica; col telefono solo no: la vedrebbe quello dopo
      let scelta = null, ok = null;
      const [html, monta] = o.modulo(st, j === null ? [] : T.bozza(chiave(st)), x => { scelta = x; if (ok) ok.disabled = !x; if (x && j !== null) T.bozza(chiave(st), x); });
      return [`${testa}${html}${j === null ? '' : contano(st, g.mancano(st).filter(k => k !== j), 'Manchi solo tu!')}`, `<button class="btn big" id="ok" disabled${o.daSolo ? ' hidden' : ''}>Fatto</button>`, (el, tocca) => {
        ok = el.querySelector('#ok');
        ok.onclick = () => { if (!scelta || ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['s', ...scelta]); };
        alto(el); return monta(el, () => ok.click());
      }];
    }
    if (st.fase !== 'esito') return o.scena(st, j, capo, testa);
    return [`${testa}${o.esito(st, j, capo)}${o.fine ? '' : T.punteggi(st, st.punti.map((n, k) => st.p[k] ? `${n + st.p[k]} (+${st.p[k]})` : n))}`,
      capo ? `<button class="btn big" id="ok" data-x="ok">${st.giro < st.cfg.giri ? 'Avanti' : o.ultimo || 'Chi ha vinto?'}</button>` : aspetta, (el, tocca) => { alto(el); if (o.monta) o.monta(el, tocca, capo); }];
  };
  g.auto = { giri: o.auto };
  g.righe = c => T.segAuto(o.quanti, 'giri', o.giri.map(n => [n, String(n)]), c.giri);
  g.leggi = () => ({ giri: +(T.segv('giri') || o.giri[1]) });
  T.scena.gioco(g);
};
// una domanda dal mazzo
const pesca = (st, id) => { st.segreto.c = T.deck(id, T.data[id]).next(); return st.segreto.c; };
// una fila di tasti, uno solo acceso: fn(valore)
const uno = (el, sel, fn) => el.querySelectorAll(sel).forEach(b => b.onclick = () => {
  el.querySelectorAll(sel).forEach(x => x.setAttribute('aria-pressed', x === b));
  T.tone(660, .05); T.buzz(12); fn(+b.dataset.v);
});
const numeri = (da, a, ora) => `<div class="numeri">${Array.from({ length: a - da + 1 }, (_, i) => `<button data-v="${da + i}" aria-pressed="${ora === da + i}">${da + i}</button>`).join('')}</div>`;

// ---- Quanti di voi?
insieme({
  id: 'quanti', min: 3, max: 30, name: 'Quanti di voi?', color: 'sky', meta: 'Da 3 a 30 · risposte segrete, indovina quanti sì',
  icon: T.icon('<circle cx="22" cy="30" r="12"/><circle cx="50" cy="30" r="12"/><circle cx="78" cy="30" r="12" opacity=".45"/><path d="M8 76a14 22 0 0 1 28 0zM36 76a14 22 0 0 1 28 0z"/><path d="M64 76a14 22 0 0 1 28 0z" opacity=".45"/>'),
  rules: '<ol><li>Una domanda su di voi: ognuno risponde <b>sì o no</b>, la verità.</li><li>Poi indovina <b>quanti sì</b> ci saranno in tutto, contando anche il suo.</li><li><b>3 punti</b> se lo prendi preciso, <b>1 punto</b> a chi va più vicino.</li></ol><p><b>È segreto</b>: si vede solo quanti hanno detto sì, mai chi.</p>',
  cosa: 'rispondono in segreto dal loro'
}, {
  mazzo: 'quanti', giri: [5, 8, 12], auto: [[0, 8], [10, 6]], quanti: 'Quante domande?', nomeGiro: 'Domanda',
  nuova: st => { st.d = pesca(st, 'quanti'); },
  vale: (st, [s, q]) => [0, 1].includes(s) && Number.isInteger(q) && q >= 0 && q <= st.nomi.length ? [s, q] : undefined,
  modulo: (st, [s = -1, q = -1], pronto) => [`${scheda(st.d)}<div class="duo2 si-no"><button data-v="1" aria-pressed="${s === 1}">Sì</button><button data-v="0" aria-pressed="${s === 0}">No</button></div>
    <p class="say piccolo">In quanti diranno sì?</p>${numeri(0, st.nomi.length, q)}`, el => {
    const via = () => pronto(s >= 0 && q >= 0 ? [s, q] : null);
    uno(el, '.si-no button', v => { s = v; via(); }); uno(el, '.numeri button', v => { q = v; via(); }); via();
  }],
  // niente «hai detto sì»: il telefono sul tavolo lo leggono tutti
  hai: (st, [, q]) => q === undefined ? '' : `Secondo te ${q === 1 ? 'dirà sì <b>una</b> persona' : `diranno sì in <b>${q}</b>`}`,
  conta: (st, l) => {
    const v = l.filter(Boolean), si = v.filter(x => x[0]).length, dist = l.map(x => x ? Math.abs(x[1] - si) : Infinity), min = Math.min(...dist);
    st.e = { si, tot: v.length, q: l.map(x => x ? x[1] : null) };
    st.p = dist.map(d => d === 0 ? 3 : d === min && min < Infinity ? 1 : 0);
  },
  esito: st => {
    const { si, tot, q } = st.e, fila = posti(st).filter(k => q[k] !== null).sort((a, b) => Math.abs(q[a] - si) - Math.abs(q[b] - si));
    return `${scheda(st.d)}<div class="who corto"><p class="lead">Hanno detto sì</p><p class="n">${si} su ${tot}</p><p class="pallini" aria-hidden="true">${Array.from({ length: tot }, (_, i) => `<i class="${i < si ? 'si' : ''}" style="--i:${i}"></i>`).join('')}</p></div>
      <ul class="res${fila.length > 6 ? ' tanti' : ''}">${fila.map(k => `<li class="${st.p[k] ? 'y' : ''}">${T.esc(st.nomi[k])}: ${q[k]}</li>`).join('')}</ul><hr class="riga">`;
  }
});

// ---- Stessa testa
let presa = null;   // la parola toccata, da unire con un'altra (solo su questo telefono)
const gruppi = l => {
  const g = [];
  l.forEach((t, k) => { if (!t) return; const n = nuda(t), x = n && g.find(y => nuda(y.t) === n); x ? x.k.push(k) : g.push({ t, k: [k] }); });
  return g;
};
const puntiTesta = st => {
  st.e.g.sort((a, b) => b.k.length - a.k.length);
  st.p = st.nomi.map(() => 0);
  st.e.g.forEach(x => x.k.forEach(k => { st.p[k] = x.k.length - 1; }));
};
insieme({
  id: 'testa', min: 3, max: 30, name: 'Stessa testa', color: 'pink', meta: 'Da 3 a 30 · scrivi quello che scrivono gli altri', wide: true,
  icon: T.icon('<path d="M34 14a24 24 0 0 0-24 24c0 9 5 14 5 22v26h28V74h8V14z" opacity=".5"/><path d="M66 14a24 24 0 0 1 24 24c0 9-5 14-5 22v26H57V74h-8V14z"/>'),
  rules: '<ol><li>Esce una cosa da dire, per esempio «un colore».</li><li>Tutti scrivono <b>una parola</b>, senza parlarsi: non la tua preferita, ma quella che scriveranno <b>gli altri</b>.</li><li><b>1 punto</b> per ogni persona che ha scritto come te. Se l\'hai scritta solo tu, niente.</li></ol><p>«Cane» e «cagnolino»? Decide <b>chi ha aperto la stanza</b>: tocca le due parole e si uniscono.</p>',
  cosa: 'scrivono la parola sul loro'
}, {
  mazzo: 'testa', giri: [5, 8, 12], auto: [[0, 8], [10, 6]], quanti: 'Quante parole?', nomeGiro: 'Parola',
  nuova: st => { st.d = pesca(st, 'testa'); presa = null; },
  vale: (st, [t]) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 30) || undefined,
  modulo: (st, [t = ''], pronto) => [`${scheda(st.d, 'Cosa scriveranno gli altri?')}<label class="blk scrivo"><span>La tua parola</span><input class="campo" id="parola" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></label>`, (el, manda) => {
    const c = el.querySelector('#parola'), via = () => pronto(c.value.trim() ? [c.value] : null);
    c.value = t; c.oninput = via; c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); manda(); } }; via();
  }],
  hai: (st, [t = '']) => T.esc(t),
  conta: (st, l) => { st.e = { l, g: gruppi(l) }; puntiTesta(st); },
  // chi ha aperto fa da arbitro: unisce due parole che per voi sono la stessa, o rimette tutto com'era
  mossa: (st, x, capo) => {
    if (st.fase !== 'esito' || !capo) return;
    if (x === 'sciogli') { st.e.g = gruppi(st.e.l); puntiTesta(st); return 'resta'; }
    const [, a, b] = /^unisci (\d+) (\d+)$/.exec(x) || [], di = k => st.e.g.findIndex(y => y.k.includes(+k)), ga = di(a), gb = di(b);
    if (ga < 0 || gb < 0 || ga === gb) return;
    st.e.g[gb].k.push(...st.e.g[ga].k); st.e.g.splice(ga, 1);
    puntiTesta(st); st.suono = 'tic';
    return 'resta';
  },
  esito: (st, j, capo) => `${scheda(st.d)}${st.e.g.length > 1 ? `<p class="nota">Due sono la stessa cosa? ${capo ? '<b>Toccale</b> e si uniscono' : 'Le unisce <b>chi ha aperto la stanza</b>'}</p>` : ''}
    <div class="nc-punti teste" data-vivo><section>${st.e.g.map(x => `<button data-k="${x.k[0]}" class="${x.k.length > 1 && x.k.length === st.e.g[0].k.length ? 'top' : ''}"><small>${x.k.map(k => T.esc(st.nomi[k])).join(', ')}</small><span>${T.esc(x.t)}</span><b>${x.k.length > 1 ? `+${x.k.length - 1}` : '0'}</b></button>`).join('') || '<p>Nessuno ha scritto</p>'}</section>
      ${capo && gruppi(st.e.l).length > st.e.g.length ? '<button class="btn alt" data-x="sciogli">Dividi di nuovo</button>' : ''}</div>`,
  monta: (el, tocca, capo) => { if (capo) due(el, (a, b) => tocca(`unisci ${a} ${b}`)); }
});
// si toccano due cose, una dopo l'altra: fn(la prima, la seconda)
function due(el, fn) {
  presa = null;
  el.querySelector('.stage').addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const k = b.dataset.k;
    if (presa === null || presa === k) { presa = presa === k ? null : k; T.tone(660, .05); return segna(el); }
    const a = presa; presa = null; fn(a, k);
  });
}
const segna = el => el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === presa));

// ---- Il numero solitario
const fino = st => Math.max(6, Math.min(20, st.nomi.length));
insieme({
  id: 'solitario', min: 3, max: 30, name: 'Il numero solitario', color: 'orange', meta: 'Da 3 a 30 · il più basso che non ha scelto nessun altro',
  icon: T.icon('<path d="M50 4l12 14 18-3 1 18 15 10-10 15 6 17-18 5-6 17-18-6-18 6-6-17-18-5 6-17L4 43l15-10 1-18 18 3z" opacity=".45"/><path d="M42 32l14-6v48H46V38l-6 2z"/>'),
  rules: '<ol><li>Tutti scelgono un <b>numero</b> in segreto, nello stesso momento.</li><li>Se due scelgono lo stesso, quel numero è <b>bruciato</b>.</li><li>Vince il giro chi ha il <b>più basso</b> tra quelli rimasti: <b>1 punto</b>.</li></ol><p>L\'1 vince sempre… se non lo scelgono tutti.</p>',
  cosa: 'scelgono il numero sul loro'
}, {
  giri: [5, 10, 15], auto: [[0, 10], [10, 7]], quanti: 'Quanti giri?', nomeGiro: 'Giro',
  nuova: () => {},
  vale: (st, [n]) => Number.isInteger(n) && n >= 1 && n <= fino(st) ? n : undefined,
  modulo: (st, [n = 0], pronto) => [`<p class="say piccolo">Il più basso, ma solo tuo</p>${numeri(1, fino(st), n)}`, el => { uno(el, '.numeri button', v => pronto([v])); pronto(n ? [n] : null); }],
  hai: (st, [n = '']) => `Il tuo numero è <b>${+n || ''}</b>`,
  conta: (st, l) => {
    const n = l.filter(Boolean), soli = n.filter(x => n.filter(y => y === x).length === 1), v = soli.length ? Math.min(...soli) : 0;
    st.e = { l, v }; st.p = l.map(x => v && x === v ? 1 : 0);
  },
  esito: st => {
    const { l, v } = st.e, usati = [...new Set(l.filter(Boolean))].sort((a, b) => a - b), chi = n => posti(st).filter(k => l[k] === n);
    return `<div class="who corto"><p class="lead">${v ? `Vince il ${v}` : 'Tutti bruciati!'}</p><p class="n">${v ? T.esc(st.nomi[chi(v)[0]]) : 'Nessuno'}</p></div>
      <ul class="soli">${usati.map((n, i) => `<li class="${n === v ? 'y' : chi(n).length > 1 ? 'no' : ''}" style="--i:${i}"><b>${n}</b><span>${chi(n).map(k => T.esc(st.nomi[k])).join(', ')}</span></li>`).join('')}</ul>`;
  }
});

// ---- Riflessi: il tempo lo misura ogni telefono per conto suo, così la rete non c'entra
const TARDI = 2000, FIGURE = [['limone', 'stellina luna formaggio sole girasole'], ['mela', 'fungo rosa coccinella palloncino cuore'], ['quadrifoglio', 'cactus tartaruga foglia albero ortica'], ['pallone', 'arancia moneta pizzatonda bersaglio dischi'], ['gatto', 'coniglio renna gufo elefante gallina'],
  ['pizza', 'hamburger gelato torta patatine dolcetto'], ['chitarra', 'violino contrabbasso liuto sassofono trombone'], ['fantasma', 'teschio pupazzo uovo colomba piuma'], ['forchetta', 'cucchiaio martello ascia pala scopa'], ['razzo', 'bomba petardo meteora campana stivale'], ['regalo', 'scatola valigia libro dado tamburo'], ['treno', 'motorino furgone barca carrello giostra']];
// la figura giusta e, prima, da due a cinque che le somigliano: ognuna col suo tempo
const serie = b => { const [g, l] = FIGURE.find(x => x[0] === b), n = 2 + T.rnd(4); return [...T.shuffle(l.split(' ')).slice(0, n).map(x => [x, 450 + T.rnd(650)]), [g, TARDI]]; };
const segnoR = n => T.fig('varie', n);
const misura = n => n < 0 ? 'troppo presto' : n >= TARDI ? 'troppo tardi' : String(n);
insieme({
  id: 'riflessi', min: 3, max: 30, name: 'Riflessi', color: 'coral', meta: 'Da 3 a 30 · tocca per primo quando esce la figura giusta',
  icon: T.icon('<path d="M58 4L20 54h24l-8 42 44-56H54z"/>'),
  rules: '<ol><li>Il telefono ti dice <b>quale figura</b> aspettare.</li><li>Ne passano altre che le somigliano: <b>non toccare!</b></li><li>Appena esce quella giusta, <b>tocca</b> più veloce che puoi.</li><li><b>3 punti</b> al più veloce, 2 al secondo, 1 al terzo. Chi tocca troppo presto, niente.</li></ol>',
  cosa: 'toccano la figura sul loro'
}, {
  giri: [6, 10, 15], auto: [[0, 10], [10, 8]], quanti: 'Quante prove?', nomeGiro: 'Prova', daSolo: true,
  nuova: st => { st.d = T.deck('riflessi', FIGURE.map(x => x[0])).next(); st.l = serie(st.d); },
  vale: (st, [n]) => Number.isInteger(n) && n >= -1 && n <= TARDI ? n : undefined,
  // col telefono solo ognuno ha una fila diversa: chi viene dopo non la sa già
  modulo: (st, [fatto], pronto) => [`<p class="say piccolo">Tocca solo quando esce <b class="giusta">${segnoR(st.d)}</b></p><button class="lampo" id="lampo">Pronti…</button>`, (el, manda) => {
    const b = el.querySelector('#lampo'), l = st.aperto ? serie(st.d) : st.l;
    // i disegni si preparano prima: se no il primo esce in ritardo e il tempo viene falsato
    const pronti = l.map(([n]) => { const i = document.createElement('span'); i.innerHTML = segnoR(n); const m = i.firstChild; if (m && m.decode) m.decode().catch(() => {}); return i; });
    let da = 0, k = -1, t = 0;
    const fine = n => { clearTimeout(t); k = l.length; b.disabled = true; pronto([n]); if (n >= 0 && n < TARDI) { T.tone(880, .12); T.buzz(20); b.classList.add('si'); } else { T.tone(170, .3, 'sawtooth', .12); b.classList.add('no'); } setTimeout(manda, 500); };
    if (fatto !== undefined) return void fine(fatto);   // pagina ricaricata dopo il tocco: vale quello
    const passo = () => { k++; if (k >= l.length) return fine(TARDI); b.className = 'lampo'; b.replaceChildren(pronti[k]); da = performance.now(); t = setTimeout(passo, l[k][1]); };
    t = setTimeout(passo, 1800);
    b.onpointerdown = () => { if (k < l.length) fine(k === l.length - 1 ? Math.max(0, Math.min(TARDI - 1, Math.round(performance.now() - da))) : -1); };
    return () => clearTimeout(t);
  }],
  hai: (st, [n]) => n === undefined ? '' : n >= 0 && n < TARDI ? `<b>${+n}</b> millesimi di secondo` : n < 0 ? 'Troppo presto!' : 'Troppo tardi!',
  conta: (st, l) => {
    const v = [...new Set(l.filter(n => n !== null && n >= 0 && n < TARDI))].sort((a, b) => a - b);
    st.e = { l }; st.p = l.map(n => n === null ? 0 : Math.max(0, 3 - (v.indexOf(n) + 1 || 9) + 1));
  },
  esito: st => {
    const { l } = st.e, peso = n => n < 0 ? 1e5 : n, fila = posti(st).filter(k => l[k] !== null).sort((a, b) => peso(l[a]) - peso(l[b])), w = fila[0], ok = w !== undefined && st.p[w];
    return `<div class="who corto"><p class="lead">${ok ? `Il dito più veloce: ${l[w]} millesimi` : 'Nessuno ce l\'ha fatta'}</p><p class="n">${ok ? T.esc(st.nomi[w]) : segnoR(st.d)}</p></div>
      <ul class="res${fila.length > 6 ? ' tanti' : ''}">${fila.map(k => `<li class="${st.p[k] ? 'y' : ''}">${T.esc(st.nomi[k])}: ${misura(l[k])}</li>`).join('')}</ul><hr class="riga">`;
  }
});

// ---- Da 1 a 100: tutti contro il telefono
// quante cose sono già nell'ordine giusto: la fila crescente più lunga (i posti che ne fanno parte)
const giuste = v => {
  const m = [];
  v.forEach((x, i) => { const p = m.slice(0, i).filter((_, q) => v[q] < x).sort((a, b) => b.length - a.length)[0] || []; m.push([...p, i]); });
  return m.sort((a, b) => b.length - a.length)[0] || [];
};
const sc = {
  id: 'scala', min: 3, max: 20, name: 'Da 1 a 100', color: 'mint', meta: 'Da 3 a 20 · tutti insieme: mettetevi in fila senza dire il numero',
  icon: T.icon('<path d="M8 70h16v22H8z" opacity=".4"/><path d="M30 52h16v40H30z" opacity=".6"/><path d="M52 32h16v60H52z" opacity=".8"/><path d="M74 10h16v82H74z"/>'),
  rules: '<ol><li>Ognuno ha un <b>numero segreto</b> da 1 a 100. Non si dice! In pochi ne avete di più: tre in 3, due in 4 o 5.</li><li>Esce un tema, per esempio «cose che fanno paura»: scrivi una cosa che <b>vale come il tuo numero</b>. Con 5 una farfalla, con 95 un leone.</li><li>Tutti insieme mettete le cose <b>in fila</b>, dalla più bassa alla più alta. Parlatene!</li><li>Si scoprono i numeri: quante erano al posto giusto? Si vince o si perde <b>insieme</b>.</li></ol>',
  cosa: 'vedono il numero e scrivono sul loro'
};
// numeri mai uguali e ben sparsi: uno per ogni fetta di cento
const sparsi = n => T.shuffle(Array.from({ length: n }, (_, i) => { const a = Math.floor(i * 100 / n) + 1, b = Math.floor((i + 1) * 100 / n); return a + T.rnd(b - a + 1); }));
// in 3 con una cosa a testa la fila sarebbe di tre: troppo facile. La cosa i di k ha il numero k * m + i
const cose = [[0, 3], [4, 2], [6, 1]], di = (st, q) => T.esc(st.nomi[Math.floor(q / st.m)]);
sc.privato = (st, j) => { const k = j === null ? st.turno : j; return (st.segreto.n || []).slice(k * st.m, k * st.m + st.m); };
const estremi = st => `<p class="estremi"><span><b>1</b> ${T.esc(st.d[1])}</span><span><b>100</b> ${T.esc(st.d[2])}</span></p>`;
insieme(sc, {
  mazzo: 'scala', giri: [2, 3, 5], auto: [[0, 3], [10, 2]], quanti: 'Quanti temi?', nomeGiro: 'Tema', ultimo: 'Come siete andati?',
  nuova: st => { st.d = pesca(st, 'scala'); st.m = T.perQuanti(cose, posti(st).filter(k => !via(st, k)).length); st.segreto.n = sparsi(st.nomi.length * st.m); },
  entra: st => { const l = st.segreto.n; for (let i = 0, n; i < st.m; i++) { do n = 1 + T.rnd(100); while (l.includes(n)); l.push(n); } },
  vale: (st, x) => { const l = Array.from({ length: st.m }, (_, i) => String(x[i] ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)); return l.every(Boolean) ? l : undefined; },
  modulo: (st, t, pronto) => [`${scheda(st.d[0], 'Il tema')}${estremi(st)}<div class="who corto"><p class="lead">${st.m > 1 ? 'I tuoi numeri segreti' : 'Il tuo numero segreto'}</p><p class="n">${st.mio.map(Number).join(' · ')}</p></div>
    ${st.mio.map(n => `<label class="blk scrivo"><span>Una cosa che vale ${+n}</span><input class="campo" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></label>`).join('')}`, (el, manda) => {
    const l = [...el.querySelectorAll('.campo')], via = () => pronto(l.every(c => c.value.trim()) ? l.map(c => c.value) : null);
    l.forEach((c, i) => { c.value = t[i] || ''; c.oninput = via; c.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l[i + 1] ? l[i + 1].focus() : manda(); } }; }); via();
  }],
  hai: (st, t) => T.esc(t.join(' · ')),
  dopo: st => {
    const t = st.segreto.l.flatMap(l => l || Array(st.m).fill(null)), chi = t.flatMap((x, q) => x ? [q] : []);
    st.e = { t, fila: T.shuffle(chi) }; st.fase = 'fila'; st.suono = 'si';
    return chi.length > 1 || g0(st);
  },
  mossa: (st, x, capo) => {
    if (st.fase !== 'fila') return;
    if (x === 'scopri' || x === 'salta') return capo || x === 'salta' ? g0(st) : undefined;
    // la cosa a va dove sta b, le altre si spostano
    const [, a, b] = /^sposta (\d+) (\d+)$/.exec(x) || [], f = st.e.fila, i = f.indexOf(+a), q = f.indexOf(+b);
    if (i < 0 || q < 0 || i === q) return;
    f.splice(i, 1); f.splice(q, 0, +a); st.e.u = +a; st.suono = 'tic';
    return 'resta';
  },
  conta: st => {
    const n = st.segreto.n, f = st.e.fila, ok = giuste(f.map(k => n[k]));
    st.e.n = f.map(k => n[k]); st.e.ok = ok; st.bene = (st.bene || 0) + ok.length; st.tutte = (st.tutte || 0) + f.length;
  },
  scena: (st, j, capo, testa) => [`${testa}${scheda(st.d[0])}<p class="nota">Tocca una cosa, poi <b>il posto dove va</b>. Il numero non si dice!</p>
    <p class="estremo"><b>1</b> ${T.esc(st.d[1])}</p><ol class="scala" data-vivo>${st.e.fila.map(k => `<li><button data-k="${k}" class="${j !== null && Math.floor(k / st.m) === j ? 'mia' : ''}${k === st.e.u ? ' mossa' : ''}"><span>${T.esc(st.e.t[k])}</span><small>${di(st, k)}</small></button></li>`).join('')}</ol><p class="estremo"><b>100</b> ${T.esc(st.d[2])}</p>`,
  capo ? '<button class="btn big" id="scopri" data-x="scopri">Siamo pronti: scopri i numeri</button>' : '<p class="tocca">Mettetele in fila tutti insieme</p>', (el, tocca) => { alto(el); due(el, (a, b) => tocca(`sposta ${a} ${b}`)); }],
  esito: st => {
    const { fila, n, t, ok } = st.e, tutte = fila.length === ok.length;
    return `${scheda(st.d[0])}<div class="who corto"><p class="lead">${tutte ? 'Perfetti!' : 'In fila giusta'}</p><p class="n">${ok.length} su ${fila.length}</p></div>
      <ol class="scala vista">${fila.map((k, i) => `<li class="${ok.includes(i) ? '' : 'no'}" style="--i:${i}"><b>${n[i]}</b><span>${T.esc(t[k])}</span><small>${di(st, k)}</small></li>`).join('')}</ol>`;
  },
  fine: st => {
    const q = st.tutte ? st.bene / st.tutte : 0;
    return `<div class="who"><p class="lead">${q === 1 ? 'Vi leggete nel pensiero!' : q >= .8 ? 'Che squadra!' : q >= .6 ? 'Niente male' : 'Vi conoscete poco'}</p><p class="n">${st.bene || 0} su ${st.tutte || 0}</p><p>cose in fila al posto giusto</p></div>`;
  }
});
function g0(st) { return sc.svela(st); }
// chi ha una cosa in mano la vede accesa anche quando un altro sposta la sua
sc.effetto = el => { if (presa !== null) segna(el); };
T.games.find(g => g.id === 'testa').effetto = sc.effetto;

// ================= Sasso, carta, forbici: a coppie, chi perde fa il tifo per chi l'ha battuto =================
const MANI = ['sasso', 'carta', 'forbici'];
const mano = k => `<i class="mano" role="img" aria-label="${MANI[k]}">${T.fig('varie', MANI[k])}</i>`;
const ss = {
  id: 'sasso', min: 3, max: 30, name: 'Sasso, carta, forbici', color: 'lemon', meta: 'Da 3 a 30 · torneo con i tifosi',
  icon: T.icon('<circle cx="28" cy="34" r="20"/><rect x="56" y="12" width="32" height="42" rx="6" opacity=".55"/><path d="M34 92l28-34M66 92L38 58" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="92" r="7"/><circle cx="68" cy="92" r="7"/>'),
  rules: '<ol><li>Vi sfidate <b>a coppie</b>, tutte insieme: sasso batte forbici, forbici batte carta, carta batte sasso. Pari? Si rifà.</li><li>Chi perde diventa <b>tifoso</b> di chi l\'ha battuto, con tutti i suoi tifosi.</li><li>Chi vince sfida un altro, finché restano in <b>due</b>: finale con metà tavolo che urla da una parte e metà dall\'altra.</li></ol>',
  cosa: 'fanno sasso, carta o forbici sul loro'
};
const dentro = st => st.vivi.filter(k => !via(st, k));
const accoppia = st => {
  st.vivi = dentro(st).length ? dentro(st) : st.vivi;
  if (st.vivi.length < 2) { st.fase = 'fine'; st.finita = true; st.vince = st.vivi[0]; st.vinte[st.vince]++; st.suono = 'vince'; return true; }
  const l = T.shuffle(st.vivi);
  Object.assign(st, { turno: st.turno + 1, coppie: [], riposa: l.length % 2 ? l.pop() : -1, avanti: [] });
  while (l.length) st.coppie.push([l.pop(), l.pop()]);
  return scontro(st);
};
const scontro = st => { st.fase = 'gioca'; st.fatto = st.nomi.map(() => false); st.w = st.coppie.map(() => -1); st.segreto = { s: st.nomi.map(() => null) }; return true; };
ss.inizia = (cfg, nomi, prima) => { const st = { cfg, nomi, turno: 0, vivi: nomi.map((_, k) => k), tifa: nomi.map((_, k) => k), vinte: prima ? prima.vinte : nomi.map(() => 0) }; accoppia(st); return st; };
// chi arriva a torneo cominciato fa il tifo per uno a caso
ss.aggiungi = (st, nome) => { st.nomi.push(nome); st.vinte.push(0); st.fatto.push(false); st.tifa.push(T.pick(st.vivi)); if (st.segreto.s) st.segreto.s.push(null); };
ss.privato = (st, j) => j === null || !st.segreto.s ? null : st.segreto.s[j] ?? null;
const inGara = st => st.fase === 'gioca' ? st.coppie.flat() : [];
ss.mancano = st => inGara(st).filter(k => !via(st, k) && !st.fatto[k]);
const passa = (st, [a, b], w) => { const l = w === a ? b : a; st.avanti.push(w); st.tifa = st.tifa.map(x => x === l ? w : x); };
// le mani giù tutte insieme; chi è uscito o dorme ne ha una a caso
const giu = st => {
  const s = st.segreto.s;
  st.mani = st.coppie.map(c => c.map(k => s[k] ?? T.rnd(3)));
  st.w = st.coppie.map(([a, b], i) => { const [x, y] = st.mani[i], d = (x - y + 3) % 3; return via(st, a) !== via(st, b) ? via(st, a) ? b : a : d ? d === 1 ? a : b : -1; });
  st.fase = 'giu'; st.suono = 'si'; st.segreto = {};
  return true;
};
const chiude = st => {
  st.coppie.forEach((c, i) => { if (st.w[i] >= 0) passa(st, c, st.w[i]); });
  const pari = st.coppie.filter((_, i) => st.w[i] < 0);
  if (pari.length) { st.coppie = pari; return scontro(st); }
  st.vivi = st.riposa >= 0 ? [...st.avanti, st.riposa] : st.avanti;
  return accoppia(st);
};
ss.mossa = (st, j, x, capo) => {
  if (st.fase === 'gioca') {
    // un telefono solo: le mani si fanno davvero, qui si tocca chi ha vinto
    const [, w] = /^w (\d+)$/.exec(x) || [], i = st.coppie.findIndex(c => c.includes(+w));
    if (w && j === null && i >= 0) { st.w[i] = +w; st.suono = 'tic'; return 'resta'; }
    if (x === 'ok' && j === null) return st.w.every(k => k >= 0) ? chiude(st) : undefined;
    if (x === 'salta') return giu(st);
    const [, s] = /^s ([012])$/.exec(x) || [];
    if (!s || j === null || !inGara(st).includes(j)) return;
    st.segreto.s[j] = +s; st.fatto[j] = true;
    return ss.mancano(st).length ? 'resta' : giu(st);
  }
  if (st.fase === 'giu' && x === 'ok' && capo) return chiude(st);
};
const tifosi = (st, k) => st.tifa.filter((x, q) => x === k && q !== k).length;
const conTifo = (st, k) => { const n = tifosi(st, k); return n ? `<small>${n} ${n === 1 ? 'tifoso' : 'tifosi'}</small>` : ''; };
ss.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">Vince il torneo</p><p class="n">${T.esc(st.nomi[st.vince])}</p><p>e tutti fanno il tifo!</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Tornei vinti</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  const finale = st.vivi.length === 2, giuMani = st.fase === 'giu', mia = j === null ? null : st.coppie.find(c => c.includes(j)), gara = mia && !giuMani;
  const testa = `<p class="fase giorno">${finale ? 'La finale!' : st.turno === 1 ? 'Si comincia: tutti dentro' : `Restate in ${st.vivi.length}`}</p>`;
  const nome = (k, i, q) => {
    const c = `<b>${T.esc(st.nomi[k])}</b>${conTifo(st, k)}`, cl = st.w[i] < 0 ? '' : st.w[i] === k ? 'y' : 'no';
    return j === null ? `<button class="${cl}" data-x="w ${k}" aria-pressed="${st.w[i] === k}">${c}</button>` : `<div class="${cl}">${giuMani ? mano(st.mani[i][q]) : ''}${c}</div>`;
  };
  // sul proprio telefono il proprio duello è il primo
  const ord = st.coppie.map((c, i) => [c, i]).sort((a, b) => b[0].includes(j) - a[0].includes(j));
  const duelli = `<ul class="duelli" data-vivo>${ord.map(([c, i]) => `<li>${nome(c[0], i, 0)}<span>${giuMani && st.w[i] < 0 ? 'pari' : 'contro'}</span>${nome(c[1], i, 1)}</li>`).join('')}</ul>${st.riposa >= 0 ? `<p class="nota"><b>${T.esc(st.nomi[st.riposa])}</b> passa senza giocare</p>` : ''}`;
  if (j === null) return [`${testa}<p class="nota">Al tre, tutti insieme! Poi tocca <b>chi ha vinto</b></p>${duelli}`, `<div class="gruppo" data-vivo><button class="btn big" id="ok" data-x="ok"${st.w.every(k => k >= 0) ? '' : ' disabled'}>Avanti</button></div>`, alto];
  if (giuMani) return [`${testa}${duelli}`, capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : aspetta, alto];
  if (gara) {
    const con = mia[0] === j ? mia[1] : mia[0];
    return [`${testa}<div class="who corto"><p class="lead">Sfidi</p><p class="n">${T.esc(st.nomi[con])}</p></div>
      <div class="mani" data-vivo>${MANI.map((n, k) => `<button data-x="s ${k}" aria-pressed="${st.mio === k}" aria-label="${n}"><i>${T.fig('varie', n)}</i>${n}</button>`).join('')}</div>${contano(st, ss.mancano(st), '')}`,
    `<p class="tocca" data-vivo>${st.fatto[j] ? 'Scelto: puoi ancora cambiare' : 'Scegli!'}</p>`, alto];
  }
  const per = st.tifa[j];
  return [`${testa}<div class="who corto"><p class="lead">${per === j ? 'Questa volta passi' : 'Fai il tifo per'}</p><p class="n">${per === j ? 'Senza giocare' : T.esc(st.nomi[per])}</p></div>${duelli}`, '<p class="tocca">Stanno scegliendo</p>', alto];
};
T.scena.gioco(ss);
}
