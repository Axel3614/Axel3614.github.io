{
// I disegni delle carte da gioco, fatti da noi: le 40 napoletane (T.nap) e le
// 52 francesi (T.fra). Ogni carta è un SVG 100x160 (100x140 le francesi): una
// linguetta col valore nel colore del seme, che si legge anche a 50 px, e il
// disegno. I pezzi (semi, teste) sono centrati su 0,0 e si mettono con metti().
const NERO = '#2a1216', ORO = '#ffc233', ORO2 = '#e59400', ROSSO = '#e0332a', ROSSO2 = '#a51d1d', BLU = '#2f74d0', BLU2 = '#1d4a91',
  VERDE = '#43a34d', VERDE2 = '#25692f', BIANCO = '#fff8ef', PELLE = '#ffd3a8', ROSA = '#f59a86', LEGNO = '#bd7a3e', LEGNO2 = '#7d4a1f';
const p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}"${x}/>`;
const o = (x, y, rx, ry, f, k = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${k}/>`;
const metti = (dis, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${dis}</g>`;
const senza = ' stroke="none"';

// ---- i quattro semi napoletani
const manici = 'M-24-23C-38-25-38 2-17 4M24-23C38-25 38 2 17 4';
const coppa = p(manici, 'none', ' stroke-width="8"') + p(manici, 'none', ` stroke="${ORO}" stroke-width="3.6"`)
  + p('M-27-30C-27 0-15 12-5 14V24H5V14C15 12 27 0 27-30Z', ROSSO) + p('M-24-16C-12-9 12-9 24-16L22-6C10 0-10 0-22-6Z', ORO)
  + p('M-17-24C-17-14-16-8-13 0', 'none', ' stroke="#fff" stroke-width="3" opacity=".55"')
  + o(0, -30, 27, 7, ORO) + o(0, -30, 20, 4, ROSSO2) + o(0, 20, 9, 4.5, ORO) + p('M-19 37C-18 28-8 25 0 25S18 28 19 37Z', ORO) + o(0, 37, 19, 4, ORO2);
const petali = Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-12.5" rx="5" ry="9" transform="rotate(${i * 45})" fill="${i % 2 ? BLU : ROSSO}" stroke-width="1.6"/>`).join('');
const denaro = o(0, 0, 34, 34, ORO) + o(0, 0, 27.5, 27.5, '#ffe08a', ` stroke="${ORO2}"`) + petali + o(0, 0, 6.5, 6.5, ORO);
const foglia = (x, y, r, g = 1) => metti(p('M0 0C3-9 13-10 20-5C15 4 6 6 0 0Z', VERDE) + p('M3-1L13-4', 'none', ` stroke="${VERDE2}" stroke-width="1.8"`), x, y, g, r);
const bastone = foglia(10, -8, -8, .8) + foglia(-9, 6, 188, .8) + foglia(7, 24, 14, .8)
  + p('M-6 48C-6 22-9 4-13-14C-19-18-19-27-14-29C-17-40-9-50 0-48C10-51 18-41 14-32C20-29 20-19 13-16C10 4 6 22 6 48C4 52-4 52-6 48Z', LEGNO)
  + p('M-8-32C-9-18-5-2-3 18', 'none', ` stroke="#e8b077" stroke-width="3.4"`) + o(5, -30, 3.6, 4.6, LEGNO2, ' stroke-width="1.6"') + o(2, -6, 2.6, 3.6, LEGNO2, ' stroke-width="1.6"') + p('M2 18v8M0 34v6', 'none', ` stroke="${LEGNO2}" stroke-width="2"`);
const spada = p('M0-50L8-38V16H-8V-38Z', '#b9dcff') + p('M0-50L8-38V16H0Z', '#6fa9e8', senza) + p('M0-50L8-38V16H-8V-38Z') + p('M0-38V12', 'none', ` stroke="${BLU2}" stroke-width="1.6"`)
  + p('M-4 24H4V40H-4Z', ROSSO) + p('M-4 29H4M-4 35H4', 'none', ` stroke="${ORO}" stroke-width="1.8"`) + p('M-13 15H13C18 15 18 25 13 25H-13C-18 25-18 15-13 15Z', ORO) + o(0, 44, 6.5, 6.5, ORO);

const NAP = {
  c: { nome: 'coppe', dis: coppa, col: '#d7261e', A: ROSSO, A2: ROSSO2, B: ORO, P: BLU, barba: ['#f4efe9', '#bdb2a8'], chioma: '#8a4b1f', K: ['#fbf3e6', '#ddcbb2', '#c98d4e'] },
  d: { nome: 'denari', dis: denaro, col: '#b97400', A: '#f5a21b', A2: '#b96c00', B: ROSSO, P: BLU, barba: ['#c9803a', '#8a4f1c'], chioma: '#e9b04a', K: ['#c06f35', '#8f4c1e', '#5e2c0e'] },
  b: { nome: 'bastoni', dis: bastone, col: '#2e7d32', A: VERDE, A2: VERDE2, B: '#ffe08a', P: ROSSO, barba: ['#5a3a28', '#2f1b10'], chioma: '#b5461f', K: ['#c3cad6', '#99a2b1', '#5d677a'], alto: 1 },
  s: { nome: 'spade', dis: spada, col: '#1d5fb8', A: BLU, A2: BLU2, B: ROSSO, P: ORO, barba: ['#b9bdc6', '#7d828e'], chioma: '#3a2320', K: ['#6b4f4a', '#4a3431', '#241414'], alto: 1 }
};
// dove stanno i semi dal 2 al 7: [x, y, ...] e quanto sono grandi. Monete e coppe
// sono tonde, spade e bastoni lunghi: si mettono in modo diverso
const TONDI = { 2: [.74, 50, 63, 50, 122], 3: [.62, 50, 60, 27, 116, 73, 116], 4: [.6, 28, 68, 72, 68, 28, 124, 72, 124], 5: [.52, 26, 60, 74, 60, 50, 95, 26, 130, 74, 130], 6: [.5, 28, 58, 72, 58, 28, 95, 72, 95, 28, 132, 72, 132], 7: [.44, 28, 56, 72, 56, 50, 79, 28, 102, 72, 102, 28, 135, 72, 135] };
const LUNGHI = { 2: [.98, 30, 98, 70, 98], 3: [.74, 21, 98, 50, 98, 79, 98], 4: [.54, 30, 70, 70, 70, 30, 126, 70, 126], 5: [.52, 24, 70, 76, 70, 50, 98, 24, 126, 76, 126], 6: [.52, 21, 70, 50, 70, 79, 70, 21, 126, 50, 126, 79, 126], 7: [.48, 21, 70, 50, 70, 79, 70, 14.5, 126, 38, 126, 62, 126, 85.5, 126] };
const semi = (s, n) => { const [g, ...l] = (NAP[s].alto ? LUNGHI : TONDI)[n]; let r = ''; for (let i = 0; i < l.length; i += 2) r += metti(NAP[s].dis, l[i], l[i + 1], s === 'c' ? g * .9 : g); return r; };

// ---- le teste, centrate sul viso (raggio 12)
const occhi = p('M-6.5-1.5v2M6.5-1.5v2', 'none', ' stroke-width="3"') + p('M-9-6q3-2.5 5.5-.5M9-6q-3-2.5-5.5-.5', 'none', ' stroke-width="1.7"') + p('M0 0l-1.5 4h2.5', 'none', ' stroke-width="1.5"') + o(-8, 4.5, 2.4, 1.6, ROSA, senza) + o(8, 4.5, 2.4, 1.6, ROSA, senza);
const corona = gemma => p('M-14-9L-18-29L-8-20L0-34L8-20L18-29L14-9Z', ORO) + o(-18, -29, 2.6, 2.6, gemma) + o(0, -34, 3, 3, gemma) + o(18, -29, 2.6, 2.6, gemma) + p('M-14.5-14C-6-17 6-17 14.5-14L14-7C6-10-6-10-14-7Z', ORO2) + o(0, -12.5, 2.5, 2.5, gemma, ' stroke-width="1.4"');
const testaRe = (gemma, pelo = '#f1ece6', pelo2 = '#b9aea6') => p('M-13-8C-19 2-17 14-13 18L13 18C17 14 19 2 13-8Z', pelo) + o(0, 0, 12, 13, PELLE) + occhi
  + p('M-12.5 3C-15 20-8 32 0 35C8 32 15 20 12.5 3C9 8 5 6 0 6S-9 8-12.5 3Z', pelo) + p('M0 7C-4 4-9 6-11 11C-7 13-2 12 0 9C2 12 7 13 11 11C9 6 4 4 0 7Z', pelo) + p('M-6 16C-6 22-4 26-2 29M6 16C6 22 4 26 2 29', 'none', ` stroke="${pelo2}" stroke-width="1.6"`) + p('M-2.5 12.5q2.5 1.5 5 0', 'none', ` stroke="${ROSSO}" stroke-width="2"`)
  + corona(gemma);
const testaFante = (A, B, capelli = '#8a4b1f') => p('M-13-6C-19 4-17 14-14 17L14 17C17 14 19 4 13-6Z', capelli) + o(0, 0, 12, 13, PELLE) + occhi + p('M-3.5 8q3.5 2.8 7 0', 'none', ` stroke="${ROSSO}" stroke-width="2.2"`)
  + p('M-13-2C-13-10-8-13 0-12C8-13 13-10 13-2C9-7 4-8-2-8C-7-8-10-6-13-2Z', capelli) + p('M7-16C3-30 8-41 17-46C23-36 21-24 13-12Z', B) + p('M10-15C12-26 14-34 17-41', 'none', ' stroke-width="1.4"') + p('M-17-9C-18-24 14-28 17-10C8-15-8-15-17-9Z', A) + p('M-17-9C-8-15 8-15 17-10L16-5.5C8-10-8-10-16.5-4.5Z', B);

// il braccio col seme alzato, uguale per fante e re. Il seme sta sempre davanti a
// tutto, intero (l'utente); solo spada e bastone hanno la mano sopra, che li impugna
const inMano = (s, n, dis, x, y, g, mx, my) => { const m = o(mx, my, 5.5, 5, PELLE), d = metti(dis, x, y, g); return n.alto ? d + m : m + d; };
const alza = (s, n, c) => p('M64 74C74 75 80 82 80 90L87 92C90 102 84 111 75 109C66 106 62 96 61 88Z', c)
  + (s === 's' ? inMano(s, n, n.dis, 83, 62, .85, 83, 91) : s === 'b' ? inMano(s, n, n.dis, 81, 66, .82, 82, 91) : s === 'c' ? inMano(s, n, n.dis, 79.5, 74, .53, 86, 86) : inMano(s, n, n.dis, 80, 76, .53, 86, 94));

// ---- fante: in piedi, cappello con la piuma, calzamaglia di due colori
const fante = (s, n) => p('M41 110L37 146H49L54 112Z', n.B) + p('M54 110L60 146H72L67 110Z', n.A2) + p('M38 143C30 145 24 149 23 155H49V143Z', LEGNO2) + p('M60 143V155H86C85 149 79 145 71 143Z', LEGNO2)
  + p('M40 73C28 76 18 88 20 96C22 101 30 103 38 102L40 94C34 94 31 93 32 91C33 88 38 86 42 85Z', n.A) + o(40, 99, 5, 4.5, PELLE)
  + p('M38 72C36 88 33 102 30 116L37 121L43 115L49 122L54 115L60 122L65 115L71 121L78 116C75 102 72 88 70 72C62 67 46 67 38 72Z', n.A) + p('M54 78V114', 'none', ` stroke="${n.A2}"`)
  + p('M35 96C46 100 62 100 73.5 96L74.8 103C62 107 46 107 33.5 103Z', ORO) + p('M50 97.5h8v8.5h-8z', ORO2) + o(39.5, 99, 4.5, 4, PELLE)
  + p('M42 70C46 80 62 80 66 70C62 66 46 66 42 70Z', BIANCO) + metti(testaFante(n.A, n.P, n.chioma), 53, 52)
  + alza(s, n, n.A);

// ---- re: corona, barba, mantello con l'ermellino
const coda = (x, y) => p(`M${x} ${y}c-2 3-2 6 0 7c2-1 2-4 0-7z`, NERO, ' stroke-width="1"');
const code = [[38.5, 108], [36.5, 124], [34.5, 140]].map(([x, y]) => coda(x, y) + coda(106 - x, y)).join('');
const re = (s, n) => p('M52 74C28 76 14 98 9 155H97C92 98 76 76 52 74Z', n.A) + p('M21 116C18 130 17 142 16 151M85 120C88 132 89 142 90 151', 'none', ` stroke="${n.A2}" stroke-width="3"`)
  + p('M42 84L26 155H80L64 84Z', BIANCO) + code
  + p('M46 86L40 155H66L60 86Z', n.B) + p('M53 100l4 6l-4 6l-4-6zM53 118l4.5 6l-4.5 6l-4.5-6zM53 136l5 6.5l-5 6.5l-5-6.5z', ORO2, ' stroke-width="1.6"')
  + p('M32 82C20 90 16 104 24 113L38 113C32 106 34 98 42 93Z', n.A2) + o(37, 111, 5, 5, PELLE)
  + p('M30 84C33 70 73 70 76 84C70 95 36 95 30 84Z', BIANCO) + coda(36, 80) + coda(70, 80) + coda(42, 86) + coda(64, 86)
  + metti(testaRe(n.P, ...n.barba), 53, 54) + alza(s, n, n.A2);

// ---- cavallo: il cavaliere col seme alzato, il cavallo di profilo
const cavallo = (s, n) => { const [K, K2, K3] = n.K; return p('M82 96C98 92 100 116 94 142C90 136 86 124 80 114Z', K3)
  + p('M66 116L70 134L64 153H73L80 135L80 112Z', K2) + p('M42 116L52 131L50 153H59L61 130L57 112Z', K2)
  + p('M50 92C60 96 72 88 80 93C88 98 88 110 85 118L89 135L85 154H76L80 137L71 122C62 126 52 126 45 122L43 138L43 154H34L34 138L32 122C26 121 21 122 18 125L20 138L11 140L8 121C13 114 21 111 28 107C26 100 27 94 25 88L14 92C8 92 6 86 9 82L23 62L24 53L32 60C44 64 51 76 50 92Z', K)
  + p('M24 54L32 59C45 63 56 76 54 94L46 92C46 80 40 70 27 66Z', K3) + o(24, 73, 1.8, 2.2, NERO, senza) + o(12, 86, 1.3, 1.3, NERO, senza) + p('M16 91L21 72L31 70', 'none', ` stroke="${n.P}" stroke-width="3"`) + p('M18 83C32 93 44 90 54 84', 'none', ` stroke="${n.P}" stroke-width="2.6"`)
  + p('M85.5 149H75.5V155H86.5ZM43 149H34V155H44ZM18.5 134L10.5 135.5L11.5 141L21 139.5Z', NERO)
  + p('M50 90C58 95 68 92 76 90L78 109C70 115 58 115 51 112Z', n.B) + p('M50.5 106C58 110 70 109 77.5 103L78 109C70 115 58 115 51 112Z', ORO)
  + p('M58 86C55 96 54 106 55 116H65C66 106 68 98 70 90Z', n.A2) + p('M54.5 112C54 118 50 120 46 122C44 125 45 128 48 128H65L65.5 112Z', LEGNO2)
  + p('M51 92C48 76 50 62 62 60C74 60 79 74 75 92C68 96 58 96 51 92Z', n.A) + p('M50.5 84C58 88 69 88 76 84L75.5 91C68 95 58 95 51.5 91Z', ORO)
  + p('M56 68C48 72 43 78 47 85L56 84C54 80 56 78 60 76Z', n.A2) + o(51, 85, 4, 4, PELLE)
  + p('M70 64C77 64 82 62 86 57L91 63C88 71 80 77 71 78Z', n.A2) + metti(testaFante(n.A, n.P, n.chioma), 60, 45, .8)
  + inMano(s, n, n.dis, n.alto ? 86 : 83.5, s === 's' ? 36 : s === 'b' ? 38 : s === 'c' ? 45 : 42, n.alto ? .62 : .43, s === 'c' ? 89 : 88, s === 'c' ? 55 : 59); };

// ---- gli assi: il seme grande, e nei denari l'aquila a due teste
const meta = p('M58 84C66 71 80 66 92 68C95 70 95 74 93 76C97 81 97 86 94 89C97 94 96 100 92 102C94 108 92 113 87 114C87 120 83 123 78 122C76 126 70 126 66 122L58 112Z', NERO)
  + p('M70 84C77 80 84 78 90 79M71 92C78 91 85 91 90 93M70 100C77 101 83 103 87 106M67 108C72 111 76 114 79 117', 'none', ` stroke="${ORO}" stroke-width="2.4"`)
  + p('M50 84C49 70 52 61 59 56C65 51 73 52 75 58C76 62 74 65 71 66C66 69 65 76 66 84Z', NERO) + p('M74 55C80 54 86 57 86 63C82 61 78 62 74 63Z', ORO) + o(68, 58, 2, 2, ORO, senza)
  + p('M60 118L68 128M68 128l7-1M68 128l3 6M68 128l-4 6', 'none', ` stroke="${NERO}" stroke-width="6"`) + p('M60 118L68 128M68 128l7-1M68 128l3 6M68 128l-4 6', 'none', ` stroke="${ORO}" stroke-width="2.6"`);
const aquila = p('M42 114L34 144C38 148 42 146 43 143C45 149 48 150 50 146C52 150 55 149 57 143C58 146 62 148 66 144L58 114Z', NERO) + p('M44 124L41 140M50 124V142M56 124L59 140', 'none', ` stroke="${ORO}" stroke-width="2.4"`)
  + meta + `<g transform="matrix(-1 0 0 1 100 0)">${meta}</g>` + o(50, 98, 22, 25, NERO) + metti(denaro, 50, 98, .68) + metti(corona(ROSSO), 50, 70, .74);
const asso = s => s === 'd' ? aquila
  : s === 'c' ? metti(coppa, 50, 100, 1.32) + p('M24 60C26 42 74 42 76 60C66 67 34 67 24 60Z', ORO) + p('M36 52C44 49 56 49 64 52', 'none', ' stroke="#fff" stroke-width="3" opacity=".7"') + o(50, 42, 6, 6, ROSSO) + [33, 50, 67].map((x, i) => o(x, i === 1 ? 89 : 87, 4, 4, i === 1 ? BLU : VERDE)).join('')
  : s === 's' ? metti(spada, 52, 90, 1.28) + p('M18 92L21 106L9 116L11 106L3 101ZM84 80L83 94L93 100L91 91L98 84Z', ROSSO2) + p('M18 92C30 82 42 90 52 86C62 82 72 76 84 80L83 94C72 90 64 95 54 100C42 104 32 97 21 106Z', ROSSO)
  : metti(bastone, 50, 96, 1.2) + foglia(68, 64, -30, 1.2) + foglia(31, 74, 205, 1.2);

// la linguetta col valore, uguale per i due mazzi
const carta = (alta, dis, col, v) => `<svg viewBox="0 0 100 ${alta}" aria-hidden="true"><g stroke="${NERO}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${dis}</g><path d="M0 0H31V29C31 34 28 37 23 37H0Z" fill="${col}"/><text x="15" y="${v === '10' ? 28 : 29}" text-anchor="middle" font-size="${v === '10' ? 26 : 31}"${v === '10' ? ' letter-spacing="-2"' : ''} fill="#fff">${v}</text></svg>`;

const NOMI = { A: 'asso', F: 'fante', C: 'cavallo', R: 're', J: 'fante', Q: 'donna', K: 're' };
// una carta napoletana è valore+seme: '7d' sette di denari, 'Rs' re di spade.
// Sulla carta le figure hanno il numero, come quelle vere (l'utente): per sommare a Scopa serve quello
const FIGURE = { F: '8', C: '9', R: '10' };
const napNome = k => `${NOMI[k[0]] || k[0]} di ${NAP[k[1]].nome}`;
// il solo seme, per le frasi e i tasti
const napSeme = x => `<svg viewBox="${NAP[x].alto ? '-28 -54 56 108' : '-42 -42 84 84'}" aria-hidden="true"><g stroke="${NERO}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${NAP[x].dis}</g></svg>`;
T.nap = {
  tutte: [...'cdbs'].flatMap(x => [...'A234567FCR'].map(v => v + x)),
  semi: Object.fromEntries(Object.entries(NAP).map(([x, n]) => [x, n.nome])),
  nome: napNome, seme: napSeme,
  svg: k => { const [v, x] = k, n = NAP[x]; return carta(160, v === 'A' ? asso(x) : v === 'F' ? fante(x, n) : v === 'C' ? cavallo(x, n) : v === 'R' ? re(x, n) : semi(x, v), n.col, FIGURE[v] || v); },
  carta: (k, cl = '') => `<div class="oc np${cl}" role="img" aria-label="${napNome(k)}">${T.nap.svg(k)}</div>`,
  // dentro le frasi: «cavallo» e il disegno del seme
  kk: k => `<b class="kk np s-${k[1]}" role="img" aria-label="${napNome(k)}">${NOMI[k[0]] || k[0]}${napSeme(k[1])}</b>`
};

// la faccia di un dado
const PIP = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
T.dado = v => `<svg viewBox="0 0 100 100" class="die"><rect x="4" y="4" width="92" height="92" rx="20"/>${PIP[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</svg>`;

// Briscola e Scopa: chi tocca e i lati. In 4 a coppie (0: il 1° col 3°, 1: il 2° col 4°), se no ognuno per sé
const coppie = s => s.nomi.length === 4;
T.coppie = {
  COL: ['lemon', 'sky', 'pink', 'mint'], coppie,
  lati: s => coppie(s) ? 2 : s.nomi.length,
  sq: (s, j) => coppie(s) ? j % 2 : j,
  chi: (s, j = s.tocca) => `<b>${T.esc(s.nomi[j])}</b>`,
  dopo: (s, j = s.tocca) => (j + 1) % s.nomi.length,
  nomeSq: (s, q) => coppie(s) ? `${T.esc(s.nomi[q])} e ${T.esc(s.nomi[q + 2])}` : T.esc(s.nomi[q]),
  // chi gioca con chi; se i nomi sono di più, quelli toccati (T.quanti la riscrive a ogni tocco)
  testo: () => { const p = T.names(4).map(T.esc); return (T.players().length > 4 ? T.get('chi', []) : T.players()).length === 4 ? `<b>${p[0]} e ${p[2]}</b> contro <b>${p[1]} e ${p[3]}</b>` : 'il 1° col 3°, il 2° col 4°'; }
};

// le frasi di una partita (s.log) sono testo con dei segni: @0 chi gioca, [7d] una
// carta, *in evidenza*. Così vanno anche da un telefono all'altro: mai HTML.
// Quelle salvate prima della 0.13.0 erano HTML: si saltano
T.frase = (testo, nomi, kk) => !testo || /<b/.test(testo) ? '' : T.esc(testo)
  .replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\[(\w+)\]/g, (_, k) => kk(k)).replace(/@(\d)/g, (_, j) => `<b>${T.esc(nomi[j])}</b>`);

// ---- le francesi
const FRA = {
  p: { nome: 'picche', col: '#2a1216', d: 'M0-20C6-9 20-4 19 7C18 15 8 16 3 10C3 15 5 18 8 20H-8C-5 18-3 15-3 10C-8 16-18 15-19 7C-20-4-6-9 0-20Z', A: BLU, A2: BLU2, B: ORO, P: ROSSO, barba: ['#b9bdc6', '#7d828e'], chioma: '#3a2320' },
  c: { nome: 'cuori', col: '#d7261e', d: 'M0 19C-25 2-23-17-10-18C-4-18 0-13 0-9C0-13 4-18 10-18C23-17 25 2 0 19Z', A: ROSSO, A2: ROSSO2, B: ORO, P: BLU, barba: ['#f4efe9', '#bdb2a8'], chioma: '#e9b04a' },
  f: { nome: 'fiori', col: '#2a1216', d: 'M0-20C9-20 12-10 7-4C16-8 22 2 17 9C13 14 5 13 3 7C3 13 5 18 8 20H-8C-5 18-3 13-3 7C-5 13-13 14-17 9C-22 2-16-8-7-4C-12-10-9-20 0-20Z', A: VERDE, A2: VERDE2, B: '#ffe08a', P: ROSSO, barba: ['#5a3a28', '#2f1b10'], chioma: '#8a4b1f' },
  q: { nome: 'quadri', col: '#d7261e', d: 'M0-21C4-13 10-6 16 0C10 6 4 13 0 21C-4 13-10 6-16 0C-10-6-4-13 0-21Z', A: '#f5a21b', A2: '#b96c00', B: ROSSO, P: BLU, barba: ['#c9803a', '#8a4f1c'], chioma: '#b5461f' }
};
const seme = (x, cx, cy, g) => `<path transform="translate(${cx} ${cy}) scale(${g})" d="${FRA[x].d}" fill="${FRA[x].col}" stroke="none"/>`;
// i semi dal 2 al 10: colonne 46 e 82, in mezzo 64
const righe = (...y) => y.flatMap(k => [[46, k], [82, k]]), mezzo = (...y) => y.map(k => [64, k]);
const POSTI = { A: mezzo(74), 2: mezzo(42, 104), 3: mezzo(28, 72, 116), 4: righe(42, 104), 5: [...righe(34, 112), ...mezzo(73)], 6: righe(28, 72, 116), 7: [...righe(28, 72, 116), ...mezzo(50)], 8: [...righe(28, 72, 116), ...mezzo(50, 94)], 9: [...righe(20, 54, 88, 122), ...mezzo(71)], 10: [...righe(20, 54, 88, 122), ...mezzo(37, 105)] };
const testaDonna = (gemma, capelli) => o(0, 0, 12, 13, PELLE) + occhi + p('M-10-3l-2.5-1.5M10-3l2.5-1.5', 'none', ' stroke-width="1.5"') + p('M-3.5 8C-1.5 6.5 1.5 6.5 3.5 8C1.5 11-1.5 11-3.5 8Z', ROSSO, ' stroke-width="1"')
  + p('M-13 2C-17-12-6-16 0-13C6-16 17-12 13 2C9-2 3-6 0-11C-3-6-9-2-13 2Z', capelli) + o(-12.5, 9, 2, 2.6, ORO, ' stroke-width="1.2"') + o(12.5, 9, 2, 2.6, ORO, ' stroke-width="1.2"') + metti(corona(gemma), 0, -1, .86);
// mezza figura: la testa grande, le spalle e il seme sul petto
const busto = (v, x, n) => (v === 'Q' ? p('M47 56C32 74 34 100 38 120H90C94 100 96 74 81 56Z', n.chioma) + p('M57 76V94C54 98 48 99 45 101L64 128L83 101C80 99 74 98 71 94V76Z', PELLE) : '')
  + p(v === 'Q' ? 'M22 140C22 114 34 102 46 99C48 114 80 114 82 99C94 102 99 116 99 140Z' : 'M22 140C22 112 36 100 64 98C92 100 99 114 99 140Z', n.A) + p('M34 140C34 128 35 120 38 114M90 140C90 128 89 120 87 114', 'none', ` stroke="${n.A2}" stroke-width="3"`)
  + (v === 'K' ? p('M30 112C32 94 94 94 97 112C88 124 40 124 30 112Z', BIANCO) + coda(39, 108) + coda(88, 108) + metti(testaRe(n.P, ...n.barba), 63, 66, 1.25)
    : v === 'Q' ? p('M51 99C55 108 73 108 77 99', 'none', ` stroke="${ORO}" stroke-width="3.4"`) + metti(testaDonna(n.P, n.chioma), 64, 66, 1.25)
    : p('M40 102C46 118 82 118 88 102C82 94 46 94 40 102Z', BIANCO) + metti(testaFante(n.A, n.P, n.chioma), 62, 74, 1.25))
  + o(64, 125, 15.5, 13.5, BIANCO) + seme(x, 64, 125, .54);
const fraNome = (v, x) => `${NOMI[v] || v} di ${FRA[x].nome}`;
T.fra = {
  nome: fraNome,
  svg: (v, x) => carta(140, ('JQK'.includes(v) ? busto(v, x, FRA[x]) : POSTI[v].map(([a, b]) => seme(x, a, b, v === 'A' ? 1.65 : v > 6 ? .6 : .7)).join('')) + seme(x, 15.5, 55, .62), FRA[x].col, v)
};
}
