{
const maxK = n => Math.max(1, Math.floor((n - 1) / 2));
const auto = n => n <= 6 ? 1 : n <= 12 ? 2 : 3;
const all = n => [...Array(n).keys()];

const g = {
  id: 'impostore', min: 3, max: 30, telefoni: true, entra: true, name: 'Impostore', color: 'pink', meta: 'Da 3 a 30 · bluff e parole segrete', wide: true,
  icon: T.icon('<path fill-rule="evenodd" d="M6 30c15-9 29-11 44-11s29 2 44 11c-2 27-15 47-44 51C21 77 8 57 6 30zM20 43a12 8 0 1 0 24 0a12 8 0 1 0-24 0zM56 43a12 8 0 1 0 24 0a12 8 0 1 0-24 0z"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno vede la stessa parola segreta, tranne l’impostore.</li><li>A giro, ognuno dice <b>una parola</b> collegata a quella segreta, senza renderla troppo facile.</li><li>Fino a 6 persone fate <b>due giri</b>, in di più ne basta <b>uno</b>. Poi al tre tutti indicano chi pensano sia l’impostore. Pareggio? Si rivota solo tra loro, e loro non votano.</li><li>Se lo scoprite, l’impostore ha un’ultima possibilità: se indovina la parola, vince lui. Da 10 persone in su no: ha già sentito troppo.</li></ol><p><b>Indizi:</b> l’impostore vede una o due parole collegate a quella segreta (per Pizza, per esempio, «Napoli»). In pochi gli servono, in tanti no.</p><p><b>Undercover:</b> l’impostore riceve una parola simile e non sa di essere l’impostore.</p><p><b>Ognuno col suo telefono</b>: la parola arriva sul proprio telefono, e alla fine si vota dal telefono. Il risultato e l’impostore compaiono su tutti.</p>'
};

// in 3 l'impostore sente due parole e basta: due indizi e due giri. In 16 ne sente una dozzina: niente indizi, un giro solo
g.auto = { ind: [[0, 2], [5, 1], [10, 0]] };
const giri = n => n <= 6 ? 2 : 1, minuti = [[0, 2], [7, 3], [12, 4]];

g.start = () => {
  const c = Object.assign({ n: T.count(3), k: 0, under: false, tel: false }, T.get('imp', {}));
  if (T.players().length >= 3) c.n = T.players().length;
  if (!c.k) c.k = auto(c.n);
  T.view(T.screen(g.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri inquadrano un QR e vedono la parola sul loro</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(3)}
    ${T.quanti('n', c.n, 3, 30)}
    <div class="row"><span>Impostori</span>${T.stepper('k', Math.min(c.k, maxK(c.n)), 1, maxK(c.n))}</div>
    ${T.catRiga()}
    ${T.segAuto("Indizi all'impostore", 'ind', [[0, 'Nessuno'], [1, 'Uno'], [2, 'Due']], c.ind)}
    <label class="row" for="under"><span>Modalità Undercover<small>L'impostore riceve una parola simile e non sa di esserlo</small></span>${T.sw('under', c.under)}</label>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#n').addEventListener('change', () => {
      const n = T.num('n'), o = el.querySelector('#k');
      o.dataset.max = maxK(n); o.textContent = Math.min(auto(n), maxK(n));
    });
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      // k 0: quello consigliato, per quanti siete davvero (nella stanza si sa solo dopo)
      const cfg = { n: T.num('n'), k: T.num('k') === auto(T.num('n')) ? 0 : T.num('k'), ind: +T.segv('ind'), under: T.on('under'), tel: T.on('tel') };
      T.set('imp', cfg);
      if (cfg.tel) T.rete.apri(g, 3, (nomi, ids) => play(cfg, nomi, ids)); else play(cfg);
    };
  });
};

// con più telefoni nomi e ids vengono dalla stanza, in ordine di arrivo
// x: la partita di prima, se la pagina si è ricaricata (g.riprendi)
const play = (cfg, nomi, ids, x) => {
  T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
  const names = nomi || T.names(cfg.n), n = names.length;
  cfg = T.auto(g, cfg, n);
  if (!x) {
    const [cat, word] = T.parole().next(), alt = T.simile(word, cat);
    if (cfg.under) T.vista(alt);   // chi è impostore la vede: non torna
    x = { word, alt, i: 0, ind: cfg.under ? '' : T.indizio(word, cfg.ind), imps: T.shuffle(all(n)).slice(0, Math.min(cfg.k || auto(n), maxK(n))) };
  }
  const { word, alt } = x, imps = new Set(x.imps);
  // gli indizi sono parole collegate, uguali per tutti gli impostori (le vostre parole non ce l'hanno)
  const indizio = x.ind || '', due = cfg.ind > 1;
  let i = x.i;
  const tieni = () => { x.i = i; T.rete.ricorda(g, { cfg, nomi: names, ids, x }, !ids); };
  tieni();

  const pass = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => {
    el.querySelector('#see').onclick = see;
  });

  const see = () => {
    const bad = imps.has(i);
    const hint = !cfg.ind ? '<p>Nessun indizio: ascolta e bluffa.</p>'
      : indizio ? `<p class="indizio">${due ? 'I tuoi indizi' : 'Il tuo indizio'}<b>${T.esc(indizio)}</b></p>`
      : '<p>Questa parola non ha indizi: ascolta e bluffa.</p>';
    const body = bad && !cfg.under
      ? `<div class="reveal" style="--c:var(--sky)"><p>Sei</p><p class="w">l'impostore</p>${hint}</div>`
      : `<div class="reveal" style="--c:var(--sky)"><p>La parola segreta è</p><p class="w">${T.esc(bad ? alt : word)}</p></div>`;
    T.tone(660, .1); // suono e colore uguali per tutti: diversi svelavano l'impostore
    T.view(T.screen(g.name, body + `<p class="lead">Memorizza e non farti vedere.</p>`,
      `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; tieni(); i < n ? pass() : ready(); };
    });
  };

  const ready = () => {
    // chi comincia è a caso tra tutti, se no il primo sarebbe sempre innocente.
    // Solo senza indizio non tocca all'impostore: non saprebbe cosa dire
    if (x.first === undefined) x.first = T.pick(cfg.under || indizio ? all(n) : all(n).filter(k => !imps.has(k)));
    const first = names[x.first];
    i = n; tieni();
    const min = T.perQuanti(minuti, n), timer = `Timer discussione ${min}:00`;
    T.view(T.screen(g.name,
      `<div class="who"><p class="lead">Tutti hanno visto. Comincia</p><p class="n">${T.esc(first)}</p><p>${giri(n) > 1 ? '<b>Due giri</b>, una parola a testa ogni volta' : '<b>Un giro</b>, una parola a testa'}, in senso orario. Poi si vota ${ids ? 'dal telefono' : 'al tre'}.</p></div>`,
      `<button class="btn alt num" id="tm">${timer}</button><button class="btn big" id="rv">${ids ? 'Si vota' : `Svela ${imps.size > 1 ? 'gli impostori' : "l'impostore"}`}</button>`), el => {
      let id = null;
      const tm = el.querySelector('#tm');
      tm.onclick = () => {
        if (id) { clearInterval(id); id = null; tm.textContent = timer; return; }
        let s = min * 60;
        const show = () => { tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · tocca per fermare`; };
        show();
        id = setInterval(() => {
          if (T.fermo()) return;
          s--; show();
          if (s <= 5 && s > 0) T.tone(880, .06, 'square', .1);
          if (s <= 0) { clearInterval(id); id = null; tm.textContent = 'Tempo scaduto: votate!'; T.tone(300, .6, 'sawtooth'); T.buzz([300, 100, 300]); }
        }, 1000);
      };
      el.querySelector('#rv').onclick = ids ? vota : reveal;
      return () => clearInterval(id);
    });
  };

  // con più telefoni si vota dal proprio: il risultato arriva a tutti, poi si svela
  const chi = imps.size > 1 ? 'Chi è un impostore?' : "Chi è l'impostore?";
  const vota = () => T.rete.voto(g, ids, { q: chi, nomi: names, se: true, b: true }, (v, html) => T.view(T.screen(g.name, `<p class="say">${chi}</p>${html}`,
    `<button class="btn big" id="rv">Svela ${imps.size > 1 ? 'gli impostori' : "l'impostore"}</button>`), el => { el.querySelector('#rv').onclick = reveal; }));

  // in pochi l'impostore scoperto ha un'ultima possibilità: prima i nomi, poi la parola
  const tanti = imps.size > 1, erano = tanti ? 'Gli impostori erano' : "L'impostore era", loro = [...imps].map(k => names[k]).join(', ');
  const nomiLoro = `<div class="reveal bad"><p>${erano}</p><p class="w">${T.esc(loro)}</p></div>`;
  const [cosa, quale] = cfg.under ? ['Gli impostori avevano', alt] : indizio ? [due ? 'Gli indizi erano' : "L'indizio era", indizio] : [];
  const ultima = !cfg.under && n < 10;
  const reveal = () => {
    T.inCorso = null; T.rete.scorda();
    T.tone(200, .4, 'sawtooth', .15);
    if (ids) T.rete.finale({ lead: erano, w: loro, bad: true,
      p: ultima ? `Ultima possibilità: se ${tanti ? 'dicono la parola giusta, vincono' : 'dice la parola giusta, vince'} lo stesso.` : `La parola era: ${word}${cosa ? `. ${cosa}: ${quale}` : ''}` });
    if (!ultima) return fine();
    T.view(T.screen(g.name, `${nomiLoro}<div class="who"><p class="n">Ultima possibilità</p><p>${tanti ? 'Se li avete scoperti, dicono' : "Se l'avete scoperto, dice"} ad alta voce qual era la parola. Giusta? ${tanti ? 'Vincono' : 'Vince'} lo stesso.</p></div>`,
      '<button class="btn big" id="pw">Svela la parola</button>'), el => {
      el.querySelector('#pw').onclick = () => {
        if (ids) T.rete.finale({ lead: 'La parola era', w: word, p: cosa ? `${cosa}: ${quale}` : '' });
        fine();
      };
    });
  };
  const fine = () => {
    T.view(T.screen(g.name,
      `${nomiLoro}
       <div class="reveal" style="--c:var(--sky)"><p>La parola era</p><p class="w">${T.esc(word)}</p>${cosa ? `<p>${cosa}: <b>${T.esc(quale)}</b></p>` : ''}</div>`,
      `<button class="btn big" id="again">Nuova parola</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => ids ? T.rete.ancora() : play(cfg);
      el.querySelector('#set').onclick = g.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in see()
  const segreto = j => imps.has(j) && !cfg.under
    ? { lead: 'Sei', w: "l'impostore", p: !cfg.ind ? 'Nessun indizio: ascolta e bluffa.' : indizio ? `${due ? 'I tuoi indizi' : 'Il tuo indizio'}: ${indizio}` : 'Questa parola non ha indizi: ascolta e bluffa.' }
    : { lead: 'La parola segreta è', w: imps.has(j) ? alt : word };
  if (i >= n) ready(); else if (ids) T.rete.segreti(g, ids, names.map((_, j) => segreto(j)), ready); else pass();
};

g.riprendi = d => play(d.cfg, d.nomi, d.ids, d.x);
g.via = (d, nomi, ids) => play(d.cfg, nomi, ids);
T.add(g);
}
