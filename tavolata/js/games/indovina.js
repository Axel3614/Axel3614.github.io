{
// Indovina chi sono (idea di Sebastiano): chi indovina non guarda, il telefono
// lo tengono gli altri. Lui fa domande a cui si risponde solo sì o no; gli
// altri toccano Sì o No, così si contano le domande (e lui sente il suono).
// Edizioni a tema (data/edizioni.js), più "Tutte mescolate" e i vostri
// personaggi. Meno domande servono, più punti.
const MISTO = { k: 'misto', nome: 'Tutte mescolate', c: 'lemon', e: '🎲' };
const VOSTRI = { k: 'vostri', nome: 'I vostri personaggi', c: 'sand', e: '✍️' };
const MIN_VOSTRI = 3;
const edizione = k => k === 'misto' ? MISTO : k === 'vostri' ? VOSTRI : T.data.edizioni.find(e => e.k === k);
const mie = () => T.mie('personaggi');
const domande = ed => ed.k === 'misto' ? T.data.domandeMisto : ed.k === 'vostri' ? T.data.domandeVostri : ed.domande;
// «Tutte mescolate» è per tutti: anime e videogiochi solo se si scelgono
const perTutti = () => T.data.edizioni.filter(e => !e.fan);
const quanti = ed => ed.k === 'misto' ? perTutti().reduce((n, e) => n + e.chi.length, 0) + mie().length
  : ed.k === 'vostri' ? mie().length : ed.chi.length;
// i personaggi come [edizione, nome]: in "Tutte mescolate" ognuno porta la sua
const mazzo = ed => {
  if (ed.k === 'vostri') return T.deck('indovina:vostri', mie().map(n => ['vostri', n]));
  if (ed.k !== 'misto') return T.deck('indovina:' + ed.k, ed.chi.map(n => [ed.k, n]));
  const voci = perTutti().flatMap(e => e.chi.map(n => [e.k, n]));
  return T.deck('indovina:misto', voci.concat(mie().map(n => ['vostri', n])), voci.length);
};
// i punti restano anche se si cambia edizione; si azzerano riaprendo il gioco
let punti = {}, turno = 0;

const g = {
  id: 'indovina', min: 3, max: 30, telefoni: true, entra: true, name: 'Indovina chi sono', color: 'lilac', meta: 'Da 3 · domande sì o no, a edizioni',
  icon: T.icon('<path d="M28 38C28 22 40 12 52 12c14 0 24 10 24 23 0 11-7 16-14 21-5 4-6 6-6 12v4H42v-6c0-9 4-14 11-19 6-4 9-7 9-12 0-6-4-10-10-10-7 0-10 5-10 13z"/><circle cx="49" cy="86" r="8"/>'),
  rules: '<ol><li>Chi indovina <b>non guarda</b>: il telefono lo tengono gli altri, che vedono chi è.</li><li>Fa domande a cui si risponde solo <b>sì</b> o <b>no</b>. Gli altri toccano Sì o No: ogni domanda si conta.</li><li>Quando pensa di saperlo, lo dice. Giusto? <b>Indovinato!</b></li><li>Meno domande servono, <b>più punti</b> si fanno. Poi tocca al prossimo.</li></ol>'
};

g.start = () => { punti = {}; turno = T.rnd(T.players().length || 1); scegli(); };

// ---- l'edizione: carte colorate, un tocco e si parte. tel: la stanza, se siete già ognuno col suo telefono
const scegli = tel => {
  T.inCorso = Object.keys(punti).length ? true : null;
  const c = Object.assign({ lim: 20 }, T.get('indovina', {}));
  const eds = [MISTO, ...T.data.edizioni, ...(mie().length >= MIN_VOSTRI ? [VOSTRI] : [])];
  const carta = (e, i) => `<button class="g ed${i ? '' : ' wide'}" style="--c:var(--${e.c});--i:${i}" data-e="${e.k}"><span class="em" aria-hidden="true">${e.e}</span><b>${T.esc(e.nome)}</b><small>${quanti(e)} ${e.q || 'personaggi'}${e === MISTO ? ', senza anime e videogiochi' : ''}</small></button>`;
  const nuova = mie().length >= MIN_VOSTRI ? '' : `<button class="g ed nuovo" style="--i:${eds.length}" id="scrivi"><span class="em" aria-hidden="true">${VOSTRI.e}</span><b>I vostri personaggi</b><small>Scriveteli voi: la nonna, il prof…</small></button>`;
  T.view(T.screen(g.name, `<div class="set">${tel ? '' : T.nomiRiga(2) + T.rete.riga(c.tel, 'vedono il personaggio sul loro, chi indovina no')}
    <div class="blk"><span>Domande per turno</span>${T.seg('lim', [[10, '10'], [20, '20'], [0, 'Senza limite']], c.lim)}</div>
    <p class="lead scegli">Scegli l'edizione</p>
    <div class="grid">${eds.map(carta).join('')}${nuova}</div>
  </div>`), el => {
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
      const cfg = { lim: +(T.segv('lim') || 0), tel: tel ? true : T.on('tel') }, ed = edizione(b.dataset.e);
      T.set('indovina', cfg);
      if (tel || !cfg.tel) partita(ed, cfg.lim, tel);
      else T.rete.apri(g, 3, (nomi, ids, mio) => { turno = T.rnd(nomi.length); partita(ed, cfg.lim, { nomi, ids, mio }); });
    });
    const s = el.querySelector('#scrivi');
    if (s) s.onclick = () => T.vostre('personaggi');
  });
};

// tel: ognuno col suo telefono, { nomi, ids, mio } dalla stanza (mio: il posto di chi l'ha aperta)
const partita = (ed, lim, tel) => {
  T.inCorso = true;   // anche il primo giro: indietro lo mette in pausa
  const m = mazzo(ed);
  const nomi = tel ? tel.nomi : T.players(), conNomi = nomi.length >= 2;
  const chi = () => nomi[turno % nomi.length];
  // con la stanza il personaggio arriva sul telefono di tutti tranne chi indovina, che riceve le domande per cominciare
  const manda = ([k, nome]) => {
    const e = edizione(k) || ed, j = turno % nomi.length, aiuto = T.shuffle(domande(ed)).slice(0, 3);
    T.rete.segreti(g, tel.ids, nomi.map((_, q) => q === j
      ? { lead: 'Tocca a te indovinare', w: 'Chi sono?', p: `Fai domande sì o no. Per cominciare: ${aiuto.join(' · ')}` }
      : { lead: `${e.e} ${e.nome} · non farlo vedere ${T.ad(chi())} ${chi()}`, w: nome, p: `${chi()} fa domande: rispondete solo sì o no.` }), () => gioca([k, nome]));
  };

  // ---- 1. a chi tocca: lui legge le domande che aiutano, poi dà il telefono
  const passa = () => {
    T.rete.ricorda(g, { ed: ed.k, lim, tel, punti, turno }, !tel);
    if (tel) {
      // chi è arrivato adesso entra in fila, chi è uscito si salta
      T.rete.arrivi(tel.ids, g.max).forEach(([id, x]) => { tel.ids.push(id); nomi.push(x); });
      while (T.rete.via(tel.ids[turno % nomi.length])) turno++;
      return manda(m.next());
    }
    const aiuto = T.shuffle(domande(ed)).slice(0, 4);
    T.view(T.screen(g.name, `<div class="who">${conNomi ? `<p class="lead">Tocca ${T.ad(chi())}</p><p class="n">${T.esc(chi())}</p>` : '<p class="n">Chi indovina?</p>'}
      <p>${conNomi ? 'Non guardare' : 'Chi indovina non guarda'}: il telefono lo tengono gli altri.</p></div>
      <div class="aiuto"><p>Domande per cominciare</p><ul>${aiuto.map(d => `<li>${T.esc(d)}</li>`).join('')}</ul></div>`,
      `<button class="btn big" id="see">Gli altri: mostra chi è</button>`), el => {
      el.querySelector('#see').onclick = () => gioca(m.next());
    });
  };

  // ---- 2. gli altri vedono il personaggio e contano le domande
  const gioca = ([k, nome]) => {
    const e = edizione(k) || ed, tag = m.vostra() ? T.tagVostra : '';
    // chi ha aperto la stanza tocca a lui: il suo telefono non dice chi è
    const io = tel && turno % nomi.length === tel.mio;
    let n = 0, fine = false;
    T.view(T.screen(g.name, `<div class="reveal chi" style="--c:var(--${e.c})"><p>${tag} ${e.e} ${T.esc(e.nome)}</p><p class="w">${io ? '?' : T.esc(nome)}</p>
        <p class="fa">${io ? 'Gli altri lo vedono sul loro telefono: chiedi!' : conNomi ? `Non farlo vedere ${T.ad(chi())} ${T.esc(chi())}!` : 'Non farlo vedere a chi indovina!'}</p></div>
      <div class="conta"><button class="ib" id="meno" aria-label="Togli l'ultima domanda" disabled>−1</button>
        <p><b id="n">${T.odo(0)}</b><span id="nl">${lim ? `domande su ${lim}` : 'domande'}</span></p></div>
      <div class="sino" id="sino"><button class="si" id="si">Sì</button><button class="no" id="no">No</button></div>`,
      `<button class="btn big" id="preso">Indovinato!</button><div class="pair"><button class="btn alt" id="cambia">Non lo conosciamo</button><button class="btn alt" id="resa">Tieni premuto: si arrende</button></div>`), el => {
      el.querySelector('.stage').classList.add('alto');
      const nEl = el.querySelector('#n'), meno = el.querySelector('#meno'), cambia = el.querySelector('#cambia'), resa = el.querySelector('#resa');
      const conta = d => {
        n += d; nEl.innerHTML = T.odo(n, n - d); T.roll(nEl);
        meno.disabled = !n; cambia.disabled = n > 0;
        // finite le domande resta un ultimo tentativo: si dice il nome ad alta voce
        fine = !!lim && n >= lim;
        el.querySelectorAll('.sino button').forEach(b => { b.disabled = fine; });
        el.querySelector('#nl').textContent = fine ? 'domande finite: ultimo tentativo!' : lim ? `domande su ${lim}` : 'domande';
        resa.textContent = fine ? 'Tieni premuto: sbagliato' : 'Tieni premuto: si arrende';
      };
      el.querySelector('#si').onclick = () => { if (fine) return; conta(1); T.tone(784, .1); setTimeout(() => T.tone(1046, .14), 90); T.buzz(25); };
      el.querySelector('#no').onclick = () => { if (fine) return; conta(1); T.tone(220, .22, 'square', .1); T.buzz([30, 40, 30]); };
      meno.onclick = () => { if (n) conta(-1); };
      cambia.onclick = () => { if (!n) (tel ? manda : gioca)(m.next()); };
      el.querySelector('#preso').onclick = () => esito(nome, n, true);
      T.hold(resa, () => esito(nome, n, false, fine));
    });
  };

  // ---- 3. com'è andata, i punti e la classifica
  const esito = (nome, n, preso, finite) => {
    const p = preso ? Math.max(1, (lim || 20) + 1 - n) : 0;
    if (conNomi && p) { punti[chi()] = (punti[chi()] || 0) + p; T.inCorso = true; }
    if (preso) { [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110)); T.buzz(60); }
    else { T.tone(300, .5, 'sawtooth', .15); T.buzz([300, 100, 300]); }
    const lista = Object.entries(punti).sort((a, b) => b[1] - a[1]), top = lista.length ? lista[0][1] : 0;
    const titolo = preso ? (n ? `Indovinato in ${n} ${n === 1 ? 'domanda' : 'domande'}!` : 'Indovinato al volo!')
      : finite ? 'Domande finite: era' : `Niente da fare${conNomi ? ' per ' + T.esc(chi()) : ''}: era`;
    T.view(T.screen(g.name, `<div class="who"><p class="lead">${titolo}</p><p class="n">${T.esc(nome)}</p>
      ${conNomi && p ? `<p class="pti">+${p} punti ${T.ad(chi())} ${T.esc(chi())}</p>` : ''}</div>
      ${conNomi && lista.length ? `<ul class="res">${lista.map(([x, v]) => `<li class="${v === top ? 'y' : ''}">${T.esc(x)} <b class="num">${v}</b></li>`).join('')}</ul>` : ''}`,
    `<button class="btn big" id="ok">${conNomi ? `Tocca ${T.ad(nomi[(turno + 1) % nomi.length])} ${T.esc(nomi[(turno + 1) % nomi.length])}` : 'Tocca al prossimo'}</button><button class="btn alt" id="ed">Cambia edizione</button>`), el => {
      el.querySelector('#ok').onclick = () => { turno++; passa(); };
      el.querySelector('#ed').onclick = () => { turno++; scegli(tel); };
    });
  };

  passa();
};

// la pagina si è ricaricata: gli stessi punti, tocca a chi toccava (con un personaggio nuovo)
g.riprendi = d => { punti = d.punti; turno = d.turno; partita(edizione(d.ed) || MISTO, d.lim, d.tel); };
g.via = (d, nomi, ids, mio) => { punti = {}; turno = T.rnd(nomi.length); partita(edizione(d.ed) || MISTO, d.lim, { nomi, ids, mio }); };
T.add(g);
}
