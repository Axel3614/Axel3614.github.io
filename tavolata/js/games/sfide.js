{
// Sfide a due: giochi da tavoliere per due sullo stesso telefono (Tris
// fantasma, Quattro in fila, Reversi, Dama, Mulino), o ognuno col suo.
// Si scelgono i due tra i nomi della serata; dopo ogni partita c'è la
// rivincita (comincia l'altro) o si cambia coppia. Le vittorie si contano
// finché si resta nel gioco.
const COL = ['lemon', 'pink'];
const SENZA = ['Giallo', 'Rosa'];

// ---- chi gioca: due nomi tra i giocatori (con due nomi o nessuno non c'è da
// scegliere); in cima la riga per mettere o cambiare i nomi
const scegli = g => {
  T.inCorso = null;
  const p = T.players(), due = p.length === 2 ? p : SENZA;
  let sel = T.get('sfide:coppia', []).map(x => p.indexOf(x)).filter(i => i >= 0);
  if (sel.length !== 2) sel = [0, 1];
  T.view(T.screen(g.name, `<div class="set">${T.rete.riga(T.get('sfide:tel'), '', 'L\'altro inquadra un QR e gioca dal suo telefono')}<div class="senza-tel">${T.nomiRiga(2)}${p.length > 2
    ? `<div class="blk"><span>Chi gioca?<small>Toccate due nomi</small></span>
      <div class="chi2">${p.map((x, i) => `<button data-i="${i}">${T.esc(x)}</button>`).join('')}</div></div>`
    : `<div class="blk"><span>Chi gioca?</span><p class="contro">${due.map((x, j) => `<b style="--c:var(--${COL[j]})">${T.esc(x)}</b>`).join('<i>contro</i>')}</p></div>`}</div></div>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    const go = el.querySelector('#go'), tel = () => T.on('tel');
    T.rete.tasto(el, '#go', 'Inizia');
    const via = c => { T.set('sfide:tel', tel()); if (tel()) apriTel(g); else solo(g, { p: T.rnd(2), m: c, q: [] }); };
    if (p.length <= 2) { go.onclick = () => via(due); return; }
    const segna = () => {
      el.querySelectorAll('.chi2 button').forEach(b => {
        const k = sel.indexOf(+b.dataset.i);
        b.setAttribute('aria-pressed', k >= 0);
        b.style.setProperty('--c', k >= 0 ? `var(--${COL[k]})` : '');
      });
      go.disabled = !tel() && sel.length !== 2;
    };
    el.querySelector('#tel').addEventListener('click', () => setTimeout(segna));
    el.querySelectorAll('.chi2 button').forEach(b => b.onclick = () => {
      const i = +b.dataset.i, k = sel.indexOf(i);
      if (k >= 0) sel.splice(k, 1); else { sel.push(i); if (sel.length > 2) sel.shift(); }
      segna();
    });
    go.onclick = () => { const c = sel.map(i => p[i]); if (!tel()) T.set('sfide:coppia', c); via(c); };
    segna();
  });
};

// in più di due chi vince resta: il prossimo è quello dopo chi ha perso, nell'ordine dei giocatori
const prossimo = (vince, perde) => {
  const l = T.players();
  if (l.length < 3 || !l.includes(vince) || !l.includes(perde)) return null;
  let i = l.indexOf(perde);
  do i = (i + 1) % l.length; while (l[i] === vince);
  return l[i];
};

// ---- una serie di partite tra due: chi comincia si alterna, le vittorie si contano
const serie = (g, nomi, gioca, tel) => {
  const ctx = { nomi, vinte: [tel.v || 0, 0], primo: tel.p, mio: tel.j };   // mio: null col telefono solo
  ctx.nome = j => `<b style="color:var(--${COL[j]})">${T.esc(nomi[j])}</b>`;
  ctx.tocca = j => j === tel.j ? '<b>Tocca a te!</b>' : `Tocca ${T.ad(nomi[j])} ${ctx.nome(j)}`;
  // la partita è finita: j vince (-1 pareggio)
  ctx.esito = j => {
    T.inCorso = null; ctx.ha = j;
    if (j >= 0) { ctx.vinte[j]++; [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110)); T.buzz([40, 40, 80]); }
    else T.tone(440, .3);
  };
  // la schermata: chi gioca in alto, cosa succede, il tavoliere; a fine partita la rivincita
  ctx.vista = (cur, tav, stato, finita, bind) => { const altro = finita && tel.q && ctx.ha >= 0 ? prossimo(nomi[ctx.ha], nomi[1 - ctx.ha]) : null; T.view(T.screen(g.name,
    `<div class="duello">${nomi.map((n, j) => `<span class="${!finita && j === cur ? 'on' : ''}" style="--c:var(--${COL[j]})"><i></i><em>${T.esc(n)}</em><b class="num" aria-label="partite vinte">${ctx.vinte[j]}</b></span>`).join('')}</div>
    <p class="stato" aria-live="polite">${stato}</p><div class="tav">${tav}</div>`,
  !finita ? (tel.q ? `<button class="btn alt" id="annulla"${!tel.q.length || tel.q[tel.q.length - 1] === 'R' ? ' disabled' : ''}>Annulla l'ultima mossa</button>` : '') : !tel.host ? '<button class="btn big" id="ancora">Rivincita</button>' : `<div class="pair"><button class="btn alt" id="altri">${altro ? `Avanti ${T.esc(altro)}` : 'Cambia'}</button><button class="btn" id="ancora">Rivincita</button></div>`), el => {
    el.querySelector('.stage').classList.add('alto');
    if (finita) {
      el.querySelector('#ancora').onclick = () => { ctx.primo = 1 - ctx.primo; T.inCorso = true; gioca(ctx); };
      const a = el.querySelector('#altri'); if (a) a.onclick = altro ? () => { const m = [nomi[ctx.ha], altro]; T.set('sfide:coppia', m); solo(g, { p: 1, m, q: [], v: ctx.vinte[ctx.ha] }); } : g.start;
    }
    if (bind) bind(el);
    return tel.lega(el, cur, finita);
  }); };
  T.inCorso = true;
  gioca(ctx);
};

// ---- ognuno col suo telefono (0.16.0): sui due telefoni gira la stessa partita. Ogni
// tocco di chi è di turno (e la rivincita, di tutti e due) va in a/s<k> (T.rete.segno)
// e l'altro telefono lo rifà uguale: le sfide non tirano a sorte, così restano uguali.
// Chi rientra rifà tutti i tocchi dall'inizio, senza suoni. d arriva da fuori: r la
// partita, j il mio posto, p chi comincia, m i nomi (testi solo con T.esc)
const apriTel = g => T.rete.apri(g, 2, avviaTel(g));
const avviaTel = g => (nomi, ids, mio, stanza) => {
  const d = { r: Date.now(), p: T.rnd(2), m: nomi.map(x => [...x].slice(0, 14).join('')) };
  T.rete.tavolo(g, ids, j => ({ ...d, j }));
  T.rete.ricorda(g, { d: { ...d, j: mio }, stanza });
  g.tavolo({ ...d, j: mio }, stanza, true);
};
// i tasti del tavoliere in ordine: ogni tocco è il suo numero (o R: la rivincita), così la partita si
// rifà uguale sull'altro telefono, o dopo aver ricaricato. tocco(q): cosa fare quando uno tocca
const tasti = (el, finita, tocco, puo = () => true) => {
  const rifai = {};
  el.querySelectorAll('.tav [data-i], .tav [data-c]').forEach((x, q) => {
    const h = x.onclick;
    if (!h) return;
    rifai[q] = h;
    x.onclick = () => { if (!finita && puo()) tocco(q); };
  });
  const a = el.querySelector('#ancora');
  if (a) { rifai.R = a.onclick; a.onclick = () => tocco('R'); }
  return rifai;
};
// si rifanno i tocchi in silenzio (rifai() dà i tasti di adesso)
let voce = null, ridai = 0;   // com'erano suoni e vibrazione: due volte di fila non si perdono
const muti = fn => {
  voce = voce || { suoni: T.opz.suoni, vibra: T.opz.vibra };
  T.opz.suoni = T.opz.vibra = false; fn();
  clearTimeout(ridai); ridai = setTimeout(() => { Object.assign(T.opz, voce); voce = null; }, 600);
};

// ---- un telefono solo: i tocchi (q) restano salvati. Si annulla rifacendo la partita da capo senza
// l'ultima mossa; ricaricata la pagina, dalla home si riprende (T.rete.torna)
const solo = (g, d) => {
  const q = [];
  let rifai = {}, di = [];   // di: chi ha fatto ogni tocco
  const salva = finita => finita ? T.rete.scorda() : T.rete.ricorda(g, { p: d.p, m: d.m, v: d.v, q }, true);
  const fai = x => { const h = rifai[x]; if (!h) return; q.push(x); di.push(turno); h(); };
  let turno = 0, muto = true;
  const tel = { j: null, p: d.p, v: d.v, host: true, q };   // v: le vittorie di chi è rimasto dalla sfida prima
  tel.lega = (el, cur, finita) => {
    turno = cur;
    rifai = tasti(el, finita, fai);
    if (!muto) salva(finita);
    const a = el.querySelector('#annulla');
    if (a) a.onclick = () => {
      // una mossa può essere di più tocchi (Dama, Mulino): si torna a quando toccava a chi l'ha fatta
      const l = q.slice(), chi = di[l.length - 1];
      do l.pop(); while (g.passi && l.length && l[l.length - 1] !== 'R' && di[l.length - 1] === chi);
      T.tone(330, .08); T.buzz(20);
      solo(g, { ...d, q: l });
    };
  };
  const via = () => { serie(g, d.m, g.gioca, tel); d.q.forEach(fai); };
  d.q.length ? muti(via) : via();
  muto = false;
  salva(false);
};
const inRete = (d, stanza, host) => {
  const tel = { j: d.j === 1 ? 1 : 0, p: d.p === 1 ? 1 : 0, r: +d.r || 0, host, id: String(Math.random()).slice(2) };
  let fatti = 0, rifai = {}, fuori = false, prima = true;
  const scrivi = (k, q, n = 0) => T.rete.segno(stanza, tel.r, k, String(q)).catch(() => n < 5 ? setTimeout(() => scrivi(k, q, n + 1), 2000) : T.avviso('Niente internet: la mossa non arriva all\'altro telefono'));
  const tocco = q => { scrivi(fatti++, q); rifai[q](); };
  // chi non è di turno sente solo un no
  tel.lega = (el, cur, finita) => {
    el.querySelector('.duello').dataset.serie = tel.id;
    rifai = tasti(el, finita, tocco, () => { if (cur === tel.j) return true; T.tone(150, .12); T.buzz(30); });
    if (fuori && !finita && cur === tel.j) T.buzz([60, 40, 60]);
    // fuori dalla serie (home, un altro gioco, la stanza riaperta) si smette di ascoltare
    return () => setTimeout(() => { if (!document.querySelector(`.duello[data-serie="${tel.id}"]`)) stop(); });
  };
  const stop = T.rete.segni(stanza, tel.r, l => {
    const muto = prima && l.length > fatti, tutti = () => { while (fatti < l.length) { const q = l[fatti++], h = rifai[q === 'R' ? q : +q]; if (h) h(); } };
    prima = false; fuori = true;
    if (muto) muti(tutti); else tutti();
    fuori = false;
  });
  return tel;
};
const suona = j => { T.tone(j ? 440 : 587, .07); T.buzz(15); };

// ================= Tris fantasma =================
const LINEE3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const SEGNO = ['<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M25 25 75 75M75 25 25 75"/></svg>', '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="27"/></svg>'];
const tris = {
  id: 'tris', min: 2, max: 2, name: 'Tris fantasma', color: 'pink', meta: 'In 2 · tre segni a testa, il più vecchio sparisce',
  icon: T.icon('<path d="M10 36H90M10 64H90M36 10V90M64 10V90" stroke="currentColor" stroke-width="7" fill="none"/><circle cx="23" cy="23" r="9"/><circle cx="77" cy="77" r="9" opacity=".4"/>'),
  rules: '<ol><li>A turno mettete il vostro segno: <b>tre in fila</b> (anche in diagonale) vince.</li><li>Ognuno ha solo <b>3 segni</b>: quando metti il quarto, il tuo più vecchio sparisce.</li><li>Il segno che sta per sparire diventa <b>trasparente</b>: occhio!</li><li>Non si pareggia mai: si va avanti finché qualcuno fa tris.</li></ol>'
};
tris.gioca = ctx => {
  const cel = Array(9).fill(-1), storia = [[], []];
  let cur = ctx.primo;
  const fai = (riga, nuova) => {
    const finita = !!riga, fantasma = !finita && storia[cur].length === 3 ? storia[cur][0] : -1;
    ctx.vista(cur, `<div class="tris">${cel.map((v, i) => `<button data-i="${i}" class="${v < 0 ? '' : 'c' + v}${i === fantasma ? ' fantasma' : ''}${finita && riga.includes(i) ? ' vince' : ''}${i === nuova ? ' nuova' : ''}"${v >= 0 || finita ? ' disabled' : ''} aria-label="Casella ${i + 1}${v < 0 ? ', libera' : ''}">${v < 0 ? '' : SEGNO[v]}</button>`).join('')}</div>`,
    finita ? `Tris! Vince ${ctx.nome(cur)}` : ctx.tocca(cur) + (fantasma >= 0 ? '<small>il tuo segno chiaro sta per sparire</small>' : ''), finita, el => {
      el.querySelectorAll('.tris button').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (cel[i] >= 0 || finita) return;
        if (storia[cur].length === 3) cel[storia[cur].shift()] = -1;
        cel[i] = cur; storia[cur].push(i); suona(cur);
        const r = LINEE3.find(l => l.every(k => cel[k] === cur));
        if (r) { ctx.esito(cur); return fai(r, i); }
        cur = 1 - cur; fai(null, i);
      });
    });
  };
  fai(null, -1);
};

// ================= Quattro in fila =================
const QC = 7, QR = 6;
const quattro = {
  id: 'quattro', min: 2, max: 2, name: 'Quattro in fila', color: 'sky', meta: 'In 2 · la pedina cade giù, fai quattro in fila',
  icon: T.icon('<rect x="8" y="14" width="84" height="72" rx="12" opacity=".5"/><circle cx="30" cy="70" r="11"/><circle cx="50" cy="70" r="11"/><circle cx="70" cy="70" r="11"/><circle cx="50" cy="44" r="11"/>'),
  rules: '<ol><li>A turno scegliete una <b>colonna</b>: la pedina cade giù fino in fondo.</li><li><b>Quattro pedine in fila</b> vincono: in orizzontale, in verticale o in diagonale.</li><li>Tabellone pieno senza quattro in fila: <b>pareggio</b>.</li></ol>'
};
quattro.gioca = ctx => {
  const cel = Array(QC * QR).fill(-1); // riga 0 in alto
  let cur = ctx.primo, mosse = 0;
  const fila = i => {
    const r0 = Math.floor(i / QC), c0 = i % QC, v = cel[i];
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const l = [i];
      for (const s of [1, -1]) {
        let r = r0 + dr * s, c = c0 + dc * s;
        while (r >= 0 && r < QR && c >= 0 && c < QC && cel[r * QC + c] === v) { l.push(r * QC + c); r += dr * s; c += dc * s; }
      }
      if (l.length >= 4) return l;
    }
    return null;
  };
  const fai = (esito, riga, nuova) => {
    const finita = esito != null;
    ctx.vista(cur, `<div class="quattro" style="--c:var(--${COL[cur]})">${Array.from({ length: QC }, (_, c) => {
      const piena = cel[c] >= 0;
      return `<button data-c="${c}"${piena || finita ? ' disabled' : ''} aria-label="Colonna ${c + 1}${piena ? ', piena' : ''}">${Array.from({ length: QR }, (_, r) => {
        const i = r * QC + c, v = cel[i];
        return `<i class="${v < 0 ? '' : 'c' + v}${i === nuova ? ' nuova' : ''}${riga && riga.includes(i) ? ' vince' : ''}" style="--r:${r + 1}"></i>`;
      }).join('')}</button>`;
    }).join('')}</div>`,
    !finita ? ctx.tocca(cur) : esito >= 0 ? `Quattro in fila! Vince ${ctx.nome(esito)}` : 'Tabellone pieno: <b>pareggio!</b>', finita, el => {
      el.querySelectorAll('.quattro button').forEach(b => b.onclick = () => {
        if (finita) return;
        const c = +b.dataset.c;
        let r = QR - 1;
        while (r >= 0 && cel[r * QC + c] >= 0) r--;
        if (r < 0) return;
        const i = r * QC + c;
        cel[i] = cur; mosse++; suona(cur);
        const l = fila(i);
        if (l) { ctx.esito(cur); return fai(cur, l, i); }
        if (mosse === QC * QR) { ctx.esito(-1); return fai(-1, null, i); }
        cur = 1 - cur; fai(null, null, i);
      });
    });
  };
  fai(null, null, -1);
};

// ================= Reversi =================
const RN = 8, DIREZ = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const ribalta = {
  id: 'ribalta', min: 2, max: 2, name: 'Reversi', color: 'mint', meta: 'In 2 · chiudi in mezzo e ribalta le pedine',
  icon: T.icon('<circle cx="30" cy="30" r="17"/><circle cx="70" cy="30" r="17" opacity=".45"/><circle cx="30" cy="70" r="17" opacity=".45"/><circle cx="70" cy="70" r="17"/>'),
  rules: '<ol><li>Metti una pedina in modo da <b>chiudere in mezzo</b> quelle dell\'altro, in fila dritta o in diagonale.</li><li>Quelle chiuse si <b>ribaltano</b> e diventano tue. I puntini mostrano dove puoi giocare.</li><li>Se non puoi giocare, <b>passi</b>.</li><li>Quando nessuno può più muovere, vince chi ha <b>più pedine</b>.</li></ol>'
};
ribalta.gioca = ctx => {
  const cel = Array(RN * RN).fill(-1);
  // al centro due pedine a testa, in diagonale
  cel[27] = cel[36] = 1 - ctx.primo; cel[28] = cel[35] = ctx.primo;
  let cur = ctx.primo;
  const prese = (i, j) => {
    if (cel[i] >= 0) return [];
    const r0 = Math.floor(i / RN), c0 = i % RN, tutte = [];
    for (const [dr, dc] of DIREZ) {
      const l = [];
      let r = r0 + dr, c = c0 + dc;
      while (r >= 0 && r < RN && c >= 0 && c < RN && cel[r * RN + c] === 1 - j) { l.push(r * RN + c); r += dr; c += dc; }
      if (l.length && r >= 0 && r < RN && c >= 0 && c < RN && cel[r * RN + c] === j) tutte.push(...l);
    }
    return tutte;
  };
  const possibili = j => cel.map((_, i) => i).filter(i => prese(i, j).length);
  const conta = j => cel.filter(v => v === j).length;
  const fai = (esito, nota, nuova, girate) => {
    const finita = esito != null, ok = finita ? [] : possibili(cur), a = conta(0), b = conta(1);
    ctx.vista(cur, `<div class="ribalta" style="--c:var(--${COL[cur]})">${cel.map((v, i) => {
      const puoi = ok.includes(i);
      return `<button data-i="${i}"${puoi ? ' class="puoi"' : ' disabled'} aria-label="Riga ${Math.floor(i / RN) + 1}, colonna ${i % RN + 1}${v < 0 ? (puoi ? ', puoi giocare qui' : '') : v === cur ? ', tua' : ', dell\'altro'}">${v < 0 ? '' : `<i class="c${v}${i === nuova ? ' nuova' : ''}${girate.includes(i) ? ' gira' : ''}"></i>`}</button>`;
    }).join('')}</div><div class="bilancia" style="--a:${a};--b:${b}" aria-label="Pedine: ${a} a ${b}"><span>${a}</span><span>${b}</span></div>`,
    !finita ? (nota ? nota + '<br>' : '') + ctx.tocca(cur) : esito >= 0 ? `Vince ${ctx.nome(esito)}, ${Math.max(a, b)} a ${Math.min(a, b)}!` : `Pareggio, ${a} a ${b}!`, finita, el => {
      el.querySelectorAll('.ribalta .puoi').forEach(btn => btn.onclick = () => {
        const i = +btn.dataset.i, girate = prese(i, cur);
        if (!girate.length || finita) return;
        cel[i] = cur; girate.forEach(k => cel[k] = cur);
        suona(cur); setTimeout(() => T.tone(cur ? 523 : 659, .06), 90);
        const altro = 1 - cur;
        if (possibili(altro).length) { cur = altro; return fai(null, '', i, girate); }
        if (possibili(cur).length) return fai(null, `${ctx.nome(altro)} non può giocare: passa.`, i, girate);
        // nessuno può più muovere: si contano le pedine
        const x = conta(0), y = conta(1), w = x === y ? -1 : x > y ? 0 : 1;
        ctx.esito(w); fai(w, '', i, girate);
      });
    });
  };
  fai(null, '', -1, []);
};

// ================= Dama =================
// Dama italiana: si gioca sulle caselle scure (32), pedine in avanti di uno, si mangia in avanti
// (la dama in tutti i versi), la pedina non mangia la dama. Mangiare è obbligatorio e si prende
// dove se ne mangiano di più; a pari numero: con la dama, poi più dame, poi la dama prima.
const DN = 8, QUIETE = 80; // mosse di fila senza mangiare né muovere pedine: pareggio
const dama = {
  id: 'dama', min: 2, max: 2, name: 'Dama', color: 'coral', meta: 'In 2 · mangia tutte le pedine dell\'altro',
  icon: T.icon('<ellipse cx="50" cy="68" rx="38" ry="18" opacity=".45"/><ellipse cx="50" cy="54" rx="38" ry="18"/><path d="M34 36l-6-20 13 9 9-13 9 13 13-9-6 20z"/>'),
  rules: '<ol><li>Le pedine vanno avanti di <b>una casella in diagonale</b>, sulle caselle scure.</li><li><b>Si mangia saltando</b> una pedina dell\'altro. Se puoi mangiare <b>devi</b> farlo, e dove ne mangi di più: le pedine giuste si accendono da sole.</li><li>In fondo la pedina diventa <b>dama</b>: va anche indietro. Una pedina non può mangiare una dama.</li><li>Vince chi le mangia tutte o blocca l\'altro.</li></ol>'
};
// le mosse di j su cel ({j, d: dama} o null): [{ da, passi: [caselle], prese: [caselle] }], solo quelle permesse
dama.mosse = (cel, j) => {
  const av = j === 0 ? -1 : 1, versi = p => (p.d ? [-1, 1] : [av]).flatMap(r => [[r, -1], [r, 1]]);
  const vai = (i, [r, c], n) => { const a = Math.floor(i / DN) + r * n, b = i % DN + c * n; return a >= 0 && a < DN && b >= 0 && b < DN ? a * DN + b : -1; };
  const salti = [], piane = [];
  cel.forEach((p, i) => {
    if (!p || p.j !== j) return;
    const giro = (qui, passi, prese) => {
      let ancora = false;
      for (const v of versi(p)) {
        const m = vai(qui, v, 1), a = vai(qui, v, 2), q = m >= 0 && cel[m];
        if (a < 0 || !q || q.j === j || q.d && !p.d || prese.includes(m) || cel[a] && a !== i) continue;
        ancora = true;
        giro(a, [...passi, a], [...prese, m]);   // arrivata in fondo si ferma da sola: non ha altro davanti
      }
      if (!ancora && prese.length) salti.push({ da: i, passi, prese });
    };
    giro(i, [], []);
    versi(p).forEach(v => { const a = vai(i, v, 1); if (a >= 0 && !cel[a]) piane.push({ da: i, passi: [a], prese: [] }); });
  });
  if (!salti.length) return piane;
  // il voto di una presa: quante, con cosa, quante dame, e quanto presto la prima dama
  const voto = m => [m.prese.length, cel[m.da].d ? 1 : 0, m.prese.filter(k => cel[k].d).length, ...m.prese.map(k => cel[k].d ? 1 : 0)];
  const meglio = (a, b) => { const x = voto(a), y = voto(b), k = x.findIndex((v, i) => v !== y[i]); return k < 0 ? 0 : x[k] - y[k]; };
  const top = salti.reduce((a, b) => meglio(b, a) > 0 ? b : a);
  return salti.filter(m => !meglio(m, top));
};
dama.gioca = ctx => {
  // il primo dei due sta sotto; la casella in basso a destra è scura, come nella dama italiana
  const scura = i => (Math.floor(i / DN) + i % DN) % 2 === 0;
  const cel = Array.from({ length: DN * DN }, (_, i) => !scura(i) || i >= 24 && i < 40 ? null : { j: i < 24 ? 1 : 0, d: false });
  let cur = ctx.primo, sel = -1, fatti = [], calma = 0, ultima = [], nota = '';
  const conta = j => cel.filter(p => p && p.j === j).length;
  const fai = esito => {
    const finita = esito != null, tutte = finita ? [] : dama.mosse(cel, cur), mangia = tutte.some(m => m.prese.length);
    const segue = tutte.filter(m => m.da === sel && fatti.every((x, k) => m.passi[k] === x)), mete = segue.map(m => m.passi[fatti.length]);
    const qui = fatti.length ? fatti[fatti.length - 1] : sel, via = segue.length && fatti.length ? segue[0].prese.slice(0, fatti.length) : [];
    ctx.vista(cur, `<div class="dama${ctx.mio === 1 ? ' gira' : ''}" style="--c:var(--${COL[cur]})">${cel.map((_, i) => {
      if (!scura(i)) return '<i></i>';
      const p = i === qui ? cel[sel] : i === sel ? null : cel[i], cls = [mete.includes(i) ? 'meta' : '', i === qui && qui >= 0 ? 'sel' : '', !fatti.length && sel < 0 && mangia && tutte.some(m => m.da === i) ? 'deve' : '', ultima.includes(i) ? 'ult' : '', via.includes(i) ? 'via' : ''].filter(Boolean).join(' ');
      return `<button data-i="${i}" class="${cls}" aria-label="Riga ${Math.floor(i / DN) + 1}, colonna ${i % DN + 1}${p ? `, ${p.d ? 'dama' : 'pedina'} ${p.j === cur ? 'tua' : 'dell\'altro'}` : mete.includes(i) ? ', puoi andare qui' : ''}">${p ? `<b class="c${p.j}${p.d ? ' re' : ''}${i === ultima[ultima.length - 1] ? ' nuova' : ''}"></b>` : ''}</button>`;
    }).join('')}</div>`,
    finita ? (esito >= 0 ? `Vince ${ctx.nome(esito)}!${nota ? `<small>${nota}</small>` : ''}` : `<b>Pareggio!</b><small>${QUIETE} mosse senza mangiare</small>`)
      : ctx.tocca(cur) + `<small>${fatti.length ? 'continua a mangiare' : mangia ? 'devi mangiare' : sel < 0 ? 'scegli una pedina' : 'tocca dove va'}</small>`, finita, el => {
      if (finita) return;
      el.querySelectorAll('.dama button').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (mete.includes(i)) return muovi(i);
        if (fatti.length || !cel[i] || cel[i].j !== cur) return;
        if (!tutte.some(m => m.da === i)) { T.tone(150, .12); T.buzz(30); if (mangia) T.avviso('Devi mangiare: tocca una pedina accesa'); return; }
        sel = sel === i ? -1 : i; ultima = []; T.tone(660, .04); fai(null);
      });
    });
    function muovi(i) {
      fatti.push(i); suona(cur);
      const m = segue.find(x => x.passi[fatti.length - 1] === i && x.passi.length === fatti.length);
      if (!m) return fai(null);   // ne mangia ancora
      const p = cel[sel];
      cel[sel] = null; m.prese.forEach(k => { cel[k] = null; }); cel[i] = p;
      calma = m.prese.length || !p.d ? 0 : calma + 1;
      if (!p.d && Math.floor(i / DN) === (cur ? DN - 1 : 0)) { p.d = true; setTimeout(() => T.tone(988, .16), 110); }
      if (m.prese.length) T.buzz([40, 30, 40]);
      ultima = [sel, i]; sel = -1; fatti = [];
      cur = 1 - cur;
      if (!dama.mosse(cel, cur).length) { nota = conta(cur) ? `${T.esc(ctx.nomi[cur])} è bloccato` : ''; ctx.esito(1 - cur); return fai(1 - cur); }
      if (calma >= QUIETE) { ctx.esito(-1); return fai(-1); }
      fai(null);
    }
  };
  fai(null);
};

// ================= Mulino =================
// 24 punti su tre quadrati; i mulini sono le 16 file da tre
const PM = [[0, 0], [3, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [1, 5], [3, 5], [5, 5], [0, 6], [3, 6], [6, 6]];
const MULINI = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23], [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
const VICINI = PM.map((_, i) => [...new Set(MULINI.filter(m => m.includes(i)).flatMap(m => { const k = m.indexOf(i); return [m[k - 1], m[k + 1]].filter(x => x != null); }))]);
const CALMA = 60; // mosse di fila senza togliere pedine: pareggio
const mulino = {
  id: 'mulino', min: 2, max: 2, name: 'Mulino', color: 'sand', meta: 'In 2 · nove pedine, fai tris e togli',
  icon: T.icon('<path d="M10 10H90V90H10ZM26 26H74V74H26ZM42 42H58V58H42ZM50 10V42M50 58V90M10 50H42M58 50H90" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="10" cy="10" r="9"/><circle cx="50" cy="10" r="9"/><circle cx="90" cy="10" r="9"/>'),
  rules: '<ol><li>A turno mettete le vostre <b>9 pedine</b> sui punti liberi; poi a turno si spostano di un passo lungo le linee.</li><li><b>Tre in fila</b> su una linea fanno <b>mulino</b>: togli una pedina all\'altro (non da un suo mulino, se puoi).</li><li>Con solo <b>3 pedine</b> si vola: si può andare su qualsiasi punto libero.</li><li>Perde chi resta con <b>2 pedine</b> o non può più muoversi.</li></ol>'
};
mulino.gioca = ctx => {
  const cel = Array(24).fill(-1), mano = [9, 9];
  let cur = ctx.primo, sel = -1, togli = false, calma = 0, nuova = -1, nota = '';
  const conta = j => cel.filter(v => v === j).length;
  const fase = j => mano[j] > 0 ? 'posa' : conta(j) === 3 ? 'vola' : 'muovi';
  const inMulino = i => MULINI.some(m => m.includes(i) && m.every(k => cel[k] === cel[i]));
  const togliibili = () => {
    const sue = cel.map((v, i) => v === 1 - cur ? i : -1).filter(i => i >= 0), fuori = sue.filter(i => !inMulino(i));
    return fuori.length ? fuori : sue;
  };
  const mete = i => fase(cur) === 'vola' ? cel.map((v, k) => v < 0 ? k : -1).filter(k => k >= 0) : VICINI[i].filter(k => cel[k] < 0);
  const puoMuovere = j => fase(j) !== 'muovi' || cel.some((v, i) => v === j && VICINI[i].some(k => cel[k] < 0));
  const fai = (esito, riga) => {
    const finita = esito != null, f = fase(cur);
    const via = !finita && togli ? togliibili() : [], dove = !finita && sel >= 0 ? mete(sel) : [];
    const stato = finita ? (esito >= 0 ? `Vince ${ctx.nome(esito)}!${nota ? '<small>' + nota + '</small>' : ''}` : `<b>Pareggio!</b><small>${CALMA} mosse senza togliere pedine</small>`)
      : togli ? `Mulino! ${ctx.nome(cur)}, togli una pedina ${T.ad(ctx.nomi[1 - cur])} ${ctx.nome(1 - cur)}`
      : ctx.tocca(cur) + `<small>${f === 'posa' ? `metti una pedina: ne hai ancora ${mano[cur]}` : sel < 0 ? (f === 'vola' ? 'hai 3 pedine: puoi volare dove vuoi' : 'scegli una pedina da spostare') : 'tocca dove spostarla'}</small>`;
    ctx.vista(cur, `<svg class="mulino" viewBox="-.6 -.6 7.2 7.2" style="--c:var(--${COL[cur]})"><g class="linee"><rect width="6" height="6"/><rect x="1" y="1" width="4" height="4"/><rect x="2" y="2" width="2" height="2"/><path d="M3 0V2M3 4V6M0 3H2M4 3H6"/></g>${PM.map(([x, y], i) => {
      const cls = [cel[i] >= 0 ? 'c' + cel[i] : '', i === sel ? 'sel' : '', dove.includes(i) ? 'meta' : '', via.includes(i) ? 'via' : '', i === nuova ? 'nuova' : '', riga && riga.includes(i) ? 'mul' : ''].filter(Boolean).join(' ');
      return `<g class="p ${cls}" data-i="${i}" transform="translate(${x} ${y})" role="button" aria-label="Punto ${i + 1}${cel[i] < 0 ? ', libero' : cel[i] === cur ? ', tuo' : ', dell\'altro'}"><circle class="hit" r=".5"/><circle class="pt" r=".15"/>${cel[i] >= 0 ? '<circle class="pz" r=".36"/>' : ''}</g>`;
    }).join('')}</svg>${mano[0] + mano[1] ? `<div class="riserva" aria-label="Pedine ancora da mettere: ${mano[0]} e ${mano[1]}">${[0, 1].map(j => `<span style="--c:var(--${COL[j]})">${'<i></i>'.repeat(mano[j])}</span>`).join('')}</div>` : ''}`, stato, finita, el => {
      if (finita) return;
      el.querySelectorAll('.mulino .p').forEach(p => p.onclick = () => tocca(+p.dataset.i));
    });
  };
  // dopo una pedina messa o spostata in i: mulino? allora si toglie
  const dopo = i => {
    nuova = i;
    const m = MULINI.filter(l => l.includes(i) && l.every(k => cel[k] === cur));
    if (m.length && togliibili().length) { togli = true; T.tone(784, .12); setTimeout(() => T.tone(988, .16), 110); return fai(null, m.flat()); }
    passa();
  };
  const passa = () => {
    cur = 1 - cur; sel = -1;
    if (!puoMuovere(cur)) { nota = `${T.esc(ctx.nomi[cur])} è bloccato`; ctx.esito(1 - cur); return fai(1 - cur); }
    if (calma >= CALMA) { ctx.esito(-1); return fai(-1); }
    fai(null);
  };
  const tocca = i => {
    if (togli) {
      if (!togliibili().includes(i)) return;
      cel[i] = -1; togli = false; calma = 0; nuova = -1;
      T.tone(200, .25, 'sawtooth', .12); T.buzz([60, 40, 60]);
      if (conta(1 - cur) + mano[1 - cur] < 3) { nota = `${T.esc(ctx.nomi[1 - cur])} ha solo 2 pedine`; ctx.esito(cur); return fai(cur); }
      return passa();
    }
    const f = fase(cur);
    if (f === 'posa') {
      if (cel[i] >= 0) return;
      cel[i] = cur; mano[cur]--; suona(cur);
      return dopo(i);
    }
    if (cel[i] === cur) {
      // si sceglie solo una pedina che ha dove andare
      if (sel !== i && !mete(i).length) { T.tone(150, .12); T.buzz(30); return; }
      sel = sel === i ? -1 : i; nuova = -1; T.tone(660, .04); return fai(null);
    }
    if (sel >= 0 && cel[i] < 0 && mete(sel).includes(i)) {
      cel[sel] = -1; cel[i] = cur; sel = -1; suona(cur);
      if (mano[0] + mano[1] === 0) calma++;
      return dopo(i);
    }
  };
  fai(null);
};

dama.passi = mulino.passi = true;   // più tocchi per una mossa
[tris, quattro, ribalta, dama, mulino].forEach(g => {
  g.telefoni = true;
  g.start = () => scegli(g);
  g.riprendi = x => x.stanza ? g.tavolo(x.d, x.stanza, true) : solo(g, x);
  g.tavolo = (d, stanza, host) => serie(g, [0, 1].map(k => String((Array.isArray(d.m) && d.m[k]) || SENZA[k]).slice(0, 14)), g.gioca, inRete(d, stanza, host));
  T.add(g);
});
}
