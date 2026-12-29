{
// I giochini del Guastafeste: uno per compito, da 5 a 20 secondi, col dito. (tav, { fatto, suona, passo }) → come si spegne. Girano solo su questo telefono,
// e per il guastafeste sono identici: da fuori non si deve vedere niente
const K = '#24101a', G = {}, svg = (h, c = '') => `<svg viewBox="0 0 320 320" class="${c}">${h}</svg>`, dice = t => `<p class="gf-dice">${t}</p>`;
const s = (d, f, w = 5) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, cer = (x, y, r, f, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`, ret = (x, y, w, h, r, f, z = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="${z}"/>`;
const caso = (a, b) => a + Math.random() * (b - a), vicino = (a, b, r) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;
// il dito sul disegno, nelle misure del disegno. f('giu' | 'va' | 'su', x, y, bersaglio)
const dito = (n, f) => {
  let giu = false; const xy = e => { const r = n.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 320]; };
  n.style.touchAction = 'none'; n.oncontextmenu = () => false;
  n.onpointerdown = e => { giu = true; try { n.setPointerCapture(e.pointerId); } catch (_) {} f('giu', ...xy(e), e.target); };
  n.onpointermove = e => { if (giu) f('va', ...xy(e), e.target); };
  n.onpointerup = n.onpointercancel = e => { if (giu) { giu = false; f('su', ...xy(e), e.target); } };
};
const ogni = (ms, f) => { const id = setInterval(f, ms); return () => clearInterval(id); };
// cose da trascinare al loro posto. cose: [{ h, x, y, va: [x, y], r }]
const trascina = (n, cose, poi, { giusta = () => {}, sotto } = {}) => {
  const nodi = cose.map((c, i) => { const q = document.createElementNS('http://www.w3.org/2000/svg', 'g'); q.innerHTML = c.h; n.append(q); q.setAttribute('class', 'gf-mossa'); c.p = [c.x, c.y]; q.setAttribute('transform', `translate(${c.x} ${c.y})`); return q; });
  let su = -1; const metti = i => nodi[i].setAttribute('transform', `translate(${cose[i].p[0]} ${cose[i].p[1]})`);
  dito(n, (t, x, y) => {
    if (t === 'giu') { su = cose.reduce((m, c, i) => !c.ok && vicino(c.p, [x, y], c.r || 46) && (m < 0 || Math.hypot(c.p[0] - x, c.p[1] - y) < Math.hypot(cose[m].p[0] - x, cose[m].p[1] - y)) ? i : m, -1); if (su >= 0) n.insertBefore(nodi[su], sotto || null); return; }
    if (su < 0) return; const c = cose[su]; c.p = [x, y]; metti(su);
    if (t === 'su') { if (vicino(c.p, c.va, c.presa || 44)) { c.ok = true; c.p = c.va; giusta(c, nodi[su]); } else c.p = [c.x, c.y]; metti(su); su = -1; if (cose.every(q => q.ok)) poi(); }
  });
};

// ---- strofinare: i piatti, lo specchio
const strofina = (tav, o, testo, fondo, macchia, dentro) => {
  const m = []; for (let k = 0; m.length < 9 && k < 900; k++) { const p = dentro(); if (m.every(q => !vicino(q.p, p, k < 600 ? 52 : 38))) m.push({ p, v: 1 }); }
  tav.innerHTML = dice(testo) + svg(fondo + m.map((q, i) => `<g data-m="${i}" transform="translate(${q.p[0]} ${q.p[1]}) rotate(${caso(0, 360)})">${macchia(i)}</g>`).join('')); const n = tav.querySelector('svg'), nodi = [...n.querySelectorAll('[data-m]')]; let u = null;
  dito(n, (t, x, y) => { if (t === 'giu') { u = [x, y]; return; } if (t === 'su') return; const [a, b] = u, dx = x - a, dy = y - b, d = Math.hypot(dx, dy); u = [x, y]; if (!d) return;
    // conta tutta la strisciata, non solo dove il telefono sente il dito: chi strofina veloce non salta le macchie
    m.forEach((q, i) => { const p = Math.max(0, Math.min(1, ((q.p[0] - a) * dx + (q.p[1] - b) * dy) / d / d)); if (q.v <= 0 || !vicino(q.p, [a + dx * p, b + dy * p], 40)) return; q.v -= Math.min(d, 60) / 170; nodi[i].style.opacity = Math.max(0, q.v); if (q.v <= 0) { o.suona(520, .05); if (m.every(z => z.v <= 0)) o.fatto(); } }); });
};
const tondo = (r, x = 160, y = 160) => () => { const a = caso(0, 7), d = Math.sqrt(Math.random()) * r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; };
G.piatti = (tav, o) => strofina(tav, o, 'Strofina finché è pulito', cer(160, 160, 142, '#eef4fb', 6) + `<circle cx="160" cy="160" r="98" fill="none" stroke="#b9cde4" stroke-width="7"/><path d="M62 118A108 108 0 0 1 118 62" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`,
  i => `<path d="M-24-6C-22-24-2-26 8-20 22-26 32-8 24 4 28 20 8 26-4 20-20 28-32 10-24-6z" fill="${['#8a3d1c', '#c8452a', '#6b8f2a'][i % 3]}"/><path d="M-10-8q10-6 18 2" fill="none" stroke="#fff6" stroke-width="5" stroke-linecap="round"/>`, tondo(104));
G.specchio = (tav, o) => strofina(tav, o, 'Togli tutte le ditate', ret(34, 10, 252, 300, 110, '#c98a3c', 6) + ret(56, 32, 208, 256, 92, '#a9dcf2') + '<path d="M96 96L142 54M92 140L176 60" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".8"/>',
  () => '<ellipse rx="19" ry="27" fill="#7c8fa3"/><path d="M-10 8q10-22 20 0M-6 16q6-14 12 0M-13-4q13-24 26 0" fill="none" stroke="#dfeaf3" stroke-width="3.5" stroke-linecap="round"/>', () => [caso(92, 228), caso(74, 246)]);

G.candeline = (tav, o) => {
  const ord = T.shuffle([1, 2, 3, 4, 5, 6, 7, 8]), posti = ord.map((_, i) => [52 + i % 4 * 72, i < 4 ? 92 : 212]); let ora = 1;
  const dis = () => { tav.innerHTML = dice(`Accendile in ordine: tocca la <b>${ora}</b>`) + svg(s('M14 120Q14 104 34 104H286Q306 104 306 120V300Q306 312 292 312H28Q14 312 14 300z', '#ffd9e6', 6) + '<path d="M14 150q18 26 37 0t37 0 37 0 37 0 37 0 37 0 37 0 33 0V120Q306 107 290 107H30Q17 107 17 120z" fill="#ff8fc7"/>'
    + ord.map((k, i) => { const [x, y] = posti[i], su = k < ora; return `<g data-k="${k}" role="button" aria-label="Candelina ${k}"><rect x="${x - 34}" y="${y - 72}" width="68" height="116" fill="#0000"/>${su ? s(`M${x} ${y - 70}c14 16 16 24 0 32-16-8-14-16 0-32z`, '#ffb02e', 4) : `<path d="M${x} ${y - 38}v-9" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`}${ret(x - 11, y - 36, 22, 50, 5, ['#5ec8f2', '#ffd23f', '#7fdba0', '#b9a6ff'][i % 4], 4)}${cer(x, y + 28, 19, '#fff8ef', 4)}<text x="${x}" y="${y + 37}" class="gf-num">${k}</text></g>`; }).join('')); };
  dis(); tav.onclick = e => { const n = e.target.closest('[data-k]'); if (!n || ora > 8) return; if (+n.dataset.k === ora) { o.suona(420 + ora * 60, .08); ora++; } else if (+n.dataset.k > ora) { ora = 1; o.suona(150, .2); T.buzz(60); } if (ora > 8) { dis(); return o.fatto(); } dis(); };
};
G.palloncini = (tav, o) => {
  const COL = ['#ff5b4d', '#5ec8f2', '#ffd23f']; let n = 0, r = 24, giu = false;
  tav.innerHTML = dice('Tieni premuto, e lascia <b>nel verde</b>') + svg('<g id="fatti"></g><circle cx="160" cy="146" r="104" fill="none" stroke="#7fdba0" stroke-width="24" opacity=".75"/><g id="pal"></g>' + s('M136 316v-24q0-8 8-8h32q8 0 8 8v24z', '#9ba1b3')); const q = tav.querySelector('svg'), pal = q.querySelector('#pal');
  const dis = () => { pal.innerHTML = s(`M160 ${146 + r * .95}V290`, 'none', 5) + s(`M148 ${148 + r}h24l-12-14z`, COL[n % 3], 4) + cer(160, 146, r, COL[n % 3]) + `<path d="M${160 - r * .55} ${146 - r * .25}Q${160 - r * .45} ${146 - r * .6} ${160 - r * .1} ${146 - r * .68}" fill="none" stroke="#fffc" stroke-width="${Math.max(3, r / 9)}" stroke-linecap="round"/>`; };
  dis(); dito(q, t => { if (t === 'giu') giu = true; if (t === 'su' && giu) { giu = false; if (r >= 90 && r <= 118) { n++; o.suona(500 + n * 120, .1); q.querySelector('#fatti').insertAdjacentHTML('beforeend', cer([34, 286, 34][n - 1], [40, 40, 270][n - 1], 24, COL[n - 1], 4)); if (n === 3) return o.fatto(); } r = 24; dis(); } });
  return ogni(30, () => { if (!giu || n > 2) return; r += 1.7; if (r > 126) { giu = false; r = 24; o.suona(110, .2, 'square'); T.buzz(80); } dis(); });
};
const COLORI = [['#ff5b4d', 'M-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], ['#5ec8f2', 'M-8-8H8V8H-8z'], ['#ffd23f', 'M0-10L10 8H-10z'], ['#7fdba0', 'M-3-10H3V-3H10V3H3V10H-3V3H-10V-3H-3z'], ['#b9a6ff', 'M0-11L3-3 11-3 5 2 7 10 0 5-7 10-5 2-11-3-3-3z']];
G.lucine = (tav, o) => {
  const a = T.shuffle([0, 1, 2, 3, 4]), b = T.shuffle([0, 1, 2, 3, 4]), ok = new Set(), y = i => 38 + i * 61; let da = -1, m = null;
  const filo = (x1, y1, x2, y2, c) => { const d = `M${x1} ${y1}C${x1 + 70} ${y1} ${x2 - 70} ${y2} ${x2} ${y2}`; return `<path d="${d}" fill="none" stroke="${K}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`; };
  tav.innerHTML = dice('Unisci ogni filo al suo colore') + svg(''); const n = tav.querySelector('svg');
  const dis = () => { n.innerHTML = [...ok].map(c => filo(48, y(a.indexOf(c)), 268, y(b.indexOf(c)), COLORI[c][0])).join('') + (da >= 0 && m ? filo(48, y(da), m[0], m[1], COLORI[a[da]][0]) : '') + [a, b].map((l, q) => l.map((c, i) => `<g transform="translate(${q ? 288 : 30} ${y(i)})">${ret(-26, -24, 52, 48, 12, COLORI[c][0])}<path d="${COLORI[c][1]}" fill="${K}"/>${ok.has(c) && q ? '<circle r="34" fill="#ffd23f" opacity=".4"/>' : ''}</g>`).join('')).join(''); };
  dis(); dito(n, (t, x, z) => { if (t === 'giu') { da = x < 90 ? a.findIndex((c, i) => !ok.has(c) && Math.abs(y(i) - z) < 31) : -1; m = null; } if (da < 0) return; m = [x, z]; if (t === 'su') { const i = x > 220 ? b.findIndex((_, k) => Math.abs(y(k) - z) < 31) : -1; if (i >= 0 && b[i] === a[da]) { ok.add(a[da]); o.suona(500 + ok.size * 60, .07); } else if (i >= 0) { o.suona(150, .15); T.buzz(50); } da = -1; } dis(); if (ok.size === 5) o.fatto(); });
};
const RIFIUTI = [
  s('M-22 14C-26-6-12-24 4-26L10-20C2-10 8 4 24 8L22 18C6 26-14 24-22 14z', '#ffd23f'), s('M-13-22H13V22H-13z', '#e8341f') + '<path d="M-13-8H13M-13 8H13" stroke="#fff" stroke-width="5"/>', s('M-20-10L-6-22 14-18 22-2 14 18-8 20-22 8z', '#fff8ef') + '<path d="M-8-12L4 0-6 10M8-10L12 6" fill="none" stroke="#b9a58f" stroke-width="4" stroke-linecap="round"/>',
  s('M-22-8a8 8 0 1 1 8-6L14 8a8 8 0 1 1 6 10 8 8 0 1 1-12-4L-16-2a8 8 0 0 1-6-6z', '#fff3e6'), s('M-7-26H7V-12Q14-6 14 4V24H-14V4Q-14-6-7-12z', '#7fdba0'), s('M-10-22Q0-14 10-22Q4 0 12 20Q0 12-12 20Q-4 0-10-22z', '#f7e3b0') + '<path d="M0-18l4-10" stroke="#24101a" stroke-width="4" stroke-linecap="round"/>', s('M-22-16H22V18H-22z', '#c98a3c') + '<path d="M-22-4H22M0-16V18" stroke="#24101a" stroke-width="4"/>'
];
G.spazzatura = (tav, o) => {
  tav.innerHTML = dice('Butta tutto nel bidone') + svg(s('M100 208H220L208 312H112z', '#6d7f8f', 6) + '<path d="M132 224l5 74M160 224v74M188 224l-5 74" stroke="#24101a" stroke-width="5" stroke-linecap="round"/>' + '<ellipse cx="160" cy="208" rx="62" ry="13" fill="#1a0a10" stroke="#24101a" stroke-width="6"/>'); const n = tav.querySelector('svg'), posti = T.shuffle([[42, 44], [110, 40], [180, 50], [250, 40], [70, 116], [150, 122], [246, 118]]);
  trascina(n, RIFIUTI.map((h, i) => ({ h: `<g transform="rotate(${caso(-30, 30)}) scale(1.15)">${h}</g>`, x: posti[i][0], y: posti[i][1], va: [160, 216], presa: 68, r: 44 })), o.fatto, { giusta: (c, q) => { q.innerHTML = ''; o.suona(260, .08, 'square'); } });
};
G.musica = (tav, o) => {
  const giusto = caso(12, 88); let v = giusto > 50 ? 4 : 96, t = 0, f = 0, giu = false; tav.innerHTML = dice('Gira finché la musica <b>è pulita</b>') + svg(`${s('M96 60L236 14', 'none', 7)}${ret(14, 56, 292, 250, 24, '#c98a3c', 6)}${ret(36, 78, 248, 96, 12, '#12070a')}<path id="onda" fill="none" stroke="#7fdba0" stroke-width="5" stroke-linejoin="round"/>${ret(36, 192, 248, 34, 8, '#fff3e6')}<path d="${Array.from({ length: 11 }, (_, i) => `M${50 + i * 22} 200v${i % 5 ? 9 : 17}`).join('')}" stroke="${K}" stroke-width="4"/><path id="ago" d="M0 188v42" stroke="#e8341f" stroke-width="7" stroke-linecap="round"/><g id="pomo" transform="translate(160 266)">${cer(0, 0, 30, '#ffd23f')}<path d="M0-24v16" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g>`); const n = tav.querySelector('svg');
  let x0 = 0; dito(n, (k, x) => { if (k === 'giu') { giu = true; x0 = x; } if (k === 'va') { v = Math.max(0, Math.min(100, v + (x - x0) * .32)); x0 = x; } if (k === 'su') giu = false; });
  return ogni(60, () => { f++; const d = Math.abs(v - giusto), sp = Math.min(1, d / 22); n.querySelector('#ago').setAttribute('transform', `translate(${50 + v * 2.2} 0)`); n.querySelector('#pomo').setAttribute('transform', `translate(160 266) rotate(${v * 6})`); n.querySelector('#onda').setAttribute('d', Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 6} ${126 + Math.sin(i * .62 + f * .4) * 30 * (1 - sp) + (Math.random() - .5) * 78 * sp}`).join('')); if (d < 3) { t += 60; if (f % 4 === 0) o.suona([523, 659, 784, 659][f / 4 % 4], .16); } else t = 0; if (t > 1300 && t < 9e3) { t = 1e4; o.fatto(); } });
};
G.tavola = (tav, o) => {
  const piatto = c => `<circle r="42" fill="${c}"/><circle r="25" fill="none" stroke="#0003" stroke-width="5"/>`, OGG = [
    { v: [160, 226], h: f => cer(0, 0, 42, f || '#eef4fb') + (f ? '' : '<circle r="25" fill="none" stroke="#b9cde4" stroke-width="5"/>') }, { v: [84, 226], h: f => s('M-14-46V-20Q-14-8-5-6V44H5V-6Q14-8 14-20V-46M-5-46V-24M5-46V-24', f || '#c3cfe8', 5) }, { v: [232, 226], h: f => s('M-6 44V-46Q14-34 10 2H4V44z', f || '#c3cfe8') },
    { v: [272, 172], h: f => s('M-22-26H22L16 28H-16z', f || '#a9dcf2') }, { v: [36, 238], h: f => s('M-20-28H20V28H-20z', f || '#ff8fc7') + (f ? '' : '<path d="M-20-10H20M0-28V28" stroke="#fff8" stroke-width="5"/>') }]; void piatto;
  const mesc = T.shuffle([36, 100, 164, 226, 286]);
  tav.innerHTML = dice('Ogni cosa al suo posto') + svg(ret(4, 126, 312, 188, 22, '#a9713f', 6) + '<path d="M20 164H300M20 212H300M20 262H300" stroke="#8a5a30" stroke-width="4"/>' + OGG.map(x => `<g transform="translate(${x.v[0]} ${x.v[1]})" opacity=".45">${x.h('#4a2a14')}</g>`).join('')); const n = tav.querySelector('svg');
  trascina(n, OGG.map((x, i) => ({ h: x.h(), x: mesc[i], y: 58, va: x.v, presa: 36, r: 42 })), o.fatto, { giusta: () => o.suona(620, .06) });
};
G.bibite = (tav, o) => {
  const b = [0, 1, 2].map(() => ({ riga: caso(.5, .82), v: 0 })), COL = ['#ff9f1c', '#e8341f', '#b9e83a']; let su = -1; tav.innerHTML = dice('Tieni premuto e riempi <b>fino alla riga</b>') + svg(''); const n = tav.querySelector('svg'), X = i => 58 + i * 102, alto = v => 292 - v * 196;
  const dis = () => { n.innerHTML = b.map((q, i) => { const x = X(i), y = alto(q.v), z = alto(q.riga), l = h => 26 + (292 - h) * .08; return `<g>${q.v > 0 ? `<path d="M${x - l(y)} ${y}H${x + l(y)}L${x + 26} 292H${x - 26}z" fill="${COL[i]}"/>` : ''}<path d="M${x - l(z) - 8} ${z}H${x + l(z) + 8}" stroke="${q.ok ? '#7fdba0' : '#ffd23f'}" stroke-width="7" stroke-dasharray="11 7"/>${s(`M${x - 43} 84L${x - 26} 294H${x + 26}L${x + 43} 84`, 'none', 6)}<path d="M${x - 30} 112l9 110" stroke="#fff8" stroke-width="6" stroke-linecap="round"/>${su === i ? `<path d="M${x} 22V${y}" stroke="${COL[i]}" stroke-width="12" stroke-linecap="round"/>` : ''}${s(su === i ? `M${x - 34} 2h36l12 18-14 6-12-8h-22z` : `M${x - 18} 2h36v28q-18 12-36 0z`, '#c3cfe8', 4)}</g>`; }).join(''); };
  dis(); dito(n, (t, x) => { if (t === 'giu') { const i = Math.max(0, Math.min(2, Math.floor(x / 107))); su = b[i].ok ? -1 : i; } if (t === 'su' && su >= 0) { const q = b[su]; su = -1; if (q.v > q.riga - .06) { q.ok = true; o.suona(660, .07); } dis(); if (b.every(z => z.ok)) o.fatto(); } });
  return ogni(40, () => { if (su < 0) return; const q = b[su]; q.v += .016; if (q.v > q.riga + .07) { q.v = 0; su = -1; o.suona(150, .2); T.buzz(60); } dis(); });
};
G.festone = (tav, o) => {
  const f = caso(0, 6), P = Array.from({ length: 41 }, (_, i) => [24 + i * 6.8, 150 + Math.sin(i * .26 + f) * 74 + Math.sin(i * .11 + f * 2) * 26]); let k = 0, su = false; tav.innerHTML = dice('Segui la corda <b>senza staccare</b> il dito') + svg(''); const n = tav.querySelector('svg'), d = l => l.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  const dis = () => { n.innerHTML = `<path d="${d(P)}" fill="none" stroke="#ffffff30" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="${d(P)}" fill="none" stroke="#fff3e6" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>${k ? `<path d="${d(P.slice(0, k + 1))}" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>` : ''}${P.map(([x, y], i) => i % 5 === 2 && i <= k ? s(`M${x - 13} ${y}H${x + 13}L${x} ${y + 34}z`, ['#ff5b4d', '#5ec8f2', '#7fdba0', '#ff8fc7'][Math.floor(i / 5) % 4], 4) : '').join('')}${cer(...P[k], 17, '#ffd23f')}${cer(...P[40], 17, k > 39 ? '#7fdba0' : '#3b1820')}`; };
  dis(); dito(n, (t, x, y) => { if (t === 'giu') { su = vicino(P[k], [x, y], 40); if (!su) return; } if (!su || k > 39) return; if (t === 'su') { su = false; k = 0; return dis(); } while (k < 40 && vicino(P[k + 1], [x, y], 34)) k++; if (!vicino(P[k], [x, y], 60)) { su = false; k = 0; o.suona(150, .2); T.buzz(60); } dis(); if (k > 39) { su = false; o.fatto(); } });
};
G.citofono = (tav, o) => {
  let cod = '', scritto = '', vede = true, t; const nuovo = () => { cod = Array.from({ length: 5 }, () => T.rnd(10)).join(''); scritto = ''; vede = true; clearTimeout(t); t = setTimeout(() => { vede = false; dis(); }, 3500); dis(); };
  const dis = () => { tav.innerHTML = dice(vede ? 'Impara il codice…' : 'Adesso scrivilo') + `<p class="gf-cod${vede ? '' : ' sotto'}">${vede ? cod : [0, 1, 2, 3, 4].map(i => scritto[i] || '·').join('')}</p><div class="gf-tasti">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-n="${k}"${vede ? ' disabled' : ''}>${k}</button>`).join('')}</div>`; };
  tav.onclick = e => { const n = e.target.closest('[data-n]'); if (!n || vede || scritto.length > 4) return; o.suona(700, .05); scritto = n.dataset.n === '⌫' ? scritto.slice(0, -1) : scritto + n.dataset.n; dis(); if (scritto.length < 5) return; if (scritto === cod) return o.fatto(); o.suona(150, .25); T.buzz(80); setTimeout(nuovo, 500); };
  nuovo(); return () => clearTimeout(t);
};
G.calzini = (tav, o) => {
  const M = [['#ff5b4d', '<path d="M-14-24H18M-14-10H18M-14 4H18" stroke="#fff" stroke-width="7"/>'], ['#5ec8f2', '<circle cx="-4" cy="-20" r="5" fill="#fff"/><circle cx="10" cy="-8" r="5" fill="#fff"/><circle cx="-4" cy="4" r="5" fill="#fff"/><circle cx="8" cy="16" r="5" fill="#fff"/>'], ['#ffd23f', '<path d="M-14-20L-6-10 2-20 10-10 18-20M-14-2L-6 8 2-2 10 8 18-2" fill="none" stroke="#e8341f" stroke-width="6"/>'], ['#7fdba0', ''], ['#b9a6ff', '<path d="M2-24l4 9 10 1-7 6 2 10-9-5-9 5 2-10-7-6 10-1z" fill="#ffd23f"/>'], ['#ff8fc7', '<path d="M-14-24H18V-8H-14z" fill="#7a2352"/>']];
  const l = T.shuffle([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), via = new Set(); let su = -1;
  const dis = () => { tav.innerHTML = dice('Tocca i due <b>uguali</b>') + `<div class="gf-calze">${l.map((k, i) => `<button data-i="${i}" class="${via.has(i) ? 'via' : i === su ? 'su' : ''}" aria-label="Calzino"${via.has(i) ? ' disabled' : ''}><svg viewBox="-40 -44 80 88">${s('M-16-38H20V8Q20 14 14 20L-2 34Q-14 42-26 32-36 20-24 12L-16 4z', M[k][0])}${M[k][1]}</svg></button>`).join('')}</div>`; };
  dis(); tav.onclick = e => { const n = e.target.closest('[data-i]'); if (!n) return; const i = +n.dataset.i; if (su < 0) su = i; else if (su === i) su = -1; else { if (l[su] === l[i]) { via.add(su); via.add(i); o.suona(500 + via.size * 30, .07); } else { o.suona(150, .15); T.buzz(50); } su = -1; } dis(); if (via.size === 12) o.fatto(); };
};
G.zanzare = (tav, o) => {
  let prese = 0; tav.innerHTML = dice('Colpiscile: ne mancano <b>10</b>') + svg('', 'gf-notte'); const n = tav.querySelector('svg'), m = [0, 1, 2].map(() => ({ x: caso(40, 280), y: caso(40, 280), a: caso(0, 7), s: 0 })); let f = 0;
  const dis = () => { n.innerHTML = '<circle cx="262" cy="52" r="30" fill="#ffe9a8"/>' + m.map(q => q.s ? `<g transform="translate(${q.x} ${q.y})"><path d="M0-24L7-8 24-10 11 2 18 18 0 9-18 18-11 2-24-10-7-8z" fill="#ff5b4d" stroke="${K}" stroke-width="4"/></g>` : `<g transform="translate(${q.x} ${q.y}) scale(${Math.cos(q.a) < 0 ? -1.35 : 1.35} 1.35)"><g transform="translate(0-4) scale(1 ${f % 2 ? 1 : .55})"><ellipse cx="-7" cy="-13" rx="7" ry="13" fill="#fffb" stroke="${K}" stroke-width="3" transform="rotate(-24)"/><ellipse cx="7" cy="-13" rx="7" ry="13" fill="#fffb" stroke="${K}" stroke-width="3" transform="rotate(24)"/></g>${s('M-20 2Q-6-8 10-3 14 5 6 8-8 10-20 2z', '#8a7f9c', 4)}${cer(14, 0, 7, '#8a7f9c', 4)}<path d="M20 2l11 5M-4 8l-5 12M4 8l2 12" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="-2" r="2" fill="#fff"/></g>`).join(''); };
  dito(n, (t, x, y) => { if (t !== 'giu' || prese > 9) return; const q = m.filter(z => !z.s).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!q || !vicino([q.x, q.y], [x, y], 40)) return; q.s = 7; prese++; o.suona(300, .06, 'square'); tav.querySelector('b').textContent = 10 - prese; if (prese === 10) { dis(); o.fatto(); } });
  return ogni(45, () => { f++; m.forEach(q => { if (q.s) { if (!--q.s) { q.x = Math.random() < .5 ? 0 : 320; q.y = caso(40, 280); } return; } q.a += caso(-.5, .5); q.x += Math.cos(q.a) * 4.4; q.y += Math.sin(q.a) * 4.4; if (q.x < 24 || q.x > 296) { q.a = Math.PI - q.a; q.x = Math.max(24, Math.min(296, q.x)); } if (q.y < 24 || q.y > 296) { q.a = -q.a; q.y = Math.max(24, Math.min(296, q.y)); } }); dis(); });
};
const TORTA = c => s('M-50-8V26Q0 44 50 26V-8z', c, 5) + `<ellipse cy="-8" rx="50" ry="17" fill="${c === '#f7e3b0' ? '#fbf0cf' : '#ff8fc7'}" stroke="${K}" stroke-width="5"/>` + (c === '#f7e3b0' ? '' : cer(0, -20, 10, '#e8341f', 4));
G.torta = (tav, o) => {
  const due = o.passo === 2, forno = ret(84, 8, 228, 200, 18, '#c3cfe8', 6) + `<path d="M100 34H296" stroke="${K}" stroke-width="4"/>` + [124, 160, 196, 232, 268].map(x => cer(x, 22, 6, '#6d7f8f', 3)).join('') + ret(104, 52, 188, 138, 12, '#3a1208') + `<path d="M112 156H284" stroke="#9ba1b3" stroke-width="6"/>${[140, 172, 204, 236, 262].map(x => `<path d="M${x} 184q-10-10 0-20 10 10 0 20z" fill="#ff9f1c"/>`).join('')}`;
  tav.innerHTML = dice(due ? 'Tirala fuori e mettila <b>sul piatto</b>' : 'Metti la torta <b>in forno</b>') + svg(forno + `<ellipse cx="90" cy="284" rx="74" ry="22" fill="#eef4fb" stroke="${K}" stroke-width="5"/>`);
  trascina(tav.querySelector('svg'), [due ? { h: TORTA('#c98a3c'), x: 198, y: 118, va: [90, 258], presa: 56, r: 66 } : { h: TORTA('#f7e3b0'), x: 90, y: 256, va: [198, 118], presa: 62, r: 66 }], () => { o.suona(600, .1); o.fatto(); });
};
G.regalo = (tav, o) => {
  const pacco = (n1, n2) => s('M-62-50H62V62H-62z', '#5ec8f2', 6) + (n1 ? `<path d="M-60 6H60" stroke="#e8341f" stroke-width="20"/>` : '') + (n2 ? `<path d="M0-48V60" stroke="#e8341f" stroke-width="20"/>${s('M0-52C-34-92-62-60-4-50 62-62 34-92 0-52z', '#e8341f', 5)}` : '');
  if (o.passo === 2) { tav.innerHTML = dice('Posalo <b>con gli altri</b>') + svg('<ellipse cx="226" cy="272" rx="88" ry="22" fill="#0004"/>' + `<g transform="translate(262 236) scale(.62)">${s('M-62-50H62V62H-62z', '#ffd23f', 7)}<path d="M0-48V60" stroke="#a044f0" stroke-width="22"/></g><g transform="translate(182 250) scale(.5)">${s('M-62-50H62V62H-62z', '#7fdba0', 8)}<path d="M-60 6H60" stroke="#ff5b4d" stroke-width="22"/></g>`); return trascina(tav.querySelector('svg'), [{ h: `<g transform="scale(.8)">${pacco(1, 1)}</g>`, x: 80, y: 92, va: [222, 176], presa: 60, r: 66 }], () => { o.suona(600, .1); o.fatto(); }); }
  let n1 = 0, n2 = 0, da = null; tav.innerHTML = dice('') + svg(''); const n = tav.querySelector('svg'), t = tav.querySelector('.gf-dice');
  const dis = () => { t.innerHTML = n1 ? 'Ora il nastro <b>da sopra a sotto</b>' : 'Passa il nastro <b>da un lato all\'altro</b>'; n.innerHTML = `<g transform="translate(160 176) scale(1.7)">${pacco(n1, n2)}${n1 && n2 ? '' : `<path d="${n1 ? 'M0-48V60' : 'M-60 6H60'}" stroke="#fff" stroke-width="7" stroke-dasharray="4 11" stroke-linecap="round"/>`}</g>`; };
  dis(); dito(n, (k, x, y) => { if (k === 'giu') da = [x, y]; if (k !== 'su' && da) { if (!n1 && Math.abs(x - da[0]) > 175 && Math.abs(y - 186) < 62) { n1 = 1; da = null; o.suona(520, .08); dis(); } else if (n1 && !n2 && Math.abs(y - da[1]) > 150 && Math.abs(x - 160) < 62) { n2 = 1; da = null; o.suona(660, .08); dis(); o.fatto(); } } });
};
G.foto = (tav, o) => {
  const PEL = ['#f6c9a0', '#8a5a3c', '#f2d3b3', '#c58a5e'], CAP = ['#5a2e1a', '#1d1420', '#e0a030', '#b5452a'], ap = [1, 0, 1, 1]; let fatte = 0, t = 0, tutti = 0; tav.innerHTML = dice('Scatta quando sono <b>tutti pronti</b>') + svg('') + '<button class="btn gf-scatto">Scatta</button>'; const n = tav.querySelector('svg'); n.setAttribute('viewBox', '0 0 320 236'); n.classList.add('basso');
  const viso = (i, x, y) => `<g transform="translate(${x} ${y})">${s('M-46 54Q-44 30 0 30 44 30 46 54z', ['#ff5b4d', '#5ec8f2', '#7fdba0', '#b9a6ff'][i], 5)}${s('M-38-6Q-42-46 0-48 42-46 38-6 40 10 34 14H-34Q-40 10-38-6z', CAP[i], 5)}${cer(0, 0, 32, PEL[i])}<path d="M-31-8Q-20-32 0-30 22-32 31-8 12-20 0-20-14-20-31-8z" fill="${CAP[i]}"/>${ap[i] ? `<circle cx="-12" cy="-2" r="4.5" fill="${K}"/><circle cx="12" cy="-2" r="4.5" fill="${K}"/><path d="M-13 9Q0 24 13 9z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` : `<path d="M-18-1q6 6 12 0M6-1q6 6 12 0M-8 14h16" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`}</g>`;
  const dis = () => { n.innerHTML = ret(6, 6, 308, 224, 16, '#a9dcf2', 6) + viso(0, 88, 66) + viso(1, 232, 66) + viso(2, 88, 172) + viso(3, 232, 172); }; dis();
  tav.querySelector('.gf-scatto').onclick = () => { if (fatte > 1) return; if (ap.every(Boolean)) { fatte++; o.suona(900, .06, 'square'); n.classList.remove('flash'); void n.getBoundingClientRect(); n.classList.add('flash'); tutti = 0; ap[T.rnd(4)] = 0; if (fatte === 2) return o.fatto(); tav.querySelector('.gf-dice').innerHTML = 'Bella! <b>Ancora una</b>'; } else { o.suona(150, .15); T.buzz(50); tav.querySelector('.gf-dice').innerHTML = 'Qualcuno aveva <b>gli occhi chiusi</b>'; } dis(); };
  return ogni(100, () => { if (fatte > 1) return; t++; if (tutti > 0) { if (!--tutti) { ap[T.rnd(4)] = 0; dis(); } return; } if (t % 7) return; if (t > 21 && Math.random() < .4) { ap.fill(1); tutti = 13; t = 0; } else { const i = T.rnd(4); ap[i] = ap[i] ? 0 : 1; if (ap.every(Boolean)) ap[(i + 1) % 4] = 0; } dis(); });
};
G.trombetta = (tav, o) => {
  let p = 0, giu = false; tav.innerHTML = dice('Tieni premuto e <b>soffia</b>') + svg(`<g id="tr">${s('M40 150H190L286 84V236L190 170H40z', '#ffd23f', 6)}${s('M96 170V206Q96 222 112 222H150Q166 222 166 206V170', 'none', 12)}<path d="M96 170V206Q96 222 112 222H150Q166 222 166 206V170" fill="none" stroke="#e0a030" stroke-width="5"/>${ret(22, 140, 22, 40, 8, '#c98a3c')}<ellipse cx="286" cy="160" rx="14" ry="76" fill="#c98a3c" stroke="${K}" stroke-width="6"/></g>${ret(30, 268, 260, 34, 17, '#12070a')}<rect id="fi" x="35" y="273" width="0" height="24" rx="12" fill="#7fdba0"/>`); const n = tav.querySelector('svg');
  dito(n, t => { giu = t !== 'su'; }); return ogni(50, () => { if (p > 1) return; p = Math.max(0, p + (giu ? .02 : -.03)); n.querySelector('#fi').setAttribute('width', 250 * Math.min(1, p)); n.querySelector('#tr').setAttribute('transform', giu ? `rotate(${caso(-2, 2)} 160 160)` : ''); if (p > 1) o.fatto(); });
};

// ---- aggiustare i guasti
G.contatore = (tav, o) => {
  const l = Array.from({ length: 8 }, () => 0); T.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2).forEach(i => { l[i] = 1; }); const dis = () => { tav.innerHTML = dice('Tira su <b>tutte</b> le levette') + `<div class="gf-leve">${l.map((v, i) => `<button data-i="${i}" class="${v ? 'su' : ''}" aria-label="Levetta ${i + 1}: ${v ? 'su' : 'giù'}"><i></i></button>`).join('')}</div>`; };
  dis(); tav.onclick = e => { const n = e.target.closest('[data-i]'); if (!n || l.every(Boolean)) return; const i = +n.dataset.i; l[i] = l[i] ? 0 : 1; o.suona(l[i] ? 500 : 300, .05, 'square'); dis(); if (l.every(Boolean)) o.fatto(); };
};
G.gas = (tav, o) => {
  let giri = 0, u = null; const TOT = 9.4; tav.innerHTML = dice('Gira la manopola <b>in tondo</b>, verso destra') + svg(''); const n = tav.querySelector('svg');
  const dis = () => { const p = 1 - giri / TOT; n.innerHTML = `${ret(20, 74, 280, 244, 22, '#c3cfe8', 6)}<g transform="translate(160 76)">${[-70, 0, 70].map(x => p > .04 ? `<g transform="translate(${x} 0) scale(${.4 + p * .8})">${s('M0 0C-26-10-18-34-4-52 0-36 24-30 18-8 14 0 6 2 0 0z', '#ff9f1c', 4)}<path d="M0-3C-10-8-6-20 0-27 6-18 10-10 0-3z" fill="#ffd23f"/></g>` : '').join('')}</g>${cer(160, 204, 86, '#6d7f8f', 6)}<g transform="translate(160 204) rotate(${giri * 57.3})">${ret(-17, -74, 34, 148, 15, '#ffd23f')}<path d="M0-62v24" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g>`; };
  dis(); dito(n, (t, x, y) => { const a = Math.atan2(y - 204, x - 160); if (t === 'giu') u = a; if (t !== 'va' || u === null || giri >= TOT) return; let d = a - u; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; u = a; giri = Math.max(0, giri + d); dis(); if (giri >= TOT) o.fatto(); });
};
G.finestra = (tav, o) => {
  let y = 0, t = 0, giu = false, y0 = 0; tav.innerHTML = dice('Alza il vetro e <b>tienilo su</b>') + svg(''); const n = tav.querySelector('svg');
  const dis = () => { n.innerHTML = `${ret(40, 8, 240, 300, 10, '#fff3e6', 7)}${ret(62, 30, 196, 256, 4, '#5ec8f2')}<path d="M84 74q14-16 30-4 16-14 28 6h-60z" fill="#fff"/>${ret(62, 30, 196, 124, 4, '#a9dcf266')}<g transform="translate(0 ${-y})">${ret(62, 158, 196, 128, 4, '#d9f1fbcc', 7)}<path d="M92 246L142 190M100 262L186 178" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${ret(130, 262, 60, 18, 8, '#ffd23f')}</g>${t < 2000 ? `<g opacity="${1 - t / 2000}">${[90, 160, 230].map((x, i) => `<path d="M${x} 312q-26-22 0-44 22-20 0-42" fill="none" stroke="#9ba1b3" stroke-width="13" stroke-linecap="round" transform="translate(${i * 3} ${-i * 14})"/>`).join('')}</g>` : ''}`; };
  dis(); dito(n, (k, x, z) => { if (k === 'giu') { giu = true; y0 = z + y; } if (k === 'va') y = Math.max(0, Math.min(126, y0 - z)); if (k === 'su') giu = false; dis(); });
  return ogni(50, () => { if (t > 2000) return; if (!giu && y) y = Math.max(0, y - 14); if (y > 112) { t += 50; if (t > 2000) { dis(); return o.fatto(); } } dis(); });
};
G.volume = (tav, o) => {
  const v = [1, 1, 1].map(() => caso(.7, 1)); let su = -1; tav.innerHTML = dice('Tira giù <b>tutti e tre</b>') + svg(''); const n = tav.querySelector('svg'), Y = q => 276 - q * 226;
  const dis = () => { n.innerHTML = ret(8, 8, 304, 304, 24, '#3b3350', 6) + v.map((q, i) => { const x = 66 + i * 94; return `${ret(x - 8, 36, 16, 252, 8, '#12070a', 4)}${Array.from({ length: 9 }, (_, k) => `<path d="M${x + 24} ${50 + k * 28}h14" stroke="${Y(q) < 56 + k * 28 ? ['#7fdba0', '#ffd23f', '#ff5b4d'][k < 2 ? 2 : k < 5 ? 1 : 0] : '#24101a'}" stroke-width="9" stroke-linecap="round"/>`).join('')}${ret(x - 30, Y(q) - 17, 60, 34, 9, q < .06 ? '#7fdba0' : '#ffd23f')}<path d="M${x - 18} ${Y(q)}h36" stroke="${K}" stroke-width="5"/>`; }).join(''); };
  dis(); dito(n, (t, x, y) => { if (t === 'giu') su = Math.max(0, Math.min(2, Math.floor((x - 20) / 94))); if (su < 0) return; v[su] = Math.max(0, Math.min(1, (276 - y) / 226)); if (v[su] < .06) v[su] = 0; dis(); if (t === 'su') { o.suona(300 + 300 * v[su], .06); su = -1; if (v.every(q => q < .06)) o.fatto(); } });
};
T.guasta.GIOCHI = G;
}
