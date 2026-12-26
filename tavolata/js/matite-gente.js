// Le persone per le carte disegnate: stesse misure della testa degli asini, così i cappelli e gli occhiali di matite.js vanno bene anche qui
{
const M = T.matite, { K, F, L, S, U, G, el, corpo, arto, scuro, chiaro, piega, presa, guai, occhio, OCCHI, BOCCA } = M;
const PELLE = { rosa: '#f8cfa8', chiara: '#fbdcc0', oliva: '#e0ab78', bruna: '#b97a4c', scura: '#8a5636' };
const VISO = 'M-34-2C-35-25-18-38 2-38 23-38 39-23 38-1 38 11 37 19 32 26 26 36 15 42 4 42-12 42-26 34-31 21-34 13-34 5-34-2z';
// i capelli: d davanti alla fronte, b dietro la testa. Sotto ai cappelli: `basette`
const CAPELLI = {
  corti: c => ({ d: S('M-36 0C-46-34-20-49 4-48 34-48 48-26 39 0 37-12 33-20 26-25 10-16-14-18-27-21-32-15-34-8-36 0z', c, { dx: 5, dy: 4 }) }),
  riga: c => ({ d: S('M-36 2C-48-30-24-50 4-49 36-49 48-26 40 2 37-8 34-18 30-24 12-22-8-30-14-36-18-24-32-16-36 2z', c, { dx: 5, dy: 4 }) + L('M-14-36Q-10-44-2-48', scuro(c, .4), 2.8) }),
  ricci: c => ({ d: S('M-35 2C-50 0-52-18-42-22-50-38-34-50-22-46-16-62 8-62 16-51 30-60 48-46 41-33 54-26 52-4 39 0 38-14 30-22 22-20 14-12 4-14 0-20-8-12-20-14-22-20-32-16-34-6-35 2z', c, { dx: 5, dy: 5 }) + L('M-26-34q4-7 10-3M2-42q6-6 11 0M26-32q7-3 9 4', chiaro(c, .25), 2.8) }),
  afro: c => ({ b: S('M-40 14C-62 6-62-22-46-30-50-54-26-66-12-60-4-74 22-72 28-58 48-60 62-40 52-26 66-10 58 12 42 14z', c, { dx: 7, dy: 6 }), d: S('M-35-2C-38-24-20-34-10-30-4-38 12-38 16-30 28-34 38-22 38-4 32-14 24-20 14-18 4-24-8-24-14-18-24-18-32-10-35-2z', c, { dx: 4, dy: 3, w: 3 }) }),
  caschetto: c => ({ b: S('M-38 26C-56-22-36-52 4-52 42-52 58-20 45 26 34 32-28 32-38 26z', c, { dx: 6, dy: 5 }), d: S('M-35 0C-42-34-18-49 4-48 34-48 46-28 39 0 34-6 30-14 27-22 12-11-14-9-30-14-33-10-34-6-35 0z', c, { dx: 5, dy: 4 }) }),
  lunghi: c => ({ b: S('M-44 66C-40 58-46 50-50 40-58 8-54-24-34-42-18-56 26-56 40-40 58-18 60 14 52 42 48 52 52 58 54 66 44 72 32 68 26 60L-14 60C-24 70-36 72-44 66z', c, { dx: 7, dy: 6 }) + L('M-42 10Q-44 34-36 52M47 6Q50 30 42 50', scuro(c, .3), 3), d: S('M-36 6C-46-32-20-50 4-49 34-49 48-28 40 6 37-10 30-22 6-32-10-26-32-18-36 6z', c, { dx: 5, dy: 4 }) + L('M6-32Q6-42 2-48', scuro(c, .4), 2.8) }),
  chignon: c => ({ b: S(el(4, -56, 19, 16), c, { dx: 5, dy: 5 }) + L('M-6-58q8-10 18-2M-4-50q8-6 16 0', scuro(c, .3), 2.8), d: S('M-36 4C-46-32-20-49 4-48 34-48 48-28 40 4 37-10 28-22 4-27-20-22-32-10-36 4z', c, { dx: 5, dy: 4 }) + L('M-26-24Q-12-34 2-30M10-31Q24-32 32-22', scuro(c, .28), 2.6) }),
  coda: c => ({ b: S('M-26-34C-54-46-66-20-58 0-56 14-62 24-68 30-48 34-38 14-38-6-36-18-30-26-26-34z', c, { dx: 5, dy: 5 }), d: S('M-36 2C-46-32-20-49 4-48 34-48 48-28 40 2 36-12 28-24 8-30-12-24-32-16-36 2z', c, { dx: 5, dy: 4 }) + S('M-36-32L-26-40-22-28-32-22z', '#ff6fb1', { w: 3, dx: 2, dy: 2 }) }),
  trecce: c => ({ a: [-1, 1].map(i => G(i < 0 ? -36 : 40, 14, 0, [i, 1], S(el(0, 0, 9, 10) + el(3, 16, 9, 10) + el(5, 32, 8, 9), c, { dx: 0, dy: 3 }) + S('M0 40L10 40 13 52 4 56-2 50z', c, { w: 3.4, dx: 0, dy: 2 }) + L('M-1 41H11', '#ff6fb1', 5))).join(''), d: S('M-36 4C-46-32-20-49 4-48 34-48 48-28 40 4 36-10 28-22 4-34-18-22-32-12-36 4z', c, { dx: 5, dy: 4 }) + L('M4-34V-48', scuro(c, .4), 2.8) }),
  ciuffo: c => ({ d: S('M-35 0C-42-22-32-32-24-36-30-54-6-68 12-62 26-68 46-56 40-40 44-28 42-12 39 0 37-12 34-18 28-22 12-20-6-20-20-26-28-20-34-10-35 0z', c, { dx: 5, dy: 5 }) + L('M-12-38Q-10-54 8-52M10-34Q14-50 30-48', chiaro(c, .25), 2.8) }),
  calvo: c => ({ b: S('M-32-10C-46-14-50 10-40 18-34 18-30 8-32-10zM36-10C48-14 52 10 43 18 38 16 34 8 36-10z', c, { dx: 3, dy: 3, w: 3.6 }), d: L('M-18-26Q-12-32-4-33', '#fff', 4, .7) }),
  basette: c => ({ d: S('M-37-20C-41-8-40 4-35 10-31 2-31-10-29-20zM39-20C43-8 42 4 38 9 35 0 35-10 34-20z', c, { dx: 2, dy: 2, w: 3.4 }) }),
  treccia: c => ({ b: S('M-37-20C-46 0-44 26-38 34-28 20-30-8-28-20zM40-20C48 0 46 26 40 34 32 20 32-8 32-20z', c, { dx: 3, dy: 3, w: 3.6 }) })
};
const BAFFI = {
  folti: c => S('M8 17C-2 11-16 14-22 8-22 22-8 30 8 24 22 30 38 20 38 6 30 14 18 11 8 17z', c, { dx: 0, dy: 4, w: 3.4 }),
  manubrio: c => L('M8 19C0 24-14 25-22 16-27 9-21 5-18 10M8 19C16 24 30 23 37 14 41 7 35 3 32 8', K, 11) + L('M8 19C0 24-14 25-22 16-27 9-21 5-18 10M8 19C16 24 30 23 37 14 41 7 35 3 32 8', c, 5),
  sottili: c => L('M4 18Q-6 17-13 24M12 18Q22 16 29 22', K, 5) + L('M4 18Q-6 17-13 24M12 18Q22 16 29 22', c, 1.6),
  spazzola: c => S('M-6 16C0 12 16 12 23 15 26 21 25 25 24 26 14 23 2 23-8 27-9 22-8 18-6 16z', c, { dx: 0, dy: 3, w: 3.2 })
};
const BARBE = {
  piena: c => S('M-35 2C-38 24-34 46-18 54-8 64 20 64 28 53 42 44 42 22 39 0 36 10 32 13 26 14 16 10 0 10-10 15-22 16-31 12-35 2z', c, { dx: 5, dy: 6 }),
  lunga: c => S('M-35 2C-42 26-40 50-26 62-20 84 0 98 8 100 18 96 34 82 38 60 48 44 44 20 39 0 36 10 32 13 26 14 16 10 0 10-10 15-22 16-31 12-35 2z', c, { dx: 6, dy: 6 }) + L('M-10 62Q-6 78 2 86M16 62Q18 74 14 86', scuro(c, .22), 3),
  pizzetto: c => S('M0 36C4 33 14 33 18 35 20 46 14 56 9 58 3 55-2 46 0 36z', c, { dx: 2, dy: 3, w: 3.4 })
};
const CIGLIA = { cattivo: 'M-22-19L-3-12M11-13L29-20', triste: 'M-21-11L-5-18M12-19L28-13', furbo: 'M-21-15L-4-13M11-19Q20-26 29-20', stanco: 'M-20-14H-3M11-15H28', '': 'M-20-15Q-12-21-3-16M11-17Q20-22 28-16' };
const strati_ = cap => [].concat(cap || []).map(x => typeof x === 'string' ? { d: x } : x);
// quello che sta dietro la testa: in una persona intera si disegna prima del corpo
const nuca = ({ capelli = ['corti', '#4a2e22'], cap, dietro = '' } = {}) => strati_(cap).map(x => x.b || '').join('') + (capelli && CAPELLI[capelli[0]](capelli[1]).b || '') + dietro;
// la testa: occhi, guarda, bocca come negli asini; pelle, cap(elli) [nome, colore], baffi e barba [nome, colore], cappello (da CAP), naso
const viso = ({ pelle = PELLE.rosa, occhi, guarda, sx, dx, bocca = 'riso', capelli = ['corti', '#4a2e22'], cig, baffi, barba, cap = [], guance = .55, naso = 1, ciglia, rughe, su = '', sopr = '', sotto = '' } = {}) => {
  if (occhi && !OCCHI[occhi]) guai.push('occhi: ' + occhi); if (bocca && !BOCCA[bocca]) guai.push('bocca: ' + bocca);
  const [a, b] = OCCHI[occhi] || [{}, {}], g = guarda ? { px: guarda[0], py: guarda[1] } : {}, h = capelli && CAPELLI[capelli[0]](capelli[1]) || {}, l = strati_(cap), B = barba && BARBE[barba[0]](barba[1]), chiusi = ['chiusi', 'stretti', 'cuori', 'stelle', 'x'].includes(occhi);
  const or = (x, q) => S(el(x, 4, 8, 10), pelle, { dx: 2, dy: 2 }) + L(`M${x + 3 * q} 0q${-5 * q} 3 ${-1 * q} 8`, scuro(pelle, .35), 2.4);
  return (h.a || '') + or(-35, -1) + or(39, 1)
    + (c => c.k + c.f)(corpo(VISO, pelle, { dx: 6, dy: 5, k: .18 })) + F(el(-18, 15, 8, 5.4) + el(29, 14, 6, 5), '#ff6f6f', guance)
    + (rughe ? L('M-26 5q-3 3-2 6M-14-26Q2-30 18-26', scuro(pelle, .28), 2.4) : '') + (B || '') + sotto
    + occhio(-11, -1, 9.5, 11.5, { ...a, ...g, ...sx }, pelle) + occhio(20, -2, 8.5, 11, { ...b, ...g, ...dx }, pelle)
    + (ciglia && !chiusi ? L('M-20-7L-26-11M-21-2L-27-3M28-8L34-12M29-3L35-4', K, 3) : '') + L(CIGLIA[occhi] || CIGLIA[''], cig || scuro(capelli ? capelli[1] : '#4a2e22', .25), 4)
    + G(8.6 - 20 * .66, 29 - 46 * .66, 0, .66, BOCCA[bocca] || '') + (baffi ? BAFFI[baffi[0]](baffi[1]) : '')
    + S(el(7, 11, 6.6 * naso, 5.6 * naso), chiaro(pelle, .04), { dx: 2, dy: 3, w: 3 }) + (h.d || '') + sopr + l.map(x => x.d || '').join('') + su;
};
const volto = o => nuca(o) + viso(o);
const VESTI = {
  maglia: 'M79 108C89 102 113 102 123 108 131 114 134 130 134 151Q101 161 68 151C68 130 71 114 79 108z',
  abito: 'M81 107C90 102 112 102 121 107 129 118 134 142 150 177Q101 190 52 177C68 142 73 118 81 107z',
  corto: 'M81 107C90 102 112 102 121 107 128 120 132 142 142 166Q101 178 60 166C70 142 74 120 81 107z'
};
const SCARPA = 'M-9-9H7C9-6 18-5 19 3 19 6 18 8 16 8H-9C-11 8-11-6-9-9z';
// una persona in piedi: come `figura` (mani, ogg, su, tra, petto, sopra…), con pelle, c (il vestito), pant, scarpe, grembiule; `testa`: un'altra testa al posto della sua (una volpe…)
const persona = ({ x = 100, y = 100, r = 0, k = 1, gira, pelle = PELLE.rosa, c = '#e5484d', veste = 'maglia', s = '', pant = '#3b4a7a', scarpe = '#4a3038', manica, polso, guanto, mani = [[56, 150, 95], [146, 150, 85]], piedi = [[85, 178], [118, 178]], ogg = ['', ''], su = [0, 0], t = {}, tx = 0, ty = 0, tr = 0, tk = .9, dietro = '', grembiule, petto = '', tra = '', sopra = '', testa } = {}) => {
  const m = manica || c, ma = guanto || pelle, gb = i => arto(piega([i ? 113 : 89, 158], piedi[i], 22, i ? 1 : -1, -.8), 17, pant, { zoccolo: 0 }), sc = i => { const [X, Y, g = 0] = piedi[i]; return `<g transform="translate(${X} ${Y}) rotate(${g})${i ? '' : ' scale(-1 1)'}">${S(SCARPA, scarpe, { dx: 2, dy: 4 })}</g>`; };
  mani.forEach((h, i) => { if (h && !su[i] && Math.hypot((h[0] - 99 - tx) / 34, (h[1] - 66 - ty) / 38) < .9) guai.push(`mano ${i ? 'destra' : 'sinistra'} nascosta dietro la testa: ${h}`); });
  const br = [0, 1].map(i => mani[i] ? presa([i ? 126 : 76, 125], mani[i], i ? 1 : -1, 15.5, m, { ogg: ogg[i] || (tra ? ' ' : ''), polso, l: 50, zoccolo: ma, dita: i ? -1 : 1, davanti: su[i] || Math.abs(mani[i][0] - 101) <= 34 }) : ['', '', '']), fusi = br.map(z => z[3]).filter(Boolean), strati = q => [0, 1, 2].map(z => (z === 1 && tra && !!su[0] === !!q ? tra : '') + [0, 1].map(i => !!su[i] === !!q ? br[i][z] : '').join('')).join('');
  return `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${gira ? -k : k} ${k}) translate(-100 -100)">` + dietro + G(97 + tx, 65 + ty, tr, tk, testa ? '' : nuca(t)) + U(gb(0), gb(1), corpo('M69 146H133L133 160Q117 168 102 160 86 168 69 160z', pant, { dx: 5, dy: 3 })) + sc(0) + sc(1)
    + U(corpo(VESTI[veste] || veste, c, { dx: 6, dy: 6, s }), ...fusi) + (grembiule ? S('M84 122H118L120 134C132 146 134 160 132 170Q101 180 70 170C68 160 70 146 82 134z', grembiule, { dx: 5, dy: 5, k: .16 }) + L('M84 122Q78 112 82 106M118 122Q124 112 120 106', grembiule, 5) : '') + petto + strati(0)
    + G(97 + tx, 65 + ty, tr, tk, testa || viso({ pelle, ...t })) + strati(1) + sopra + '</g>';
};
Object.assign(M, { PELLE, CAPELLI, BAFFI, BARBE, volto, viso, nuca, persona });
}
