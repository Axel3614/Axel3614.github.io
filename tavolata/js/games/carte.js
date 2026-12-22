{
const left = d => `<p class="count">${d.left()} carte nuove su ${d.size}</p>`;

// gioco a carte semplice: una carta, "Prossima", senza ripetizioni. Con g.voto(carta, nomi)
// (Propenso, Questa o quella) anche ognuno col suo telefono: l'interruttore sulla prima
// carta, poi ogni carta arriva a tutti e si vota dal proprio (l'utente, 2026-12-21)
const cardGame = g => {
  if (g.voto) {
    g.telefoni = g.entra = true;
    // ripresa: chi ha aperto la stanza e ha ricaricato la pagina (T.rete.torna)
    g.riprendi = t => g.start(t);
    g.via = (_, nomi, ids) => g.start({ nomi, ids });
  }
  g.start = ripresa => {
    const d = T.mazzo(g.id, g.key);
    let tel = null;   // con più telefoni: { nomi, ids }
    const vota = item => { T.rete.aggiorna(tel); T.rete.ricorda(g, tel); T.rete.voto(g, tel.ids, g.voto(item, tel.nomi), (v, html) => T.view(T.screen(g.name, g.render(item, '', true) + html, '<button class="btn big" id="nx">Prossima</button>'), el => {
      el.querySelector('#nx').onclick = () => { T.tone(660, .06); vota(d.next()); };
    })); };
    if (ripresa) { tel = ripresa; return vota(d.next()); }
    const show = primo => {
      const item = d.next(), on = primo && (g.voto || g.scena);
      T.view(T.screen(g.name, (on ? T.rete.riga(T.get(g.id + ':tel', false), '', g.invito || 'Gli altri inquadrano un QR e votano dal loro') : '') + g.render(item, d.vostra() ? T.tagVostra : '') + left(d), `<button class="btn big" id="nx">Prossima</button>`), el => {
        el.querySelector('#nx').onclick = () => {
          if (on) T.set(g.id + ':tel', T.on('tel'));
          if (on && T.on('tel') && g.scena) return T.scena.apri(g, {});
          if (on && T.on('tel')) return T.rete.apri(g, 2, (nomi, ids) => { tel = { nomi, ids }; vota(item); });
          T.tone(660, .06); show();
        };
        if (on) T.rete.tasto(el, '#nx', 'Prossima');
      });
    };
    show(true);
  };
  g.scena ? T.scena.gioco(g) : T.add(g);
};

cardGame({
  id: 'propenso', min: 2, max: 30, key: 'propenso', name: 'Chi è più propenso', color: 'coral', meta: 'Tutti · al tre si indica',
  icon: T.icon('<circle cx="50" cy="50" r="17"/><path d="M50 3l9 24H41zM97 50l-24 9V41zM3 50l24-9v18zM50 97l-9-24h18z"/>'),
  rules: '<ol><li>Leggete la carta ad alta voce.</li><li>Al tre, tutti indicano chi è più propenso a farlo.</li><li>Chi riceve più dita si difende, o racconta l’aneddoto che tutti stanno pensando.</li></ol><p><b>Ognuno col suo telefono</b>: la carta arriva a tutti, si vota dal telefono e tutti vedono chi ha votato chi.</p>',
  render: (t, tag, votato) => `<div class="card" style="--c:var(--coral)">${tag}<span class="k">Chi è più propenso a…</span><span class="t">${T.esc(t)}?</span></div>${votato ? '' : '<p class="lead">1… 2… 3… indicate!</p>'}`,
  voto: (t, nomi) => ({ q: `Chi è più propenso a ${t}?`, nomi })
});

// Non ho mai, ognuno col suo telefono: si risponde tutti, poi si vede chi l'ha fatto e l'app abbassa le dita
const DITA = 5;
const carta = st => {
  const d = T.mazzo('nonho', 'nonho');
  st.carta = d.next(); st.vostra = d.vostra(); st.viste = [['nonho', st.carta]]; st.risp = st.nomi.map(() => -1); st.fase = 'carta';
  return true;
};
const mano = n => `<span class="mano-dita" aria-label="${n} dita">${'●'.repeat(n)}${'○'.repeat(DITA - n)}</span>`;
const nonho = {
  inizia: (cfg, nomi) => { const st = { cfg, nomi, dita: nomi.map(() => DITA) }; carta(st); return st; },
  aggiungi: (st, nome) => { st.nomi.push(nome); st.dita.push(DITA); st.risp.push(st.fase === 'carta' ? -1 : 0); },
  mancano: st => st.fase === 'carta' ? st.risp.flatMap((x, j) => x < 0 && !(st.via || []).includes(j) ? [j] : []) : [],
  mossa(st, j, x) {
    if (st.fase === 'esito') return x === 'altra' && carta(st);
    if (j >= 0 && (x === 'si' || x === 'no')) st.risp[j] = x === 'si' ? 1 : 0; else if (x !== 'salta') return;
    if (x !== 'salta' && nonho.mancano(st).length) return 'resta';
    st.risp.forEach((y, k) => { if (y === 1) st.dita[k]--; });
    st.fase = 'esito'; st.suono = 'si';
    if (st.dita.some(n => n <= 0)) { st.finita = true; st.suono = 'vince'; }
    return true;
  },
  scena(st, j, capo) {
    const testo = `<div class="card" style="--c:var(--lilac);min-height:0">${st.vostra ? T.tagVostra : ''}<span class="k">Non ho mai…</span><span class="t">${T.esc(st.carta)}.</span></div>`;
    if (st.fase === 'carta') {
      const mio = st.risp[j], fatti = st.risp.filter(x => x >= 0).length;
      return [`${testo}<p class="lead">Ti ${st.dita[j] === 1 ? 'resta un dito' : 'restano'} ${mano(st.dita[j] | 0)}</p>${mio < 0 ? '' : `<p class="nota">Hai detto <b>${mio ? 'l’ho fatto' : 'mai'}</b></p>`}`,
        mio < 0 ? '<div class="pair"><button class="btn big" id="si" data-x="si">L’ho fatto</button><button class="btn big alt" id="no" data-x="no">Mai</button></div>' : `<p class="tocca" data-vivo>${fatti} su ${st.nomi.length} hanno risposto</p>`];
    }
    const chi = st.nomi.filter((_, k) => st.risp[k] === 1).map(x => `<b>${T.esc(x)}</b>`), senza = st.nomi.filter((_, k) => st.dita[k] <= 0).map(T.esc);
    return [`${testo}<p class="say piccolo">${!chi.length ? 'Nessuno l’ha fatto!' : chi.length === st.nomi.length ? 'L’avete fatto tutti!' : `L’${chi.length > 1 ? 'hanno' : 'ha'} fatto ${chi.join(', ')}`}</p>
      <ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${st.risp[k] === 1 ? 'y' : ''}">${T.esc(x)} ${mano(Math.max(0, st.dita[k] | 0))}</li>`).join('')}</ul>
      ${senza.length ? `<p class="nota"><b>${senza.join(' e ')}</b>: finite le dita! Obbligo scelto dagli altri.</p>` : ''}`,
    st.finita ? T.fineTasti(capo) : '<button class="btn big" id="nx" data-x="altra">Prossima</button>'];
  }
};
cardGame({
  id: 'nonho', min: 2, max: 30, key: 'nonho', name: 'Non ho mai', color: 'lilac', meta: 'Tutti · cinque dita a testa',
  icon: T.icon('<rect x="12" y="22" width="13" height="46" rx="6.5"/><rect x="29" y="8" width="13" height="56" rx="6.5"/><rect x="46" y="4" width="13" height="60" rx="6.5"/><rect x="63" y="12" width="13" height="52" rx="6.5"/><rect x="12" y="50" width="72" height="46" rx="20"/>'),
  rules: '<ol><li>Tutti alzano cinque dita.</li><li>Si legge la carta: chi l’ha fatto davvero abbassa un dito.</li><li>Chi resta senza dita per primo fa un obbligo. Chi abbassa un dito, se vuole, racconta com’è andata.</li></ol><p><b>Ognuno col suo telefono</b>: rispondete dal vostro, poi si vede chi l’ha fatto. Le dita le conta l’app.</p>',
  invito: 'Rispondete dal vostro: le dita le conta l’app', ...nonho,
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
const tocca = (st, x) => {
  const d = x === 'ob' ? T.mazzo('obblighi', 'obblighi') : T.mazzo('verita', 'verita');
  st.tipo = x; st.testo = d.next(); st.vostra = d.vostra(); st.viste = [[x === 'ob' ? 'obblighi' : 'verita', st.testo]]; st.suono = 'tic';
  return true;
};
T.scena.gioco({
  id: 'obbligo', min: 2, max: 30, name: 'Obbligo o verità', color: 'orange', meta: 'A turno · da seduti',
  icon: T.icon('<rect x="8" y="22" width="44" height="62" rx="9" transform="rotate(-12 30 53)"/><rect x="46" y="14" width="44" height="62" rx="9" transform="rotate(10 68 45)" opacity=".6"/>'),
  rules: '<ol><li>A turno, ognuno sceglie obbligo o verità.</li><li>Si legge la carta e si fa, senza scappare.</li><li>Una volta a turno puoi cambiare carta.</li><li>Gli obblighi si fanno tutti stando seduti.</li></ol>',
  inizia: (cfg, nomi) => ({ cfg, nomi, tocca: T.rnd(nomi.length || 1), tipo: '', primo: true }),
  aggiungi: (st, nome) => { st.nomi.push(nome); },
  mossa(st, j, x) {
    if (x === 'salta' || (x === 'ok' && st.tipo && T.tua(st, j))) { st.tocca = st.nomi.length ? T.dopo(st, st.tocca) : 0; st.tipo = ''; st.cambiata = st.primo = false; return true; }
    if (!T.tua(st, j)) return;
    if (!st.tipo) return (x === 'ob' || x === 've') && tocca(st, x);
    if (x === 'cambia' && !st.cambiata) { st.cambiata = true; return tocca(st, st.tipo); }
  },
  scena(st, j) {
    const chi = st.nomi[st.tocca], mia = T.tua(st, j), ob = st.tipo === 'ob';
    // la prima volta anche la riga dei nomi e dei telefoni, per metterli o cambiarli
    if (!st.tipo) return [`${T.scena.primo(st, j, 'Ognuno sceglie dal suo, la carta la vedono tutti')}${chi ? `<p class="lead">Tocca ${T.ad(chi)}</p><p class="say">${T.esc(chi)}</p>` : '<p class="say">Obbligo o verità?</p>'}`,
      mia ? T.scena.tasti(st, j, '<div class="actions two" style="padding:0"><button class="btn big" id="ob" data-x="ob" style="background:var(--orange)">Obbligo</button><button class="btn big" id="ve" data-x="ve" style="background:var(--sky)">Verità</button></div>') : '<p class="tocca">Obbligo o verità?</p>',
      T.scena.monta(T.cur)];
    return [`<div class="card" style="--c:var(--${ob ? 'orange' : 'sky'})">${st.vostra ? T.tagVostra : ''}<span class="k">${ob ? 'Obbligo' : 'Verità'}${chi ? ' per ' + T.esc(chi) : ''}</span><span class="t">${T.esc(st.testo)}</span></div>`,
      mia ? `<button class="btn big" id="ok" data-x="ok">Fatto, prossimo</button>${st.cambiata ? '' : '<button class="btn alt" id="ch" data-x="cambia">Cambia carta</button>'}` : T.toccaRiga(st)];
  },
  start() { T.scena.solo(this, this.inizia({}, T.players())); }
});
}
