// Lo stampo della famiglia del palazzo: T.palazzo(D) fa un gioco dalle sue carte (data/palazzo.js, data/noi.js, data/setta.js, data/antimostri.js). Quello che cambia da un gioco all'altro sta tutto nei dati:
// STILI: i poteri sono stili di lotta, e se ne tiene uno invece di contare i gradi. FLOTTA: si guida un furgone, non si cavalca. STANZE valgono per un turno, GIUNTE si attaccano a un oggetto.
// GIOCO come si chiama, SA chi sa fare cosa, POT i poteri coi gradi, FOLLIE cosa cambiano, UNO il gruppo di mostri che ne chiama uno solo, PAROLE come si chiamano le cose.
// Il palazzo dei mostri (0.80.0): dieci piani, dietro ogni porta può esserci un mostro, e vince chi arriva all'attico. Meccanica di Munchkin, dai regolamenti ufficiali
// (docs/espansioni.md, punto 10); ambientazione, nomi, testi e disegni nostri. I livelli sono i piani.
// Motore come Chi è la mummia?: st.coda le cose da fare, FA[f] ne fa una e torna true se aspetta qualcuno (st.ora, chi), RISP[f] legge la risposta di chi si aspetta
// ('fatto': quella cosa è finita; true: resta da fare; 'resta': come true, ma non ferma gli altri), agisci le carte e i poteri che si usano quando si vuole, PIGRO[f] risponde per chi non c'è.
// st.lotta: { q, aiuto, patto: quanti tesori all'aiuto, mostri: [{ c, piu: [carte], cop: [quelle del gemello], g: la carta gemello }], noi, loro: forza in più, lasciati: tesori di chi è volato via }
// MISTO (in fondo, mescola): lo stesso gioco con dentro le carte degli altri palazzi; NOMI razze e mestieri di tutti, FIG da che gioco viene un disegno, DIZ le parole delle sue carte, DOPPI le carte che c'erano già e valgono due volte
T.palazzo = D => {
const { GIOCO, SA = {}, POT = {}, PAROLE = [], RAZZE, CLASSI = {}, EXTRA, MOSTRI, MOSTRI2 = {}, SFORTUNE, SFORTUNE2 = {}, MALI, PIU, PORTE, COSE, COSE2 = {}, CAVALLI = {}, STANZE = {}, GIUNTE = {}, STILI, FLOTTA, AIUTI, USA, COSAFA, LIVELLI, ALTRI, PIANI, ESPANSIONI, EPICO = {}, FOLLIE = {}, UNO, REGOLE, MISTO, FIG = {}, DIZ = {}, DOPPI = {} } = D, NOMI = D.NOMI || { ...RAZZE, ...CLASSI };
const W = t => PAROLE.reduce((x, [a, b]) => x.replace(a, b), t), foglio = (h, titolo, fn) => T.sheet(W(h), W(titolo), fn);   // le stesse frasi, con le parole di questo gioco
const tipo = c => c.split('.')[0], MOS = { ...MOSTRI, ...MOSTRI2 }, SFO = { ...SFORTUNE, ...SFORTUNE2 }, OGG = { ...COSE, ...COSE2, ...CAVALLI, ...Object.fromEntries(Object.entries(AIUTI).map(([k, [n, f, o]]) => [k, [n, f, (o || {}).prezzo || 0, 'aiuto', o]])) };
const GENERE = {}; Object.entries({ razza: RAZZE, classe: CLASSI, potere: POT, extra: EXTRA, mostro: MOS, sfortuna: SFO, piu: PIU, porta: PORTE, cosa: OGG, usa: USA, livello: LIVELLI, altro: ALTRI, stanza: STANZE, giunta: GIUNTE }).forEach(([k, o]) => Object.keys(o).forEach(id => { GENERE[id] = k; }));
const gen = c => GENERE[tipo(c)], mazzoDi = c => tipo(c) in CAVALLI || !['cosa', 'usa', 'livello', 'altro', 'giunta'].includes(gen(c)) ? 'p' : 't';
const nomeC = c => { const id = tipo(c), x = MOS[id] || SFO[id] || OGG[id] || LIVELLI[id] || (RAZZE[id] || CLASSI[id] || POT[id] || EXTRA[id] || PIU[id] || PORTE[id] || USA[id] || ALTRI[id] || STANZE[id] || GIUNTE[id]); return typeof x === 'string' ? x : x[0]; };

const g = {
  min: 3, max: 6, cosa: 'giocano dal loro telefono: ognuno vede solo le sue carte', aiuti: 'Le carte che puoi giocare brillano, e ti dico se vinci', ...GIOCO, icon: T.icon(GIOCO.icon)
};
const fig = id => T.fig(...FIG[id] || [g.id, id]) || T.fig('palazzo', FIG[id] ? FIG[id][1] : id);   // le cose che sono di tutto il palazzo (le scale, i pianerottoli) hanno un disegno solo
// le espansioni sue, e poi quelle degli altri palazzi: il gioco intero o un pacchetto solo
const DENTRO = MISTO ? [] : PALAZZI.filter(k => k !== g.id).map(k => [k, `Da «${T.data[k].GIOCO.name}»`, [['con_' + k, T.data[k].GIOCO.name, 'Tutte le sue carte, <b>mescolate</b> alle vostre'], ...PACCHI[k].map(e => [e, ...T.data[k].ESPANSIONI[e]])]]);
const ESP = MISTO ? null : T.scena.espansioni(g, [...Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), ...DENTRO.flatMap(([, , l]) => l.map(([k, n, d]) => [k, n, d]))], {
  pronti: [...D.PRONTI, ['noi:zombi', 'Tutto il palazzo', 'tutte le carte mescolate', PALAZZI.filter(k => k !== g.id).map(k => 'con_' + k)]], gruppi: DENTRO.map(x => x[1]), altri: 'Mescola con altri palazzi',
  img: k => { const x = DENTRO.find(([, , l]) => l.some(y => y[0] === k)); return `<em>${!x ? fig(ESPANSIONI[k][2]) : k.startsWith('con_') ? T.segno(T.data[x[0]].PRONTI[0][0]) : T.fig(x[0], T.data[x[0]].ESPANSIONI[k][2]) || T.fig('palazzo', T.data[x[0]].ESPANSIONI[k][2])}</em>`; },
  liv: Object.fromEntries([...Object.entries(ESPANSIONI).map(([k, x]) => [k, x[3]]), ...DENTRO.flatMap(([, t, l]) => l.map(([k]) => [k, t]))])
});
g.righe = c => `${ESP.riga()}<div class="row"><span>Quanti piani?</span>${T.seg('cima', [[7, '7: più corta'], [10, '10: come nella scatola']], c.cima || 10)}</div>`;
g.leggi = () => ({ cima: +(T.segv('cima') ?? 10), tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è, e cosa è
const andato = (st, q) => (st.via || []).includes(q), vivi = st => st.nomi.map((_, q) => q).filter(q => !andato(st, q) && !st.morto[q]), altri = (st, q) => vivi(st).filter(p => p !== q), lui = (st, q) => st.nomi[q], alui = (st, q) => `${T.ad(st.nomi[q])} ${st.nomi[q]}`;
const cima = st => st.cfg.grattacielo ? 20 : st.cfg.cima || 10, tetto = st => cima(st) - (st.cfg.grattacielo ? 2 : 1);   // tetto: fin dove si sale senza battere mostri
const elenco = (st, o) => Object.keys(o).filter(k => !o[k][4] || st.cfg[o[k][4]]), con = (st, q, x) => st.chi[q].x.some(c => tipo(c) === x);
const razze = (st, q) => con(st, q, 'mutaforma') ? elenco(st, RAZZE) : st.chi[q].r.map(tipo), classi = (st, q) => con(st, q, 'tuttofare') ? elenco(st, CLASSI) : st.chi[q].c.map(tipo);
const specie = (st, q, id) => id === 'umano' ? !(Object.keys(RAZZE).length ? razze : classi)(st, q).length : razze(st, q).includes(id) || classi(st, q).includes(id);
// i poteri: valgono solo se si è della specie giusta; i loro gradi, sommati, non superano il piano. Gli stili sono di grado 1, e se ne regge uno (il maestro due).
// Nei giochi mescolati ci sono tutti e due, e si contano a parte: s dice se si parla degli stili
const STI = !!STILI, stile = id => STI || !!POT[id][2].stile, gradi = (l, s = STI) => l.reduce((n, c) => n + (stile(tipo(c)) === s ? POT[tipo(c)][1] : 0), 0);
const spazio = (st, q, s = STI) => (s ? sa(st, q, 'duestili') ? 2 : 1 : st.piano[q]) + st.chi[q].x.reduce((n, c) => { const o = EXTRA[tipo(c)][4] || {}; return n + (STI || !!o.stile === s ? o.gradi || 0 : 0); }, 0);
const passa = (st, q, s) => gradi(st.chi[q].p, s) > spazio(st, q, s) && !(!s && sa(st, q, 'tiene')), troppi = (st, q) => passa(st, q, false) || passa(st, q, true);
const poteri = (st, q) => st.chi[q].p.map(tipo).filter(id => !POT[id][2].solo || specie(st, q, POT[id][2].solo)), som = (st, q, k) => poteri(st, q).reduce((n, id) => n + (POT[id][2][k] || 0), 0) + st.mali[q].reduce((n, c) => n + (((FOLLIE[tipo(c)] || [])[1] || {})[k] || 0), 0);
const ha = (st, q, id) => specie(st, q, id) || poteri(st, q).includes(id), sa = (st, q, k) => (SA[k] || []).some(id => ha(st, q, id));
// lo è, e ne ha anche gli svantaggi: con «Mezzo e mezzo» o «Doppio lavoro» e una cosa sola restano solo i vantaggi
const regge = (st, q, s = STI) => { const n = spazio(st, q, s); return s ? n === 1 ? 'uno stile' : `${n} stili` : `${n} gradi`; };
const pesa = (st, q, id) => ha(st, q, id) && !(id in RAZZE ? con(st, q, 'mutaforma') || con(st, q, 'mezzo') && st.chi[q].r.length < 2 : id in CLASSI && (con(st, q, 'tuttofare') || con(st, q, 'doppio') && st.chi[q].c.length < 2));
// la setta: chi ci è entrato non ne esce, e se è uno solo niente glielo può togliere
const presenti = st => st.nomi.map((_, q) => q).filter(q => !andato(st, q)), adepti = st => presenti(st).filter(q => classi(st, q).includes('adepto')), fisso = (st, q, c) => tipo(c) === 'adepto' && adepti(st).length < 2;
const epico = (st, q, id) => !!st.cfg.grattacielo && st.piano[q] >= 10 && ha(st, q, id);

// ---- gli oggetti. Un mostro domato è una cavalcatura che vale quanti tesori aveva
const ogg = c => gen(c) === 'mostro' ? [MOS[tipo(c)][0], MOS[tipo(c)][2], 0, 'cavallo', {}] : OGG[tipo(c)], opz = c => ogg(c)[4] || {}, posto = c => ogg(c)[3], prezzo = c => gen(c) === 'usa' ? USA[tipo(c)][2] : gen(c) === 'cosa' ? ogg(c)[2] : 0;
// quello che c'è attaccato a un oggetto: k 'f' la forza, 'prezzo', 'fuga'. Su un mercenario ci va una carta che rinforza i mostri
const attacco = (st, c) => (st.giunte || {})[c] || [], giunto = (st, c, k) => attacco(st, c).reduce((n, x) => { const p = PIU[tipo(x)], y = GIUNTE[tipo(x)]; return n + (p ? k === 'f' ? p[1] : 0 : k === 'f' ? y[1] : k === 'prezzo' ? y[2] : (y[3] || {})[k] || 0); }, 0);
const valore = (st, c) => prezzo(c) && prezzo(c) + giunto(st, c, 'prezzo'), fugaC = (st, c) => (opz(c).fuga || 0) + giunto(st, c, 'fuga');
// la stanza di questo turno: cosa cambia
const so = (st, k) => st.stanza ? STANZE[tipo(st.stanza)][2][k] || 0 : 0;
const grande = (st, c) => !!opz(c).grande && !st.trucchi[c], usabile = (st, q, c) => !!st.trucchi[c] || som(st, q, 'tutto') > 0 || (!opz(c).solo || ha(st, q, opz(c).solo)) && !(opz(c).non && pesa(st, q, opz(c).non)) && !(DOVE.includes(posto(c)) && (SA.nudo || []).some(id => pesa(st, q, id)));
const bonusC = (st, q, c, spettri) => ogg(c)[1] + Object.entries(opz(c).se || {}).reduce((n, [r, v]) => n + (ha(st, q, r) ? v : 0), 0) + (spettri && opz(c).spettri && spettri(opz(c).contro) ? opz(c).spettri : 0) + (opz(c).aggancia && sa(st, q, 'aggancia') ? 1 : 0) + giunto(st, c, 'f');
// quelli che si usano davvero: uno per posto, due mani. Si scelgono da soli i più forti; quelli toccati da chi gioca (st.pref) passano avanti.
// Gli attrezzi che si agganciano ne fanno uno solo, a due mani. Certi stili vogliono le mani vuote o i piedi scalzi: quello che rende meno resta giù
const messi = (st, q) => {
  const pr = st.pref[q], vale = c => (pr.includes(c) ? 1000 - pr.indexOf(c) : 0) + bonusC(st, q, c) * 4 + fugaC(st, c) * 3 + (opz(c).porta || 0) * 5 + 1, l = st.tav[q].filter(c => usabile(st, q, c)).sort((a, b) => vale(b) - vale(a));
  const posti = c => st.trucchi[c] ? '' : posto(c) === 'mani' && epico(st, q, 'cacciatore') ? 'mano' : posto(c), out = l.filter(c => !posti(c));
  const n = p => p === 'aiuto' && sa(st, q, 'dueaiuti') || p === 'piedi' && sa(st, q, 'scarpe') ? 2 : 1, guida = (SA.parcheggia || []).some(id => ha(st, q, id));
  ['testa', 'corpo', 'piedi', 'cavallo', 'aiuto'].forEach(p => { if (p !== 'cavallo' || !guida) out.push(...l.filter(x => posti(x) === p && (p !== 'piedi' || vale(x) > som(st, q, 'scalzo') * 4)).slice(0, n(p))); });
  if (guida) out.push(...accanto(st, q).flatMap(p => st.tav[p]).filter(c => posto(c) === 'cavallo' && usabile(st, q, c)));
  const mani = 2 + som(st, q, 'mani') + (sa(st, q, 'tremani') ? 1 : 0) + (sa(st, q, 'rami') ? 99 : 0), una = l.filter(c => posti(c) === 'mano'), due = l.find(c => posti(c) === 'mani'), A = una.slice(0, mani), Z = due ? [due, ...una.slice(0, mani - 2)] : [], G = l.filter(c => posti(c) === 'mani' && opz(c).aggancia), tot = x => x.reduce((n, c) => n + vale(c), x.length ? 0 : som(st, q, 'nude') * 4) + (x.some(c => posti(c) === 'mani') ? som(st, q, 'duemani') * 4 : 0);
  return [...out, ...[A, Z, ...G.length > 1 ? [[...G, ...una.slice(0, mani - 2)]] : [], ...som(st, q, 'nude') ? [[]] : []].reduce((a, b) => tot(b) > tot(a) ? b : a)];
};
const portata = (st, q) => sa(st, q, 'forzuto') ? 99 : 1 + som(st, q, 'grandi') + messi(st, q).reduce((n, c) => n + (opz(c).porta || 0), 0) + (epico(st, q, 'cacciatore') ? 1 : 0), grandi = (st, q) => st.tav[q].filter(c => grande(st, c));

// ---- la forza e la lotta
const Mo = x => MOS[tipo(x.c)], Op = x => Mo(x)[3], parte = L => L.aiuto === undefined ? [L.q] : [L.q, L.aiuto], piuDi = (x, i) => [...x.piu, ...x.cop || []].reduce((n, c) => n + PIU[tipo(c)][i], 0), pian = (st, id) => st.pian === id || so(st, 'come') === id;
const forza = (st, q, L) => {
  const sp = g => !!L && L.mostri.some(x => Op(x).spettro === (g || 1)), male = id => L && st.mali[q].some(c => tipo(c) === id), m = messi(st, q); let n = L && L.mostri.some(x => Op(x).nolivello) ? 0 : st.piano[q];
  const mani = m.filter(c => ['mano', 'mani'].includes(posto(c))), due = mani.some(c => posto(c) === 'mani');
  m.forEach(c => { if ((!male('specchio') || posto(c) === 'corpo') && so(st, 'niente') !== posto(c)) n += bonusC(st, q, c, sp); });
  n += (mani.length ? 0 : som(st, q, 'nude')) + (due ? som(st, q, 'duemani') : 0) + (m.some(c => posto(c) === 'piedi') ? 0 : som(st, q, 'scalzo'));
  if (L) n += (L.aiuto === undefined ? som(st, q, 'dasolo') : L.aiuto === q ? som(st, q, 'spalla') : 0) + (L.mostri.length > 1 ? som(st, q, 'folla') : 0);
  return n + som(st, q, 'f') + [...poteri(st, q).map(id => POT[id][2]), ...st.mali[q].map(c => (FOLLIE[tipo(c)] || [])[1] || {})].reduce((n, o) => n + (o.spettri && sp(o.contro) ? o.spettri : 0), 0) + (con(st, q, 'esperto') ? 3 : 0) + (con(st, q, 'antico') ? 3 : 0) + (con(st, q, 'turbo') ? 2 : 0) + (pian(st, 'palestra') && !classi(st, q).length ? 3 : 0) + (epico(st, q, 'umano') ? 3 : 0) + (classi(st, q).includes('adepto') ? 2 * adepti(st).filter(p => p !== q).length : 0) - (male('singhiozzo') ? 5 : 0);
};
const antipatia = (st, L, x) => Object.entries(Op(x).v || {}).reduce((n, [r, v]) => n + (parte(L).some(q => pesa(st, q, r)) ? v : 0), 0);
const forzaM = (st, L, x) => Math.max(1, Mo(x)[1] + piuDi(x, 1) + antipatia(st, L, x) + so(st, 'f') + (pian(st, 'buio') ? 2 : 0) + (pian(st, 'cimitero') && Op(x).spettro === 1 ? 3 : 0)), tesoriM = (st, x) => Math.max(1, Mo(x)[2] + piuDi(x, 2) + so(st, 'tes') + (pian(st, 'caveau') ? 1 : 0) + (pian(st, 'cimitero') && Op(x).spettro === 1 ? 1 : 0));
const pari = (st, L) => pian(st, 'specchi') || parte(L).some(q => sa(st, q, 'pari'));
const noi = (st, L) => L.noi + (L.sosia && L.aiuto === undefined ? 2 : 1) * forza(st, L.q, L) + (L.aiuto === undefined ? 0 : forza(st, L.aiuto, L)), loro = (st, L) => L.loro + L.mostri.reduce((n, x) => n + forzaM(st, L, x), 0);
const vincono = (st, L) => { const d = noi(st, L) - loro(st, L); return d > 0 || d === 0 && pari(st, L); }, tesori = (st, L) => L.lasciati + L.mostri.reduce((n, x) => n + tesoriM(st, x), 0);
const taglia = (st, L) => L.aiuto === undefined && sa(st, L.q, 'taglia') ? 1 : 0, solitaria = (st, L) => !!so(st, 'solo') || L.mostri.some(x => Op(x).solo);   // il premio di chi fa da solo; una lotta dove non si può aiutare
// col furgone si scappa come scappa lui: quello degli oggetti non conta
const fugaCose = (st, q) => { const m = messi(st, q), v = FLOTTA ? m.filter(c => posto(c) === 'cavallo' && fugaC(st, c)).map(c => fugaC(st, c)) : []; return v.length ? Math.max(...v) : m.reduce((n, c) => n + fugaC(st, c), 0); };
const fuggi = (st, q, x) => (sa(st, q, 'fuga') ? 1 : 0) + som(st, q, 'fuga') + fugaCose(st, q) + so(st, 'fuga') + (con(st, q, 'turbo') ? 1 : 0) + (Op(x).fuga || 0) + (pian(st, 'terrazza') ? 1 : 0) - (pian(st, 'cerato') ? 1 : 0) - (st.mali[q].some(c => tipo(c) === 'gatto') ? 1 : 0);
const scampato = t => !!t.ok || !!t.d && t.d + t.b >= 5, limite = (st, q) => epico(st, q, 'gigante') ? 99 : 5 + (sa(st, q, 'mano') ? 1 : 0) + som(st, q, 'mano') + (con(st, q, 'covo') ? 1 : 0) + (pian(st, 'biblioteca') ? 2 : 0);

// ---- le carte e il diario
const dillo = (st, t) => { st.diario.push(W(t)); if (st.diario.length > 24) st.diario.shift(); }, leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; }, dado = () => 1 + T.rnd(6);
const scarta = (st, ...l) => l.forEach(c => (tipo(c) === 'adepto' ? st.setta : st.segreto.sc[mazzoDi(c)]).push(c)), pescata = (st, k) => { const S = st.segreto; if (!S.mz[k].length) { S.mz[k] = T.shuffle(S.sc[k]); S.sc[k] = []; } return S.mz[k].pop(); };
const pesca = (st, q, k, n = 1) => { const S = st.segreto, l = []; for (; n > 0; n--) { const c = pescata(st, k); if (!c) break; l.push(c); } S.mani[q].push(...l); S.nuove[q] = l; return l; };
const butta = (st, q, c) => { leva(st.segreto.mani[q], c); scarta(st, c); }, quanti = (n, uno, piu) => n === 1 ? uno : `${n} ${piu}`;
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.forze = st.nomi.map((_, q) => forza(st, q)); st.mazzi = { p: S.mz.p.length, t: S.mz.t.length }; st.scarto = S.sc.p[S.sc.p.length - 1] || null; st.scarti = S.sc.p.length + S.sc.t.length; };
const sali = (st, q, n, battuto) => { const x = Math.min(battuto ? cima(st) : Math.max(tetto(st), st.piano[q]), st.piano[q] + n) - st.piano[q]; st.piano[q] += x; return x; };
const scendi = (st, q, n) => { if (n > 1) n -= som(st, q, 'morbido'); const x = Math.min(n, st.piano[q] - 1); st.piano[q] -= x; if (troppi(st, q)) st.coda.unshift({ f: 'troppi', chi: [q] }); dillo(st, x ? `${lui(st, q)} scende al piano *${st.piano[q]}*` : `${lui(st, q)} è già al *primo piano*`); };
// quello che non regge più va via: oggetti grandi di troppo, diplomi e doppi senza la loro cosa, il motorino senza cavalcatura
const sistema = (st, q) => {
  const X = st.chi[q], serve = { doppio: () => X.c.length, esperto: () => classi(st, q).length, mezzo: () => X.r.length, antico: () => razze(st, q).length, turbo: () => messi(st, q).some(c => posto(c) === 'cavallo') };
  X.x.slice().forEach(c => { if (serve[tipo(c)] && !serve[tipo(c)]()) { leva(X.x, c); scarta(st, c); } });
  while (X.c.length > (con(st, q, 'doppio') ? 2 : 1)) scarta(st, X.c.splice(Math.max(0, X.c.findIndex(c => tipo(c) !== 'adepto')), 1)[0]); while (X.r.length > (con(st, q, 'mezzo') ? 2 : 1)) scarta(st, X.r.shift());
  for (let l; (l = grandi(st, q)).length > portata(st, q);) { const c = l.sort((a, b) => bonusC(st, q, a) - bonusC(st, q, b))[0]; dillo(st, `${lui(st, q)} non può più portare *${nomeC(c)}*`); via(st, q, c); }
  if (troppi(st, q) && !st.morto[q] && !st.coda.some(t => t.f === 'troppi' && t.chi[0] === q)) st.coda.unshift({ f: 'troppi', chi: [q] });
};
// una cosa in tavola se ne va: dove, lo dice chi la chiama (senza: negli scarti)
const via = (st, q, c, dove) => {
  const X = st.chi[q]; if (!leva(st.tav[q], c)) [X.r, X.c, X.p, X.x].some(l => leva(l, c)); leva(st.pref[q], c);
  if (st.trucchi[c] && dove !== 'tav') { scarta(st, st.trucchi[c]); delete st.trucchi[c]; } if (dove !== 'tav' && attacco(st, c).length) { scarta(st, ...st.giunte[c]); delete st.giunte[c]; }
  if (OGG[tipo(c)] && posto(c) === 'testa') st.mali[q].filter(x => tipo(x) === 'gatto').forEach(x => { leva(st.mali[q], x); scarta(st, x); });
  if (!dove) scarta(st, c);
};
const perde = (st, q, c) => { dillo(st, `${lui(st, q)} perde *${nomeC(c)}*`); via(st, q, c); sistema(st, q); };

// ---- finisce la lotta
const pulisci = st => {
  const L = st.lotta; L.mostri.forEach(x => scarta(st, x.g || x.c, ...x.piu)); parte(L).forEach(q => st.mali[q].filter(c => ['specchio', 'singhiozzo'].includes(tipo(c))).forEach(c => { leva(st.mali[q], c); scarta(st, c); })); st.lotta = null;
};
const poi = (st, q) => st.coda.unshift(q === st.turno ? { f: 'fine', chi: [q] } : { f: 'dopo', chi: [st.turno], solo: 1 });   // il mostro l'ha preso un altro: chi era di turno può ancora frugare
const bottino = (st, L, n) => {
  const q = L.q, S = st.segreto, piu = ha(st, q, 'musicista') ? epico(st, q, 'musicista') ? 2 : 1 : 0; S.frutto = []; if (!n) return;
  if (piu) st.coda.unshift({ f: 'posa', chi: [q], n: piu });
  if (L.aiuto === undefined) { S.frutto = pesca(st, q, 't', n + piu); dillo(st, `${lui(st, q)} prende *${quanti(n, 'un tesoro', 'tesori')}*`); return; }
  if (piu) S.frutto = pesca(st, q, 't', piu); st.bottino = []; for (let i = 0; i < n; i++) { const c = pescata(st, 't'); if (c) st.bottino.push(c); } st.coda.unshift({ f: 'dividi', chi: [L.aiuto], q, n: Math.min(L.patto, st.bottino.length) });
};
const vinci = st => {
  const L = st.lotta, q = L.q, a = L.aiuto, tes = tesori(st, L) + taglia(st, L), nomi = T.elenco(L.mostri.map(x => `*${nomeC(x.c)}*`)); let n = L.mostri.reduce((s, x) => s + (Op(x).piani || 1), 0) + so(st, 'piani'); if (sa(st, q, 'dieci') && noi(st, L) - loro(st, L) > 10) n++;
  sali(st, q, n, 1); dillo(st, `${lui(st, q)} batte ${nomi} e sale al piano *${st.piano[q]}*`); if (a !== undefined && sa(st, a, 'alleato') && sali(st, a, L.mostri.length, 1)) dillo(st, `${lui(st, a)} è un vampiro: sale al piano *${st.piano[a]}*`);
  st.suono = 'si'; st.esito = { q, a, vinta: 1, m: L.mostri.map(x => x.c), n: tes }; pulisci(st); const su = vivi(st).filter(p => st.piano[p] >= cima(st));
  if (su.length) { if (st.cfg.veloce && a !== undefined && !su.includes(a)) su.push(a); st.ora = null; st.coda = []; return T.tavolo.finita(st, su); }
  poi(st, q); bottino(st, L, tes); if (sa(st, q, 'porta')) { const l = st.segreto.nuove[q]; st.segreto.nuove[q] = [...l, ...pesca(st, q, 'p')]; }
};
// un mostro se ne va senza essere battuto (tes: i tesori che lascia). Se era l'ultimo la lotta è finita, ma nessuno sale
const svanisce = (st, i, tes) => { const L = st.lotta, [x] = L.mostri.splice(i, 1); L.lasciati += tes; scarta(st, x.g || x.c, ...x.piu); senza(st); };
const senza = st => { const L = st.lotta; if (L.mostri.length) return; st.esito = { q: L.q, a: L.aiuto, m: [], n: L.lasciati }; pulisci(st); poi(st, L.q); bottino(st, L, L.lasciati); };
const muori = (st, q) => {
  const S = st.segreto; if (pian(st, 'infermeria')) { dillo(st, `*Infermeria*: ${lui(st, q)} si salva`); return scendi(st, q, 3); }
  st.morto[q] = true; st.suono = 'boom'; dillo(st, `${lui(st, q)} *ci resta secco*: perde tutto`); if (!som(st, q, 'bara') && !sa(st, q, 'bara')) st.tav[q].slice().forEach(c => { via(st, q, c, 'resti'); st.resti.push(c); }); st.resti.push(...S.mani[q]); S.mani[q] = []; st.chi[q].x.filter(c => (EXTRA[tipo(c)][4] || {}).gradi).forEach(c => via(st, q, c)); sistema(st, q);
  const n = st.nomi.length, l = altri(st, q).sort((a, b) => st.piano[b] - st.piano[a] || (a - q + n) % n - (b - q + n) % n); st.coda.unshift(...l.map(p => ({ f: 'prendi', chi: [p], da: q, morto: 1 })), { f: 'sgombra' }, ...troppi(st, q) ? [{ f: 'troppi', chi: [q], anche: 1 }] : []);
};

// ---- le cose brutte: vale dice se c'è qualcosa da perdere (per «se no…»)
const DOVE = ['testa', 'corpo', 'piedi'], accanto = (st, q) => { const n = st.nomi.length, l = altri(st, q).sort((a, b) => (a - q + n) % n - (b - q + n) % n); return [...new Set([l[0], l[l.length - 1]])].filter(p => p !== undefined); };
const ATTREZZI = { aiuto: c => posto(c) === 'aiuto', cavallo: c => posto(c) === 'cavallo', agganci: c => !!opz(c).aggancia };
const vale = (st, q, [e]) => DOVE.includes(e) ? messi(st, q).some(c => posto(c) === e) : e === 'grandi' || e === 'grande' ? grandi(st, q).length > 0 : e === 'classe' ? st.chi[q].c.length > 0 || con(st, q, 'tuttofare') : e === 'razza' ? st.chi[q].r.length > 0 || con(st, q, 'mutaforma') : e === 'potere' ? st.chi[q].p.length > 0 : ATTREZZI[e] ? st.tav[q].some(ATTREZZI[e]) : true;
const togli = (st, q, n) => { const m = st.segreto.mani[q], l = T.shuffle(m).slice(0, n); l.forEach(c => butta(st, q, c)); dillo(st, l.length ? `${lui(st, q)} butta *${quanti(l.length, 'una carta', 'carte')}*` : `${lui(st, q)} non ha carte da buttare`); };
const scegliPerdi = (st, q, l, n = 1) => { if (l.length) st.coda.unshift({ f: 'perdi', chi: [q], l, n: Math.min(n, l.length) }); }, meglio = (l, f) => l.slice().sort((a, b) => f(b) - f(a))[0];
const resta = (st, q) => dillo(st, `${lui(st, q)} è l'unico adepto: dalla *setta* non esce`), entraSetta = (st, q, c) => { st.chi[q].c.push(c); sistema(st, q); st.suono = 'no'; dillo(st, `${lui(st, q)} entra nella *setta*`); };
const cambiaChi = (st, q, dove, gg, tutto) => { if (st.chi[q][dove].some(c => fisso(st, q, c))) return resta(st, q); const S = st.segreto, X = st.chi[q], i = S.sc.p.map(gen).lastIndexOf(gg), c = i < 0 ? null : S.sc.p.splice(i, 1)[0]; X.x.filter(x => tipo(x) === tutto).forEach(x => via(st, q, x)); X[dove].slice().forEach(x => via(st, q, x)); if (c) X[dove].push(c); dillo(st, `${lui(st, q)} adesso è: *${c ? nomeC(c) : gg === 'razza' ? 'umano' : 'senza mestiere'}*`); sistema(st, q); };
const EFF = {
  liv: scendi, o: (st, q, a, b) => st.coda.unshift({ f: 'eff', q, e: vale(st, q, a) ? a : b }),
  ...Object.fromEntries(DOVE.map(p => [p, (st, q) => { const c = messi(st, q).find(x => posto(x) === p); if (c && som(st, q, 'vestiti')) dillo(st, `${lui(st, q)} non si lascia togliere *${nomeC(c)}*`); else if (c) perde(st, q, c); else dillo(st, `${lui(st, q)} non ha niente da perdere`); }])),
  grandi: (st, q) => grandi(st, q).forEach(c => perde(st, q, c)), grande: (st, q) => scegliPerdi(st, q, grandi(st, q)), piccolo: (st, q) => scegliPerdi(st, q, st.tav[q].filter(c => !grande(st, c))), oggetto: (st, q, n) => scegliPerdi(st, q, st.tav[q].slice(), n),
  ...Object.fromEntries(Object.entries(ATTREZZI).map(([k, f]) => [k, (st, q) => scegliPerdi(st, q, st.tav[q].filter(f))])),
  caro: (st, q) => { const c = meglio(st.tav[q], x => valore(st, x)); if (c) perde(st, q, c); }, migliore: (st, q) => { const c = meglio(st.tav[q], x => bonusC(st, q, x)); if (c) perde(st, q, c); },
  classe: (st, q) => { const x = st.chi[q].x.find(c => tipo(c) === 'tuttofare'); const l = st.chi[q].c.filter(c => !fisso(st, q, c)); if (x) perde(st, q, x); else if (l.length || !st.chi[q].c.length) scegliPerdi(st, q, l); else resta(st, q); },
  setta: (st, q) => { if (classi(st, q).includes('adepto')) dillo(st, `${lui(st, q)} è già nella *setta*`); else if (st.setta.length) entraSetta(st, q, st.setta.pop()); else dillo(st, `Nella setta non c'è posto: ${lui(st, q)} *si salva*`); }, razza: (st, q) => { const x = st.chi[q].x.find(c => tipo(c) === 'mutaforma'); if (x) perde(st, q, x); else scegliPerdi(st, q, st.chi[q].r.slice()); },
  potere: (st, q) => scegliPerdi(st, q, st.chi[q].p.slice()), potereg: (st, q) => { const c = meglio(st.chi[q].p, x => POT[tipo(x)][1]); if (c) perde(st, q, c); else dillo(st, `${lui(st, q)} non ha *poteri* da perdere`); },
  lati: (st, q) => accanto(st, q).forEach(p => { const m = st.segreto.mani[q]; if (!m.length) return; const c = T.pick(m); leva(m, c); st.segreto.mani[p].push(c); dillo(st, `${lui(st, p)} prende una carta ${alui(st, q)}`); }),
  dadocarte: (st, q) => { const d = dado(); dillo(st, `Il dado fa *${d}*`); togli(st, q, d); }, carte: togli, manocarte: (st, q) => togli(st, q, 99), scelta: (st, q, ...l) => st.coda.unshift({ f: 'scelta', chi: [q], l }),
  spolpa: (st, q) => { const m = st.segreto.mani[q]; altri(st, q).forEach(p => { if (m.length) { const c = T.pick(m); leva(m, c); st.segreto.mani[p].push(c); } }); dillo(st, `Tutti prendono una carta ${alui(st, q)}`); if (m.length) togli(st, q, 99); },
  ultimo: (st, q) => scendi(st, q, st.piano[q] - Math.min(...altri(st, q).map(p => st.piano[p]), st.piano[q])), dadomorte: (st, q) => { const d = dado(); dillo(st, `Il dado fa *${d}*`); if (d < 3) muori(st, q); else scendi(st, q, d); },
  alto: (st, q) => { const p = meglio(altri(st, q), x => st.piano[x]); if (p !== undefined) st.coda.unshift({ f: 'prendi', chi: [p], da: q }); }, vicini: (st, q) => st.coda.unshift(...accanto(st, q).map(p => ({ f: 'prendi', chi: [p], da: q }))),
  // oggetti per mille monete: si perdono i più cari che bastano; se non ci si arriva, tutti
  mille: (st, q) => { let n = 0; st.tav[q].slice().sort((a, b) => valore(st, b) - valore(st, a)).forEach(c => { if (n < 1000 && prezzo(c)) { n += valore(st, c); perde(st, q, c); } }); if (!n) dillo(st, `${lui(st, q)} non ha niente da dare`); },
  tutto: (st, q) => st.tav[q].slice().forEach(c => perde(st, q, c)), uno: (st, q) => scendi(st, q, 99), morte: muori,
  cambioc: (st, q) => cambiaChi(st, q, 'c', 'classe', 'tuttofare'), cambior: (st, q) => cambiaChi(st, q, 'r', 'razza', 'mutaforma')
};

// ---- le cose da fare
const PUBBLICHE = ['aiuto', 'baratto', 'perdi', 'troppi', 'prendi', 'dividi', 'scelta', 'canta', 'ultima', 'salva'], TEMPO = 10000;   // qui non si vedono carte in mano: col telefono solo non serve passarlo coperto
const LIBERE = ['prep', 'apri', 'dopo', 'fine'], LOTTA = ['lotta', 'aiuto', 'ultima'];
const chiedi = (st, t) => {
  if (!t.chi.length) return false; const u = t.f === 'ultima' && !st.cfg.tel;
  st.ora = t; st.tocca = u ? t.io ?? st.lotta.q : st.cfg.tel && t.chi.length > 1 ? undefined : t.chi[0]; const aperta = u ? t.io === undefined : PUBBLICHE.includes(t.f); if (aperta) st.ha = null;
  st.fase = !st.cfg.tel && !aperta && st.ha !== st.tocca ? 'copri' : t.f; return true;
};
const vivo = (st, t) => !st.morto[t.chi[0]] && chiedi(st, t);
const nuovoPiano = st => { const l = Object.keys(PIANI).filter(x => x !== st.pian); st.pian = T.pick(l); dillo(st, `Nuovo pianerottolo: *${PIANI[st.pian][0]}*`); };
// si entra in una stanza: quello che c'è dentro succede subito, il resto vale fino a fine turno. Torna il mostro che ci abita, se c'è
const entraIn = (st, c) => {
  const q = st.turno, S = st.segreto, o = STANZE[tipo(c)][2]; st.stanza = c; dillo(st, `${lui(st, q)} entra qui: *${nomeC(c)}*`);
  const n = (o.tesoro || 0) + (sa(st, q, 'esplora') ? 1 : 0); if (n) { pesca(st, q, 't', n); dillo(st, `${lui(st, q)} trova *${quanti(n, 'un tesoro', 'tesori')}*`); } if (!o.mostro) return null;
  const i = S.mz.p.map(gen).lastIndexOf('mostro'); return i < 0 ? null : S.mz.p.splice(i, 1)[0];
};
// le porte aperte: prima le sfortune, poi il resto, i mostri per ultimi
const apriPorte = (st, q, l) => {
  st.vista = { q, l }; st.esito = null; dillo(st, `${lui(st, q)} apre: ${T.elenco(l.map(c => `*${nomeC(c)}*`))}`); const m = l.filter(c => gen(c) === 'mostro'), s = l.filter(c => gen(c) === 'sfortuna');
  const trovati = st.segreto.nuove[q] = [], stanza = st.stanza ? null : l.find(c => gen(c) === 'stanza');
  if (stanza) { const x = entraIn(st, stanza); trovati.push(...st.segreto.nuove[q]); if (x) { m.push(x); l.push(x); } }
  l.forEach(c => { if (m.includes(c) || s.includes(c) || c === stanza) return; if (tipo(c) === 'chiamata') { nuovoPiano(st); scarta(st, c); } else st.segreto.mani[q].push(c); }); st.segreto.nuove[q] = [...trovati, ...l].filter(c => st.segreto.mani[q].includes(c));
  st.coda.unshift(...s.map(c => ({ f: 'colpo', chi: [q], c, porta: 1 })), m.length ? { f: 'scontro', q, l: m } : { f: 'dopo', chi: [q] });
};
const FA = {
  giro: st => {
    if (st.stanza) scarta(st, st.stanza); st.stanza = null;
    const q = st.turno === null ? T.rnd(st.nomi.length) : T.dopo(st, st.turno); st.turno = andato(st, q) ? T.dopo(st, q) : q; const k = st.turno; Object.assign(st, { giro: st.giro + 1, saldi: 0, offerte: 0, fatti: {}, vista: null, esito: null }); st.segreto.nuove[k] = [];
    if (st.morto[k]) { st.morto[k] = false; const a = pesca(st, k, 'p', 4), b = pesca(st, k, 't', 4); st.segreto.nuove[k] = [...a, ...b]; dillo(st, `${lui(st, k)} *ritorna* con otto carte nuove`); }
    if (st.cfg.veloce) pesca(st, k, 'p'); st.coda.unshift({ f: 'apri', chi: [k] });
  },
  prep: chiedi, apri: vivo, dopo: vivo, fine: vivo, carita: vivo, posa: (st, t) => { const m = st.segreto.mani[t.chi[0]]; st.segreto.frutto = st.segreto.frutto.filter(c => m.includes(c)); return st.segreto.frutto.length >= t.n && vivo(st, t); },
  scontro: (st, { q, l }) => { st.lotta = { q, mostri: l.map(c => ({ c, piu: [] })), noi: 0, loro: 0, lasciati: 0, patto: 0, usi: {}, chiesti: 0 }; st.suono = 'no'; if (epico(st, q, 'licantropo') && l.every(c => MOS[tipo(c)][1] < 3) && vincono(st, st.lotta)) return vinci(st); st.coda.unshift({ f: 'lotta' }); },
  lotta: (st, t) => { if (!st.lotta) return; t.chi = [st.lotta.q]; return chiedi(st, t); }, aiuto: (st, t) => st.lotta && st.lotta.aiuto === undefined && vivo(st, t),
  // sta per vincere: un attimo per mettersi in mezzo, uguale per tutti anche se nessuno può. Se qualcuno l'ha fatto si torna a lottare
  ultima: (st, t) => {
    if (!st.lotta) return; if (t.mosso) { st.coda.unshift({ f: 'lotta' }); return; } if (!t.chi.length) return vinci(st);
    if (st.cfg.tel) { t.fino = t.fino || Date.now() + TEMPO; st.fine = t.fino; st.dura = TEMPO; } return chiedi(st, t);
  },
  dividi: (st, t) => { const l = st.bottino, p = t.chi[0], S = st.segreto; const dai = (q, c) => { S.mani[q].push(c); S.nuove[q] = [...S.nuove[q].filter(x => l.includes(x)), c]; if (q === t.q) S.frutto.push(c); }; if (t.presi || !t.n || t.n >= l.length || st.morto[p]) { const suoi = t.presi || (t.n ? l : []); l.forEach(c => dai(suoi.includes(c) ? p : t.q, c)); dillo(st, `Tesori: *${l.length - suoi.length}* ${alui(st, t.q)}, *${suoi.length}* ${alui(st, p)}`); st.bottino = []; return; } return chiedi(st, t); },
  canta: (st, t) => { t.l = t.l.filter(p => vivi(st).includes(p)); return st.lotta && t.l.length > 0 && chiedi(st, t); }, baratto: chiedi,
  fuga: (st, t) => { const x = st.lotta.mostri[t.i], o = Op(x), q = t.chi[0]; if (st.morto[q]) return; if (o.calmo && st.piano[q] <= o.calmo) return dillo(st, `*${nomeC(x.c)}* non insegue ${lui(st, q)}`); if (o.sempre || so(st, 'sempre')) return dillo(st, `${lui(st, q)} *scappa*`); return chiedi(st, t); },
  // chi combatteva ha lasciato lì l'aiutante: scappa anche chi gli dava una mano?
  salva: (st, t) => !!st.lotta && st.coda.some(y => y.f === 'fuga' && y.chi[0] === t.p) && vivo(st, t),
  persa: st => { const q = st.lotta.q; st.esito = { q, a: st.lotta.aiuto, m: st.lotta.mostri.map(x => x.c), persa: 1 }; pulisci(st); poi(st, q); },
  eff: (st, { q, e }) => { if (!st.morto[q]) EFF[e[0]](st, q, ...e.slice(1)); },
  colpo: (st, t) => {
    const q = t.chi[0]; if (st.morto[q]) return scarta(st, t.c); if (t.porta && (messi(st, q).some(c => opz(c).scudo) || som(st, q, 'scudo') || sa(st, q, 'scudo'))) { scarta(st, t.c); return dillo(st, `${lui(st, q)} ha un *portafortuna*: niente sfortuna`); }
    // la doppia vita: 1-3 non succede niente, 6 e la carta se ne va
    if (con(st, q, 'segreta') && !t.sd) { t.sd = dado(); if (t.sd === 6) perde(st, q, st.chi[q].x.find(c => tipo(c) === 'segreta')); if (t.sd < 4) { scarta(st, t.c); st.suono = 'si'; return dillo(st, `*${nomeC(t.c)}*: ${lui(st, q)} ha una doppia vita, il dado fa *${t.sd}* e non succede niente`); } dillo(st, `La doppia vita non basta: il dado fa *${t.sd}*`); } st.suono = 'no'; return chiedi(st, t);
  },
  // più poteri di quanti ne regge il piano: se ne lascia uno per volta
  troppi: (st, t) => { const q = t.chi[0], X = st.chi[q]; if (!troppi(st, q) || st.morto[q] && !t.anche) return; const s = passa(st, q, true); t.l = X.p.filter(c => stile(tipo(c)) === s); t.n = 1; if (t.l.length < 2) { perde(st, q, t.l[0]); return; } return chiedi(st, t); },
  perdi: (st, t) => { const q = t.chi[0], X = st.chi[q]; t.l = t.l.filter(c => st.tav[q].includes(c) || X.c.includes(c) || X.r.includes(c) || X.p.includes(c)); if (st.morto[q] || !t.l.length) return; if (t.l.length <= t.n) return t.l.forEach(c => perde(st, q, c)); return chiedi(st, t); },
  scelta: vivo, prendi: (st, t) => { t.l = t.morto ? st.resti.slice() : st.tav[t.da].slice(); return t.l.length > 0 && vivo(st, t); },
  sgombra: st => { scarta(st, ...st.resti); st.resti = []; }
};

// ---- le carte che si giocano dalla mano. M: { m: la mano, scarti: le carte negli scarti }, uguale a quello che vede chi le ha (st.mio)
// chi può far entrare c nella lotta: uno del suo gruppo. Quelli del gruppo UNO ne chiamano uno solo
const chiama = (L, c) => L.mostri.find(x => Op({ c }).spettro && Op(x).spettro === Op({ c }).spettro && (Op(x).spettro !== UNO || !x.uno)), matto = (st, q) => st.mali[q].filter(c => FOLLIE[tipo(c)]);
const mostriIn = (M, c) => M.m.filter(x => x !== c && gen(x) === 'mostro'), candidati = (st, q) => { const L = st.lotta; return altri(st, q).flatMap(p => st.tav[p]).filter(c => gen(c) === 'cosa' && usabile(st, q, c) && (!grande(st, c) || grandi(st, q).length < portata(st, q)) && vincono({ ...st, tav: st.tav.map((l, p) => p === q ? [...l, c] : l.filter(x => x !== c)), pref: st.pref.map((l, p) => p === q ? [c, ...l] : l) }, L)); };
const allievi = (st, q) => st.tav[q].filter(c => opz(c).potenzia && !attacco(st, c).length), adatti = (st, q, c) => st.tav[q].filter(x => (GIUNTE[tipo(c)][3] || {}).cavallo ? posto(x) === 'cavallo' : gen(x) === 'cosa' && !['cavallo', 'aiuto'].includes(posto(x)));   // a chi si attacca una carta che rinforza
const fuori = (st, q) => altri(st, q).filter(p => !classi(st, p).includes('adepto'));
// cosa bisogna scegliere ancora per giocare c, dopo le scelte a (null: niente)
const passi = (st, q, c, M, a) => {
  const L = st.lotta, id = tipo(c), k = gen(c), di = (che, l) => a.length ? null : { che, l }, mm = L ? L.mostri.map((_, i) => i) : [];
  if (k === 'sfortuna') return di('q', altri(st, q)); if (k === 'piu') return L ? di('m', mm) : di('cosa', allievi(st, q)); if (k === 'giunta') return di('cosa', adatti(st, q, c)); if (id === 'errante' || id === 'ombra') return di('mano', mostriIn(M, c)); if (id === 'prestito') return di('cosa', candidati(st, q)); if (id === 'imbroglio') return di('cosa', st.tav[q].filter(x => !st.trucchi[x])); if (id === 'invito') return di('q', fuori(st, q));
  if (k === 'potere') { const s = stile(id), l = st.chi[q].p.filter(x => !a.includes(x) && stile(tipo(x)) === s); return gradi(l, s) + POT[id][1] <= spazio(st, q, s) ? null : { che: 'pot', l }; }   // per far posto se ne lasciano altri
  if (k === 'usa') { const f = USA[id][1]; return typeof f === 'number' ? di('lato', ['noi', 'loro']) : f === 'via' || f === 'lampada' ? di('m', mm) : f === 'scambio' ? di('q', altri(st, q).filter(p => !parte(L).includes(p))) : f === 'scarti' ? di('scarti', M.scarti || []) : f === 'desiderio' && st.ora.f !== 'colpo' ? di('cosa', matto(st, q)) : null; }
  return id === 'targhette' ? di('q', altri(st, q).filter(p => st.piano[p] > 1)) : null;
};
const TUO = 'Si mette nel <b>tuo turno</b>, fuori dalla lotta', INLOTTA = 'Si gioca <b>durante una lotta</b>', ATTICO = 'L\'ultimo piano si conquista solo <b>battendo un mostro</b>';
// perché una carta adesso non si gioca ('' si può)
const no = (st, q, c, M) => {
  const t = st.ora; if (!t || st.morto[q]) return 'Aspetta il tuo turno'; const id = tipo(c), k = gen(c), L = st.lotta, X = st.chi[q], tocca = t.chi.includes(q), mia = tocca && LIBERE.includes(t.f), lotta = L && LOTTA.includes(t.f), sempre = lotta || ['apri', 'dopo', 'fine'].includes(t.f), io = lotta && L.q === q;
  if (k === 'razza' || k === 'classe') return !mia && !io ? TUO : ha(st, q, id) ? 'Lo sei già' : k === 'classe' && !con(st, q, 'doppio') && classi(st, q).includes('adepto') ? 'Dalla setta <b>non si esce</b>' : '';
  if (k === 'potere') { const [, n, o] = POT[id]; return !mia && !io ? TUO : X.p.some(x => tipo(x) === id) ? 'Ce l\'hai già' : o.solo && !specie(st, q, o.solo) ? `È solo per <b>${gente(o.solo)}</b>` : n > spazio(st, q, stile(id)) ? `È di grado ${n}: ti serve il <b>piano ${n}</b>` : ''; }
  if (k === 'extra') return !mia ? TUO : con(st, q, id) ? 'Ce l\'hai già' : ['doppio', 'esperto'].includes(id) && !(id === 'doppio' ? X.c : classi(st, q)).length ? 'Ti serve prima un <b>mestiere</b>' : ['mezzo', 'antico'].includes(id) && !(id === 'mezzo' ? X.r : razze(st, q)).length ? 'Ti serve prima una <b>razza</b>' : id === 'turbo' && !messi(st, q).some(x => posto(x) === 'cavallo') ? 'Ti serve una <b>cavalcatura</b>' : '';
  if (k === 'cosa' && posto(c) === 'aiuto') return mia || sempre ? '' : 'Aspetta un attimo'; if (k === 'giunta') return !mia ? TUO : adatti(st, q, c).length ? '' : (GIUNTE[id][3] || {}).cavallo ? 'Ti serve una <b>cavalcatura</b>' : 'Ti serve un <b>oggetto</b> in tavola';
  if (k === 'stanza') return st.stanza ? 'In questo turno una stanza <b>c\'è già</b>' : t.f === 'lotta' || t.f === 'dopo' && !t.solo ? '' : 'Si gioca appena qualcuno ha <b>aperto una porta</b>';
  if (k === 'cosa') return !mia ? TUO : grande(st, c) && grandi(st, q).length >= portata(st, q) ? 'Porti già un <b>oggetto grande</b>' : '';
  if (k === 'mostro') return lotta && chiama(L, c) || mia && t.f === 'dopo' && !t.solo ? '' : mia && t.f === 'apri' ? 'Prima apri la porta: poi lo puoi <b>sfidare tu</b>' : lotta ? 'Per farlo entrare serve una <b>Visita a sorpresa</b>' : 'Lo puoi <b>sfidare</b> nel tuo turno, se dietro la porta non c\'è un mostro';
  if (k === 'sfortuna' || k === 'livello' || k === 'altro' || id === 'spiriti') return !sempre ? 'Aspetta un attimo' : k === 'sfortuna' ? '' : id === 'spiriti' ? vivi(st).some(p => sa(st, p, 'notte') && st.piano[p] < tetto(st)) ? '' : SA.notte.length > 1 ? 'Adesso non serve a <b>nessuno</b>' : `Adesso non c'è nessun <b>${NOMI[SA.notte[0]][0]}</b>` : id === 'cassaforte' ? '' : st.piano[q] >= tetto(st) ? ATTICO : id === 'targhette' && !altri(st, q).some(p => st.piano[p] > 1) ? 'Sono tutti al <b>primo piano</b>' : '';
  if (id === 'invito') return !sempre ? 'Aspetta un attimo' : !M.m.some(x => tipo(x) === 'adepto') ? 'Ti serve un <b>Adepto</b> in mano' : fuori(st, q).length ? '' : 'Sono già <b>tutti</b> nella setta';
  if (k === 'piu' && mia && PIU[id][1] > 0 && allievi(st, q).length) return ''; if (k === 'piu' || id === 'uscito') return lotta ? '' : INLOTTA; if (id === 'errante' || id === 'ombra') return !lotta ? INLOTTA : mostriIn(M, c).length ? '' : 'Ti serve un <b>mostro</b> in mano'; if (id === 'prestito') return !io ? 'Si gioca in una <b>tua lotta</b>' : vincono(st, L) ? 'Stai già vincendo' : candidati(st, q).length ? '' : 'Nessun oggetto degli altri <b>ti basta</b>';
  if (id === 'imbroglio') return !mia ? TUO : st.tav[q].some(x => !st.trucchi[x]) ? '' : 'Non hai oggetti in tavola'; if (id === 'chiamata') return mia && t.f !== 'prep' ? '' : TUO;
  const f = USA[id][1]; if (typeof f === 'number' || f === 'amici' || f === 'via') return lotta ? '' : INLOTTA; if (f === 'sana') return !sempre ? 'Aspetta un attimo' : matto(st, q).length ? '' : 'Non hai nessuna <b>follia</b>'; if (f === 'desiderio') return t.f === 'colpo' && tocca || sempre && matto(st, q).length ? '' : 'Si gioca quando ti capita una <b>sfortuna</b>'; if (f === 'scappa') return t.f === 'fuga' && tocca && !scampato(t) ? '' : 'Si gioca <b>mentre scappi</b>'; if (f === 'dado') return t.f === 'fuga' && tocca && t.d && !scampato(t) ? '' : 'Si gioca <b>mentre scappi</b>, dopo il dado';
  if (f === 'scarti') return !mia || t.f === 'prep' ? TUO : st.scarti ? '' : 'Non c\'è niente negli scarti'; if (!io) return 'Si gioca in una <b>tua lotta</b>'; return f === 'sosia' ? L.aiuto !== undefined ? 'Vale solo se sei <b>senza aiuto</b>' : L.sosia ? 'Il tuo sosia c\'è già' : '' : f === 'scambio' && !altri(st, q).some(p => !parte(L).includes(p)) ? 'Non c\'è nessun altro' : '';
};
const entra = (st, c, da) => { st.lotta.mostri.push({ c, piu: [], ...da && Op(da).spettro === UNO ? { uno: da.uno = 1 } : {} }); st.suono = 'no'; dillo(st, `Arriva anche *${nomeC(c)}*!`); };
const gioca = (st, q, c, a) => {
  const S = st.segreto, L = st.lotta, id = tipo(c), k = gen(c), X = st.chi[q], n = lui(st, q), [x] = a; leva(S.mani[q], c); st.suono = 'tic';
  if (k === 'razza' || k === 'classe') { X[k === 'razza' ? 'r' : 'c'].push(c); sistema(st, q); dillo(st, `${n} adesso è: *${nomeC(c)}*`); return true; } if (k === 'extra') { X.x.push(c); sistema(st, q); dillo(st, `${n} mette *${nomeC(c)}*`); return true; }
  if (k === 'potere') { a.forEach(y => { via(st, q, y); dillo(st, `${n} lascia *${nomeC(y)}*`); }); X.p.push(c); sistema(st, q); st.suono = 'si'; dillo(st, `${n} ha ${stile(id) && !STI ? 'uno stile' : 'un potere'} nuovo: *${nomeC(c)}*`); return true; }
  if (k === 'cosa') { st.tav[q].push(c); sistema(st, q); dillo(st, `${n} mette *${nomeC(c)}*`); return true; }
  if (k === 'mostro') { if (LOTTA.includes(st.ora.f)) { entra(st, c, chiama(L, c)); return true; } st.vista = null; dillo(st, `${n} va a cercare guai: *${nomeC(c)}*`); st.coda.unshift({ f: 'scontro', q, l: [c] }); return 'fatto'; }
  if (k === 'sfortuna') { dillo(st, `${n} manda *${nomeC(c)}* ${alui(st, x)}`); st.coda.unshift({ f: 'colpo', chi: [x], c, da: q }); return true; }
  if (k === 'giunta' || k === 'piu' && !L) { ((st.giunte ||= {})[x] ||= []).push(c); st.suono = 'si'; dillo(st, `${n} mette *${nomeC(c)}* su *${nomeC(x)}*`); return true; }
  if (k === 'stanza') { const m = entraIn(st, c); if (!m) return true; if (L) { entra(st, m); return true; } st.vista = null; dillo(st, `Dentro c'è *${nomeC(m)}*!`); st.coda.unshift({ f: 'scontro', q: st.turno, l: [m] }); return 'fatto'; }
  if (k === 'piu') { const m = L.mostri[x]; if (id === 'gemello') { L.mostri.push({ c: m.c, piu: [], cop: [...m.piu, ...m.cop || []], g: c }); st.suono = 'no'; dillo(st, `*${nomeC(m.c)}* ha un *gemello*!`); } else { m.piu.push(c); dillo(st, `${nomeC(m.c)}: *${nomeC(c)}*`); } return true; }
  if (id === 'imbroglio') { st.trucchi[x] = c; sistema(st, q); dillo(st, `${n} *imbroglia* con ${nomeC(x)}`); return true; }
  scarta(st, c); if (k !== 'livello') dillo(st, `${n} gioca *${nomeC(c)}*`);
  if (k === 'livello') { sali(st, q, 1); st.suono = 'si'; dillo(st, `*${nomeC(c)}*: ${n} sale al piano *${st.piano[q]}*`); return true; }
  if (id === 'invito') { const ad = S.mani[q].find(y => tipo(y) === 'adepto'); leva(S.mani[q], ad); entraSetta(st, x, ad); return true; }
  if (id === 'cassaforte') { pesca(st, q, 't', 3); return true; } if (id === 'targhette') { scendi(st, x, 1); sali(st, q, 1); dillo(st, `${n} sale al piano *${st.piano[q]}*`); return true; }
  if (id === 'errante') { leva(S.mani[q], x); entra(st, x); return true; } if (id === 'ombra') { leva(S.mani[q], x); const m = meglio(L.mostri, y => forzaM(st, L, y)); L.mostri.splice(L.mostri.indexOf(m), 1); scarta(st, m.g || m.c, ...m.piu); entra(st, x); return true; }
  if (id === 'uscito') { pulisci(st); poi(st, L.q); st.esito = { q: L.q, m: [], n: 2 }; pesca(st, L.q, 't', 2); return true; } if (id === 'spiriti') { vivi(st).filter(p => sa(st, p, 'notte')).forEach(p => { if (sali(st, p, 1)) dillo(st, `${lui(st, p)} sale al piano *${st.piano[p]}*`); }); return true; } if (id === 'chiamata') { nuovoPiano(st); return true; }
  if (id === 'prestito') { const p = st.tav.findIndex(l => l.includes(x)); via(st, p, x, 'tav'); sistema(st, p); st.tav[q].push(x); st.pref[q].unshift(x); sistema(st, q); dillo(st, `${n} prende *${nomeC(x)}* ${alui(st, p)}`); return true; }
  const f = USA[id][1]; if (typeof f === 'number') { L[x] += f; dillo(st, `*+${f}* ${x === 'noi' ? alui(st, L.q) : L.mostri.length > 1 ? 'ai mostri' : 'al mostro'}`); return true; }
  if (f === 'sana' || f === 'desiderio') { (f === 'sana' ? matto(st, q) : [x]).forEach(y => { leva(st.mali[q], y); scarta(st, y); dillo(st, `A ${n} passa: *${nomeC(y)}*`); }); sistema(st, q); st.suono = 'si'; return true; }
  if (f === 'sosia') { L.sosia = 1; return true; } if (f === 'amici') { pulisci(st); st.coda.unshift({ f: 'dopo', chi: [st.turno], solo: 1 }); return true; } if (f === 'via') { svanisce(st, x, tesoriM(st, L.mostri[x])); return true; } if (f === 'lampada') { svanisce(st, x, L.mostri.length < 2 ? tesoriM(st, L.mostri[x]) : 0); return true; }
  if (f === 'scambio') { L.q = x; delete L.aiuto; delete L.sosia; L.patto = L.chiesti = 0; dillo(st, `Il mostro adesso è di *${lui(st, x)}*`); return true; }
  leva(S.sc.p, x) || leva(S.sc.t, x); S.mani[q].push(x); S.nuove[q] = [x]; dillo(st, `${n} riprende *${nomeC(x)}* dagli scarti`); return true;
};

// ---- i poteri: ok se adesso si può, passi cosa scegliere, fa cosa succede. Le carte da buttare si scelgono dalla mano
const inLotta = (st, q) => { const L = st.lotta; return L && LOTTA.includes(st.ora.f) && parte(L).includes(q) ? L : null; }, mio = (st, q) => st.ora.chi.includes(q) && ['apri', 'dopo', 'fine'].includes(st.ora.f), usi = (st, q, k) => (st.lotta.usi[k + q] || 0), segna = (st, q, k) => { st.lotta.usi[k + q] = usi(st, q, k) + 1; }, serie = (...l) => (st, q, M, a) => a.length < l.length ? l[a.length](st, q, M, a) : null;
const daMano = (st, q, M, a) => ({ che: 'mano', l: M.m.filter(c => !a.includes(c)) }), suiMostri = f => (st, q) => ({ che: 'm', l: st.lotta.mostri.map((x, i) => i).filter(i => f(st, q, st.lotta.mostri[i])) }), mostrini = M => M.m.filter(c => gen(c) === 'mostro' && MOS[tipo(c)][1] <= 6);
const pacifici = (st, q, x) => !!Op(x).pace && ha(st, q, Op(x).pace[0]), rubabili = (st, q) => altri(st, q).filter(p => !ha(st, p, 'gnomo')).flatMap(p => st.tav[p]).filter(c => gen(c) === 'cosa' && !opz(c).grande && !['cavallo', 'aiuto'].includes(posto(c)));
const rotti = M => (M.scarti || []).filter(c => gen(c) === 'cosa' && posto(c) !== 'aiuto');
const facce = (st, q, M) => M.m.filter(c => gen(c) === 'mostro' && MOS[tipo(c)][1] > st.piano[q]);
const POTERI = {
  cacciatore: { n: '+1', t: 'Butta una carta: <b>+1</b>', ok: (st, q, M) => inLotta(st, q) && sa(st, q, 'spinta') && M.m.length > 0 && usi(st, q, 'c') < 3, passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); segna(st, q, 'c'); st.lotta.noi++; dillo(st, `${lui(st, q)} ci mette più forza: *+1*`); } },
  medium: { n: '+3 spettri', t: 'Butta una carta: <b>+3</b> contro gli spettri', ok: (st, q, M) => inLotta(st, q) && ha(st, q, 'medium') && M.m.length > 0 && usi(st, q, 'm') < 3 && st.lotta.mostri.some(x => Op(x).spettro === 1), passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); segna(st, q, 'm'); st.lotta.noi += 3; dillo(st, `${lui(st, q)} parla agli spettri: *+3*`); } },
  strega: { n: 'Incanta', t: 'Butta <b>tutta la mano</b> e manda via un mostro: prendi i suoi tesori, ma non sali', ok: (st, q, M) => inLotta(st, q) && st.lotta.q === q && sa(st, q, 'incanta') && M.m.length > 2, passi: serie(suiMostri(() => true)), fa: (st, q, [i]) => { const L = st.lotta; dillo(st, `${lui(st, q)} incanta *${nomeC(L.mostri[i].c)}*`); st.segreto.mani[q].slice().forEach(c => butta(st, q, c)); svanisce(st, i, tesoriM(st, L.mostri[i])); } },
  domatore: { n: 'Doma', t: 'Butta la mano e il mostro diventa la tua <b>cavalcatura</b>', ok: (st, q, M) => inLotta(st, q) && st.lotta.q === q && ha(st, q, 'domatore') && M.m.length > (epico(st, q, 'domatore') ? 0 : 2) && st.lotta.mostri.some(x => !x.g), passi: (st, q, M, a) => a.length ? epico(st, q, 'domatore') && a.length < 2 ? daMano(st, q, M, a) : null : suiMostri((s, p, x) => !x.g)(st, q), fa: (st, q, [i, c]) => { const L = st.lotta, [x] = L.mostri.splice(i, 1); (c ? [c] : st.segreto.mani[q].slice()).forEach(y => butta(st, q, y)); const gem = L.mostri.find(y => y.g && y.c === x.c); scarta(st, ...x.piu, ...gem ? [gem.g] : []); if (gem) delete gem.g; if (!gem) { st.tav[q].push(x.c); } dillo(st, `${lui(st, q)} doma *${nomeC(x.c)}*`); senza(st); } },
  coltello: { n: '−2 a chi lotta', t: 'Butta una carta: <b>−2</b> a uno che sta lottando', ok: (st, q, M) => st.lotta && LOTTA.includes(st.ora.f) && sa(st, q, 'sgambetto') && M.m.length > 0 && parte(st.lotta).some(p => p !== q && !usi(st, q, `l${p}-`)), passi: serie((st, q) => ({ che: 'q', l: parte(st.lotta).filter(p => p !== q && !usi(st, q, `l${p}-`)) }), daMano), fa: (st, q, [p, c]) => { butta(st, q, c); segna(st, q, `l${p}-`); st.lotta.noi -= 2; dillo(st, `${lui(st, q)} fa lo sgambetto ${alui(st, p)}: *−2*`); } },
  musicista: { n: 'Suona', t: 'Butta una carta e tira il dado: chi sta a quel piano o più in basso <b>ti aiuta gratis</b>', ok: (st, q, M) => inLotta(st, q) && st.lotta.q === q && st.lotta.aiuto === undefined && ha(st, q, 'musicista') && M.m.length > 0 && !solitaria(st, st.lotta), passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); const d = dado(), l = altri(st, q).filter(p => st.piano[p] <= d); dillo(st, `${lui(st, q)} suona, e il dado fa *${d}*: ${l.length ? 'qualcuno arriva' : 'non viene nessuno'}`); if (l.length) st.coda.unshift({ f: 'canta', chi: [q], l }); } },
  gnomo: { n: 'Manda un mostro', t: 'Un mostro piccolo della tua mano <b>combatte per te</b>', ok: (st, q, M) => inLotta(st, q) && ha(st, q, 'gnomo') && !usi(st, q, 'g') && mostrini(M).length > 0, passi: serie((st, q, M) => ({ che: 'mano', l: mostrini(M) })), fa: (st, q, [c]) => { const n = MOS[tipo(c)][1]; butta(st, q, c); segna(st, q, 'g'); st.lotta.noi += n; dillo(st, `*${nomeC(c)}* combatte per ${lui(st, q)}: *+${n}*`); } },
  pace: { n: 'Parlaci tu', t: 'Tu questo mostro lo sai prendere: <b>se ne va</b>', ok: (st, q) => inLotta(st, q) && st.lotta.mostri.some(x => pacifici(st, q, x)), passi: serie(suiMostri(pacifici)), fa: (st, q, [i]) => { const x = st.lotta.mostri[i]; dillo(st, `${lui(st, q)} manda via *${nomeC(x.c)}*`); svanisce(st, i, Op(x).pace[1] ? tesoriM(st, x) : 0); } },
  morso: { n: 'Morso: −2', t: 'Butta una carta: <b>−2</b> a chi vuoi, in una lotta degli altri', ok: (st, q, M) => st.lotta && LOTTA.includes(st.ora.f) && !parte(st.lotta).includes(q) && epico(st, q, 'vampiro') && M.m.length > 0 && (st.fatti['v' + q] || 0) < 2, passi: serie(() => ({ che: 'lato', l: ['noi', 'loro'] }), daMano), fa: (st, q, [x, c]) => { butta(st, q, c); st.fatti['v' + q] = (st.fatti['v' + q] || 0) + 1; st.lotta[x] -= 2; dillo(st, `${lui(st, q)} morde: *−2* ${x === 'noi' ? alui(st, st.lotta.q) : 'al mostro'}`); } },
  riapri: { n: 'Riapri l\'ultima', t: 'Butta una carta e apri l\'<b>ultima porta scartata</b>', ok: (st, q, M) => mio(st, q) && st.ora.f === 'apri' && ha(st, q, 'medium') && M.m.length > 0 && !!st.scarto, passi: serie(daMano), fa: (st, q, [c]) => { const x = st.segreto.sc.p.pop(); butta(st, q, c); apriPorte(st, q, [x]); return 'fatto'; } },
  ruba: { n: 'Ruba', t: 'Butta una carta e tira il dado: con <b>4 o più</b> rubi un oggetto piccolo, se no scendi di un piano', ok: (st, q, M) => mio(st, q) && sa(st, q, 'ruba') && M.m.length > 0 && rubabili(st, q).length > 0, passi: serie((st, q) => ({ che: 'cosa', l: rubabili(st, q) }), daMano), fa: (st, q, [x, c]) => { butta(st, q, c); const p = st.tav.findIndex(l => l.includes(x)), d = dado(); dillo(st, `${lui(st, q)} prova a rubare *${nomeC(x)}* ${alui(st, p)}: il dado fa *${d}*`); if (d < 4) { st.suono = 'no'; return scendi(st, q, 1); } st.suono = 'si'; via(st, p, x, 'tav'); sistema(st, p); st.tav[q].push(x); sistema(st, q); } },
  tesoro: { n: '2 carte per un tesoro', t: 'Butta <b>due carte</b> e pesca un tesoro', ok: (st, q, M) => mio(st, q) && epico(st, q, 'medium') && M.m.length > 1 && !st.fatti['m' + q], passi: serie(daMano, daMano), fa: (st, q, l) => { l.forEach(c => butta(st, q, c)); st.fatti['m' + q] = 1; pesca(st, q, 't'); dillo(st, `${lui(st, q)} cambia due carte con *un tesoro*`); } },
  aggiusta: { n: 'Aggiusta', t: 'Butta <b>due carte</b> e riprendi un oggetto dagli scarti', ok: (st, q, M) => mio(st, q) && sa(st, q, 'aggiusta') && M.m.length > 1 && !st.fatti['a' + q] && rotti(M).length > 0, passi: serie((st, q, M) => ({ che: 'scarti', l: rotti(M) }), daMano, daMano), fa: (st, q, [x, ...l]) => { const S = st.segreto; l.forEach(c => butta(st, q, c)); st.fatti['a' + q] = 1; leva(S.sc.t, x) || leva(S.sc.p, x); S.mani[q].push(x); S.nuove[q] = [x]; dillo(st, `${lui(st, q)} aggiusta *${nomeC(x)}*`); } },
  borseggio: { n: 'Prendi una carta', t: 'Butta una carta e <b>prendine una</b> dalla mano di un altro', ok: (st, q, M) => mio(st, q) && epico(st, q, 'ladro') && M.m.length > 0 && !st.fatti['l' + q] && altri(st, q).some(p => st.quante[p] && !ha(st, p, 'gnomo')), passi: serie((st, q) => ({ che: 'q', l: altri(st, q).filter(p => st.quante[p] && !ha(st, p, 'gnomo')) }), daMano), fa: (st, q, [p, c]) => { butta(st, q, c); st.fatti['l' + q] = 1; const S = st.segreto, x = T.pick(S.mani[p]); leva(S.mani[p], x); S.mani[q].push(x); S.nuove[q] = [x]; dillo(st, `${lui(st, q)} prende una carta ${alui(st, p)}`); } },
  canto: { n: 'Canta', t: 'Butta una carta e tira il dado: è <b>forza tua</b>, ma con 1 o 2 va al mostro', ok: (st, q, M) => inLotta(st, q) && ha(st, q, 'adepto') && M.m.length > 0 && !usi(st, q, 'n'), passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); segna(st, q, 'n'); const d = dado(); st.lotta[d < 3 ? 'loro' : 'noi'] += d; st.suono = d < 3 ? 'no' : 'si'; dillo(st, `${lui(st, q)} *canta*, e il dado fa *${d}*: ${d < 3 ? 'è forza del mostro' : `*+${d}*`}`); } },
  // --- i poteri coi gradi
  sbircia: { n: 'Sbircia', t: 'Guarda cosa c\'è <b>dietro la porta</b>', ok: (st, q) => mio(st, q) && st.ora.f === 'apri' && sa(st, q, 'sbircia') && !st.fatti.sb, passi: () => null, fa: (st, q) => { const S = st.segreto; if (!S.mz.p.length) { S.mz.p = T.shuffle(S.sc.p); S.sc.p = []; } st.fatti.sb = S.mz.p.length ? 1 : 2; dillo(st, `${lui(st, q)} *sbircia* dietro la porta`); } },
  cambia: { n: 'Cambia porta', t: 'Butta una carta: quella che hai visto va via, e ne apri <b>una nuova</b>', ok: (st, q, M) => mio(st, q) && st.ora.f === 'apri' && st.fatti.sb === 1 && M.m.length > 0, passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); scarta(st, st.segreto.mz.p.pop()); st.fatti.sb = 2; dillo(st, `${lui(st, q)} *cambia porta*`); } },
  urlo: { n: 'Urla: +5', t: 'Butta una carta: <b>+5</b>', ok: (st, q, M) => inLotta(st, q) && poteri(st, q).some(id => /^urlo(_|$)/.test(id)) && M.m.length > 0 && !usi(st, q, 'u'), passi: serie(daMano), fa: (st, q, [c]) => { butta(st, q, c); segna(st, q, 'u'); st.lotta.noi += 5; dillo(st, `${lui(st, q)} caccia un *urlo*: *+5*`); } },
  ululato: { n: 'Ulula', t: 'Butta una carta: uno che sta <b>più in basso</b> di te ti aiuta gratis', ok: (st, q, M) => inLotta(st, q) && st.lotta.q === q && st.lotta.aiuto === undefined && ha(st, q, 'ululato') && M.m.length > 0 && !solitaria(st, st.lotta) && altri(st, q).some(p => st.piano[p] < st.piano[q]), passi: serie((st, q) => ({ che: 'q', l: altri(st, q).filter(p => st.piano[p] < st.piano[q]) }), daMano), fa: (st, q, [p, c]) => { const L = st.lotta; butta(st, q, c); L.aiuto = p; L.patto = 0; delete L.sosia; st.suono = 'si'; dillo(st, `${lui(st, q)} *ulula*, e ${lui(st, p)} deve aiutare`); } },
  succhia: { n: 'Un sorso e via', t: 'Butta due carte: uno <b>scende</b> di un piano e tu <b>sali</b>', ok: (st, q, M) => mio(st, q) && ha(st, q, 'succhia') && M.m.length > 1 && !st.fatti.su && st.piano[q] < tetto(st) && altri(st, q).some(p => st.piano[p] > 1), passi: serie((st, q) => ({ che: 'q', l: altri(st, q).filter(p => st.piano[p] > 1) }), daMano, daMano), fa: (st, q, [p, ...l]) => { l.forEach(c => butta(st, q, c)); st.fatti.su = 1; st.suono = 'si'; dillo(st, `${lui(st, q)} *morde* ${lui(st, p)}`); scendi(st, p, 1); sali(st, q, 1); dillo(st, `${lui(st, q)} sale al piano *${st.piano[q]}*`); } },
  ipnosi: { n: 'Ipnotizza', t: 'Butta due carte e un mostro <b>se ne va</b>: niente tesori, e non si sale', ok: (st, q, M) => inLotta(st, q) && ha(st, q, 'ipnosi') && M.m.length > 1, passi: serie(suiMostri(() => true), daMano, daMano), fa: (st, q, [i, ...l]) => { l.forEach(c => butta(st, q, c)); dillo(st, `${lui(st, q)} ipnotizza *${nomeC(st.lotta.mostri[i].c)}*`); svanisce(st, i, 0); } },
  faccia: { n: 'Cambia faccia', t: 'Butta un mostro dalla mano: in questa lotta il tuo piano vale la <b>sua forza</b>', ok: (st, q, M) => inLotta(st, q) && ha(st, q, 'faccia') && !usi(st, q, 'f') && facce(st, q, M).length > 0, passi: serie((st, q, M) => ({ che: 'mano', l: facce(st, q, M) })), fa: (st, q, [c]) => { const n = MOS[tipo(c)][1] - st.piano[q]; butta(st, q, c); segna(st, q, 'f'); st.lotta.noi += n; dillo(st, `${lui(st, q)} prende la faccia di *${nomeC(c)}*: *+${n}*`); } },
  raggi: { n: 'Raggi: +3', t: 'Butta una carta: <b>+3</b> a chi vuoi, anche nelle lotte degli altri', ok: (st, q, M) => st.lotta && LOTTA.includes(st.ora.f) && ha(st, q, 'raggi') && M.m.length > 0 && !st.fatti['r' + q], passi: serie(() => ({ che: 'lato', l: ['noi', 'loro'] }), daMano), fa: (st, q, [x, c]) => { butta(st, q, c); st.fatti['r' + q] = 1; st.lotta[x] += 3; dillo(st, `${lui(st, q)} spara *raggi dagli occhi*: *+3* ${x === 'noi' ? alui(st, st.lotta.q) : 'al mostro'}`); } },
  sdoppio: { n: 'Fatti in due', t: 'Butta due carte: la tua forza vale <b>doppia</b>, se sei senza aiuto', ok: (st, q, M) => inLotta(st, q) && st.lotta.q === q && ha(st, q, 'sdoppio') && M.m.length > 1 && st.lotta.aiuto === undefined && !st.lotta.sosia, passi: serie(daMano, daMano), fa: (st, q, l) => { l.forEach(c => butta(st, q, c)); st.lotta.sosia = 1; dillo(st, `${lui(st, q)} *si fa in due*`); } }
};
// le scelte vanno bene una per una?
const giuste = (f, a) => { for (let i = 0; i <= a.length; i++) { const p = f(a.slice(0, i)); if (!p) return i === a.length; if (i === a.length || !p.l.includes(a[i])) return false; } return false; }, M0 = (st, q) => ({ m: st.segreto.mani[q], scarti: [...st.segreto.sc.p, ...st.segreto.sc.t] });

// ---- vendere e scambiare
const saldi = (st, q) => ha(st, q, 'folletto') || sa(st, q, 'saldi') ? Math.max(0, (epico(st, q, 'folletto') ? 2 : 1) - st.saldi) : 0, soglia = st => pian(st, 'mercatino') ? 800 : 1000, vendibili = (st, q, M) => [...st.tav[q], ...M.m].filter(c => prezzo(c) > 0);
const incasso = (st, q, l) => l.map(c => valore(st, c)).sort((a, b) => b - a).reduce((n, p, i) => n + p * (i < saldi(st, q) ? 2 : 1), 0), piani = (st, q, l) => Math.min(tetto(st) - st.piano[q], Math.floor(incasso(st, q, l) / soglia(st)));
const scambiabili = (st, p) => st.tav[p].filter(c => gen(c) === 'cosa' && !(GIOCO.fissi && posto(c) === 'aiuto' && !prezzo(c))), scambioOk = (st, q, p, a, b) => { const dopo = (k, via, viene) => { const s = { ...st, tav: st.tav.map((l, i) => i === k ? [...l.filter(c => c !== via), ...viene ? [viene] : []] : l) }; return grandi(s, k).length <= Math.max(portata(s, k), grandi(st, k).length); }; return dopo(q, a, b) && dopo(p, b, a); };
const agisci = (st, t, q, x) => {
  if (!Array.isArray(x)) return; const M = M0(st, q), [che, id, ...a] = x;
  if (che === 'g') return M.m.includes(id) && !no(st, q, id, M) && giuste(b => passi(st, q, id, M, b), a) ? gioca(st, q, id, a) : undefined;
  if (che === 'a') { const p = Object.hasOwn(POTERI, id) && POTERI[id]; return p && !st.morto[q] && p.ok(st, q, M) && giuste(b => p.passi(st, q, M, b), a) ? p.fa(st, q, a) || true : undefined; }
  if (!t.chi.includes(q) || !LIBERE.includes(t.f)) return;
  if (che === 'metti') { if (!st.tav[q].includes(id) || !usabile(st, q, id) || messi(st, q).includes(id)) return; st.pref[q] = [id, ...st.pref[q].filter(c => c !== id)]; sistema(st, q); return true; } if (t.f === 'prep') return;
  if (che === 'vendi') { const v = vendibili(st, q, M); if (!Array.isArray(id) || !id.length || new Set(id).size !== id.length || id.some(c => !v.includes(c)) || piani(st, q, id) < 1) return; const n = piani(st, q, id); st.saldi += Math.min(saldi(st, q), id.length); id.forEach(c => st.tav[q].includes(c) ? via(st, q, c) : butta(st, q, c)); sistema(st, q); sali(st, q, n); st.suono = 'si'; dillo(st, `${lui(st, q)} vende *${quanti(id.length, 'un oggetto', 'oggetti')}* e sale al piano *${st.piano[q]}*`); return true; }
  if (che === 'baratto') { const [mia = null, sua = null] = a; if (st.offerte > 5 || !altri(st, q).includes(id) || !mia && !sua || mia && !scambiabili(st, q).includes(mia) || sua && !scambiabili(st, id).includes(sua) || !scambioOk(st, q, id, mia, sua)) return; st.offerte++; st.coda.unshift({ f: 'baratto', chi: [id], da: q, mia, sua }); return true; }
};
// n carte diverse prese da l
const scelte = (x, l, n) => Array.isArray(x) && x[0] === 'c' && Array.isArray(x[1]) && x[1].length === n && new Set(x[1]).size === n && x[1].every(c => l.includes(c)) ? x[1] : null;
const frena = (st, q) => FLOTTA ? st.tav[q].filter(c => posto(c) === 'cavallo' && fugaC(st, c) < 0 && messi(st, q).includes(c)) : [];   // i furgoni che fanno scappare peggio: si possono mollare lì
const RISP = {
  salva: (st, t, q, x) => { if (x !== 'si' && x !== 'no') return; if (x === 'si') st.coda = st.coda.filter(y => y.f !== 'fuga' || y.chi[0] !== t.p); dillo(st, x === 'si' ? `Scappa anche ${lui(st, t.p)}` : `${lui(st, t.p)} deve *tirare il dado*`); return 'fatto'; },
  prep: (st, t, q, x) => { if (x !== 'pronto') return; t.chi = t.chi.filter(p => p !== q); return t.chi.length ? 'resta' : 'fatto'; },
  apri: (st, t, q, x) => { if (x !== 'apri') return; const l = [pescata(st, 'p')]; if (st.cfg.grattacielo && st.piano[q] >= 10) l.push(pescata(st, 'p')); apriPorte(st, q, l.filter(Boolean)); return 'fatto'; },
  dopo: (st, t, q, x) => { if (x !== 'fruga') return; const l = pesca(st, q, st.cfg.veloce ? 't' : 'p', (pian(st, 'infinito') ? 2 : 1) + som(st, q, 'fruga') + (sa(st, q, 'fiuto') ? 1 : 0)); st.suono = 'tic'; dillo(st, `${lui(st, q)} fruga nella stanza e trova *${quanti(l.length, 'una carta', 'carte')}*`); st.coda.unshift({ f: 'fine', chi: [q] }); return 'fatto'; },
  fine: (st, t, q, x) => { if (x !== 'fine') return; const n = st.segreto.mani[q].length - limite(st, q); if (n > 0) st.coda.unshift({ f: 'carita', chi: [q], n }); return 'fatto'; },
  carita: (st, t, q, x) => { const S = st.segreto, l = scelte(x, S.mani[q], t.n); if (!l) return; const m = Math.min(...vivi(st).map(p => st.piano[p])), a = T.shuffle(altri(st, q).filter(p => st.piano[p] === m)); l.forEach((c, i) => { if (st.piano[q] === m || !a.length) return butta(st, q, c); leva(S.mani[q], c); const p = a[i % a.length]; S.mani[p].push(c); }); dillo(st, st.piano[q] === m || !a.length ? `${lui(st, q)} butta *${quanti(t.n, 'una carta', 'carte')}*` : `${lui(st, q)} regala *${quanti(t.n, 'una carta', 'carte')}* ${T.elenco(a.slice(0, t.n).map(p => alui(st, p)))}`); return 'fatto'; },
  lotta: (st, t, q, x) => {
    const L = st.lotta; if (x === 'vinco') { if (!vincono(st, L)) return; st.coda.unshift({ f: 'ultima', chi: altri(st, q).filter(p => p !== L.aiuto) }); return 'fatto'; }
    if (x === 'scappa') { if (vincono(st, L)) return; dillo(st, `${T.elenco(parte(L).map(p => lui(st, p)))}: *si scappa!*`); st.coda.unshift(...parte(L).flatMap(p => L.mostri.map((_, i) => ({ f: 'fuga', chi: [p], i }))), { f: 'persa' }); return 'fatto'; }
    if (!Array.isArray(x) || x[0] !== 'aiuto') return; const [, p, n] = x; if (L.aiuto !== undefined || L.chiesti > 7 || solitaria(st, L) || !altri(st, q).includes(p) || !Number.isInteger(n) || n < 0 || n > tesori(st, L)) return; L.chiesti++; st.coda.unshift({ f: 'aiuto', chi: [p], n }); return true;
  },
  aiuto: (st, t, q, x) => { const L = st.lotta; if (x !== 'si' && x !== 'no') return; dillo(st, x === 'si' ? `${lui(st, q)} *aiuta* ${lui(st, L.q)}` : `${lui(st, q)} *non aiuta* ${lui(st, L.q)}`); if (x === 'si') { L.aiuto = q; L.patto = t.n; delete L.sosia; st.suono = 'si'; } return 'fatto'; },
  ultima: (st, t, q, x) => { if (x !== 'passo') return; t.chi = t.chi.filter(p => p !== q); return 'resta'; },
  dividi: (st, t, q, x) => { const l = scelte(x, st.bottino, t.n); if (!l) return; t.presi = l; return true; },
  posa: (st, t, q, x) => { const l = scelte(x, st.segreto.frutto, t.n); if (!l) return; l.forEach(c => butta(st, q, c)); dillo(st, `${lui(st, q)} tiene i tesori migliori`); return 'fatto'; },
  canta: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'q' || !t.l.includes(x[1])) return; st.lotta.aiuto = x[1]; st.lotta.patto = 0; dillo(st, `${lui(st, x[1])} segue la musica e *aiuta* ${lui(st, q)}`); return 'fatto'; },
  fuga: (st, t, q, x) => {
    const m = st.lotta.mostri[t.i], o = Op(m), S = st.segreto, ok = scampato(t), lancia = () => { t.d = dado(); if (t.d === 1 && pian(st, 'salagiochi')) { t.d = dado(); dillo(st, '*Sala giochi*: il dado si ritira'); } t.b = fuggi(st, q, m); st.suono = scampato(t) ? 'si' : 'no'; };
    if (x === 'tira') { if (t.d || ok || o.mai) return; lancia(); return true; }
    if (x === 'avanti') { if (!t.d && !ok && !o.mai) return; if (ok) { dillo(st, `${lui(st, q)} *scappa* da ${nomeC(m.c)}`); if (epico(st, q, 'gnomo') || som(st, q, 'premio')) pesca(st, q, 't'); } if (!ok || o.comunque) { dillo(st, `*${nomeC(m.c)}* prende ${lui(st, q)}!`); st.suono = 'boom'; st.coda.unshift(...Mo(m)[4].map(e => ({ f: 'eff', q, e }))); } return 'fatto'; }
    if (!Array.isArray(x) || ok) return; const [che, c] = x, mano = S.mani[q].includes(c);
    if (che === 'piu') { if (!mano || !t.d || !ha(st, q, 'strega') || (t.s || 0) > 2) return; butta(st, q, c); t.s = (t.s || 0) + 1; t.b++; st.suono = scampato(t) ? 'si' : 'tic'; return true; }
    if (che === 'muro') { if (!mano || !t.d && !o.mai || !ha(st, q, 'passamuri')) return; butta(st, q, c); t.ok = 1; st.suono = 'si'; dillo(st, `${lui(st, q)} *passa attraverso il muro*`); return true; }
    if (che === 'ritira') { if (!mano || !t.d || !ha(st, q, 'folletto') || t.rit) return; butta(st, q, c); t.rit = 1; lancia(); return true; }
    if (che === 'g') { if (!mano || no(st, q, c, { m: [] }) || gen(c) !== 'usa') return; butta(st, q, c); st.suono = 'si'; dillo(st, `${lui(st, q)} gioca *${nomeC(c)}*`); if (USA[tipo(c)][1] === 'scappa') t.ok = 1; else t.d = 6; return true; }
    if (che === 'esca') { if (!st.tav[q].includes(c) || !opz(c).esca || Mo(m)[1] > 8) return; perde(st, q, c); t.ok = 1; st.suono = 'si'; return true; }
    if (che === 'aiutante') { if (!messi(st, q).includes(c) || posto(c) !== 'aiuto') return; dillo(st, `*${nomeC(c)}* li trattiene`); perde(st, q, c); t.ok = 1; st.coda = st.coda.filter(y => y === t || y.f !== 'fuga' || y.chi[0] !== q); if (q === st.lotta.q && st.lotta.aiuto !== undefined) st.coda.splice(1, 0, { f: 'salva', chi: [q], p: st.lotta.aiuto }); st.suono = 'si'; return true; }
    if (che === 'molla') { if (t.d || o.mai || !frena(st, q).includes(c)) return; perde(st, q, c); return true; }
  },
  colpo: (st, t, q, x) => {
    const id = tipo(t.c), e = SFO[id][1]; if (x === 'ok') { if (e[0][0] === 'male' && !st.mali[q].some(c => tipo(c) === id)) { st.mali[q].push(t.c); dillo(st, `*${nomeC(t.c)}*: resta addosso ${alui(st, q)}`); } else { scarta(st, t.c); if (e[0][0] !== 'male') st.coda.unshift(...e.map(y => ({ f: 'eff', q, e: y }))); } if (sa(st, q, 'callo')) { pesca(st, q, 'p'); dillo(st, `${lui(st, q)} ci ha fatto il callo: *pesca una carta*`); } return 'fatto'; }
    if (x === 'scendo') { if (!sa(st, q, 'scendo') || st.piano[q] < 2) return; scarta(st, t.c); scendi(st, q, 1); return 'fatto'; } if (!Array.isArray(x) || !st.segreto.mani[q].includes(x[1])) return;
    if (x[0] === 'strega') { if (!epico(st, q, 'strega') || t.dado) return; butta(st, q, x[1]); t.dado = dado(); if (t.dado < 5) { st.suono = 'no'; return true; } scarta(st, t.c); st.suono = 'si'; dillo(st, `${lui(st, q)} *schiva* la sfortuna`); return 'fatto'; }
    if (x[0] === 'rimanda') { if (!sa(st, q, 'rimanda') || !rimando(st, t)) return; butta(st, q, x[1]); dillo(st, `${lui(st, q)} *rimanda* la sfortuna ${alui(st, t.da)}`); [t.chi, t.da] = [[t.da], q]; delete t.sd; st.suono = 'si'; return true; }
    if (x[0] !== 'g' || gen(x[1]) !== 'usa' || USA[tipo(x[1])][1] !== 'desiderio') return; butta(st, q, x[1]); scarta(st, t.c); st.suono = 'si'; dillo(st, `*Quadrifoglio*: ${lui(st, q)} annulla la sfortuna`); return 'fatto';
  },
  perdi: (st, t, q, x) => { const l = scelte(x, t.l, t.n); if (!l) return; l.forEach(c => perde(st, q, c)); return 'fatto'; },
  troppi: (st, t, q, x) => { const l = scelte(x, t.l, 1); if (!l) return; perde(st, q, l[0]); return troppi(st, q) ? true : 'fatto'; },
  scelta: (st, t, q, x) => { if (x !== 'uno' && x !== 'due') return; st.coda.unshift({ f: 'eff', q, e: t.l[x === 'uno' ? 0 : 1] }); return 'fatto'; },
  prendi: (st, t, q, x) => { const l = scelte(x, t.l, 1); if (!l) return; const S = st.segreto, c = l[0]; if (t.morto) leva(st.resti, c); else { via(st, t.da, c, 'mano'); sistema(st, t.da); } S.mani[q].push(c); S.nuove[q] = [c]; st.suono = 'tic'; dillo(st, `${lui(st, q)} prende *${nomeC(c)}* ${alui(st, t.da)}`); return 'fatto'; },
  baratto: (st, t, q, x) => { if (x !== 'si' && x !== 'no') return; const { da, mia, sua } = t; if (x === 'no') { dillo(st, `${lui(st, q)} non vuole *scambiare*`); return 'fatto'; } if (mia && !st.tav[da].includes(mia) || sua && !st.tav[q].includes(sua) || !scambioOk(st, da, q, mia, sua)) return 'fatto'; if (mia) { via(st, da, mia, 'tav'); st.tav[q].push(mia); } if (sua) { via(st, q, sua, 'tav'); st.tav[da].push(sua); } sistema(st, da); sistema(st, q); st.suono = 'si'; dillo(st, `${lui(st, da)} e ${lui(st, q)} si *scambiano* le cose`); return 'fatto'; }
};
const prime = f => (st, t, q) => ['c', f(st, t, q).slice(0, t.n)];
const rimando = (st, t) => t.da !== undefined && altri(st, t.chi[0]).includes(t.da);
const PIGRO = {
  salva: () => 'si',
  prep: () => 'pronto', apri: () => 'apri', dopo: () => 'fruga', fine: () => 'fine', carita: prime((st, t, q) => st.segreto.mani[q]), lotta: st => vincono(st, st.lotta) ? 'vinco' : 'scappa', aiuto: () => 'no', ultima: () => 'passo', dividi: prime(st => st.bottino), posa: prime(st => st.segreto.frutto), canta: (st, t) => ['q', t.l[0]],
  fuga: (st, t) => t.d || t.ok || Op(st.lotta.mostri[t.i]).mai ? 'avanti' : 'tira', colpo: () => 'ok', perdi: prime((st, t) => t.l), troppi: prime((st, t) => t.l), scelta: () => 'due', prendi: (st, t) => ['c', [t.l[0]]], baratto: () => 'no'
};
const prova = (st, t, q, x) => {
  st.coda.unshift(t); const r = t.chi.includes(q) && RISP[t.f](st, t, q, x) || agisci(st, t, q, x); if (!r) { st.coda.shift(); return; }
  if (r === 'fatto') st.coda = st.coda.filter(y => y !== t); else if (t.f === 'ultima' && r === true) t.mosso = 1; return r;
};
// La setta è al completo: si finisce, e vince chi sta più in alto. Se fuori ne resta uno solo, sale di un piano, anche sull'ultimo
const laSetta = st => {
  const l = presenti(st), a = adepti(st), fine = v => { conta(st); st.ora = null; st.coda = []; return T.tavolo.finita(st, v); }; if (!a.length || l.length < 2) return;
  if (a.length === l.length) { const m = Math.max(...l.map(q => st.piano[q])); st.completa = 1; dillo(st, 'La *setta* è al completo: la partita finisce qui'); return fine(l.filter(q => st.piano[q] === m)); }
  const q = a.length === l.length - 1 ? l.find(p => !a.includes(p)) : null; if (q === st.fuori) return; st.fuori = q; if (q === null) return;
  sali(st, q, 1, 1); st.suono = 'si'; dillo(st, `Fuori dalla setta resta solo ${lui(st, q)}: sale al piano *${st.piano[q]}*`); if (st.piano[q] >= cima(st)) return fine([q]);
};
const avanti = st => {
  st.ora = null; st.tocca = undefined; delete st.fine;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    if (laSetta(st)) break;
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conta(st); if (!ferma || !st.ora) continue;
    const o = st.ora, fuori = o.chi.filter(q => andato(st, q)); if (!fuori.length) return true;
    fuori.forEach(q => { if (st.ora === o && o.chi.includes(q)) { if (st.coda.includes(o)) st.coda.splice(st.coda.indexOf(o), 1); prova(st, o, q, PIGRO[o.f](st, o, q)); } }); st.ora = null;
  }
  return true;
};
g.inizia = (cfg, nomi, prima) => {
  const c = { cima: 10, ...cfg }, vuoti = () => nomi.map(() => []), S = { mz: {}, sc: { p: [], t: [] }, mani: vuoti(), nuove: vuoti(), frutto: [] };
  // n: dov'è scritto quante copie, e: dov'è scritta l'espansione
  const copie = (o, n, e) => Object.entries(o).filter(([, x]) => e === undefined || !x[e] || c[x[e]]).flatMap(([id, x]) => Array.from({ length: (n === null ? 1 : x[n] || 1) * (DOPPI[id] || 1) }, (_, i) => `${id}.${i}`));
  S.mz.p = T.shuffle([...copie(RAZZE, 2, 4), ...copie(CLASSI, 2, 4), ...copie(EXTRA, 2, 3), ...copie(POT, 4, 5), ...copie(MOSTRI, null, 5), ...copie(SFORTUNE, null, 2), ...copie(PIU, null), ...copie(PORTE, 2, 3), ...c.vicini ? [...copie(MOSTRI2, null), ...copie(SFORTUNE2, null)] : [], ...c.imbrogli ? [1, 2, 3].map(i => 'imbroglio.x' + i) : [], ...c.scuderia || c.furgoni ? copie(CAVALLI, null) : [], ...c.stanze ? copie(STANZE, null) : []]);
  S.mz.t = T.shuffle([...copie(COSE, null, 5), ...c.vicini ? copie(COSE2, null) : [], ...copie(AIUTI, null, 3), ...copie(USA, 3, 4), ...copie(LIVELLI, null), ...copie(ALTRI, null), ...copie(GIUNTE, null, 4)]);
  const st = { cfg: c, nomi, giro: 0, turno: null, coda: [], ora: null, piano: nomi.map(() => 1), chi: nomi.map(() => ({ r: [], c: [], p: [], x: [] })), tav: vuoti(), pref: vuoti(), mali: vuoti(), trucchi: {}, giunte: {}, stanza: null, morto: nomi.map(() => false), resti: [], setta: [], fuori: null, bottino: [], lotta: null, vista: null, esito: null, pian: null, fatti: {}, saldi: 0, offerte: 0, diario: [], ha: null, vinte: prima && prima.vinte && prima.vinte.length === nomi.length ? prima.vinte.slice() : nomi.map(() => 0), segreto: S };
  nomi.forEach((_, q) => { const a = pesca(st, q, 'p', 4); pesca(st, q, 't', 4); S.nuove[q] = []; }); dillo(st, 'Quattro porte e quattro tesori a testa: *si entra*'); if (c.pianerottoli) nuovoPiano(st);
  if (c.tel) st.coda.push({ f: 'prep', chi: nomi.map((_, q) => q) }); avanti(st); return st;
};
const ORDINE = ['razza', 'classe', 'potere', 'extra', 'cosa', 'usa', 'livello', 'altro', 'giunta', 'piu', 'porta', 'stanza', 'sfortuna', 'mostro'], ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(gen(a)) - ORDINE.indexOf(gen(b)) || a.localeCompare(b));
g.privato = (st, j) => { const q = j === null ? st.tocca : j, S = st.segreto; if (q === undefined || j === null && st.fase === 'copri') return { m: [], nuove: [] }; const m = S.mani[q]; return { m: ordina(m), nuove: S.nuove[q].filter(c => m.includes(c)), ...st.fatti.sb === 1 && st.ora && st.ora.f === 'apri' && st.ora.chi.includes(q) ? { vedo: S.mz.p[S.mz.p.length - 1] } : {}, frutto: st.ora && st.ora.f === 'posa' && st.ora.chi.includes(q) ? S.frutto : [], scarti: m.some(c => tipo(c) === 'calamita') || sa(st, q, 'aggiusta') ? [...S.sc.p, ...S.sc.t] : [] }; };
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora, solo = j === null; if (st.finita || !t) return;
  if (x === 'tempo') { if (t.f !== 'ultima' || !st.cfg.tel) return; t.chi = []; st.coda.unshift(t); return avanti(st); }
  if (st.fase === 'copri' && x !== 'salta') { if (x !== 'vedi' || !solo) return; st.ha = st.tocca; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; (st.cfg.tel ? t.chi.slice() : [t.chi[0]]).forEach(q => { if (st.ora === t && t.chi.includes(q)) { leva(st.coda, t); prova(st, t, q, PIGRO[t.f](st, t, q)); } }); return avanti(st); }
  // un telefono solo: si vedono tutti, chi vuole mettersi in mezzo tocca il suo nome e prende il telefono
  if (solo && t.f === 'ultima') {
    if (t.io === undefined) { if (x === 'nessuno') t.chi = []; else if (Array.isArray(x) && x[0] === 'io' && t.chi.includes(x[1])) t.io = x[1]; else return; st.coda.unshift(t); return avanti(st); }
    if (x === 'passo') { delete t.io; st.coda.unshift(t); return avanti(st); }
  }
  const q = solo ? st.tocca : j; if (!Number.isInteger(q) || q < 0 || q >= st.nomi.length || !solo && andato(st, q)) return;
  const r = prova(st, t, q, x); if (!r) return; avanti(st); return r === 'resta' && st.ora === t ? 'resta' : true;
};
g.prova = { tipo, gen, ha, pesa, messi, forza, forzaM, noi, loro, vincono, tesori, fuggi, scampato, no, passi, POTERI, M0, altri, vivi, vendibili, piani, incasso, scambiabili, scambioOk, portata, grandi, limite, usabile, adepti, FA, PIGRO, avanti, cima, tetto, MOS, SFO, OGG, vale, nomeC, som, sa, poteri, gradi, spazio, troppi, entraIn, fugaC, valore, tesoriM, solitaria, frena, D, dice: (...a) => dice(...a), passa };
// ---- quello che c'è scritto sulle carte, preso dai numeri: così è sempre quello che succede
const { turno, spiega, dentro } = T.tavolo, B = x => T.esc(x), nome = (st, q) => B(st.nomi[q]), aNome = (st, q) => `${T.ad(st.nomi[q])} ${nome(st, q)}`, figC = c => fig(tipo(c));
const segnoN = n => n < 0 ? '−' + -n : '+' + n, gente = r => r === 'umano' ? 'Umani' : NOMI[r][3], pianiT = n => n === 1 ? '<b>un piano</b>' : `<b>${n} piani</b>`, maiu = t => t.replace(/^(<b>)?([a-zà-ù])/, (_, b = '', x) => b + x.toUpperCase());
const MANCA = { potere: 'non ne hai', testa: 'non hai un copricapo', corpo: 'non hai un\'armatura', piedi: 'non hai scarpe', grandi: 'non ne hai', classe: 'non ne hai uno', aiuto: 'non ne hai', cavallo: 'non ne hai', agganci: 'non ne hai' };
const GUAI = {
  liv: n => `scendi di ${pianiT(n)}`, testa: () => 'perdi il <b>copricapo</b>', corpo: () => 'perdi l\'<b>armatura</b>', piedi: () => 'perdi le <b>scarpe</b>', grandi: () => 'perdi tutti gli <b>oggetti grandi</b>', grande: () => 'perdi un <b>oggetto grande</b>', piccolo: () => 'perdi un <b>oggetto piccolo</b>',
  oggetto: n => n === 1 ? 'perdi <b>un oggetto</b>' : `perdi <b>${n} oggetti</b>`, caro: () => 'perdi l\'oggetto che <b>costa di più</b>', migliore: () => 'perdi il tuo oggetto <b>più forte</b>', classe: () => 'perdi il <b>mestiere</b>', razza: () => 'perdi la <b>razza</b>',
  potere: () => 'perdi un <b>potere</b>', potereg: () => 'perdi il tuo potere <b>di grado più alto</b>', lati: () => 'chi ti sta <b>accanto</b> ti prende una carta', carte: n => n === 1 ? 'butti <b>una carta</b> a caso' : `butti <b>${n} carte</b> a caso`, manocarte: () => 'butti <b>tutta la mano</b>', dadocarte: () => 'tiri il dado e <b>butti quelle carte</b>', spolpa: () => 'tutti ti prendono <b>una carta</b>, e il resto lo butti',
  setta: () => 'diventi <b>adepto</b>', aiuto: () => 'perdi un <b>aiutante</b>', cavallo: () => 'perdi la <b>cavalcatura</b>', agganci: () => 'perdi un <b>attrezzo che si aggancia</b>',
  ultimo: () => 'scendi fino a chi sta <b>più in basso</b>', dadomorte: () => 'tiri il dado: con 1 o 2 <b>ci resti secco</b>, se no scendi di quei piani', alto: () => 'chi sta <b>più in alto</b> ti prende un oggetto', vicini: () => 'chi ti sta <b>accanto</b> ti prende un oggetto', mille: () => 'perdi oggetti per <b>1000 monete</b>',
  tutto: () => 'perdi <b>tutti gli oggetti</b>', uno: () => 'torni al <b>primo piano</b>', morte: () => '<b>ci resti secco</b>: perdi tutto, ma non il piano', cambioc: () => 'il tuo mestiere diventa <b>l\'ultimo buttato</b>', cambior: () => 'la tua razza diventa <b>l\'ultima buttata</b>',
  scelta: (a, b) => `scegli: ${guaio(a)}, o ${guaio(b)}`, o: (a, b) => `${guaio(a)}. Se ${MANCA[a[0]]}, ${guaio(b)}`
};
const guaio = ([e, ...l]) => GUAI[e](...l), guai = l => maiu(l.map(guaio).join(' e ')) + '.';
const POSTO = { testa: 'in testa', corpo: 'addosso', piedi: 'ai piedi', mano: 'in una mano', mani: 'con due mani', '': 'e non occupa posto', cavallo: 'cavalcatura', aiuto: 'aiutante' };
const GRUPPI = D.GRUPPI || ['Uno <b>spettro</b>'];
const dice = (c, st) => (DIZ[tipo(c)] || []).reduce((x, [a, b]) => x.replace(a, b), scritta(c, st)), scritta = (c, st) => {
  const id = tipo(c), k = gen(c), r = [];
  if (k === 'mostro') {
    const [, f, t, o, brutto] = MOS[id], v = {}; if (st && st.tav.some(l => l.includes(c))) return `L'hai domato: <b>+${t}</b>, cavalcatura.`; Object.entries(o.v || {}).forEach(([x, n]) => { (v[n] ||= []).push(gente(x)); });
    r.push(`${o.spettro ? `${GRUPPI[o.spettro - 1]} di forza` : 'Forza'} <b>${f}</b>, ${t === 1 ? 'un tesoro' : t + ' tesori'}.`); Object.entries(v).forEach(([n, l]) => r.push(`<b>+${n}</b> contro ${T.elenco(l)}.`));
    if (D.GRUPPI && o.spettro) r.push(o.spettro === UNO ? 'Ne chiama <b>uno</b>, dalla mano di chiunque.' : 'Ne può arrivare <b>un altro</b> dalla mano di chiunque.'); if (o.piani) r.push(`Vale ${pianiT(o.piani)}.`); if (o.solo) r.push('Si affronta <b>senza aiuto</b>.'); if (o.nolivello) r.push('Il vostro piano <b>non conta</b>, solo gli oggetti.'); if (o.fuga) r.push(`Si scappa con <b>${segnoN(o.fuga)}</b>.`); if (o.mai) r.push('Il dado per scappare <b>non serve</b>.'); if (o.sempre) r.push('Si scappa <b>sempre</b>.');
    if (o.calmo) r.push(`Non insegue chi sta al piano <b>${o.calmo}</b> o più giù.`); if (o.pace) r.push(`${o.pace[0] === 'zombi' ? 'Uno' : 'Un'} <b>${NOMI[o.pace[0]][0]}</b> lo manda via${o.pace[1] ? ' e si tiene i tesori' : ''}.`); if (brutto.length) r.push(`${o.comunque ? 'Anche se scappi' : 'Se ti prende'}: ${brutto.map(guaio).join(' e ')}.`); return r.join(' ');
  }
  if (k === 'potere') { const [, n, o, testo] = POT[id]; return `${stile(id) ? '' : `Grado <b>${n}</b>. `}${o.solo ? `Solo per <b>${gente(o.solo)}</b>. ` : ''}${testo}`; }
  if (k === 'sfortuna') return SFO[id][1][0][0] === 'male' ? MALI[id] : guai(SFO[id][1]);
  if (k === 'piu') { const [, f, t] = PIU[id]; return !f ? 'In una lotta: il mostro ha un <b>gemello</b>, e si battono tutti e due.' : `In una lotta: un mostro ha <b>${segnoN(f)}</b> e ${Math.abs(t) === 1 ? 'un tesoro' : Math.abs(t) + ' tesori'} in ${t > 0 ? 'più' : 'meno'}.`; }
  if (k === 'cosa') {
    const [, f, p, d, o = {}] = ogg(c); r.push(f ? `<b>+${f}</b>${d ? ',' : ''} ${POSTO[d]}.` : maiu(POSTO[d]) + '.'); if (o.solo) r.push(`Solo per <b>${gente(o.solo)}</b>.`); if (o.non) r.push(`Vietato ai <b>${gente(o.non)}</b>.`.replace('ai <b>Streghe', 'alle <b>Streghe')); Object.entries(o.se || {}).forEach(([x, n]) => r.push(`Altri <b>+${n}</b> per ${gente(x)}.`));
    if (o.spettri) r.push(`Altri <b>+${o.spettri}</b> contro gli spettri.`); if (o.aggancia) r.push('Si <b>aggancia</b> agli altri: insieme contano come un oggetto solo.'); if (o.fuga) r.push(`Scappi con <b>${segnoN(o.fuga)}</b>.`); if (FLOTTA && d === 'cavallo' && o.fuga < 0) r.push('Prima del dado lo puoi <b>mollare lì</b>.'); if (o.potenzia) r.push('Puoi dargli una carta che <b>rinforza i mostri</b>.'); if (o.porta) r.push(`Porti <b>${o.porta === 1 ? 'un oggetto grande' : o.porta + ' oggetti grandi'}</b> in più.`); if (o.scudo) r.push('Le sfortune dietro le porte <b>non ti toccano</b>.'); if (o.esca) r.push('Si butta per scappare da un mostro fino a <b>8</b>.'); if (d === 'aiuto') r.push('Si butta per scappare da <b>tutti</b> i mostri.');
    if (o.grande) r.push('È un <b>oggetto grande</b>.'); if (p) r.push(`Vale ${st ? valore(st, c) : p} monete.`); if (st && attacco(st, c).length) r.push(`Ci hai messo: ${attacco(st, c).map(x => `<b>${nomeC(x)}</b>`).join(', ')}.`); return r.join(' ');
  }
  if (k === 'usa') { const [, f, p] = USA[id]; return `${typeof f === 'number' ? `In una lotta: <b>+${f}</b> a chi vuoi tu.` : COSAFA[f]}${p ? ` Vale ${p} monete.` : ''}`; }
  if (k === 'giunta') { const [, f, p, o = {}] = GIUNTE[id]; return `Si attacca a ${o.cavallo ? 'una <b>cavalcatura</b>' : 'un <b>oggetto</b>'}: <b>+${f}</b>${o.fuga ? `, e scappi con <b>${segnoN(o.fuga)}</b>` : ''}. Poi non si stacca più.`; }
  if (k === 'stanza') return `${STANZE[id][1]} Vale solo <b>per questo turno</b>.`;
  return k === 'livello' ? 'Sali di <b>un piano</b>, ma non sull\'ultimo.' : (RAZZE[id] || CLASSI[id] || EXTRA[id] || PORTE[id] || ALTRI[id])[1];
};
const segno = c => { const k = gen(c), id = tipo(c); return k === 'mostro' ? MOS[id][1] : k === 'potere' ? stile(id) ? '' : '★'.repeat(POT[id][1]) : k === 'giunta' ? '+' + GIUNTE[id][1] : k === 'cosa' && OGG[id][1] ? '+' + OGG[id][1] : k === 'usa' && typeof USA[id][1] === 'number' ? '+' + USA[id][1] : k === 'piu' && PIU[id][1] ? segnoN(PIU[id][1]) : ''; };

// ---- le schermate. L'ordine: a chi tocca, cosa è successo, la stanza (o la lotta), chi c'è, le mie cose; in basso la mano e due tasti
const cartaG = (c, o = {}) => { const s = o.segno ?? segno(c); return `<${o.tasto ? 'button' : 'div'} class="pz-c${o.classe ? ' ' + o.classe : ''}"${o.tasto ? ` data-c="${c}" aria-pressed="false" aria-label="${nomeC(c)}"` : ''}>${figC(c)}${s ? `<u${gen(c) === 'potere' ? ' class="gr"' : ''}>${s}</u>` : ''}${o.nome ? `<b>${T.spezza(nomeC(c))}</b>` : ''}${o.sotto ? `<em>${o.sotto}</em>` : ''}</${o.tasto ? 'button' : 'div'}>`; };
const griglia = (l, o = () => ({}), cosa = 'pz-mano', n = Math.max(5, l.length > 6 ? Math.ceil(l.length / 2) : l.length)) => `<div class="${cosa}" style="--n:${n}">${l.map(c => cartaG(c, { tasto: true, ...o(c) })).join('')}</div>`;
const scheda = (c, st) => `<div>${cartaG(c, { segno: st && st.tav.some(l => l.includes(c)) && gen(c) === 'mostro' ? '+' + ogg(c)[1] : undefined })}<p><strong>${nomeC(c)}</strong>${dice(c, st)}</p></div>`, elencoC = (l, st) => `<div class="tv-guida pz-guida">${l.map(c => scheda(c, st)).join('')}</div>`;
const CHIUDI = '<button class="btn" data-close>Chiudi</button>', sono = (st, q) => { const X = st.chi[q]; return [...X.r, ...X.c, ...X.p, ...X.x]; }, chiSono = (st, q) => { const l = classi(st, q).map(r => CLASSI[r][0]); return T.elenco(Object.keys(RAZZE).length ? [...razze(st, q).length ? razze(st, q).map(r => RAZZE[r][0]) : ['Umano'], ...l] : l.length ? l : ['Senza mestiere']); };
// il palazzo: di ognuno il piano, con le finestre accese fino a lì
const palazzo = (st, io) => `<ul class="pz-gente">${st.nomi.map((x, q) => `<li><button data-chi="${q}" class="${q === io ? 'io' : ''}${st.turno === q ? ' y' : ''}${andato(st, q) || st.morto[q] ? ' x' : ''}" style="--p:${st.piano[q]};--t:${cima(st)}" aria-label="${B(x)}, piano ${st.piano[q]}, forza ${st.forze[q]}"><span>${B(x)}</span><b>${st.piano[q]}</b><i></i><em>${st.morto[q] ? 'ci è rimasto secco' : `forza <strong>${st.forze[q]}</strong>`}</em><s>${[...st.chi[q].r, ...st.chi[q].c, ...st.chi[q].p].slice(0, 3).map(figC).join('')}</s></button></li>`).join('')}</ul>`;
const frase = t => T.detto(t.replace(/^[a-zà-ù]/, y => y.toUpperCase())), storia = st => `<button class="pz-u" data-storia>${frase(st.diario[st.diario.length - 1])}</button>`, pianB = st => (st.stanza ? `<div class="pz-pian">${figC(st.stanza)}<p><b>${nomeC(st.stanza)}</b> ${STANZE[tipo(st.stanza)][1]}</p></div>` : '') + (st.pian ? `<div class="pz-pian">${fig(st.pian)}<p><b>${PIANI[st.pian][0]}</b> ${PIANI[st.pian][1]}</p></div>` : '');
const mieCose = (st, q) => { const m = messi(st, q), l = [...sono(st, q), ...st.tav[q], ...m.filter(c => !st.tav[q].includes(c)), ...st.mali[q]]; return `<div class="pz-mie"><p>${l.length ? 'Addosso hai' : 'Addosso non hai ancora niente'}<b>${st.chi[q].p.some(c => !stile(tipo(c))) ? `poteri ${gradi(st.chi[q].p)} su ${spazio(st, q)} · ` : ''}forza ${forza(st, q, st.lotta && parte(st.lotta).includes(q) ? st.lotta : null)}</b></p>${l.length ? griglia(l, c => { const o = st.tav[q].includes(c) || m.includes(c); return { classe: o && !m.includes(c) ? 'spenta' : '', segno: o ? (n => n ? segnoN(n) : '')(bonusC(st, q, c)) : '' }; }, 'pz-tavola', Math.max(6, l.length > 7 ? Math.ceil(l.length / 2) : l.length)) : ''}</div>`; };
const banda = (f, titolo, testo, classe = '') => `<div class="pz-banda ${classe}">${f}<div><b>${titolo}</b><p>${testo}</p></div></div>`;
// la lotta: i mostri con la loro forza di adesso, e chi vince
const mostroG = (st, L, i, uno) => { const x = L.mostri[i], piu = [...x.piu, ...x.cop || []]; return `<button class="pz-m" data-m="${i}" aria-label="${nomeC(x.c)}, forza ${forzaM(st, L, x)}"><i>${figC(x.c)}<u>${forzaM(st, L, x)}</u>${piu.length ? `<s>${piu.map(figC).join('')}</s>` : ''}</i><span><b>${nomeC(x.c)}</b>${uno ? `<p>${dice(x.c)}</p>` : ''}</span></button>`; };
const arena = st => {
  const L = st.lotta, n = L.mostri.length, v = vincono(st, L), t = tesori(st, L) + taglia(st, L), p = L.mostri.reduce((s, x) => s + (Op(x).piani || 1), 0) + so(st, 'piani');
  return `<div class="pz-vs ${v ? 'si' : 'no'}"><p><span>${T.elenco(parte(L).map(q => nome(st, q)))}</span><b>${noi(st, L)}</b></p><i>contro</i><p><b>${loro(st, L)}</b><span>${n < 2 ? 'mostro' : 'mostri'}</span></p></div><div class="pz-mostri${n < 2 ? ' uno' : ''}" style="--n:${Math.min(n, 3)}">${L.mostri.map((_, i) => mostroG(st, L, i, n < 2)).join('')}</div><p class="pz-premio">In palio: <b>${t === 1 ? 'un tesoro' : t + ' tesori'}</b> e ${pianiT(p)}${L.aiuto !== undefined && L.patto ? `. ${L.patto === 1 ? 'Un tesoro' : L.patto + ' tesori'} ${aNome(st, L.aiuto)}` : ''}</p>`;
};
// la stanza, quando non si lotta: la porta chiusa, quello che c'era dietro, com'è andata
const stanza = (st, mia) => {
  const t = st.ora, v = st.vista, e = st.esito, x = nome(st, st.turno);
  if (t.f === 'prep') return banda(fig('porta'), 'Si entra!', 'Metti giù quello che ti serve: chi sei, che mestiere fai, i tuoi oggetti.'); if (t.f === 'apri' && mia && st.mio.vedo) return banda(figC(st.mio.vedo), nomeC(st.mio.vedo), `È qui dietro. ${dice(st.mio.vedo)}`); if (t.f === 'apri') return banda(fig('porta'), 'Una porta chiusa', mia ? 'Dietro ci può essere un <b>mostro</b>, una <b>sfortuna</b> o una carta per te.' : `${x} sta per <b>aprirla</b>.`);
  if (e && e.m.length) return banda(fig(tipo(e.m[0])), e.persa ? 'Ha vinto il mostro' : `${nome(st, e.q)} ha vinto!`, e.persa ? `${nome(st, e.q)} non prende <b>niente</b>.` : `Adesso sta al <b>piano ${st.piano[e.q]}</b>. ${e.n === 1 ? 'Un tesoro' : e.n + ' tesori'} in palio.`); if (e) return banda(fig('tesoro'), 'Il mostro non c\'è più', `${e.n ? e.n === 1 ? 'Un tesoro' : e.n + ' tesori' : 'Niente tesori'} ${aNome(st, e.q)}, ma <b>non si sale</b>.`);
  const c = v && v.l.filter(y => y !== st.stanza).pop(); if (c) return banda(figC(c), nomeC(c), dice(c)); return banda(fig('porta'), 'La stanza è vuota', mia ? 'Puoi ancora <b>frugare</b>.' : `${x} può ancora <b>frugare</b>.`);
};
const fresco = () => { const v = T.scena.vista(), s = v.st; return s.mio === undefined ? { ...s, mio: g.privato(s, v.j) } : s; };   // lo stato di adesso: un foglio può restare aperto mentre gli altri giocano
const listaP = (st, l, sotto = q => `piano <b>${st.piano[q]}</b>`) => `<div class="pp-lista pz-lista">${l.map(q => `<button class="btn alt" data-q="${q}"><span>${nome(st, q)}</span><em>${sotto(q)}</em></button>`).join('')}</div>`;
const foglioP = (titolo, st, l, fn, sotto, testo = '') => foglio(`<h3>${titolo}</h3>${testo}${listaP(st, l, sotto)}`, titolo, s => s.querySelectorAll('[data-q]').forEach(b => b.onclick = () => fn(+b.dataset.q)));
// si scelgono n carte (o quante va) e si conferma: in un foglio o in mezzo alla schermata
const scegli = (el, st, n, tasto, fn, va = l => l.length === n, gia = []) => {
  const b = el.querySelector('#sc'), sp = el.querySelector('.pz-sp'), carte = [...el.querySelectorAll('.pz-sc [data-c]')]; let l = gia;
  const rifai = c => { carte.forEach(x => x.setAttribute('aria-pressed', l.includes(x.dataset.c))); if (c && sp) sp.innerHTML = W(dentro(dice(c, st), nomeC(c))); b.disabled = !va(l); b.innerHTML = tasto(l); };
  carte.forEach(x => x.onclick = () => { const c = x.dataset.c; T.tone(520, .05); l = l.includes(c) ? l.filter(y => y !== c) : n === 1 ? [c] : l.length < n ? [...l, c] : [...l.slice(1), c]; rifai(c); }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; fn(l); }; rifai();
};
const scelteG = (l, o = {}) => griglia(l, c => ({ nome: true, sotto: o.sotto && o.sotto(c) }), 'pz-sc', o.n || 3), SP = testo => `<div class="tv-spiega pz-sp" aria-live="polite"><p>${testo}</p></div>`;
const foglioC = (titolo, st, l, n, tasto, fn, o = {}) => foglio(`<h3>${titolo}</h3>${o.testo || ''}${scelteG(l, o)}<div class="pz-piede">${SP(o.aiuto || 'Tocca una <b>carta</b>.')}<button class="btn big" id="sc" disabled></button></div>`, titolo, s => scegli(s, st, n, tasto, fn, o.va));
const CHIEDE = { ...Object.fromEntries(Object.keys(PIU).map(k => [k, 'A chi la dai?'])), ...D.CHIEDE, ululato: 'Chi ti aiuta?', succhia: 'Chi mordi?', faccia: 'Che faccia prendi?', scambio: 'Chi se lo prende?', targhette: 'Chi scende di un piano?', coltello: 'A chi fai lo sgambetto?', borseggio: 'A chi prendi una carta?', errante: 'Quale mostro mandi?', ombra: 'Quale mostro era davvero?', gnomo: 'Chi combatte per te?', prestito: 'Quale prendi?', imbroglio: 'Su quale oggetto?', ruba: 'Che cosa rubi?' };
const diChi = (st, c) => { const p = st.tav.findIndex(l => l.includes(c)); return p < 0 ? '' : nome(st, p); };
const tardi = () => { T.closeSheet(); T.vieta('Troppo tardi: intanto è <b>cambiato qualcosa</b>'); };   // il foglio era aperto mentre giocavano gli altri
// le scelte che servono, una per foglio, finché passi non chiede più niente
const domanda = (id, f, fine, a = []) => {
  const st = fresco(), p = f(st, a); if (!p) return fine(a); if (p.tardi) return tardi(); const poi = x => domanda(id, f, fine, [...a, x]), l = p.l; if (!l.length) return T.closeSheet(); const L = st.lotta, una = x => poi(x[0]);
  if (p.che === 'm') return l.length < 2 ? poi(l[0]) : foglio(`<h3>Quale mostro?</h3><div class="pz-mostri" style="--n:${Math.min(l.length, 3)}">${l.map(i => mostroG(st, L, i)).join('')}</div>${CHIUDI}`, 'Quale mostro?', s => s.querySelectorAll('[data-m]').forEach(b => b.onclick = () => poi(+b.dataset.m)));
  if (p.che === 'q') return foglioP(CHIEDE[id] || 'A chi la mandi?', st, l, poi);
  if (p.che === 'lato') return foglio(`<h3>A chi?</h3><div class="pp-lista pz-lista"><button class="btn alt" data-l="noi"><span>${T.elenco(parte(L).map(q => nome(st, q)))}</span><em>${noi(st, L)}</em></button><button class="btn alt" data-l="loro"><span>${L.mostri.length > 1 ? 'I mostri' : nomeC(L.mostri[0].c)}</span><em>${loro(st, L)}</em></button></div>`, 'A chi?', s => s.querySelectorAll('[data-l]').forEach(b => b.onclick = () => poi(b.dataset.l)));
  if (p.che === 'pot') { const s = stile(tipo(l[0])); return s && l.length < 2 ? poi(l[0]) : foglioC(s && !STI ? 'Quale stile lasci?' : 'Quale potere lasci?', st, l, 1, () => 'Lascia questo', una, { testo: `<p>Tieni al massimo <b>${regge(st, T.scena.vista().j ?? st.tocca, s)}</b>${s ? '' : ' di poteri'}.</p>` }); }
  if (p.che === 'mano') return foglioC(!a.length && CHIEDE[id] || 'Quale carta butti?', st, l, 1, () => CHIEDE[id] && !a.length && id !== 'ruba' ? 'Questo' : 'Butta questa', una);
  foglioC(p.che === 'scarti' ? 'Quale riprendi?' : CHIEDE[id] || 'Quale oggetto?', st, p.che === 'scarti' ? l.slice().reverse() : l, 1, () => p.che === 'scarti' ? 'Riprendi questa' : 'Questo', una, { sotto: c => p.che === 'cosa' && !['imbroglio'].includes(id) ? diChi(st, c) : '' });
};
const monete = (st, q, invia) => {
  const uso = messi(st, q), v = vendibili(st, q, st.mio).sort((a, b) => uso.includes(a) - uso.includes(b)), n = l => piani(st, q, l), so = soglia(st);
  foglioC('Cosa vendi?', st, v, 99, l => !l.length ? 'Scegli gli oggetti' : n(l) < 1 ? `${incasso(st, q, l)} monete: non bastano` : `Vendi e sali di ${n(l) === 1 ? 'un piano' : n(l) + ' piani'}`, l => invia(['vendi', l]), { testo: `<p>Ogni <b>${so} monete</b> sali di un piano. Il resto si perde.${saldi(st, q) ? ' Il più caro lo vendi al <b>doppio</b>.' : ''}</p>`, sotto: c => `${valore(st, c)}${uso.includes(c) ? ' · lo usi' : ''}`, va: l => l.length > 0 && n(l) > 0 });
};
const baratta = (st, q, invia) => foglioP('Con chi scambi?', st, altri(st, q).filter(p => scambiabili(st, p).length || scambiabili(st, q).length), p => {
  const mie = scambiabili(st, q), sue = scambiabili(st, p), uno = (l, f) => l.filter(f).pop() || null, trova = l => [uno(l, c => mie.includes(c)), uno(l, c => sue.includes(c))];
  foglio(`<h3>Con ${nome(st, p)}</h3><h4>Tu dai</h4>${mie.length ? scelteG(mie) : '<p>Non hai oggetti in tavola.</p>'}<h4>Tu prendi</h4>${sue.length ? scelteG(sue) : '<p>Non ha oggetti in tavola.</p>'}<div class="pz-piede">${SP('Puoi anche <b>regalare</b>, o chiedere un regalo.')}<button class="btn big" id="sc" disabled></button></div>`, 'Scambio', s => {
    // una carta per parte: toccarne un'altra la cambia
    const b = s.querySelector('#sc'), sp = s.querySelector('.pz-sp'), carte = [...s.querySelectorAll('.pz-sc [data-c]')]; let a = null, z = null;
    const rifai = () => { const ok = (a || z) && scambioOk(st, q, p, a, z); carte.forEach(x => x.setAttribute('aria-pressed', [a, z].includes(x.dataset.c))); b.disabled = !ok; b.textContent = !a && !z ? 'Scegli cosa' : !ok ? 'Troppi oggetti grandi' : !z ? 'Regalalo' : !a ? 'Chiedilo in regalo' : 'Proponi lo scambio'; };
    carte.forEach(x => x.onclick = () => { const c = x.dataset.c; T.tone(520, .05); if (mie.includes(c)) a = a === c ? null : c; else z = z === c ? null : c; sp.innerHTML = W(dentro(dice(c, st), nomeC(c))); rifai(); }); b.onclick = () => invia(['baratto', p, a, z]); rifai();
  });
});
const aiutami = (st, q, invia) => { const L = st.lotta, con = p => noi(st, { ...L, aiuto: p }); foglioP('Chi ti aiuta?', st, altri(st, q), p => {
  const n = tesori(st, L); foglio(`<h3>${nome(st, p)}</h3><p>Insieme fate <b>${con(p)}</b> contro <b>${loro(st, { ...L, aiuto: p })}</b>.</p><div class="row"><span>Tesori promessi</span>${T.stepper('pz-tes', Math.min(1, n), 0, n)}</div><p>In palio ce ne ${n === 1 ? 'è <b>uno</b>' : `sono <b>${n}</b>`}.</p><button class="btn big" id="sc">Chiedi aiuto</button>`, 'Aiuto', s => { s.querySelector('#sc').onclick = () => invia(['aiuto', p, T.num('pz-tes')]); });
}, p => `insieme <b>${con(p)}</b>`, `<p>Contro <b>${loro(st, L)}</b>.</p>`); };
const scappi = invia => foglio(`<h3>Scappi davvero?</h3><p>Il tesoro resta lì, e per ogni mostro tiri il dado: con <b>5 o 6</b> ti salvi.</p><button class="btn big" id="sc">Sì, si scappa</button><button class="btn alt" data-close>No, resto</button>`, 'Scappi?', s => { s.querySelector('#sc').onclick = () => invia('scappa'); });
// tutto quello che si può fare oltre alle carte: [nome, cosa fa, come]
const voci = (st, q, invia) => {
  const t = st.ora, L = st.lotta, M = st.mio, l = [], mia = t.chi.includes(q), un = (testo, che) => () => foglioC('Quale carta butti?', st, M.m, 1, () => testo, ([c]) => invia([che, c]));
  if (mia && t.f === 'lotta' && L.aiuto === undefined && L.chiesti < 8 && !solitaria(st, L) && altri(st, q).length) l.push(['Chiedi aiuto', 'Prometti dei <b>tesori</b> a chi ti aiuta', () => aiutami(st, q, invia)]);
  if (mia && t.f === 'lotta' && !T.opz.aiuti) l.push(['Scappa', 'Se non vedi altro modo', () => vincono(fresco(), fresco().lotta) ? T.vieta('Siete più forti voi: <b>si combatte</b>!') : scappi(invia)]);
  if (mia && t.f === 'fuga' && !scampato(t)) {
    if (t.d && ha(st, q, 'strega') && (t.s || 0) < 3 && M.m.length) l.push(['Butta una carta: +1', 'Sei una <b>Strega</b>: fino a 3 volte', un('Butta questa: +1', 'piu')]); if (t.d && ha(st, q, 'folletto') && !t.rit && M.m.length) l.push(['Ritira il dado', 'Sei un <b>Folletto</b>: butti una carta e ritiri', un('Butta questa e ritira', 'ritira')]);
    if ((t.d || Op(L.mostri[t.i]).mai) && ha(st, q, 'passamuri') && M.m.length) l.push(['Passa nel muro', 'Butti una carta e <b>scappi</b>', un('Butta questa e passa', 'muro')]); if (!t.d && !Op(L.mostri[t.i]).mai) frena(st, q).forEach(c => l.push([`Molla ${nomeC(c).toLowerCase()}`, 'Lo perdi, ma scappi <b>meglio</b>', () => invia(['molla', c])]));
    st.tav[q].filter(c => opz(c).esca && Mo(L.mostri[t.i])[1] <= 8).forEach(c => l.push([`Usa: ${nomeC(c)}`, 'Il mostro <b>corre dietro a quello</b>', () => invia(['esca', c])])); messi(st, q).filter(c => posto(c) === 'aiuto').forEach(c => l.push([`Resta ${nomeC(c).toLowerCase()}`, 'Lo perdi, ma scappi da <b>tutti</b>', () => invia(['aiutante', c])]));
  }
  if (mia && t.f === 'colpo') { if (sa(st, q, 'rimanda') && rimando(st, t) && M.m.length) l.push(['Rimandala indietro', 'Butti una carta, e la sfortuna <b>torna a chi l\'ha mandata</b>', un('Butta questa e rimandala', 'rimanda')]); if (sa(st, q, 'scendo') && st.piano[q] > 1) l.push(['Scendi di un piano', 'Al posto della <b>sfortuna</b>', () => invia('scendo')]); if (epico(st, q, 'strega') && !t.dado && M.m.length) l.push(['Prova a schivarla', 'Butti una carta: con <b>5 o 6</b> non ti succede niente', un('Butta questa e tira', 'strega')]); }
  Object.entries(POTERI).forEach(([id, p]) => { if (p.ok(st, q, M)) l.push([p.n, p.t, () => domanda(id, (s, a) => p.ok(s, q, s.mio) ? p.passi(s, q, s.mio, a) : { tardi: 1 }, a => invia(['a', id, ...a]))]); });
  if (mia && ['apri', 'dopo', 'fine'].includes(t.f)) { if (piani(st, q, vendibili(st, q, M)) > 0) l.push(['Vendi oggetti', 'Con le monete <b>sali di piano</b>', () => monete(st, q, invia)]); if (st.offerte < 6 && altri(st, q).some(p => scambiabili(st, p).length || scambiabili(st, q).length)) l.push(['Scambia con qualcuno', 'Un oggetto per uno, o un <b>regalo</b>', () => baratta(st, q, invia)]); }
  return l;
};
let mem = { k: '', c: null };   // la carta toccata: resta anche se intanto gioca qualcun altro
// la mano e i due tasti. fatto: [cosa dice il tasto grande se non c'è una carta toccata, cosa manda]
const banco = (q, fatto) => (el, manda) => {
  const sp = el.querySelector('.tv-spiega'), ok = el.querySelector('#ok'), alt = el.querySelector('#alt'), base = sp.innerHTML, carte = [...el.querySelectorAll('.pz-mano [data-c],.pz-tavola [data-c]')], s0 = fresco(), k = [s0.r, s0.turno, s0.giro, q].join();
  if (mem.k !== k || !carte.some(b => b.dataset.c === mem.c)) mem = { k, c: null };
  const invia = x => { mem.c = null; T.closeSheet(); [ok, alt].forEach(b => { if (b) { b.disabled = true; b.dataset.fermo = 1; } }); manda(x); }, mette = (st, c) => st.tav[q].includes(c) && st.ora.chi.includes(q) && LIBERE.includes(st.ora.f) && usabile(st, q, c) && !messi(st, q).includes(c);
  const rifai = () => {
    const st = fresco(), c = mem.c, mano = c && st.mio.m.includes(c), err = mano ? no(st, q, c, st.mio) : c && !mette(st, c) ? !st.tav[q].includes(c) && messi(st, q).includes(c) ? `È di <b>${nome(st, st.tav.findIndex(l => l.includes(c)))}</b>, ma la usi <b>anche tu</b>` : st.tav[q].includes(c) ? messi(st, q).includes(c) ? 'La stai <b>usando</b>' : usabile(st, q, c) ? 'Il posto è <b>già occupato</b>' : 'Tu non la puoi <b>usare</b>: vendila, o scambiala' : 'Ce l\'hai <b>addosso</b>' : '', k = c && gen(c), X = st.chi[q], via = mano && !err && (k === 'razza' && X.r.length && !con(st, q, 'mezzo') ? X.r[0] : k === 'classe' && X.c.length && !con(st, q, 'doppio') ? X.c[0] : STILI && k === 'potere' && X.p.length === 1 && spazio(st, q) < 2 ? X.p[0] : null);
    carte.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c));
    sp.innerHTML = c ? W(dentro(`${dice(c, st)}${err ? ` <i>${err}.</i>` : via ? ` <i>Prende il posto di <b>${nomeC(via)}</b>.</i>` : mano && k === 'cosa' && !usabile(st, q, c) ? ' <i>Tu non la puoi <b>usare</b>.</i>' : ''}`, nomeC(c), figC(c))) : base;
    ok.disabled = c && !err ? false : !fatto; ok.textContent = c && !err ? mano ? { razza: 'Diventa così', classe: 'Diventa così', extra: 'Mettila giù', potere: 'Prendi il potere', cosa: 'Mettila giù', giunta: 'Attaccala', stanza: 'Cambia la stanza', mostro: st.lotta ? 'Fallo entrare' : 'Sfidalo' }[k] || 'Giocala' : 'Usa questa' : fatto ? fatto[0] : c ? 'Adesso no' : 'Tocca una carta';
  };
  carte.forEach(b => b.onclick = () => { T.tone(520, .05); mem.c = mem.c === b.dataset.c ? null : b.dataset.c; rifai(); });
  ok.onclick = () => {
    const st = fresco(), c = mem.c; if (c && st.mio.m.includes(c) && !no(st, q, c, st.mio)) return domanda(tipo(c), (s, a) => no(s, q, c, s.mio) ? { tardi: 1 } : passi(s, q, c, s.mio, a), a => invia(['g', c, ...a])); if (c && mette(st, c)) return invia(['metti', c]); if (!fatto) return;
    if (fatto[1] === 'scappa') return scappi(invia); if (fatto[1] === 'vinco' && !vincono(st, st.lotta)) return T.vieta(W(loro(st, st.lotta) > noi(st, st.lotta) ? 'Il mostro è <b>più forte</b>.' : 'In parità vince <b>il mostro</b>.')); invia(fatto[1]);
  };
  if (alt) alt.onclick = () => { const l = voci(fresco(), q, invia); if (l.length === 1) return l[0][2](); foglio(`<h3>Cosa puoi fare</h3><div class="pp-lista pz-voci">${l.map(([n, t], i) => `<button class="btn alt" data-v="${i}"><b>${n}</b><span>${t}</span></button>`).join('')}</div>${CHIUDI}`, 'Cosa puoi fare', s => s.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const x = voci(fresco(), q, invia).find(y => y[0] === l[b.dataset.v][0]); x ? x[2]() : tardi(); })); };
  rifai();
};
const inBasso = (st, q, testo) => { const l = voci(st, q, () => {}), t = st.ora; return `<div class="pz-dock">${spiega(testo)}${st.mio.m.length ? griglia(st.mio.m, c => ({ classe: `${no(st, q, c, st.mio) ? '' : 'si'}${st.mio.nuove.includes(c) ? ' nuova' : ''}` })) : '<p class="nota">Non hai carte in mano</p>'}</div><div class="pz-due">${l.length ? `<button class="btn alt" id="alt">${l.length === 1 ? l[0][0] : l[0][0] === 'Chiedi aiuto' ? T.opz.aiuti ? 'Aiuto e altro' : 'Aiuto o fuga' : 'Cosa puoi fare'}</button>` : ''}<button class="btn big" id="ok" disabled></button></div>`; };
const dettagli = (st, q, io) => { const l = [...sono(st, q), ...st.tav[q], ...st.mali[q]], e = st.cfg.grattacielo && st.piano[q] >= 10 ? [...razze(st, q).length ? razze(st, q) : ['umano'], ...classi(st, q)] : []; foglio(`<h3>${nome(st, q)}</h3><p>Piano <b>${st.piano[q]}</b>, forza <b>${st.forze[q]}</b>, <b>${st.quante[q]}</b> cart${st.quante[q] === 1 ? 'a' : 'e'} in mano.</p><p>${chiSono(st, q)}</p>${e.length ? `<p>Dal decimo piano: ${e.map(x => EPICO[x]).join('; ')}.</p>` : ''}${l.length ? elencoC(l, st) : '<p>Addosso non ha ancora niente.</p>'}${CHIUDI}`, st.nomi[q]); };
const ascolta = (el, st0, q) => el.querySelector('.stage').addEventListener('click', e => {
  const x = e.target.closest('[data-chi],[data-m],[data-storia]'); if (!x) return; const st = fresco(), d = x.dataset;
  if (d.chi) return dettagli(st, +d.chi, q); if (d.m && st.lotta) { const y = st.lotta.mostri[d.m]; return y && foglio(`<h3>${nomeC(y.c)}</h3><p>Adesso ha forza <b>${forzaM(st, st.lotta, y)}</b>.</p>${elencoC([y.c, ...y.piu, ...y.cop || []])}${CHIUDI}`, nomeC(y.c)); }
  foglio(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div>${CHIUDI}`, 'Cosa è successo');
});
// [il titolo per chi risponde, cosa leggono gli altri dopo il suo nome]
const TITOLI = {
  prep: ['Preparati', ''], apri: ['Tocca a te!', 'è davanti a una porta'], dopo: ['Tocca a te!', 'è nella stanza'], fine: ['Finisci il turno', 'finisce il turno'], carita: ['Troppe carte in mano', 'ha troppe carte in mano'], lotta: ['Si combatte!', 'combatte'], aiuto: ['Ti chiedono aiuto', 'sta decidendo se aiutare'], ultima: ['Ti metti in mezzo?', ''],
  dividi: ['Scegli i tuoi tesori', 'sceglie i tesori'], posa: ['Un tesoro va buttato', 'butta un tesoro'], canta: ['Chi ti aiuta?', 'sceglie chi aiuta'], fuga: ['Scappa!', 'prova a scappare'], colpo: ['Che sfortuna!', 'ha una sfortuna'], perdi: ['Cosa perdi?', 'sceglie cosa perdere'], troppi: ['Troppi poteri', 'lascia un potere'], salva: ['E chi ti aiutava?', 'decide chi scappa'], scelta: ['Scegli il guaio', 'sceglie il guaio'], prendi: ['Cosa prendi?', 'prende una cosa'], baratto: ['Uno scambio?', 'sta pensando a uno scambio']
};
const quantoManca = (st, L) => loro(st, L) - noi(st, L) + (pari(st, L) ? 0 : 1);
const dadoG = (st, t) => { const x = st.lotta.mostri[t.i], ok = scampato(t), b = t.d ? t.b : fuggi(st, t.chi[0], x), mai = Op(x).mai; return banda(figC(x.c), nomeC(x.c), t.d || t.ok ? ok ? `${nome(st, t.chi[0])} <b>scappa</b>!${Op(x).comunque ? ` Però ${Mo(x)[4].map(guaio).join(' e ')}.` : ''}` : `Preso! ${guai(Mo(x)[4])}` : mai ? `Col dado non si scappa. ${guai(Mo(x)[4])}` : `${Op(x).comunque ? 'Anche se scappi' : 'Se ti prende'}: ${Mo(x)[4].map(guaio).join(' e ')}.`) + (mai && !t.ok ? '' : `<div class="pz-dado ${t.d || t.ok ? ok ? 'si' : 'no' : ''}">${t.d ? `${T.dado(t.d)}${t.b ? `<b>${segnoN(t.b)}</b>` : ''}` : t.ok ? '' : `${T.dado(Math.max(1, Math.min(6, 5 - b)))}<p>Serve <b>${Math.max(1, 5 - b)}</b>${5 - b < 6 ? ' o più' : ''}</p>`}</div>`); };
g.scena = (st, j, capo) => { const [a, b, m] = scena(st, j, capo); return [W(a), W(b), m]; };
const scena = (st, j, capo) => {
  const t = st.ora, k = st.tocca, solo = j === null, q = solo ? k : j, mio = st.mio || { m: [], nuove: [] }, mia = !!t && (solo ? k !== undefined : t.chi.includes(j)); st = { ...st, mio };
  if (st.finita) return T.tavolo.vinta(st, `${st.completa ? '<p class="lead pz-lead">La setta è <b>al completo</b>: vince chi sta più in alto.</p>' : ''}<ul class="pz-gente fine">${st.nomi.map((x, p) => [x, p]).sort((a, b) => st.piano[b[1]] - st.piano[a[1]]).map(([x, p]) => `<li><div class="${st.vince.includes(p) ? 'y' : ''}" style="--p:${st.piano[p]};--t:${cima(st)}"><span>${B(x)}</span><b>${st.piano[p]}</b><i></i><em>${chiSono(st, p)}</em></div></li>`).join('')}</ul>`, capo);
  const f = t.f, L = st.lotta, chi = nome(st, k ?? t.chi[0] ?? st.turno), m = (fn) => (el, manda, nuovo) => { el.querySelector('.stage').classList.add('alto'); ascolta(el, st, q); if (fn) fn(el, manda, nuovo); };
  const ora = st.fine && f === 'ultima' ? '<i class="pz-ore" data-fine></i>' : '', testa = (tua, x) => turno(tua, x, ora || (solo ? (tua ? chi : '') : `piano ${st.piano[q]}`)), mezzo = f === 'fuga' && L ? dadoG(st, t) : f === 'colpo' ? banda(figC(t.c), nomeC(t.c), `${dice(t.c)}${t.da !== undefined ? ` <i>La manda <b>${nome(st, t.da)}</b>.</i>` : ''}${t.dado ? ` <i>Il dado ha fatto <b>${t.dado}</b>.</i>` : ''}`, 'male') : L ? arena(st) : stanza(st, mia), tab = `<div class="pz-tab">${mezzo}${palazzo(st, solo ? -1 : q)}</div>`;
  if (st.fase === 'copri') return [`${testa(false, `Tocca ${aNome(st, k)}`)}${storia(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p></div>${pianB(st)}${tab}`, '<button class="btn big" id="vedi" data-x="vedi">Sono io</button>', m()];
  const cima1 = testa(mia, mia ? TITOLI[f][0] : f === 'prep' ? 'Aspettiamo gli altri' : f === 'ultima' ? L.q === q ? 'Stai per vincere!' : `${nome(st, L.q)} sta per vincere` : `${chi} ${TITOLI[f][1]}`), testina = `${cima1}${storia(st)}${pianB(st)}`;
  const tutto = (testo, fatto) => [`${testina}${f === 'prep' && !mia ? T.contano(st, t.chi, '') : ''}${tab}${mieCose(st, q)}`, inBasso(st, q, testo), m(banco(q, fatto))], CARTA = 'Tocca una <b>carta</b> per sapere cosa fa.';
  // si scelgono n carte tra quelle scoperte
  const prendine = (l, n, testo, tasto, sotto) => [`${testina}<p class="lead pz-lead">${testo}</p>${scelteG(l, { n: Math.min(l.length, 3) || 1, sotto })}`, `<div class="pz-dock">${SP(CARTA)}</div><button class="btn big" id="sc" disabled></button>`, m((el, manda) => scegli(el, st, n, x => x.length < n && n > 1 ? `Scegline ${n - x.length === 1 ? 'una' : n - x.length}` : tasto, x => manda(['c', x])))];
  if (mia) {
    if (f === 'prep') return tutto('Tocca una <b>carta</b> e mettila giù. Poi si comincia.', ['Pronto', 'pronto']);
    if (f === 'apri') return tutto(CARTA, ['Apri la porta', 'apri']);
    if (f === 'dopo') return tutto(t.solo ? 'Puoi ancora <b>frugare</b> nella stanza.' : 'Niente mostri: <b>fruga</b>, o sfida un mostro che hai in mano.', ['Fruga nella stanza', 'fruga']);
    if (f === 'fine') { const n = mio.m.length - limite(st, q); return tutto(n > 0 ? `Hai <b>${n === 1 ? 'una carta' : n + ' carte'} di troppo</b>: ${n === 1 ? 'mettila giù, o la perdi' : 'mettile giù, o le perdi'}.` : 'Metti giù quello che vuoi, poi passa.', ['Fine del turno', 'fine']); }
    if (f === 'lotta') { const v = vincono(st, L), n = quantoManca(st, L); if (!T.opz.aiuti) return tutto(`Vince chi è <b>più forte</b>. In parità, ${pari(st, L) ? 'vinci <b>tu</b>' : 'il <b>mostro</b>'}.`, ['Combatti!', 'vinco']); return tutto(v ? 'Sei in vantaggio: puoi <b>combattere</b>.' : n === 1 && noi(st, L) === loro(st, L) ? 'In parità vince il <b>mostro</b>: ti manca 1.' : `Per vincere ti manca <b>${n}</b>: ${L.aiuto === undefined && !solitaria(st, L) ? 'gioca una carta, chiedi aiuto o scappa' : 'gioca una carta, o scappa'}.`, v ? ['Combatti!', 'vinco'] : ['Scappa', 'scappa']); }
    if (f === 'fuga') { const fatto = t.d || t.ok || Op(L.mostri[t.i]).mai; return tutto(!fatto ? 'Tira il dado, e speriamo.' : scampato(t) ? 'Ce l\'hai fatta!' : 'Se hai qualcosa che ti salva, è <b>adesso</b>.', fatto ? ['Avanti', 'avanti'] : ['Tira il dado', 'tira']); }
    if (f === 'colpo') return tutto('Se hai qualcosa che la annulla, è <b>adesso</b>.', ['Pazienza', 'ok']);
    if (f === 'ultima') {
      if (solo && t.io === undefined) return [`${testa(true, 'Qualcuno si mette in mezzo?').replace(`<span>${chi}</span>`, '')}${storia(st)}<div class="pz-tab">${arena(st)}</div>${listaP(st, t.chi)}`, '<button class="btn big" id="ok" data-x="nessuno">Nessuno</button>', m((el, manda) => el.querySelectorAll('.pz-lista [data-q]').forEach(b => b.onclick = () => manda(['io', +b.dataset.q])))];
      const vince = L.mostri.reduce((n, x) => n + (Op(x).piani || 1), st.piano[L.q] + so(st, 'piani')) >= cima(st); return tutto(`${nome(st, L.q)} sta per vincere${vince ? ' <b>la partita</b>' : ''}: hai una carta per impedirlo?`, [solo ? 'Basta così' : 'Va bene così', 'passo']);
    }
    if (f === 'carita') { const meno = altri(st, q).some(p => st.piano[p] < st.piano[q]), n = t.n; return prendine(mio.m, n, `${n === 1 ? 'Una carta va' : `<b>${n} carte</b> vanno`} ${meno ? 'a chi sta <b>più in basso</b>' : '<b>buttate</b>'}.`, meno ? n === 1 ? 'Regala questa' : 'Regala queste' : n === 1 ? 'Butta questa' : 'Butta queste'); }
    if (f === 'dividi') return prendine(st.bottino, t.n, `${chi} ha aiutato: ${t.n === 1 ? '<b>un tesoro</b>' : `<b>${t.n} tesori</b>`}.`, t.n === 1 ? 'Prendi questo' : 'Prendi questi');
    if (f === 'posa') return prendine(mio.frutto || [], t.n, `Ne hai uno di troppo: scegli cosa <b>buttare</b>.`, 'Butta'); if (f === 'perdi') return prendine(t.l, t.n, 'Scegli cosa <b>perdere</b>.', 'Perdi questo'); if (f === 'troppi') { const s = stile(tipo(t.l[0])); return prendine(t.l, 1, `${s ? 'Adesso' : `Al piano <b>${st.piano[q]}</b>`} tieni al massimo <b>${regge(st, q, s)}</b>: quale lasci?`, 'Lascia questo'); } if (f === 'prendi') return prendine(t.l, 1, t.morto ? `${nome(st, t.da)} ci è rimasto secco: prendi <b>una sua cosa</b>.` : `Prendi una cosa ${aNome(st, t.da)}.`, 'Prendi questo');
    if (f === 'salva') return [`${testina}${tab}${mieCose(st, q)}`, `<div class="pz-dock">${spiega(`Porti via anche <b>${nome(st, t.p)}</b>, o tira il dado?`)}</div><div class="pz-due"><button class="btn alt" id="no" data-x="no">Tira il dado</button><button class="btn big" id="ok" data-x="si">Scappa anche ${nome(st, t.p)}</button></div>`, m()];
    if (f === 'canta') return [`${testina}${listaP(st, t.l, p => `forza <b>${st.forze[p]}</b>`)}`, '', m((el, manda) => el.querySelectorAll('.pz-lista [data-q]').forEach(b => b.onclick = () => { el.querySelectorAll('.pz-lista button').forEach(x => { x.disabled = true; }); manda(['q', +b.dataset.q]); }))];
    if (f === 'scelta') return [`${testina}<div class="pz-tab">${palazzo(st, q)}</div>${mieCose(st, q)}`, t.l.map((e, i) => `<button class="btn alt pz-guaio" data-x="${i ? 'due' : 'uno'}"><span>${maiu(guaio(e))}</span></button>`).join(''), m()];
    if (f === 'aiuto') return [`${testina}<div class="pz-tab">${arena(st)}</div>${mieCose(st, q)}`, `<div class="pz-dock">${spiega(`${nome(st, L.q)} ti dà <b>${t.n === 0 ? 'niente' : t.n === 1 ? 'un tesoro' : t.n + ' tesori'}</b>. Insieme fate <b>${noi(st, { ...L, aiuto: q })}</b>.`)}</div><div class="pz-due"><button class="btn alt" id="no" data-x="no">No</button><button class="btn big" id="ok" data-x="si">Ti aiuto</button></div>`, m()];
    if (f === 'baratto') { const una = (c, x) => `<div><h4>${x}</h4>${c ? cartaG(c, { nome: true }) : '<p class="nota">Niente</p>'}</div>`; return [`${testina}<div class="pz-patto">${una(t.mia, `${nome(st, t.da)} dà`)}${una(t.sua, solo ? `${chi} dà` : 'Tu dai')}</div>${elencoC([t.mia, t.sua].filter(Boolean), st)}`, '<div class="pz-due"><button class="btn alt" id="no" data-x="no">No</button><button class="btn big" id="ok" data-x="si">Va bene</button></div>', m()]; }
  }
  return tutto(f === 'prep' ? 'Aspetta che siano <b>tutti pronti</b>.' : L && f !== 'fuga' ? T.opz.aiuti ? 'Le carte che <b>brillano</b> le puoi giocare anche tu.' : 'Vuoi metterti in mezzo? Tocca una <b>carta</b>.' : CARTA, null);
};
const guida = l => `<div class="tv-guida pz-guida">${l.map(([f, n, d]) => `<div><div class="pz-c">${fig(f)}</div><p><strong>${n}</strong>${d}</p></div>`).join('')}</div>`, diGruppo = (o, e, i) => Object.entries(o).filter(([, x]) => !x[i] || e[x[i]]).map(([id, x]) => [id, x[0], x[1]]);
const GRADI = Object.keys(POT).filter(id => !stile(id));
g.regole = e => {
  const n = e.grattacielo ? 20 : e.cima || 10;
  return W(`${D.STORIA ? `<p>${D.STORIA}</p>` : ''}<ol><li>Partite dal primo piano. Vince chi arriva per primo al piano <b>${n}</b>.</li>
    <li>Nel tuo turno <b>apri una porta</b>. C'è un mostro? Si combatte. Una sfortuna? Te la becchi. Altro? La carta è tua.</li>
    <li>Se non c'era un mostro puoi <b>frugare</b>: peschi una carta coperta. Oppure <b>sfidi</b> un mostro che hai in mano.</li>
    <li>La tua forza è il tuo <b>piano</b> più i tuoi <b>oggetti</b>. Se è più alta di quella del mostro vinci: sali di un piano e prendi i <b>tesori</b>.</li></ol>
    <h4>In lotta</h4><ol><li>Non ce la fai? <b>Chiedi aiuto</b>: le forze si sommano, ma vuole la sua parte di tesori. Sale solo chi combatteva.</li>
    <li>Gli altri possono mettersi <b>in mezzo</b>: rendere il mostro più forte, mandarne un altro, o darti una mano.</li>
    <li>Se scappi tiri il dado: con <b>5 o 6</b> ti salvi. Se no il mostro ti prende, e c'è scritto cosa succede.</li>
    <li>In parità vince il <b>mostro</b>.</li><li>All'ultimo piano si arriva solo <b>battendo un mostro</b>.</li></ol>
    <h4>Le porte</h4>${guida([[D.ESEMPI[0], 'I mostri', 'Forza in alto. Se li hai in mano, li puoi sfidare quando vuoi tu.'], ['ascensore', 'Le sfortune', 'Dietro la porta capitano a te. Se le hai in mano le mandi a chi vuoi, <b>quando vuoi</b>.'], ...GRADI.length ? [[MISTO ? GRADI[0] : D.ESEMPI[2], 'I poteri', 'Le stelle dicono il <b>grado</b>. La somma dei gradi non può superare il tuo <b>piano</b>.']] : [], [D.ESEMPI[1], 'Le aggiunte', 'Rendono un mostro più forte, o più debole, durante una lotta.'], ['errante', 'Le sorprese', 'Dicono loro quando si giocano.']])}
    <h4>I tesori</h4>${guida([[D.ESEMPI[3], 'Gli oggetti', 'Uno in testa, uno addosso, uno ai piedi, e <b>due mani</b>. Ne porti uno solo grande.'], [D.ESEMPI[4], 'Si usano una volta', 'Anche nelle lotte degli altri.'], ['mongolfiera', 'Sali di un piano', 'Subito, quando vuoi. Ma non sull\'ultimo.']])}
    ${Object.keys(RAZZE).length ? `<h4>Le razze</h4><p>Chi non ne ha una è <b>umano</b>.</p>${guida(diGruppo(RAZZE, e, 4))}` : ''}${Object.keys(CLASSI).length ? `<h4>I mestieri</h4>${guida(diGruppo(CLASSI, e, 4))}` : ''}${REGOLE ? REGOLE(e) : ''}${GRADI.length ? `<h4>I poteri</h4><p>Se scendi e non ci stanno più, ne <b>lasci uno</b>. Due uguali non servono.</p>${guida(GRADI.filter(k => !POT[k][5] || e[POT[k][5]]).map(k => [k, POT[k][0], dice(k)]))}` : ''}<h4>Carte speciali</h4>${guida(diGruppo(EXTRA, e, 3))}
    <h4>Nel tuo turno, fuori dalla lotta</h4><ol><li>Metti giù razza, mestiere e <b>oggetti</b>.</li><li><b>Vendi</b> oggetti: ogni 1000 monete sali di un piano.</li><li><b>Scambia</b> gli oggetti con gli altri, o regalali.</li></ol>
    <h4>A fine turno</h4><ol><li>In mano tieni <b>5 carte</b>. Quelle di troppo vanno a chi sta più in basso. Se sei tu, le butti.</li></ol>
    <h4>Chi ci resta secco</h4><ol><li>Tiene il piano, la razza e il mestiere. Il resto se lo prendono gli altri, <b>una carta a testa</b>.</li><li>Al suo turno torna con <b>otto carte nuove</b>.</li></ol>
    ${e.pianerottoli ? `<h4>I pianerottoli</h4><p>Ce n'è sempre uno, e vale per <b>tutti</b>. L'ascensore lo cambia.</p>${guida(Object.entries(PIANI).map(([k, x]) => [k, ...x]))}` : ''}${e.grattacielo ? `<h4>Dal decimo piano</h4><p>Apri <b>due porte</b> per volta, e chi sei conta di più.</p>${guida(Object.entries(EPICO).filter(([k]) => k in RAZZE || k in CLASSI).filter(([k]) => !NOMI[k][4] || e.inquilini).map(([k, x]) => [k, NOMI[k][0], maiu(x) + '.']))}<p>Gli umani hanno ${EPICO.umano}.</p>` : ''}${e.scuderia ? '<h4>Cavalcature e aiutanti</h4><p>Una cavalcatura e un aiutante a testa. L\'aiutante si può <b>buttare</b> per scappare da tutti i mostri.</p>' : ''}${e.veloce ? `<h4>${ESPANSIONI.veloce[0]}</h4><p>${ESPANSIONI.veloce[1]}.</p>` : ''}`);
};
if (MISTO) return g;
// se si è acceso qualcosa degli altri palazzi, fa tutto lo stesso gioco con quelle carte dentro
const fatti = {}, ACCESE = [...DENTRO.flatMap(([, , l]) => l.map(x => x[0])), ...Object.keys(ESPANSIONI)], solo = {};
g.motore = cfg => { if (!DENTRO.some(([, , l]) => l.some(([k]) => cfg[k]))) return g; const k = ACCESE.filter(x => cfg[x]).join(); return fatti[k] ||= T.palazzo(mescola(D, cfg)); };
['privato', 'mancano', 'mossa', 'scena', 'regole'].forEach(n => { solo[n] = g[n]; g[n] = (x, ...a) => { const m = g.motore(n === 'regole' ? x : x.cfg); return (m === g ? solo : m)[n](x, ...a); }; });
solo.inizia = g.inizia; g.inizia = (cfg, ...a) => { const m = g.motore(cfg); return (m === g ? solo : m).inizia(cfg, ...a); };
Object.defineProperty(g, 'rules', { get: () => { const v = T.scena.vista(); return g.regole(v && v.st && v.st.piano ? v.st.cfg : { cima: +(T.get(g.id, {}).cima || 10), ...ESP.leggi() }); } });
T.scena.gioco(g); return g;
};
// ---- i palazzi mescolati (l'utente, 2026-12-27: «giocare tutto insieme e allo stesso tempo niente insieme»). Di ogni gioco si può accendere tutto (con_noi) o un pacchetto solo.
// mescola(A, cfg): i dati di A con le carte accese degli altri. Due carte uguali valgono doppio, come a mettere insieme due scatole; se hanno lo stesso nome in codice
// ma sono cose diverse, la seconda diventa nome_gioco. I gruppi di mostri che si chiamano tra loro restano separati
const PALAZZI = ['palazzo', 'noi', 'setta', 'antimostri'].filter(k => T.data[k]), PACCHI = { palazzo: ['vicini', 'inquilini', 'scuderia', 'imbrogli'], noi: ['luna', 'super'], setta: ['follie', 'sotto'], antimostri: ['arti', 'stanze', 'furgoni'] };
const mescola = (A, cfg) => {
  // dov'è scritta l'espansione di una carta, categoria per categoria; se è una parola è sempre quella
  const DOVE = { RAZZE: 4, CLASSI: 4, EXTRA: 3, POT: 5, MOSTRI: 5, MOSTRI2: 'vicini', SFORTUNE: 2, SFORTUNE2: 'vicini', PIU: 9, PORTE: 3, COSE: 5, COSE2: 'vicini', CAVALLI: 0, AIUTI: 3, USA: 4, LIVELLI: 9, ALTRI: 9, STANZE: 'stanze', GIUNTE: 4 };
  const io = A.GIOCO.id, R = { ...A, MISTO: 1, STILI: 0, FLOTTA: cfg.furgoni, NOMI: {}, FIG: {}, DIZ: {}, DOPPI: {}, SA: {}, GRUPPI: [], CHIEDE: {}, COSAFA: {}, MALI: {}, FOLLIE: {}, PIANI: {}, EPICO: {} }, dove = {}, regole = [], primo = {};
  Object.keys(DOVE).forEach(k => { R[k] = {}; });
  PALAZZI.forEach(X => {
    const D = T.data[X], tutto = X === io || !!cfg['con_' + X], primoG = R.GRUPPI.length, nuovi = {}, mie = [];
    const c1 = (k, x) => { const d = DOVE[k], e = k === 'CAVALLI' ? X === 'palazzo' ? 'scuderia' : 'furgoni' : typeof d === 'string' ? d : typeof x === 'string' ? undefined : x[d]; return e ? !!cfg[e] : tutto; };
    Object.keys(DOVE).forEach(k => Object.entries(D[k] || {}).forEach(([id, x]) => { if (!c1(k, x)) return; const w = dove[id], n = typeof x === 'string' ? x : x[0]; if (w && !(w[0] === k && (w[1] === n || ['gemello', 'spiriti', 'cambior'].includes(id)))) nuovi[id] = id + '_' + X; mie.push([k, id, x, n]); }));
    const cambia = v => typeof v === 'string' ? nuovi[v] || v : Array.isArray(v) ? v.map(cambia) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, y]) => [nuovi[k] || k, cambia(y)])) : v;
    // le cose che valgono solo tra le carte del gioco da cui vengono: il gruppo di mostri, e gli stili
    const segna = (k, x) => { if (typeof x === 'string') return x; const y = cambia(x), i = { MOSTRI: 3, MOSTRI2: 3, COSE: 4, COSE2: 4, POT: 2, EXTRA: 4 }[k], o = i && y[i]; if (!o) return y; y[0] = x[0]; y[i] = { ...o, ...o.spettro && { spettro: o.spettro + primoG }, ...o.spettri && { contro: primoG + 1 }, ...D.STILI && (k === 'POT' || k === 'EXTRA' && o.gradi) && { stile: 1 } }; return y; };
    const carte = (D.PAROLE || []).filter(p => ['carte', 'stili', 'furgoni'].includes(p[2]));
    mie.forEach(([k, id, x, n]) => { const j = nuovi[id] || id; if (R[k][j]) { R.DOPPI[j] = (R.DOPPI[j] || 1) + 1; if (X === io) R.FIG[j] = [X, id]; return; } R[k][j] = segna(k, x); dove[id] ||= [k, n]; R.FIG[j] = [X, id]; if (carte.length) R.DIZ[j] = carte; });
    [...Object.entries(D.RAZZE), ...Object.entries(D.CLASSI || {})].forEach(([id, x]) => { R.NOMI[nuovi[id] || id] ||= x; });
    Object.entries(D.SA || {}).forEach(([k, l]) => l.forEach(id => { const j = nuovi[id] || id; if (mie.some(y => y[1] === id && ['RAZZE', 'CLASSI', 'POT'].includes(y[0])) && !(R.SA[k] ||= []).includes(j)) R.SA[k].push(j); }));
    ['CHIEDE', 'COSAFA', 'MALI', ...tutto ? ['PIANI', 'EPICO'] : []].forEach(k => { R[k] = { ...cambia(D[k] || {}), ...R[k] }; });
    Object.entries(D.FOLLIE || {}).forEach(([id, x]) => { R.FOLLIE[nuovi[id] || id] = [x[0], { ...x[1], ...x[1].spettri && { contro: primoG + 1 } }, ...x.slice(2)]; });
    Object.keys(D.PIANI).forEach(id => { R.FIG[id] ||= [X, id]; });
    if (D.UNO) R.UNO = primoG + D.UNO; R.GRUPPI.push(...D.GRUPPI || ['Uno <b>spettro</b>']);
    if (mie.length && D.REGOLE) regole.push(e => D.REGOLE(e, tutto)); primo[X] = mie.length;
  });
  // un oggetto o un potere per chi in questa partita non c'è non serve a nessuno
  ['COSE', 'POT'].forEach(k => Object.entries(R[k]).forEach(([id, x]) => { const s = ((k === 'POT' ? x[2] : x[4]) || {}).solo; if (s && s !== 'umano' && !(s in R.RAZZE) && !(s in R.CLASSI)) delete R[k][id]; }));
  if (R.PORTE.spiriti && R.SA.notte.length > 1) R.PORTE.spiriti = [R.PORTE.spiriti[0], `Salgono di un piano: ${T.elenco(R.SA.notte.map(id => `<b>${R.NOMI[id][3]}</b>`))}. Subito.`, ...R.PORTE.spiriti.slice(2)];
  // le parole: quelle di casa, e quelle che tornano ancora con le carte che ci sono
  const POT = Object.values(R.POT), CAV = Object.keys(R.CAVALLI), va = { casa: X => X === io, nomestieri: X => X === io && !Object.keys(R.CLASSI).length, norazze: X => X === io && !Object.keys(R.RAZZE).length, nostrega: X => X === io && !R.CLASSI.strega, stili: () => POT.length > 0 && POT.every(x => x[2].stile), furgoni: () => CAV.length > 0 && CAV.every(id => R.FIG[id][0] === 'antimostri'), sempre: X => primo[X] > 0 };
  R.PAROLE = PALAZZI.flatMap(X => (T.data[X].PAROLE || []).filter(p => va[p[2]] && va[p[2]](X)));
  R.REGOLE = e => regole.map(f => f(e)).join(''); return R;
};
PALAZZI.forEach(k => T.palazzo(T.data[k]));
