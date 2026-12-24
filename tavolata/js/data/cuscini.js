{
// Battaglia di cuscini: ruoli, carte e ragazzi. Meccanica e totali come nella scatola vera (32 cuscini, 43 azioni, 15 davanti);
// quante copie di ognuna: docs/espansioni.md, punto 3. Ambientazione (una notte in gita), nomi, testi e disegni nostri. Una carta è tipo (due lettere) + segno (l k n s) + un numero.
const RUOLI = {
  c: ['Capocamera', '👑', 'Vinci se la <b>tua camera</b> ha più biscotti. Sanno tutti chi sei'],
  a: ['Compagno di camera', '🤝', 'Sei col <b>Capocamera</b>: vincete insieme, ma non dirlo'],
  i: ['Intruso', '🥷', 'Vieni dall\'altra camera. Vinci <b>con gli altri Intrusi</b>'],
  s: ['Sonnambulo', '🧟', 'Non stai con nessuna camera, ma i tuoi biscotti <b>valgono di più</b>']
};
// da 3 a 8 come nella scatola; fino a 16 fatti da noi, così che le tre squadre partano pari
const QUANTI = { 3: 'cii', 4: 'caii', 5: 'caiis', 6: 'caiiis', 7: 'caaiiis', 8: 'caaiiiss', 9: 'caaaiiiss', 10: 'caaaiiiiss', 11: 'caaaaiiiiss', 12: 'caaaaiiiiiss', 13: 'caaaaiiiiisss', 14: 'caaaaaiiiiiiss', 15: 'caaaaaiiiiiisss', 16: 'caaaaaaiiiiiisss' };
// per quanto contano i biscotti dei Sonnambuli; in quanti l'Intruso con più stelle conta doppio
const SONNO = { 5: [2], 6: [3], 7: [3], 8: [1, 2], 9: [2, 2], 10: [2, 2], 11: [2, 3], 12: [2, 3], 13: [1, 2, 2], 14: [3, 3], 15: [2, 2, 2], 16: [2, 2, 3] }, STELLA = [4, 9, 11, 16];
const SEGNI = { l: ['🌙', 'luna'], k: ['⭐', 'stella'], n: ['☁️', 'nuvola'], s: ['💤', 'sonno'] };

const cuscino = (w, h, c, r = 0, sopra = '') => { const a = 50 - w / 2, b = 50 + w / 2, s = 50 - h / 2, g = 50 + h / 2, k = h * .13; return `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${r} 50 50)"><path d="M${a} ${s}Q50 ${s + k} ${b} ${s}Q${b - k} 50 ${b} ${g}Q50 ${g - k} ${a} ${g}Q${a + k} 50 ${a} ${s}Z" fill="${c}" stroke="#2a0f12" stroke-width="6" stroke-linejoin="round"/>${sopra}</g></svg>`; };
const righe = (x0, x1, y0, y1, n, c) => Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * i / (n - 1); return `<path d="M${x} ${y0}V${y1}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`; }).join('');
// tipo: w un cuscino (a che distanza arriva, quante energie toglie), a si gioca e si butta, r solo per rispondere,
// p resta davanti a te, x si mette davanti a chi vuoi. \u00AD: dove il nome va a capo
const CARTE = {
  cu: ['Cusci\u00ADnetto', cuscino(52, 46, '#ffd23f', -12, '<circle cx="50" cy="50" r="7" fill="#ff6b57"/>'), 'w', '', 1, 1],
  pe: ['Peluche', '🧸', 'w', '', 2, 1],
  tr: ['Traver\u00ADsino', cuscino(88, 32, '#9be15d', -14, righe(26, 74, 42, 58, 4, '#5a9e2f')), 'w', '', 1, 2],
  mo: ['Cuscino morbido', cuscino(76, 58, '#ff9ecb', 8, '<path d="M38 44q12 14 24 0" stroke="#c9437f" stroke-width="5" fill="none" stroke-linecap="round"/>'), 'w', '', 2, 2],
  pa: ['Pantofola', '🥿', 'w', '', 3, 1],
  me: ['Cuscino memory', cuscino(80, 44, '#dfe6ee', 0, '<path d="M30 52q10-12 20 0t20 0" stroke="#8fa2b5" stroke-width="6" fill="none" stroke-linecap="round"/>'), 'w', '', 1, 3],
  pi: ['Cuscino di piume', cuscino(80, 62, '#fff', -8, '<path d="M36 60q14-26 30-22q-4 18-30 22" fill="#bfe3ff" stroke="#2a0f12" stroke-width="4" stroke-linejoin="round"/>'), 'w', '', 2, 3],
  mt: ['Materas\u00ADsino', cuscino(88, 60, '#5aa9ff', 0, righe(24, 76, 34, 66, 5, '#2c6fc0')), 'w', '', 3, 2],
  gi: ['Cuscino gigante', cuscino(94, 86, '#ff7a59', 6, '<path d="M50 28l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd23f" stroke="#2a0f12" stroke-width="4" stroke-linejoin="round"/>'), 'w', '', 3, 3],
  lu: ['Cuscino lungo', cuscino(96, 30, '#b79cff', -38), 'w', '', 4, 1],
  se: ['Serpen\u00ADtone', '🐍', 'w', '', 4, 2],
  ci: ['Ciabatta volante', '🩴', 'w', '', 5, 1],
  ca: ['Cuscino al volo', cuscino(60, 48, '#ffd23f', -20, '<path d="M8 34h-14M10 50h-20M8 66h-14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'), 'w', '', 5, 2],
  // si gioca e si butta
  ri: ['Riparo', '🛌', 'r', 'Ti tirano un cuscino? Con questo <b>lo pari</b>. Si gioca quando serve'],
  ur: ['Tutti addosso!', '📣', 'a', 'Tutti gli altri giocano un <b>Riparo</b>, o perdono un\'energia'],
  so: ['Solletico', '🤣', 'a', 'Tutti gli altri buttano un <b>cuscino</b>, o perdono un\'energia'],
  la: ['Latte e biscotti', '🥛', 'a', 'Riprendi <b>tutte le energie</b>. Poi un altro, a tua scelta, pesca una carta'],
  bi: ['Biscotto nascosto', '🍪', 'a', 'Pesca <b>due carte</b>. Se invece lo tieni in mano, alla fine vale <b>un biscotto</b>'],
  gl: ['Guarda là!', '👉', 'a', '<b>Rubi una carta</b> a caso dalla mano di chi vuoi'],
  di: ['Disordine', '🌪️', 'a', 'Fai <b>buttare una carta</b> a chi vuoi: dalla mano a caso, o una che ha davanti'],
  sp: ['Spuntino di mezza\u00ADnotte', '🍕', 'a', 'Peschi <b>tre carte</b>, tutti gli altri una'],
  // restano davanti
  pu: ['Piumone', '🛏️', 'p', 'Per gli altri sei <b>più lontano di 1</b>'],
  br: ['Braccio allenato', '💪', 'p', 'I tuoi cuscini tolgono <b>un\'energia in più</b>'],
  ma: ['Due mani', '🤲', 'p', 'Tiri <b>un cuscino in più</b> per turno'],
  pr: ['Il prof!', '👨‍🏫', 'x', 'Mettilo davanti a uno. Al suo turno gira una carta: se è un <b>cuscino</b> ne butta uno, o il prof gli mangia un biscotto. Se no passa al prossimo'],
  // Notte fonda
  bu: ['Cuscino a sorpresa', '🎁', 'w', 'Si para solo buttando <b>un cuscino</b>', 2, 2],
  va: ['Vassoio', '🍽️', 'w', 'Vale anche come <b>Riparo</b>', 1, 2],
  li: ['Libro di storia', '📕', 'w', 'Vale anche come <b>Riparo</b>', 2, 1],
  pl: ['Palla di calzini', '🧦', 'w', 'Se colpisce <b>ti torna in mano</b>', 1, 1],
  ds: ['Cuscino del destino', '🔮', 'w', 'Toglie <b>un\'energia per ogni biscotto</b> di chi colpisce', 3, 'b'],
  bl: ['Briciole nel letto', '🍞', 'w', 'Si tira anche a chi <b>non ha carte</b> in mano', 1, 1],
  ap: ['Cuscino appicci\u00ADcoso', '🍯', 'w', 'Se colpisce, l\'altro <b>butta anche una carta</b>', 3, 1],
  ae: ['Aeropla\u00ADnino', '🛩️', 'w', 'Dopo puoi tirare <b>un altro cuscino</b>', 9, 1],
  sv: ['Sveglia', '⏰', 'w', 'Te la puoi tirare <b>da solo</b>: se ti addormenti prendi un biscotto, e il turno finisce', 1, 1],
  vv: ['Valanga di vestiti', '👕', 'w', 'Toglie <b>un\'energia per ogni carta 📌</b> che l\'altro ha davanti', 9, 'p'],
  te: ['Testata', '💥', 'a', 'Perdi un\'energia tu e <b>una chi vuoi</b>. Mai l\'ultima'],
  co: ['Rimbalzo', '↩️', 'r', 'Pari un cuscino, e chi l\'ha tirato deve <b>pararlo anche lui</b> o perde un\'energia'],
  im: ['Me lo presti?', '🙏', 'a', 'Prendi in mano <b>una carta 📌</b> davanti a chi vuoi, anche a te'],
  fa: ['Fammi vedere', '🫣', 'a', 'Tutti gli altri mostrano una carta: <b>ne prendi una</b>'],
  za: ['Zaino pieno', '🎒', 'p', 'Peschi <b>una carta in più</b> a ogni turno'],
  fr: ['Fratellino', '👶', 'p', 'Si prende lui <b>un\'energia persa</b> al posto tuo, poi si butta'],
  sa: ['Sonno arretrato', '🥱', 'x', 'Davanti a uno: a ogni suo turno gira una carta, con la <b>💤</b> perde un\'energia, mai l\'ultima. Si butta quando perde un biscotto'],
  ra: ['Radio accesa', '📻', 'p', 'Quando giochi una carta con la <b>☁️</b>, <b>chi vuoi tu</b> pesca una carta'],
  oc: ['Malocchio', '🧿', 'x', 'Davanti a uno: quando si addormenta <b>butta tutte le carte 📌</b>']
};
// quante copie. I segni: su otto carte quattro 💤, due ☁️, una 🌙, una ⭐
let giro = 0; const mazzo = l => Object.entries(l).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + 'snslsnsk'[giro++ % 8] + i));
const MAZZO = mazzo({ cu: 6, pe: 5, tr: 5, mo: 4, pa: 3, lu: 2, me: 1, pi: 1, mt: 1, gi: 1, se: 1, ci: 1, ca: 1, ri: 15, ur: 4, so: 3, la: 3, bi: 3, gl: 5, di: 6, sp: 4, pu: 4, br: 3, ma: 6, pr: 2 });
const NOTTE = mazzo({ bu: 2, va: 2, li: 1, pl: 2, ds: 1, bl: 2, ap: 2, ae: 2, sv: 2, vv: 1, te: 3, co: 4, im: 3, fa: 3, za: 2, fr: 2, sa: 2, ra: 2, oc: 2 });

// i ragazzi: nome, disegno, energie, cosa sa fare
const TIPI = {
  muro: ['Il Muro', '🧱', 5, 'Per gli altri è sempre <b>più lontano di 1</b>'],
  secchiona: ['La Secchiona', '🤓', 4, 'Solo i <b>cuscini</b> le tolgono energie: Tutti addosso e Solletico no'],
  scatenato: ['Lo Scatenato', '🤪', 5, 'Tira <b>un cuscino in più</b> per turno'],
  ginnasta: ['La Ginnasta', '🤸', 4, 'Ogni cuscino le toglie <b>un\'energia in meno</b>, ma almeno una'],
  karateka: ['Il Karateka', '🥋', 4, 'Un cuscino gli vale come <b>Riparo</b>, se non è l\'ultima carta'],
  rappresentante: ['Il Rappre\u00ADsentante', '📋', 4, 'Pesca <b>tre carte</b> invece di due'],
  riciclone: ['Il Riciclone', '♻️', 5, 'La prima carta la può prendere <b>dagli scarti</b>'],
  lanciatore: ['Il Lanciatore', '⚾', 5, 'I suoi cuscini arrivano <b>dappertutto</b>'],
  forzuto: ['Il Forzuto', '🏋️', 5, 'I suoi cuscini tolgono <b>un\'energia in più</b>'],
  insonne: ['L\'Insonne', '🦉', 5, 'Nel suo turno spende un\'energia e <b>pesca una carta</b>, quante volte vuole'],
  capitana: ['La Capitana', '🏐', 5, 'Quando colpisce con un cuscino <b>pesca una carta</b>'],
  permaloso: ['Il Permaloso', '😤', 4, 'Per ogni energia persa coi cuscini <b>pesca una carta</b>']
};
// Notte fonda. Quelli con 1 non usano i segni: in più di dodici giocano anche nel Classico
const TIPI2 = {
  sognatore: ['Il Sognatore', '💭', 5, 'Quando gioca una carta con la <b>☁️</b> pesca una carta'],
  dormigliona: ['La Dormi\u00ADgliona', '😌', 4, 'All\'inizio del turno riprende <b>un\'energia</b>', 1],
  ordinata: ['L\'Ordinata', '🗂️', 4, 'Nel suo turno butta una sua carta 📌 e <b>ne pesca due</b>', 1],
  fortunello: ['Il Fortunello', '🍀', 4, 'Gli fanno male solo i cuscini con la <b>💤</b>'],
  furba: ['La Furba', '🦊', 4, 'Le tirano un cuscino? Gira due carte: con <b>due segni uguali</b> è parato'],
  mago: ['Il Mago', '🎩', 5, 'Quando deve girare una carta ne gira <b>fino a tre</b>, e vale la migliore'],
  spione: ['Lo Spione', '📸', 5, 'Ogni volta che uno si addormenta <b>pesca una carta</b>', 1],
  attrice: ['L\'Attrice', '🎭', 4, 'Butta una carta con la <b>💤</b> e un\'azione contro di lei non le fa niente'],
  manolesta: ['Manolesta', '🧤', 4, 'Una volta per turno spende un\'energia e <b>si prende una carta 📌</b> di chi vuole', 1],
  sprinter: ['Lo Sprinter', '🏃', 5, 'Di cuscini con la <b>🌙</b> ne tira quanti ne vuole'],
  orso: ['Il Gigante buono', '🐻', 8, 'Ha <b>otto energie</b>, ma ogni cuscino gliene toglie una in più', 1],
  riccio: ['Il Riccio', '🦔', 4, 'Chi gli toglie un\'energia gira una carta: con la <b>💤</b> ne perde una anche lui']
};
const ESPANSIONI = { notte: ['Notte fonda', 'Altre quaranta carte e dodici ragazzi. Le carte hanno un segno: 🌙 ⭐ ☁️ 💤'] };
T.data.cuscini = { RUOLI, QUANTI, SONNO, STELLA, SEGNI, CARTE, MAZZO, NOTTE, TIPI, TIPI2, ESPANSIONI };
}
