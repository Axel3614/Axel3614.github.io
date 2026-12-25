{
// Eroi della domenica (0.62.0), a scena: ognuno ha una squadra di gente del paese e va a caccia di mostri. Vince chi ne batte tre, o chi ha tutte
// e sei le classi in squadra. La meccanica è di Here to Slay (docs/espansioni.md, punto 5): le carte in data/eroi.js, 115 come nella scatola.
// Le cose da fare sono una fila di passi [nome, chi, eroe, …] in st.segreto.coda: OP li fa uno alla volta. Se un passo ha bisogno di qualcuno si
// ferma: 'sfida' (qualcuno sfida la carta?), 'tiro' (qualcuno dà una spinta ai dadi?), 'scelta' (st.ora: chi sceglie, tra cosa; la risposta va a R).
const D = T.data.eroi, { CLASSI, MOSTRI } = D, { turno, spiega, dentro } = T.tavolo, FILA = Object.keys(CLASSI);
const segno = v => (v > 0 ? '+' : '−') + Math.abs(v);
const CARTE = {
  ...Object.fromEntries(Object.entries(D.EROI).map(([k, [cl, n, i, r, d, f]]) => [k, { t: 'eroe', cl, n, i, r, d, f, c: CLASSI[cl].c }])),
  ...Object.fromEntries(Object.entries(D.MAGIE).map(([k, [q, n, i, d, f]]) => [k, { t: 'magia', q, n, i, d, f, c: 'viola' }])),
  ...Object.fromEntries(Object.entries(D.OGGETTI).map(([k, [q, n, i, d, brutto]]) => [k, { t: 'oggetto', q, n, i, d, brutto, c: brutto ? 'grigio' : 'sand' }])),
  ...Object.fromEntries(FILA.map(c => ['cost' + c, { t: 'oggetto', q: 1, n: `Costume da ${CLASSI[c].u}`, s: 'Costume', i: CLASSI[c].i, d: `Questo eroe diventa un <b>${CLASSI[c].u}</b>.`, costume: c, c: 'sand' }])),
  ...Object.fromEntries(Object.entries(D.SPINTE).map(([k, [q, v]]) => [k, { t: 'spinta', q, v, n: 'Spinta', d: `Quando qualcuno tira i dadi: <b>${v.map(segno).join('</b> oppure <b>')}</b>.`, c: 'lemon' }])),
  sfida: { t: 'sfida', q: D.SFIDE, n: 'Sfida!', i: '⚔️', d: 'Quando un altro gioca un <b>eroe</b>, un <b>oggetto</b> o una <b>magia</b>: tirate tutti e due. Se fai uguale o di più, la sua carta si butta.', c: 'coral' }
};
const MAZZO = Object.entries(CARTE).flatMap(([k, c]) => c.t === 'eroe' ? [k] : Array.from({ length: c.q }, (_, i) => `${k}.${i + 1}`));
const cod = id => id.split('.')[0], carta = id => CARTE[cod(id)], ARTI = { eroe: 'un eroe', oggetto: 'un oggetto', magia: 'una magia', spinta: 'una spinta' };
const posti = st => st.nomi.map((_, k) => k), via = (st, k) => (st.via || []).includes(k), altri = (st, k) => posti(st).filter(j => j !== k && !via(st, j));
const lui = (st, k) => `*${st.nomi[k]}*`, nome = id => `*${carta(id).n}*`, dice = (st, t) => { if (st.log[0] !== t) st.log = [t, ...st.log].slice(0, 5); };
const ha = (st, k, m) => st.vinti[k].includes(m), serve = () => FILA.length, eroiDi = (st, k) => st.sq[k].map(e => e.id);
const trova = (st, id) => { const j = st.sq.findIndex(l => l.some(e => e.id === id)); return j < 0 ? [-1, null] : [j, st.sq[j].find(e => e.id === id)]; };
const classe = e => e.o && carta(e.o).costume || carta(e.id).cl, classi = (st, k) => new Set([st.capi[k], ...st.sq[k].map(classe)].filter(Boolean));
const quanti = (st, k, c) => st.sq[k].filter(e => classe(e) === c).length + (st.capi[k] === c ? 1 : 0);

const g = {
  id: 'eroi', min: 2, max: 6, name: 'Eroi della domenica', color: 'mint', meta: 'Da 2 a 6 · carte e dadi: fai la squadra e batti i mostri',
  icon: T.icon('<path d="M50 6l36 12v28c0 24-15 39-36 48C29 85 14 70 14 46V18z"/><path d="M50 24l7 15 16 2-12 11 3 17-14-8-14 8 3-17-12-11 16-2z" fill="var(--c)"/>'),
  get rules() {
    return `<ol><li>Vince chi batte <b>tre mostri</b>, o chi finisce il turno con <b>tutte e sei le classi</b> in squadra. Il capo conta.</li></ol>
      <div class="er-classi">${FILA.map(c => `<span style="--c:var(--${CLASSI[c].c})">${CLASSI[c].i} ${CLASSI[c].n}</span>`).join('')}</div>
      <ol start="2"><li>A ogni turno hai <b>tre azioni</b>: pescare, giocare una carta, usare un eroe. Attaccare un mostro ne costa <b>due</b>, cambiare tutta la mano <b>tre</b>.</li>
      <li>Ogni eroe ha un <b>numero</b>: tiri due dadi, e se ci arrivi succede quello che dice. Appena giocato, si tira gratis.</li>
      <li>Gli altri possono darti fastidio: con <b>Sfida!</b> provano a buttarti una carta, con le <b>spinte</b> cambiano i dadi.</li></ol>
      <h3>Le carte</h3><div class="tv-guida">${['macellaio', 'medaglia', 'scarpe', 'caffe', 'due', 'sfida'].map(c => `<div>${faccia(c)}<p><b>${{ macellaio: 'Eroe', medaglia: 'Oggetto', scarpe: 'Dispetto', caffe: 'Magia', due: 'Spinta', sfida: 'Sfida!' }[c]}</b>${{ macellaio: 'Entra in squadra. Il suo effetto si usa <b>una volta per turno</b>.', medaglia: 'Si mette su un tuo eroe. <b>Uno solo</b> per eroe.', scarpe: 'Un oggetto brutto: si mette su un <b>eroe degli altri</b>.', caffe: 'Succede subito, poi si butta.', due: 'Cambia <b>un tiro qualsiasi</b>, anche degli altri. Non costa azioni.', sfida: CARTE.sfida.d }[c]}</p></div>`).join('')}</div>
      <h3>I mostri</h3><p>Sotto ogni mostro c'è <b>chi ti serve</b> in squadra e il numero da fare. Se tiri troppo basso paghi. Se lo batti, il suo premio è tuo <b>per tutta la partita</b>.</p>`;
  },
  cosa: 'giocano, sfidano e danno spinte dal loro'
};
g.leggi = () => ({ tel: T.on('tel') });

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, p = prima ? (prima.primoDi + 1) % n : T.rnd(n), mostri = T.shuffle(Object.keys(MOSTRI));
  const st = { nomi, cfg, primoDi: p, primo: true, fase: 'capi', tocca: p, turno: null, giri: 0, pa: 0, capi: nomi.map(() => null), sq: nomi.map(() => []), vinti: nomi.map(() => []), piu: nomi.map(() => 0), scudo: nomi.map(() => ({})), vinte: prima ? prima.vinte : nomi.map(() => 0),
    scarti: [], log: [], tana: mostri.splice(0, 3), ha: null, chiede: null, ora: null, tiro: null, gioco: null, x: null, segreto: { mazzo: T.shuffle(MAZZO), tana: mostri, mani: nomi.map(() => []), nuove: nomi.map(() => []), coda: [], passati: [] } };
  nomi.forEach((_, k) => pesca(st, k, 5)); st.segreto.nuove = nomi.map(() => []);
  return conta(st);
};
g.aggiungi = (st, x) => {
  const S = st.segreto, k = st.nomi.push(x) - 1;
  st.sq.push([]); st.vinti.push([]); st.piu.push(0); st.scudo.push({}); st.vinte.push(0); st.capi.push(st.fase === 'capi' ? null : liberi(st)[0]); S.mani.push([]); S.nuove.push([]); pesca(st, k, 5); conta(st);
};
g.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto, o = st.ora; return { m: S.mani[k] || [], nuove: S.nuove[k] || [], passo: S.passati.includes(k), l: o && o.chi.includes(k) && S.l || null, fine: S.fine && st.tiro !== undefined && ['sfida', 'tiro'].includes(st.fase) && possono(st).includes(k) ? S.fine : 0 }; };
g.mancano = st => st.fase === 'scelta' ? st.ora.chi.filter(k => !st.ora.fatti.includes(k)) : [];
g.gara = (st, j, x) => st.fase === 'sfida' && x === 'sfida' ? altri(st, j).filter(k => k !== st.gioco.k) : [];
// i capi ancora da prendere: ognuno è di una classe diversa. Il Volpone in due non c'è (come nella scatola)
const liberi = st => T.shuffle(FILA.filter(c => !st.capi.includes(c) && (c !== 'f' || st.nomi.length > 2)));
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; return st; };
const poi = (st, ...l) => st.segreto.coda.unshift(...l);

const pesca = (st, k, n = 1) => {
  const S = st.segreto, l = [];
  for (; n > 0; n--) {
    if (!S.mazzo.length) S.mazzo = T.shuffle(st.scarti.splice(0));
    const id = S.mazzo.pop(); if (!id) break;
    l.push(id); S.mani[k].push(id); S.nuove[k].push(id);
    const { t } = carta(id); if (t === 'spinta' && ha(st, k, 'dinosauro')) n++;
    if (t === 'oggetto' && ha(st, k, 'mammut') || t === 'magia' && ha(st, k, 'gufo')) poi(st, ['gratis', k, null, id]);
  }
  return l;
};
const togli = (st, k, id) => { const m = st.segreto.mani[k], i = m.indexOf(id); if (i < 0) return false; m.splice(i, 1); return true; };
const scarta = (st, k, l) => l.forEach(id => { if (togli(st, k, id)) st.scarti.push(id); });
const dai = (st, id, da, a) => { if (togli(st, da, id)) { st.segreto.mani[a].push(id); st.segreto.nuove[a].push(id); } };
const aCaso = (st, k) => { const m = st.segreto.mani[k]; return m[T.rnd(m.length)]; };
// un eroe va a casa, col suo oggetto; tiene: l'oggetto va in mano a lui. Il manichino ci va al posto suo
const aCasa = (st, id, tiene) => {
  const [j, e] = trova(st, id); if (!e) return;
  if (e.o && cod(e.o) === 'bambola') { st.scarti.push(e.o); e.o = null; dice(st, `${nome(id)} si salva: a casa va *il manichino*`); return; }
  st.sq[j] = st.sq[j].filter(x => x !== e); st.scarti.push(id);
  if (e.o) { if (tiene === undefined) st.scarti.push(e.o); else st.segreto.mani[tiene].push(e.o); }
  return true;
};
const cambiaSquadra = (st, id, k) => { const [j, e] = trova(st, id); st.sq[j] = st.sq[j].filter(x => x !== e); st.sq[k].push(e); };
const rubabili = (st, k) => altri(st, k).flatMap(j => st.scudo[j].r ? [] : eroiDi(st, j)), rompibili = (st, k) => altri(st, k).flatMap(j => st.scudo[j].d || ha(st, j, 'tartaruga') ? [] : eroiDi(st, j));
// su chi va un oggetto: i belli sui propri eroi, i dispetti su quelli degli altri
const bersagli = (st, k, id) => (carta(id).brutto ? altri(st, k) : [k]).flatMap(j => st.sq[j].filter(e => !e.o).map(e => e.id));
const puo = (st, k, id) => {
  const c = carta(id), m = st.segreto ? st.segreto.mani[k].length : st.quante[k], oggetti = () => st.sq.some(l => l.some(e => e.o));
  if (c.t === 'eroe') return true;
  if (c.t === 'oggetto') return bersagli(st, k, id).length > 0;
  if (c.t !== 'magia') return false;
  return { rivede: () => st.scarti.some(x => carta(x).t === 'eroe'), fuori: () => m > 1 && rompibili(st, k).length > 0, offerta: () => m > 2 && rubabili(st, k).length > 0, cambio: () => rubabili(st, k).length > 0, vento: oggetti, ridammelo: oggetti }[cod(id)]?.() ?? true;
};
const bastano = (st, k, m) => { const [, , n, c] = MOSTRI[m], q = st.sq[k].length; return c ? st.capi[k] === c ? q > 0 : q > 1 && st.sq[k].some(e => classe(e) === c) : q >= n; };
const bloccato = e => e.o && cod(e.o) === 'febbre';

// ---- scegliere. o: t (cosa: chi, eroi, miei, mano, carte, coperte, guarda, sino), chi (i posti), min, max, testo, verbo, r (la risposta va a R[r]), a, l
const lista = (st, k, o = st.ora) => ({ mano: () => st.segreto.mani[k], miei: () => eroiDi(st, k), coperte: () => st.segreto.l, guarda: () => ['ok'], sino: () => ['si', 'no'] }[o.t] || (() => o.l))();
const chiedi = (st, o, coperte) => {
  const S = st.segreto; S.l = coperte || null; S.risp = {};
  o = { min: 1, max: 1, a: [], ...o, fatti: [] };
  // chi non ha niente da scegliere ha già risposto; chi è uscito dalla stanza prende le prime
  o.chi.forEach(k => { const l = lista(st, k, o); if (!l.length || !o.sempre && l.length <= o.min || via(st, k)) { S.risp[k] = l.slice(0, o.min); o.fatti.push(k); } });
  st.ora = o;
  return aspetta(st);
};
const aspetta = st => {
  const m = g.mancano({ ...st, fase: 'scelta' });
  if (!m.length) { const o = st.ora, S = st.segreto, r = S.risp; st.ora = null; o.chi.forEach(k => { if (r[k].length || !o.min) R[o.r](st, k, r[k], o); }); S.l = null; return false; }
  st.fase = 'scelta'; st.tocca = st.cfg.tel && m.length > 1 ? undefined : m[0]; st.segreto.fine = null;
  return true;
};
const uno = (st, k, quale) => altri(st, k).filter(j => quale === 'mano' ? st.segreto.mani[j].length : quale === 'eroi' ? st.sq[j].length && !st.scudo[j].r : true);

// ---- i passi. Torna true se bisogna aspettare qualcuno
const OP = {
  pesca: (st, k, io, n) => { const l = pesca(st, k, n); if (l.length) dice(st, `${lui(st, k)} pesca ${l.length > 1 ? `*${l.length}* carte` : '*una* carta'}`); },
  finoA: (st, k, io, n) => { const q = n - st.segreto.mani[k].length; if (q > 0) OP.pesca(st, k, io, q); },
  piu: (st, k, io, n) => { st.piu[k] += n; dice(st, `${lui(st, k)}: *+${n}* a tutti i tiri di questo turno`); },
  scudo: (st, k, io, q) => { st.scudo[k][q] = 1; dice(st, `Gli eroi di ${lui(st, k)} ${q === 'r' ? 'non si rubano' : 'non vanno a casa'} fino al suo turno`); },
  sicuro: (st, k) => { st.sicuro = k; dice(st, `In questo turno nessuno può sfidare ${lui(st, k)}`); },
  chi: (st, k, io, quale) => { const l = uno(st, k, quale); st.x = null; if (!l.length) { dice(st, `${nome(io)} ci prova, ma non c'è nessuno`); return; } return chiedi(st, { t: 'chi', chi: [k], l, testo: `${carta(io).n}: con chi?`, d: io, r: 'chi' }); },
  scambio: (st, k) => { const S = st.segreto, x = st.x; if (x === null) return; [S.mani[k], S.mani[x]] = [S.mani[x], S.mani[k]]; S.nuove[k] = [...S.mani[k]]; S.nuove[x] = [...S.mani[x]]; dice(st, `${lui(st, k)} e ${lui(st, x)} si scambiano *tutta la mano*`); },
  ruba1: (st, k, io, t) => { const id = OP.unaDa(st, k); if (id && carta(id).t === t) poi(st, ['gratis', k, io, id]); },
  ancora: (st, k, io, t) => { const id = OP.unaDa(st, k); if (id && carta(id).t === t) { dice(st, `Era ${{ eroe: 'un *eroe*', sfida: 'una *sfida*' }[t]}: ${lui(st, k)} ne pesca un'altra`); OP.unaDa(st, k); } },
  unaDa: (st, k) => { const x = st.x; if (x === null || !st.segreto.mani[x].length) return; const id = aCaso(st, x); dai(st, id, x, k); dice(st, `${lui(st, k)} pesca dalla mano di ${lui(st, x)}`); return id; },
  rubaMano: (st, k, io, n, scarta) => { const l = Array.from({ length: n }, () => OP.unaDa(st, k)).filter(Boolean); if (l.length > 1) dice(st, `${lui(st, k)} pesca *${l.length}* carte dalla mano di ${lui(st, st.x)}`); if (scarta && l.length) return chiedi(st, { t: 'coperte', chi: [k], sempre: l.length > 1, testo: 'Quale scarti?', verbo: 'Scarta', r: 'scarta' }, l); },
  luiPesca: (st, k) => { if (st.x !== null) pesca(st, st.x, 1); },
  pescaSe: (st, k, io, t, ancora) => { const [id] = pesca(st, k, 1); dice(st, `${lui(st, k)} pesca *una* carta`); if (!id || carta(id).t !== t) return; if (ancora) poi(st, ['pesca', k, io, 1]); if (!st.segreto.coda.some(o => o[0] === 'gratis' && o[3] === id)) poi(st, ['gratis', k, io, id]); },
  pescaSfida: (st, k, io) => { const l = pesca(st, k, 2); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.some(id => carta(id).t === 'sfida')) { dice(st, `${lui(st, k)} mostra una *sfida* appena pescata`); poi(st, ['rompi', k, io]); } },
  pesca2Se: (st, k, io, t) => { const l = pesca(st, k, 2).filter(id => carta(id).t === t && puo(st, k, id)); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, testo: `Vuoi giocare subito ${ARTI[t]}?`, verbo: 'Gioca', r: 'gioca' }, l); },
  daMano: (st, k, io, f) => { const l = st.segreto.mani[k].filter(id => carta(id).t === f && puo(st, k, id)); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, testo: `Vuoi giocare subito ${ARTI[f]}?`, verbo: 'Gioca', r: 'gioca' }, l); },
  rompi: (st, k, io, tiene) => { const l = rompibili(st, k); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'Chi va a casa?', verbo: 'Manda a casa', r: 'rompi', a: [tiene], ruba: ha(st, k, 'gattone'), sempre: ha(st, k, 'gattone') }); dice(st, 'Non c\'è nessun eroe da mandare a casa'); },
  ruba: (st, k, io, tira) => { const l = rubabili(st, k); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'Chi viene con te?', verbo: 'Prendi', r: 'ruba', a: [tira] }); dice(st, 'Non c\'è nessun eroe da prendere'); },
  prendiDa: (st, k) => { if (st.x !== null && st.sq[st.x].length) return chiedi(st, { t: 'eroi', chi: [k], l: eroiDi(st, st.x), testo: 'Chi viene con te?', verbo: 'Prendi', r: 'ruba' }); },
  passa: (st, k, io) => { if (st.x !== null && trova(st, io)[0] === k) { cambiaSquadra(st, io, st.x); dice(st, `${nome(io)} passa con ${lui(st, st.x)}`); } },
  dallaMia: (st, k) => { if (st.x !== null) return chiedi(st, { t: 'miei', chi: [k], testo: `Chi va con ${st.nomi[st.x]}?`, verbo: 'Dai', r: 'regala' }); },
  sacrificaLui: (st, k) => { if (st.x !== null) return chiedi(st, { t: 'miei', chi: [st.x], testo: 'Quale tuo eroe va a casa?', verbo: 'Manda a casa', r: 'sacrifica' }); },
  sacrifica: (st, k, io, n) => chiedi(st, { t: 'miei', chi: [k], min: n, max: n, testo: n > 1 ? `Quali ${n} tuoi eroi vanno a casa?` : 'Quale tuo eroe va a casa?', verbo: 'Manda a casa', r: 'sacrifica' }),
  ognuno: (st, k, io, cosa, cl) => {
    const chi = altri(st, k).filter(j => !cl || quanti(st, j, cl)); st.segreto.raccolte = []; if (!chi.length) return;
    return chiedi(st, { chi, ...{ dai: { t: 'mano', testo: `Che carta dai ${T.ad(st.nomi[k])} ${st.nomi[k]}?`, verbo: 'Dai', a: [k] }, scarta: { t: 'mano', testo: 'Quale carta scarti?', verbo: 'Scarta' }, sacrifica: { t: 'miei', testo: 'Quale tuo eroe va a casa?', verbo: 'Manda a casa' } }[cosa], r: cosa });
  },
  raccogli: (st, k) => { const l = (st.segreto.raccolte || []).filter(id => st.scarti.includes(id)); if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, testo: 'Quale prendi?', verbo: 'Prendi', r: 'raccogli' }); },
  scarta: (st, k, io, n) => chiedi(st, { t: 'mano', chi: [k], min: n, max: n, testo: n > 1 ? `Scarta ${n} carte` : 'Scarta una carta', verbo: 'Scarta', r: 'scarta' }),
  scartaLui: (st, k, io, n) => { if (st.x !== null) return OP.scarta(st, st.x, io, n); },
  scartaPer: (st, k, io, n) => { if (rompibili(st, k).length && st.segreto.mani[k].length) return chiedi(st, { t: 'mano', chi: [k], min: 0, max: Math.min(n, rompibili(st, k).length), testo: 'Per ogni carta che scarti, un eroe va a casa', verbo: 'Scarta', r: 'scartaPer' }); },
  dagliScarti: (st, k, io, t) => { const l = [...new Map(st.scarti.filter(id => carta(id).t === t).map(id => [cod(id), id])).values()]; if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, testo: `Riprendi ${ARTI[t]}`, verbo: 'Prendi', r: 'raccogli' }); dice(st, `Negli scarti non c'è ${{ eroe: 'nessun eroe', oggetto: 'nessun oggetto', magia: 'nessuna magia', spinta: 'nessuna spinta' }[t]}`); },
  togliDispetto: (st, k) => { const l = st.sq[k].filter(e => e.o && carta(e.o).brutto).map(e => e.id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'A chi togli il dispetto?', verbo: 'Togli', r: 'togliOggetto' }); dice(st, 'Non c\'è nessun dispetto da togliere'); },
  unOggetto: (st, k) => { const l = st.sq.flat().filter(e => e.o).map(e => e.id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'Quale oggetto torna in mano?', verbo: 'Togli', r: 'togliOggetto' }); },
  oggettiVia: st => { posti(st).forEach(k => st.sq[k].forEach(e => { if (e.o) { st.segreto.mani[k].push(e.o); e.o = null; } })); dice(st, 'Tutti gli *oggetti* tornano in mano'); },
  cima: (st, k) => { const S = st.segreto; if (S.mazzo.length < 3) S.mazzo.unshift(...T.shuffle(st.scarti.splice(0))); const l = S.mazzo.splice(-3).reverse(); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: l.length, max: l.length, sempre: l.length > 1, ordine: true, testo: 'La prima che tocchi è tua. Le altre tornano sul mazzo, in quell\'ordine', verbo: 'Va bene così', r: 'cima' }, l); },
  guarda: (st, k) => { if (st.x === null) return; dice(st, `${lui(st, k)} guarda la mano di ${lui(st, st.x)}`); return chiedi(st, { t: 'guarda', chi: [k], sempre: true, testo: `La mano di ${st.nomi[st.x]}`, verbo: 'Ho visto', r: 'niente' }, [...st.segreto.mani[st.x]]); },
  scegli: (st, k) => { if (st.x !== null && st.segreto.mani[st.x].length) return chiedi(st, { t: 'coperte', chi: [k], sempre: true, testo: `La mano di ${st.nomi[st.x]}: scegli una carta`, verbo: 'Prendi', r: 'velluto', a: [st.x] }, [...st.segreto.mani[st.x]]); },
  daOgnuno: (st, k, io, cl) => { const l = altri(st, k).filter(j => quanti(st, j, cl) && st.segreto.mani[j].length); l.forEach(j => dai(st, aCaso(st, j), j, k)); dice(st, l.length ? `${lui(st, k)} pesca dalla mano di ${T.elenco(l.map(j => lui(st, j)))}` : `Nessun altro ha ${CLASSI[cl].n.toLowerCase()}`); },
  // ---- giocare una carta: si può sfidare, poi fa quello che deve
  gratis: (st, k, io, id) => { if (st.segreto.mani[k].includes(id) && puo(st, k, id)) return chiedi(st, { t: 'sino', chi: [k], testo: `Hai pescato ${ARTI[carta(id).t]}: vuoi giocarla subito?`.replace(/(un [eo]\w+): vuoi giocarla/, '$1: vuoi giocarlo'), verbo: 'Gioca', r: 'gioca' }, [id]); },
  dove: (st, k, io, id) => { const l = bersagli(st, k, id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, d: id, testo: `${carta(id).n}: a chi?`, verbo: 'Metti', r: 'dove', a: [id] }); },
  gioco: (st, k, io, id, su) => {
    if (!togli(st, k, id)) return;
    st.gioco = { k, id, su: su || null }; st.suono = 'tic'; dice(st, `${lui(st, k)} gioca ${nome(id)}${su ? ` su ${nome(su)}` : ''}`);
    if (st.sicuro === k || carta(id).t === 'oggetto' && ha(st, k, 'orso')) { poi(st, ['metti', k]); return; }
    st.fase = 'sfida'; st.segreto.passati = []; return finestra(st);
  },
  metti: (st, k) => {
    const { id, su } = st.gioco, c = carta(id); st.gioco = null;
    if (c.t === 'eroe') { st.sq[k].push({ id, o: null, u: false }); if (c.f.length) poi(st, ['prova', k, id]); }
    else if (c.t === 'oggetto') { const [, e] = trova(st, su); if (e && !e.o) e.o = id; else st.scarti.push(id); }
    else { st.scarti.push(id); poi(st, ...c.f.map(([o, ...a]) => [o, k, id, ...a])); if (st.capi[k] === 'm') pesca(st, k, 1); }
  },
  prova: (st, k, io) => chiedi(st, { t: 'sino', chi: [k], d: io, testo: `${carta(io).n} è in squadra: tiri subito per il suo effetto?`, verbo: 'Tira i dadi', r: 'prova', a: [io] }),
  tira: (st, k, io) => { const [j, e] = trova(st, io); if (j !== k || bloccato(e)) return; e.u = true; return tira(st, { per: 'eroe', k, id: io }); },
  attacca: (st, k, io, m) => { dice(st, `${lui(st, k)} attacca *${MOSTRI[m][0]}*`); return tira(st, { per: 'mostro', k, id: m }); }
};
// le risposte
const R = {
  niente: () => {},
  chi: (st, k, [x]) => { st.x = x; },
  scarta: (st, k, l) => { scarta(st, k, l); (st.segreto.raccolte = st.segreto.raccolte || []).push(...l); dice(st, `${lui(st, k)} scarta ${l.length > 1 ? `*${l.length}* carte` : nome(l[0])}`); },
  scartaPer: (st, k, l) => { if (!l.length) return; scarta(st, k, l); dice(st, `${lui(st, k)} scarta *${l.length}* ${l.length > 1 ? 'carte' : 'carta'}`); poi(st, ...l.map(() => ['rompi', k, null])); },
  dai: (st, k, [id], o) => { dai(st, id, k, o.a[0]); dice(st, `Tutti danno una carta a ${lui(st, o.a[0])}`); },
  sacrifica: (st, k, l) => l.forEach(id => { if (aCasa(st, id)) dice(st, `${nome(id)} di ${lui(st, k)} va a casa`); }),
  rompi: (st, k, [id, ruba], o) => {
    const [j] = trova(st, id); if (j < 0) return;
    if (ruba && !st.scudo[j].r) return R.ruba(st, k, [id], { a: [] });
    if (aCasa(st, id, o.a[0] ? k : undefined)) { dice(st, `${lui(st, k)} manda a casa ${nome(id)} di ${lui(st, j)}`); if (ha(st, j, 'geco')) pesca(st, j, 1); }
    st.suono = 'no';
  },
  ruba: (st, k, [id], o) => { const [j] = trova(st, id); if (j < 0) return; cambiaSquadra(st, id, k); st.suono = 'si'; dice(st, `${nome(id)} lascia ${lui(st, j)} e va con ${lui(st, k)}`); if (o.a[0] && carta(id).f.length) poi(st, ['tira', k, id]); },
  regala: (st, k, [id]) => { cambiaSquadra(st, id, st.x); dice(st, `${nome(id)} va con ${lui(st, st.x)}`); },
  raccogli: (st, k, [id]) => { const i = st.scarti.indexOf(id); if (i < 0) return; st.scarti.splice(i, 1); st.segreto.mani[k].push(id); st.segreto.nuove[k].push(id); dice(st, `${lui(st, k)} riprende ${nome(id)} dagli scarti`); },
  velluto: (st, k, [id], o) => { dai(st, id, o.a[0], k); dice(st, `${lui(st, k)} sceglie una carta dalla mano di ${lui(st, o.a[0])}`); },
  cima: (st, k, [id, ...l]) => { const S = st.segreto; S.mani[k].push(id); S.nuove[k].push(id); S.mazzo.push(...l.reverse()); dice(st, `${lui(st, k)} guarda le prime carte del mazzo e ne tiene una`); },
  togliOggetto: (st, k, [id]) => { const [j, e] = trova(st, id); if (!e || !e.o) return; st.segreto.mani[j].push(e.o); dice(st, `${nome(e.o)} torna in mano a ${lui(st, j)}`); e.o = null; },
  gioca: (st, k, [x]) => { const id = x === 'si' ? st.segreto.l[0] : x; if (x === 'no' || !id) return; poi(st, carta(id).t === 'oggetto' ? ['dove', k, null, id] : ['gioco', k, null, id]); },
  dove: (st, k, [su], o) => { poi(st, ['gioco', k, null, o.a[0], su]); },
  prova: (st, k, [x], o) => { if (x === 'si') poi(st, ['tira', k, o.a[0]]); }
};

// ---- i dadi e chi ci mette le mani
const dueDadi = () => [1 + T.rnd(6), 1 + T.rnd(6)];
const tira = (st, t) => { st.tiro = { ...t, d: dueDadi(), d2: t.j === undefined ? null : dueDadi(), mod: [] }; st.fase = 'tiro'; st.suono = 'tic'; st.segreto.passati = []; return finestra(st); };
// quanto aggiunge ognuno al suo tiro: [perché, quanto]
const bonus = (st, k, per, id) => {
  const l = [], e = per === 'eroe' && trova(st, id)[1], o = e && e.o ? cod(e.o) : '', c = st.capi[k], piu = (x, v) => l.push([x, v]);
  if (st.piu[k]) piu('✨', st.piu[k]);
  if (ha(st, k, 'minestrone')) piu('🥘', 1);
  if (per === 'eroe') { if (c === 'b') piu('🎼', 1); if (ha(st, k, 'drago')) piu('🐉', 1); if (o === 'medaglia') piu('🏅', 2); if (o === 'scarpe') piu('👞', -2); }
  if (per === 'mostro' && c === 'p') piu('📯', 1);
  if (per === 'sfida') { if (c === 'c') piu('👨‍🍳', 2); if (ha(st, k, 'pollo')) piu('🐔', 1); }
  return l;
};
const tiraChi = (t, s) => s ? t.j : t.k, somma = l => l.reduce((a, b) => a + b, 0);
const totale = (st, s = 0) => { const t = st.tiro; return somma(s ? t.d2 : t.d) + somma(bonus(st, tiraChi(t, s), t.per, t.id).map(x => x[1])) + somma(t.mod.filter(m => m[2] === s).map(m => m[1])); };
// com'è andata: si, no, male (il mostro si arrabbia). Con dei punti in più, per sapere se una spinta può ancora cambiare qualcosa
const esito = (st, q = 0) => {
  const t = st.tiro, v = totale(st) + q;
  if (t.per === 'eroe') return v >= carta(t.id).r ? 'si' : 'no';
  if (t.per === 'sfida') return totale(st, 1) >= v ? 'no' : 'si';
  const [, , , , alto, basso, , , giu] = MOSTRI[t.id]; return giu ? v <= alto ? 'si' : v >= basso ? 'male' : 'no' : v >= alto ? 'si' : v <= basso ? 'male' : 'no';
};
const spinte = (st, k) => st.segreto.mani[k].filter(id => carta(id).t === 'spinta'), extra = (st, k, v) => st.capi[k] === 'n' ? Math.sign(v) : 0;
// chi può ancora dire la sua: chi ha una sfida, o una spinta se tutte insieme possono cambiare com'è andata
const possono = st => {
  const S = st.segreto, chi = posti(st).filter(k => !via(st, k) && !S.passati.includes(k));
  if (st.fase === 'sfida') return chi.filter(k => k !== st.gioco.k && S.mani[k].some(id => cod(id) === 'sfida'));
  let su = 0, giu = 0; chi.forEach(k => spinte(st, k).forEach(id => { const v = carta(id).v.map(x => x + extra(st, k, x)); su += Math.max(0, ...v); giu += Math.min(0, ...v); })); if (st.tiro.per === 'sfida') { const x = su - giu; su = x; giu = -x; }
  const ora = esito(st); return ora === esito(st, su) && ora === esito(st, giu) ? [] : chi.filter(k => spinte(st, k).length);
};
const TEMPO = { sfida: 7000, tiro: 8000 }, GUARDA = { sfida: 1000, tiro: 2100 };   // quanto si aspetta chi può; quanto si vede comunque
const finestra = st => {
  const S = st.segreto, chi = st.cfg.tel ? possono(st) : [], t = Date.now(); st.tocca = st.turno; st.chiede = null; S.da = t;
  // se nessuno può fare niente si aspetta un po' lo stesso, ogni volta diverso: non si deve capire chi ha le carte
  S.fine = st.cfg.tel ? t + (chi.length ? TEMPO[st.fase] : GUARDA[st.fase] + (st.fase === 'sfida' ? T.rnd(1200) : 0)) : null;
  return true;
};
const chiudi = st => {
  const S = st.segreto; S.fine = null; st.chiede = null; S.passati = [];
  if (st.fase === 'sfida') { poi(st, ['metti', st.gioco.k]); return avanti(st); }
  const t = st.tiro, k = t.k, r = esito(st), v = totale(st), c = t.per !== 'mostro' && carta(t.id);
  if (t.per === 'eroe') {
    const e = trova(st, t.id)[1], o = e && e.o ? cod(e.o) : '', si = r === 'si';
    st.suono = si ? 'si' : 'no'; dice(st, `${nome(t.id)} fa *${v}*: ${si ? 'ce la fa!' : `ci voleva ${c.r}`}`);
    st.tiro = null;
    if (si) { if (o === 'multa') poi(st, ['scarta', k, t.id, 1]); if (ha(st, k, 'caprone')) pesca(st, k, 1); poi(st, ...c.f.map(([q, ...a]) => [q, k, t.id, ...a])); }
    else if (o === 'gettone') pesca(st, k, 1);
  } else if (t.per === 'sfida') {
    const w = totale(st, 1); st.suono = r === 'si' ? 'si' : 'no'; st.tiro = null;
    dice(st, r === 'si' ? `*${v}* a ${w}: ${lui(st, k)} vince la sfida, ${nome(t.id)} resta` : `*${v}* a ${w}: ${lui(st, t.j)} vince la sfida, ${nome(t.id)} si butta`);
    if (r === 'si') poi(st, ['metti', k]); else { st.scarti.push(t.id); st.gioco = null; }
  } else {
    const [n, , , , , , pena] = MOSTRI[t.id]; st.tiro = null; st.suono = { si: 'vince', no: 'tempo', male: 'boom' }[r];
    if (r === 'si') { st.vinti[k].push(t.id); const i = st.tana.indexOf(t.id), x = S.tana.pop(); if (x) st.tana[i] = x; else st.tana.splice(i, 1); dice(st, `*${v}*! ${lui(st, k)} batte *${n}*`); }
    else if (r === 'male') { poi(st, [pena[0] === 'm' ? 'sacrifica' : 'scarta', k, null, +pena[1]]); dice(st, `*${v}*: *${n}* si arrabbia con ${lui(st, k)}`); }
    else dice(st, `*${v}*: *${n}* resta lì, e non succede niente`);
  }
  return avanti(st);
};

// ---- il giro
const avanti = st => {
  const S = st.segreto;
  for (;;) {
    const w = posti(st).filter(k => st.vinti[k].length >= 3); if (w.length) { st.come = 'mostri'; S.fine = null; conta(st); return T.tavolo.finita(st, w); }
    const o = S.coda.shift(); if (!o) break;
    if (OP[o[0]](st, ...o.slice(1)) === true) { conta(st); return true; }
  }
  Object.assign(st, { fase: 'turno', tocca: st.turno, ora: null, tiro: null, gioco: null, x: null, chiede: null }); S.fine = null;
  if (st.pa < 1) return finisci(st);
  conta(st); return true;
};
const azioni = (st, k) => ha(st, k, 'gelatina') ? 4 : 3;
const comincia = (st, k) => {
  Object.assign(st, { turno: k, tocca: k, fase: 'turno', pa: azioni(st, k), sicuro: null, capoU: false }); st.scudo[k] = {}; st.piu[k] = 0; st.sq[k].forEach(e => { e.u = false; }); st.segreto.nuove[k] = []; if (k === st.primoDi) st.giri++;
  conta(st); return true;
};
const finisci = st => {
  const k = st.turno; st.piu[k] = 0; st.sicuro = null; st.segreto.coda = [];
  if (classi(st, k).size >= serve()) { st.come = 'classi'; conta(st); return T.tavolo.finita(st, [k]); }
  return comincia(st, T.dopo(st, k));
};

const buoni = (l, tra) => Array.isArray(l) && new Set(l).size === l.length && l.every(x => tra.includes(x));
g.mossa = (st, j, x) => {
  const S = st.segreto, f = st.fase, solo = j === null, salta = x === 'salta', [che, a1, a2, a3] = Array.isArray(x) ? x : [x];
  let k = solo || j < 0 ? st.tocca : j;
  if (f === 'fine') return;
  if (f === 'capi') {
    const l = liberi(st); if (!salta && (!T.tua(st, j) || che !== 'capo' || !l.includes(a1))) return;
    st.capi[k] = salta ? l[0] : a1; st.suono = 'tic'; dice(st, `${lui(st, k)} ha scelto *${CLASSI[st.capi[k]].capo[0]}*`);
    const p = T.dopo(st, k, q => !st.capi[q]); if (!st.capi[p]) { st.tocca = p; return true; }
    posti(st).forEach(q => { if (!st.capi[q]) st.capi[q] = liberi(st)[0]; }); st.primo = null; st.ha = null; st.suono = 'vince';
    return comincia(st, k);   // come nella scatola: comincia chi ha scelto per ultimo
  }
  if (f === 'sfida' || f === 'tiro') {
    if (x === 'tempo' || salta) return st.cfg.tel ? chiudi(st) : undefined;
    // un telefono solo: si vedono tutti, chi vuole dire la sua tocca il suo nome e prende il telefono
    if (solo && st.chiede === null) { if (che === 'avanti') return chiudi(st); if (che !== 'io' || !posti(st).includes(a1) || f === 'sfida' && a1 === st.gioco.k) return; st.chiede = st.tocca = a1; return true; }
    if (solo && st.ha !== k) { if (che !== 'vedi') return; st.ha = k; return true; }
    if (che === 'passo') { if (solo) { st.chiede = null; st.tocca = st.turno; return true; } if (S.passati.includes(k)) return; S.passati.push(k); if (!possono(st).length) S.fine = Math.max(Date.now() + 350, S.da + GUARDA[f]); return 'resta'; }
    if (f === 'sfida') {
      const id = S.mani[k].find(c => cod(c) === 'sfida'); if (che !== 'sfida' || k === st.gioco.k || !id) return;
      togli(st, k, id); st.scarti.push(id); dice(st, `${lui(st, k)} sfida ${lui(st, st.gioco.k)}!`);
      if (ha(st, st.gioco.k, 'pipistrello')) poi(st, ['scarta', k, null, 1]);
      tira(st, { per: 'sfida', k: st.gioco.k, j: k, id: st.gioco.id }); conta(st);
      return true;
    }
    const v = carta(String(a1))?.v?.[a2], t = st.tiro, lato = t.per === 'sfida' && a3 === 1 ? 1 : 0;
    if (che !== 'sp' || !v || !togli(st, k, a1)) return;
    const w = v + extra(st, k, v), di = tiraChi(t, lato); st.scarti.push(a1); t.mod.push([k, w, lato]); if (di !== k && ha(st, di, 'zanzare')) t.mod.push([di, 1, lato]);
    dice(st, `${lui(st, k)}: *${segno(w)}* al tiro di ${lui(st, di)}`); st.suono = 'tic'; posti(st).forEach(q => { if (ha(st, q, 'biscia')) pesca(st, q, 1); });
    S.passati = []; finestra(st); conta(st);
    return solo ? true : 'resta';
  }
  if (x === 'tempo') return;
  if (f === 'scelta') {
    const o = st.ora;
    if (salta) { g.mancano(st).forEach(q => { S.risp[q] = lista(st, q).slice(0, o.min); o.fatti.push(q); }); return aspetta(st) || avanti(st); }
    if (solo && st.ha !== k && coperta(o)) { if (x !== 'vedi') return; st.ha = k; return true; }
    if (che !== 's' || !g.mancano(st).includes(k)) return;
    const l = lista(st, k), ruba = o.ruba && a2 === 'ruba', min = Math.min(o.min, l.length); if (!buoni(a1, l) || a1.length < min || a1.length > o.max) return;
    S.risp[k] = ruba ? [...a1, 'ruba'] : a1; o.fatti.push(k); const altriAncora = g.mancano(st).length > 0;
    if (aspetta(st)) { conta(st); return st.cfg.tel && altriAncora ? 'resta' : true; }
    return avanti(st);
  }
  // il turno
  if (salta) return finisci(st);
  if (solo && st.ha !== k) { if (x !== 'vedi') return; st.ha = k; return true; }
  if (k !== st.turno) return;
  const costa = { pesca: 1, gioca: 1, usa: 1, capo: 1, mostro: 2, cambia: 3, fine: 0 }[che], e = che === 'usa' && st.sq[k].find(q => q.id === a1);
  if (costa === undefined || st.pa < costa) return;
  if (che === 'fine') return finisci(st);
  if (che === 'gioca' && (!S.mani[k].includes(a1) || !puo(st, k, a1) || carta(a1).t === 'oggetto' && !bersagli(st, k, a1).includes(a2))) return;
  if (che === 'usa' && (!e || e.u || bloccato(e) || !carta(a1).f.length)) return;
  if (che === 'mostro' && (!st.tana.includes(a1) || !bastano(st, k, a1))) return;
  if (che === 'capo' && (st.capi[k] !== 'f' || st.capoU || !uno(st, k, 'mano').length)) return;
  st.pa -= costa; S.nuove[k] = []; S.coda = [];
  if (che === 'pesca') OP.pesca(st, k, null, 1);
  if (che === 'cambia') { scarta(st, k, [...S.mani[k]]); pesca(st, k, 5); dice(st, `${lui(st, k)} cambia *tutta la mano*`); }
  if (che === 'gioca') poi(st, ['gioco', k, null, a1, carta(a1).t === 'oggetto' ? a2 : null]);
  if (che === 'usa') poi(st, ['tira', k, a1]);
  if (che === 'mostro') poi(st, ['attacca', k, null, a1]);
  if (che === 'capo') { st.capoU = true; S.coda.unshift(['chi', k, 'volpone', 'mano'], ['unaDa', k]); }
  return avanti(st);
};
// le scelte in cui si vedono carte coperte: con un telefono solo prima si passa di mano
const coperta = o => ['mano', 'coperte', 'guarda'].includes(o.t) || o.t === 'sino' && o.r === 'gioca';
CARTE.volpone = { t: 'capo', n: 'Il Volpone', i: '🦊' };   // solo per dire chi sta agendo
// ---- come si vede
const nomeH = (st, k) => T.esc(st.nomi[k]), num = n => n > 1 ? `${n} azioni` : '1 azione';
const faccia = (id, o = {}) => {
  const c = carta(id), dis = c.t === 'eroe' ? `<span class="er-r">${c.r}+</span><span class="er-e">${c.i}</span><span class="er-k">${CLASSI[c.cl].i}</span>` : c.t === 'spinta' ? `<span class="er-v">${c.v.map(v => `<u>${segno(v)}</u>`).join('')}</span>` : `<span class="er-e">${c.i}</span>${c.costume ? '<span class="er-k">👔</span>' : ''}`;
  return T.tavolo.carta(c.s || c.n, `${dis}${o.con ? `<span class="er-o">${carta(o.con).i}</span>` : ''}`, c.c, { c: id, ...o, classe: `er${c.brutto ? ' brutta' : ''}${o.piano ? ' tieni' : ''}` });
};
const ORDINE = ['eroe', 'oggetto', 'magia', 'spinta', 'sfida'], ordina = l => [...l].sort((a, b) => ORDINE.indexOf(carta(a).t) - ORDINE.indexOf(carta(b).t) || (carta(a).cl || '').localeCompare(carta(b).cl || '') || a.localeCompare(b));
const ventaglio = (l, f) => `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${ordina(l).map(id => faccia(id, { tasto: true, ...f(id) })).join('')}</div>`;
const diario = (st, n = 2) => `<div class="af-log" data-vivo>${st.log.slice(0, n).map(x => `<p>${T.detto(x)}</p>`).join('')}</div>`;
// un eroe in squadra: disegno, numero, l'oggetto. Spento: per questo turno ha già tirato
const pezzo = (e, si) => { const c = carta(e.id); return `<button class="er-p${e.u ? ' usato' : ''}${si ? ' si' : ''}" data-e="${e.id}" aria-pressed="false" aria-label="${c.n}, ${c.r} o più" style="--c:var(--${CLASSI[classe(e)].c})"><span>${c.i}</span><b>${c.r}+</b>${e.o ? `<i>${carta(e.o).i}</i>` : ''}</button>`; };
const ilCapo = (st, k, si) => { const c = st.capi[k]; return c ? `<button class="er-p capo${si ? ' si' : ''}" data-e="capo" aria-pressed="false" aria-label="${CLASSI[c].capo[0]}" style="--c:var(--${CLASSI[c].c})"><span>${CLASSI[c].capo[1]}</span><b>Capo</b></button>` : ''; };
const trofeo = m => `<button class="er-p trofeo" data-e="t:${m}" aria-pressed="false" aria-label="${MOSTRI[m][0]}"><span>${MOSTRI[m][1]}</span><b>Vinto</b></button>`;
const mostro = (st, m, k, si) => { const [n, i, q, c, alto, , , , giu] = MOSTRI[m], ok = k !== null && k !== undefined && bastano(st, k, m); return `<button class="er-m${si ? ' si' : ''}${ok ? ' ok' : ''}" data-m="${m}" aria-pressed="false" aria-label="${n}"><span>${i}</span><b>${alto}${giu ? '−' : '+'}</b><i>${c ? `${CLASSI[c].i} + 1` : q > 1 ? `${q} eroi` : '1 eroe'}</i></button>`; };
const segni = (st, k) => { const s = classi(st, k); return `<span class="er-cl">${FILA.map(c => `<i class="${s.has(c) ? 'si' : ''}" style="--c:var(--${CLASSI[c].c})">${CLASSI[c].i}</i>`).join('')}</span>`; };
const riga = (st, k, io) => `<button class="af-g er-g${k === st.turno && st.fase !== 'fine' ? ' y' : ''}${io ? ' io' : ''}" data-tav="${k}" aria-label="La squadra di ${nomeH(st, k)}"><b>${nomeH(st, k)}</b><span class="er-tr">${st.vinti[k].map(m => MOSTRI[m][1]).join('')}</span><span class="num tv-q" aria-label="${st.quante[k]} carte">${st.quante[k]}</span>${segni(st, k)}</button>`;
const tavola = (st, io) => { const n = st.nomi.length; return `<div class="af-tav er-tav" data-vivo>${posti(st).map(i => (io + i) % n).map(k => riga(st, k, k === io)).join('')}</div>`; };
const pena = m => { const p = MOSTRI[m][6]; return p[0] === 'm' ? p[1] > 1 ? 'due tuoi eroi vanno a casa' : 'un tuo eroe va a casa' : `scarti ${p[1] > 1 ? 'due carte' : 'una carta'}`; };
const servono = m => { const [, , q, c] = MOSTRI[m]; return c ? `un ${CLASSI[c].u} e un altro eroe`.replace('un nonna', 'una nonna') : q > 1 ? `${['', '', 'due', 'tre', 'quattro'][q]} eroi` : 'un eroe'; };
const diMostro = m => { const [, , , , alto, basso, , premio, giu] = MOSTRI[m]; return `Servono <b>${servono(m)}</b>. Con <b>${alto} o ${giu ? 'meno' : 'più'}</b> lo batti, con <b>${basso} o ${giu ? 'più' : 'meno'}</b> ${pena(m)}.<br>Premio: ${premio}`.replace('Servono <b>un eroe', 'Serve <b>un eroe'); };
// quante volte su cento riesce, con i punti che si hanno già
const riesce = (st, k, per, id) => { const q = somma(bonus(st, k, per, id).map(x => x[1])), [alto, giu] = per === 'eroe' ? [carta(id).r] : [MOSTRI[id][4], MOSTRI[id][8]]; let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (giu ? a + b + q <= alto : a + b + q >= alto) n++; return Math.round(n / .36); };
const daVicino = (e, extra = '') => { const c = carta(e.id); return `<div>${faccia(e.id, { con: e.o })}<p><b>${c.n}</b>${c.d}${e.o ? `<br>${carta(e.o).i} ${carta(e.o).d}` : ''}${extra}</p></div>`; };
const apriSquadra = (st, k) => { const c = st.capi[k] && CLASSI[st.capi[k]]; T.sheet(`<h3>${nomeH(st, k)}</h3><div class="tv-guida">${c ? `<div><span class="er-p capo" style="--c:var(--${c.c})"><span>${c.capo[1]}</span><b>Capo</b></span><p><b>${c.capo[0]}</b>${c.capo[2]}</p></div>` : ''}${st.vinti[k].map(m => `<div><span class="er-p trofeo"><span>${MOSTRI[m][1]}</span><b>Vinto</b></span><p><b>${MOSTRI[m][0]}</b>${MOSTRI[m][7]}</p></div>`).join('')}${st.sq[k].map(e => daVicino(e)).join('')}</div>${st.sq[k].length ? '' : '<p>Ancora nessun eroe.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[k]); };
const alto = el => {
  el.querySelector('.stage').classList.add('alto');
  const t = el.querySelector('.er-tav'); if (t) t.addEventListener('click', e => { const b = e.target.closest('[data-tav]'), v = T.scena.vista(); if (b && v) apriSquadra(v.st, +b.dataset.tav); });
};
// gli eroi tra cui scegliere, divisi per chi li ha; tanti: in piccolo
const perSquadra = (st, l) => posti(st).filter(k => st.sq[k].some(e => l.includes(e.id))).map(k => { const q = st.sq[k].filter(e => l.includes(e.id)); return `<p class="af-di">Di <b>${nomeH(st, k)}</b></p>${l.length > 8 ? `<div class="er-mia" style="--n:6">${q.map(e => pezzo({ ...e, u: false }, true).replace('data-e=', 'data-c=')).join('')}</div>` : `<div class="tv-mano af-mano er-mano">${q.map(e => faccia(e.id, { tasto: true, si: true, con: e.o })).join('')}</div>`}`; }).join('');
const blocca = el => el.querySelectorAll('.actions button').forEach(b => { b.disabled = true; b.dataset.fermo = 1; });
const inMostra = (st, id, sotto = '') => { const c = carta(id); return `<div class="er-gioco">${faccia(id)}<p><b>${c.n}</b>${c.d}${sotto}</p></div>`; };

// i dadi: chi tira, cosa ci vuole, com'è messo adesso
const lato = (st, s) => {
  const t = st.tiro, k = tiraChi(t, s), extra = [...bonus(st, k, t.per, t.id).map(([x, v]) => `${x} ${segno(v)}`), ...t.mod.filter(m => m[2] === s).map(m => segno(m[1]))];
  return `<div class="er-lato">${t.per === 'sfida' ? `<b>${nomeH(st, k)}</b>` : ''}<span class="er-dadi">${(s ? t.d2 : t.d).map(v => T.dado(v)).join('')}</span>${extra.length ? `<span class="er-piu">${extra.map(x => `<i>${x}</i>`).join('')}</span>` : ''}<em>${totale(st, s)}</em></div>`;
};
const ilTiro = st => {
  const t = st.tiro, r = esito(st), c = t.per !== 'mostro' && carta(t.id), m = t.per === 'mostro' && MOSTRI[t.id], io = nomeH(st, t.k);
  const come = t.per === 'sfida' ? r === 'si' ? `Così vince ${io}` : `Così vince ${nomeH(st, t.j)}` : { si: t.per === 'eroe' ? 'Così ce la fa!' : 'Così lo batte!', no: t.per === 'eroe' ? 'Così non basta' : 'Così non succede niente', male: 'Così si arrabbia!' }[r];
  return `<div class="er-tiro"><p class="er-per"><span>${m ? m[1] : c.i}</span><b>${m ? m[0] : c.n}</b>${t.per === 'eroe' ? `<em>${c.r}+</em>` : m ? `<em>${m[4]}${m[8] ? '−' : '+'}</em>` : ''}</p>${t.per === 'sfida' ? '' : `<p class="er-cosa">${m ? `Se si arrabbia, ${pena(t.id).replace('un tuo eroe', 'un eroe').replace('due tuoi eroi', 'due eroi').replace('scarti', 'si scartano')}` : c.d}</p>`}
    <div class="er-lati${t.d2 ? ' due' : ''}">${lato(st, 0)}${t.d2 ? lato(st, 1) : ''}</div><p class="er-come ${r === 'si' ? 'si' : 'no'}">${come}</p></div>`;
};
// i tasti delle spinte che uno ha in mano, su un tiro o su uno dei due
const tastiSpinte = (st, m, s, k) => [...new Map(m.filter(id => carta(id).t === 'spinta').flatMap(id => carta(id).v.map((v, i) => [v + extra(st, k, v), [id, i]]))).entries()].sort((a, b) => b[0] - a[0]).map(([v, [id, i]]) => `<button class="btn ${v > 0 ? 'su' : 'giu'}" data-sp="${id}|${i}|${s}">${segno(v)}</button>`).join('');
const spingi = (st, m, k) => st.tiro.per === 'sfida' ? [0, 1].map(s => `<div class="er-sp"><b>${nomeH(st, tiraChi(st.tiro, s))}</b>${tastiSpinte(st, m, s, k)}</div>`).join('') : `<div class="er-sp">${tastiSpinte(st, m, 0, k)}</div>`;
const gira = (el, st, nuovo) => { if (nuovo && st.tiro && !st.tiro.mod.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.querySelectorAll('.er-dadi').forEach(d => d.classList.add('gira')); };

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const w = st.vince[0], [a, b, m] = T.tavolo.vinta(st, `<p class="nota">${st.come === 'mostri' ? `Tre mostri battuti: ${st.vinti[w].map(x => MOSTRI[x][1]).join(' ')}` : 'Con tutte le classi in squadra'}</p>${tavola(st, w)}`, capo);
    return [a, b, el => { m(el); alto(el); }];
  }
  const solo = j === null, k = solo ? st.tocca : j, mio = st.mio || { m: [], nuove: [], l: null }, m = mio.m, f = st.fase, io = k ?? st.turno, tav = tavola(st, solo ? st.turno ?? 0 : j), sp = n => m.some(id => carta(id).t === n);
  if (f === 'capi') {
    const mia = T.tua(st, j), l = FILA.filter(c => !st.capi.includes(c) && (c !== 'f' || st.nomi.length > 2));
    return [`${turno(mia, mia ? solo ? `${nomeH(st, k)}, scegli il capo` : 'Scegli il tuo capo' : `Sceglie ${nomeH(st, st.tocca)}`)}${diario(st, 1)}<div class="er-capi">${l.map(c => { const { capo: [n, i, d], c: col } = CLASSI[c]; return `<button data-k="${c}" aria-pressed="false" style="--c:var(--${col})"${mia ? '' : ' disabled'}><i>${i}</i><span><b>${n}</b><small>${d}</small></span></button>`; }).join('')}</div>`,
      mia ? '<button class="btn big" id="ok" disabled>Tocca un capo</button>' : T.toccaRiga(st), (el, manda) => {
        alto(el); const ok = el.querySelector('#ok'), b = el.querySelectorAll('[data-k]'); let su = null; if (!ok) return;
        b.forEach(x => x.onclick = () => { su = x.dataset.k; b.forEach(y => y.setAttribute('aria-pressed', y === x)); T.tone(520, .05); ok.disabled = false; ok.textContent = 'Scegli questo'; }); ok.onclick = () => { blocca(el); manda(['capo', su]); };
      }];
  }
  if (f === 'sfida' || f === 'tiro') {
    const sf = f === 'sfida', q = st.gioco, chi = sf ? nomeH(st, q.k) : nomeH(st, st.tiro.k), su = sf && q.su ? `<br>Su <b>${carta(q.su).n}</b> di ${nomeH(st, trova(st, q.su)[0])}` : '';
    const sopra = sf ? `${turno(false, `${chi} gioca una carta`)}${inMostra(st, q.id, su)}` : `${turno(false, st.tiro.per === 'sfida' ? 'Che sfida!' : `Tira ${chi}`)}${ilTiro(st)}${st.tiro.mod.length ? diario(st, 1) : ''}`;
    const posso = sf ? k !== q.k && sp('sfida') : sp('spinta'), tuo = solo ? st.chiede !== null : posso && !mio.passo;
    const mount = (el, manda, nuovo) => { alto(el); gira(el, st, nuovo); if (nuovo && tuo && !solo) T.buzz(40); el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const [id, i, s] = b.dataset.sp.split('|'); blocca(el); manda(['sp', id, +i, +s]); }); el.querySelectorAll('[data-io]').forEach(b => b.onclick = () => manda(['io', +b.dataset.io])); };
    if (solo && st.chiede === null) return [`${sopra}${tav}`, `${spiega(sf ? 'Qualcuno la <b>sfida</b>? Tocca il suo nome.' : 'Qualcuno dà una <b>spinta</b>? Tocca il suo nome.')}<div class="er-chi">${posti(st).filter(x => !sf || x !== q.k).map(x => `<button class="btn alt" data-io="${x}">${nomeH(st, x)}</button>`).join('')}</div><button class="btn big" id="ok" data-x="avanti">${sf ? 'Nessuno: avanti' : 'Va bene così'}</button>`, mount];
    if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [a, b]; }
    if (!tuo) return [`${sopra}${tav}`, `<p class="tocca">${mio.passo ? 'Hai lasciato stare' : sf ? 'Qualcuno la sfida?' : 'Qualcuno dà una spinta?'}</p>`, mount];
    return [`${sopra}${tav}`, `${mio.fine ? `<div class="er-tempo"><i style="animation-duration:${Math.max(300, mio.fine - st.adesso)}ms"></i></div>` : ''}${posso ? sf ? `${spiega('Tirate i dadi tutti e due. <b>A parità vinci tu</b>, e la carta si butta.')}<button class="btn big vieta" id="sf" data-x="sfida">Sfida!</button>` : spingi(st, m, k) : spiega(sf ? 'Non hai nessuna sfida in mano.' : 'Non hai nessuna spinta in mano.')}<button class="btn alt" id="no" data-x="passo">${posso ? 'Lascio stare' : 'Torna indietro'}</button>`, mount];
  }
  if (f === 'scelta') {
    const o = st.ora, chi = g.mancano(st), mia = solo || chi.includes(j), testo = T.esc(o.testo), quale = o.d ? inMostra(st, o.d) : '';
    if (!mia) return [`${turno(false, chi.length > 1 ? 'Scelgono gli altri' : `Sceglie ${nomeH(st, chi[0])}`)}${diario(st, 3)}${carta(o.d || '')?.t === 'capo' ? '' : quale}${tav}`, T.contano(st, chi, '')];
    if (solo && coperta(o) && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [`${a}${diario(st, 2)}`, b]; }
    const l = o.t === 'mano' ? m : o.t === 'miei' ? eroiDi(st, k) : o.t === 'coperte' || o.t === 'guarda' || o.t === 'sino' ? mio.l || [] : o.l, min = Math.min(o.min, l.length), cima = `${turno(true, solo ? nomeH(st, k) : 'Scegli tu!')}<p class="er-dom">${testo}</p>`;
    if (o.t === 'sino') return [`${cima}${o.d ? quale : l[0] ? inMostra(st, l[0]) : ''}${o.r === 'prova' ? `<p class="nota">Riesce il <b>${riesce(st, k, 'eroe', o.d)}%</b> delle volte</p>` : ''}${diario(st, 1)}${tav}`, `<button class="btn big" id="ok">${o.verbo}</button><button class="btn alt" id="no">No, dopo</button>`, (el, manda) => { alto(el); el.querySelector('#ok').onclick = () => { blocca(el); manda(['s', ['si']]); }; el.querySelector('#no').onclick = () => { blocca(el); manda(['s', ['no']]); }; }];
    if (o.t === 'guarda') return [`${cima}<div class="tv-mano af-mano er-mano">${ordina(l).map(id => faccia(id)).join('')}</div>`, `<button class="btn big" id="ok">${o.verbo}</button>`, (el, manda) => { alto(el); el.querySelector('#ok').onclick = () => { blocca(el); manda(['s', ['ok']]); }; }];
    const corpo = o.t === 'chi' ? `${o.d && carta(o.d).t !== 'capo' ? quale : ''}<div class="er-persone">${l.map(x => `<button data-c="${x}" aria-pressed="false"><b>${nomeH(st, x)}</b><span class="num tv-q">${st.quante[x]}</span>${segni(st, x)}</button>`).join('')}</div>` : o.t === 'eroi' || o.t === 'miei' ? perSquadra(st, l) : `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${(o.ordine ? l : ordina(l)).map(id => faccia(id, { tasto: true, si: true })).join('')}</div>`;
    return [`${cima}${diario(st, 1)}${corpo}${o.t === 'mano' ? '' : tav}`, `${o.t === 'chi' ? '' : spiega('')}<button class="btn big" id="ok" disabled></button>${o.ruba ? '<button class="btn alt" id="ru" disabled>🐈 Prendilo tu</button>' : ''}`, (el, manda) => {
      alto(el); const ok = el.querySelector('#ok'), ru = el.querySelector('#ru'), sp = el.querySelector('.tv-spiega'), b = [...el.querySelectorAll('.stage [data-c]')]; let su = [];
      const segna = id => {
        b.forEach(x => { const i = su.indexOf(x.dataset.c); x.setAttribute('aria-pressed', i >= 0); if (o.ordine) x.dataset.n = i < 0 ? '' : i ? i + 1 : 'Tua'; });
        if (sp) { const c = id && carta(id); sp.innerHTML = dentro(c ? c.d : o.max > 1 ? `Tocca ${min === o.max ? `<b>${min}</b> carte` : `fino a <b>${o.max}</b> carte`}.` : 'Tocca una carta per leggere cosa fa.', c ? c.n : ''); if (o.t === 'eroi' || o.t === 'miei') if (!c && o.max < 2) sp.innerHTML = dentro('Tocca un eroe.'); }
        ok.disabled = su.length < min; ok.textContent = !su.length && !min ? 'Niente, vai avanti' : su.length < min ? min > 1 ? min - su.length > 1 ? `Ne mancano ${min - su.length}` : 'Ne manca 1' : o.t === 'chi' ? 'Tocca un nome' : o.t === 'eroi' || o.t === 'miei' ? 'Tocca un eroe' : 'Tocca una carta' : o.t === 'chi' ? 'Va bene' : `${o.verbo}${su.length > 1 && !o.ordine ? ` ${su.length} carte` : ''}`;
        if (ru) ru.disabled = !su.length || !!st.scudo[trova(st, su[0])[0]].r;
      };
      b.forEach(x => x.onclick = () => { const id = x.dataset.c, i = su.indexOf(id); T.tone(520, .05); if (i >= 0) su.splice(i, 1); else { if (su.length >= o.max) o.max > 1 ? su.pop() : su = []; su.push(id); } segna(id); });
      const invia = (...r) => { blocca(el); manda(['s', o.t === 'chi' ? su.map(Number) : su, ...r]); };
      ok.onclick = () => invia(); if (ru) ru.onclick = () => invia('ruba'); segna();
    }];
  }
  // il turno
  const mia = k === st.turno;
  if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [`${a}${diario(st, 3)}${tav}`, b, alto]; }
  const e_ = id => st.sq[k].find(e => e.id === id), usa = e => mia && st.pa > 0 && !e.u && !bloccato(e) && carta(e.id).f.length > 0, gioca = id => mia && st.pa > 0 && puo(st, k, id), batti = x => mia && st.pa > 1 && bastano(st, k, x), volpe = mia && st.capi[k] === 'f' && !st.capoU && st.pa > 0 && uno({ ...st, segreto: { mani: st.quante.map(n => Array(n)) } }, k, 'mano').length > 0;
  return [`${turno(mia, mia ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.turno])} ${nomeH(st, st.turno)}`, num(st.pa))}${diario(st, mia ? 1 : 2)}<div class="er-tana">${st.tana.map(x => mostro(st, x, k, batti(x))).join('')}</div>
    <div class="er-mia" style="--n:${Math.max(6, Math.min(8, 1 + st.vinti[k].length + st.sq[k].length))}">${ilCapo(st, k, volpe)}${st.vinti[k].map(trofeo).join('')}${st.sq[k].map(e => pezzo(e, usa(e))).join('')}</div>${ventaglio(m, id => ({ si: gioca(id), piano: !mia || ['spinta', 'sfida'].includes(carta(id).t), nuova: mio.nuove.includes(id) }))}${tav}`,
    `${spiega('')}${mia ? `<button class="btn big" id="ok"></button><div class="er-due">${st.pa > 2 ? '<button class="btn alt" id="cambia">Cambia la mano</button>' : ''}<button class="btn alt" id="fine">Fine turno</button></div>` : ''}`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), tutti = [...el.querySelectorAll('.er-tana button,.er-mia button,.er-mano button')], invia = x => { blocca(el); manda(x); }; let su = null;
      const base = () => { sp.innerHTML = dentro(mia ? 'Tocca quello che <b>brilla</b>.' : 'Tocca una carta per leggere cosa fa.'); if (ok) { ok.textContent = 'Pesca una carta · 1 azione'; ok.onclick = () => invia('pesca'); } };
      const fai = (t, x) => { if (ok) { ok.textContent = t; ok.onclick = x; } };
      const con = b => {
        const { c: id, e, m: x } = b.dataset;
        if (x) { sp.innerHTML = dentro(diMostro(x), `${MOSTRI[x][1]} ${MOSTRI[x][0]}`); if (batti(x)) fai(`Attacca · 2 azioni · 🎲 ${riesce(st, k, 'mostro', x)}%`, () => invia(['mostro', x])); return; }
        if (e === 'capo') { const [n, i, d] = CLASSI[st.capi[k]].capo; sp.innerHTML = dentro(d, `${i} ${n}`); if (volpe) fai('Pesca da un altro · 1 azione', () => invia('capo')); return; }
        if (e && e[1] === ':') { const [n, i, , , , , , d] = MOSTRI[e.slice(2)]; sp.innerHTML = dentro(d, `${i} ${n}`); return; }
        if (e) { const q = e_(e), c = carta(e); sp.innerHTML = dentro(`${c.d}${q.o ? `<br>${carta(q.o).i} ${carta(q.o).d}` : ''}${q.u && mia ? '<br><b>In questo turno ha già tirato.</b>' : ''}`, c.n); if (usa(q)) fai(`Usa · 1 azione · 🎲 ${riesce(st, k, 'eroe', e)}%`, () => invia(['usa', e])); return; }
        const c = carta(id); sp.innerHTML = dentro(`${c.d}${c.t === 'eroe' ? ` Con <b>${c.r}</b> o più.` : ''}${mia && !gioca(id) && ['oggetto', 'magia'].includes(c.t) ? ' <b>Adesso non si può giocare.</b>' : ''}`, c.t === 'eroe' ? `${CLASSI[c.cl].i} ${c.n}` : c.n);
        if (!gioca(id)) return;
        const l = c.t === 'oggetto' ? bersagli(st, k, id) : [];
        fai('Gioca · 1 azione', () => l.length < 2 ? invia(['gioca', id, l[0] || null]) : T.sheet(`<h3>${c.n}: a chi?</h3>${perSquadra(st, l)}<button class="btn alt" data-close>Lascia stare</button>`, c.n, s => s.querySelectorAll('[data-c]').forEach(y => y.onclick = () => { T.closeSheet(); invia(['gioca', id, y.dataset.c]); })));
      };
      tutti.forEach(b => b.onclick = () => { su = su === b ? null : b; T.tone(520, .05); tutti.forEach(y => y.setAttribute('aria-pressed', y === su)); base(); if (su) con(su); });
      if (mia) { el.querySelector('#fine').onclick = () => { if (!st.pa) return invia('fine'); const f = el.querySelector('#fine'); if (f.dataset.ok) return invia('fine'); f.dataset.ok = 1; f.textContent = st.pa > 1 ? `Butti ${st.pa} azioni?` : 'Butti 1 azione?'; setTimeout(() => { delete f.dataset.ok; f.textContent = 'Fine turno'; }, 2500); }; const c = el.querySelector('#cambia'); if (c) c.onclick = () => { if (c.dataset.ok) return invia('cambia'); c.dataset.ok = 1; c.textContent = 'Tutte e 3 le azioni?'; setTimeout(() => { delete c.dataset.ok; c.textContent = 'Cambia la mano'; }, 2500); }; }
      base();
    }];
};
T.eroi = { CARTE, MAZZO, carta, puo, bersagli, bastano, lista, classi, trova, esito, totale, bonus, possono, bloccato, uno, liberi, avanti, comincia, pesca, poi };   // per le prove
T.scena.gioco(g);
}
