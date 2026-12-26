{
// Il quiz del compleanno (festa il 27 dicembre 2026): conduce il festeggiato
// dal suo telefono e legge le domande, gli altri rispondono (dal loro telefono,
// o con le dita), chi indovina prende una caramella. Le domande sono
// cifrate in js/data/compleanno.js perché il sito è pubblico: si aprono con
// la parola segreta e restano su questo telefono (tavolata:festa).
// Dal 28 dicembre la scheda sparisce da sola; poi si toglie tutto
// (docs/compleanno.md).
const FINO = new Date(2026, 11, 28, 6).getTime(); // 28 dicembre alle 6, ora del telefono
const TIPI = {
  4: '4 risposte · al 3, dita su',
  falsa: 'Una è falsa · al 3, dita su'
};
const CARAMELLA = T.icon('<circle cx="50" cy="50" r="21"/><path d="M31 42 8 29v42l23-13zM69 42l23-13v42L69 58z"/>');

const g = {
  id: 'compleanno', name: 'Il quiz del compleanno', tool: true, min: 2, max: 30,
  rules: '<ol><li>Chi conduce legge la domanda <b>ad alta voce</b> e tocca <b>Via</b>.</li><li>La domanda appare <b>su tutti i telefoni</b>: avete <b>10 secondi</b> per scegliere.</li><li>Chi indovina prende una <b>caramella</b>.</li><li>Alla fine vince chi ne ha <b>di più</b>.</li></ol>'
};

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// stessi passi di scripts/cifra-compleanno.mjs; parola sbagliata = decrypt che fallisce
const decifra = async parola => {
  const { sale, iv, dati } = T.data.compleanno;
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(parola.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
  const chiave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(sale), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(iv) }, chiave, b64(dati))));
};

// le domande aperte valgono finché non cambiano (nuova cifratura = nuovo iv);
// la parola resta su questo telefono, così le domande nuove si riaprono da sole
const valido = () => { const q = T.get('festa'); return q && q.iv === T.data.compleanno.iv ? q : null; };
const apri = async parola => {
  const q = await decifra(parola);
  q.iv = T.data.compleanno.iv; T.set('festa', q); T.set('festa-pw', parola);
  return q;
};

const opzioni = r => r.map((x, k) => `<div class="op"><i>${k + 1}</i><span>${T.esc(x)}</span></div>`).join('');

const chiave = () => T.view(T.screen(g.name, `<div class="who"><p class="lead">Solo per chi conduce</p></div>
  <form class="set" id="f"><label class="blk" for="pw"><span>Parola segreta</span><input class="campo" id="pw" type="password" autocomplete="off" autocapitalize="none" enterkeyhint="go"></label>
  <p class="msg" id="msg" role="status"></p></form>`,
`<button class="btn big" type="submit" form="f">Apri</button>`, false), el => {
  const pw = el.querySelector('#pw'), msg = el.querySelector('#msg');
  pw.focus();
  el.querySelector('#f').onsubmit = async e => {
    e.preventDefault();
    if (!pw.value.trim()) { msg.textContent = 'Scrivi la parola segreta.'; return; }
    try { intro(await apri(pw.value)); }
    catch (err) { msg.textContent = 'Parola sbagliata: riprova.'; pw.select(); }
  };
});

const intro = q => {
  T.inCorso = null;
  const n = q.domande.length, i = Math.min(T.get('festa-i', 0), n);
  const riprendi = i > 0 && i < n;
  // una partita coi telefoni rimasta a metà: se ne aprisse un'altra, le caramelle si perderebbero
  const torna = T.rete.torna(), mia = torna && torna.testo === `Riprendi ${g.name}`;
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Il quiz di</p><p class="n">${T.esc(q.nome)}</p><p class="count">${n} domande</p></div>
    <div class="fq-regole">${g.rules}</div>`,
  `<button class="btn big" id="stanza">${mia ? 'Riprendi la partita' : 'Ognuno col suo telefono'}</button><button class="btn alt" id="via">${riprendi ? `Un telefono solo: riprendi dalla ${i + 1}` : 'Con un telefono solo'}</button>${riprendi ? '<button class="btn alt" id="da0">Un telefono solo: da capo</button>' : ''}`), el => {
    el.querySelector('#stanza').onclick = () => mia ? torna.fn() : T.scena.apri(g, {});
    el.querySelector('#via').onclick = () => domanda(q, riprendi ? i : 0);
    if (riprendi) el.querySelector('#da0').onclick = () => domanda(q, 0);
  });
};

const domanda = (q, i) => {
  T.set('festa-i', i); T.inCorso = true;
  const d = q.domande[i], n = q.domande.length;
  T.view(T.screen(g.name, `<div class="domanda"><small><b class="fq-n">${i + 1}/${n}</b> · ${TIPI[d.t]}</small><p>${T.esc(d.q)}</p></div>
    <div class="risposte fq" id="rr">${opzioni(d.r)}</div>
    <div class="fq-box fq-storia" id="st" hidden><p>${T.esc(d.s)}</p><p class="fq-car">Chi ha indovinato prende una caramella</p></div>`,
  '<button class="btn big" id="ok">3, 2, 1…</button>'), el => {
    el.querySelector('.stage').classList.add('alto');
    const ok = el.querySelector('#ok');
    let fase = 'conta', timer = null;
    const svela = () => {
      fase = 'avanti';
      el.querySelectorAll('.op')[d.ok].classList.add('giusta'); el.querySelector('#rr').classList.add('svelato');
      const st = el.querySelector('#st');
      st.hidden = false;
      [523, 659, 784].forEach((f, k) => setTimeout(() => T.tone(f, .14), k * 100)); T.buzz(60);
      ok.textContent = i + 1 < n ? 'Prossima domanda' : 'Fine del quiz';
      st.scrollIntoView({ block: 'nearest' });
    };
    // al 3 tutti alzano le dita insieme: i numeri sul tasto, poi Svela
    const conta = () => {
      fase = 'attesa'; ok.disabled = true;
      let s = 3;
      const tic = () => { ok.textContent = s; T.tone(600, .1); };
      tic();
      timer = setInterval(() => {
        s--;
        if (s > 0) return tic();
        clearInterval(timer); timer = null;
        T.tone(900, .25); T.buzz(80);
        ok.textContent = 'Svela'; ok.disabled = false; fase = 'svela';
      }, 800);
    };
    ok.onclick = () => {
      if (fase === 'conta') conta();
      else if (fase === 'svela') svela();
      else if (fase === 'avanti') i + 1 < n ? domanda(q, i + 1) : fine(q);
    };
    return () => clearInterval(timer);
  });
};

const fine = q => {
  T.inCorso = null; T.set('festa-i', 0);
  [523, 659, 784, 1046, 1318].forEach((f, k) => setTimeout(() => T.tone(f, .16), k * 120)); T.buzz([80, 60, 160]);
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Fine del quiz!</p><p class="n vince">Contate le caramelle</p>
    <p class="fq-fine">Chi ne ha di più conosce ${T.esc(q.nome)} meglio di tutti.</p></div>`,
  `<button class="btn big" id="casa">Torna ai giochi</button><button class="btn alt" id="da0">Ricomincia</button>`), el => {
    el.querySelector('#casa').onclick = T.indietro;
    el.querySelector('#da0').onclick = () => domanda(q, 0);
  });
};

g.start = async () => {
  let q = valido();
  if (!q && T.get('festa-pw')) { try { q = await apri(T.get('festa-pw')); T.set('festa-i', 0); } catch (e) { /* parola cambiata: si richiede */ } }
  q ? intro(q) : chiave();
};

// ---- ognuno col suo telefono (l'utente, 2026-12-26: «io cliccavo un bottone, a loro spuntava la domanda e poi avevano il
// timer»), sul motore di scena.js. Lo stato arriva a tutti: la domanda ci entra solo al Via, la risposta giusta e le scelte
// degli altri solo a Svela, la storia mai (la racconta chi conduce, che la legge dalle sue domande)
const TEMPO = 10000;
const mie = () => T.get('festa').domande;   // solo sul telefono di chi conduce
const via = (st, k) => (st.via || []).includes(k);
const chiGioca = st => st.nomi.map((_, k) => k).filter(k => k !== st.capo);
const nomi = (st, l) => T.elenco(l.map(k => T.esc(st.nomi[k])));
const leggi = (st, i) => { Object.assign(st, { fase: 'leggi', i, d: null, e: null, fine: null, fatto: st.nomi.map(() => false) }); st.segreto = { s: st.nomi.map(() => null) }; return true; };
const chiudi = st => { st.fase = 'chiuso'; st.fine = null; st.suono = 'tempo'; return true; };
g.inizia = (cfg, nomi) => { const q = T.get('festa'), st = { cfg, nomi, chi: q.nome, quante: q.domande.length, punti: nomi.map(() => 0) }; leggi(st, 0); return st; };
g.aggiungi = (st, x) => { st.nomi.push(x); st.punti.push(0); st.fatto.push(false); if (st.segreto.s) st.segreto.s.push(null); };
g.privato = (st, j) => st.segreto.s ? st.segreto.s[j] ?? null : null;
g.mancano = st => st.fase === 'scegli' ? chiGioca(st).filter(k => !via(st, k) && !st.fatto[k]) : [];
// il suono di chi ha indovinato e di chi no
g.qui = (st, j) => ({ fase: st.fase, suono: st.suono && st.fase === 'esito' && j !== st.capo ? st.e.s[j] === st.e.ok ? 'si' : 'no' : st.suono });
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'scegli') {
    if (x === 'tempo') return chiudi(st);
    if (x === 'piu' && capo) { st.fine += TEMPO; return 'resta'; }
    const [, s] = /^s ([0-3])$/.exec(x) || [];
    if (!s || j < 0 || j === st.capo) return;
    st.segreto.s[j] = +s; st.fatto[j] = true;
    return g.mancano(st).length ? 'resta' : chiudi(st);
  }
  if (!capo) return;
  const d = mie()[st.i];
  if (st.fase === 'leggi' && x === 'via') { Object.assign(st, { fase: 'scegli', capo: j, d: { q: d.q, r: d.r }, dura: TEMPO, fine: Date.now() + TEMPO, suono: 'si' }); return true; }
  if (st.fase === 'chiuso' && x === 'svela') {
    st.e = { ok: d.ok, s: st.segreto.s }; st.segreto = {}; st.fase = 'esito'; st.suono = 'si';
    chiGioca(st).forEach(k => { if (st.e.s[k] === d.ok) st.punti[k]++; });
    return true;
  }
  if (st.fase !== 'esito' || x !== 'avanti') return;
  if (st.i + 1 < st.quante) return leggi(st, st.i + 1);
  st.fase = 'fine'; st.finita = true; st.suono = 'vince';
  return true;
};
const caramelle = n => `${n} ${n === 1 ? 'caramella' : 'caramelle'}`;
const classifica = (st, j) => `<ul class="res fq-cl">${chiGioca(st).sort((a, b) => st.punti[b] - st.punti[a]).map(k => `<li class="${k === j ? 'y' : ''}">${T.esc(st.nomi[k])} <b>${st.punti[k]}</b></li>`).join('')}</ul>`;
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
g.scena = (st, j, capo) => {
  const testa = `<p class="fase giorno">Domanda ${st.i + 1} di ${st.quante}</p>`, chi = T.esc(st.chi), carta = d => `<div class="domanda"><p>${T.esc(d.q)}</p></div>`;
  if (st.fase === 'leggi') {
    if (!capo) return [`${testa}<div class="who corto"><p class="lead">Ascoltate</p><p class="n">${chi}</p><p>La domanda arriva qui: avrete <b>10 secondi</b></p></div>${st.i ? classifica(st, j) : ''}`, '<p class="tocca">Tenetevi pronti</p>'];
    const d = mie()[st.i], fuori = st.nomi.map((_, k) => k).filter(k => via(st, k));
    return [`${testa}${carta(d)}<div class="risposte fq">${opzioni(d.r)}</div><p class="nota">Leggi ad alta voce. Rispondono in <b>${st.nomi.length - 1 - fuori.length}</b>${fuori.length ? `<br>Fuori: ${nomi(st, fuori)}` : ''}</p>`, '<button class="btn big" id="via" data-x="via">Via! 10 secondi</button>', alto];
  }
  if (st.fase === 'scegli') return [`${testa}<div class="timer" data-fine></div>${carta(st.d)}
    <div class="risposte fq" data-vivo>${capo ? opzioni(st.d.r) : st.d.r.map((x, k) => `<button data-x="s ${k}" aria-pressed="${st.mio === k}"><i>${k + 1}</i><span>${T.esc(x)}</span></button>`).join('')}</div>${capo ? T.contano(st, g.mancano(st), '') : ''}`,
  capo ? '<button class="btn alt" id="piu" data-x="piu">Altri 10 secondi</button>' : `<p class="tocca" data-vivo>${st.fatto[j] ? 'Preso! Puoi ancora cambiare' : 'Scegli!'}</p>`, alto];
  if (st.fase === 'chiuso') {
    const no = chiGioca(st).filter(k => !st.fatto[k] && !via(st, k));
    if (capo) return [`${testa}${carta(st.d)}<div class="risposte fq">${opzioni(st.d.r)}</div><p class="nota">${no.length ? `Senza risposta: <b>${nomi(st, no)}</b>` : '<b>Hanno risposto tutti</b>'}</p>`, '<button class="btn big" id="svela" data-x="svela">Svela la risposta</button>', alto];
    return [`${testa}<div class="who"><p class="lead">${st.fatto[j] ? 'Hai scelto' : 'Tempo scaduto'}</p><p class="n fq-mia">${st.fatto[j] ? T.esc(st.d.r[st.mio]) : 'Non hai risposto'}</p></div>`, `<p class="tocca">${chi} sta per svelarla…</p>`];
  }
  if (st.fase === 'fine') {
    const max = Math.max(0, ...chiGioca(st).map(k => st.punti[k])), l = max ? chiGioca(st).filter(k => st.punti[k] === max) : [];
    return [`<div class="who"><p class="lead">${l.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n vince">${l.length ? nomi(st, l) : 'nessuno'}</p><p>${l.length ? `Con <b>${caramelle(max)}</b>` : ''}</p></div>${classifica(st, j)}`, T.fineTasti(capo), alto];
  }
  // svelata: chi ha detto cosa, quella giusta per prima
  const { ok, s } = st.e, riga = k => { const l = chiGioca(st).filter(q => s[q] === k); return `<div class="op${k === ok ? ' giusta' : ''}"><span>${T.esc(st.d.r[k])}<small>${l.length ? nomi(st, l) : 'Nessuno'}</small></span></div>`; };
  const altre = `<div class="risposte fq">${st.d.r.map((_, k) => k).filter(k => k !== ok).map(riga).join('')}</div>`, no = chiGioca(st).filter(k => (s[k] ?? null) === null);
  const muti = no.length ? `<p class="nota">Senza risposta: ${nomi(st, no)}</p>` : '';
  if (capo) return [`${testa}<div class="risposte fq">${riga(ok)}</div><div class="fq-box fq-storia"><p>${T.esc(mie()[st.i].s)}</p></div>${altre}${muti}`,
    `<button class="btn big" id="avanti" data-x="avanti">${st.i + 1 < st.quante ? 'Prossima domanda' : 'Chi ha vinto?'}</button>`, alto];
  const bene = s[j] === ok;
  return [`${testa}<div class="who corto${bene ? '' : ' falso'}"><p class="n">${bene ? 'Giusto!' : no.includes(j) ? 'Niente risposta' : 'Sbagliato'}</p><p>${bene ? 'Prendi una caramella!<br>' : ''}Le tue caramelle: <b>${st.punti[j]}</b></p></div><div class="risposte fq">${riga(ok)}</div>${altre}${muti}`, `<p class="tocca">Ascoltate ${chi}</p>`, alto];
};

// chi entra nella stanza cerca il gioco in T.games; non sta in nessun gruppo della home e, da strumento (tool), non lo
// contano né «Scegli tu!» né «Da provare»: gli altri non lo vedono finché non si apre la stanza
T.scena.gioco(g);

// la scheda in cima alla home, fino al 28 dicembre (main.js), ma solo sul
// telefono che ha aperto il quiz: gli altri non sanno nemmeno che c'è
T.festa = {
  visibile: (ora = Date.now()) => ora < FINO,
  scheda: () => {
    if (!T.festa.visibile() || !T.get('festa-pw')) return '';
    const q = valido();
    return `<button class="festa" id="festa">${CARAMELLA}<span><b>${q ? `Il quiz di ${T.esc(q.nome)}` : 'Il quiz del compleanno'}</b><small>La festa del 27 dicembre</small></span></button>`;
  },
  apri: () => T.open(g),
  // la prima volta: la parola segreta scritta in «Cerca un gioco», poi Invio
  prova: async (parola, fatto) => {
    if (!T.festa.visibile() || parola.trim().length < 4) return;
    try { await apri(parola); } catch (e) { return; } // una ricerca qualunque: niente
    fatto(); T.festa.apri();
  }
};
}
