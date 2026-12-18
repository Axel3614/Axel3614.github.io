{
// Gioco dell'oca, quello tradizionale (di nessuno): 63 caselle più la
// partenza, due dadi, le oche che raddoppiano il passo e le caselle con le
// sorprese. Il tabellone è nostro: 8 righe da 8 a serpentina, dalla partenza
// in basso a sinistra alla 63 in alto. La partita resta salvata (tavolata:oca).
const g = {
  id: 'oca', min: 2, max: 8, name: "Gioco dell'oca", color: 'lemon', meta: 'Da 2 a 8 · dadi, oche e sorprese',
  icon: T.icon('<path d="M8 52l18 6c6-4 14-6 24-5l10 1c4-8 3-16-1-22-4-8 1-18 10-18 7 0 12 5 12 11l15 5-15 4c-1 9-5 16-10 22 9 6 12 16 8 26-6 12-20 18-38 18-20 0-34-10-36-28-1-8 1-14 3-20z"/>'),
  rules: '<ol><li>A turno si tirano i <b>due dadi</b>: la pedina va avanti da sola.</li><li>Sulle <b>oche</b> si va avanti ancora dello stesso numero.</li><li>Le caselle colorate hanno sorprese: ponte, locanda, pozzo, labirinto, prigione e scheletro. L’app dice cosa succede.</li><li>Vince chi arriva <b>esatto</b> alla 63: i passi in più si fanno all’indietro.</li></ol>'
};
const COL = ['lemon', 'sky', 'pink', 'mint', 'orange', 'lilac', 'sand', 'coral'];
const OCHE = new Set([5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59]);
const ICONE = {
  oca: '<path d="M8 52l18 6c6-4 14-6 24-5l10 1c4-8 3-16-1-22-4-8 1-18 10-18 7 0 12 5 12 11l15 5-15 4c-1 9-5 16-10 22 9 6 12 16 8 26-6 12-20 18-38 18-20 0-34-10-36-28-1-8 1-14 3-20z"/>',
  ponte: '<path d="M4 34h92v14h-8C82 32 68 24 50 24S18 32 12 48H4z"/><path d="M4 48h10v36H4zM86 48h10v36H86z"/>',
  locanda: '<path d="M50 10L6 46h12v42h24V64h16v24h24V46h12z"/>',
  pozzo: '<path d="M18 30h64L72 12H28z"/><path d="M26 30h7v22h-7zM67 30h7v22h-7z"/><rect x="14" y="52" width="72" height="36" rx="8"/>',
  labirinto: '<path d="M12 12h76v76H24V24h52v52H36V36h28v28H48" fill="none" stroke="currentColor" stroke-width="9"/>',
  prigione: '<path d="M10 10h80v9H10zM10 81h80v9H10zM18 19h9v62h-9zM37 19h9v62h-9zM55 19h9v62h-9zM73 19h9v62h-9z"/>',
  scheletro: '<path fill-rule="evenodd" d="M50 8C27 8 12 24 12 45c0 12 6 21 14 27v18h48V72c8-6 14-15 14-27C88 24 73 8 50 8zM28 46a9 9 0 1 0 18 0a9 9 0 1 0-18 0zM54 46a9 9 0 1 0 18 0a9 9 0 1 0-18 0z"/>',
  arrivo: '<path d="M50 4l13 29 31 3-23 21 7 31-28-17-28 17 7-31L6 36l31-3z"/>'
};
const SPECIALI = { 6: 'ponte', 19: 'locanda', 31: 'pozzo', 42: 'labirinto', 52: 'prigione', 58: 'scheletro', 63: 'arrivo' };
const tipo = n => SPECIALI[n] || (OCHE.has(n) ? 'oca' : '');
const COLORE = { oca: 'lemon', ponte: 'sky', locanda: 'orange', pozzo: 'lilac', labirinto: 'pink', prigione: 'coral', scheletro: 'sand', arrivo: 'mint' };
const PIP = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
const dado = v => `<svg viewBox="0 0 100 100" class="die"><rect x="4" y="4" width="92" height="92" rx="20"/>${PIP[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</svg>`;
const piano = matchMedia('(prefers-reduced-motion: reduce)');
const salva = s => T.set('oca', s);

g.start = () => {
  const s = T.get('oca');
  if (!s || !s.nomi || s.vinto >= 0) return setup();
  T.view(T.screen(g.name, `<div class="who"><p class="lead">C'è una partita a metà</p><p class="n">${s.nomi.map(T.esc).join(', ')}</p><p>Riprendete da dove eravate?</p></div>`,
    `<button class="btn big" id="via">Continua la partita</button><button class="btn alt" id="nuova">Nuova partita</button>`), el => {
    el.querySelector('#via').onclick = () => gioca(s);
    el.querySelector('#nuova').onclick = setup;
  });
};

const setup = () => {
  const c = Object.assign({ n: 4 }, T.get('oca:opz', {}));
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(8, c.n)), 2, 8)}
  </div><div class="oca-legenda">${Object.entries({ oca: 'Oca: altri passi', ponte: '6 Ponte', locanda: '19 Locanda', pozzo: '31 Pozzo', labirinto: '42 Labirinto', prigione: '52 Prigione', scheletro: '58 Scheletro', arrivo: '63 Arrivo' }).map(([k, t]) => `<span style="--c:var(--${COLORE[k]})"><svg viewBox="0 0 100 100" aria-hidden="true">${ICONE[k]}</svg>${t}</span>`).join('')}</div>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const n = T.num('n');
      T.set('oca:opz', { n });
      gioca(nuova(T.names(n)));
    };
  });
};

const nuova = nomi => ({ nomi, pos: nomi.map(() => 0), fermo: nomi.map(() => 0), tocca: T.rnd(nomi.length), dadi: null, msg: null, vinto: -1 });

// ---- un tiro: i passi della pedina (con cosa dire a ogni passo) e com'è
// finita, senza toccare lo schermo
const muovi = (s, i, d) => {
  const tot = d[0] + d[1], passi = [], nome = `<b>${T.esc(s.nomi[i])}</b>`;
  let p = s.pos[i], dir = 1, ev = '', riassunto = '';
  const cammina = n => {
    for (let k = 0; k < n; k++) {
      if (p === 63) { dir = -1; ev = 'Troppo! Alla 63 si arriva esatti: i passi in più si fanno indietro'; }
      p += dir; passi.push({ n: p, ev }); ev = '';
    }
  };
  const salta = (a, testo) => { p = a; passi.push({ n: a, salto: true, ev: testo }); riassunto = testo; };
  // dalla partenza con 9: 6 e 3 alla 26, 5 e 4 alla 53 (se no si vola di oca in oca fino in fondo)
  if (p === 0 && tot === 9) {
    cammina(9);
    const a = d.includes(6) ? 26 : 53;
    salta(a, `${d.includes(6) ? '6 e 3' : '5 e 4'} dalla partenza: ${nome} va dritto alla <b>${a}</b>!`);
  } else {
    cammina(tot);
    if (dir < 0) riassunto = `Troppo! Alla 63 si arriva esatti: ${nome} torna alla <b>${p}</b>`;
    // sulle oche si rifà lo stesso passo, nella stessa direzione
    for (let giri = 0; OCHE.has(p) && giri < 10; giri++) {
      const verso = dir < 0 ? ' indietro' : '';
      ev = `Oca! Altri ${tot} passi${verso}`;
      cammina(tot);
      riassunto = `Oca! Altri ${tot} passi${verso}: ${nome} va alla <b>${p}</b>`;
    }
  }
  let fermo = 0, liberi = null;
  const t = tipo(p);
  if (t === 'ponte') salta(12, `Ponte: ${nome} passa dritto alla <b>12</b>`);
  else if (t === 'labirinto') salta(39, `Labirinto: ${nome} si perde e torna alla <b>39</b>`);
  else if (t === 'scheletro') salta(0, `Scheletro! ${nome} torna alla <b>partenza</b>`);
  else if (t === 'locanda') { fermo = 3; riassunto = `Locanda: ${nome} si ferma a dormire e salta 3 turni`; }
  else if (t === 'pozzo' || t === 'prigione') {
    // chi era già lì esce, il nuovo arrivato resta
    fermo = -1;
    liberi = s.nomi.map((_, j) => j !== i && s.pos[j] === p && s.fermo[j] === -1);
    const fuori = s.nomi.filter((_, j) => liberi[j]).map(x => `<b>${T.esc(x)}</b>`);
    riassunto = (t === 'pozzo' ? `Pozzo: ${nome} resta giù finché non ci cade un altro` : `Prigione: ${nome} resta dentro finché non arriva un altro`)
      + (fuori.length ? `. ${fuori.join(' e ')} ${t === 'pozzo' ? 'esce dal pozzo' : 'esce di prigione'}!` : '');
  }
  if (!riassunto) riassunto = `${nome} va sulla <b>${p}</b>`;
  return { passi, fine: p, fermo, liberi, riassunto };
};

// ---- a chi tocca dopo: chi è alla locanda salta, chi è nel pozzo o in prigione aspetta
const avanti = s => {
  const n = s.nomi.length, note = [];
  if (s.fermo.every(f => f === -1)) { s.fermo = s.fermo.map(() => 0); note.push('Tutti bloccati: liberi tutti!'); }
  for (let k = 0; k < n * 5; k++) {
    s.tocca = (s.tocca + 1) % n;
    const f = s.fermo[s.tocca], nome = `<b>${T.esc(s.nomi[s.tocca])}</b>`;
    if (f === 0) break;
    if (f > 0) { s.fermo[s.tocca]--; note.push(`${nome} dorme alla locanda`); }
    else note.push(`${nome} aspetta ${s.pos[s.tocca] === 31 ? 'nel pozzo' : 'in prigione'}`);
  }
  return note;
};

// ---- la partita: in alto a chi tocca e l'ultimo tiro, poi il tabellone, sotto "Tira i dadi"
const casella = n => {
  const r = Math.floor(n / 8), c = r % 2 ? 7 - n % 8 : n % 8, t = n === 0 ? 'via' : tipo(n);
  return `<div class="cas${t ? ' c-' + t : ''}${COLORE[t] ? ' sp' : ''}" data-n="${n}" style="grid-row:${8 - r};grid-column:${c + 1}${COLORE[t] ? `;--c:var(--${COLORE[t]})` : ''}"><span class="nr">${n === 0 ? 'Via' : n}</span>${ICONE[t] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${ICONE[t]}</svg>` : ''}<span class="pd"></span></div>`;
};
const pedina = (s, j) => `<i class="pedina${j === s.tocca ? ' ora' : ''}" data-p="${j}" style="--c:var(--${COL[j % COL.length]})"></i>`;

const gioca = s => {
  salva(s);
  const i = s.tocca, m0 = s.msg || { fatto: 'Si parte tutti dal <b>Via</b>, in basso a sinistra.', note: [] };
  T.view(T.screen(g.name, `<div class="oca-turno"><i style="--c:var(--${COL[i % COL.length]})"></i><span>Tocca ${T.ad(s.nomi[i])} <b>${T.esc(s.nomi[i])}</b></span><span class="oca-dadi" aria-label="${s.dadi ? `Ultimo tiro: ${s.dadi[0]} e ${s.dadi[1]}` : 'Ancora nessun tiro'}">${s.dadi ? s.dadi.map(dado).join('') : ''}</span></div>
    <div class="oca-msg" aria-live="polite"><p>${m0.fatto}</p>${m0.note.length ? `<small>${m0.note.join(' · ')}</small>` : ''}</div>
    <div class="oca">${Array.from({ length: 64 }, (_, n) => casella(n)).join('')}</div>`,
  `<button class="btn big" id="tira">Tira i dadi</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    const metti = (j, n) => {
      const vecchia = el.querySelector(`.pedina[data-p="${j}"]`);
      if (vecchia) vecchia.remove();
      el.querySelector(`.cas[data-n="${n}"] .pd`).insertAdjacentHTML('beforeend', pedina(s, j));
    };
    s.pos.forEach((p, j) => metti(j, p));
    // chi è alla locanda, nel pozzo o in prigione ha la pedina spenta
    el.querySelectorAll('.pedina').forEach(x => x.classList.toggle('ferma', s.fermo[+x.dataset.p] !== 0));
    const msg = el.querySelector('.oca-msg'), b = el.querySelector('#tira'), dd = el.querySelector('.oca-dadi');
    let giro = null;
    b.onclick = () => {
      if (b.disabled) return;
      b.disabled = true;
      const d = [1 + T.rnd(6), 1 + T.rnd(6)], m = muovi(s, i, d), lento = !piano.matches;
      dd.innerHTML = d.map(dado).join(''); dd.classList.add('rolling');
      dd.setAttribute('aria-label', `Tiro: ${d[0]} e ${d[1]}`);
      msg.innerHTML = `<p>${T.esc(s.nomi[i])} tira <b>${d[0]} + ${d[1]} = ${d[0] + d[1]}</b></p>`;
      T.tone(300, .05, 'square', .06);
      let k = 0;
      // passo dopo passo; prima di un salto (ponte, labirinto, scheletro) si vede dove si è arrivati
      const passo = () => {
        if (k >= m.passi.length) return fine();
        const v = m.passi[k++], poi = m.passi[k];
        if (v.ev) msg.innerHTML = `<p>${v.ev}</p>`;
        metti(i, v.n);
        T.tone(v.salto ? 440 : 600 + (k % 2) * 80, v.salto ? .15 : .03, 'sine', .07);
        giro = setTimeout(passo, !lento ? 0 : poi && (poi.salto || poi.ev) ? 650 : v.salto ? 450 : 140);
      };
      const fine = () => {
        s.pos[i] = m.fine; s.dadi = d;
        if (m.liberi) m.liberi.forEach((l, j) => { if (l) s.fermo[j] = 0; });
        s.fermo[i] = m.fermo;
        if (m.fine === 63) {
          s.vinto = i; salva(s);
          [523, 659, 784, 1046].forEach((f, q) => setTimeout(() => T.tone(f, .15), q * 110)); T.buzz([40, 40, 80]);
          return vince(s);
        }
        s.msg = { fatto: m.riassunto, note: avanti(s) };
        gioca(s);
      };
      giro = setTimeout(() => { dd.classList.remove('rolling'); passo(); }, lento ? 600 : 0);
    };
    return () => clearTimeout(giro);
  });
};

const vince = s => T.view(T.screen(g.name, `<div class="who"><p class="lead">Arriva alla 63</p><p class="n vince" style="--c:var(--${COL[s.vinto % COL.length]})">${T.esc(s.nomi[s.vinto])}</p><p>Ha vinto il gioco dell'oca!</p></div>`,
  `<button class="btn big" id="ancora">Rivincita</button><button class="btn alt" id="set">Cambia giocatori</button>`), el => {
  el.querySelector('#ancora').onclick = () => gioca(nuova(s.nomi));
  el.querySelector('#set').onclick = setup;
});

T.add(g);
}
