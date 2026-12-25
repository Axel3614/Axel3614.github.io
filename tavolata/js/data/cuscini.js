{
// Ladri di polpette: ruoli, carte e persone. Meccanica e totali come nella scatola vera (32 armi, 43 azioni, 15 davanti);
// quante copie di ognuna: docs/espansioni.md, punto 3. Ambientazione (di notte, in cucina, il giorno di Guerra di polpette), nomi, testi e disegni nostri.
// Una carta è tipo (due lettere) + segno (l k n s) + un numero. Le chiavi sono di quando si chiamava «Battaglia di cuscini»: restano, se no le partite salvate non si riprendono.
const P = T.data.polpette.CARTE;
const RUOLI = {
  c: ['Capocuoco', '👨‍🍳', 'Vinci se la <b>cucina</b> ha più polpette. Sanno tutti chi sei'],
  a: ['Aiuto cuoco', '🤝', 'Sei col <b>Capocuoco</b>: vincete insieme, ma non dirlo'],
  i: ['Ladro', '🥷', 'Vuoi le polpette. Vinci <b>con gli altri Ladri</b>'],
  s: ['Topo di dispensa', '🐭', 'Non stai con nessuno, ma le tue polpette <b>valgono di più</b>']
};
// come nella scatola: fino a 7, e in 8 con l'espansione
const QUANTI = { 3: 'cii', 4: 'caii', 5: 'caiis', 6: 'caiiis', 7: 'caaiiis', 8: 'caaiiiss' };
// per quanto contano le polpette dei Topi; in quanti il Ladro con più stelle conta doppio
const SONNO = { 5: [2], 6: [3], 7: [3], 8: [1, 2] }, STELLA = [4, 9, 11, 16];
const SEGNI = { l: ['🌿', 'basilico'], k: ['🧄', 'aglio'], n: ['🧀', 'formaggio'], s: ['🍅', 'pomodoro'] };

const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a0f12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const buchi = l => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#2a0f12" stroke="none"/>`).join('');
// tipo: w un attrezzo da tirare (a che distanza arriva, quante energie toglie), a si gioca e si butta, r solo per rispondere,
// p resta davanti a te, x si mette davanti a chi vuoi. \u00AD: dove il nome va a capo
const CARTE = {
  cu: ['Cucchiaio di legno', '🥄', 'w', '', 1, 1],
  pe: ['Forchet\u00ADtone', '🍴', 'w', '', 2, 1],
  tr: ['Mestolo', svg('<path d="M66 60V16q0-6 8-6h8" fill="none" stroke-width="22"/><path d="M66 60V16q0-6 8-6h8" fill="none" stroke="#e8341f" stroke-width="11"/><path d="M8 54h72q0 40-36 40T8 54z" fill="#dfe6ee"/>'), 'w', '', 1, 2],
  mo: ['Padella', '🍳', 'w', '', 2, 2],
  pa: ['Guanto da forno', svg('<path d="M30 92V42q0-32 24-32t24 32v50z" fill="#ff7a59"/><path d="M32 66Q10 62 14 46q6-10 20 6" fill="#ff7a59"/><path d="M28 78h52v14H28z" fill="#fff8ef"/>'), 'w', '', 3, 1],
  me: ['Mattarel\u00ADlo', svg('<g transform="rotate(-38 50 50)"><path d="M4 50h92" stroke-width="18"/><path d="M5 50h90" stroke="#e8341f" stroke-width="8"/><rect x="20" y="33" width="60" height="34" rx="9" fill="#e8b878"/></g>'), 'w', '', 1, 3],
  pi: ['Pentolo\u00ADne', '🍲', 'w', '', 2, 3],
  mt: ['Colapasta', svg('<path d="M12 40h76q-2 44-38 44T12 40z" fill="#dfe6ee"/><path d="M4 40h92" stroke-width="10"/>' + buchi([[32, 54], [50, 54], [68, 54], [41, 67], [59, 67]])), 'w', '', 3, 2],
  gi: ['Pentola a pressione', svg('<path d="M14 40h72v44q0 8-8 8H22q-8 0-8-8z" fill="#b9c4cf"/><path d="M12 40q0-16 38-16t38 16z" fill="#dfe6ee"/><path d="M42 24v-9h16v9" fill="#e8341f"/><path d="M4 52h10M86 52h10" stroke-width="10"/><path d="M34 8q-6-4 0-8M66 8q6-4 0-8" fill="none" stroke="#fff8ef" stroke-width="5"/>'), 'w', '', 3, 3],
  lu: ['Baguette', '🥖', 'w', '', 4, 1],
  se: ['Spiedo lungo', '🍢', 'w', '', 4, 2],
  ci: ['Tappo di spumante', '🍾', 'w', '', 5, 1],
  ca: ['Fionda', T.data.fionda, 'w', '', 5, 2],
  // si gioca e si butta
  ri: ['Coper\u00ADchio', svg('<path d="M8 66q0-38 42-38t42 38z" fill="#dfe6ee"/><path d="M4 68h92" stroke-width="11"/><circle cx="50" cy="20" r="9" fill="#e8341f"/><path d="M24 54q6-14 20-16" fill="none" stroke="#8fa2b5"/>'), 'r', 'Ti tirano un attrezzo? Con questo <b>lo pari</b>. Si gioca quando serve'],
  ur: ['Tutti addosso!', '📣', 'a', 'Tutti gli altri giocano un <b>Coperchio</b>, o perdono un\'energia'],
  so: ['Bucce di banana', '🍌', 'a', 'Tutti gli altri buttano un <b>attrezzo</b>, o perdono un\'energia'],
  la: ['Piatto di pasta', '🍝', 'a', 'Riprendi <b>tutte le energie</b>. Poi un altro, a tua scelta, pesca una carta'],
  bi: ['Polpetta nascosta', P.po[1], 'a', 'Pesca <b>due carte</b>. Se invece la tieni in mano, alla fine vale <b>una polpetta</b>'],
  gl: ['Guarda là!', '👉', 'a', '<b>Rubi una carta</b> a caso dalla mano di chi vuoi'],
  di: ['Sparec\u00ADchia', '🧹', 'a', 'Fai <b>buttare una carta</b> a chi vuoi: dalla mano a caso, o una che ha davanti'],
  sp: ['Spuntino di mezza\u00ADnotte', '🍕', 'a', 'Peschi <b>tre carte</b>, tutti gli altri una'],
  // restano davanti
  pu: ['Sotto il tavolo', '🙈', 'p', 'Per gli altri sei <b>più lontano di 1</b>'],
  br: ['Braccio allenato', '💪', 'p', 'I tuoi attrezzi tolgono <b>un\'energia in più</b>'],
  ma: ['Due mani', '🤲', 'p', 'Tiri <b>un attrezzo in più</b> per turno'],
  pr: ['Chi va là?', '🔦', 'x', 'La torcia: mettila davanti a uno. Al suo turno gira una carta: se è un <b>attrezzo</b> ne butta uno, o perde una polpetta. Se no la torcia passa al prossimo'],
  // Notte fonda
  bu: ['Uovo marcio', '🥚', 'w', 'Si para solo buttando <b>un attrezzo</b>', 2, 2],
  va: ['Vassoio', '🍽️', 'w', 'Vale anche come <b>Coperchio</b>', 1, 2],
  li: ['Libro di ricette', '📕', 'w', 'Vale anche come <b>Coperchio</b>', 2, 1],
  pl: ['Strofi\u00ADnaccio', svg('<path d="M18 22h64v44H18z" fill="#fff8ef"/><path d="M18 37h64M18 51h64" stroke="#e8341f"/><path d="M26 66v10M42 66v10M58 66v10M74 66v10"/>'), 'w', 'Se colpisce <b>ti torna in mano</b>', 1, 1],
  ds: ['Il conto', '🧾', 'w', 'Toglie <b>un\'energia per ogni polpetta</b> di chi colpisce', 3, 'b'],
  bl: ['Briciole', '🍞', 'w', 'Si tira anche a chi <b>non ha carte</b> in mano', 1, 1],
  ap: ['Vasetto di miele', '🍯', 'w', 'Se colpisce, l\'altro <b>butta anche una carta</b>', 3, 1],
  ae: ['Piattino volante', '🛸', 'w', 'Dopo puoi tirare <b>un altro attrezzo</b>', 9, 1],
  sv: ['Peperon\u00ADcino', '🌶️', 'w', 'Te lo puoi tirare <b>da solo</b>: se finisci a terra prendi una polpetta, e il turno finisce', 1, 1],
  vv: ['Pila di piatti', svg([78, 64, 50, 36, 22].map((y, i) => `<ellipse cx="${50 + (i % 2 ? 4 : -3)}" cy="${y}" rx="40" ry="12" fill="${i % 2 ? '#bfe3ff' : '#fff8ef'}"/>`).join('')), 'w', 'Toglie <b>un\'energia per ogni carta 📌</b> che l\'altro ha davanti', 9, 'p'],
  te: ['Testata', '💥', 'a', 'Perdi un\'energia tu e <b>una chi vuoi</b>. Mai l\'ultima'],
  co: ['Rimbalzo', '↩️', 'r', 'Pari un attrezzo, e chi l\'ha tirato deve <b>pararlo anche lui</b> o perde un\'energia'],
  im: ['Me lo presti?', '🙏', 'a', 'Prendi in mano <b>una carta 📌</b> davanti a chi vuoi, anche a te'],
  fa: ['Fammi vedere', '👀', 'a', 'Tutti gli altri mostrano una carta: <b>ne prendi una</b>'],
  za: ['Carrello della spesa', '🛒', 'p', 'Peschi <b>una carta in più</b> a ogni turno'],
  fr: ['Nipotino', '👦', 'p', 'Si prende lui <b>un\'energia persa</b> al posto tuo, poi si butta'],
  sa: ['Mal di pancia', '😖', 'x', 'Davanti a uno: a ogni suo turno gira una carta, con <b>🍅</b> perde un\'energia, mai l\'ultima. Si butta quando perde una polpetta'],
  ra: ['Radio accesa', '📻', 'p', 'Quando giochi una carta con <b>🧀</b>, <b>chi vuoi tu</b> pesca una carta'],
  oc: ['Malocchio', '🧿', 'x', 'Davanti a uno: quando finisce a terra <b>butta tutte le carte 📌</b>']
};
// quante copie. I segni: su otto carte quattro 🍅, due 🧀, una 🌿, una 🧄
let giro = 0; const mazzo = l => Object.entries(l).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + 'snslsnsk'[giro++ % 8] + i));
const MAZZO = mazzo({ cu: 6, pe: 5, tr: 5, mo: 4, pa: 3, lu: 2, me: 1, pi: 1, mt: 1, gi: 1, se: 1, ci: 1, ca: 1, ri: 15, ur: 4, so: 3, la: 3, bi: 3, gl: 5, di: 6, sp: 4, pu: 4, br: 3, ma: 6, pr: 2 });
const NOTTE = mazzo({ bu: 2, va: 2, li: 1, pl: 2, ds: 1, bl: 2, ap: 2, ae: 2, sv: 2, vv: 1, te: 3, co: 4, im: 3, fa: 3, za: 2, fr: 2, sa: 2, ra: 2, oc: 2 });

// chi c'è: nome, disegno, energie, cosa sa fare. Sono gli invitati di Guerra di polpette
const TIPI = {
  muro: ['La Timida', '😳', 5, 'Per gli altri è sempre <b>più lontana di 1</b>'],
  secchiona: ['Lo Schizzi\u00ADnoso', '🤢', 4, 'Solo gli <b>attrezzi</b> gli tolgono energie: Tutti addosso e Bucce di banana no'],
  scatenato: ['Il Bambino', '👶', 5, 'Tira <b>un attrezzo in più</b> per turno'],
  ginnasta: ['La Ginnasta', '🤸', 4, 'Ogni attrezzo le toglie <b>un\'energia in meno</b>, ma almeno una'],
  karateka: ['La Gemella', '👯', 4, 'Un attrezzo le vale come <b>Coperchio</b>, se non è l\'ultima carta'],
  rappresentante: ['Il Ghiottone', '🐷', 4, 'Pesca <b>tre carte</b> invece di due'],
  riciclone: ['Lo Spazzino', '🗑️', 5, 'La prima carta la può prendere <b>dagli scarti</b>'],
  lanciatore: ['Occhio di falco', '🦅', 5, 'I suoi attrezzi arrivano <b>dappertutto</b>'],
  forzuto: ['Il Cannoniere', '🏋️', 5, 'I suoi attrezzi tolgono <b>un\'energia in più</b>'],
  insonne: ['Lo Stuntman', '🤕', 5, 'Nel suo turno spende un\'energia e <b>pesca una carta</b>, quante volte vuole'],
  capitana: ['La Sportiva', '🏐', 5, 'Quando colpisce con un attrezzo <b>pesca una carta</b>'],
  permaloso: ['Zia Assunta', '👵', 4, 'Per ogni energia persa con gli attrezzi <b>pesca una carta</b>']
};
// Notte fonda. Quelli con 1 non usano i segni: in più di dodici giocano anche nel Classico
const TIPI2 = {
  sognatore: ['Il Formag\u00ADgiaio', '🐄', 5, 'Quando gioca una carta con <b>🧀</b> pesca una carta'],
  dormigliona: ['La Dotto\u00ADressa', '🩺', 4, 'All\'inizio del turno riprende <b>un\'energia</b>', 1],
  ordinata: ['Il Rigattiere', '🧳', 4, 'Nel suo turno butta una sua carta 📌 e <b>ne pesca due</b>', 1],
  fortunello: ['La Snob', '💅', 4, 'Le fanno male solo gli attrezzi con <b>🍅</b>'],
  furba: ['L\'Ombrel\u00ADlaio', '🌂', 4, 'Gli tirano un attrezzo? Gira due carte: con <b>due segni uguali</b> è parato'],
  mago: ['La Zia del lotto', '🎰', 5, 'Quando deve girare una carta ne gira <b>fino a tre</b>, e vale la migliore'],
  spione: ['Il Cassiere', '🧾', 5, 'Ogni volta che uno finisce a terra <b>pesca una carta</b>', 1],
  attrice: ['L\'Avvocato', '👨‍⚖️', 4, 'Butta una carta con <b>🍅</b> e un\'azione contro di lui non gli fa niente'],
  manolesta: ['Il Cameriere', '🤵', 4, 'Una volta per turno spende un\'energia e <b>si prende una carta 📌</b> di chi vuole', 1],
  sprinter: ['La Fioraia', '💐', 5, 'Di attrezzi con <b>🌿</b> ne tira quanti ne vuole'],
  orso: ['Lo Zio Grosso', '🐻', 8, 'Ha <b>otto energie</b>, ma ogni attrezzo gliene toglie una in più', 1],
  riccio: ['La Vendica\u00ADtiva', '😾', 4, 'Chi le toglie un\'energia gira una carta: con <b>🍅</b> ne perde una pure lui']
};
const ESPANSIONI = { notte: ['Notte fonda', 'Altre quaranta carte e dodici persone. Porta il gioco a 8. Le carte hanno un segno: 🌿 🧄 🧀 🍅'] };
T.data.cuscini = { RUOLI, QUANTI, SONNO, STELLA, SEGNI, CARTE, MAZZO, NOTTE, TIPI, TIPI2, ESPANSIONI };
}
