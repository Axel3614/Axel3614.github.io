{
// Lupi: il villaggio con i lupi travestiti da abitanti (la famiglia di giochi
// "Mafia", con nomi e ruoli nostri). Uno fa il narratore: non gioca, tiene il
// telefono e legge le frasi grandi. L'app distribuisce i ruoli, gli ricorda
// chi chiamare, chi è chi, e tiene il conto di notti, voti e vincitori.
const RUOLI = {
  lupo: { nome: 'Lupo', un: 'un lupo', col: 'red', fa: 'Di notte, con gli altri lupi, scegli chi eliminare. Di giorno fingi di essere un abitante.' },
  veggente: { nome: 'Veggente', un: 'il veggente', col: 'lilac', fa: 'Ogni notte indichi una persona: il narratore ti dice se è un lupo.' },
  medico: { nome: 'Medico', un: 'il medico', col: 'sky', fa: 'Ogni notte salvi una persona dai lupi, anche te. Non la stessa due notti di fila.' },
  abitante: { nome: 'Abitante', un: 'un abitante', col: 'sand', fa: 'Niente poteri: ascolta, sospetta e vota bene. Il villaggio conta su di te.' }
};
const maxL = n => Math.max(1, Math.floor((n - 1) / 3));
const autoL = n => Math.min(maxL(n), n <= 7 ? 1 : n <= 11 ? 2 : n <= 15 ? 3 : 4);

const g = {
  id: 'lupi', name: 'Lupi', color: 'lilac', meta: 'Da 6 · un narratore e un villaggio di sospetti',
  icon: T.icon('<defs><mask id="luna-lupi"><rect width="100" height="100" fill="#fff"/><circle cx="70" cy="34" r="30" fill="#000"/></mask></defs><circle cx="46" cy="54" r="38" mask="url(#luna-lupi)"/>'),
  rules: '<ol><li>Uno fa il <b>narratore</b>: non gioca, tiene il telefono e legge le frasi.</li><li>Il telefono passa agli altri: ognuno vede il suo <b>ruolo</b> in segreto.</li><li><b>Di notte</b> tutti chiudono gli occhi. Il narratore chiama i lupi, che indicano chi eliminare. Poi il veggente e il medico.</li><li><b>Di giorno</b> si scopre chi è uscito, si discute e si vota chi buttare fuori. Chi è fuori non parla più.</li><li>Vince il villaggio se trova tutti i lupi. Vincono i lupi se diventano tanti quanti gli altri.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 7, l: 0, veg: true, med: true, svela: true, narr: '' }, T.get('lupi', {}));
  const p = T.players(), conNomi = p.length >= 6;
  if (conNomi && !p.includes(c.narr)) c.narr = p[0];
  const n0 = conNomi ? p.length - 1 : Math.max(5, Math.min(20, c.n));
  T.view(T.screen(g.name, `<div class="set">
    ${conNomi
      ? `<div class="blk"><span>Chi fa il narratore?<small>Non gioca: tiene il telefono e legge</small></span>${T.seg('narr', p.map(x => [x, x]), c.narr)}</div>`
      : `<div class="row"><span>Giocatori<small>Senza contare il narratore</small></span>${T.stepper('n', n0, 5, 20)}</div>`}
    <div class="row"><span>Lupi</span>${T.stepper('l', Math.min(c.l || autoL(n0), maxL(n0)), 1, maxL(n0))}</div>
    <label class="row" for="veg"><span>Veggente<small>Di notte scopre se uno è un lupo</small></span>${T.sw('veg', c.veg)}</label>
    <label class="row" for="med"><span>Medico<small>Di notte salva una persona</small></span>${T.sw('med', c.med)}</label>
    <label class="row" for="svela"><span>Svela il ruolo di chi esce</span>${T.sw('svela', c.svela)}</label>
  </div>`, `<button class="btn big" id="go">Distribuisci i ruoli</button>`), el => {
    const nn = el.querySelector('#n');
    if (nn) nn.addEventListener('change', () => { const n = T.num('n'), o = el.querySelector('#l'); o.dataset.max = maxL(n); o.textContent = autoL(n); });
    el.querySelector('#go').onclick = () => {
      const narr = conNomi ? T.segv('narr') : '';
      const names = conNomi ? p.filter(x => x !== narr) : T.names(T.num('n'));
      const cfg = { n: names.length, l: Math.min(T.num('l'), maxL(names.length)), veg: T.on('veg'), med: T.on('med'), svela: T.on('svela'), narr };
      T.set('lupi', cfg); play(cfg, names);
    };
  });
};

const play = (cfg, names) => {
  const n = names.length, tutti = names.map((_, j) => j);
  const mazzo = [...Array(cfg.l).fill('lupo'), ...(cfg.veg ? ['veggente'] : []), ...(cfg.med ? ['medico'] : [])];
  while (mazzo.length < n) mazzo.push('abitante');
  const ruolo = T.shuffle(mazzo), vivo = names.map(() => true);
  const vivi = () => tutti.filter(j => vivo[j]);
  const lupi = () => tutti.filter(j => ruolo[j] === 'lupo');
  const di = r => ruolo.indexOf(r);
  const nm = j => T.esc(names[j]);
  let notteN = 0, salvatoPrima = -1;
  T.inCorso = true;

  // ---- 1. i ruoli: il telefono passa a tutti tranne il narratore
  let i = 0;
  const passa = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono a</p><p class="n">${nm(i)}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = mostra; });
  const mostra = () => {
    const r = RUOLI[ruolo[i]], altri = ruolo[i] === 'lupo' ? lupi().filter(j => j !== i) : [];
    T.tone(ruolo[i] === 'lupo' ? 220 : 660, .1);
    T.view(T.screen(g.name, `<div class="reveal${ruolo[i] === 'lupo' ? ' bad' : ''}" style="--c:var(--${r.col})"><p>Sei</p><p class="w">${r.nome}</p><p class="fa">${r.fa}</p>
      ${altri.length ? `<p class="fa">Gli altri lupi: <b>${altri.map(nm).join(', ')}</b></p>` : ''}</div><p class="lead">Memorizza e non farti vedere.</p>`,
    `<button class="btn big" id="hide">Fatto, nascondi</button>`), el => {
      el.querySelector('#hide').onclick = () => { i++; i < n ? passa() : alNarratore(); };
    });
  };
  const alNarratore = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Tutti hanno il loro ruolo. Ora il telefono va</p><p class="n">${cfg.narr ? T.esc(cfg.narr) : 'al narratore'}</p><p>Da qui in poi lo guarda solo il narratore.</p></div>`,
    `<button class="btn big" id="ok">Sono il narratore</button>`), el => { el.querySelector('#ok').onclick = notte; });

  // ---- schermate del narratore: la frase da leggere, cosa fare, chi è chi
  const foglietto = () => `<details class="dt"><summary>Chi è chi (solo per il narratore)</summary><ul class="ruoli">${tutti.map(j =>
    `<li class="${vivo[j] ? '' : 'fuori'}" style="--c:var(--${RUOLI[ruolo[j]].col})"><b>${nm(j)}</b><span>${RUOLI[ruolo[j]].nome}</span></li>`).join('')}</ul></details>`;
  const scelte = (ids, off = -1) => `<div class="scelte">${ids.map(j => `<button data-j="${j}" aria-pressed="false"${j === off ? ' disabled' : ''}>${nm(j)}</button>`).join('')}</div>`;
  const narra = (fase, leggi, extra, tasto, mount) => T.view(T.screen(g.name,
    `<p class="fase ${fase.startsWith('Notte') ? 'notte' : 'giorno'}">${fase}</p><div class="leggi">${leggi}</div>${extra}${foglietto()}`,
    tasto), el => { el.querySelector('.stage').classList.add('alto'); return mount(el); });

  // un passo della notte: legge, (se serve) si tocca chi indicano, avanti
  const corri = (passi, k, dopo) => {
    if (k >= passi.length) return dopo();
    const p = passi[k], serve = !!p.scelta;
    narra(p.fase, p.leggi, `${p.nota ? `<p class="nota">${p.nota}</p>` : ''}${serve ? scelte(p.scelta, p.off) : ''}<div id="esito" aria-live="polite"></div>`,
      `<button class="btn big" id="ok"${serve ? ' disabled' : ''}>${p.tasto || 'Avanti'}</button>`, el => {
        const ok = el.querySelector('#ok');
        el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
          el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
          ok.disabled = false;
          p.set(+b.dataset.j);
          if (p.esito) el.querySelector('#esito').innerHTML = p.esito(+b.dataset.j);
        });
        ok.onclick = () => corri(passi, k + 1, dopo);
      });
  };

  // ---- 2. la notte
  const notte = () => {
    notteN++;
    T.tone(196, .5, 'sine', .15);
    let vittima = -1, salvato = -1, chiudi = 'Lupi';
    const fase = `Notte ${notteN}`, passi = [];
    passi.push({ fase, leggi: `Notte ${notteN}. Tutti chiudete gli occhi.`, nota: 'Aspetta che li abbiano chiusi <b>tutti</b>.' });
    passi.push({
      fase, leggi: notteN === 1 && cfg.l > 1 ? 'Lupi, aprite gli occhi e riconoscetevi. Indicate in silenzio chi eliminare.' : 'Lupi, aprite gli occhi. Indicate in silenzio chi eliminare.',
      nota: `I lupi sono <b>${lupi().filter(j => vivo[j]).map(nm).join(', ')}</b>. Tocca chi indicano.`,
      scelta: vivi().filter(j => ruolo[j] !== 'lupo'), set: j => { vittima = j; }
    });
    const passoRuolo = (r, chiama, nota, extra) => {
      const j = di(r), vivoR = j >= 0 && vivo[j];
      const p = { fase, leggi: `${chiudi}, chiudete gli occhi. ${chiama}` };
      if (chiudi !== 'Lupi') p.leggi = `${chiudi}, chiudi gli occhi. ${chiama}`;
      if (vivoR) Object.assign(p, { nota }, extra(j));
      else p.nota = `${RUOLI[r].nome} è fuori: <b>leggi lo stesso</b>, aspetta qualche secondo e vai avanti (così nessuno lo capisce).`;
      passi.push(p);
      chiudi = RUOLI[r].nome;
    };
    if (cfg.veg) passoRuolo('veggente', 'Veggente, apri gli occhi e indica una persona.', 'Tocca chi indica il veggente, poi rispondigli con la testa.', j => ({
      scelta: vivi().filter(x => x !== j), set: () => {},
      esito: x => ruolo[x] === 'lupo' ? `<p class="esito si"><b>Sì</b>, è un lupo: fai sì con la testa</p>` : `<p class="esito no"><b>No</b>, non è un lupo: fai no con la testa</p>`
    }));
    if (cfg.med) passoRuolo('medico', 'Medico, apri gli occhi e indica chi salvare stanotte.', 'Tocca chi indica il medico (non può salvare la stessa persona di ieri).', () => ({
      scelta: vivi(), off: salvatoPrima, set: x => { salvato = x; }
    }));
    passi.push({ fase, leggi: `${chiudi}, ${chiudi === 'Lupi' ? 'chiudete' : 'chiudi'} gli occhi. È giorno: tutti aprite gli occhi!`, tasto: 'Avanti: è giorno' });
    corri(passi, 0, () => giorno(vittima, salvato));
  };

  // ---- 3. il giorno: chi è uscito stanotte, poi si discute e si vota
  const vince = () => {
    const l = vivi().filter(j => ruolo[j] === 'lupo').length;
    return l === 0 ? 'villaggio' : l >= vivi().length - l ? 'lupi' : null;
  };
  const era = j => cfg.svela ? ` Era <b>${RUOLI[ruolo[j]].un}</b>.` : '';
  const giorno = (vittima, salvato) => {
    salvatoPrima = salvato;
    const morto = vittima >= 0 && vittima !== salvato ? vittima : -1;
    if (morto >= 0) vivo[morto] = false;
    [392, 523].forEach((f, k) => setTimeout(() => T.tone(f, .2), k * 140));
    const w = vince();
    narra(`Giorno ${notteN}`, morto >= 0 ? `Stanotte i lupi hanno eliminato <b>${nm(morto)}</b>.${era(morto)}` : 'Stanotte <b>non è uscito nessuno</b>!',
      morto >= 0 ? '<p class="nota">Da ora non parla più.</p>' : (vittima >= 0 && vittima === salvato ? `<p class="nota">Il medico ha salvato <b>${nm(vittima)}</b> (non dirlo!).</p>` : ''),
      `<button class="btn big" id="ok">${w ? 'Avanti' : 'Si vota'}</button>`, el => { el.querySelector('#ok').onclick = () => w ? fine(w) : voto(); });
  };

  const voto = () => {
    let scelto = -2, id = null;
    narra(`Giorno ${notteN}`, 'Discutete: chi è un lupo? Poi votate chi buttare fuori.',
      `<p class="nota">Tocca chi ha preso più voti. Se c'è un pareggio, non esce nessuno.</p>${scelte(vivi())}<div class="scelte"><button data-j="-1" aria-pressed="false" class="pari">Pareggio: nessuno</button></div>
       <button class="btn alt num" id="tm">Timer discussione 3:00</button>`,
      `<button class="btn big" id="ok" disabled>Conferma</button>`, el => {
        const ok = el.querySelector('#ok'), tm = el.querySelector('#tm');
        el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
          el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
          scelto = +b.dataset.j; ok.disabled = false;
          ok.textContent = scelto < 0 ? 'Conferma: nessuno esce' : `Fuori ${names[scelto]}`;
        });
        tm.onclick = () => {
          if (id) { clearInterval(id); id = null; tm.textContent = 'Timer discussione 3:00'; return; }
          let s = 180;
          const show = () => { tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · tocca per fermare`; };
          show();
          id = setInterval(() => {
            s--; show();
            if (s <= 5 && s > 0) T.tone(880, .06, 'square', .1);
            if (s <= 0) { clearInterval(id); id = null; tm.textContent = 'Tempo scaduto: votate!'; T.tone(300, .6, 'sawtooth'); T.buzz([300, 100, 300]); }
          }, 1000);
        };
        ok.onclick = () => esce(scelto);
        return () => clearInterval(id);
      });
  };

  const esce = j => {
    if (j >= 0) { vivo[j] = false; T.tone(150, .5, 'sawtooth', .15); T.buzz(200); }
    const w = vince();
    narra(`Giorno ${notteN}`, j >= 0 ? `<b>${nm(j)}</b> esce dal villaggio.${era(j)}` : 'Pareggio: oggi non esce nessuno.',
      j >= 0 ? '<p class="nota">Da ora non parla più.</p>' : '',
      `<button class="btn big" id="ok">${w ? 'Avanti' : 'Arriva la notte'}</button>`, el => { el.querySelector('#ok').onclick = () => w ? fine(w) : notte(); });
  };

  // ---- 4. la fine: chi vince e chi era chi
  const fine = w => {
    T.inCorso = null;
    [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => T.tone(f, .2), k * 130));
    T.view(T.screen(g.name, `<div class="reveal${w === 'lupi' ? ' bad' : ''}" style="--c:var(--sky)"><p>${w === 'lupi' ? 'Vincono' : 'Vince'}</p><p class="w">${w === 'lupi' ? 'i lupi' : 'il villaggio'}</p></div>
      <ul class="ruoli aperti">${tutti.map(j => `<li class="${vivo[j] ? '' : 'fuori'}" style="--c:var(--${RUOLI[ruolo[j]].col})"><b>${nm(j)}</b><span>${RUOLI[ruolo[j]].nome}</span></li>`).join('')}</ul>`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => play(cfg, names);
      el.querySelector('#set').onclick = g.start;
    });
  };

  passa();
};

T.add(g);
}
