// Colpo al museo: due bande di ladri, le Volpi (arancioni) e le Gazze (azzurre), in un museo di notte
{
const M = T.matite, { K, F, L, S, U, G, O, el, corpo, scuro, chiaro, mix, stella, raggi, tela, ritaglia, CAP, SF, PELLE, persona, occhio, OCCHI, BOCCA, cuore, zeta, lampi, segno, fiore } = M;
const VO = '#ff8a3c', GA = '#3fa2f0', ORO = '#ffd23f', RO = '#e5484d', NE = '#2b2540', MU = '#6d6590', GR = '#c9c3d6';
const D = T.disegni.museo = {};

// ============ il museo
const cornice = (x, y, w, h, s, c = ORO) => S(`M${x} ${y}h${w}v${h}h${-w}z`, c, { dx: 4, dy: 4 }) + ritaglia(`M${x + 9} ${y + 9}h${w - 18}v${h - 18}h${18 - w}z`, `<rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" fill="#bfe6f7"/>` + s) + L(`M${x + 9} ${y + 9}h${w - 18}v${h - 18}h${18 - w}z`, K, 3);
const paesaggio = (x, y, k = 1) => G(x, y, 0, k, F(el(12, -12, 7), '#fff3a8') + F('M-40 6L-14-16 6 2 18-8 44 14V40H-40z', '#5fc482') + F('M-40 18Q0 6 44 20V44H-40z', '#3f9a62'));
const sala = (c, s = '', quadri = '') => tela(c, F('M0 0H200V22H0z', scuro(c, .22)) + F('M0 22H200V27H0z', chiaro(c, .3)) + quadri + F('M0 150H200V158H0z', chiaro(c, .34)) + F('M0 158H200V200H0z', scuro(c, .42)) + L('M0 180H200M34 158L20 200M100 158V200M166 158L180 200', scuro(c, .56), 2.6) + s);
const colonna = (x, y, k = 1, c = '#efeaf5') => G(x, y, 0, k, S('M-17-8H17V74H-17z', c, { dx: 7, dy: 0 }) + L('M-7-4V70M3-4V70', scuro(c, .24), 2.6) + S('M-24-18H24V-6H-24z', c, { dx: 0, dy: 3 }) + S('M-26 70H26V84H-26z', c, { dx: 0, dy: 4 }));
const gemma = (x, y, k = 1, c = '#7fe0ff') => G(x, y, 0, k, S('M-18-14H18L30 2 0 32-30 2z', c, { dx: 5, dy: 5 }) + L('M-30 2H30M-12 2L0 30 12 2M-18-14L-12 2 0-14 12 2 18-14', scuro(c, .3), 2.4));

// ============ le bande: teste di volpe e di gazza, con la mascherina
const occhi = (o, g, p) => { const [a, b] = OCCHI[o] || [{}, {}], q = g ? { px: g[0], py: g[1] } : {}; return occhio(-12, -7, 10, 12, { ...a, ...q }, p) + occhio(21, -7, 10, 12, { ...b, ...q }, p); };
const volpe = ({ o, g, b = 'M4 18V22Q14 32 24 22', su = '' } = {}) => { const p = '#ee7a2e'; return S('M-36-14L-42-60-8-40zM44-14L50-60 16-40z', p, { dx: 3, dy: 3 }) + F('M-31-24L-34-48-17-37zM39-24L43-48 25-37z', scuro(p, .5)) + S('M-40-2C-40-32-20-44 4-44S48-32 48-2C52 10 58 16 60 22 48 24 42 28 34 34 24 42 14 44 4 44S-16 42-26 34C-34 28-40 24-52 22-50 16-44 10-40-2z', p, { dx: 6, dy: 6 })
  + F('M-48 21C-38 20-28 12-19 14-12 6 20 6 27 14 36 12 46 20 56 21 46 24 40 27 33 32 24 39 14 41 4 41S-14 39-25 32C-32 27-38 23-48 21z', '#fff3e0') + S('M-41-10C-30-26-12-20 4-14 20-20 38-26 49-10 48 8 30 12 18 8 10 4-2 4-10 8-22 12-40 8-41-10z', NE, { dx: 0, dy: 3, w: 3 }) + occhi(o, g, p) + S(el(4, 15, 7.5, 5.4), K, { w: 2, dx: 0, dy: 0 }) + (BOCCA[b] ? G(-6, 7, 0, .5, BOCCA[b]) : L(b, K, 3.2)) + su; };
const gazza = ({ o, g, apre, su = '' } = {}) => { const p = '#3a3654'; return S('M-14-40C-22-54-14-62-4-66-4-58 2-58 8-64 12-56 16-52 24-52 18-46 14-42 12-38z', p, { dx: 2, dy: 3 }) + S('M-40 0C-42-32-20-46 4-46S50-32 48 0C46 26 26 42 4 42S-38 26-40 0z', p, { dx: 6, dy: 6 }) + F('M-30 24C-20 14-8 22 4 22S28 14 38 24C30 36 18 40 4 40S-22 36-30 24z', '#f4f2fb')
  + S('M-41-10C-30-26-12-20 4-14 20-20 38-26 49-10 48 8 30 12 18 8 10 4-2 4-10 8-22 12-40 8-41-10z', GA, { dx: 0, dy: 3, w: 3 }) + occhi(o, g, GA) + (apre ? S('M-8 18Q14 22 34 22 26 40 6 38-4 34-8 18z', '#e09a1f', { dx: 0, dy: 3 }) : '') + S('M-10 10C-2 2 18 2 28 8 44 12 56 18 62 26 44 26 28 26 12 26-2 26-10 20-10 10z', '#ffb52e', { dx: 2, dy: 5 }) + L('M8 12l5 3', K, 2.6) + su; };
const tuta = { pant: NE, scarpe: '#1c1830', manica: NE };
const codaV = S('M124 154C168 166 190 130 176 88 194 124 190 178 128 176z', '#ee7a2e', { dx: 4, dy: 5 }) + S('M176 88C186 106 186 122 180 136 171 128 167 112 176 88z', '#fff3e0', { dx: 1, dy: 1, w: 3 });
const codaG = S('M118 156C140 166 164 172 192 170 184 176 178 178 172 180 180 182 186 184 190 188 160 192 134 184 116 172z', '#3a3654', { dx: 2, dy: 5 }) + L('M130 168Q152 176 176 176', GA, 4);
const unaVolpe = (t = {}, o = {}) => persona({ c: NE, ...tuta, guanto: '#ee7a2e', s: L('M60 128H140', VO, 9), dietro: codaV, tk: .86, ...o, testa: volpe(t) });
const unaGazza = (t = {}, o = {}) => persona({ c: NE, ...tuta, guanto: '#f4f2fb', s: L('M60 128H140', GA, 9), dietro: codaG, tk: .86, ...o, testa: gazza(t) });
const quadretto = () => G(0, 0, 0, 1, cornice(-31, -25, 62, 50, paesaggio(0, 0, .8)));
const borsa = c => S('M-30-8C-34-22-20-26 0-26S34-22 30-8C36 14 26 26 0 26S-36 14-30-8z', c, { dx: 6, dy: 6 }) + L('M-20-24Q0-46 20-24', K, 9) + L('M-20-24Q0-46 20-24', c, 3.4);

Object.assign(D, {
  volpe1: () => SF.raggi(VO, 100, 92, unaVolpe({ o: 'furbo', g: [.8, 0] }, { x: 96, mani: [[64, 148, 60], [120, 148, 120]], su: [1, 1], tra: G(92, 140, -5, 1.02, quadretto()) })),
  volpe2: () => sala(mix(VO, NE, .28), unaVolpe({ o: 'furbo', g: [.8, .4] }, { x: 106, y: 92, k: .94, mani: [[36, 98, -90], [150, 124, -10]], piedi: [[80, 176, 24], [124, 172, -14]], su: [1, 1], ogg: [[() => L('M0-140V96', K, 10) + L('M0-140V96', GR, 4.4), 1, 0, -2], [() => gemma(0, 0, .78), 1, 0, 10]] }) + lampi([[182, 82, 8], [160, 70, 6]])),
  gazza1: () => SF.raggi(GA, 100, 92, unaGazza({ o: 'furbo', g: [.7, .3] }, { x: 92, mani: [[50, 146, 100], [150, 112, -30]], su: [0, 1], ogg: ['', [() => gemma(0, 0, .8, '#ff7fa8'), 1, 0, 12]] }) + lampi([[182, 78, 8], [150, 72, 6]])),
  gazza2: () => sala(mix(GA, NE, .28), F('M150 96L-10 40V150z', '#fff3a8', .34) + unaGazza({ o: 'ampi', apre: 1 }, { x: 112, gira: 1, mani: [[54, 150, 95], [150, 118, -8]], su: [0, 1], ogg: ['', ['torcia', .9, 90, 8]] })),
  turista: () => sala('#b9a98c', persona({ x: 104, c: '#7fcf9a', pant: '#b98a52', mani: [[76, 138, -40], [126, 138, -140]], su: [1, 1], tra: G(101, 134, 0, 1.06, S('M-22-14H22V14H-22z', '#4a4458', { dx: 3, dy: 4 }) + S('M-9-21H9V-14H-9z', '#4a4458', { dx: 0, dy: 0, w: 3 }) + S(el(0, 1, 9), '#bfe6f7', { dx: 2, dy: 2, w: 3 })), t: { occhi: 'stelle', bocca: 'felice', capelli: ['corti', '#8a5a2e'], cap: [CAP.paglia()] } }), cornice(8, 40, 56, 48, paesaggio(36, 64, .7))),
  custode: () => sala('#9aa0b4', persona({ x: 100, r: -5, c: '#5b6aa8', pant: '#3b4a7a', mani: [[84, 142, 20], [116, 142, 160]], su: [1, 1], t: { occhi: 'chiusi', bocca: 'ops', capelli: ['corti', '#8d8d99'], baffi: undefined, cap: [CAP.generale('#5b6aa8')] }, tr: -8 }) + zeta(158, 60, 1, '#fff', 8) + zeta(178, 34, .7, '#fff', 14), cornice(140, 78, 50, 44, paesaggio(165, 100, .6))),
  allarme: () => tela('#7a1530', raggi(100, 96, 16, '#a81f3a', 1, 6) + L('M-6 34L206 74M-6 150L206 58M-6 92L206 178', '#ff5d6e', 5) + L('M-6 34L206 74M-6 150L206 58M-6 92L206 178', '#ffd7dc', 1.8) + S('M52 132H148V160Q148 166 142 166H58Q52 166 52 160z', '#c3ccd8', { dx: 6, dy: 6 }) + S('M62 132V96C62 66 78 52 100 52S138 66 138 96V132z', RO, { dx: 9, dy: 6 }) + F('M76 122V96C76 78 84 68 96 66V122z', '#ff9aa4') + L('M100 40V18M58 54L42 36M142 54L158 36M44 96H20M156 96H180', ORO, 9)),
  mappa: () => sala('#5a6fae', G(100, 98, -4, 1, S('M-74-62H74V62H-74z', '#2f57a8', { dx: 6, dy: 6 }) + L('M-62-50H62V50H-62zM-20-50V-14M-20 10V50M22-50V-22M22 6V50M-62-4H-34M36-4H62', '#cfe2ff', 3.4) + [[-42, -28, VO], [-42, 24, GA], [0, 26, VO], [42, -28, GA], [42, 28, VO]].map(([x, y, c]) => S(el(x, y, 9), c, { dx: 2, dy: 2, w: 3 })).join('') + segno('M-7-7L7 7M7-7L-7 7', 1, -26, 1, RO))),
  insieme: () => SF.raggi('#7a5fd0', 100, 92, unaVolpe({ o: 'chiusi', b: 'felice' }, { x: 54, y: 106, k: .84, dietro: '', mani: [[56, 150, 95], [152, 132, 0]], su: [0, 1] }) + unaGazza({ o: 'chiusi' }, { x: 146, y: 106, k: .84, gira: 1, dietro: '', mani: [[56, 150, 95], [152, 132, 0]], su: [0, 1] }) + lampi([[100, 88, 9], [84, 72, 5], [116, 72, 5]])),
  quadro: () => sala('#8a5f9e', cornice(34, 34, 132, 104, G(100, 86, 0, 1.6, paesaggio(0, 0, 1)) + G(74, 100, 0, .52, volpe({ o: 'furbo' })) + G(132, 104, 0, .4, gazza({}))) + L('M22 158V122M178 158V122', K, 11) + L('M22 158V122M178 158V122', ORO, 5) + L('M22 126Q100 166 178 126', K, 10) + L('M22 126Q100 166 178 126', RO, 5) + S(el(22, 120, 7), ORO, { dx: 1, dy: 2, w: 3 }) + S(el(178, 120, 7), ORO, { dx: 1, dy: 2, w: 3 })),
  museo: () => SF.notte('#6a5ad0', S('M22 168V92H178V168z', '#d9d3e8', { dx: 0, dy: 0 }) + F('M84 168V112H116V168z', NE) + colonna(42, 104, .72) + colonna(74, 104, .72) + colonna(126, 104, .72) + colonna(158, 104, .72) + S('M100 38L186 92H14z', '#efeaf5', { dx: 0, dy: 6 }) + S(el(100, 72, 11), ORO, { dx: 3, dy: 3, w: 3.4 }) + S('M10 166H190V178H10z', '#efeaf5', { dx: 0, dy: 4 }) + S('M0 178H200V204H0z', '#b7afca', { dx: 0, dy: 0 })),
  // le facce piccole, nell'angolo delle parole
  tv: () => tela(VO, G(96, 106, 0, 1.75, volpe({ o: 'furbo' }))),
  tg: () => tela(GA, G(92, 112, 0, 1.7, gazza({}))),
  tt: () => tela('#cfc3a8', G(96, 116, 0, 1.75, M.viso({ capelli: ['corti', '#8a5a2e'], cap: [CAP.paglia()] }))),
  ta: () => tela('#7a1530', S('M40 150H160V182H40z', '#c3ccd8', { dx: 6, dy: 6, w: 9 }) + S('M54 150V104C54 64 74 46 100 46S146 64 146 104V150z', RO, { dx: 11, dy: 6, w: 9 }) + F('M74 136V104C74 84 82 72 96 68V136z', '#ff9aa4') + L('M100 26V10M48 46L34 32M152 46L166 32', ORO, 12)),
  td: () => tela('#2f8f6a', gemma(100, 88, 2.5)),
  viaggio: () => tela('#7fc7e8', F('M0 118Q50 104 100 118T200 116V200H0z', '#3f9a62') + G(100, 96, -5, 1, O('mappa', 0, 0, 2.1)) + O('valigia', 150, 154, 1.1, 6)),
});
}
