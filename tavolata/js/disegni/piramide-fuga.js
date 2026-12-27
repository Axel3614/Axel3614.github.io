// Fuga dalla piramide: gallerie con sempre più sabbia (1, 2 o 3 passi), le bestie e gli attrezzi. Stesso mazzo di figure della mummia (T.disegni.mummia); i tondi chiari per terra sono i posti dove ci si ferma
{
const M = T.matite, D = T.disegni.mummia, { K, F, L, S, G, el, scuro, chiaro, mix, raggi, tela, ritaglia, lampi, COSE } = M;
const { SA, PI, ORO, BLU, RO, TU, VI, NE, LEG, VE, stanza, buio, masso, moneta, scimmia, cobra, scarabeo, dorso, USC, ponte } = M.egitto;
const TERRA = ['#fbe6b8', '#fbe6b8', '#f3bf62', '#dd9440'], TELA = '#e9e4f0';

// ============ quello che c'è nelle gallerie
const occhi = (x, y, c = ORO) => F(el(x - 6, y, 4.4) + el(x + 6, y, 4.4), c) + F(el(x - 5, y, 1.8, 3) + el(x + 7, y, 1.8, 3), K);
const buca = (x, y, k = 1) => G(x, y, 0, k, F(el(0, 0, 60, 46), '#a58be0', .5) + S(el(0, 0, 47, 34), '#6a4a3a', { dx: 0, dy: 0 }) + F(el(2, 5, 40, 26), '#1c1024') + occhi(-15, 0) + occhi(14, 9, '#8fe07a'));
const scaletta = (x, y, k = 1) => G(x, y, 0, k, S(el(0, 32, 38, 15), '#1c1024', { dx: 0, dy: 0 }) + L('M-17-52V34M17-52V34', K, 15) + L('M-17-52V34M17-52V34', LEG, 8) + L('M-17-36H17M-17-14H17M-17 8H17', K, 13) + L('M-17-36H17M-17-14H17M-17 8H17', '#c98a4a', 6));
const PEPITE = [[-24, -6, 14], [6, 12, 17], [26, -12, 12], [-20, 20, 9]], vena = (x, y, k = 1, vuota) => G(x, y, 0, k, masso(0, 4, 96, 68, -3, '#8a6a5a') + (vuota ? PEPITE.map(([a, b, r]) => F(el(a, b + 1, r, r * .8), '#3a2a26')).join('') : PEPITE.map(([a, b, r]) => S(`M${a - r} ${b}L${a - r * .4} ${b - r}L${a + r * .7} ${b - r * .8}L${a + r} ${b + r * .3}L${a} ${b + r}z`, ORO, { dx: 3, dy: 3, w: 3.6 })).join('') + L('M-42-34v12M-48-28h12M40 24v10M35 29h10', '#fff', 4)));
const uscita = (x, y, k = 1) => G(x, y, 0, k, S('M-52 54V-14C-52-66 52-66 52-14V54z', '#8fdcf7', { dx: 0, dy: 0 }) + ritaglia('M-52 54V-14C-52-66 52-66 52-14V54z', F(el(18, -26, 15), '#fff3a8') + F('M-60 14Q-20-8 20 10T70 6V60H-60z', '#f3c777') + G(-24, 8, 0, .62, S('M0-34L38 24H-38z', '#d9994a', { dx: 9, dy: 0, w: 4 }))) + S('M-38 54V40H38V54zM-32 40V28H32V40zM-26 28V18H26V28z', '#f3ead6', { dx: 0, dy: 4, w: 4 }) + L('M-52 54V-14C-52-66 52-66 52-14V54', K, 5));
const cunicolo = giu => { const d = giu ? 'M134 70L166 130' : 'M166 70L134 130'; return L(d, K, 52) + L(d, '#4a2f2a', 40) + F(el(150, 100, 24, 24), '#1c1024') + moneta(150, 100, 21) + L('M150 91V109', '#b97f12', 6); };
const assi = [22, 44, 66, 88, 110, 132, 154, 176].map(y => S(`M110 ${y - 9}H190V${y + 9}H110z`, y % 4 ? LEG : '#bd7a45', { dx: 0, dy: 4, w: 3.6 })).join('') + L('M106-6V206M194-6V206', K, 13) + L('M106-6V206M194-6V206', '#d9a94e', 6);

// ============ le gallerie. I posti (dove ci si ferma) sono gli stessi del gioco: T.fuga.punti
const tondo = ([x, y], c) => F(el(x, y, 17), scuro(c, .42)) + F(el(x - 2, y - 2, 13.5), chiaro(c, .62)), onde = c => L('M20 86q9-7 18 0t18 0M242 116q9-7 18 0t18 0M136 26q8-6 16 0t16 0M128 176q8-6 16 0t16 0', scuro(c, .24), 4);
const dune = c => L('M66 86q9-8 18 0t18 0M112 62q9-8 18 0t18 0M154 142q9-8 18 0t18 0M92 118q8-7 16 0t16 0M196 84q8-7 16 0t16 0M206 122q8-7 16 0t16 0', scuro(c, .3), 4.5) + F('M0 200V160Q50 136 96 200zM300 200V156Q246 138 206 200zM0 0V36Q46 48 84 0zM300 0V40Q252 52 218 0z', chiaro(c, .1)) + L('M0 160Q50 136 96 200M300 156Q246 138 206 200M0 36Q46 48 84 0M300 40Q252 52 218 0', K, 4.5) + L('M12 180q8-7 16 0t16 0M250 182q8-7 16 0t16 0M14 18q7-6 14 0t14 0M254 20q7-6 14 0t14 0', scuro(c, .3), 4);
const COSA = { buca, scaletta, vena, uscita, partenza: scaletta }, MURO = { scaletta: '#58a6c9', partenza: '#d98b3a', uscita: '#d98b3a', vena: '#c98f48' };
const corridoio = (nome, f, che, presa) => {
  const liv = +nome[1], c = TERRA[liv], P = T.fuga.punti(f, liv, che), muro = MURO[che] || mix(SA, NE, [0, 0, .12, .24][liv]), tondi = Object.entries(P).filter(([n]) => n !== 'x' && n !== 't' && !(n === 'c' && COSA[che])).map(([, p]) => tondo(p, c)).join(''), x = P.x || P.c;
  if (che === 'passerella') return ponte('EO', 'NS', muro, c) + onde(c) + assi + tondi; if (che === 'cunicolo') { const giu = /NO|ON/.test(f); return ponte(giu ? 'NO' : 'NE', '', muro, c) + (liv > 1 ? onde(c) : '') + cunicolo(giu) + tondi; }
  const via = P.x ? `M150 100L${P.x[0]} ${P.x[1]}` : '', d = [...f].map(l => USC[l]).join('');
  return M.galleria('', { muro, vuota: 1 }) + F(el(150, 100, 46), K) + L(d, K, 92) + L(via, K, 74) + F(el(150, 100, 40), scuro(c, .3)) + L(d, scuro(c, .3), 80) + L(via, scuro(c, .3), 62) + `<g transform="translate(-4 -5)">${F(el(150, 100, 34), c) + L(d, c, 68) + L(via, c, 50)}</g>` + (liv === 2 ? onde(c) : liv === 3 ? dune(c) : '') + tondi + (COSA[che] ? COSA[che](...x, P.x ? .86 : 1.1, presa) : '');
};
const prima = M.piramide;
M.piramide = (nome, f, che, ok) => /^f\d-/.test(nome) ? corridoio(nome, f, che, ok) : prima(nome, f, che, ok);

// ============ le carte
const rete1 = (x, y, r, c = TELA, w = 5) => { const a = Array.from({ length: 8 }, (_, i) => i * Math.PI / 4 + .2), p = (i, k) => [x + Math.cos(a[i % 8]) * r * k, y + Math.sin(a[i % 8]) * r * k].map(n => n.toFixed(1)).join(' '); return L(a.map((_, i) => `M${x} ${y}L${p(i, 1)}`).join('') + [.3, .55, .8].map(k => 'M' + p(0, k) + a.map((_, i) => { const m = a[i] + Math.PI / 8; return `Q${(x + Math.cos(m) * r * k * .8).toFixed(1)} ${(y + Math.sin(m) * r * k * .8).toFixed(1)} ${p(i + 1, k)}`; }).join('')).join(''), c, w); };
const ragno = (x, y, k = 1) => G(x, y, 0, k, L('M-14-6L-34-20L-44-8M-16 2L-38 0L-46 14M-14 10L-32 20L-34 36M14-6L34-20L44-8M16 2L38 0L46 14M14 10L32 20L34 36', K, 6) + S(el(0, 6, 22, 20), '#5a3f6a', { dx: 4, dy: 4 }) + S(el(0, -14, 14, 12), '#5a3f6a', { dx: 2, dy: 2 }) + F(el(-5, -15, 4.6) + el(6, -15, 4.6), '#fff') + F(el(-4, -14, 2.2) + el(7, -14, 2.2), K) + L('M-10 4L10 14M10 4L-10 14', RO, 4));
const sandalo = (x, y, r, k = 1) => G(x, y, r, k, S('M-24-62C-2-74 22-60 24-34 24-10 14 6 18 34 20 60-20 62-20 36-20 8-32-8-32-32-32-48-30-56-24-62z', '#c98a4a', { dx: 6, dy: 5 }) + S('M-34-26Q-4-54 26-26L24-10Q-4-36-30-10z', RO, { dx: 0, dy: 4 }) + S('M-22 18Q0 2 20 18V32Q0 18-21 32z', RO, { dx: 0, dy: 3 }) + S(el(-3, -30, 7), ORO, { dx: 1, dy: 1, w: 3.4 }));
const testaS = (x, y, k) => G(x, y, 0, k, `<g transform="translate(-98 -62)">${ritaglia('M20-20H180V104H20z', scimmia({ x: 96, y: 106 }))}</g>`);
Object.assign(D, {
  spiata: D.personatomba, franata: D.crollo, baratto: D.zaini,
  tela: () => stanza(mix(SA, NE, .5), rete1(104, 92, 104) + ragno(100, 112, 1.25)), sandali: () => stanza('#7cc6e8', L('M14 70H46M8 100H38M16 130H44', '#fff', 6) + sandalo(82, 104, -14, 1.05) + sandalo(140, 100, 10, 1.05)), fiaccola: () => buio(mix(SA, NE, .5), 100, 70, 74, G(100, 118, 0, 2.1, COSE.fiaccola())),
  scarabei: () => stanza('#e08a5a', scarabeo(62, 78, 1.25, -18) + scarabeo(142, 84, 1.15, 22) + scarabeo(100, 142, 1.4, 4)), serpente: () => stanza(PI, S(el(98, 168, 66, 18), '#1c1024', { dx: 0, dy: 0 }) + cobra(100, 116, 1.28)), ladra: () => stanza(VE, scimmia({ x: 96, y: 106, r: -5, mani: [[46, 104, -90], [150, 118, -40]], piedi: [[80, 176, 14], [122, 172, -18]], su: [1, 1], ogg: [[() => moneta(0, 0, 14) + L('M0-5V5', '#b97f12', 4), 1, 0, 8], [() => moneta(0, 0, 14) + L('M0-5V5', '#b97f12', 4), 1, 0, 8]], dietro: L('M72 156C40 170 20 150 30 128', K, 15) + L('M72 156C40 170 20 150 30 128', '#9a6238', 8) })),
  'b-scarabei': () => tela('#e08a5a', scarabeo(100, 104, 2.3)), 'b-serpente': () => tela(ORO, cobra(100, 116, 1.5)), 'b-ladra': () => tela(VE, testaS(100, 104, 1.75)), 'b-tela': () => tela('#4a3a6a', rete1(100, 100, 118, '#fff', 11)),
  fuori: () => tela('#d98b3a', raggi(100, 100, 14, '#e9a659', 1, 6) + uscita(100, 104, 1.45))
});
}
