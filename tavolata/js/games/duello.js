{
// Duello stellare (0.52.0; prima Nonne contro nipoti, poi Duello di polpette): Canaglie dello spazio in due, con la sua espansione, i traditori, anche in tre (docs/espansioni.md,
// punto 3). Ambientazione, nomi, testi e disegni sono nostri. Motore come in Ladri di gemme: st.coda sono le cose da fare in fila; FA[f] ne fa
// una e torna true se aspetta qualcuno (st.ora), RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Coda vuota: tocca a st.turno.
// Ognuno ha due posti, st.pg[q] = [chi c'è nel posto 0, nel posto 1]; st.att[q] è il posto davanti. a = [q, posto] indica un personaggio.
const { LATI, SEGNI, CARTE, MAZZI, PERS } = T.data.duello;
const { turno: riga, spiega, tocchi } = T.tavolo;
const PG = Object.assign({}, ...Object.values(PERS));
const tipo = c => c.slice(0, 2), segno = c => c[2], di = c => CARTE[tipo(c)], genere = c => di(c)[2], ha = (c, x) => di(c)[4].includes(x), nomeC = c => di(c)[0].replace(/\u00AD/g, '');
const cuoriP = (id, tre) => PG[id][2] - (tre && id in PERS.n ? 1 : 0);   // in tre le guardie partono avanti: un cuore in meno (misurato con migliaia di partite a caso)
const oggetto = c => 'bv'.includes(genere(c));

const g = {
  id: 'duello', aiuti: 'Le carte che puoi giocare brillano', min: 2, max: 3, name: 'Duello stellare', color: 'lilac', meta: 'In 2, o in 3 coi traditori · un duello',
  icon: T.icon('<circle cx="29" cy="34" r="19"/><circle cx="71" cy="34" r="19"/><path d="M4 88q0-31 25-31 14 0 21 12 7-12 21-12 25 0 25 31z"/><path d="M50 8v84" stroke="var(--bg)" stroke-width="6"/>'),
  cosa: 'vedono le loro carte e giocano dal loro'
};
g.auto = { quanti: [[2, 4], [3, 3]] };   // quelli della scatola
g.righe = c => T.segAuto('Personaggi a testa', 'quanti', [[3, '3'], [4, '4'], [6, '6']], c.quanti) + `<div class="blk"><span>I traditori (Renegades)<small>In 3 ci sono sempre, per conto loro</small></span>${T.seg('zii', [['no', 'Senza'], ['aiuto', 'Aiutano'], ['contro', 'Contro']], c.zii || 'no')}</div>`;
g.leggi = () => ({ quanti: +(T.segv('quanti') ?? 4), zii: T.segv('zii') || 'no', tel: T.on('tel') });

// ---- chi c'è
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, posti = st => st.nomi.map((_, q) => q), andato = (st, q) => (st.via || []).includes(q);
const uguali = (a, b) => a[0] === b[0] && a[1] === b[1], pg = (st, a) => st.pg[a[0]][a[1]];
const dav = (st, q) => [q, st.att[q]], die = (st, q) => st.pg[q][1 - st.att[q]] ? [q, 1 - st.att[q]] : dav(st, q);   // chi è rimasto solo sta davanti e dietro
const quelli = (st, q) => [dav(st, q), [q, 1 - st.att[q]]].filter(a => pg(st, a)), solo = (st, q) => !st.ris[q] && quelli(st, q).length < 2;
const nemici = (st, q) => { const o = st.ordine, i = o.indexOf(q); return o.map((_, k) => o[(i + 1 + k) % o.length]).slice(0, -1); };
const rivale = (st, q) => st.rivali[q];   // in tre ognuno ne ha uno solo da battere
const nomeP = id => PG[id][0].replace(/^(Il|Lo|La|I) /, x => x.toLowerCase()), pn = (st, a) => `*${nomeP(pg(st, a).id)}*`;
const sul = (st, a, id) => pg(st, a) ? pg(st, a).og.filter(c => tipo(c) === id) : [];
const dote = (st, q, x) => quelli(st, q).some(a => pg(st, a).id === x && (PG[x][4] || a[1] === st.att[q]));   // chi sta dietro non fa niente, tranne quelli segnati
const immune = (st, a, da, id) => pg(st, a).id === 'cuffie' && a[0] !== da && st.quante[a[0]] > 0 && CARTE[id][2] === 'm';
const nascosto = (st, a) => sul(st, a, 'sa').length > 0 && !st.quante[a[0]];
const lanciMax = (st, q) => dote(st, q, 'peste') || sul(st, dav(st, q), 'ma').length ? 99 : 1 + (dote(st, q, 'sprint') ? 1 : 0) + st.extra;

// ---- cosa si può fare
const colpibili = (st, q, id) => nemici(st, q).flatMap(x => quelli(st, x)).filter(a => (a[1] === st.att[a[0]] || id === 'me' || id === 'cc' || sul(st, dav(st, q), 'bn').length > 0 || dote(st, q, 'spilungone'))
  && (id === 'av' || !nascosto(st, a)) && !immune(st, a, q, id) && (id !== 'pr' || pg(st, a).og.length > 0));
// i personaggi a portata di un'azione: i miei, e davanti dagli altri
const portata = (st, q, id) => [...quelli(st, q), ...nemici(st, q).flatMap(x => dote(st, q, 'spilungone') ? quelli(st, x) : [dav(st, x)])].filter(a => pg(st, a) && !immune(st, a, q, id));
const oggettiDi = (st, l) => l.flatMap(a => pg(st, a).og);
const davanti = (st, q, id) => oggettiDi(st, portata(st, q, id).filter(a => a[0] !== q || a[1] === st.att[q] || dote(st, q, 'spilungone')));
const mani = (st, q, id) => nemici(st, q).filter(x => st.quante[x] && !immune(st, dav(st, x), q, id));
const cose = (st, q, id) => [...(id === 'di' ? mani(st, q, id).map(x => 'm' + x) : []), ...oggettiDi(st, portata(st, q, id))];   // m1: una a caso dalla mano del posto 1
const coppie = (st, q, id) => posti(st).filter(x => quelli(st, x).length > 1 && (x === q || !quelli(st, x).some(a => immune(st, a, q, id))));
// contro chi si gioca: i personaggi fra cui scegliere, o null. usa: una sorpresa già messa
const bersagli = (st, q, id, usa) => {
  const c = CARTE[id];
  if (c[2] === 'b' || c[2] === 'v' && !usa) return dote(st, q, 'spilungone') ? [q, ...nemici(st, q)].flatMap(x => quelli(st, x)) : id === 'bi' ? [die(st, q)] : [die(st, q), ...nemici(st, q).map(x => dav(st, x))];
  return id === 'ca' ? portata(st, q, id).filter(a => pg(st, a).v !== 3) : c[4].includes('c') && id !== 'tu' ? colpibili(st, q, id) : null;
};
const SERVE = {
  sp: (st, q) => coppie(st, q, 'sp').length, qu: (st, q) => coppie(st, q, 'qu').length, mr: (st, q) => quelli(st, q).some(a => pg(st, a).v < pg(st, a).max), di: (st, q) => cose(st, q, 'di').length, sq: (st, q) => cose(st, q, 'sq').length,
  pu: (st, q) => davanti(st, q, 'pu').length, st: (st, q) => davanti(st, q, 'st').length || mani(st, q, 'st').length, bf: (st, q) => !immune(st, dav(st, rivale(st, q)), q, 'bf'), pt: (st, q) => !immune(st, dav(st, rivale(st, q)), q, 'pt'),
  re: st => !!st.cima, am: (st, q) => pg(st, dav(st, q)).v < pg(st, dav(st, q)).max, mo: () => false
};
const puo = (st, q, id, usa) => { const l = bersagli(st, q, id, usa), c = CARTE[id]; return l ? l.length > 0 : !(c[4].includes('s') && !c[4].includes('c')) && (!SERVE[id] || !!SERVE[id](st, q)); };
const va = (st, q, c) => puo(st, q, tipo(c)) && (genere(c) !== 'r' || st.tirati < lanciMax(st, q));
const addosso = (st, q, c) => pg(st, dav(st, q)).og.includes(c);
const comeLancio = (st, q, c) => { const p = pg(st, dav(st, q)); return st.tirati < lanciMax(st, q) && colpibili(st, q, 'ga').length > 0 && (p.og.includes(c) ? p.id === 'maga' && !ha(c, 'a') : p.id === 'terremoto' && tipo(c) !== 'ga' || p.id === 'giocoliera' && tipo(c) === 'sc'); };
const cambiabile = (st, q, c) => ha(c, 't') && posti(st).some(x => solo(st, x));
const usabile = (st, q, c) => genere(c) === 'v' && addosso(st, q, c) && (!st.nuove.includes(c) || dote(st, q, 'fretta') && !st.usi.fretta) && puo(st, q, tipo(c), true);
// quello che sa fare chi sta davanti, nel suo turno: cosa dice il tasto
const mossa = (st, q) => {
  const p = pg(st, dav(st, q)), m = st.quante[q]; if (!p || st.usi[p.id]) return '';
  return ({ spendaccione: !m && 'Pesca due carte', collezionista: p.og.some(c => !ha(c, 'a')) && 'Un oggetto 📌 per due carte', copiona: m > 0 && !!st.cima && genere(st.cima) === 'm' && puo(st, q, tipo(st.cima)) && `Rifai «${nomeC(st.cima)}»`, curioso: m > 0 && 'Cambia una carta' })[p.id] || '';
};
// con cosa ci si salva da t, cosa vale come colpo, cosa come schivata nella Patata bollente. m: la mano
const schive = (st, t, m) => {
  const p = pg(st, t.a); if (t.eff === 'pl') return m.filter(c => ha(c, 'c'));
  const mano = m.filter(c => t.any || ha(c, 's') || !t.muto && p.id === 'giocoliera' && ha(c, 'c')), su = t.muto ? [] : p.og.filter(c => tipo(c) === 'cp' || tipo(c) === 'mo' && !st.nuove.includes(c) || p.id === 'maga' && !ha(c, 'a'));
  return t.mira ? [...(m.length > 1 ? mano : []), ...(m.length ? su : [])] : [...mano, ...su];
};
const colpi = (st, a, m) => { const p = pg(st, a); return [...m.filter(c => ha(c, 'c') || p.id === 'terremoto' || p.id === 'giocoliera' && tipo(c) === 'sc'), ...p.og.filter(c => genere(c) === 'v' && ha(c, 'c') || p.id === 'maga' && !ha(c, 'a'))]; };
const parate = (st, a, m) => [...m.filter(c => ha(c, 's')), ...pg(st, a).og.filter(c => tipo(c) === 'cp' || tipo(c) === 'mo')];

// ---- i mazzi, gli scarti, il diario
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 14) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.ris = S.riserva.map(l => l.length); st.mazzi = S.mazzi.map(l => l.length); st.cima = S.scarti[S.scarti.length - 1] || null; };
const butta = (st, ...l) => { st.segreto.scarti.push(...l); };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const carte = n => n === 1 ? 'una carta' : `${n} carte`, cuori = n => n === 1 ? 'un cuore' : `${n} cuori`, detta = c => `*${nomeC(c)}*`;
const una = (st, x) => {   // dal mazzo di x; finito il suo, gli scarti diventano il mazzo di tutti
  const S = st.segreto; if (S.mazzi[x].length) return S.mazzi[x].pop();
  if (!S.comune.length && S.scarti.length) { S.comune = T.shuffle(S.scarti); S.scarti = []; dillo(st, 'Gli scarti si rimescolano, e diventano *il mazzo di tutti*'); }
  return S.comune.pop();
};
const pesca = (st, q, n, perche = '', x = q) => {
  if (dote(st, q, 'schizzinoso')) { st.coda.unshift({ f: 'assaggia', q, n, x }); return; }
  let p = 0; for (let c; p < n && (c = una(st, x)); p++) st.segreto.mani[q].push(c); conta(st); if (p) dillo(st, `${lui(st, q)} pesca ${carte(p)}${perche}`);
};
// gira una carta del mazzo di x: con la Veggente due, e vale la migliore per chi ce l'ha. buona: cosa spera q
const gira = (st, x, q, buona) => {
  const maga = posti(st).find(y => dote(st, y, 'cartomante')), l = []; for (let i = maga === undefined ? 1 : 2; i > 0; i--) { const c = una(st, x); if (c) { l.push(c); butta(st, c); } }
  return l.find(c => maga === undefined || buona(c) === (maga === q)) || l[0];
};
const doveSta = (st, c) => posti(st).flatMap(q => quelli(st, q)).find(a => pg(st, a).og.includes(c));
const cura = (st, a, n) => { const p = pg(st, a); if (!p || p.v >= p.max) return; const d = Math.min(n, p.max - p.v); p.v += d; dillo(st, `${pn(st, a)}: ${cuori(d)} in più`); };

// ---- i colpi. t: a chi lo prende, da chi lo tira, c la carta, eff che carta è (o la dote di uno), any: si schiva con tutto, muto: niente doti né oggetti
const tira = (st, da, a, eff, c = null) => { const r = !!CARTE[eff] && CARTE[eff][2] === 'r'; return { f: 'colpo', a, da, c, eff, lancio: r, any: eff === 'pz' || eff === 'cg', muto: eff === 'av', mira: r && dote(st, da, 'mira') }; };
const contro = (st, q, eff) => tira(st, q, dav(st, rivale(st, q)), eff);
const preso = (st, t) => {
  const p = pg(st, t.a), f = (a, n = 1) => ({ f: 'ferite', a, n, da: t.da, muto: t.muto });
  st.coda.unshift(...(t.eff === 'bb' ? quelli(st, t.a[0]).map(a => f(a)) : [f(t.a, t.eff === 'an' && p.v > 3 ? 2 : 1)]));
};
// schivato: prima l'effetto della carta tirata, poi quello della schivata (c, se conta)
const schivato = (st, t, c) => {
  const x = t.a[0], d = t.da, S = st.segreto, m = S.mani[x], l = [], id = c ? tipo(c) : '';
  if (t.mira && !t.pagata) { if (m.length) return chiedi(st, { ...t, f: 'paga', q: x, con: c }); dillo(st, 'ma serviva *un\'altra carta*'); preso(st, t); return; }
  if (t.eff === 'bt' && ogniDavanti(st).length) l.push({ f: 'spacca', q: d }); if (t.eff === 'ci' && m.length) l.push({ f: 'obbligo', q: x, da: d }); if (t.eff === 'bo') l.push({ f: 'pesco', q: d, n: 1 });
  if (t.eff === 'to' && pg(st, dav(st, d))) cura(st, dav(st, d), 1); if (t.eff === 'pi' && [d, x].some(y => quelli(st, y).length > 1)) l.push({ f: 'sposta', q: d, x });
  if (t.eff === 'yo' && t.c && leva(S.scarti, t.c)) { S.mani[d].push(t.c); dillo(st, `La saetta con l'elastico torna ${T.ad(st.nomi[d])} ${lui(st, d)}`); }
  if (t.eff === 'dg' && !t.sec) { const b = [x, 1 - t.a[1]]; if (pg(st, b)) l.push({ ...tira(st, d, b, 'dg', t.c), sec: 1 }); }
  if (dote(st, d, 'testarda')) l.push({ f: 'pesco', q: d, n: 1 });
  if (id === 'cr' || id === 'mo') l.push({ f: 'pesco', q: x, n: 1 }); if (id === 'pv' && t.lancio && t.c && leva(S.scarti, t.c)) { m.push(t.c); dillo(st, `${lui(st, x)} si tiene ${detta(t.c)}`); }
  if (id === 'om' || t.indietro) l.push(contro(st, x, id === 'om' ? 'om' : 'ninja'));
  st.coda.unshift(...l);
};
const ogniDavanti = st => oggettiDi(st, posti(st).map(q => dav(st, q)).filter(a => pg(st, a)));
// uno usa una carta per rispondere, dalla mano o da quelle che ha addosso. Torna true se è proprio di quel genere (come: s schivata, c colpo)
const usaCarta = (st, a, c, come) => {
  if (!leva(st.segreto.mani[a[0]], c)) { const p = pg(st, a); leva(p.og, c); if (p.id === 'maga' && !ha(c, 'a')) st.coda.unshift({ f: 'pesco', q: a[0], n: 1 }); if (genere(c) === 'v') sorpresa(st, a[0]); }
  butta(st, c); return ha(c, come);
};
const sorpresa = (st, q) => { if (dote(st, q, 'faidate') && !st.usi['f' + q]) { st.usi['f' + q] = 1; st.coda.unshift({ f: 'pesco', q, n: 1 }); } };
// da ha preso o fatto buttare una carta di x: dalla mano, o addosso ad a
const toccata = (st, x, da, a = dav(st, x)) => { const p = pg(st, a); if (x === da || !p) return; if (p.id === 'gelosa' && pg(st, dav(st, da))) st.coda.unshift(tira(st, x, dav(st, da), 'gelosa')); if (p.id === 'tirchio') st.coda.unshift({ f: 'pesco', q: x, n: 1 }); };
const buttaOgg = (st, q, c) => { const a = doveSta(st, c); if (!a) return; leva(pg(st, a).og, c); butta(st, c); dillo(st, `${pn(st, a)} butta ${detta(c)}`); toccata(st, a[0], q, a); };
const strappa = (st, x, da, a) => { const m = st.segreto.mani[x]; if (!m.length) return; const c = m.splice(T.rnd(m.length), 1)[0]; if (a) st.segreto.mani[da].push(c); else butta(st, c); dillo(st, a ? `${lui(st, da)} ruba una carta ${T.ad(st.nomi[x])} ${lui(st, x)}` : `${lui(st, x)} perde ${detta(c)}`); conta(st); toccata(st, x, da); };

// ---- chi passa davanti, chi esce
const scambia = (st, x, seguito) => { if (quelli(st, x).length < 2) return; st.att[x] = 1 - st.att[x]; dillo(st, `Passa davanti ${pn(st, dav(st, x))}`); mosso(st, x, seguito); };
const mosso = (st, x, seguito) => {   // è cambiato chi sta davanti
  const a = dav(st, x), r = rivale(st, x), l = [];
  posti(st).filter(f => rivale(st, f) === x).forEach(f => { const n = quelli(st, f).reduce((s, b) => s + sul(st, b, 'sn').length, 0) + (dote(st, f, 'spiona') ? 1 : 0); if (n) l.push({ f: 'pesco', q: f, n }); });
  if (quelli(st, x).length > 1) {
    if (dote(st, x, 'razzo') && pg(st, die(st, r))) l.push(tira(st, x, die(st, r), 'razzo')); if (sul(st, a, 'cg').length && pg(st, dav(st, r))) l.push(contro(st, x, 'cg'));
    if (!seguito && (dote(st, x, 'ballerina') || dote(st, x, 'casque')) && quelli(st, r).length > 1) l.push({ f: 'balla', q: x, r });
  }
  st.coda.unshift(...l);
};
const muore = (st, a) => {
  const p = pg(st, a), q = a[0], l = []; st.pg[q][a[1]] = null; st.suono = 'boom'; st.usciti[q].push(p.id); dillo(st, `*${nomeP(p.id)}*: ${LATI[st.lato[q]].via}!`);
  if (!quelli(st, q).length && !st.segreto.riserva[q].length) { butta(st, ...p.og); st.vince = posti(st).filter(x => rivale(st, x) === q); return; }
  const x = posti(st).find(y => dote(st, y, 'pigliatutto')); if (x === undefined) butta(st, ...p.og); else l.push({ f: 'piglia', q: x, x: q, og: p.og });
  posti(st).forEach(y => { if (dote(st, y, 'ficcanaso')) l.push({ f: 'pesco', q: y, n: 2 }); }); st.coda.unshift(...l);
  const i = st.coda.findIndex(t => t.fase), e = { f: 'entra', q, s: a[1] }; if (i < 0) st.coda.push(e); else st.coda.splice(i, 0, e);   // il prossimo entra quando la carta ha finito
};

// ---- i turni
const chiedi = (st, t) => { st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0]; st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f; return true; };
const apri = (st, k) => { Object.assign(st, { turno: k, tirati: 0, extra: 0, usi: {}, nuove: [], chiusa: false, segna: true, girato: true }); dillo(st, `Tocca ${T.ad(st.nomi[k])} ${lui(st, k)}`); st.coda.push({ f: 'inizio', q: k, fase: 1 }, { f: 'pesca', q: k, fase: 1 }); };
const passa = st => { const o = st.ordine; let i = o.indexOf(st.turno); for (let v = 0; v < o.length; v++) { i = (i + 1) % o.length; if (!i) st.giro++; if (!andato(st, o[i])) break; } apri(st, o[i]); };
const avanti = st => {
  st.ora = null;
  for (let i = 0; i < 4000; i++) {
    conta(st);
    if (st.vince) { Object.assign(st, { finita: true, fase: 'fine', ora: null, coda: [], tocca: undefined, suono: 'vince' }); st.vince.forEach(q => { st.vinte[q]++; }); return true; }
    const t = st.coda.shift();
    if (t) {
      if (!FA[t.f](st, t) || st.vince) continue;
      const o = st.ora, via = (o.chi || [o.q]).filter(q => andato(st, q)); if (!via.length) return true;
      st.ora = null; via.forEach(q => risponde(st, o, q, PIGRO[o.f](st, o, q))); if (o.chi) st.coda.unshift(o); continue;
    }
    if (st.chiusa || andato(st, st.turno)) { passa(st); continue; }
    st.tocca = st.turno; st.fase = !st.cfg.tel && st.ha !== st.turno ? 'copri' : 'turno'; return true;
  }
  return true;
};
const risponde = (st, t, q, x) => { if (!RISP[t.f](st, t, q, x)) return false; if (t.chi) t.chi = t.chi.filter(y => y !== q); return true; };
const testa = (lista, chiusa) => (st, t) => {   // Braccio di ferro e Patata bollente: a turno, finché uno non può
  const a = dav(st, t.q); if (!pg(st, a) || !pg(st, dav(st, t.k))) return;
  if (lista(st, a, st.segreto.mani[t.q]).length) return chiedi(st, { ...t, a }); dillo(st, `${lui(st, t.q)} non ha ${chiusa}`); st.coda.unshift({ f: 'ferite', a, n: 1, da: t.k });
};
const FA = {
  scelta: (st, t) => t.chi.length > 0 && chiedi(st, t),
  svela: st => {
    const S = st.segreto; posti(st).forEach(q => { const l = S.coppie[q], i = S.scelto[q] || 0; st.pg[q] = [l[i], l[1 - i]].map(id => persona(st, id)); if (dote(st, q, 'regalo')) st.coda.unshift({ f: 'mazzo', q, n: 3 }); });
    st.coda.push({ f: 'via' }); dillo(st, `Davanti ci sono ${posti(st).map(q => pn(st, dav(st, q))).join(' e ')}`);
  },
  via: st => { apri(st, st.ordine[0]); },
  inizio: (st, t) => { st.coda.unshift(...['bi', 'za', 'do'].flatMap(id => quelli(st, t.q).flatMap(a => sul(st, a, id).map(c => ({ f: 'aspetta', q: t.q, a, c }))))); },
  aspetta: (st, t) => {   // bomba, medusa e porta girevole, a inizio turno
    const { q, a, c } = t, p = pg(st, a), id = tipo(c); if (!p || !p.og.includes(c)) return; if (id === 'do') return void scambia(st, q);
    const mala = id === 'bi' ? 'e' : 'z', x = gira(st, q, q, y => segno(y) !== mala); if (!x) return; const si = segno(x) === mala;
    dillo(st, `${nomeC(c)} su ${pn(st, a)}: esce ${SEGNI[segno(x)]}${si ? id === 'bi' ? ', *scoppia!*' : ', *punge!*' : ', niente'}`);
    if (id === 'bi') { leva(p.og, c); if (si) butta(st, c); else { const b = die(st, rivale(st, q)); posa(st, c, b); dillo(st, `e va da ${pn(st, b)}`); } } if (si) st.coda.unshift({ f: 'ferite', a, n: id === 'bi' ? 3 : 1, da: null });
  },
  pesca: (st, t) => {
    const q = t.q, S = st.segreto; if (!t.chiesto && dote(st, q, 'mercatino') && ogniDavanti(st).length) return chiedi(st, { ...t, f: 'mercato' });
    const n = 2 + sul(st, dav(st, q), 'pn').length + (dote(st, q, 'gemelli') ? 1 : 0); if (!dote(st, q, 'fortuna')) return void pesca(st, q, n);
    pesca(st, q, 1); const c = una(st, q); if (!c) return; S.mani[q].push(c); const si = segno(c) === 'q'; dillo(st, `poi ${detta(c)} ${SEGNI[segno(c)]}`); if (si) pesca(st, q, 1, ' dal mazzo degli altri', rivale(st, q)); if (n > 2) pesca(st, q, n - 2);
  },
  pesco: (st, t) => { pesca(st, t.q, t.n, '', t.x ?? t.q); },
  assaggia: (st, t) => { const c = una(st, t.x); if (!c) return; st.segreto.vista = [c]; return chiedi(st, t); },
  mazzo: (st, t) => { const l = mazziDi(st, t.q); if (l.length > 1) return chiedi(st, t); pesca(st, t.q, t.n, '', l[0]); },
  tieni: (st, t) => { if (st.segreto.vista.length) return chiedi(st, t); },
  baule: (st, t) => { if (t.carte.length && t.ordine.length) return chiedi(st, { ...t, q: t.ordine[0] }); butta(st, ...t.carte); },
  cambia: (st, t) => { scambia(st, t.q); },
  colpo: (st, t) => {
    const p = pg(st, t.a), x = t.a[0]; if (!p) return;
    if (!t.visto) {
      t.visto = 1; if (CARTE[t.eff] && immune(st, t.a, t.da, t.eff)) { dillo(st, `ma ${pn(st, t.a)} non sente niente`); return; }
      if (!t.muto) {
        if (nascosto(st, t.a)) { dillo(st, `ma ${pn(st, t.a)} è *dietro la luna*`); return; }
        const prova = (cosa, mz) => { const c = gira(st, mz, x, y => segno(y) === 'p'), si = !!c && segno(c) === 'p'; if (c) dillo(st, `${cosa}: esce ${SEGNI[segno(c)]}${si ? ', *schivato!*' : ''}`); return si; };
        if (sul(st, t.a, 'po').length && prova('Asteroide', x)) return schivato(st, t, null); if (p.id === 'ninja' && prova('Il Roccioso', rivale(st, x))) { t.indietro = 1; return schivato(st, t, null); }
      }
    }
    if (schive(st, t, st.segreto.mani[x]).length) return chiedi(st, { ...t, q: x }); preso(st, t);
  },
  salvo: (st, t) => schivato(st, t.t, t.c),
  // n cuori in meno ad a, per colpa di da (null: di nessuno)
  ferite: (st, t) => {
    const { a, da } = t, p = pg(st, a), q = a[0]; if (!p) return; const b = p.id !== 'coccole' && quelli(st, q).find(y => pg(st, y).id === 'coccole' && pg(st, y).v > 1);
    if (b && t.sc === undefined) return chiedi(st, { ...t, f: 'scudo', q, b, max: Math.min(t.n, pg(st, b).v - 1) });
    if (t.sc) { pg(st, b).v -= t.sc; st.colpiti.push(b.join()); dillo(st, `${pn(st, b)}: ${cuori(t.sc)} in meno`); }
    const n = Math.min(t.n - (t.sc || 0), p.v); if (n < 1) return; p.v -= n; st.colpiti.push(a.join()); st.suono = 'no'; dillo(st, `${pn(st, a)}: ${cuori(n)} in meno`);
    if (!p.v) { muore(st, a); return; } if (t.muto) return;
    if (p.id === 'spina') st.coda.unshift(...Array.from({ length: n }, () => contro(st, q, 'spina')));
    if (da !== null && da !== q) { if (p.id === 'roccia') st.coda.unshift({ f: 'pesco', q, n }); if (p.id === 'rancorosa') for (let i = 0; i < n; i++) strappa(st, da, q); }
  },
  cane: (st, t) => {
    const { a, da } = t, q = a[0]; if (!pg(st, a)) return; if (immune(st, a, da, t.id)) { dillo(st, `${pn(st, a)} non sente niente`); return; }
    if (colpi(st, a, st.segreto.mani[q]).length) return chiedi(st, { ...t, q }); st.coda.unshift({ f: 'ferite', a, n: 1, da });
  },
  sfida: testa(colpi, 'altri colpi'), patata: testa(parate, 'altre schivate'),
  spacca: (st, t) => ogniDavanti(st).length > 0 && chiedi(st, t), obbligo: (st, t) => st.quante[t.q] > 0 && chiedi(st, t),
  sposta: (st, t) => [t.q, t.x].some(y => quelli(st, y).length > 1) && chiedi(st, t), balla: (st, t) => quelli(st, t.r).length > 1 && chiedi(st, t),
  piglia: (st, t) => { const l = pigliabili(st, t); if (l.length > 1) return chiedi(st, { ...t, l }); piglia(st, t, l[0]); },
  entra: (st, t) => { st.coda.unshift({ f: 'pesco', q: t.q, n: 2 }, { f: 'siede', q: t.q, s: t.s }); },
  siede: (st, t) => {
    const { q, s } = t, id = st.segreto.riserva[q].pop();
    if (id) { st.pg[q][s] = persona(st, id); dillo(st, `Arriva ${pn(st, [q, s])}`); if (id === 'regalo') st.coda.unshift({ f: 'mazzo', q, n: 3 }); }
    else if (st.att[q] === s && st.pg[q][1 - s]) { st.att[q] = 1 - s; dillo(st, `Resta solo ${pn(st, dav(st, q))}`); mosso(st, q); }
  },
  bis: (st, t) => {
    if (!st.quante[t.q] || !dote(st, t.q, 'bis') || !puo(st, t.q, t.id, true)) return; const l = bersagli(st, t.q, t.id, true); return chiedi(st, { ...t, a: l ? l.find(a => t.a && uguali(a, t.a)) || l[0] : null });
  },
  scarta: (st, t) => { const p = pg(st, dav(st, t.q)), n = st.quante[t.q] - Math.max(2, p ? p.v : 2, dote(st, t.q, 'tasche') ? 6 : 0); if (n > 0) return chiedi(st, { ...t, n }); },
  chiudi: st => { st.chiusa = true; }
};
const persona = (st, id) => { const v = cuoriP(id, st.nomi.length > 2); return { id, v, max: v, og: [] }; };
const mazziDi = (st, q) => [q, ...nemici(st, q)].filter(x => x === q || st.mazzi[x] > 0);
// quante carte prende dalla mano il Pigliatutto (le altre, fino a due, fra gli oggetti)
const pigliabili = (st, t) => { const m = t.x === t.q ? 0 : st.quante[t.x], o = t.og.length, tot = Math.min(2, m + o); return [0, 1, 2].filter(i => i <= Math.min(m, tot) && tot - i <= o); };
const piglia = (st, t, i) => {
  const m = st.segreto.mani[t.x], mia = st.segreto.mani[t.q], og = T.shuffle(t.og), k = Math.min(2 - i, og.length); for (let n = 0; n < i; n++) mia.push(m.splice(T.rnd(m.length), 1)[0]);
  mia.push(...og.splice(0, k)); butta(st, ...og); if (i + k) dillo(st, `Il Pigliatutto prende ${carte(i + k)}`); conta(st); if (i) toccata(st, t.x, t.q);
};
const posa = (st, c, a) => { const p = pg(st, a), v = p.og.find(x => tipo(x) === tipo(c)); if (v) { leva(p.og, v); butta(st, v); } p.og.push(c); };   // due uguali no: la nuova butta la vecchia

// ---- cosa fa una carta giocata da q. c: la carta vera, se torna o si prende al volo
const effetto = (st, q, id, a, y, c = null) => {
  const S = st.segreto, l = [], r = rivale(st, q), tutti = () => [...nemici(st, q).map(x => dav(st, x)), ...(quelli(st, q).length > 1 ? [die(st, q)] : []), ...nemici(st, q).filter(x => quelli(st, x).length > 1).map(x => die(st, x))];
  if (id === 'fr' || id === 'cc') l.push({ f: 'pesco', q, n: 1 }); if (id === 'pa') st.extra++;
  if (id === 'tu') l.push(...tutti().map(b => tira(st, q, b, id, c))); else if (CARTE[id][4].includes('c')) l.push(...Array.from({ length: id === 'pr' ? pg(st, a).og.length : 1 }, () => tira(st, q, a, id, c)));
  if (id === 'sp') l.push({ f: 'cambia', q: y }); if (id === 'qu') l.push(...y.map(x => ({ f: 'cambia', q: x }))); if (id === 'mr') quelli(st, q).forEach(b => cura(st, b, 1));
  if (id === 'ca') { pg(st, a).v = 3; dillo(st, `${pn(st, a)} va a *tre cuori*`); } if (id === 'bf') l.push({ f: 'sfida', q: r, k: q }); if (id === 'pt') l.push({ f: 'patata', q: r, k: q });
  if (id === 'cn') l.push(...tutti().map(b => ({ f: 'cane', a: b, da: q, id }))); if (id === 'gt') l.push(...quelli(st, r).map(b => ({ f: 'cane', a: b, da: q, id })));
  if (id === 'ba') { const o = [q, ...nemici(st, q)]; l.push({ f: 'baule', ordine: [...o, ...o], carte: o.flatMap(x => [una(st, x), una(st, x)]).filter(Boolean) }); }
  if (id === 'di' && y.length < 3) strappa(st, +y.slice(1), q, 1); else if (id === 'di') buttaOgg(st, q, y);
  if (id === 'sq') { const b = doveSta(st, y); leva(pg(st, b).og, y); S.mani[q].push(y); dillo(st, `${lui(st, q)} si prende ${detta(y)}`); toccata(st, b[0], q, b); }
  if (id === 'pu') y.forEach(x => x && buttaOgg(st, q, x)); if (id === 'st') { if (y[0]) buttaOgg(st, q, y[0]); if (y[1] !== null) strappa(st, y[1], q); }
  if (id === 'bs') { S.vista = [una(st, q), una(st, q), una(st, q)].filter(Boolean); l.push({ f: 'tieni', q, via: 1 }); } if (id === 'pg') l.push({ f: 'mazzo', q, n: 2 });
  if (id === 're') { const x = S.scarti.pop(); if (x) { S.mani[q].push(x); dillo(st, `e prende ${detta(x)}`); } }
  if (id === 'am') { const x = gira(st, q, q, z => segno(z) === 'q'), si = !!x && segno(x) === 'q'; if (x) dillo(st, `esce ${SEGNI[segno(x)]}`); cura(st, dav(st, q), si ? 2 : 1); }
  st.coda.unshift(...l);
};
// la scelta in più di qualche carta: y arriva da fuori, si controlla
const okY = (st, q, id, y) => {
  if (id === 'sp') return coppie(st, q, id).includes(y); if (id === 'di' || id === 'sq') return cose(st, q, id).includes(y); if (!['qu', 'pu', 'st'].includes(id)) return true; if (!Array.isArray(y)) return false;
  if (id === 'qu') return y.length > 0 && y.length < 3 && new Set(y).size === y.length && y.every(x => coppie(st, q, id).includes(x));
  const [c, x] = y, l = davanti(st, q, id); if (y.length !== 2 || c === null && x === null) return false;
  return id === 'st' ? (c === null || l.includes(c)) && (x === null || mani(st, q, id).includes(x)) : c !== x && (c === null || pg(st, dav(st, q)).og.includes(c)) && (x === null || l.includes(x));
};

// ---- le risposte. x arriva da fuori: si controlla sempre. Tornano true se vale
const lista1 = (x, l) => Array.isArray(x) && x[0] === 'c' && l.includes(x[1]);
const scambio = lista => (st, t, q, x) => {
  if (x === 'prendo') { st.coda.unshift({ f: 'ferite', a: t.a, n: 1, da: t.k }); return true; } if (!lista1(x, lista(st, t.a, st.segreto.mani[q]))) return;
  usaCarta(st, t.a, x[1], 'c'); dillo(st, `${lui(st, q)} butta ${detta(x[1])}`); st.coda.unshift({ f: t.f, q: t.k, k: q }); return true;
};
const siNo = fn => (st, t, q, x) => { if (x !== 'si' && x !== 'no') return; if (x === 'si') fn(st, t, q); return true; };
const RISP = {
  scelta: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 's' || ![0, 1].includes(x[1])) return; st.segreto.scelto[q] = x[1]; return true; },
  colpo: (st, t, q, x) => {
    if (x === 'prendo') { preso(st, t); return true; } if (!lista1(x, schive(st, t, st.segreto.mani[q]))) return; const c = x[1];
    dillo(st, `${pn(st, t.a)} schiva con ${detta(c)}`); const vera = usaCarta(st, t.a, c, 's'); st.suono = st.suono || 'tic'; st.coda.unshift({ f: 'salvo', t, c: vera ? c : null }); return true;
  },
  paga: (st, t, q, x) => {
    const m = st.segreto.mani[q]; if (x === 'prendo') { preso(st, t); return true; } if (!lista1(x, m)) return;
    leva(m, x[1]); butta(st, x[1]); dillo(st, `e butta anche ${detta(x[1])}`); st.coda.unshift({ f: 'salvo', t: { ...t, f: 'colpo', pagata: 1 }, c: t.con }); return true;
  },
  obbligo: (st, t, q, x) => { const m = st.segreto.mani[q]; if (!lista1(x, m)) return; leva(m, x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta ${detta(x[1])}`); if (dote(st, q, 'tirchio')) st.coda.unshift({ f: 'pesco', q, n: 1 }); return true; },
  cane: (st, t, q, x) => {
    if (x === 'prendo') { st.coda.unshift({ f: 'ferite', a: t.a, n: 1, da: t.da }); return true; } if (!lista1(x, colpi(st, t.a, st.segreto.mani[q]))) return;
    usaCarta(st, t.a, x[1], 'c'); dillo(st, `Per ${pn(st, t.a)}, ${lui(st, q)} butta ${detta(x[1])}`); return true;
  },
  sfida: scambio(colpi), patata: scambio(parate),
  spacca: (st, t, q, x) => { if (x === 'no') return true; if (!lista1(x, ogniDavanti(st))) return; buttaOgg(st, q, x[1]); return true; },
  sposta: (st, t, q, x) => { if (x === 'no') return true; if (!Array.isArray(x) || x[0] !== 'q' || ![q, t.x].includes(x[1]) || quelli(st, x[1]).length < 2) return; scambia(st, x[1]); return true; },
  scudo: (st, t, q, x) => { const n = Array.isArray(x) && x[0] === 'n' ? x[1] : -1; if (!Number.isInteger(n) || n < 0 || n > t.max) return; st.coda.unshift({ f: 'ferite', a: t.a, n: t.n, da: t.da, muto: t.muto, sc: n }); return true; },
  piglia: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'n' || !t.l.includes(x[1])) return; piglia(st, t, x[1]); return true; },
  mazzo: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'q' || !mazziDi(st, q).includes(x[1])) return; if (t.n > 1) st.coda.unshift({ ...t, n: t.n - 1 }); pesca(st, q, 1, x[1] === q ? '' : ' dal mazzo degli altri', x[1]); return true; },
  assaggia: (st, t, q, x) => {
    if (x !== 'si' && x !== 'no') return; const S = st.segreto, [c] = S.vista; S.vista = []; if (x === 'si') S.mani[q].push(c); else { butta(st, c); const y = una(st, t.x); if (y) S.mani[q].push(y); }
    dillo(st, x === 'si' ? `${lui(st, q)} pesca una carta` : `${lui(st, q)} butta ${detta(c)} e ne pesca un'altra`); if (t.n > 1) st.coda.unshift({ ...t, n: t.n - 1 }); return true;
  },
  tieni: (st, t, q, x) => { const S = st.segreto; if (!lista1(x, S.vista)) return; leva(S.vista, x[1]); butta(st, x[1]); S.mani[q].push(...S.vista); dillo(st, `${lui(st, q)} ne tiene ${S.vista.length} e butta ${detta(x[1])}`); S.vista = []; return true; },
  baule: (st, t, q, x) => { if (!lista1(x, t.carte)) return; st.segreto.mani[q].push(x[1]); dillo(st, `${lui(st, q)} prende ${detta(x[1])}`); st.coda.unshift({ f: 'baule', ordine: t.ordine.slice(1), carte: t.carte.filter(c => c !== x[1]) }); return true; },
  mercato: (st, t, q, x) => {
    if (x === 'no') { st.coda.unshift({ f: 'pesca', q, fase: 1, chiesto: 1 }); return true; } if (!lista1(x, ogniDavanti(st))) return; const a = doveSta(st, x[1]);
    leva(pg(st, a).og, x[1]); st.segreto.mani[q].push(x[1]); dillo(st, `${lui(st, q)} non pesca e si prende ${detta(x[1])}`); toccata(st, a[0], q, a); return true;
  },
  balla: siNo((st, t) => scambia(st, t.r, true)),
  bis: (st, t, q, x) => {
    if (x === 'no') return true; const m = st.segreto.mani[q]; if (!lista1(x, m)) return; leva(m, x[1]); butta(st, x[1]); st.usi.bis = 1; dillo(st, `L'Imitatore butta ${detta(x[1])} e *la rifà*`);
    if (t.id === 're') { const y = st.segreto.scarti, z = y.pop(); effetto(st, q, 're'); y.push(z); } else effetto(st, q, t.id, t.a, t.y); return true;   // il Retino non riprende la carta appena buttata
  },
  scarta: (st, t, q, x) => {
    const m = st.segreto.mani[q].slice(), l = Array.isArray(x) && x[0] === 'l' && x[1]; if (!Array.isArray(l) || l.length !== t.n || !l.every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; butta(st, ...l); dillo(st, `${lui(st, q)} butta ${carte(l.length)}`); return true;
  }
};
const PIGRO = {
  scelta: () => ['s', 0], colpo: () => 'prendo', paga: () => 'prendo', obbligo: (st, t, q) => ['c', st.segreto.mani[q][0]], cane: () => 'prendo', sfida: () => 'prendo', patata: () => 'prendo', spacca: () => 'no', sposta: () => 'no', scudo: () => ['n', 0],
  piglia: (st, t) => ['n', t.l[0]], mazzo: (st, t) => ['q', t.q], assaggia: () => 'si', tieni: st => ['c', st.segreto.vista[0]], baule: (st, t) => ['c', t.carte[0]], mercato: () => 'no', balla: () => 'no', bis: () => 'no', scarta: (st, t, q) => ['l', st.segreto.mani[q].slice(0, t.n)]
};

// ---- il proprio turno: 'fine', 's' si scambiano di posto, [cosa, carta, contro chi, altra scelta]. cosa: g gioca, l sparala come una saetta,
// u usa una sorpresa, r cambiala con una nuova, a la dote di chi sta davanti
const turno = (st, q, x) => {
  const S = st.segreto, m = S.mani[q], A = dav(st, q), p = pg(st, A);
  if (x === 'fine') { st.coda.push({ f: 'scarta', q, fase: 1 }, { f: 'chiudi', fase: 1 }); return avanti(st); }
  if (x === 's') { if (st.usi.s || quelli(st, q).length < 2) return; st.usi.s = 1; scambia(st, q); return avanti(st); }
  if (!Array.isArray(x)) return;
  const [che, c, a, y] = x, inMano = m.includes(c), id = inMano || p.og.includes(c) ? tipo(c) : '', su = l => !l || Array.isArray(a) && l.some(b => uguali(b, a)), chi = b => b ? ` ${oggetto(c) && che === 'g' ? 'addosso a' : 'contro'} ${pn(st, b)}` : '';
  if (che !== 'a' && !id) return;
  if (che === 'g') {
    if (!inMano || !va(st, q, c) || !su(bersagli(st, q, id)) || !okY(st, q, id, y)) return; leva(m, c); st.suono = 'tic'; dillo(st, `${lui(st, q)} gioca ${detta(c)}${bersagli(st, q, id) ? chi(a) : ''}`);
    if (oggetto(c)) { posa(st, c, a); st.nuove.push(c); } else { if (genere(c) === 'r') st.tirati++; butta(st, c); conta(st); effetto(st, q, id, a, y, c); }
  } else if (che === 'u') {
    if (inMano || !usabile(st, q, c) || !su(bersagli(st, q, id, true))) return; if (st.nuove.includes(c)) st.usi.fretta = 1; leva(p.og, c); st.suono = 'tic'; dillo(st, `${pn(st, A)} usa ${detta(c)}${bersagli(st, q, id, true) ? chi(a) : ''}`);
    if (p.id === 'bis' && !st.usi.bis) st.coda.push({ f: 'bis', q, id, a: a ?? null, y: y ?? null }); sorpresa(st, q); effetto(st, q, id, a, y, c); butta(st, c);
  } else if (che === 'l') {
    if (!comeLancio(st, q, c) || !su(colpibili(st, q, 'ga'))) return; st.tirati++; st.suono = 'tic'; dillo(st, `${pn(st, A)} spara ${detta(c)}${chi(a)}, come una saetta`); if (inMano) { leva(m, c); butta(st, c); } else usaCarta(st, A, c, 'c'); conta(st); effetto(st, q, 'ga', a, null, c);
  } else if (che === 'r') {
    if (!cambiabile(st, q, c)) return; leva(inMano ? m : p.og, c); butta(st, c); dillo(st, `${lui(st, q)} cambia ${detta(c)}`); pesca(st, q, 1);
  } else if (che === 'a') {
    if (!mossa(st, q)) return;
    if (p.id === 'spendaccione') pesca(st, q, 2); else if (p.id === 'collezionista') { if (inMano || !id || ha(c, 'a')) return; leva(p.og, c); butta(st, c); dillo(st, `${pn(st, A)} butta ${detta(c)}`); pesca(st, q, 2); }
    else if (!inMano) return; else if (p.id === 'copiona') { const z = tipo(st.cima); if (!su(bersagli(st, q, z)) || !okY(st, q, z, y)) return; leva(m, c); butta(st, c); conta(st); dillo(st, `${pn(st, A)} butta ${detta(c)} e rifà *${CARTE[z][0].replace(/\u00AD/g, '')}*${bersagli(st, q, z) ? chi(a) : ''}`); effetto(st, q, z, a, y); }
    else { leva(m, c); butta(st, c); S.vista = [una(st, q), una(st, rivale(st, q))].filter(Boolean); dillo(st, `${pn(st, A)} butta ${detta(c)}`); st.coda.unshift({ f: 'tieni', q }); }
    st.usi[p.id] = 1;
  } else return;
  return avanti(st);
};

// ---- la partita
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, tre = n === 3, contro1 = !tre && cfg.zii === 'contro', era = prima && prima.lato && prima.lato.length === n && !contro1 && prima.lato.join('').includes('z') === tre ? prima.lato : null;
  const lato = era ? [...era.slice(1), era[0]] : T.shuffle(tre ? ['n', 'p', 'z'] : contro1 ? ['z', T.pick(['n', 'p'])] : ['n', 'p']), dove = l => lato.indexOf(l);   // alla prossima si cambia squadra
  const ordine = tre ? [dove('p'), dove('n'), dove('z')] : lato.includes('n') ? [dove('n'), 1 - dove('n')] : [dove('p'), dove('z')], aiuto = !tre && cfg.zii === 'aiuto';
  const roba = (M, l, mio) => l === 'z' ? mio(M.zn, M.zp) : aiuto ? mio(M[l], M['z' + l]) : mio(M[l]), inizio = lato.map((l, q) => tre ? l === 'z' ? 5 : 4 : l === 'n' ? 4 : l === 'p' ? 5 : lato[1 - q] === 'n' ? 5 : 4);
  const mazzi = lato.map(l => T.shuffle(roba(MAZZI, l, (...x) => x.flat()))), riserva = lato.map(l => T.shuffle(roba(PERS, l, (...x) => x.flatMap(Object.keys))).slice(0, cfg.quanti));
  const st = {
    cfg, nomi, lato, ordine, rivali: lato.map((l, q) => tre ? dove({ n: 'z', z: 'p', p: 'n' }[l]) : 1 - q), pg: nomi.map(() => [null, null]), att: nomi.map(() => 0), turno: ordine[0], giro: 1, tirati: 0, extra: 0, usi: {}, nuove: [], colpiti: [],
    usciti: nomi.map(() => []), diario: [], coda: [{ f: 'scelta', chi: posti({ nomi }) }, { f: 'svela' }], ora: null, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : nomi.map(() => 0),
    segreto: { mazzi, comune: [], scarti: [], vista: [], scelto: [], coppie: riserva.map(l => l.splice(-2)), riserva, mani: mazzi.map((m, q) => m.splice(-inizio[q])) }
  };
  avanti(st); return st;
};
const ORDINE = Object.keys(CARTE), ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(tipo(a)) - ORDINE.indexOf(tipo(b)) || a.localeCompare(b));
g.privato = (st, j) => {
  const k = j === null ? st.tocca : j, S = st.segreto, t = st.ora; if (k === undefined) return { m: [] };
  return { m: ordina(S.mani[k]), ...(t && t.f === 'scelta' ? { due: S.coppie[k] } : {}), ...(t && t.q === k && ['assaggia', 'tieni'].includes(t.f) ? { v: S.vista } : {}) };
};
g.mancano = st => st.ora && st.ora.chi ? st.ora.chi : [];
g.mossa = (st, j, x) => {
  if (st.finita) return;
  const t = st.ora;
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.ha = st.tocca; st.fase = t ? t.f : 'turno'; return true; }
  const insieme = t && t.chi && st.cfg.tel && t.chi.length > 1; if (!insieme) st.colpiti = []; st.segna = !t; st.girato = false;
  if (x === 'salta') {
    if (j !== -1) return; if (!t) return turno(st, st.turno, 'fine');
    (t.chi ? st.cfg.tel ? t.chi.slice() : [t.chi[0]] : [t.q]).forEach(q => risponde(st, t, q, PIGRO[t.f](st, t, q))); if (t.chi) st.coda.unshift(t); return avanti(st);
  }
  if (st.fase === 'copri' || x === 'tempo') return;
  if (!t) return T.tua(st, j) ? turno(st, st.turno, x) : undefined;
  const q = t.chi ? j === null ? t.chi[0] : j : t.q; if (t.chi ? !t.chi.includes(q) : !T.tua(st, j)) return;
  if (!risponde(st, t, q, x)) return; if (t.chi) st.coda.unshift(t); avanti(st); return insieme && st.ora === t ? 'resta' : true;
};
g.prova = { va, bersagli, colpibili, schive, colpi, parate, cose, davanti, mani, coppie, mossa, comeLancio, cambiabile, usabile, okY, puo, dav, die, pg, quelli, nemici, rivale, posti, solo, dote, lanciMax, mazziDi, PIGRO, FA, tipo, genere, segno, ha, PG, effetto, avanti, conta, tira };
// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const colore = c => ha(c, 's') && !ha(c, 'c') && genere(c) === 'm' ? 'blu' : ({ r: 'coral', m: 'lemon', b: 'sky', v: 'mint' })[genere(c)];
const disegno = (c, nastro) => {
  const ge = genere(c), sotto = nastro || (ge === 'r' ? '👊 Sparo' : ha(c, 'c') ? ha(c, 's') ? '👊 o 💨' : '👊 Colpo' : '');
  return `${sotto ? `<s class="pp-r">${sotto}</s>` : ''}${oggetto(c) ? `<s class="pp-p">${ge === 'v' ? '⏳' : '📌'}</s>` : ''}${T.spazio(nomeC(c), `<span class="pp-e">${di(c)[1]}</span>`)}`;
};
const cartaH = (c, o = {}) => T.tavolo.carta(di(c)[0], disegno(c, o.nastro), colore(c), { c, classe: 'cu du', ...o });
const cosaFa = c => [genere(c) === 'r' ? 'Toglie <b>un cuore</b> a chi sta davanti dagli altri.' : '', di(c)[3] ? `${di(c)[3]}.` : '', genere(c) === 'v' ? '⏳ Si mette adesso e si usa <b>dal prossimo turno</b>.' : ''].filter(Boolean).join(' ');
const scheda = (i, k, t, d) => `<i>${T.spazio(t, i)}</i><div><small>${k}</small><b>${t}</b><p>${d}</p></div>`;
const corto = id => { const n = PG[id][0].replace(/^(L'|(Il Robot|Il Pilota|Capitana|Lo|La|Il) )/, ''); return n.length > 8 ? `<b class="l">${n}</b>` : n; };
const batte = (v, max) => '❤️'.repeat(v) + '🤍'.repeat(Math.max(0, max - v));
// un personaggio: chiaro chi sta davanti, scuro chi sta dietro
const tessera = (st, a) => {
  const p = pg(st, a), su = a[1] === st.att[a[0]]; if (!p) return `<span class="du-p vuoto">${st.finita ? '' : 'Arriva il prossimo'}</span>`;
  return `<button class="du-p${su ? ' su' : ''}${st.colpiti.includes(a.join()) ? ' colpito' : ''}" data-chi="${a}" aria-label="${PG[p.id][0]}, ${su ? 'davanti' : 'dietro'}"><i>${T.spazio(PG[p.id][0], PG[p.id][1])}</i><span>${corto(p.id)}<em aria-label="${p.v} cuori">${batte(p.v, p.max)}</em></span>${p.og.length ? `<u>${p.og.map(c => T.spazio(nomeC(c), di(c)[1])).join('')}</u>` : ''}</button>`;
};
const squadra = (st, q, j) => `<section class="du-sq${q === st.turno && !st.finita ? ' y' : ''}"><p><b>${q === j ? 'Tu' : nome(st, q)}</b><span>${LATI[st.lato[q]].icona}<b class="tv-q" aria-label="${st.quante[q]} carte in mano">${st.quante[q]}</b></span></p>${[st.att[q], 1 - st.att[q]].filter(s => st.pg[q][s] || st.ris[q] || s === st.att[q]).map(s => tessera(st, [q, s])).join('')}</section>`;
const campo = (st, j) => `<div class="du-campo" data-vivo>${(j === undefined ? st.ordine : [...nemici(st, j), j]).map(q => squadra(st, q, j)).join('')}</div>`;
const arrivi = st => `<p class="nota" data-vivo>In arrivo: ${posti(st).map(q => `${LATI[st.lato[q]].icona} <b>${st.ris[q]}</b>`).join(' ')}</p>`;
const frase = l => l.map(x => `${T.detto(x.replace(/^\*?[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]\*?$/.test(x) ? '' : '.'}`).join(' ');
const novita = (st, n) => { const d = st.diario, u = d[d.length - 1] || [], p = d[d.length - 2]; return frase((st.girato && p ? [...p, ...u.slice(1)] : u).slice(-n)); };   // appena cambia il turno si vede ancora com'è finito quello di prima
const ultimo = st => `<button class="pp-ultimo" data-storia data-vivo>${novita(st, 3)}</button>`;
const diario = st => `<button class="tv-tappeto pp-diario" data-storia data-vivo aria-label="Cosa è successo">${st.cima ? `<div class="pp-cima">${cartaH(st.cima)}</div>` : ''}<p class="tv-log">${novita(st, 5)}</p></button>`;
const griglia = h => `<div class="tv-mano pp-mano">${h}</div>`;
const lista = l => `<div class="pp-lista">${l.map(([k, t, n = '']) => `<button class="btn alt" data-k="${k}"><span>${t}</span><em>${n}</em></button>`).join('')}</div>`;
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k)));
const foglioCarte = (titolo, l, fn, piu = '') => foglio(titolo, griglia(l.map(([k, c, nastro]) => `<button data-k="${k}" class="cg cu du si" style="--c:var(--${c ? colore(c) : 'bg3'})"><i>${c ? disegno(c, nastro) : `<s class="pp-r">${nastro}</s><span class="pp-e">🫱</span>`}</i><b>${c ? di(c)[0] : 'Dalla mano, a caso'}</b></button>`).join('')) + piu, fn);
const dove = (st, q, c) => { const a = posti(st).flatMap(x => quelli(st, x)).find(b => pg(st, b).og.includes(c)); return a ? `${a[0] === q ? 'Tuo' : nome(st, a[0])}${a[1] === st.att[a[0]] ? '' : ' dietro'}` : ''; };
const conDove = (st, q, l) => l.map(c => c.length < 3 ? [c, null, nome(st, +c.slice(1))] : [c, c, dove(st, q, c)]);
const dettagli = (st, a) => {
  const p = pg(st, a); if (!p) return; const x = PG[p.id];
  T.sheet(`<div class="pp-scheda">${scheda(x[1], `${LATI[st.lato[a[0]]].icona} ${nome(st, a[0])} · ${a[1] === st.att[a[0]] ? 'davanti' : 'dietro'}`, x[0], `${batte(p.v, p.max)}<br>${x[3]}.`)}</div>${a[1] === st.att[a[0]] || x[4] ? '' : '<p class="pp-dist">Finché sta dietro la sua dote <b>non funziona</b>, a meno che non lo colpiscano.</p>'}
    ${p.og.length ? `<div class="tv-guida pp-g">${p.og.map(c => `<div>${cartaH(c)}<p><strong>${nomeC(c)}</strong>${cosaFa(c)}</p></div>`).join('')}</div>` : ''}<button class="btn" data-close>Chiudi</button>`, x[0]);
};
const ascolta = (el, st) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.pg ? v.st : st, c = e.target.closest('[data-chi]');
  if (c) dettagli(s, c.dataset.chi.split(',').map(Number));
  else if (e.target.closest('[data-storia]')) T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${s.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
});

// ---- le scelte di una carta: contro chi, quale oggetto, chi si scambia. Alla fine fn(a, y)
const chiSiSposta = (st, q, x) => x === q ? 'I tuoi due' : `Quelli di ${nome(st, x)}`;
const scegliY = (st, q, id, fn) => {
  if (id === 'sp') { const l = coppie(st, q, id); return l.length < 2 ? fn(l[0]) : foglio('Chi si scambia di posto?', lista(l.map(x => [x, chiSiSposta(st, q, x)])), x => fn(+x)); }
  if (id === 'qu') { const l = coppie(st, q, id), due = l.flatMap((x, i) => l.slice(i + 1).map(y => [x, y])); return foglio('Chi si scambia di posto?', lista([...l.map(x => [x, chiSiSposta(st, q, x)]), ...due.map(d => [d.join(), d.map(x => chiSiSposta(st, q, x)).join(' e ').replace(/ e Q/g, ' e q').replace(/ e I/g, ' e i')])]), x => fn(x.split(',').map(Number))); }
  if (id === 'di' || id === 'sq') { const l = cose(st, q, id); return l.length < 2 ? fn(l[0]) : foglioCarte(id === 'di' ? 'Cosa gli togli?' : 'Quale ti prendi?', conDove(st, q, l), fn); }
  const niente = '<button class="btn alt" data-k="">Nessuno</button>', l = davanti(st, q, id);
  if (id === 'pu') {
    const miei = pg(st, dav(st, q)).og, poi = c => { const r = l.filter(x => x !== c); if (!r.length) return fn([c, null]); foglioCarte(c ? 'E un altro?' : 'Quale va buttato?', conDove(st, q, r), x => fn([c, x || null]), c ? niente : ''); };
    return miei.length && l.length > miei.length ? foglioCarte('Uno dei tuoi?', conDove(st, q, miei), c => poi(c || null), niente) : poi(null);
  }
  if (id === 'st') {
    const m = mani(st, q, id), poi = c => !m.length ? fn([c, null]) : m.length < 2 ? fn([c, m[0]]) : foglio('E una carta di chi?', lista(m.map(x => [x, nome(st, x)])), x => fn([c, +x]));
    return l.length ? foglioCarte('Quale oggetto vola via?', conDove(st, q, l), c => poi(c || null), m.length ? niente : '') : poi(null);
  }
  fn(null);
};
const scegli = (st, q, id, l, fn, og) => {
  const poi = a => scegliY(st, q, id, y => { T.closeSheet(); fn(a, y ?? null); }); if (!l) return poi(null); if (l.length < 2) return poi(l[0]);
  foglio(og ? 'Addosso a chi?' : 'Contro chi?', lista(l.map(a => { const p = pg(st, a); return [a.join(), `${T.spazio(PG[p.id][0], PG[p.id][1])} ${PG[p.id][0]}`, `❤️${p.v} ${a[0] === q ? 'tuo, ' : ''}${a[1] === st.att[a[0]] ? 'davanti' : 'dietro'}`]; })), k => poi(k.split(',').map(Number)));
};
const perche = (st, q, c) => {
  const id = tipo(c); if (genere(c) === 'r' && st.tirati >= lanciMax(st, q)) return 'Hai già fatto lo <b>sparo</b> di questo turno.'; if (ha(c, 's') && !ha(c, 'c')) return 'Si gioca <b>quando arriva</b> un colpo.';
  return { pr: 'Nessuno davanti ha oggetti.', sp: 'Siete rimasti uno a testa.', qu: 'Siete rimasti uno a testa.', mr: 'I tuoi hanno già tutti i cuori.', di: 'Non hanno niente da togliere.', sq: 'Non ci sono oggetti in giro.', pu: 'Nessuno davanti ha oggetti.', ca: 'Hanno già tutti tre cuori.' }[id] || 'Adesso non può colpire nessuno.';
};
const percheU = (st, q, c) => tipo(c) === 'mo' ? 'Si usa <b>quando arriva</b> un colpo.' : st.nuove.includes(c) ? 'Si usa <b>dal prossimo turno</b>.' : addosso(st, q, c) ? 'Adesso non serve.' : 'Si usa quando <b>chi ce l\'ha sta davanti</b>.';
// cosa si può fare con una carta, la più ovvia per prima: [cosa dice il tasto, come parte]
const azioni = (st, q, c, mano, invia) => {
  const id = tipo(c), n = nomeC(c), gav = colpibili(st, q, 'ga');
  return [mano && va(st, q, c) && [`Gioca «${n}»`, () => scegli(st, q, id, bersagli(st, q, id), (a, y) => invia(['g', c, a, y]), oggetto(c))], !mano && usabile(st, q, c) && [`Usa «${n}»`, () => scegli(st, q, id, bersagli(st, q, id, true), (a, y) => invia(['u', c, a, y]))],
    (mano || addosso(st, q, c)) && comeLancio(st, q, c) && ['Sparala come una saetta', () => scegli(st, q, 'ga', gav, a => invia(['l', c, a]))], (mano || addosso(st, q, c)) && cambiabile(st, q, c) && ['Cambiala con una nuova', () => invia(['r', c])]].filter(Boolean);
};
const faDote = (st, q, m, invia) => {
  const p = pg(st, dav(st, q)); if (p.id === 'spendaccione') return invia(['a']); const via = (c, a, y) => { T.closeSheet(); invia(['a', c, a ?? null, y ?? null]); };
  if (p.id === 'collezionista') return foglioCarte('Quale oggetto butti?', p.og.filter(c => !ha(c, 'a')).map(c => [c, c]), c => via(c));
  foglioCarte('Quale carta butti?', m.map(c => [c, c]), c => p.id === 'curioso' ? via(c) : scegli(st, q, tipo(st.cima), bersagli(st, q, tipo(st.cima)), (a, y) => invia(['a', c, a, y])));
};

// ---- le risposte. Una carta da scegliere fra quelle buone: dalla mano o addosso. no: il tasto per non farlo, e cosa manda; vieta: è rosso
const unaSola = (l, su, si, testo, dice, no, manda1 = 'no', vieta = '') => [griglia(l.map(c => cartaH(c, { tasto: true, si: si(c), nastro: su.includes(c) ? 'Addosso' : '' })).join('')), `${spiega(testo)}<button class="btn big${vieta}" id="ok"${no ? '' : ' disabled'}>${no || 'Scegli una carta'}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
  tocchi(el, (c, ok) => [`${cosaFa(c)}${ok ? '' : ' <b>Qui non va.</b>'}`, nomeC(c), colore(c)], (c, ok) => { s = ok ? c : null; b.disabled = !s && !no; b.textContent = s ? `${dice} «${nomeC(s)}»` : no || 'Scegli una carta'; if (vieta) b.classList.toggle('vieta', !s); }, c => via(['c', c]));
  b.onclick = () => via(s ? ['c', s] : manda1);
}];
const rispondi = (st, a, l, m, testo, dice, n = 1) => { const su = l.filter(c => !m.includes(c)); return unaSola([...su, ...m], su, c => l.includes(c), testo, dice, pg(st, a).v <= n ? 'Niente: esce dal gioco' : `Niente: ${cuori(n)} in meno`, 'prendo', ' vieta'); };
const tasti = l => l.map(([k, t], i) => `<button class="btn ${i ? 'alt' : 'big'}" data-r='${JSON.stringify(k)}'>${t}</button>`).join('');
const suR = (el, manda) => { alto(el); el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { b.disabled = true; manda(JSON.parse(b.dataset.r)); }); };
const grande = (i, testo) => `<div class="who corto"><p class="s">${T.spazio(i)}</p><p>${testo}</p></div>`;
const nomeEff = t => CARTE[t.eff] ? `«${CARTE[t.eff][0].replace(/\u00AD/g, '')}»` : { razzo: 'la rincorsa del Razzo', spina: 'la vendetta della Vendicativa', gelosa: 'la vendetta dello Spinoso', ninja: 'il colpo che ha rimandato il Roccioso' }[t.eff];
const chiE = (st, a) => `<b>${PG[pg(st, a).id][0]}</b>`;
// [il titolo per chi deve rispondere, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  colpo: ['Arriva un colpo!', 'deve schivare', (st, t, mio) => { const l = schive(st, t, mio.m); return rispondi(st, t.a, l, mio.m, `Su ${chiE(st, t.a)}: ${nomeEff(t)}. ${t.any ? 'Si schiva con <b>una carta qualunque</b>.' : t.eff === 'pl' ? 'Si schiva solo buttando <b>un altro colpo</b>.' : T.opz.aiuti ? 'Tocca una carta che <b>brilla</b> per schivare.' : 'Hai una carta per <b>schivare</b>?'}${t.mira ? ' Poi ne butterai <b>un\'altra</b>.' : ''}`, 'Schiva con', t.eff === 'an' && pg(st, t.a).v > 3 ? 2 : 1); }],
  paga: ['Serve un\'altra carta', 'deve buttarne un\'altra', (st, t, mio) => rispondi(st, t.a, mio.m, mio.m, 'Gli spari del <b>Cannoniere</b> si schivano buttando anche un\'altra carta.', 'Butta')],
  obbligo: ['Butta una carta', 'butta una carta', (st, t, mio) => unaSola(mio.m, [], () => true, 'Hai schivato la Pistola tripla, ma devi buttare <b>un\'altra carta</b>.', 'Butta')],
  cane: ['Butta un colpo!', 'deve buttare un colpo', (st, t, mio) => rispondi(st, t.a, colpi(st, t.a, mio.m), mio.m, `${CARTE[t.id][0]} Per ${chiE(st, t.a)}: butta <b>un colpo</b> 👊.`, 'Butta')],
  sfida: ['Duello!', 'deve buttare un colpo', (st, t, mio) => rispondi(st, t.a, colpi(st, t.a, mio.m), mio.m, 'Butta <b>un colpo</b> 👊, poi tocca all\'altro. Il primo che non può perde un cuore.', 'Butta')],
  patata: ['Palla di fuoco!', 'deve buttare una schivata', (st, t, mio) => rispondi(st, t.a, parate(st, t.a, mio.m), mio.m, 'Butta <b>una schivata</b>, poi tocca all\'altro. Il primo che non può perde un cuore.', 'Butta')],
  spacca: ['Quale oggetto butti?', 'sceglie un oggetto', (st, t) => { const l = ogniDavanti(st); return [griglia(l.map(c => cartaH(c, { tasto: true, si: true, nastro: dove(st, t.q, c) })).join('')), ...unaSola([], [], null, 'Hanno schivato il Cannone a ioni: butti <b>un oggetto</b> di uno che sta davanti.', 'Via', 'Nessuno').slice(1)]; }],
  sposta: ['Chi si scambia di posto?', 'sceglie chi si sposta', (st, t) => [grande('ondadurto', 'Ha schivato, ma l\'onda d\'urto ha spostato <b>qualcuno</b>.'), tasti([...[t.x, t.q].filter(x => quelli(st, x).length > 1).map(x => [['q', x], chiSiSposta(st, t.q, x)]), ['no', 'Nessuno']]), suR]],
  scudo: ['Ci pensa Mamma Robot?', 'guarda Mamma Robot', (st, t) => [grande('mammarobot', `${chiE(st, t.a)} sta per perdere <b>${cuori(t.n)}</b>. Mamma Robot ne ha <b>${pg(st, t.b).v}</b>.`), tasti([...Array.from({ length: t.max }, (_, i) => t.max - i).map(n => [['n', n], t.max > 1 ? `Ne perde lei ${n}` : 'Sì, lo perde lei']), [['n', 0], 'No']]), suR]],
  piglia: ['Cosa ti prendi?', 'sceglie cosa prendersi', (st, t) => [grande('calamita', `È uscito uno di <b>${nome(st, t.x)}</b>: il Rottamaio prende <b>due carte</b>, a caso.`), tasti(t.l.map(i => [['n', i], i === 2 ? 'Due dalla mano' : i ? t.og.length ? 'Una dalla mano, un oggetto' : 'Una dalla mano' : t.og.length > 1 ? 'Due oggetti' : 'Un oggetto'])), suR]],
  mazzo: ['Da quale mazzo?', 'sceglie da dove pescare', (st, t, mio) => [`<p class="nota">Ne peschi ancora <b>${t.n}</b></p>${griglia(mio.m.map(c => cartaH(c)).join(''))}`, tasti(mazziDi(st, t.q).map(x => [['q', x], x === t.q ? 'Dal mio mazzo' : `Dal mazzo di ${nome(st, x)}`])), suR]],
  assaggia: ['Ti piace?', 'guarda la carta che ha pescato', (st, t, mio) => [`<div class="tv-una cu-una">${cartaH(mio.v[0])}</div>`, spiega(cosaFa(mio.v[0])) + tasti([['si', 'La tengo'], ['no', 'La butto e prendo l\'altra']]), suR]],
  tieni: ['Quale butti?', 'sceglie quali tenere', (st, t, mio) => unaSola(mio.v, [], () => true, `Ne butti <b>una</b>, ${mio.v.length > 2 ? 'le altre due vengono' : 'l\'altra viene'} in mano.`, 'Butta')],
  baule: ['Prendine una', 'sceglie dal baule', (st, t) => unaSola(t.carte, [], () => true, 'Una a testa, a turno, finché <b>finiscono</b>.', 'Prendi')],
  mercato: ['Un oggetto, o peschi?', 'guarda gli oggetti', (st, t) => [griglia(ogniDavanti(st).map(c => cartaH(c, { tasto: true, si: true, nastro: dove(st, t.q, c) })).join('')), ...unaSola([], [], null, 'Mister Tentacoli può prendere <b>un oggetto</b> invece di pescare.', 'Prendi', 'No, pesco').slice(1)]],
  balla: ['Si scambiano anche loro?', 'fa ballare tutti', (st, t) => [grande('scambiodirotta', `Puoi far scambiare di posto anche <b>quelli di ${nome(st, t.r)}</b>.`), tasti([['si', 'Sì, scambiali'], ['no', 'No']]), suR]],
  bis: ['La rifai?', 'può rifarla', (st, t, mio) => unaSola(mio.m, [], () => true, `Il Mutaforma: butta una carta e <b>rifai «${CARTE[t.id][0].replace(/\u00AD/g, '')}»</b>.`, 'Butta', 'No')],
  scarta: ['Troppe carte in mano', 'butta le carte di troppo', (st, t, mio) => [griglia(mio.m.map(c => cartaH(c, { tasto: true, si: true })).join('')), `${spiega(`Se ne tengono quante sono i <b>cuori</b> di chi sta davanti. Scegline <b>${t.n}</b> da buttare.`)}<button class="btn big" id="ok" disabled>Scegline ${t.n}</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')];
    tasti.forEach((x, i) => x.onclick = () => { if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === t.n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); } x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); b.disabled = l.length !== t.n; b.textContent = b.disabled ? `Scegline ${t.n}` : `Butta ${carte(t.n)}`; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['l', l.map(i => mio.m[i])]); };
  }]]
};
const schedaP = (id, tre) => scheda(PG[id][1], '❤️'.repeat(cuoriP(id, tre)), PG[id][0], `${PG[id][3]}.`);
const OBIETTIVO = { n: 'Batti i traditori', z: 'Batti le canaglie', p: 'Batti le guardie' };
g.scena = (st, j, capo) => {
  const k = st.tocca, t = st.ora, insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j, chi = k === undefined ? '' : nome(st, k), tre = st.nomi.length > 2;
  const m = f => (el, manda, nuovo) => { ascolta(el, st); (f || alto)(el, manda, nuovo); };
  if (st.fase === 'fine') {
    const q = st.vince[0], v = st.vinte.reduce((a, b) => a + b);
    return [`<div class="who"><p class="lead">${LATI[st.lato[q]].vince}</p><p class="n">${nome(st, q)}</p></div>${campo(st)}${v > 1 ? `<p class="nota">Partite vinte: ${st.nomi.map((x, i) => `${T.esc(x)} <b>${st.vinte[i]}</b>`).join(', ')}</p>` : ''}`, T.fineTasti(capo), m()];
  }
  const inizio = t && t.f === 'scelta';
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${inizio ? '' : campo(st) + ultimo(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${inizio ? `<p>Giochi con: <b>${LATI[st.lato[k]].icona} ${LATI[st.lato[k]].nome}</b></p>` : t ? `<p>${COMPITI[t.f][0]}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">${inizio ? 'Vedi i tuoi due' : 'Vedi le tue carte'}</button>`, m()];
  if (inizio) {
    if (!mia) return [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}`, '', m()];
    const l = LATI[st.lato[io]];
    return [`${riga(true, `${l.icona} Sei con: ${l.nome}`)}<p class="nota">Chi mandi <b>davanti</b>? Dagli altri si colpisce solo chi sta davanti.</p>${mio.due.map((id, i) => `<button class="pp-scheda du-due" data-due="${i}" aria-pressed="false">${schedaP(id, tre)}</button>`).join('')}`, `<button class="btn big" id="ok" disabled>Tocca uno dei due</button>`, m((el, manda) => {
      alto(el); const b = el.querySelector('#ok'), l = [...el.querySelectorAll('[data-due]')]; let s = null;
      l.forEach((x, i) => x.onclick = () => { s = i; T.tone(520, .05); l.forEach(y => y.setAttribute('aria-pressed', y === x)); b.disabled = false; b.textContent = `Davanti ${PG[mio.due[i]][0]}`; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['s', s]); };
    })];
  }
  if (t && mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, io); return [`${riga(true, COMPITI[t.f][0], j === null ? chi : '')}${ultimo(st)}${campo(st, io)}${mezzo}${arrivi(st)}`, basso, m(mount)]; }
  const miei = io === undefined ? [] : quelli(st, io).flatMap(a => pg(st, a).og), addossoH = si => miei.length ? `<p class="fase giorno">Addosso ai tuoi</p>${griglia(miei.map(c => cartaH(c, { tasto: true, si: si(c), nastro: dove(st, io, c) === 'Tuo' ? 'Davanti' : 'Dietro' })).join(''))}` : '';
  const manoH = si => mio.m.length ? griglia(mio.m.map(c => cartaH(c, { tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>';
  if (!mia) return [`${riga(false, t ? `${chi} ${COMPITI[t.f][1]}` : `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${campo(st, j)}${arrivi(st)}${diario(st)}${t && t.f === 'baule' ? griglia(t.carte.map(c => cartaH(c)).join('')) : ''}${manoH(() => false)}${addossoH(() => false)}`,
    spiega('Tocca una carta o un personaggio per sapere cosa fa.'), m(el => { alto(el); tocchi(el, c => [cosaFa(c), nomeC(c), colore(c)]); })];
  // il turno
  const az = c => azioni(st, io, c, mio.m.includes(c), () => {}), si = c => az(c).length > 0, d = mossa(st, io), ne = lanciMax(st, io) - st.tirati, puoS = !st.usi.s && quelli(st, io).length > 1, p = pg(st, dav(st, io));
  return [`${riga(true, 'Tocca a te!', tre ? OBIETTIVO[st.lato[io]] : ne > 9 ? 'spari quanti vuoi' : ne === 1 ? 'uno sparo' : ne > 0 ? `${ne} spari` : 'sparo fatto')}${tre ? '' : ultimo(st)}${campo(st, io)}${manoH(si)}${addossoH(si)}${tre ? ultimo(st) : ''}${arrivi(st)}`,
    `${spiega(!T.opz.aiuti || [...mio.m, ...miei].some(si) ? `Gioca ${T.opz.aiuti ? 'le carte che <b>brillano</b>, quante' : 'quante carte'} vuoi. Di spari 👊 <b>uno solo</b>.`.replace('uno solo', ne > 9 ? 'quanti vuoi' : ne === 1 ? 'uno solo' : ne > 0 ? `${ne}` : 'non più') : 'Non hai altro da giocare.')}<button class="btn big" id="ok">Fine turno</button><button class="btn alt" id="piu" hidden></button>${puoS || d ? `<div class="du-tasti">${puoS ? '<button class="btn alt" id="posto">🔄 Scambia di posto</button>' : ''}${d ? `<button class="btn alt" id="mossa">${T.spazio(PG[p.id][0], PG[p.id][1])} ${d}</button>` : ''}</div>` : ''}`, m((el, manda) => {
      alto(el); const [b, piu, posto, dt, sotto] = ['#ok', '#piu', '#posto', '#mossa', '.du-tasti'].map(x => el.querySelector(x)), invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let l = [];
      const fa = c => azioni(st, io, c, mio.m.includes(c), invia);
      tocchi(el, c => [`${cosaFa(c)}${si(c) ? '' : ` <b>${mio.m.includes(c) ? perche(st, io, c) : genere(c) === 'v' ? percheU(st, io, c) : ''}</b>`}`, nomeC(c), colore(c)], (c, ok) => { l = ok ? fa(c) : []; b.textContent = l.length ? l[0][0] : 'Fine turno'; piu.hidden = l.length < 2; piu.textContent = l.length > 1 ? l[1][0] : ''; if (sotto) sotto.hidden = l.length > 1; }, c => fa(c)[0][1]());
      b.onclick = () => l.length ? l[0][1]() : invia('fine'); piu.onclick = () => l[1][1](); if (posto) posto.onclick = () => { posto.disabled = true; posto.dataset.fermo = 1; manda('s'); }; if (dt) dt.onclick = () => faDote(st, io, mio.m, invia);
    })];
};
Object.defineProperty(g, 'rules', { get: () => {
  const guida = l => `<div class="tv-guida pp-g">${[...new Set(l.map(tipo))].sort((a, b) => ORDINE.indexOf(a) - ORDINE.indexOf(b)).map(id => `<div>${cartaH(id + 'q0')}<p><strong>${CARTE[id][0].replace(/\u00AD/g, '')}</strong>${cosaFa(id)}</p></div>`).join('')}</div>`;
  const gente = l => `<div class="pp-ruoli">${Object.keys(l).map(id => `<div class="pp-scheda">${schedaP(id)}</div>`).join('')}</div>`, apri = (t, d) => `<details class="mn-voi du-apri"><summary>${t}</summary>${d}</details>`;
  return `<ol><li>Uno gioca con le <b>guardie</b> 🛡️, l'altro con le <b>canaglie</b> 👾. Hai due personaggi in campo: uno <b>davanti</b> e uno <b>dietro</b>.</li><li>Nel tuo turno <b>peschi due carte</b> e ne giochi quante vuoi. Di spari 👊 <b>uno solo</b>.</li><li>Si colpisce <b>chi sta davanti</b>, e solo lui usa la sua dote. Una volta per turno puoi <b>scambiarli di posto</b> 🔄.</li><li>Gli oggetti 📌 si mettono addosso <b>a chi hai dietro</b>, o a chi sta davanti dagli altri. Funzionano quando chi ce l'ha è davanti.</li><li>A fine turno tieni tante carte quanti sono i <b>cuori</b> di chi hai davanti, almeno due.</li><li>Chi finisce i cuori esce: <b>peschi due carte</b> ed entra il prossimo. Vince chi li fa uscire <b>tutti</b>.</li></ol>
    <h4>Da sapere</h4><ol><li>Quando una carta dice di <b>girarne una</b>: 🍀 esce tre volte su otto, 🛡️ e 🪼 una su quattro, 💥 una su otto.</li><li>Due oggetti uguali non si tengono: <b>il nuovo butta il vecchio</b>.</li><li>Quando a uno resta <b>un personaggio solo</b>, le carte come Spostati! si possono cambiare con una nuova.</li><li><b>In tre</b> ci sono anche i traditori 😈: le canaglie devono battere le guardie, le guardie i traditori, i traditori le canaglie. Puoi colpire tutti, ma <b>vince chi fa uscire i suoi</b>. Le guardie partono con un cuore in meno.</li></ol>
    ${apri('🃏 Le carte', guida([...MAZZI.n, ...MAZZI.p]))}${apri('🛡️ Le guardie', gente(PERS.n))}${apri('👾 Le canaglie', gente(PERS.p))}${apri('😈 I traditori', gente({ ...PERS.zn, ...PERS.zp }))}${apri('⏳ Le carte dei traditori', `<p>Le sorprese ⏳ si mettono come gli oggetti e si usano <b>dal turno dopo</b>.</p>${guida([...MAZZI.zn, ...MAZZI.zp])}`)}`;
} });
T.scena.gioco(g);
}
