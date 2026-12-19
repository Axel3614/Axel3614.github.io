{
// Il quiz del compleanno (festa il 27 dicembre 2026): conduce il festeggiato
// dal suo telefono e legge le domande, gli altri rispondono (con le dita o
// alzando la mano), chi indovina prende una caramella. Le domande sono
// cifrate in js/data/compleanno.js perché il sito è pubblico: si aprono con
// la parola segreta e restano su questo telefono (tavolata:festa).
// Dal 28 dicembre la scheda sparisce da sola; poi si toglie tutto
// (docs/compleanno.md).
const FINO = new Date(2026, 11, 28, 6).getTime(); // 28 dicembre alle 6, ora del telefono
const TIPI = {
  4: '4 risposte · al 3, dita su',
  falsa: 'Una è falsa · al 3, dita su',
  libera: 'Risposta libera · alzate la mano'
};
const CARAMELLA = T.icon('<circle cx="50" cy="50" r="21"/><path d="M31 42 8 29v42l23-13zM69 42l23-13v42L69 58z"/>');

const g = {
  id: 'compleanno', name: 'Il quiz del compleanno', tool: true,
  rules: '<ol><li>Leggi la domanda <b>ad alta voce</b>.</li><li>Con 4 risposte, al <b>3</b> tutti alzano le dita insieme: 1, 2, 3 o 4. Con la risposta libera risponde <b>chi alza la mano per primo</b>.</li><li><b>Svela</b>: chi ha indovinato prende una <b>caramella</b>.</li><li>Alla fine vince chi ha <b>più caramelle</b>.</li></ol>'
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
  T.view(T.screen(g.name, `<div class="who"><p class="lead">Il quiz di</p><p class="n">${T.esc(q.nome)}</p><p class="count">${n} domande</p></div>
    <div class="fq-regole">${g.rules}</div>`,
  `<button class="btn big" id="via">${riprendi ? `Riprendi dalla ${i + 1}` : 'Inizia'}</button>${riprendi ? '<button class="btn alt" id="da0">Ricomincia da capo</button>' : ''}`), el => {
    el.querySelector('#via').onclick = () => domanda(q, riprendi ? i : 0);
    if (riprendi) el.querySelector('#da0').onclick = () => domanda(q, 0);
  });
};

const domanda = (q, i) => {
  T.set('festa-i', i); T.inCorso = true;
  const d = q.domande[i], n = q.domande.length, libera = d.t === 'libera';
  T.view(T.screen(g.name, `<div class="domanda"><small><b class="fq-n">${i + 1}/${n}</b> · ${TIPI[d.t]}</small><p>${T.esc(d.q)}</p></div>
    ${libera ? `<p class="fq-box" id="ind" hidden>Indizio: ${T.esc(d.i)}</p>`
    : `<div class="risposte fq" id="rr">${d.r.map((x, k) => `<div class="op"><i>${k + 1}</i><span>${T.esc(x)}</span></div>`).join('')}</div>`}
    <div class="fq-box fq-storia" id="st" hidden>${libera ? `<p class="fq-a">${T.esc(d.a)}</p>` : ''}<p>${T.esc(d.s)}</p><p class="fq-car">Chi ha indovinato prende una caramella</p></div>`,
  `<button class="btn big" id="ok">${libera ? 'Svela' : '3, 2, 1…'}</button>${libera && d.i ? '<button class="btn alt" id="ib">Indizio</button>' : ''}`), el => {
    el.querySelector('.stage').classList.add('alto');
    const ok = el.querySelector('#ok'), ib = el.querySelector('#ib');
    let fase = libera ? 'svela' : 'conta', timer = null;
    const svela = () => {
      fase = 'avanti';
      if (ib) ib.remove();
      if (libera) el.querySelector('#ind').hidden = true; // c'è la risposta: l'indizio non serve più
      if (!libera) { el.querySelectorAll('.op')[d.ok].classList.add('giusta'); el.querySelector('#rr').classList.add('svelato'); }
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
    if (ib) ib.onclick = () => { el.querySelector('#ind').hidden = false; ib.remove(); };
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
