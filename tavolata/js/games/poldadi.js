{
// Canaglie ai dadi (0.49.0; fino alla 0.71.0 «Polpette ai dadi»): ruoli segreti e cinque dadi, tre tiri a turno. La meccanica è quella della versione coi dadi della scatola dei
// ruoli del Far West, con le sue espansioni (docs/espansioni.md, punto 3); nomi, testi e quattro personaggi sono nostri.
// Motore come in Canaglie dello spazio: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora),
// RISP[f] legge la risposta. È tutto scoperto tranne i ruoli e le carte Rivincita: con un telefono solo si passa di mano solo all'inizio.
const { FACCE, DADI, BASE, TRUCCATI, SFIDE, NOSTRI, SPECIALI, RABBIA, LIVIDI, RINTOCCHI, ESPANSIONI } = T.data.poldadi, { RUOLI, QUANTI } = T.data.polpette;
const { turno: riga, spiega } = T.tavolo;
const TUTTI = { ...BASE, ...TRUCCATI, ...SFIDE, ...NOSTRI };

const g = {
  id: 'poldadi', aiuti: 'Brilla chi puoi scegliere, e ti dico quando rivelarti', min: 3, max: 8, name: 'Canaglie ai dadi', color: 'orange', meta: 'Da 3 a 8 · ruoli segreti e cinque dadi',
  icon: T.icon('<rect x="8" y="30" width="54" height="54" rx="13"/><path d="M40 36L20 61h13l-4 18 21-26H37z" fill="var(--bg)"/><rect x="60" y="10" width="32" height="32" rx="9" opacity=".6"/>'),
  cosa: 'vedono il loro ruolo e tirano i dadi dal loro'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['varie:dado', 'Classico', 'dadi e ruoli segreti', []], ['spazio:scatolamisteriosa', 'Con le sorprese', 'un colpo segreto a testa', ['speciali', 'fantasma']], ['spazio:trecarteoniente', 'Dadi truccati', 'due dadi strani in più', ['truccati', 'nostri']], ['spazio:buconero', 'Tutto insieme', 'solo se la conoscete', ['truccati', 'sfide', 'speciali', 'fantasma', 'nostri']]],
  liv: { speciali: 1, fantasma: 1, nostri: 1, eredita: 1, truccati: 2, zombi: 2, sfide: 3 }, img: k => `<em>${T.spazio({ speciali: 'scatolamisteriosa', zombi: 'ilgelatinoso', fantasma: 'ologramma', nostri: 'complice', eredita: 'comandante', truccati: 'trecarteoniente', sfide: 'duello' }[k])}</em>`
});
g.righe = () => ESP.riga();
g.leggi = () => ({ tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
const vivo = (st, q) => st.vita[q] > 0, posti = st => st.nomi.map((_, q) => q), vivi = st => posti(st).filter(q => vivo(st, q));
const zombi = (st, q) => !!st.zombi && st.zombi[q], andato = (st, q) => (st.via || []).includes(q);
const ab = (st, q, x) => st.pers[q] === x && vivo(st, q) && !zombi(st, q);
const altri = (st, k) => { const n = st.nomi.length; return Array.from({ length: n - 1 }, (_, i) => (k + 1 + i) % n).filter(q => vivo(st, q)); };   // in ordine di posto, da chi viene dopo
const curabile = (st, q) => vivo(st, q) && !zombi(st, q) && st.vita[q] < st.max[q];
const quante = (st, q) => st.vespe[q] + (st.regina === q ? 2 : 0);
const nido = st => st.tot - st.vespe.reduce((a, b) => a + b, 0);   // la Regina: -1 nel branco, null se non si gioca
// a chi arriva una saetta 1 o 2. In due o tre il 2 vale come 1
const bersagli = (st, k, s) => {
  const l = altri(st, k), n = l.length, d = ab(st, k, 'gemella') ? [1, 2] : [+s];
  if (ab(st, k, 'vicina')) d.push(d[d.length - 1] + 1);
  const x = new Set(d.map(y => n < 3 ? 1 : y).filter(y => y <= (n + 1) / 2).flatMap(y => [l[y - 1], l[n - y]]));
  return l.filter(q => x.has(q) && !(s === '2' && n > 2 && ab(st, q, 'piccoletto')));
};
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 12) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
const vite = n => n === 1 ? 'una vita' : `${n} vite`, vespe = n => n === 1 ? 'una medusa' : `${n} meduse`;

// ---- i simboli del turno: dadi e carte Rivincita, meno i lividi
const simboli = (st, k) => {
  const l = [...st.dadi.flatMap(d => d.v ? [...String(d.v)] : []), ...st.aperte.flat()];
  for (const x of st.lividi[k]) if (x === 'b') l.push('b'); else { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); }
  return l;
};
const conta = (st, k, x) => simboli(st, k).filter(y => y === x).length;
const tiriMax = (st, k) => ab(st, k, 'lotto') ? 4 : 3;
const libero = (st, k, d) => d.v !== 'b' || ab(st, k, 'fortunato');   // si può ritirare
const rivelato = (st, s) => st.spec.includes(s);

// ---- vite, meduse, lividi, carte Rivincita
const cura = (st, q, n) => { const p = curabile(st, q) ? Math.min(n, st.max[q] - st.vita[q]) : 0; if (p) { st.vita[q] += p; st.curato = { q, n: p }; } return p; };
const riprende = (st, q, n, perche = '') => { const p = cura(st, q, n); if (p) dillo(st, `${lui(st, q)} riprende ${vite(p)}${perche}`); return p; };
const livido = (st, q) => {
  if (!vivo(st, q) || zombi(st, q) || !st.cfg.sfide) return;
  const l = LIVIDI.slice(); st.lividi.flat().forEach(x => l.splice(l.indexOf(x), 1));
  const x = T.pick(l); if (!x) return;
  if (st.lividi[q].includes(x)) return dillo(st, `${lui(st, q)} ha già quel livido: gli va bene`);
  st.lividi[q].push(x); dillo(st, `${lui(st, q)} prende un livido: ${DETTO[x]}`);
};
const DETTO = { t: 'una medicina in meno', 1: 'una saetta 1 in meno', 2: 'una saetta 2 in meno', b: 'una bomba in più' };
const pescate = (st, n) => { const S = st.segreto; if (S.mazzo.length < n) { S.mazzo = T.shuffle([...S.mazzo, ...S.scarti]); S.scarti = []; } return S.mazzo.splice(0, n); };
const conteggi = st => { st.quante = st.segreto.mani.map(m => m.length); };

// ---- chi esce, chi vince
const PREDA = { a: 'g', g: 'i', i: 'a' };   // in tre: a chi dà la caccia ognuno
const vince = (st, chi, l) => { Object.assign(st, { finita: true, fase: 'fine', chi, vince: l, ora: null, coda: [], fine: null, tocca: undefined, suono: 'vince', palesi: st.segreto.ruoli.slice() }); l.forEach(q => { st.vinte[q]++; }); };
const lato = (st, q) => st.lato[q] || (st.segreto.ruoli[q] === 'f' ? 'a' : st.segreto.ruoli[q]);
const controlla = (st, da, usciti) => {
  const R = st.segreto.ruoli, l = vivi(st), squadra = x => posti(st).filter(q => lato(st, q) === x);
  if (st.zombi) {
    const z = q => st.zombi[q] || q === st.capoZ;
    if (!l.some(q => !z(q))) vince(st, 'z', posti(st).filter(z)); else if (!l.some(z)) vince(st, 's', posti(st).filter(q => !z(q)));
  } else if (st.tre) {
    if (da !== null && da !== undefined && vivo(st, da) && usciti.some(q => PREDA[R[da]] === R[q])) vince(st, R[da], [da]);
    else if (l.length < 2) vince(st, l.length ? R[l[0]] : 'i', l.length ? l : usciti);
  } else if (!vivo(st, st.capo)) { if (l.length === 1 && R[l[0]] === 'g') vince(st, 'g', l); else vince(st, 'i', squadra('i')); }
  else if (!l.some(q => 'ig'.includes(R[q]))) vince(st, 'a', squadra('a'));
};
const esce = (st, q, da) => {
  const S = st.segreto, r = S.ruoli[q], z = zombi(st, q);
  st.vita[q] = 0; st.vespe[q] = 0; if (st.regina === q) st.regina = -1;
  S.scarti.push(...S.mani[q].splice(0)); st.lividi[q] = []; st.suono = 'tempo'; st.fuori.push(q);
  if (z || st.palesi[q]) dillo(st, `${lui(st, q)} è fuori${z ? ' per sempre' : ''}!`); else { st.palesi[q] = r; dillo(st, `${lui(st, q)} è fuori: era ${r === 'f' ? 'il' : 'un'} *${RUOLI[r][0]}*!`); }
  if (q === st.capo && da !== null && da !== undefined) st.erede = da;
  if (st.cfg.fantasma && st.fantasma === null && !st.zombi && st.nomi.length > 4 && q !== st.capo) {
    st.fantasma = q; if (r === 'g') st.lato[q] = st.nomi.length % 2 ? 'i' : 'a';
    dillo(st, `${lui(st, q)} resta come *fantasma*${r === 'g' ? `, e sta con ${st.lato[q] === 'i' ? 'le Canaglie' : 'le Guardie'}` : ''}`);
  }
  vivi(st).forEach(x => { if (ab(st, x, 'erede')) riprende(st, x, 2); });
};

// ---- gli zombi: a chi esce si gira una carta del cimitero. Più mani che vivi: tornano tutti
const rintocco = (st, q) => {
  if (!st.cfg.zombi || st.zombi || st.nomi.length < 4) return false;
  if (!st.segreto.cimitero.length) return false;
  const x = st.segreto.cimitero.pop();
  if (!x) { st.segreto.cimitero = T.shuffle([...st.segreto.cimitero, 0]); dillo(st, 'Dal cimitero: niente, tutto tranquillo'); return false; }
  st.mani += x; const n = vivi(st).length;
  dillo(st, `Dal cimitero ${x > 1 ? 'spuntano due mani' : 'spunta una mano'}: sono *${st.mani}*, voi siete ${n}`);
  if (st.mani <= n) return false;
  const R = st.segreto.ruoli, l = vivi(st), g = [...altri(st, st.turno), st.turno].find(y => vivo(st, y) && R[y] === 'g');
  st.zombi = posti(st).map(y => !vivo(st, y)); st.capoZ = g === undefined ? null : g; st.fantasma = null; st.lato = {};
  st.zombi.forEach((z, y) => { if (z) { st.vita[y] = st.max[y] = Math.min(l.length, 8); st.vespe[y] = 0; } });
  if (g !== undefined) st.palesi[g] = 'g';
  st.segna = true; st.suono = 'boom'; dillo(st, `*Tornano gli zombi!* Chi era fuori rientra con ${vite(Math.min(l.length, 8))}${g === undefined ? '' : `, e il loro capo è ${lui(st, g)}`}. Adesso: vivi contro zombi`);
  return true;
};

// ---- i turni
const chiedi = (st, t) => { st.ora = t; st.tocca = t.chi ? st.cfg.tel ? undefined : t.chi[0] : t.q; st.fase = t.f === 'ruolo' && !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const attesa = (st, t) => { st.ora = t; st.tocca = undefined; st.fase = t.f; if (st.cfg.tel) { st.dura = 6000; st.fine = Date.now() + 6000; } return true; };   // qualcuno si rivela? Si aspetta sempre, che ci sia o no: se no si capisce
const apri = (st, k) => {
  Object.assign(st, { turno: k, dadi: [], nuovi: [], lanci: 0, ultimo: false, persi: posti(st).map(() => 0), usi: {}, fuori: [], curato: null, aperte: [], extra: false, torte: 0, nero: null, segna: true });
  dillo(st, st.fantasma === k ? `Il fantasma di ${lui(st, k)}` : `Tocca ${alui(st, k)}${zombi(st, k) ? ' (zombi)' : ''}`);
  if (st.fantasma === k && !vivo(st, k)) { st.dadi = [{ t: 'b', v: null }, { t: 'b', v: null }]; st.coda.push({ f: 'spettro', q: k, morto: 1 }, { f: 'chiudi', q: k, morto: 1 }); return; }
  st.coda.push(...['scopri', 'sposta', 'dono', 'dadi', 'tira'].map(f => ({ f, q: k })), { f: 'chiudi', q: k, morto: 1 });
};
const passa = st => {
  const n = st.nomi.length, da = st.turno;
  for (let i = 1; i <= 2 * n; i++) {
    const x = (da + i) % n;
    if (x === st.comincia) st.giro++;
    if (andato(st, x) && i <= n) continue;
    if (vivo(st, x) || st.fantasma === x) return apri(st, x);
    st.segna = true; if (rintocco(st, x)) return apri(st, x);
  }
  apri(st, da);
};
const avanti = st => {
  st.ora = null; st.fine = null;
  for (let i = 0; i < 4000; i++) {
    if (st.finita) return true;
    conteggi(st);
    const t = st.coda.shift();
    if (!t) { passa(st); continue; }
    if (t.q !== undefined && !t.morto && !vivo(st, t.q)) continue;
    if (!FA[t.f](st, t)) continue;
    const o = st.ora;   // non sempre è t: la Permalosa pesca, e poi sceglie
    if (o.q !== undefined && andato(st, o.q)) { st.ora = null; RISP[o.f](st, o, sola(st, o), o.q); continue; }
    return true;
  }
  return true;
};
// tira i dadi i: quelli nuovi fanno subito effetto (meduse, soffi, inciampi), poi si guarda se ci sono tre bombe
const effetti = (st, k, l) => {
  const c = x => l.filter(i => st.dadi[i].v === x).length, r = [];
  if (c('v') && !ab(st, k, 'calmo')) r.push({ f: 'vespe', q: k, n: c('v'), tirate: 1 });
  if (c('w')) r.push({ f: 'caccia', q: k, n: c('w') });
  if (c('x')) r.push({ f: 'danni', l: [[k, c('x')]], causa: 'inciampo' });
  st.nuovi = l; st.tiro = true; st.coda.unshift(...r, { f: 'dopoTiro', q: k });
};
const chiCaccia = (st, regina) => vivi(st).filter(q => st.vespe[q] || regina && st.regina === q);
const rubabile = (st, q) => st.regina !== null && st.regina >= 0 && st.regina !== q && ab(st, q, 'apicoltore');
const FA = {
  ruolo: (st, t) => t.chi.length > 0 && chiedi(st, t),
  via: st => { apri(st, st.comincia); },
  // le carte Rivincita prese prima si scoprono: valgono in questo turno
  scopri: (st, t) => {
    const l = st.segreto.mani[t.q].splice(0); if (!l.length) return;
    const nuove = l.map(i => RABBIA[i]); st.segreto.usate = [...(st.segreto.usate || []), ...l]; st.aperte.push(...nuove); dillo(st, `Rivincita: ${nuove.map(x => x.map(icona).join('')).join(' e ')} in più`);
    const v = nuove.flat().filter(x => x === 'v').length; if (v) st.coda.unshift({ f: 'vespe', q: t.q, n: v });
  },
  sposta: (st, t) => ab(st, t.q, 'suggeritrice') && st.quante.some((n, q) => n && vivo(st, q)) && chiedi(st, t),
  dono: (st, t) => (t.anche || ab(st, t.q, 'goloso')) && vivi(st).some(q => curabile(st, q)) && chiedi(st, t),
  dadi: (st, t) => {
    st.dadi = Array.from({ length: zombi(st, t.q) ? 3 : 5 }, (_, i) => ({ t: st.cfg.sfide && !zombi(st, t.q) && i > 2 ? 'n' : 'b', v: null }));
    if (st.regalo && st.regalo.q === t.q) { st.regalo.l.forEach((v, i) => { st.dadi[i] = { t: 'b', v, fermo: 1 }; }); st.regalo = null; }
  },
  tira: (st, t) => chiedi(st, t),
  dopoTiro: (st, t) => {
    if (conta(st, t.q, 'b') > 2) { if (!st.ultimo) dillo(st, `Tre bombe: ${lui(st, t.q)} *deve fermarsi*`); st.ultimo = true; }
    if (st.lanci >= tiriMax(st, t.q)) st.ultimo = true;
  },
  vespe: (st, t) => {
    while (t.n > 0) {
      if (t.tirate && !t.gen && ab(st, t.q, 'generosa')) { t.gen = 1; return chiedi(st, { ...t, f: 'dai' }); }
      const c = nido(st), re = st.regina === -1;
      if (!t.no && (re && c || t.tirate && rubabile(st, t.q))) return chiedi(st, { ...t, f: 'regina' });
      if (!c && !re) { st.coda.unshift({ f: 'pungono' }, t); return; }
      if (c) st.vespe[t.q]++; else st.regina = t.q;
      t.n--; dillo(st, `${lui(st, t.q)} prende ${c ? 'una medusa' : 'la *Regina*'}`);
      if (!nido(st) && st.regina !== -1) { if (t.n) st.coda.unshift(t); st.coda.unshift({ f: 'pungono' }); return; }
    }
  },
  pungono: st => {
    const v = posti(st).map(q => quante(st, q)), re = st.regina, salva = re !== null && re >= 0 && v.every((x, q) => q === re || x < v[re]) ? re : null;
    dillo(st, `*Il branco è finito: pungono tutte!*${salva === null ? '' : ` Ma non ${lui(st, salva)}: ha la Regina e più meduse di tutti`}`); st.suono = 'boom';
    st.vespe = v.map(() => 0); if (re !== null) st.regina = -1;
    st.coda.unshift({ f: 'danni', l: vivi(st).filter(q => v[q] && q !== salva).map(q => [q, ab(st, q, 'ombrellaio') ? 1 : v[q]]), causa: 'vespe' });
  },
  caccia: (st, t) => { if (t.n > 0 && chiCaccia(st, t.anche).length) return chiedi(st, t); },
  danni: (st, t) => {
    if (!t.pronto) {
      t.pronto = 1; const m = {}; t.l.forEach(([q, n]) => { m[q] = (m[q] || 0) + n; });
      t.l = Object.entries(m).map(([q, n]) => [+q, t.causa === 'colpo' && ab(st, +q, 'portiere') ? n - 1 : t.causa === 'pioggia' && ab(st, +q, 'timida') ? 0 : n]).filter(([q, n]) => n > 0 && vivo(st, q));
    }
    if (!t.l.length) return;
    const gu = t.causa !== 'paga' && !t.gu ? vivi(st).find(q => ab(st, q, 'guardia') && t.l.some(([x]) => x !== q)) : undefined;
    if (gu !== undefined) { t.gu = 1; st.coda.unshift({ f: 'scudo', q: gu, l: t.l, causa: t.causa }, t); return; }
    const as = ['colpo', 'pioggia'].includes(t.causa) && !t.as ? t.l.find(([q]) => ab(st, q, 'assunta')) : undefined;
    if (as && nido(st) > 1) { t.as = 1; st.coda.unshift({ f: 'punge', q: as[0], n: Math.min(as[1], nido(st) - 1) }, t); return; }
    const da = t.da ?? null, fuori = [];
    for (const [q, n] of t.l) {
      if (n < 1) continue;
      st.vita[q] -= n; st.persi[q] += n; st.colpiti.push(q); dillo(st, `${lui(st, q)} perde ${vite(n)}${{ vespe: ' per le meduse', bottiglia: ': la bomba è scoppiata', inciampo: ': è inciampato', pioggia: ' sotto la pioggia', sfida: ' nella sfida' }[t.causa] || ''}`);
      if (ab(st, q, 'spazzino') || st.pers[q] === 'spazzino' && st.vita[q] < 1) st.vespe[q] = Math.max(0, st.vespe[q] - n);
      if (da !== null && da !== q && st.pers[q] === 'dispetto' && !zombi(st, q)) st.coda.unshift({ f: 'vespe', q: da, n: 1 });
      if (st.vita[q] < 1) fuori.push(q);
    }
    if (t.l.some(([, n]) => n > 0) && st.suono !== 'boom') st.suono = 'no';
    if (fuori.length) st.coda.unshift({ f: 'uscite', l: fuori, da });
  },
  scudo: (st, t) => chiedi(st, t), punge: (st, t) => chiedi(st, t),
  uscite: (st, t) => {
    if (st.cfg.speciali && !rivelato(st, 'angelo') && !t.sa) { t.sa = 1; st.coda.unshift(t); return attesa(st, { f: 'salvo', l: t.l }); }
    const l = t.l.filter(q => st.vita[q] < 1); if (!l.length) return;
    l.forEach(q => esce(st, q, t.da)); controlla(st, t.da, l);
  },
  // tutto quello che è uscito dai dadi, nell'ordine: bombe, caffè, saette, torte, nuvole, sfide
  conta: (st, t) => {
    const k = t.q, v = ab(st, k, 'calmo') && !t.v ? st.dadi.filter(d => d.v === 'v').length : 0;
    if (v) { t.v = 1; st.coda.unshift({ f: 'vespe', q: k, n: v, tirate: 1 }, t); return; }
    const c = x => conta(st, k, x), l = [...Array(c('1')).fill('1'), ...Array(c('2')).fill('2')];
    st.torte = c('t');
    st.coda.unshift(...[
      c('b') > 2 && { f: 'danni', l: [[k, 1]], causa: 'bottiglia' }, ...Array(c('c') * (ab(st, k, 'nottambulo') ? 2 : 1)).fill(0).map(() => ({ f: 'caffe', q: k })),
      l.length && { f: 'mira', q: k, l, dati: [] }, { f: 'torta', q: k }, { f: 'nuvole', q: k, n: c('p') }, ...Array(c('d')).fill(0).map(() => ({ f: 'sfida', q: k })),
      ab(st, k, 'sprecona') && !st.dadi.some(d => /[12]/.test(d.v)) && { f: 'premio', q: k, perche: ': niente saette' }, ab(st, k, 'bomber') && l.length > 2 && { f: 'premio', q: k, perche: ': tre saette' }
    ].filter(Boolean));
  },
  premio: (st, t) => { riprende(st, t.q, t.n || 2, t.perche); },
  caffe: (st, t) => {
    const k = t.q; riprende(st, k, 1, ' col caffè');
    const i = ['b', '1', '2', 't'].map(x => st.lividi[k].indexOf(x)).find(x => x >= 0);
    if (i !== undefined) { st.lividi[k].splice(i, 1); dillo(st, 'e gli passa un livido'); } else st.coda.unshift({ f: 'pesca', q: k });
  },
  pesca: (st, t) => {
    if (zombi(st, t.q)) return; const l = pescate(st, ab(st, t.q, 'permalosa') ? 2 : 1); if (!l.length) return;
    dillo(st, `${lui(st, t.q)} prende una carta *Rivincita*`);
    if (l.length > 1) { st.segreto.due = l; return chiedi(st, { f: 'tieni', q: t.q }); }
    st.segreto.mani[t.q].push(...l);
  },
  mira: (st, t) => {
    while (t.l.length) { if (bersagli(st, t.q, t.l[0]).length) return chiedi(st, t); t.l.shift(); }
    if (t.dati.length) st.coda.unshift({ f: 'danni', l: t.dati.map(q => [q, 1]), causa: 'colpo', da: t.q });
  },
  torta: (st, t) => st.torte > 0 && vivi(st).some(q => curabile(st, q)) && chiedi(st, t),
  nuvole: (st, t) => {
    const k = t.q; if (!t.n) return;
    if (ab(st, k, 'cuoco') && !t.cu) { t.cu = 1; st.coda.unshift({ f: 'caccia', q: k, n: t.n, anche: 1, puoi: 1 }, t); return; }
    if (t.n < (ab(st, k, 'bambino') ? 2 : 3)) return;
    if (!t.ip && ab(st, k, 'ipnotista') && quante(st, k)) { t.ip = 1; return chiedi(st, { ...t, f: 'regala' }); }
    if (quante(st, k)) { st.vespe[k] = 0; if (st.regina === k) st.regina = -1; }
    dillo(st, `*Pioggia di saette!* ${lui(st, k)} butta le sue meduse`); st.suono = 'boom';
    st.coda.unshift({ f: 'danni', l: altri(st, k).map(q => [q, 1]), causa: 'pioggia', da: k });
  },
  sfida: (st, t) => altri(st, t.q).some(q => !(st.usi.sf || []).includes(q)) && chiedi(st, t),
  lancio: (st, t) => { if (vivo(st, t.a) && vivo(st, t.da)) return chiedi(st, t); },
  livido: (st, t) => { livido(st, t.q); },
  giudice: (st, t) => attesa(st, t),
  effetto: (st, t) => { EFF[t.s](st, t.chi, t.x); },
  spettro: (st, t) => altri(st, t.q).length > 0 && chiedi(st, t),
  chiudi: (st, t) => {
    const k = t.q, S = st.segreto;
    if (!t.p) {
      t.p = 1; const l = vivi(st).filter(q => st.persi[q] > 1 && !zombi(st, q)), r = st.cfg.sfide ? l.map(q => ({ f: 'pesca', q })) : [];
      if (st.cfg.sfide && ab(st, k, 'cattivone')) l.filter(q => q !== k).forEach(q => livido(st, q));
      if (st.cfg.sfide && vivo(st, k) && !zombi(st, k)) st.lividi[k] = [];
      if (S.usate) { S.scarti.push(...S.usate); S.usate = null; } st.aperte = [];
      if (r.length) { st.coda.unshift(...r, t); return; }
    }
    for (const q of st.fuori.splice(0)) if (!vivo(st, q) && rintocco(st, q)) break;
    if (st.extra && vivo(st, k)) { dillo(st, `${lui(st, k)} gioca *un altro turno*`); return apri(st, k), false; }
    passa(st);
  }
};
FA.salvo = (st, t) => !rivelato(st, 'angelo') && attesa(st, t);
FA.dai = FA.regina = FA.regala = FA.tieni = (st, t) => chiedi(st, t);
const icona = x => ({ 1: '①', 2: '②' })[x] || FACCE[x][0];

// ---- le risposte. x arriva da fuori: si controlla sempre. Tornano true se vale
const scelto = (x, l) => Array.isArray(x) && x[0] === 'a' && l.includes(x[1]);
const RISP = {
  ruolo: (st, t, x, q) => { if (x !== 'ok') return; t.chi = t.chi.filter(y => y !== q); if (t.chi.length) st.coda.unshift(t); return true; },
  sposta: (st, t, x) => {
    if (x === 'no') return true; const S = st.segreto; if (!Array.isArray(x) || x[0] !== 'da') return; const [, a, b] = x;
    if (!st.quante[a] || !vivo(st, a) || a === b || !Number.isInteger(b) || !vivo(st, b) || zombi(st, b)) return;
    S.mani[b].push(S.mani[a].pop()); dillo(st, `${lui(st, t.q)} sposta una carta Rivincita da ${lui(st, a)} ${alui(st, b)}`); conteggi(st);
    if (b === t.q) st.coda.unshift({ f: 'scopri', q: b }); return true;
  },
  dono: (st, t, x) => { if (x === 'no') return true; if (!scelto(x, vivi(st).filter(q => curabile(st, q)))) return; riprende(st, x[1], 1, x[1] === t.q ? '' : `, da ${lui(st, t.q)}`); return true; },
  tira: (st, t, x) => {
    const k = t.q, [c, a, b] = Array.isArray(x) ? x : [x];
    if (c === 'tira') {
      if (st.ultimo) return;
      if (!st.lanci) {
        if (b && (!st.cfg.truccati || zombi(st, k) || !['s', 'f'].includes(b))) return;
        if (b) { if (ab(st, k, b === 's' ? 'smargiasso' : 'prudente')) st.dadi.push({ t: b, v: null }); else { const i = st.dadi.findLastIndex(d => d.t === 'b' && !d.fermo); if (i < 0) return; st.dadi[i] = { t: b, v: null }; } }
        st.dadi.forEach(d => { if (!d.fermo) d.v = T.pick(DADI[d.t]); }); st.lanci = 1; effetti(st, k, st.dadi.map((_, i) => i));
      } else {
        if (!Array.isArray(a)) return; const l = st.dadi.map((_, i) => i).filter(i => !a.includes(i) && libero(st, k, st.dadi[i])); if (!l.length) return;
        l.forEach(i => { st.dadi[i].v = T.pick(DADI[st.dadi[i].t]); }); st.lanci++; effetti(st, k, l);
      }
      st.suono = 'tic'; st.curato = null; st.coda.splice(st.coda.findIndex(y => y.f === 'dopoTiro') + 1, 0, t); return true;
    }
    if (!st.lanci) return;
    const poi = () => { st.coda.unshift(t); return true; }, tre = conta(st, k, 'b') > 2;
    if (c === 'usa') {
      if (!st.ultimo && st.cfg.speciali && !rivelato(st, 'baro')) { st.ultimo = true; return poi(); }   // si vede cosa si usa: è il momento dell'Imbroglione
      if (ab(st, k, 'sonnambula') && st.lanci === 1) st.coda.unshift({ f: 'premio', q: k, n: 1, perche: ': un tiro solo' });
      st.ultimo = true; st.nuovi = []; st.coda.unshift({ f: 'conta', q: k }); return true;
    }
    if (c === 'nuvola') { const i = st.dadi.findIndex(d => d.v === 'b'); if (!ab(st, k, 'barista') || st.usi.ba === st.lanci || tre || i < 0) return; st.usi.ba = st.lanci; st.dadi[i].v = 'p'; dillo(st, `${lui(st, k)} cambia una bomba in tempesta`); return poi(); }
    const d = Number.isInteger(a) && st.dadi[a]; if (!d) return;
    if (c === 'gira') {
      if (!ab(st, k, 'prestigiatore') || st.usi.pr || st.vita[k] < 2 || !DADI[d.t].includes(b) || b === d.v || tre && d.v === 'b') return;
      st.usi.pr = 1; d.v = b; dillo(st, `${lui(st, k)} paga una vita e gira un dado: ${FACCE[b][1]}`); poi(); effetti(st, k, [a]); st.coda.unshift({ f: 'danni', l: [[k, 1]], causa: 'paga' }); return true;
    }
    if (c === 'nero') { if (!ab(st, k, 'giocatore') || st.usi.ne || d.t !== 'n' || d.v === 'b') return; st.usi.ne = 1; d.v = T.pick(DADI.n); poi(); effetti(st, k, [a]); return true; }
  },
  dai: (st, t, x) => {
    if (x !== 'no' && !scelto(x, altri(st, t.q))) return; const r = { ...t, f: 'vespe', gen: 1 };
    if (x === 'no') st.coda.unshift(r); else { r.n--; dillo(st, `${lui(st, t.q)} ne dà una ${alui(st, x[1])}`); st.coda.unshift({ f: 'vespe', q: x[1], n: 1 }, r); } return true;
  },
  regina: (st, t, x) => {
    if (x !== 'si' && x !== 'no') return; const r = { ...t, f: 'vespe', no: 1 }, da = st.regina;
    if (x === 'si') { st.regina = t.q; r.n--; dillo(st, `${lui(st, t.q)} ${da >= 0 ? `ruba la *Regina* ${alui(st, da)}` : 'si prende la *Regina*'}`); if (!nido(st)) { if (r.n) st.coda.unshift(r); st.coda.unshift({ f: 'pungono' }); return true; } }
    if (r.n) st.coda.unshift(r); return true;
  },
  caccia: (st, t, x) => {
    if (x === 'no') return !!t.puoi; if (!scelto(x, chiCaccia(st, t.anche))) return; const q = x[1];
    if (st.vespe[q]) st.vespe[q]--; else st.regina = -1; dillo(st, `${lui(st, t.q)} caccia una medusa ${q === t.q ? 'sua' : `di ${lui(st, q)}`}`);
    t.n--; st.coda.unshift(t); return true;
  },
  scudo: (st, t, x) => {
    const d = st.coda[0]; if (x === 'no') return true; if (!scelto(x, d.l.map(([q]) => q).filter(q => q !== t.q))) return;
    const r = d.l.find(([q]) => q === x[1]), n = Math.min(r[1], st.vita[t.q]), io = d.l.find(([q]) => q === t.q);
    r[1] -= n; if (io) io[1] += n; else d.l.push([t.q, n]); d.l = d.l.filter(y => y[1] > 0); dillo(st, `${lui(st, t.q)} si mette davanti ${alui(st, x[1])}`); return true;
  },
  punge: (st, t, x) => {
    const n = Array.isArray(x) && x[0] === 'n' ? x[1] : -1; if (!Number.isInteger(n) || n < 0 || n > t.n) return; if (!n) return true;
    const d = st.coda[0], r = d.l.find(([q]) => q === t.q); if (r) r[1] -= n;
    st.vespe[t.q] += n; dillo(st, `${lui(st, t.q)} prende ${vespe(n)} invece di ${vite(n)}`); return true;
  },
  mira: (st, t, x) => {
    if (!scelto(x, bersagli(st, t.q, t.l[0]))) return; const due = !!x[2]; if (due && (!ab(st, t.q, 'cannone') || st.usi.ca || !st.torte)) return;
    t.l.shift(); t.dati.push(x[1]); if (due) { st.usi.ca = 1; st.torte--; t.dati.push(x[1]); } st.coda.unshift(t); st.suono = 'tic'; return true;
  },
  torta: (st, t, x) => {
    if (!scelto(x, vivi(st).filter(q => curabile(st, q)))) return; const q = x[1]; st.torte--;
    riprende(st, q, q === t.q && ab(st, q, 'cuginetto') && st.vita[q] < 5 ? 2 : 1, q === t.q ? '' : `: medicina di ${lui(st, t.q)}`);
    if (q !== t.q && ab(st, t.q, 'nonna')) { const c = st.curato; if (riprende(st, t.q, 1)) st.curato = c; } st.coda.unshift(t); return true;
  },
  regala: (st, t, x) => {
    const k = t.q; if (!scelto(x, altri(st, k))) return; const q = x[1];
    st.vespe[q] += st.vespe[k]; st.vespe[k] = 0; if (st.regina === k) st.regina = q; dillo(st, `${lui(st, k)} dà le sue meduse ${alui(st, q)}`); st.coda.unshift({ ...t, f: 'nuvole' }); return true;
  },
  tieni: (st, t, x) => { const S = st.segreto, i = Array.isArray(x) && x[0] === 'i' ? x[1] : -1; if (i !== 0 && i !== 1) return; S.mani[t.q].push(S.due[i]); S.mazzo.splice(T.rnd(S.mazzo.length + 1), 0, S.due[1 - i]); S.due = null; return true; },
  sfida: (st, t, x) => {
    const sf = st.usi.sf || []; if (!scelto(x, altri(st, t.q).filter(q => !sf.includes(q)))) return; st.usi.sf = [...sf, x[1]]; dillo(st, `${lui(st, t.q)} sfida ${lui(st, x[1])}`);
    st.nero = null; st.coda.unshift(...(ab(st, t.q, 'infermiere') ? [{ f: 'dono', q: t.q, anche: 1 }] : []), { f: 'lancio', q: x[1], a: x[1], da: t.q }); return true;
  },
  lancio: (st, t, x) => {
    if (x !== 'lancia') return; const v = T.pick(DADI.n), l = t.q === t.a ? t.da : t.a; st.nero = { q: t.q, v }; st.tiro = true; dillo(st, `${lui(st, t.q)} tira ${icona(v)}`);
    if (v === 'd') { st.suono = 'tic'; st.coda.unshift({ ...t, q: l }); } else st.coda.unshift({ f: 'danni', l: [[t.q, 1]], causa: 'sfida', da: l }, { f: 'livido', q: t.q });
    return true;
  },
  salvo: (st, t, x) => x === 'no', giudice: (st, t, x) => { if (x !== 'no') return; st.coda.unshift({ ...t, f: 'effetto' }); return true; },
  // il fantasma: due dadi normali, tre tiri. Uno (o due uguali) lo lascia a chi vuole, per il suo prossimo turno
  spettro: (st, t, x) => {
    if (!Array.isArray(x)) return;
    if (x[0] === 'tira') {
      if (st.lanci > 2 || !Array.isArray(x[1])) return; const l = [0, 1].filter(i => !st.lanci || !x[1].includes(i) && st.dadi[i].v !== 'b'); if (!l.length) return;
      l.forEach(i => { st.dadi[i].v = T.pick(DADI.b); }); st.lanci++; st.nuovi = l; st.tiro = true; st.suono = 'tic'; st.coda.unshift(t); return true;
    }
    if (!st.lanci || !scelto(x, altri(st, t.q)) || ![0, 1].includes(x[2])) return;
    const v = st.dadi[x[2]].v, due = st.dadi[0].v === st.dadi[1].v; st.regalo = { q: x[1], l: due ? [v, v] : [v], da: t.q };
    dillo(st, `Il fantasma lascia ${alui(st, x[1])}: ${due ? 'due volte ' : ''}*${FACCE[v][1]}*`); return true;
  }
};

// ---- i ruoli con la sorpresa: quando si possono usare. Vale anche sul telefono di chi guarda (st pubblico)
const quando = (st, q, s) => {
  if (!s || s === 're' || rivelato(st, s) || !st.cfg.speciali || st.zombi || st.finita || !vivo(st, q) && s !== 'angelo') return false;
  const io = q === st.turno, prima = st.fase === 'tira' && !st.lanci;
  return !!({
    sosia: io && prima && q !== st.capo, traslocatore: io && prima && posti(st).some(y => quante(st, y)), mago: st.fase === 'tira' && st.lanci > 0, baro: !io && st.fase === 'tira' && st.ultimo,
    ingordo: st.curato && st.curato.q !== q && vivo(st, st.curato.q) && !['salvo', 'giudice'].includes(st.fase), scatenato: io && vivo(st, q) && st.fase === 'tira' && !st.extra, angelo: st.fase === 'salvo', buttafuori: st.fase === 'giudice' && st.ora.chi !== q
  })[s];
};
const EFF = {
  sosia: (st, q) => { const S = st.segreto, v = st.capo; S.ruoli[v] = st.palesi[v] = 'a'; S.ruoli[q] = st.palesi[q] = 'f'; st.capo = q; st.max[v] -= S.spec[v] === 're' ? 3 : 2; dillo(st, `Adesso il Comandante è ${lui(st, q)}!`); },
  traslocatore: (st, q, [a, b]) => { const v = st.vespe; [v[a], v[b]] = [v[b], v[a]]; if (st.regina === a) st.regina = b; else if (st.regina === b) st.regina = a; dillo(st, `Le meduse di ${lui(st, a)} e ${lui(st, b)} si scambiano`); },
  mago: (st, q, [i, v]) => { st.dadi[i].v = v; dillo(st, `Un dado diventa *${FACCE[v][1]}*`); effetti(st, st.turno, [i]); },
  baro: st => { st.dadi.forEach(d => { d.v = T.pick(DADI[d.t]); }); st.suono = 'tic'; dillo(st, `${lui(st, st.turno)} deve ritirare tutto`); effetti(st, st.turno, st.dadi.map((_, i) => i)); },
  ingordo: st => { const { q, n } = st.curato; st.curato = null; st.vita[q] -= n; dillo(st, `${lui(st, q)} non riprende ${vite(n)}`); if (st.vita[q] < 1) st.coda.unshift({ f: 'uscite', l: [q], da: null }); },
  scatenato: st => { st.extra = true; }, buttafuori: () => {},
  angelo: (st, q, [a]) => { st.vita[a] = 2; st.vespe[a] = 0; if (st.regina === a) st.regina = -1; dillo(st, `${lui(st, a)} resta con due vite!`); }
};
const argomenti = (st, s, x) => s === 'traslocatore' ? x.length === 2 && x[0] !== x[1] && x.every(q => Number.isInteger(q) && vivo(st, q)) && x.some(q => quante(st, q)) : s === 'mago' ? !!st.dadi[x[0]] && DADI[st.dadi[x[0]].t].includes(x[1]) && st.dadi[x[0]].v !== x[1] : s === 'angelo' ? st.ora.l.includes(x[0]) : true;
const rivela = (st, q, x) => {
  const s = st.segreto.spec[q]; if (!Number.isInteger(q) || !quando(st, q, s) || !argomenti(st, s, x)) return;
  const t = st.ora; st.palesi[q] = SPECIALI[s][0]; st.spec.push(s); st.segna = true; st.suono = 'si'; st.rivela = { q, s };
  dillo(st, `${lui(st, q)} si rivela: è *${SPECIALI[s][1]}*!`);
  if (s === 'buttafuori') { dillo(st, `La sorpresa di ${lui(st, t.chi)} non vale`); return avanti(st); }
  st.coda.unshift(rivelato(st, 'buttafuori') ? { f: 'effetto', chi: q, s, x } : { f: 'giudice', chi: q, s, x }, t);
  return avanti(st);
};

// ---- la partita
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, tre = n === 3, zero = v => nomi.map(() => v), dopo = cfg.eredita && !tre && prima && prima.nomi.length === n && !prima.tre ? prima.vita[prima.capo] > 0 ? prima.capo : prima.erede : null;
  const ruoli = T.shuffle(tre ? [...'agi'] : [...QUANTI[n]]);
  if (dopo !== null && dopo !== undefined) { const i = ruoli.indexOf('f'); [ruoli[i], ruoli[dopo]] = [ruoli[dopo], 'f']; }
  const spec = zero(null); if (cfg.speciali && !tre) for (const r of 'faig') { const l = T.shuffle(Object.keys(SPECIALI).filter(s => SPECIALI[s][0] === r)); T.shuffle(posti({ nomi }).filter(q => ruoli[q] === r)).forEach((q, i) => { spec[q] = l[i] || null; }); }
  const chi = { ...BASE, ...(cfg.truccati ? TRUCCATI : {}), ...(cfg.sfide ? SFIDE : { ...(cfg.truccati || cfg.nostri ? { barista: 1, prestigiatore: 1 } : {}) }), ...(cfg.nostri ? NOSTRI : {}) };
  const pers = T.shuffle(Object.keys(chi)).slice(0, n), capo = tre ? -1 : ruoli.indexOf('f');
  const vita = pers.map((p, q) => TUTTI[p][2] + (q === capo ? spec[q] === 're' ? 3 : 2 : 0)), comincia = tre ? ruoli.indexOf('a') : capo;
  const st = {
    cfg, nomi, tre, pers, vita, max: vita.slice(), vespe: zero(0), regina: cfg.truccati ? -1 : null, tot: 9, palesi: ruoli.map(r => tre || r === 'f' ? r : null), spec: spec[capo] === 're' ? ['re'] : [], capo, comincia, turno: comincia,
    dadi: [], nuovi: [], lanci: 0, aperte: [], lividi: nomi.map(() => []), persi: zero(0), fuori: [], colpiti: [], usi: {}, torte: 0, lato: {}, zombi: null, capoZ: null, fantasma: null, regalo: null, mani: 0, giro: 1, erede: null, diario: [], coda: [{ f: 'ruolo', chi: posti({ nomi }) }, { f: 'via' }], ora: null,
    vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : zero(0), segreto: { ruoli, spec, mani: nomi.map(() => []), mazzo: T.shuffle(RABBIA.map((_, i) => i)), scarti: [], usate: null, due: null, cimitero: T.shuffle([...RINTOCCHI]) }
  };
  if (tre) st.coda.shift();
  avanti(st); return st;
};
g.privato = (st, j) => { const S = st.segreto, k = j === null ? st.tocca : j; return { r: S.ruoli[k], s: S.spec[k], m: S.mani[k] || [], due: st.ora && st.ora.f === 'tieni' && st.ora.q === k ? S.due : null }; };
g.mancano = st => st.ora && st.ora.chi && Array.isArray(st.ora.chi) ? st.ora.chi.filter(q => !andato(st, q)) : [];
// quello che fa chi non risponde (o è uscito dalla stanza)
const sola = (st, t) => {
  const uno = l => ['a', T.pick(l)], k = t.q;
  return ({
    ruolo: () => 'ok', tira: () => !st.lanci ? ['tira', [], null] : 'usa', mira: () => uno(bersagli(st, k, t.l[0])), torta: () => { const l = vivi(st).filter(q => curabile(st, q)); return ['a', l.includes(k) ? k : T.pick(l)]; }, caccia: () => uno(chiCaccia(st, t.anche)),
    sfida: () => uno(altri(st, k).filter(q => !(st.usi.sf || []).includes(q))), lancio: () => 'lancia', regala: () => uno(altri(st, k)), tieni: () => ['i', 0], punge: () => ['n', 0], spettro: () => !st.lanci ? ['tira', []] : ['a', T.pick(altri(st, k)), 0]
  }[t.f] || (() => 'no'))();
};
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  const t = st.ora; st.colpiti = []; st.tiro = false; st.rivela = null;
  if (st.fase === 'copri') { if (x === 'salta') { st.ha = null; RISP.ruolo(st, t, 'ok', t.chi[0]); return avanti(st); } if (x !== 'vedi' || j !== null) return; st.ha = st.tocca; st.fase = 'ruolo'; return true; }
  if (x === 'tempo') { if (!st.fine) return; return RISP[t.f](st, t, 'no') ? avanti(st) : undefined; }
  if (x === 'salta') {
    if (t.f === 'ruolo') { const via = st.cfg.tel ? t.chi.slice() : [t.chi[0]]; via.forEach(q => RISP.ruolo(st, { chi: [q] }, 'ok', q)); t.chi = t.chi.filter(q => !via.includes(q)); if (t.chi.length) st.coda.unshift(t); return avanti(st); }
    dillo(st, `${st.tocca === undefined ? 'Si' : lui(st, st.tocca) + ' non risponde: si'} va avanti`); return RISP[t.f](st, t, sola(st, t), t.q) ? avanti(st) : undefined;
  }
  if (Array.isArray(x) && x[0] === 'riv') return rivela(st, j === null ? x[1] : j, x.slice(2));
  if (t.f === 'ruolo') { const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || x !== 'ok') return; RISP.ruolo(st, t, x, q); if (j !== null && t.chi.length) { st.coda.shift(); st.ora = t; return 'resta'; } return avanti(st); }
  if (['salvo', 'giudice'].includes(t.f)) return j === null && RISP[t.f](st, t, x) ? avanti(st) : undefined;
  if (j !== null && j !== t.q) return;
  return RISP[t.f](st, t, x, t.q) ? avanti(st) : undefined;
};

// ---- la schermata
const faccia = (v, classe = '') => { const s = String(v), due = s.length > 1, c = s[0]; return `<span class="dp-f f-${c}${due ? ' due' : ''}${classe}">${`<i>${T.fig('spazio', 'f' + c) || FACCE[c][0]}</i>`.repeat(due ? 2 : 1)}</span>`; };
const COLORE = { b: 'bianco', s: 'fanfarone', f: 'fifone', n: 'nero' };
const dadi = (st, tocco) => `<div class="dp-dadi${st.dadi.length > 5 ? ' sei' : ''}">${st.dadi.map((d, i) => `<button data-i="${i}" class="d-${COLORE[d.t]}${st.tiro && st.nuovi.includes(i) ? ' gira' : ''}" aria-pressed="false" aria-label="${d.v ? FACCE[d.v][1] : 'da tirare'}"${tocco && tocco(d, i) ? '' : ' disabled'}>${d.v ? faccia(d.v) : '<span class="dp-f vuoto">?</span>'}</button>`).join('')}</div>`;
// chi c'è: vite, meduse, lividi, carte Rivincita, ruolo se si sa. si: chi si può toccare adesso
const gente = (st, j, si = []) => `<ul class="pp-gente dp-gente${st.nomi.length > 6 ? ' tanti' : ''}">${posti(st).map(q => {
  const v = vivo(st, q), segni = `${st.palesi[q] ? RUOLI[st.palesi[q]][1] : ''}${zombi(st, q) ? '🧟' : st.capoZ === q ? '🧟👑' : st.fantasma === q ? '👻' : ''}${st.vespe[q] ? ` 🪼${st.vespe[q]}` : ''}${st.regina === q ? ' 👑🪼' : ''}${st.lividi[q].length ? ` 🤕${st.lividi[q].length}` : ''}${st.quante && st.quante[q] ? ` 😤${st.quante[q]}` : ''}`;
  return `<li><button data-q="${q}" class="${q === st.tocca ? 'y' : v ? '' : 'x'}${si.includes(q) ? ' tiro' : ''}${st.colpiti.includes(q) ? ' colpito' : ''}" aria-pressed="false"><span>${nome(st, q)}${q === j ? ' (tu)' : ''}</span><em>${v ? `❤️${st.vita[q]}` : 'fuori'}</em><i>${v && !zombi(st, q) ? T.spazio(TUTTI[st.pers[q]][0], TUTTI[st.pers[q]][1]) : ''}${segni}</i></button></li>`;
}).join('')}</ul>`;
const alveare = (st, chi) => { const n = nido(st) + (st.regina === -1 ? 1 : 0); return `<div class="dp-riga"><p class="dp-nido${n < 4 ? ' poche' : ''}"><b>🪼 ${nido(st)}${st.regina === -1 ? '+👑' : ''}</b><span>${n === 1 ? 'l\'ultima!' : n < 4 ? 'poi pungono!' : 'rimaste'}</span></p>${chi}</div>`; };
// appena cambia il turno si vede ancora com'è finito quello di prima
const ultimi = st => { const d = st.diario, u = d[d.length - 1] || [], l = (u.length < 2 && d.length > 1 ? d[d.length - 2].slice(1) : u).slice(-3); return `<button class="dp-diario" id="storia">${l.map(x => `<span>${T.detto(x)}</span>`).join('')}</button>`; };
const scheda = (i, sopra, n, d) => `<div class="pp-scheda"><i>${T.spazio(n, i)}</i><div><small>${sopra}</small><b>${n}</b><p>${d}</p></div></div>`;
const cartaRuolo = (st, r, s) => (r ? scheda(RUOLI[r][1], 'Il tuo ruolo', RUOLI[r][0], st.tre ? `Vinci se elimini <b>tu</b> ${{ a: 'il Traditore', g: 'la Canaglia', i: 'la Guardia' }[r]}. Se lo fa un altro, vince l'ultimo` : `${RUOLI[r][2]}.`) : '') + (s ? scheda(SPECIALI[s][2], 'La tua sorpresa, una volta sola', SPECIALI[s][1], `${SPECIALI[s][3]}.`) : '');
const cartaOspite = p => scheda(TUTTI[p][1], `Vite: ${TUTTI[p][2]}`, TUTTI[p][0], `${TUTTI[p][3]}.`);
const foglioDi = (st, q) => T.sheet(`<h3>${nome(st, q)}</h3>${zombi(st, q) ? scheda('🧟', '', 'Zombi', 'Tira <b>tre dadi</b> e non riprende vite.') : cartaOspite(st.pers[q])}<p class="pp-vite">❤️ ${st.vita[q]} su ${st.max[q]} · 🪼 ${quante(st, q)}${st.lividi[q].length ? `<br>Lividi: ${st.lividi[q].map(x => DETTO[x]).join(', ')}` : ''}${st.palesi[q] ? `<br>${RUOLI[st.palesi[q]][1]} ${RUOLI[st.palesi[q]][0]}` : ''}</p>`, st.nomi[q]);
const lista = (titolo, l, fn, testo = '') => T.sheet(`<h3>${titolo}</h3>${testo ? `<p>${testo}</p>` : ''}<div class="pp-lista${l.length > 5 ? ' due' : ''}">${l.map(([k, t]) => `<button class="btn alt" data-k="${k}">${t}</button>`).join('')}</div>`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.closeSheet(); setTimeout(() => fn(b.dataset.k), 60); }));
const scegliDado = (st, l, titolo, fn) => lista(titolo, l.map(i => [i, faccia(st.dadi[i].v)]), i => lista('Su quale faccia?', [...new Set(DADI[st.dadi[i].t])].filter(v => v !== st.dadi[i].v).map(v => [v, `${faccia(v)} ${FACCE[v][1]}`]), v => fn(+i, v)));
// si rivela: alcuni devono anche scegliere
const mossaSpeciale = (st, q, s, manda) => {
  const via = (...x) => manda(['riv', q, ...x]), chi = l => l.map(y => [y, `${nome(st, y)} · 🪼${quante(st, y)}`]);
  if (s === 'mago') return scegliDado(st, st.dadi.map((_, i) => i), 'Quale dado giri?', via);
  if (s === 'traslocatore') return lista('Le meduse di chi?', chi(vivi(st)), a => lista('E di chi altro?', chi(vivi(st).filter(y => y !== +a && (quante(st, y) || quante(st, +a)))), b => via(+a, +b)));
  if (s === 'angelo') return st.ora.l.length < 2 ? via(st.ora.l[0]) : lista('Chi salvi?', chi(st.ora.l), a => via(+a));
  via();
};
const mioFoglio = (st, q, r, s, m, manda) => {
  const puoi = quando(st, q, s);
  T.sheet(`<h3>${nome(st, q)}</h3>${cartaRuolo(st, r, rivelato(st, s) ? null : s)}${zombi(st, q) ? '' : cartaOspite(st.pers[q])}${m && m.length ? `<p class="pp-vite">Le tue carte Rivincita, per il prossimo turno: ${m.map(i => RABBIA[i].map(icona).join('')).join(' e ')}</p>` : ''}${puoi ? '<button class="btn big" id="riv">Mi rivelo!</button>' : ''}<button class="btn${puoi ? ' alt' : ''}" data-close>Nascondi</button>`, 'Chi sei', el => { if (puoi) el.querySelector('#riv').onclick = () => { T.closeSheet(); setTimeout(() => mossaSpeciale(st, q, s, manda), 60); }; });
};
// con un telefono solo: si dice chi si è, e si guarda tenendo premuto
const chiSei = (st, manda) => lista('Chi vuole rivedersi?', posti(st).filter(q => vivo(st, q) || st.fase === 'salvo' && st.ora.l.includes(q)).map(q => [q, nome(st, q)]), k => T.sheet(`<h3>Solo ${nome(st, +k)}!</h3><p>Gli altri guardino altrove.</p><button class="btn big" id="tieni">Tieni premuto</button>`, 'Chi sei', el => T.hold(el.querySelector('#tieni'), () => { T.closeSheet(); setTimeout(() => mioFoglio(st, +k, st.segreto.ruoli[+k], st.segreto.spec[+k], st.segreto.mani[+k], manda), 60); }, 700)));

// le domande in cui si tocca una persona: [chi si può toccare, titolo, cosa dire, il tasto (nome), un secondo tasto]
const TOCCA = {
  mira: (st, t) => [bersagli(st, t.q, t.l[0]), `${faccia(t.l[0])} A chi?`, `Saetta ${t.l[0]}${t.l.length > 1 ? `, e poi ${t.l.length > 2 ? `altre ${t.l.length - 1}` : 'un\'altra'}` : ''}: ${t.l[0] === '1' ? 'a chi ti sta <b>accanto</b>' : 'a chi sta <b>due posti più in là</b>'}.${T.opz.aiuti ? ' Tocca chi brilla.' : ''}${t.dati.length ? ` Già scelti: <b>${T.elenco(t.dati.map(q => nome(st, q)))}</b>` : ''}`, x => `Saetta ${T.ad(x)} ${x}`],
  torta: st => [vivi(st).filter(q => curabile(st, q)), `${faccia('t')} A chi la dai?`, `${st.torte > 1 ? `Hai <b>${st.torte}</b> medicine. ` : ''}Una vita in più a chi vuoi, anche a te.`, x => `Medicina ${T.ad(x)} ${x}`],
  dono: st => [vivi(st).filter(q => curabile(st, q)), 'A chi dai una vita?', 'Anche a te.', x => `Una vita ${T.ad(x)} ${x}`, 'A nessuno'],
  caccia: (st, t) => [chiCaccia(st, t.anche), '⚡ Chi liberi?', 'Una medusa in meno a chi vuoi, anche a te.', x => `Caccia la medusa di ${x}`, t.puoi ? 'Basta così' : ''],
  sfida: (st, t) => [altri(st, t.q).filter(q => !(st.usi.sf || []).includes(q)), '🥊 Chi sfidi?', 'Tira il dado nero: se non fa 🥊 perde una vita.', x => `Sfida ${x}`],
  regala: (st, t) => [altri(st, t.q), '🪼 A chi le dai?', `Le tue ${quante(st, t.q)} meduse vanno a lui.`, x => `Meduse ${T.ad(x)} ${x}`],
  dai: (st, t) => [altri(st, t.q), `Hai tirato ${vespe(t.n)}`, 'Ne puoi dare <b>una</b> a chi vuoi.', x => `Medusa ${T.ad(x)} ${x}`, t.n > 1 ? 'Le tengo tutte' : 'La tengo'],
  scudo: (st, t) => [t.l.map(([q]) => q).filter(q => q !== t.q), 'Ti metti davanti?', `Stanno per perdere: ${t.l.map(([q, n]) => `<b>${nome(st, q)}</b> ${vite(n)}`).join(', ')}. Puoi perderle tu, al posto di uno.`, x => `Al posto di ${x}`, 'No']
};
const toccaUno = (si, dico, extra = () => []) => (el, manda, st) => {
  const f = st.ora.f, no = q => !vivo(st, q) ? 'È <b>fuori</b>' : f === 'mira' ? 'È alla distanza <b>sbagliata</b>' : ['torta', 'dono'].includes(f) && st.vita[q] >= st.max[q] ? 'Ha già <b>tutte le vite</b>' : `Non puoi scegliere <b>${nome(st, q)}</b>`;
  if (!T.opz.aiuti) el.querySelectorAll('.dp-gente button:not(.tiro)').forEach(b => { b.onclick = () => T.vieta(no(+b.dataset.q)); });
  const ok = el.querySelector('#ok'); let su = null;
  const via = () => { if (su === null || ok.disabled) return; ok.disabled = true; ok.dataset.fermo = 1; manda(['a', su, ...extra()]); };
  el.querySelectorAll('.dp-gente .tiro').forEach(b => { b.onclick = () => { const q = +b.dataset.q; if (su === q) return via(); su = q; T.tone(520, .05); el.querySelectorAll('.dp-gente .tiro').forEach(y => y.setAttribute('aria-pressed', y === b)); ok.disabled = false; ok.textContent = dico(st.nomi[q]); }; });
  ok.onclick = via;
};
g.scena = (st, j, capo) => {
  const t = st.ora, k = st.tocca, mio = st.mio || {}, solo = j === null, mia = t && (t.chi && t.f === 'ruolo' ? solo || t.chi.includes(j) : T.tua(st, j) && k !== undefined), chi = k === undefined ? '' : nome(st, k);
  if (st.fase === 'fine') {
    const v = { a: st.tre ? 'Vince la Guardia' : 'Il Comandante è salvo!', i: st.tre ? 'Vince la Canaglia' : 'Vincono le Canaglie!', g: 'Vince il Traditore!', z: 'Vincono gli zombi!', s: 'I vivi ce l\'hanno fatta!' }[st.chi];
    return [`<div class="who"><p class="lead">${v}</p><p class="n">${T.elenco(st.vince.map(q => nome(st, q))) || 'Nessuno in piedi'}</p></div><ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${st.vince.includes(q) ? 'y' : ''}">${RUOLI[st.palesi[q]][1]} ${T.esc(x)}</li>`).join('')}</ul><p class="nota">🧑‍✈️ Comandante · 🛡️ Guardia · 👾 Canaglia · 😈 Traditore</p>${ultimi(st)}`, T.fineTasti(capo), attacca(st, j)];
  }
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p></div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi chi sei</button>'];
  const io = solo ? k : j;
  if (st.fase === 'ruolo') return mia ? [`${riga(true, 'Chi sei?', 'non farlo vedere')}${cartaRuolo(st, mio.r, mio.s)}${cartaOspite(st.pers[io])}`, '<button class="btn big" id="ok" data-x="ok">Ho capito</button>', alto] : [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}${cartaOspite(st.pers[j])}`, '', alto];
  // il mio ruolo: sul mio telefono sempre; con uno solo si chiede chi è
  const chiSono = st.tre ? '' : solo ? '<button class="btn alt dp-io" id="io">Chi sono?</button>' : `<button class="btn alt dp-io${T.opz.aiuti && quando(st, j, mio.s) ? ' ora' : ''}" id="io">${T.opz.aiuti && quando(st, j, mio.s) ? `${SPECIALI[mio.s][2]} Rivelati!` : `${RUOLI[mio.r][1]} ${RUOLI[mio.r][0]}`}</button>`;
  const sopra = (si, tocco) => `${gente(st, j, si)}${st.dadi.length && !['salvo', 'giudice'].includes(st.fase) ? dadi(st, tocco) : ''}${alveare(st, chiSono)}`;
  if (t.f === 'salvo' || t.f === 'giudice') {
    const salvo = t.f === 'salvo';
    return [`${riga(false, salvo ? `${T.elenco(t.l.map(q => nome(st, q)))} ${t.l.length > 1 ? 'stanno' : 'sta'} per uscire…` : `${nome(st, t.chi)} si rivela!`, st.cfg.tel ? '<b data-fine></b>' : '')}${salvo ? '' : scheda(SPECIALI[t.s][2], RUOLI[SPECIALI[t.s][0]][0], SPECIALI[t.s][1], `${SPECIALI[t.s][3]}.`)}${gente(st, j)}${ultimi(st)}`,
      `${spiega(salvo ? 'C\'è un <b>Angelo custode</b>? Può rivelarsi e salvarlo.' : 'C\'è un <b>Buttafuori</b>? Può rivelarsi e fermarlo.')}${chiSono}${solo ? `<button class="btn big" id="no" data-x="no">Nessuno: avanti</button>` : ''}`, attacca(st, j)];
  }
  if (!mia) return [`${riga(false, { mira: `${chi} spara le saette`, torta: `${chi} dà la medicina`, lancio: `${chi} tira il dado nero` }[t.f] || `Tocca ${T.ad(st.nomi[k])} ${chi}`, st.lanci && t.f === 'tira' ? `tiro ${st.lanci} di ${tiriMax(st, st.turno)}` : '')}${sopra([])}${ultimi(st)}`, vivo(st, j) ? '' : spiega(st.cfg.zombi && !st.zombi ? 'Sei fuori. Ma se dal cimitero spuntano abbastanza mani, <b>torni zombi</b>.' : 'Sei fuori: guarda come va a finire.'), attacca(st, j)];
  const dx = solo ? chi : '';
  if (TOCCA[t.f]) {
    const [si, titolo, testo, dico, no] = TOCCA[t.f](st, t), due = t.f === 'mira' && ab(st, k, 'cannone') && !st.usi.ca && st.torte > 0;
    return [`${riga(true, titolo, dx)}${sopra(si)}`, `${spiega(testo)}${due ? '<button class="btn alt" id="due" aria-pressed="false">💪 Raddoppia con una medicina</button>' : ''}<button class="btn big" id="ok" disabled>${T.opz.aiuti ? 'Tocca chi brilla' : 'Tocca un nome'}</button>${no ? `<button class="btn alt" id="no" data-x="no">${no}</button>` : ''}`, (el, manda, nuovo) => {
      attacca(st, j)(el, manda, nuovo); const b = el.querySelector('#due'); if (b) b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); T.tone(600, .05); };
      toccaUno(si, dico, () => b && b.getAttribute('aria-pressed') === 'true' ? [1] : [])(el, manda, st);
    }];
  }
  if (t.f === 'regina') { const da = st.regina; return [`${riga(true, da >= 0 ? `Rubi la Regina ${T.ad(st.nomi[da])} ${nome(st, da)}?` : 'Prendi la Regina?', dx)}${sopra([])}`, `${spiega('👑🪼 La <b>Regina</b> vale due meduse. Ma se ce l\'hai tu e hai <b>più meduse di tutti</b>, quando pungono a te non fanno niente.')}<button class="btn big" id="si" data-x="si">La Regina</button><button class="btn alt" id="no" data-x="no">Una medusa normale</button>`, attacca(st, j)]; }
  if (t.f === 'punge') return [`${riga(true, 'Ti hanno colpito!', dx)}${sopra([])}`, `${spiega(`Puoi prendere <b>una medusa invece di una vita</b>. Quante?`)}<div class="dp-n">${Array.from({ length: t.n + 1 }, (_, i) => t.n - i).map(i => `<button class="btn ${i === t.n ? 'big' : 'alt'}" data-n="${i}">${i ? `${i} 🪼` : 'Nessuna'}</button>`).join('')}</div>`, (el, manda, n) => { attacca(st, j)(el, manda, n); el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { b.disabled = true; manda(['n', +b.dataset.n]); }); }];
  if (t.f === 'lancio') return [`${riga(true, `Sfida: tira ${chi}!`, `contro ${nome(st, t.q === t.a ? t.da : t.a)}`)}${gente(st, j)}<div class="dp-dadi uno"><button class="d-nero${st.tiro ? ' gira' : ''}" disabled>${st.nero ? faccia(st.nero.v) : '<span class="dp-f vuoto">?</span>'}</button></div>`, `${spiega(st.nero ? `${nome(st, st.nero.q)} ha fatto 🥊. Falla anche tu, o <b>perdi una vita</b>.` : 'Se non esce 🥊 <b>perdi una vita</b> e prendi un livido.')}<button class="btn big" id="ok" data-x="lancia">Tira!</button>`, attacca(st, j)];
  if (t.f === 'tieni') { const d = mio.due || []; return [`${riga(true, 'Quale carta tieni?', dx)}${gente(st, j)}<div class="dp-n">${d.map((c, i) => `<button class="btn alt dp-carta" data-t="${i}">${RABBIA[c].map(v => faccia(v)).join('')}</button>`).join('')}</div>`, spiega('Questi simboli si aggiungono ai tuoi dadi del <b>prossimo turno</b>.'), (el, manda, n) => { attacca(st, j)(el, manda, n); el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { b.disabled = true; manda(['i', +b.dataset.t]); }); }]; }
  if (t.f === 'sposta') return [`${riga(true, 'Sposti una carta Rivincita?', dx)}${gente(st, j)}`, `${spiega('😤 Da uno a un altro, anche a te: vale nel suo prossimo turno.')}<button class="btn big" id="ok">Scegli</button><button class="btn alt" id="no" data-x="no">No</button>`, (el, manda, n) => {
    attacca(st, j)(el, manda, n); el.querySelector('#ok').onclick = () => lista('Da chi la prendi?', vivi(st).filter(q => st.quante[q]).map(q => [q, `${nome(st, q)} · 😤${st.quante[q]}`]), a => lista('A chi la dai?', vivi(st).filter(q => q !== +a && !zombi(st, q)).map(q => [q, nome(st, q)]), b => manda(['da', +a, +b])));
  }];
  // i dadi: si toccano quelli da tenere
  const sp = t.f === 'spettro', max = sp ? 3 : tiriMax(st, k), fermo = sp ? st.lanci > 2 : st.ultimo, tre = !sp && conta(st, k, 'b') > 2, si = d => st.lanci && !fermo && (sp ? d.v !== 'b' : libero(st, k, d)), tr = !sp && !st.lanci && st.cfg.truccati && !zombi(st, k);
  const bot = !sp && st.lanci && !tre && ab(st, k, 'barista') && st.usi.ba !== st.lanci && st.dadi.some(d => d.v === 'b'), mag = !sp && st.lanci && ab(st, k, 'prestigiatore') && !st.usi.pr && st.vita[k] > 1, neri = !sp && st.lanci && ab(st, k, 'giocatore') && !st.usi.ne ? st.dadi.map((_, i) => i).filter(i => st.dadi[i].t === 'n' && st.dadi[i].v !== 'b') : [];
  const testo = !st.lanci ? sp ? 'Due dadi, tre tiri: quello che scegli lo lasci a uno, per il <b>suo prossimo turno</b>.' : st.aperte.length ? `Le tue carte Rivincita valgono adesso: <b>${st.aperte.map(x => x.map(icona).join('')).join(' e ')}</b>` : `Hai <b>${max} tiri</b>. Dopo ognuno scegli cosa tenere.` : tre ? '💣💣💣 <b>Tre bombe:</b> ti fermi e perdi una vita. Gli altri dadi valgono.' : fermo ? sp ? 'Tocca un dado, poi la persona a cui lo lasci.' : 'Ecco cosa ti resta. Adesso si usa.' : 'Tocca i dadi <b>da tenere</b>. Gli altri si ritirano.';
  return [`${riga(true, sp ? 'Sei il fantasma!' : `${zombi(st, k) ? '🧟 ' : ''}${solo ? `Tocca ${T.ad(st.nomi[k])} ${chi}` : 'Tocca a te!'}`, st.lanci ? `tiro ${st.lanci} di ${max}` : '')}${sopra(sp && st.lanci ? altri(st, k) : [], si)}${st.lanci ? '' : ultimi(st)}`,
    `${spiega(testo)}${tr ? `<div class="dp-n" role="group">${[['s', 'Fanfarone'], ['f', 'Fifone']].map(([c, n]) => `<button class="btn alt d-${COLORE[c]}" data-t="${c}" aria-pressed="false">${n}</button>`).join('')}</div>` : ''}${bot || mag || neri.length ? `<button class="btn alt" id="mossa">${bot ? '🍹 Una bomba in tempesta' : mag ? '🪄 Paga una vita e gira un dado' : '🃏 Ritira un dado nero'}</button>` : ''}<div class="dp-n">${fermo ? '' : `<button class="btn big" id="tira">${st.lanci ? 'Ritira tutti' : 'Tira i dadi'}</button>`}${st.lanci ? sp ? `<button class="btn ${fermo ? 'big' : 'alt'}" id="ok" disabled>Tocca un dado</button>` : `<button class="btn ${fermo ? 'big' : 'alt'}" id="usa" data-x="usa">${fermo ? 'Usa i dadi' : 'Basta così'}</button>` : ''}</div>`,
    (el, manda, nuovo) => {
      attacca(st, j)(el, manda, nuovo);
      const b = el.querySelector('#tira'), l = [...el.querySelectorAll('.dp-dadi [data-i]:not(:disabled)')], ok = el.querySelector('#ok'), m = el.querySelector('#mossa'), tieni = new Set(); let dado = null, su = null, tipo = null;
      const dico = () => { if (b && st.lanci) { const n = l.length - tieni.size; b.disabled = !n; b.textContent = !n ? 'Li tieni tutti' : n === 1 ? 'Ritira un dado' : tieni.size || l.length < st.dadi.length ? `Ritira ${n} dadi` : 'Ritira tutti'; } if (ok) { if (st.dadi[0].v === st.dadi[1].v) dado = 0; ok.disabled = dado === null || su === null; ok.textContent = ok.disabled ? dado === null ? 'Tocca un dado' : 'Tocca a chi' : `Lascialo ${T.ad(st.nomi[su])} ${st.nomi[su]}`; } };
      (sp && st.lanci ? [...el.querySelectorAll('.dp-dadi [data-i]')] : l).forEach(y => { y.disabled = false; y.onclick = () => { const i = +y.dataset.i; tieni.has(i) ? tieni.delete(i) : tieni.add(i); if (sp) dado = tieni.has(i) ? i : tieni.size ? [...tieni][0] : null; y.setAttribute('aria-pressed', tieni.has(i)); T.tone(tieni.has(i) ? 620 : 440, .05); dico(); }; });
      if (sp && st.lanci) el.querySelectorAll('.dp-gente .tiro').forEach(y => { y.onclick = () => { su = +y.dataset.q; T.tone(520, .05); el.querySelectorAll('.dp-gente .tiro').forEach(z => z.setAttribute('aria-pressed', z === y)); dico(); }; });
      if (ok) ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; manda(['a', su, dado]); };
      el.querySelectorAll('[data-t]').forEach(y => { y.onclick = () => { tipo = tipo === y.dataset.t ? null : y.dataset.t; T.tone(520, .05); el.querySelectorAll('[data-t]').forEach(z => z.setAttribute('aria-pressed', z.dataset.t === tipo)); el.querySelector('.tv-spiega').innerHTML = T.tavolo.dentro(tipo ? `${ab(st, k, tipo === 's' ? 'smargiasso' : 'prudente') ? 'In più' : 'Al posto di un dado'}: ${[...new Set(DADI[tipo])].map(v => faccia(v)).join('')}` : testo); }; });
      if (b) b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['tira', [...tieni], tipo]); };
      if (m) m.onclick = () => bot ? manda('nuvola') : mag ? scegliDado(st, st.dadi.map((_, i) => i).filter(i => !(tre && st.dadi[i].v === 'b')), 'Quale dado giri?', (i, v) => manda(['gira', i, v])) : neri.length < 2 ? manda(['nero', neri[0]]) : lista('Quale dado nero?', neri.map(i => [i, faccia(st.dadi[i].v)]), i => manda(['nero', +i]));
      dico();
    }];
};
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
// i tocchi che ci sono sempre: una persona (chi è), il diario, il mio ruolo
const attacca = (st, j) => (el, manda) => {
  alto(el); const x = s => el.querySelector(s), io = x('#io'), d = x('#storia'), mio = st.mio || {};
  el.querySelectorAll('.dp-gente button:not(.tiro)').forEach(b => { b.onclick = () => foglioDi(st, +b.dataset.q); });
  if (d) d.onclick = () => T.sheet(`<h3>Cos'è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(b => `<p>${b.map(T.detto).join('. ')}.</p>`).join('')}</div>`, 'Cos\'è successo');
  if (io) io.onclick = () => j === null ? chiSei(st, manda) : quando(st, j, mio.s) ? mioFoglio(st, j, mio.r, mio.s, mio.m, manda) : mioFoglio(st, j, mio.r, mio.s, mio.m, manda);
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(), guida = l => `<div class="dp-guida">${l.map(v => `<div>${faccia(v)}<p><b>${FACCE[v][1]}</b>${FACCE[v][2]}.</p></div>`).join('')}</div>`;
  return `<ol><li>Ognuno ha un <b>ruolo segreto</b>. Si sa solo chi è il Comandante.</li></ol><div class="pp-ruoli">${Object.values(RUOLI).map(([n, i, d]) => scheda(i, '', n, `${d}.`)).join('')}</div>
    <ol start="2"><li>Tiri <b>cinque dadi, fino a tre volte</b>. Tocca quelli da tenere: gli altri si ritirano.</li><li>Poi si usano tutti, nell'ordine qui sotto. Senza vite sei fuori.</li></ol>${guida(['v', 'b', '1', '2', 't', 'p'])}
    ${e.truccati ? `<h4>Dadi truccati</h4><p>Prima di tirare puoi cambiare un dado col <b>Fanfarone</b> (più forte, ma puoi farti male) o col <b>Fifone</b>. La <b>Regina</b> 👑🪼 vale due meduse: ma se ce l'hai e hai più meduse di tutti, a te non fanno niente.</p>${guida(['11', '22', 'pp', 'x', 'tt', 'w'])}` : ''}
    ${e.sfide ? `<h4>Sfide e rivincite</h4><p>Due dei cinque dadi sono <b>neri</b>. Chi perde <b>due vite in un turno</b> prende una carta Rivincita: i suoi simboli si aggiungono ai dadi del turno dopo. Un <b>livido</b> ti toglie un simbolo per un turno.</p>${guida(['d', 'c'])}` : ''}
    ${e.speciali ? `<h4>Ruoli con la sorpresa</h4><p>Si usano una volta sola. Ma così dici chi sei!</p><div class="pp-ruoli">${Object.values(SPECIALI).map(([r, n, i, d]) => scheda(i, RUOLI[r][0], n, `${d}.`)).join('')}</div>` : ''}
    ${e.fantasma ? '<h4>Il fantasma</h4><p>Il primo che esce resta come <b>fantasma</b>. Tira due dadi e ne lascia uno a chi vuole: al suo turno quel dado è già lì.</p>' : ''}
    <h4>Gli zombi</h4><p>Se lo accendi, per chi è fuori si girano carte dal <b>cimitero</b>. Quando le mani 🧟 sono più dei vivi, <b>tornano tutti</b>: da lì sono vivi contro zombi, e il Traditore è il loro capo.</p>
    <h4>In tre</h4><p>I ruoli sono scoperti: la Guardia dà la caccia al Traditore, il Traditore alla Canaglia, la Canaglia alla Guardia. Vinci se lo elimini tu.</p>`;
} });
g.prova = { bersagli, vivi, altri, curabile, chiCaccia, quando, quante, nido, libero, conta, sola, simboli, posti, vivo, zombi, DADI, SPECIALI, TUTTI };
T.scena.gioco(g);
}
