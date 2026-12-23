{
// I giochi in cui si scrive (0.27.0), a scena: tutti scrivono, poi si vota. Con un telefono solo passa
// di mano per scrivere, poi si sceglie a voce. Cambia solo cosa si scrive e cosa si vota:
//   Il dizionario: significati finti di una parola rara, in mezzo c'è quello vero
//   Botta e risposta: la risposta che piace di più
//   Chi l'ha scritto?: di chi è questa risposta
//   Due verità e una bugia: qual è la bugia
// In fondo i Bigliettini, che non si votano: una storia a pezzi, ognuno scrive senza leggere quelli prima
const LUNGO = 90;
const via = (st, k) => (st.via || []).includes(k);
const posti = st => st.nomi.map((_, k) => k);
const { contano, elenco } = T;

// o: mazzo; giri (le scelte, se si gioca a giri); testo(st): cosa si legge mentre si scrive; campi: [[titolo, esempio]…];
// voti(st, testi) → le votazioni [{ t: sopra, o: le scelte, g: la giusta (o niente), a: di chi è ogni scelta, di: di chi si parla }];
// punti(v, voti, p): quanto prende ognuno; chiedi(st): la domanda del voto.
// abbina: le risposte escono tutte insieme senza nome, ognuno le dà alle persone e si scopre tutto alla fine. Scoperte
// una alla volta, l'ultima era regalata a tutti per esclusione, e chi l'aveva scritta votava per finta (l'utente, 2026-12-24)
const fatto = (g, o) => {
  const chiave = st => `${st.r}-${st.giro}`;
  const nuova = st => {
    const carta = o.mazzo && T.deck(o.mazzo, T.data[o.mazzo]).next();
    Object.assign(st, { fase: 'scrivi', giro: st.giro + 1, carta: o.pesca ? o.pesca(carta) : carta, scritto: st.nomi.map(() => false), turno: 0, aperto: false, v: null });
    st.segreto = { carta, testi: st.nomi.map(() => null), coda: [] };
    return true;
  };
  // tutti hanno scritto: si vota; se le risposte sono troppo poche si cambia domanda
  const pronti = st => {
    st.segreto.coda = o.voti(st, st.segreto.testi);
    if (st.segreto.coda.length) return prossima(st);
    st.giro--;
    return nuova(st);
  };
  const prossima = st => {
    const v = st.segreto.coda.shift();
    if (!v) {
      if (o.giri && st.giro < st.cfg.giri) return nuova(st);
      st.fase = 'fine'; st.finita = true; st.suono = 'vince';
      return true;
    }
    // g (la giusta) e a (di chi è ogni scelta) restano da chi apre; mia: la scelta che ognuno non può votare
    // shortcut: mia e di viaggiano a tutti (la schermata non li mostra): chi sa leggere il traffico della pagina bara
    st.segreto.v = v;
    if (o.abbina) {
      Object.assign(st, { v: { t: v.l.map(x => x.t), chi: v.chi }, mia: posti(st).map(k => v.l.findIndex(x => x.di === k)), votato: st.nomi.map(() => false), fase: 'vota', turno: 0, aperto: false, suono: 'tic' });
      st.segreto.voti = st.nomi.map(() => null);
      return true;
    }
    st.v = { t: v.t, o: v.o, di: v.di === undefined ? -1 : v.di };
    st.mia = posti(st).map(k => v.a ? v.a.indexOf(k) : -1);
    st.voti = st.nomi.map(() => -1); st.fase = 'vota'; st.turno = primo(st, 0); st.suono = 'tic';
    return true;
  };
  const vota = (st, k) => k < st.nomi.length && k !== st.v.di;
  const primo = (st, k) => { while (k < st.nomi.length && !vota(st, k)) k++; return k; };
  const esito = st => {
    const v = st.segreto.v, p = st.nomi.map(() => 0);
    if (o.abbina) v.voti = st.segreto.voti;
    o.punti(v, st.voti, p, st);
    p.forEach((x, k) => { st.punti[k] += x; });
    // solo adesso: dentro c'è anche il significato vero
    if (o.mazzo) st.viste = [[o.mazzo, st.segreto.carta]];
    st.v = { ...v, p }; st.fase = 'esito'; st.suono = 'si';
    return true;
  };

  g.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0 }; nuova(st); return st; };
  g.aggiungi = (st, nome) => {
    st.nomi.push(nome); st.punti.push(0); st.scritto.push(false); st.segreto.testi.push(null);
    if (st.voti) { st.voti.push(-1); st.mia.push(-1); }
    if (st.votato) { st.votato.push(false); st.mia.push(-1); if (st.segreto.voti) st.segreto.voti.push(null); }
  };
  g.mancano = st => posti(st).filter(k => !via(st, k) && (st.fase === 'scrivi' ? !st.scritto[k] : st.fase === 'vota' && (o.abbina ? !st.votato[k] : vota(st, k) && st.voti[k] < 0)));
  g.mossa = (st, j, x, capo) => {
    if (st.fase === 'scrivi') {
      if (x === 'salta') return pronti(st);
      if (x === 'altra') return capo && o.mazzo && !st.scritto.some(Boolean) && (st.giro--, nuova(st));
      if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
      const k = j === null ? st.turno : j;
      if (x === 'cambia') { if (j === null || !st.scritto[k]) return; st.scritto[k] = false; return 'resta'; }
      if (!Array.isArray(x) || x[0] !== 't' || x.length !== o.campi.length + 1 || st.scritto[k]) return;
      const t = x.slice(1).map(s => String(s).replace(/\s+/g, ' ').trim().slice(0, LUNGO));
      if (t.some(s => !s)) return;
      st.segreto.testi[k] = t; st.scritto[k] = true; st.suono = 'tic';
      if (j === null) { st.turno++; st.aperto = false; return st.turno < st.nomi.length || pronti(st); }
      return g.mancano(st).length ? 'resta' : pronti(st);
    }
    if (st.fase === 'vota') {
      if (x === 'salta') return esito(st);
      if (o.abbina) {
        const k = j === null ? st.turno : j;
        if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
        if (x === 'cambia') { if (j === null || !st.votato[k]) return; st.votato[k] = false; return 'resta'; }
        // un nome per ogni risposta, mai due volte lo stesso; alla propria -1
        const l = Array.isArray(x) && x[0] === 'a' && Array.isArray(x[1]) ? x[1] : [], date = l.filter((_, i) => i !== st.mia[k]);
        if (st.votato[k] || l.length !== st.v.t.length || date.some(q => q === k || !st.v.chi.includes(q)) || new Set(date).size !== date.length) return;
        st.segreto.voti[k] = l.map((q, i) => i === st.mia[k] ? -1 : q); st.votato[k] = true; st.suono = 'tic';
        if (j === null) { st.turno++; st.aperto = false; return st.turno < st.nomi.length || esito(st); }
        return g.mancano(st).length ? 'resta' : esito(st);
      }
      if (x === 'indietro') {
        if (j !== null) return;
        for (let k = st.turno - 1; k >= 0; k--) if (vota(st, k)) { st.turno = k; st.voti[k] = -1; return true; }
        return;
      }
      const k = j === null ? st.turno : j, n = /^v \d+$/.test(x) ? +x.slice(2) : -1;
      // col telefono solo si sceglie a voce: dire «è la tua» svelerebbe di chi è (il voto a sé non conta)
      if (n < 0 || n >= st.v.o.length || !vota(st, k) || j !== null && st.mia[k] === n) return;
      st.voti[k] = n;
      if (j === null) { st.turno = primo(st, k + 1); st.suono = 'tic'; return st.turno < st.nomi.length || esito(st); }
      return g.mancano(st).length ? 'resta' : esito(st);
    }
    if (st.fase === 'esito') return x === 'ok' && capo && prossima(st);
  };

  const giri = st => o.giri ? `<p class="fase giorno">${o.nomeGiro || 'Giro'} ${st.giro} di ${st.cfg.giri}</p>` : '';
  const modulo = (st, j) => {
    return [`${giri(st)}${o.testo(st)}${o.campi.map(([t, e], i) => `<label class="blk scrivo"><span>${t}</span><textarea class="campo" rows="2" maxlength="${LUNGO}" placeholder="${e}" enterkeyhint="${i < o.campi.length - 1 ? 'next' : 'done'}"></textarea></label>`).join('')}`,
      '<button class="btn big" id="ok" disabled>Fatto</button>',
      (el, tocca) => {
        const l = [...el.querySelectorAll('textarea')], ok = el.querySelector('#ok');
        const piene = () => { ok.disabled = l.some(t => !t.value.trim()); };
        // col telefono solo niente bozza: la leggerebbe quello dopo
        const mie = j === null ? [] : T.bozza(chiave(st)), testi = () => l.map(t => t.value);
        const manda = () => { if (ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['t', ...testi()]); };
        l.forEach((t, i) => { t.value = mie[i] || ''; t.oninput = () => { piene(); if (j !== null) T.bozza(chiave(st), testi()); }; t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); l[i + 1] ? l[i + 1].focus() : manda(); } }; });
        ok.onclick = manda; piene();
        el.querySelector('.stage').classList.add('alto');
      }];
  };

  const passalo = (st, sotto) => [`${giri(st)}<div class="who"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.turno])}</p><p class="n">${T.esc(st.nomi[st.turno])}</p><p>${sotto}</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
  // una risposta alla volta, ognuno col suo passo: si tocca il nome e si va alla prossima; alla fine l'elenco, per cambiare
  const scheda = (st, j) => {
    const k = j === null ? st.turno : j, l = st.v.t.map((_, i) => i).filter(i => i !== st.mia[k]), chi = st.v.chi.filter(q => q !== k), nome = q => T.esc(st.nomi[q]);
    return [`${giri(st)}${carta('', st.carta)}<div id="ab"></div>`, '<button class="btn big" id="ok" disabled>Dai un nome a tutte</button>', (el, tocca) => {
      const ab = el.querySelector('#ab'), ok = el.querySelector('#ok'), dato = {};
      const mostra = i => {
        // tutte le risposte sono in tavola e ne manca una sola: il nome rimasto è suo
        const libere = l.filter(y => dato[y] === undefined);
        if (libere.length === 1 && l.length === chi.length && l.length > 1) { dato[libere[0]] = chi.find(q => !Object.values(dato).includes(q)); i = undefined; }
        ok.disabled = l.some(y => dato[y] === undefined); ok.textContent = ok.disabled ? 'Dai un nome a tutte' : 'Fatto';
        ab.innerHTML = i === undefined
          ? `<p class="say piccolo">Va bene così?</p><div class="ab-lista">${l.map(y => `<button data-i="${y}"><span>${T.esc(st.v.t[y])}</span><b>${nome(dato[y])}</b></button>`).join('')}</div><p class="nota">Tocca una risposta per cambiarla</p>`
          : `<p class="say piccolo">Chi l'ha scritto? <small>${l.indexOf(i) + 1} di ${l.length}</small></p><div class="ab-ora">${T.esc(st.v.t[i])}</div><div class="scelte ab-nomi">${chi.map(q => { const y = l.find(z => dato[z] === q); return `<button data-q="${q}" aria-pressed="${y === i}"${y !== undefined && y !== i ? ' class="usato"' : ''}>${nome(q)}</button>`; }).join('')}</div>`;
        ab.querySelectorAll('[data-i]').forEach(b => b.onclick = () => mostra(+b.dataset.i));
        ab.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
          const q = +b.dataset.q; T.tone(520, .05); T.buzz(10);
          l.forEach(y => { if (dato[y] === q) delete dato[y]; }); dato[i] = q;
          mostra(l.find(y => dato[y] === undefined));
        });
      };
      ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; tocca(['a', st.v.t.map((_, i) => dato[i] === undefined ? -1 : dato[i])]); };
      mostra(l[0]);
      el.querySelector('.stage').classList.add('alto');
    }];
  };

  g.scena = (st, j, capo) => {
    if (st.fase === 'fine') {
      const top = Math.max(...st.punti), w = posti(st).filter(k => st.punti[k] === top);
      return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(k => T.esc(st.nomi[k])))}</p></div>${T.punteggi(st, st.punti, w[0])}`, T.fineTasti(capo)];
    }
    if (st.fase === 'scrivi') {
      if (j === null && !st.aperto) return passalo(st, 'Scrivi senza far vedere');
      const cambia = `<div class="gruppo" data-vivo>${capo && o.mazzo && !st.scritto.some(Boolean) ? '<button class="btn alt" id="altra" data-x="altra">Cambia domanda</button>' : ''}</div>`;
      if (j === null || !st.scritto[j]) { const m = modulo(st, j); return j === null ? m : [m[0] + contano(st, g.mancano(st).filter(k => k !== j), 'Manchi solo tu!'), m[1] + cambia, m[2]]; }
      return [`${giri(st)}${o.testo(st)}<div class="who"><p class="lead">Fatto! Hai scritto</p><p class="scritto">${T.bozza(chiave(st)).map(T.esc).join('<br>')}</p></div>${contano(st, g.mancano(st), 'Ci siete tutti')}`,
        '<button class="btn alt" id="cambia" data-x="cambia">Correggi quello che hai scritto</button>', el => { el.querySelector('.stage').classList.add('alto'); }];
    }
    const v = st.v;
    if (o.abbina && st.fase === 'vota') {
      if (j === null) return st.aperto ? scheda(st, j) : passalo(st, 'Di chi sono le risposte? Scegli senza far vedere');
      if (!st.votato[j]) { const s = scheda(st, j); return [s[0] + contano(st, g.mancano(st).filter(k => k !== j), 'Manchi solo tu!'), s[1], s[2]]; }
      return [`${giri(st)}${carta('', st.carta)}<div class="who"><p class="lead">Fatto!</p><p class="n">Adesso si scopre</p></div>${contano(st, g.mancano(st), 'Ci siete tutti')}`, '<button class="btn alt" id="cambia" data-x="cambia">Cambia i nomi</button>', el => { el.querySelector('.stage').classList.add('alto'); }];
    }
    if (o.abbina) return [`${giri(st)}${carta('', st.carta)}<ul class="ab-svela">${v.l.map((x, i) => {
      const b = posti(st).filter(k => v.voti[k] && v.voti[k][i] === x.di && k !== x.di), mio = j !== null && v.voti[j] && j !== x.di ? v.voti[j][i] === x.di ? ' si' : ' no' : '';
      return `<li class="${mio}" style="--i:${i}"><span>${T.esc(x.t)}</span><b>${T.esc(st.nomi[x.di])}</b><small>${b.length ? `indovinata da ${elenco(b.map(k => T.esc(st.nomi[k])))}` : 'non l\'ha indovinata nessuno'}</small></li>`;
    }).join('')}</ul><div class="ab-punti" style="--i:${v.l.length}">${T.punteggi(st, st.punti.map((n, k) => v.p[k] ? `${n} (+${v.p[k]})` : n))}</div>`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', el => { el.querySelector('.stage').classList.add('alto'); }];
    const sopra = `${giri(st)}${o.sopra(st, v)}`;
    if (st.fase === 'vota') {
      const k = j === null ? st.turno : j, puo = vota(st, k), nome = st.nomi[k];
      return [`${sopra}<p class="say piccolo">${j === null ? `${T.esc(nome)}, ${o.chiedi(st)}` : puo ? `${o.chiedi(st)[0].toUpperCase()}${o.chiedi(st).slice(1)}` : 'Gli altri stanno scegliendo'}</p>
        <div class="risposte" data-vivo>${v.o.map((t, i) => `<button data-x="v ${i}" class="${puo && st.voti[k] === i ? 'scelta' : ''}"${!puo || j !== null && st.mia[j] === i ? ' disabled' : ''}><i>${'ABCDEFGHIJKLMNOPQ'[i]}</i><span>${T.esc(t)}${j !== null && st.mia[j] === i ? '<small>è la tua</small>' : ''}</span></button>`).join('')}</div>
        ${j === null ? '' : contano(st, g.mancano(st), '')}`,
      j === null ? `<button class="btn alt" id="indietro" data-x="indietro"${posti(st).some(q => q < st.turno && vota(st, q)) ? '' : ' disabled'}>Torna indietro di uno</button>`
        : `<p class="tocca" data-vivo>${!puo ? 'Non farti scoprire!' : st.voti[j] < 0 ? 'Scegli!' : 'Scelto: puoi ancora cambiare'}</p>`,
      el => { el.querySelector('.stage').classList.add('alto'); }];
    }
    // com'è andata: chi ha votato cosa, di chi era ogni risposta, i punti presi
    const nomi = l => elenco(l.map(k => T.esc(st.nomi[k]))), chi = i => posti(st).filter(k => st.voti[k] === i && vota(st, k) && !(v.a && v.a[i] === k));
    const piu = Math.max(1, ...v.o.map((_, i) => chi(i).length));
    // prima la giusta e le più votate: in tanti la migliore non finisce in fondo
    const giusta = i => v.g === undefined ? chi(i).length === piu : v.g === i, fila = v.o.map((_, i) => i).sort((a, b) => giusta(b) - giusta(a) || chi(b).length - chi(a).length);
    return [`${sopra}<div class="risposte">${fila.map(i => {
      const c = chi(i), t = v.o[i];
      return `<div class="op${giusta(i) ? ' giusta' : ''}"><i>${'ABCDEFGHIJKLMNOPQ'[i]}</i><span>${T.esc(t)}<small>${[o.dice(st, v, i), c.length && `${o.verbo || 'scelta da'} ${nomi(c)}`].filter(Boolean).join(' · ')}</small></span></div>`;
    }).join('')}</div>
      ${T.punteggi(st, st.punti.map((n, k) => v.p[k] ? `${n} (+${v.p[k]})` : n))}`,
    capo ? '<button class="btn big" id="ok" data-x="ok">Avanti</button>' : '<p class="tocca">Va avanti chi ha aperto la stanza</p>',
    el => { el.querySelector('.stage').classList.add('alto'); }];
  };
  if (o.giri) {
    g.auto = { giri: o.auto };
    g.righe = c => T.segAuto(o.quanti, 'giri', o.giri.map(n => [n, String(n)]), c.giri);
    g.leggi = () => ({ giri: +(T.segv('giri') || o.giri[1]) });
  }
  T.scena.gioco(g);
};

const carta = (k, t) => `<div class="card scheda" style="--c:var(--lemon)">${k && `<span class="k">${k}</span>`}<span class="t">${T.esc(t)}</span></div>`;
// come nel dizionario: minuscolo e senza punto, se no quello vero si riconosce
const liscia = t => (/^[A-ZÀ-Ú][^A-ZÀ-Ú]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t).replace(/[\s.!;,]+$/, '') || t;
// chi ha votato la giusta e chi si è fatto fregare
const presi = (voti, g) => voti.flatMap((x, k) => x >= 0 && x !== g ? [k] : []);

// ---- Il dizionario
fatto({
  id: 'dizionario', min: 3, max: 16, name: 'Il dizionario', color: 'sky', meta: 'Da 3 a 16 · parole vere, significati inventati',
  icon: T.icon('<path d="M14 18c12-6 26-5 36 3 10-8 24-9 36-3v62c-12-6-26-5-36 3-10-8-24-9-36-3zM46 28c-7-4-15-5-23-3v44c8-1 16 0 23 4zM54 28v45c7-4 15-5 23-4V25c-8-2-16-1-23 3z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Esce una <b>parola rara</b>, ma vera. Ognuno inventa un <b>significato</b> che sembri quello del dizionario.</li><li>I significati si mescolano con <b>quello vero</b>. Leggeteli e scegliete.</li><li><b>2 punti</b> a chi trova quello vero, <b>1 punto</b> per ogni persona che crede al tuo.</li></ol>',
  cosa: 'scrivono e votano dal loro'
}, {
  mazzo: 'dizionario', giri: [3, 5, 8], auto: [[0, 5], [8, 4], [12, 3]], quanti: 'Quante parole?', nomeGiro: 'Parola',
  pesca: c => c[0],
  testo: st => carta('Cosa vuol dire?', st.carta),
  campi: [['Inventa il significato', 'Come lo scriverebbe il dizionario']],
  voti: (st, testi) => {
    const l = T.shuffle([[-1, st.segreto.carta[1]], ...testi.flatMap((t, k) => t ? [[k, liscia(t[0])]] : [])]);
    return l.length < 2 ? [] : [{ o: l.map(x => x[1]), a: l.map(x => x[0]), g: l.findIndex(x => x[0] < 0) }];
  },
  sopra: st => carta('', st.carta),
  chiedi: () => 'qual è quello vero?',
  punti: (v, voti, p) => voti.forEach((x, k) => { if (x === v.g) p[k] += 2; else if (x >= 0 && v.a[x] !== k) p[v.a[x]]++; }),
  dice: (st, v, i) => i === v.g ? 'quello vero' : `di ${T.esc(st.nomi[v.a[i]])}`, verbo: 'scelto da'
});

// ---- Botta e risposta
fatto({
  id: 'botta', min: 3, max: 16, name: 'Botta e risposta', color: 'pink', meta: 'Da 3 a 16 · vince chi fa ridere di più',
  icon: T.icon('<path d="M8 14h56a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H34L18 70V56H8a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z" transform="translate(4 0)"/><path d="M82 36h6a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-6v14L66 76H44a8 8 0 0 1-7-5l9-7h24a12 12 0 0 0 12-12z"/>'),
  rules: '<ol><li>Esce una <b>domanda</b> o una frase da finire.</li><li>Ognuno scrive la sua risposta: più fa <b>ridere</b>, meglio è.</li><li>Leggetele ad alta voce e votate la <b>migliore</b> (non la tua). Un punto per ogni voto.</li></ol>',
  cosa: 'scrivono e votano dal loro'
}, {
  mazzo: 'botta', giri: [3, 5, 8], auto: [[0, 5], [8, 4], [12, 3]], quanti: 'Quante domande?', nomeGiro: 'Domanda',
  testo: st => carta('La domanda', st.carta),
  campi: [['La tua risposta', 'Fai ridere il tavolo']],
  voti: (st, testi) => {
    const l = T.shuffle(testi.flatMap((t, k) => t ? [[k, t[0]]] : []));
    return l.length < 2 ? [] : [{ o: l.map(x => x[1]), a: l.map(x => x[0]) }];
  },
  sopra: st => carta('', st.carta),
  chiedi: () => 'qual è la migliore?',
  punti: (v, voti, p) => voti.forEach((x, k) => { if (x >= 0 && v.a[x] !== k) p[v.a[x]]++; }),
  dice: (st, v, i) => `di ${T.esc(st.nomi[v.a[i]])}`
});

// ---- Chi l'ha scritto? Fino a 6 ci sono le risposte di tutti; in di più sei a domanda, se no non finisce più
fatto({
  id: 'firma', min: 3, max: 16, name: 'Chi l\'ha scritto?', color: 'mint', meta: 'Da 3 a 16 · indovina di chi è la risposta',
  icon: T.icon('<path d="M66 8l26 26-46 46-32 6 6-32zM18 92h64a4 4 0 0 0 0-8H50l-8 8z"/>'),
  rules: '<ol><li>Una domanda su di voi: ognuno risponde <b>in segreto</b>, e la verità.</li><li>Le risposte escono <b>tutte insieme</b>, senza nome. Dai ognuna a una persona.</li><li>Alla fine si scopre tutto: <b>1 punto</b> per ogni nome giusto. Ti scopre meno di uno su quattro? <b>2 punti</b> a te.</li></ol>',
  cosa: 'scrivono e indovinano dal loro'
}, {
  mazzo: 'firma', giri: [3, 5, 8], auto: [[0, 5], [6, 4]], quanti: 'Quante domande?', nomeGiro: 'Domanda', abbina: true,
  testo: st => carta('Rispondi in segreto', st.carta),
  campi: [['La tua risposta', 'La verità, in poche parole']],
  voti: (st, testi) => {
    // prima chi non è ancora uscito: in tanti se no qualcuno non esce mai
    const uscito = st.usciti = st.usciti || [], chi = T.shuffle(testi.flatMap((t, k) => t ? [k] : [])).sort((a, b) => (uscito[a] | 0) - (uscito[b] | 0)).slice(0, 6);
    if (chi.length < 2) return [];
    chi.forEach(k => { uscito[k] = (uscito[k] | 0) + 1; });
    // chi: i nomi tra cui scegliere, cioè tutti quelli che hanno scritto (anche se la loro non è uscita)
    return [{ l: T.shuffle(chi).map(k => ({ t: testi[k][0], di: k })), chi: posti(st).filter(k => testi[k]) }];
  },
  punti: (v, voti, p) => {
    v.l.forEach((x, i) => {
      const altri = v.voti.flatMap((y, k) => y && k !== x.di ? [k] : []), bravi = altri.filter(k => v.voti[k][i] === x.di);
      bravi.forEach(k => { p[k]++; });
      if (bravi.length * 4 < altri.length) p[x.di] += 2;   // in tanti «nessuno» non capita mai
    });
  }
});

// ---- Due verità e una bugia
fatto({
  id: 'bugia', min: 3, max: 16, name: 'Due verità e una bugia', color: 'coral', meta: 'Da 3 a 16 · quanto vi conoscete?', wide: true,
  icon: T.icon('<circle cx="22" cy="50" r="18"/><circle cx="78" cy="50" r="18" opacity=".45"/><path d="M14 50l6 7 11-13" fill="none" stroke="var(--c)" stroke-width="6"/><path d="M71 43l14 14M85 43L71 57" stroke="var(--c)" stroke-width="6"/>'),
  rules: '<ol><li>Ognuno scrive <b>due cose vere</b> su di sé e <b>una bugia</b>.</li><li>A turno si leggono le tre frasi, mescolate: qual è la bugia? Chi le ha scritte le racconta e fa il furbo.</li><li><b>1 punto</b> a chi la trova, <b>1 punto</b> a te per ogni persona che ci casca.</li></ol>',
  cosa: 'scrivono e votano dal loro'
}, {
  pesca: () => T.shuffle(T.data.spunti).slice(0, 3).join(' · '),
  testo: st => `<p class="nota">Non sai cosa scrivere? <b>${T.esc(st.carta)}</b></p>`,
  campi: [['Una cosa vera', 'Meglio se sembra inventata'], ['Un\'altra cosa vera', 'Vera anche questa'], ['La bugia', 'Che sembri vera']],
  voti: (st, testi) => T.shuffle(testi.flatMap((t, k) => t ? [k] : [])).map(k => {
    const ord = T.shuffle([0, 1, 2]);
    return { t: st.nomi[k], o: ord.map(i => testi[k][i]), g: ord.indexOf(2), di: k };
  }),
  sopra: (st, v) => `<div class="who corto"><p class="lead">Due verità e una bugia di</p><p class="n">${T.esc(v.t)}</p></div>`,
  chiedi: () => 'qual è la bugia?',
  punti: (v, voti, p) => { voti.forEach((x, k) => { if (x === v.g) p[k]++; }); p[v.di] += presi(voti, v.g).length; },
  dice: (st, v, i) => i === v.g ? 'la bugia' : 'vera'
});

// ---- Bigliettini (0.31.0): il gioco di carta che si piega. Ognuno col suo telefono i foglietti sono tanti
// quanti voi e girano insieme; con un telefono solo è uno, che passa di mano.
// [domanda, esempio, come si legge nella storia, cosa ci va se chi scriveva è uscito]
const PEZZI = [
  ['Chi?', 'Uno famoso, o uno di voi', '', 'Un tizio qualunque'],
  ['Con chi?', 'Un altro, più strano possibile', 'insieme a', 'sua cugina'],
  ['Dove erano?', 'Nel bagno del treno', 'erano', 'in un posto segreto'],
  ['Cosa facevano?', 'Pettinavano le capre', 'e intanto', 'non facevano niente'],
  ['Cosa ha detto il primo?', 'Io qui non ci torno più', 'Il primo ha detto:', 'Boh'],
  ['Cosa ha risposto l\'altro?', 'Te l\'avevo detto io', 'L\'altro ha risposto:', 'Va bene'],
  ['Cosa ha detto la gente?', 'Chiamate qualcuno!', 'La gente ha detto:', 'Mah'],
  ['Com\'è finita?', 'Si sono sposati a Las Vegas', 'Ed è finita così:', 'non si sa come']
];
const bg = {
  id: 'biglietti', min: 3, max: 30, name: 'Bigliettini', color: 'sand', meta: 'Da 3 · chi, dove, con chi: storie assurde',
  icon: T.icon('<path d="M20 6h60v26H20zM20 37h60v26H20z"/><path d="M20 68h60v26l-10-7-10 7-10-7-10 7-10-7-10 7z" opacity=".55"/>'),
  rules: '<ol><li>Ognuno risponde a una domanda: <b>chi?</b> con chi? dove? cosa facevano?</li><li>Il foglietto si <b>piega</b> e passa a un altro: nessuno vede cosa c\'è scritto prima.</li><li>Alla fine si apre e si legge <b>ad alta voce</b>: la storia è assurda. Non vince nessuno, si ride e basta.</li></ol><p><b>Ognuno col suo telefono</b>: scrivete tutti insieme e i foglietti sono tanti quanti voi.</p>',
  cosa: 'scrivono tutti insieme dal loro',
  leggi: () => ({ tel: T.on('tel') })
};
bg.inizia = (cfg, nomi, prima) => ({
  cfg, nomi, fase: 'scrivi', q: 0, fogli: cfg.tel ? nomi.length : 1, scritto: nomi.map(() => false), aperto: false,
  turno: prima ? prima.turno : T.rnd(nomi.length), segreto: { t: Array.from({ length: cfg.tel ? nomi.length : 1 }, () => []) }
});
// chi arriva dopo non ha un foglietto: legge con gli altri e scrive dalla prossima
bg.aggiungi = (st, nome) => { st.nomi.push(nome); st.scritto.push(true); };
bg.mancano = st => st.fase !== 'scrivi' ? [] : posti(st).filter(k => k < st.fogli && !via(st, k) && !st.scritto[k]);
// il foglio che si legge: una riga alla volta, a chi entra arrivano solo quelle già lette
const righe = st => { st.storia = st.segreto.t[st.foglio].slice(0, st.riga); return true; };
const gira = st => {
  st.segreto.t.forEach(f => { f[st.q] = f[st.q] || PEZZI[st.q][3]; });
  st.turno = (st.turno + 1) % st.nomi.length; st.aperto = false; st.suono = 'tic';
  if (++st.q < PEZZI.length) { st.scritto = posti(st).map(k => st.cfg.tel && k >= st.fogli); return true; }
  Object.assign(st, { fase: 'leggi', foglio: 0, riga: 1, suono: 'si' });
  return righe(st);
};
const lettore = st => st.foglio % st.nomi.length;
bg.mossa = (st, j, x, capo) => {
  if (st.fase === 'leggi') {
    if (x !== 'ok' || !(capo || j === lettore(st))) return;
    st.suono = 'tic';
    if (st.riga < PEZZI.length) st.riga++; else { st.foglio++; st.riga = 1; }
    if (st.riga === PEZZI.length && st.foglio === st.fogli - 1) { st.finita = true; st.suono = 'vince'; }
    return righe(st);
  }
  if (x === 'salta') return gira(st);
  if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
  const k = j === null ? st.turno : j;
  if (!Array.isArray(x) || x[0] !== 't' || x.length !== 2 || k >= st.fogli && j !== null || st.scritto[k]) return;
  const t = String(x[1]).replace(/\s+/g, ' ').trim().slice(0, LUNGO);
  if (!t) return;
  st.segreto.t[j === null ? 0 : (k + st.q) % st.fogli][st.q] = t;
  if (j === null) return gira(st);
  st.scritto[k] = true;
  return bg.mancano(st).length ? 'resta' : gira(st);
};
bg.scena = (st, j, capo) => {
  if (st.fase === 'leggi') {
    const nome = st.nomi[lettore(st)], mio = j === lettore(st), pieno = st.riga === PEZZI.length;
    const va = pieno ? 'Prossimo foglietto' : 'Apri un\'altra piega';
    return [`<p class="fase giorno">${st.fogli > 1 ? `Foglietto ${st.foglio + 1} di ${st.fogli}: legge ${T.esc(nome)}` : 'Leggete ad alta voce'}</p>
      <ol class="biglietto">${st.storia.map((t, i) => `<li${i === st.riga - 1 ? ' class="ora"' : ''}>${PEZZI[i][2]} <b>${T.esc(t)}</b></li>`).join('')}</ol>`,
    st.finita ? T.fineTasti(capo) : j === null || mio ? `<button class="btn big" id="ok" data-x="ok">${va}</button>`
      : `<p class="tocca">Legge ${T.esc(nome)}</p>${capo ? `<button class="btn alt" id="ok" data-x="ok">${va}</button>` : ''}`,
    // storia lunga: si scende sulla riga appena aperta
    el => { el.querySelector('.stage').classList.add('alto'); scrollTo(0, document.documentElement.scrollHeight); }];
  }
  const [dom, es] = PEZZI[st.q], giro = `<p class="fase giorno">Domanda ${st.q + 1} di ${PEZZI.length}</p>`, chiave = `${st.r}-b${st.q}`;
  if (j === null && !st.aperto) {
    const x = st.nomi[st.turno];
    return [`${giro}<div class="who"><p class="lead">Passa il telefono ${T.ad(x)}</p><p class="n">${T.esc(x)}</p><p>Il foglietto è piegato: scrivi senza far vedere</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
  }
  const manca = k => contano(st, bg.mancano(st).filter(x => x !== k), k === undefined ? 'Ci siete tutti' : 'Manchi solo tu!');
  if (j !== null && st.scritto[j]) return [`${giro}<div class="who"><p class="lead">${j < st.fogli ? 'Piegato! Hai scritto' : 'Scrivono gli altri: tu dalla prossima'}</p><p class="scritto">${j < st.fogli ? T.esc(T.bozza(chiave)[0]) : ''}</p></div>${manca()}`, '<p class="tocca">Il foglietto sta per girare</p>'];
  return [`${giro}${carta('', dom)}<label class="blk scrivo"><span>La tua risposta</span><textarea class="campo" rows="2" maxlength="${LUNGO}" placeholder="${es}" enterkeyhint="done"></textarea></label>${j === null ? '' : manca(j)}`,
    '<button class="btn big" id="ok" disabled>Piega e passa</button>',
    (el, tocca) => {
      const t = el.querySelector('textarea'), ok = el.querySelector('#ok');
      const manda = () => { if (ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; tocca(['t', t.value]); };
      t.value = j === null ? '' : T.bozza(chiave)[0] || ''; ok.disabled = !t.value.trim();
      t.oninput = () => { ok.disabled = !t.value.trim(); if (j !== null) T.bozza(chiave, [t.value]); };
      t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); manda(); } };
      ok.onclick = manda;
      el.querySelector('.stage').classList.add('alto');
    }];
};
T.scena.gioco(bg);
}
