{
// Strumenti da tavolo: non sono giochi, aiutano a giocare a tutto il resto
// (carte, giochi in scatola, partite a squadre). tool: true li tiene fuori
// dal conto dei giochi, da "Rigioca" e dalle regole che si aprono da sole.

// ---------- Segnapunti: la partita resta salvata finché non ne fate una nuova
const punti = {
  id: 'punti', min: 2, max: 12, squadre: true, telefoni: true, name: 'Segnapunti', color: 'lilac', tool: true, meta: 'Per ogni gioco · i punti li tiene lui',
  icon: T.icon('<rect x="14" y="16" width="11" height="68" rx="5.5"/><rect x="33" y="16" width="11" height="68" rx="5.5"/><rect x="52" y="16" width="11" height="68" rx="5.5"/><rect x="71" y="16" width="11" height="68" rx="5.5"/><rect x="2" y="44.5" width="96" height="11" rx="5.5" transform="rotate(-28 50 50)"/>')
};
const salvaPunti = s => T.set('punti', s);
// gli strumenti partono dall'alto: la scelta in cima, il resto sotto
const alto = el => el.querySelector('.stage').classList.add('alto');

punti.start = () => {
  const s = T.get('punti');
  if (s && s.names && s.names.length > 1) tabellone(s); else nuovaPartita();
};

// i punti sugli altri telefoni: la partita (s.tel) che questa pagina scrive in bacheca
let inStanza = 0;
const nuovaPartita = () => {
  const vecchia = T.get('punti') || {}, vecchi = vecchia.names || [], base = vecchi.length ? vecchi : T.players();
  const nome = i => base[i] || 'Giocatore ' + (i + 1);
  const n = Math.max(2, Math.min(12, base.length || 2));
  const campi = l => l.map((v, i) => `<input type="text" class="campo" value="${T.esc(v)}" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Nome ${i + 1}">`).join('');
  T.view(T.screen(punti.name, `<div class="set">${T.rete.riga(vecchia.tel, '', 'Gli altri vedono i punti sul loro telefono')}
    <div class="row"><span>Chi segna i punti?<small>Persone o squadre: tocca un nome per cambiarlo</small></span>${T.stepper('n', n, 2, 12)}</div>
    <div class="campi" id="campi">${campi(Array.from({ length: n }, (_, i) => nome(i)))}</div></div>`,
  `<button class="btn big" id="go">Inizia da zero</button>`, false), el => {
    alto(el);
    const box = el.querySelector('#campi');
    const letti = () => [...box.querySelectorAll('input')].map(i => i.value);
    el.addEventListener('change', e => {
      if (e.target.id !== 'n') return;
      const ora = letti();
      box.innerHTML = campi(Array.from({ length: T.num('n') }, (_, i) => ora[i] != null ? ora[i] : nome(i)));
    });
    // il nome intero si seleziona al tocco: si scrive sopra senza cancellare
    box.addEventListener('focusin', e => { if (e.target.select) e.target.select(); });
    T.rete.tasto(el, '#go', 'Inizia da zero');
    el.querySelector('#go').onclick = () => {
      const names = letti().map((v, i) => v.trim().replace(/\s+/g, ' ') || 'Giocatore ' + (i + 1));
      const s = { names, score: names.map(() => 0), step: vecchia.step || 1, tel: T.on('tel') ? Date.now() : 0 };
      salvaPunti(s);
      if (!s.tel) return tabellone(s);
      // chi entra riceve la busta col numero della partita, poi legge i punti in bacheca
      T.rete.apri({ ...punti, max: 12 }, 2, (nomi, ids) => { inStanza = s.tel; T.rete.ricorda(punti); T.rete.tavolo(punti, ids, () => ({ r: s.tel })); tabellone(s); });
    };
  });
};

const tabellone = s => {
  const riga = (nm, i) => `<li data-i="${i}"><span class="nm">${T.esc(nm)}</span>
    <button class="pm" data-d="-1" aria-label="Togli punti a ${T.esc(nm)}">−</button><b class="pt">${T.odo(s.score[i])}</b><button class="pm" data-d="1" aria-label="Aggiungi punti a ${T.esc(nm)}">+</button></li>`;
  T.view(T.screen(punti.name, `<div class="blk"><span>Ogni tocco vale</span>${T.seg('passo', [[1, '1'], [2, '2'], [5, '5'], [10, '10'], [100, '100']], s.step)}</div>
    <ol class="tabp" id="tp">${s.names.map(riga).join('')}</ol>`,
  `<div class="pair"><button class="btn alt" id="nuova">Nuova partita</button><button class="btn alt" id="zero">Tieni premuto: azzera</button></div>`, false), el => {
    alto(el);
    const tp = el.querySelector('#tp');
    // chi è in testa si colora (se sono tutti pari, nessuno); con più telefoni i punti vanno in bacheca
    const capo = () => {
      const max = Math.max(...s.score), min = Math.min(...s.score);
      tp.querySelectorAll('li').forEach(li => li.classList.toggle('top', max > min && s.score[+li.dataset.i] === max));
      if (s.tel && s.tel === inStanza) T.rete.bacheca(s.tel, JSON.stringify([s.names, s.score]));
    };
    tp.addEventListener('click', e => {
      const b = e.target.closest('.pm');
      if (!b) return;
      const li = b.closest('li'), i = +li.dataset.i, prima = s.score[i], d = +b.dataset.d;
      s.score[i] += d * s.step;
      salvaPunti(s);
      const pt = li.querySelector('.pt');
      pt.innerHTML = T.odo(s.score[i], prima); T.roll(pt);
      T.tone(d > 0 ? 660 : 330, .05, 'sine', .1);
      capo();
    });
    el.querySelector('[data-seg="passo"]').addEventListener('change', () => { s.step = +T.segv('passo'); salvaPunti(s); });
    el.querySelector('#nuova').onclick = nuovaPartita;
    T.hold(el.querySelector('#zero'), () => { s.score = s.score.map(() => 0); salvaPunti(s); tabellone(s); });
    capo();
  });
};
// chi tiene i punti e ha ricaricato la pagina: sono salvati, tornano in bacheca
punti.riprendi = () => { const s = T.get('punti'); if (!s || !s.tel) return punti.start(); inStanza = s.tel; tabellone(s); };
// chi arriva dopo guarda i punti anche lui
punti.arriva = id => { if (!inStanza) return false; T.rete.tavolo(punti, [id], () => ({ r: inStanza })); return true; };
// chi entra: i punti di chi li tiene, in diretta, solo da guardare (d.r: la partita; dalla
// bacheca nomi e punti, da fuori: tagliati e forzati a numeri, mostrati con T.esc)
punti.tavolo = (d, stanza) => {
  const r = +d.r || 0;
  let prima = [];
  T.view(T.screen(punti.name, '<ol class="tabp" id="tp"><li><span class="nm">Un attimo…</span></li></ol>', '<p class="tocca">I punti li segna chi ha aperto la stanza</p>', false), el => {
    alto(el);
    const tp = el.querySelector('#tp');
    return T.rete.leggiBacheca(stanza, (n, t) => {
      if (n !== r) return;
      let x = []; try { x = JSON.parse(t) || []; } catch (e) {}
      const names = (Array.isArray(x[0]) ? x[0] : []).slice(0, 12).map(v => String(v).slice(0, 18));
      const score = names.map((_, i) => Math.round(+(Array.isArray(x[1]) && x[1][i])) || 0), max = Math.max(...score), min = Math.min(...score);
      tp.innerHTML = names.map((nm, i) => `<li class="${max > min && score[i] === max ? 'top' : ''}"><span class="nm">${T.esc(nm)}</span><b class="pt">${T.odo(score[i], prima[i] ?? score[i])}</b></li>`).join('');
      tp.querySelectorAll('.pt').forEach((b, i) => { if (prima[i] != null && prima[i] !== score[i]) T.roll(b); });
      prima = score;
    });
  });
};

// ---------- Chi comincia: un dito a testa sullo schermo, oppure si estrae un nome
const primo = {
  id: 'primo', min: 2, max: 30, name: 'Chi comincia', color: 'coral', tool: true, meta: 'Tutti · un dito a testa e si sceglie',
  icon: T.icon('<circle cx="50" cy="50" r="17"/><circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" stroke-width="9"/>')
};
const COLORI = ['lemon', 'sky', 'pink', 'lilac', 'orange', 'sand', 'coral'];

primo.start = () => {
  const p = T.players();
  const modo = p.length > 1 ? T.get('primo', 'dita') : 'dita';
  const seg = p.length > 1 ? T.seg('modo', [['dita', 'Un dito a testa'], ['nomi', 'Estrai un nome']], modo) : '';
  if (modo === 'nomi') return estrai(seg);
  T.view(T.screen(primo.name, `${seg}<div class="dita" id="dita"><p id="dmsg">Mettete <b>un dito a testa</b> qui sopra e tenetelo giù</p></div>`, '', false), el => {
    alto(el);
    cambiaModo(el);
    const area = el.querySelector('#dita'), msg = el.querySelector('#dmsg');
    const dita = new Map();
    let attesa = null, scelto = null, colore = 0;
    const scrivi = h => { msg.innerHTML = h; };
    const arma = () => {
      clearTimeout(attesa);
      if (scelto != null) return;
      if (dita.size > 1) { scrivi('Fermi così…'); attesa = setTimeout(scegli, 1600); }
      else scrivi(dita.size ? 'Serve almeno <b>un altro dito</b>' : 'Mettete <b>un dito a testa</b> qui sopra e tenetelo giù');
    };
    const scegli = () => {
      const ids = [...dita.keys()];
      scelto = T.pick(ids);
      dita.forEach((d, id) => d.el.classList.add(id === scelto ? 'win' : 'lose'));
      area.classList.add('fatto');
      scrivi('<b>Comincia questo dito!</b>');
      T.buzz(180); [523, 784].forEach((f, i) => setTimeout(() => T.tone(f, .18), i * 120));
    };
    const pos = (d, e) => {
      const r = area.getBoundingClientRect();
      d.el.style.left = (e.clientX - r.left) + 'px';
      d.el.style.top = (e.clientY - r.top) + 'px';
    };
    area.addEventListener('pointerdown', e => {
      e.preventDefault();
      // a scelta fatta, il primo tocco nuovo ricomincia da capo
      if (scelto != null && !dita.size) { area.querySelectorAll('.dito').forEach(x => x.remove()); area.classList.remove('fatto'); scelto = null; }
      if (scelto != null) return;
      try { area.setPointerCapture(e.pointerId); } catch (err) {}
      const d = { el: document.createElement('i') };
      d.el.className = 'dito';
      d.el.style.setProperty('--c', `var(--${COLORI[colore++ % COLORI.length]})`);
      area.appendChild(d.el); pos(d, e);
      dita.set(e.pointerId, d);
      T.tone(440 + dita.size * 60, .05, 'sine', .08);
      arma();
    });
    area.addEventListener('pointermove', e => { const d = dita.get(e.pointerId); if (d && scelto == null) pos(d, e); });
    const via = e => {
      const d = dita.get(e.pointerId);
      if (!d) return;
      dita.delete(e.pointerId);
      if (scelto == null) { d.el.remove(); arma(); }
      else if (!dita.size) scrivi('<b>Comincia questo dito!</b> Toccate per rifare');
    };
    ['pointerup', 'pointercancel'].forEach(k => area.addEventListener(k, via));
    area.addEventListener('contextmenu', e => e.preventDefault());
    return () => clearTimeout(attesa);
  });
};

const cambiaModo = el => {
  const s = el.querySelector('[data-seg="modo"]');
  if (s) s.addEventListener('change', () => { T.set('primo', T.segv('modo')); primo.start(); });
};

const estrai = seg => {
  const p = T.players();
  let giro = null;
  T.view(T.screen(primo.name, `${seg}${T.nomiRiga(2)}<div class="who"><p class="lead">Comincia</p><p class="n" id="nome" aria-live="polite">?</p></div>`,
  `<button class="btn big" id="go">Estrai</button>`, false), el => {
    alto(el);
    cambiaModo(el);
    const out = el.querySelector('#nome'), go = el.querySelector('#go');
    go.onclick = () => {
      if (giro) return;
      // i nomi girano sempre più piano, come una ruota che si ferma
      const pause = [50, 50, 55, 60, 70, 80, 95, 115, 140, 170, 210, 260];
      let k = 0, ultimo = -1;
      const passo = () => {
        let i = T.rnd(p.length);
        if (p.length > 1) while (i === ultimo) i = T.rnd(p.length);
        ultimo = i; out.textContent = p[i];
        if (k < pause.length) { T.tone(500 + k * 25, .03, 'square', .05); giro = setTimeout(passo, pause[k++]); }
        else { giro = null; out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop'); T.buzz(120); [523, 659, 784].forEach((f, j) => setTimeout(() => T.tone(f, .16), j * 110)); go.textContent = 'Estrai di nuovo'; }
      };
      passo();
    };
    return () => clearTimeout(giro);
  });
};

// ---------- Squadre a caso: dai nomi dei giocatori, squadre giuste in un tocco
const squadre = {
  id: 'squadre', min: 3, max: 30, squadre: true, name: 'Squadre a caso', color: 'sky', tool: true, meta: 'Da 3 · squadre giuste in un tocco',
  icon: T.icon('<circle cx="30" cy="32" r="13"/><rect x="11" y="50" width="38" height="36" rx="17"/><circle cx="70" cy="32" r="13"/><rect x="51" y="50" width="38" height="36" rx="17"/>')
};
const TEAM = [['Gialli', 'lemon'], ['Azzurri', 'sky'], ['Rosa', 'pink'], ['Viola', 'lilac'], ['Arancioni', 'orange'], ['Rossi', 'coral']];

squadre.start = () => {
  const p = T.players();
  if (p.length < 3) {
    T.view(T.screen(squadre.name, `<div class="who"><p class="n">Chi gioca?</p><p class="lead">Scrivete i nomi: le squadre si fanno da sole.</p></div>`,
    `<button class="btn big" id="pl">Aggiungi i giocatori</button>`, false), el => {
      el.querySelector('#pl').onclick = () => T.playersView(() => T.open(squadre));
    });
    return;
  }
  const max = Math.max(2, Math.min(TEAM.length, Math.floor(p.length / 2)));
  let k = Math.min(max, Math.max(2, T.get('squadre', 2))), fatte = null, fermo = false;
  const fai = () => {
    const t = Array.from({ length: k }, () => []);
    T.shuffle(p).forEach((nm, i) => t[i % k].push(nm));
    // la squadra con un giocatore in più non è sempre la prima
    return T.shuffle(t);
  };
  const disegna = () => T.view(T.screen(squadre.name,
    `${max > 2 ? `<div class="blk"><span>Quante squadre?</span>${T.seg('k', Array.from({ length: max - 1 }, (_, i) => [i + 2, String(i + 2)]), k)}</div>` : ''}
     ${fatte ? `<div class="teams${fermo ? ' fermo' : ''}">${fatte.map((t, i) => `<section class="team" style="--c:var(--${TEAM[i][1]});--i:${i}"><h3>${TEAM[i][0]}</h3><ul>${t.map((nm, j) => `<li style="--j:${j}">${T.scambia.nome(i + '-' + j, T.esc(nm))}</li>`).join('')}</ul></section>`).join('')}</div><p class="nota">Tocca due nomi per scambiarli</p>`
       : `${T.nomiRiga(3)}<div class="who"><p class="n">${p.length} giocatori</p><p class="lead">Tocca il tasto: si dividono in ${k} squadre a caso.</p></div>`}`,
    `<button class="btn big" id="go">${fatte ? 'Rimescola' : 'Fai le squadre'}</button>`, false), el => {
    alto(el);
    const s = el.querySelector('[data-seg="k"]');
    if (s) s.addEventListener('change', () => { k = +T.segv('k'); T.set('squadre', k); if (fatte) fatte = fai(); fermo = false; disegna(); });
    el.querySelector('#go').onclick = () => { fatte = fai(); fermo = false; disegna(); [392, 523, 659].forEach((f, i) => setTimeout(() => T.tone(f, .14), i * 90)); };
    // due nomi toccati si scambiano di squadra (senza rifare l'entrata delle squadre)
    if (fatte) T.scambia(el.querySelector('.teams'), (a, b) => {
      const [qa, ja] = a.split('-').map(Number), [qb, jb] = b.split('-').map(Number);
      [fatte[qa][ja], fatte[qb][jb]] = [fatte[qb][jb], fatte[qa][ja]];
      fermo = true; disegna();
    });
  });
  disegna();
};

// ---------- Dadi: da 1 a 3, con il totale
const dadi = {
  id: 'dadi', name: 'Dadi', color: 'sand', tool: true, meta: 'Da 1 a 3 dadi · se i vostri sono spariti',
  icon: T.icon('<rect x="12" y="12" width="76" height="76" rx="18" fill="none" stroke="currentColor" stroke-width="9"/><circle cx="33" cy="33" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="67" cy="67" r="8"/>')
};
const PIP = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
const faccia = v => `<svg viewBox="0 0 100 100" class="die"><rect x="4" y="4" width="92" height="92" rx="20"/>${PIP[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</svg>`;

dadi.start = () => {
  let n = Math.min(3, Math.max(1, T.get('dadi', 2))), val = [], giro = null;
  const nuovi = () => { val = Array.from({ length: n }, () => 1 + T.rnd(6)); };
  nuovi();
  T.view(T.screen(dadi.name, `${T.seg('n', [[1, '1 dado'], [2, '2 dadi'], [3, '3 dadi']], n)}
    <button class="dice n${n}" id="dice" aria-label="Tira i dadi">${val.map(faccia).join('')}</button>
    <p class="tot" id="tot" aria-live="polite">Tocca i dadi o il tasto</p>`,
  `<button class="btn big" id="go">Tira</button>`, false), el => {
    alto(el);
    const box = el.querySelector('#dice'), tot = el.querySelector('#tot');
    const disegna = () => { box.className = 'dice n' + n; box.innerHTML = val.map(faccia).join(''); };
    const tira = () => {
      if (giro) return;
      box.classList.add('rolling');
      let k = 0;
      giro = setInterval(() => {
        nuovi(); disegna(); box.classList.add('rolling');
        T.tone(260 + T.rnd(160), .03, 'square', .05);
        if (++k < 8) return;
        clearInterval(giro); giro = null; box.classList.remove('rolling');
        const somma = val.reduce((a, b) => a + b, 0), uguali = n > 1 && val.every(v => v === val[0]);
        tot.innerHTML = n > 1 ? `${uguali ? (n === 2 ? '<b>Doppio!</b> ' : '<b>Tris!</b> ') : ''}Totale <b>${somma}</b>` : `È uscito <b>${somma}</b>`;
        T.buzz(40);
      }, 70);
    };
    box.onclick = tira;
    el.querySelector('#go').onclick = tira;
    el.querySelector('[data-seg="n"]').addEventListener('change', () => {
      n = +T.segv('n'); T.set('dadi', n); nuovi(); disegna(); tot.textContent = 'Tocca i dadi o il tasto';
    });
    return () => clearInterval(giro);
  });
};

// ---------- Clessidra: il tempo grande, il suono alla fine (per i giochi in scatola)
const clessidra = {
  id: 'clessidra', name: 'Clessidra', color: 'orange', tool: true, meta: 'Per ogni gioco · tempo grande e suono alla fine',
  icon: T.icon('<rect x="18" y="5" width="64" height="11" rx="5.5"/><rect x="18" y="84" width="64" height="11" rx="5.5"/><path d="M27 16h46L55 50l18 34H27l18-34z"/>')
};
const mmss = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

clessidra.start = () => {
  let durata = T.get('clessidra', 60) * 1000, resto = durata, fine = 0, id = null, bip = 0;
  T.view(T.screen(clessidra.name, `<div class="blk"><span>Quanti minuti?</span>${T.seg('minuti', [[30, '½'], [60, '1'], [120, '2'], [180, '3'], [300, '5']], durata / 1000)}</div>
    <button class="clock" id="clock" aria-label="Avvia o metti in pausa" style="--p:1"><span id="tempo" class="num">${mmss(resto)}</span></button>`,
  `<button class="btn big" id="go">Via</button><button class="btn alt" id="rifai" hidden>Ricomincia</button>`, false), el => {
    alto(el);
    const clock = el.querySelector('#clock'), tempo = el.querySelector('#tempo'), go = el.querySelector('#go'), rifai = el.querySelector('#rifai');
    const mostra = () => { tempo.textContent = mmss(resto); clock.style.setProperty('--p', resto / durata); };
    const ferma = () => { clearInterval(id); id = null; };
    // il tempo si conta dall'ora di fine: giusto anche se il telefono rallenta o si spegne lo schermo
    const tick = () => {
      resto = Math.max(0, fine - Date.now()); mostra();
      const sec = Math.ceil(resto / 1000);
      if (sec <= 5 && sec > 0 && sec !== bip) { bip = sec; T.tone(880, .07, 'square', .1); }
      if (resto <= 0) finito();
    };
    const finito = () => {
      ferma(); clock.classList.add('fine'); tempo.textContent = 'Tempo!';
      go.textContent = 'Di nuovo'; rifai.hidden = true;
      T.buzz([400, 150, 400, 150, 400]);
      [0, 320, 640].forEach(t => setTimeout(() => T.tone(988, .25, 'square', .15), t));
    };
    const via = () => {
      if (id) { ferma(); resto = Math.max(0, fine - Date.now()); mostra(); go.textContent = 'Riprendi'; clock.classList.add('pausa'); return; }
      if (resto <= 0) { resto = durata; clock.classList.remove('fine'); }
      clock.classList.remove('pausa');
      fine = Date.now() + resto; bip = 0; id = setInterval(tick, 200);
      go.textContent = 'Pausa'; rifai.hidden = false; T.tone(660, .08);
    };
    const daCapo = () => { ferma(); resto = durata; clock.classList.remove('fine', 'pausa'); go.textContent = 'Via'; rifai.hidden = true; mostra(); };
    go.onclick = via; clock.onclick = via; rifai.onclick = daCapo;
    el.querySelector('[data-seg="minuti"]').addEventListener('change', () => { durata = +T.segv('minuti') * 1000; T.set('clessidra', durata / 1000); daCapo(); });
    return ferma;
  });
};

[punti, primo, squadre, dadi, clessidra].forEach(T.add);
}
