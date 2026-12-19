{
const maxK = n => Math.max(1, Math.floor((n - 1) / 2));
const auto = n => n <= 6 ? 1 : n <= 12 ? 2 : 3;
const all = n => [...Array(n).keys()];

const g = {
  id: 'impostore', min: 3, max: 30, telefoni: true, name: 'Impostore', color: 'pink', meta: 'Da 3 a 30 · bluff e parole segrete', wide: true,
  icon: T.icon('<path fill-rule="evenodd" d="M6 30c15-9 29-11 44-11s29 2 44 11c-2 27-15 47-44 51C21 77 8 57 6 30zM20 43a12 8 0 1 0 24 0a12 8 0 1 0-24 0zM56 43a12 8 0 1 0 24 0a12 8 0 1 0-24 0z"/>'),
  rules: '<ol><li>Il telefono passa a tutti: ognuno vede la stessa parola segreta, tranne l’impostore.</li><li>A giro, ognuno dice <b>una parola</b> collegata a quella segreta, senza renderla troppo facile.</li><li>Dopo uno o due giri, al tre tutti indicano chi pensano sia l’impostore.</li><li>Se lo scoprite, l’impostore ha un’ultima possibilità: se indovina la parola, vince lui.</li></ol><p><b>Indizio:</b> l’impostore vede una parola collegata a quella segreta (per Pizza, per esempio, «Forno a legna»).</p><p><b>Undercover:</b> l’impostore riceve una parola simile e non sa di essere l’impostore.</p>'
};

g.start = () => {
  const c = Object.assign({ n: T.count(3), k: 0, cat: 'Tutte', under: false, hint: true, tel: false }, T.get('imp', {}));
  if (T.players().length >= 3) c.n = T.players().length;
  if (!c.k) c.k = auto(c.n);
  const cats = Object.keys(T.categorie());
  T.view(T.screen(g.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Gli altri entrano col codice e vedono la parola sul loro</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(3)}
    ${T.quanti('n', c.n, 3, 30)}
    <div class="row"><span>Impostori</span>${T.stepper('k', Math.min(c.k, maxK(c.n)), 1, maxK(c.n))}</div>
    <div class="blk"><span>Categoria</span>${T.seg('cat', [['Tutte', 'Tutte'], ...cats.map(k => [k, k])], cats.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <label class="row" for="hint"><span>Indizio all'impostore<small>Vede una parola collegata a quella segreta</small></span>${T.sw('hint', c.hint)}</label>
    <label class="row" for="under"><span>Modalità Undercover<small>L'impostore riceve una parola simile e non sa di esserlo</small></span>${T.sw('under', c.under)}</label>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#n').addEventListener('change', () => {
      const n = T.num('n'), o = el.querySelector('#k');
      o.dataset.max = maxK(n); o.textContent = Math.min(auto(n), maxK(n));
    });
    el.querySelector('#go').onclick = () => {
      const cfg = { n: T.num('n'), k: T.num('k'), cat: T.segv('cat') || 'Tutte', hint: T.on('hint'), under: T.on('under'), tel: T.on('tel') };
      T.set('imp', cfg);
      if (cfg.tel) T.rete.apri(g, 3, (nomi, ids) => play(cfg, nomi, ids)); else play(cfg);
    };
  });
};

// con più telefoni nomi e ids vengono dalla stanza, in ordine di arrivo
const play = (cfg, nomi, ids) => {
  const names = nomi || T.names(cfg.n), n = names.length;
  const CAT = T.categorie();
  // categoria sparita (le vostre parole tolte sotto le 5): se ne prende una a caso
  const cat = cfg.cat === 'Tutte' || !CAT[cfg.cat] ? T.pick(Object.keys(CAT)) : cfg.cat;
  const list = CAT[cat];
  const word = T.deck('imp:' + cat, list).next();
  const alt = T.pick(list.filter(w => w !== word));
  const imps = new Set(T.shuffle(all(n)).slice(0, Math.min(cfg.k, maxK(n))));
  // l'indizio è una parola collegata, uguale per tutti gli impostori (le vostre parole non ce l'hanno)
  const indizio = cfg.hint && !cfg.under ? T.indizio(word) : '';
  let i = 0;

  const pass = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${T.esc(names[i])}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => {
    el.querySelector('#see').onclick = see;
  });

  const see = () => {
    const bad = imps.has(i);
    const hint = !cfg.hint ? '<p>Nessun indizio: ascolta e bluffa.</p>'
      : indizio ? `<p class="indizio">Il tuo indizio<b>${T.esc(indizio)}</b></p>`
      : '<p>Questa parola non ha indizi: ascolta e bluffa.</p>';
    const body = bad && !cfg.under
      ? `<div class="reveal bad"><p>Sei</p><p class="w">l'impostore</p>${hint}</div>`
      : `<div class="reveal" style="--c:var(--sky)"><p>La parola segreta è</p><p class="w">${T.esc(bad ? alt : word)}</p></div>`;
    T.tone(660, .1); // uguale per tutti: un suono diverso svelava l'impostore
    T.view(T.screen(g.name, body + `<p class="lead">Memorizza e non farti vedere.</p>`,
      `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; i < n ? pass() : ready(); };
    });
  };

  const ready = () => {
    const pool = cfg.under ? all(n) : all(n).filter(x => !imps.has(x));
    const first = names[T.pick(pool)];
    T.view(T.screen(g.name,
      `<div class="who"><p class="lead">Tutti hanno visto. Comincia</p><p class="n">${T.esc(first)}</p><p>Una parola a testa, in senso orario. Poi si vota al tre.</p></div>`,
      `<button class="btn alt num" id="tm">Timer discussione 2:00</button><button class="btn big" id="rv">Svela ${imps.size > 1 ? 'gli impostori' : "l'impostore"}</button>`), el => {
      let id = null;
      const tm = el.querySelector('#tm');
      tm.onclick = () => {
        if (id) { clearInterval(id); id = null; tm.textContent = 'Timer discussione 2:00'; return; }
        let s = 120;
        const show = () => { tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · tocca per fermare`; };
        show();
        id = setInterval(() => {
          s--; show();
          if (s <= 5 && s > 0) T.tone(880, .06, 'square', .1);
          if (s <= 0) { clearInterval(id); id = null; tm.textContent = 'Tempo scaduto: votate!'; T.tone(300, .6, 'sawtooth'); T.buzz([300, 100, 300]); }
        }, 1000);
      };
      el.querySelector('#rv').onclick = reveal;
      return () => clearInterval(id);
    });
  };

  const reveal = () => {
    T.tone(200, .4, 'sawtooth', .15);
    T.view(T.screen(g.name,
      `<div class="reveal bad"><p>${imps.size > 1 ? 'Gli impostori erano' : "L'impostore era"}</p><p class="w">${[...imps].map(x => T.esc(names[x])).join(', ')}</p></div>
       <div class="reveal" style="--c:var(--sky)"><p>La parola era</p><p class="w">${T.esc(word)}</p>${cfg.under ? `<p>Gli impostori avevano: <b>${T.esc(alt)}</b></p>` : indizio ? `<p>L'indizio era: <b>${T.esc(indizio)}</b></p>` : ''}</div>`,
      `<button class="btn big" id="again">Nuova parola</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => play(cfg, nomi, ids);
      el.querySelector('#set').onclick = g.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in see()
  const segreto = j => imps.has(j) && !cfg.under
    ? { lead: 'Sei', w: "l'impostore", p: !cfg.hint ? 'Nessun indizio: ascolta e bluffa.' : indizio ? `Il tuo indizio: ${indizio}` : 'Questa parola non ha indizi: ascolta e bluffa.', cattivo: true }
    : { lead: 'La parola segreta è', w: imps.has(j) ? alt : word };
  if (ids) T.rete.segreti(g, ids, names.map((_, j) => segreto(j)), ready); else pass();
};

T.add(g);
}
