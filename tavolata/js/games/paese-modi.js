{
// Tre modi di «Mezzo paese è mio» (0.59.0): la ruota della fortuna, tutti dentro, tutto in vendita. Il motore è paese.js, che li chiama nei
// punti elencati in fondo a quel file; carte e numeri in data/paese-modi.js.
const K = T.paese, { g, MODI, FA, RISP, PIGRO, SCENE, COSA, POI, cosa, tav, inVendita, suoi, liv, vivo, vivi, tutto, delGruppo, conCase, prossimo, cE, affitto, prezzo, costo, spende, vendi, muovi, finoA, prende, presto, sospendi, assegna, libere, inGattabuia, fuoriDiQui, carte, casellaDi, dico, io, con, nomeB, soldi, nome, mia, frasi, spiega, pillola, foglio, invia } = K;
const { RUOTA, BONUS, FURBATE, SUPER, FUGA, COLPO, VETRINA, TIPI, SPECIALI, BOTTEGHE, PEDINE, POSTI } = T.data.paese;
const vuoto = n => Array.from({ length: n }, () => []), mischiate = o => T.shuffle(Object.entries(o).flatMap(([id, x]) => Array(x.q).fill(id)));
const mio = (st, j) => st.mio !== undefined ? st.mio : g.privato(st, j);
const LIBERO = ['tira', 'dopo', 'compra', 'paga'];   // quando si può giocare una carta

// ---- scegliere una bottega
const mieDaDare = (st, p) => suoi(st, p).filter(id => cosa(id).t !== 'posto' && !tutto(st, p, cosa(id).g) && !conCase(st, id));
const altruiDaPrendere = (st, p) => vivi(st).filter(q => q !== p).flatMap(q => mieDaDare(st, q));
const passaA = (st, p, id, testo) => { assegna(st, p, id); st.suono = 'si'; dico(st, `${io(st, p)} ${testo} *${nomeB(id)}*`); };
Object.assign(POI, {
  casa: { lista: (st, p) => suoi(st, p).filter(id => { const n = BOTTEGHE[id] && !st.ip[id] ? prossimo(st, id) : null; return n !== null && n <= 5 && cE(st, n); }), dice: 'Dove metti <b>la casa gratis</b>', tasto: 'Mettila qui', fa: (st, p, id) => { st.case[id] = prossimo(st, id); st.suono = 'si'; dico(st, `${io(st, p)} mette una casa gratis: *${nomeB(id)}*`); } },
  gratis: { lista: st => libere(st), dice: 'Prendi <b>gratis</b> una cosa libera', tasto: 'È mia!', fa: (st, p, id) => passaA(st, p, id, 'prende gratis') },
  compra: { lista: (st, p) => libere(st).filter(id => st.soldi[p] >= costo(st, p, prezzo(st, id), 'atto')), dice: 'Compra <b>quella che vuoi</b>', tasto: 'Comprala', fa: (st, p, id) => { spende(st, p, prezzo(st, id), 'atto'); passaA(st, p, id, 'compra'); } },
  scorciatoia: { lista: (st, p) => inVendita(st).filter(id => casellaDi(st, id) !== st.pos[p]), dice: 'Vai <b>su una bottega</b>', tasto: 'Vai qui', fa: POI.vai.fa },
  freno: { idx: (st, p) => [1, 2, 3, 4, 5, 6].map(k => (st.pos[p] + k) % tav(st).length), dice: 'Dove <b>ti fermi</b>', tasto: 'Mi fermo qui', fa: POI.vai.fa },
  // lo scambio: prima quella che vuoi (t.di: per forza da lui), poi quella che dai
  altrui: { lista: (st, p, t) => mieDaDare(st, p).length ? altruiDaPrendere(st, p).filter(id => t.di === undefined || st.di[id] === t.di) : [], dice: 'Quale <b>vuoi</b>', tasto: 'Voglio questa', fa: (st, p, id, t) => presto(st, { f: 'scegli', p, poi: 'mia', suo: id, altre: t.altre || 0 }) },
  mia: { lista: (st, p) => mieDaDare(st, p), dice: 'Cosa <b>dai</b> in cambio', tasto: 'Do questa', fa: (st, p, id, t) => {
    const q = st.di[t.suo]; if (!altruiDaPrendere(st, p).includes(t.suo)) return dico(st, `*${nomeB(t.suo)}* non c'è più: niente scambio`); assegna(st, q, id); passaA(st, p, t.suo, `dà ${nomeB(id)} e prende`);
    if (t.altre) presto(st, { f: 'scegli', p, poi: 'altrui', di: q, altre: t.altre - 1 });
  } },
  sottobanco: { lista: (st, p) => st.soldi[p] >= 50 ? libere(st) : [], dice: 'Quale compri a <b>50 €</b>', tasto: 'Questa', fa: (st, p, id) => { spende(st, p, 50, 'banca'); passaA(st, p, id, 'compra sottobanco'); } },
  frode: { lista: (st, p) => altruiDaPrendere(st, p).filter(id => st.soldi[p] >= Math.ceil(cosa(id).p / 2)), dice: 'Quale compri a <b>metà prezzo</b>', tasto: 'Questa', fa: (st, p, id) => { const n = Math.ceil(cosa(id).p / 2), q = st.di[id]; st.soldi[p] -= n; prende(st, q, n); passaA(st, p, id, `dà ${soldi(n)} ${con(st, 'a', q).replace(/\*/g, '')} e prende`); } },
  sfratto: { lista: (st, p) => altruiDaPrendere(st, p), dice: 'Quale <b>ti prendi</b>', tasto: 'È mia!', fa: (st, p, id) => passaA(st, p, id, `sfratta ${nome2(st, st.di[id])} e prende`) },
  colore: { lista: (st, p) => st.soldi[p] < 500 ? [] : Object.keys(BOTTEGHE).filter(id => st.di[id] !== undefined && st.di[id] !== p && tav(st).includes(id) && tutto(st, st.di[id], id[0])), dice: 'Quale colore compri per <b>500 €</b>', tasto: 'Tutto il colore', fa: (st, p, id) => {
    const q = st.di[id]; st.soldi[p] -= 500; prende(st, q, 500);
    delGruppo(st, id[0]).forEach(x => { while (liv(st, x)) vendi(st, q, x); assegna(st, p, x); });   // le case tornano alla banca, i soldi a chi le aveva
    st.suono = 'si'; dico(st, `${io(st, p)} compra tutto il colore *${T.data.paese.GRUPPI[id[0]][0]}* ${con(st, 'da', q)}`);
  } },
  completo: { lista: (st, p) => Object.keys(BOTTEGHE).filter(id => tav(st).includes(id) && st.di[id] !== p && delGruppo(st, id[0]).every(x => x === id || st.di[x] === p) && !(st.di[id] !== undefined && conCase(st, id))), dice: 'Quale <b>ti manca</b>', tasto: 'È mia!', fa: (st, p, id) => passaA(st, p, id, 'completa il colore con') }
});
const nome2 = (st, p) => K.chiama(st, p);

// ---- scegliere una persona. tutti: c'è anche il tasto per prenderli tutti
const altri = (st, p) => vivi(st).filter(q => q !== p);
const PERSONE = {
  mancia: { lista: altri, dice: 'Chi ti dà <b>100 €</b>?', fa: (st, p, q) => presto(st, { f: 'paga', p: q, n: 100, a: p }) },
  spinta: { lista: (st, p) => altri(st, p).filter(q => !st.dentro[q]), dice: 'Chi va in <b>supergattabuia</b>?', fa: (st, p, q) => superDentro(st, q, p) },
  mani: { lista: (st, p) => altri(st, p).filter(q => st.mani[q]), dice: 'A chi rubi <b>una furbata</b>?', fa: (st, p, q) => { sposta(st, q, p, 1); dico(st, `${io(st, p)} ruba una furbata ${con(st, 'a', q)}`); } },
  ricatto: { lista: altri, tutti: '50 € da ognuno', dice: 'Chi ti dà <b>150 €</b>? O <b>tutti</b>?', fa: (st, p, q) => q < 0 ? presto(st, ...altri(st, p).map(x => ({ f: 'paga', p: x, n: 50, a: p }))) : presto(st, { f: 'paga', p: q, n: 150, a: p }) },
  denuncia: { lista: (st, p) => altri(st, p).filter(q => !st.dentro[q]), dice: 'Chi va <b>in gattabuia</b>?', fa: (st, p, q) => inGattabuia(st, q) }
};
FA.persona = (st, t) => {
  const P = PERSONE[t.poi], l = vivo(st, t.p) ? P.lista(st, t.p) : [];
  if (!l.length) return dico(st, `${io(st, t.p)}: *non c'è nessuno*`);
  if (l.length === 1 && !P.tutti) return P.fa(st, t.p, l[0]);
  st.ora = { ...t, l };
};
RISP.persona = (st, t, x) => { const q = Array.isArray(x) && x[0] === 'h' ? x[1] : null, P = PERSONE[t.poi]; if (!t.l.includes(q) && !(q === -1 && P.tutti)) return; st.ora = null; P.fa(st, t.p, q); return true; };
PIGRO.persona = (st, t) => ['h', t.l[0]];
COSA.persona = 'sceglie qualcuno';
SCENE.persona = (st, t) => [frasi(st, 2), `${spiega(PERSONE[t.poi].dice)}${PERSONE[t.poi].tutti ? `<button class="btn big" id="ok" data-z='["h",-1]'>${PERSONE[t.poi].tutti}</button>` : ''}<div class="pa-scelte">${t.l.map(q => `<button class="btn alt" data-z='["h",${q}]'>${PEDINE[q][0]} ${nome(st, q)}</button>`).join('')}</div>`];

// ---- le carte in mano: st.segreto.mano[p] = [[id, il turno in cui è arrivata]]; quante sono si vede (st.mani), quali no
const TUTTE = { ...BONUS, ...FURBATE, ...SUPER };
const conta = (st, p) => { const m = st.segreto.mano[p]; st.mani[p] = m.length; if (st.supn) st.supn[p] = Math.min(st.supn[p], m.filter(c => SUPER[c[0]]).length); };
const rimetti = (st, id) => { const l = st.segreto[SUPER[id] ? 'super' : 'mazzetto']; if (st.cfg.modo === 'jackpot') l.splice(T.rnd(l.length + 1), 0, id); else l.unshift(id); };
const MAXMANO = 6;   // la regola «per chi comincia» del foglio: le più vecchie si scartano da sole
const riceve = (st, p, l) => { const m = st.segreto.mano[p]; m.push(...l.map(id => [id, st.tn])); if (st.cfg.modo === 'galera') while (m.length > MAXMANO) rimetti(st, m.shift()[0]); conta(st, p); };
const pesca = (st, p, n = 1, q = 'mazzetto') => { for (let k = 0; k < n && st.segreto[q].length; k++) riceve(st, p, [st.segreto[q].pop()]); };
const sposta = (st, da, a, n) => { const m = st.segreto.mano[da], l = []; while (l.length < n && m.length) l.push(m.splice(T.rnd(m.length), 1)[0][0]); conta(st, da); riceve(st, a, l); };
const ceUna = poi => (st, p) => POI[poi].lista(st, p, {}).length ? '' : 'Adesso non c\'è niente da scegliere.';
const ceUno = poi => (st, p) => PERSONE[poi].lista(st, p).length ? '' : 'Adesso non c\'è nessuno.';
const scegli = (poi, o = {}) => (st, p) => sospendi(st, { f: 'scegli', p, poi, ...o }), persona = poi => (st, p) => sospendi(st, { f: 'persona', p, poi });
const gira = o => (st, p) => sospendi(st, ...Array(o.due ? 2 : 1).fill({ f: 'gira', p, ...o }));
// cosa fa ogni carta: no(st, p) dice perché adesso non serve; fa(st, p) la gioca
const GIOCA = {
  rifai: { fa: gira({ meglio: 1 }) }, verde: { fa: gira({ verde: 1 }) }, ruota: { fa: gira({}) }, due: { fa: gira({ due: 1 }) },
  casa: { no: ceUna('casa'), fa: scegli('casa') }, cantiere: { no: ceUna('casa'), fa: scegli('casa') }, bottega: { no: ceUna('gratis'), fa: scegli('gratis') },
  semaforo: { fa: st => { st.verde = true; } }, retro: { fa: st => { st.retro = true; } },
  freno: { fa: (st, p) => { st.ora = null; st.ancora = !!st.verde; st.verde = false; presto(st, { f: 'scegli', p, poi: 'freno' }); } },
  malloppo: { no: st => st.monte ? '' : 'Il malloppo è vuoto.', fa: (st, p) => malloppo(st, p) }, ape: { no: (st, p) => st.ape === p ? 'Ci sei già sopra.' : '', fa: (st, p) => sali(st, p) },
  scorciatoia: { fa: scegli('scorciatoia') }, baratto: { no: ceUna('altrui'), fa: scegli('altrui') }, cambio: { no: ceUna('altrui'), fa: scegli('altrui') },
  vroom: { no: ceUna('gratis'), fa: (st, p) => sospendi(st, { f: 'muovi', p, n: finoA(st, p, id => inVendita(st).includes(id) && st.di[id] === undefined) }, { f: 'regala', p }) },
  sottobanco: { no: ceUna('sottobanco'), fa: scegli('sottobanco') }, frode: { no: ceUna('frode'), fa: scegli('frode') },
  spinta: { no: ceUno('spinta'), fa: persona('spinta') }, mancia: { fa: persona('mancia') }, mani: { no: ceUno('mani'), fa: persona('mani') },
  fuga: { no: (st, p) => st.dentro[p] ? '' : 'Non sei in gattabuia.', fa: (st, p) => { fuoriDiQui(st, p); st.sup[p] = -1; } },
  doppio: { no: ceUna('altrui'), fa: scegli('altrui', { altre: 1 }) }, colore: { no: ceUna('colore'), fa: scegli('colore') }, sfratto: { no: ceUna('sfratto'), fa: scegli('sfratto') },
  ricatto: { fa: persona('ricatto') }, colpaccio: { fa: (st, p) => { prende(st, p, 400); dico(st, `${io(st, p)} prende *${soldi(400)}* dalla banca`); st.suono = 'si'; } },
  retata: { fa: (st, p) => altri(st, p).filter(q => !st.dentro[q]).forEach(q => inGattabuia(st, q)) }
};
FA.regala = (st, { p }) => { const id = tav(st)[st.pos[p]]; if (inVendita(st).includes(id) && st.di[id] === undefined) passaA(st, p, id, 'prende gratis'); };
// perché adesso no (o niente): la leggono il foglio della carta e il motore
const perche = (st, p, [id, tn]) => {
  const t = st.ora, c = TUTTE[id];
  if (!t || t.p !== p || st.turno !== p || !LIBERO.includes(t.f)) return 'Si gioca quando <b>tocca a te</b>.';
  if (st.cfg.modo === 'galera' && tn >= st.tn) return 'È appena arrivata: si gioca <b>dal prossimo turno</b>.';
  if (c.w === 'tira' && (t.f !== 'tira' || st.dentro[p])) return 'Si gioca <b>prima di tirare</b> i dadi.';
  if (c.w === 'passi' && (!['tira', 'dopo'].includes(t.f) || st.dentro[p])) return 'Si gioca <b>prima di tirare</b> i dadi.';
  return GIOCA[id].no ? GIOCA[id].no(st, p) : '';
};
const usaCarta = (st, p, i, id) => {
  const m = st.segreto.mano[p], c = Number.isInteger(i) && m[i];
  if (!c || c[0] !== id || perche(st, p, c)) return;
  m.splice(i, 1); rimetti(st, id); conta(st, p); dico(st, `${io(st, p)} gioca *${TUTTE[id].n}*`); GIOCA[id].fa(st, p); return true;
};
const tessera = (c, attr, spenta, sotto = '') => `<button class="pa-t${spenta ? ' spenta' : ''}${c.s ? ' super' : ''}" ${attr}><i>${T.paeseFig(c.n, c.i)}</i><b>${c.n}</b>${sotto}</button>`;
const cartaGrande = (c, sotto = '') => `<div class="pa-carta grande"><i>${T.paeseFig(c.n, c.i)}</i><h4>${c.n}</h4><p>${c.d}</p>${sotto}</div>`;
const mano = (st, p, j) => { const m = (mio(st, j) || {}).mano || []; return m.length ? `<p class="fase giorno">${j === null ? `Le carte ${T.detto(con(st, 'di', p))}` : 'Le tue carte'}</p><div class="pa-mano">${m.map((c, i) => tessera(TUTTE[c[0]], `data-mo="carta" data-i="${i}" data-c="${c[0]}"`, perche(st, p, c))).join('')}</div>` : ''; };
const guardaCarta = (i, id) => foglio('La carta', (st, j) => {
  const c = ((mio(st, j) || {}).mano || [])[i], ok = c && c[0] === id, no = ok ? perche(st, mia(st, j), c) : 'Non ce l\'hai più.';
  return `${cartaGrande(TUTTE[id])}${no ? `<p class="nota">${no}</p>` : ''}<div class="pa-giu">${no ? '' : '<button class="btn big" data-gioca>Giocala</button>'}<button class="btn${no ? '' : ' alt'}" data-close>Chiudi</button></div>`;
}, b => { if ('gioca' in b.dataset) { T.closeSheet(); invia(['u', 'c', i, id]); } });
const conto = (st, p) => st.soldi[p] + suoi(st, p).reduce((s, id) => s + (st.ip[id] ? cosa(id).p / 2 : prezzo(st, id) + affitto(st, id)), 0);
const privato = (st, p) => ({ mano: st.segreto && st.segreto.mano && st.segreto.mano[p] || [] });
const ereditaMano = (st, p, a) => { const S = st.segreto.mano; if (a >= 0) sposta(st, p, a, S[p].length); else S[p].splice(0).forEach(([id]) => rimetti(st, id)); conta(st, p); };

// ================= la ruota della fortuna
const MEGLIO = ['malloppo', 'compra', 'ape', 'casa', '-50', '-100', '-150', '-200'];
const malloppo = (st, p) => { if (!st.monte) return dico(st, `${io(st, p)}: il malloppo è vuoto`); prende(st, p, st.monte); dico(st, `${io(st, p)} prende il malloppo: *+${soldi(st.monte)}*`); st.monte = 0; st.suono = 'vince'; };
const sali = (st, p) => { if (st.ape === p) return; st.ape = p; st.suono = 'si'; dico(st, `${io(st, p)} sale *sull'Ape d'oro*`); };
FA.gira = (st, t) => {
  if (!vivo(st, t.p)) return;
  const uno = () => t.verde ? 2 * T.rnd(4) : T.rnd(8), a = uno(), b = t.meglio ? uno() : a, posto = v => MEGLIO.indexOf(RUOTA[v][0]);
  pesca(st, t.p); st.suono = 'tic'; st.ora = { f: 'ruota', p: t.p, v: posto(b) < posto(a) ? b : a, q: st.q };
};
RISP.ruota = (st, t, x) => {
  if (x !== 'ok') return; const v = RUOTA[t.v][0], p = t.p; st.ora = null;
  if (v[0] === '-') presto(st, { f: 'paga', p, n: +v.slice(1), a: -2 });
  else if (v === 'malloppo') malloppo(st, p); else if (v === 'ape') sali(st, p);
  else presto(st, { f: 'scegli', p, poi: v, no: v === 'compra' });
  return true;
};
PIGRO.ruota = () => 'ok'; COSA.ruota = 'gira la ruota';
SCENE.ruota = (st, t) => [`<div class="pa-ruota${st.q === t.q ? ' gira' : ''}" style="--v:${-45 * t.v}deg"><div class="pa-disco">${RUOTA.map(([k, i], n) => `<span style="--k:${n * 45}deg"><b>${i ? T.paeseFig(k === 'ape' ? 'lapedoro' : k, i) : `−${k.slice(1)}`}</b></span>`).join('')}</div></div>`, `<p class="pa-esce${st.q === t.q ? ' gira' : ''}">${RUOTA[t.v][2]}</p><button class="btn big" id="ok" data-x="ok">Va bene</button>`];
// l'affitto: il padrone può prendere un gettone al posto dei soldi
// shortcut: si chiede solo fino a 200 €, oltre conviene sempre l'affitto; da chiedere sempre se qualcuno ci tiene
FA.gettone = (st, t) => { if (vivo(st, t.p) && vivo(st, t.chi)) st.ora = t; };
RISP.gettone = (st, t, x) => {
  if (x !== 'soldi' && x !== 'gettone') return; st.ora = null;
  if (x === 'soldi') presto(st, { f: 'paga', p: t.chi, n: t.n, a: t.p, id: t.id }); else { st.gettoni[t.p]++; dico(st, `${io(st, t.p)} prende *un gettone* al posto dell'affitto`); }
  return true;
};
PIGRO.gettone = () => 'soldi'; COSA.gettone = 'affitto o gettone?';
SCENE.gettone = (st, t) => [frasi(st, 2), `${spiega(`<b>${nome(st, t.chi)}</b> è da te: <b>${nomeB(t.id)}</b>. Cosa vuoi?`)}<button class="btn big" id="ok" data-x="soldi">L'affitto: ${soldi(t.n)}</button><button class="btn alt" data-x="gettone">Un gettone 🪙 per la ruota</button>`];

MODI.jackpot = {
  malloppo: '💰 Nel malloppo ci sono',
  posti: { posta: { n: 'La ruota', i: '🎡', f: 'ungiro', d: 'si gira la ruota' }, sorpresa: { n: 'La ruota', i: '🎡', f: 'ungiro', d: 'si gira la ruota' }, parco: { n: 'Il parco', i: '💰', f: 'malloppo', d: 'chi si ferma prende il malloppo e l\'Ape d\'oro' } },
  inizia: (st, n, v) => { st.segreto.mazzetto = mischiate(BONUS); st.segreto.mano = vuoto(n); st.mani = v(0); st.gettoni = v(2); st.ape = -1; st.verde = st.retro = false; for (let p = 0; p < n; p++) pesca(st, p, 2); },
  versa: (st, p, n) => { st.monte += n; },
  gratis: (st, t) => st.ape === t.p && !t.solo,
  arriva: (st, p, id) => {
    if (id === 'posta' || id === 'sorpresa') { presto(st, { f: 'gira', p }); return true; }
    if (id !== 'parco') return false;
    pesca(st, p); malloppo(st, p); sali(st, p); return true;
  },
  casaMia: (st, p) => presto(st, { f: 'gira', p }),
  affitta: (st, { p, q, id, n }) => {
    if (st.ape === p) { dico(st, `Con l'Ape d'oro ${io(st, p)} *non paga l'affitto*`); return true; }
    if (n > 200) return false;
    presto(st, { f: 'gettone', p: q, chi: p, n, id }); return true;
  },
  dentro: (st, p) => { if (st.ape === p) { st.ape = -1; dico(st, 'L\'Ape d\'oro torna *al parco*'); } },
  passi: (st, p, n) => { if (!st.retro) return; st.retro = false; return [{ f: 'muovi', p, n: -n }, { f: 'arriva', p, tiro: n }]; },
  finito: st => !libere(st).length || !!st.fuori.length, conto, privato, eredita: (st, p, a) => { if (a >= 0) st.gettoni[a] += st.gettoni[p]; st.gettoni[p] = 0; if (st.ape === p) st.ape = -1; ereditaMano(st, p, a); },
  usa: (st, p, [w, i, id]) => {
    if (w === 'c') return usaCarta(st, p, i, id);
    if (w !== 'g' || !st.gettoni[p] || !st.ora || st.ora.p !== p || st.turno !== p || !LIBERO.includes(st.ora.f)) return;
    st.gettoni[p]--; sospendi(st, { f: 'gira', p }); return true;
  },
  pedina: (st, p) => st.ape === p ? '🛺' : '',
  sotto: (st, p, j) => {
    if (!vivo(st, p)) return ''; const n = st.gettoni[p], si = n && st.ora && st.ora.p === p && st.turno === p && LIBERO.includes(st.ora.f);
    return `${n ? `<button class="btn alt pa-gett" data-mo="gira" ${si ? '' : 'disabled'}>🪙 ${n > 1 ? `Hai ${n} gettoni` : 'Hai un gettone'}: gira la ruota</button>` : ''}${st.verde || st.retro ? `<p class="nota">${st.verde ? 'Dopo questo tiro <b>tiri ancora</b>. ' : ''}${st.retro ? 'Vai <b>all\'indietro</b>.' : ''}</p>` : ''}${mano(st, p, j)}`;
  },
  chi: (st, p) => vivo(st, p) ? `<p class="pa-di">🪙 <b>${st.gettoni[p]}</b> · 🃏 <b>${st.mani[p]}</b>${st.ape === p ? ' · 🛺 <b>Ape d\'oro</b>' : ''}</p>` : '',
  clic: (w, d) => w === 'gira' ? invia(['u', 'g']) : w === 'carta' && guardaCarta(+d.i, d.c),
  baratto: { i: '🪙', nome: n => n === 1 ? 'un gettone' : n ? `${n} gettoni` : 'Gettoni', quanti: (st, p) => st.gettoni[p], sposta: (st, da, a, n) => { st.gettoni[da] -= n; st.gettoni[a] += n; } },
  regole: `<h4>La ruota della fortuna</h4><p>Tutto quello che si paga alla banca finisce nel <b>malloppo</b>. La ruota si gira sulle caselle 🎡, sulle <b>tue</b> botteghe, coi gettoni 🪙 e con certe carte. Ogni giro ti dà anche <b>una carta</b>.</p>
    <p>Chi si ferma <b>al parco</b> prende il malloppo e sale sull'<b>Ape d'oro 🛺</b>: le botteghe libere sono gratis e l'affitto non si paga, finché non gliela soffiano o finisce in gattabuia.</p><p>Uno è da te? Puoi prendere un <b>gettone</b> al posto dell'affitto.</p>
    <p>Si finisce quando <b>è tutto comprato</b> o uno è al verde. Vince chi ha di più: soldi, prezzo e affitto di ogni bottega.</p>`
};

// ================= tutti dentro
const superDentro = (st, q, da) => {
  muovi(st, q, 0, tav(st).indexOf('vai')); st.dentro[q] = 1; st.sup[q] = da; st.supn[q] = 0; st.suono = 'no'; if (q === st.turno) st.ancora = false;
  dico(st, `${io(st, q)} finisce in *supergattabuia*!`);
};
// il dado della fuga (la sorpresa) e quello del colpo (la posta)
RISP.sorte = (st, t, x) => {
  if (x !== 'ok') return; st.ora = null; const p = t.p;
  if (!t.v) inGattabuia(st, p); else if (t.q === 'fuga') { pesca(st, p, t.v); dico(st, `${io(st, p)} scappa e prende *${t.v > 1 ? 'due furbate' : 'una furbata'}*`); } else { prende(st, p, t.v); dico(st, `${io(st, p)} fa il colpo: *+${soldi(t.v)}*`); st.suono = 'si'; }
  return true;
};
PIGRO.sorte = () => 'ok'; COSA.sorte = 'tira il dado';
SCENE.sorte = (st, t) => [`<div class="pa-carta"><i>${T.paeseFig(t.q === 'fuga' ? 'lafuga' : 'larapina')}</i><p>${t.q === 'fuga' ? '<b>La fuga!</b> Il maresciallo ti insegue.' : '<b>Il colpo!</b> Provi a svaligiare la banca.'}</p><span class="pa-sorte${st.dado === st.q ? ' gira' : ''} ${t.v ? 'si' : ''}">${t.v ? t.q === 'fuga' ? `😏 ×${t.v}` : soldi(t.v) : T.paeseFig('maresciallo', '👮')}</span></div>`,
  `<p class="pa-esce${st.dado === st.q ? ' gira' : ''}">${t.v ? t.q === 'fuga' ? `Scappi! Prendi ${t.v > 1 ? '<b>due furbate</b>' : '<b>una furbata</b>'}.` : `Colpo riuscito! Prendi <b>${soldi(t.v)}</b>.` : 'Ti hanno preso: <b>in gattabuia!</b>'}</p><button class="btn big" id="ok" data-x="ok">Va bene</button>`];
FA.libera = (st, { p }) => { if (st.dentro[p]) { fuoriDiQui(st, p); st.sup[p] = -1; } };
const perUscire = (st, p) => st.sup[p] >= 0 ? 300 : 100;
MODI.galera = {
  sempreDoppi: true,
  posti: { tasse: { n: 'Il maresciallo', i: '👮', f: 'vai', d: 'finisci in gattabuia' }, multa: { n: 'Il maresciallo', i: '👮', f: 'vai', d: 'finisci in gattabuia' }, posta: { n: 'Il colpo', i: '🏦', f: 'larapina', d: 'un dado: soldi o gattabuia' }, sorpresa: { n: 'La fuga', i: '🏃', f: 'lafuga', d: 'un dado: furbate o gattabuia' }, dentro: { n: 'La gattabuia', i: '😏', d: 'chi passa prende una furbata' } },
  inizia: (st, n, v) => { Object.assign(st.segreto, { mazzetto: mischiate(FURBATE), super: mischiate(SUPER), mano: vuoto(n) }); st.mani = v(0); st.sup = v(-1); st.supn = v(0); for (let p = 0; p < n; p++) pesca(st, p, 2); st.segreto.mano.forEach(m => m.forEach(c => { c[1] = 0; })); },
  arriva: (st, p, id) => {
    if (id === 'tasse' || id === 'multa') { inGattabuia(st, p); return true; }
    if (id !== 'posta' && id !== 'sorpresa') return id === 'dentro';   // la furbata l'ha già presa passando
    const q = id === 'posta' ? 'colpo' : 'fuga'; st.dado = st.q; st.ora = { f: 'sorte', p, q, v: (q === 'colpo' ? COLPO : FUGA)[T.rnd(6)] }; st.suono = 'tic'; return true;
  },
  mosso: (st, p, da, passi, L) => { const k = tav(st).indexOf('dentro'), d = (k - da + L) % L || L; if (passi >= d) { pesca(st, p); dico(st, `${io(st, p)} passa dalla gattabuia: *una furbata*`); } },
  dentro: (st, p) => { st.sup[p] = -1; st.supn[p] = 0; pesca(st, p); },
  tira: (st, t, x) => {
    const p = t.p, da = st.sup[p]; if (!st.dentro[p]) return;
    if (x === 'paga') { const n = perUscire(st, p); if (st.soldi[p] < n) return null; st.soldi[p] -= n; if (da >= 0 && vivo(st, da)) prende(st, da, n); else if (st.cfg.casa) st.monte += n; fuoriDiQui(st, p); st.sup[p] = -1; return true; }
    // le super prese qui, tutte, a chi ti ci ha mandato
    if (x === 'dai') { const m = st.segreto.mano[p], l = st.supn[p] ? m.filter(c => SUPER[c[0]]).slice(-st.supn[p]) : []; if (da < 0 || !vivo(st, da) || !l.length) return null; st.segreto.mano[p] = m.filter(c => !l.includes(c)); conta(st, p); riceve(st, da, l.map(c => c[0])); dico(st, `${io(st, p)} dà le super furbate ${con(st, 'a', da)}`); fuoriDiQui(st, p); st.sup[p] = -1; return true; }
    if (x !== 'resta') return null;
    st.ora = null; pesca(st, p, 1, da >= 0 ? 'super' : 'mazzetto'); if (da >= 0) { st.supn[p]++; conta(st, p); }
    dico(st, `${io(st, p)} resta dentro e prende *una ${da >= 0 ? 'super ' : ''}furbata*`);
    if (++st.dentro[p] > 3) presto(st, { f: 'paga', p, n: perUscire(st, p), a: da >= 0 && vivo(st, da) ? da : K.cassa(st) }, { f: 'libera', p });
    return true;
  },
  pigro: (st, t) => st.dentro[t.p] ? 'resta' : '',
  scenaTira: (st, t) => {
    const p = t.p, da = st.sup[p], n = perUscire(st, p); if (!st.dentro[p]) return;
    return [`<div class="pa-carta"><i>${T.paeseFig('dentro')}</i><p>${da >= 0 ? `<b>Supergattabuia.</b> Ti ci ha mandato ${nome(st, da)}.` : '<b>In gattabuia.</b>'} ${st.dentro[p] > 2 ? 'Questo è <b>l\'ultimo turno</b> qui.' : 'Più resti, più furbate prendi.'}</p></div>`,
      `<button class="btn big" id="ok" data-x="resta">Resta: prendi una ${da >= 0 ? 'super ' : ''}furbata</button><button class="btn alt" data-x="paga" ${st.soldi[p] >= n ? '' : 'disabled'}>Paga ${soldi(n)}${da >= 0 && vivo(st, da) ? ` a ${nome(st, da)}` : ''} ed esci</button>${da >= 0 && st.supn[p] && vivo(st, da) ? pillola(`Dai le super a ${nome(st, da)} ed esci`, 'dai') : ''}`];
  },
  finito: st => !libere(st).length || !!st.fuori.length, conto, perde: (st, p) => !!st.dentro[p], privato, eredita: ereditaMano,
  usa: (st, p, [w, i, id]) => w === 'c' ? usaCarta(st, p, i, id) : undefined,
  sotto: (st, p, j) => vivo(st, p) ? mano(st, p, j) : '',
  chi: (st, p) => vivo(st, p) ? `<p class="pa-di">😏 <b>${st.mani[p]}</b> furbate</p>${st.sup[p] >= 0 ? '<p class="nota">È in supergattabuia</p>' : ''}` : '',
  clic: (w, d) => w === 'carta' && guardaCarta(+d.i, d.c),
  baratto: { i: '😏', nome: n => n === 1 ? 'una furbata a caso' : n ? `${n} furbate a caso` : 'Furbate', quanti: (st, p) => st.mani[p], sposta },
  regole: `<h4>Tutti dentro</h4><p>Chi va in <b>gattabuia</b> prende una <b>furbata</b>: una carta per fregare gli altri. Ne prendi una anche quando ci passi, e una per ogni turno che resti dentro. Si giocano al tuo turno, ma <b>non appena arrivate</b>.</p>
    <p>Per uscire paghi <b>100 €</b>. I doppi non servono. Dopo tre turni si esce per forza.</p><p>Le tasse sono altri <b>marescialli 👮</b>. Sulle altre caselle si tira un dado: <b>🏃 la fuga</b> (furbate o gattabuia) e <b>🏦 il colpo</b> (soldi o gattabuia).</p>
    <p>In <b>supergattabuia</b> ti ci manda un altro. Lì prendi le <b>super furbate</b>. Per uscire dai <b>300 €</b> a chi ti ci ha mandato, o le super che hai preso.</p>
    <p>Si finisce quando <b>è tutto comprato</b> o uno è al verde. Vince chi ha di più. Chi è dentro alla fine <b>non può vincere</b>.</p>`
};

// ================= tutto in vendita
// una carta comprata adesso vale dal prossimo turno: accanto c'è il numero del turno di chi l'ha comprata
const ha = (st, p, id) => (st.carte[p] || []).some(([c, v]) => c === id && st.volte[p] > v), chiHa = (st, id) => vivi(st).find(p => ha(st, p, id));
const angoli = (st, p) => suoi(st, p).filter(id => cosa(id).g === 'k').length, tasse = (st, p) => st.di.Ktasse === p && st.di.Kmulta === p;
const VINCE = {
  castello: (st, p) => st.di.b2 === p && liv(st, 'b2') >= 5, mezzi: (st, p) => ['t1', 't2', 't3', 't4'].every(id => st.di[id] === p), otto: (st, p) => suoi(st, p).length >= 8,
  raccolta: (st, p) => { const l = suoi(st, p).map(id => cosa(id).g); return ['t', 'u', 'k', 'x'].every(x => l.includes(x)); }
};
const vetrina = st => { while (st.vetrina.length < 3 && st.segreto.vend.length) st.vetrina.push(st.segreto.vend.pop()); };
const butta = (st, p, k) => { const [[id]] = st.carte[p].splice(k, 1); st.segreto.vend.unshift(id); return id; };
FA.posto = (st, { p, id }) => {
  const q = st.di['K' + id]; if (!vivo(st, p)) return;
  if (id === 'vai') return inGattabuia(st, p);
  if (POSTI[id].x) { if (q === undefined) { if (ha(st, p, 'ombrello')) dico(st, `Con l'ombrello ${io(st, p)} *non paga*`); else presto(st, { f: 'paga', p, n: POSTI[id].x, a: K.cassa(st) }); } return; }
  if (id !== 'posta' && id !== 'sorpresa') return;
  const S = st.segreto, una = () => { if (!S[id].length) S[id] = K.mazzo(st, id); return S[id].pop(); };
  st.suono = 'tic';
  if (q === undefined) st.ora = { f: 'carta', p, q: id, c: una() }; else st.ora = { f: 'duecarte', p: q, chi: p, q: id, l: [una(), una()] };
};
RISP.duecarte = (st, t, x) => { const k = Array.isArray(x) && x[0] === 'z' ? x[1] : null; if (k !== 0 && k !== 1) return; if (t.l[1 - k] !== undefined) st.segreto[t.q].unshift(t.l[1 - k]); st.ora = vivo(st, t.chi) ? { f: 'carta', p: t.chi, q: t.q, c: t.l[k] } : null; return true; };
PIGRO.duecarte = () => ['z', 0]; COSA.duecarte = 'sceglie la carta';
SCENE.duecarte = (st, t, io, tua) => [`<div class="pa-due">${tua ? t.l.map((c, k) => `<button class="pa-carta ${t.q}" data-z='["z",${k}]'><i>${T.paeseFig(K.figCarta(st, t.q, c))}</i><p>${K.carta(st, t.q, c)[1]}</p></button>`).join('') : `<div class="pa-carta ${t.q}"><i>${T.paeseFig(t.q)}</i><p>${nome(st, t.p)} guarda due carte e ne dà una a ${nome(st, t.chi)}.</p></div>`}</div>`, spiega(t.p === t.chi ? 'È tua: tocca la carta <b>che preferisci</b>.' : `È tua: tocca la carta che dai a <b>${nome(st, t.chi)}</b>.`)];
// il dado degli affari, dopo essersi mossi
const AFFARI = ['compra', 'compra', 'compra', 'via', 'cambia', 'cambia'];
RISP.affari = (st, t, x) => {
  const p = t.p; if (x === 'no') { st.ora = null; return true; }
  if (!Array.isArray(x)) return; const [w, i, k] = x;
  if (w === 'w' && t.v === 'via') { if (!Number.isInteger(i) || i === p || !vivo(st, i) || !Number.isInteger(k) || !(st.carte[i] || [])[k]) return; const id = butta(st, i, k); st.ora = null; st.suono = 'no'; dico(st, `${io(st, p)} fa buttare *${VETRINA[id].n}* ${con(st, 'a', i)}`); return true; }
  if (w !== 'm' || !Number.isInteger(i) || !st.vetrina[i] || t.v === 'via') return;
  const id = st.vetrina[i], c = VETRINA[id];
  if (t.v === 'cambia') { st.vetrina.splice(i, 1); vetrina(st); st.segreto.vend.unshift(id); st.ora = null; dico(st, `${io(st, p)} toglie *${c.n}* dalla vetrina`); return true; }
  if (st.soldi[p] < costo(st, p, c.p, 'carta')) return;
  if (st.carte[p].length >= 3 && (!Number.isInteger(k) || !st.carte[p][k])) return;
  spende(st, p, c.p, 'carta'); if (st.carte[p].length >= 3) butta(st, p, k); st.vetrina.splice(i, 1); vetrina(st); st.carte[p].push([id, st.volte[p]]); st.ora = null; st.suono = 'si'; dico(st, `${io(st, p)} compra *${c.n}*`); return true;
};
PIGRO.affari = () => 'no'; COSA.affari = 'il dado degli affari';
const inVetrina = st => `<div class="pa-mano">${st.vetrina.map((id, i) => tessera(VETRINA[id], `data-mo="vetrina" data-i="${i}" data-c="${id}"`, false, `<small>${soldi(VETRINA[id].p)}</small>`)).join('')}</div>`;
SCENE.affari = (st, t, io, tua) => {
  const l = altri(st, t.p).flatMap(q => st.carte[q].map(([id], k) => `<button class="btn alt" data-z='["w",${q},${k}]'>${T.paeseFig(VETRINA[id].n)}${VETRINA[id].n} <small>${con(st, 'di', q).replace(/\*/g, '')}</small></button>`));
  const [i, s] = { compra: [T.paeseFig('compra', '🛍️'), 'Puoi comprare <b>una carta</b>: toccala in vetrina'], via: ['❌', 'Fai buttare <b>una carta</b> a qualcuno'], cambia: [T.paeseFig('facciamoacambio', '♻️'), 'Puoi cambiare <b>una carta</b> in vetrina: toccala'] }[t.v];
  return [`<div class="pa-affari"><span class="pa-sorte si${st.dado === st.q ? ' gira' : ''}">${i}</span>${t.v === 'via' ? '' : inVetrina(st)}</div>`, `${spiega(`${s}.`)}${t.v === 'via' ? `<div class="pa-scelte">${l.join('')}</div>` : ''}<button class="btn ${t.v === 'via' ? 'alt' : 'big'}" id="ok" data-x="no">Niente, grazie</button>`];
};
// le carte da una volta sola. solo: si gioca al posto dei dadi
const USA = {
  casa: { no: ceUna('casa'), fa: scegli('casa') }, arraffa: { no: ceUna('gratis'), fa: scegli('gratis') }, completo: { no: ceUna('completo'), fa: scegli('completo') }, asta: { no: ceUna('asta'), fa: scegli('asta') },
  razzo: { solo: 1, fa: (st, p) => { st.ora = null; st.tiro = 7; presto(st, { f: 'scegli', p, poi: 'vai' }); } },
  cinquanta: { fa: (st, p) => sospendi(st, ...altri(st, p).map(q => ({ f: 'paga', p: q, n: 50, a: p }))) }, denuncia: { no: ceUno('denuncia'), fa: persona('denuncia') }
};
const percheV = (st, p, [id, v]) => {
  const t = st.ora; if (VETRINA[id].t !== 'U') return st.volte[p] > v ? '' : 'Vale <b>dal prossimo turno</b>.';
  if (st.volte[p] <= v) return 'Si usa <b>dal prossimo turno</b>.';
  if (!t || t.p !== p || st.turno !== p || !LIBERO.includes(t.f)) return 'Si usa quando <b>tocca a te</b>.';
  if (USA[id].solo && (t.f !== 'tira' || st.dentro[p])) return 'Si usa <b>al posto dei dadi</b>.';
  return USA[id].no ? USA[id].no(st, p) : '';
};
const bollino = c => `<em style="--c:var(--${TIPI[c.t][1]})">${TIPI[c.t][0]}</em>`;
// una carta in vetrina: se tocca a me col dado giusto la compro da qui. Con tre in mano, prima se ne butta una
const guardaVetrina = (i, id) => { let via = null; foglio('In vetrina', (st, j) => {
  const c = VETRINA[id], t = st.ora, p = mia(st, j), qui = st.vetrina[i] === id && t && t.f === 'affari' && t.p === p && t.v !== 'via', n = costo(st, p, c.p, 'carta'), piena = t && t.v === 'compra' && st.carte[p].length >= 3;
  return `${cartaGrande(c, bollino(c))}<p class="pa-di">Costa <b>${soldi(c.p)}</b></p>${!qui ? '<p class="nota">Si compra col <b>dado degli affari</b>, dopo essersi mossi</p>' : t.v === 'cambia' ? '' : st.soldi[p] < n ? '<p class="nota">Non hai abbastanza soldi</p>' : piena ? `<p class="nota">Ne hai già <b>tre</b>: quale butti?</p><div class="pa-scelte">${st.carte[p].map(([x], k) => `<button class="btn alt" data-k="${k}" aria-pressed="${via === k}">${T.paeseFig(VETRINA[x].n)}${VETRINA[x].n}</button>`).join('')}</div>` : ''}
    <div class="pa-giu">${!qui ? '' : t.v === 'cambia' ? '<button class="btn big" data-ok>Toglila dalla vetrina</button>' : `<button class="btn big" data-ok ${st.soldi[p] < n || piena && via === null ? 'disabled' : ''}>Compra: ${soldi(n)}</button>`}<button class="btn alt" data-close>Chiudi</button></div>`;
}, (b, st) => { if (b.dataset.k) { via = +b.dataset.k; K.rifai(st); } else if ('ok' in b.dataset) { T.closeSheet(); invia(via === null ? ['m', i] : ['m', i, via]); } }); };
const guardaSua = (q, k, id) => foglio('La carta', (st, j) => {
  const c = VETRINA[id], x = (st.carte[q] || [])[k], ok = x && x[0] === id, p = mia(st, j), no = !ok ? 'Non c\'è più.' : percheV(st, q, x), usa = ok && !no && q === p && c.t === 'U';
  return `${cartaGrande(c, bollino(c))}${no ? `<p class="nota">${no}</p>` : ''}<div class="pa-giu">${usa ? '<button class="btn big" data-gioca>Usala</button>' : ''}<button class="btn${usa ? ' alt' : ''}" data-close>Chiudi</button></div>`;
}, b => { if ('gioca' in b.dataset) { T.closeSheet(); invia(['u', 'c', k, id]); } });
const sue = (st, p) => `<div class="pa-mano">${st.carte[p].map(([id, v], k) => tessera(VETRINA[id], `data-mo="sua" data-q="${p}" data-i="${k}" data-c="${id}"`, percheV(st, p, [id, v]))).join('')}</div>`;
MODI.tutto = {
  base: 2150,
  inizia: (st, n) => { st.segreto.vend = T.shuffle(Object.keys(VETRINA)); st.vetrina = []; st.carte = vuoto(n); vetrina(st); delete st.vince; },
  arriva: (st, p, id) => {
    const a = 'K' + id; if (!SPECIALI[a]) return false; const q = st.di[a];
    if (id === 'via' && ha(st, p, 'corsa')) { st.vince = p; st.conCosa = 'corsa'; return true; }
    if (q === undefined) presto(st, { f: 'compra', p, id: a }, { f: 'posto', p, id });
    else if (q === p || cosa(a).g === 'c') { if (q === p) dico(st, `${io(st, p)} è a casa sua: *${nomeB(a)}*`); presto(st, { f: 'posto', p, id }); }
    else { dico(st, `${io(st, p)} si ferma ${con(st, 'da', q)}: *${nomeB(a)}*`); presto(st, { f: 'paga', p, n: affitto(st, a, { p }), a: q, id: a }, { f: 'posto', p, id }); }
    return true;
  },
  affitto: (st, id, chi) => { const c = cosa(id), p = st.di[id]; if (c.g === 'c') return 0; if (c.g === 'k') return c.aff[Math.max(1, angoli(st, p)) - 1]; const n = c.aff[tasse(st, p) ? 1 : 0]; return id === 'Ktasse' ? n * (chi === undefined ? 4 : suoi(st, chi).length) : n; },   // alla fine, per i conti: come se passasse uno con quattro atti
  atto: (st, id, p) => {
    const c = cosa(id); if (c.g === 'c') return [[], 'Quando uno si ferma qui <b>guardi due carte</b> e scegli quale dargli'];
    const n = p === undefined ? 0 : c.g === 'k' ? angoli(st, p) : tasse(st, p) ? 2 : 1;
    return [c.aff.map((x, k) => [c.g === 'k' ? `${k ? `${k + 1} angoli` : 'Un angolo'}` : k ? 'Con tutte e due' : 'Da sola', id === 'Ktasse' ? `${x} € ad atto` : x, n === k + 1]), id === 'Kvai' ? 'Chi paga per uscire di gattabuia <b>paga te</b>' : id === 'Ktasse' ? 'Conta <b>gli atti</b> di chi si ferma' : ''];
  },
  rende: (st, id) => cosa(id).g === 'c' ? '👀' : id === 'Ktasse' ? `${cosa(id).aff[tasse(st, st.di[id]) ? 1 : 0]}×` : affitto(st, id),
  costo: (st, p, n, per) => ha(st, p, 'banca') || per === 'atto' && ha(st, p, 'atti') || per === 'casa' && ha(st, p, 'case') ? 0 : per === 'casa' && ha(st, p, 'casco') ? Math.ceil(n / 2) : n,
  // quello che si paga alla banca va a chi ha la carta giusta, o al padrone del maresciallo. Se paga la banca, il prezzo è intero
  versa: (st, p, n, per) => { const q = per === 'atto' ? chiHa(st, 'atti') : per === 'casa' ? chiHa(st, 'case') : per === 'cauzione' ? st.di.Kvai : undefined; if (q !== undefined && q !== p) prende(st, q, ha(st, p, 'banca') ? n : costo(st, p, n, per)); },
  nonVendi: (st, p) => ha(st, p, 'case') ? 'Le tue case erano gratis: non si rivendono.' : ha(st, p, 'banca') ? 'La banca è tua: non ti serve.' : '',
  nonIpoteca: (st, p) => ha(st, p, 'banca') ? 'La banca è tua: non ti serve.' : '',
  passi: (st, p, n) => n === 7 && ha(st, p, 'sette') ? [{ f: 'scegli', p, poi: 'vai' }] : undefined,
  mosso: (st, p, da, passi, L) => { if (passi > 0 && da + passi >= L && ha(st, p, 'cassaforte')) { prende(st, p, 200); dico(st, `La cassaforte ${con(st, 'di', p)}: *+${soldi(200)}*`); } },
  poi: (st, p) => {
    if (st.dentro[p]) return;
    const v = ha(st, p, 'dado') ? 'compra' : AFFARI[T.rnd(6)];
    if (v === 'via' ? !altri(st, p).some(q => st.carte[q].length) : !st.vetrina.length) return dico(st, `Il dado degli affari: *niente* ${con(st, 'da', p) && 'da fare'}`);
    st.dado = st.q; st.suono = 'tic'; st.ora = { f: 'affari', p, v };
  },
  vinto: st => { if (st.vince === undefined) for (const p of vivi(st)) for (const k in VINCE) if (st.vince === undefined && ha(st, p, k) && VINCE[k](st, p)) { st.vince = p; st.conCosa = k; } return st.vince !== undefined; },
  finito: st => MODI.tutto.vinto(st) || !libere(st).length,
  conto, eredita: (st, p) => { while (st.carte[p].length) butta(st, p, 0); vetrina(st); },
  usa: (st, p, [w, i, id]) => { const c = w === 'c' && Number.isInteger(i) && st.carte[p][i]; if (!c || c[0] !== id || VETRINA[id].t !== 'U' || percheV(st, p, c)) return; butta(st, p, i); dico(st, `${io(st, p)} usa *${VETRINA[id].n}*`); USA[id].fa(st, p); return true; },
  sotto: (st, p, j) => `${st.ora && st.ora.f === 'affari' && st.ora.v !== 'via' ? '' : `<p class="fase giorno">In vetrina</p>${inVetrina(st)}`}${vivo(st, p) && st.carte[p].length ? `<p class="fase giorno">${j === null ? `Le carte ${T.detto(con(st, 'di', p))}` : 'Le tue carte'}</p>${sue(st, p)}` : ''}`,
  chi: (st, p) => vivo(st, p) && st.carte[p].length ? sue(st, p) : '',
  clic: (w, d) => w === 'vetrina' ? guardaVetrina(+d.i, d.c) : w === 'sua' && guardaSua(+d.q, +d.i, d.c),
  regole: `<h4>Tutto in vendita</h4><p>Si comprano anche <b>il Via, la gattabuia, il parco, il maresciallo, le tasse, la posta e la sorpresa</b>. Più angoli hai, più rendono. Chi ha la posta o la sorpresa sceglie la carta tra due.</p>
    <p>Dopo che ti sei mosso tiri il <b>dado degli affari</b>: 🛍️ compri una carta in vetrina, ♻️ ne cambi una, ❌ ne fai buttare una a un altro. Al massimo <b>tre carte</b> a testa, e valgono dal prossimo turno.</p>
    <p>Certe carte fanno <b>vincere subito</b>. Se no si finisce quando <b>è tutto comprato</b>: vince chi ha di più, contando soldi, prezzo e affitto di ogni cosa.</p>`
};
Object.assign(K, { mio, cartaGrande, tessera, altri });
g.prova.GIOCA = GIOCA; g.prova.perche = perche; g.prova.percheV = percheV; g.prova.PERSONE = PERSONE; g.prova.POI = POI;
}
