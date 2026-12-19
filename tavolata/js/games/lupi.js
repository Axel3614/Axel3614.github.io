{
// Lupi: il villaggio con i lupi travestiti da abitanti (la famiglia di giochi
// "Mafia", con nomi e ruoli nostri). Uno fa il narratore: non gioca, tiene il
// telefono e legge le frasi grandi. L'app distribuisce i ruoli, gli ricorda
// chi chiamare, chi è chi, e tiene il conto di notti, voti e vincitori.
const RUOLI = {
  lupo: { nome: 'Lupo', un: 'un lupo', col: 'red', fa: 'Di notte, con gli altri lupi, scegli chi eliminare. Di giorno fingi di essere un abitante.' },
  veggente: { nome: 'Veggente', un: 'il veggente', col: 'lilac', fa: 'Ogni notte indichi una persona: il narratore ti dice se è un lupo.' },
  medico: { nome: 'Medico', un: 'il medico', col: 'sky', fa: 'Ogni notte salvi una persona dai lupi, anche te. Non la stessa due notti di fila.' },
  strega: { nome: 'Strega', un: 'la strega', col: 'pink', fa: 'Hai due pozioni, una volta sola ciascuna: una salva chi hanno scelto i lupi, l\'altra elimina chi vuoi tu.' },
  cacciatore: { nome: 'Cacciatore', un: 'il cacciatore', col: 'orange', fa: 'Di notte dormi. Ma se esci, di notte o di giorno, prima di andartene porti con te chi vuoi.' },
  abitante: { nome: 'Abitante', un: 'un abitante', col: 'sand', fa: 'Niente poteri: ascolta, sospetta e vota bene. Il villaggio conta su di te.' }
};
// i ruoli a scelta: [ruolo, chiave delle impostazioni, cosa fa in breve]
const SPECIALI = [
  ['veggente', 'veg', 'Di notte scopre se uno è un lupo'],
  ['medico', 'med', 'Di notte salva una persona'],
  ['strega', 'str', 'Una pozione salva, una elimina'],
  ['cacciatore', 'cac', 'Se esce, porta con sé qualcuno']
];
const Su = s => s[0].toUpperCase() + s.slice(1);
const ATTESA = 5;   // secondi di attesa quando si chiama chi è fuori
const maxL = n => Math.max(1, Math.floor((n - 1) / 3));
const autoL = n => Math.min(maxL(n), n <= 7 ? 1 : n <= 11 ? 2 : n <= 15 ? 3 : 4);

const g = {
  id: 'lupi', min: 6, max: 21, name: 'Lupi', color: 'lilac', meta: 'Da 6 · un narratore e un villaggio di sospetti',
  icon: T.icon('<defs><mask id="luna-lupi"><rect width="100" height="100" fill="#fff"/><circle cx="70" cy="34" r="30" fill="#000"/></mask></defs><circle cx="46" cy="54" r="38" mask="url(#luna-lupi)"/>'),
  rules: '<ol><li>Uno fa il <b>narratore</b>: non gioca, tiene il telefono e legge le frasi.</li><li>Il telefono passa agli altri: ognuno vede il suo <b>ruolo</b> in segreto.</li><li><b>Di notte</b> tutti chiudono gli occhi. Il narratore chiama i lupi, che indicano chi eliminare. Poi gli altri ruoli, uno alla volta.</li><li><b>Di giorno</b> si scopre chi è uscito, si discute e si vota chi buttare fuori. Chi è fuori non parla più.</li><li>Vince il villaggio se trova tutti i lupi. Vincono i lupi se diventano tanti quanti gli altri.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 7, l: 0, veg: true, med: true, str: false, cac: false, svela: true, narr: '' }, T.get('lupi', {}));
  const p = T.players(), conNomi = p.length >= 6;
  if (conNomi && !p.includes(c.narr)) c.narr = p[0];
  const n0 = conNomi ? p.length - 1 : Math.max(5, Math.min(20, c.n));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(6)}
    ${conNomi
      ? `<div class="blk"><span>Chi fa il narratore?<small>Non gioca: tiene il telefono e legge</small></span>${T.seg('narr', p.map(x => [x, x]), c.narr)}</div>`
      : `<div class="row"><span>Giocatori<small>Senza contare il narratore</small></span>${T.stepper('n', n0, 5, 20)}</div>`}
    <div class="row"><span>Lupi</span>${T.stepper('l', Math.min(c.l || autoL(n0), maxL(n0)), 1, maxL(n0))}</div>
    ${SPECIALI.map(([r, k, breve]) => `<label class="row" for="${k}"><span>${RUOLI[r].nome}<small>${breve}</small></span>${T.sw(k, c[k])}</label>`).join('')}
    <label class="row" for="svela"><span>Svela il ruolo di chi esce</span>${T.sw('svela', c.svela)}</label>
  </div>`, `<button class="btn big" id="go">Distribuisci i ruoli</button>`), el => {
    const nn = el.querySelector('#n');
    if (nn) nn.addEventListener('change', () => { const n = T.num('n'), o = el.querySelector('#l'); o.dataset.max = maxL(n); o.textContent = autoL(n); });
    el.querySelector('#go').onclick = () => {
      const narr = conNomi ? T.segv('narr') : '';
      const names = conNomi ? p.filter(x => x !== narr) : T.names(T.num('n'));
      const cfg = { n: names.length, l: Math.min(T.num('l'), maxL(names.length)), svela: T.on('svela'), narr };
      SPECIALI.forEach(([, k]) => { cfg[k] = T.on(k); });
      T.set('lupi', cfg); play(cfg, names);
    };
  });
};

const play = (cfg, names) => {
  const n = names.length, tutti = names.map((_, j) => j);
  const mazzo = [...Array(cfg.l).fill('lupo'), ...SPECIALI.filter(([, k]) => cfg[k]).map(([r]) => r)];
  while (mazzo.length < n) mazzo.push('abitante');
  const ruolo = T.shuffle(mazzo), vivo = names.map(() => true);
  const vivi = () => tutti.filter(j => vivo[j]);
  const lupi = () => tutti.filter(j => ruolo[j] === 'lupo');
  const lupiVivi = () => lupi().filter(j => vivo[j]);
  const di = r => ruolo.indexOf(r);
  const nm = j => T.esc(names[j]);
  const pozioni = { vita: true, morte: true };
  let notteN = 0, salvatoPrima = -1;
  T.inCorso = true;

  // ---- 1. i ruoli: il telefono passa a tutti tranne il narratore
  let i = 0;
  const passa = () => T.view(T.screen(g.name,
    `<div class="who"><p class="lead">Passa il telefono ${T.ad(names[i])}</p><p class="n">${nm(i)}</p><p class="count">${i + 1} di ${n}</p></div>`,
    `<button class="btn big" id="see">Sono io: mostra</button>`), el => { el.querySelector('#see').onclick = mostra; });
  const mostra = () => {
    const r = RUOLI[ruolo[i]], altri = ruolo[i] === 'lupo' ? lupi().filter(j => j !== i) : [];
    T.tone(660, .1); // uguale per tutti: un suono diverso svelerebbe i lupi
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
  // i bottoni da toccare: le persone, più eventuali risposte ([valore, testo, classe])
  const scelte = (ids, off = -1, extra = []) => (ids.length ? `<div class="scelte">${ids.map(j => `<button data-j="${j}" aria-pressed="false"${j === off ? ' disabled' : ''}>${nm(j)}</button>`).join('')}</div>` : '')
    + (extra.length ? `<div class="scelte">${extra.map(([v, t, cl]) => `<button data-j="${v}" aria-pressed="false"${cl ? ` class="${cl}"` : ''}>${t}</button>`).join('')}</div>` : '');
  const tocca = (el, fn) => el.querySelectorAll('.scelte button').forEach(b => b.onclick = () => {
    el.querySelectorAll('.scelte button').forEach(x => x.setAttribute('aria-pressed', x === b));
    fn(+b.dataset.j);
  });
  const narra = (fase, leggi, extra, tasto, mount) => T.view(T.screen(g.name,
    `<p class="fase ${fase.startsWith('Notte') ? 'notte' : 'giorno'}">${fase}</p><div class="leggi">${leggi}</div>${extra}${foglietto()}`,
    tasto), el => { el.querySelector('.stage').classList.add('alto'); return mount(el); });

  // un passo della notte: legge, (se serve) si tocca chi indicano, avanti
  // (leggi e nota possono essere funzioni: servono cose decise nei passi prima)
  const corri = (passi, k, dopo) => {
    if (k >= passi.length) return dopo();
    const p = passi[k], val = v => typeof v === 'function' ? v() : v, serve = !!(p.scelta || p.opzioni);
    narra(p.fase, val(p.leggi), `${p.nota ? `<p class="nota">${val(p.nota)}</p>` : ''}${serve ? scelte(p.scelta || [], p.off, p.opzioni) : ''}<div id="esito" aria-live="polite"></div>`,
      `<button class="btn big" id="ok"${serve ? ' disabled' : ''}>${p.tasto || 'Avanti'}</button>`, el => {
        const ok = el.querySelector('#ok');
        tocca(el, j => {
          ok.disabled = false;
          p.set(j);
          if (p.esito) el.querySelector('#esito').innerHTML = p.esito(j);
        });
        ok.onclick = () => corri(passi, k + 1, dopo);
        // chi è fuori si chiama lo stesso: il tasto aspetta qualche secondo da solo,
        // così il narratore non va avanti di colpo (e nessuno capisce niente)
        if (!p.aspetta) return;
        let s = p.aspetta, id = null;
        const conta = () => { ok.textContent = `Aspetta ${s}…`; };
        ok.disabled = true; conta();
        id = setInterval(() => {
          if (--s > 0) return conta();
          clearInterval(id); id = null; ok.disabled = false; ok.textContent = p.tasto || 'Avanti';
        }, 1000);
        return () => clearInterval(id);
      });
  };

  // ---- 2. la notte
  const notte = () => {
    notteN++;
    T.tone(196, .5, 'sine', .15);
    let vittima = -1, salvato = -1, curata = false, veleno = -1, chiudi = 'Lupi';
    const fase = `Notte ${notteN}`, passi = [];
    const occhi = () => `${chiudi}, ${chiudi === 'Lupi' ? 'chiudete' : 'chiudi'} gli occhi.`;
    const fuori = r => `${Su(RUOLI[r].un)} è fuori: <b>leggi lo stesso</b> e aspetta, così nessuno lo capisce.`;
    passi.push({ fase, leggi: `Notte ${notteN}. Tutti chiudete gli occhi.`, nota: 'Aspetta che li abbiano chiusi <b>tutti</b>.' });
    passi.push({
      fase, leggi: notteN === 1 && cfg.l > 1 ? 'Lupi, aprite gli occhi e riconoscetevi. Indicate in silenzio chi eliminare.' : 'Lupi, aprite gli occhi. Indicate in silenzio chi eliminare.',
      nota: `I lupi sono <b>${lupiVivi().map(nm).join(', ')}</b>. Tocca chi indicano.`,
      scelta: vivi().filter(j => ruolo[j] !== 'lupo'), set: j => { vittima = j; }
    });
    // ogni ruolo: chiude gli occhi chi c'era prima e apre lui; se è fuori si legge lo stesso
    const chiama = (r, testo, passo) => {
      const j = di(r);
      passi.push(Object.assign({ fase, leggi: `${occhi()} ${testo}` }, j >= 0 && vivo[j] ? passo(j) : { nota: fuori(r), aspetta: ATTESA }));
      chiudi = RUOLI[r].nome;
    };
    if (cfg.veg) chiama('veggente', 'Veggente, apri gli occhi e indica una persona.', j => ({
      nota: 'Tocca chi indica il veggente, poi rispondigli con la testa.',
      scelta: vivi().filter(x => x !== j), set: () => {},
      esito: x => ruolo[x] === 'lupo' ? `<p class="esito si"><b>Sì</b>, è un lupo: fai sì con la testa</p>` : `<p class="esito no"><b>No</b>, non è un lupo: fai no con la testa</p>`
    }));
    if (cfg.med) chiama('medico', 'Medico, apri gli occhi e indica chi salvare stanotte.', () => ({
      nota: 'Tocca chi indica il medico (non può salvare la stessa persona di ieri).',
      scelta: vivi(), off: salvatoPrima, set: x => { salvato = x; }
    }));
    if (cfg.str) {
      // la strega: si leggono sempre le stesse frasi, anche senza pozioni (così nessuno capisce niente)
      chiama('strega', 'Strega, apri gli occhi. Questa è la persona scelta dai lupi: vuoi salvarla?', j => pozioni.vita ? {
        nota: () => vittima === j ? `I lupi hanno scelto <b>proprio la strega</b>: indicala e tocca la sua risposta.` : `Indica <b>${nm(vittima)}</b> alla strega e tocca la sua risposta.`,
        opzioni: [[-2, 'Sì, la salva'], [-1, 'No']], set: v => { curata = v === -2; }
      } : { nota: 'La pozione per salvare l\'ha già usata: leggi lo stesso e vai avanti.', aspetta: ATTESA });
      const j = di('strega');
      passi.push(Object.assign({ fase, leggi: 'Vuoi usare l\'altra pozione per eliminare qualcuno? Se sì, indica chi.' },
        !vivo[j] ? { nota: fuori('strega'), aspetta: ATTESA }
          : pozioni.morte ? { nota: 'Tocca chi indica la strega, oppure «Nessuno».', scelta: vivi().filter(x => x !== j), opzioni: [[-1, 'Nessuno', 'pari']], set: v => { veleno = v; } }
          : { nota: 'La pozione per eliminare l\'ha già usata: leggi lo stesso e vai avanti.', aspetta: ATTESA }));
    }
    passi.push({ fase, leggi: `${occhi()} È giorno: tutti aprite gli occhi!`, tasto: 'Avanti: è giorno' });
    corri(passi, 0, () => {
      salvatoPrima = salvato;
      if (curata) pozioni.vita = false;
      if (veleno >= 0) pozioni.morte = false;
      const morti = [];
      if (vittima >= 0 && vittima !== salvato && !curata) morti.push(vittima);
      if (veleno >= 0 && !morti.includes(veleno)) morti.push(veleno);
      const salvo = vittima >= 0 && !morti.includes(vittima)
        ? `${vittima === salvato ? 'Il medico' : 'La strega'} ha salvato <b>${nm(vittima)}</b> (non dirlo!).` : '';
      giorno(T.shuffle(morti), salvo);
    });
  };

  // ---- 3. il giorno: chi è uscito stanotte, poi si discute e si vota
  const vince = () => {
    const l = lupiVivi().length;
    return l === 0 ? 'villaggio' : l >= vivi().length - l ? 'lupi' : null;
  };
  const chiEra = js => !cfg.svela ? '' : js.length === 1 ? ` Era <b>${RUOLI[ruolo[js[0]]].un}</b>.`
    : ' ' + js.map(j => `${nm(j)} era <b>${RUOLI[ruolo[j]].un}</b>`).join(', ') + '.';
  const zitti = js => js.length ? `<p class="nota">Da ora ${js.length > 1 ? 'non parlano' : 'non parla'} più.</p>` : '';
  // dopo chi è uscito: se c'era il cacciatore spara; poi o vince qualcuno o si va avanti
  const poi = (usciti, tasto, avanti) => {
    const h = usciti.filter(j => ruolo[j] === 'cacciatore');
    if (h.length && lupiVivi().length) return { tasto: 'Avanti: il cacciatore', fai: () => spara(h[0], tasto, avanti) };
    const w = vince();
    return w ? { tasto: 'Avanti', fai: () => fine(w) } : { tasto, fai: avanti };
  };
  const vai = d => [`<button class="btn big" id="ok">${d.tasto}</button>`, el => { el.querySelector('#ok').onclick = d.fai; }];

  const giorno = (morti, salvo) => {
    morti.forEach(j => { vivo[j] = false; });
    [392, 523].forEach((f, k) => setTimeout(() => T.tone(f, .2), k * 140));
    const chi = morti.map(j => `<b>${nm(j)}</b>`).join(' e ');
    narra(`Giorno ${notteN}`, !morti.length ? 'Stanotte <b>non è uscito nessuno</b>!'
      : cfg.str ? `Stanotte ${morti.length > 1 ? 'escono' : 'esce'} dal villaggio ${chi}.${chiEra(morti)}`
      : `Stanotte i lupi hanno eliminato ${chi}.${chiEra(morti)}`,
    zitti(morti) + (salvo ? `<p class="nota">${salvo}</p>` : ''), ...vai(poi(morti, 'Si vota', voto)));
  };

  const voto = () => {
    let scelto = -2, id = null;
    narra(`Giorno ${notteN}`, 'Discutete: chi è un lupo? Poi votate chi buttare fuori.',
      `<p class="nota">Tocca chi ha preso più voti. Se c'è un pareggio, non esce nessuno.</p>${scelte(vivi(), -1, [[-1, 'Pareggio: nessuno', 'pari']])}
       <button class="btn alt num" id="tm">Timer discussione 3:00</button>`,
      `<button class="btn big" id="ok" disabled>Conferma</button>`, el => {
        const ok = el.querySelector('#ok'), tm = el.querySelector('#tm');
        tocca(el, j => {
          scelto = j; ok.disabled = false;
          ok.textContent = j < 0 ? 'Conferma: nessuno esce' : `Fuori ${names[j]}`;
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
    const usciti = j >= 0 ? [j] : [];
    narra(`Giorno ${notteN}`, j >= 0 ? `<b>${nm(j)}</b> esce dal villaggio.${chiEra(usciti)}` : 'Pareggio: oggi non esce nessuno.',
      zitti(usciti), ...vai(poi(usciti, 'Arriva la notte', notte)));
  };

  // il cacciatore: appena esce, di notte o di giorno, porta con sé qualcuno
  const spara = (h, tasto, avanti) => {
    let t = -1;
    narra(`Giorno ${notteN}`, `<b>${nm(h)}</b> era il cacciatore: prima di uscire porta con sé qualcuno. Chi?`,
      `<p class="nota">Tocca chi indica il cacciatore.</p>${scelte(vivi())}`,
      `<button class="btn big" id="ok" disabled>Conferma</button>`, el => {
        const ok = el.querySelector('#ok');
        tocca(el, j => { t = j; ok.disabled = false; ok.textContent = `Fuori ${names[j]}`; });
        ok.onclick = () => {
          vivo[t] = false; T.tone(150, .5, 'sawtooth', .15); T.buzz(200);
          narra(`Giorno ${notteN}`, `Il cacciatore porta con sé <b>${nm(t)}</b>.${chiEra([t])}`, zitti([t]), ...vai(poi([t], tasto, avanti)));
        };
      });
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
