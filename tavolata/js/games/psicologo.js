{
const g = {
  id: 'psicologo', min: 4, max: 30, telefoni: true, entra: true, name: 'Lo psicologo', color: 'ink', meta: 'Da 4 · uno indaga, gli altri seguono una regola segreta', wide: true,
  icon: T.icon('<circle cx="27" cy="55" r="19"/><circle cx="73" cy="55" r="19"/><rect x="40" y="48" width="20" height="8" rx="4"/><rect x="4" y="46" width="10" height="7" rx="3.5"/><rect x="86" y="46" width="10" height="7" rx="3.5"/>'),
  rules: '<ol><li>Si sceglie lo psicologo: si allontana o si tappa le orecchie.</li><li>Gli altri leggono la regola segreta e da quel momento rispondono seguendola.</li><li>Lo psicologo torna e fa domande a chi vuole, per esempio “Che lavoro fai?” o “Di che colore hai le scarpe?”.</li><li>Se qualcuno sbaglia a seguire la regola, gli altri gridano <b>“Psicologo!”</b>: chi ha sbagliato cambia posto con chi vuole. È l’indizio migliore.</li></ol>'
};

// t: { nomi, ids } nella stanza, { r } se la pagina si è ricaricata
g.riprendi = t => g.start(t); g.via = (_, nomi, ids) => g.start({ nomi, ids });
g.start = t => {
  const d = T.deck('psicologo', T.data.psicologo);
  const doc = T.aChi('psicologo');
  const intro = () => T.view(T.screen(g.name,
    `${T.nomiRiga(2)}${T.rete.riga(T.get('psicologo', {}).tel, 'leggono la regola sul loro, lo psicologo no')}<div class="who"><p class="lead">Lo psicologo è</p><p class="n">${doc ? T.esc(doc) : 'chi volete voi'}</p><p>Psicologo: allontanati o tappati le orecchie e chiudi gli occhi.</p></div>`,
    `<button class="btn big" id="sh">Lo psicologo non guarda: mostra la regola</button>`), el => {
    T.rete.tasto(el, '#sh', 'Lo psicologo non guarda: mostra la regola');
    el.querySelector('#sh').onclick = () => {
      T.set('psicologo', { tel: T.on('tel') });
      if (T.on('tel')) T.rete.apri(g, 4, tel); else rule();
    };
  });
  // ognuno col suo telefono: la regola arriva a tutti tranne che allo psicologo, che non deve più uscire
  const tel = (nomi, ids) => {
    const j = nomi.indexOf(T.deck('turno:psicologo', nomi).next());
    r = d.next();
    T.rete.segreti(g, ids, nomi.map((_, k) => k === j
      ? { lead: 'Sei', w: 'lo psicologo', p: 'Fai domande a chi vuoi e scopri la regola segreta.' }
      : { lead: 'La regola segreta', w: r, p: `Lo psicologo è ${nomi[j]}: da ora rispondete seguendo la regola.` }), () => ask(true));
  };
  let r = t && t.r || d.next();
  const rule = () => T.view(T.screen(g.name,
    `<div class="card" style="--c:var(--ink)"><span class="k">Regola segreta</span><span class="t">${T.esc(r)}</span></div><p class="lead">Memorizzatela tutti, poi nascondetela.</p>`,
    `<button class="btn big" id="hd">Nascondi e chiama lo psicologo</button><button class="btn alt" id="ch">Cambia regola</button>`), el => {
    el.querySelector('#hd').onclick = () => ask(false);
    el.querySelector('#ch').onclick = () => { r = d.next(); rule(); };
  });
  const ask = tel => { T.rete.ricorda(g, { r, tel }, !tel); T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Psicologo, tocca a te</p><p class="n">Fai domande e scopri la regola</p><p>Pensi di averla capita? Dilla ad alta voce. Chi sbaglia a rispondere <b>cambia posto</b>.</p></div>`,
    `<button class="btn big" id="rv">Svela la regola</button>`), el => {
    T.inCorso = true;   // indietro la mette in pausa: si riprende dalla home
    el.querySelector('#rv').onclick = () => T.view(T.screen(g.name,
      `<div class="card" style="--c:var(--ink)"><span class="k">La regola era</span><span class="t">${T.esc(r)}</span></div>`,
      `<button class="btn big" id="again">Nuova partita</button>`), e2 => { T.inCorso = null; T.rete.scorda(); e2.querySelector('#again').onclick = () => tel ? T.rete.ancora() : g.start(); });
  }); };
  t && t.r ? ask(!!t.tel) : t && t.ids ? tel(t.nomi, t.ids) : intro();
};

T.add(g);
}
