{
// Ladri di gemme (fino alla 0.71.0 era Ladri di polpette): ruoli, carte e persone. Meccanica e totali come nella scatola vera (32 armi, 43 azioni, 15 davanti);
// quante copie di ognuna: docs/espansioni.md, punto 3. Ambientazione (all'arrembaggio di un'astronave, nello spazio di Canaglie dello spazio), nomi, testi e disegni nostri.
// Una carta è tipo (due lettere) + segno (l k n s) + un numero. Le chiavi sono di quando si chiamava «Battaglia di cuscini»: restano, se no le partite salvate non si riprendono.
const RUOLI = {
  c: ['Capitano', '🧑‍✈️', 'Vinci se l\'<b>equipaggio</b> ha più gemme. Sanno tutti chi sei'],
  a: ['Marinaio', '🛡️', 'Sei col <b>Capitano</b>: vincete insieme, ma non dirlo'],
  i: ['Ladro', '🥷', 'Vuoi le gemme. Vinci <b>con gli altri Ladri</b>'],
  s: ['Clandestino', '👽', 'Non stai con nessuno, ma le tue gemme <b>valgono di più</b>']
};
// come nella scatola (in 8 sono quelli dell'espansione, ma vanno anche col gioco base)
const QUANTI = { 3: 'cii', 4: 'caii', 5: 'caiis', 6: 'caiiis', 7: 'caaiiis', 8: 'caaiiiss' };
// per quanto contano le gemme dei Clandestini; in quanti il Ladro con più stelle conta doppio
const SONNO = { 5: [2], 6: [3], 7: [3], 8: [1, 2] }, STELLA = [4, 9, 11, 16];
const SEGNI = { l: ['🪐', 'pianeta'], k: ['🛰️', 'satellite'], n: ['🌙', 'luna'], s: ['☄️', 'cometa'] };

// tipo: w una lama (a che distanza arriva, quante energie toglie), a si gioca e si butta, r solo per rispondere,
// p resta davanti a te, x si mette davanti a chi vuoi. \u00AD: dove il nome va a capo
const CARTE = {
  cu: ['Pugnale', '🗡️', 'w', '', 1, 1],
  pe: ['Lama doppia', '⚔️', 'w', '', 2, 1],
  tr: ['Mazza', '🔨', 'w', '', 1, 2],
  mo: ['Ascia', '🪓', 'w', '', 2, 2],
  pa: ['Frusta laser', '➰', 'w', '', 3, 1],
  me: ['Martel\u00ADlone', '🔨', 'w', '', 1, 3],
  pi: ['Spadone', '🗡️', 'w', '', 2, 3],
  mt: ['Catena', '⛓️', 'w', '', 3, 2],
  gi: ['Falce di luna', '🌙', 'w', '', 3, 3],
  lu: ['Lancia', '🔱', 'w', '', 4, 1],
  se: ['Lancia di luce', '🔱', 'w', '', 4, 2],
  ci: ['Balestra', '🏹', 'w', '', 5, 1],
  ca: ['Arco laser', '🏹', 'w', '', 5, 2],
  // si gioca e si butta
  ri: ['Scudo', '🛡️', 'r', 'Ti colpiscono con una lama? Con questo <b>la pari</b>. Si gioca quando serve'],
  ur: ['Tutti addosso!', '📣', 'a', 'Tutti gli altri giocano uno <b>Scudo</b>, o perdono un\'energia'],
  so: ['Fumogeno', '💨', 'a', 'Tutti gli altri buttano una <b>lama</b>, o perdono un\'energia'],
  la: ['Pasto caldo', '🍲', 'a', 'Riprendi <b>tutte le energie</b>. Poi un altro, a tua scelta, pesca una carta'],
  bi: ['Gemma nascosta', '💎', 'a', 'Pesca <b>due carte</b>. Se invece la tieni in mano, alla fine vale <b>una gemma</b>'],
  gl: ['Guarda là!', '👉', 'a', '<b>Rubi una carta</b> a caso dalla mano di chi vuoi'],
  di: ['Sabotag\u00ADgio', '🔧', 'a', 'Fai <b>buttare una carta</b> a chi vuoi: dalla mano a caso, o una che ha davanti'],
  sp: ['Bottino', '💰', 'a', 'Peschi <b>tre carte</b>, tutti gli altri una'],
  // restano davanti
  pu: ['Mantello d\'ombra', '🌘', 'p', 'Per gli altri sei <b>più lontano di 1</b>'],
  br: ['Braccio robot', '🦾', 'p', 'Le tue lame tolgono <b>un\'energia in più</b>'],
  ma: ['Due mani', '🤲', 'p', 'Usi <b>una lama in più</b> per turno'],
  pr: ['Bomba a tempo', '💣', 'x', 'Mettila davanti a uno. Al suo turno gira una carta: se è una <b>lama</b> ne butta una, o perde una gemma. Se no la bomba passa al prossimo'],
  // Notte fonda
  bu: ['Lama velenosa', '☠️', 'w', 'Si para solo buttando <b>una lama</b>', 2, 2],
  va: ['Scudo a punte', '🛡️', 'w', 'Vale anche come <b>Scudo</b>', 1, 2],
  li: ['Guanto d\'acciaio', '🧤', 'w', 'Vale anche come <b>Scudo</b>', 2, 1],
  pl: ['Boome\u00ADrang', '🪃', 'w', 'Se colpisce <b>ti torna in mano</b>', 1, 1],
  ds: ['Vendetta', '💢', 'w', 'Toglie <b>un\'energia per ogni gemma</b> di chi colpisce', 3, 'b'],
  bl: ['Punteruolo', '📌', 'w', 'Si usa anche contro chi <b>non ha carte</b> in mano', 1, 1],
  ap: ['Tentacolo', '🐙', 'w', 'Se colpisce, l\'altro <b>butta anche una carta</b>', 3, 1],
  ae: ['Stella ninja', '✴️', 'w', 'Dopo puoi usare <b>un\'altra lama</b>', 9, 1],
  sv: ['Lama maledetta', '💀', 'w', 'La puoi usare <b>contro di te</b>: se finisci a terra prendi una gemma, e il turno finisce', 1, 1],
  vv: ['Raggio traente', '🛸', 'w', 'Toglie <b>un\'energia per ogni carta 📌</b> che l\'altro ha davanti', 9, 'p'],
  te: ['Testata', '💥', 'a', 'Perdi un\'energia tu e <b>una chi vuoi</b>. Mai l\'ultima'],
  co: ['Rimbalzo', '↩️', 'r', 'Pari una lama, e chi ti ha colpito deve <b>pararla anche lui</b> o perde un\'energia'],
  im: ['Me lo presti?', '🙏', 'a', 'Prendi in mano <b>una carta 📌</b> davanti a chi vuoi, anche a te'],
  fa: ['Fammi vedere', '👀', 'a', 'Tutti gli altri mostrano una carta: <b>ne prendi una</b>'],
  za: ['Jetpack', '🎒', 'p', 'Peschi <b>una carta in più</b> a ogni turno'],
  fr: ['Robottino', '🤖', 'p', 'Si prende lui <b>un\'energia persa</b> al posto tuo, poi si butta'],
  sa: ['Febbre spaziale', '🤒', 'x', 'Davanti a uno: a ogni suo turno gira una carta, con <b>☄️</b> perde un\'energia, mai l\'ultima. Si butta quando perde una gemma'],
  ra: ['Radio di bordo', '📻', 'p', 'Quando giochi una carta con <b>🌙</b>, <b>chi vuoi tu</b> pesca una carta'],
  oc: ['Maledizione', '🧿', 'x', 'Davanti a uno: quando finisce a terra <b>butta tutte le carte 📌</b>']
};
// quante copie. I segni: su otto carte quattro ☄️, due 🌙, una 🪐, una 🛰️
let giro = 0; const mazzo = l => Object.entries(l).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + 'snslsnsk'[giro++ % 8] + i));
const MAZZO = mazzo({ cu: 6, pe: 5, tr: 5, mo: 4, pa: 3, lu: 2, me: 1, pi: 1, mt: 1, gi: 1, se: 1, ci: 1, ca: 1, ri: 15, ur: 4, so: 3, la: 3, bi: 3, gl: 5, di: 6, sp: 4, pu: 4, br: 3, ma: 6, pr: 2 });
const NOTTE = mazzo({ bu: 2, va: 2, li: 1, pl: 2, ds: 1, bl: 2, ap: 2, ae: 2, sv: 2, vv: 1, te: 3, co: 4, im: 3, fa: 3, za: 2, fr: 2, sa: 2, ra: 2, oc: 2 });

// chi c'è: nome, disegno, energie, cosa sa fare. Sono i personaggi di Canaglie dello spazio
const TIPI = {
  muro: ['La Traspa\u00ADrente', '🫥', 5, 'Per gli altri è sempre <b>più lontana di 1</b>'],
  secchiona: ['Il Gelati\u00ADnoso', '🫠', 4, 'Solo le <b>lame</b> gli tolgono energie: Tutti addosso e Fumogeno no'],
  scatenato: ['Il Quattro Braccia', '👾', 5, 'Usa <b>una lama in più</b> per turno'],
  ginnasta: ['La Ginnasta', '🤸', 4, 'Ogni lama le toglie <b>un\'energia in meno</b>, ma almeno una'],
  karateka: ['La Due Teste', '👯', 4, 'Una lama le vale come <b>Scudo</b>, se non è l\'ultima carta'],
  rappresentante: ['Il Bocca\u00ADlarga', '😮', 4, 'Pesca <b>tre carte</b> invece di due'],
  riciclone: ['Il Robot Spazzino', '🤖', 5, 'La prima carta la può prendere <b>dagli scarti</b>'],
  lanciatore: ['Occhio Unico', '👁️', 5, 'Le sue lame arrivano <b>dappertutto</b>'],
  forzuto: ['Il Canno\u00ADniere', '💪', 5, 'Le sue lame tolgono <b>un\'energia in più</b>'],
  insonne: ['Lo Scavez\u00ADzacollo', '🤕', 5, 'Nel suo turno spende un\'energia e <b>pesca una carta</b>, quante volte vuole'],
  capitana: ['L\'Atleta Lunare', '🏐', 5, 'Quando colpisce con una lama <b>pesca una carta</b>'],
  permaloso: ['Capitana Cica\u00ADtrice', '🧑‍🚀', 4, 'Per ogni energia persa con le lame <b>pesca una carta</b>']
};
// Notte fonda. Quelli con 1 non usano i segni: in più di dodici giocano anche nel Classico
const TIPI2 = {
  sognatore: ['Il Lunatico', '🌙', 5, 'Quando gioca una carta con <b>🌙</b> pesca una carta'],
  dormigliona: ['La Dotto\u00ADressa', '🩺', 4, 'All\'inizio del turno riprende <b>un\'energia</b>', 1],
  ordinata: ['Il Rigat\u00ADtiere', '🧳', 4, 'Nel suo turno butta una sua carta 📌 e <b>ne pesca due</b>', 1],
  fortunello: ['La Princi\u00ADpessa Cometa', '💅', 4, 'Le fanno male solo le lame con <b>☄️</b>'],
  furba: ['Il Roccioso', '🪨', 4, 'Lo colpiscono con una lama? Gira due carte: con <b>due segni uguali</b> è parata'],
  mago: ['L\'Indovina', '🔮', 5, 'Quando deve girare una carta ne gira <b>fino a tre</b>, e vale la migliore'],
  spione: ['L\'Assicu\u00ADratore', '🧾', 5, 'Ogni volta che uno finisce a terra <b>pesca una carta</b>', 1],
  attrice: ['Lo Sgusciante', '🐍', 4, 'Butta una carta con <b>☄️</b> e un\'azione contro di lui non gli fa niente'],
  manolesta: ['Mister Tentacoli', '🐙', 4, 'Una volta per turno spende un\'energia e <b>si prende una carta 📌</b> di chi vuole', 1],
  sprinter: ['La Botanica', '🌱', 5, 'Di lame con <b>🪐</b> ne usa quante ne vuole'],
  orso: ['Il Colosso di Giove', '🐻', 8, 'Ha <b>otto energie</b>, ma ogni lama gliene toglie una in più', 1],
  riccio: ['La Vendica\u00ADtiva', '😾', 4, 'Chi le toglie un\'energia gira una carta: con <b>☄️</b> ne perde una pure lui']
};
const ESPANSIONI = { notte: ['Spazio profondo', 'Altre quaranta carte e dodici personaggi. Le carte hanno un segno: 🪐 🛰️ 🌙 ☄️'] };
T.data.cuscini = { RUOLI, QUANTI, SONNO, STELLA, SEGNI, CARTE, MAZZO, NOTTE, TIPI, TIPI2, ESPANSIONI };
}
