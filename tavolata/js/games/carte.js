{
const left = d => `<p class="count">${d.left()} carte nuove su ${d.size}</p>`;

// gioco a carte semplice: una carta, "Prossima", senza ripetizioni. Con g.voto(carta, nomi)
// (Propenso, Questa o quella) anche ognuno col suo telefono: l'interruttore sulla prima
// carta, poi ogni carta arriva a tutti e si vota dal proprio (l'utente, 2026-12-21)
const cardGame = g => {
  if (g.voto) g.telefoni = g.entra = true;
  // ripresa: chi ha aperto la stanza e ha ricaricato la pagina (T.rete.torna)
  g.riprendi = t => g.start(t);
  g.via = (_, nomi, ids) => g.start({ nomi, ids });
  g.start = ripresa => {
    const d = T.mazzo(g.id, g.key);
    let tel = null;   // con più telefoni: { nomi, ids }
    const vota = item => { T.rete.aggiorna(tel); T.rete.ricorda(g, tel); T.rete.voto(g, tel.ids, g.voto(item, tel.nomi), (v, html) => T.view(T.screen(g.name, g.render(item, '', true) + html, '<button class="btn big" id="nx">Prossima</button>'), el => {
      el.querySelector('#nx').onclick = () => { T.tone(660, .06); vota(d.next()); };
    })); };
    if (ripresa) { tel = ripresa; return vota(d.next()); }
    const show = primo => {
      const item = d.next(), on = primo && g.voto;
      T.view(T.screen(g.name, (on ? T.rete.riga(T.get(g.id + ':tel', false), '', 'Gli altri inquadrano un QR e votano dal loro') : '') + g.render(item, d.vostra() ? T.tagVostra : '') + left(d), `<button class="btn big" id="nx">Prossima</button>`), el => {
        el.querySelector('#nx').onclick = () => {
          if (on) T.set(g.id + ':tel', T.on('tel'));
          if (on && T.on('tel')) return T.rete.apri(g, 2, (nomi, ids) => { tel = { nomi, ids }; vota(item); });
          T.tone(660, .06); show();
        };
        if (on) T.rete.tasto(el, '#nx', 'Prossima');
      });
    };
    show(true);
  };
  T.add(g);
};

cardGame({
  id: 'propenso', min: 2, max: 30, key: 'propenso', name: 'Chi è più propenso', color: 'coral', meta: 'Tutti · al tre si indica',
  icon: T.icon('<circle cx="50" cy="50" r="17"/><path d="M50 3l9 24H41zM97 50l-24 9V41zM3 50l24-9v18zM50 97l-9-24h18z"/>'),
  rules: '<ol><li>Leggete la carta ad alta voce.</li><li>Al tre, tutti indicano chi è più propenso a farlo.</li><li>Chi riceve più dita si difende, o racconta l’aneddoto che tutti stanno pensando.</li></ol><p><b>Ognuno col suo telefono</b>: la carta arriva a tutti, si vota dal telefono e tutti vedono chi ha votato chi.</p>',
  render: (t, tag, votato) => `<div class="card" style="--c:var(--coral)">${tag}<span class="k">Chi è più propenso a…</span><span class="t">${T.esc(t)}?</span></div>${votato ? '' : '<p class="lead">1… 2… 3… indicate!</p>'}`,
  voto: (t, nomi) => ({ q: `Chi è più propenso a ${t}?`, nomi })
});

cardGame({
  id: 'nonho', min: 2, max: 30, key: 'nonho', name: 'Non ho mai', color: 'lilac', meta: 'Tutti · cinque dita a testa',
  icon: T.icon('<rect x="12" y="22" width="13" height="46" rx="6.5"/><rect x="29" y="8" width="13" height="56" rx="6.5"/><rect x="46" y="4" width="13" height="60" rx="6.5"/><rect x="63" y="12" width="13" height="52" rx="6.5"/><rect x="12" y="50" width="72" height="46" rx="20"/>'),
  rules: '<ol><li>Tutti alzano cinque dita.</li><li>Si legge la carta: chi l’ha fatto davvero abbassa un dito.</li><li>Chi resta senza dita per primo fa un obbligo. Chi abbassa un dito, se vuole, racconta com’è andata.</li></ol>',
  render: (t, tag) => `<div class="card" style="--c:var(--lilac)">${tag}<span class="k">Non ho mai…</span><span class="t">${T.esc(t)}.</span></div><p class="lead">Chi l’ha fatto abbassa un dito.</p>`
});

cardGame({
  id: 'questa', min: 2, max: 30, key: 'questa', name: 'Questa o quella', color: 'sand', meta: 'Tutti · si vota con la mano',
  icon: T.icon('<path d="M50 6a44 44 0 0 0 0 88z"/><path d="M54 6a44 44 0 0 1 0 88z" opacity=".55"/>'),
  rules: '<ol><li>Leggete le due scelte.</li><li>Al tre: mano alzata per quella in alto, mano sul tavolo per quella in basso.</li><li>Chi resta in minoranza spiega perché.</li></ol><p><b>Ognuno col suo telefono</b>: la carta arriva a tutti, si sceglie dal telefono e tutti vedono chi ha scelto cosa.</p>',
  render: ([a, b], tag, votato) => `${tag ? `<p class="lead">${tag}</p>` : ''}<div class="duo"><div>${T.esc(a)}</div><i>oppure</i><div>${T.esc(b)}</div></div>${votato ? '' : '<p class="lead">Mano alzata = sopra · mano giù = sotto</p>'}`,
  voto: ([a, b], nomi) => ({ q: 'Questa o quella?', nomi, o: [a, b], c: [0, 1] })
});

// Obbligo o verità: turni con i nomi, due mazzi
T.add({
  id: 'obbligo', min: 2, max: 30, name: 'Obbligo o verità', color: 'orange', meta: 'A turno · da seduti',
  icon: T.icon('<rect x="8" y="22" width="44" height="62" rx="9" transform="rotate(-12 30 53)"/><rect x="46" y="14" width="44" height="62" rx="9" transform="rotate(10 68 45)" opacity=".6"/>'),
  rules: '<ol><li>A turno, ognuno sceglie obbligo o verità.</li><li>Si legge la carta e si fa, senza scappare.</li><li>Una volta a turno puoi cambiare carta.</li><li>Gli obblighi si fanno tutti stando seduti.</li></ol>',
  start() {
    const dv = T.mazzo('verita', 'verita'), dob = T.mazzo('obblighi', 'obblighi');
    const p = T.players();
    let i = T.rnd(p.length || 1);
    const who = () => p.length ? `<p class="lead">Tocca ${T.ad(p[i % p.length])}</p><p class="say">${T.esc(p[i % p.length])}</p>` : `<p class="say">Obbligo o verità?</p>`;
    // la prima volta anche la riga dei nomi, per metterli o cambiarli
    const choose = primo => T.view(T.screen(this.name, (primo === true ? T.nomiRiga(2) : '') + who(),
      `<div class="actions two" style="padding:0"><button class="btn big" id="ob" style="background:var(--orange)">Obbligo</button><button class="btn big" id="ve" style="background:var(--sky)">Verità</button></div>`), el => {
      el.querySelector('#ob').onclick = () => card('ob', false);
      el.querySelector('#ve').onclick = () => card('ve', false);
    });
    const card = (k, changed) => {
      const ob = k === 'ob', d = ob ? dob : dv, t = d.next();
      T.tone(ob ? 520 : 780, .08);
      T.view(T.screen(this.name, `<div class="card" style="--c:var(--${ob ? 'orange' : 'sky'})">${d.vostra() ? T.tagVostra : ''}<span class="k">${ob ? 'Obbligo' : 'Verità'}${p.length ? ' per ' + T.esc(p[i % p.length]) : ''}</span><span class="t">${T.esc(t)}</span></div>`,
        `<button class="btn big" id="ok">Fatto, prossimo</button>${changed ? '' : '<button class="btn alt" id="ch">Cambia carta</button>'}`), el => {
        el.querySelector('#ok').onclick = () => { i++; choose(); };
        const c = el.querySelector('#ch'); if (c) c.onclick = () => card(k, true);
      });
    };
    choose(true);
  }
});
}
