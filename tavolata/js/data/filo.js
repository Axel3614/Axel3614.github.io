// Quale filo taglio? (Keep Talking and Nobody Explodes): il manuale, la bomba e gli enigmi, senza schermate (quelle in games/filo.js).
// Il manuale nasce da un numero (seme): lo stesso numero fa lo stesso manuale su tutti i telefoni, e «Manuale nuovo ogni volta» cambia solo quello.
// Le tabelle, le parole e i simboli sono nostri; dell'originale c'è come funziona ogni enigma.
{
const caso = seme => {   // il dado col seme (mulberry32); senza seme è quello vero
  let a = seme >>> 0;
  const f = seme === undefined ? Math.random : () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const n = k => Math.floor(f() * k), mischia = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = n(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return { n, da: l => l[n(l.length)], mischia, si: p => f() < p };
};
const COLORI = ['rosso', 'blu', 'giallo', 'nero', 'bianco'], TANTI = { rosso: 'rossi', blu: 'blu', giallo: 'gialli', nero: 'neri', bianco: 'bianchi' };
const ORD = ['primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto'];
const SPIE = ['BUM', 'TIC', 'TAC', 'OPS', 'SOS', 'ZAC', 'PUF', 'AHI', 'BIP'], PRESE = ['cuffie', 'corrente', 'telefono', 'USB'];
const TASTO = { c: ['rosso', 'blu', 'giallo', 'bianco'], p: ['PREMI', 'TIENI', 'FERMO', 'BOTTO'] };
const SIMBOLI = ['luna', 'banana', 'sole', 'ingranaggio', 'lampadina', 'pera', 'fungo', 'ombrello', 'gatto', 'gufo', 'campana', 'fantasma', 'cuore', 'mela', 'pesce', 'razzo', 'chiave', 'lente', 'forchetta', 'tridente', 'ancora', 'occhio', 'uovo', 'nota', 'ciliegie', 'saetta', 'clessidra', 'papillon'];
const LAMPADE = ['rosso', 'blu', 'giallo', 'verde'];
// parole che dette a voce si confondono: è tutto lì
const GRUPPI = [['SÌ', 'SI', 'LÌ', 'LI', 'NO', 'NIENTE', 'COSA?', 'CHE COSA?', 'PRONTO', 'PRONTI?', 'ASPETTA', 'PREMI', 'QUELLO', 'FATTO'], ['HA', 'A', 'AH', 'HO', 'O', 'OH', 'L\'HA', 'LA', 'LÀ', 'ANNO', 'HANNO', 'C\'È', 'CE', 'CHE']];
const SCHERMO = [...GRUPPI[0].slice(0, 12), ...GRUPPI[1], 'VUOTO', ''];
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', Z: '--..' };
const BIP = ['BOTTO', 'BOTTE', 'BALLO', 'BOLLE', 'FUOCO', 'FUMO', 'FILO', 'MIELE', 'MICIO', 'NONNO', 'NEVE', 'PIZZA', 'PAZZO', 'TORTA', 'TOPO', 'TRENO'];
const CANALI = Array.from({ length: 16 }, (_, i) => (88.1 + i * 1.3).toFixed(1).replace('.', ','));
const PAROLE = 'CASSA PASTA POSTA PORTA PORTO PUNTO PONTE FONTE MONTE MENTE GENTE DENTE VENTO CENTO TENDA BANDA BANCA BARCA BOCCA NOTTE LOTTA GATTO PATTO FATTO LETTO TETTO PETTO PEZZO POZZO PALLA PELLE FOLLA COLLA COLLO POLLO BOLLO GALLO MOLLA VILLA CUOCO GIOCO VUOTO RUOTA NUOTO PIANO FRENO LIBRO LADRO PADRE MADRE CARTA CORTO FESTA TESTA COSTA CESTO'.split(' ');
const DOMANDE = [['Faccio uscire il gas?', 1], ['Faccio scoppiare tutto?', 0], ['Tengo dentro il gas?', 0], ['Lascio andare via il gas?', 1], ['Apro la valvola?', 1], ['Chiudo la valvola?', 0]];
const VERSI = ['su', 'destra', 'giu', 'sinistra'];
const N6 = 6, PASSI = { n: [0, -1, 1, 4], e: [1, 0, 2, 8], s: [0, 1, 4, 1], o: [-1, 0, 8, 2] };   // dx, dy, bit aperto di qui, bit aperto di là

// ---- il manuale
const labirinto = r => {
  const m = Array(36).fill(0), visti = new Set([r.n(36)]), pila = [...visti];
  while (pila.length) {
    const c = pila[pila.length - 1], x = c % N6, y = Math.floor(c / N6);
    const l = Object.values(PASSI).map(([dx, dy, a, b]) => [x + dx, y + dy, a, b]).filter(([X, Y]) => X >= 0 && Y >= 0 && X < N6 && Y < N6 && !visti.has(Y * N6 + X));
    if (!l.length) { pila.pop(); continue; }
    const [X, Y, a, b] = r.da(l), k = Y * N6 + X; m[c] |= a; m[k] |= b; visti.add(k); pila.push(k);
  }
  return m;
};
const strada = (m, da, a) => {   // la via più corta: le frecce da toccare
  const da_ = { [da]: '' }, coda = [da];
  while (coda.length) { const c = coda.shift(); if (c === a) return da_[c]; for (const [v, [dx, dy, bit]] of Object.entries(PASSI)) { const k = c + dx + dy * N6; if (m[c] & bit && da_[k] === undefined) { da_[k] = da_[c] + v; coda.push(k); } } }
};
const manuale = seme => {
  const r = caso(seme), M = { seme };
  M.fili = Object.fromEntries([3, 4, 5, 6].map(n => {
    const l = r.mischia(['nessuno', 'uno', 'piu', 'ultimo', 'primo']).slice(0, n === 3 ? 3 : 4).map((t, i) => { const c = r.da(COLORI); return { t, c, ...(i === 1 && { s: 1 + r.n(2) }), a: t !== 'nessuno' && r.si(.4) ? { u: c } : 1 + r.n(n) }; });
    return [n, [...l, { a: 1 + r.n(n) }]];
  }));
  const fa = r.mischia([1, 1, 1, 0, 0, 0]);
  M.bottone = { l: [...r.mischia(['cp', 'bp', 'cl', 'bl']), ...r.mischia(['c', 'p'])].map((t, i) => ({ ...(t.includes('c') && { c: r.da(TASTO.c) }), ...(t.includes('p') && { p: r.da(TASTO.p) }), ...(t.includes('b') && { b: 2 + r.n(2) }), ...(t.includes('l') && { l: r.da(SPIE) }), tieni: fa[i] })).concat({ tieni: 1 }), striscia: {} };
  r.mischia([1, 2, 3, 4, 5]).slice(0, 4).forEach((n, i) => { M.bottone.striscia[TASTO.c[i]] = n; });
  do M.simboli = Array.from({ length: 6 }, () => r.mischia(SIMBOLI).slice(0, 7)); while (M.simboli.some((a, i) => M.simboli.some((b, k) => k > i && a.filter(x => b.includes(x)).length > 3)));
  M.colori = [0, 1].map(() => [0, 1, 2].map(() => { let p; do p = r.mischia([0, 1, 2, 3]); while (p.every((x, i) => x === i)); return p; }));
  M.parole = { schermo: SCHERMO.map(() => r.n(6)), liste: Object.fromEntries(GRUPPI.flatMap(G => G.map(p => { const l = r.mischia(G.filter(x => x !== p)); l.splice(4 + r.n(4), 99, p); return [p, l]; }))) };
  M.memoria = Array.from({ length: 5 }, (_, f) => [1, 2, 3, 4].map(() => { const k = f ? r.n(4) : r.n(2); return k === 0 ? { pos: 1 + r.n(4) } : k === 1 ? { num: 1 + r.n(4) } : { [k === 2 ? 'stessa' : 'stesso']: 1 + r.n(f) }; }));
  M.morse = r.mischia(CANALI.map((_, i) => i));
  M.stelle = { t: r.mischia([...'TTTTNNNNSSSPPPBB']), presa: r.da(PRESE) };
  M.sequenza = Object.fromEntries(['rosso', 'blu', 'nero'].map(c => [c, Array.from({ length: 9 }, () => r.da(['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']))]));
  const segni = r.mischia(Array.from({ length: 36 }, (_, i) => i));
  M.labirinto = Array.from({ length: 9 }, (_, i) => ({ s: [segni[2 * i], segni[2 * i + 1]], m: labirinto(r) }));
  M.parola = r.mischia(PAROLE).slice(0, 35).sort();
  const led = []; while (led.length < 8) { const p = Array.from({ length: 12 }, () => +r.si(.5)).join(''); if (led.every(q => [...q].filter((x, i) => x !== p[i]).length > 3)) led.push(p); }
  M.manopola = led.map((l, i) => [l, i % 4]);
  return M;
};

// ---- la bomba
const vocale = serie => /[AEIOU]/.test(serie), ultima = serie => +serie[serie.length - 1];
const lato = r => {
  const L = 'ABCDEFGHILMNPQRSTUVZ', a = [...L + 'AEIU', ...'0123456789'];
  return { serie: r.da(a) + r.da(a) + r.n(10) + ' ' + r.da([...L]) + r.da([...L]) + r.n(10), pile: r.da([0, 1, 2, 2, 3, 4]), spie: r.mischia(SPIE).slice(0, r.n(5)).map(s => [s, +r.si(.6)]), prese: PRESE.filter(() => r.si(.4)) };
};
const quante = (l, c) => l.filter(x => x === c).length;
const PROVA_FILI = { nessuno: (l, c) => !l.includes(c), uno: (l, c) => quante(l, c) === 1, piu: (l, c) => quante(l, c) > 1, ultimo: (l, c) => l[l.length - 1] === c, primo: (l, c) => l[0] === c };
const filoGiusto = (M, l, side) => { const x = M.fili[l.length].find(q => !q.t || PROVA_FILI[q.t](l, q.c) && (!q.s || ultima(side.serie) % 2 === (q.s === 1 ? 1 : 0))); return x.a.u ? l.lastIndexOf(x.a.u) : x.a - 1; };
const siTiene = (M, d, side) => !!M.bottone.l.find(q => (!q.c || q.c === d.c) && (!q.p || q.p === d.p) && (!q.b || side.pile >= q.b) && (!q.l || side.spie.some(([s, su]) => su && s === q.l))).tieni;
const siTaglia = (M, w, side) => { const t = M.stelle.t[(w.b ? 3 : w.a ? w.a === 'rosso' ? 1 : 2 : 0) * 4 + (w.stella ? 1 : 0) + (w.luce ? 2 : 0)]; return t === 'T' || t === 'S' && ultima(side.serie) % 2 === 0 || t === 'P' && side.prese.includes(M.stelle.presa) || t === 'B' && side.pile >= 2; };
const daSequenza = (M, d) => { const n = { rosso: 0, blu: 0, nero: 0 }; return d.p.map(l => l.map(w => M.sequenza[w.c][n[w.c]++].includes(w.l))); };
const premiMemoria = (M, d, q) => { const f = q.p.length, x = M.memoria[f][d.g[q.g % d.g.length][f].d - 1], b = d.g[q.g % d.g.length][f].b; return x.pos ? x.pos - 1 : x.num ? b.indexOf(x.num) : x.stessa ? q.p[x.stessa - 1][0] : b.indexOf(q.p[x.stesso - 1][1]); };
const tastoParole = (M, f) => { const letto = f.b[M.parole.schermo[SCHERMO.indexOf(f.d)]]; return f.b.indexOf(M.parole.liste[letto].find(x => f.b.includes(x))); };

// ogni enigma: crea (com'è fatto), q (a che punto è), tocco → 'ok' risolto, 'no' errore, 1 qualcosa è cambiato. k: { M, lato, err, ora }
const E = {
  fili: {
    nome: 'I fili', crea: r => { const c = r.mischia(COLORI).slice(0, 3 + r.n(3)); return { l: Array.from({ length: 3 + r.n(4) }, () => r.da(c)) }; }, q: () => ({ t: [] }),
    tocco: (d, q, x, k) => { if (!(d.l[x]) || q.t.includes(+x)) return; q.t.push(+x); return +x === filoGiusto(k.M, d.l, k.lato) ? 'ok' : 'no'; }
  },
  bottone: {
    nome: 'Il bottone', crea: r => ({ c: r.da(TASTO.c), p: r.da(TASTO.p), s: r.da(TASTO.c) }), q: () => ({}),
    tocco: (d, q, x, k) => { const t = siTiene(k.M, d, k.lato); return x === 'tocca' ? t ? 'no' : 'ok' : x === 'molla' ? t && k.ora.includes(k.M.bottone.striscia[d.s]) ? 'ok' : 'no' : undefined; }
  },
  simboli: {
    nome: 'I simboli', crea: (r, M) => ({ g: r.mischia(r.da(M.simboli)).slice(0, 4) }), q: () => ({ p: [] }),
    tocco: (d, q, x, k) => {
      if (!d.g[x] || q.p.includes(+x)) return;
      const giusti = k.M.simboli.find(c => d.g.every(s => c.includes(s))).filter(s => d.g.includes(s));
      if (d.g[x] !== giusti[q.p.length]) return 'no'; q.p.push(+x); return q.p.length === 4 ? 'ok' : 1;
    }
  },
  colori: {
    nome: 'Copia i colori', crea: r => ({ s: Array.from({ length: 3 + r.n(3) }, () => r.n(4)) }), q: () => ({ n: 1, i: 0 }),
    tocco: (d, q, x, k) => {
      if (!/^[0-3]$/.test(x)) return;
      if (+x !== k.M.colori[+vocale(k.lato.serie)][Math.min(k.err, 2)][d.s[q.i]]) { q.i = 0; return 'no'; }
      if (++q.i < q.n) return 1; q.i = 0; return ++q.n > d.s.length ? 'ok' : 1;
    }
  },
  parole: {
    nome: 'Che c\'è scritto?', crea: r => ({ f: Array.from({ length: 3 }, () => ({ d: r.da(SCHERMO), b: r.mischia(r.da(GRUPPI)).slice(0, 6) })) }), q: () => ({ f: 0 }),
    tocco: (d, q, x, k) => { if (!/^[0-5]$/.test(x)) return; if (+x !== tastoParole(k.M, d.f[q.f])) return 'no'; return ++q.f > 2 ? 'ok' : 1; }
  },
  memoria: {
    nome: 'La memoria', crea: r => ({ g: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => ({ d: 1 + r.n(4), b: r.mischia([1, 2, 3, 4]) }))) }), q: () => ({ p: [], g: 0 }),
    tocco: (d, q, x, k) => { if (!/^[0-3]$/.test(x)) return; if (+x !== premiMemoria(k.M, d, q)) { q.p = []; q.g++; return 'no'; } q.p.push([+x, d.g[q.g % 4][q.p.length].b[x]]); return q.p.length === 5 ? 'ok' : 1; }
  },
  morse: {
    nome: 'Il lampeggio', crea: r => ({ w: r.n(BIP.length), c: r.n(16) }), q: d => ({ c: d.c }),
    tocco: (d, q, x, k) => { if (x === 'via') return q.c === k.M.morse[d.w] ? 'ok' : 'no'; const c = q.c + (x === 'piu' ? 1 : x === 'meno' ? -1 : 0); if (c === q.c || c < 0 || c > 15) return; q.c = c; return 1; }
  },
  stelle: {
    nome: 'Fili con le stelle', crea: (r, M, side) => { let l; do l = Array.from({ length: 4 + r.n(3) }, () => { const a = r.da(['', '', 'rosso', 'blu', 'due']); return { a: a === 'due' ? 'rosso' : a, b: a === 'due' ? 'blu' : '', stella: +r.si(.5), luce: +r.si(.5) }; }); while (!l.some(w => siTaglia(M, w, side))); return { l }; }, q: () => ({ t: [] }),
    tocco: (d, q, x, k) => { if (!d.l[x] || q.t.includes(+x)) return; q.t.push(+x); return !siTaglia(k.M, d.l[x], k.lato) ? 'no' : d.l.every((w, i) => q.t.includes(i) || !siTaglia(k.M, w, k.lato)) ? 'ok' : 1; }
  },
  sequenza: {
    nome: 'Fili in fila', crea: r => { let c; do c = Array.from({ length: 12 }, () => r.da(['rosso', 'blu', 'nero'])); while (['rosso', 'blu', 'nero'].some(x => quante(c, x) > 9)); return { p: [0, 1, 2, 3].map(p => [0, 1, 2].map(i => ({ c: c[p * 3 + i], l: r.da(['A', 'B', 'C']) }))) }; }, q: () => ({ v: 0, t: [] }),
    tocco: (d, q, x, k) => {
      const da = daSequenza(k.M, d);
      if (x === 'su') { if (!q.v) return; q.v--; return 1; }
      if (x === 'giu') { if (da[q.v].some((t, i) => t && !q.t.includes(q.v * 3 + i))) return 'no'; if (q.v === 3) return 'ok'; q.v++; return 1; }
      const i = q.v * 3 + +x; if (!/^[0-2]$/.test(x) || q.t.includes(i)) return; q.t.push(i); return da[q.v][x] ? 1 : 'no';
    }
  },
  labirinto: {
    nome: 'Il labirinto', crea: (r, M) => { const m = r.n(9), L = M.labirinto[m].m; let da, a; do { da = r.n(36); a = r.n(36); } while (da === a || strada(L, da, a).length < 5 || strada(L, da, a).length > 14); return { m, da, a }; }, q: d => ({ c: d.da }),
    tocco: (d, q, x, k) => { const p = PASSI[x]; if (!p) return; const X = q.c % 6 + p[0], Y = Math.floor(q.c / 6) + p[1]; if (X < 0 || Y < 0 || X > 5 || Y > 5) return; if (!(k.M.labirinto[d.m].m[q.c] & p[2])) return 'no'; q.c = Y * 6 + X; return q.c === d.a ? 'ok' : 1; }
  },
  parola: {
    nome: 'La parola d\'ordine', crea: (r, M) => {
      const w = r.da(M.parola); let c;
      do c = [...w].map(l => r.mischia([l, ...r.mischia([...'ABCDEFGILMNOPRSTUVZ'].filter(x => x !== l)).slice(0, 5)])); while (M.parola.filter(p => [...p].every((l, i) => c[i].includes(l))).length > 1);
      return { w, c };
    }, q: d => ({ i: d.c.map(() => 0) }),
    tocco: (d, q, x) => { if (x === 'via') return q.i.map((k, i) => d.c[i][k]).join('') === d.w ? 'ok' : 'no'; const [, v, i] = /^([+-])([0-4])$/.exec(x) || []; if (!v) return; q.i[i] = (q.i[i] + (v === '+' ? 1 : 5)) % 6; return 1; }
  },
  // le seccature: non si risolvono mai, ogni tanto si svegliano. a: i millesimi che restano; p: quelli prima di svegliarsi
  gas: {
    nome: 'Il gas', secca: 40e3, crea: r => ({ s: r.mischia(DOMANDE.map((_, i) => i)) }), q: () => ({ n: 0 }),
    tocco: (d, q, x) => { if (!q.a || !/^(si|no)$/.test(x)) return; const giusto = (x === 'si') === !!DOMANDE[d.s[q.n % 6]][1]; q.n++; E.dorme(q); return giusto ? 1 : 'no'; }, scade: () => 'no'
  },
  leva: {   // si carica da sola; tenendola giù si scarica
    nome: 'La leva', secca: 45e3, crea: () => ({}), q: () => ({}), tocco: (d, q, x) => { if (x !== 'giu' && x !== 'su') return; q.giu = x === 'giu'; return 1; }, scade: () => 'no', gira: (q, ms) => { if (q.giu) { q.a += ms * 7; if (q.a >= 45e3) { q.giu = false; E.dorme(q); } } }
  },
  manopola: {
    nome: 'La manopola', secca: 40e3, crea: r => ({ r: r.n(4), s: r.mischia([0, 1, 2, 3, 4, 5, 6, 7]) }), q: () => ({ v: 0, n: 0 }),
    tocco: (d, q, x) => { if (x !== 'gira') return; q.v = (q.v + 1) % 4; return 1; }, scade: (d, q, k) => { const giusto = (k.M.manopola[d.s[q.n % 8]][1] + d.r) % 4 === q.v; q.n++; return giusto ? 1 : 'no'; }
  }
};
Object.defineProperty(E, 'dorme', { value: q => { q.a = 0; q.p = 15e3 + Math.random() * 20e3; } });   // torna a dormire, per un po'
// passa il tempo per una seccatura: 'sveglia', 'no' (non ci si è arrivati), o niente
const passa = (t, d, q, ms, k) => {
  const e = E[t];
  if (!q.a) { q.p = (q.p ?? 20e3 + Math.random() * 20e3) - ms; if (q.p > 0) return; q.a = e.secca; return 'sveglia'; }
  q.a -= ms; if (e.gira && q.a > 0) { e.gira(q, ms); if (!q.a) return; }   // scaricata tutta
  if (q.a > 0) return;
  const c = e.scade(d, q, k); q.giu = false; E.dorme(q); return c === 'no' ? 'no' : 1;
};
// tipi: gli enigmi accesi; n: quanti da risolvere (le seccature sono in più, una per tipo, e in tutto stanno in dodici caselle)
const bomba = (M, tipi, n, r = caso()) => {
  const side = lato(r), noie = tipi.filter(t => E[t].secca), veri = tipi.filter(t => !E[t].secca), l = [];
  n = Math.min(n, 12 - noie.length);
  while (l.length < n) l.push(...r.mischia(veri).slice(0, n - l.length));
  return { lato: side, l: r.mischia([...l, ...noie]).map(t => ({ t, d: E[t].crea(r, M, side) })) };
};
T.filo = { caso, manuale, bomba, passa, E, COLORI, TANTI, ORD, SPIE, PRESE, TASTO, SIMBOLI, LAMPADE, SCHERMO, GRUPPI, MORSE, BIP, CANALI, PAROLE, DOMANDE, VERSI, PASSI, strada };
}
