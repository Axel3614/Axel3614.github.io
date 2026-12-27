{
// Canaglie dello spazio (0.40.0, nove espansioni dalla 0.41 alla 0.50; fino alla 0.71.0 si chiamava Guerra di polpette, e l'id è rimasto quello): ruoli segreti, distanze, colpi e schivate. La meccanica è quella della scatola coi ruoli del
// Far West (docs/espansioni.md, punto 3); lo spazio, i nomi e i testi sono nostri.
// Motore: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se deve aspettare qualcuno (st.ora), RISP[f]
// legge la risposta. Quando la coda è vuota chi è di turno gioca (fase 'turno'). Le mani, i ruoli e il mazzo stanno in st.segreto.
const { RUOLI, QUANTI, SEMI, CARTE, MAZZO, DOPPIA, BUIO, GIOCATTOLI, APILE, TRENINO, VAGONI, VAGONI_USA, FERMATE, LOCO, OGGETTI, TIPI, TIPI2, TIPI3, TIPI4, TIPI5, TIPI6, TIPI7, SERATA, SCENA, FINALI, SHOW, EVENTI, ESPANSIONI, LEGGENDE, IMPRESE } = T.data.polpette;
const { turno: riga, spiega, tocchi } = T.tavolo;
const TUTTI = { ...TIPI, ...TIPI2, ...TIPI3, ...TIPI4, ...TIPI5, ...TIPI6, ...TIPI7 };
const tipo = c => c.slice(0, 2), valore = c => +c.slice(3), genere = c => CARTE[tipo(c)][2], nomeC = c => CARTE[tipo(c)][0];
const daTavola = c => genere(c) !== 'm';

const g = {
  id: 'polpette', aiuti: 'Brillano le carte che puoi giocare e chi hai a tiro', min: 3, max: 8, name: 'Canaglie dello spazio', color: 'coral', meta: 'Da 3 a 8 · ruoli segreti e saette laser',
  icon: T.icon('<circle cx="50" cy="50" r="25"/><path d="M27 60C6 76 2 88 12 90 30 94 98 42 90 24 87 16 78 20 70 28" stroke="currentColor" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="42" cy="42" r="5" fill="var(--bg)"/><circle cx="57" cy="52" r="4" fill="var(--bg)"/>'),
  cosa: 'tengono le carte e il ruolo sul loro'
};
const ESP = T.scena.espansioni(g, Object.entries(ESPANSIONI).map(([k, [n, d]]) => [k, n, d]), {
  pronti: [['spazio:saetta', 'Classico', 'ruoli segreti e saette', []], ['spazio:trecarteoniente', 'Più carte', 'più personaggi e oggetti', ['doppia']], ['spazio:tempestasolare', 'Allarme rosso', 'a ogni giro una sorpresa', ['doppia', 'serata']], ['spazio:buconero', 'Caos', 'solo se la conoscete', ['doppia', 'buio', 'show', 'pile']]],
  liv: { doppia: 1, serata: 1, ombre: 1, scena: 2, buio: 2, negozio: 2, show: 3, pile: 3, treno: 3, leggende: 2 }, img: k => `<em>${T.spazio({ leggende: 'lareginadeglisconti', ombre: 'ologramma', doppia: 'pianetaazzurro', serata: 'tempestasolare', scena: 'duello', buio: 'dietrolaluna', negozio: 'mercato', show: 'zonaradioattiva', pile: 'paccodipile', treno: 'vagonemotore' }[k])}</em>`
});
g.righe = () => ESP.riga();
g.leggi = () => ({ tel: T.on('tel'), ...ESP.leggi() });

// ---- chi c'è, e quanto è lontano. Tutto quello che serve a chi gioca sta nello stato pubblico: funziona anche sul suo telefono
const nome = (st, q) => T.esc(st.nomi[q]);
const lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`;
// in gioco: chi ha ancora vite, o chi è rientrato con un Fantasma davanti (gioca, ma vite non ne perde e non ne riprende)
const conVite = (st, q) => st.vita[q] > 0;
const vagone = c => VAGONI.includes(tipo(c)), spettro = c => ['fn', 'wf'].includes(tipo(c));
const vivo = (st, q) => conVite(st, q) || st.tavola[q].some(spettro);
const vivi = st => st.posti.filter(q => vivo(st, q));   // st.posti: l'ordine a tavola (cambia con «Cambio di posto»)
const dentro = (st, q) => vivo(st, q) || st.ombra === q;   // ombra: chi è uscito e sta giocando il suo turno
const altri = (st, k) => { const i = st.posti.indexOf(k); return [...st.posti.slice(i + 1), ...st.posti.slice(0, i)].filter(q => vivo(st, q)); };
const andato = (st, q) => (st.via || []).includes(q);   // ha chiuso l'app: subisce e basta
const ev = (st, x) => st.evento === x || st.show === x;
const chiE = (st, q) => [].concat(st.copia[q] || st.pers[q]);   // l'Attore ne fa due insieme
const ab = (st, q, x) => chiE(st, q).includes(x) && !ev(st, 'spumante');
const leg = (st, q, x) => !!st.imprese && st.leg[q] && st.pers[q] === x && !ev(st, 'spumante');   // è una leggenda, e sa fare quello
const oggetto = (st, q, id) => st.roba[q].includes(id);
const tav = (st, q) => ev(st, 'scivola') || q !== st.turno && ab(st, st.turno, 'sposa') ? [] : st.tavola[q];
const ha = (st, q, id) => tav(st, q).some(c => tipo(c) === id);
const seme = (st, c) => ev(st, 'cuori') ? 'c' : ev(st, 'picche') ? 'p' : c[2];
const dist = (st, a, b) => {
  if (a === st.turno && st.usi.te || leg(st, a, 'vicina')) return 1;   // il Telecomando, La Vicina leggendaria
  const l = st.posti.filter(q => vivo(st, q) || q === a || q === b), d = Math.abs(l.indexOf(a) - l.indexOf(b));
  return Math.max(1, (ev(st, 'vicini') ? 1 : Math.min(d, l.length - d)) + (drone(st, a) ? 0 : ['se', 'st', 'wo'].filter(x => ha(st, b, x)).length + ab(st, b, 'timida')) + ha(st, a, 'wp') - ['oc', 'bi', 'wo'].filter(x => ha(st, a, x)).length - ab(st, a, 'vicina'));
};
const arma = (st, q) => tav(st, q).find(c => genere(c) === 'a');
// ---- i marchingegni a pile: st.pile[q] = { carta: quante pile, io: quelle addosso }. Si spendono e si ricaricano da sole
const COSTO = { nt: 1, te: 1, dc: 2, sd: 2, bk: 3, as: 3, mg: 3 }, PIU = { sq: 2, rz: 2, zu: 3, cz: 2, nd: 1, rq: 1 }, RIPRENDI = 2;
const aPile = c => APILE.includes(tipo(c)), pileDi = (st, q, c) => st.pile[q][c] || 0;
const giocattoli = (st, q) => st.tavola[q].filter(c => aPile(c) && tipo(c) !== 'rb');   // le pile del Robottino non si toccano
const carica = (st, q) => pileDi(st, q, 'io') + giocattoli(st, q).reduce((a, c) => a + pileDi(st, q, c), 0);
const drone = (st, q) => { const c = arma(st, q); return !!c && tipo(c) === 'dn' && pileDi(st, q, c) > 1; };   // l'ultima pila di un'arma non si usa da sola: se no si butta
const gittata = (st, q) => { const c = arma(st, q); return c ? CARTE[tipo(c)][4] : 1; };

// ---- il convoglio: st.treno = { staz: le fermate, pos: a quale è la locomotiva, vag: i tre vagoni dietro, loco }.
// Il vagone i sta alla fermata pos - 1 - i. Preso uno, quelli dietro vengono avanti e se ne aggiunge uno in coda
const NONMIE = ['ba', 'tg', 'sn', 'fn', 'rb', 'bo', 'wf', 'wp'], mie = (st, q) => tav(st, q).filter(c => !NONMIE.includes(tipo(c)));   // le carte davanti che uno può spendere: non quelle messe lì dagli altri
const fisse = (st, q, no) => mie(st, q).filter(c => 'ba'.includes(genere(c)) && tipo(c) !== no);
const PAGA = {
  cucina: (st, c) => tipo(c) === 'po', ripostiglio: (st, c) => ['ru', 'sp'].includes(tipo(c)), torta: (st, c) => tipo(c) === 'to', pista: (st, c) => tipo(c) === 'sc', soggiorno: (st, c) => 'ba'.includes(genere(c)), terrazzo: (st, c) => valore(c) > 9, corridoio: (st, c) => valore(c) > 1 && valore(c) < 10,
  cantina: (st, c) => seme(st, c) === 'p', giardino: (st, c) => seme(st, c) === 'f', salotto: (st, c) => seme(st, c) === 'q', cameretta: (st, c) => seme(st, c) === 'c', ingresso: () => true, infermeria: () => false
};
const fermata = (st, i, av = 0) => { const R = st.treno; return R.pos + av > R.staz.length ? undefined : R.staz[R.pos - 1 - i + av]; };   // av: 1 se prima lo si fa andare avanti
const quantePaga = (st, k, s) => ab(st, k, 'scroccone') || s === 'infermeria' ? 0 : s === 'ingresso' ? 2 : 1;
const pagabili = (st, k, m, s) => [...m, ...mie(st, k)].filter(c => PAGA[s](st, c));
// davanti a chi va un vagone, se si può scegliere
const metti = (st, k, c) => tipo(c) === 'wp' ? [k, ...altri(st, k)] : tipo(c) === 'wf' ? st.posti.filter(q => (st.tre || q !== st.capo) && q !== st.ombra && !st.tavola[q].some(spettro)) : null;
const sale = (st, k, m, i, av) => {
  const s = st.treno && st.treno.vag[i] && fermata(st, i, av); if (!s || st.usi.vg && !ab(st, k, 'ferroviere') || av && st.usi.av) return false;
  const d = metti(st, k, st.treno.vag[i]); if (d && !d.length) return false;
  return s === 'infermeria' && !ab(st, k, 'scroccone') ? st.vita[k] > 1 : pagabili(st, k, m, s).length >= quantePaga(st, k, s);
};
const prendibili = (st, k, m) => st.treno ? st.treno.vag.flatMap((_, i) => [0, 1].filter(av => sale(st, k, m, i, av)).map(av => [i, av])) : [];
const fermi = (st, k) => st.treno ? st.treno.vag.filter((c, i) => { const d = fermata(st, i) && metti(st, k, c); return fermata(st, i) && (!d || d.length); }) : [];   // quelli del Biglietto omaggio
const BAGAGLI = ['ru', 'sp', 'pe'], TUTTIQ = ['pi', 'fo', 'na', 'bd', 'pk', 'tt', 'bu', 'tr', 'gu', 'ws', 'cq'], NOORDINE = ['nu', 'sb', 'bg', 'tv'];   // contro tutti (La Paciera); quelle che non si possono ordinare o ripetere
// lo scambio: una mia e una sua. Nessuno può restare con due uguali
const entra = (st, q, c, al) => !st.tavola[q].some(y => y !== al && tipo(y) === tipo(c)) && (st.tre || q !== st.capo || tipo(c) !== 'ba' && !spettro(c));
const scambio = (st, k, q, mia) => blu(st, q).filter(b => blu(st, k).some(a => (!mia || a === mia) && tipo(a) !== tipo(b) && entra(st, q, a, b) && entra(st, k, b, a)));

// ---- cosa si può giocare
const MIRA = { po: 'arma', pe: 'arma', sf: 'arma', mi: 'arma', tf: 'uno', pl: 'uno', ce: 'uno', ru: 'uno', th: 'fino2', sp: 'chi', ga: 'chi', ml: 'chi', cr: 'chi', du: 'chi', ll: 'chi', fg: 'chi', ba: 'chi', tg: 'chi', sn: 'chi', fn: 'fuori', oi: 'anche', rb: 'chi', bk: 'chi', as: 'chi', sq: 'chi', nd: 'chi', rz: 'arma', rq: 'arma', el: 'arma', ax: 'chi', sb: 'chi', wn: 'chi', wg: 'chi', wa: 'chi', wt: 'chi' };
const COSA = ['ru', 'sp', 'ga', 'ml', 'cr', 'bk', 'as', 'sq', 'sb', 'wn', 'wg'], ALTRA = ['ll', 'tt', 'ml', 'bt', 'oi', 'mi'], SCHIVA = ['sc', 'ss', 'rf', 'kp', 'pv', 'gr'], SCHIVA_V = ['vl', 'pa', 'cp', 'cc'], RISPOSTE = [...SCHIVA, 'fu', 'sv'];
const ADDOSSO = ['ba', 'tg', 'sn', 'fn', 'rb'], DANNO = 'po pe tf pl ce ll fg sf mi th nd rz rq el ax'.split(' ');   // si mettono davanti a un altro; tolgono vite
const vale = (st, k, c) => tipo(c) === 'sc' && ab(st, k, 'gemella') ? 'po' : tipo(c) === 'nu' && st.marrone ? tipo(st.marrone) : tipo(c);
const cose = (st, q) => [...(st.quante[q] ? ['m'] : []), ...st.tavola[q]];   // m: una a caso dalla mano
const coseDi = (st, id, q, k, mia) => id === 'sb' ? scambio(st, k, q, mia) : id === 'wn' ? st.tavola[q].filter(vagone) : id === 'bk' ? st.quante[q] ? ['m'] : [] : id === 'as' || id === 'sq' ? st.tavola[q] : cose(st, q);   // cosa si può prendere con quella carta
const snob = (st, q, c) => c && genere(c) === 'm' && valore(c) > 10 && ab(st, q, 'snob');   // solo le carte contro uno solo
const immune = (st, q, c) => c && genere(c) === 'm' && seme(st, c) === 'q' && (ab(st, q, 'schizzinoso') || oggetto(st, q, 'cal'));
const ferito = (st, q) => conVite(st, q) && st.vita[q] < st.max[q];
const bersagli = (st, k, id, c) => (MIRA[id] === 'anche' ? vivi(st).filter(q => ferito(st, q)) : MIRA[id] === 'fuori' ? st.posti.filter(q => !vivo(st, q) && q !== st.ombra) : altri(st, k)).filter(q =>
  (MIRA[id] !== 'arma' || dist(st, k, q) <= gittata(st, k)) && (MIRA[id] !== 'uno' || dist(st, k, q) === 1) && (MIRA[id] !== 'fino2' || dist(st, k, q) < 3) && (!COSA.includes(id) || coseDi(st, id, q, k).length) && (id !== 'po' && id !== 'mi' || st.quante[q] || !ha(st, q, 'wv')) && (!inPiu(st, id, q) || st.quante[k] > 1) && (id !== 'du' || !ha(st, q, 'wc')) && (id !== 'ax' || st.tavola[q].length) && (!DANNO.includes(id) || conVite(st, q)) &&
  (q === k || !immune(st, q, c) && !snob(st, q, c)) && (id !== 'ba' || st.tre || q !== st.capo) && (!ADDOSSO.includes(id) || !st.tavola[q].some(x => tipo(x) === id)));
const inPiu = (st, id, q) => id === 'po' && leg(st, q, 'timida');   // La Trasparente leggendaria: per tirarle si butta anche un'altra carta
const vicini = (st, a, k) => altri(st, a).filter(q => q !== k && conVite(st, q) && dist(st, a, q) === 1);   // Strike: il secondo colpito
const polpettaSi = (st, k) => !ev(st, 'discorso') && (st.tirate < (ev(st, 'razione') ? 2 : 1) + (st.usi.nt ? 1 : 0) + (arma(st, k) && tipo(arma(st, k)) === 'dg' ? 1 : 0) || ab(st, k, 'bambino') || !!arma(st, k) && tipo(arma(st, k)) === 'ca');
const tuttoPo = (st, k) => ev(st, 'sfida') || leg(st, k, 'gemella') || !!arma(st, k) && tipo(arma(st, k)) === 'lm';   // ogni carta vale come Saetta
const altraVa = (st, k, id, c) => id !== 'mi' || vale(st, k, c) === 'po' || tuttoPo(st, k);
// m: la mano di chi gioca (serve al Polpettone, che vuole una Saetta)
const va = (st, k, c, m) => {
  const id = vale(st, k, c), t = genere(c);
  if (st.seme && seme(st, c) !== st.seme) return false;
  if (t !== 'm') return !ev(st, 'pieno') && (ADDOSSO.includes(id) ? bersagli(st, k, id, c).length > 0 : !st.tavola[k].some(x => tipo(x) === id));
  if (RISPOSTE.includes(id) || id === 'nu') return false;
  if (id === 'bg') return fermi(st, k).length > 0;
  if (ALTRA.includes(id) && st.quante[k] < 2) return false;
  if (['po', 'sf', 'mi', 'el', 'ax'].includes(id)) return polpettaSi(st, k) && bersagli(st, k, id, c).length > 0 && (id !== 'mi' || !m || m.some(y => y !== c && altraVa(st, k, id, y)));
  if (id === 'to') return ferito(st, k) && vivi(st).length > 2 && !ev(st, 'dieta');
  if (id === 'br') return vivi(st).some(q => ferito(st, q));
  if (id === 'bt' || id === 'ug' || id === 'zu') return ferito(st, k);
  if (id === 'cq') return altri(st, k).some(q => Object.values(st.pile[q]).some(n => n > 0));
  if (id === 'bd') return altri(st, k).some(q => conVite(st, q) && !immune(st, q, c));
  if (id === 'tt' || id === 'pk') return altri(st, k).some(q => (id === 'tt' ? cose(st, q).length : st.quante[q]) && !immune(st, q, c));
  return !MIRA[id] || bersagli(st, k, id, c).length > 0;
};
const bagaglio = (st, k, come) => come === 'pe' && ev(st, 'discorso') ? [] : bersagli(st, k, come);
// le carte preparate davanti a sé, i marchingegni e i vagoni da buttare
const vaT = (st, k, c) => {
  const id = tipo(c);
  if (COSTO[id]) return id !== 'sd' && tav(st, k).includes(c) && pileDi(st, k, c) >= COSTO[id] && (id === 'nt' ? !st.usi.nt && st.tirate > 0 && !polpettaSi(st, k) && !ev(st, 'discorso') && st.quante[k] > 0 : id === 'te' ? !st.usi.te : id === 'mg' ? ferito(st, k) : !MIRA[id] || bersagli(st, k, id).length > 0);
  if (VAGONI_USA.includes(id)) return tav(st, k).includes(c) && (id === 'wb' ? BAGAGLI.some(y => bagaglio(st, k, y).length) : id === 'wm' ? st.ultime.length > 0 : id === 'ws' ? altri(st, k).some(q => st.tavola[q].length) : id === 'we' ? !st.bis : id === 'wn' || (id !== 'wa' || st.treno.resto > 0) && bersagli(st, k, id).length > 0);
  if (genere(c) !== 'v' || st.fresche.includes(c) || SCHIVA_V.includes(id) || !tav(st, k).includes(c)) return false;
  return id === 'ge' ? ferito(st, k) : !MIRA[id] || bersagli(st, k, id).length > 0;
};
// con le pile una carta fa di più: quante volte si può (nd e rq: quante altre persone)
const piuMax = (st, k, id, c, su) => {
  const n = PIU[id] && Math.floor(carica(st, k) / PIU[id]); if (!n) return 0;
  return id === 'sq' || id === 'rz' ? 1 : id === 'zu' ? Math.min(n, st.max[k] - st.vita[k] - 1) : id === 'cz' ? n : Math.min(n, bersagli(st, k, id, c).filter(q => q !== su).length);
};
const piuVa = (st, k, id, c, su, x) => !x || (Array.isArray(x) ? ['nd', 'rq'].includes(id) && x.length <= piuMax(st, k, id, c, su) && new Set(x).size === x.length && x.every(q => q !== su && bersagli(st, k, id, c).includes(q)) : !['nd', 'rq'].includes(id) && Number.isInteger(x) && x > 0 && x <= piuMax(st, k, id, c, su));
// con cosa si risponde: [carta, m dalla mano o t dal tavolo]. t: il compito
// scappare da una carta giocata contro di sé, mai da una Saetta
const fuga = (st, q, m, t) => !t || t.bang || !t.c || genere(t.c) !== 'm' ? [] : m.filter(c => tipo(c) === 'fu' || t.f !== 'colpo' && ab(st, q, 'avvocato') && SCHIVA.includes(tipo(c))).map(c => [c, 'm']);
const schivate = (st, q, m, t) => {
  const nudo = t && t.nudo, l = m.filter(c => SCHIVA.includes(tipo(c)) && !(tipo(c) === 'sc' && ab(st, q, 'grosso')) || !nudo && (tipo(c) === 'po' && (ab(st, q, 'gemella') || ev(st, 'sfida')) || ab(st, q, 'ballerina') || leg(st, q, 'gemella')));
  // r: la Capriola che con due pile torna in mano
  return [...l.map(c => [c, 'm']), ...l.filter(c => tipo(c) === 'kp' && carica(st, q) >= RIPRENDI).map(c => [c, 'r']), ...(nudo ? [] : tav(st, q)).filter(c => SCHIVA_V.includes(tipo(c)) && !(q === st.turno && st.fresche.includes(c)) || tipo(c) === 'sd' && pileDi(st, q, c) >= COSTO.sd || tipo(c) === 'wb' || ha(st, q, 'wu') && fisse(st, q, 'wu').includes(c)).map(c => [c, 't']), ...fuga(st, q, m, t).filter(([c]) => !l.includes(c))];
};
const lanci = (st, q, m, t) => [...m.filter(c => tipo(c) === 'po' || tipo(c) === 'sc' && ab(st, q, 'gemella') || leg(st, q, 'gemella')).map(c => [c, 'm']), ...(ha(st, q, 'wl') && !st.usi['wl' + q] ? fisse(st, q, 'wl').map(c => [c, 't']) : []), ...fuga(st, q, m, t)];
// Lo Scaricabarile: con quali carte può mandare la saetta a un altro
const scarica = (st, q, m, t) => ab(st, q, 'scaricabarile') && t && t.f === 'colpo' && t.bang && t.c && !t.nudo && vicini(st, q, t.da).length ? m.filter(c => seme(st, c) === seme(st, t.c)) : [];
// ---- la bottega: si paga in gemme. La Scatola misteriosa e il Complice valgono come una carta a scelta (come)
const COME = { bot: ['po', 'to', 'ru'], com: ['du', 'bu', 'sp'] };
const prezzo = (st, k, id) => Math.max(0, OGGETTI[id][2] - (ab(st, k, 'sconti') && !st.usi.sc ? 1 : 0));
const suOggetto = (st, k, id, come) => id === 'bic' ? vivi(st).filter(q => ferito(st, q)) : id === 'ric' ? altri(st, k).filter(q => conVite(st, q) && (st.tre || q !== st.capo) && !oggetto(st, q, 'ric')) : come === 'po' ? bersagli(st, k, 'pe') : ['ru', 'sp', 'du'].includes(come) ? bersagli(st, k, come) : null;
const oggettoVa = (st, k, id, come) => {
  if (COME[id]) return come ? COME[id].includes(come) && (come === 'bu' || (come === 'to' ? ferito(st, k) : suOggetto(st, k, id, come).length > 0)) : COME[id].some(y => oggettoVa(st, k, id, y));
  return id === 'bic' || id === 'ric' ? suOggetto(st, k, id).length > 0 : id === 'oro' ? conVite(st, k) : id === 'rum' ? ferito(st, k) : id === 'uni' || !oggetto(st, k, id);
};
// Il Pappagallo: l'ultima carta giocata in questo turno si può ripetere?
const ripetibile = (st, k) => { const f = st.fatta; return !!f && !NOORDINE.includes(f.id) && (MIRA[f.id] ? bersagli(st, k, f.id).includes(f.x.su) : !['to', 'ug', 'bt'].includes(f.id) || ferito(st, k)); };
// quello che si può fare nel proprio turno oltre a giocare una carta: [chiave, nome, cosa fa, quante carte si buttano, quali]
const azioni = (st, k, m) => {
  const l = [], po = m.filter(c => vale(st, k, c) === 'po'), davanti = altri(st, k).some(q => st.tavola[q].length);
  if (ab(st, k, 'goloso') && m.length > 1 && ferito(st, k)) l.push(['goloso', 'Butta due carte', 'Riprendi una vita', 2]);
  if (ab(st, k, 'stuntman') && st.vita[k] > 1) l.push(['stuntman', 'Perdi una vita', 'Peschi due carte', 0]);
  if (ab(st, k, 'giocoliere') && !st.usi.g && m.length > 1 && bersagli(st, k, 'pe').length) l.push(['giocoliere', 'Butta due carte', 'Valgono una saetta in più', 2]);
  if (ab(st, k, 'rigattiere') && (st.usi.r || 0) < 2 && m.some(c => 'ba'.includes(genere(c)))) l.push(['rigattiere', 'Butta una carta che resta', 'Ne peschi due', 1]);
  const usi = st.usi, tiro = !ev(st, 'discorso') && bersagli(st, k, 'pe').length > 0, so = st.soldi[k];
  if (tuttoPo(st, k) && m.length && polpettaSi(st, k) && tiro) l.push(['guantone', 'Tira una carta qualsiasi', 'Vale come una Saetta', 1]);
  if (ab(st, k, 'fioraia') && !usi.f && tiro && m.some(c => seme(st, c) === 'f')) l.push(['fioraia', 'Tira una carta di ♣', 'Vale una saetta in più', 1]);
  if (ab(st, k, 'batterista') && !usi.b && po.length && !ev(st, 'discorso')) l.push(['batterista', 'Saetta a tutti', 'Butti una Saetta e colpisci tutti gli altri', 1]);
  if (ab(st, k, 'pappagallo') && po.length && ripetibile(st, k)) l.push(['pappagallo', `Ripeti «${CARTE[st.fatta.id][0]}»`, 'Butti una Saetta', 1]);
  if (ab(st, k, 'mercante') && !usi.s && m.length && suAz(st, k, 'mercante').length) l.push(['mercante', 'Dai una carta a uno', 'Gliene prendi due a caso', 1]);
  if (ab(st, k, 'zione') && !usi.z && m.length) l.push(['zione', 'Fai un Bottino', 'Butti una carta qualsiasi', 1]);
  if (st.treno && ab(st, k, 'macchinista') && !usi.m) l.push(['macchina', 'Fai partire il convoglio', 'Va avanti di una fermata', 0]);
  if (ha(st, k, 'wl') && !usi['wl' + k] && polpettaSi(st, k) && tiro && fisse(st, k, 'wl').length) l.push(['letto', 'Tira una carta 📌', 'Vagone letto: vale come una Saetta', 0]);
  if (st.cfg.pile) {
    if (ab(st, k, 'elettricista') && !usi.e && m.length) l.push(['elettro', 'Butta una carta', 'Prendi due pile', 1]);
    if (ab(st, k, 'ladropile') && !usi.l && suAz(st, k, 'ladro').length) l.push(['ladro', 'Ruba una pila', 'A chi vuoi', 0]);
    if (ab(st, k, 'tecnologico') && !usi.t && tiro && carica(st, k) > 1) l.push(['tecno', 'Spendi due pile', 'Spari una saetta in più', 0]);
    if (ab(st, k, 'previdente') && !usi.v && pileDi(st, k, 'io') && giocattoli(st, k).some(c => pileDi(st, k, c) < 4)) l.push(['previ', 'Sposta due pile', 'Dalle tue ai marchingegni', 0]);
  }
  if (st.cfg.negozio) {
    if (m.some(c => tipo(c) === 'to') && !ev(st, 'dieta')) l.push(['vendi', 'Vendi una Medicina', 'Prendi una gemma', 1]);
    if (oggetto(st, k, 'set') && so && (usi.p || 0) < 2) l.push(['set', 'Setaccio', 'Una gemma: peschi una carta', 0]);
    if (ab(st, k, 'furbetto') && so && (usi.q || 0) < 2) l.push(['furbetto', 'Paga una gemma', 'Peschi una carta', 0]);
    if (ab(st, k, 'riccone') && so > 1 && tiro) l.push(['riccone', 'Paga due gemme', 'Spari una saetta in più', 0]);
    if (ab(st, k, 'curioso') && so > 1) l.push(['curioso', 'Paga due gemme', 'Prendi il primo oggetto coperto', 0]);
    if (oggetto(st, k, 'zai') && so > 1 && ferito(st, k)) l.push(['zai', 'Zaino', 'Due gemme: riprendi una vita', 0]);
  }
  if (tiro && (leg(st, k, 'goloso') && usi.cur && !usi.gr || leg(st, k, 'bambino') && !usi.imp)) l.push(['gratis', 'Saetta gratis', leg(st, k, 'goloso') ? 'Hai ripreso una vita' : 'Al posto di un\'impresa', 0]);
  if (leg(st, k, 'vicina') && !usi.bo && (m.some(c => 'ba'.includes(genere(c))) || fisse(st, k).length) && suAz(st, k, 'borsetta').length) l.push(['borsetta', 'Butta una carta 📌', 'Vale come Calamita', 1]);
  if (ev(st, 'rosa') && !usi.x && altri(st, k).length > 1) l.push(['rosa', 'Cambia posto', 'Con chi ti sta prima, che salta un turno', 0]);
  if (ev(st, 'dorotea') && !usi.d && altri(st, k).some(q => st.quante[q])) l.push(['dorotea', 'Comando io', 'Fai giocare una carta a un altro', 0]);
  if (ev(st, 'gag') && suAz(st, k, 'gag').length) l.push(['gag', 'Ha parlato!', 'Chi ha parlato perde una vita', 0]);
  if (ev(st, 'mira') && po.length > 1 && polpettaSi(st, k) && bersagli(st, k, 'pe').length) l.push(['mira', 'Mira doppia', 'Due saette insieme: servono due schivate', 2]);
  if (ev(st, 'rimbalzo') && po.length && polpettaSi(st, k) && davanti) l.push(['rimbalzo', 'Di rimbalzo', 'Spara una saetta a una carta davanti a uno', 1]);
  return l;
};
const buonaPer = (st, k, a, c) => ['rigattiere', 'borsetta'].includes(a) ? 'ba'.includes(genere(c)) : ['mira', 'rimbalzo', 'batterista', 'pappagallo'].includes(a) ? vale(st, k, c) === 'po' : a === 'fioraia' ? seme(st, c) === 'f' : a === 'vendi' ? tipo(c) === 'to' : true;
// a chi va una mossa speciale, se va a qualcuno
const suAz = (st, k, a) => a === 'ladro' ? pileDi(st, k, 'io') < 4 ? altri(st, k).filter(q => carica(st, q)) : [] : a === 'borsetta' ? bersagli(st, k, 'ru') : ['gratis', 'tecno', 'giocoliere', 'mira', 'guantone', 'fioraia', 'riccone', 'letto'].includes(a) ? bersagli(st, k, 'pe') : a === 'rimbalzo' ? altri(st, k).filter(q => st.tavola[q].length) : ['mercante', 'dorotea'].includes(a) ? altri(st, k).filter(q => st.quante[q]) : a === 'gag' ? altri(st, k).filter(q => conVite(st, q)) : null;

// ---- le leggende: st.imprese = [{ id, s: { chi: quante stelle } }], st.fama[q] le stelle che restano da mettere, st.leg[q] chi lo è già.
// Quasi tutte si contano da sole mentre si gioca; quelle della Crocevia (IMPRESE[id][4]) si fanno anche dal loro foglio
const vittime = (st, k) => altri(st, k).filter(q => st.leg[q] && conVite(st, q) && (st.vita[q] > 1 || leg(st, k, 'cannone')));
const puoi = (st, k, id) => { const x = !!st.imprese && !st.usi.imp && k === st.turno && conVite(st, k) && st.imprese.find(y => y.id === id); return !!x && (st.leg[k] ? !st.usi['no' + id] && vittime(st, k).length > 0 : st.fama[k] > 0 && !x.s[k]); };
const nuovaImpresa = st => { const S = st.segreto; if (!S.imprese.length) { S.imprese = T.shuffle(S.fatte); S.fatte = []; } const id = S.imprese.pop(); if (id) st.imprese.push({ id, s: {} }); return id; };
const viaImpresa = (st, x) => { st.imprese = st.imprese.filter(y => y !== x); st.segreto.fatte.push(x.id); };
const stelle = (st, k, x, n) => {
  x.s[k] = n; st.fama[k] -= n; st.suono = 'si'; if (st.fama[k]) return;
  st.leg[k] = true; st.vita[k] = Math.max(st.vita[k], Math.min(3, st.max[k])); dillo(st, `👑 ${lui(st, k)} è una *leggenda*!`);
};
// chi è di turno ha appena fatto la cosa id: è un'impresa? Prima di pescare valgono solo le prime due
const impresa = (st, id) => {
  const k = st.turno; if (!puoi(st, k, id) || !['gira', 'rinuncia'].includes(id) && st.coda.some(t => t.f === 'pesca')) return;
  if (st.leg[k]) { if (!st.coda.some(t => t.f === 'colpaccio')) st.coda.unshift({ f: 'colpaccio', q: k, id }); return; }
  const n = Math.min(2, st.fama[k]); st.usi.imp = 1; dillo(st, `${lui(st, k)} fa l'impresa «${IMPRESE[id][0]}» ${'⭐'.repeat(n)}`); stelle(st, k, st.imprese.find(y => y.id === id), n);
};
const buttate = (st, l) => st.imprese && l.forEach(c => { if (genere(c) === 'a') impresa(st, 'arma'); if (tipo(c) === 'to') impresa(st, 'torta'); if (tipo(c) === 'sc') impresa(st, 'nuda'); });   // le carte di mano buttate da chi è di turno
const sparita = (st, c) => { if ('ba'.includes(genere(c))) impresa(st, 'blu'); if (genere(c) === 'a') impresa(st, 'arma'); };   // una carta davanti a qualcuno
// quelle che si fanno dal foglio: con quali carte (null: nessuna da scegliere)
const siFa = (st, k, id, m) => !IMPRESE[id][4] || !puoi(st, k, id) ? [] : id === 'mano' ? [null] : id === 'blu' ? fisse(st, k) : m.filter(c => tipo(c) === { copia: st.usi.ug, torta: 'to', nuda: 'sc' }[id]);

// ---- le carte
const conta = st => { const S = st.segreto; st.quante = S.mani.map(m => m.length); st.mazzo = S.mazzo.length; st.cima = S.scarti[S.scarti.length - 1] || null; st.scoperte = ev(st, 'scoperte') ? S.mani.map(ordina) : null; if (st.treno) { riempi(st); st.treno.resto = S.vagoni.length; st.ultime = S.scarti.slice(-3); st.marrone = S.scarti.findLast(c => genere(c) === 'm' && tipo(c) !== 'nu') || null; } return true; };
const dillo = (st, t) => { if (st.segna || !st.diario.length) { st.diario.push([]); st.segna = false; if (st.diario.length > 12) st.diario.shift(); } st.diario[st.diario.length - 1].push(t); };
// i vagoni buttati vanno in fondo ai loro; presi da qualcuno restano davanti, mai in mano
const butta = (st, ...c) => { for (const y of c) if (vagone(y)) st.segreto.vagoni.unshift(y); else st.segreto.scarti.push(y); };
const monta = (st, q, c) => { if (tipo(c) === 'wf' && q === st.capo && !st.tre) q = altri(st, q)[0]; st.tavola[q].push(c); };
const dai = (st, q, ...c) => { for (const y of c) if (vagone(y)) monta(st, q, y); else st.segreto.mani[q].push(y); };
const riempi = st => { const S = st.segreto; while (st.treno.vag.length < 3 && S.vagoni.length) st.treno.vag.push(S.vagoni.pop()); };
const una = st => {
  const S = st.segreto;
  if (ev(st, 'avanzi') && S.scarti.length) return S.scarti.pop();
  if (!S.mazzo.length) { S.mazzo = T.shuffle(S.scarti); S.scarti = []; }
  return S.mazzo.pop();
};
const prendi = (st, q, n) => { let p = 0; for (let c; p < n && (c = una(st)); p++) st.segreto.mani[q].push(c); return p; };
const leva = (l, c) => { const i = l.indexOf(c); if (i < 0) return false; l.splice(i, 1); return true; };
const carte = n => n === 1 ? 'una carta' : `${n} carte`;
const cartaDetta = c => `*${{ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[valore(c)] || valore(c)}${SEMI[c[2]][0]}*`;
// una pila alla volta: prima quelle addosso, poi dal marchingegno più carico
const spendi = (st, q, n) => { const P = st.pile[q]; while (n-- > 0) { if (P.io) P.io--; else { const c = giocattoli(st, q).filter(y => P[y]).sort((a, b) => P[b] - P[a])[0]; if (c) P[c]--; } } };
// le pile nuove vanno al marchingegno più scarico; se sono pieni, o non ce n'è, restano addosso
const ricarica = (st, q, n) => {
  if (!st.cfg.pile) return; const P = st.pile[q];
  while (n-- > 0) { const c = giocattoli(st, q).filter(y => pileDi(st, q, y) < 4).sort((a, b) => pileDi(st, q, a) - pileDi(st, q, b))[0]; if (!c || ab(st, q, 'collaudatore') && (P.io || 0) < 2) P.io = Math.min(4, (P.io || 0) + 1); else P[c] = (P[c] || 0) + 1; }
};
// i marchingegni scarichi si buttano, il Robottino scoppia; chi non c'è più davanti a uno non ha più pile
const scariche = st => st.posti.forEach(q => {
  const P = st.pile[q];
  for (const c of Object.keys(P)) {
    if (c !== 'io' && !st.tavola[q].includes(c)) { delete P[c]; continue; }
    if (P[c] > 0) continue;
    delete P[c]; if (c === 'io') continue;
    leva(st.tavola[q], c); butta(st, c);
    if (tipo(c) !== 'rb') { dillo(st, `*${nomeC(c)}* di ${lui(st, q)} è scarica: si butta`); continue; }
    dillo(st, `Il robottino di ${lui(st, q)} *scoppia*!`); ferisci(st, q, 2); if (!st.finita) st.suono = 'boom';
  }
});
// «si gira una carta»: con l'Indovina e col Quadrifoglio se ne gira una in più e vale la migliore
const gira = (st, q, buona) => {
  const S = st.segreto, l = [], pre = S.uscita, giro = () => { for (let i = 1 + ab(st, q, 'lotto') + oggetto(st, q, 'fer'); i--;) { const c = una(st); if (c) l.push(c); } }, mv = tav(st, q).find(c => tipo(c) === 'mv');
  if (pre) { S.uscita = null; l.push(pre); } else giro();   // pre: l'ha già scelta La Zia del lotto leggendaria
  while (mv && pileDi(st, q, mv) > 0 && l.length && !l.some(buona)) { st.pile[q][mv]--; dillo(st, `La moviola: ${l.map(cartaDetta).join(' e ')} non vale, se ne gira un'altra`); butta(st, ...l.splice(0)); giro(); }
  const z = vivi(st).find(y => ab(st, y, 'collezionista') && st.segreto.mani[y].length < 6), c = l.find(buona) || l[0]; st.e = c ? { girata: c } : st.e;
  if (z !== undefined) S.mani[z].push(...l); else if (pre && leg(st, st.turno, 'lotto')) S.mani[st.turno].push(...l); else butta(st, ...l);
  impresa(st, 'gira');
  return { ok: l.some(buona), c: l.map(cartaDetta).join(' e ') || 'niente' };
};
// una carta di q: dalla mano a caso, o quella davanti
const bottino = (st, q, cosa) => { const m = st.segreto.mani[q]; if (cosa === 'm') return m.length ? m.splice(T.rnd(m.length), 1)[0] : undefined; return leva(st.tavola[q], cosa) ? cosa : undefined; };
const cura = (st, q, n) => { const p = Math.min(n, st.max[q] - st.vita[q]); if (conVite(st, q) && p > 0) { st.vita[q] += p; if (q === st.turno) { st.usi.cur = 1; impresa(st, 'cura'); } return p; } return 0; };
// è stata usata una Medicina: c'è chi ci guadagna
const tortaUsata = (st, q) => vivi(st).forEach(y => { if (ab(st, y, 'buongustaia')) prendi(st, y, 1); if (y !== q && ab(st, y, 'limonaia') && ferito(st, y)) st.coda.push({ f: 'sorso', q: y }); });
const caramelle = (st, q, n) => { st.soldi[q] += n; };
// Il Geloso: chi gli tocca le carte si becca una saetta
const offeso = (st, q, da) => { if (q !== da && ab(st, q, 'geloso')) { dillo(st, `${lui(st, q)} si offende`); st.coda.unshift({ f: 'colpo', da: q, chi: [da], c: null }); } };

// Il Rimborso: un altro ti prende o ti fa buttare una carta, e ne peschi una
const rimborso = (st, q, da) => { if (q !== da && vivo(st, q) && ha(st, q, 'rm')) { prendi(st, q, 1); dillo(st, `Il rimborso: ${lui(st, q)} pesca una carta`); } };

// ---- vite perse, chi esce, chi vince
const ferisci = (st, q, n, da = null) => {
  if (!conVite(st, q) || st.finita) return;
  const S = st.segreto, m = S.mani[q], tanti = vivi(st).length > 2, h = altri(st, q).find(y => !andato(st, y) && !st.usi['sv' + y] && S.mani[y].some(c => tipo(c) === 'sv'));
  // chi ha «Ti salvo io» decide prima che la vita se ne vada (una volta per turno: poi non glielo si chiede più)
  if (h !== undefined) { st.coda.unshift({ f: 'salvo', chi: [h], per: q, n, da }); return; }
  st.vita[q] -= n; st.suono = 'no'; st.colpiti = [...(st.colpiti || []), q];
  dillo(st, `${lui(st, q)} perde ${n > 1 ? `${n} vite` : 'una vita'}`);
  if (st.imprese && da === st.turno && da !== q) { const f = st.usi.fer = [...new Set([...(st.usi.fer || []), q])]; if (f.length > 1) impresa(st, 'due'); }
  if (q === st.turno && st.vita[q] > 0) impresa(st, 'vita');
  if (st.cfg.negozio) { if (da !== null && da !== q) caramelle(st, da, n); if (ab(st, q, 'piagnone')) caramelle(st, q, n); }
  if (st.vita[q] <= 0 && ab(st, q, 'gatto')) {
    const x = gira(st, q, c => seme(st, c) !== 'p'); dillo(st, `Sette vite? ${x.c}${x.ok ? ': resta in gioco!' : ''}`);
    if (!x.ok) return esce(st, q, da);
    st.vita[q] = 1; prendi(st, q, 1);
  }
  for (let c; st.vita[q] <= 0 && tanti && !ev(st, 'dieta') && (c = m.find(x => tipo(x) === 'to'));) { leva(m, c); butta(st, c); st.vita[q] += ab(st, q, 'pasticciere') ? 2 : 1; dillo(st, 'si salva con una *Medicina*'); tortaUsata(st, q); if (ab(st, q, 'pronta') && q !== st.turno) prendi(st, q, 1); }
  while (st.vita[q] <= 0 && oggetto(st, q, 'zai') && st.soldi[q] > 1) { st.soldi[q] -= 2; st.vita[q]++; dillo(st, 'si salva con lo *Zaino*'); }
  while (st.vita[q] <= 0 && ab(st, q, 'goloso') && m.length > 1) { butta(st, bottino(st, q, 'm'), bottino(st, q, 'm')); st.vita[q]++; dillo(st, 'butta due carte e resta in gioco'); }
  if (st.vita[q] <= 0) return esce(st, q, da);
  if (ab(st, q, 'assunta')) { const x = leg(st, q, 'assunta') ? 2 * n : n; prendi(st, q, x); dillo(st, `pesca ${carte(x)}`); }
  if (oggetto(st, q, 'sti')) prendi(st, q, n);
  if (oggetto(st, q, 'tal')) caramelle(st, q, n);
  if (ab(st, q, 'dispetto') && da !== null && da !== q) for (let i = 0; i < n; i++) { const c = bottino(st, da, 'm'); if (c) { m.push(c); dillo(st, `prende una carta ${alui(st, da)}`); } }
  if (ab(st, q, 'vendicativa') && da !== null && da !== q && dentro(st, da)) { const x = gira(st, q, c => 'cq'.includes(seme(st, c))); dillo(st, `La vendetta di ${lui(st, q)}: ${x.c}`); if (x.ok) st.coda.push({ f: 'colpo', da: q, chi: [da], c: null }); }
};
// la Saetta con l'elastico: finito il colpo, può tornare in mano
const elastico = (st, t) => { if (!t.elastico || st.finita || !dentro(st, t.da)) return; t.elastico = 0; const x = gira(st, t.da, c => valore(c) > 10), si = x.ok && leva(st.segreto.scarti, t.c); if (si) st.segreto.mani[t.da].push(t.c); dillo(st, `L'elastico: ${x.c}${si ? ', torna indietro!' : ''}`); };
// uno viene colpito: la Taglia fa pescare chi ha tirato, la Frusta fa buttare una carta
const centra = (st, t, q) => {
  const da = t.da, c = t.bang && da !== null && ha(st, q, 'tg'), a = t.f === 'colpo' && da !== null && da !== undefined && dentro(st, da) && arma(st, da);
  ferisci(st, q, t.danni || 1, da ?? null); elastico(st, t);
  if (t.c && da !== q && leg(st, q, 'dispetto') && conVite(st, q) && leva(st.segreto.scarti, t.c)) { st.segreto.mani[q].push(t.c); dillo(st, `${lui(st, q)} si tiene *${nomeC(t.c)}*`); }
  if (c && dentro(st, da)) { prendi(st, da, 1); dillo(st, `${lui(st, da)} pesca una carta: c'era il cartello`); }
  if (a && tipo(a) === 'sg' && vivo(st, q) && !st.finita) { const l = st.coda.find(y => y.f === 'lascia' && y.poi === 'sg'); if (!l) st.coda.push({ f: 'lascia', chi: [q], n: 1, poi: 'sg' }); else if (!l.chi.includes(q)) l.chi.push(q); }
};
const PREDA = { a: 'g', g: 'i', i: 'a' };   // in tre: a chi dà la caccia ognuno
const esce = (st, q, da) => {
  const S = st.segreto, r = S.ruoli[q];
  if (leg(st, q, 'erede')) { st.leg[q] = false; st.fama[q] = -1; st.vita[q] = Math.min(4, st.max[q]); dillo(st, `${lui(st, q)} stava per uscire, ma *resta con ${st.vita[q]} vite*. Non è più una leggenda`); return; }
  st.vita[q] = 0; st.palesi[q] = r; st.primoFuori ??= q; st.suono = 'tempo';
  dillo(st, `${lui(st, q)} è fuori: era ${r === 'f' ? 'il' : 'un'} *${RUOLI[r][0]}*!`);
  const premio = oggetto(st, q, 'ric'); S.resti.push(...st.roba[q]); st.roba[q] = [];
  const resta = st.tavola[q].filter(c => tipo(c) === 'wf'), roba = [...S.mani[q], ...st.tavola[q].filter(c => !resta.includes(c))], erede = vivi(st).find(x => ab(st, x, 'erede'));
  S.mani[q] = []; st.tavola[q] = resta; st.pile[q] = {}; if (resta.length) dillo(st, 'ma col vagone fantasma resta in gioco');
  if (erede !== undefined) { dai(st, erede, ...roba); if (roba.length) dillo(st, `${lui(st, erede)} prende le sue carte`); } else butta(st, ...roba);
  vivi(st).forEach(x => { if (ab(st, x, 'dottoressa')) cura(st, x, 2); if (ab(st, x, 'cassiere')) prendi(st, x, 2); });
  if (da !== null && da !== q && dentro(st, da)) {
    if (premio) { prendi(st, da, 2); caramelle(st, da, 1); dillo(st, `${lui(st, da)} riscuote la foto: due carte e una gemma`); }
    if (st.tre || r === 'i') { prendi(st, da, 3); dillo(st, `${lui(st, da)} pesca tre carte di premio`); }
    else if (r === 'a' && S.ruoli[da] === 'f') { butta(st, ...S.mani[da], ...st.tavola[da]); S.mani[da] = []; st.tavola[da] = []; dillo(st, `${lui(st, da)} ha mandato via una Guardia: butta tutte le sue carte`); }
  }
  // chi ha vinto?
  const l = st.posti.filter(y => conVite(st, y)), R = S.ruoli, vince = (chi, posti) => { st.finita = true; st.fase = 'fine'; st.ora = null; st.coda = []; st.chi = chi; st.vince = posti; posti.forEach(x => { st.vinte[x]++; }); st.palesi = R.slice(); st.suono = 'vince'; };
  const squadra = lato => st.nomi.map((_, x) => x).filter(x => lato === 'a' ? 'fa'.includes(R[x]) || st.lato[x] === 'a' : R[x] === 'i' || st.lato[x] === 'i');
  if (ev(st, 'ultimo')) { if (l.length < 2) vince('w', l.length ? l : [q]); }
  else if (st.tre) {
    if (da !== null && !st.mancato && PREDA[R[da]] === r) return vince(R[da], [da]);
    st.mancato = true; if (l.length < 2) vince(l.length ? R[l[0]] : r, l.length ? l : [q]);
  } else if (!conVite(st, st.capo)) { if (l.length === 1 && R[l[0]] === 'g') vince('g', l); else vince('i', squadra('i')); }
  else if (!l.some(x => 'ig'.includes(R[x]))) vince('a', squadra('a'));
};

// ---- i turni
const chiedi = (st, t) => {
  st.ora = t; st.tocca = !t.chi ? t.q : st.cfg.tel ? undefined : t.chi[0];
  st.fase = !st.cfg.tel && st.ha !== st.tocca ? 'copri' : t.f;
  return true;
};
const limite = n => n < 6 ? 12 : 8;   // dopo tanti giri arriva mezzanotte: così finisce sempre
const cambia = st => {
  const S = st.segreto, l = st.nomi.length;
  if (FINALI[st.evento]) return;
  const x = st.giro > limite(l) ? null : S.eventi.shift();
  if (!x && st.giro <= limite(l) && !st.conEventi) return;
  st.evento = x || S.finale; st.suono = 'si';
  dillo(st, `Novità: *${EVENTI[st.evento][0]}*!`);
  if (ev(st, 'dottore')) { const m = Math.min(...vivi(st).filter(q => conVite(st, q)).map(q => st.vita[q])); vivi(st).filter(q => st.vita[q] === m).forEach(q => { if (cura(st, q, 1)) dillo(st, `${lui(st, q)} riprende una vita`); }); }
  if (ev(st, 'piatti')) st.coda.push({ f: 'piatti', chi: vivi(st).filter(q => st.tavola[q].some(c => 'ba'.includes(genere(c)))) });
  if (ev(st, 'giro')) st.coda.push({ f: 'giro', q: st.capo });
};
// Spazio pazzo: chi gioca Scorta o Scorta grossa gira l'evento nuovo. L'ultimo resta
const spettacolo = (st, k) => {
  const S = st.segreto; if (!st.cfg.show || st.show === 'ultimo' || !S.show.length) return;
  st.show = S.show.shift(); st.suono = 'si'; dillo(st, `Spazio pazzo: *${EVENTI[st.show][0]}*`);
  const nuovi = l => { const r = T.shuffle(l.map(q => S.ruoli[q])); l.forEach((q, i) => { S.ruoli[q] = r[i]; st.palesi[q] = null; delete st.lato[q]; }); if (l.length) st.coda.unshift({ f: 'ruolo', chi: l }); };
  if (st.show === 'orto') {
    const l = st.posti.filter(q => !conVite(st, q));
    l.forEach(q => { const c = st.tavola[q].find(spettro); if (c) { leva(st.tavola[q], c); butta(st, c); } st.vita[q] = 1; if (st.ombra === q) st.ombra = null; });
    if (l.length) dillo(st, `Rientrano ${l.map(q => lui(st, q)).join(', ')}`);
    if (st.tre) { l.forEach(q => { delete st.lato[q]; }); } else nuovi(l);
  }
  if (st.show === 'elena') { const x = gira(st, k, c => 'cq'.includes(seme(st, c))); dillo(st, `${x.c}: ${x.ok ? 'i ruoli si rimescolano, guardate il vostro' : 'non cambia niente'}`); if (x.ok) nuovi(st.posti.filter(q => conVite(st, q) && q !== st.capo)); }
};
// chi è uscito gioca lo stesso il suo turno? (Chi esce: torna; o un evento). Mai se restano solo Comandante e Traditore
const torna = (st, q) => {
  if (ev(st, 'ritorno') && st.primoFuori === q && !st.rientrato || ev(st, 'fantasmi')) return true;
  const l = st.posti.filter(x => conVite(st, x)), R = st.segreto.ruoli;
  return !!st.cfg.ombre && !ev(st, 'ultimo') && !st.tre && !(l.length === 2 && l.some(x => R[x] === 'g'));
};
const apri = (st, k) => {
  Object.assign(st, { turno: k, tirate: 0, fresche: [], usi: {}, seme: null, deve: null, chiusa: false, giocate: 0, fatta: null });
  if (st.pers[k] !== 'attore') delete st.copia[k];
  if (st.treno && k === st.capo) st.coda.push({ f: 'corsa', q: k });
  st.coda.push(...['inizio', 'bottiglia', 'cena', 'bagno', 'vespa', 'robot', 'copia', 'mano', 'dono', 'mappa', 'pesca'].map(f => ({ f, q: k })));
};
const svuota = (st, q) => { butta(st, ...st.segreto.mani[q], ...st.tavola[q]); st.segreto.mani[q] = []; st.tavola[q] = []; st.pile[q] = {}; st.segreto.resti.push(...st.roba[q]); st.roba[q] = []; };
const passa = st => {
  const S = st.segreto, n = st.nomi.length, v = ev(st, 'contrario') ? -1 : 1, da = st.turno, i0 = st.posti.indexOf(da);
  if (st.ombra !== null) { const o = st.ombra; st.ombra = null; svuota(st, o); }
  st.bis = false;
  // due giri: se chi resta deve saltare, al secondo gioca. Al terzo tocca anche a chi non c'è più, se no il turno torna a chi è uscito
  for (let i = 1; i <= 3 * n; i++) {
    const x = st.posti[((i0 + i * v) % n + n) % n];
    if (x === st.capo) { st.giro++; cambia(st); }
    const corre = () => { if (st.treno && x === st.capo) st.coda.push({ f: 'corsa' }); };   // il convoglio parte anche se lui salta il turno
    if (i > 2 * n ? !vivo(st, x) : andato(st, x) || !vivo(st, x) && !torna(st, x)) { corre(); continue; }
    if (leva(st.salti, x)) { corre(); dillo(st, `${lui(st, x)} salta il turno`); continue; }
    if (!vivo(st, x)) st.ombra = x;
    return apri(st, x);
  }
  apri(st, da);
};
const avanti = st => {
  st.ora = null;
  for (let i = 0; i < 2000; i++) {
    if (st.finita) { st.fase = 'fine'; return conta(st); }
    vivi(st).forEach(q => { const n = ab(st, q, 'sprecona') ? (leg(st, q, 'sprecona') ? 2 : 1) - st.segreto.mani[q].length : 0; if (n > 0 && !st.coda.some(t => t.f === 'duello')) prendi(st, q, n); });
    // un fantasma senza la sua carta se ne va
    st.posti.forEach(q => { if (!dentro(st, q) && (st.segreto.mani[q].length || st.tavola[q].length || st.roba[q].length)) { svuota(st, q); dillo(st, `${lui(st, q)} se ne va di nuovo`); } });
    scariche(st); if (st.finita) continue;
    conta(st);
    const t = st.coda.shift();
    if (t) {
      if (t.chi) t.chi = t.chi.filter(q => t.f === 'ruolo' || vivo(st, q)); else if (t.q !== undefined && !dentro(st, t.q)) continue;
      if (FA[t.f](st, t)) return conta(st);
      continue;
    }
    if (st.chiusa || !dentro(st, st.turno)) { passa(st); continue; }
    st.tocca = st.turno; st.fase = !st.cfg.tel && st.ha !== st.turno ? 'copri' : 'turno';
    return conta(st);
  }
  return conta(st);
};
const tiene = (st, k) => conVite(st, k) ? Math.max(st.vita[k], st.imprese ? 2 : 0, ab(st, k, 'formica') ? 10 : 0, oggetto(st, k, 'cin') ? 8 : 0) : 0;   // quante carte a fine turno
const finisci = (st, k) => {
  if (ev(st, 'susanna') && conVite(st, k) && st.giocate < 3) { dillo(st, `${lui(st, k)} ha giocato ${st.giocate ? carte(st.giocate) : 'zero carte'}: ne servivano tre`); ferisci(st, k, 1); }
  st.coda.push({ f: 'scarta', q: k }, { f: 'vanto', q: k }, { f: 'chiudi', q: k });
};
const fineTurno = (st, k) => { finisci(st, k); return avanti(st); };

// ---- le cose in fila
// un colpo a vuoto: la Pistola al plasma, la Saetta che che torna, La Testarda che pesca
const mancato = (st, t, q) => {
  const S = st.segreto, da = t.da; if (t.f !== 'colpo' || da === null || da === undefined || !dentro(st, da)) return;
  if (t.bang && da === st.turno) impresa(st, 'schivata');
  elastico(st, t); if (t.presa === q && t.c && leva(S.scarti, t.c)) { S.mani[q].push(t.c); dillo(st, `${lui(st, q)} si tiene *${nomeC(t.c)}*`); }
  if (t.bagna && S.mani[q].length) st.coda.push({ f: 'lascia', chi: [q], n: 1, poi: 'pq' });
  if (t.bang && ab(st, da, 'testarda')) prendi(st, da, 1);
  if (t.torna && carica(st, da) >= RIPRENDI && leva(S.scarti, t.c)) { spendi(st, da, RIPRENDI); S.mani[da].push(t.c); dillo(st, `${lui(st, da)} riprende *${nomeC(t.c)}*`); }
};
// La Zia del lotto leggendaria: ogni volta che una carta (che) fa girare una carta a q ne gira due lei, e sceglie. Poi t ricomincia
const sorte = (st, t, q, che) => {
  const S = st.segreto, z = vivi(st).find(y => leg(st, y, 'lotto')); if (z === undefined || t.s || andato(st, z)) return false;
  S.tre = [una(st), una(st)].filter(Boolean); if (S.tre.length < 2) { S.mazzo.push(...S.tre); S.tre = []; return false; }
  t.s = 1; st.coda.unshift(t); return chiedi(st, { f: 'sorte', q: z, per: q, che });
};
const apre = (st, q) => { const x = gira(st, q, c => seme(st, c) === 'c'); dillo(st, `${lui(st, q)} si ripara dietro l'asteroide: ${x.c}${x.ok ? ', schivata!' : ''}`); return x.ok; };
// con lei gli ombrelli si aprono uno alla volta, prima di tutto il resto: t.om[q] dice com'è andata
const ombrelli = (st, t) => {
  if (t.pronto || t.sicuro || t.nudo || !vivi(st).some(y => leg(st, y, 'lotto'))) return false; t.om = t.om || {};
  for (const q of t.chi) if (conVite(st, q) && ha(st, q, 'om') && !immune(st, q, t.c) && !(q in t.om)) { if (!st.segreto.uscita) return sorte(st, t, q, 'om'); t.om[q] = apre(st, q); t.s = 0; }
  return false;
};
// L'Ombrellaio leggendario: una carta giocata contro di lui può non fargli niente
const scudo = (st, q, c) => { if (!c || genere(c) !== 'm' || !leg(st, q, 'ombrellaio')) return false; const x = gira(st, q, y => valore(y) > 10); dillo(st, `La pelle di roccia di ${lui(st, q)}: ${x.c}${x.ok ? ', non gli fa niente' : ''}`); return x.ok; };
// chi non può rispondere viene colpito subito; gli altri scelgono (coi telefoni tutti insieme)
const arriva = (st, t, con) => {
  if (!t.pronto) {
    t.pronto = 1; t.serve = {};
    for (const q of t.chi.slice()) {
      let s = conVite(st, q) ? t.n || 1 : 0;
      if (s && t.da !== q && (immune(st, q, t.c) || t.f === 'nipoti' && ha(st, q, 'wc'))) { dillo(st, `${alui(st, q)} non fa niente`); s = 0; }
      if (s && t.da !== q && !t.sicuro && scudo(st, q, t.c)) { s = 0; mancato(st, t, q); }
      if (t.f === 'colpo' && !t.sicuro && !t.nudo) {
        let o = ha(st, q, 'om') + (ab(st, q, 'ombrellaio') && !leg(st, q, 'ombrellaio')); if (t.om && q in t.om) { o--; if (s && t.om[q] && !--s) mancato(st, t, q); }
        while (o-- > 0 && s > 0) if (apre(st, q) && !--s) mancato(st, t, q);
      }
      if (s > 0) t.serve[q] = s; else t.chi = t.chi.filter(x => x !== q);
    }
  }
  t.chi.filter(q => andato(st, q) || t.sicuro || con(st, q, st.segreto.mani[q], t).length < t.serve[q] && !scarica(st, q, st.segreto.mani[q], t).length).forEach(q => { t.chi = t.chi.filter(x => x !== q); centra(st, t, q); });
  t.chi = t.chi.filter(q => conVite(st, q));
  return !st.finita && t.chi.length > 0 && chiedi(st, t);
};
const pescaNormale = (st, k, n, gia = 0) => {
  const m = st.segreto.mani[k]; let extra = 0;
  for (let i = gia + 1; i <= n + extra; i++) {
    if (!prendi(st, k, 1)) break;
    const c = m[m.length - 1];
    if (i === 2 && ab(st, k, 'fortunato')) { const si = 'cq'.includes(seme(st, c)); dillo(st, `${lui(st, k)} mostra ${cartaDetta(c)}${si ? ': ne pesca un\'altra' : ''}`); if (si) extra = 1; }
    if (i === 2 && ev(st, 'quella')) { st.deve = c; dillo(st, `${lui(st, k)} mostra *${nomeC(c)}*: se può la deve giocare`); }
  }
  return dopoPesca(st, k);
};
const dopoPesca = (st, k) => { if (ev(st, 'cambio')) st.coda.unshift({ f: 'cambio', q: k }); if (ev(st, 'seme')) st.coda.push({ f: 'seme', q: k }); return false; };
// due personaggi della scatola base che nessuno sta facendo
const recita = (st, q) => { const l = Object.keys(TIPI), liberi = l.filter(p => !st.pers.includes(p)); st.copia[q] = T.shuffle(liberi.length > 1 ? liberi : l).slice(0, 2); };
// uno cede delle carte: a un altro (t.a), o si buttano. Quelle di «Carte in tavola» si vedono tutte insieme alla fine
const cede = (st, t, q, l) => { t.carte.push(...l); if (l.length && t.poi !== 'pk') dillo(st, t.a !== undefined ? `${lui(st, q)} dà una carta ${alui(st, t.a)}` : `${lui(st, q)} butta ${l.map(c => `*${nomeC(c)}*`).join(', ')}`); };
// il convoglio va avanti. Al capolinea: prima l'ultima occasione per chi è di turno, poi la locomotiva (eff: quante volte)
const muovi = (st, eff = 1, fino = st.treno.pos + 1) => {
  const R = st.treno, k = st.turno, l = altri(st, k).filter(q => ab(st, q, 'pendolare') && st.segreto.mani[q].length).map(q => ({ f: 'pendo', q })); R.pos = Math.min(fino, R.staz.length);
  if (R.pos === R.staz.length) { dillo(st, 'Il convoglio arriva al *capolinea*'); vivi(st).filter(q => ab(st, q, 'capostazione')).forEach(q => { prendi(st, q, 2); dillo(st, `${lui(st, q)} pesca due carte`); }); l.push({ f: 'capolinea', q: k, eff }); }
  st.coda.unshift(...l);
};
const sali = (st, k, i, su = k) => { const [c] = st.treno.vag.splice(i, 1); riempi(st); monta(st, su, c); st.suono = 'tic'; dillo(st, `${lui(st, k)} prende il *${nomeC(c)}*${su !== k ? ` e lo mette davanti ${alui(st, su)}` : ''}`); };
// x = ['v', quale vagone, 1 se prima lo fa andare avanti, le carte per pagare, davanti a chi]
const prendiVagone = (st, k, x) => {
  const i = +x[1], av = x[2] ? 1 : 0, l = x[3] || [], m = st.segreto.mani[k]; if (!st.treno || !Array.isArray(l) || !sale(st, k, m, i, av)) return false;
  const s = fermata(st, i, av), d = metti(st, k, st.treno.vag[i]), su = x[4] === null || x[4] === undefined ? undefined : +x[4], r = m.slice(), t = mie(st, k), via = [], buone = pagabili(st, k, m, s);
  if (d ? !d.includes(su) : su !== undefined) return false;
  if (l.length !== quantePaga(st, k, s) || !l.every(y => buone.includes(y) && (leva(r, y) || leva(t, y) && via.push(y)))) return false;
  st.segreto.mani[k] = r; via.forEach(y => leva(st.tavola[k], y)); butta(st, ...l); st.usi.vg = 1;
  if (l.length) dillo(st, `${lui(st, k)} paga ${l.map(y => `*${nomeC(y)}*`).join(' e ')}`); else if (s === 'infermeria' && !ab(st, k, 'scroccone')) { st.vita[k]--; dillo(st, `${lui(st, k)} paga con una vita`); }
  if (av) { st.usi.av = 1; muovi(st); }
  sali(st, k, i, su); return true;
};
const capolinea = (st, k, eff) => { const l = []; for (; eff-- > 0;) l.push(st.treno.loco === 'a' ? { f: 'colpo', da: null, chi: [k, ...altri(st, k)], c: null, treno: 1 } : tavolata(st, k)); dillo(st, l.length ? `*${LOCO[st.treno.loco][0]}*: ${LOCO[st.treno.loco][1]}${l.length > 1 ? ', due volte' : ''}` : 'ma non succede niente'); st.coda.unshift(...l, { f: 'riparte' }); };
const tavolata = (st, k, no) => { const fila = [k, ...altri(st, k)].filter(q => q !== no), l = []; for (let i = 0, c; i < fila.length && (c = una(st)); i++) l.push(c); return { f: 'buffet', fila, carte: l }; };
// a turno finito: la Cassetta chiusa, Il Ritardatario
const dopo = (st, k) => { const n = vivo(st, k) ? ha(st, k, 'cs') + ab(st, k, 'ritardatario') : 0; if (n) { prendi(st, k, n); dillo(st, `${lui(st, k)} pesca ${carte(n)} prima di passare`); } };
const piattiDi = (st, t, q) => t.tutte ? st.tavola[q] : blu(st, q);
const FA = {
  corsa: st => { dillo(st, 'Il convoglio va avanti di una fermata'); muovi(st); },
  capolinea: (st, t) => { if (!andato(st, t.q) && prendibili(st, t.q, st.segreto.mani[t.q]).length) return chiedi(st, t); capolinea(st, t.q, t.eff); },
  riparte: st => {
    const S = st.segreto, R = st.treno; S.vagoni = T.shuffle([...S.vagoni, ...R.vag]); R.vag = []; riempi(st);
    R.staz = T.shuffle(Object.keys(FERMATE)).slice(0, Math.max(3, Math.min(8, vivi(st).length))); R.pos = 0; R.loco = R.loco === 'a' ? 'b' : 'a'; dillo(st, 'Il convoglio riparte');
  },
  pendo: (st, t) => st.segreto.mani[t.q].length > 0 && !andato(st, t.q) && chiedi(st, t),
  cena: (st, t) => { const k = t.q; if (!ha(st, k, 'wr') || !ferito(st, k)) return; if (sorte(st, t, k, 'wr')) return true; const x = gira(st, k, c => seme(st, c) === 'c'); if (x.ok) cura(st, k, 1); dillo(st, `Il vagone mensa: ${x.c}${x.ok ? ', una vita in più' : ''}`); },
  mappa: (st, t) => { const S = st.segreto; if (!ha(st, t.q, 'mp') || andato(st, t.q) || ev(st, 'avanzi')) return; S.tre = []; for (let i = 0, c; i < 2 && (c = una(st)); i++) S.tre.push(c); return S.tre.length > 0 && chiedi(st, t); },
  salotto: (st, t) => { if (t.carte.length > 1 && !andato(st, t.q)) return chiedi(st, t); divani(st, t, 0); },
  posta: (st, t) => { if (st.segreto.tre.length) return chiedi(st, t); },
  assalto: (st, t) => { if (!conVite(st, t.q) || !st.tavola[t.q].length) return; if (!andato(st, t.q)) return chiedi(st, t); tenute(st, t, []); },
  robot: (st, t) => {
    const k = t.q, c = tav(st, k).find(x => tipo(x) === 'rb'); if (!c) return; if (sorte(st, t, k, 'rb')) return true;
    const x = gira(st, k, y => 'cq'.includes(seme(st, y))); if (!x.ok) { st.pile[k][c] -= 2; dillo(st, `Il robottino: ${x.c}, *due pile in meno*`); return; }
    const l = senzaRobot(st, k); dillo(st, `Il robottino: ${x.c}, ${l.length ? 'va da un altro' : 'resta lì'}`);
    if (l.length > 1 && !andato(st, k)) return chiedi(st, { f: 'robot', q: k, c });
    if (l.length) passaRobot(st, k, c, T.pick(l));
  },
  vespa: (st, t) => { const k = t.q; if (!ha(st, k, 'sn') || !conVite(st, k)) return; if (sorte(st, t, k, 'sn')) return true; const x = gira(st, k, c => seme(st, c) !== 'p'); dillo(st, `La medusa: ${x.c}${x.ok ? ', non punge' : ', *punge*!'}`); if (!x.ok) ferisci(st, k, 1); },
  mano: (st, t) => { const m = st.segreto.mani[t.q], n = m.length; if (!ev(st, 'valentina') || !n) return; butta(st, ...m.splice(0)); prendi(st, t.q, n); dillo(st, `${lui(st, t.q)} cambia tutta la mano`); },
  dono: (st, t) => { const M = st.segreto.mani; if (ab(st, t.q, 'invidioso')) st.coda.unshift({ f: 'lascia', chi: altri(st, t.q).filter(q => M[q].length > M[t.q].length), n: 1, a: t.q, poi: 'dono' }); },
  lascia: (st, t) => {
    const S = st.segreto; t.carte = t.carte || [];
    for (const q of t.chi.slice()) if (S.mani[q].length <= t.n || andato(st, q)) { const l = []; while (l.length < t.n && S.mani[q].length) l.push(bottino(st, q, 'm')); t.chi = t.chi.filter(y => y !== q); cede(st, t, q, l); }
    if (t.chi.length) return chiedi(st, t);
    if (t.poi === 'pk') {
      dillo(st, `Escono ${t.carte.map(cartaDetta).join(' ')}`);
      if (t.carte.some(c => valore(c) === 14)) dillo(st, 'C\'è un asso: niente da prendere'); else if (dentro(st, t.da)) { st.coda.unshift({ f: 'buffet', fila: [t.da, t.da], carte: t.carte }); return; }
    }
    if (t.a !== undefined && dentro(st, t.a)) S.mani[t.a].push(...t.carte); else butta(st, ...t.carte);
    if (t.poi === 'tr') t.tutti.filter(q => dentro(st, q)).forEach(q => prendi(st, q, 2));
  },
  colletta: (st, t) => {
    if (!t.pronto) { t.pronto = 1; t.chi = t.chi.filter(q => { const no = immune(st, q, t.c); if (no) dillo(st, `${alui(st, q)} non fa niente`); return !no && conVite(st, q) && !scudo(st, q, t.c); }); }
    t.chi.filter(q => andato(st, q) || !st.segreto.mani[q].length).forEach(q => { t.chi = t.chi.filter(y => y !== q); centra(st, t, q); });
    return !st.finita && t.chi.length > 0 && chiedi(st, t);
  },
  // una carta contro uno solo: prima può scappare
  scampo: (st, t) => { if (!dentro(st, t.da)) return; t.c = t.x.c; if (scudo(st, t.q, t.c)) return; if (!andato(st, t.q) && fuga(st, t.q, st.segreto.mani[t.q], t).length) return chiedi(st, t); E[t.id](st, t.da, t.x); },
  salvo: (st, t) => { if (!conVite(st, t.per)) return; if (t.chi.length && !andato(st, t.chi[0]) && !st.usi['sv' + t.chi[0]] && st.segreto.mani[t.chi[0]].some(c => tipo(c) === 'sv')) return chiedi(st, t); ferisci(st, t.per, t.n, t.da); },
  sorso: (st, t) => ferito(st, t.q) && st.segreto.mani[t.q].length > 0 && !andato(st, t.q) && chiedi(st, t),
  usalo: (st, t) => { if (oggettoVa(st, t.q, t.id)) return chiedi(st, t); st.segreto.resti.push(t.id); dillo(st, 'ma adesso non serve'); },
  // Comando io: la carta di per la sceglie chi comanda, e sceglie anche contro chi va
  ordina: (st, t) => {
    const m = st.segreto.mani[t.per], id = vale(st, t.per, t.c); if (!vivo(st, t.per) || !m.includes(t.c)) return;
    if (!nelSuo(st, () => va(st, t.per, t.c, m))) { dillo(st, 'ma adesso non si può giocare'); return; }
    if (NOORDINE.includes(tipo(t.c))) { dillo(st, 'ma quella non si può comandare'); return; }
    if (scelte(st, t.per, id, t.c).filter(y => y !== 'tranne').length) return chiedi(st, t);
    comanda(st, t, {});
  },
  ruolo: (st, t) => t.chi.length > 0 && chiedi(st, t),
  via: st => { apri(st, st.capo); },
  inizio: (st, t) => {
    const k = t.q, S = st.segreto;
    if (!vivo(st, k)) {
      if (ev(st, 'ritorno') && st.primoFuori === k && !st.rientrato) { st.vita[k] = Math.min(2, st.max[k]); st.rientrato = true; st.ombra = null; prendi(st, k, 2); dillo(st, `${lui(st, k)} rientra con ${st.vita[k]} vite!`); return; }
      // il Traditore uscito sta con chi ha più ruoli scoperti; pari: con le Canaglie
      if (S.ruoli[k] === 'g') { const l = st.palesi.filter((r, q) => r && q !== k); st.lato[k] = l.filter(r => 'fa'.includes(r)).length > l.filter(r => r === 'i').length ? 'a' : 'i'; }
      return dillo(st, `${lui(st, k)} torna a dar fastidio per un turno`), false;
    }
    dillo(st, `Tocca ${alui(st, k)}`);
    if (ev(st, 'mezzanotte')) ferisci(st, k, 1);
    if (ev(st, 'quante')) st.coda.unshift(...S.mani[k].map(() => ({ f: 'colpo', da: null, chi: [k] })));
    if (!vivo(st, k)) return;
    if (ev(st, 'mangia') && st.vita[k] > 1 && altri(st, k).some(q => ferito(st, q))) st.coda.unshift({ f: 'mangia', q: k });
    if (ev(st, 'vestito') && S.doppi[k]) st.coda.unshift({ f: 'vestito', q: k });
  },
  bottiglia: (st, t) => {
    const k = t.q, c = tav(st, k).find(x => tipo(x) === 'bo'); if (!c) return; if (sorte(st, t, k, 'bo')) return true;
    const x = gira(st, k, y => !(seme(st, y) === 'p' && valore(y) < 10));
    if (x.ok) {
      const a = altri(st, k).find(q => !st.tavola[q].some(y => tipo(y) === 'bo'));
      if (a !== undefined) { leva(st.tavola[k], c); st.tavola[a].push(c); }
      dillo(st, `La bomba: ${x.c}, non scoppia${a !== undefined ? ` e passa ${alui(st, a)}` : ''}`);
    } else { leva(st.tavola[k], c); butta(st, c); dillo(st, `La bomba: ${x.c}, *scoppia*!`); ferisci(st, k, 3); if (!st.finita) st.suono = 'boom'; }
  },
  bagno: (st, t) => {
    const k = t.q, c = tav(st, k).find(x => tipo(x) === 'ba'); if (!c) return;
    if (st.imprese && !t.no && !andato(st, k) && st.segreto.mani[k].some(y => seme(st, y) === 'c')) return chiedi(st, { f: 'evasione', q: k });
    if (sorte(st, t, k, 'ba')) return true;
    leva(st.tavola[k], c); butta(st, c); const x = gira(st, k, y => seme(st, y) === 'c');
    dillo(st, `${lui(st, k)} è in cella: ${x.c}, ${x.ok ? 'esce!' : 'salta il turno'}`);
    if (!x.ok) { st.coda = [...st.coda.filter(y => y.f === 'colpaccio'), { f: 'vanto', q: k }]; st.chiusa = true; dopo(st, k); }
  },
  copia: (st, t) => st.pers[t.q] === 'attore' && st.giro > 1 && !ev(st, 'spumante') ? chiedi(st, { ...t, f: 'attore' }) : st.pers[t.q] === 'imitatore' && !ev(st, 'spumante') && altri(st, t.q).length > 0 && chiedi(st, { ...t, f: 'imita' }),
  pesca: (st, t) => {
    const k = t.q, S = st.segreto, si = vivo(st, k);
    if (!t.no && si && ev(st, 'bicchierino') && ferito(st, k)) return chiedi(st, { ...t, f: 'bere' });
    if (ev(st, 'rossonero')) return chiedi(st, { f: 'rossonero', q: k });
    let n = !si && ev(st, 'fantasmi') ? 3 : ab(st, k, 'ghiottone') ? 3 : conVite(st, k) && ab(st, k, 'disperato') ? 1 + st.max[k] - st.vita[k] : 2;
    if (ab(st, k, 'spoglio') && !blu(st, k).length) n += 2;
    if (oggetto(st, k, 'pic')) n++; if (ev(st, 'pizze')) n++; if (ev(st, 'vuota')) n = 1;
    if (t.meno === undefined && ab(st, k, 'sportiva') && !ev(st, 'discorso') && bersagli(st, k, 'pe').length) return chiedi(st, { ...t, f: 'tiri', n });
    if (t.meno) { n -= t.meno; if (n < 1) return dopoPesca(st, k); }
    if (t.rin === undefined && si && !andato(st, k) && puoi(st, k, 'rinuncia')) return chiedi(st, { ...t, f: 'rinuncia' });
    if (t.rin && --n < 1) return dopoPesca(st, k);
    if (leg(st, k, 'fortunato') && !ev(st, 'vuota')) { const l = []; if (t.rin) butta(st, ...[una(st)].filter(Boolean)); for (let v = 0, c; v <= 21 && (c = una(st));) { l.push(c); v += valore(c) === 14 ? 11 : Math.min(10, valore(c)); } S.mani[k].push(...l); dillo(st, `${lui(st, k)} pesca ${l.map(cartaDetta).join(' ')}`); return dopoPesca(st, k); }
    if (leg(st, k, 'cuoco')) { S.tre = []; for (let i = 0, c; i <= n && (c = una(st)); i++) S.tre.push(c); return chiedi(st, { f: 'dona', q: k }); }
    if (leg(st, k, 'spazzino') && S.scarti.length && !t.rin) { const c = S.scarti.pop(); S.mani[k].push(c); dillo(st, `${lui(st, k)} prende anche *${nomeC(c)}* dagli scarti`); return pescaNormale(st, k, n); }
    if (ab(st, k, 'babbo') && conVite(st, k)) { const a = altri(st, k).slice(0, 7); S.tre = []; for (let i = 0, c; i < n + a.length && (c = una(st)); i++) S.tre.push(c); if (S.tre.length > n) return chiedi(st, { f: 'regali', q: k, a, n }); S.mani[k].push(...S.tre); S.tre = []; return dopoPesca(st, k); }
    const che = t.rin ? null : ab(st, k, 'cuginetto') && altri(st, k).some(q => S.mani[q].length) ? 'mano' : ab(st, k, 'spazzino') && S.scarti.length ? 'scarti' : ab(st, k, 'cameriere') && altri(st, k).some(q => st.tavola[q].length) ? 'davanti' : null;
    if (che) return chiedi(st, { f: 'prima', q: k, che, n });
    if (ab(st, k, 'cuoco')) { S.tre = []; const via = 1 + !!t.rin; for (let i = 0, c; i < n + via && (c = una(st)); i++) S.tre.push(c); if (S.tre.length > via) return chiedi(st, { f: 'scegli', q: k, via }); S.mani[k].push(...S.tre); S.tre = []; return dopoPesca(st, k); }
    if (ab(st, k, 'venditore')) { S.tre = []; for (let i = 0, c; i < n && (c = una(st)); i++) S.tre.push(c); return S.tre.length ? chiedi(st, { f: 'scegli', q: k, vende: 1 }) : dopoPesca(st, k); }
    return pescaNormale(st, k, n);
  },
  colpo: (st, t) => ombrelli(st, t) || arriva(st, t, schivate),
  // le leggende
  vanto: (st, t) => {
    const k = t.q; if (!st.imprese || st.usi.imp || st.leg[k] || !(st.fama[k] > 0) || !conVite(st, k)) return;
    nuovaImpresa(st); if (st.imprese.length > 4) { const s = x => Object.values(x.s).reduce((a, b) => a + b, 0); viaImpresa(st, st.imprese.slice().sort((a, b) => s(b) - s(a))[0]); }   // via quella con più stelle; pari: la più vecchia
    const l = st.imprese.filter(x => !x.s[k]); if (!l.length) return; if (l.length > 1 && !andato(st, k)) return chiedi(st, t);
    vanta(st, k, l[0]);
  },
  colpaccio: (st, t) => puoi(st, t.q, t.id) && !andato(st, t.q) && chiedi(st, t),
  nipoti: (st, t) => arriva(st, t, lanci),
  duello: (st, t) => {
    const q = t.q, l = q === t.da ? t.a : t.da;
    if (!vivo(st, l) && l !== st.ombra) return;
    if (!andato(st, q) && lanci(st, q, st.segreto.mani[q]).length) return chiedi(st, t);
    persoDuello(st, t, q, l);
  },
  buffet: (st, t) => {
    t.fila = t.fila.filter(q => dentro(st, q));
    if (!t.fila.length || !t.carte.length) { butta(st, ...t.carte); return; }
    t.q = t.fila[0];
    if (t.carte.length === 1 || andato(st, t.q)) { prendiBuffet(st, t, T.rnd(t.carte.length)); st.coda.unshift(t); return; }
    return chiedi(st, t);
  },
  giro: (st, t) => {
    if (andato(st, t.q) || !schivate(st, t.q, st.segreto.mani[t.q]).length) { dillo(st, `${lui(st, t.q)} non ha schivate`); return ferisci(st, t.q, 2), false; }
    return chiedi(st, t);
  },
  piatti: (st, t) => { t.chi.filter(q => andato(st, q) || piattiDi(st, t, q).length < 2).forEach(q => { const c = piattiDi(st, t, q)[0]; if (c) { leva(st.tavola[q], c); butta(st, c); dillo(st, `${lui(st, q)} butta *${nomeC(c)}*`); } }); t.chi = t.chi.filter(q => !andato(st, q) && piattiDi(st, t, q).length > 1 && !(t.fatti || []).includes(q)); return t.chi.length > 0 && chiedi(st, t); },
  scarta: (st, t) => {
    const m = st.segreto.mani[t.q], n = m.length - tiene(st, t.q); if (n <= 0 || t.q === st.ombra) return;
    if (!conVite(st, t.q)) { butta(st, ...m.splice(0)); dillo(st, `${lui(st, t.q)} è un fantasma: butta tutte le carte`); return; }
    t.n = n; return chiedi(st, t);
  },
  mangia: (st, t) => chiedi(st, t), vestito: (st, t) => chiedi(st, t), cambio: (st, t) => st.segreto.mani[t.q].length > 0 && chiedi(st, t), seme: (st, t) => chiedi(st, t),
  rimbalzo: (st, t) => {
    const q = t.q, via = () => { if (leva(st.tavola[q], t.cosa)) { butta(st, t.cosa); dillo(st, `*${nomeC(t.cosa)}* di ${lui(st, q)} vola via`); } };
    if (andato(st, q) || !schivate(st, q, st.segreto.mani[q]).length) return via(), false;
    return chiedi(st, t);
  },
  chiudi: (st, t) => {
    dopo(st, t.q);
    if (st.extra) { st.extra = false; return apri(st, t.q), false; }
    if (ev(st, 'ancora') && !st.bis && vivo(st, t.q)) { const x = gira(st, t.q, c => seme(st, c) === 'c'); dillo(st, `Ancora uno? ${x.c}${x.ok ? `: ${lui(st, t.q)} gioca un altro turno` : ''}`); if (x.ok) { st.bis = true; return apri(st, t.q), false; } }
    if (ab(st, t.q, 'nottambulo') && !st.bis && vivo(st, t.q)) { const x = gira(st, t.q, c => 'cq'.includes(seme(st, c))); dillo(st, `Va avanti? ${x.c}${x.ok ? `: ${lui(st, t.q)} gioca un altro turno` : ''}`); if (x.ok) { st.bis = true; return apri(st, t.q), false; } }
    passa(st);
  }
};
const vanta = (st, k, x) => { dillo(st, `${lui(st, k)} si vanta: «${IMPRESE[x.id][0]}» ⭐`); stelle(st, k, x, 1); };
const divani = (st, t, i) => { const [c] = t.carte.splice(i, 1), a = t.carte[0]; if (c) { monta(st, t.q, c); dillo(st, `${lui(st, t.q)} si tiene il *${nomeC(c)}*`); } if (a) { monta(st, t.a, a); dillo(st, `il *${nomeC(a)}* va ${alui(st, t.a)}`); } };
const tenute = (st, t, l) => { const via = st.tavola[t.q].filter(c => !l.includes(c)); via.forEach(c => leva(st.tavola[t.q], c)); butta(st, ...via); if (via.length) dillo(st, `${lui(st, t.q)} butta ${via.map(c => `*${nomeC(c)}*`).join(', ')}`); st.coda.unshift(...l.map(() => ({ f: 'colpo', da: t.da, chi: [t.q], c: null }))); };
const senzaRobot = (st, k) => altri(st, k).filter(q => !st.tavola[q].some(c => tipo(c) === 'rb'));
const passaRobot = (st, k, c, a) => { const n = pileDi(st, k, c); leva(st.tavola[k], c); delete st.pile[k][c]; st.tavola[a].push(c); st.pile[a][c] = n; dillo(st, `Il robottino passa ${alui(st, a)}`); };
const blu = (st, q) => st.tavola[q].filter(c => 'ba'.includes(genere(c)));
const persoDuello = (st, t, q, l) => { dillo(st, `${lui(st, q)} non ha più saette`); [t.da, t.a].forEach(x => { if (t.usate[x] && ab(st, x, 'pronta') && x !== st.turno && vivo(st, x)) prendi(st, x, t.usate[x]); }); ferisci(st, q, 1, l); };
const prendiBuffet = (st, t, i) => { const [c] = t.carte.splice(i, 1), q = t.fila.shift(); st.segreto.mani[q].push(c); dillo(st, `${lui(st, q)} prende *${nomeC(c)}*`); if (q === st.turno && genere(c) === 'a') impresa(st, 'arma'); };

// ---- le risposte. x arriva da fuori: si controlla sempre
const usa = (st, q, x, l) => {   // una carta di risposta: dalla mano o da davanti
  if (!Array.isArray(x) || x[0] !== 's' || !l.some(([c, d]) => c === x[1] && d === x[2])) return false;
  const lancio = ['nipoti', 'duello'].includes(st.ora.f); if (lancio && x[2] === 't') st.usi['wl' + q] = 1;
  if (x[2] === 'r') spendi(st, q, RIPRENDI); else if (tipo(x[1]) === 'sd' && !lancio && pileDi(st, q, x[1]) >= COSTO.sd) st.pile[q][x[1]] -= COSTO.sd; else { leva(x[2] === 't' ? st.tavola[q] : st.segreto.mani[q], x[1]); butta(st, x[1]); }
  if (['ss', 'vl'].includes(tipo(x[1]))) prendi(st, q, 1);
  if (tipo(x[1]) === 'pv') st.ora.presa = q;
  if (tipo(x[1]) === 'gr') { const y = gira(st, q, c => 'cq'.includes(seme(st, c))); dillo(st, `La pianta grassa: ${y.c}${y.ok && cura(st, q, 1) ? ', una vita in più' : ''}`); }
  if (tipo(x[1]) === 'rf' && st.ora.f === 'colpo' && st.ora.da != null) st.coda.push({ f: 'colpo', da: q, chi: [st.ora.da], c: null });
  if (x[2] === 'm' && ['po', 'sc', 'to'].includes(tipo(x[1])) && ab(st, q, 'pronta') && q !== st.turno && st.ora.f !== 'duello') prendi(st, q, 1);
  return true;
};
// uno ha risposto in un compito per tanti: se mancano gli altri si resta lì
const fatto = (st, t, q) => {
  t.chi = t.chi.filter(x => x !== q && (t.f === 'ruolo' || vivo(st, x)));
  if (!t.chi.length && t.f === 'lascia') st.coda.unshift(t);   // ci sono tutte: si tirano le somme
  if (st.finita || !t.chi.length) return avanti(st);
  if (!st.cfg.tel) return chiedi(st, t), conta(st);
  conta(st); return 'resta';
};
const scappa = (c, t) => tipo(c) === 'fu' || t.f !== 'colpo' && SCHIVA.includes(tipo(c));
const inArrivo = con => (st, t, q, x) => {
  if (x === 'prendo') { centra(st, t, q); return fatto(st, t, q); }
  if (Array.isArray(x) && x[0] === 'd') {
    const m = st.segreto.mani[q], a = +x[2]; if (!scarica(st, q, m, t).includes(x[1]) || !vicini(st, q, t.da).includes(a)) return;
    leva(m, x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta ${cartaDetta(x[1])} e scarica tutto su ${lui(st, a)}`); st.coda.unshift({ ...t, chi: [a], pronto: 0, serve: {}, presa: null }); return avanti(st);
  }
  if (!usa(st, q, x, con(st, q, st.segreto.mani[q], t))) return;
  dillo(st, scappa(x[1], t) ? `${lui(st, q)} se la svigna` : t.f === 'colpo' ? `${lui(st, q)} schiva con *${nomeC(x[1])}*` : `${lui(st, q)} butta una saetta`);
  if (--t.serve[q] > 0) { if (con(st, q, st.segreto.mani[q], t).length < t.serve[q]) { centra(st, t, q); return fatto(st, t, q); } return conta(st), st.cfg.tel ? 'resta' : true; }
  mancato(st, t, q); st.suono = st.suono || 'tic'; return fatto(st, t, q);
};
const nCarte = (st, q, x, n) => { const m = st.segreto.mani[q].slice(); if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || x[1].length !== Math.min(n, m.length) || !x[1].every(c => leva(m, c))) return false; st.segreto.mani[q] = m; return true; };
const RISP = {
  rinuncia: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; st.coda.unshift({ ...t, f: 'pesca', rin: x === 'si' }); if (x === 'si') { dillo(st, `${lui(st, q)} pesca una carta in meno`); impresa(st, 'rinuncia'); } return avanti(st); },
  vanto: (st, t, q, x) => { const y = Array.isArray(x) && x[0] === 'i' && st.imprese.find(z => z.id === x[1] && !z.s[q]); if (!y) return; vanta(st, q, y); return avanti(st); },
  colpaccio: (st, t, q, x) => {
    if (x === 'no') { st.usi['no' + t.id] = 1; return avanti(st); }
    const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1, y = st.imprese.find(z => z.id === t.id); if (!vittime(st, q).includes(a) || !y) return;
    st.usi.imp = 1; viaImpresa(st, y); nuovaImpresa(st); dillo(st, `${lui(st, q)} fa l'impresa «${IMPRESE[t.id][0]}» contro ${lui(st, a)}`); ferisci(st, a, 1, q); return avanti(st);
  },
  evasione: (st, t, q, x) => {
    if (x === 'no') { st.coda.unshift({ f: 'bagno', q, no: 1 }); return avanti(st); }
    if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || seme(st, String(x[1][0])) !== 'c' || !nCarte(st, q, x, 1)) return;
    const c = st.tavola[q].find(y => tipo(y) === 'ba'); leva(st.tavola[q], c); butta(st, c, x[1][0]); dillo(st, `${lui(st, q)} butta ${cartaDetta(x[1][0])} ed esce dalla cella`); return avanti(st);
  },
  sorte: (st, t, q, x) => { const S = st.segreto, i = Array.isArray(x) && x[0] === 'i' ? +x[1] : -1; if (!S.tre[i]) return; [S.uscita] = S.tre.splice(i, 1); butta(st, ...S.tre); S.tre = []; dillo(st, `${lui(st, q)} sceglie la carta per ${lui(st, t.per)}`); return avanti(st); },
  sbircia: (st, t, q, x) => { const S = st.segreto, c = Array.isArray(x) && x[0] === 'c' && Array.isArray(x[1]) && x[1][0]; if (!leva(S.mani[t.a], c)) return; S.mani[q].push(c); dillo(st, `${lui(st, q)} si sceglie una carta ${alui(st, t.a)}`); rimborso(st, t.a, q); pescaNormale(st, q, t.n, 1); return avanti(st); },
  dona: (st, t, q, x) => {
    const S = st.segreto, a = Array.isArray(x) && x[0] === 'd' ? +x[2] : -1;
    if (x !== 'no') { if (!altri(st, q).includes(a) || !leva(S.tre, x[1])) return; S.mani[a].push(x[1]); dillo(st, `${lui(st, q)} regala una carta ${alui(st, a)}`); }
    S.mani[q].push(...S.tre); S.tre = []; dopoPesca(st, q); return avanti(st);
  },
  capolinea: (st, t, q, x) => { if (x === 'no') capolinea(st, q, t.eff); else { if (!Array.isArray(x) || x[0] !== 'v' || !prendiVagone(st, q, x)) return; st.coda.unshift(t); } return avanti(st); },
  pendo: (st, t, q, x) => { if (x !== 'no') { if (!nCarte(st, q, x, 1)) return; butta(st, ...x[1]); prendi(st, q, 1); dillo(st, `${lui(st, q)} cambia una carta`); } return avanti(st); },
  mappa: (st, t, q, x) => { const S = st.segreto; if (x !== 'no') { if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || !leva(S.tre, x[1][0])) return; butta(st, x[1][0]); dillo(st, `${lui(st, q)} guarda il programma e butta *${nomeC(x[1][0])}*`); } S.mazzo.push(...S.tre.reverse()); S.tre = []; return avanti(st); },
  salotto: (st, t, q, x) => { const i = Array.isArray(x) && x[0] === 'i' ? +x[1] : -1; if (!t.carte[i]) return; divani(st, t, i); return avanti(st); },
  posta: (st, t, q, x) => { const S = st.segreto; if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || !leva(S.tre, x[1][0])) return; if (vivo(st, t.a)) S.mani[t.a].push(x[1][0]); else butta(st, x[1][0]); S.mani[q].push(...S.tre); S.tre = []; dillo(st, `${lui(st, q)} dà una carta ${alui(st, t.a)}`); return avanti(st); },
  assalto: (st, t, q, x) => { const l = x === 'no' ? [] : Array.isArray(x) && x[0] === 'c' && Array.isArray(x[1]) ? x[1] : null; if (!l || new Set(l).size !== l.length || !l.every(c => st.tavola[q].includes(c))) return; tenute(st, t, l); return avanti(st); },
  robot: (st, t, q, x) => { const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1; if (!senzaRobot(st, q).includes(a)) return; passaRobot(st, q, t.c, a); return avanti(st); },
  regali: (st, t, q, x) => {
    const S = st.segreto, r = S.tre.slice(); if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || x[1].length !== t.n || !x[1].every(c => leva(r, c))) return;
    S.mani[q].push(...x[1]); S.tre = []; T.shuffle(r).forEach((c, i) => { const a = t.a[i]; if (a !== undefined && vivo(st, a)) S.mani[a].push(c); else butta(st, c); });
    dillo(st, `${lui(st, q)} regala una carta ${t.a.length > 1 ? 'a testa' : alui(st, t.a[0])}`); dopoPesca(st, q); return avanti(st);
  },
  lascia: (st, t, q, x) => { if (!nCarte(st, q, x, t.n)) return; cede(st, t, q, x[1]); return fatto(st, t, q); },
  colletta: (st, t, q, x) => {
    if (x === 'prendo') centra(st, t, q);
    else if (nCarte(st, q, x, 2)) { butta(st, ...x[1]); dillo(st, `${lui(st, q)} butta ${carte(x[1].length)}`); }
    else if (usa(st, q, x, fuga(st, q, st.segreto.mani[q], t))) dillo(st, `${lui(st, q)} se la svigna`);
    else return;
    return fatto(st, t, q);
  },
  scampo: (st, t, q, x) => { if (x === 'prendo') E[t.id](st, t.da, t.x); else if (usa(st, q, x, fuga(st, q, st.segreto.mani[q], t))) dillo(st, `${lui(st, q)} se la svigna`); else return; return avanti(st); },
  salvo: (st, t, q, x) => {
    const m = st.segreto.mani[q], c = m.find(y => tipo(y) === 'sv');
    if (x === 'prendo') { st.usi['sv' + q] = 1; ferisci(st, t.per, t.n, t.da); return avanti(st); }
    if (!Array.isArray(x) || x[0] !== 'v' || !['mazzo', 'mano'].includes(x[1]) || !c) return;
    leva(m, c); butta(st, c); dillo(st, `${lui(st, q)} salva ${lui(st, t.per)}`);
    if (t.n > 1) ferisci(st, t.per, t.n - 1, t.da);
    if (conVite(st, t.per)) { if (x[1] === 'mazzo') prendi(st, q, 2); else for (let i = 0; i < 2; i++) { const y = bottino(st, t.per, 'm'); if (y) m.push(y); } }
    return avanti(st);
  },
  sorso: (st, t, q, x) => { if (x !== 'no') { if (!nCarte(st, q, x, 1)) return; butta(st, ...x[1]); cura(st, q, 1); dillo(st, `${lui(st, q)} butta una carta e riprende una vita`); } return avanti(st); },
  tiri: (st, t, q, x) => {
    const l = x === 'no' ? [] : Array.isArray(x) && x[0] === 't' && Array.isArray(x[1]) ? x[1].map(Number) : null, b = bersagli(st, q, 'pe');
    if (!l || l.length > t.n || new Set(l).size !== l.length || !l.every(y => b.includes(y))) return;
    if (l.length) dillo(st, `${lui(st, q)} pesca meno e spara ${l.length > 1 ? `${l.length} saette` : 'una saetta'}`);
    st.coda.unshift({ f: 'pesca', q, no: 1, meno: l.length }, ...l.map(y => ({ f: 'colpo', da: q, chi: [y], c: null }))); return avanti(st);
  },
  attore: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; if (x === 'si') { recita(st, q); dillo(st, `${lui(st, q)} adesso fa ${st.copia[q].map(p => `*${TUTTI[p][0]}*`).join(' e ')}`); } return avanti(st); },
  usalo: (st, t, q, x) => { if (x === 'no') st.segreto.resti.push(t.id); else { const y = Array.isArray(x) && x[0] === 'n' && compraVa(st, q, t.id, x); if (!y) return; usaOggetto(st, q, t.id, y); } return avanti(st); },
  ordina: (st, t, q, x) => { if (x !== 'no') { if (!Array.isArray(x) || x[0] !== 'o') return; const y = { su: x[1] === null ? undefined : +x[1], cosa: x[2] ?? null, come: x[3] }; if (!comanda(st, t, y)) return; } return avanti(st); },
  ruolo: (st, t, q, x) => x === 'ok' && fatto(st, t, q),
  colpo: inArrivo(schivate), nipoti: inArrivo(lanci),
  duello: (st, t, q, x) => {
    const l = q === t.da ? t.a : t.da;
    if (x === 'prendo') { persoDuello(st, t, q, l); return avanti(st); }
    if (!usa(st, q, x, lanci(st, q, st.segreto.mani[q]))) return;
    t.usate[q] = (t.usate[q] || 0) + 1; dillo(st, `${lui(st, q)} spara una saetta`); t.q = l; st.coda.unshift(t); return avanti(st);
  },
  buffet: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'b' || !t.carte[x[1]]) return; prendiBuffet(st, t, +x[1]); st.coda.unshift(t); return avanti(st); },
  giro: (st, t, q, x) => {
    if (x === 'prendo') { ferisci(st, q, 2); return avanti(st); }
    if (!usa(st, q, x, schivate(st, q, st.segreto.mani[q]))) return;
    dillo(st, `${lui(st, q)} schiva`); st.coda.unshift({ f: 'giro', q: altri(st, q)[0] ?? q }); return avanti(st);
  },
  piatti: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 'd' || !piattiDi(st, t, q).includes(x[1])) return; leva(st.tavola[q], x[1]); butta(st, x[1]); dillo(st, `${lui(st, q)} butta *${nomeC(x[1])}*`); return fatto(st, t, q); },
  scarta: (st, t, q, x) => {
    const m = st.segreto.mani[q].slice();
    if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || x[1].length !== t.n || !x[1].every(c => leva(m, c))) return;
    const z = altri(st, q).find(y => ab(st, y, 'raccatta'));
    st.segreto.mani[q] = m; if (z !== undefined) { st.segreto.mani[z].push(...x[1]); dillo(st, `${lui(st, z)} raccoglie gli avanzi`); } else if (ev(st, 'avanzi')) st.segreto.mazzo.push(...x[1]); else butta(st, ...x[1]); dillo(st, `${lui(st, q)} butta ${carte(t.n)}`); buttate(st, x[1]); ricarica(st, q, t.n); return avanti(st);
  },
  mangia: (st, t, q, x) => { if (x !== 'no') { const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1; if (!altri(st, q).includes(a) || !ferito(st, a)) return; st.vita[q]--; cura(st, a, 1); dillo(st, `${lui(st, q)} dà una vita ${alui(st, a)}`); } return avanti(st); },
  vestito: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; if (x === 'si') { st.pers[q] = st.segreto.doppi[q]; st.segreto.doppi[q] = null; delete st.copia[q]; if (st.pers[q] === 'attore') recita(st, q); st.vita[q] = Math.min(2, st.max[q]); dillo(st, `${lui(st, q)} si cambia: adesso è *${TUTTI[st.pers[q]][0]}*`); } return avanti(st); },
  imita: (st, t, q, x) => { const a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1; if (!altri(st, q).includes(a)) return; st.copia[q] = st.pers[a] === 'attore' ? st.copia[a] : st.pers[a]; dillo(st, `${lui(st, q)} imita ${lui(st, a)}`); return avanti(st); },
  bere: (st, t, q, x) => { if (!['si', 'no'].includes(x)) return; if (x === 'si') { cura(st, q, 1); dillo(st, `${lui(st, q)} non pesca e riprende una vita`); } else st.coda.unshift({ f: 'pesca', q, no: 1 }); return avanti(st); },
  rossonero: (st, t, q, x) => {
    if (!['rosso', 'nero'].includes(x)) return;
    const c = una(st), m = st.segreto.mani[q]; if (!c) return avanti(st);
    const si = 'cq'.includes(seme(st, c)) === (x === 'rosso'); dillo(st, `${lui(st, q)} dice ${x}: ${cartaDetta(c)}${si ? ', giusto!' : ''}`);
    if (si) m.push(c); else butta(st, c);
    if (si && m.length < 15) return chiedi(st, t), conta(st);
    dopoPesca(st, q); return avanti(st);
  },
  prima: (st, t, q, x) => {
    const S = st.segreto, a = Array.isArray(x) && x[0] === 'q' ? +x[1] : -1;
    if (x === 'mazzo') pescaNormale(st, q, t.n);
    else if (t.che === 'scarti' && x === 'scarti' && S.scarti.length) { const c = S.scarti.pop(); S.mani[q].push(c); dillo(st, `${lui(st, q)} prende *${nomeC(c)}* dagli scarti`); pescaNormale(st, q, t.n, 1); }
    else if (t.che === 'mano' && leg(st, q, 'cuginetto') && altri(st, q).includes(a) && S.mani[a].length) { chiedi(st, { f: 'sbircia', q, a, n: t.n }); return conta(st); }
    else if (t.che === 'mano' && altri(st, q).includes(a) && S.mani[a].length) { S.mani[q].push(bottino(st, a, 'm')); dillo(st, `${lui(st, q)} prende una carta ${alui(st, a)}`); rimborso(st, a, q); pescaNormale(st, q, t.n, 1); offeso(st, a, q); }
    else if (t.che === 'davanti' && altri(st, q).includes(a) && st.tavola[a].includes(x[2])) { dai(st, q, bottino(st, a, x[2])); dillo(st, `${lui(st, q)} prende *${nomeC(x[2])}* ${alui(st, a)}`); rimborso(st, a, q); dopoPesca(st, q); offeso(st, a, q); }
    else return;
    return avanti(st);
  },
  scegli: (st, t, q, x) => { const S = st.segreto, i = Array.isArray(x) && x[0] === 'i' ? +x[1] : -1; if (!S.tre[i]) return; if (t.vende) { butta(st, ...S.tre.splice(i, 1)); caramelle(st, q, 1); dillo(st, `${lui(st, q)} vende una carta: una gemma`); } else { S.mazzo.push(...S.tre.splice(i, 1)); if (--t.via > 0) { chiedi(st, t); return conta(st); } } S.mani[q].push(...S.tre); S.tre = []; dopoPesca(st, q); return avanti(st); },
  cambio: (st, t, q, x) => {
    if (x === 'no') return avanti(st);
    const m = st.segreto.mani[q].slice(); if (!Array.isArray(x) || x[0] !== 'c' || !Array.isArray(x[1]) || !x[1].length || !x[1].every(c => leva(m, c))) return;
    st.segreto.mani[q] = m; butta(st, ...x[1]); prendi(st, q, x[1].length); dillo(st, `${lui(st, q)} cambia ${carte(x[1].length)}`); return avanti(st);
  },
  seme: (st, t, q, x) => { if (!Array.isArray(x) || x[0] !== 's' || !SEMI[x[1]]) return; st.seme = x[1]; dillo(st, `${lui(st, q)} gioca solo carte di *${SEMI[x[1]][1]}*`); return avanti(st); },
  rimbalzo: (st, t, q, x) => { if (x === 'prendo') { if (leva(st.tavola[q], t.cosa)) { butta(st, t.cosa); dillo(st, `*${nomeC(t.cosa)}* di ${lui(st, q)} vola via`); } return avanti(st); } if (!usa(st, q, x, schivate(st, q, st.segreto.mani[q]))) return; dillo(st, `${lui(st, q)} salva *${nomeC(t.cosa)}*`); return avanti(st); }
};
// chi non risponde: la scelta più semplice
const PIGRO = {
  rinuncia: () => 'no', vanto: (st, t, q) => ['i', st.imprese.find(x => !x.s[q]).id], colpaccio: () => 'no', evasione: () => 'no', sorte: () => ['i', 0], sbircia: (st, t) => ['c', [st.segreto.mani[t.a][0]]], dona: () => 'no',
  capolinea: () => 'no', pendo: () => 'no', mappa: () => 'no', salotto: () => ['i', 0], posta: st => ['c', [st.segreto.tre[0]]], assalto: () => 'no',
  robot: (st, t, q) => ['q', senzaRobot(st, q)[0]], regali: (st, t) => ['c', st.segreto.tre.slice(0, t.n)],
  lascia: (st, t, q) => ['c', st.segreto.mani[q].slice(0, t.n)], colletta: () => 'prendo', scampo: () => 'prendo', salvo: () => 'prendo', sorso: () => 'no', tiri: () => 'no', attore: () => 'no', usalo: () => 'no', ordina: () => 'no',
  ruolo: () => 'ok', colpo: () => 'prendo', nipoti: () => 'prendo', duello: () => 'prendo', giro: () => 'prendo', rimbalzo: () => 'prendo', buffet: () => ['b', 0], piatti: (st, t, q) => ['d', piattiDi(st, t, q)[0]], scarta: (st, t, q) => ['c', st.segreto.mani[q].slice(0, t.n)],
  mangia: () => 'no', vestito: () => 'no', bere: () => 'no', cambio: () => 'no', rossonero: () => 'rosso', prima: () => 'mazzo', scegli: () => ['i', 0], imita: (st, t, q) => ['q', altri(st, q)[0]], seme: () => ['s', 'c']
};

// ---- giocare
// extra: bang (è una Saetta vera: niente fuga, vale la Taglia), danni (quante vite), sicuro (non si schiva)
const colpo = (st, k, chi, c, n = 1, extra = {}) => st.coda.push({ f: 'colpo', da: k, chi, c, n, ...extra });
const tira = (st, k, su, c, danni = 1, n = ab(st, k, 'cannone') ? 2 : 1) => {
  let sicuro = leg(st, k, 'cannone'); if (c && dist(st, k, su) > 1) impresa(st, 'lontano');
  if (ab(st, k, 'falco')) { const x = gira(st, k, y => seme(st, y) === 'p'); sicuro = x.ok; dillo(st, `Occhio Unico: ${x.c}${x.ok ? ', non si schiva!' : ''}`); }
  // le armi a pile: solo con una Saetta vera
  const w = st.cfg.pile && c && vale(st, k, c) === 'po' ? arma(st, k) : null, a = w && pileDi(st, k, w) > 1 && (tipo(w) !== 'sk' || seme(st, c) === 'q') ? tipo(w) : '', S = st.segreto;
  if (['pq', 'sk', 'yo', 'dn'].includes(a)) { st.pile[k][w]--; dillo(st, `una pila per *${nomeC(w)}*`); }
  if (a === 'yo' && leva(S.scarti, c)) S.mani[k].push(c);
  colpo(st, k, [su], c, n, { bang: 1, danni, sicuro: sicuro || a === 'sk', ...(a === 'pq' && { bagna: 1 }), ...(a === 'dn' && { nudo: 1 }) });
};
// quelle contro uno solo passano da «scampo»: chi le riceve può scappare, e Il Geloso risponde
const fai = (st, k, id, x) => {
  if (!COSA.includes(id) && id !== 'du' || x.su === undefined) return E[id](st, k, x);
  st.coda.push({ f: 'scampo', q: x.su, da: k, id, x }); if (id !== 'du') offeso(st, x.su, k);
};
const gli = (st, k, x) => altri(st, k).filter(q => q !== x.tranne);   // tranne: chi lascia in pace La Paciera
const E = {
  pf: (st, k) => { prendi(st, k, 1); muovi(st); }, tv: (st, k, x) => muovi(st, x.come === 'due' ? 2 : 0, st.treno.staz.length),
  el: (st, k, x) => { st.tirate++; dillo(st, `contro ${lui(st, x.su)}`); colpo(st, k, [x.su], x.c, ab(st, k, 'cannone') ? 2 : 1, { elastico: 1 }); },
  ax: (st, k, x) => { st.tirate++; dillo(st, `contro ${lui(st, x.su)}`); st.coda.push({ f: 'assalto', q: x.su, da: k }); },
  gu: (st, k, x) => { const l = [k, ...gli(st, k, x)].filter(q => conVite(st, q)), giu = []; for (const q of l) { const y = gira(st, q, c => seme(st, c) !== 'p'); if (!y.ok) giu.push(q); } if (!giu.length) dillo(st, 'nessuno si bagna'); for (const q of giu) if (!st.finita) ferisci(st, q, 1, q === k ? null : k); },
  sb: (st, k, x) => {
    if (!scambio(st, k, x.su, x.altra).includes(x.cosa)) return; const A = st.tavola[k], B = st.tavola[x.su], a = x.altra, b = x.cosa, na = st.pile[k][a], nb = st.pile[x.su][b];
    leva(A, a); leva(B, b); delete st.pile[k][a]; delete st.pile[x.su][b];
    for (const [q, l, c, n] of [[k, A, b, nb], [x.su, B, a, na]]) { const v = genere(c) === 'a' && l.find(y => genere(y) === 'a'); if (v) { leva(l, v); butta(st, v); } l.push(c); if (n) st.pile[q][c] = n; }
    dillo(st, `dà *${nomeC(a)}* e prende *${nomeC(b)}* ${alui(st, x.su)}`);
  },
  bg: (st, k, x) => sali(st, k, st.treno.vag.indexOf(x.cosa), x.su),
  wb: (st, k, x) => { dillo(st, `come *${x.come === 'pe' ? 'Saetta' : CARTE[x.come][0]}*`); const y = { su: x.su, cosa: x.cosa, c: null }; if (x.come === 'pe') uno(st, k, y); else fai(st, k, x.come, y); },
  wm: (st, k, x) => { if (leva(st.segreto.scarti, x.cosa)) { st.segreto.mani[k].push(x.cosa); dillo(st, `riprende *${nomeC(x.cosa)}*`); } },
  ws: (st, k, x) => { st.coda.push({ f: 'piatti', chi: gli(st, k, x).filter(q => st.tavola[q].length), tutte: 1 }); },
  wn: (st, k, x) => { prendi(st, k, 1); if (x.su !== undefined) via(st, k, x); },
  we: (st, k) => { butta(st, ...st.segreto.mani[k].splice(0)); st.extra = st.bis = true; finisci(st, k); },
  wa: (st, k, x) => { const S = st.segreto; st.coda.push({ f: 'salotto', q: k, a: x.su, carte: [S.vagoni.pop(), S.vagoni.pop()].filter(Boolean) }); },
  wt: (st, k, x) => { const S = st.segreto; S.tre = []; for (let i = 0, c; i < 3 && (c = una(st)); i++) S.tre.push(c); st.coda.push({ f: 'posta', q: k, a: x.su }); },
  wg: (st, k, x) => ruba(st, k, x),
  nt: st => { st.usi.nt = 1; dillo(st, 'può sparare un\'altra Saetta'); }, te: st => { st.usi.te = 1; dillo(st, 'con la prossima carta sono tutti vicini'); },
  bk: (st, k, x) => ruba(st, k, x), as: (st, k, x) => via(st, k, x), dc: (st, k) => { prendi(st, k, 1); }, mg: (st, k) => { cura(st, k, 1); },
  cq: (st, k, x) => { let n = 0; gli(st, k, x).forEach(q => { for (const c in st.pile[q]) if (st.pile[q][c] > 0) { st.pile[q][c]--; n++; } }); st.pile[k].io = Math.min(4, pileDi(st, k, 'io') + n); },
  sq: (st, k, x) => x.piu ? ruba(st, k, x) : via(st, k, x),
  nd: (st, k, x) => { const chi = [x.su, ...(x.piu || [])]; dillo(st, `contro ${chi.map(q => lui(st, q)).join(', ')}`); st.coda.push({ f: 'nipoti', da: k, chi, c: x.c }); },
  rz: (st, k, x) => { dillo(st, `contro ${lui(st, x.su)}`); colpo(st, k, [x.su], x.c, 1, x.piu ? { torna: 1 } : {}); },
  rq: (st, k, x) => { const chi = [x.su, ...(x.piu || [])]; dillo(st, `contro ${chi.map(q => lui(st, q)).join(', ')}`); colpo(st, k, chi, x.c); },
  zu: (st, k, x) => { cura(st, k, 1 + (x.piu || 0)); }, cz: (st, k, x) => { prendi(st, k, 2 + (x.piu || 0)); }, pp: (st, k) => { ricarica(st, k, 3); },
  po: (st, k, x) => { st.tirate++; dillo(st, `${lui(st, k)} spara una *Saetta* ${alui(st, x.su)}`); tira(st, k, x.su, x.c); },
  sf: (st, k, x) => { st.tirate++; dillo(st, `contro ${lui(st, x.su)}${x.cosa !== null && x.cosa !== undefined ? ` e ${lui(st, x.cosa)}` : ''}`); colpo(st, k, [x.su, ...(x.cosa === null || x.cosa === undefined ? [] : [x.cosa])], x.c); },
  mi: (st, k, x) => { st.tirate++; dillo(st, `contro ${lui(st, x.su)}`); tira(st, k, x.su, x.c, 2); },
  th: (st, k, x) => uno(st, k, x),
  bd: (st, k, x) => { st.coda.push({ f: 'colletta', da: k, chi: gli(st, k, x), c: x.c }); },
  pk: (st, k, x) => { st.coda.push({ f: 'lascia', da: k, chi: gli(st, k, x).filter(q => st.segreto.mani[q].length && !immune(st, q, x.c)), n: 1, poi: 'pk' }); },
  tr: (st, k, x) => { const l = [k, ...gli(st, k, x)]; st.coda.push({ f: 'lascia', chi: l.slice(), tutti: l, n: 1, poi: 'tr' }); },
  ug: (st, k) => { cura(st, k, 1); },
  to: (st, k) => { cura(st, k, ab(st, k, 'pasticciere') ? 2 : 1); tortaUsata(st, k); },
  ru: (st, k, x) => ruba(st, k, x), ml: (st, k, x) => ruba(st, k, x), cr: (st, k, x) => ruba(st, k, x), sp: (st, k, x) => via(st, k, x), ga: (st, k, x) => via(st, k, x),
  di: (st, k) => { prendi(st, k, 2); if (!st.ripete) spettacolo(st, k); }, fr: (st, k) => { prendi(st, k, 3); if (!st.ripete) spettacolo(st, k); }, co: (st, k) => { prendi(st, k, 3); },
  pi: (st, k, x) => colpo(st, k, gli(st, k, x), x.c), fo: (st, k, x) => colpo(st, k, gli(st, k, x), x.c),
  du: (st, k, x) => { dillo(st, `contro ${lui(st, x.su)}`); st.coda.push({ f: 'duello', da: k, a: x.su, q: x.su, usate: {} }); },
  na: (st, k, x) => { st.coda.push({ f: 'nipoti', da: k, chi: gli(st, k, x), c: x.c }); },
  bu: (st, k, x = {}) => { st.coda.push(tavolata(st, k, x.tranne)); },
  br: st => vivi(st).forEach(q => cura(st, q, 1)),
  tf: (st, k, x) => uno(st, k, x), ll: (st, k, x) => uno(st, k, x), fg: (st, k, x) => uno(st, k, x), pl: (st, k, x) => uno(st, k, x), pe: (st, k, x) => uno(st, k, x), ce: (st, k, x) => { uno(st, k, x); prendi(st, k, 1); },
  tt: (st, k, x) => gli(st, k, x).filter(q => !immune(st, q, x.c)).forEach(q => { const t = st.tavola[q], c = bottino(st, q, x.come === 't' && t.length || !st.segreto.mani[q].length ? T.pick(t) : 'm'); if (c) { butta(st, c); dillo(st, `${lui(st, q)} perde *${nomeC(c)}*`); offeso(st, q, k); rimborso(st, q, k); } }),
  bt: (st, k) => { cura(st, k, 2); }, ge: (st, k) => { cura(st, k, 1); }, oi: (st, k, x) => { cura(st, x.su, 1); dillo(st, `${lui(st, x.su)} riprende una vita`); }
};
const uno = (st, k, x) => { dillo(st, `contro ${lui(st, x.su)}`); colpo(st, k, [x.su], x.c); };
const ruba = (st, k, x) => { const c = bottino(st, x.su, x.cosa); if (c) { dai(st, k, c); if (k === st.turno) { impresa(st, 'ruba'); if (genere(c) === 'a') impresa(st, 'arma'); } dillo(st, `ruba ${x.cosa === 'm' ? 'una carta' : `*${nomeC(c)}*`} ${alui(st, x.su)}`); rimborso(st, x.su, k); } };
const via = (st, k, x) => { const c = bottino(st, x.su, x.cosa); if (c) { butta(st, c); if (k === st.turno) { if (x.cosa !== 'm') sparita(st, c); else if (genere(c) === 'a') impresa(st, 'arma'); } dillo(st, `${lui(st, x.su)} butta *${nomeC(c)}*`); rimborso(st, x.su, k); } };
// cosa bisogna scegliere prima di giocarla, in ordine
const chiede = (st, k, id) => id === 'wn' && !bersagli(st, k, id).length ? [] : [...({ bg: ['vagone'], tv: ['corsa'], wb: ['bagagli'], wm: ['scarto'], sb: ['mia'] }[id] || []), ...(ALTRA.includes(id) ? ['altra'] : []), ...(MIRA[id] ? ['su'] : []), ...(id === 'sf' ? ['due'] : []), ...(COSA.includes(id) ? ['cosa'] : []), ...(id === 'tt' ? ['come'] : []), ...(TUTTIQ.includes(id) && ab(st, k, 'paciera') && altri(st, k).length > 1 ? ['tranne'] : [])];
const scelte = (st, k, id, c) => daTavola(c) && !ADDOSSO.includes(id) ? [] : chiede(st, k, id).filter(y => y !== 'altra');
const giusta = (st, k, id, d, c, x) => (!d.includes('su') || bersagli(st, k, id, c).includes(x.su)) && (!d.includes('cosa') || coseDi(st, id, x.su, k, x.altra).includes(x.cosa)) && (!d.includes('mia') || typeof x.altra === 'string') && (!d.includes('corsa') || ['no', 'due'].includes(x.come)) && (!d.includes('scarto') || st.ultime.includes(x.cosa)) &&
  (!d.includes('vagone') || fermi(st, k).includes(x.cosa) && (l => l ? l.includes(x.su) : x.su === undefined)(metti(st, k, x.cosa))) && (!d.includes('bagagli') || BAGAGLI.includes(x.come) && bagaglio(st, k, x.come).includes(x.su) && (x.come === 'pe' || coseDi(st, x.come, x.su).includes(x.cosa))) && (x.tranne === null || x.tranne === undefined || d.includes('tranne') && altri(st, k).includes(x.tranne)) && (!d.includes('come') || ['m', 't'].includes(x.come)) && (!d.includes('due') || (vicini(st, x.su, k).length ? vicini(st, x.su, k).includes(x.cosa) : x.cosa === null));
// k gioca la carta c, dalla mano (g) o da davanti (t): le scelte in x sono già controllate
const cala = (st, k, che, c, x) => {
  const m = st.segreto.mani[k], mano = che === 'g', id = mano ? vale(st, k, c) : tipo(c), mio = k === st.turno, costo = !mano && COSTO[id];
  if (mano && (ALTRA.includes(id) || inPiu(st, id, x.su))) { leva(m, x.altra); butta(st, x.altra); if (mio) buttate(st, [x.altra]); }
  if (costo) st.pile[k][c] -= costo; else leva(mano ? m : st.tavola[k], c);
  if (st.deve === c) st.deve = null; if (mio) { st.usi.ug = tipo(c); if (++st.giocate > 3) impresa(st, 'tante'); }
  st.suono = 'tic';
  if (mano && daTavola(c)) {
    // resta davanti: un'arma sola, e quelle da preparare valgono dal turno dopo
    const a = genere(c) === 'a' && st.tavola[k].find(y => genere(y) === 'a'); if (a) { leva(st.tavola[k], a); butta(st, a); if (mio) sparita(st, a); }
    if (mio && genere(c) !== 'v') { st.usi.tav = (st.usi.tav || 0) + 1; if (st.usi.tav > 1) impresa(st, 'tavola'); }
    const dove = ADDOSSO.includes(id) ? x.su : k; st.tavola[dove].push(c); if (genere(c) === 'v') st.fresche.push(c);
    if (aPile(c)) st.pile[dove][c] = 3; else if (genere(c) !== 'v') ricarica(st, k, 1);
    if (dove !== k) delete st.usi.te;
    if (genere(c) !== 'v') altri(st, k).filter(q => ab(st, q, 'collaudatore') && pileDi(st, q, 'io') > 1).forEach(q => { st.pile[q].io -= 2; prendi(st, q, 1); dillo(st, `${lui(st, q)} usa due pile e pesca`); });
    if (ab(st, k, 'esclusivo') && genere(c) !== 'v') altri(st, k).filter(q => q !== dove).forEach(q => { const y = st.tavola[q].find(z => tipo(z) === id); if (y) { leva(st.tavola[q], y); butta(st, y); dillo(st, `via *${nomeC(y)}* di ${lui(st, q)}`); } });
    return dillo(st, id === 'ba' ? `${lui(st, k)} chiude in cella ${lui(st, x.su)}` : id === 'fn' ? `${lui(st, x.su)} rientra come *Fantasma*!` : ADDOSSO.includes(id) ? `${lui(st, k)} mette *${nomeC(c)}* davanti ${alui(st, x.su)}` : `${lui(st, k)} mette davanti *${nomeC(c)}*`);
  }
  if (!costo) butta(st, c); if (id !== 'po') dillo(st, `${lui(st, k)} ${costo || vagone(c) ? 'usa' : 'gioca'} *${nomeC(c)}*${tipo(c) === 'nu' ? `: vale come *${CARTE[id][0]}*` : ''}`);
  if (x.piu && id !== 'rz') spendi(st, k, PIU[id] * (Array.isArray(x.piu) ? x.piu.length : x.piu));
  if (mio && MIRA[id]) delete st.usi.te;
  fai(st, k, id, { ...x, c });
  if (mio && genere(c) === 'm') st.fatta = { id, x: { ...x, c } };
};
// Comando io: per come se fosse il suo turno; l'altra carta da buttare è a caso
const nelSuo = (st, fn) => { const { tirate, seme: s } = st; st.tirate = 0; st.seme = null; const r = fn(); st.tirate = tirate; st.seme = s; return r; };
const comanda = (st, t, x) => {
  const k = t.per, m = st.segreto.mani[k], id = vale(st, k, t.c), r = m.filter(y => y !== t.c && altraVa(st, k, id, y));
  if (!giusta(st, k, id, scelte(st, k, id, t.c), t.c, x)) return false;
  nelSuo(st, () => cala(st, k, 'g', t.c, { ...x, altra: ALTRA.includes(id) || inPiu(st, id, x.su) ? T.pick(r) : undefined })); return true;
};
// gli oggetti: x = [_, _, come, su, cosa]
const compraVa = (st, k, id, x) => {
  const come = x[2] ?? null, su = x[3] === null || x[3] === undefined ? undefined : +x[3], cosa = x[4], l = suOggetto(st, k, id, come);
  return (!COME[id] || come) && oggettoVa(st, k, id, come) && (!l || l.includes(su)) && (!COSA.includes(come) || cose(st, su).includes(cosa)) && { come, su, cosa, c: null };
};
const nuovoOggetto = st => { const S = st.segreto; if (!S.oggetti.length) { S.oggetti = T.shuffle(S.resti); S.resti = []; } return S.oggetti.pop() || null; };
const usaOggetto = (st, k, id, x) => {
  if (OGGETTI[id][4] === 'r') { st.roba[id === 'ric' ? x.su : k].push(id); if (id === 'ric') dillo(st, `la mette ${alui(st, x.su)}`); return; }
  st.segreto.resti.push(id);
  if (id === 'bic') { cura(st, x.su, 1); dillo(st, `${lui(st, x.su)} riprende una vita`); }
  if (id === 'uni') prendi(st, k, 4);
  if (id === 'rum') { const l = []; for (let i = 4 + ab(st, k, 'lotto'), c; i-- && (c = una(st));) l.push(c); const n = new Set(l.map(c => seme(st, c))).size; butta(st, ...l); dillo(st, `${l.map(cartaDetta).join(' ')}: ${n} semi`); cura(st, k, n); }
  if (id === 'oro') { cura(st, k, 99); st.extra = true; finisci(st, k); }
  if (!COME[id]) return;
  dillo(st, `come *${CARTE[x.come][0]}*`);
  if (x.come === 'to') cura(st, k, 1); else if (x.come === 'po') { dillo(st, `contro ${lui(st, x.su)}`); colpo(st, k, [x.su], null); } else fai(st, k, x.come, x);
};
const speciale = (st, k, x) => {
  const S = st.segreto, m = S.mani[k], c = x[1], a = azioni(st, k, m).find(y => y[0] === c), l = x[2] || [], su = x[3] === null || x[3] === undefined ? undefined : +x[3], resto = m.slice(), chi = suAz(st, k, c), usi = st.usi, tavolo = c === 'borsetta' && fisse(st, k).includes(l[0]);
  if (!a || !Array.isArray(l) || l.length !== a[3] || !tavolo && !l.every(y => typeof y === 'string' && leva(resto, y) && buonaPer(st, k, c, y))) return;
  if (chi && !chi.includes(su) || c === 'rimbalzo' && !st.tavola[su].includes(x[4]) || c === 'dorotea' && !(CARTE[x[4]]) || c === 'letto' && !fisse(st, k, 'wl').includes(x[4]) || c === 'borsetta' && !cose(st, su).includes(x[4])) return;
  S.mani[k] = resto; if (tavolo) { leva(st.tavola[k], l[0]); sparita(st, l[0]); } else if (c !== 'mercante') buttate(st, l); if (c !== 'mercante') butta(st, ...l); dillo(st, `${lui(st, k)}: *${a[1]}*`); if (chi) delete usi.te;
  const contro = () => dillo(st, `contro ${lui(st, su)}`), paga = n => { st.soldi[k] -= n; };
  ({
    gratis: () => { if (leg(st, k, 'goloso')) usi.gr = 1; else usi.imp = 1; contro(); colpo(st, k, [su], null); }, borsetta: () => { usi.bo = 1; ruba(st, k, { su, cosa: x[4] }); offeso(st, su, k); },
    macchina: () => { usi.m = 1; muovi(st); }, letto: () => { usi['wl' + k] = 1; st.tirate++; contro(); leva(st.tavola[k], x[4]); butta(st, x[4]); colpo(st, k, [su], null); },
    goloso: () => cura(st, k, 1), stuntman: () => { st.vita[k]--; prendi(st, k, 2); }, rigattiere: () => { usi.r = (usi.r || 0) + 1; prendi(st, k, 2); },
    giocoliere: () => { usi.g = 1; contro(); colpo(st, k, [su], null); }, mira: () => { st.tirate++; contro(); tira(st, k, su, l[0], 1, 2); }, rimbalzo: () => { st.tirate++; st.coda.push({ f: 'rimbalzo', q: su, cosa: x[4], da: k }); },
    guantone: () => { st.tirate++; contro(); tira(st, k, su, l[0]); }, fioraia: () => { usi.f = 1; contro(); tira(st, k, su, l[0]); }, batterista: () => { usi.b = 1; colpo(st, k, altri(st, k), l[0]); },
    pappagallo: () => {
      const f = st.fatta, y = { ...f.x }, t = st.tirate; st.fatta = null;
      if (COSA.includes(f.id) && !cose(st, y.su).includes(y.cosa)) y.cosa = T.pick(cose(st, y.su)); if (f.id === 'sf' && !vicini(st, y.su, k).includes(y.cosa)) y.cosa = null;
      st.ripete = true; fai(st, k, f.id, y); st.ripete = false; st.tirate = t;
    },
    mercante: () => { usi.s = 1; const p = [bottino(st, su, 'm'), bottino(st, su, 'm')].filter(Boolean); S.mani[su].push(l[0]); S.mani[k].push(...p); dillo(st, `prende ${carte(p.length)} ${alui(st, su)}`); offeso(st, su, k); rimborso(st, su, k); },
    vendi: () => { caramelle(st, k, 1); tortaUsata(st, k); }, set: () => { usi.p = (usi.p || 0) + 1; paga(1); prendi(st, k, 1); }, furbetto: () => { usi.q = (usi.q || 0) + 1; paga(1); prendi(st, k, 1); },
    riccone: () => { paga(2); contro(); colpo(st, k, [su], null); }, zai: () => { paga(2); cura(st, k, 1); },
    curioso: () => {
      paga(2); const id = nuovoOggetto(st); if (!id) return; dillo(st, `esce *${OGGETTI[id][0]}*`);
      if (COME[id] || id === 'bic' || id === 'ric') st.coda.push({ f: 'usalo', q: k, id }); else if (oggettoVa(st, k, id)) usaOggetto(st, k, id, {}); else { S.resti.push(id); dillo(st, 'ma adesso non serve'); }
    },
    rosa: () => { usi.x = 1; const p = altri(st, k).pop(), i = st.posti.indexOf(k), j = st.posti.indexOf(p); st.posti[i] = p; st.posti[j] = k; if (!st.salti.includes(p)) st.salti.push(p); dillo(st, `si scambia di posto con ${lui(st, p)}`); },
    dorotea: () => { usi.d = 1; const y = S.mani[su].find(z => tipo(z) === x[4]); dillo(st, `chiede *${CARTE[x[4]][0]}* ${alui(st, su)}`); if (y) st.coda.push({ f: 'ordina', q: k, per: su, c: y }); else dillo(st, `Non ce l'ha. Ha in mano: ${S.mani[su].map(nomeC).join(', ')}`); },
    gag: () => ferisci(st, su, 1),
    zione: () => { usi.z = 1; E.bu(st, k); }, elettro: () => { usi.e = 1; ricarica(st, k, 2); }, tecno: () => { usi.t = 1; spendi(st, k, 2); contro(); colpo(st, k, [su], null); },
    ladro: () => { usi.l = 1; spendi(st, su, 1); st.pile[k].io = pileDi(st, k, 'io') + 1; dillo(st, alui(st, su)); },
    previ: () => { usi.v = 1; for (let i = 0; i < 2 && st.pile[k].io; i++) { const y = giocattoli(st, k).filter(z => pileDi(st, k, z) < 4).sort((p, q) => pileDi(st, k, p) - pileDi(st, k, q))[0]; if (y) { st.pile[k].io--; st.pile[k][y]++; } } }
  })[c]();
  return avanti(st);
};
const turno = (st, k, x) => {
  const S = st.segreto, m = S.mani[k];
  if (x === 'fine') { if (st.deve && m.includes(st.deve) && va(st, k, st.deve, m)) return; return fineTurno(st, k); }
  if (!Array.isArray(x)) return;
  const [che, c] = x;
  if (che === 'az') return speciale(st, k, x);
  if (che === 'v') return prendiVagone(st, k, x) && avanti(st);
  if (che === 'i') {
    const y = x[2] ?? null; if (!IMPRESE[c] || !siFa(st, k, c, m).includes(y)) return;
    if (c === 'blu') { leva(st.tavola[k], y); butta(st, y); } else if (y) { leva(m, y); butta(st, y); } else butta(st, ...m.splice(0));
    dillo(st, `${lui(st, k)} butta ${y ? `*${nomeC(y)}*` : 'tutte le sue carte'}`); impresa(st, c); return avanti(st);
  }
  if (che === 'n') {
    const i = st.banco.indexOf(c), y = i >= 0 && OGGETTI[c] && st.soldi[k] >= prezzo(st, k, c) && compraVa(st, k, c, x); if (!y) return;
    const p = prezzo(st, k, c); if (p < OGGETTI[c][2]) st.usi.sc = 1;
    st.soldi[k] -= p; st.banco[i] = nuovoOggetto(st); dillo(st, `${lui(st, k)} compra *${OGGETTI[c][0]}*`); usaOggetto(st, k, c, y); return avanti(st);
  }
  if (che === 'x') {
    const q = +c, id = x[2]; if (!altri(st, k).includes(q) || !oggetto(st, q, id) || st.soldi[k] <= OGGETTI[id][2]) return;
    st.soldi[k] -= OGGETTI[id][2] + 1; leva(st.roba[q], id); S.resti.push(id); dillo(st, `${lui(st, k)} fa buttare *${OGGETTI[id][0]}* ${alui(st, q)}`); return avanti(st);
  }
  const mano = che === 'g', y = { su: x[2] === null ? undefined : +x[2], cosa: x[3] ?? null, altra: x[4], come: x[5], piu: x[6] || 0, tranne: x[7] ?? null };
  if (!['g', 't'].includes(che) || typeof c !== 'string' || !(mano ? m.includes(c) && va(st, k, c, m) : vaT(st, k, c))) return;
  const id = mano ? vale(st, k, c) : tipo(c), d = mano ? scelte(st, k, id, c) : chiede(st, k, id);
  if (!giusta(st, k, id, d, mano ? c : null, y) || !piuVa(st, k, id, c, y.su, y.piu)) return;
  if (mano && (ALTRA.includes(id) || inPiu(st, id, y.su))) { const r = m.slice(); leva(r, c); if (!r.includes(y.altra) || !altraVa(st, k, id, y.altra)) return; }
  cala(st, k, che, c, y); return avanti(st);
};
// quello che è arrivato con la 0.41: una partita cominciata prima e ripresa adesso non ce l'ha
const ripara = st => { st.pile = st.pile || st.nomi.map(() => ({})); if (st.posti) return; Object.assign(st, { posti: st.nomi.map((_, q) => q), salti: [], soldi: st.nomi.map(() => 0), roba: st.nomi.map(() => []), banco: [], show: null, scoperte: null, giocate: 0, fatta: null, extra: false, ripete: false }); if (st.segreto) Object.assign(st.segreto, { oggetti: [], resti: [], show: [] }); };

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, tre = n === 3;   // in 8 va bene anche senza «Nuovi mondi»: si gioca solo con quello che è acceso (l'utente, 2026-12-27)
  const giocano = Object.keys(cfg.leggende ? TIPI : { ...TIPI, ...(cfg.doppia && TIPI2), ...(cfg.buio && TIPI3), ...(cfg.negozio && TIPI4), ...(cfg.show && TIPI5), ...(cfg.pile && TIPI6), ...(cfg.treno && TIPI7) }), tutti = T.shuffle([...new Set([...giocano, ...(cfg.leggende ? [] : Object.keys(TIPI2))])]), pers = T.shuffle(giocano).slice(0, n);
  const ruoli = T.shuffle([...(tre ? 'agi' : QUANTI[n])]), capo = ruoli.indexOf(tre ? 'a' : 'f'), mazzo = T.shuffle([...MAZZO, ...(cfg.doppia ? DOPPIA : []), ...(cfg.buio ? BUIO : []), ...(cfg.pile ? GIOCATTOLI : []), ...(cfg.treno ? TRENINO : [])]), vagoni = cfg.treno ? T.shuffle(VAGONI.map(x => x + 'x0')) : [];
  const max = pers.map((p, q) => TUTTI[p][2] + (tre || q !== capo ? 0 : 1)), doppi = tutti.filter(p => !pers.includes(p));
  const eventi = T.shuffle([...(cfg.serata ? Object.keys(SERATA) : []), ...(cfg.scena ? Object.keys(SCENA) : [])]);
  const oggetti = cfg.negozio ? T.shuffle(Object.entries(OGGETTI).flatMap(([id, o]) => Array(o[3]).fill(id))) : [], show = cfg.show ? [...T.shuffle(Object.keys(SHOW).filter(y => y !== 'ultimo' && !(tre && y === 'elena'))), 'ultimo'] : [];
  const imprese = cfg.leggende ? T.shuffle(Object.keys(IMPRESE)) : [];
  const st = {
    imprese: cfg.leggende ? [{ id: imprese.pop(), s: {} }] : null, fama: nomi.map(() => 5), leg: nomi.map(() => false),
    posti: nomi.map((_, q) => q), salti: [], soldi: nomi.map(() => 0), roba: nomi.map(() => []), pile: pers.map(p => p === 'previdente' ? { io: 4 } : {}), banco: oggetti.splice(-3), show: null, scoperte: null, giocate: 0, fatta: null, extra: false, ripete: false,
    cfg, nomi, tre, capo, pers, max, vita: max.slice(), copia: {}, lato: {}, palesi: ruoli.map((r, q) => tre || q === capo ? r : null), tavola: nomi.map(() => []), turno: capo, tocca: capo, giro: 1,
    treno: cfg.treno ? { staz: T.shuffle(Object.keys(FERMATE)).slice(0, Math.min(8, n)), pos: 0, vag: vagoni.splice(-3), loco: T.pick(['a', 'b']), resto: 13 } : null, ultime: [], marrone: null,
    evento: null, conEventi: eventi.length > 0, ombra: null, primoFuori: null, rientrato: false, mancato: false, bis: false, tirate: 0, fresche: [], usi: {}, seme: null, deve: null, chiusa: false,
    coda: [{ f: 'ruolo', chi: nomi.map((_, q) => q) }, { f: 'via' }], ora: null, ha: null, e: null, colpiti: [], diario: [], segna: true, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte : nomi.map(() => 0),
    segreto: { ruoli, doppi: nomi.map((_, q) => doppi[q] || null), mazzo, scarti: [], tre: [], mani: max.map((v, q) => mazzo.splice(-(cfg.leggende ? (q - capo + n) % n > 4 ? 5 : 4 : pers[q] === 'grosso' ? 5 : v))), imprese, fatte: [], uscita: null, oggetti, vagoni, resti: [], show, eventi, finale: T.pick([...(cfg.serata || !cfg.scena ? ['mezzanotte'] : []), ...(cfg.scena ? ['quante'] : [])]) }
  };
  dillo(st, tre ? 'Ruoli scoperti: ognuno ha la sua preda' : `Il Comandante è ${lui(st, capo)}`);
  pers.forEach((p, q) => { if (p === 'attore') recita(st, q); });
  avanti(st); return st;
};
g.mossa = (st, j, x) => {
  ripara(st);
  if (st.finita) return;
  const t = st.ora;
  if (x === 'vedi') { if (st.fase !== 'copri') return; st.ha = st.tocca; st.fase = t ? t.f : 'turno'; return conta(st); }
  const insieme = t && t.chi && st.cfg.tel && t.chi.length > 1;
  st.colpiti = insieme ? st.colpiti : []; st.segna = !(t && t.chi); st.e = null;
  if (x === 'salta') {
    if (j !== -1) return;
    if (!t) return fineTurno(st, st.turno);
    for (const q of t.chi ? t.chi.slice() : [t.q]) if (st.ora === t && !st.finita) for (let i = 0; i < 3 && st.ora === t && (!t.chi || t.chi.includes(q)); i++) RISP[t.f](st, t, q, PIGRO[t.f](st, t, q));
    return true;
  }
  if (st.fase === 'copri' || x === 'tempo') return;
  if (!t) return T.tua(st, j) ? turno(st, st.turno, x) : undefined;
  if (t.chi ? j !== null && !t.chi.includes(j) : !T.tua(st, j)) return;
  return RISP[t.f](st, t, j === null ? t.chi ? t.chi[0] : t.q : j, x);
};
const ORDINE = Object.keys(CARTE);
const ordina = l => l.slice().sort((a, b) => ORDINE.indexOf(tipo(a)) - ORDINE.indexOf(tipo(b)) || a.localeCompare(b));
g.privato = (st, j) => { ripara(st); const k = j === null ? st.tocca : j, S = st.segreto, t = st.ora; return { m: ordina(S.mani[k] || []), r: S.ruoli[k], v: t && t.f === 'sbircia' && t.q === k ? ordina(S.mani[t.a]) : t && ['scegli', 'regali', 'mappa', 'posta', 'sorte', 'dona'].includes(t.f) && t.q === k ? S.tre : t && t.f === 'vestito' && t.q === k ? S.doppi[k] : null }; };
g.mancano = st => st.ora && st.ora.chi ? st.ora.chi : [];
g.prova = { leg, siFa, vittime, inPiu, puoi, fermata, pagabili, quantePaga, metti, prendibili, fermi, scarica, scambio, bagaglio, piattiDi, fisse, BAGAGLI, carica, piuMax, coseDi, PIU, senzaRobot, va, vaT, bersagli, cose, azioni, buonaPer, schivate, lanci, fuga, vale, chiede, scelte, altri, vivi, conVite, vicini, altraVa, suAz, ferito, dist, gittata, blu, COME, prezzo, oggettoVa, suOggetto, PIGRO };

// ---- le schermate
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const TINTA = { attacco: 'coral', difesa: 'blu', vita: 'pink', carte: 'lemon', mani: 'acqua', armi: 'orange', altro: 'viola' };
const COLORE = Object.fromEntries(Object.entries({ attacco: 'po pi du na tf ll fg ce fo pl pe sf mi th bd nd rz rq el ax', difesa: 'sc ss vl pa cp cc om se st rf fu kp sd mv pv gr wu wc wv', vita: 'to br bt oi ge ug sv zu mg wr', carte: 'di fr bu co pk tr cz dc pp mp cs rm wm wt wn pf', mani: 'ru sp ml tt ga cr bk as sq cq sb wg wb ws', armi: 'ca cu fi rc ct oc bi sg lm pq sk yo dn nt te dg wl wo', altro: 'bo ba fn tg sn rb gu tv nu bg wf wp we wa' }).flatMap(([k, l]) => l.split(' ').map(x => [x, TINTA[k]])));
const numero = c => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[valore(c)] || valore(c);
const disegno = (c, nastro) => `${nastro ? `<s class="pp-r">${nastro}</s>` : ''}${SEMI[c[2]] ? `<s class="pp-s${'cq'.includes(c[2]) ? ' r' : ''}">${numero(c)}${SEMI[c[2]][0]}</s>` : ''}${genere(c) === 'm' ? '' : `<s class="pp-p">${genere(c) === 'v' ? '⏳' : '📌'}</s>`}${T.spazio(nomeC(c), `<span class="pp-e">${CARTE[tipo(c)][1]}</span>`)}`;
const cartaH = (c, o = {}) => T.tavolo.carta(nomeC(c), disegno(c), COLORE[tipo(c)], { c, ...o });
const cosaFa = c => `${CARTE[tipo(c)][3]}.${genere(c) === 'v' ? ' ⏳ Si prepara: vale <b>dal prossimo turno</b>.' : genere(c) === 'm' ? '' : ADDOSSO.includes(tipo(c)) || vagone(c) ? '' : ' 📌 Resta davanti a te.'}${aPile(c) ? ' 🔋 Entra con <b>tre pile</b>: quando finiscono si butta.' : ''}`;
const ospite = (st, q) => sapeva(st, q, Array.isArray(st.copia[q]) ? st.pers[q] : st.copia[q] || st.pers[q]);
const sapeva = (st, q, p) => st.imprese && st.leg[q] ? [TUTTI[p][0], TUTTI[p][1], TUTTI[p][2], LEGGENDE[p]] : TUTTI[p];   // le leggende fanno altro
const fama = (st, q) => st.imprese && !st.leg[q] && st.fama[q] > 0 ? `⭐${st.fama[q]}` : '', corona = (st, q) => st.imprese && st.leg[q] ? '👑' : '';
const cuori = (st, q) => !conVite(st, q) ? 'è un fantasma' : st.max[q] > 7 ? `❤️ ${st.vita[q]} su ${st.max[q]}` : '❤️'.repeat(Math.max(0, st.vita[q])) + '🤍'.repeat(Math.max(0, st.max[q] - st.vita[q]));
const gente = (st, k, tiro) => `<ul class="pp-gente${st.nomi.length > 6 ? ' tanti' : ''}">${st.posti.map(q => {
  const x = st.nomi[q], f = !vivo(st, q), r = st.palesi[q], roba = `${f ? '' : fama(st, q)}${st.soldi[q] ? `💎${st.soldi[q]} ` : ''}${st.tavola[q].map(c => T.spazio(nomeC(c), CARTE[tipo(c)][1])).join('')}${st.roba[q].map(id => T.spazio(OGGETTI[id][0], OGGETTI[id][1])).join('')}`;
  return `<li><button data-chi="${q}" class="${q === st.turno ? 'y' : ''}${f ? ' x' : ''}${(st.colpiti || []).includes(q) ? ' colpito' : ''}${tiro && tiro.includes(q) ? ' tiro' : ''}"><span>${r ? RUOLI[r][1] : ''}${f ? '' : corona(st, q)}${T.esc(x)}</span><em>${f ? st.ombra === q ? 'torna' : 'fuori' : `${conVite(st, q) ? `❤️${st.vita[q]}` : '👻'} <b>${st.quante[q]}</b>`}</em>${roba ? `<i>${roba}</i>` : ''}</button></li>`;
}).join('')}</ul>`;
const evento = st => [st.evento, st.show].filter(Boolean).map(e => `<p class="pp-ev"><i>${T.spazio(EVENTI[e][0], EVENTI[e][1])}</i><span><b>${EVENTI[e][0]}</b>${EVENTI[e][2]}</span></p>`).join('');
// ogni frase con la maiuscola e il suo punto
const frase = l => l.map(x => `${T.detto(x.replace(/^[a-zà-ù]/, y => y.toUpperCase()))}${/[!?]$/.test(x) ? '' : '.'}`).join(' ');
const ultimo = st => { const l = st.diario[st.diario.length - 1] || []; return l.length ? `<button class="pp-ultimo" data-storia data-vivo>${frase(l.slice(-3))}</button>` : ''; };
const diario = st => { const l = st.diario[st.diario.length - 1] || [], c = st.e && st.e.girata || st.cima; return `<button class="tv-tappeto pp-diario" data-storia aria-label="Cosa è successo">${c ? `<div class="pp-cima">${cartaH(c)}</div>` : ''}<p class="tv-log">${frase(l.slice(-5))}</p></button>`; };
// il ruolo resta nascosto finché non lo si chiede: accanto c'è gente
const ioRiga = (st, q) => { const o = ospite(st, q); return `<div class="pp-io"><button class="btn alt" data-chi="${q}"><i>${T.spazio(o[0], o[1])}</i><span>${corona(st, q)}${o[0]}<small>${vivo(st, q) ? cuori(st, q) : 'sei fuori'}${st.cfg.pile && vivo(st, q) ? ` 🔋${pileDi(st, q, 'io')}` : ''}</small></span></button><button class="btn alt" data-ruolo aria-label="Il tuo ruolo">🎭 Ruolo</button></div>`; };
const mano = (l, si = () => false, { ferma, davanti = [], siT = () => false, sotto = '', pile = {} } = {}) => {
  const pronte = T.opz.aiuti ? davanti.filter(siT) : [], resto = davanti.filter(c => !pronte.includes(c)), griglia = h => `<div class="tv-mano pp-mano${ferma ? ' ferma' : ''}">${h}</div>`;
  return `${l.length + pronte.length ? griglia(pronte.map(c => T.tavolo.carta(nomeC(c), disegno(c, c in pile ? `🔋 ${pile[c]}` : 'pronta'), COLORE[tipo(c)], { c: 't' + c, tasto: true, si: true })).join('') + l.map(c => cartaH(c, { c: 'm' + c, tasto: true, si: si(c) })).join('')) : '<p class="nota">Non hai carte in mano</p>'}${sotto}${resto.length ? `<p class="fase giorno">Davanti a te</p>${griglia(resto.map(c => T.tavolo.carta(nomeC(c), disegno(c, c in pile && `🔋 ${pile[c]}`), COLORE[tipo(c)], { c: 't' + c, tasto: true, si: siT(c) })).join(''))}` : ''}`;
};
const foglio = (titolo, dentro, fn) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, s => s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fn(b.dataset.k, b, s)));
const lista = (st, l, nota = q => `${conVite(st, q) ? `❤️${st.vita[q]}` : '👻'} <b class="tv-q">${st.quante[q]}</b>`, attr = q => `data-k="${q}"`) => `<div class="pp-lista${l.length > 7 ? ' due' : ''}">${l.map(q => `<button class="btn alt" ${attr(q)}><span>${st.palesi[q] ? RUOLI[st.palesi[q]][1] : ''}${nome(st, q)}</span><em>${nota(q)}</em></button>`).join('')}</div>`;
const scheda = (i, k, t, d) => `<div class="pp-scheda"><i>${T.spazio(t, i)}</i><div><small>${k}</small><b>${t}</b><p>${d}</p></div></div>`;
const cartaRuolo = (st, r) => scheda(RUOLI[r][1], 'Il tuo ruolo', RUOLI[r][0], `${st.tre ? `Manda via l'<b>${RUOLI[PREDA[r]][0]}</b> con le tue mani`.replace("l'<b>G", 'il <b>G') : RUOLI[r][2]}.`);
const daLeggenda = p => scheda('👑', 'Se diventa una leggenda', '', `${LEGGENDE[p]}.`);
const cartaOspite = p => scheda(TUTTI[p][1], 'Chi sei tu', TUTTI[p][0], `${TUTTI[p][3]}.`);
// la bottega: le gemme e i tre oggetti. Brilla quello che si può comprare adesso
const banchetto = (st, q, mia) => !st.cfg.negozio ? '' : `<div class="pp-banco"><b aria-label="Le tue gemme">💎<span>${st.soldi[q]}</span></b>${st.banco.map(id => id ? `<button data-ogg="${id}" class="${mia && st.soldi[q] >= prezzo(st, q, id) && oggettoVa(st, q, id) ? 'si' : ''}"><i>${T.spazio(OGGETTI[id][0], OGGETTI[id][1])}</i><span>${OGGETTI[id][0]}</span><em>💎${mia ? prezzo(st, q, id) : OGGETTI[id][2]}</em></button>` : '').join('')}</div>`;
// il convoglio: quante fermate al capolinea e i tre vagoni, con quanto costano dove sono adesso. m: la mano di chi li può prendere
const binario = (st, q, m) => !st.treno ? '' : `<div class="pp-banco pp-treno"><b aria-label="Fermate che mancano al capolinea">${T.spazio(`${LOCO[st.treno.loco][0]} treno`) || T.spazio(LOCO[st.treno.loco][0], '🚀')}<span>${st.treno.staz.length - st.treno.pos}</span></b>${st.treno.vag.map((c, i) => `<button data-vag="${i}" class="${m && [0, 1].some(av => sale(st, q, m, i, av)) ? 'si' : ''}"><i>${T.spazio(nomeC(c), CARTE[tipo(c)][1])}</i><span>${nomeC(c)}</span><em>${fermata(st, i) ? FERMATE[fermata(st, i)][3] : 'in arrivo'}</em></button>`).join('')}</div>`;
// le imprese: le stelle che restano e le quattro in tavola. Brilla quella che si può fare subito dal suo foglio
const bacheca = (st, q, m) => !st.imprese ? '' : `<div class="pp-imp"><b aria-label="Le tue stelle">${st.leg[q] ? '👑' : '⭐'}${st.fama[q] > 0 ? `<span>${st.fama[q]}</span>` : ''}</b>${st.imprese.map(x => `<button data-imp="${x.id}" class="${m && siFa(st, q, x.id, m).length ? 'si' : ''}${x.s[q] ? ' fatta' : ''}"><i>${x.s[q] ? '✅' : T.spazio(IMPRESE[x.id][0], IMPRESE[x.id][1])}</i><span>${IMPRESE[x.id][2]}</span></button>`).join('')}</div>`;
const guardaImpresa = (st, k, id, m, invia) => {
  const x = st.imprese.find(y => y.id === id); if (!x) return; const [n, e, , d] = IMPRESE[id], l = invia ? siFa(st, k, id, m) : [], chi = Object.keys(x.s).filter(q => +q !== k).map(q => nome(st, +q));
  const dice = x.s[k] ? 'Questa <b>l\'hai già messa</b>.' : st.leg[k] ? 'Se la fai nel tuo turno puoi <b>togliere una vita</b> a un\'altra leggenda.' : st.fama[k] < 1 ? 'Non hai più stelle da mettere.' : invia && st.usi.imp ? 'Un\'impresa per turno: <b>l\'hai già fatta</b>.' : `Se la fai nel tuo turno metti <b>${Math.min(2, st.fama[k]) > 1 ? 'due stelle' : 'l\'ultima stella'}</b>.`;
  T.sheet(`${scheda(e, 'Impresa', n, `${d}.`)}<p class="pp-dist">${dice}${chi.length ? `<br>Ci sono già le stelle di <b>${T.elenco(chi)}</b>.` : ''}</p>${l.length ? '<button class="btn big" id="falla">Falla adesso</button>' : ''}<button class="btn${l.length ? ' alt' : ''}" data-close>Chiudi</button>`, n, s => { const b = s.querySelector('#falla'); if (b) b.onclick = () => { const manda = c => { T.closeSheet(); invia(['i', id, c]); }; if (id === 'blu' && l.length > 1) tante(st, l, 1, () => true, v => manda(v[0]), 'Butta', 'Quale butti dal tavolo?'); else manda(l[0]); }; });
};
const guardaVagone = (st, k, i, m, invia) => {
  const c = st.treno.vag[i]; if (!c) return; const R = st.treno, manca = R.staz.length - R.pos, gratis = ab(st, k, 'scroccone'), s = [0, 1].map(av => fermata(st, i, av)), si = [0, 1].filter(av => invia && sale(st, k, m, i, av));
  const costa = av => gratis ? 'prendilo gratis' : `paga ${FERMATE[s[av]][av || si.length > 1 ? 3 : 2].replace(', mai l\'ultima', '')}`;
  const no = !invia ? 'Si prende <b>nel proprio turno</b>.' : st.usi.vg && !ab(st, k, 'ferroviere') ? 'Un vagone per turno: <b>l\'hai già preso</b>.' : !si.length ? 'Adesso non puoi pagarlo.' : '';
  T.sheet(`${scheda(CARTE[tipo(c)][1], 'Il convoglio', nomeC(c), `${CARTE[tipo(c)][3]}.`)}<p class="pp-dist">${no ? `${no}${gratis ? '' : `<br>${s[0] ? `Adesso costa <b>${FERMATE[s[0]][2]}</b>` : 'Non è ancora a una fermata'}${s[1] ? `, alla prossima <b>${FERMATE[s[1]][2]}</b>` : ''}`}<br>` : ''}🚀 Capolinea ${manca > 1 ? `tra <b>${manca}</b>` : 'alla <b>prossima</b>'}: <b>${LOCO[R.loco][1]}</b></p><div class="${si.length > 1 ? 'pair ' : ''}pp-paga">${si.map((av, n) => `<button class="btn${n ? ' alt' : ' big'}" data-av="${av}">${av ? `Fallo avanzare: ${costa(av)}` : costa(av).replace(/^p/, 'P')}</button>`).join('')}</div><button class="btn${no ? '' : ' alt'}" data-close>Chiudi</button>`, nomeC(c), sh => sh.querySelectorAll('[data-av]').forEach(b => b.onclick = () => {
    const av = +b.dataset.av, n = quantePaga(st, k, s[av]), d = metti(st, k, c), manda = (l, su = null) => { T.closeSheet(); invia(['v', i, av, l, su]); };
    const dove = l => d ? foglio(tipo(c) === 'wp' ? 'Chi rallenti?' : 'Davanti a chi lo metti?', lista(st, d), q => manda(l, +q)) : manda(l), buone = n ? pagabili(st, k, m, s[av]) : [];
    if (!n) dove([]); else tante(st, buone, n, () => true, dove, 'Paga', n > 1 ? 'Con quali due carte paghi?' : 'Con quale carta paghi?');
  }));
};
const schedaOggetto = (id, k = OGGETTI[id][4] === 's' ? 'Vale subito' : 'Resta davanti') => scheda(OGGETTI[id][1], k, OGGETTI[id][0], `${OGGETTI[id][5]}.`);
// cosa si deve scegliere per usare un oggetto: come, su chi, quale carta
const conOggetto = (st, k, id, fine) => {
  const su = come => { const l = suOggetto(st, k, id, come); if (!l) return fine([come, null, null]); foglio(id === 'bic' ? 'Chi riprende una vita?' : 'A chi?', lista(st, l), q => ['ru', 'sp'].includes(come) ? quale(st, +q, c => fine([come, +q, c])) : fine([come, +q, null])); };
  if (!COME[id]) return su(null);
  foglio('Come lo usi?', `<div class="ut-mazzi">${COME[id].map(y => `<button data-k="${y}" ${oggettoVa(st, k, id, y) ? '' : 'disabled'}><b>${T.spazio(CARTE[y][0], CARTE[y][1])} ${CARTE[y][0]}</b><span>${y === 'po' ? 'Colpisce uno <b>a portata</b>' : CARTE[y][3].split('. ')[0]}</span></button>`).join('')}</div>`, su);
};
const guardaOggetto = (st, k, id, invia) => {
  const p = prezzo(st, k, id), no = !invia ? 'Si compra <b>nel proprio turno</b>.' : st.soldi[k] < p ? `Costa <b>${p}</b>, ne hai <b>${st.soldi[k]}</b>. Se ne prende una per ogni vita che togli.` : !oggettoVa(st, k, id) ? 'Adesso non ti serve.' : '';
  T.sheet(`<h3>La bottega</h3>${schedaOggetto(id)}${no ? `<p class="pp-dist">${no}</p><button class="btn" data-close>Chiudi</button>` : `<button class="btn big" id="compra">Compra: 💎 ${p}</button>`}`, OGGETTI[id][0], s => { const b = s.querySelector('#compra'); if (b) b.onclick = () => conOggetto(st, k, id, y => { T.closeSheet(); invia(['n', id, ...y]); }); });
};
// chi è uno, da vicino. invia: solo nel proprio turno, per fargli buttare un oggetto
const dettagli = (st, q, j, invia) => {
  const o = ospite(st, q), io = j === null ? st.tocca : j, r = st.palesi[q];
  T.sheet(`<h3>${r ? RUOLI[r][1] + ' ' : ''}${nome(st, q)}</h3><p class="pp-vite">${vivo(st, q) ? cuori(st, q) : 'È fuori'}${r ? ` · <b>${RUOLI[r][0]}</b>` : ''}</p>${io !== undefined && io !== q && vivo(st, q) ? `<p class="pp-dist">Da ${j === null ? nome(st, io) : 'te'} dista <b>${dist(st, io, q)}</b>${dist(st, io, q) <= gittata(st, io) ? ': ci arrivi' : `: tu arrivi a <b>${gittata(st, io)}</b>`}</p>` : ''}${Array.isArray(st.copia[q]) && st.pers[q] === 'attore' ? st.copia[q].map(p => scheda(TUTTI[p][1], 'Il Due Facce adesso fa', TUTTI[p][0], `${TUTTI[p][3]}.`)).join('') : [].concat(st.copia[q] || st.pers[q]).map(p => scheda(TUTTI[p][1], st.copia[q] ? 'Imita' : corona(st, q) ? '👑 Leggenda' : 'Il suo personaggio', TUTTI[p][0], `${sapeva(st, q, p)[3]}.`)).join('')}${fama(st, q) ? daLeggenda(st.pers[q]) : ''}${st.tavola[q].length ? `<div class="tv-guida pp-g">${st.tavola[q].map(c => `<div>${T.tavolo.carta(nomeC(c), disegno(c, c in st.pile[q] && `🔋 ${st.pile[q][c]}`), COLORE[tipo(c)], { c })}<p><strong>${nomeC(c)}</strong>${CARTE[tipo(c)][3]}</p></div>`).join('')}</div>` : '<p class="nota">Non ha carte davanti</p>'}${pileDi(st, q, 'io') ? `<p class="pp-dist">Ha addosso <b>${pileDi(st, q, 'io')}</b> 🔋</p>` : ''}${st.scoperte && st.scoperte[q].length ? `<p class="fase giorno">In mano</p><div class="tv-mano pp-mano ferma">${st.scoperte[q].map(c => cartaH(c)).join('')}</div>` : ''}${st.cfg.negozio ? `<p class="pp-dist">Ha <b>${st.soldi[q]}</b> 💎</p>` : ''}${st.roba[q].map(id => `${schedaOggetto(id, 'Ha comprato')}${invia && q !== io && st.soldi[io] > OGGETTI[id][2] ? `<button class="btn alt" data-leva="${id}">Fagliela buttare: 💎 ${OGGETTI[id][2] + 1}</button>` : ''}`).join('')}<button class="btn" data-close>Chiudi</button>`, nome(st, q), s => s.querySelectorAll('[data-leva]').forEach(b => b.onclick = () => { T.closeSheet(); invia(['x', q, b.dataset.leva]); }));
};
const storia = st => T.sheet(`<h3>Cosa è successo</h3><div class="pp-storia">${st.diario.slice().reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div><button class="btn" data-close>Chiudi</button>`, 'Cosa è successo');
const ascolta = (el, st, j, mio, invia) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.vita ? v.st : st, c = e.target.closest('[data-chi]'), o = e.target.closest('[data-ogg]'), w = e.target.closest('[data-vag]'), i = e.target.closest('[data-imp]');
  if (c) dettagli(s, +c.dataset.chi, j, invia); else if (o) guardaOggetto(s, j === null ? s.tocca ?? 0 : j, o.dataset.ogg, invia); else if (w) guardaVagone(s, j === null ? s.tocca ?? 0 : j, +w.dataset.vag, mio.m, invia); else if (i) guardaImpresa(s, j === null ? s.tocca ?? 0 : j, i.dataset.imp, mio.m, invia); else if (e.target.closest('[data-storia]')) storia(s);
  else if (e.target.closest('[data-ruolo]')) T.sheet(`${cartaRuolo(st, mio.r)}<button class="btn" data-close>Nascondi</button>`, 'Il tuo ruolo');
});

// perché una carta non si può giocare adesso
const perche = (st, k, c, che) => {
  const id = che === 't' ? tipo(c) : vale(st, k, c);
  if (che === 't' && COSTO[id]) return id === 'sd' ? 'Si usa quando ti sparano.' : pileDi(st, k, c) < COSTO[id] ? `Servono <b>${COSTO[id]} pile</b>: ne ha <b>${pileDi(st, k, c)}</b>.` : id === 'nt' && !st.usi.nt ? 'Prima spara la saetta di questo turno.' : id === 'nt' || id === 'te' ? 'In questo turno l\'hai già usato.' : 'Adesso non serve.';
  if (che === 't') return VAGONI_USA.includes(id) ? 'Adesso non serve.' : genere(c) !== 'v' ? '' : st.fresche.includes(c) ? 'Vale dal prossimo turno.' : SCHIVA_V.includes(id) ? 'Si usa quando ti sparano.' : 'Adesso non serve.';
  if (st.seme && seme(st, c) !== st.seme) return `In questo turno giochi solo ${SEMI[st.seme][0]}.`;
  if (genere(c) !== 'm') return ev(st, 'pieno') ? 'Adesso non si mettono carte davanti.' : id === 'ba' ? 'Non c\'è nessuno da chiudere.' : id === 'fn' ? 'Serve qualcuno che è <b>fuori</b>.' : ADDOSSO.includes(id) ? 'Ce l\'hanno già tutti.' : 'Ne hai già una uguale davanti.';
  if (id === 'mi' && polpettaSi(st, k) && bersagli(st, k, id, c).length) return 'Serve anche una <b>Saetta</b> in mano.';
  if (id === 'nu') return 'Non è ancora stata buttata nessuna carta.';
  if (id === 'bg') return 'Nessun vagone è ancora a una fermata.';
  if (id === 'sb') return 'Serve una carta 📌 davanti a te, e una diversa davanti a un altro.';
  if (id === 'ax' && polpettaSi(st, k)) return 'Nessuno ha carte davanti.';
  if (['po', 'sf', 'mi', 'el', 'ax'].includes(id)) return ev(st, 'discorso') ? 'Adesso niente saette.' : !polpettaSi(st, k) ? 'Hai già sparato la saetta di questo turno.' : `Nessuno a portata: arrivi a distanza <b>${gittata(st, k)}</b>.`;
  if (RISPOSTE.includes(id)) return '';
  if (id === 'to') return ev(st, 'dieta') ? 'Tutti a dieta!' : vivi(st).length < 3 ? 'In due non vale.' : 'Hai già tutte le vite.';
  if (id === 'ug' || id === 'zu') return 'Hai già tutte le vite.';
  if (id === 'cq') return 'Nessun altro ha pile.';
  if (id === 'rz' || id === 'rq') return `Nessuno a portata: arrivi a distanza <b>${gittata(st, k)}</b>.`;
  if (id === 'bt' || id === 'br' || id === 'oi') return ALTRA.includes(id) && st.quante[k] < 2 ? 'Serve un\'altra carta da buttare.' : 'Le vite sono già al massimo.';
  return ALTRA.includes(id) && st.quante[k] < 2 ? 'Serve un\'altra carta da buttare.' : MIRA[id] === 'uno' ? 'Non c\'è nessuno a distanza 1.' : 'Adesso non serve.';
};

// ---- le domande prima di giocare una carta, una alla volta
const tante = (st, m, n, buona, fn, dice = 'Butta', titolo = '') => { const l = []; T.sheet(`<h3>${titolo ? titolo : n > 1 ? `Scegli ${n} carte da buttare` : 'Quale carta butti?'}</h3><div class="tv-mano pp-mano">${m.map((c, i) => cartaH(c, { c: i, tasto: true, si: buona(c) })).join('')}</div><button class="btn" id="fatto" disabled>${dice}</button>`, 'Scegli', s => {
  const f = s.querySelector('#fatto');
  s.querySelectorAll('.tv-mano button').forEach(b => b.onclick = () => { const i = +b.dataset.c; if (!buona(m[i])) return; if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === n) { const v = l.shift(); s.querySelector(`[data-c="${v}"]`).setAttribute('aria-pressed', false); } l.push(i); } b.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); f.disabled = l.length !== n; });
  f.onclick = () => fn(l.map(i => m[i]));
}); };
const TITOLO = { arma: 'A chi la tiri?', uno: 'A chi?', fino2: 'A chi?', chi: 'A chi?', fuori: 'Chi fai rientrare?', anche: 'Chi riprende una vita?' };
const quale = (st, su, fn, id, k, mia) => {
  const l = coseDi(st, id, su, k, mia); if (l.length === 1) return fn(l[0]);
  foglio(`Quale carta di ${nome(st, su)}?`, `<div class="tv-mano pp-mano">${l.map(c => c === 'm' ? `<button data-k="m" class="cg si" style="--c:var(--bg3)"><i><span class="pp-e">🫱</span></i><b>Dalla mano, a caso</b></button>` : `<button data-k="${c}" class="cg si" style="--c:var(--${COLORE[tipo(c)]})"><i>${disegno(c)}</i><b>${nomeC(c)}</b></button>`).join('')}</div>`, fn);
};
const giocata = (st, k, che, c, m, invia) => {
  const id = che === 'g' ? vale(st, k, c) : tipo(c), d = che === 'g' ? [...(ALTRA.includes(id) ? ['altra'] : []), ...scelte(st, k, id, c)] : chiede(st, k, id);
  if (che === 'g' && PIU[id]) d.push('piu');
  passi(st, k, id, che === 'g' ? c : null, d, m, r => { T.closeSheet(); invia([che, c, r.su ?? null, r.cosa ?? r.due ?? null, r.altra ?? null, r.come ?? null, ...(r.piu || r.tranne !== undefined ? [r.piu || 0] : []), ...(r.tranne !== undefined ? [r.tranne] : [])]); }, c);
};
// le domande, una alla volta; carta: quella che si gioca, da non offrire fra quelle da buttare
const passi = (st, k, id, c, d, m, fine, carta) => {
  const r = {};
  const passo = () => {
    const x = d.shift();
    if (!x) return fine(r);
    const ok = v => { r[x] = v; if (x === 'su' && inPiu(st, id, v) && m.length) d.unshift('inpiu'); passo(); };
    if (x === 'inpiu') { const l = m.slice(); leva(l, carta); return tante(st, l, 1, () => true, v => { r.altra = v[0]; passo(); }, 'Butta', `Per tirare ${T.ad(st.nomi[r.su])} ${nome(st, r.su)} butti anche un'altra carta`); }
    if (x === 'altra') { const l = m.slice(); leva(l, carta); return tante(st, l, 1, y => altraVa(st, k, id, y), v => ok(v[0]), id === 'mi' ? 'Tira questa' : 'Butta', id === 'mi' ? 'Quale Saetta spari?' : ''); }
    if (x === 'su') return foglio({ wa: 'A chi dai l\'altro vagone?', wt: 'A chi dai una carta?' }[id] || TITOLO[MIRA[id]], lista(st, id === 'sb' ? bersagli(st, k, id, c).filter(q => scambio(st, k, q, r.altra).length) : bersagli(st, k, id, c)), q => ok(+q));
    if (x === 'mia') return tante(st, blu(st, k).filter(a => bersagli(st, k, id, c).some(q => scambio(st, k, q, a).length)), 1, () => true, v => { r.altra = v[0]; passo(); }, 'Do questa', 'Quale tua carta dai?');
    if (x === 'scarto') return tante(st, st.ultime, 1, () => true, v => { r.cosa = v[0]; passo(); }, 'Prendo questa', 'Quale ti riprendi?');
    if (x === 'vagone') return foglio('Quale vagone prendi?', `<div class="ut-mazzi">${fermi(st, k).map(w => `<button data-k="${w}"><b>${T.spazio(nomeC(w), CARTE[tipo(w)][1])} ${nomeC(w)}</b><span>${CARTE[tipo(w)][3]}</span></button>`).join('')}</div>`, w => { r.cosa = w; const l = metti(st, k, w); if (!l) return passo(); foglio('Davanti a chi lo metti?', lista(st, l), q => { r.su = +q; passo(); }); });
    if (x === 'corsa') return foglio(`Al capolinea: ${LOCO[st.treno.loco][1]}`, '<div class="ut-mazzi"><button data-k="no"><b>Non succede niente</b>Il convoglio riparte e basta</button><button data-k="due"><b>Succede due volte</b>Vale per tutti, anche per te</button></div>', v => { r.come = v; passo(); });
    if (x === 'bagagli') return foglio('Come lo usi?', `<div class="ut-mazzi">${BAGAGLI.filter(y => bagaglio(st, k, y).length).map(y => `<button data-k="${y}"><b>${y === 'pe' ? 'Una saetta in più' : `${T.spazio(CARTE[y][0], CARTE[y][1])} ${CARTE[y][0]}`}</b><span>${y === 'pe' ? 'Colpisce uno <b>a portata</b>' : CARTE[y][3]}</span></button>`).join('')}</div>`, v => { r.come = v; foglio('A chi?', lista(st, bagaglio(st, k, v)), q => { r.su = +q; if (v === 'pe') return passo(); quale(st, r.su, y => { r.cosa = y; passo(); }, v); }); });
    if (x === 'tranne') return foglio('Chi lasci in pace?', `<button class="btn big" data-k="no">Nessuno</button>${lista(st, altri(st, k))}`, q => { if (q !== 'no') r.tranne = +q; passo(); });
    if (x === 'due') { const l = vicini(st, r.su, k); return l.length ? foglio(`E chi accanto ${T.ad(st.nomi[r.su])} ${nome(st, r.su)}?`, lista(st, l), q => ok(+q)) : ok(null); }
    if (x === 'cosa') return quale(st, r.su, ok, id, k, r.altra);
    if (x === 'piu') {
      const n = piuMax(st, k, id, c, r.su); if (n < 1) return ok(0);
      const uno = PIU[id], voci = (l, t) => foglio(t, `<div class="ut-mazzi">${l.map(([v, a, b]) => `<button data-k="${v}"><b>${a}</b>${b}</button>`).join('')}</div>`, v => ok(+v));
      if (id === 'sq') return voci([[1, 'La prendo io', `🔋 ${uno} pile`], [0, 'Si butta e basta', 'Non spendo niente']], 'La prendi tu?');
      if (id === 'rz') return voci([[1, 'La riprendo', `🔋 ${uno} pile, solo se la schiva`], [0, 'La lascio andare', 'Non spendo niente']], 'E se la schiva?');
      if (id === 'zu' || id === 'cz') return voci(Array.from({ length: n + 1 }, (_, i) => [i, id === 'zu' ? i ? `${i + 1} vite` : 'Una vita' : carte(i + 2).replace(/^./, y => y.toUpperCase()), i ? `🔋 ${i * uno} pile` : 'Non spendo niente']), 'Quante pile usi?');
      const l = [], altre = bersagli(st, k, id, c).filter(q => q !== r.su);
      return T.sheet(`<h3>Ne colpisci altri?</h3><p class="pp-dist">Una pila a testa: puoi sceglierne <b>${n}</b></p>${lista(st, altre)}<button class="btn big" id="fatto">No, basta così</button>`, 'Altri', s => {
        const f = s.querySelector('#fatto'); f.onclick = () => ok(l.slice());
        s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const q = +b.dataset.k; if (l.includes(q)) l.splice(l.indexOf(q), 1); else { if (l.length === n) return; l.push(q); } b.setAttribute('aria-pressed', l.includes(q)); T.tone(520, .05); f.textContent = l.length ? `Anche ${l.length > 1 ? `questi ${l.length}` : st.nomi[l[0]]}: 🔋 ${l.length}` : 'No, basta così'; });
      });
    }
    foglio('Cosa gli fai perdere?', '<div class="ut-mazzi"><button data-k="m"><b>Una carta dalla mano</b>A caso</button><button data-k="t"><b>Una carta che hanno davanti</b>A caso. Chi non ne ha la perde dalla mano</button></div>', ok);
  };
  passo();
};
// tutte le carte che ci sono in questa partita (Comando io), senza quelle che si giocano solo per rispondere
const TIPI_GIOCO = st => [...new Set([...MAZZO, ...(st.cfg.doppia ? DOPPIA : []), ...(st.cfg.buio ? BUIO : []), ...(st.cfg.pile ? GIOCATTOLI : []), ...(st.cfg.treno ? TRENINO : [])].map(tipo))].filter(id => !RISPOSTE.includes(id) && !NOORDINE.includes(id));
const mossaMia = (st, k, a, m, invia) => {
  const [che, , , n] = a, fine = (l, su = null, cosa = null) => { T.closeSheet(); invia(['az', che, l, su, cosa]); };
  const poi = l => {
    const chi = suAz(st, k, che);
    if (che === 'dorotea') return foglio('A chi lo ordini?', lista(st, chi), q => foglio('Quale carta deve giocare?', `<div class="tv-mano pp-mano">${TIPI_GIOCO(st).map(id => `<button data-k="${id}" class="cg si" style="--c:var(--${COLORE[id]})"><i>${T.spazio(CARTE[id][0], `<span class="pp-e">${CARTE[id][1]}</span>`)}</i><b>${CARTE[id][0]}</b></button>`).join('')}</div>`, id => fine(l, +q, id)));
    if (che === 'rimbalzo') return foglio('A chi?', lista(st, altri(st, k).filter(q => st.tavola[q].length)), q => foglio('Quale carta?', `<div class="tv-mano pp-mano">${st.tavola[+q].map(c => `<button data-k="${c}" class="cg si" style="--c:var(--${COLORE[tipo(c)]})"><i>${disegno(c)}</i><b>${nomeC(c)}</b></button>`).join('')}</div>`, c => fine(l, +q, c)));
    if (che === 'letto') return tante(st, fisse(st, k, 'wl'), 1, () => true, v => foglio('A chi la tiri?', lista(st, chi), q => fine([], +q, v[0])), 'Tira questa', 'Quale carta 📌 tiri?');
    if (che === 'borsetta') return tante(st, [...m.filter(c => 'ba'.includes(genere(c))), ...fisse(st, k)], 1, () => true, v => foglio('A chi rubi?', lista(st, chi), q => quale(st, +q, c => fine(v, +q, c))), 'Butta', 'Quale carta 📌 butti?');
    return chi ? foglio(che === 'gag' ? 'Chi ha parlato?' : che === 'ladro' ? 'A chi la rubi?' : che === 'mercante' ? 'A chi?' : 'A chi la tiri?', lista(st, chi), q => fine(l, +q)) : fine(l);
  };
  if (!n || che === 'borsetta') return poi([]);
  if (che === 'vendi') return poi([m.find(c => tipo(c) === 'to')]);
  tante(st, m, n, c => buonaPer(st, k, che, c), poi, ['guantone', 'fioraia'].includes(che) ? 'Tira questa' : che === 'mercante' ? 'Dai questa' : 'Butta', ['guantone', 'fioraia'].includes(che) ? 'Quale carta tiri?' : che === 'mercante' ? 'Quale carta dai?' : '');
};

// ---- i compiti: cosa legge chi tocca, cosa leggono gli altri, cosa si vede, i tasti, e il montaggio
const spiegata = (st, k, c, si) => { const che = c[0], x = c.slice(1), p = si ? '' : perche(st, k, x, che); return [`${cosaFa(x)}${tipo(x) === 'nu' && st.marrone ? ` Adesso è <b>«${CARTE[tipo(st.marrone)][0]}»</b>.` : ''}${p ? ` <b>${p}</b>` : ''}`, nomeC(x), COLORE[tipo(x)]]; };
const rispondi = (st, k, dice, base, torna, sc, da) => (el, manda) => {
  alto(el); const b = el.querySelector('#ok'); let scelta = null;
  const manda1 = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }, via = c => manda1(['s', c.slice(1), c[0]]);
  tocchi(el, (c, ok) => { const r = spiegata(st, k, c, true); if (!ok) r[0] += ' <b>Qui non va.</b>'; return r; }, (c, si) => { scelta = si ? c : null; b.textContent = scelta ? `${dice} «${nomeC(c.slice(1))}»` : base; b.classList.toggle('vieta', !scelta); }, via);
  b.onclick = () => scelta ? via(scelta) : manda1('prendo');
  const d = el.querySelector('#scarica'); if (d) d.onclick = () => { const chi = c => foglio('Su chi la scarichi?', lista(st, vicini(st, k, da)), q => { T.closeSheet(); d.disabled = true; manda1(['d', c, +q]); }); if (sc.length > 1) tante(st, sc, 1, () => true, v => chi(v[0])); else chi(sc[0]); };
  const r = el.querySelector('#torna'); if (r) r.onclick = () => { r.disabled = true; manda1(['s', torna, 'r']); };
};
const difesa = (con, dice, base, testo) => (st, t, mio, k) => {
  const l = con(st, k, mio.m, t), si = (c, d) => l.some(([x, y]) => x === c && y === d), torna = (l.find(y => y[1] === 'r') || [])[0], sc = scarica(st, k, mio.m, t);
  return [mano(mio.m, c => si(c, 'm'), { davanti: st.tavola[k].filter(c => !T.opz.aiuti || si(c, 't')), siT: c => si(c, 't'), pile: st.pile[k] }), `${spiega(testo(st, t, k))}<button class="btn big vieta" id="ok">${base}</button>${torna ? `<button class="btn alt" id="torna">Capriola, e la riprendi: 🔋 ${RIPRENDI}</button>` : ''}${sc.length ? '<button class="btn alt" id="scarica">Scaricala su un altro</button>' : ''}`, rispondi(st, k, dice, base, torna, sc, t.da)];
};
const chiTira = (st, t) => t.da === null || t.da === undefined ? '' : `da ${nome(st, t.da)}`;
const scegliTante = (st, t, mio, k, n, base, testo, dice = n ? 'Butta' : 'Cambia') => [mano(mio.m, () => true), `${spiega(testo || (n ? `Puoi tenere <b>${carte(mio.m.length - n)}</b>: scegline <b>${n}</b> da buttare.` : 'Tocca le carte che vuoi <b>cambiare</b>.'))}<button class="btn big" id="ok" ${n ? 'disabled' : ''}>${base}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')];
  tasti.forEach((x, i) => x.onclick = () => {
    if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (n && l.length === n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); }
    x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); b.disabled = n ? l.length !== n : false; b.textContent = l.length ? typeof dice === 'function' ? dice(l.length) : `${dice} ${carte(l.length)}` : base;
  });
  b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(l.length ? ['c', l.map(i => mio.m[i])] : 'no'); };
}];
// una carta sola: da dare, da buttare. no: il tasto per non farlo
const unaSola = (mio, testo, dice, no) => [mano(mio.m, () => true), `${spiega(testo)}<button class="btn big" id="ok" ${no ? '' : 'disabled'}>${no || 'Scegli una carta'}</button>`, (el, manda) => {
  alto(el); const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null;
  tocchi(el, c => [cosaFa(c.slice(1)), nomeC(c.slice(1)), COLORE[tipo(c.slice(1))]], c => { s = c && c.slice(1); b.disabled = !s && !no; b.textContent = s ? `${dice} «${nomeC(s)}»` : no || 'Scegli una carta'; });
  b.onclick = () => via(s ? ['c', [s]] : 'no');
}];
const titolo = (st, t) => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](st, t) : COMPITI[t.f][0];
const siNo = (si, no) => `<button class="btn big" id="ok" data-x="si">${si}</button><button class="btn alt" id="no" data-x="no">${no}</button>`;
const tastiGente = (st, l, nota) => lista(st, l, nota, q => `data-q="${q}"`);
const suQ = (el, manda) => { alto(el); el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { b.disabled = true; manda(['q', +b.dataset.q, ...(b.dataset.w ? [b.dataset.w] : [])]); }); };
const suI = (el, manda) => { alto(el); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { b.disabled = true; manda(['i', b.dataset.i]); }); };
const COMPITI = {
  rinuncia: ['Peschi una carta in meno?', 'decide quanto pescare', (st, t, mio, k) => [`${scheda(IMPRESE.rinuncia[1], 'Impresa', IMPRESE.rinuncia[0], 'Rinunci a <b>una carta</b> di quelle che stai per pescare.')}`, siNo(st.leg[k] ? 'Sì, e tolgo una vita a uno' : st.fama[k] > 1 ? 'Sì, e metto due stelle' : 'Sì, e metto l\'ultima stella', 'No, pesco tutto')]],
  vanto: ['Di quale ti vanti?', 'si vanta di un\'impresa', (st, t, mio, k) => [`<p class="nota">In questo turno niente imprese: <b>racconta una bugia</b> e metti una stella. Poi quella non la potrai più fare</p><div class="ut-mazzi">${st.imprese.filter(x => !x.s[k]).map(x => `<button data-i="${x.id}"><b>${T.spazio(IMPRESE[x.id][0], IMPRESE[x.id][1])} ${IMPRESE[x.id][0]}</b><span>${IMPRESE[x.id][3]}</span></button>`).join('')}</div>`, '', suI]],
  colpaccio: ['Impresa! A chi togli una vita?', 'ha fatto un\'impresa', (st, t, mio, k) => [`<p class="nota">«<b>${IMPRESE[t.id][0]}</b>» ce l'hai fatta. Scegli un'altra leggenda</p>${tastiGente(st, vittime(st, k))}`, '<button class="btn alt" id="no" data-x="no">Lascio stare</button>', suQ]],
  evasione: ['Sei chiuso in cella!', 'è chiuso in cella', (st, t, mio) => { const l = mio.m.filter(c => seme(st, c) === 'c'), [a, b, c] = unaSola({ m: l }, 'Butta <b>un ♥</b> ed esci. Oppure gira una carta: se è un ♥ esci lo stesso.', 'Butta', 'Giro una carta'); return [a, b, c]; }],
  sorte: [(st, t) => `Scegli la carta per ${t.per === t.q ? 'te' : nome(st, t.per)}`, 'sceglie che carta esce', (st, t, mio) => [`<p class="nota"><b>${CARTE[t.che][0]}</b>. ${CARTE[t.che][3]}</p><div class="tv-mano pp-mano">${(mio.v || []).map((c, i) => cartaH(c, { c: i, tasto: true, si: true })).join('')}</div>`, `${spiega(`Vale solo quella che scegli${t.q === st.turno ? ', e poi <b>la tieni tu</b>' : ''}.`)}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'); let s = null; tocchi(el, i => [`Conta il seme e il numero: ${cartaDetta(mio.v[i]).replace(/\*/g, '')}`, nomeC(mio.v[i]), COLORE[tipo(mio.v[i])]], i => { s = i; b.disabled = i === null; b.textContent = i === null ? 'Scegli una carta' : `Esce ${cartaDetta(mio.v[i]).replace(/\*/g, '')}`; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['i', +s]); }; }]],
  sbircia: [(st, t) => `Le carte di ${nome(st, t.a)}`, 'guarda le carte di un altro', (st, t, mio) => unaSola({ m: mio.v || [] }, 'Prendi <b>quella che vuoi</b>.', 'Prendi')],
  dona: ['Ne regali una?', 'ha pescato tre carte', (st, t, mio, k) => [mano(mio.v || [], () => true), `${spiega('Ne puoi <b>regalare una</b>. Le altre le tieni.')}<button class="btn big" id="ok">Le tengo tutte</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'), via = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }; let s = null; tocchi(el, c => [cosaFa(c.slice(1)), nomeC(c.slice(1)), COLORE[tipo(c.slice(1))]], c => { s = c && c.slice(1); b.textContent = s ? `Regala «${nomeC(s)}»` : 'Le tengo tutte'; }); b.onclick = () => s ? foglio('A chi la regali?', lista(st, altri(st, k)), q => { T.closeSheet(); via(['d', s, +q]); }) : via('no'); }]],
  capolinea: ['Capolinea! Prendi un vagone?', 'può prendere un vagone', (st, t, mio, k) => [`<div class="who corto"><p class="lead">Ultima occasione, poi arriva:</p><p><b>${t.eff ? LOCO[st.treno.loco][1] : 'niente'}${t.eff > 1 ? ', due volte' : ''}</b></p></div>${binario(st, k, mio.m)}`, '<button class="btn big" id="ok" data-x="no">Lo lascio andare</button>']],
  pendo: ['Il convoglio si è mosso', 'può cambiare una carta', (st, t, mio) => unaSola(mio, 'Puoi <b>cambiare una carta</b>: la butti e ne peschi un\'altra.', 'Cambia', 'No, le tengo')],
  mappa: ['Le prossime due carte', 'guarda le prossime carte', (st, t, mio) => unaSola({ m: mio.v || [] }, 'Le stai per pescare. Una la puoi <b>buttare</b>.', 'Butta', 'Vanno bene così')],
  posta: ['Quale carta dai?', 'sceglie una carta da dare', (st, t, mio) => unaSola({ m: mio.v || [] }, `Una va ${T.ad(st.nomi[t.a])} <b>${nome(st, t.a)}</b>, le altre le tieni.`, 'Dai')],
  salotto: ['Quale vagone tieni?', 'sceglie un vagone', (st, t) => [`<p class="nota">L'altro va ${T.ad(st.nomi[t.a])} <b>${nome(st, t.a)}</b></p><div class="ut-mazzi">${t.carte.map((c, i) => `<button data-i="${i}"><b>${T.spazio(nomeC(c), CARTE[tipo(c)][1])} ${nomeC(c)}</b><span>${CARTE[tipo(c)][3]}</span></button>`).join('')}</div>`, '', (el, manda) => { alto(el); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { b.disabled = true; manda(['i', +b.dataset.i]); }); }]],
  assalto: ['Assalto! Cosa tieni?', 'è sotto assalto', (st, t, mio, k) => { const [a, b, c] = scegliTante(st, t, { m: st.tavola[k] }, k, 0, 'Butto tutto', 'Tocca le carte che vuoi <b>tenere</b>: per ognuna ti arriva <b>una saetta</b>.', n => `Tengo ${carte(n)}: ${n > 1 ? `${n} saette` : 'una saetta'} in arrivo`); return [a, b, c]; }],
  robot: ['A chi mandi il robottino?', 'manda via il robottino', (st, t, mio, k) => [`<div class="who corto"><p class="s">${T.spazio('robottino')}</p><p>Gli restano <b>${pileDi(st, k, t.c)}</b> pile</p></div>${tastiGente(st, senzaRobot(st, k))}`, '', suQ]],
  regali: ['Quali tieni?', 'prepara i regali', (st, t, mio) => scegliTante(st, t, { m: mio.v || [] }, t.q, t.n, `Scegline ${t.n}`, `Tieni <b>${carte(t.n)}</b>. Le altre le regali, una a testa.`, 'Tieni')],
  lascia: [(st, t) => ({ pk: 'Carte in tavola!', tr: 'Il ventilatore!', sg: 'Colpito dal mestolo!', pq: 'Sei tutto bagnato!' })[t.poi] || `Una carta ${T.ad(st.nomi[t.a])} ${nome(st, t.a)}`, '', (st, t, mio) => unaSola(mio, ({ pk: 'Butta una carta. Se nessuno butta un <b>asso</b>, chi l\'ha giocata ne prende due.', tr: 'Butta una carta: poi ne peschi <b>due</b>.', sg: 'Devi <b>buttare una carta</b>.', pq: 'L\'hai schivata, ma era una <b>Pistola ad acqua</b>: butta una carta.' })[t.poi] || `Hai più carte: <b>dagliene una</b>, quella che vuoi.`, t.poi === 'dono' ? 'Dai' : 'Butta')],
  colletta: ['La tassa galattica!', '', (st, t, mio, k) => {
    const n = Math.min(2, mio.m.length), f = fuga(st, k, mio.m, t), base = 'Niente: una vita in meno';
    return [mano(mio.m, () => true), `${spiega(`Butta <b>${carte(n)}</b>, se no perdi una vita.`)}<button class="btn big vieta" id="ok">${base}</button>${f.length ? `<button class="btn alt" id="fuga">Scappa con «${nomeC(f[0][0])}»</button>` : ''}`, (el, manda) => {
      alto(el); const b = el.querySelector('#ok'), g2 = el.querySelector('#fuga'), l = [], tasti = [...el.querySelectorAll('.tv-mano button')], via = x => { b.disabled = true; b.dataset.fermo = 1; if (g2) g2.disabled = true; manda(x); };
      tasti.forEach((x, i) => x.onclick = () => { if (l.includes(i)) l.splice(l.indexOf(i), 1); else { if (l.length === n) tasti[l.shift()].setAttribute('aria-pressed', false); l.push(i); } x.setAttribute('aria-pressed', l.includes(i)); T.tone(520, .05); const si = l.length === n; b.classList.toggle('vieta', !si); b.textContent = si ? `Butta ${carte(n)}` : l.length ? `Scegline ${n}, o perdi una vita` : base; });
      b.onclick = () => via(l.length === n ? ['c', l.map(i => mio.m[i])] : 'prendo'); if (g2) g2.onclick = () => via(['s', ...f[0]]);
    }];
  }],
  scampo: ['Puoi scappare!', 'può scappare', difesa(fuga, 'Scappa con', 'Lascia fare', (st, t) => `<b>${nome(st, t.da)}</b> gioca «${CARTE[t.id][0]}» contro di te. ${T.opz.aiuti ? 'Tocca una carta che <b>brilla</b> per scappare' : 'Hai una carta per scappare?'}`)],
  salvo: [(st, t) => `Salvi ${nome(st, t.per)}?`, '', (st, t, mio) => [`<div class="who corto"><p class="s">${T.spazio('medicina')}</p><p><b>${nome(st, t.per)}</b> sta per perdere ${t.n > 1 ? `${t.n} vite: gliene salvi una` : 'una vita'}. Ne ha <b>${st.vita[t.per]}</b>.</p></div>`, `<button class="btn big" id="ok" data-v="mazzo">Salva, e pesco dal mazzo</button>${st.quante[t.per] ? '<button class="btn alt" data-v="mano">Salva, e pesco dalla sua mano</button>' : ''}<button class="btn alt" data-v="">Lascio stare</button>`, (el, manda) => { alto(el); el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-v]').forEach(y => { y.disabled = true; y.dataset.fermo = 1; }); manda(b.dataset.v ? ['v', b.dataset.v] : 'prendo'); }); }]],
  sorso: ['Riprendi una vita?', 'può riprendere una vita', (st, t, mio) => unaSola(mio, 'Hanno usato una Medicina: <b>butta una carta</b> e riprendi una vita.', 'Butta', 'No, le tengo')],
  tiri: ['Peschi o tiri?', 'decide se pescare o tirare', (st, t, mio, k) => [`<p class="nota">Tocca a chi vuoi <b>tirare</b>: per ognuno peschi una carta in meno</p>${lista(st, bersagli(st, k, 'pe'))}`, `<button class="btn big" id="ok">Pesco ${carte(t.n)}</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'), l = [], tasti = [...el.querySelectorAll('.pp-lista [data-k]')];
    tasti.forEach(x => x.onclick = () => { const q = +x.dataset.k; if (l.includes(q)) l.splice(l.indexOf(q), 1); else { if (l.length === t.n) return; l.push(q); } x.setAttribute('aria-pressed', l.includes(q)); T.tone(520, .05); const r = t.n - l.length; b.textContent = l.length ? `Tiro ${l.length > 1 ? `${l.length} saette` : 'una saetta'}${r ? ` e pesco ${carte(r)}` : ''}` : `Pesco ${carte(t.n)}`; });
    b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(l.length ? ['t', l] : 'no'); };
  }]],
  attore: ['Cambi personaggi?', 'può cambiare personaggi', (st, t, mio, k) => [`<p class="nota">Adesso fai <b>questi due</b></p>${[].concat(st.copia[k] || []).map(p => scheda(TUTTI[p][1], '', TUTTI[p][0], `${TUTTI[p][3]}.`)).join('')}`, '<button class="btn big" id="ok" data-x="no">Tengo questi</button><button class="btn alt" id="no" data-x="si">Ne pesco altri due</button>']],
  usalo: ['È uscito questo!', 'ha preso un oggetto', (st, t, mio, k) => [schedaOggetto(t.id), '<button class="btn big" id="ok">Usalo</button><button class="btn alt" id="no" data-x="no">Buttalo via</button>', (el, manda) => { alto(el); const b = el.querySelector('#ok'); b.onclick = () => conOggetto(st, k, t.id, y => { T.closeSheet(); b.disabled = true; b.dataset.fermo = 1; manda(['n', t.id, ...y]); }); }]],
  ordina: [(st, t) => `${nome(st, t.per)} ce l'ha!`, 'comanda una carta', (st, t, mio) => [`<div class="tv-una">${cartaH(t.c)}</div>`, `${spiega(`La gioca <b>${nome(st, t.per)}</b>, ma <b>scegli tu</b> contro chi.`)}<button class="btn big" id="ok">Scegli</button><button class="btn alt" id="no" data-x="no">Lascia stare</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'), id = vale(st, t.per, t.c); b.onclick = () => passi(st, t.per, id, t.c, scelte(st, t.per, id, t.c), [], r => { T.closeSheet(); b.disabled = true; b.dataset.fermo = 1; manda(['o', r.su ?? null, r.cosa ?? r.due ?? null, r.come ?? null]); }, t.c); }]],
  colpo: ['Ti sta arrivando!', '', difesa(schivate, 'Schiva con', 'Prendila: una vita in meno', (st, t, k) => `${t.da === null ? `Una polpetta${t.treno ? ' <b>dal convoglio</b>' : ''}` : `<b>${nome(st, t.da)}</b> ti ha sparato ${t.c && tipo(t.c) !== 'po' ? `«${nomeC(t.c)}»` : 'una saetta'}`}. ${t.serve[k] > 1 ? `Servono <b>${t.serve[k]} schivate</b>.` : T.opz.aiuti ? 'Tocca una carta che <b>brilla</b> per schivarla.' : 'Hai una carta per <b>schivarla</b>?'}`)],
  nipoti: ['Arrivano i robot!', '', difesa(lanci, 'Butta', 'Niente: una vita in meno', () => 'Butta una <b>Saetta</b>, se no perdi una vita.')],
  duello: ['Duello: tocca a te', 'è nel duello', difesa(lanci, 'Tira', 'Mi arrendo: una vita in meno', (st, t, k) => `Contro <b>${nome(st, k === t.da ? t.a : t.da)}</b>. Spara una <b>Saetta</b>: il primo che non ne ha più perde.`)],
  giro: ['Giro di schivate', 'deve schivare', difesa(schivate, 'Schiva con', 'Non ce l\'ho: due vite in meno', () => 'Butta una <b>schivata</b>: il primo che non può perde due vite.')],
  rimbalzo: ['Tirano a una tua carta', 'difende la sua carta', difesa(schivate, 'Salvala con', 'Lasciala andare', (st, t) => `Vogliono buttare giù <b>${nomeC(t.cosa)}</b>.`)],
  buffet: ['Scegli una carta', 'sceglie dal bottino', (st, t) => [`<div class="tv-mano pp-mano">${t.carte.map((c, i) => cartaH(c, { c: i, tasto: true, si: true })).join('')}</div>`, `${spiega('Prendine <b>una</b>. Le altre restano per chi viene dopo.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => {
    alto(el); const b = el.querySelector('#ok'); let s = null; const via = i => { b.disabled = true; b.dataset.fermo = 1; manda(['b', +i]); };
    tocchi(el, i => [cosaFa(t.carte[i]), nomeC(t.carte[i]), COLORE[tipo(t.carte[i])]], i => { s = i; b.disabled = s === null; b.textContent = s === null ? 'Scegli una carta' : `Prendi «${nomeC(t.carte[s])}»`; }, via); b.onclick = () => via(s);
  }]],
  piatti: [(st, t) => t.tutte ? 'Il circo: quale butti?' : 'Che botta! Quale butti?', '', (st, t, mio, k) => [`<div class="tv-mano pp-mano">${piattiDi(st, t, k).map(c => cartaH(c, { tasto: true, si: true })).join('')}</div>`, `${spiega('Una delle carte che hai <b>davanti</b> va buttata.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'); let s = null; tocchi(el, c => [cosaFa(c), nomeC(c), COLORE[tipo(c)]], c => { s = c; b.disabled = !c; b.textContent = c ? `Butta «${nomeC(c)}»` : 'Scegli una carta'; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['d', s]); }; }]],
  scarta: ['Troppe carte in mano', 'butta le carte di troppo', (st, t, mio, k) => scegliTante(st, t, mio, k, t.n, `Scegline ${t.n}`)],
  cambio: ['Cambi qualche carta?', 'può cambiare le carte', (st, t, mio, k) => scegliTante(st, t, mio, k, 0, 'Le tengo tutte')],
  mangia: ['Dai una vita a qualcuno?', 'può dare una vita a un altro', (st, t, mio, k) => [tastiGente(st, altri(st, k).filter(q => ferito(st, q))), '<button class="btn big" id="ok" data-x="no">No, me la tengo</button>', suQ]],
  vestito: ['Ti cambi?', 'può diventare un altro personaggio', (st, t, mio, k) => [`${scheda(ospite(st, k)[1], 'Adesso sei', ospite(st, k)[0], `${ospite(st, k)[3]}. Hai <b>${st.vita[k]}</b> vite.`)}${mio.v ? scheda(TUTTI[mio.v][1], 'Puoi diventare', TUTTI[mio.v][0], `${TUTTI[mio.v][3]}. Avresti <b>${Math.min(2, st.max[k])}</b> vite.`) : ''}`, siNo('Mi cambio', 'Resto così')]],
  imita: ['Chi imiti in questo turno?', 'sceglie chi imitare', (st, t, mio, k) => [`<div class="ut-mazzi">${altri(st, k).map(q => `<button data-q="${q}"><b>${T.spazio(TUTTI[st.pers[q]][0], TUTTI[st.pers[q]][1])} ${TUTTI[st.pers[q]][0]}</b><span>${TUTTI[st.pers[q]][3]}</span></button>`).join('')}</div>`, '', suQ]],
  bere: ['Un bicchierino?', 'decide se pescare', () => [`<div class="who corto"><p class="s">${T.spazio('bibita')}</p><p>Salti la pesca e riprendi una vita</p></div>`, siNo('Riprendo una vita', 'No, pesco')]],
  rossonero: ['Rosso o nero?', 'indovina il colore', (st, t, mio) => [mano(mio.m, () => false, { ferma: true }), `${spiega('Se indovini la <b>tieni</b> e continui. Se sbagli hai finito di pescare.')}<div class="pair"><button class="btn vieta" id="ok" data-x="rosso">♥ ♦ Rosso</button><button class="btn alt" data-x="nero">♠ ♣ Nero</button></div>`]],
  prima: ['Da dove peschi?', 'decide da dove pescare', (st, t, mio, k) => t.che === 'scarti' ? [`<div class="tv-una">${st.cima ? cartaH(st.cima) : ''}</div>`, `<button class="btn big" id="ok" data-x="scarti">Prendi «${st.cima ? nomeC(st.cima) : 'dagli scarti'}»</button><button class="btn alt" id="no" data-x="mazzo">No, pesco dal mazzo</button>`] :
    [t.che === 'mano' ? `<p class="nota">La prima carta la puoi prendere <b>dalla mano</b> di uno</p>${tastiGente(st, altri(st, k).filter(q => st.quante[q]))}` : `<p class="nota">Puoi prendere <b>una carta davanti a uno</b>, invece di pescare</p><div class="pp-lista">${altri(st, k).flatMap(q => st.tavola[q].map(c => `<button class="btn alt" data-q="${q}" data-w="${c}"><span>${T.spazio(nomeC(c), CARTE[tipo(c)][1])} ${nomeC(c)}</span><em>${nome(st, q)}</em></button>`)).join('')}</div>`, '<button class="btn big" id="ok" data-x="mazzo">Pesco dal mazzo</button>', suQ]],
  scegli: [(st, t) => t.vende ? 'Quale vendi per una 💎?' : t.via > 1 ? 'Quali due rimetti nel mazzo?' : 'Quale rimetti nel mazzo?', 'sceglie le sue carte', (st, t, mio) => [`<div class="tv-mano pp-mano">${(mio.v || []).map((c, i) => cartaH(c, { c: i, tasto: true, si: true })).join('')}</div>`, `${spiega('Le altre <b>le tieni tu</b>.')}<button class="btn big" id="ok" disabled>Scegli una carta</button>`, (el, manda) => { alto(el); const b = el.querySelector('#ok'); let s = null; tocchi(el, i => [cosaFa(mio.v[i]), nomeC(mio.v[i]), COLORE[tipo(mio.v[i])]], i => { s = i; b.disabled = i === null; b.textContent = i === null ? 'Scegli una carta' : `${t.vende ? 'Vendi' : 'Rimetti'} «${nomeC(mio.v[i])}»`; }); b.onclick = () => { b.disabled = true; b.dataset.fermo = 1; manda(['i', +s]); }; }]],
  seme: ['Che seme giochi?', 'sceglie un seme', (st, t, mio) => [mano(mio.m, () => false, { ferma: true }), `<div class="pp-semi">${Object.entries(SEMI).map(([k, [s, n]]) => `<button class="btn${'cq'.includes(k) ? ' vieta' : ' alt'}" data-seme="${k}">${s} ${n}</button>`).join('')}</div>`, (el, manda) => { alto(el); el.querySelectorAll('[data-seme]').forEach(b => b.onclick = () => { b.disabled = true; manda(['s', b.dataset.seme]); }); }]]
};

g.scena = (st, j, capo) => {
  ripara(st);
  const k = st.tocca, t = st.ora, insieme = t && t.chi && st.cfg.tel, mia = insieme ? t.chi.includes(j) : T.tua(st, j), mio = st.mio || { m: [] }, io = j === null ? k : j, chi = k === undefined ? '' : nome(st, k);
  const m = f => (el, manda, nuovo) => { ascolta(el, st, j, mio, mia && ['turno', 'capolinea'].includes(st.fase) ? x => { const b = el.querySelector('#ok'); if (b) { b.disabled = true; b.dataset.fermo = 1; } manda(x); } : null); return (f || alto)(el, manda, nuovo); };
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">${st.chi === 'w' ? 'Vince l\'ultimo rimasto!' : st.chi === 'a' ? st.tre ? 'Vince la Guardia' : 'Il Comandante è salvo!' : st.chi === 'i' ? st.tre ? 'Vince la Canaglia' : 'Vincono le Canaglie!' : 'Vince il Traditore!'}</p><p class="n">${T.elenco(st.vince.map(q => nome(st, q)))}</p></div><ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${st.vince.includes(q) ? 'y' : ''}">${RUOLI[st.palesi[q]][1]} ${T.esc(x)} <b>${RUOLI[st.palesi[q]][0]}</b></li>`).join('')}</ul>${st.vinte.reduce((a, b) => a + b) > st.vince.length ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte)}` : ''}`, T.fineTasti(capo), alto];
  const parte = mia || k === undefined ? '' : `${nome(st, st.turno)}`;
  if (st.fase === 'copri') return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`)}${t && t.f === 'ruolo' ? '' : gente(st, k) + diario(st)}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t && COMPITI[t.f] ? `<p>${titolo(st, t)}</p>` : ''}</div>`, `<button class="btn big" id="vedi" data-x="vedi">${t && t.f === 'ruolo' ? 'Vedi chi sei' : 'Vedi le tue carte'}</button>`, m()];
  if (st.fase === 'ruolo') return mia ? [`${riga(true, 'Chi sei?', 'non farlo vedere')}${cartaRuolo(st, mio.r)}${cartaOspite(st.pers[io])}${st.imprese ? daLeggenda(st.pers[io]) : ''}`, '<button class="btn big" id="ok" data-x="ok">Ho capito</button>', m()] : [`${riga(false, 'Pronto! Si aspettano gli altri')}${T.contano(st, t.chi, '')}${cartaOspite(st.pers[j])}`, '', m()];
  const sopra = tiro => `${evento(st)}<div class="tv-vivo" data-vivo>${gente(st, io, tiro)}${diario(st)}</div>`;
  if (t && mia) {
    const c = COMPITI[t.f], [mezzo, basso, mount] = c[2](st, t, mio, io);
    return [`${riga(true, titolo(st, t), j === null ? chi : chiTira(st, t))}${['colpo', 'nipoti', 'duello', 'giro', 'rimbalzo', 'colletta', 'scampo', 'lascia', 'usalo', 'ordina', 'colpaccio', 'sorte'].includes(t.f) ? ultimo(st) : ''}${mezzo}${ioRiga(st, io)}`, basso, m(mount)];
  }
  const l = mio.m, fuori1 = j !== null && !dentro(st, j);
  if (t) return [`${insieme ? riga(false, t.f === 'colpo' ? 'Saette in arrivo!' : t.f === 'nipoti' ? 'Arrivano i robot!' : t.f === 'colletta' ? 'La tassa galattica!' : t.f === 'salvo' ? `${nome(st, t.chi[0])} può salvare ${nome(st, t.per)}` : 'Si aspettano gli altri') : riga(false, `${chi} ${COMPITI[t.f][1]}`)}${sopra()}${insieme ? T.contano(st, t.chi, '') : ''}${t.f === 'buffet' ? `<div class="tv-mano pp-mano ferma">${t.carte.map(c => cartaH(c)).join('')}</div>` : ''}${fuori1 ? '' : ioRiga(st, j) + mano(l, () => false, { ferma: true, davanti: st.tavola[j], pile: st.pile[j] })}`, insieme ? '' : T.toccaRiga(st), m()];
  if (!mia) return [`${riga(false, `Tocca ${T.ad(st.nomi[k])} ${chi}`, vivo(st, k) ? '' : 'per un turno')}${sopra()}${fuori1 ? '' : ioRiga(st, j) + mano(l, () => false, { ferma: true, davanti: st.tavola[j], pile: st.pile[j], sotto: bacheca(st, j) + banchetto(st, j) + binario(st, j) })}`, `${spiega(fuori1 ? st.cfg.ombre && !st.tre ? 'Sei fuori, ma quando tocca a te <b>torni per un turno</b>.' : 'Sei fuori: guarda come va a finire!' : 'Non tocca a te. Tocca una carta o una persona per sapere cosa fa.')}`, m(el => {
    alto(el); if (!fuori1) tocchi(el, c => [cosaFa(c.slice(1)), nomeC(c.slice(1)), COLORE[tipo(c.slice(1))]]);
  })];
  // il turno
  const si = c => va(st, io, c, l), siT = c => vaT(st, io, c), buone = l.filter(si).length + st.tavola[io].filter(siT).length, az = azioni(st, io, l), deve = st.deve && l.includes(st.deve) && si(st.deve);
  const base = deve ? `Devi giocare «${nomeC(st.deve)}»` : 'Fine turno', troppe = vivo(st, io) && l.length - tiene(st, io);
  return [`${riga(true, vivo(st, io) ? 'Tocca a te!' : 'Torni per un turno!', `${conVite(st, io) ? `❤️${st.vita[io]} · ` : vivo(st, io) ? '👻 · ' : ''}arrivi a ${gittata(st, io)}`)}${evento(st)}${ultimo(st)}${mano(l, si, { davanti: st.tavola[io], siT, pile: st.pile[io], sotto: bacheca(st, io, l) + banchetto(st, io, true) + binario(st, io, l) })}${ioRiga(st, io)}<div data-vivo>${gente(st, io, polpettaSi(st, io) ? bersagli(st, io, 'pe') : [])}</div>`,
    `${spiega(ev(st, 'susanna') && st.giocate < 3 && conVite(st, io) ? `Devi giocare <b>tre carte</b>: sei a <b>${st.giocate}</b>. Se no perdi una vita.` : !T.opz.aiuti ? `Gioca quante carte vuoi.${troppe > 0 ? ` Se finisci adesso ne butti <b>${troppe}</b>.` : ''}` : buone ? 'Tocca una carta che <b>brilla</b> e giocala. Quante ne vuoi.' : prendibili(st, io, l).length ? 'Puoi ancora prendere un <b>vagone</b>: tocca quello che <b>brilla</b>.' : troppe > 0 ? `Non hai altro da giocare. Ne butterai <b>${troppe}</b>.` : 'Non hai altro da giocare.')}<button class="btn big" id="ok"${deve ? ' disabled' : ''}>${base}</button>${az.length ? `<button class="btn alt" id="az">${az.length === 1 ? `${az[0][1]}: ${az[0][2].toLowerCase()}` : 'Mosse speciali'}</button>` : ''}`, m((el, manda) => {
      alto(el); const b = el.querySelector('#ok'), a = el.querySelector('#az'); let s = null;
      const invia = x => { b.disabled = true; b.dataset.fermo = 1; manda(x); }, gioco = c => giocata(st, io, c[0] === 'm' ? 'g' : 't', c.slice(1), l, invia);
      tocchi(el, c => spiegata(st, io, c, c[0] === 'm' ? si(c.slice(1)) : siT(c.slice(1))), (c, ok) => { s = ok ? c : null; b.disabled = !s && deve; b.textContent = s ? `${c[0] === 't' ? 'Usa' : 'Gioca'} «${nomeC(c.slice(1))}»` : base; }, gioco);
      b.onclick = () => s ? gioco(s) : invia('fine');
      if (a) a.onclick = () => az.length === 1 ? mossaMia(st, io, az[0], l, invia) : foglio('Mosse speciali', `<div class="ut-mazzi">${az.map((x, i) => `<button data-k="${i}"><b>${x[1]}</b>${x[2]}</button>`).join('')}</div>`, i => mossaMia(st, io, az[+i], l, invia));
    })];
};
Object.defineProperty(g, 'rules', { get: () => {
  const e = ESP.leggi(), guida = (l, corta) => `<div class="tv-guida pp-g">${l.map(id => `<div>${T.tavolo.carta(CARTE[id][0], T.spazio(CARTE[id][0], `<span class="pp-e">${CARTE[id][1]}</span>`), COLORE[id])}<p><strong>${CARTE[id][0].replace(/\u00AD/g, '')}</strong>${corta ? `${CARTE[id][3]}.` : cosaFa(id + 'p2')}</p></div>`).join('')}</div>`, base = [...new Set(MAZZO.map(tipo))];
  return `<ol><li>Ognuno ha un <b>ruolo segreto</b>. Si sa solo chi è il Comandante.</li></ol><div class="pp-ruoli">${Object.values(RUOLI).map(([n, i, d]) => scheda(i, '', n, `${d}.`)).join('')}</div>
    <ol start="2"><li>Nel tuo turno <b>peschi due carte</b> e giochi quelle che vuoi. Di <b>Saette</b> una sola.</li><li>La saetta arriva solo a chi ti sta <b>accanto</b>, nell'ordine dei nomi. Con Pistola laser, Cannone a ioni e simili arrivi più lontano.</li><li>Ti sparano? <b>Schiva</b>, o perdi una vita. Senza vite sei fuori.</li><li>A fine turno tieni <b>tante carte quante vite</b> hai.</li></ol>
    <h4>Le carte</h4><p>📌 resta davanti · ⏳ si usa dal turno dopo</p>${guida(base)}${e.doppia ? `<h4>Nuovi mondi</h4>${guida([...new Set(DOPPIA.map(tipo))].filter(x => !base.includes(x)))}` : ''}${e.buio ? `<h4>Il lato oscuro</h4>${guida([...new Set(BUIO.map(tipo))])}` : ''}${e.pile ? `<h4>Marchingegni a pile</h4><ol><li>Un marchingegno resta davanti a te con <b>tre pile</b> 🔋. Quando finiscono <b>si butta</b>.</li><li>Prendi una pila quando metti davanti una carta 📌 <b>senza pile</b>, e per ogni carta che <b>butti a fine turno</b>.</li><li>Le pile si sistemano <b>da sole</b>.</li></ol>${guida([...new Set(GIOCATTOLI.map(tipo))].filter(x => !base.includes(x)), true)}` : ''}${e.treno ? `<h4>Il convoglio stellare</h4><ol><li>Il convoglio va avanti di <b>una fermata</b> ogni volta che tocca al Comandante.</li><li>Nel tuo turno puoi prendere <b>un vagone</b>: paghi quello che chiede la sua fermata. Se vuoi, prima lo fai avanzare di una.</li><li>Il vagone <b>resta davanti a te</b> 📌. Alcuni si buttano per usarli.</li><li>Al <b>capolinea</b> arriva una saetta a tutti, o un Bottino. Una volta l'una, una volta l'altro.</li></ol>${guida([...new Set(TRENINO.map(tipo))], true)}<h4>I vagoni</h4>${guida(VAGONI, true)}<h4>Le fermate</h4><div class="pp-ruoli">${Object.values(FERMATE).map(([n, i, d]) => scheda(i, '', n, `Costa ${d}.`)).join('')}</div>` : ''}${e.negozio ? `<h4>La bottega</h4><p>Ogni vita che togli a un altro vale <b>una gemma</b> 💎. Nel tuo turno compri gli oggetti: la bottega ne ha tre. Puoi anche <b>vendere</b> una Medicina.</p><div class="pp-ruoli">${Object.keys(OGGETTI).map(id => scheda(OGGETTI[id][1], `💎 ${OGGETTI[id][2]} · ${OGGETTI[id][4] === 's' ? 'vale subito' : 'resta davanti'}`, OGGETTI[id][0], `${OGGETTI[id][5]}.`)).join('')}</div>` : ''}${e.leggende ? `<h4>Leggende dello spazio</h4><ol><li>Ognuno ha delle <b>stelle</b> ⭐. Finite le stelle diventi una <b>leggenda</b> 👑: hai almeno tre vite e un potere fortissimo.</li><li>In tavola ci sono fino a quattro <b>imprese</b>. Falla nel tuo turno e ci metti <b>due stelle</b>. Una per turno, e ognuna una volta sola.</li><li>Nessuna impresa? A fine turno ne esce una nuova e <b>ti vanti</b>: una stella.</li><li>Se sei una leggenda, ogni impresa <b>toglie una vita</b> a un'altra leggenda, mai l'ultima.</li><li>Dalla cella si esce anche buttando un <b>♥</b>. Con una vita sola tieni <b>due carte</b>.</li></ol><h4>Le imprese</h4><div class="pp-ruoli">${Object.values(IMPRESE).map(([n, i, , d]) => scheda(i, '', n, `${d}.`)).join('')}</div><h4>Le leggende</h4><div class="pp-ruoli">${Object.keys(LEGGENDE).map(p => scheda(TIPI[p][1], '', TIPI[p][0], `${LEGGENDE[p]}.`)).join('')}</div>` : ''}${e.show ? `<h4>Spazio pazzo</h4><p>Quando uno gioca <b>Scorta</b> o <b>Scorta grossa</b> cambia la regola per tutti.</p><div class="pp-ruoli">${Object.values(SHOW).map(([n, i, d]) => scheda(i, '', n, `${d}.`)).join('')}</div>` : ''}`;
} });
T.scena.gioco(g);
}
