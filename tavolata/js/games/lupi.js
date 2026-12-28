{
// Lupi: il villaggio con i lupi travestiti da abitanti (la famiglia di giochi
// "Mafia", con nomi e ruoli nostri: js/data/ruoli.js). Uno fa il narratore: non
// gioca, tiene il telefono e legge le frasi grandi. L'app distribuisce i ruoli,
// gli dice chi chiamare e chi è chi, e tiene il conto di notti, voti, poteri e
// vincitori. Tutti i ruoli insieme si provano con prove/prova-lupi-ruoli.cjs.
const RUOLI = T.data.ruoli, GRUPPI = T.data.ruoliGruppi, SPECIALI = GRUPPI.flatMap(([, l]) => l);
const eLupo = r => RUOLI[r].p === 'l';
const Su = s => s[0].toUpperCase() + s.slice(1);
const e = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l.join('');
const ATTESA = 5;   // secondi di attesa quando si chiama chi è fuori
const maxL = n => Math.max(1, Math.floor((n - 1) / 3));
// come nella scatola di Lupus: due lupi da 8 giocatori, tre da 16
const autoL = n => Math.min(maxL(n), n < 8 ? 1 : n < 16 ? 2 : 3);

// i ruoli consigliati: [da quanti giocatori, ruolo], i più facili per primi
const CONSIGLIATI = [[5, 'veggente'], [5, 'medico'], [8, 'cacciatore'], [9, 'strega'], [11, 'sindaco'], [13, 'cupido'], [15, 'principe'], [17, 'signora'], [19, 'gemello']];
const consigliati = n => CONSIGLIATI.filter(([da]) => n >= da).map(([, r]) => r);
// ruoli che senza un altro non funzionano: si accendono insieme (il presidente
// senza guardia del corpo esce per forza alla seconda notte: lo conoscono tutti)
const SERVE = { apprendista: 'veggente', stregone: 'veggente', inquisitore: 'setta', presidente: 'guardia' };
// c'è in ogni partita (l'utente, 2026-12-28), come almeno un lupo
const FISSO = 'medico', colFisso = l => l.includes(FISSO) ? l : [...l, FISSO];
const nomeR = r => r === 'gemello' ? 'Gemelli' : RUOLI[r].nome;
const posti = l => l.reduce((s, r) => s + (r === 'gemello' ? 2 : 1), 0);

// chi c'è in una partita di n persone con L lupi: i ruoli accesi, poi lupi e
// abitanti semplici. Se sono più dei posti ne escono alcuni a caso: al massimo
// due terzi dei posti (qualche abitante ci vuole) e uno solo che gioca contro
// tutti, due da 12 in su
const pesca = (n, L, scelti) => {
  const accesi = colFisso(scelti), branco = accesi.filter(eLupo), altri = accesi.filter(r => !eLupo(r)), liberi = n - L;
  const lupi = branco.length > L ? T.shuffle([...branco, ...Array(L).fill('lupo')]).slice(0, L) : branco;
  const troppi = posti(altri) > liberi, max = troppi ? Math.ceil(liberi * 2 / 3) : liberi, soli = !troppi ? 9 : n < 12 ? 1 : 2;
  let presi = [];
  (troppi ? T.shuffle(altri) : altri).forEach(r => {
    const con = [...new Set([...presi, SERVE[r] || r, r])];
    if (posti(colFisso(con)) <= max && con.filter(x => RUOLI[x].p === 's').length <= soli) presi = con;
  });
  const mazzo = [...lupi, ...Array(L - lupi.length).fill('lupo'), ...presi.flatMap(r => r === 'gemello' ? [r, r] : [r])];
  return [...mazzo, ...Array(n - mazzo.length).fill('abitante')];
};

const g = {
  id: 'lupi', min: 6, max: 21, telefoni: true, name: 'Lupi', color: 'lilac', meta: 'Da 6 · un narratore e un villaggio di sospetti',
  icon: T.icon('<defs><mask id="luna-lupi"><rect width="100" height="100" fill="#fff"/><circle cx="70" cy="34" r="30" fill="#000"/></mask></defs><circle cx="46" cy="54" r="38" mask="url(#luna-lupi)"/>'),
  rules: `<ol><li>Uno fa il <b>narratore</b>: non gioca, tiene il telefono e legge le frasi.</li><li>Gli altri guardano in segreto il loro <b>ruolo</b>. Quelli speciali sono ${SPECIALI.length}: scegliete voi quali. <b>Un lupo e il medico</b> ci sono sempre.</li><li><b>Di notte</b> occhi chiusi: il narratore chiama i lupi, che indicano chi eliminare, poi gli altri ruoli. La prima notte non esce nessuno.</li><li><b>Di giorno</b> si vota chi buttare fuori. Pareggio? Si rivota solo tra loro, e loro non votano. Il villaggio vince se trova tutti i lupi, i lupi se diventano tanti quanti gli altri.</li></ol><p><b>Ognuno col suo telefono</b>: il ruolo sul proprio telefono. Di giorno il narratore può far votare dai telefoni.</p>`
};

// la riga dei ruoli nelle impostazioni e il suo foglio. accesi: quelli scelti,
// null = i consigliati per quanti siete
const testoRuoli = (accesi, n) => !accesi ? `Consigliati: ${consigliati(n).map(nomeR).join(', ')}`
  : accesi.length < 2 ? 'Solo il medico, con lupi e abitanti' : accesi.length === SPECIALI.length ? 'A sorpresa, tra tutti'
  : `${accesi.length} accesi: ${accesi.map(nomeR).join(', ')}`;
const scegli = (accesi, n, L, cambia) => T.sheet(`<h3>Chi c'è nel villaggio?</h3>
  <div class="seg"><button data-v="c">Consigliati</button><button data-v="s">A sorpresa</button></div><p id="r-n" role="status"></p>
  ${GRUPPI.map(([t, l]) => `<h4>${t}</h4><div class="scelte ruolini">${l.map(r => `<button data-r="${r}"><i aria-hidden="true">${RUOLI[r].em}</i>${nomeR(r)}</button>`).join('')}</div>`).join('')}
  <div class="piede"><p id="r-fa" aria-live="polite">Tocca un ruolo: si accende e qui leggi <b>cosa fa</b>.</p><button class="btn" data-close>Fatto</button></div>`, 'Chi c\'è nel villaggio?', s => {
  const su = () => accesi || consigliati(n);
  const disegna = () => {
    const l = su(), troppi = posti(l.filter(r => !eLupo(r))) > n - L || l.filter(eLupo).length > L;
    s.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', l.includes(b.dataset.r)));
    s.querySelector('[data-v=c]').setAttribute('aria-pressed', !accesi);
    s.querySelector('[data-v=s]').setAttribute('aria-pressed', l.length === SPECIALI.length);
    s.querySelector('#r-n').innerHTML = `Accesi: <b>${l.length}</b>. ${troppi ? 'Sono più dei posti: ogni partita ne pesca alcuni <b>a caso</b>.' : 'Gli altri sono semplici abitanti.'}`;
    cambia(accesi);
  };
  s.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    const r = b.dataset.r, l = su(), via = l.includes(r) && r !== FISSO;
    if (r === FISSO) T.vieta('Il medico c\'è <b>sempre</b>');
    else accesi = SPECIALI.filter(x => via ? l.includes(x) && x !== r && SERVE[x] !== r : l.includes(x) || x === r || x === SERVE[r]);
    s.querySelector('#r-fa').innerHTML = `${T.figura(r, 'mini')}<b>${b.lastChild.textContent}</b> ${RUOLI[r].fa}`;
    disegna();
  });
  s.querySelector('[data-v=c]').onclick = () => { accesi = null; disegna(); };
  s.querySelector('[data-v=s]').onclick = () => { accesi = SPECIALI.slice(); disegna(); };
  disegna();
});

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 7, l: 0, ruoli: null, svela: true, narr: '' }, T.get('lupi', {}));
  const p = T.players(), conNomi = p.length >= 6;
  if (conNomi && !p.includes(c.narr)) c.narr = p[0];
  const n0 = conNomi ? p.length - 1 : Math.max(5, Math.min(20, c.n));
  let accesi = c.ruoli && colFisso(c.ruoli.filter(r => SPECIALI.includes(r)));
  T.view(T.screen(g.name, `<div class="set">
    <label class="row" for="tel"><span>Ognuno col suo telefono<small>Inquadrano un QR e vedono il ruolo sul loro. Chi fa il narratore lo scegliete lì</small></span>${T.sw('tel', c.tel)}</label>
    ${T.nomiRiga(6)}
    ${conNomi
      ? `<div class="blk un-tel"><span>Chi fa il narratore?<small>Non gioca: tiene il telefono e legge</small></span>${T.seg('narr', p.map(x => [x, x]), c.narr)}</div>`
      : `<div class="row"><span>Giocatori<small>Senza contare il narratore</small></span>${T.stepper('n', n0, 5, 20)}</div>`}
    <div class="row"><span>Lupi</span>${T.stepper('l', Math.min(c.l || autoL(n0), maxL(n0)), 1, maxL(n0))}</div>
    <div class="row nomi"><span>Ruoli speciali<small id="ruoli-t">${testoRuoli(accesi, n0)}</small></span><button class="btn alt" id="ruoli">Scegli</button></div>
    <label class="row" for="svela"><span>Svela il ruolo di chi esce</span>${T.sw('svela', c.svela)}</label>
  </div>`, `<button class="btn big" id="go">Distribuisci i ruoli</button>`), el => {
    const nn = el.querySelector('#n'), quanti = () => nn ? T.num('n') : n0;
    const scrivi = () => { el.querySelector('#ruoli-t').textContent = testoRuoli(accesi, quanti()); };
    if (nn) nn.addEventListener('change', () => { const n = quanti(), o = el.querySelector('#l'); o.dataset.max = maxL(n); o.textContent = autoL(n); scrivi(); });
    el.querySelector('#ruoli').onclick = () => scegli(accesi, quanti(), T.num('l'), x => { accesi = x; scrivi(); });
    T.rete.tasto(el, '#go', 'Distribuisci i ruoli');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const narr = conNomi ? T.segv('narr') : '';
      const names = conNomi ? p.filter(x => x !== narr) : T.names(T.num('n'));
      // l 0: i lupi consigliati, per quanti siete davvero (nella stanza si sa solo dopo)
      const cfg = { n: names.length, l: T.num('l') === autoL(names.length) ? 0 : T.num('l'), ruoli: accesi, svela: T.on('svela'), narr, tel: T.on('tel') };
      T.set('lupi', cfg);
      // la partita gira sul telefono del narratore: se non è chi apre, la stanza passa a lui con questi dati (corti: rete.js, PASSA)
      const dati = { l: cfg.l, r: accesi && SPECIALI.map(r => +accesi.includes(r)).join(''), s: +cfg.svela };
      if (cfg.tel) T.rete.apri({ ...g, passa: dati }, g.min, g.guida(dati));
      else play(cfg, names);
    };
  });
};

const COL = { v: 'sky', l: 'red', a: 'orange', s: 'lemon' };
// chi vince, oltre ai ruoli che vincono da soli
const FINE = { villaggio: ['Vince', 'il villaggio'], lupi: ['Vincono', 'i lupi'], amanti: ['Vincono', 'gli innamorati'], nessuno: ['Non resta', 'nessuno'] };

// ids: con più telefoni, i telefoni di chi gioca (senza quello del narratore)
// x: la partita di prima, se la pagina si è ricaricata (g.riprendi)
const play = (cfg, names, ids, x) => {
  const n = names.length, tutti = names.map((_, j) => j), L = Math.min(cfg.l || autoL(n), maxL(n));
  const mazzo = x ? x.mazzo : pesca(n, L, cfg.ruoli || consigliati(n)), ruolo = x ? x.ruolo : T.shuffle(mazzo), nato = x ? x.nato : ruolo.slice(), vivo = x ? x.vivo : names.map(() => true);
  const nm = j => T.esc(names[j]), B = j => `<b>${nm(j)}</b>`, BB = l => e(l.map(B));
  const vivi = () => tutti.filter(j => vivo[j]), tranne = j => vivi().filter(x => x !== j);
  const lupiVivi = () => vivi().filter(j => eLupo(ruolo[j])), prede = () => vivi().filter(j => !eLupo(ruolo[j]));
  const chi = r => vivi().find(j => ruolo[j] === r);   // undefined se nessuno in gioco ce l'ha
  const parte = j => RUOLI[ruolo[j]].p, un = j => RUOLI[ruolo[j]].un;

  // quello che resta da una notte all'altra: poteri ancora da usare, trappole, innamorati…
  const st = x ? x.st : {
    vita: true, morte: true, gatto: true, buio: true, vigile: true, dispetto: true, medium: true, santa: true, pace: true, corona: true, saggio: true,
    incubi: 2, frecce: 2, colpi: 2, scudate: 0, salvato: -1, zitto: -1, trappola: -1, mira: -1, tonto: -1, nuovo: -1, tosto: 0,
    benzina: [], amanti: [], setta: tutti.filter(j => ruolo[j] === 'setta'), rabbia: false, senza: false, perso: false, eredita: ''
  };
  let { notteN, s, coda, voti, vinto } = x || { notteN: 0, s: {}, coda: [], voti: 1, vinto: '' };   // s: le scelte di stanotte
  // il nome sulla carta di chi ha una taglia o una tomba: uno a caso, mai il
  // presidente (se esce è finita) e per la taglia mai un lupo
  const nomeSu = r => mazzo.includes(r) ? T.pick(tutti.filter(j => ![r, 'presidente'].includes(ruolo[j]) && (r === 'ladro' || !eLupo(ruolo[j])))) : -1;
  const taglia = x ? x.taglia : nomeSu('taglie'), tomba = x ? x.tomba : nomeSu('ladro');
  // salvata a ogni notte, alba e voto: chiusa la pagina, il narratore riprende da lì
  const tieni = (dove, ...a) => T.rete.ricorda(g, { cfg, names, ids, x: { mazzo, ruolo, nato, vivo, st, notteN, s, coda, voti, vinto, taglia, tomba, i, dove, a } }, !ids);
  // perché adesso il potere di j non funziona ('' se funziona)
  const spento = j => s.incubo === j ? 'Ha un <b>incubo</b>: stanotte niente potere. Fai no con la testa.'
    : st.senza && parte(j) === 'v' ? 'Il villaggio ha cacciato il <b>saggio</b>: niente più poteri. Fai no con la testa.' : '';
  T.inCorso = true;

  // ---- 1. i ruoli: il telefono passa a tutti tranne il narratore
  // cosa sa in più chi riceve il ruolo: [scritta, persone]
  const sa = j => {
    const r = ruolo[j], altri = f => tutti.filter(x => x !== j && f(ruolo[x]));
    return eLupo(r) ? ['Gli altri lupi', altri(eLupo)] : r === 'gemello' ? ['L\'altro gemello', altri(x => x === r)]
      : r === 'taglie' ? ['Il tuo bersaglio', [taglia]] : r === 'ladro' ? ['Il nome', [tomba]] : ['', []];
  };
  let i = x ? x.i : 0;
  T.figure(mazzo);
  const passa = () => { tieni('passa'); T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${nm(i)}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = mostra; }); };
  const mostra = () => {
    const r = RUOLI[ruolo[i]], [t, l] = sa(i);
    T.tone(660, .1); // suono e colore uguali per tutti: diversi svelerebbero i lupi
    T.view(T.screen(g.name, `<div class="reveal con-fig" style="--c:var(--lilac)">${T.figura(ruolo[i])}<p>Sei</p><p class="w${r.nome.length > 12 ? ' lunga' : ''}">${r.nome}</p><p class="fa">${r.fa}</p>
      ${l.length ? `<p class="fa">${t}: <b>${l.map(nm).join(', ')}</b></p>` : ''}</div><p class="lead">Memorizza e non farti vedere.</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; i < n ? passa() : alNarratore(); };
    });
  };
  const alNarratore = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Tutti hanno il loro ruolo. Ora il telefono va</p><p class="n">${cfg.narr ? T.esc(cfg.narr) : 'al narratore'}</p><p>Da qui in poi lo guarda solo il narratore.</p></div>`,
    `<button class="btn big" id="ok">Sono il narratore</button>`), el => { el.querySelector('#ok').onclick = inizio; });

  // ---- schermate del narratore: la frase da leggere, cosa fare, chi è chi
  const segni = j => [[st.amanti, '💘'], [st.setta, '🕯️'], [st.benzina, '🔥'], [[st.trappola], '🐾'], [[st.mira], '🏹']].map(([l, x]) => l.includes(j) ? ' ' + x : '').join('');
  const elenco = cl => `<ul class="ruoli${cl}">${tutti.map(j => `<li class="${vivo[j] ? '' : 'fuori'}" style="--c:var(--${ruolo[j] === 'abitante' ? 'sand' : COL[parte(j)]})"><b>${nm(j)}</b>${segni(j)}<span>${nato[j] !== ruolo[j] ? RUOLI[nato[j]].nome + ' → ' : ''}${RUOLI[ruolo[j]].nome}</span></li>`).join('')}</ul>`;
  // i bottoni da toccare: le persone (off: quelle che non si può), più eventuali risposte ([valore, testo, classe])
  const scelte = (chi, off = -1, extra = []) => (chi.length ? `<div class="scelte">${chi.map(j => `<button data-j="${j}" aria-pressed="false"${j === off ? ' disabled' : ''}>${nm(j)}</button>`).join('')}</div>` : '')
    + (extra.length ? `<div class="scelte">${extra.map(([v, t, cl]) => `<button data-j="${v}" aria-pressed="false"${cl ? ` class="${cl}"` : ''}>${t}</button>`).join('')}</div>` : '');
  // fn(scelta, basta): una persona o una risposta (sotto zero); con max 2 un
  // elenco, e basta dice se sono abbastanza
  const tocca = (el, fn, min = 1, max = 1) => {
    const bs = [...el.querySelectorAll('.scelte button')];
    let su = [];
    bs.forEach(b => b.onclick = () => {
      const v = +b.dataset.j;
      su = max < 2 || v < 0 ? [v] : su.includes(v) ? su.filter(x => x !== v) : [...su.filter(x => x >= 0), v].slice(-max);
      bs.forEach(x => x.setAttribute('aria-pressed', su.includes(+x.dataset.j)));
      fn(max < 2 ? v : su, su[0] < 0 || su.length >= min);
    });
  };
  const narra = (fase, leggi, extra, tasto, mount) => T.view(T.screen(g.name,
    `<p class="fase ${fase.startsWith('Notte') ? 'notte' : 'giorno'}">${fase}</p><div class="leggi">${leggi}</div>${extra}<details class="dt"><summary>Chi è chi (solo per il narratore)</summary>${elenco('')}</details>`,
    tasto), el => { el.querySelector('.stage').classList.add('alto'); return mount(el); });

  // un passo della notte: legge, (se serve) si tocca chi indicano, avanti. I
  // passi sono funzioni: si preparano quando ci si arriva, con quello che è
  // successo in quelli prima (null: stanotte non serve)
  const corri = (passi, k, dopo) => {
    if (k >= passi.length) return dopo();
    const p = passi[k]();
    if (!p) return corri(passi, k + 1, dopo);
    const serve = !!(p.scelta || p.opzioni), tasto = p.tasto || 'Avanti';
    narra(`Notte ${notteN}`, p.leggi, `${p.nota ? `<p class="nota">${p.nota}</p>` : ''}${serve ? scelte(p.scelta || [], p.off, p.opzioni) : ''}<div id="esito" aria-live="polite">${p.mostra || ''}</div>`,
      `<button class="btn big" id="ok"${serve ? ' disabled' : ''}>${tasto}</button>`, el => {
        const ok = el.querySelector('#ok');
        tocca(el, (v, basta) => {
          ok.disabled = !basta;
          if (p.set) p.set(v);
          if (p.esito) el.querySelector('#esito').innerHTML = basta ? p.esito(v) : '';
        }, p.min, p.max);
        ok.onclick = () => corri(passi, k + 1, dopo);
        // chi è fuori si chiama lo stesso: il tasto aspetta qualche secondo da solo,
        // così il narratore non va avanti di colpo (e nessuno capisce niente)
        if (!p.aspetta) return;
        let t = p.aspetta, id = null;
        const conta = () => { ok.textContent = `Aspetta ${t}…`; };
        ok.disabled = true; conta();
        id = setInterval(() => {
          if (--t > 0) return conta();
          clearInterval(id); id = null; ok.disabled = false; ok.textContent = tasto;
        }, 1000);
        return () => clearInterval(id);
      });
  };

  // ---- 2. prima di cominciare: chi c'è nel villaggio lo sanno tutti (chi è chi, no)
  const inizio = () => {
    tieni('inizio');
    const diversi = [...new Set(mazzo)], quanti = r => mazzo.filter(x => x === r).length, pres = chi('presidente');
    const voce = r => r === 'lupo' ? `<b>${quanti(r) > 1 ? `${quanti(r)} lupi` : 'un lupo'}</b>` : r === 'abitante' ? quanti(r) > 1 ? `${quanti(r)} abitanti` : 'un abitante'
      : r === 'gemello' ? 'i due gemelli' : eLupo(r) ? `<b>${RUOLI[r].un}</b>` : RUOLI[r].un;
    narra('Si comincia', `Nel villaggio ci sono ${e(diversi.map(voce))}.${pres >= 0 ? ` Il presidente è ${B(pres)}: se esce, il villaggio perde.` : ''}`,
      `<details class="dt"><summary>Cosa fanno i ruoli</summary><ul class="cosa">${diversi.map(r => `<li><b>${RUOLI[r].em} ${RUOLI[r].nome}</b> ${RUOLI[r].fa}</li>`).join('')}</ul></details>`,
      `<button class="btn big" id="ok">Comincia la notte</button>`, el => { el.querySelector('#ok').onclick = notte; });
  };

  // ---- 3. la notte: chi si chiama, in ordine
  const notte = () => {
    tieni('notte');
    notteN++;
    T.tone(196, .5, 'sine', .15);
    s = { vittime: [], case: [], curata: -1, salvato: -1, scudo: -1, veleno: -1, ospite: -1, incubo: -1, trappola: -1, preda: -1, sparo: -1, tiro: -1, adepto: -1, rogo: -1, zitto: -1, torna: -1, fuoco: false, gatto: false, buio: false, doppio: false };
    const prima = notteN === 1;
    let aperti = '';   // chi ha gli occhi aperti adesso: la prossima frase comincia facendoglieli chiudere
    const chiudi = () => { const a = aperti; aperti = ''; return a ? `${a}, ${/^(Lupi|Innamorati)$/.test(a) ? 'chiudete' : 'chiudi'} gli occhi. ` : ''; };
    const fermo = nota => ({ nota, aspetta: ATTESA });
    const usato = () => fermo('L\'ha già usato: <b>leggi lo stesso</b> e aspetta, così nessuno lo capisce.');
    const metti = k => v => { s[k] = v; };
    const siNo = (si, k) => ({ opzioni: [[-2, si], [-1, 'No']], set: v => { s[k] = v === -2; } });
    const nessuno = (t = 'Nessuno') => [[-1, t, 'pari']];
    const dico = (si, cosa) => `<p class="esito ${si ? 'si' : 'no'}"><b>${si ? 'Sì' : 'No'}</b>, ${si ? '' : 'non '}${cosa}: fai ${si ? 'sì' : 'no'} con la testa</p>`;
    // un ruolo di questa partita, dalla notte `dal`: si chiama sempre, anche se chi
    // ce l'aveva è fuori. sveglio: ha già gli occhi aperti (i lupi, la strega)
    const chiama = (r, dal, testo, passo, sveglio) => () => {
      if (notteN < dal || !mazzo.includes(r)) return null;
      const j = chi(r), nome = RUOLI[r].nome, leggi = sveglio ? `${nome}, ${testo}` : `${chiudi()}${nome}, apri gli occhi${testo}`;
      if (!sveglio) aperti = nome;
      const no = j >= 0 ? spento(j) : `${Su(RUOLI[r].un)} non c'è più: <b>leggi lo stesso</b> e aspetta, così nessuno lo capisce.`;
      return { leggi, ...(no ? fermo(no) : passo(j)) };
    };
    const lato = j => parte(j) === 'a' ? 'l' : parte(j) === 's' ? j : parte(j);   // chi gioca da solo non sta con nessuno
    const tocchi = 'Tocca chi indica, poi rispondigli con la testa.';

    corri([
      () => ({ leggi: `Notte ${notteN}. Tutti chiudete gli occhi.`, nota: 'Aspetta che li abbiano chiusi <b>tutti</b>.' }),
      // per primo chi cambia ruolo: così stanotte apre gli occhi con quello nuovo
      chiama('ladro', 2, ': ti dico se il tuo ruolo è cambiato.', j => {
        if (!st.eredita) return fermo(`${B(tomba)} è ancora in gioco: fai <b>no</b> con la testa.`);
        // abitante se il ruolo l'ha già preso l'apprendista, o se la taglia non vale più
        const r = st.eredita, preso = chi(r) >= 0 && !['lupo', 'abitante', 'gemello'].includes(r);
        ruolo[j] = preso || (r === 'taglie' && (taglia === j || !vivo[taglia])) ? 'abitante' : r;
        if (r === 'setta') st.setta = [j];
        if (r === 'tosto') st.tosto = 0;
        return { nota: '<b>Fagli vedere lo schermo.</b>', mostra: `<p class="esito no">Da adesso sei <b>${RUOLI[ruolo[j]].nome}</b><br>${RUOLI[ruolo[j]].fa}</p>` };
      }),
      () => prima ? chiama('cupido', 1, ' e indica due persone da far innamorare.', () => ({
        nota: 'Tocca le due persone. Può indicare anche sé.', scelta: vivi(), min: 2, max: 2, set: v => { st.amanti = v; }
      }))() : null,
      () => {
        if (!prima || !st.amanti.length) return null;
        const leggi = `${chiudi()}Adesso faccio il giro: chi sente un tocco sulla spalla apre gli occhi e guarda il suo amore.`;
        aperti = 'Innamorati';
        return { leggi, nota: `Tocca la spalla a ${BB(st.amanti)}.` };
      },

      // i lupi: la prima notte si riconoscono e basta, poi scelgono
      () => {
        const l = lupiVivi(), k = Math.min(st.rabbia ? 2 : 1, prede().length), cap = chi('capobranco');
        const uno = L < 2 && (prima || !['gatto', 'licantropo', 'ladro'].some(r => mazzo.includes(r)));   // uno solo, e non possono diventare di più
        const c = chiudi();
        aperti = uno ? 'Lupo' : 'Lupi';
        const sono = `${l.length > 1 ? 'I lupi sono' : 'Il lupo è'} ${BB(l)}.`;
        if (prima) return { leggi: c + (uno ? 'Lupo, apri gli occhi e guardati intorno.' : 'Lupi, aprite gli occhi e riconoscetevi in silenzio.'), ...fermo(`${sono} Stanotte non si elimina nessuno.`) };
        const leggi = c + (uno ? 'Lupo, apri gli occhi. Indica in silenzio chi eliminare.' : st.rabbia ? 'Lupi, aprite gli occhi. Vendicate il cucciolo: indicate in silenzio <b>due</b> persone.' : 'Lupi, aprite gli occhi. Indicate in silenzio chi eliminare.');
        if (!l.length) return { leggi, ...fermo('I lupi sono tutti fuori: <b>leggi lo stesso</b> e aspetta, così nessuno lo capisce.') };
        return { leggi, nota: `${sono} Tocca chi ${l.length > 1 ? 'indicano' : 'indica'}.${l.length > 1 && cap >= 0 ? ` Se non sono d'accordo decide ${B(cap)}.` : ''}`, scelta: prede(), min: k, max: k, set: v => { s.vittime = [].concat(v); } };
      },
      chiama('gatto', 2, 'vuoi che la persona scelta diventi un lupo?', () => st.gatto ? {
        nota: `Una volta sola: ${B(s.vittime[0])} non esce e diventa un lupo.`, ...siNo('Sì, diventa un lupo', 'gatto')
      } : usato(), true),
      chiama('incubo', 2, 'a chi mandi un incubo stanotte?', () => st.incubi ? {
        nota: `Il potere di chi indica stanotte non funziona. Può farlo ancora ${st.incubi > 1 ? '2 volte' : 'una volta'}.`, scelta: prede(), opzioni: nessuno(), set: metti('incubo')
      } : usato(), true),
      chiama('ombra', 2, 'vuoi che domani si voti al buio?', () => st.buio ? {
        nota: 'Una volta sola: si vota a occhi chiusi e i voti dei lupi valgono doppio.', ...siNo('Sì, cala il buio', 'buio')
      } : usato(), true),
      chiama('lupoveggente', 1, 'indica una persona: ti mostro chi è.', () => ({
        nota: 'Tocca chi indica, poi <b>fagli vedere lo schermo</b>.', scelta: prede(), esito: x => `<p class="esito no">${nm(x)}: <b>${RUOLI[ruolo[x]].nome}</b></p>`
      }), true),

      // chi scopre qualcosa
      chiama('stregone', 1, ' e indica chi può essere il veggente.', j => ({ nota: tocchi, scelta: tranne(j), esito: x => dico(ruolo[x] === 'veggente', 'è il veggente') })),
      chiama('veggente', 1, ' e indica una persona.', j => {
        const nuovo = st.nuovo === j;
        st.nuovo = -1;
        return { nota: (nuovo ? `Da stanotte il veggente è ${B(j)}, l'apprendista: se non apre gli occhi, un tocco sulla spalla. ` : '') + tocchi, scelta: tranne(j), esito: x => dico(eLupo(ruolo[x]), 'è un lupo') };
      }),
      chiama('aura', 1, ' e indica una persona.', j => ({ nota: tocchi, scelta: tranne(j), esito: x => dico(!['abitante', 'lupo'].includes(ruolo[x]), 'ha un ruolo speciale') })),
      chiama('investigatore', 1, ' e indica due persone.', j => ({
        nota: 'Tocca le due persone, poi rispondigli con la testa.', scelta: tranne(j), min: 2, max: 2, esito: ([a, b]) => dico(lato(a) === lato(b), 'stanno dalla stessa parte')
      })),

      // chi protegge
      chiama('medico', 2, ' e indica chi salvare stanotte.', () => ({ nota: 'Tocca chi indica (non può salvare la stessa persona di ieri).', scelta: vivi(), off: st.salvato, set: metti('salvato') })),
      chiama('guardia', 2, ' e indica chi proteggere stanotte.', j => ({ nota: `Tocca chi indica: non può proteggere sé.${st.scudate ? ' <b>Al prossimo colpo esce.</b>' : ''}`, scelta: tranne(j), set: metti('scudo') })),
      chiama('guardiacaccia', 1, ' e indica dove mettere la trappola.', () => {
        const qui = st.trappola >= 0 && vivo[st.trappola];
        return { nota: qui ? `Adesso è da ${B(st.trappola)}. Se la sposta, scatta dalla prossima notte.` : 'Tocca chi indica, anche sé. Scatta dalla prossima notte.', scelta: vivi(), off: st.trappola, opzioni: qui ? nessuno('La lascia lì') : [], set: metti('trappola') };
      }),
      chiama('signora', 2, ' e indica da chi vai a dormire.', j => ({ nota: 'Tocca chi indica.', scelta: tranne(j), opzioni: nessuno('Resta a casa'), set: metti('ospite') })),
      chiama('strega', 2, '. Questa è la persona scelta dai lupi: vuoi salvarla?', j => {
        const v = s.vittime;
        if (!st.vita) return fermo('La pozione per salvare l\'ha già usata: <b>leggi lo stesso</b> e aspetta.');
        if (!v.length) return fermo('Stanotte i lupi non hanno scelto nessuno: fai no con la testa.');
        return {
          nota: v.includes(j) ? `I lupi hanno scelto <b>proprio la strega</b>${v.length > 1 ? ` e ${B(v.find(x => x !== j))}` : ''}: indica e tocca la sua risposta.` : `Indica ${BB(v)} alla strega e tocca la sua risposta.`,
          opzioni: [...v.map((x, k) => [-2 - k, v.length > 1 ? `Salva ${nm(x)}` : 'Sì, la salva']), [-1, 'No']], set: x => { s.curata = x < -1 ? v[-2 - x] : -1; }
        };
      }),
      chiama('strega', 2, 'vuoi usare l\'altra pozione per eliminare qualcuno? Se sì, indica chi.', j => st.morte ? {
        nota: 'Tocca chi indica la strega, oppure «Nessuno».', scelta: tranne(j), opzioni: nessuno(), set: metti('veleno')
      } : fermo('La pozione per eliminare l\'ha già usata: <b>leggi lo stesso</b> e aspetta.'), true),

      // chi elimina per conto suo
      chiama('assassino', 2, ' e indica chi eliminare.', j => ({ nota: 'Tocca chi indica.', scelta: tranne(j), set: metti('preda') })),
      chiama('piromane', 2, '. Indica una o due case, oppure alza il pollice per accendere.', j => {
        const con = st.benzina.filter(x => vivo[x]);
        return {
          nota: con.length ? `Hanno già la benzina: ${BB(con)}.` : 'Nessuno ha ancora la benzina.', scelta: tranne(j).filter(x => !con.includes(x)), min: 1, max: 2,
          opzioni: con.length ? [[-2, 'Accende il fuoco', 'pari']] : [], set: v => { s.fuoco = v[0] < 0; s.case = s.fuoco ? [] : v; }
        };
      }),
      chiama('vigilante', 2, '. Vuoi eliminare qualcuno? Se sì, indica chi.', j => st.vigile ? {
        nota: 'Una volta sola. Se è uno del villaggio, esce anche il vigilante.', scelta: tranne(j), opzioni: nessuno(), set: metti('sparo')
      } : usato()),
      chiama('tiratore', 2, '. Indica chi prendere di mira, oppure alza il pollice per tirare.', j => {
        const pronto = st.mira >= 0 && vivo[st.mira];
        return st.frecce ? {
          nota: `${pronto ? `Ha di mira ${B(st.mira)}` : 'Non ha ancora nessuno di mira'}. Frecce: <b>${st.frecce}</b>.`, scelta: tranne(j), off: st.mira,
          opzioni: pronto ? [[-2, `Tira ${T.ad(names[st.mira])} ${nm(st.mira)}`, 'pari']] : [], set: metti('tiro')
        } : usato();
      }),
      chiama('inquisitore', 2, ' e indica chi secondo te è nella setta.', j => ({ nota: 'Tocca chi indica: se è nella setta, stanotte esce.', scelta: tranne(j), set: metti('rogo') })),
      chiama('setta', 1, ' e indica chi entra nella setta.', () => ({ nota: 'Tocca chi indica. Chi entra <b>non lo sa</b>.', scelta: vivi().filter(x => !st.setta.includes(x)), set: metti('adepto') })),

      // chi cambia il giorno dopo
      chiama('nonna', 2, ' e indica chi domani deve stare zitto.', j => ({ nota: 'Tocca chi indica (non la stessa persona di ieri).', scelta: tranne(j), off: st.zitto, opzioni: nessuno(), set: metti('zitto') })),
      chiama('dispettoso', 2, '. Vuoi che domani si voti due volte?', () => st.dispetto ? { nota: 'Una volta sola: domani escono in due.', ...siNo('Sì, due voti', 'doppio') } : usato()),
      chiama('medium', 2, '. Vuoi riportare in gioco qualcuno? Se sì, indica chi.', () => {
        const fuori = tutti.filter(j => !vivo[j]);
        return !st.medium ? usato() : !fuori.length ? fermo('Non è ancora uscito nessuno: fai no con la testa.')
          : { nota: 'Una volta sola: torna come semplice abitante.', scelta: fuori, opzioni: nessuno(), set: metti('torna') };
      }),
      () => {
        if (prima || !(mazzo.includes('licantropo') || mazzo.includes('gatto'))) return null;
        s.conti = conto();
        return { leggi: `${chiudi()}Adesso faccio il giro del tavolo: chi sente un tocco sulla spalla, da ora è un lupo.`, nota: s.conti.nuovi.length ? `Tocca la spalla a ${BB(s.conti.nuovi)}.` : 'Stanotte non tocchi nessuno: <b>fai il giro lo stesso</b>.' };
      },
      () => ({ leggi: `${chiudi()}È giorno: tutti aprite gli occhi!`, tasto: 'Avanti: è giorno' })
    ], 0, alba);
  };

  // i conti della notte: chi esce, chi diventa un lupo, cosa sa solo il narratore
  const conto = () => {
    const fuori = [], nuovi = [], note = [];
    const via = j => { if (j >= 0 && !fuori.includes(j)) fuori.push(j); };
    // qualcuno ferma chi è venuto a cercare v (i lupi o l'assassino)?
    const ferma = v => {
      const gua = chi('guardia');
      if (ruolo[v] === 'signora' && s.ospite >= 0) return `${B(v)} dormiva da un'altra parte`;
      if (s.salvato === v) return `Il medico ha salvato ${B(v)}`;
      if (s.scudo !== v && (v !== gua || spento(v))) return '';
      const cade = ++st.scudate > 1;
      if (v === gua) return cade ? '' : `${B(v)}, la guardia del corpo, ha resistito: la prossima volta esce`;
      if (cade) via(gua);
      return `La guardia del corpo ha protetto ${B(v)}`;
    };
    const trappola = chi('guardiacaccia') >= 0 && s.trappola < 0 ? st.trappola : -1;   // spostata stanotte: vale dalla prossima
    s.vittime.forEach((v, k) => {
      const r = ruolo[v], forte = !spento(v);
      let perche;
      if (v === trappola) { const l = T.pick(lupiVivi()); st.trappola = -1; via(l); note.push(`La trappola del guardiacaccia ha preso ${B(l)}`); }
      else if ((perche = ferma(v))) note.push(perche);
      else if (v === s.curata) note.push(`La strega ha salvato ${B(v)}`);
      else if (s.gatto && !k && !['assassino', 'presidente'].includes(r)) nuovi.push(v);
      else if (r === 'assassino') note.push(`I lupi hanno scelto ${B(v)}, l'assassino: non possono eliminarlo`);
      else if (r === 'licantropo' && forte) nuovi.push(v);
      else if (r === 'saggio' && forte && st.saggio) { st.saggio = false; note.push(`${B(v)}, il saggio, ha resistito ai lupi: la prossima volta esce`); }
      else if (r === 'tosto' && forte && !st.tosto) { st.tosto = notteN; note.push(`${B(v)}, il tipo tosto, è stato colpito: esce la prossima notte`); }
      else via(v);
    });
    if (s.preda >= 0) { const perche = ferma(s.preda); if (perche) note.push(perche); else via(s.preda); }
    via(s.veleno);
    via(s.sparo);
    if (s.sparo >= 0 && parte(s.sparo) === 'v') via(chi('vigilante'));
    if (s.tiro === -2) via(parte(st.mira) === 'v' ? chi('tiratore') : st.mira);
    if (s.fuoco) st.benzina.filter(j => vivo[j]).forEach(via);
    if (st.setta.includes(s.rogo)) via(s.rogo);
    if (st.tosto && st.tosto < notteN) via(chi('tosto'));
    if (s.ospite >= 0 && (eLupo(ruolo[s.ospite]) || fuori.includes(s.ospite))) via(chi('signora'));
    return { fuori, nuovi: nuovi.filter(j => !fuori.includes(j)), note: [...new Set(note)] };
  };
  const alba = () => {
    const c = s.conti || conto();
    st.salvato = s.salvato; st.zitto = s.zitto; st.rabbia = false; voti = s.doppio ? 2 : 1;
    if (s.curata >= 0) st.vita = false;
    if (s.veleno >= 0) st.morte = false;
    if (s.gatto) st.gatto = false;
    if (s.buio) st.buio = false;
    if (s.doppio) st.dispetto = false;
    if (s.incubo >= 0) st.incubi--;
    if (s.sparo >= 0) st.vigile = false;
    if (s.tiro === -2) { st.frecce--; st.mira = -1; } else if (s.tiro >= 0) st.mira = s.tiro;
    if (s.trappola >= 0) st.trappola = s.trappola;
    if (s.adepto >= 0) st.setta.push(s.adepto);
    st.benzina = s.fuoco ? [] : st.benzina.concat(s.case);
    c.nuovi.forEach(j => { ruolo[j] = 'lupo'; });
    if (s.torna >= 0) { st.medium = false; vivo[s.torna] = true; ruolo[s.torna] = 'abitante'; }
    const [usciti, amore] = togli(T.shuffle(c.fuori));
    s.incubo = -1;   // di giorno gli incubi sono finiti
    giorno(usciti, amore, c.note);
  };

  // ---- 4. il giorno: chi è uscito stanotte, poi si discute e si vota
  // toglie qualcuno dal villaggio e chi se ne va per amore: [usciti, per amore].
  // Qui cambia anche chi era legato a loro (l'apprendista, il ladro di tombe…)
  const togli = js => {
    const uno = j => {
      const r = ruolo[j], app = chi('apprendista'), tag = chi('taglie');
      vivo[j] = false;
      if ((r === 'cacciatore' || r === 'scienziato') && !spento(j)) coda.push(j);
      if (r === 'cucciolo') st.rabbia = true;
      if (r === 'presidente') st.perso = true;
      if (r === 'setta') st.setta = [];
      if (r === 'veggente' && app >= 0 && !spento(app)) { ruolo[app] = 'veggente'; st.nuovo = app; }
      if (j === tomba && chi('ladro') >= 0) st.eredita = r;
      if (j === taglia && tag >= 0 && !vinto) ruolo[tag] = 'abitante';
    };
    const usciti = js.filter(j => vivo[j]);
    usciti.forEach(uno);
    if (!st.amanti.some(j => !vivo[j])) return [usciti, []];
    const amore = st.amanti.filter(j => vivo[j]);
    st.amanti = [];
    amore.forEach(uno);
    return [usciti, amore];
  };
  const colpo = () => { T.tone(150, .5, 'sawtooth', .15); T.buzz(200); };
  const oggi = () => `Giorno ${notteN}`;
  const chiEra = (js, amore) => {
    const l = [...js, ...amore];
    return (amore.length ? ` Per amore se ne va anche ${BB(amore)}.` : '') + (!cfg.svela || !l.length ? '' : l.length === 1 ? ` Era <b>${un(l[0])}</b>.` : ' ' + l.map(j => `${nm(j)} era <b>${un(j)}</b>`).join(', ') + '.');
  };
  // il disegno di chi esce, quando il ruolo si svela
  const figure = js => cfg.svela && js.length ? `<div class="figure">${js.map(j => `<figure>${T.figura(ruolo[j])}<figcaption>${RUOLI[ruolo[j]].nome}</figcaption></figure>`).join('')}</div>` : '';
  const note = l => l.filter(Boolean).map(x => `<p class="nota">${x}</p>`).join('');
  const zitti = (js, amore) => { const k = js.length + amore.length; return k ? `Da ora ${k > 1 ? 'non parlano' : 'non parla'} più.` : ''; };

  // chi vince, se è finita: una voce di FINE o un ruolo che vince da solo
  const vince = () => {
    const v = vivi(), l = lupiVivi(), soli = v.filter(j => ['assassino', 'piromane'].includes(ruolo[j])), amici = v.filter(j => parte(j) === 'a').length;
    const branco = l.length === 1 && ruolo[l[0]] === 'solitario' ? 'solitario' : 'lupi';
    if (vinto) return vinto;
    if (!v.length) return 'nessuno';
    if (v.length === 2 && v.every(j => st.amanti.includes(j))) return 'amanti';
    if (v.every(j => st.setta.includes(j))) return 'setta';
    if (st.perso && (l.length || soli.length || chi('setta') >= 0)) return l.length ? branco : soli.length ? ruolo[soli[0]] : 'setta';
    if (soli.length) return soli.length === 1 && v.length <= 2 ? ruolo[soli[0]] : null;
    if (l.length) return 2 * (l.length + amici) >= v.length ? branco : null;
    return chi('setta') >= 0 ? null : 'villaggio';
  };
  // dopo chi è uscito: chi trascina con sé qualcuno (se c'è ancora un nemico da
  // trovare), poi o vince qualcuno o si va avanti
  const poi = (tasto, avanti) => {
    const j = coda.shift(), nemici = vivi().some(x => eLupo(ruolo[x]) || ['assassino', 'piromane', 'setta'].includes(ruolo[x]));
    if (j >= 0 && nemici && !vinto) return { tasto: `Avanti: ${un(j)}`, fai: () => trascina(j, tasto, avanti) };
    const w = vince();
    return w ? { tasto: 'Avanti', fai: () => fine(w) } : { tasto, fai: avanti };
  };
  const vai = d => [`<button class="btn big" id="ok">${d.tasto}</button>`, el => { el.querySelector('#ok').onclick = d.fai; }];

  const giorno = (usciti, amore, sapere) => {
    tieni('giorno', usciti, amore, sapere);
    [392, 523].forEach((f, k) => setTimeout(() => T.tone(f, .2), k * 140));
    const altro = [s.torna >= 0 && vivo[s.torna] && `Torna nel villaggio ${B(s.torna)}, come semplice abitante: non può dire cosa ha visto.`, st.zitto >= 0 && vivo[st.zitto] && `Oggi ${B(st.zitto)} non parla e non vota.`].filter(Boolean).join(' ');
    narra(oggi(), (usciti.length ? `Stanotte ${usciti.length > 1 ? 'escono' : 'esce'} dal villaggio ${BB(usciti)}.${chiEra(usciti, amore)}`
      : notteN === 1 ? 'Prima notte tranquilla: <b>ci siete tutti</b>. Ma tra voi ci sono i lupi.' : 'Stanotte <b>non è uscito nessuno</b>!') + (altro && ` ${altro}`),
    figure([...usciti, ...amore]) + note([zitti(usciti, amore), sapere.length && `${sapere.join('. ')} (non dirlo!).`]), ...vai(poi('Si vota', voto)));
  };

  // i poteri che si usano di giorno, quando vuole chi ce l'ha: [chi esce, cosa si legge, e poi?]
  const POTERI = {
    pistolero: { tasto: '🤠 Il pistolero spara', ce: () => st.colpi && !s.sparato, chiedi: 'a chi spara?', fai: (j, t) => { st.colpi--; s.sparato = true; return [[t], `${B(j)} è <b>il pistolero</b> e spara: esce ${B(t)}.`]; } },
    sacerdote: { tasto: '⛪ Il sacerdote: acqua santa', ce: () => st.santa, chiedi: 'a chi lancia l\'acqua santa?', fai: (j, t) => {
      st.santa = false;
      return eLupo(ruolo[t]) ? [[t], `L'acqua santa brucia! ${B(t)} è un lupo, ed esce.`] : [[j], `L'acqua santa non fa niente: ${B(t)} non è un lupo. Esce ${B(j)}.`];
    } },
    pacifista: { tasto: '🕊️ Il pacifista svela', ce: () => st.pace, chiedi: 'di chi svela il ruolo?', fai: (j, t) => { st.pace = false; return [[], `${B(t)} è <b>${un(t)}</b>! Oggi non si vota.`, notte]; } }
  };
  const usa = r => {
    const j = chi(r), p = POTERI[r];
    let t = -1;
    narra(oggi(), `${B(j)} è <b>${un(j)}</b>: ${p.chiedi}`, note(['Tocca chi indica.']) + scelte(tranne(j)),
      `<button class="btn big" id="ok" disabled>Conferma</button><button class="btn alt" id="no">Ci ripensa</button>`, el => {
        const ok = el.querySelector('#ok');
        tocca(el, x => { t = x; ok.disabled = false; ok.textContent = `Conferma: ${names[x]}`; });
        el.querySelector('#no').onclick = voto;
        ok.onclick = () => {
          const [js, testo, dopo] = p.fai(j, t);
          if (js.length) colpo();
          const [usciti, amore] = togli(js);
          narra(oggi(), testo + chiEra(usciti, amore), figure([...usciti, ...amore]) + note([zitti(usciti, amore)]), ...vai(dopo ? poi('Arriva la notte', dopo) : poi('Si vota', voto)));
        };
      });
  };

  // esito: il risultato del voto dai telefoni, se c'è stato (come tasto arriva l'evento: non vale)
  const voto = esito => {
    esito = typeof esito === 'string' ? esito : '';
    tieni('voto');
    let scelto = -2, id = null;
    const sind = chi('sindaco'), muti = vivi().filter(j => j === st.zitto || j === st.tonto);
    const poteri = Object.keys(POTERI).filter(r => chi(r) >= 0 && !spento(chi(r)) && POTERI[r].ce());
    narra(oggi(), s.doppio && voti < 2 ? 'Il dispettoso ci ha messo lo zampino: <b>si vota ancora</b>. Chi esce?'
      : s.buio ? 'È calato il <b>buio</b>: si vota a occhi chiusi. Dico i nomi, alzate la mano per chi buttare fuori.' : 'Discutete: chi è un lupo? Poi votate chi buttare fuori.',
    esito + note(['Tocca chi ha preso più voti.', !esito && 'Pareggio? Si rivota solo tra loro, e loro non votano. Se è ancora pari, non esce nessuno.', s.buio && `I voti dei lupi valgono <b>doppio</b>: ${BB(lupiVivi())}.`,
      sind >= 0 && !spento(sind) && `Il sindaco è ${B(sind)}: se l'ha detto a tutti, il suo voto vale <b>doppio</b>.`, muti.length && `Non ${muti.length > 1 ? 'votano' : 'vota'}: ${BB(muti)}.`])
      + scelte(vivi(), -1, [[-1, 'Pareggio: nessuno', 'pari']])
      + poteri.map(r => `<button class="btn alt" data-p="${r}">${POTERI[r].tasto}</button>`).join('') + '<button class="btn alt num" id="tm">Timer discussione 3:00</button>'
      + (ids && !esito ? '<button class="btn alt" id="dalTel">Votate dai telefoni</button>' : ''),
    `<button class="btn big" id="ok" disabled>Conferma</button>`, el => {
      const ok = el.querySelector('#ok'), tm = el.querySelector('#tm'), dt = el.querySelector('#dalTel');
      // ognuno vota dal suo (chi non può votare no); al buio nessuno vede chi ha votato chi, il narratore sì
      if (dt) dt.onclick = () => T.rete.voto(g, ids, { q: 'Chi buttate fuori?', n: s.buio ? 'Al buio: solo il narratore vede chi ha votato chi.' : '', nomi: names, c: vivi(), d: vivi().filter(j => !muti.includes(j)), se: true, a: !!s.buio, b: true,
        // shortcut: il sindaco svelato non vale doppio per il pareggio (l'app non sa se si è svelato), lo conta il narratore; se serve, un tasto «il sindaco si è svelato»
        peso: s.buio && names.map((_, j) => lupiVivi().includes(j) ? 2 : 1) }, (v, html) => voto(html));
      tocca(el, j => {
        scelto = j; ok.disabled = false;
        ok.textContent = j < 0 ? 'Conferma: nessuno esce' : `Fuori ${names[j]}`;
      });
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => usa(b.dataset.p));
      tm.onclick = () => {
        if (id) { clearInterval(id); id = null; tm.textContent = 'Timer discussione 3:00'; return; }
        let t = 180;
        const show = () => { tm.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} · tocca per fermare`; };
        show();
        id = setInterval(() => {
          if (T.fermo()) return;
          t--; show();
          if (t <= 5 && t > 0) T.tone(880, .06, 'square', .1);
          if (t <= 0) { clearInterval(id); id = null; tm.textContent = 'Tempo scaduto: votate!'; T.tone(300, .6, 'sawtooth'); T.buzz([300, 100, 300]); }
        }, 1000);
      };
      ok.onclick = () => esce(scelto);
      return () => clearInterval(id);
    });
  };

  const esce = j => {
    const r = j >= 0 && ruolo[j], forte = j >= 0 && !spento(j);
    let testo = 'Pareggio: non esce nessuno.', usciti = [], amore = [];
    voti--;
    if (r === 'principe' && forte && st.corona) { st.corona = false; testo = `Avete votato ${B(j)}, ma è <b>il principe</b>: resta nel villaggio!`; }
    else if (r === 'tonto' && forte && st.tonto < 0) { st.tonto = j; testo = `Avete votato ${B(j)}, ma è <b>il tonto</b> del villaggio: resta, però non vota più.`; }
    else if (j >= 0) {
      colpo();
      if (r === 'giullare') vinto = r;
      if (j === taglia && chi('taglie') >= 0) vinto = 'taglie';
      if (r === 'saggio' && forte) st.senza = true;
      [usciti, amore] = togli([j]);
      testo = `${B(j)} esce dal villaggio.${chiEra(usciti, amore)}${r === 'saggio' && st.senza ? ' Avete cacciato <b>il saggio</b>: il villaggio perde tutti i poteri!' : ''}`;
    }
    narra(oggi(), testo, figure([...usciti, ...amore]) + note([zitti(usciti, amore)]), ...vai(voti > 0 ? poi('Si vota ancora', voto) : poi('Arriva la notte', notte)));
  };

  // il cacciatore e lo scienziato pazzo: appena escono, di notte o di giorno, portano con sé qualcuno
  const trascina = (h, tasto, avanti) => {
    const boom = ruolo[h] === 'scienziato', k = boom ? Math.min(2, vivi().length) : 1;
    let t = [];
    narra(oggi(), boom ? `${B(h)} era lo scienziato pazzo: il laboratorio <b>salta in aria</b> e prende i due vicini!` : `${B(h)} era il cacciatore: prima di uscire porta con sé qualcuno. Chi?`,
      note([boom ? `Tocca chi è seduto accanto, ${k > 1 ? 'uno a destra e uno a sinistra' : 'ancora in gioco'}.` : 'Tocca chi indica il cacciatore.']) + scelte(vivi()),
      `<button class="btn big" id="ok" disabled>Conferma</button>`, el => {
        const ok = el.querySelector('#ok');
        tocca(el, (v, basta) => { t = [].concat(v); ok.disabled = !basta; ok.textContent = basta ? `Fuori ${e(t.map(x => names[x]))}` : 'Conferma'; }, k, k);
        ok.onclick = () => {
          colpo();
          const [usciti, amore] = togli(t);
          narra(oggi(), `${boom ? 'Nell\'esplosione' : 'Con il cacciatore'} ${usciti.length > 1 ? 'escono' : 'esce'} ${BB(usciti)}.${chiEra(usciti, amore)}`, figure([...usciti, ...amore]) + note([zitti(usciti, amore)]), ...vai(poi(tasto, avanti)));
        };
      });
  };

  // ---- 5. la fine: chi vince e chi era chi
  const fine = w => {
    T.inCorso = null; T.rete.scorda();
    [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => T.tone(f, .2), k * 130));
    const [verbo, chiV] = FINE[w] || ['Vince', RUOLI[w].un], solo = chi('solitario');
    const loro = w === 'amanti' ? st.amanti : FINE[w] ? [] : tutti.filter(j => ruolo[j] === w);
    const presta = ids && T.rete.prestata();   // l'ha aperta un altro: finita la partita può tornare a lui
    if (ids) T.rete.finale({ lead: verbo, w: chiV, p: tutti.map(j => `${names[j]}: ${RUOLI[ruolo[j]].nome}`).join(', ').slice(0, 900), bad: w === 'lupi' });
    T.view(T.screen(g.name, `<div class="reveal con-fig${['lupi', 'solitario', 'assassino', 'piromane', 'setta'].includes(w) ? ' bad' : ''}" style="--c:var(--sky)">${T.figura({ villaggio: 'abitante', lupi: 'lupo', amanti: 'cupido', nessuno: 'ladro' }[w] || w, 'bassa')}<p>${verbo}</p><p class="w${chiV.length > 14 ? ' lunga' : ''}">${chiV}</p>
      ${loro.length ? `<p class="fa"><b>${e(loro.map(nm))}</b></p>` : w === 'lupi' && solo >= 0 ? `<p class="fa">Ma non ${nm(solo)}: il lupo solitario vince solo se resta l'ultimo.</p>` : ''}</div>${elenco(' aperti')}`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">${presta ? 'Cambia narratore' : 'Impostazioni'}</button>`), el => {
      el.querySelector('#again').onclick = () => ids ? T.rete.ancora() : play(cfg, names);
      el.querySelector('#set').onclick = presta ? () => T.rete.rendi(g) : g.start;
    });
  };

  // il segreto di ognuno sul suo telefono, come in mostra(); poi tocca al narratore, che ha questo
  const segreto = j => {
    const r = RUOLI[ruolo[j]], [t, l] = sa(j);
    return { lead: 'Sei', w: r.nome, p: r.fa + (l.length ? ` ${t}: ${l.map(x => names[x]).join(', ')}.` : '') };
  };
  if (x) ({ passa, inizio, notte, giorno, voto })[x.dove](...x.a);
  else if (ids) T.rete.segreti(g, ids, tutti.map(segreto), inizio); else passa();
};
// chi fa girare la stanza è il narratore: non gioca. d: le impostazioni, corte (vedi g.start)
g.guida = d => (nomi, ids, io) => {
  const altri = l => l.filter((_, j) => j !== io);
  play({ l: +d.l || 0, ruoli: d.r ? SPECIALI.filter((_, k) => String(d.r)[k] === '1') : null, svela: !!d.s, tel: true, narr: nomi[io] }, altri(nomi), altri(ids));
};
g.riprendi = d => play(d.cfg, d.names, d.ids, d.x);
g.via = (d, nomi, ids, io) => { const altri = l => l.filter((_, j) => j !== io); play({ ...d.cfg, narr: nomi[io] }, altri(nomi), altri(ids)); };

g.entra = true;
T.add(g);
}
