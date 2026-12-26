{
// «Mezzo paese è mio», il paese degli imbroglioni (0.59.0). Sul tavolo ci sono cinque imbrogli. Chi ne fa uno lo fa davvero: soldi, atti e
// pedine cambiano subito, ma il diario tace. Se nessuno se ne accorge prima che il giocatore dopo tiri, si scopre e prende il premio.
// st.segreto.colpi: gli imbrogli in corso, { p, k, tn, … quello che serve per disfarli }; st.fatti: gli affitti e i Via di questo turno.
const K = T.paese, { g, MODI, FA, RISP, PIGRO, SCENE, COSA, POI, ESEGUI, cosa, tav, inVendita, suoi, liv, vivo, vivi, affitto, prezzo, valore, muovi, finoA, prende, presto, sospendi, assegna, libere, inGattabuia, fuoriDiQui, dico, io, nomeB, soldi, nome, mia, frasi, spiega, cartine, foglio, rifai, invia, mio, cartaGrande, tessera, altri } = K;
const { IMBROGLI, GIROIMB, PREZZIIMB, SORPRESEIMB, LETTEREIMB, BOTTEGHE, PEDINE } = T.data.paese;
const colpi = st => st.segreto.colpi, suo = (st, p) => colpi(st).find(c => c.p === p);
const fatto = (st, prova) => st.fatti.filter(prova).pop();
const paga = (p, n, a) => ({ f: 'paga', p, n, a }), aTutti = (st, p, n) => altri(st, p).map(q => paga(p, n, q)), daTutti = (st, p, n) => altri(st, p).map(q => paga(q, n, p));
const senza = (st, p) => suoi(st, p).filter(id => !liv(st, id)), palazzo = (st, p, id) => { if (st.di[id] === p && !liv(st, id)) st.case[id] = 5; };
const sposta = (st, da, a, n) => { const x = Math.min(st.soldi[da], n); st.soldi[da] -= x; prende(st, a, x); return x; };
const torna = (st, id, p, a) => { if (st.di[id] !== p) return; if (a === undefined || !vivo(st, a)) delete st.di[id]; else assegna(st, a, id); };
const menoCara = (l, quanto = id => cosa(id).p) => l.slice().sort((a, b) => quanto(a) - quanto(b))[0];
const miotiro = (st, p) => st.ora && st.ora.f === 'tira' && st.ora.p === p && !st.dentro[p] ? '' : 'Si fa <b>prima di tirare</b> i dadi.';
// no: perché adesso non si può; scegli: cosa va scelto prima, [titolo, cosa, tra cosa]; fa: l'imbroglio, dà quello che serve per disfarlo;
// premio, disfa e multa danno le cose da mettere in fila (disfa rimette a posto, multa è la pena; chi: chi se n'è accorto)
const IMB = {
  via: { no: (st, p) => fatto(st, f => f.t === 'via' && f.p === p) ? '' : 'Non sei passato <b>dal Via</b>.', fa: (st, p) => { prende(st, p, 100); return {}; }, disfa: (st, c) => [paga(c.p, 300, -1)], multa: (st, c) => aTutti(st, c.p, 50) },
  manette: { no: (st, p) => st.dentro[p] ? '' : 'Non sei <b>in gattabuia</b>.', fa: (st, p) => { st.dentro[p] = 0; return {}; }, premio: (st, c) => libere(st).length ? [{ f: 'libera2', p: c.p }] : [], disfa: (st, c) => [{ f: 'cella', p: c.p }], multa: (st, c, chi) => [paga(c.p, 100, chi)] },
  atto: { scegli: (st, p) => [['Quale prendi?', 'atto', inVendita(st).filter(id => st.di[id] !== p)]], fa: (st, p, id) => { const da = st.di[id]; assegna(st, p, id); return { id, da }; }, premio: (st, c) => { palazzo(st, c.p, c.id); }, disfa: (st, c) => { torna(st, c.id, c.p, c.da); }, multa: (st, c, chi) => [paga(c.p, 100, chi), { f: 'cella', p: c.p }] },
  meno: { no: (st, p) => fatto(st, f => f.t === 'affitto' && f.p === p) ? '' : 'Non hai pagato <b>un affitto</b>.', fa: (st, p) => { const f = fatto(st, f => f.t === 'affitto' && f.p === p); return { q: f.q, n: sposta(st, f.q, p, Math.ceil(f.n / 2)) }; }, premio: (st, c) => { prende(st, c.p, 100); }, disfa: (st, c) => [paga(c.p, c.n, c.q)], multa: (st, c) => [{ f: 'cella', p: c.p }] },
  dipiu: { no: (st, p) => fatto(st, f => f.t === 'affitto' && f.q === p) ? '' : 'Nessuno ti ha pagato <b>l\'affitto</b>.', fa: (st, p) => { const f = fatto(st, f => f.t === 'affitto' && f.q === p); return { q: f.p, id: f.id, n: sposta(st, f.p, p, Math.ceil(f.n / 2)) }; }, premio: (st, c) => { palazzo(st, c.p, c.id); }, disfa: (st, c) => [paga(c.p, c.n, c.q)], multa: (st, c) => [{ f: 'cella', p: c.p, secco: 1 }] },
  scambio: { scegli: (st, p) => [['Cosa dai?', 'atto', suoi(st, p)], ['Cosa prendi?', 'atto', inVendita(st).filter(id => st.di[id] !== p)]], fa: (st, p, a, b) => { const q = st.di[b]; assegna(st, p, b); torna(st, a, p, q); return { a, b, q }; }, premio: (st, c) => { palazzo(st, c.p, c.b); }, disfa: (st, c) => { if (st.di[c.b] === c.p && st.di[c.a] === c.q) { torna(st, c.b, c.p, c.q); assegna(st, c.p, c.a); } }, multa: (st, c, chi) => { if (st.di[c.b] !== c.p) return; assegna(st, chi, c.b); if (st.di[c.a] === c.q) assegna(st, chi, c.a); } },
  pedina: { no: miotiro, scegli: (st, p) => [['Quale pedina muovi?', 'chi', altri(st, p).filter(q => !st.dentro[q] && !(st.arrivati || []).includes(q))]], fa: (st, p, q) => ({ q, armato: 1 }), premio: (st, c) => [paga(c.q, 100, c.p)], disfa: (st, c) => { if (st.pos[c.q] === c.a && !st.dentro[c.q]) muovi(st, c.q, 0, c.da); }, multa: (st, c) => [{ f: 'scegli', p: c.q, poi: 'piazza', chi: c.p }] },
  palazzo: { no: (st, p) => senza(st, p).length ? '' : 'Non hai botteghe <b>senza palazzo</b>.', scegli: (st, p) => [['Dove lo metti?', 'atto', senza(st, p)]], fa: (st, p, id) => { st.case[id] = 5; return { id }; }, disfa: (st, c) => { delete st.case[c.id]; }, multa: (st, c) => [paga(c.p, 100, -1)] },
  carta: { no: (st, p) => st.ora && st.ora.f === 'carta' && st.ora.p === p ? '' : 'Si fa quando <b>peschi una carta</b>.', scegli: () => [['Cosa fai finta che c\'è scritto?', 'n', [['soldi', 'Prendi 150 €'], ['vai', 'Vai al Via'], ['niente', 'Non succede niente']]]], fa: (st, p, x) => { st.ora = null; if (x === 'vai') ESEGUI.vai(st, p, 'via'); else if (x === 'soldi') prende(st, p, 150); return {}; }, disfa: () => {}, multa: (st, c, chi) => [paga(c.p, 200, chi)] },
  banca: { scegli: () => [['Quanto prendi?', 'n', [[50, '50 €'], [100, '100 €'], [200, '200 €'], [500, '500 €']]]], fa: (st, p, n) => { prende(st, p, n); return { n }; }, premio: (st, c) => daTutti(st, c.p, 100), disfa: (st, c) => [paga(c.p, c.n, -1)], multa: (st, c) => [...aTutti(st, c.p, 100), { f: 'cella', p: c.p }] },
  gratis: { no: (st, p) => fatto(st, f => f.t === 'affitto' && f.p === p) ? '' : 'Non hai pagato <b>un affitto</b>.', fa: (st, p) => { const f = fatto(st, f => f.t === 'affitto' && f.p === p); return { q: f.q, id: f.id, n: sposta(st, f.q, p, f.n) }; }, premio: (st, c) => { if (st.di[c.id] === c.q) assegna(st, c.p, c.id); }, disfa: (st, c) => [paga(c.p, c.n, c.q)], multa: (st, c) => [paga(c.p, c.n, c.q), { f: 'cella', p: c.p }] },
  altrui: { no: (st, p) => fatto(st, f => f.t === 'affitto' && f.p !== p && f.q !== p) ? '' : 'Nessuno ha pagato l\'affitto <b>a un altro</b>.', fa: (st, p) => { const f = fatto(st, f => f.t === 'affitto' && f.p !== p && f.q !== p); return { q: f.q, id: f.id, n: sposta(st, f.q, p, f.n) }; }, premio: (st, c) => { if (st.di[c.id] === c.q) assegna(st, c.p, c.id); }, disfa: (st, c) => [paga(c.p, c.n, c.q)], multa: (st, c) => [paga(c.p, cosa(c.id).p, c.q), { f: 'cella', p: c.p }] },
  dadi: { no: miotiro, scegli: () => [['Quanti passi fai?', 'n', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => [n, String(n)])]], fa: (st, p, n) => ({ n, armato: 1 }), premio: (st, c) => { prende(st, c.p, 200); }, disfa: (st, c) => {
    // torna dove portavano i dadi veri: i 200 € del Via solo se ci passava davvero
    const L = tav(st).length, via = n => c.da + n >= L; if (st.dentro[c.p] || st.pos[c.p] !== (c.da + c.n) % L) return [];
    const x = 200 * (via(c.vero) - via(c.n)); if (x > 0) prende(st, c.p, x); muovi(st, c.p, 0, (c.da + c.vero) % L);
    return [...(x < 0 ? [paga(c.p, -x, -1)] : []), { f: 'arriva', p: c.p, tiro: c.vero }];
  }, multa: (st, c, chi) => [paga(c.p, 200, chi)] },
  borsa: { no: (st, p) => altri(st, p).some(q => st.soldi[q]) ? '' : 'Nessuno ha soldi.', scegli: (st, p) => [['A chi?', 'chi', altri(st, p).filter(q => st.soldi[q])], ['Quanto?', 'n', [[50, '50 €'], [100, '100 €'], [200, '200 €']]]], fa: (st, p, q, n) => ({ q, n: sposta(st, q, p, n) }), premio: (st, c) => { const id = menoCara(libere(st), id => prezzo(st, id)); return id && st.soldi[c.p] >= prezzo(st, id) ? [{ f: 'compra', p: c.p, id, solo: 1 }] : []; }, disfa: (st, c) => [paga(c.p, c.n, c.q)], multa: (st, c) => { const id = menoCara(suoi(st, c.p)); if (id && vivo(st, c.q)) assegna(st, c.q, id); } },
  demolisci: { no: (st, p) => altri(st, p).some(q => suoi(st, q).some(id => liv(st, id))) ? '' : 'Gli altri non hanno <b>palazzi</b>.', scegli: (st, p) => [['Quale butti giù?', 'atto', altri(st, p).flatMap(q => suoi(st, q).filter(id => liv(st, id)))]], fa: (st, p, id) => { delete st.case[id]; return { id }; }, premio: (st, c) => { const id = senza(st, c.p).sort((a, b) => cosa(b).aff[5] - cosa(a).aff[5])[0]; if (id) st.case[id] = 5; }, disfa: (st, c) => { st.case[c.id] = 5; }, multa: (st, c, chi) => [paga(c.p, 100, chi), { f: 'cella', p: c.p }] }
};
FA.cella = (st, { p, secco }) => { if (!vivo(st, p)) return; inGattabuia(st, p); if (secco) st.secco[p] = true; };
FA.libera2 = (st, { p }) => { if (vivo(st, p) && libere(st).length) presto(st, { f: 'muovi', p, n: finoA(st, p, id => inVendita(st).includes(id) && st.di[id] === undefined) }, { f: 'regala', p }); };
// la pedina di un altro, spinta coi propri dadi: niente soldi dal Via, o si capirebbe subito
FA.spinta = (st, { c, n }) => { const L = tav(st).length; c.da = st.pos[c.q]; c.a = (c.da + n) % L; st.mosse.push([c.q, c.da, n]); st.pos[c.q] = c.a; };
POI.piazza = { dice: 'Dove metti <b>la pedina</b> di chi ha imbrogliato', tasto: 'Mettila qui', fa: (st, p, id, t, k) => { if (!vivo(st, t.chi)) return; muovi(st, t.chi, 0, k); presto(st, { f: 'arriva', p: t.chi, tiro: 7 }); } };
POI.palazzo = { lista: (st, p) => senza(st, p), dice: 'Dove metti <b>il palazzo gratis</b>', tasto: 'Mettilo qui', fa: (st, p, id) => { st.case[id] = 5; st.suono = 'si'; dico(st, `${io(st, p)} mette un palazzo gratis: *${nomeB(id)}*`); } };

// ---- il tavolo: cinque imbrogli scoperti; quello usato va in fondo al mazzo
const annuncia = (st, s) => { st.annuncio = [(st.annuncio ? st.annuncio[0] : 0) + 1, s]; dico(st, s); };
const cambia = (st, k) => { const i = st.tavolo.indexOf(k); if (i < 0 || colpi(st).some(c => c.k === k)) return; st.segreto.furbi.unshift(k); st.tavolo[i] = st.segreto.furbi.pop(); };
// il giocatore dopo tira: chi non è stato beccato si scopre e prende il premio
const chiudi = (st, tutti) => {
  const l = colpi(st).filter(c => !c.armato && (tutti || c.tn < st.tn));
  st.segreto.colpi = colpi(st).filter(c => !l.includes(c) && !(c.armato && c.tn < st.tn));
  for (const c of l) { if (!vivo(st, c.p)) continue; annuncia(st, `🤫 ${io(st, c.p)} ha imbrogliato e *nessuno se n'è accorto*: ${IMBROGLI[c.k].n.toLowerCase()}!`); st.suono = 'si'; const p = IMB[c.k].premio && IMB[c.k].premio(st, c); if (p) st.coda.push(...p); cambia(st, c.k); }
  st.fatti = st.fatti.filter(f => f.tn === st.tn);
};
Object.assign(ESEGUI, {
  alibi: (st, p) => { st.alibi[p]++; dico(st, `${io(st, p)} si tiene *un alibi*`); },
  palazzo: (st, p) => presto(st, { f: 'scegli', p, poi: 'palazzo' }),
  tavolo: st => { chiudi(st, true); const S = st.segreto; S.furbi = T.shuffle([...S.furbi, ...st.tavolo]); const v = st.tavolo; st.tavolo = []; for (let k = 0; k < 5; k++) { const i = S.furbi.findLastIndex(x => !v.includes(x)); st.tavolo.push(...S.furbi.splice(i < 0 ? 0 : i, 1)); } annuncia(st, '🔄 Cambiano *i cinque imbrogli* sul tavolo'); }
});
const accusa = (st, chi, q, k) => {
  const c = colpi(st).find(x => x.p === q && x.k === k && !x.armato), n = IMBROGLI[k].n.toLowerCase(); st.accuse[chi] = st.tn;
  if (!c) { st.suono = 'no'; annuncia(st, `❌ ${io(st, chi)} accusa ${io(st, q)}, ma *non è vero*: ${n}. Paga *${soldi(100)}*`); sospendi(st, paga(chi, 100, q)); return true; }
  st.segreto.colpi = colpi(st).filter(x => x !== c); cambia(st, k); st.suono = 'boom';
  // disfatto l'imbroglio, quello che si aspettava può non avere più senso (la bottega dove non doveva fermarsi)
  const t = st.ora, mosso = (k === 'dadi' || k === 'pedina') && t.p === q && !['tira', 'dopo'].includes(t.f), alibi = st.alibi[q] > 0;
  if (mosso) st.ora = null; else sospendi(st);
  if (alibi) { st.alibi[q]--; annuncia(st, `🚨 ${io(st, chi)} becca ${io(st, q)}: *${n}*! Ma ha *un alibi* e non paga`); } else annuncia(st, `🚨 ${io(st, chi)} becca ${io(st, q)}: *${n}*!`);
  presto(st, ...(k !== 'scambio' || alibi ? IMB[k].disfa(st, c) || [] : []), ...(alibi ? [] : IMB[k].multa(st, c, chi) || []));
  return true;
};
// le scelte arrivano da fuori: ognuna dev'essere tra quelle possibili
const scelte = (st, p, k) => IMB[k].scegli ? IMB[k].scegli(st, p) : [], valori = ([, tipo, l]) => tipo === 'n' ? l.map(x => x[0]) : l;
const nega = (st, p, k, gia) => gia ? 'Hai già imbrogliato: aspetta.' : IMB[k].no && IMB[k].no(st, p) || (scelte(st, p, k).some(x => !x[2].length) ? 'Adesso non c\'è niente da scegliere.' : '');
const perche = (st, p, k) => nega(st, p, k, suo(st, p));
const usa = (st, p, [w, ...x], solo) => {
  if (!st.ora || st.ora.f === 'asta' || (st.arrivati || []).includes(p) && w === 'i') return;
  if (w === 'i') {
    const [k, ...a] = x; if (!st.tavolo.includes(k) || perche(st, p, k)) return;
    const l = scelte(st, p, k); if (a.length !== l.length || l.some((s, i) => !valori(s).includes(a[i]))) return;
    const c = { p, k, tn: st.tn }; Object.assign(c, IMB[k].fa(st, p, ...a)); colpi(st).push(c); return true;
  }
  if (w !== 'j') return;
  const [q, k, x1] = x, chi = solo ? x1 : p;
  if (![q, chi].every(y => Number.isInteger(y) && st.m[y] && vivo(st, y)) || q === chi || !st.tavolo.includes(k) || st.accuse[chi] === st.tn) return;
  return accusa(st, chi, q, k);
};

// ---- le schermate
let sentito = 0;
const segni = (c, premio = c.si) => `<ul class="pa-esiti"><li><i>${T.paeseFig('zitto')}</i><p>${premio}</p></li><li><i>${T.paeseFig('ladenuncia')}</i><p>${c.no}</p></li></ul>`;
const persone = (st, l, attr, sel) => `<div class="pa-scelte">${l.map(q => `<button class="btn alt" ${attr}="${q}" aria-pressed="${q === sel}">${PEDINE[q][0]} ${nome(st, q)}</button>`).join('')}</div>`;
const imbroglia = da => { let k = da || null, s = []; foglio('Imbroglia', (st, j) => {
  const p = mia(st, j);
  if (!k) return `<h3>Cosa combini?</h3><div class="pa-mano">${st.tavolo.map(x => tessera(IMBROGLI[x], `data-k="${x}"`, percheQui(st, p, x, j))).join('')}</div><button class="btn alt" data-close>Chiudi</button>`;
  const no = !st.tavolo.includes(k) ? 'Questo non c\'è più.' : st.ora && st.ora.f !== 'asta' && vivo(st, p) ? percheQui(st, p, k, j) : 'Adesso no.', l = no ? [] : scelte(st, p, k);
  l.forEach((x, i) => { const v = valori(x); if (v.length === 1) s[i] = v[0]; else if (!v.includes(s[i])) s[i] = undefined; });
  return `${cartaGrande(IMBROGLI[k])}${no ? `<p class="nota">${no}</p>` : l.map(([t, tipo, v], i) => `<p class="fase giorno">${t}</p>${tipo === 'atto' ? cartine(st, v, id => `data-i="${i}" data-v="${id}" aria-pressed="${s[i] === id}"`) : tipo === 'chi' ? `<div class="pa-scelte">${v.map(q => `<button class="btn alt" data-i="${i}" data-v="${q}" aria-pressed="${s[i] === q}">${PEDINE[q][0]} ${nome(st, q)}</button>`).join('')}</div>` : `<div class="pa-scelte${v.length > 4 ? ' tante' : ''}">${v.map(([x, y]) => `<button class="btn alt" data-i="${i}" data-v="${x}" aria-pressed="${s[i] === x}">${y}</button>`).join('')}</div>`}`).join('')}${segni(IMBROGLI[k])}
    <div class="pa-giu"><button class="btn alt" ${da ? 'data-close' : 'data-lista'}>${da ? 'Chiudi' : 'Indietro'}</button>${no ? '' : `<button class="btn" data-ok ${l.every((_, i) => s[i] !== undefined) ? '' : 'disabled'}>Fallo!</button>`}</div>`;
}, (b, st) => {
  const d = b.dataset, p = mia(st, T.scena.vista().j);
  if (d.k) { k = d.k; s = []; } else if ('lista' in d) { k = null; s = []; } else if (d.v !== undefined) s[+d.i] = valori(scelte(st, p, k)[+d.i]).find(x => String(x) === d.v); else if ('ok' in d) { T.closeSheet(); return invia(['u', 'i', k, ...s]); }
  T.tone(520, .04); rifai(st);
}); };
// sugli altri telefoni st.segreto non c'è: se ho già imbrogliato lo dice st.mio
const percheQui = (st, p, k, j) => nega(st, p, k, j === null ? suo(st, p) : (mio(st, j) || {}).colpo);
const tiHoVisto = () => { let q, k, chi; foglio('Ti ho visto!', (st, j) => {
  const vv = vivi(st), io = j === null ? chi : mia(st, j), l = vv.filter(x => x !== io); if (l.length === 1) q = l[0]; else if (q === io) q = undefined;
  if (k && !st.tavolo.includes(k)) k = undefined;
  const no = !st.ora || st.ora.f === 'asta' ? 'Adesso no.' : io !== undefined && st.accuse[io] === st.tn ? `${j === null ? 'Ha' : 'Hai'} già accusato: aspetta il prossimo turno.` : '';
  return `${j === null ? `<p class="fase giorno">Chi se n'è accorto?</p>${persone(st, vv, 'data-chi2', chi)}` : ''}${vv.length > 2 ? `<p class="fase giorno">Chi ha imbrogliato?</p>${persone(st, l, 'data-q2', q)}` : ''}<p class="fase giorno">Cosa ha fatto?</p><div class="pa-mano">${st.tavolo.map(x => tessera(IMBROGLI[x], `data-k="${x}" aria-pressed="${x === k}"`)).join('')}</div>
    ${k ? `<p class="pa-di">${IMBROGLI[k].d}</p>` : ''}<p class="nota">${no || 'Se sbagli gli dai <b>100 €</b>'}</p><div class="pa-giu"><button class="btn alt" data-close>Lascia stare</button><button class="btn vieta" data-ok ${!no && k && q !== undefined && io !== undefined ? '' : 'disabled'}>${q === undefined ? 'Accusa' : `Accusa ${nome(st, q)}`}</button></div>`;
}, (b, st) => { const d = b.dataset; if (d.chi2) chi = +d.chi2; else if (d.q2) q = +d.q2; else if (d.k) k = d.k; else if ('ok' in d) { T.closeSheet(); return invia(['u', 'j', q, k, chi]); } T.tone(520, .04); rifai(st); }); };
RISP.quale = (st, t, x) => { if (x !== 'sorpresa' && x !== 'posta') return; const S = st.segreto; if (!S[x].length) S[x] = K.mazzo(st, x); st.ora = { f: 'carta', p: t.p, q: x, c: S[x].pop() }; return true; };
PIGRO.quale = () => 'sorpresa'; COSA.quale = 'sceglie una carta';
SCENE.quale = st => [frasi(st, 2), `${spiega('Al parco peschi <b>la carta che vuoi</b>.')}<button class="btn big" id="ok" data-x="sorpresa">${T.paeseFig('sorpresa')}Una sorpresa</button><button class="btn alt" data-x="posta">${T.paeseFig('posta')}Una lettera</button>`];

const fermata = { n: 'La fermata', i: '🚏', f: 'lafermata', d: 'ti porta alla <b>prossima fermata</b>' };
MODI.imbrogli = {
  giro: GIROIMB, carte: { posta: LETTEREIMB, sorpresa: SORPRESEIMB }, posti: { t1: fermata, t2: fermata, t3: fermata, t4: fermata, parco: { n: 'Il parco', i: '🌳', d: 'peschi una carta, quella che vuoi' } },
  prezzi: PREZZIIMB, scala: [0, 5], casa: id => cosa(id).p, mai: id => id[0] === 't', fermati: true, aspetta: true, vende: true, soloSue: true,
  nonVendi: () => 'I palazzi restano dove sono.',
  inizia: (st, n, v) => {
    // con un telefono solo il padrone non ce l'ha in mano quando gli pagano l'affitto; in due non c'è «un altro» a cui rubarlo
    const l = T.shuffle(Object.keys(IMBROGLI).filter(k => !(k === 'altrui' && (n < 3 || !st.cfg.tel) || k === 'dipiu' && !st.cfg.tel)));
    st.tavolo = l.splice(0, 5); Object.assign(st.segreto, { furbi: l, colpi: [] }); st.fatti = []; st.accuse = v(0); st.alibi = v(0); st.secco = v(false); st.case.a3 = 5; st.arrivati = []; st.ultimo = false; delete st.annuncio;
  },
  tira: (st, t, x) => { if (x === 'tira') chiudi(st); },
  passi: (st, p, n) => {
    const c = colpi(st).find(x => x.p === p && x.armato); if (!c) return;
    delete c.armato; c.tn = st.tn;
    if (c.k === 'pedina') return [{ f: 'spinta', c, n }];
    Object.assign(c, { da: st.pos[p], vero: n }); return [{ f: 'muovi', p, n: c.n }, { f: 'arriva', p, tiro: c.n }];
  },
  arriva: (st, p, id) => {
    if (id[0] === 't') { muovi(st, p, tav(st).length / 4); dico(st, `${io(st, p)} va alla *prossima fermata*`); return true; }
    if (id !== 'parco') return false;
    st.ora = { f: 'quale', p }; return true;
  },
  // all'ultimo giro ci si ferma sul Via
  mosso: (st, p, da, passi, L) => {
    if (passi <= 0 || da + passi < L) return;
    st.fatti.push({ t: 'via', p, tn: st.tn });
    if (!st.ultimo || st.arrivati.includes(p)) return;
    st.mosse[st.mosse.length - 1][2] = L - da; st.pos[p] = 0; st.arrivati.push(p); st.coda = st.coda.filter(t => !(t.f === 'arriva' && t.p === p)); if (p === st.turno) st.ancora = false; dico(st, `${io(st, p)} è *al Via*: ha finito`);
  },
  dentro: (st, p) => { st.secco[p] = false; vivi(st).forEach(q => { if (q !== p && st.dentro[q]) fuoriDiQui(st, q); }); },
  pagato: (st, t) => { if (t.id !== undefined && t.a >= 0) st.fatti.push({ t: 'affitto', p: t.p, q: t.a, id: t.id, n: t.n, tn: st.tn }); },
  affitta: (st, { q }) => { if (!st.secco[q] || !st.dentro[q]) return false; dico(st, `${io(st, q)} è in gattabuia e *non incassa*`); return true; },
  finito: st => {
    if (!st.ultimo && !libere(st).length) { st.ultimo = true; annuncia(st, '🏁 È tutto comprato: *ultimo giro*! Ci si ferma sul Via'); }
    return st.ultimo && vivi(st).every(p => st.arrivati.includes(p));
  },
  conto: (st, p) => st.soldi[p] + suoi(st, p).reduce((s, id) => s + (st.ultimo ? affitto(st, id) : valore(st, id)), 0),
  eredita: (st, p) => { st.segreto.colpi = colpi(st).filter(c => c.p !== p); st.alibi[p] = 0; },
  privato: (st, p) => { const c = suo(st, p); return { colpo: c ? c.k : '', armato: c && c.armato ? 1 : 0 }; },
  usa,
  avvisa: st => { if (!st.annuncio) { sentito = 0; return; } const [n, s] = st.annuncio; if (n > sentito) T.avviso(T.detto(s)); sentito = n; },
  sotto: (st, p, j) => {
    const m = j === null ? null : mio(st, j);
    return `${m && m.colpo ? `<p class="pa-colpo">🤫 <b>${IMBROGLI[m.colpo].n}</b>: ${m.armato ? 'adesso tira i dadi' : 'fai finta di niente'}</p>` : ''}<p class="fase notte">Gli imbrogli sul tavolo</p><div class="pa-mano">${st.tavolo.map(k => tessera(IMBROGLI[k], `data-mo="carta" data-c="${k}"`)).join('')}</div>`;
  },
  tasti: (st, t, p) => t.f === 'asta' || !vivo(st, p) ? '' : '<div class="duo2 pa-furbi"><button class="btn alt" data-mo="imbroglia">🤫 Imbroglia</button><button class="btn vieta" data-mo="visto">🚨 Ti ho visto!</button></div>',
  chi: (st, p) => st.alibi[p] ? '<p class="nota">Ha un alibi: se lo beccano non paga</p>' : '',
  clic: (w, d) => w === 'visto' ? tiHoVisto() : imbroglia(d.c),
  regole: `<h4>Paese di imbroglioni</h4><ol><li>Tiri i dadi. Bottega libera? La <b>compri</b>. È di un altro? Gli paghi <b>l'affitto</b>.</li><li>Sul tavolo ci sono <b>cinque imbrogli</b>. Tocca <b>🤫 Imbroglia</b> e fanne uno, di nascosto.</li><li>Nessuno se ne accorge prima che il prossimo tiri? <b>Prendi il premio</b>.</li><li>Vedi uno che imbroglia? Tocca <b>🚨 Ti ho visto!</b> e di' cosa ha fatto. Se sbagli gli dai <b>100 €</b>.</li></ol>
    <p>Guarda i <b>soldi</b> e il <b>tabellone</b>: quello che cambia fa un salto. Il gioco non dice niente, ma si vede.</p>
    <p>Quando hai <b>tutto un colore</b> ci metti i palazzi: ognuno costa quanto la bottega, e non si rivende. In <b>gattabuia</b> ce ne sta uno solo: se entra un altro, esci. Le fermate 🚏 portano alla prossima. Al parco peschi la carta che vuoi.</p>
    <p>Finiti i soldi, le botteghe si rivendono alla banca. Quando è <b>tutto comprato</b> si fa l'ultimo giro fino al Via, poi si incassa l'affitto di ogni bottega. Vince chi ha più soldi.</p>`
};
Object.assign(g.prova, { IMB, IMBROGLI, imbPerche: perche, imbScelte: (st, p, k) => scelte(st, p, k).map(valori), colpi });
}
