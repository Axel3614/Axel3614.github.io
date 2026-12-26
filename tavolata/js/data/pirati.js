{
// Pirati dello spazio (fino alla 0.71.0 era Pirati nel sugo): ruoli, carte, navi e ciurma. Meccanica e totali come nella scatola vera (72 carte, 14 navi, 12 capitani, 9 ruoli);
// cosa dice il regolamento e cosa è nostro: docs/espansioni.md, punto 3. Ambientazione (lo spazio di Canaglie dello spazio), nomi, testi e disegni nostri.
// Una carta è tipo (due lettere) + un numero. Le chiavi sono di quando si chiamava «Pirati in piscina»: restano, se no le partite salvate non si riprendono.
const RUOLI = {
  y: ['Capo dei Gialli', '👑', 'Vinci se il tesoro arriva alla <b>base gialla</b>. Sanno tutti chi sei: hai <b>una vita in più</b>, due se siete almeno in sette. Se precipiti il tesoro si sposta di <b>uno in più</b>'],
  g: ['Giallo', '💛', 'Sei coi Gialli: il tesoro deve arrivare alla <b>base gialla</b>'],
  z: ['Capo dei Blu', '🔱', 'Vinci se il tesoro arriva alla <b>base blu</b>. Se precipiti il tesoro si sposta di <b>uno in più</b>'],
  b: ['Blu', '💙', 'Sei coi Blu: il tesoro deve arrivare alla <b>base blu</b>'],
  p: ['Pirata', '🏴‍☠️', 'Giochi <b>da solo</b>. Vinci con <b>quattro casse</b>, o se alla fine il tesoro è <b>al centro</b>'],
  h: ['Pirata giallo', '🐥', 'Sembri un Giallo ma giochi <b>da solo</b>. Vinci con <b>quattro casse</b>, o se alla fine il tesoro è <b>al centro</b>'],
  k: ['Pirata blu', '🐬', 'Sembri un Blu ma giochi <b>da solo</b>. Vinci con <b>quattro casse</b>, o se alla fine il tesoro è <b>al centro</b>']
};
// chi c'è, quante casse nella stiva e a quanti passi sono le basi, come nella scatola
const QUANTI = { 4: ['yzhk', 7, 5], 5: ['yzbgp', 7, 5], 6: ['yzbghk', 8, 6], 7: ['yzbbggp', 9, 6], 8: ['yzbbgghk', 10, 6] };
const SEGNI = { a: ['☄️', 'cometa'], s: ['🌙', 'luna'], c: ['🪐', 'pianeta'], m: ['🛰️', 'satellite'] };

// tipo: w una saetta che si spara, r solo per rispondere, wr e ar tutti e due, a si gioca e si butta, p resta davanti a te. Il segno, quante copie. \u00AD: dove il nome va a capo
const CARTE = {
  ga: ['Saetta', '⚡', 'w', 'a', 18, 'Spara una <b>saetta</b> a chi è a portata: perde una vita'],
  pl: ['Pistola corta', '🔫', 'wr', 'm', 5, 'Una <b>saetta</b> a chi è a <b>un posto</b> da te. Oppure <b>la schivi</b>, quando la sparano a te'],
  tu: ['Schivata', '🤸', 'r', 'a', 7, '<b>Schivi</b> una saetta, o una carta con 🌙 giocata contro di te'],
  ri: ['Specchio', '🪞', 'r', 'c', 2, '<b>Schivi</b>, e la saetta <b>torna a chi l\'ha sparata</b>, da qualsiasi distanza'],
  bu: ['Chiave inglese', '🔧', 'ar', 's', 4, '<b>Schivi</b> una saetta. Oppure, nel tuo turno, <b>butti una carta 📌</b> di chi vuoi'],
  oc: ['Telescopio', '🔭', 'p', 'a', 3, 'Le tue saette arrivano <b>un posto più lontano</b>'],
  om: ['Nebulosa', '🌫️', 'p', 'c', 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  po: ['Super\u00ADcarica', '🔋', 'p', 'a', 3, 'Le tue saette tolgono <b>una vita in più</b>'],
  sa: ['Capsula', '🛟', 'p', 'c', 4, 'Ti salva: la butti al posto di <b>una vita</b> persa per una saetta'],
  me: ['Scorta', '📦', 'a', 'a', 3, 'Peschi <b>due carte</b>'],
  bf: ['Bottino', '💰', 'a', 'a', 2, 'Si gira <b>una carta a testa</b>: ognuno ne prende una, cominci tu'],
  so: ['Facciamo a metà', '🤝', 'a', 's', 2, 'Uno, anche tu, dà <b>una vita</b> a chi dici tu. Mai l\'ultima'],
  da: ['Raggio traente', '🛸', 'a', 's', 2, 'Prendi <b>una carta 📌</b> di un altro: adesso è davanti a te'],
  ma: ['Calamita', '🧲', 'a', 's', 3, '<b>Rubi una carta</b> a caso dalla mano di uno a portata'],
  co: ['Il mostro dei tentacoli', '🐙', 'a', 's', 2, 'Strizza chi vuoi, anche lontano: <b>due vite</b> in meno'],
  on: ['Vento solare', '🌞', 'a', 's', 2, 'Tutti insieme: ognuno <b>passa una carta</b> a chi viene dopo'],
  or: ['Spara tu!', '👉', 'a', 's', 2, 'Scegli uno: spara <b>lui</b> una saetta, <b>a chi dici tu</b>. Se qualcuno precipita, la cassa è tua'],
  te: ['Fuoco a volontà', '🔥', 'a', 's', 1, 'Tutti gli altri buttano una carta con <b>☄️</b>, o perdono una vita'],
  ap: ['Duello', '🤺', 'a', 'm', 2, 'Sfidi uno: a turno buttate una carta con <b>☄️</b>, comincia lui. Chi smette perde <b>una vita</b>'],
  ve: ['La medusa', '🪼', 'a', 'm', 2, 'Peschi una carta e mandi <b>la medusa</b> su una nave']
};
const MAZZO = Object.entries(CARTE).flatMap(([k, c]) => Array.from({ length: c[4] }, (_, i) => k + i));

// le navi: nome, disegno, 🧲 di quanto sposta il tesoro quando precipita, 🎯 fin dove arriva, ⚡ quante saette a turno, ❤️ vite, cosa fa
const NAVI = {
  canotto: ['Navetta', '🚐', 2, 1, 1, 4, 'Peschi <b>tre carte</b> invece di due'],
  unicorno: ['Cometa rossa', '🚀', 2, 2, 2, 4, ''],
  fenicottero: ['Caccia veloce', '🛩️', 1, 3, 2, 2, 'Le saette tolgono <b>una vita in più</b>'],
  ciambella: ['Ombra', '🛸', 1, 2, 2, 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  veliero: ['Vela solare', '⛵', 2, 3, 1, 4, 'Butta due carte: <b>una saetta in più</b>. Quante volte vuoi'],
  balena: ['Balena spaziale', '🐋', 2, 2, 1, 5, ''],
  papera: ['Paperella', '🦆', 1, 1, 3, 3, ''],
  materassino: ['Capsula medica', '🏥', 1, 2, 1, 3, 'Una volta per turno butta una carta e <b>riprendi una vita</b>'],
  tartaruga: ['Tartaruga', '🐢', 2, 1, 2, 4, ''],
  avocado: ['Nave cargo', '📦', 1, 2, 1, 4, 'A fine turno tieni <b>sette carte</b> invece di cinque'],
  cigno: ['Cigno d\'argento', '🦢', 2, 3, 2, 3, ''],
  banana: ['Freccia gialla', '💛', 2, 2, 3, 3, ''],
  pizza: ['Fetta di luna', '🌙', 1, 2, 2, 3, 'Quando ci sali <b>peschi due carte</b>'],
  isola: ['Fortezza volante', '🏰', 3, 2, 2, 5, 'Qui <b>la medusa</b> non ci viene']
};
// la ciurma: nome, disegno, con quale nave cominci, cosa sai fare. Sono i personaggi di Canaglie dello spazio. Pizza e isola non sono di nessuno: si trovano alla deriva
const TIPI = {
  bomba: ['Il Canno\u00ADniere', '💪', 'canotto', 'Spara <b>una saetta in più</b> per turno, e la seconda toglie <b>una vita in più</b>'],
  crema: ['La Hacker', '💻', 'avocado', 'Contro di lei <b>le carte 📌 degli altri</b> non valgono'],
  tuffi: ['Il Gioco\u00ADliere', '🤹', 'cigno', 'Butta <b>due carte</b> qualsiasi, e valgono una <b>Saetta</b>'],
  barba: ['Capitana Cica\u00ADtrice', '🧑‍🚀', 'veliero', 'Quando perde vite <b>pesca una carta</b>, una volta nel turno di ognuno'],
  bagnina: ['Il Gelati\u00ADnoso', '🫠', 'ciambella', 'Le carte con <b>🌙</b> degli altri non gli fanno niente'],
  squalo: ['Occhio Unico', '👁️', 'balena', 'Una volta per turno butta <b>due carte</b>: uno a portata perde una vita e <b>non può schivare</b>'],
  offesa: ['La Vendica\u00ADtiva', '😾', 'unicorno', 'Quando precipita spara subito <b>una saetta</b> a chi vuole'],
  goloso: ['Il Rattop\u00ADpato', '🩹', 'papera', 'Ogni volta che prende una cassa <b>pesca due carte</b>'],
  sdraio: ['Il Ritardatario', '⏰', 'materassino', 'Se nel suo turno non spara saette, alla fine <b>pesca una carta</b>'],
  polmoni: ['Il Colosso di Giove', '🐻', 'tartaruga', 'Le sue navi hanno <b>una vita in più</b>'],
  lontra: ['Il Ladrun\u00ADcolo', '🦝', 'fenicottero', 'Quando colpisce uno con una saetta <b>gli ruba una carta</b>'],
  vicino: ['La Vedetta', '🔭', 'banana', 'Le sue saette arrivano <b>un posto più lontano</b>']
};
T.data.pirati = { RUOLI, QUANTI, SEGNI, CARTE, MAZZO, NAVI, TIPI };
}
