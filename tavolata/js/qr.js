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
  let i = 0;
  for (let dx = N - 1; dx > 0; dx -= 2) {
    if (dx === 6) dx = 5;
    for (let v = 0; v < N; v++) for (const x of [dx, dx - 1]) {
      const y = (dx + 1) & 2 ? v : N - 1 - v;
      if (m[y][x] === null) m[y][x] = (tutti[i++] | 0) ^ +((x + y) % 3 === 0);
    }
  }
  return m;
};

T.qr = testo => `<svg viewBox="-3 -3 ${N + 6} ${N + 6}" shape-rendering="crispEdges" aria-hidden="true"><path d="${T.qrGriglia(testo).flatMap((r, y) => r.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`;
}
