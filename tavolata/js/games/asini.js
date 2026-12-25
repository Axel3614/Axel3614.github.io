{
// Asini volanti (0.64.0), a scena: gli asini riempiono la stalla. Vince chi ne ha sette (in 6, 7 o 8: sei). La meccanica è di Unstable Unicorns,
// l'edizione coi diamanti (docs/espansioni.md, punto 6): le carte in data/asini.js, 114 come nella trasloco, più 13 asinelli e 4 asini d'oro.
// Come in eroi.js, le cose da fare sono una fila di passi [nome, chi, carta, …] in st.segreto.coda: OP li fa uno alla volta. Se un passo ha bisogno
// di qualcuno si ferma: 'ihoh' (qualcuno ferma la carta?), 'scelta' (st.ora: chi sceglie, tra cosa; la risposta va a R).
// Il turno (st.passo): 'inizio' (le carte che si usano all'inizio) → 'pesca' → 'dado' (gli asini d'oro) → 'gioca' → 'fine' (non più di sette carte).
const D = T.data.asini, { turno, spiega, dentro } = T.tavolo;
const COLORI = { piccolo: 'pink', somaro: 'orange', speciale: 'sky', oro: 'lemon', mossa: 'lilac', comodo: 'mint', guaio: 'coral', ihoh: 'red' }, CARTE = {};
D.PICCOLI.forEach((n, i) => { CARTE['pic' + (i + 1)] = { t: 'asino', p: 'piccolo', n, i: '', q: 1, d: 'È un <b>asinello</b>: vale come gli altri. Se va via, torna nel recinto.', f: [], c: COLORI.piccolo }; });
[['SOMARI', 'asino', 'somaro'], ['SPECIALI', 'asino', 'speciale'], ['ORO', 'asino', 'oro'], ['MOSSE', 'mossa'], ['IHOH', 'ihoh'], ['COMODI', 'comodo'], ['GUAI', 'guaio']].forEach(([v, t, p]) => Object.entries(D[v]).forEach(([k, [n, i, q, d, f = [], x = {}]]) => { CARTE[k] = { t, p, n, i, q, d: d || 'È un <b>somaro</b>: non fa niente, ma occupa un posto.', f, ...x, c: COLORI[p || t] }; }));
const cod = id => String(id).split('.')[0], carta = id => CARTE[cod(id)], copie = f => Object.entries(CARTE).filter(([, c]) => f(c)).flatMap(([k, c]) => c.q === 1 ? [k] : Array.from({ length: c.q }, (_, i) => `${k}.${i + 1}`));
const PICCOLI = copie(c => c.p === 'piccolo'), ORO = copie(c => c.p === 'oro'), MAZZO = copie(c => !['piccolo', 'oro'].includes(c.p));
const posti = st => st.nomi.map((_, k) => k), via = (st, k) => (st.via || []).includes(k), altri = (st, k) => posti(st).filter(j => j !== k && !via(st, j));
const lui = (st, k) => `*${st.nomi[k]}*`, nome = id => `*${carta(id).n}*`, dice = (st, t) => { if (st.log[0] !== t) st.log = [t, ...st.log].slice(0, 5); };
const eAsino = id => carta(id).t === 'asino', asini = (st, k) => st.stalle[k].filter(eAsino), cose = (st, k) => st.stalle[k].filter(id => !eAsino(id)), dove = (st, id) => st.stalle.findIndex(l => l.includes(id));
const ha = (st, k, c) => st.stalle[k].some(id => cod(id) === c), dorme = (st, k) => ha(st, k, 'letargo'), vivo = (st, k, c) => ha(st, k, c) && !dorme(st, k), zebra = (st, k) => ha(st, k, 'zebra');
const conto = (st, k) => zebra(st, k) ? 0 : asini(st, k).length + (vivo(st, k, 'asinone') ? 1 : 0), serve = st => st.nomi.length > 5 ? 6 : 7, MANO = 7;
const oro = id => carta(id).p === 'oro', entrabile = (st, k, id) => carta(id).p !== 'somaro' || !altri(st, k).some(j => vivo(st, j, 'regina'));   // la regina asina: i somari solo da lei
// cosa si può toccare: miei = a cosa rinuncio; cacciabili = gli asini degli altri; rompibili = una carta qualsiasi degli altri; prendibili = gli asini che posso rubare
const miei = (st, k) => st.stalle[k].filter(id => !oro(id)), mieiAsini = (st, k) => zebra(st, k) ? [] : asini(st, k).filter(id => !oro(id));
const fermo = (st, j, id, mossa) => eAsino(id) && (oro(id) || ha(st, j, 'coperta') || mossa && cod(id) === 'strega' && !dorme(st, j));
const cacciabili = (st, k, mossa) => altri(st, k).flatMap(j => zebra(st, j) ? [] : asini(st, j).filter(id => !fermo(st, j, id, mossa))), rompibili = (st, k, mossa) => altri(st, k).flatMap(j => st.stalle[j].filter(id => !fermo(st, j, id, mossa)));
const prendibili = (st, k, da) => (da === undefined ? altri(st, k) : [da]).flatMap(j => zebra(st, j) ? [] : asini(st, j).filter(id => entrabile(st, k, id)));
const spaccabili = (st, k) => [...altri(st, k).flatMap(j => cose(st, j).filter(id => carta(id).t === 'comodo')), ...cose(st, k).filter(id => carta(id).t === 'guaio')];
const unici = l => [...new Map(l.map(id => [cod(id), id])).values()], scartati = (st, t) => unici(st.scarti.filter(id => t === '*' || carta(id).t === t));

const g = {
  id: 'asini', min: 2, max: 8, name: 'Asini volanti', color: 'orange', meta: 'Da 2 a 8 · carte: riempi la stalla di asini e rovina quella degli altri',
  icon: T.icon('<path d="M33 44Q14 30 20 4q18 4 24 32zM67 44Q86 30 80 4 62 8 56 36z"/><path d="M30 40q20-12 40 0 6 20-3 34 2 20-17 20T33 74q-9-14-3-34z"/><circle cx="39" cy="54" r="5" fill="var(--c)"/><circle cx="61" cy="54" r="5" fill="var(--c)"/><circle cx="44" cy="81" r="3.5" fill="var(--c)"/><circle cx="56" cy="81" r="3.5" fill="var(--c)"/>'),
  get rules() {
    const V = T.scena.vista(), d = !(V && V.g === g ? V.st.cfg : ESP.leggi()).semplice, es = [['pic1', 'Asinello', 'Ne avete <b>uno a testa</b> all\'inizio.'], ['goloso', 'Somaro', 'Non fa niente, ma <b>occupa un posto</b>.'], ['ficcanaso', 'Asino speciale', 'Fa qualcosa <b>quando arriva</b>, o finché resta.'], ['fuori', 'Mossa', 'Succede subito, poi si butta.'], ['carote', 'Comodità', 'Resta nella <b>tua</b> stalla e ti aiuta.'], ['ortiche', 'Guaio', 'Si mette nella stalla <b>di un altro</b>.'], ['ihoh', 'Ih‑oh!', carta('ihoh').d]];
    return `<ol><li>Vince chi ha <b>sette asini</b> nella stalla. In 6, 7 o 8 ne bastano <b>sei</b>.</li>
      <li>Nel tuo turno <b>peschi una carta</b>, poi ne <b>giochi una</b> o ne peschi un'altra.</li>
      <li>Mentre uno gioca, gli altri possono dire <b>Ih‑oh!</b> e fermargli la carta. Anche un Ih‑oh! si può fermare.</li>
      <li>A fine turno, in mano al massimo <b>sette carte</b>.</li></ol>
      ${d ? `<h3>Gli asini d'oro</h3><p>Sono quattro e stanno <b>sul podio</b>. Dopo aver pescato si tira il dado:</p>${DADO.map((x, i) => `<p><b>${i + 1}</b> · ${x}</p>`).join('')}<p>Nessuno può cacciarli: si possono solo <b>rubare</b>.</p>` : ''}
      <h3>Le carte</h3><div class="tv-guida">${es.map(([c, n, t]) => `<div>${faccia(c)}<p><b>${n}</b>${t}</p></div>`).join('')}</div>`;
  },
  cosa: 'giocano e dicono Ih‑oh! dal loro'
};
const DADO = ['uno dal podio entra <b>nella tua stalla</b>', 'ne <b>rubi uno</b> a un altro. Se non ce l\'ha nessuno, dal podio', 'uno di un altro <b>torna sul podio</b>', 'uno dei tuoi <b>torna sul podio</b>'];
const ESP = T.scena.espansioni(g, [['semplice', 'Senza asini d\'oro', 'niente dado e niente podio']], { pronti: [['🥇', 'Con gli asini d\'oro', 'ogni turno il dado ne muove uno', []], ['🥕', 'Senza asini d\'oro', 'niente dado e niente podio', ['semplice']]] });
g.righe = () => ESP.riga();
g.leggi = () => ({ tel: T.on('tel'), ...ESP.leggi() });

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, p = prima ? (prima.primoDi + 1) % n : T.rnd(n), recinto = T.shuffle([...PICCOLI]);
  const st = { nomi, cfg, primoDi: p, fase: 'turno', tocca: p, turno: p, passo: 'inizio', giri: 0, pa: 1, stalle: nomi.map(() => [recinto.pop()]), recinto, podio: cfg.semplice ? [] : [...ORO], dado: null, presi: {}, pronte: [], spiate: {}, ancora: false, vinte: prima ? prima.vinte : nomi.map(() => 0),
    scarti: [], log: [], ha: null, chiede: null, ora: null, gioco: null, x: null, segreto: { mazzo: T.shuffle([...MAZZO]), mani: nomi.map(() => []), nuove: nomi.map(() => []), coda: [], passati: [] } };
  nomi.forEach((_, k) => pesca(st, k, 5)); comincia(st, p); avanti(st);
  return st;
};
g.aggiungi = (st, x) => { const S = st.segreto, k = st.nomi.push(x) - 1; st.stalle.push(st.recinto.splice(0, 1)); st.vinte.push(0); S.mani.push([]); S.nuove.push([]);
  // le carte del mazzo tra cui uno sta scegliendo non finiscono in mano a chi arriva
  const l = S.mazzo.filter(id => (S.l || []).includes(id)); S.mazzo = S.mazzo.filter(id => !l.includes(id)); pesca(st, k, 5); S.mazzo.push(...l); conta(st); };
g.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto, o = st.ora; return { m: S.mani[k] || [], nuove: S.nuove[k] || [], passo: S.passati.includes(k), l: o && o.chi.includes(k) && S.l || null, fine: S.fine && st.fase === 'ihoh' && possono(st).includes(k) ? S.fine : 0 }; };
g.mancano = st => st.fase === 'scelta' ? st.ora.chi.filter(k => !st.ora.fatti.includes(k)) : [];
g.gara = (st, j, x) => st.fase === 'ihoh' && [x, x && x[0]].includes('ihoh') ? altri(st, j).filter(k => k !== ultimo(st)) : [];
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.spiate = Object.fromEntries(posti(st).filter(k => ha(st, k, 'telecamera')).map(k => [k, [...S.mani[k]]])); return st; };
const poi = (st, ...l) => st.segreto.coda.unshift(...l);

const pesca = (st, k, n = 1) => {
  const S = st.segreto; let q = 0;
  for (; q < n; q++) { if (!S.mazzo.length) S.mazzo = T.shuffle(st.scarti.splice(0)); const id = S.mazzo.pop(); if (!id) break; S.mani[k].push(id); S.nuove[k].push(id); }
  return q;
};
const togli = (st, k, id) => { const m = st.segreto.mani[k], i = m.indexOf(id); if (i < 0) return false; m.splice(i, 1); return true; };
const inMano = (st, k, id) => { st.segreto.mani[k].push(id); st.segreto.nuove[k].push(id); }, scarta = (st, k, l) => l.forEach(id => { if (togli(st, k, id)) st.scarti.push(id); });
const mescola = st => { const S = st.segreto; S.mazzo = T.shuffle([...S.mazzo, ...st.scarti.splice(0)]); };
// una carta esce da una stalla; un asino preso dal rubacuori torna a casa quando il rubacuori se ne va
const esce = (st, j, id) => {
  st.stalle[j] = st.stalle[j].filter(x => x !== id); if (!eAsino(id)) return;
  if (ha(st, j, 'ortiche')) poi(st, ['scarta', j, null, 1]);
  const p = st.presi[id]; if (p) { delete st.presi[id]; if (st.stalle[j].includes(p[0]) && !via(st, p[1])) poi(st, ['torna', j, null, ...p]); }
};
// una carta entra in una stalla: se è un asino speciale (o d'oro) e non c'è il pisolino, fa quello che dice
const entra = (st, k, id) => {
  st.stalle[k].push(id); if (!eAsino(id)) return; const c = carta(id);
  if (ha(st, k, 'ortiche')) poi(st, ['scarta', k, null, 1]);
  if (!dorme(st, k)) poi(st, ...c.f.map(([q, ...a]) => [q, k, id, ...a]));
};
const sposta = (st, id, a) => { const da = dove(st, id); if (da < 0) return; esce(st, da, id); entra(st, a, id); return da; };

// ---- quando si può: una carta dalla mano, una carta usata all'inizio del turno, quello che viene dopo aver pagato
const POSSO = { prendiAsino: (st, k) => prendibili(st, k).length > 0, caccia: (st, k) => cacciabili(st, k).length > 0, toglie: (st, k, io) => rompibili(st, k, carta(io).t === 'mossa').length > 0, pesca: () => true };
const puo = (st, k, id) => {
  const c = carta(id), q = f => altri(st, k).some(f);
  if (c.t === 'asino') return entrabile(st, k, id);
  if (c.t === 'comodo') return !ha(st, k, 'tetto');
  if (c.t !== 'mossa') return c.t === 'guaio';
  return { calcio: () => q(j => miei(st, j).length), sbircia: () => q(j => st.quante[j]), folata: () => posti(st).some(j => miei(st, j).length), bacio: () => st.scarti.some(x => eAsino(x) && entrabile(st, k, x)), trasloco: () => posti(st).some(j => cose(st, j).length), martello: () => spaccabili(st, k).length > 0,
    due: () => miei(st, k).length > 0 && rompibili(st, k, true).length > 0, fuori: () => cacciabili(st, k, true).length > 0, scambio: () => scambiabili(st, k).length > 0 }[cod(id)]?.() ?? true;
};
const scambiabili = (st, k) => zebra(st, k) ? [] : altri(st, k).filter(j => prendibili(st, k, j).length && asini(st, k).some(id => entrabile(st, j, id)));
const usabile = (st, k, id, mano = st.segreto.mani[k].length) => {
  const c = carta(id); if (!st.stalle[k].includes(id)) return false; if (cod(id) === 'bullo') return !dorme(st, k) && cacciabili(st, k).length > 0;
  if (!c.u) return false; const [[q, n, dopo]] = c.f; return (q === 'paga' ? mano >= n : miei(st, k).length > 0) && POSSO[dopo[0]](st, k, id);
};
const pronte = (st, k = st.turno, mano) => st.pronte.filter(id => usabile(st, k, id, mano));

// ---- scegliere. o: t (cosa: chi, roba (carte nelle stalle), asini (i propri), mano, carte, coperte, sino), chi (i posti), min, max, testo, verbo, r (la risposta va a R[r]), a, l; esatto: o niente o tutte; uno: una per stalla
const lista = (st, k, o = st.ora) => ({ mano: () => st.segreto.mani[k], asini: () => mieiAsini(st, k), coperte: () => st.segreto.l, sino: () => ['si', 'no'] }[o.t] || (() => o.l))();
const chiedi = (st, o, coperte) => {
  const S = st.segreto; S.l = coperte || null; S.risp = {}; o = { min: 1, max: 1, a: [], ...o, fatti: [] };
  // chi non ha niente da scegliere ha già risposto; chi è uscito dalla stanza prende le prime
  o.chi.forEach(k => { const l = lista(st, k, o); if (!l.length || !o.sempre && l.length <= o.min || via(st, k)) { S.risp[k] = l.slice(0, o.min); o.fatti.push(k); } });
  st.ora = o; return aspetta(st);
};
const aspetta = st => {
  const m = g.mancano({ ...st, fase: 'scelta' });
  if (!m.length) { const o = st.ora, S = st.segreto, r = S.risp; st.ora = null; o.chi.forEach(k => { if (r[k].length || !o.min) R[o.r](st, k, r[k], o); }); S.l = null; return false; }
  st.fase = 'scelta'; st.tocca = st.cfg.tel && m.length > 1 ? undefined : m[0]; st.segreto.fine = null; return true;
};
const niente = (st, io, t) => dice(st, `${nome(io)}: ${t}`), quanteCarte = n => n > 1 ? `*${n}* carte` : '*una* carta';

// ---- i passi. Torna true se bisogna aspettare qualcuno. min 0: si può dire di no
const OP = {
  arriva: (st, k, id, su) => {
    const c = carta(id); st.suono = 'si';
    if (c.t === 'asino') { dice(st, `Nella stalla di ${lui(st, k)} entra ${nome(id)}`); return entra(st, k, id); }
    if (c.t !== 'mossa') { st.stalle[su].push(id); return dice(st, `${lui(st, k)} mette ${nome(id)}${su === k ? '' : ` a ${lui(st, su)}`}`); }
    st.scarti.push(id); dice(st, `${lui(st, k)} gioca ${nome(id)}`); poi(st, ...c.f.map(([q, ...a]) => [q, k, id, ...a]));
  },
  pesca: (st, k, io, n) => { const q = pesca(st, k, n); if (q) dice(st, `${lui(st, k)} pesca ${quanteCarte(q)}`); },
  scarta: (st, k, io, n) => { n = Math.min(n, st.segreto.mani[k].length); if (n) return chiedi(st, { t: 'mano', chi: [k], min: n, max: n, testo: n > 1 ? `Scarta ${n} carte` : 'Scarta una carta', verbo: 'Scarta', r: 'scarta' }); },
  tuttiScartano: st => chiedi(st, { t: 'mano', chi: posti(st).filter(j => !via(st, j) && st.segreto.mani[j].length), testo: 'Quale carta scarti?', verbo: 'Scarta', r: 'scarta' }),
  // si paga per avere quello che viene dopo: con le carte della mano (paga) o con una della stalla (rinuncia)
  paga: (st, k, io, n, dopo) => { if (st.segreto.mani[k].length < n || !POSSO[dopo[0]](st, k, io)) return; return chiedi(st, { t: 'mano', chi: [k], min: 0, max: n, esatto: 1, sempre: 1, d: io, testo: n > 1 ? `Scarti ${n} carte?` : 'Scarti una carta?', verbo: 'Scarta', r: 'paga', a: [io, dopo] }); },
  rinuncia: (st, k, io, min, dopo) => { if (!miei(st, k).length || !POSSO[dopo[0]](st, k, io)) return; return chiedi(st, { t: 'roba', chi: [k], l: miei(st, k), min, d: io, testo: 'Quale tua carta mandi via?', verbo: 'Manda via', r: 'rinuncia', a: [io, dopo] }); },
  toglie: (st, k, io, n) => { const l = rompibili(st, k, carta(io).t === 'mossa'); n = Math.min(n, l.length); if (!n) return niente(st, io, 'non c\'è più niente da mandare via'); return chiedi(st, { t: 'roba', chi: [k], l, min: n, max: n, testo: n > 1 ? 'Quali due carte mandi via?' : 'Quale carta mandi via?', verbo: 'Manda via', r: 'caccia' }); },
  caccia: (st, k, io, min) => { const l = cacciabili(st, k, !!io && carta(io).t === 'mossa'); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: 'Quale asino cacci?', verbo: 'Caccia', r: 'caccia' }); if (min) dice(st, 'Non c\'è nessun asino da cacciare'); },
  bullo: (st, k, io) => chiedi(st, { t: 'roba', chi: [k], l: cacciabili(st, k), min: 0, d: io, testo: 'Quale asino cacci?', verbo: 'Caccia', r: 'bullo', a: [io] }),
  // una carta lascia la stalla di j. come: 'c' l'ha mandata via un altro, 'v' ci ha rinunciato, 'm' torna in mano. gia: chi ha già detto di no
  togli: (st, j, id, come, gia = '') => {
    if (!st.stalle[j].includes(id)) return; const S = st.segreto, c = carta(id), q = cod(id), sveglio = c.t === 'asino' && !dorme(st, j);
    if (come !== 'm' && sveglio && q === 'cocciuto' && !gia.includes('7') && S.mani[j].length) return chiedi(st, { t: 'sino', chi: [j], d: id, testo: 'Scarti una carta e lui resta?', verbo: 'Scarta una carta', r: 'cocciuto', a: [id, come, gia + '7'] });
    if (come === 'c' && c.t === 'asino' && q !== 'guardiano' && !gia.includes('g') && vivo(st, j, 'guardiano')) return chiedi(st, { t: 'sino', chi: [j], d: id, testo: 'Mandi via il guardiano al posto suo?', verbo: 'Via il guardiano', r: 'guardiano', a: [id, come, gia + 'g'] });
    esce(st, j, id); const torna = come === 'm' || sveglio && c.r, di = `${nome(id)} ${c.t === 'asino' ? '' : 'di '}`;
    if (c.p === 'piccolo') st.recinto.push(id); else if (torna) inMano(st, j, id); else st.scarti.push(id);
    dice(st, c.p === 'piccolo' ? `${nome(id)} torna nel recinto` : torna ? `${nome(id)} torna in mano a ${lui(st, j)}` : c.t === 'asino' ? `${nome(id)} lascia la stalla di ${lui(st, j)}` : `${di}${lui(st, j)} si butta`);
    if (come !== 'm' && sveglio && q === 'vendetta') poi(st, ['caccia', j, id, 0]);
  },
  prendiAsino: (st, k, io, cuore) => { const l = prendibili(st, k); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale asino viene da te?', verbo: 'Prendi', r: 'prendi', a: [io, cuore] }); },
  prendiComodo: (st, k, io) => { const l = altri(st, k).flatMap(j => cose(st, j).filter(id => carta(id).t === 'comodo')); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, min: 0, d: io, testo: 'Quale comodità prendi?', verbo: 'Prendi', r: 'prendi', a: [io] }); },
  torna: (st, j, io, id, da) => { if (dove(st, id) !== j || via(st, da)) return; if (!entrabile(st, da, id)) return; sposta(st, id, da); dice(st, `${nome(id)} torna a casa da ${lui(st, da)}`); },
  daMano: (st, k, io) => { const l = altri(st, k).filter(j => st.segreto.mani[j].length); if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, sempre: 1, d: io, testo: 'Dalla mano di chi peschi?', r: 'daMano' }); },
  faiScartare: (st, k, io, n) => { const l = altri(st, k).filter(j => st.segreto.mani[j].length); if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, min: 0, sempre: 1, d: io, testo: n > 1 ? `Chi scarta ${n} carte?` : 'Chi scarta una carta?', r: 'faiScartare', a: [n] }); },
  spacca: (st, k, io, min) => { const l = spaccabili(st, k); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: 'Cosa mandi via?', verbo: 'Manda via', r: 'caccia' }); },
  cerca: (st, k, io, t) => { const S = st.segreto, l = unici(S.mazzo.filter(id => t === 'mulo' ? carta(id).s : carta(id).t === t)); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, d: io, testo: `Quale ${{ comodo: 'comodità', guaio: 'guaio', mulo: 'mulo' }[t]} prendi dal mazzo?`, verbo: 'Prendi', r: 'cerca', a: [io] }, l); niente(st, io, 'nel mazzo non c\'è più niente da cercare'); },
  nero: (st, k, io) => { if (mieiAsini(st, k).length) return chiedi(st, { t: 'asini', chi: [k], min: 0, d: io, testo: 'Quale tuo asino mandi via?', verbo: 'Manda via', r: 'nero' }); },
  rinasce: (st, k, io) => { const l = scartati(st, 'asino').filter(id => entrabile(st, k, id)); if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, testo: 'Quale asino entra nella stalla?', verbo: 'Scegli', r: 'rinasce' }); if (io) niente(st, io, 'negli scarti non ci sono asini'); },
  tuttiVia: st => chiedi(st, { t: 'asini', chi: posti(st).filter(j => !via(st, j) && mieiAsini(st, j).length), testo: 'Quale tuo asino mandi via?', verbo: 'Manda via', r: 'via' }),
  viaUno: (st, k) => chiedi(st, { t: 'asini', chi: [k], testo: 'Stalla stretta! Chi esce?', verbo: 'Manda via', r: 'via' }),
  veterinario: (st, k) => { poi(st, ['pesca', k, null, 1]); if (mieiAsini(st, k).length) return chiedi(st, { t: 'asini', chi: [k], testo: 'Il veterinario: quale asino va via?', verbo: 'Manda via', r: 'via' }); },
  riprendi: (st, k, io, t) => { const l = scartati(st, t); if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, min: 0, d: io, testo: 'Quale riprendi dagli scarti?', verbo: 'Riprendi', r: 'riprendi' }); },
  asinello: (st, k) => { if (!st.recinto.length) return; const id = st.recinto.splice(T.rnd(st.recinto.length), 1)[0]; dice(st, `Dal recinto arriva ${nome(id)}`); entra(st, k, id); },
  inMano: (st, k, io, min, poiScarta) => { const l = altri(st, k).flatMap(j => miei(st, j)); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, min, d: min ? undefined : io, testo: 'Quale carta torna in mano?', verbo: 'Falla tornare', r: 'inMano', a: [poiScarta] }); },
  viaGuai: (st, k) => poi(st, ...cose(st, k).filter(id => carta(id).t === 'guaio').map(id => ['togli', k, id, 'v'])),
  fantasma: (st, k, io) => { const l = st.segreto.mani[k].filter(eAsino); if (l.length > 1) return chiedi(st, { t: 'coperte', chi: [k], min: 0, max: 2, esatto: 1, sempre: 1, d: io, testo: 'Scarti due asini?', verbo: 'Scarta', r: 'paga', a: [io, ['rinasce']] }, l); },
  ospite: (st, k, io) => { const l = st.segreto.mani[k].filter(id => carta(id).p === 'somaro' && entrabile(st, k, id)); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, d: io, testo: 'Quale somaro entra?', verbo: 'Fallo entrare', r: 'ospite' }, l); },
  squalo: (st, k, io) => { if (st.stalle[k].includes(io) && cacciabili(st, k).length) return chiedi(st, { t: 'sino', chi: [k], d: io, testo: 'Mandi via lui per cacciare un asino?', verbo: 'Sì, caccia', r: 'squalo', a: [io] }); },
  indovino: (st, k, io) => { const S = st.segreto; if (S.mazzo.length < 3) S.mazzo.unshift(...T.shuffle(st.scarti.splice(0))); const l = S.mazzo.slice(-3); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], sempre: 1, testo: 'Quale carta tieni?', verbo: 'Tieni', r: 'cerca', a: [io] }, l); },
  chi: (st, k, io, quale) => { const l = quale === 'scambio' ? scambiabili(st, k) : altri(st, k).filter(j => quale !== 'mano' || st.segreto.mani[j].length); st.x = null; if (l.length) return chiedi(st, { t: 'chi', chi: [k], l, d: io, testo: `${carta(io).n}: con chi?`, r: 'chi' }); },
  sbircia: (st, k) => { const x = st.x; if (x !== null && st.segreto.mani[x].length) return chiedi(st, { t: 'coperte', chi: [k], sempre: 1, testo: `La mano di ${st.nomi[x]}: quale prendi?`, verbo: 'Prendi', r: 'sbircia' }, [...st.segreto.mani[x]]); },
  ancora: (st, k) => { st.ancora = true; dice(st, `${lui(st, k)} gioca *ancora*`); },
  folata: (st, k) => { const q = posti(st).filter(j => !via(st, j) && miei(st, j).length); if (q.length) return chiedi(st, { t: 'roba', chi: [k], l: q.flatMap(j => miei(st, j)), min: q.length, max: q.length, uno: 1, testo: 'Una carta per ogni stalla', verbo: 'In mano', r: 'inMano' }); },
  rimescola: st => { mescola(st); dice(st, 'Gli scarti tornano *nel mazzo*'); },
  trasloco: (st, k) => { const l = posti(st).flatMap(j => cose(st, j)); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Cosa sposti?', verbo: 'Sposta', r: 'trasloco' }); },
  traslocoA: (st, k, io, id) => { const da = dove(st, id); return chiedi(st, { t: 'chi', chi: [k], l: posti(st).filter(j => j !== da && !via(st, j)), d: id, testo: 'In quale stalla va?', r: 'traslocoA', a: [id] }); },
  stallaNuova: st => { posti(st).forEach(j => { st.scarti.push(...cose(st, j)); st.stalle[j] = asini(st, j); }); dice(st, 'Via *tutte le comodità e i guai*'); },
  daCapo: (st, k) => { scarta(st, k, [...st.segreto.mani[k]]); mescola(st); pesca(st, k, 5); dice(st, `${lui(st, k)} ha *cinque carte nuove*`); },
  cambio: (st, k) => { const S = st.segreto, x = st.x; if (x === null) return; [S.mani[k], S.mani[x]] = [S.mani[x], S.mani[k]]; S.nuove[k] = [...S.mani[k]]; S.nuove[x] = [...S.mani[x]]; dice(st, `${lui(st, k)} e ${lui(st, x)} si scambiano *tutta la mano*`); },
  scambio: (st, k) => { const x = st.x; if (x === null) return; return chiedi(st, { t: 'roba', chi: [k], l: asini(st, k).filter(id => entrabile(st, x, id)), testo: `Quale asino dai ${T.ad(st.nomi[x])} ${st.nomi[x]}?`, verbo: 'Dai', r: 'dai', a: [x] }); },
  scambioLui: (st, k, io, x, dato) => { const l = prendibili(st, k, x).filter(id => id !== dato); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'E quale prendi?', verbo: 'Prendi', r: 'prendi', a: [null] }); },
  // il dado degli asini d'oro
  dado: (st, k) => {
    const v = 1 + T.rnd(4), loro = altri(st, k).flatMap(j => st.stalle[j].filter(oro)), mie = st.stalle[k].filter(oro), via = v === 1 || v === 2 && !loro.length; st.dado = { v, k };
    const l = via ? st.podio : v < 4 ? loro : mie; if (!l.length) return dice(st, `Il dado fa *${v}*: non succede niente`);
    dice(st, `Il dado fa *${v}*`); return chiedi(st, { t: via ? 'carte' : 'roba', chi: [k], l: [...l], testo: `Il dado fa ${v}: quale ${v < 3 ? 'asino d\'oro prendi' : 'torna sul podio'}?`, verbo: v < 3 ? 'Prendi' : 'Sul podio', r: v < 3 ? 'oro' : 'podio' });
  }
};
const invita = (st, io) => { if (st.passo === 'inizio' && io && carta(io).t !== 'mossa' && !st.pronte.includes(io) && (carta(io).u || cod(io) === 'bullo')) st.pronte.push(io); };   // ha detto di no: può ancora usarla
const R = {
  scarta: (st, k, r) => { scarta(st, k, r); dice(st, `${lui(st, k)} scarta ${quanteCarte(r.length)}`); },
  paga: (st, k, r, { a: [io, [q, ...x]] }) => { if (!r.length) return invita(st, io); R.scarta(st, k, r); poi(st, [q, k, io, ...x]); },
  rinuncia: (st, k, r, { a: [io, [q, ...x]] }) => { if (!r.length) return invita(st, io); poi(st, ['togli', k, r[0], 'v'], [q, k, io, ...x]); },
  caccia: (st, k, r) => { st.suono = r.length ? 'boom' : 'tic'; poi(st, ...r.map(id => { const j = dove(st, id); return ['togli', j, id, j === k ? 'v' : 'c']; })); },
  bullo: (st, k, r, { a: [io] }) => { if (!r.length) return invita(st, io); st.passo = 'fine'; R.caccia(st, k, r); },
  cocciuto: (st, k, [x], { a }) => { if (x === 'si') { dice(st, `${nome(a[0])} *resta*: ${lui(st, k)} scarta una carta`); return poi(st, ['scarta', k, null, 1]); } poi(st, ['togli', k, ...a]); },
  guardiano: (st, k, [x], { a }) => poi(st, x === 'si' ? ['togli', k, 'guardiano', 'v'] : ['togli', k, ...a]),
  prendi: (st, k, [id], { a: [io, cuore] }) => { if (!id) return; const da = sposta(st, id, k); dice(st, `${lui(st, k)} prende ${nome(id)} a ${lui(st, da)}`); st.suono = 'si'; if (cuore && st.stalle[k].includes(io)) st.presi[io] = [id, da]; },
  daMano: (st, k, [x]) => { if (x === undefined) return; const m = st.segreto.mani[x], id = m[T.rnd(m.length)]; if (togli(st, x, id)) { inMano(st, k, id); dice(st, `${lui(st, k)} pesca dalla mano di ${lui(st, x)}`); } },
  faiScartare: (st, k, [x], { a: [n] }) => { if (x !== undefined) poi(st, ['scarta', x, null, n]); },
  cerca: (st, k, [id], { a: [io] }) => { const S = st.segreto; if (S.mazzo.includes(id)) { S.mazzo = S.mazzo.filter(x => x !== id); inMano(st, k, id); dice(st, `${lui(st, k)} prende una carta dal mazzo`); } S.mazzo = T.shuffle(S.mazzo); },
  nero: (st, k, r) => { if (r.length) poi(st, ['togli', k, r[0], 'v'], ['rinasce', k, null]); },
  rinasce: (st, k, [id]) => { if (!st.scarti.includes(id)) return; st.scarti = st.scarti.filter(x => x !== id); dice(st, `${nome(id)} torna dagli scarti da ${lui(st, k)}`); entra(st, k, id); },
  via: (st, k, r) => poi(st, ...r.map(id => ['togli', k, id, 'v'])),
  riprendi: (st, k, [id]) => { if (!st.scarti.includes(id)) return; st.scarti = st.scarti.filter(x => x !== id); inMano(st, k, id); dice(st, `${lui(st, k)} riprende ${nome(id)}`); },
  inMano: (st, k, r, { a: [poiScarta] }) => { const l = r.map(id => [dove(st, id), id]); poi(st, ...l.flatMap(([j, id]) => [['togli', j, id, 'm'], ...poiScarta ? [['scarta', j, null, 1]] : []])); },
  ospite: (st, k, [id]) => { if (id && togli(st, k, id)) { dice(st, `Entra anche ${nome(id)}`); entra(st, k, id); } },
  squalo: (st, k, [x], { a: [io] }) => { if (x === 'si') poi(st, ['togli', k, io, 'v'], ['caccia', k, io, 1]); },
  chi: (st, k, [x]) => { st.x = x; },
  sbircia: (st, k, [id]) => { const x = st.x; if (togli(st, x, id)) { inMano(st, k, id); dice(st, `${lui(st, k)} prende una carta a ${lui(st, x)}`); } },
  trasloco: (st, k, [id]) => poi(st, ['traslocoA', k, null, id]),
  traslocoA: (st, k, [x], { a: [id] }) => { sposta(st, id, x); dice(st, `${nome(id)} va da ${lui(st, x)}`); },
  dai: (st, k, [id], { a: [x] }) => { dice(st, `${nome(id)} va da ${lui(st, x)}`); poi(st, ['scambioLui', k, null, x, id]); const coda = st.segreto.coda; st.segreto.coda = []; sposta(st, id, x); st.segreto.coda = [...coda, ...st.segreto.coda]; },   // prima lo scambio, poi quello che fanno i due asini
  oro: (st, k, [id]) => { if (st.podio.includes(id)) { st.podio = st.podio.filter(x => x !== id); dice(st, `${nome(id)} entra nella stalla di ${lui(st, k)}`); st.suono = 'si'; return entra(st, k, id); } R.prendi(st, k, [id], { a: [] }); },
  podio: (st, k, [id]) => { const j = dove(st, id); esce(st, j, id); st.podio.push(id); dice(st, `${nome(id)} torna *sul podio*`); }
};

// ---- Ih‑oh!: chi può fermare la carta (o l'ultimo Ih‑oh!). La catena sta in st.gioco.pila; quanti sono dispari, la carta non passa
const ultimo = st => (st.gioco.pila.at(-1) || st.gioco).k, muto = (st, k) => ha(st, k, 'gola') || vivo(st, k, 'asinone'), ragli = (st, k, m) => muto(st, k) ? [] : m.filter(id => carta(id).t === 'ihoh');
const possono = st => posti(st).filter(k => k !== ultimo(st) && !via(st, k) && !st.segreto.passati.includes(k) && ragli(st, k, st.segreto.mani[k]).length);
const finestra = st => {
  const S = st.segreto, t = Date.now(); Object.assign(st, { fase: 'ihoh', tocca: st.turno, chiede: null }); S.da = t; S.passati = []; const chi = st.cfg.tel ? possono(st) : [];
  // se nessuno può farci niente si aspetta un po' lo stesso, ogni volta diverso: non si deve capire chi ha l'Ih‑oh!
  S.fine = st.cfg.tel ? t + (chi.length ? 6000 : 900 + T.rnd(1100)) : null; return true;
};
const chiudi = st => {
  const S = st.segreto, { k, id, su, pila } = st.gioco; S.fine = null; st.chiede = null; S.passati = []; st.gioco = null;
  if (pila.length % 2) { st.scarti.push(id); st.suono = 'no'; dice(st, `${nome(id)} resta fuori: *Ih‑oh!*`); } else poi(st, ['arriva', k, id, su]);
  return avanti(st);
};

// ---- il giro
const comincia = (st, k) => {
  Object.assign(st, { turno: k, tocca: k, passo: 'inizio', pa: ha(st, k, 'piani') ? 2 : 1, giocate: 0, ancora: false, dado: null, x: null, pronte: st.stalle[k].filter(id => carta(id).u || cod(id) === 'bullo') });
  st.segreto.nuove[k] = []; if (k === st.primoDi) st.giri++; if (ha(st, k, 'veterinario')) poi(st, ['veterinario', k]);
};
const avanti = st => {
  const S = st.segreto, ferma = f => { Object.assign(st, { fase: f, tocca: st.turno, ora: null, gioco: null, chiede: null }); S.fine = null; conta(st); return true; };
  for (;;) {
    const k = st.turno, w = [k, ...altri(st, k)].find(j => conto(st, j) >= serve(st)); if (w !== undefined) { S.fine = null; S.coda = []; conta(st); return T.tavolo.finita(st, [w]); }
    const z = ['togli', 'scarta'].includes(S.coda[0]?.[0]) ? undefined : posti(st).find(j => ha(st, j, 'stretta') && conto(st, j) > 5 && mieiAsini(st, j).length); if (z !== undefined && OP.viaUno(st, z) === true) { conta(st); return true; }
    const o = S.coda.shift(); if (o) { if (OP[o[0]](st, ...o.slice(1)) === true) { conta(st); return true; } continue; }
    if (st.passo === 'inizio') { if (pronte(st).length) return ferma('inizio'); st.passo = 'pesca'; }
    if (st.passo === 'pesca') { st.passo = st.cfg.semplice ? 'gioca' : 'dado'; pesca(st, k, 1); continue; }
    if (st.passo === 'dado') { st.passo = 'gioca'; poi(st, ['dado', k]); continue; }
    if (st.passo === 'gioca') { if (st.pa > 0) return ferma('turno'); st.passo = 'fine'; }
    if (S.mani[k].length > MANO) { poi(st, ['scarta', k, null, S.mani[k].length - MANO]); continue; }
    comincia(st, st.ancora && !via(st, k) ? k : T.dopo(st, k));
  }
};

const buoni = (st, l, tra, o) => Array.isArray(l) && new Set(l).size === l.length && l.every(x => tra.includes(x)) && (!o.esatto || !l.length || l.length === o.max) && (!o.uno || new Set(l.map(id => dove(st, id))).size === l.length);
g.mossa = (st, j, x) => {
  const S = st.segreto, f = st.fase, solo = j === null, salta = x === 'salta', [che, a1, a2] = Array.isArray(x) ? x : [x];
  let k = solo || j < 0 ? st.tocca : j;
  if (f === 'fine') return;
  if (f === 'ihoh') {
    if (x === 'tempo' || salta) return st.cfg.tel ? chiudi(st) : undefined;
    // un telefono solo: chi vuole fermarla tocca il suo nome e prende il telefono
    if (solo && st.chiede === null) { if (che === 'avanti') return chiudi(st); if (che !== 'io' || !posti(st).includes(a1) || a1 === ultimo(st)) return; st.chiede = st.tocca = a1; return true; }
    if (solo && st.ha !== k) { if (che !== 'vedi') return; st.ha = k; return true; }
    if (che === 'passo') { if (solo) { st.chiede = null; st.tocca = st.turno; return true; } if (S.passati.includes(k)) return; S.passati.push(k); if (!possono(st).length) S.fine = Math.max(Date.now() + 350, S.da + 900); return 'resta'; }
    const l = ragli(st, k, S.mani[k]), id = a1 ? l.find(c => c === a1) : l[0]; if (che !== 'ihoh' || k === ultimo(st) || !id) return;
    togli(st, k, id); st.scarti.push(id); const su = ultimo(st), n = st.gioco.pila.push({ k, id }); st.suono = 'boom'; dice(st, n > 1 ? `${lui(st, k)} ferma l'Ih‑oh! di ${lui(st, su)}` : `${lui(st, k)}: *${carta(id).n}*`);
    if (cod(id) === 'granraglio' || ha(st, k, 'tappi')) return chiudi(st);
    finestra(st); return conta(st) && true;
  }
  if (x === 'tempo') return;
  if (f === 'scelta') {
    const o = st.ora;
    if (salta) { g.mancano(st).forEach(q => { S.risp[q] = o.uno ? posti(st).map(j => o.l.find(id => dove(st, id) === j)).filter(Boolean) : lista(st, q).slice(0, o.min); o.fatti.push(q); }); return aspetta(st) || avanti(st); }
    if (solo && st.ha !== k && coperta(o)) { if (x !== 'vedi') return; st.ha = k; return true; }
    if (che !== 's' || !g.mancano(st).includes(k)) return;
    const l = lista(st, k), min = Math.min(o.min, l.length); if (!buoni(st, a1, l, o) || a1.length < min || a1.length > o.max) return;
    S.risp[k] = a1; o.fatti.push(k); const ancora = g.mancano(st).length > 0;
    if (aspetta(st)) { conta(st); return st.cfg.tel && ancora ? 'resta' : true; }
    return avanti(st);
  }
  // il turno: 'inizio' (si usano le carte della stalla) e 'turno' (si gioca o si pesca)
  if (salta) { S.coda = []; st.passo = 'fine'; st.ancora = false; return avanti(st); }
  if (solo && st.ha !== k) { if (x !== 'vedi') return; st.ha = k; return true; }
  if (k !== st.turno) return;
  if (f === 'inizio') {
    if (che === 'avanti') { st.passo = 'pesca'; return avanti(st); }
    if (che !== 'usa' || !pronte(st).includes(a1)) return;
    st.pronte = st.pronte.filter(id => id !== a1); S.nuove[k] = []; if (cod(a1) === 'bullo') poi(st, ['bullo', k, a1]); else { const [[q, ...a]] = carta(a1).f; poi(st, [q, k, a1, ...a]); }
    return avanti(st);
  }
  if (che === 'pesca') { if (st.giocate) return; st.pa = 0; S.nuove[k] = []; OP.pesca(st, k, null, 1); return avanti(st); }
  if (che === 'fine') { if (!st.giocate) return; st.pa = 0; return avanti(st); }
  if (che !== 'gioca' || !S.mani[k].includes(a1) || !puo(st, k, a1)) return;
  const c = carta(a1), su = ['comodo', 'guaio'].includes(c.t) ? a2 ?? (c.t === 'comodo' ? k : null) : null; if (su === null ? c.t === 'guaio' : !posti(st).includes(su) || su !== k && via(st, su)) return;
  togli(st, k, a1); st.pa--; st.giocate++; S.nuove[k] = []; st.gioco = { k, id: a1, su, pila: [] }; dice(st, `${lui(st, k)} gioca ${nome(a1)}${su !== null && su !== k ? ` a ${lui(st, su)}` : ''}`);
  if (ha(st, k, 'tappi')) return chiudi(st);
  finestra(st); conta(st); return true;
};
// le scelte in cui si vedono carte coperte: con un telefono solo prima si passa di mano
const coperta = o => o.t === 'mano' || o.t === 'coperte';

// ---- come si vede
// il muso: grigio, marrone il mulo, d'oro quelli del podio, con le ali i volanti. Le strisce si vedono solo coi vestiti da zebra
const muso = c => { const p = c.p === 'oro' ? '#ffc928' : c.s ? '#a5673f' : c.p === 'piccolo' ? '#cfc8d6' : '#958fa0'; return `<svg class="av-muso" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a0f12" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${c.r ? '<path d="M34 62Q4 66 2 34q12 8 16 4-4-8-2-14 10 14 22 16zM66 62q30 4 32-28-12 8-16 4 4-8 2-14-10 14-22 16z" fill="#fff"/>' : ''}<path d="M35 44Q17 30 22 4q18 4 24 32zM65 44Q83 30 78 4 60 8 54 36z" fill="${p}"/><path d="M34 34q-7-9-6-19 7 6 10 17zM66 34q7-9 6-19-7 6-10 17z" fill="#f2b8b0" stroke="none"/><path d="M31 41q19-12 38 0 6 18-3 33H34q-9-15-3-33z" fill="${p}"/><path class="av-str" d="M50 37v13M33 48l9 4M67 48l-9 4M32 61l8 1M68 61l-8 1" stroke-width="6"/><path d="M42 36q2-14 8-16 6 2 8 16-8 6-16 0z" fill="#2a0f12"/><ellipse cx="50" cy="79" rx="21" ry="16" fill="#f6ece0"/><circle cx="40" cy="55" r="4.5" fill="#2a0f12" stroke="none"/><circle cx="60" cy="55" r="4.5" fill="#2a0f12" stroke="none"/><path d="M43 75v2M57 75v2M43 86q7 4 14 0" fill="none" stroke-width="4.5"/></g></svg>`; };
const nomeH = (st, k) => T.esc(st.nomi[k]), quantiAsini = n => n === 1 ? 'un asino' : `${n} asini`;
const faccia = (id, o = {}) => { const c = carta(id); return T.tavolo.carta(c.n, eAsino(id) ? `<span class="er-e">${muso(c)}</span>${c.i ? `<span class="er-o">${c.i}</span>` : ''}` : `<span class="er-e">${c.i}</span>${c.t === 'comodo' || c.t === 'guaio' ? `<span class="er-k">${c.t === 'comodo' ? '👍' : '👎'}</span>` : ''}`, c.c, { c: id, ...o, classe: `er av${o.piano ? ' tieni' : ''}` }); };
const ORDINE = ['asino', 'mossa', 'comodo', 'guaio', 'ihoh'], ordina = l => [...l].sort((a, b) => ORDINE.indexOf(carta(a).t) - ORDINE.indexOf(carta(b).t) || (carta(a).p || '').localeCompare(carta(b).p || '') || a.localeCompare(b));
const ventaglio = (l, f) => `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${ordina(l).map(id => faccia(id, { tasto: true, ...f(id) })).join('')}</div>`;
const diario = (st, n = 2) => `<div class="af-log" data-vivo>${st.log.slice(0, n).map(x => `<p>${T.detto(x)}</p>`).join('')}</div>`;
const inFila = l => [...l.filter(eAsino), ...ordina(l.filter(id => !eAsino(id)))];
// una carta nella stalla, in piccolo
const pezzo = (id, si, cl = '') => { const c = carta(id); return `<button class="er-p av-p${si ? ' si' : ''}${eAsino(id) ? '' : ' cosa'}${cl}" data-e="${id}" aria-pressed="false" aria-label="${c.n}" style="--c:var(--${c.c})"><span>${eAsino(id) ? muso(c) : c.i}</span>${eAsino(id) && c.i ? `<i>${c.i}</i>` : ''}</button>`; };
const mio = (st, k, luce = () => false) => `<div class="er-mia av-mia" style="--n:7" data-vivo>${inFila(st.stalle[k]).filter(eAsino).map(id => pezzo(id, luce(id), zebra(st, k) ? ' zebra' : dorme(st, k) && carta(id).p === 'speciale' ? ' dorme' : '')).join('')}${'<span class="av-vuoto"></span>'.repeat(Math.max(0, serve(st) - Math.max(conto(st, k), asini(st, k).length)))}${ordina(cose(st, k)).map(id => pezzo(id, luce(id))).join('')}</div>`;
const quale = id => carta(id).i || muso(carta(id));
const segni = (st, k) => `<span class="er-cl av-cl${zebra(st, k) ? ' zebra' : ''}">${asini(st, k).map(id => `<i class="si" style="--c:var(--${carta(id).c})">${quale(id)}</i>`).join('')}${'<i></i>'.repeat(Math.max(0, serve(st) - Math.max(conto(st, k), asini(st, k).length)))}</span>`;
const riga = (st, k, io) => `<button class="af-g er-g${k === st.turno && st.fase !== 'fine' ? ' y' : ''}${io ? ' io' : ''}" data-tav="${k}" aria-label="La stalla di ${nomeH(st, k)}: ${quantiAsini(conto(st, k))}"><b>${nomeH(st, k)}</b><span class="er-tr av-c">${ordina(cose(st, k)).map(id => `<u class="${carta(id).t}">${carta(id).i}</u>`).join('')}</span><span class="num tv-q" aria-label="${st.quante[k]} carte">${st.quante[k]}</span>${segni(st, k)}</button>`;
const tavola = (st, io, senza) => { const n = st.nomi.length; return `<div class="af-tav er-tav" data-vivo>${posti(st).map(i => (io + i) % n).filter(k => k !== senza).map(k => riga(st, k, k === io)).join('')}</div>`; };
const daVicino = (id, sotto = '') => `<div>${faccia(id)}<p><b>${carta(id).n}</b>${carta(id).d}${sotto}</p></div>`;
const apriStalla = (st, k) => T.sheet(`<h3>${nomeH(st, k)}</h3><p>${zebra(st, k) ? 'I suoi asini sembrano zebre: così <b>non può vincere</b>.' : `Ha <b>${quantiAsini(conto(st, k))}</b> su ${serve(st)}.`}</p><div class="tv-guida">${inFila(st.stalle[k]).map(id => daVicino(id)).join('')}</div>${st.spiate[k] ? `<h3>📹 La sua mano</h3><div class="tv-guida">${ordina(st.spiate[k]).map(id => daVicino(id)).join('') || '<p>Non ha carte.</p>'}</div>` : ''}<button class="btn" data-close>Chiudi</button>`, st.nomi[k]);
const apriPodio = st => T.sheet(`<h3>Il dado</h3>${DADO.map((x, i) => `<p class="av-da${st.dado && st.dado.v === i + 1 ? ' si' : ''}"><b>${i + 1}</b><span>${x.replace(/^./, y => y.toUpperCase())}</span></p>`).join('')}<h3>Sul podio</h3><div class="tv-guida">${st.podio.map(id => daVicino(id)).join('') || '<p>È vuoto: gli asini d\'oro sono tutti nelle stalle.</p>'}</div><button class="btn" data-close>Chiudi</button>`, 'Il podio');
const podio = st => st.cfg.semplice ? '' : `<button class="av-vet" data-podio data-vivo>${st.dado ? `<b>🎲 ${st.dado.v}</b>` : ''}<span>Sul podio</span>${ORO.map(id => `<i class="${st.podio.includes(id) ? 'si' : ''}">${carta(id).i}</i>`).join('')}</button>`;
const alto = el => {
  const s = el.querySelector('.stage'); s.classList.add('alto');
  s.addEventListener('click', e => { const v = T.scena.vista(), b = e.target.closest('[data-tav]'); if (!v) return; if (b) apriStalla(v.st, +b.dataset.tav); else if (e.target.closest('[data-podio]')) apriPodio(v.st); });
};
// le carte nelle stalle tra cui scegliere, divise per chi le ha; tante: in piccolo
const perStalla = (st, l) => posti(st).map(k => { const q = inFila(st.stalle[k]).filter(id => l.includes(id)); return !q.length ? '' : `<p class="af-di">Di <b>${nomeH(st, k)}</b></p>${l.length > 8 ? `<div class="er-mia" style="--n:6">${q.map(id => pezzo(id, true).replace('data-e=', 'data-c=')).join('')}</div>` : `<div class="tv-mano af-mano er-mano">${q.map(id => faccia(id, { tasto: true, si: true })).join('')}</div>`}`; }).join('');
const blocca = el => el.querySelectorAll('.actions button').forEach(b => { b.disabled = true; b.dataset.fermo = 1; });
const inMostra = (id, sotto = '') => `<div class="er-gioco">${faccia(id)}<p><b>${carta(id).n}</b>${carta(id).d}${sotto}</p></div>`;
const persone = (st, l) => `<div class="er-persone">${l.map(x => `<button data-c="${x}" aria-pressed="false"><b>${nomeH(st, x)}</b><span class="er-tr av-c">${ordina(cose(st, x)).map(id => `<u class="${carta(id).t}">${carta(id).i}</u>`).join('')}</span><span class="num tv-q">${st.quante[x]}</span>${segni(st, x)}</button>`).join('')}</div>`;

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') { const w = st.vince[0], [a, b, m] = T.tavolo.vinta(st, `<p class="nota">Ha <b>${quantiAsini(conto(st, w))}</b> nella stalla</p>${tavola(st, w)}`, capo); return [a, b, el => { m(el); alto(el); }]; }
  const solo = j === null, k = solo ? st.tocca : j, io = st.mio || { m: [], nuove: [], l: null }, m = io.m, f = st.fase, tav = tavola(st, k ?? st.turno);
  if (f === 'ihoh') {
    const { id, su, pila, k: di } = st.gioco, u = ultimo(st), ora = pila.length % 2, sopra = `${turno(false, `${nomeH(st, di)} gioca una carta`)}${inMostra(id, su !== null ? `<br>${su === di ? 'Nella <b>sua</b> stalla' : `Nella stalla di <b>${nomeH(st, su)}</b>`}` : '')}${pila.length ? `<div class="av-pila">${pila.map(p => `<p><span>${carta(p.id).i}</span><b>${nomeH(st, p.k)}</b></p>`).join('')}</div><p class="er-come ${ora ? 'no' : 'si'}">${ora ? 'Così resta fuori' : 'Così passa'}</p>` : ''}`;
    const sc = k === null || k === undefined || k === u ? [] : ragli(st, k, m), tuo = solo ? st.chiede !== null : sc.length > 0 && !io.passo, cosa = pila.length ? `l'Ih‑oh! di <b>${nomeH(st, u)}</b>` : 'la carta';
    const mount = (el, manda, nuovo) => { alto(el); if (nuovo && tuo && !solo) T.buzz(40); el.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { blocca(el); manda(['ihoh', b.dataset.sc]); }); el.querySelectorAll('[data-io]').forEach(b => b.onclick = () => manda(['io', +b.dataset.io])); };
    if (solo && st.chiede === null) return [`${sopra}${tav}`, `${spiega(`Qualcuno ferma ${cosa}? Tocca il suo nome.`)}<div class="er-chi">${posti(st).filter(x => x !== u).map(x => `<button class="btn alt" data-io="${x}">${nomeH(st, x)}</button>`).join('')}</div><button class="btn big" id="ok" data-x="avanti">Nessuno: avanti</button>`, mount];
    if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [a, b]; }
    if (!tuo) return [`${sopra}${tav}`, `<p class="tocca">${io.passo ? 'Hai lasciato stare' : 'Qualcuno dice Ih‑oh?'}</p>`, mount];
    return [`${sopra}${tav}`, `${io.fine ? `<div class="er-tempo"><i style="animation-duration:${Math.max(300, io.fine - st.adesso)}ms"></i></div>` : ''}${sc.length ? unici(sc).map((id, i) => `<button class="btn big vieta" ${i ? '' : 'id="sf" '}data-sc="${id}">${carta(id).i} ${carta(id).n}</button>`).join('') : spiega(muto(st, k) ? 'Adesso non puoi dire Ih‑oh!' : 'Non hai nessun Ih‑oh! da giocare.')}<button class="btn alt" id="no" data-x="passo">${sc.length ? 'Lascio stare' : 'Torna indietro'}</button>`, mount];
  }
  if (f === 'scelta') {
    const o = st.ora, chi = g.mancano(st), mia = solo || chi.includes(j), quale = o.d ? inMostra(o.d) : '';
    if (!mia) return [`${turno(false, chi.length > 1 ? 'Scelgono gli altri' : `Sceglie ${nomeH(st, chi[0])}`)}${diario(st, 3)}${quale}${tav}`, T.contano(st, chi, '')];
    if (solo && coperta(o) && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [`${a}${diario(st, 2)}`, b]; }
    const l = o.t === 'mano' ? m : o.t === 'asini' ? mieiAsini(st, k) : o.t === 'coperte' ? io.l || [] : o.l || [], min = Math.min(o.min, l.length), cima = `${turno(true, solo ? nomeH(st, k) : 'Scegli tu!')}<p class="er-dom">${T.esc(o.testo)}</p>`;
    if (o.t === 'sino') return [`${cima}${quale}${diario(st, 1)}${tav}`, `<button class="btn big" id="ok">${o.verbo}</button><button class="btn alt" id="no">No</button>`, (el, manda) => { alto(el); [['#ok', 'si'], ['#no', 'no']].forEach(([q, x]) => { el.querySelector(q).onclick = () => { blocca(el); manda(['s', [x]]); }; }); }];
    const corpo = o.t === 'chi' ? `${quale}${persone(st, l)}` : ['roba', 'asini'].includes(o.t) ? perStalla(st, l) : `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${ordina(l).map(id => faccia(id, { tasto: true, si: true })).join('')}</div>`;
    return [`${cima}${o.d && o.t !== 'chi' ? `<p class="nota">${quale_(o.d)}</p>` : ''}${diario(st, 1)}${corpo}${['mano', 'chi'].includes(o.t) || l.length > 8 ? '' : tav}`, `${o.t === 'chi' ? '' : spiega('')}<button class="btn big" id="ok" disabled></button>`, (el, manda) => {
      alto(el); const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), b = [...el.querySelectorAll('.stage [data-c]')], cosa = o.t === 'chi' ? 'un nome' : o.t === 'asini' || o.r === 'caccia' && l.every(eAsino) ? 'un asino' : 'una carta'; let su = [];
      const segna = id => {
        b.forEach(x => x.setAttribute('aria-pressed', su.includes(x.dataset.c)));
        if (sp) sp.innerHTML = id ? dentro(carta(id).d, carta(id).n) : dentro(o.max > 1 ? `Tocca <b>${o.max}</b> carte${o.uno ? ', una per stalla' : ''}.` : `Tocca ${cosa} per leggere cosa fa.`);
        const manca = (o.esatto && su.length ? o.max : min) - su.length; ok.disabled = manca > 0; ok.textContent = !su.length && !min ? 'Niente, vai avanti' : manca > 0 ? min > 1 || o.esatto ? manca > 1 ? `Ne mancano ${manca}` : 'Ne manca 1' : `Tocca ${cosa}` : o.t === 'chi' ? 'Va bene' : `${o.verbo}${su.length > 1 ? ` ${su.length} carte` : ''}`;
      };
      b.forEach(x => x.onclick = () => { const id = x.dataset.c, i = su.indexOf(id); T.tone(520, .05); if (i >= 0) su.splice(i, 1); else { if (o.uno) su = su.filter(y => dove(st, y) !== dove(st, id)); if (su.length >= o.max) o.max > 1 ? su.pop() : su = []; su.push(id); } segna(i < 0 && o.t !== 'chi' ? id : null); });
      ok.onclick = () => { blocca(el); manda(['s', o.t === 'chi' ? su.map(Number) : su]); }; segna();
    }];
  }
  // il turno
  const mia = k === st.turno, cima = f === 'inizio', q = st.turno;
  if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [`${a}${diario(st, 3)}${tav}`, b, alto]; }
  const usa = mia && cima ? pronte(st, k, m.length) : [], gioca = id => mia && !cima && puo(st, k, id);
  return [`${turno(mia, mia ? cima ? 'Prima di pescare' : 'Tocca a te!' : `Tocca ${T.ad(st.nomi[q])} ${nomeH(st, q)}`, mia && !cima ? st.pa > 1 ? 'due carte' : 'una carta' : '')}${diario(st, mia ? 1 : 2)}${mio(st, k, id => usa.includes(id))}${ventaglio(m, id => ({ si: gioca(id), piano: !mia || cima || carta(id).t === 'ihoh', nuova: io.nuove.includes(id) }))}${podio(st)}${tavola(st, k, k)}`,
    `${spiega('')}${mia ? '<button class="btn big" id="ok"></button>' : ''}`, (el, manda) => {
      alto(el); const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), tutti = [...el.querySelectorAll('.av-mia button,.er-mano button')], invia = x => { blocca(el); manda(x); }; let su = null;
      const fai = (t, x) => { if (ok) { ok.textContent = t; ok.onclick = () => invia(x); } };
      const base = () => { sp.innerHTML = dentro(!mia ? 'Tocca una carta per leggere cosa fa.' : cima ? 'Vuoi usare una carta che <b>brilla</b>? Poi peschi.' : st.giocate ? 'Puoi giocare <b>un\'altra carta</b>.' : 'Gioca una carta che <b>brilla</b>, o pescane un\'altra.'); fai(cima ? 'Vai avanti e pesca' : st.giocate ? 'Fine turno' : 'Pesca un\'altra carta', cima ? 'avanti' : st.giocate ? 'fine' : 'pesca'); };
      tutti.forEach(b => b.onclick = () => {
        su = su === b ? null : b; T.tone(520, .05); tutti.forEach(y => y.setAttribute('aria-pressed', y === su)); base(); if (!su) return;
        const { c: id, e } = b.dataset, c = carta(id || e); sp.innerHTML = dentro(`${c.d}${id && mia && !cima && !gioca(id) && c.t !== 'ihoh' ? ' <b>Adesso non si può giocare.</b>' : ''}`, c.n);
        if (e) { if (usa.includes(e)) fai('Usa', ['usa', e]); return; }
        if (!gioca(id)) return;
        fai('Gioca', ['gioca', id]); if (c.t === 'guaio') ok.onclick = () => T.sheet(`<h3>${c.n}: a chi?</h3>${persone(st, [...altri(st, k), k])}<button class="btn alt" data-close>Lascia stare</button>`, c.n, s => s.querySelectorAll('[data-c]').forEach(y => y.onclick = () => { T.closeSheet(); invia(['gioca', id, +y.dataset.c]); }));
      }); base();
    }];
};
const quale_ = id => `${carta(id).i} ${carta(id).d}`;
T.asini = { CARTE, MAZZO, PICCOLI, ORO, carta, cod, conto, serve, puo, pronte, usabile, cacciabili, rompibili, prendibili, mieiAsini, miei, lista, possono, ragli, ultimo, avanti, comincia, coperta, dove, asini, cose, via };   // per le prove
T.scena.gioco(g);
}
