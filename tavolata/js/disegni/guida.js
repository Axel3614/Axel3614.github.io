// Le scenette di «Come funziona» (js/guida.js): una per passo. Si prendono con T.fig('guida', nome)
{
const M = T.matite, { K, F, L, G, el, tela, raggi, ritaglia, COSE, PELLE, volto, stella } = M, S = (d, c, o) => M.S(d, c, { w: 4.5, ...o });
const GI = '#ffd23f', RS = '#ff8fc7', AZ = '#5ec8f2', VE = '#7fdba0', LI = '#b9a6ff', AR = '#ff9f1c', CO = '#ff6b57', CR = '#fff8ef', VI = '#2a0f14';
const q = (x, y, w, h, r = 4) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}z`;
// un telefono: 60 x 112, il centro è lo zero; lo schermo va da -25,-44 a 25,44
const VETRO = q(-25, -45, 50, 90, 4), telefono = (x, y, k, r, schermo, fondo = VI, guscio = '#4a3b63') => G(x, y, r, k, S(q(-31, -56, 62, 112, 10), guscio, { dx: 3, dy: 3 }) + ritaglia(VETRO, F(VETRO, fondo) + schermo) + L(VETRO, K, 2.4) + F(q(-7, -52.5, 14, 3, 1.5), K));
const cosa = (n, x, y, k, r = 0) => G(x, y, r, k, COSE[n]());
// un QR finto: i tre quadrati agli angoli e qualche puntino, sempre quelli
const PUNTI = '4,0 6,0 5,1 4,2 6,3 0,4 2,4 5,4 7,4 9,4 1,5 4,5 6,5 8,5 0,6 3,6 5,6 10,6 4,7 7,7 9,7 5,8 8,8 10,8 4,9 6,9 9,9 5,10 7,10 8,10 10,10'.split(' ').map(x => x.split(',').map(Number));
const qr = (x, y, l) => { const u = l / 11, o = (a, b) => F(q(x + a * u, y + b * u, 3 * u, 3 * u, u * .5), K) + F(q(x + (a + .7) * u, y + (b + .7) * u, 1.6 * u, 1.6 * u, u * .2), CR) + F(q(x + (a + 1.05) * u, y + (b + 1.05) * u, .9 * u, .9 * u, u * .1), K); return F(q(x - u, y - u, l + 2 * u, l + 2 * u, u), CR) + PUNTI.map(([a, b]) => F(q(x + a * u, y + b * u, u * 1.02, u * 1.02, .1), K)).join('') + o(0, 0) + o(8, 0) + o(0, 8); };
const freccia = (d, punta, c = CR) => L(d, K, 15) + S(punta, c, { dx: 0, dy: 0, w: 7 }) + L(d, c, 7.5) + F(punta, c);
const GENTE = [{ pelle: PELLE.rosa, capelli: ['lunghi', '#7a3b22'], ciglia: 1, bocca: 'felice' }, { pelle: PELLE.bruna, capelli: ['ricci', '#2b1a16'], bocca: 'riso' }, { pelle: PELLE.chiara, capelli: ['corti', '#d9d2dc'], cig: '#a59cab', baffi: ['folti', '#d9d2dc'], bocca: 'riso' }, { pelle: PELLE.oliva, capelli: ['coda', '#3a2430'], ciglia: 1, bocca: 'riso' }];
const busto = (i, x, y, k, c, o = {}) => G(x, y, 0, k, S('M-58 92C-56 58-34 46 4 46 42 46 62 58 66 92z', c, { dx: 6, dy: 5 }) + volto({ ...GENTE[i], ...o }));
const spunta = (x, y, k = 1) => G(x, y, 0, k, S(el(0, 0, 14), '#3bb45c', { dx: 2, dy: 3 }) + L('M-6 0L-1.5 5 7-5', '#fff', 4.5)), vuoto = (x, y, k = 1) => G(x, y, 0, k, S(el(0, 0, 14), '#6d5a72', { dx: 0, dy: 0 }) + F(el(0, 0, 8), '#4d3c55'));
// un mazzetto chiuso con una cosa disegnata sopra
const mazzo = (x, y, r, c, n, k, spento) => G(x, y, r, 1, S(q(-23, -31, 52, 70, 6), M.scuro(c, .35), { dx: 0, dy: 0 }) + S(q(-27, -36, 52, 70, 6), c, { dx: 4, dy: 4 }) + S(el(-1, -1, 18), spento ? '#b9aebf' : CR, { dx: 0, dy: 0, w: 3 }) + (spento ? `<g opacity=".45">${cosa(n, -1, -1, k)}</g>` : cosa(n, -1, -1, k)));
const D = {
  // 1. scegli un gioco: il telefono con le caselle, e un dito che ne tocca una
  scegli: () => tela(RS, raggi(100, 100, 12, '#fff', .16)) + telefono(92, 100, 1.62, -6, F('M-26-46H26V-29Q22-25 17.3-29 13-25 8.7-29 4.3-25 0-29-4.3-25-8.7-29-13-25-17.3-29-22-25-26-29z', GI) + F(q(-20, -40, 24, 6, 3), VI) + F(el(17, -37, 4), VI)
    + [[AZ, 'dado', .3], [VE, 'carta', .3], [LI, 'bomba', .29], [AR, 'microfono', .28], [CO, 'spia', .28], [GI, 'torta', .27]].map(([c, n, k], i) => { const x = -22 + (i % 2) * 23, y = -21 + (i >> 1) * 22; return F(q(x, y, 21, 20, 4), c) + cosa(n, x + 10.5, y + 10, k) + (i === 3 ? L(q(x, y, 21, 20, 4), '#fff', 2.6) : ''); }).join(''))
    + G(146, 146, 0, 1, S('M-14-14C-20-26-8-34-2-24L10-2C14-10 24-8 25 0 31-4 39 0 39 8 46 6 51 12 50 20L48 44C46 60 34 70 18 70 4 70-6 62-12 50L-24 28C-28 18-16 12-10 20L-4 27z', PELLE.rosa, { dx: 5, dy: 4, k: .18, w: 5 }) + L('M12 0L17 12M27 4L30 15M40 11L41 20', K, 3)),
  // 2. un telefono solo: si passa da una persona all'altra, attorno al tavolo
  uno: () => tela(AZ, raggi(100, 90, 12, '#fff', .16)) + busto(1, 100, 62, .66, AR) + busto(0, 38, 82, .72, CO, { guarda: [.8, .4] }) + busto(2, 164, 82, .72, VE, { guarda: [-.8, .4] })
    + S('M-10 150C10 122 190 122 210 150V214H-10z', '#b9793f', { dx: 0, dy: 8 }) + F('M8 152C40 134 160 134 192 152 160 142 40 142 8 152z', '#d99a5c') + telefono(100, 158, .62, 0, F(q(-25, -45, 50, 90, 4), GI) + L('M-9-8Q-9-20 1-20 11-20 11-10 11-2 1 2V8', VI, 7) + F(el(1, 19, 4.6), VI))
    + freccia('M36 168Q52 190 74 178', 'M70 166L88 170 78 188z') + freccia('M126 178Q148 190 162 172', 'M150 170L166 154 174 176z'),
  // 3. ognuno col suo: tre persone, tre telefoni, e sullo schermo ognuno vede le sue carte
  ognuno: () => { const mio = (x, y, k, r, c, n) => telefono(x, y, k, r, F(VETRO, c) + G(-7, 4, -12, .62, S(q(-17, -25, 34, 50, 5), CR, { dx: 0, dy: 0 })) + G(6, 2, 8, .62, S(q(-17, -25, 34, 50, 5), CR, { dx: 3, dy: 3 }) + cosa(n, 0, 0, .42)));
    return tela(LI, raggi(100, 96, 12, '#fff', .18)) + busto(3, 100, 48, .6, GI, { guarda: [0, .7] }) + busto(1, 36, 66, .64, CO, { guarda: [.2, .8] }) + busto(0, 166, 66, .64, VE, { guarda: [-.2, .8] })
      + L('M58 118Q79 100 100 112 121 100 142 118', CR, 5) + mio(100, 146, .84, 0, AZ, 'dado') + mio(38, 152, .84, -8, RS, 'corona' in COSE ? 'corona' : 'gemma') + mio(162, 152, .84, 8, AR, 'chiave'); },
  // 4. entrare: un telefono fa vedere il QR, l'altro lo inquadra
  entra: () => tela(VE, raggi(66, 96, 12, '#fff', .2)) + telefono(62, 96, 1.42, -5, qr(-19, -22, 38) + F(q(-17, 25, 34, 9, 4.5), GI) + [-10, -3.4, 3.4, 10].map(x => F(el(x, 29.5, 1.9), VI)).join(''))
    + telefono(150, 120, 1.18, 9, qr(-13, -15, 26) + L('M-20-14V-22H-12M12-22H20V-14M20 11V19H12M-12 19H-20V11', GI, 4.4)) + L('M104 74Q118 70 126 78M106 90Q114 88 120 92', CR, 6),
  // 5. le espansioni: ogni mazzetto si accende da solo
  pacchetti: () => tela(AR, raggi(100, 84, 12, '#fff', .18)) + S('M46 74H154V124H46z', '#8a5be0', { dx: 8, dy: 0 }) + S('M38 56H162V82H38z', '#a98bf0', { dx: 0, dy: 6 }) + S(el(100, 92, 22), CR, { dx: 3, dy: 3 }) + cosa('dado', 100, 92, .6)
    + mazzo(42, 144, -7, CO, 'bomba', .46) + mazzo(101, 150, 0, '#8d7f98', 'fantasma', .46, 1) + mazzo(160, 144, 7, VE, 'gemma', .44) + spunta(60, 180, 1.1) + vuoto(119, 186, 1.1) + spunta(174, 180, 1.1),
  // 6. i due tasti in alto: la freccia per la pausa, il punto di domanda per le regole
  tasti: () => tela(CO, raggi(100, 100, 12, '#fff', .14)) + S(q(14, 40, 172, 190, 22), '#4a3b63', { dx: 5, dy: 5 }) + F(q(24, 52, 152, 190, 12), VI) + L(q(24, 52, 152, 190, 12), K, 4) + S(el(58, 88, 25), GI, { dx: 4, dy: 5 }) + L('M70 88H47M56 78L46 88 56 98', VI, 7)
    + S(el(142, 88, 25), GI, { dx: 4, dy: 5 }) + L('M134 81Q134 73 142 73 151 73 151 81 151 87 142 90V94', VI, 7) + F(el(142, 103, 4.4), VI) + F(q(36, 128, 44, 58, 8), '#4a2030') + L('M50 146V168M66 146V168', CR, 9) + F(q(94, 128, 70, 58, 8), '#4a2030') + [138, 152, 166].map((y, i) => F(el(106, y + 2, 5.4), GI) + F(q(117, y - 1, [38, 30, 35][i], 6, 3), CR)).join(''),
  // 7. sulla schermata del telefono, come un'app
  casa: () => tela(GI, raggi(100, 100, 12, '#fff', .3)) + telefono(100, 104, 1.6, 0, F(VETRO, '#5b86ff') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => i === 4 ? '' : F(q(-20 + (i % 3) * 14.5, -34 + Math.floor(i / 3) * 21, 11, 11, 3), '#ffffff', .4)).join('')) + G(100, 98, -4, 1, S(q(-29, -29, 58, 58, 14), GI, { dx: 4, dy: 4, w: 5 }) + G(0, 0, -12, 1, F(q(-16, -16, 32, 32, 7), VI) + F(el(-8, -8, 3.4) + el(8, -8, 3.4) + el(-8, 8, 3.4) + el(8, 8, 3.4), GI) + F(el(0, 0, 3.4), CO)))
    + F(stella(52, 60, 11, .4, 4) + stella(150, 142, 12, .4, 4) + stella(154, 58, 7, .4, 4), '#fff')
};
(T.disegni ||= {}).guida = D;
}
