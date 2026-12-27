{
// Eroi della domenica (0.62.0; le cinque espansioni 0.63.0), a scena: ognuno ha una squadra di eroi alle prime armi e va a caccia di mostri. Vince chi ne batte tre, o chi ha tutte
// e sei le classi in squadra. La meccanica è di Here to Slay (docs/espansioni.md, punto 5): le carte in data/eroi.js, 115 come nella scatola.
// Le cose da fare sono una fila di passi [nome, chi, eroe, …] in st.segreto.coda: OP li fa uno alla volta. Se un passo ha bisogno di qualcuno si
// ferma: 'sfida' (qualcuno sfida la carta?), 'tiro' (qualcuno dà una spinta ai dadi?), 'scelta' (st.ora: chi sceglie, tra cosa; la risposta va a R).
// Le espansioni (0.63.0) sono in D.PIU: st.cfg dice quali sono accese, e da lì vengono le classi in gioco (fila), il mazzo e i mostri.
// st.qui: quello che vale solo per questo turno (azzerato in comincia); st.scudo[k]: quello che vale fino al prossimo turno di k.
const D = T.data.eroi, PIU = D.PIU, unisci = q => Object.assign({}, D[q], ...Object.values(PIU).map(x => x[q])), CLASSI = unisci('CLASSI'), MOSTRI = unisci('MOSTRI'), { turno, spiega, dentro } = T.tavolo;
const un = c => `${c === 's' ? 'una' : 'un'} ${CLASSI[c].u}`;
const segno = v => (v > 0 ? '+' : '−') + Math.abs(v);
const voci = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, f(v, k)]));
const mucchio = x => ({
  ...voci(x.EROI, ([cl, n, i, r, d, f, due]) => ({ t: 'eroe', cl, n, i, r, d: due ? `${d} Porta <b>due oggetti</b>.` : d, f, due, c: CLASSI[cl[0]].c })),
  ...voci(x.MAGIE, ([q, n, i, d, f]) => ({ t: 'magia', q, n, i, d, f, c: 'viola' })),
  ...voci(x.OGGETTI, ([q, n, i, d, brutto], k) => ({ t: 'oggetto', q, n, i, d, brutto, masc: ['arcobaleno', 'vuota', 'sbagliata'].includes(k), c: brutto ? 'grigio' : 'sand' })),
  ...Object.fromEntries(Object.entries(x.CLASSI || {}).map(([c, v]) => ['cost' + c, { t: 'oggetto', q: 1, n: `Costume da ${v.u}`, s: 'Costume', i: v.i, d: `Questo eroe diventa <b>${un(c)}</b>.`, costume: c, masc: true, c: 'sand' }])),
  ...voci(x.SPINTE, ([q, v, costo]) => ({ t: 'spinta', q, v, costo, n: 'Spinta', d: `Quando qualcuno tira i dadi: <b>${v.map(segno).join('</b> oppure <b>')}</b>.${costo ? ' Per giocarla <b>scarti un\'altra carta</b>.' : ''}`, c: 'lemon' })),
  // la sfida che può giocare solo chi ha quella classe in squadra
  ...x === D ? {} : Object.fromEntries(Object.entries(x.CLASSI || {}).map(([c, v]) => ['sf' + c, { t: 'sfida', q: 1, cl: c, n: 'Sfida! +3', i: v.i, d: `Una sfida con <b>+3</b> per te. La gioca solo chi ha ${un(c)} in squadra.`, c: 'coral' }])),
  ...voci(x === D ? {} : x.SFIDE, ([q, n, i, d, reg]) => ({ t: 'sfida', q, reg, n, i, d, c: 'coral' }))
});
const GRUPPI = { base: { ...mucchio(D), sfida: { t: 'sfida', q: D.SFIDE, n: 'Sfida!', i: '⚔️', d: 'Quando un altro gioca un <b>eroe</b>, un <b>oggetto</b> o una <b>magia</b>: tirate tutti e due. Se fai uguale o di più, la sua carta si butta.', c: 'coral' } }, ...voci(PIU, mucchio) };
const CARTE = Object.assign({}, ...Object.values(GRUPPI));
const copie = o => Object.entries(o).flatMap(([k, c]) => c.t === 'eroe' ? [k] : Array.from({ length: c.q }, (_, i) => `${k}.${i + 1}`));
const MAZZO = copie(GRUPPI.base), accese = cfg => Object.keys(PIU).filter(k => cfg[k]), mazzoDi = cfg => [...MAZZO, ...accese(cfg).flatMap(k => copie(GRUPPI[k]))];
const chiavi = (cfg, q) => [D, ...accese(cfg).map(k => PIU[k])].flatMap(x => Object.keys(x[q] || {})), fila = st => chiavi(st.cfg, 'CLASSI');
const cod = id => id.split('.')[0], carta = id => CARTE[cod(id)], ARTI = { eroe: 'un eroe', oggetto: 'un oggetto', magia: 'una magia', spinta: 'una spinta', sfida: 'una sfida', '*': 'una carta' };
const posti = st => st.nomi.map((_, k) => k), via = (st, k) => (st.via || []).includes(k), altri = (st, k) => posti(st).filter(j => j !== k && !via(st, j));
const lui = (st, k) => `*${st.nomi[k]}*`, nome = id => `*${carta(id).n}*`, dice = (st, t) => { if (st.log[0] !== t) st.log = [t, ...st.log].slice(0, 5); };
// i regali di Natale: non stanno in mano, valgono finché sono davanti a uno. Tre belli e si vince
const REGALI = PIU.na.REGALI, FESTE = PIU.na.FESTE, festa = (st, k) => (st.festa || [])[k], regali = (st, k, brutti) => ((st.reg || [])[k] || []).filter(x => !!REGALI[cod(x)][4] === !!brutti), haReg = (st, k, c) => ((st.reg || [])[k] || []).filter(x => cod(x) === c).length;
const qui = st => st.qui || (st.qui = {});
const ha = (st, k, m) => st.vinti[k].includes(m), serve = st => Math.min(7, fila(st).length), mostriDi = (st, k) => st.vinti[k].length + (ha(st, k, 'terribili') ? 1 : 0), bandiereDi = (st, k) => Object.keys(st.ban || {}).filter(c => st.ban[c] === k), eroiDi = (st, k) => st.sq[k].map(e => e.id);
const trova = (st, id) => { const j = st.sq.findIndex(l => l.some(e => e.id === id)); return j < 0 ? [-1, null] : [j, st.sq[j].find(e => e.id === id)]; };
// gli oggetti di un eroe: uno, o due per chi può (e.o, e.w). La classe la cambia la maschera: e.k è quella scelta
const cose = e => [e.o, e.w].filter(Boolean), haCosa = (e, c) => cose(e).some(x => cod(x) === c), metti = (e, id) => { if (e.o) e.w = id; else e.o = id; };
const leva = (e, id) => { if (e.o === id) e.o = e.w || null; e.w = null; }, trovaCosa = (st, id) => { const j = st.sq.findIndex(l => l.some(e => cose(e).includes(id))); return j < 0 ? [-1, null] : [j, st.sq[j].find(e => cose(e).includes(id))]; };
const classiDi = e => { const m = cose(e).map(carta).find(c => c.masc); return !m ? [...carta(e.id).cl] : m.costume ? [m.costume] : haCosa(e, 'vuota') ? [] : [e.k || carta(e.id).cl[0]]; };
const classi = (st, k) => new Set([st.capi[k], ...st.sq[k].flatMap(classiDi)].filter(Boolean)), quanti = (st, k, c) => st.sq[k].filter(e => classiDi(e).includes(c)).length + (st.capi[k] === c ? 1 : 0);
const oggettiDi = (st, k) => st.sq[k].flatMap(cose);

const g = {
  id: 'eroi', aiuti: 'Brillano le mosse che puoi fare, e vedi quante volte riescono', min: 2, max: 6, name: 'Eroi della domenica', color: 'mint', meta: 'Da 2 a 6 · carte e dadi: fai la squadra e batti i mostri',
  icon: T.icon('<path d="M50 6l36 12v28c0 24-15 39-36 48C29 85 14 70 14 46V18z"/><path d="M50 24l7 15 16 2-12 11 3 17-14-8-14 8 3-17-12-11 16-2z" fill="var(--c)"/>'),
  get rules() {
    const V = T.scena.vista(), cfg = V && V.g === g ? V.st.cfg : ESP.leggi(), { na } = cfg, F = fila({ cfg }), su = accese(cfg), q = serve({ cfg });
    return `<ol><li>${na ? 'Vince chi ha <b>tre regali belli</b>. ' + COME_REGALI : `Vince chi batte <b>tre mostri</b>, o chi finisce il turno con <b>${q > 6 ? 'sette classi diverse' : 'tutte e sei le classi'}</b> in squadra. Il capo conta.`}</li></ol>
      <div class="er-classi">${F.map(c => `<span style="--c:var(--${CLASSI[c].c})"><span class="ut-ic">${T.fig('eroi', 'c:' + c)}</span> ${CLASSI[c].n}</span>`).join('')}</div>
      <ol start="2"><li>A ogni turno hai <b>tre azioni</b>: pescare, giocare una carta, usare un eroe. Attaccare un mostro ne costa <b>due</b>, cambiare tutta la mano <b>tre</b>.</li>
      <li>Ogni eroe ha un <b>numero</b>: tiri due dadi, e se ci arrivi succede quello che dice. Appena giocato, si tira gratis.</li>
      <li>Gli altri possono darti fastidio: con <b>Sfida!</b> provano a buttarti una carta, con le <b>spinte</b> cambiano i dadi.</li></ol>
      ${su.length ? `<h3>In più in questa partita</h3>${su.map(k => `<p><b>${PIU[k].n}.</b> ${PIU[k].d}.${k === 'pg' ? ' <b>8−</b> vuol dire: con 8 <b>o meno</b>.' : k === 'ba' ? ' Se un altro ne ha di più, la bandiera passa a lui. L\'ultimo che ha battuto un mostro tiene il <b>trofeo</b>, che vale come una bandiera.' : ''}</p>`).join('')}` : ''}
      <h3>Le carte</h3><div class="tv-guida">${['macellaio', 'medaglia', 'scarpe', 'caffe', 'due', 'sfida'].map(c => `<div>${faccia(c)}<p><b>${{ macellaio: 'Eroe', medaglia: 'Oggetto', scarpe: 'Dispetto', caffe: 'Magia', due: 'Spinta', sfida: 'Sfida!' }[c]}</b>${{ macellaio: 'Entra in squadra. Il suo effetto si usa <b>una volta per turno</b>.', medaglia: 'Si mette su un tuo eroe. <b>Uno solo</b> per eroe.', scarpe: 'Un oggetto brutto: si mette su un <b>eroe degli altri</b>.', caffe: 'Succede subito, poi si butta.', due: 'Cambia <b>un tiro qualsiasi</b>, anche degli altri. Non costa azioni.', sfida: CARTE.sfida.d }[c]}</p></div>`).join('')}</div>
      <h3>I mostri</h3><p>Sotto ogni mostro c'è <b>chi ti serve</b> in squadra e il numero da fare. Se tiri troppo basso paghi. Se lo batti, il suo premio è tuo <b>per tutta la partita</b>.</p>`;
  },
  cosa: 'giocano, sfidano e danno spinte dal loro'
};
const COME_REGALI = 'Se ne apre uno quando <b>batti un mostro</b>, quando giochi <b>tre eroi</b> in un turno, quando fai <b>due volte doppio</b> coi dadi, o quando cominci il turno con <b>tre oggetti</b> in squadra. Con <b>tre mostri</b> battuti, uno bello lo scegli tu.';
const ICONE = { na: 'albero', pg: 'k:v', tf: 'k:t', as: 'ariete', mo: 'drago', ba: 'banc' };
const ESP = T.scena.espansioni(g, Object.entries(PIU).map(([k, x]) => [k, x.n, x.d]), {
  pronti: [['eroi:k:c', 'Classico', 'sei classi e quindici mostri', []], ['eroi:k:v', 'Barbari e druidi', 'due classi nuove, e i numeri bassi', ['pg']], ['eroi:k:t', 'Orchi e non morti', 'due classi nuove, più cattive', ['tf']],
    ['eroi:banc', 'La guerra delle bandiere', 'si vince anche con tre bandiere', ['ba', 'mo']], ['eroi:albero', 'Natale al castello', 'regali belli e brutti', ['na']], ['eroi:arcobaleno', 'Tutto insieme', 'undici classi e trentacinque mostri', Object.keys(PIU).filter(k => k !== 'na')]],
  liv: { mo: 1, as: 1, na: 2, pg: 2, tf: 2, ba: 3 }, img: k => `<em>${T.fig('eroi', ICONE[k])}</em>`
});
g.righe = () => ESP.riga();
g.leggi = () => ({ tel: T.on('tel'), ...ESP.leggi() });

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, p = prima ? (prima.primoDi + 1) % n : T.rnd(n), mostri = T.shuffle(chiavi(cfg, 'MOSTRI'));
  const st = { nomi, cfg, primoDi: p, primo: true, fase: 'capi', tocca: p, turno: null, giri: 0, pa: 0, capi: nomi.map(() => null), sq: nomi.map(() => []), vinti: nomi.map(() => []), piu: nomi.map(() => 0), scudo: nomi.map(() => ({})), vinte: prima ? prima.vinte : nomi.map(() => 0),
    scarti: [], log: [], tana: mostri.splice(0, 3), ha: null, chiede: null, ora: null, tiro: null, gioco: null, x: null, qui: {}, ban: {}, reg: nomi.map(() => []), festa: cfg.na ? [...T.shuffle(Object.keys(FESTE)), ...T.shuffle(Object.keys(FESTE))].slice(0, n) : [], segreto: { regali: cfg.na ? T.shuffle(copie(voci(REGALI, ([q]) => ({ q })))) : [], mazzo: T.shuffle(mazzoDi(cfg)), tana: mostri, mani: nomi.map(() => []), nuove: nomi.map(() => []), coda: [], passati: [] } };
  nomi.forEach((_, k) => pesca(st, k, 5)); st.segreto.nuove = nomi.map(() => []);
  return conta(st);
};
g.aggiungi = (st, x) => {
  const S = st.segreto, k = st.nomi.push(x) - 1;
  st.sq.push([]); st.vinti.push([]); (st.reg || []).push([]); if (st.cfg.na) st.festa.push(Object.keys(FESTE).find(x => !st.festa.includes(x)) || T.pick(Object.keys(FESTE))); st.piu.push(0); st.scudo.push({}); st.vinte.push(0); st.capi.push(st.fase === 'capi' ? null : liberi(st)[0]); S.mani.push([]); S.nuove.push([]); pesca(st, k, 5); conta(st);
};
g.privato = (st, j) => { const k = j === null ? st.tocca : j, S = st.segreto, o = st.ora; return { m: S.mani[k] || [], nuove: S.nuove[k] || [], passo: S.passati.includes(k), l: o && o.chi.includes(k) && S.l || null, fine: S.fine && st.tiro !== undefined && ['sfida', 'tiro'].includes(st.fase) && possono(st).includes(k) ? S.fine : 0 }; };
g.mancano = st => st.fase === 'scelta' ? st.ora.chi.filter(k => !st.ora.fatti.includes(k)) : [];
g.gara = (st, j, x) => st.fase === 'sfida' && [x, x && x[0]].includes('sfida') ? altri(st, j).filter(k => k !== st.gioco.k) : [];
// i capi ancora da prendere: ognuno è di una classe diversa. Il Gran Goblin in due non c'è (come nella scatola)
const liberi = st => T.shuffle(fila(st).filter(c => !st.capi.includes(c) && (c !== 'f' || st.nomi.length > 2)));
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; return st; };
const poi = (st, ...l) => st.segreto.coda.unshift(...l);

const pesca = (st, k, n = 1) => {
  const S = st.segreto, l = [];
  if (n === 1 && ha(st, k, 'diavolo')) { n = 2; poi(st, ['scarta', k, null, 1]); }
  for (; n > 0; n--) {
    if (!S.mazzo.length) S.mazzo = T.shuffle(st.scarti.splice(0));
    const id = S.mazzo.pop(); if (!id) break;
    l.push(id); S.mani[k].push(id); S.nuove[k].push(id);
    const { t } = carta(id); if (t === 'spinta' && ha(st, k, 'dinosauro')) n++;
    if (t === 'sfida' && ha(st, k, 'lupo')) poi(st, ['cambiaSfida', k, null, id]);
    if (t === 'oggetto' && ha(st, k, 'mammut') || t === 'magia' && ha(st, k, 'gufo')) poi(st, ['gratis', k, null, id]);
  }
  return l;
};
const togli = (st, k, id) => { const m = st.segreto.mani[k], i = m.indexOf(id); if (i < 0) return false; m.splice(i, 1); return true; };
const scarta = (st, k, l) => { l.forEach(id => { if (togli(st, k, id)) st.scarti.push(id); }); if (l.length) altri(st, k).forEach(q => { if (ha(st, q, 'lingua')) pesca(st, q, 1); }); };
const dai = (st, id, da, a) => { if (togli(st, da, id)) { st.segreto.mani[a].push(id); st.segreto.nuove[a].push(id); } };
const aCaso = (st, k) => { const m = st.segreto.mani[k]; return m[T.rnd(m.length)]; };
// un eroe va a casa, coi suoi oggetti; tiene: gli oggetti vanno in mano a lui. Lo spaventapasseri ci va al posto suo
const aCasa = (st, id, tiene) => {
  const [j, e] = trova(st, id), b = e && cose(e).find(x => cod(x) === 'bambola'); if (!e) return;
  if (b) { st.scarti.push(b); leva(e, b); dice(st, `${nome(id)} si salva: a casa va *lo spaventapasseri*`); return; }
  st.sq[j] = st.sq[j].filter(x => x !== e); (st.scudo[j].m ? st.segreto.mani[j] : st.scarti).push(id);
  (tiene === undefined ? st.scarti : st.segreto.mani[tiene]).push(...cose(e));
  return true;
};
// qualcuno ha rinunciato a una carta della sua squadra (non gliel'hanno mandata via gli altri)
const rinunciato = (st, k) => { posti(st).forEach(q => { if (ha(st, q, 'istrice')) pesca(st, q, 1); }); if (ha(st, k, 'bolletta')) poi(st, ['dagliScarti', k, null, '*', true]); };
const cambiaSquadra = (st, id, k) => { const [j, e] = trova(st, id); st.sq[j] = st.sq[j].filter(x => x !== e); st.sq[k].push(e); };
const rubabili = (st, k) => altri(st, k).flatMap(j => st.scudo[j].r ? [] : eroiDi(st, j)), rompibili = (st, k) => altri(st, k).flatMap(j => st.scudo[j].d || ha(st, j, 'tartaruga') ? [] : eroiDi(st, j));
// su chi va un oggetto: i belli sui propri eroi, i dispetti su quelli degli altri
const bersagli = (st, k, id) => { const c = carta(id); return (c.brutto ? altri(st, k) : [k]).flatMap(j => st.sq[j].filter(e => (!e.o || carta(e.id).due && !e.w) && !(c.masc && cose(e).some(x => carta(x).masc))).map(e => e.id)); };
// piu: quante carte avrebbe in mano oltre a quelle che ha (una che sta per riprendere dagli scarti)
const puo = (st, k, id, piu = 0) => {
  const c = carta(id), m = (st.segreto ? st.segreto.mani[k].length : st.quante[k]) + piu, oggetti = () => posti(st).some(j => oggettiDi(st, j).length);
  if (c.t === 'eroe') return true;
  if (c.t === 'oggetto') return bersagli(st, k, id).length > 0;
  if (c.t !== 'magia') return false;
  return { rivede: () => st.scarti.some(x => carta(x).t === 'eroe'), fuori: () => m > 1 && rompibili(st, k).length > 0, offerta: () => m > 2 && rubabili(st, k).length > 0, cambio: () => rubabili(st, k).length > 0, vento: oggetti, ridammelo: oggetti,
    invasione: () => st.sq[k].length > 0 && rompibili(st, k).length > 0, seduta: () => m > 1 && st.scarti.length > 0, oroscopo: () => m > 1, sventola: () => bandiereDi(st, k).some(c => c !== 'x'), unione: () => st.sq[k].some(e => classiDi(e).includes(st.capi[k])) }[cod(id)]?.() ?? true;
};
// chi serve per un mostro: tanti eroi, tra cui quelli delle classi c. Il capo può fare la parte di uno solo, della sua classe
const copre = (l, c) => !c.length || l.some((e, i) => classiDi(e).includes(c[0]) && copre(l.filter((_, x) => x !== i), c.slice(1)));
const bastano = (st, k, m) => { const [, , n, c] = MOSTRI[m], q = [...c], l = st.sq[k], va = (q, n) => l.length >= n && copre(l, q); return va(q, n) || q.includes(st.capi[k]) && va(q.filter(x => x !== st.capi[k]), n - 1); };
// certi mostri vogliono anche una carta, scartata prima di tirare: quante, o di che tipo
const paghi = (mano, m) => { const c = MOSTRI[m][9]; return !c || (c > 0 ? mano.length >= c : mano.some(id => carta(id).t === c)); };
const costo = (k, m) => { const c = MOSTRI[m][9]; return !c ? [] : [c > 0 ? ['scarta', k, null, c] : ['scartaTipo', k, null, c]]; };
const bloccato = e => haCosa(e, 'febbre'), costaUsa = e => haCosa(e, 'modulo') ? 2 : 1, stanco = e => e.u && !haCosa(e, 'borsone');
// una volta per turno, senza azioni: la Pianta Carnivora e le bandiere (due volte con «Sventola!»)
const puoBan = (st, k, c, m) => {
  const B = D.BANDIERE[c], [o, cosa, dopo] = B ? B[1][0] : []; if (!B || (st.ban || {})[c] !== k || ((st.qui || {})['ban' + c] || 0) > ((st.qui || {}).doppie ? 1 : 0)) return false;
  if (o === 'chi') return altri(st, k).some(j => st.quante[j]);
  if (o !== 'paga') return true;
  const [p, x] = dopo[0]; return (cosa === 'eroe' ? st.sq[k].length : m.length) > 0 && (p !== 'dagliScarti' || st.scarti.some(id => carta(id).t === x)) && (p !== 'chi' || altri(st, k).some(j => st.quante[j])) && (p !== 'ripeti' || st.sq[k].some(e => ripetibile(st, e)));
};
const ripetibile = (st, e) => carta(e.id).f.length > 0 && !bloccato(e) && !((st.qui || {}).rip || []).includes(e.id), pianta = (st, k) => ha(st, k, 'pianta') && !(st.qui || {}).pianta, neve = (st, k) => haReg(st, k, 'neve') > 0 && !(st.qui || {}).neve;
const gratisAncora = st => pianta(st, st.turno) || neve(st, st.turno) || Object.keys(D.BANDIERE).some(c => puoBan(st, st.turno, c, st.segreto.mani[st.turno]));
const capoPuo = (st, k) => !st.capoU && (st.capi[k] === 'f' ? altri(st, k).some(j => st.quante[j]) : st.capi[k] === 'o' && st.scarti.length > 0), CAPO = { f: 1, o: 2 };

// ---- scegliere. o: t (cosa: chi, eroi, miei, roba (eroi e oggetti), mano, carte, coperte, guarda, sino, mostri, classe), chi (i posti), min, max, testo, verbo, r (la risposta va a R[r]), a, l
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

const spaccabili = (st, k) => [...rompibili(st, k), ...altri(st, k).flatMap(j => oggettiDi(st, j))];

// ---- i passi. Torna true se bisogna aspettare qualcuno
const OP = {
  pesca: (st, k, io, n) => { const l = pesca(st, k, n); if (l.length) dice(st, `${lui(st, k)} pesca ${l.length > 1 ? `*${l.length}* carte` : '*una* carta'}`); },
  finoA: (st, k, io, n) => { const q = n - st.segreto.mani[k].length; if (q > 0) OP.pesca(st, k, io, q); },
  piu: (st, k, io, n) => { if (n < 1) return; st.piu[k] += n; dice(st, `${lui(st, k)}: *+${n}* a tutti i tiri di questo turno`); },
  scudo: (st, k, io, q) => { st.scudo[k][q] = 1; dice(st, `${q === 'v' ? 'Chi manda a casa' : 'Gli'} eroi di ${lui(st, k)} ${{ r: 'non si rubano', d: 'non vanno a casa', m: 'tornano in mano invece di andare a casa', v: 'ne perde uno' }[q]} fino al suo turno`); },
  sicuro: (st, k) => { st.sicuro = k; dice(st, `In questo turno nessuno può sfidare ${lui(st, k)}`); },
  chi: (st, k, io, quale) => { const l = uno(st, k, quale); st.x = null; if (!l.length) { dice(st, `${nome(io)} ci prova, ma non c'è nessuno`); return; } return chiedi(st, { t: 'chi', chi: [k], l, testo: `${carta(io).n}: con chi?`, d: io, r: 'chi' }); },
  scambio: (st, k) => { const S = st.segreto, x = st.x; if (x === null) return; [S.mani[k], S.mani[x]] = [S.mani[x], S.mani[k]]; S.nuove[k] = [...S.mani[k]]; S.nuove[x] = [...S.mani[x]]; dice(st, `${lui(st, k)} e ${lui(st, x)} si scambiano *tutta la mano*`); },
  ruba1: (st, k, io, t) => { const id = OP.unaDa(st, k); if (id && carta(id).t === t) poi(st, ['gratis', k, io, id]); },
  ancoraSac: (st, k, io, t) => { const id = OP.unaDa(st, k); if (id && carta(id).t === t) { dice(st, `Era ${ARTI[t].replace(' ', ' *')}*: ${lui(st, st.x)} manda a casa un eroe`); return OP.sacrificaLui(st, k); } },
  ancora: (st, k, io, t) => { const id = OP.unaDa(st, k); if (id && carta(id).t === t) { dice(st, `Era ${{ eroe: 'un *eroe*', sfida: 'una *sfida*' }[t]}: ${lui(st, k)} ne pesca un'altra`); OP.unaDa(st, k); } },
  unaDa: (st, k) => { const x = st.x; if (x === null || !st.segreto.mani[x].length) return; const id = aCaso(st, x); dai(st, id, x, k); dice(st, `${lui(st, k)} pesca dalla mano di ${lui(st, x)}`); return id; },
  rubaMano: (st, k, io, n, scarta) => { const l = Array.from({ length: n }, () => OP.unaDa(st, k)).filter(Boolean); if (l.length > 1) dice(st, `${lui(st, k)} pesca *${l.length}* carte dalla mano di ${lui(st, st.x)}`); if (scarta && l.length) return chiedi(st, { t: 'coperte', chi: [k], sempre: l.length > 1, testo: 'Quale scarti?', verbo: 'Scarta', r: 'scarta' }, l); },
  luiPesca: (st, k) => { if (st.x !== null) pesca(st, st.x, 1); },
  pescaSe: (st, k, io, t, ancora) => { const l = pesca(st, k, 1), id = l.find(x => carta(x).t === t) || l[0]; dice(st, `${lui(st, k)} pesca *una* carta`); if (!id || carta(id).t !== t) return; if (ancora) poi(st, ['pesca', k, io, 1]); if (!st.segreto.coda.some(o => o[0] === 'gratis' && o[3] === id)) poi(st, ['gratis', k, io, id]); },
  pescaSfida: (st, k, io) => { const l = pesca(st, k, 2); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.some(id => carta(id).t === 'sfida')) { dice(st, `${lui(st, k)} mostra una *sfida* appena pescata`); poi(st, ['rompi', k, io]); } },
  pesca2Se: (st, k, io, t) => { const l = pesca(st, k, 2).filter(id => carta(id).t === t && puo(st, k, id)); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, testo: `Vuoi giocare subito ${ARTI[t]}?`, verbo: 'Gioca', r: 'gioca' }, l); },
  pesca2Az: (st, k, io, t) => { const l = pesca(st, k, 2); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.some(id => carta(id).t === t)) OP.azione(st, k, io, 1); },
  daMano: (st, k, io, f) => { const l = st.segreto.mani[k].filter(id => carta(id).t === f && puo(st, k, id)); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, testo: `Vuoi giocare subito ${ARTI[f]}?`, verbo: 'Gioca', r: 'gioca' }, l); },
  rompi: (st, k, io, tiene, cl) => { const l = rompibili(st, k); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'Chi va a casa?', verbo: 'Manda a casa', r: 'rompi', a: [tiene, cl], ruba: ha(st, k, 'gattone'), sempre: ha(st, k, 'gattone') }); dice(st, 'Non c\'è nessun eroe da mandare a casa'); },
  ruba: (st, k, io, tira) => { const l = rubabili(st, k); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: 'Chi viene con te?', verbo: 'Prendi', r: 'ruba', a: [tira] }); dice(st, 'Non c\'è nessun eroe da prendere'); },
  prendiDa: (st, k) => { if (st.x !== null && st.sq[st.x].length) return chiedi(st, { t: 'eroi', chi: [k], l: eroiDi(st, st.x), testo: 'Chi viene con te?', verbo: 'Prendi', r: 'ruba' }); },
  passa: (st, k, io) => { if (st.x !== null && trova(st, io)[0] === k) { cambiaSquadra(st, io, st.x); dice(st, `${nome(io)} passa con ${lui(st, st.x)}`); } },
  dallaMia: (st, k) => { if (st.x !== null) return chiedi(st, { t: 'miei', chi: [k], testo: `Chi va con ${st.nomi[st.x]}?`, verbo: 'Dai', r: 'regala' }); },
  sacrificaLui: (st, k) => { if (st.x !== null) return chiedi(st, { t: 'miei', chi: [st.x], testo: 'Quale tuo eroe va a casa?', verbo: 'Manda a casa', r: 'sacrifica' }); },
  sacrifica: (st, k, io, n) => chiedi(st, { t: 'miei', chi: [k], min: n, max: n, testo: n > 1 ? `Quali ${n} tuoi eroi vanno a casa?` : 'Quale tuo eroe va a casa?', verbo: 'Manda a casa', r: 'sacrifica' }),
  ognuno: (st, k, io, cosa, cl) => {
    const chi = altri(st, k).filter(j => !cl || quanti(st, j, cl)); st.segreto.raccolte = []; if (!chi.length) return;
    return chiedi(st, { chi, ...{ dai: { t: 'mano', testo: `Che carta dai ${T.ad(st.nomi[k])} ${st.nomi[k]}?`, verbo: 'Dai', a: [k] }, scarta: { t: 'mano', testo: 'Quale carta scarti?', verbo: 'Scarta' }, scarta2: { t: 'mano', min: 2, max: 2, testo: 'Scarta due carte', verbo: 'Scarta' }, sacrifica: { t: 'miei', testo: 'Quale tuo eroe va a casa?', verbo: 'Manda a casa' } }[cosa], r: cosa.replace('2', '') });
  },
  raccogli: (st, k) => { const l = (st.segreto.raccolte || []).filter(id => st.scarti.includes(id)); if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, testo: 'Quale prendi?', verbo: 'Prendi', r: 'raccogli' }); },
  scarta: (st, k, io, n) => chiedi(st, { t: 'mano', chi: [k], min: n, max: n, testo: n > 1 ? `Scarta ${n} carte` : 'Scarta una carta', verbo: 'Scarta', r: 'scarta' }),
  scartaLui: (st, k, io, n) => { if (st.x !== null) return OP.scarta(st, st.x, io, n); },
  scartaPer: (st, k, io, n) => { if (rompibili(st, k).length && st.segreto.mani[k].length) return chiedi(st, { t: 'mano', chi: [k], min: 0, max: Math.min(n, rompibili(st, k).length), testo: 'Per ogni carta che scarti, un eroe va a casa', verbo: 'Scarta', r: 'scartaPer' }); },
  // t: il tipo, '*' una qualsiasi; forse: può anche non prendere niente
  dagliScarti: (st, k, io, t, forse) => { const l = [...new Map(st.scarti.filter(id => (t === '*' || carta(id).t === t) && id !== io).map(id => [cod(id), id])).values()]; if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, min: forse ? 0 : 1, testo: `Riprendi ${ARTI[t]} dagli scarti`, verbo: 'Prendi', r: 'raccogli' }); if (!forse) dice(st, `Negli scarti non c'è ${{ eroe: 'nessun eroe', oggetto: 'nessun oggetto', magia: 'nessuna magia', spinta: 'nessuna spinta', sfida: 'nessuna sfida', '*': 'niente' }[t]}`); },
  togliDispetto: (st, k) => { const l = oggettiDi(st, k).filter(x => carta(x).brutto); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale dispetto togli?', verbo: 'Togli', r: 'togliOggetto' }); dice(st, 'Non c\'è nessun dispetto da togliere'); },
  unOggetto: (st, k) => { const l = posti(st).flatMap(j => oggettiDi(st, j)); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale oggetto torna in mano?', verbo: 'Togli', r: 'togliOggetto' }); },
  oggettiVia: st => { posti(st).forEach(k => st.sq[k].forEach(e => { st.segreto.mani[k].push(...cose(e)); e.o = e.w = null; })); dice(st, 'Tutti gli *oggetti* tornano in mano'); },
  cima: (st, k) => { const S = st.segreto; if (S.mazzo.length < 3) S.mazzo.unshift(...T.shuffle(st.scarti.splice(0))); const l = S.mazzo.splice(-3).reverse(); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: l.length, max: l.length, sempre: l.length > 1, ordine: true, testo: 'La prima che tocchi è tua. Le altre tornano sul mazzo, in quell\'ordine', verbo: 'Va bene così', r: 'cima' }, l); },
  guarda: (st, k) => { if (st.x === null) return; dice(st, `${lui(st, k)} guarda la mano di ${lui(st, st.x)}`); return chiedi(st, { t: 'guarda', chi: [k], sempre: true, testo: `La mano di ${st.nomi[st.x]}`, verbo: 'Ho visto', r: 'niente' }, [...st.segreto.mani[st.x]]); },
  scegli: (st, k) => { if (st.x !== null && st.segreto.mani[st.x].length) return chiedi(st, { t: 'coperte', chi: [k], sempre: true, testo: `La mano di ${st.nomi[st.x]}: scegli una carta`, verbo: 'Prendi', r: 'velluto', a: [st.x] }, [...st.segreto.mani[st.x]]); },
  daOgnuno: (st, k, io, cl) => { const l = altri(st, k).filter(j => (!cl || quanti(st, j, cl)) && st.segreto.mani[j].length); l.forEach(j => dai(st, aCaso(st, j), j, k)); dice(st, l.length ? `${lui(st, k)} pesca dalla mano di ${T.elenco(l.map(j => lui(st, j)))}` : `Nessun altro ha ${cl ? CLASSI[cl].n.toLowerCase() : 'carte'}`); },
  // ---- i passi delle espansioni
  regalo: (st, k, io) => regalo(st, k, carta(io).n),
  sottoAlbero: (st, k, io) => { const n = st.nomi.length; poi(st, ...posti(st).map(i => (k + i) % n).filter(j => !via(st, j)).map(j => ['regalo', j, io])); },
  pescaRegalo: (st, k, io) => { const l = pesca(st, k, 2); dice(st, `${lui(st, k)} pesca *2* carte`); if (l.some(id => carta(id).t === 'sfida')) OP.regalo(st, k, io); },
  piuRegali: (st, k, io) => { const n = st.reg[k].length; if (n) return OP.piuM(st, k, io, n); dice(st, `${lui(st, k)} non ha ancora regali`); },
  // scambiare: prima il proprio, poi quello di un altro. Passare o buttare: solo quelli brutti
  cambiaRegalo: (st, k, io) => { if (!st.reg[k].length || !altri(st, k).some(j => st.reg[j].length)) return dice(st, `${nome(io)}: non ci sono regali da scambiare`); return chiedi(st, { t: 'regali', chi: [k], l: [...st.reg[k]], min: 0, testo: 'Quale tuo regalo dai via?', verbo: 'Dallo via', r: 'mioRegalo' }); },
  suoRegalo: (st, k, io, x) => chiedi(st, { t: 'regali', chi: [k], l: altri(st, k).flatMap(j => st.reg[j]), testo: 'E quale prendi?', verbo: 'Scambia', r: 'suoRegalo', a: [x] }),
  befana: (st, k, io) => { if (regali(st, k, true).length) poi(st, ['chi', k, io, 'tutti'], ['daiRegalo', k]); else dice(st, `${lui(st, k)} non ha regali brutti`); },
  daiRegalo: (st, k) => { if (st.x !== null) return chiedi(st, { t: 'regali', chi: [k], l: regali(st, k, true), testo: `Quale regalo dai ${T.ad(st.nomi[st.x])} ${st.nomi[st.x]}?`, verbo: 'Dai', r: 'daiRegalo', a: [st.x] }); },
  buttaRegalo: (st, k) => { const l = regali(st, k, true); if (l.length) return chiedi(st, { t: 'regali', chi: [k], l, testo: 'Quale regalo butti via?', verbo: 'Butta', r: 'buttaRegalo' }); dice(st, `${lui(st, k)} non ha regali brutti`); },
  sceltaRegalo: (st, k) => { const l = [...new Map(st.segreto.regali.filter(x => !REGALI[cod(x)][4]).map(x => [cod(x), x])).values()]; if (l.length) return chiedi(st, { t: 'regali', chi: [k], l, testo: 'Tre mostri! Scegli un regalo bello', verbo: 'Aprilo', r: 'sceltaRegalo' }); },
  amuleto: (st, k) => { const l = st.sq[k].flatMap(e => [e.id, ...cose(e)]); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'L\'amuleto guardone: a cosa rinunci?', verbo: 'Rinuncia', r: 'amuleto' }); },
  azione: (st, k, io, n) => { st.pa += n; dice(st, `${lui(st, k)} ha *${n > 1 ? `${n} azioni` : 'un\'azione'} in più*`); },
  piuM: (st, k, io, n) => { const q = qui(st); q.piuM = (q.piuM || 0) + n; dice(st, `${lui(st, k)}: *+${n}* contro i mostri, per questo turno`); },
  piuEroi: (st, k, io) => OP.piu(st, k, io, st.sq[k].length - 1),
  piuClasse: (st, k, io) => OP.piu(st, k, io, st.sq[k].filter(e => classiDi(e).includes(st.capi[k])).length),
  opz: (st, k, io, v) => { (st.scudo[k].opz = st.scudo[k].opz || []).push(v); dice(st, `Fino al suo prossimo turno i tiri di ${lui(st, k)} cambiano di *${v[0]}*`); },
  zitti: (st, k) => { qui(st).zitti = 1; dice(st, `Per questo turno solo ${lui(st, k)} può dare *spinte*`); },
  doppie: st => { qui(st).doppie = 1; dice(st, 'Per questo turno ogni *bandiera* vale due volte'); },
  recupero: (st, k) => { qui(st).recupero = 1; dice(st, `Per questo turno, quando ${lui(st, k)} manda a casa un eroe ne *riprende uno*`); },
  fineTurno: st => { st.pa = 0; },
  pescaPer: (st, k, io, cosa) => { const n = cosa === 'mostri' ? altri(st, k).reduce((s, j) => s + st.vinti[j].length, 0) : cosa === 'oggetti' ? oggettiDi(st, k).length : cosa === 'regali' ? st.reg[k].length : quanti(st, k, cosa); if (n) return OP.pesca(st, k, io, n); dice(st, `${nome(io)}: per adesso non c'è niente da pescare`); },
  rubaPer: (st, k) => { if (!st.vinti[k].length) return dice(st, `${lui(st, k)} non ha ancora battuto mostri`); poi(st, ...st.vinti[k].map(() => ['ruba', k, null])); },
  prendiOggetti: (st, k) => { const x = st.x; if (x === null) return; const l = oggettiDi(st, x); st.sq[x].forEach(e => { e.o = e.w = null; }); st.segreto.mani[k].push(...l); st.segreto.nuove[k].push(...l); dice(st, l.length ? `Gli oggetti di ${lui(st, x)} vanno in mano a ${lui(st, k)}` : `${lui(st, x)} non ha oggetti`); },
  eroeDaMano: (st, k) => { const x = st.x, l = x === null ? [] : st.segreto.mani[x].filter(id => carta(id).t === 'eroe'); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], testo: 'Quale eroe viene con te?', verbo: 'Prendi', r: 'arruola', a: [x] }, l); if (x !== null) dice(st, `${lui(st, x)} non ha *eroi* in mano`); },
  // prima si paga (una carta, un eroe, un oggetto…), poi succede il resto. Chi non vuole pagare lascia stare
  paga: (st, k, io, cosa, dopo) => {
    const m = st.segreto.mani[k];
    if (cosa === 'me') { if (trova(st, io)[0] === k) poi(st, ['casa', k, io, 'r'], ...dopo.map(([q, ...a]) => [q, k, io, ...a])); return; }
    const o = { mano: { t: 'mano', l: m, testo: 'Quale carta scarti?', verbo: 'Scarta' }, spinta: { t: 'coperte', l: m.filter(id => carta(id).t === 'spinta'), testo: 'Quale spinta scarti?', verbo: 'Scarta' }, eroe: { t: 'miei', l: eroiDi(st, k), testo: 'Quale tuo eroe va a casa?', verbo: 'Manda a casa' },
      oggetto: { t: 'roba', l: oggettiDi(st, k), testo: 'Quale oggetto butti?', verbo: 'Butta' }, roba: { t: 'roba', l: st.sq[k].flatMap(e => [e.id, ...cose(e)]), testo: 'A cosa rinunci?', verbo: 'Rinuncia' } }[cosa];
    if (!o.l.length) return dice(st, `${nome(io)}: ${lui(st, k)} non ha niente da dare in cambio`);
    const { l, ...r } = o; return chiedi(st, { ...r, ...r.t === 'roba' ? { l } : {}, chi: [k], min: 0, d: io, r: 'paga', a: [io, dopo] }, r.t === 'coperte' ? l : null);
  },
  dagliScartiGioca: (st, k, io, ...t) => { const l = [...new Map(st.scarti.filter(id => t.includes(carta(id).t) && puo(st, k, id, 1)).map(id => [cod(id), id])).values()]; if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, min: 0, testo: `Gioca ${T.elenco(t.map(x => ARTI[x])).replace(' e ', ' o ')} dagli scarti`, verbo: 'Gioca', r: 'riGioca' }); dice(st, 'Negli scarti non c\'è niente da giocare'); },
  // tiri per un eroe che hai già, anche se ha già tirato. Ognuno una volta sola per turno, se no due che si chiamano a vicenda non finiscono più
  ripeti: (st, k, io, piu) => { const q = qui(st); q.rip = [...q.rip || [], io]; const l = st.sq[k].filter(e => ripetibile(st, e)).map(e => e.id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, testo: `Per chi tiri${piu ? `, con +${piu}` : ''}?`, verbo: 'Tira i dadi', r: 'ripeti', a: [piu] }); dice(st, 'Non c\'è nessuno per cui tirare'); },
  dinuovo: (st, k, io, piu) => trova(st, io)[0] === k ? tira(st, { per: 'eroe', k, id: io, piu }) : undefined,
  resuscita: (st, k) => { const l = st.scarti.filter(id => carta(id).t === 'eroe'); if (l.length) return chiedi(st, { t: 'carte', chi: [k], l, testo: 'Per quale eroe tiri?', verbo: 'Chiama', r: 'resuscita' }); dice(st, 'Negli scarti non c\'è nessun eroe'); },
  rubaOggetto: (st, k) => { const l = altri(st, k).flatMap(j => oggettiDi(st, j)).filter(x => !carta(x).brutto && bersagli(st, k, x).length); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Quale oggetto prendi?', verbo: 'Prendi', r: 'rubaOggetto' }); dice(st, 'Non c\'è nessun oggetto da prendere'); },
  suChi: (st, k, io, id) => { const l = bersagli(st, k, id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, d: id, testo: `${carta(id).n}: a chi?`, verbo: 'Metti', r: 'suChi', a: [id] }); },
  classe: (st, k, io) => { const e = trova(st, io)[1]; if (e && cose(e).some(x => ['arcobaleno', 'sbagliata'].includes(cod(x)))) return chiedi(st, { t: 'classe', chi: [k], l: fila(st), testo: `${carta(io).n}: di che classe diventa?`, verbo: 'Va bene', r: 'classe', a: [io] }); },
  scambiaCapi: (st, k) => { const x = st.x; if (x === null) return; [st.capi[k], st.capi[x]] = [st.capi[x], st.capi[k]]; dice(st, `${lui(st, k)} e ${lui(st, x)} si scambiano *il capo*`); },
  tornaClasse: (st, k, io, cl) => { posti(st).forEach(j => { const l = st.sq[j].filter(e => e.id !== io && classiDi(e).includes(cl)); st.sq[j] = st.sq[j].filter(e => !l.includes(e)); l.forEach(e => { st.segreto.mani[j].push(e.id); st.scarti.push(...cose(e)); }); }); dice(st, `Le altre *${CLASSI[cl].n.toLowerCase()}* tornano in mano`); },
  dai1: (st, k) => { if (st.x !== null && st.segreto.mani[k].length) return chiedi(st, { t: 'mano', chi: [k], testo: `Che carta dai ${T.ad(st.nomi[st.x])} ${st.nomi[st.x]}?`, verbo: 'Dai', r: 'dai1', a: [st.x] }); },
  seMostro: (st, k, io) => st.vinti[k].length ? OP.rompi(st, k, io) : undefined,
  rissa: (st, k, io) => { const mie = st.sq[k].flatMap(e => [e.id, ...cose(e)]), n = Math.min(mie.length, spaccabili(st, k).length); if (n) return chiedi(st, { t: 'roba', chi: [k], l: mie, min: 0, max: n, d: io, testo: 'A cosa rinunci?', verbo: 'Rinuncia', r: 'rissa' }); dice(st, 'Non c\'è niente da mandare via'); },
  spacca: (st, k) => { const l = spaccabili(st, k); if (l.length) return chiedi(st, { t: 'roba', chi: [k], l, testo: 'Cosa mandi via?', verbo: 'Manda via', r: 'spacca' }); },
  scegliSpinta: (st, k) => { const l = st.segreto.mani[k].filter(id => carta(id).t === 'spinta'); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], min: 0, testo: 'Quale spinta vale per tutto il turno?', verbo: 'Scarta', r: 'scegliSpinta' }, l); dice(st, `${lui(st, k)} non ha spinte`); },
  cambiaMostri: st => { const S = st.segreto; S.tana.unshift(...st.tana); st.tana = S.tana.splice(-3).reverse(); dice(st, 'Arrivano *altri mostri*'); },
  tuttaNuova: (st, k, io, n) => { scarta(st, k, [...st.segreto.mani[k]]); if (n) pesca(st, k, n); dice(st, `${lui(st, k)} scarta *tutta la mano*${n ? ` e pesca ${n} carte` : ''}`); },
  cambiaSfida: (st, k, io, id) => { if (st.segreto.mani[k].includes(id)) return chiedi(st, { t: 'sino', chi: [k], testo: 'Hai pescato una sfida: la butti e ne peschi due?', verbo: 'Buttala', r: 'cambia' }, [id]); },
  scartaTipo: (st, k, io, t) => { const l = st.segreto.mani[k].filter(id => carta(id).t === t); if (l.length) return chiedi(st, { t: 'coperte', chi: [k], testo: `Scarta ${ARTI[t]}`, verbo: 'Scarta', r: 'scarta' }, l); },
  attaccoGratis: (st, k) => { const l = st.tana.filter(m => bastano(st, k, m) && paghi(st.segreto.mani[k], m)); if (l.length) return chiedi(st, { t: 'mostri', chi: [k], l, min: 0, testo: 'Quale mostro attacchi?', verbo: 'Attacca', r: 'attacca' }); dice(st, 'Nessun mostro si può attaccare'); },
  batti: (st, k) => { if (st.tana.length) return chiedi(st, { t: 'mostri', chi: [k], l: [...st.tana], testo: 'Quale mostro batti?', verbo: 'Batti', r: 'batti' }); },
  rinuncia: (st, k, id) => { if (carta(id).t === 'eroe') return OP.casa(st, k, id, 'r'); const [j, e] = trovaCosa(st, id); if (j !== k) return; leva(e, id); st.scarti.push(id); dice(st, `${lui(st, k)} rinuncia a ${nome(id)}`); rinunciato(st, k); },
  // un eroe va a casa per mano di k. come: 'd' l'ha mandato via un altro, 'r' ci ha rinunciato chi ce l'aveva. Con la Vespa Gigante si può salvare
  casa: (st, k, id, come, tiene, cl) => {
    const [j, e] = trova(st, id); if (!e) return;
    if (ha(st, j, 'vespa') && st.segreto.mani[j].length > 1 && !via(st, j)) return chiedi(st, { t: 'sino', chi: [j], d: id, testo: 'Scarti due carte e non va a casa?', verbo: 'Scarta due carte', r: 'vespa', a: [k, id, come, tiene, cl] });
    return OP.aCasa(st, k, id, come, tiene, cl);
  },
  aCasa: (st, k, id, come, tiene, cl) => {
    const [j, e] = trova(st, id); if (!e) return; const era = cl && classiDi(e).includes(cl);
    if (!aCasa(st, id, tiene ? k : undefined)) return;
    dice(st, come === 'd' ? `${lui(st, k)} manda a casa ${nome(id)} di ${lui(st, j)}` : `${nome(id)} di ${lui(st, j)} va a casa`);
    if (come === 'd') { if (ha(st, j, 'geco')) pesca(st, j, 1); if (haReg(st, k, 'petardi')) pesca(st, k, 1); if (era) OP.azione(st, k, null, 1); if (st.scudo[j].v) poi(st, ['sacrifica', k, null, 1]); } else rinunciato(st, j);
    if (ha(st, j, 'bestione')) pesca(st, j, 1); if (ha(st, j, 'fenice')) poi(st, ['daMano', j, null, 'eroe']);
    if (qui(st).recupero && k === st.turno) poi(st, ['dagliScarti', k, null, 'eroe', true]);
    poi(st, ...st.sq[j].filter(x => haCosa(x, 'filo')).map(x => ['casa', j, x.id, 'r']));
  },
  // ---- giocare una carta: si può sfidare, poi fa quello che deve
  gratis: (st, k, io, id) => { if (st.segreto.mani[k].includes(id) && puo(st, k, id)) return chiedi(st, { t: 'sino', chi: [k], testo: `Hai pescato ${ARTI[carta(id).t]}: vuoi giocarla subito?`.replace(/(un [eo]\w+): vuoi giocarla/, '$1: vuoi giocarlo'), verbo: 'Gioca', r: 'gioca' }, [id]); },
  dove: (st, k, io, id) => { if (!st.segreto.mani[k].includes(id)) return; const l = bersagli(st, k, id); if (l.length) return chiedi(st, { t: 'eroi', chi: [k], l, d: id, testo: `${carta(id).n}: a chi?`, verbo: 'Metti', r: 'dove', a: [id] }); },
  gioco: (st, k, io, id, su) => {
    if (!togli(st, k, id)) return;
    st.gioco = { k, id, su: su || null }; st.suono = 'tic'; dice(st, `${lui(st, k)} gioca ${nome(id)}${su ? ` su ${nome(su)}` : ''}`);
    if (st.sicuro === k || carta(id).t === 'oggetto' && ha(st, k, 'orso')) { poi(st, ['metti', k]); return; }
    st.fase = 'sfida'; st.segreto.passati = []; return finestra(st);
  },
  metti: (st, k) => {
    const { id, su } = st.gioco, c = carta(id); st.gioco = null;
    if (c.t === 'eroe') { st.sq[k].push({ id, o: null, u: false }); if (k === st.turno) { const q = qui(st); q.eroi = (q.eroi || 0) + 1; if (q.eroi === 3) regalo(st, k, 'tre eroi in un turno'); } if (c.f.length) poi(st, ['prova', k, id]); }
    else if (c.t === 'oggetto') { const e = trova(st, su)[1]; if (e && (!e.o || carta(su).due && !e.w)) { metti(e, id); if (c.masc && !c.costume) poi(st, ['classe', k, su]); } else st.scarti.push(id); if (ha(st, k, 'serpentone')) pesca(st, k, 1); }
    else { st.scarti.push(id); poi(st, ...c.f.map(([o, ...a]) => [o, k, id, ...a])); if (st.capi[k] === 'm') pesca(st, k, 1); if (haReg(st, k, 'cioccolata')) pesca(st, k, 1); if (ha(st, k, 'statua')) pesca(st, k, 1); }
  },
  prova: (st, k, io) => chiedi(st, { t: 'sino', chi: [k], d: io, testo: `${carta(io).n} è in squadra: tiri subito per il suo effetto?`, verbo: 'Tira i dadi', r: 'prova', a: [io] }),
  tira: (st, k, io, costo) => { const [j, e] = trova(st, io); if (j !== k || bloccato(e)) return; e.u = true; return tira(st, { per: 'eroe', k, id: io, costo }); },
  attacca: (st, k, io, m) => { dice(st, `${lui(st, k)} attacca *${MOSTRI[m][0]}*`); return tira(st, { per: 'mostro', k, id: m }); }
};
// le risposte
const R = {
  niente: () => {},
  chi: (st, k, [x]) => { st.x = x; },
  scarta: (st, k, l) => { scarta(st, k, l); (st.segreto.raccolte = st.segreto.raccolte || []).push(...l); dice(st, `${lui(st, k)} scarta ${l.length > 1 ? `*${l.length}* carte` : nome(l[0])}`); },
  dai1: (st, k, [id], o) => { dai(st, id, k, o.a[0]); dice(st, `${lui(st, k)} dà una carta ${T.ad(st.nomi[o.a[0]])} ${lui(st, o.a[0])}`); },
  paga: (st, k, l, { a: [io, dopo] }) => {
    if (!l.length) return dice(st, `${nome(io)}: ${lui(st, k)} lascia stare`); const [id] = l;
    poi(st, ...st.segreto.mani[k].includes(id) ? [] : [['rinuncia', k, id]], ...dopo.map(([q, ...a]) => [q, k, io, ...a])); if (st.segreto.mani[k].includes(id)) R.scarta(st, k, l);
  },
  riGioca: (st, k, [id]) => { if (!id) return; const i = st.scarti.indexOf(id); if (i < 0) return; st.scarti.splice(i, 1); st.segreto.mani[k].push(id); poi(st, [carta(id).t === 'oggetto' ? 'dove' : 'gioco', k, null, id]); },
  arruola: (st, k, [id], o) => { if (!togli(st, o.a[0], id)) return; st.sq[k].push({ id, o: null, u: false }); st.suono = 'si'; dice(st, `${nome(id)} lascia la mano di ${lui(st, o.a[0])} e va con ${lui(st, k)}`); },
  ripeti: (st, k, [id], o) => { qui(st).rip.push(id); poi(st, ['dinuovo', k, id, o.a[0]]); },
  resuscita: (st, k, [id]) => { st.scarti.splice(st.scarti.indexOf(id), 1); st.sq[k].push({ id, o: null, u: true }); dice(st, `${nome(id)} torna per un tiro solo`); poi(st, ...carta(id).f.length ? [['dinuovo', k, id, 0]] : [], ['casa', k, id, 'r']); },
  rubaOggetto: (st, k, [id]) => { poi(st, ['suChi', k, null, id]); },
  suChi: (st, k, [su], o) => { const [id] = o.a, [j, e] = trovaCosa(st, id), q = trova(st, su)[1]; if (!e || !q) return; leva(e, id); metti(q, id); dice(st, `${lui(st, k)} prende ${nome(id)} ${T.ad(st.nomi[j])} ${lui(st, j)}`); if (carta(id).masc && !carta(id).costume) poi(st, ['classe', k, su]); },
  classe: (st, k, [c], o) => { const e = trova(st, o.a[0])[1]; if (e) { e.k = c; dice(st, `${nome(e.id)} adesso è *${un(c)}*`); } },
  rissa: (st, k, l) => { const eroi = l.filter(id => carta(id).t === 'eroe'); poi(st, ...l.filter(id => !eroi.includes(id)).concat(eroi).map(id => ['rinuncia', k, id]), ...l.map(() => ['spacca', k, null])); },
  spacca: (st, k, [id]) => { if (carta(id).t === 'eroe') { poi(st, ['casa', k, id, 'd']); return; } const [j, e] = trovaCosa(st, id); leva(e, id); st.scarti.push(id); dice(st, `${lui(st, k)} butta ${nome(id)} di ${lui(st, j)}`); },
  scegliSpinta: (st, k, l) => { if (!l.length) return; R.scarta(st, k, l); const q = qui(st); q.opz = [...q.opz || [], carta(l[0]).v]; },
  cambia: (st, k, [x]) => { if (x !== 'si') return; scarta(st, k, [st.segreto.l[0]]); OP.pesca(st, k, null, 2); },
  sceltaRegalo: (st, k, [x]) => { const S = st.segreto; S.regali = S.regali.filter(y => y !== x); apri(st, k, x); },
  mioRegalo: (st, k, [x]) => { if (x) poi(st, ['suoRegalo', k, null, x]); },
  suoRegalo: (st, k, [y], o) => { const [x] = o.a, j = diChi(st, y); st.reg[k] = st.reg[k].map(z => z === x ? y : z); st.reg[j] = st.reg[j].map(z => z === y ? x : z); st.suono = 'si'; dice(st, `${lui(st, k)} dà *${REGALI[cod(x)][1]}* ${T.ad(st.nomi[j])} ${lui(st, j)} e prende *${REGALI[cod(y)][1]}*`); },
  daiRegalo: (st, k, [x], o) => { const [j] = o.a; st.reg[k] = st.reg[k].filter(z => z !== x); st.reg[j].push(x); st.suono = 'no'; dice(st, `${lui(st, k)} dà *${REGALI[cod(x)][1]}* ${T.ad(st.nomi[j])} ${lui(st, j)}`); },
  buttaRegalo: (st, k, [x]) => { st.reg[k] = st.reg[k].filter(z => z !== x); st.segreto.regali.unshift(x); dice(st, `${lui(st, k)} butta via *${REGALI[cod(x)][1]}*`); },
  amuleto: (st, k, [id]) => { poi(st, ['rinuncia', k, id]); },
  attacca: (st, k, [m]) => { if (m) poi(st, ...costo(k, m), ['attacca', k, null, m]); },
  batti: (st, k, [m]) => { st.suono = 'vince'; vince(st, k, m); },
  vespa: (st, j, [x], { a: [k, ...a] }) => { poi(st, x === 'si' ? ['scarta', j, null, 2] : ['aCasa', k, ...a]); if (x === 'si') dice(st, `${lui(st, j)} salva ${nome(a[0])}`); },
  scartaPer: (st, k, l) => { if (!l.length) return; scarta(st, k, l); dice(st, `${lui(st, k)} scarta *${l.length}* ${l.length > 1 ? 'carte' : 'carta'}`); poi(st, ...l.map(() => ['rompi', k, null])); },
  dai: (st, k, [id], o) => { dai(st, id, k, o.a[0]); dice(st, `Tutti danno una carta a ${lui(st, o.a[0])}`); },
  sacrifica: (st, k, l) => poi(st, ...l.map(id => ['casa', k, id, 'r'])),
  rompi: (st, k, [id, ruba], o) => {
    const [j] = trova(st, id); if (j < 0) return;
    if (ruba && !st.scudo[j].r) return R.ruba(st, k, [id], { a: [] });
    poi(st, ['casa', k, id, 'd', ...o.a]); st.suono = 'no';
  },
  ruba: (st, k, [id], o) => { const [j] = trova(st, id); if (j < 0) return; cambiaSquadra(st, id, k); st.suono = 'si'; dice(st, `${nome(id)} lascia ${lui(st, j)} e va con ${lui(st, k)}`); if (o.a[0] && carta(id).f.length) poi(st, ['tira', k, id]); st.sq[j].filter(e => haCosa(e, 'colla')).forEach(e => { cambiaSquadra(st, e.id, k); dice(st, `${nome(e.id)} ha le *mani di colla*: va con ${lui(st, k)} anche lui`); }); },
  regala: (st, k, [id]) => { cambiaSquadra(st, id, st.x); dice(st, `${nome(id)} va con ${lui(st, st.x)}`); },
  raccogli: (st, k, [id]) => { if (!id) return; const i = st.scarti.indexOf(id); if (i < 0) return; st.scarti.splice(i, 1); st.segreto.mani[k].push(id); st.segreto.nuove[k].push(id); dice(st, `${lui(st, k)} riprende ${nome(id)} dagli scarti`); },
  velluto: (st, k, [id], o) => { dai(st, id, o.a[0], k); dice(st, `${lui(st, k)} sceglie una carta dalla mano di ${lui(st, o.a[0])}`); },
  cima: (st, k, [id, ...l]) => { const S = st.segreto; S.mani[k].push(id); S.nuove[k].push(id); S.mazzo.push(...l.reverse()); dice(st, `${lui(st, k)} guarda le prime carte del mazzo e ne tiene una`); },
  togliOggetto: (st, k, [id]) => { const [j, e] = trovaCosa(st, id); if (!e) return; leva(e, id); st.segreto.mani[j].push(id); dice(st, `${nome(id)} torna in mano a ${lui(st, j)}`); },
  gioca: (st, k, [x]) => { const id = x === 'si' ? st.segreto.l[0] : x; if (x === 'no' || !id) return; poi(st, carta(id).t === 'oggetto' ? ['dove', k, null, id] : ['gioco', k, null, id]); },
  dove: (st, k, [su], o) => { poi(st, ['gioco', k, null, o.a[0], su]); },
  prova: (st, k, [x], o) => { if (x === 'si') poi(st, ['tira', k, o.a[0]]); }
};

// ---- i regali di Natale
const diChi = (st, x) => st.reg.findIndex(l => l.includes(x));
const apri = (st, k, x) => {
  const [, n, , , brutto] = REGALI[cod(x)], strati = haReg(st, k, 'strati'); st.reg[k].push(x); st.suono = brutto ? 'no' : 'vince';
  dice(st, `${lui(st, k)} apre un regalo: *${n}*${brutto ? '…' : '!'}`); if (strati) poi(st, ['scarta', k, null, 1]); if (festa(st, k) === 'orecchie') pesca(st, k, 1);
};
const regalo = (st, k, perche) => { const x = st.cfg.na && st.segreto.regali.pop(); if (x) { dice(st, `${lui(st, k)}: *${perche}*!`); apri(st, k, x); } };
// due volte doppio coi dadi, nel proprio turno
const doppi = (st, t) => { const d = t.k === st.turno ? t.d : t.j === st.turno ? t.d2 : null; if (!d || d[0] !== d[1]) return; const q = qui(st); q.doppi = (q.doppi || 0) + 1; if (festa(st, st.turno) === 'cappello') pesca(st, st.turno, 1); if (q.doppi === 2) regalo(st, st.turno, 'due volte doppio'); };

// ---- i dadi e chi ci mette le mani
const dueDadi = () => [1 + T.rnd(6), 1 + T.rnd(6)];
const tira = (st, t) => { st.tiro = { ...t, d: dueDadi(), d2: t.j === undefined ? null : dueDadi(), mod: [], usate: [] }; doppi(st, st.tiro); st.fase = 'tiro'; st.suono = 'tic'; st.segreto.passati = []; return finestra(st); };
// com'è andata con v punti: si, no, male (il mostro si arrabbia). Certi eroi e certi mostri vogliono un numero basso
const basso = (per, id) => per === 'eroe' ? carta(id).r < 0 : per === 'mostro' && !!MOSTRI[id][8];
const come = (per, id, v) => {
  if (per === 'eroe') { const { r } = carta(id); return (r < 0 ? v <= -r : v >= r) ? 'si' : 'no'; }
  const [, , , , alto, giu] = MOSTRI[id]; return basso(per, id) ? v <= alto ? 'si' : v >= giu ? 'male' : 'no' : v >= alto ? 'si' : v <= giu ? 'male' : 'no';
};
// quanto aggiunge ognuno al suo tiro: [perché, quanto]
const bonus = (st, k, per, id) => {
  const l = [], e = per === 'eroe' && trova(st, id)[1], con = c => e && haCosa(e, c), c = st.capi[k], piu = (x, v) => { if (v) l.push([x, v]); }, mio = k === st.turno ? st.qui || {} : {}, t = st.tiro;
  piu('✨', st.piu[k]); if (haReg(st, k, 'carbone')) piu('🪨', -1);
  if (c === 'v') piu('🐂', oggettiDi(st, k).length);
  if (ha(st, k, 'minestrone')) piu('🫕', 1);
  if (per === 'eroe') { if (c === 'b') piu('🎼', 1); if (ha(st, k, 'drago')) piu('🐉', 1); if (con('medaglia')) piu('🗡️', 2); if (con('latta')) piu('🗣️', 3); if (con('scarpe')) piu('🪖', -2); if (t && t.piu && t.id === id) piu('👯', t.piu); piu('🧦', haReg(st, k, 'calzini')); if (haReg(st, k, 'maglione')) piu('🧶', -1); }
  if (per === 'mostro') {
    const q = st.sq[k].length - 1; if (c === 'p') piu('🧝‍♀️', 1); piu('📣', mio.piuM); if (ha(st, k, 'coccodrillo')) piu('👁️', 2); if (ha(st, k, 'squalo')) piu('🦈', 1); if ((st.ban || {}).x === k) piu('🏆', 1); if (haReg(st, k, 'mistero')) piu('🎁', 1); if (haReg(st, k, 'guanti')) piu('🧤', -1); if (festa(st, k) === 'corna') piu('🦌', 1);
    if (id === 'fenice') piu('🔥', q * 2); if (id === 'bestione') piu('❄️', q); if (altri(st, k).some(j => ha(st, j, 'scarabeo'))) piu('🪲', -1);
  }
  if (per === 'sfida') { if (c === 'c') piu('🤴', 2); if (ha(st, k, 'pollo')) piu('🐓', 1); if (festa(st, k) === 'lucine') piu('💡', 1); if (t && k === t.j) piu('⚔️', t.sf); if (t && k === t.k && haReg(st, k, 'renna')) piu('🦌', 2); }
  // queste si scelgono da sole, dalla parte che serve
  [...st.scudo[k].opz || [], ...mio.opz || []].forEach(v => piu('🎯', basso(per, id) ? Math.min(0, ...v) : Math.max(0, ...v)));
  return l;
};
const tiraChi = (t, s) => s ? t.j : t.k, somma = l => l.reduce((a, b) => a + b, 0);
const totale = (st, s = 0) => { const t = st.tiro; return somma(s ? t.d2 : t.d) + somma(bonus(st, tiraChi(t, s), t.per, t.id).map(x => x[1])) + somma(t.mod.filter(m => m[2] === s).map(m => m[1])); };
// com'è andata, con q punti in più: per sapere se una spinta può ancora cambiare qualcosa
const esito = (st, q = 0) => { const t = st.tiro, v = totale(st) + q; return t.per === 'sfida' ? totale(st, 1) >= v ? 'no' : 'si' : come(t.per, t.id, v); };
// cosa può fare uno mentre si tira, con le carte che ha in mano: le spinte, il Grande Druido, e le carte che chi tira può scartare per aggiungere punti
const spinte = (st, k, m) => (st.qui || {}).zitti && k !== st.turno ? [] : m.filter(id => carta(id).t === 'spinta' && (!carta(id).costo || m.length > 1)), extra = (st, k, v) => st.capi[k] === 'n' ? Math.sign(v) : 0;
const potare = (st, k) => st.capi[k] === 'g' && !(st.qui || {}).meno;
const butta = (st, k, m) => {
  const t = st.tiro, l = [], fatte = q => (t.usate || []).filter(x => x === q + k).length, e = t.per === 'eroe' && trova(st, t.id)[1]; if (!m.length) return l;
  (t.d2 ? [0, 1] : [0]).filter(s => tiraChi(t, s) === k).forEach(s => { if (st.capi[k] === 's' && !fatte('s')) l.push(['s', 1, s, '🧚']); if (e && haCosa(e, 'oro') && fatte('oro') < 3) l.push(['oro', 2, s, '⚔️']); });
  return l;
};
const sfide = (st, k, m) => [...new Map(m.filter(id => carta(id).t === 'sfida' && (!carta(id).cl || quanti(st, k, carta(id).cl))).map(id => [cod(id), id])).values()];
// chi può ancora dire la sua: chi ha una sfida, o una spinta se tutte insieme possono cambiare com'è andata
const possono = st => {
  const S = st.segreto, chi = posti(st).filter(k => !via(st, k) && !S.passati.includes(k));
  if (st.fase === 'sfida') return chi.filter(k => k !== st.gioco.k && sfide(st, k, S.mani[k]).length);
  let su = 0, giu = 0; chi.forEach(k => { if (potare(st, k)) giu--; butta(st, k, S.mani[k]).forEach(([q, v]) => { su += q === 'oro' ? 3 * v : v; }); spinte(st, k, S.mani[k]).forEach(id => { const v = carta(id).v.map(x => x + extra(st, k, x)); su += Math.max(0, ...v); giu += Math.min(0, ...v); }); }); if (st.tiro.per === 'sfida') { const x = su - giu; su = x; giu = -x; }
  const ora = esito(st); return ora === esito(st, su) && ora === esito(st, giu) ? [] : chi.filter(k => spinte(st, k, S.mani[k]).length || potare(st, k) || butta(st, k, S.mani[k]).length);
};
const TEMPO = { sfida: 7000, tiro: 8000 }, GUARDA = { sfida: 1000, tiro: 2100 };   // quanto si aspetta chi può; quanto si vede comunque
const finestra = st => {
  const S = st.segreto, chi = st.cfg.tel ? possono(st) : [], t = Date.now(); st.tocca = st.turno; st.chiede = null; S.da = t;
  // se nessuno può fare niente si aspetta un po' lo stesso, ogni volta diverso: non si deve capire chi ha le carte
  S.fine = st.cfg.tel ? t + (chi.length ? TEMPO[st.fase] : GUARDA[st.fase] + (st.fase === 'sfida' ? T.rnd(1200) : 0)) : null;
  return true;
};
const vince = (st, k, m) => {
  const S = st.segreto, i = st.tana.indexOf(m), x = S.tana.pop(), prima = mostriDi(st, k); st.vinti[k].push(m); if (x) st.tana[i] = x; else st.tana.splice(i, 1);
  dice(st, `${lui(st, k)} batte *${MOSTRI[m][0]}*`); if (st.capi[k] === 't') pesca(st, k, 2); if (st.cfg.ba) (st.ban = st.ban || {}).x = k;
  if (st.cfg.na) { if (prima < 3 && mostriDi(st, k) >= 3) poi(st, ['sceltaRegalo', k]); regalo(st, k, 'un mostro battuto'); }
};
const chiudi = st => {
  const S = st.segreto; S.fine = null; st.chiede = null; S.passati = [];
  if (st.fase === 'sfida') { poi(st, ['metti', st.gioco.k]); return avanti(st); }
  const t = st.tiro, k = t.k, r = esito(st), v = totale(st), c = t.per !== 'mostro' && carta(t.id);
  if (haReg(st, st.turno, 'amuleto') && (t.k === st.turno && v > 10 || t.j === st.turno && totale(st, 1) > 10)) poi(st, ['amuleto', st.turno]);
  if (t.per === 'eroe') {
    const e = trova(st, t.id)[1], con = x => e && haCosa(e, x), si = r === 'si';
    st.suono = si ? 'si' : 'no'; dice(st, `${nome(t.id)} fa *${v}*: ${si ? 'ce la fa!' : `ci voleva ${numero(c.r)}`}`);
    st.tiro = null;
    if (si) { if (con('biscotti')) poi(st, ['cambiaRegalo', k, t.id]); if (con('multa')) poi(st, ['scarta', k, t.id, 1]); if (ha(st, k, 'caprone')) pesca(st, k, 1); poi(st, ...c.f.map(([q, ...a]) => [q, k, t.id, ...a])); }
    else {
      if (con('gettone')) pesca(st, k, 1); if (ha(st, k, 'polpo')) pesca(st, k, 1); if (con('latte')) poi(st, ['sacrifica', k, null, 1]); if (con('pattini')) poi(st, ['cambiaRegalo', k, t.id]); if (haReg(st, k, 'panettone')) poi(st, ['scarta', k, null, 1]);
      if (con('clessidra') && t.costo && !qui(st).cless) { qui(st).cless = 1; st.pa += t.costo; dice(st, `*La clessidra* ridà l'azione a ${lui(st, k)}`); }
    }
  } else if (t.per === 'sfida') {
    const w = totale(st, 1); st.suono = r === 'si' ? 'si' : 'no'; st.tiro = null;
    dice(st, r === 'si' ? `*${v}* a ${w}: ${lui(st, k)} vince la sfida, ${nome(t.id)} resta` : `*${v}* a ${w}: ${lui(st, t.j)} vince la sfida, ${nome(t.id)} si butta`);
    if (r === 'si') poi(st, ['metti', k]); else { st.scarti.push(t.id); st.gioco = null; }
  } else {
    const [n, , , , , , pena] = MOSTRI[t.id]; st.tiro = null; st.suono = { si: 'vince', no: 'tempo', male: 'boom' }[r];
    if (r === 'si') vince(st, k, t.id);
    else if (r === 'male') { poi(st, pena === 'h' ? ['tuttaNuova', k, null, 0] : [pena[0] === 'm' ? 'sacrifica' : 'scarta', k, null, +pena[1]]); dice(st, `*${v}*: *${n}* si arrabbia con ${lui(st, k)}`); }
    else dice(st, `*${v}*: *${n}* resta lì, e non succede niente`);
  }
  return avanti(st);
};

// ---- il giro
// le bandiere: chi ha tre eroi di una classe (il capo conta) prende la sua, poi la perde se un altro ne ha di più
const sventola = st => {
  if (!st.cfg.ba) return; const ban = st.ban = st.ban || {}, n = st.nomi.length, giro = posti(st).map(i => (st.turno + i) % n).filter(k => !via(st, k));
  fila(st).filter(c => D.BANDIERE[c]).forEach(c => {
    const h = ban[c], q = k => quanti(st, k, c), min = h === undefined || via(st, h) ? 2 : Math.max(2, q(h)), k = giro.filter(j => j !== h && q(j) > min).sort((a, b) => q(b) - q(a))[0];
    if (k !== undefined) { ban[c] = k; dice(st, `${lui(st, k)} prende *${BAN(c).n.replace('L', 'l')}*`); }
  });
};
const avanti = st => {
  const S = st.segreto;
  for (;;) {
    sventola(st);
    const { na } = st.cfg, w = posti(st).filter(k => na ? regali(st, k).length >= 3 : mostriDi(st, k) >= 3); if (w.length) { st.come = na ? 'regali' : 'mostri'; S.fine = null; conta(st); return T.tavolo.finita(st, w); }
    const o = S.coda.shift(); if (!o) break;
    if (OP[o[0]](st, ...o.slice(1)) === true) { conta(st); return true; }
  }
  Object.assign(st, { fase: 'turno', tocca: st.turno, ora: null, tiro: null, gioco: null, x: null, chiede: null }); S.fine = null;
  if (st.pa < 1) { conta(st); if (st.finito || !gratisAncora(st)) return finisci(st); }
  conta(st); return true;
};
const azioni = (st, k) => ha(st, k, 'gelatina') ? 4 : 3;
const comincia = (st, k) => {
  Object.assign(st, { turno: k, tocca: k, fase: 'turno', pa: azioni(st, k), sicuro: null, capoU: false, finito: false, qui: {} }); st.scudo[k] = {}; st.piu[k] = 0; st.sq[k].forEach(e => { e.u = false; }); st.segreto.nuove[k] = []; if (k === st.primoDi) st.giri++;
  if (st.cfg.na) { if (oggettiDi(st, k).length > 2) regalo(st, k, 'tre oggetti in squadra'); if (haReg(st, k, 'sacco')) pesca(st, k, 1); return avanti(st); }
  conta(st); return true;
};
const finisci = st => {
  const k = st.turno; st.segreto.coda = [];
  // certi mostri aiutano chi finisce senza carte in mano. Una volta sola: dopo si torna qui
  if (!st.finito) {
    const l = st.segreto.mani[k].length ? [] : [['piccione', ['ruba', k, null]], ['cinghiale', ['pesca', k, null, 3]], ['ragno', ['chi', k, 'ragno', 'mano'], ['rubaMano', k, null, 2]]].filter(([m]) => ha(st, k, m)).flatMap(x => x.slice(1));
    st.finito = true; st.pa = 0; if (l.length) { poi(st, ...l); return avanti(st); }
  }
  st.piu[k] = 0; st.sicuro = null; const dopo = T.dopo(st, k), via_ = haReg(st, k, 'riciclato') && dopo !== k ? st.reg[k].filter(x => cod(x) === 'riciclato') : [];
  if (via_.length) { st.reg[k] = st.reg[k].filter(x => !via_.includes(x)); st.reg[dopo].push(...via_); dice(st, `${lui(st, k)} passa *il regalo riciclato* ${T.ad(st.nomi[dopo])} ${lui(st, dopo)}`); }
  const come = st.cfg.na ? '' : bandiereDi(st, k).length >= 3 ? 'bandiere' : classi(st, k).size >= serve(st) ? 'classi' : ''; if (come) { st.come = come; conta(st); return T.tavolo.finita(st, [k]); }
  return comincia(st, dopo);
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
      const l = sfide(st, k, S.mani[k]), id = a1 ? l.find(c => c === a1) : l[0]; if (che !== 'sfida' || k === st.gioco.k || !id) return;
      togli(st, k, id); st.scarti.push(id); dice(st, `${lui(st, k)} sfida ${lui(st, st.gioco.k)}!`);
      if (ha(st, st.gioco.k, 'pipistrello')) poi(st, ['scarta', k, null, 1]);
      if (ha(st, k, 'peluche')) pesca(st, k, 1);
      tira(st, { per: 'sfida', k: st.gioco.k, j: k, id: st.gioco.id, sf: carta(id).cl ? 3 : carta(id).reg ? regali(st, k, carta(id).reg === 'brutti').length : 0 }); conta(st);
      return true;
    }
    const t = st.tiro, m = S.mani[k], dopo = () => { S.passati = []; finestra(st); conta(st); return solo ? true : 'resta'; };
    if (che === 'meno') { const s = t.d2 && a1 === 1 ? 1 : 0; if (!potare(st, k)) return; qui(st).meno = 1; t.mod.push([k, -1, s]); dice(st, `${lui(st, k)} *toglie 1* al tiro di ${lui(st, tiraChi(t, s))}`); st.suono = 'tic'; return dopo(); }
    if (che === 'butta') { const b = butta(st, k, m).find(x => x[0] === a1 && x[2] === a2); if (!b || !m.includes(a3)) return; scarta(st, k, [a3]); t.usate = [...t.usate || [], a1 + k]; t.mod.push([k, b[1], a2]); dice(st, `${lui(st, k)} scarta ${nome(a3)}: *+${b[1]}*`); st.suono = 'tic'; return dopo(); }
    const v = carta(String(a1))?.v?.[a2], lato = t.per === 'sfida' && a3 === 1 ? 1 : 0, a4 = Array.isArray(x) ? x[4] : null;
    if (che !== 'sp' || !v || !spinte(st, k, m).includes(a1) || carta(a1).costo && (a4 === a1 || !m.includes(a4)) || !togli(st, k, a1)) return;
    if (carta(a1).costo) scarta(st, k, [a4]);
    const w = v + extra(st, k, v), di = tiraChi(t, lato); st.scarti.push(a1); t.mod.push([k, w, lato]); if (di !== k && ha(st, di, 'zanzare')) t.mod.push([di, 1, lato]);
    dice(st, `${lui(st, k)}: *${segno(w)}* al tiro di ${lui(st, di)}`); st.suono = 'tic'; posti(st).forEach(q => { if (ha(st, q, 'biscia')) pesca(st, q, 1); });
    return dopo();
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
  const e = che === 'usa' && st.sq[k].find(q => q.id === a1), costa = { pesca: 1, gioca: 1, usa: e ? costaUsa(e) : 1, capo: CAPO[st.capi[k]] || 1, mostro: 2, cambia: 3, fine: 0, pianta: 0, neve: 0, ban: 0 }[che];
  if (costa === undefined || st.pa < costa) return;
  if (che === 'fine') return finisci(st);
  if (che === 'gioca' && (!S.mani[k].includes(a1) || !puo(st, k, a1) || carta(a1).t === 'oggetto' && !bersagli(st, k, a1).includes(a2))) return;
  if (che === 'usa' && (!e || stanco(e) || bloccato(e) || !carta(a1).f.length)) return;
  if (che === 'mostro' && (!st.tana.includes(a1) || !bastano(st, k, a1) || !paghi(S.mani[k], a1))) return;
  if (che === 'capo' && !capoPuo(st, k) || che === 'pianta' && !pianta(st, k) || che === 'neve' && !neve(st, k) || che === 'ban' && !puoBan(st, k, a1, S.mani[k])) return;
  st.pa -= costa; S.nuove[k] = []; S.coda = [];
  if (che === 'pesca') OP.pesca(st, k, null, 1);
  if (che === 'cambia') { scarta(st, k, [...S.mani[k]]); pesca(st, k, 5); dice(st, `${lui(st, k)} cambia *tutta la mano*`); }
  if (che === 'gioca') poi(st, ['gioco', k, null, a1, carta(a1).t === 'oggetto' ? a2 : null]);
  if (che === 'usa') poi(st, ['tira', k, a1, costa]);
  if (che === 'mostro') poi(st, ...costo(k, a1), ['attacca', k, null, a1]);
  if (che === 'capo') { st.capoU = true; S.coda.unshift(...st.capi[k] === 'o' ? [['dagliScarti', k, null, '*']] : [['chi', k, 'volpone', 'mano'], ['unaDa', k]]); }
  if (che === 'pianta' || che === 'neve') { qui(st)[che] = 1; OP.pesca(st, k, null, 1); }
  if (che === 'ban') { const q = 'ban' + a1; qui(st)[q] = (qui(st)[q] || 0) + 1; dice(st, `${lui(st, k)} usa *${BAN(a1).n.replace('L', 'l')}*`); poi(st, ...D.BANDIERE[a1][1].map(([o, ...a]) => [o, k, q, ...a])); }
  return avanti(st);
};
// le scelte in cui si vedono carte coperte: con un telefono solo prima si passa di mano
const coperta = o => ['mano', 'coperte', 'guarda'].includes(o.t) || o.t === 'sino' && ['gioca', 'cambia'].includes(o.r);
// solo per dire chi sta agendo
CARTE.volpone = { t: 'capo', n: 'Il Gran Goblin', i: '👺' }; CARTE.ragno = { t: 'capo', n: MOSTRI.ragno[0], i: '🕷️' };
// ---- come si vede
const numero = r => `${Math.abs(r)}${r < 0 ? '−' : '+'}`, aVoce = r => `${Math.abs(r)} o ${r < 0 ? 'meno' : 'più'}`, fig = id => T.fig('eroi', cod(id)), ico = c => fig('c:' + c) || CLASSI[c].i, icone = cl => `<span class="er-ic">${[...cl].map(ico).join('')}</span>`;
// il disegno se c'è, se no il simbolo. titolo: accanto al disegno grande il simbolo non serve
const quadro = (id, i) => fig(id) || `<span>${i}</span>`, mini = (id, i) => fig(id) || i, titolo = (id, i, n) => fig(id) ? n : `${i} ${n}`;
const nomeH = (st, k) => T.esc(st.nomi[k]), num = n => n > 1 ? `${n} azioni` : '1 azione';
const faccia = (id, o = {}) => {
  const c = carta(id), dis = c.t === 'eroe' ? `<span class="er-r${c.r < 0 ? ' giu' : ''}">${numero(c.r)}</span>${fig(id) || `<span class="er-e">${c.i}</span>`}<span class="er-k">${icone(c.cl)}</span>` : c.t === 'spinta' ? `<span class="er-v">${c.v.map(v => `<u>${segno(v)}</u>`).join('')}</span>` : `${fig(id) || `<span class="er-e">${c.i}</span>`}${c.costume ? fig(id) ? '' : '<span class="er-k">🎭</span>' : c.t === 'sfida' && (c.cl || c.reg) ? '<span class="er-k">⚔️</span>' : ''}`;
  return T.tavolo.carta(c.s || c.n, `${dis}${[o.con || []].flat().map(x => `<span class="er-o">${mini(x, carta(x).i)}</span>`).join('')}`, c.c, { c: id, ...o, classe: `er${c.brutto ? ' brutta' : ''}${o.piano ? ' tieni' : ''}` });
};
const ORDINE = ['eroe', 'oggetto', 'magia', 'spinta', 'sfida'], ordina = l => [...l].sort((a, b) => ORDINE.indexOf(carta(a).t) - ORDINE.indexOf(carta(b).t) || (carta(a).cl || '').localeCompare(carta(b).cl || '') || a.localeCompare(b));
const ventaglio = (l, f) => `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${ordina(l).map(id => faccia(id, { tasto: true, ...f(id) })).join('')}</div>`;
const diario = (st, n = 2) => `<div class="af-log" data-vivo>${st.log.slice(0, n).map(x => `<p>${T.detto(x)}</p>`).join('')}</div>`;
// un eroe in squadra: disegno, numero, gli oggetti. Spento: per questo turno ha già tirato
const tessera = (dato, dis, sotto, col, dett, cl = '') => `<button class="er-p${cl}" data-e="${dato}" aria-pressed="false" aria-label="${dett}" style="--c:var(--${col})">${dis}<b>${sotto}</b>`;
const pezzo = (e, si) => { const c = carta(e.id), [cl] = classiDi(e); return `${tessera(e.id, quadro(e.id, c.i), numero(c.r), cl ? CLASSI[cl].c : 'grigio', `${c.n}, ${aVoce(c.r)}`, `${stanco(e) ? ' usato' : ''}${si ? ' si' : ''}`)}${cose(e).map(x => `<i>${mini(x, carta(x).i)}</i>`).join('')}</button>`; };
// un oggetto da scegliere: si vede di chi è
const cosa = (id, e) => `${tessera(id, quadro(id, carta(id).i), '', carta(id).c, `${carta(id).n} di ${carta(e.id).n}`, ' si')}<i>${mini(e.id, carta(e.id).i)}</i></button>`;
const ilCapo = (st, k, si) => { const c = st.capi[k]; return c ? `<button class="er-p capo${si ? ' si' : ''}" data-e="capo" aria-pressed="false" aria-label="${CLASSI[c].capo[0]}" style="--c:var(--${CLASSI[c].c})">${quadro('k:' + c, CLASSI[c].capo[1])}<b>Capo</b>${festa(st, k) ? `<i>${mini('h:' + festa(st, k), FESTE[festa(st, k)][1])}</i>` : ''}</button>` : ''; };
const vestito = (st, k) => { const f = FESTE[festa(st, k)]; return f ? `<br><b>${f[0]}.</b> ${f[2]}` : ''; };
const trofeo = m => `<button class="er-p trofeo" data-e="t:${m}" aria-pressed="false" aria-label="${MOSTRI[m][0]}">${quadro(m, MOSTRI[m][1])}<b>Vinto</b></button>`;
const BAN = c => c === 'x' ? { n: 'Il trofeo di caccia', i: '🏆', c: 'lemon', d: '<b>+1</b> contro i mostri. Ce l\'ha <b>l\'ultimo</b> che ne ha battuto uno, e vale come una bandiera.' } : { n: `La bandiera ${{ s: 'delle', p: 'degli', t: 'degli' }[c] || 'dei'} ${CLASSI[c].n.toLowerCase()}`, i: CLASSI[c].i, c: CLASSI[c].c, d: `Una volta per turno, senza azioni: ${D.BANDIERE[c][0].replace(/^./, x => x.toLowerCase())}` };
Object.entries(D.BANDIERE).forEach(([c, [d]]) => { CARTE['ban' + c] = { t: 'capo', n: BAN(c).n, i: '🚩', d }; });
const bandiera = (c, si) => `${tessera('b:' + c, quadro('b:' + c, BAN(c).i), c === 'x' ? '+1' : '🚩', BAN(c).c, BAN(c).n, ` ban${si ? ' si' : ''}`)}</button>`;
const pacco = (x, si) => { const [, n, i, , brutto] = REGALI[cod(x)]; return `${tessera('r:' + x, quadro('r:' + cod(x), i), brutto ? '😬' : '🎁', brutto ? 'grigio' : 'mint', n, si ? ' si' : '')}</button>`; };
// a che punto si è coi regali: quanti belli su tre, e cosa manca per aprirne un altro in questo turno
const albero = (st, k) => `${tessera('albero', quadro('albero', '🎄'), `${regali(st, k).length}/3`, 'prato', 'I regali')}</button>`;
const perRegalo = (st, k) => { const q = k === st.turno && st.qui || {}, r = (n, t) => `<br>${t} <b>${n}</b>`; return `Tre regali <b>belli</b> e hai vinto. Se ne apre uno se:${r('', '🐉 batti un mostro')}${r(`${q.eroi || 0}/3`, '🦸 giochi tre eroi in un turno')}${r(`${q.doppi || 0}/2`, '🎲 fai due volte doppio')}${r(`${oggettiDi(st, k).length}/3`, '🗡️ cominci con tre oggetti')}`; };
const mostro = (st, m, k, si) => { const [n, i, q, c, alto, , , , giu, cst] = MOSTRI[m], ok = k !== null && k !== undefined && bastano(st, k, m); return `<button class="er-m${si ? ' si' : ''}${ok ? ' ok' : ''}" data-m="${m}" aria-pressed="false" aria-label="${n}">${quadro(m, i)}<b>${alto}${giu ? '−' : '+'}</b><i>${c ? c.length > 1 ? `<u>${icone(c)}</u>+1` : `${icone(c)} + 1` : q > 1 ? `${q} eroi` : '1 eroe'}</i>${cst ? `<s>−${cst > 1 ? cst : ''}${mini('carta', '🃏')}</s>` : ''}</button>`; };
const segni = (st, k) => { const s = classi(st, k), b = bandiereDi(st, k); return `<span class="er-cl">${fila(st).map(c => `<i class="${s.has(c) ? 'si' : ''}${b.includes(c) ? ' ban' : ''}" style="--c:var(--${CLASSI[c].c})">${ico(c)}</i>`).join('')}</span>`; };
const tanti = (i, n) => n ? ` ${i}${n > 1 ? `<small>${n}</small>` : ''}` : '';
const riga = (st, k, io) => `<button class="af-g er-g${k === st.turno && st.fase !== 'fine' ? ' y' : ''}${io ? ' io' : ''}" data-tav="${k}" aria-label="La squadra di ${nomeH(st, k)}"><b>${nomeH(st, k)}</b><span class="er-tr">${st.vinti[k].map(m => mini(m, MOSTRI[m][1])).join('')}${tanti('🏆', bandiereDi(st, k).filter(c => c === 'x').length)}${tanti('🚩', bandiereDi(st, k).filter(c => c !== 'x').length)}${tanti('🎁', regali(st, k).length)}</span><span class="num tv-q" aria-label="${st.quante[k]} carte">${st.quante[k]}</span>${segni(st, k)}</button>`;
const tavola = (st, io) => { const n = st.nomi.length; return `<div class="af-tav er-tav" data-vivo>${posti(st).map(i => (io + i) % n).map(k => riga(st, k, k === io)).join('')}</div>`; };
const pena = m => { const p = MOSTRI[m][6]; return p === 'h' ? 'scarti tutta la mano' : p[0] === 'm' ? p[1] > 1 ? 'due tuoi eroi vanno a casa' : 'un tuo eroe va a casa' : `scarti ${p[1] > 1 ? 'due carte' : 'una carta'}`; };
const servono = m => { const [, , q, c] = MOSTRI[m], r = q - c.length; return T.elenco([...[...c].map(un), ...r > 1 ? [`${['', '', 'due', 'tre', 'quattro', 'cinque'][r]} ${c ? 'altri ' : ''}eroi`] : r ? [c ? 'un altro eroe' : 'un eroe'] : []]); };
const diMostro = m => { const [, , , , alto, basso, , premio, giu, cst] = MOSTRI[m]; return `Servono <b>${servono(m)}</b>.${cst ? ` Prima scarti <b>${cst > 1 ? 'due carte' : ARTI[cst > 0 ? '*' : cst]}</b>.` : ''} Con <b>${alto} o ${giu ? 'meno' : 'più'}</b> lo batti, con <b>${basso} o ${giu ? 'più' : 'meno'}</b> ${pena(m)}.<br>Premio: ${premio}`.replace('Servono <b>un eroe<', 'Serve <b>un eroe<'); };
// quante volte su cento riesce, con i punti che si hanno già
const riesce = (st, k, per, id) => { const q = somma(bonus(st, k, per, id).map(x => x[1])), fa = v => come(per, id, v) === 'si'; let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (fa(a + b + q)) n++; return Math.round(n / .36); };
const suoi = e => cose(e).map(x => `<br><span class="er-ic">${mini(x, carta(x).i)}</span> ${carta(x).d}${e.k && ['arcobaleno', 'sbagliata'].includes(cod(x)) ? ` Adesso: <b>${CLASSI[e.k].u}</b>.` : ''}`).join('');
const daVicino = (e, extra = '') => { const c = carta(e.id); return `<div>${faccia(e.id, { con: cose(e) })}<p><b>${c.n}</b>${c.d}${suoi(e)}${extra}</p></div>`; };
const apriSquadra = (st, k) => { const c = st.capi[k] && CLASSI[st.capi[k]]; T.sheet(`<h3>${nomeH(st, k)}</h3><div class="tv-guida">${c ? `<div><span class="er-p capo" style="--c:var(--${c.c})">${quadro('k:' + st.capi[k], c.capo[1])}<b>Capo</b></span><p><b>${c.capo[0]}</b>${c.capo[2]}${vestito(st, k)}</p></div>` : ''}${st.vinti[k].map(m => `<div><span class="er-p trofeo">${quadro(m, MOSTRI[m][1])}<b>Vinto</b></span><p><b>${MOSTRI[m][0]}</b>${MOSTRI[m][7]}</p></div>`).join('')}${bandiereDi(st, k).map(c => `<div>${bandiera(c)}<p><b>${BAN(c).n}</b>${BAN(c).d}</p></div>`).join('')}${((st.reg || [])[k] || []).map(x => `<div>${pacco(x)}<p><b>${REGALI[cod(x)][1]}</b>${REGALI[cod(x)][3]}</p></div>`).join('')}${st.sq[k].map(e => daVicino(e)).join('')}</div>${st.sq[k].length ? '' : '<p>Ancora nessun eroe.</p>'}<button class="btn" data-close>Chiudi</button>`, st.nomi[k]); };
const alto = el => {
  el.querySelector('.stage').classList.add('alto');
  const t = el.querySelector('.er-tav'); if (t) t.addEventListener('click', e => { const b = e.target.closest('[data-tav]'), v = T.scena.vista(); if (b && v) apriSquadra(v.st, +b.dataset.tav); });
};
// gli eroi e gli oggetti tra cui scegliere, divisi per chi li ha; tanti: in piccolo
const perSquadra = (st, l) => posti(st).map(k => {
  const q = st.sq[k].flatMap(e => [...l.includes(e.id) ? [[e.id, e]] : [], ...cose(e).filter(x => l.includes(x)).map(x => [x, e])]); if (!q.length) return '';
  return `<p class="af-di">Di <b>${nomeH(st, k)}</b></p>${l.length > 8 ? `<div class="er-mia" style="--n:6">${q.map(([id, e]) => (id === e.id ? pezzo({ ...e, u: false }, true) : cosa(id, e)).replace('data-e=', 'data-c=')).join('')}</div>` : `<div class="tv-mano af-mano er-mano">${q.map(([id, e]) => faccia(id, { tasto: true, si: true, con: id === e.id ? cose(e) : e.id })).join('')}</div>`}`;
}).join('');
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
  return `<div class="er-tiro"><p class="er-per">${quadro(t.id, m ? m[1] : c.i)}<b>${m ? m[0] : c.n}</b>${t.per === 'eroe' ? `<em>${numero(c.r)}</em>` : m ? `<em>${m[4]}${m[8] ? '−' : '+'}</em>` : ''}</p>${t.per === 'sfida' ? '' : `<p class="er-cosa">${m ? `Se si arrabbia, ${pena(t.id).replace('un tuo eroe', 'un eroe').replace('due tuoi eroi', 'due eroi').replace('scarti', 'si scartano')}` : c.d}</p>`}
    <div class="er-lati${t.d2 ? ' due' : ''}">${lato(st, 0)}${t.d2 ? lato(st, 1) : ''}</div><p class="er-come ${r === 'si' ? 'si' : 'no'}">${come}</p></div>`;
};
// i tasti che uno ha mentre si tira, su un tiro o su uno dei due: spinte, il −1 del Grande Druido, le carte da scartare per aggiungere punti
const tastiSpinte = (st, m, s, k) => [
  ...[...new Map(spinte(st, k, m).sort((a, b) => (carta(b).costo || 0) - (carta(a).costo || 0)).flatMap(id => carta(id).v.map((v, i) => [v + extra(st, k, v), [id, i]]))).entries()].map(([v, [id, i]]) => [v, `data-sp="${id}|${i}|${s}"`, carta(id).costo ? ' 🃏' : '']),
  ...potare(st, k) ? [[-1.5, `data-meno="${s}"`, '🌳', -1]] : [], ...butta(st, k, m).filter(b => b[2] === s).map(([q, v, , i]) => [v + .5, `data-butta="${q}|${s}"`, i, v])
].sort((a, b) => b[0] - a[0]).map(([v, dato, segnetto, vero = v]) => `<button class="btn ${v > 0 ? 'su' : 'giu'}" ${dato}>${segno(vero)}${segnetto}</button>`);
const spingi = (st, m, k) => (st.tiro.per === 'sfida' ? [0, 1] : [0]).map(s => { const b = tastiSpinte(st, m, s, k); return b.length ? `<div class="er-sp${b.length > 5 ? ' tante' : ''}">${st.tiro.d2 ? `<b>${nomeH(st, tiraChi(st.tiro, s))}</b>` : ''}${b.join('')}</div>` : ''; }).join('');
// per certe spinte e certi oggetti si scarta un'altra carta: quale?
const quale = (m, perche, fatto) => T.sheet(`<h3>Quale carta scarti?</h3><p>${perche}</p><div class="tv-mano af-mano er-mano er-paga">${ordina(m).map(id => faccia(id, { tasto: true, si: true })).join('')}</div><button class="btn alt" data-close>Lascia stare</button>`, 'Quale carta scarti?', s => s.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { T.closeSheet(); fatto(b.dataset.c); }));
const gira = (el, st, nuovo) => { if (nuovo && st.tiro && !st.tiro.mod.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.querySelectorAll('.er-dadi').forEach(d => d.classList.add('gira')); };

g.scena = (st, j, capo) => {
  if (st.fase === 'fine') {
    const w = st.vince[0], [a, b, m] = T.tavolo.vinta(st, `<p class="nota">${st.come === 'mostri' ? `Tre mostri battuti: ${st.vinti[w].map(x => mini(x, MOSTRI[x][1])).join(' ')}` : st.come === 'regali' ? `Con tre regali belli: ${regali(st, w).map(x => mini('r:' + cod(x), REGALI[cod(x)][2])).join(' ')}` : st.come === 'bandiere' ? `Con tre bandiere: ${bandiereDi(st, w).map(c => BAN(c).i).join(' ')}` : serve(st) > 6 ? 'Con sette classi diverse in squadra' : 'Con tutte le classi in squadra'}</p>${tavola(st, w)}`, capo);
    return [a, b, el => { m(el); alto(el); }];
  }
  const chiuso = document.querySelector('#sheet .er-paga'); if (chiuso && st.fase !== 'tiro') T.closeSheet();   // il tempo è finito mentre si sceglieva
  const solo = j === null, k = solo ? st.tocca : j, mio = st.mio || { m: [], nuove: [], l: null }, m = mio.m, f = st.fase, io = k ?? st.turno, tav = tavola(st, solo ? st.turno ?? 0 : j), sp = n => m.some(id => carta(id).t === n);
  if (f === 'capi') {
    const mia = T.tua(st, j), l = fila(st).filter(c => !st.capi.includes(c) && (c !== 'f' || st.nomi.length > 2));
    return [`${turno(mia, mia ? solo ? `${nomeH(st, k)}, scegli il capo` : 'Scegli il tuo capo' : `Sceglie ${nomeH(st, st.tocca)}`)}${diario(st, 1)}<div class="er-capi">${l.map(c => { const { capo: [n, i, d], c: col } = CLASSI[c]; return `<button data-k="${c}" aria-pressed="false" style="--c:var(--${col})"${mia ? '' : ' disabled'}><i>${mini('k:' + c, i)}</i><span><b>${n}</b><small>${d}</small></span></button>`; }).join('')}</div>`,
      mia ? '<button class="btn big" id="ok" disabled>Tocca un capo</button>' : T.toccaRiga(st), (el, manda) => {
        alto(el); const ok = el.querySelector('#ok'), b = el.querySelectorAll('[data-k]'); let su = null; if (!ok) return;
        b.forEach(x => x.onclick = () => { su = x.dataset.k; b.forEach(y => y.setAttribute('aria-pressed', y === x)); T.tone(520, .05); ok.disabled = false; ok.textContent = 'Scegli questo'; }); ok.onclick = () => { blocca(el); manda(['capo', su]); };
      }];
  }
  if (f === 'sfida' || f === 'tiro') {
    const sf = f === 'sfida', q = st.gioco, chi = sf ? nomeH(st, q.k) : nomeH(st, st.tiro.k), su = sf && q.su ? `<br>Su <b>${carta(q.su).n}</b> di ${nomeH(st, trova(st, q.su)[0])}` : '';
    const sopra = sf ? `${turno(false, `${chi} gioca una carta`)}${inMostra(st, q.id, su)}` : `${turno(false, st.tiro.per === 'sfida' ? 'Che sfida!' : `Tira ${chi}`)}${ilTiro(st)}${st.tiro.mod.length ? diario(st, 1) : ''}`;
    const sfi = sf && k !== null && k !== undefined && k !== q.k ? sfide(st, k, m) : [], tasti = sf ? '' : k === null || k === undefined ? '' : spingi(st, m, k), posso = sfi.length > 0 || tasti !== '', tuo = solo ? st.chiede !== null : posso && !mio.passo;
    const mount = (el, manda, nuovo) => { alto(el); gira(el, st, nuovo); if (nuovo && tuo && !solo) T.buzz(40); const via = x => { blocca(el); manda(x); };
      el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const [id, i, s] = b.dataset.sp.split('|'); carta(id).costo ? quale(m.filter(x => x !== id), `Per giocare <b>${b.textContent.trim().split(' ')[0]}</b> si scarta un'altra carta.`, x => via(['sp', id, +i, +s, x])) : via(['sp', id, +i, +s]); });
      el.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => via(['sfida', b.dataset.sf])); el.querySelectorAll('[data-meno]').forEach(b => b.onclick = () => via(['meno', +b.dataset.meno]));
      el.querySelectorAll('[data-butta]').forEach(b => b.onclick = () => { const [q, s] = b.dataset.butta.split('|'); quale(m, `Aggiungi <b>+${q === 'oro' ? 2 : 1}</b> al tuo tiro.`, x => via(['butta', q, +s, x])); }); el.querySelectorAll('[data-io]').forEach(b => b.onclick = () => manda(['io', +b.dataset.io])); };
    if (solo && st.chiede === null) return [`${sopra}${tav}`, `${spiega(sf ? 'Qualcuno la <b>sfida</b>? Tocca il suo nome.' : 'Qualcuno dà una <b>spinta</b>? Tocca il suo nome.')}<div class="er-chi">${posti(st).filter(x => !sf || x !== q.k).map(x => `<button class="btn alt" data-io="${x}">${nomeH(st, x)}</button>`).join('')}</div><button class="btn big" id="ok" data-x="avanti">${sf ? 'Nessuno: avanti' : 'Va bene così'}</button>`, mount];
    if (solo && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [a, b]; }
    if (!tuo) return [`${sopra}${tav}`, `<p class="tocca">${mio.passo ? 'Hai lasciato stare' : sf ? 'Qualcuno la sfida?' : 'Qualcuno dà una spinta?'}</p>`, mount];
    return [`${sopra}${tav}`, `${mio.fine ? `<div class="er-tempo"><i style="animation-duration:${Math.max(300, mio.fine - st.adesso)}ms"></i></div>` : ''}${posso ? sf ? `${spiega('Tirate i dadi tutti e due. <b>A parità vinci tu</b>, e la carta si butta.')}${sfi.map((id, i) => `<button class="btn big vieta" ${i ? '' : 'id="sf" '}data-sf="${id}">${carta(id).cl ? `Sfida! ${icone(carta(id).cl)} +3` : carta(id).reg ? `Sfida! ${carta(id).i} +${regali(st, k, carta(id).reg === 'brutti').length}` : 'Sfida!'}</button>`).join('')}` : tasti : spiega(sf ? 'Non hai nessuna sfida da giocare.' : 'Non puoi cambiare questo tiro.')}<button class="btn alt" id="no" data-x="passo">${posso ? 'Lascio stare' : 'Torna indietro'}</button>`, mount];
  }
  if (f === 'scelta') {
    const o = st.ora, chi = g.mancano(st), mia = solo || chi.includes(j), testo = T.esc(o.testo), quale = o.d ? inMostra(st, o.d) : '';
    if (!mia) return [`${turno(false, chi.length > 1 ? 'Scelgono gli altri' : `Sceglie ${nomeH(st, chi[0])}`)}${diario(st, 3)}${carta(o.d || '')?.t === 'capo' ? '' : quale}${tav}`, T.contano(st, chi, '')];
    if (solo && coperta(o) && st.ha !== k) { const [a, b] = T.tavolo.passa(st); return [`${a}${diario(st, 2)}`, b]; }
    const spg = o.d && !['chi', 'sino', 'eroi'].includes(o.t) ? `<p class="nota">${mini(o.d, carta(o.d).i)} ${carta(o.d).d}</p>` : '';
    const l = o.t === 'mano' ? m : o.t === 'miei' ? eroiDi(st, k) : o.t === 'coperte' || o.t === 'guarda' || o.t === 'sino' ? mio.l || [] : o.l, min = Math.min(o.min, l.length), cima = `${turno(true, solo ? nomeH(st, k) : 'Scegli tu!')}<p class="er-dom">${testo}</p>`;
    if (o.t === 'sino') return [`${cima}${o.d ? quale : l[0] ? inMostra(st, l[0]) : ''}${T.opz.aiuti && o.r === 'prova' ? `<p class="nota">Riesce il <b>${riesce(st, k, 'eroe', o.d)}%</b> delle volte</p>` : ''}${diario(st, 1)}${tav}`, `<button class="btn big" id="ok">${o.verbo}</button><button class="btn alt" id="no">No, dopo</button>`, (el, manda) => { alto(el); el.querySelector('#ok').onclick = () => { blocca(el); manda(['s', ['si']]); }; el.querySelector('#no').onclick = () => { blocca(el); manda(['s', ['no']]); }; }];
    if (o.t === 'guarda') return [`${cima}<div class="tv-mano af-mano er-mano">${ordina(l).map(id => faccia(id)).join('')}</div>`, `<button class="btn big" id="ok">${o.verbo}</button>`, (el, manda) => { alto(el); el.querySelector('#ok').onclick = () => { blocca(el); manda(['s', ['ok']]); }; }];
    const corpo = o.t === 'chi' ? `${o.d && carta(o.d).t !== 'capo' ? quale : ''}<div class="er-persone">${l.map(x => `<button data-c="${x}" aria-pressed="false"><b>${nomeH(st, x)}</b><span class="num tv-q">${st.quante[x]}</span>${segni(st, x)}</button>`).join('')}</div>` : ['eroi', 'miei', 'roba'].includes(o.t) ? perSquadra(st, l) : o.t === 'mostri' ? `<div class="er-tana">${l.map(x => mostro(st, x, k, true).replace('data-m=', 'data-c=')).join('')}</div>`
      : o.t === 'regali' ? `<div class="er-qcl uno">${l.map(x => `<button data-c="${x}" aria-pressed="false" style="--c:var(--${REGALI[cod(x)][4] ? 'grigio' : 'mint'})"><i>${mini('r:' + cod(x), REGALI[cod(x)][2])}</i><span>${REGALI[cod(x)][1]}${[-1, k].includes(diChi(st, x)) ? '' : `<small>di ${T.esc(st.nomi[diChi(st, x)])}</small>`}</span></button>`).join('')}</div>` : o.t === 'classe' ? `<div class="er-qcl">${l.map(x => `<button data-c="${x}" aria-pressed="false" style="--c:var(--${CLASSI[x].c})"><i>${ico(x)}</i>${CLASSI[x].n}</button>`).join('')}</div>` : `<div class="tv-mano af-mano er-mano${l.length > 8 ? ' tante' : ''}">${(o.ordine ? l : ordina(l)).map(id => faccia(id, { tasto: true, si: true })).join('')}</div>`;
    return [`${cima}${spg}${diario(st, 1)}${corpo}${o.t === 'mano' ? '' : tav}`, `${o.t === 'chi' ? '' : spiega('')}<button class="btn big" id="ok" disabled></button>${o.ruba ? '<button class="btn alt" id="ru" disabled>🦅 Prendilo tu</button>' : ''}`, (el, manda) => {
      alto(el); const ok = el.querySelector('#ok'), ru = el.querySelector('#ru'), sp = el.querySelector('.tv-spiega'), b = [...el.querySelectorAll('.stage [data-c]')]; let su = [];
      const segna = id => {
        b.forEach(x => { const i = su.indexOf(x.dataset.c); x.setAttribute('aria-pressed', i >= 0); if (o.ordine) x.dataset.n = i < 0 ? '' : i ? i + 1 : 'Tua'; });
        if (sp && o.t === 'regali') sp.innerHTML = id ? dentro(REGALI[cod(id)][3], REGALI[cod(id)][1], fig('r:' + cod(id))) : dentro('Tocca un regalo.'); else if (sp && o.t === 'classe') sp.innerHTML = dentro('Tocca una classe.'); else if (sp && o.t === 'mostri') sp.innerHTML = id ? dentro(`${diMostro(id)}${T.opz.aiuti && o.r === 'attacca' ? `<br>🎲 Riesce il <b>${riesce(st, k, 'mostro', id)}%</b> delle volte.` : ''}`, titolo(id, MOSTRI[id][1], MOSTRI[id][0]), fig(id)) : dentro('Tocca un mostro.');
        else if (sp) { const c = id && carta(id); sp.innerHTML = dentro(c ? c.d : o.max > 1 ? `Tocca ${min === o.max ? `<b>${min}</b> carte` : `fino a <b>${o.max}</b> carte`}.` : 'Tocca una carta per leggere cosa fa.', c ? c.n : '', id && fig(id)); if (o.t === 'eroi' || o.t === 'miei') if (!c && o.max < 2) sp.innerHTML = dentro('Tocca un eroe.'); }
        ok.disabled = su.length < min; ok.textContent = !su.length && !min ? 'Niente, vai avanti' : su.length < min ? min > 1 ? min - su.length > 1 ? `Ne mancano ${min - su.length}` : 'Ne manca 1' : o.t === 'chi' ? 'Tocca un nome' : o.t === 'eroi' || o.t === 'miei' ? 'Tocca un eroe' : o.t === 'mostri' ? 'Tocca un mostro' : o.t === 'regali' ? 'Tocca un regalo' : o.t === 'classe' ? 'Tocca una classe' : 'Tocca una carta' : o.t === 'chi' ? 'Va bene' : `${o.verbo}${su.length > 1 && !o.ordine ? `${o.verbo === 'Rinuncia' ? ' a' : ''} ${su.length} carte` : ''}`;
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
  const e_ = id => st.sq[k].find(e => e.id === id), usa = e => mia && st.pa >= costaUsa(e) && !stanco(e) && !bloccato(e) && carta(e.id).f.length > 0, gioca = id => mia && st.pa > 0 && puo(st, k, id), batti = x => mia && st.pa > 1 && bastano(st, k, x) && paghi(m, x), volpe = mia && st.pa >= (CAPO[st.capi[k]] || 9) && capoPuo(st, k), ban = bandiereDi(st, k), sventola = c => mia && puoBan(st, k, c, m), cresce = mia && pianta(st, k), miei = (st.reg || [])[k] || [];
  return [`${turno(mia, mia ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.turno])} ${nomeH(st, st.turno)}`, num(st.pa))}${diario(st, mia ? 1 : 2)}<div class="er-tana">${st.tana.map(x => mostro(st, x, k, batti(x))).join('')}</div>
    <div class="er-mia" style="--n:6">${ilCapo(st, k, volpe)}${st.cfg.na ? albero(st, k) : ''}${miei.map(x => pacco(x, mia && cod(x) === 'neve' && neve(st, k))).join('')}${st.vinti[k].map(x => x === 'pianta' && cresce ? trofeo(x).replace('trofeo', 'trofeo si') : trofeo(x)).join('')}${ban.map(c => bandiera(c, sventola(c))).join('')}${st.sq[k].map(e => pezzo(e, usa(e))).join('')}</div>${ventaglio(m, id => ({ si: gioca(id), piano: !mia || ['spinta', 'sfida'].includes(carta(id).t), nuova: mio.nuove.includes(id) }))}${tav}`,
    `${spiega('')}${mia ? `<button class="btn big" id="ok"></button><div class="er-due">${st.pa > 2 ? '<button class="btn alt" id="cambia">Cambia la mano</button>' : ''}${st.pa ? '<button class="btn alt" id="fine">Fine turno</button>' : ''}</div>` : ''}`, (el, manda) => {
      alto(el);
      const ok = el.querySelector('#ok'), sp = el.querySelector('.tv-spiega'), tutti = [...el.querySelectorAll('.er-tana button,.er-mia button,.er-mano button')], invia = x => { blocca(el); manda(x); }; let su = null;
      const base = () => { sp.innerHTML = dentro(mia ? T.opz.aiuti ? 'Tocca quello che <b>brilla</b>.' : 'Tocca una <b>carta</b>, un <b>eroe</b> o un <b>mostro</b>.' : 'Tocca una carta per leggere cosa fa.'); if (ok) { ok.textContent = st.pa ? 'Pesca una carta · 1 azione' : 'Fine turno'; ok.onclick = () => invia(st.pa ? 'pesca' : 'fine'); } };
      const fai = (t, x) => { if (ok) { ok.textContent = t; ok.onclick = x; } };
      const con = b => {
        const { c: id, e, m: x } = b.dataset;
        if (x) { sp.innerHTML = dentro(diMostro(x), titolo(x, MOSTRI[x][1], MOSTRI[x][0]), fig(x)); if (batti(x)) fai(`Attacca · 2 azioni${T.opz.aiuti ? ` · 🎲 ${riesce(st, k, 'mostro', x)}%` : ''}`, () => invia(['mostro', x])); return; }
        if (e === 'capo') { const [n, i, d] = CLASSI[st.capi[k]].capo; sp.innerHTML = dentro(d + vestito(st, k), titolo('k:' + st.capi[k], i, n), fig('k:' + st.capi[k])); if (volpe) fai(st.capi[k] === 'o' ? 'Prendi dagli scarti · 2 azioni' : 'Pesca da un altro · 1 azione', () => invia('capo')); return; }
        if (e === 'albero') { sp.innerHTML = dentro(perRegalo(st, k), '🎄 I regali'); return; }
        if (e && e.startsWith('r:')) { const [, n, i, d] = REGALI[cod(e.slice(2))]; sp.innerHTML = dentro(d, titolo(e, i, n), fig(e)); if (mia && e.startsWith('r:neve') && neve(st, k)) fai('Pesca una carta · gratis', () => invia('neve')); return; }
        if (e && e.startsWith('b:')) { const b = BAN(e[2]); sp.innerHTML = dentro(b.d, `${b.i} ${b.n}`); if (sventola(e[2])) fai('Usa la bandiera · gratis', () => invia(['ban', e[2]])); return; }
        if (e && e[1] === ':') { const [n, i, , , , , , d] = MOSTRI[e.slice(2)]; sp.innerHTML = dentro(d, titolo(e.slice(2), i, n), fig(e.slice(2))); if (cresce && e === 't:pianta') fai('Pesca una carta · gratis', () => invia('pianta')); return; }
        if (e) { const q = e_(e), c = carta(e); sp.innerHTML = dentro(`${c.d}${suoi(q)}${stanco(q) && mia ? '<br><b>In questo turno ha già tirato.</b>' : ''}`, c.n, fig(e)); if (usa(q)) fai(`Usa · ${num(costaUsa(q))}${T.opz.aiuti ? ` · 🎲 ${riesce(st, k, 'eroe', e)}%` : ''}`, () => invia(['usa', e])); return; }
        const c = carta(id); sp.innerHTML = dentro(`${c.d}${c.t === 'eroe' ? ` Con <b>${aVoce(c.r)}</b>.` : ''}${mia && !gioca(id) && ['oggetto', 'magia'].includes(c.t) ? ' <b>Adesso non si può giocare.</b>' : ''}`, c.t === 'eroe' ? `${icone(c.cl)} ${c.n}` : c.n, fig(id));
        if (!gioca(id)) return;
        const l = c.t === 'oggetto' ? bersagli(st, k, id) : [];
        fai('Gioca · 1 azione', () => l.length < 2 ? invia(['gioca', id, l[0] || null]) : T.sheet(`<h3>${c.n}: a chi?</h3>${perSquadra(st, l)}<button class="btn alt" data-close>Lascia stare</button>`, c.n, s => s.querySelectorAll('[data-c]').forEach(y => y.onclick = () => { T.closeSheet(); invia(['gioca', id, y.dataset.c]); })));
      };
      tutti.forEach(b => b.onclick = () => { su = su === b ? null : b; T.tone(520, .05); tutti.forEach(y => y.setAttribute('aria-pressed', y === su)); base(); if (su) con(su); });
      const f = el.querySelector('#fine');
      if (mia) { if (f) f.onclick = () => { if (f.dataset.ok) return invia('fine'); f.dataset.ok = 1; f.textContent = st.pa > 1 ? `Butti ${st.pa} azioni?` : 'Butti 1 azione?'; setTimeout(() => { delete f.dataset.ok; f.textContent = 'Fine turno'; }, 2500); }; const c = el.querySelector('#cambia'); if (c) c.onclick = () => { if (c.dataset.ok) return invia('cambia'); c.dataset.ok = 1; c.textContent = 'Tutte e 3 le azioni?'; setTimeout(() => { delete c.dataset.ok; c.textContent = 'Cambia la mano'; }, 2500); }; }
      base();
    }];
};
T.eroi = { CARTE, MAZZO, MOSTRI, CLASSI, mazzo: mazzoDi, mostri: cfg => chiavi(cfg, 'MOSTRI'), cose, stanco, costaUsa, capoPuo, puoBan, pianta, neve, regali, REGALI, paghi, potare, butta, sfide, spinte, bandiereDi, mostriDi, carta, puo, bersagli, bastano, lista, classi, trova, esito, totale, bonus, possono, bloccato, uno, liberi, avanti, comincia, pesca, poi };   // per le prove
T.scena.gioco(g);
}
