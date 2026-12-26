{
// Il QR per entrare in una stanza (2026-12-20): chi apre lo mostra, gli altri lo
// inquadrano con la fotocamera. Fatto qui per non tirarsi dietro una libreria, solo
// quello che serve: versione 3 (29x29), correzione M, maschera 3 (per i nostri indirizzi è quasi sempre la più facile da leggere).
// shortcut: al massimo 42 lettere semplici (niente accenti); per un testo più lungo serve una versione più grande.
const N = 29, DATI = 44, CORR = 26, FORMATO = '101101101001011';   // i 15 bit che dicono «M, maschera 3»

// la correzione degli errori (Reed-Solomon): il QR si legge anche storto o un po' coperto
const EXP = [1];
for (let i = 1; i < 255; i++) EXP[i] = EXP[i - 1] << 1 ^ (EXP[i - 1] > 127 ? 0x11d : 0);
const per = (a, b) => a && b ? EXP[(EXP.indexOf(a) + EXP.indexOf(b)) % 255] : 0;
let gen = [1];
for (let i = 0; i < CORR; i++) gen = [...gen, 0].map((x, k) => x ^ (k ? per(gen[k - 1], EXP[i]) : 0));
const correzione = d => {
  const r = [...d, ...Array(CORR).fill(0)];
  for (let i = 0; i < DATI; i++) { const f = r[i]; gen.forEach((x, k) => { r[i + k] ^= per(x, f); }); }
  return r.slice(DATI);
};
const bit = x => x.toString(2).padStart(8, '0');

// la griglia: m[riga][colonna] = 1 nero, 0 bianco
T.qrGriglia = testo => {
  if (testo.length > DATI - 2) throw new Error('QR: testo troppo lungo');
  const d = `0100${bit(testo.length)}${[...testo].map(c => bit(c.charCodeAt(0))).join('')}0000`.match(/.{8}/g).map(x => parseInt(x, 2));
  for (let i = 0; d.length < DATI; i++) d.push(i % 2 ? 17 : 236);
  const m = Array.from({ length: N }, () => Array(N).fill(null));   // null: posto libero per i dati
  const quadro = (cx, cy, r, bianchi) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (m[cy + y] && m[cy + y][cx + x] !== undefined) m[cy + y][cx + x] = +!bianchi.includes(Math.max(Math.abs(x), Math.abs(y)));
  };
  quadro(3, 3, 4, [2, 4]); quadro(N - 4, 3, 4, [2, 4]); quadro(3, N - 4, 4, [2, 4]); quadro(22, 22, 2, [1]);
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = +(i % 2 === 0);
  for (let i = 0; i < 15; i++) {
    const b = +FORMATO[14 - i];
    m[i < 6 ? i : i < 8 ? i + 1 : 8][i < 8 ? 8 : i === 8 ? 7 : 14 - i] = b;
    m[i < 8 ? 8 : N - 15 + i][i < 8 ? N - 1 - i : 8] = b;
  }
  m[N - 8][8] = 1;
  // i dati: due colonne alla volta da destra, su e giù; la maschera 3 rovescia una casella ogni tre
  const tutti = [...d, ...correzione(d)].map(bit).join('');
  let i = 0; const posti = T.qrGriglia.posti = [];   // dove va ogni bit dei dati
  for (let dx = N - 1; dx > 0; dx -= 2) {
    if (dx === 6) dx = 5;
    for (let v = 0; v < N; v++) for (const x of [dx, dx - 1]) {
      const y = (dx + 1) & 2 ? v : N - 1 - v;
      if (m[y][x] === null) { posti.push([x, y]); m[y][x] = (tutti[i++] | 0) ^ +((x + y) % 3 === 0); }
    }
  }
  return m;
};

T.qr = testo => `<svg viewBox="-3 -3 ${N + 6} ${N + 6}" shape-rendering="crispEdges" aria-hidden="true"><path d="${T.qrGriglia(testo).flatMap((r, y) => r.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`;

// ---- leggerlo con la fotocamera (0.76.0)
// shortcut: legge solo i QR delle nostre stanze (sempre la stessa griglia, cambiano le 4 lettere); per leggerne altri serve un lettore vero.
// Si cercano i tre quadroni, si prova dove cade il quarto angolo finché le caselle che si sanno già tornano, poi si leggono le lettere e si ricontrolla tutto.
let noto = null;   // [x, y, valore] delle caselle uguali in tutte le stanze, ricavate provando codici diversi
const caselle = () => {
  if (noto) return noto;
  const l = Array.from({ length: 30 }, (_, i) => T.qrGriglia(`${T.sito}#${[7, 11, 5, 3].map(k => String.fromCharCode(65 + (i * k + k) % 26)).join('')}`));
  return noto = l[0].flatMap((r, y) => r.flatMap((v, x) => l.every(m => m[y][x] === v) ? [[x + .5, y + .5, v]] : []));
};
// bianco e nero: scuro è chi sta sotto la media della sua zona (così vanno bene anche riflessi e ombre)
const scuri = (px, w, h) => {
  const g = new Float32Array(w * h), s = new Float64Array((w + 1) * (h + 1)), b = new Uint8Array(w * h), r = w / 11 | 0;
  for (let y = 0; y < h; y++) for (let x = 0, riga = 0; x < w; x++) { const i = y * w + x; riga += g[i] = px[i * 4] * .3 + px[i * 4 + 1] * .6 + px[i * 4 + 2] * .1; s[(y + 1) * (w + 1) + x + 1] = s[y * (w + 1) + x + 1] + riga; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = Math.max(0, x - r), c = Math.min(w, x + r + 1), d = Math.max(0, y - r), e = Math.min(h, y + r + 1);
    b[y * w + x] = +(g[y * w + x] < (s[e * (w + 1) + c] - s[d * (w + 1) + c] - s[e * (w + 1) + a] + s[d * (w + 1) + a]) / (c - a) / (e - d) * .9);
  }
  return b;
};
// i quadroni degli angoli: nero, bianco, tre neri, bianco, nero, per lungo e per largo
const quadroni = (b, w, h) => {
  const trovati = [], giusto = (l, m = (l[0] + l[1] + l[2] + l[3] + l[4]) / 7) => l.every((n, i) => Math.abs(n - (i === 2 ? 3 * m : m)) < (i === 2 ? 1.6 : .75) * m) && m;
  // da (x, y) nero, quanto è lunga ognuna delle cinque strisce nella direzione data; torna [modulo, centro]
  const lungo = (x, y, dx, dy) => {
    const l = [0, 0, 0, 0, 0], va = (v, passo, da) => { let i = da, q = 2, n = 0; for (;; i += passo) { const X = x + dx * i, Y = y + dy * i; if (X < 0 || Y < 0 || X >= w || Y >= h) break; if (b[Y * w + X] !== +(q % 2 === 0)) { q += v; if (q < 0 || q > 4) break; } l[q]++; if (++n > w / 2) break; } };
    let fine = 0; while (x + dx * fine < w && y + dy * fine < h && b[(y + dy * fine) * w + x + dx * fine]) fine++;
    va(-1, -1, 0); va(1, 1, 1); const m = giusto(l); return m && [m, fine - l[2] / 2];
  };
  for (let y = 0; y < h; y += 2) for (let x = 0, l = [0, 0, 0, 0, 0], v = 0; x <= w; x++) {
    const n = x < w ? b[y * w + x] : 1 - v; if (n === v) { l[4]++; continue; }
    if (v && giusto(l)) {
      const X = Math.round(x - l[4] - l[3] - l[2] / 2), a = X >= 0 && b[y * w + X] && lungo(X, y, 0, 1), Y = a && Math.round(y + a[1]), c = a && Y >= 0 && Y < h && b[Y * w + X] && lungo(X, Y, 1, 0);
      if (c && c[0] < a[0] * 1.8 && a[0] < c[0] * 1.8) {
        const p = { x: X + c[1], y: Y, m: (a[0] + c[0]) / 2, n: 1 }, q = trovati.find(q => Math.hypot(q.x - p.x, q.y - p.y) < q.m * 3);
        if (q) { q.n++; for (const k of ['x', 'y', 'm']) q[k] += (p[k] - q[k]) / q.n; } else trovati.push(p);
      }
    }
    l = [...l.slice(1), 1]; v = n;
  }
  return trovati.sort((a, b) => b.n - a.n).slice(0, 7);
};
// dalle caselle ai punti della foto: a, b, c i tre quadroni, d dove cadrebbe il quarto
const prospettiva = (a, b, c, d) => {
  const X = a.x - b.x + d.x - c.x, Y = a.y - b.y + d.y - c.y, p = b.x - d.x, q = c.x - d.x, r = b.y - d.y, s = c.y - d.y, k = p * s - q * r, g = (X * s - q * Y) / k, h = (p * Y - X * r) / k, L = N - 7;
  return (x, y) => { const u = (x - 3.5) / L, v = (y - 3.5) / L, z = g * u + h * v + 1; return [((b.x - a.x + g * b.x) * u + (c.x - a.x + h * c.x) * v + a.x) / z, ((b.y - a.y + g * b.y) * u + (c.y - a.y + h * c.y) * v + a.y) / z]; };
};
T.leggiQr = (px, w, h) => {
  const B = scuri(px, w, h), l = quadroni(B, w, h), so = caselle(), L = N - 7, prove = [];
  l.forEach((a, i) => l.forEach((b, j) => l.forEach((c, k) => {
    if (i === j || j === k || i === k) return;
    const u = [b.x - a.x, b.y - a.y], v = [c.x - a.x, c.y - a.y], du = Math.hypot(...u), dv = Math.hypot(...v), seno = (u[0] * v[1] - u[1] * v[0]) / du / dv, m = (a.m + b.m + c.m) / 3;
    if (seno > .7 && Math.max(du, dv) < Math.min(du, dv) * 1.7 && Math.max(a.m, b.m, c.m) < Math.min(a.m, b.m, c.m) * 1.9) prove.push([Math.abs(du / dv - 1) + 1 - seno + Math.abs((du + dv) / 2 / m / L - 1), a, b, c, m]);
  })));
  for (const [, a, b, c, m] of prove.sort((x, y) => x[0] - y[0]).slice(0, 5)) {
    const nero = (P, x, y) => { const [X, Y] = P(x, y), i = (Y | 0) * w + (X | 0); return X >= 0 && Y >= 0 && X < w && Y < h ? B[i] : 2; };
    let d = { x: b.x + c.x - a.x, y: b.y + c.y - a.y }, P = null, meglio = 0;
    const tenta = (x, y) => { const f = prospettiva(a, b, c, { x, y }); let n = 0; for (const [X, Y, v] of so) n += nero(f, X, Y) === v; if (n > meglio) { meglio = n; P = f; d = { x, y }; } };
    const { x: x0, y: y0 } = d; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) tenta(x0 + i * 1.4 * m, y0 + j * 1.4 * m);
    for (const p of [.7, .35, .18]) for (let g = 0; g < 2; g++) { const { x, y } = d; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) tenta(x + i * p * m, y + j * p * m); }
    if (meglio < so.length * .86) continue;
    const da = 12 + (T.sito.length + 1) * 8, s = [0, 1, 2, 3].map(q => String.fromCharCode(parseInt(Array.from({ length: 8 }, (_, i) => { const [x, y] = T.qrGriglia.posti[da + q * 8 + i]; return nero(P, x + .5, y + .5) ^ +((x + y) % 3 === 0); }).join(''), 2))).join('');
    if (/^[A-Z]{4}$/.test(s) && T.qrGriglia(`${T.sito}#${s}`).flat().filter((v, i) => nero(P, i % N + .5, (i / N | 0) + .5) === v).length > N * N * .88) return s;
  }
  return null;
};

// il foglio con la fotocamera: fn(codice) appena vede il QR di una stanza. Le immagini non escono dal telefono
T.conFotocamera = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
T.inquadra = fn => T.sheet('<h3>Inquadra il QR</h3><div class="mira"><video playsinline muted autoplay></video></div><p class="nota" id="mira-t">È sul telefono di chi ha aperto la stanza</p><button class="btn" data-close>Annulla</button>', 'Inquadra il QR', async el => {
  const v = el.querySelector('video'), qui = () => v.isConnected && !document.getElementById('sheet').hidden; let flusso;
  try { flusso = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }); }
  catch (e) { if (qui()) el.querySelector('#mira-t').innerHTML = e.name === 'NotAllowedError' ? 'La fotocamera è <b>bloccata</b>: dai il permesso a Tavolata, o scrivi le 4 lettere' : 'La fotocamera non parte: scrivi le 4 lettere'; return; }
  const spegni = () => flusso.getTracks().forEach(t => t.stop()); if (!qui()) return spegni();
  v.srcObject = flusso; v.play().catch(() => {});
  const L = 600, c = Object.assign(document.createElement('canvas'), { width: L, height: L }), x = c.getContext('2d', { willReadFrequently: true });
  const guarda = () => {
    if (!qui()) return spegni();
    let s = null; const lato = Math.min(v.videoWidth, v.videoHeight);
    if (lato) { x.drawImage(v, (v.videoWidth - lato) / 2, (v.videoHeight - lato) / 2, lato, lato, 0, 0, L, L); s = T.leggiQr(x.getImageData(0, 0, L, L).data, L, L); }
    if (!s) return setTimeout(guarda, 60);
    spegni(); T.buzz(60); T.tone(880, .12); T.closeSheet(); fn(s);
  };
  guarda();
});
}
