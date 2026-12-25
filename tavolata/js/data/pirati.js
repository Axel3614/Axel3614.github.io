{
// Pirati nel sugo: ruoli, carte, barche e ciurma. Meccanica e totali come nella scatola vera (72 carte, 14 navi, 12 capitani, 9 ruoli);
// cosa dice il regolamento e cosa è nostro: docs/espansioni.md, punto 3. Ambientazione (il pentolone di Guerra di polpette), nomi, testi e disegni nostri.
// Una carta è tipo (due lettere) + un numero. Le chiavi sono di quando si chiamava «Pirati in piscina»: restano, se no le partite salvate non si riprendono.
const P = T.data.polpette.CARTE;
const RUOLI = {
  y: ['Capo dei Gialli', '👑', 'Vinci se il polpettone arriva alla <b>riva gialla</b>. Sanno tutti chi sei: hai <b>una vita in più</b>, due se siete almeno in sette. Se affondi il polpettone si sposta di <b>uno in più</b>'],
  g: ['Giallo', '💛', 'Sei coi Gialli: il polpettone deve arrivare alla <b>riva gialla</b>'],
  z: ['Capo dei Blu', '🔱', 'Vinci se il polpettone arriva alla <b>riva blu</b>. Se affondi il polpettone si sposta di <b>uno in più</b>'],
  b: ['Blu', '💙', 'Sei coi Blu: il polpettone deve arrivare alla <b>riva blu</b>'],
  p: ['Pirata', '🏴‍☠️', 'Giochi <b>da solo</b>. Vinci con <b>quattro fette di pane</b>, o se alla fine il polpettone è <b>al centro</b>'],
  h: ['Pirata giallo', '🐥', 'Sembri un Giallo ma giochi <b>da solo</b>. Vinci con <b>quattro fette di pane</b>, o se alla fine il polpettone è <b>al centro</b>'],
  k: ['Pirata blu', '🐬', 'Sembri un Blu ma giochi <b>da solo</b>. Vinci con <b>quattro fette di pane</b>, o se alla fine il polpettone è <b>al centro</b>']
};
// chi c'è, quante fette di pane nel cestino e a quanti passi sono le rive, come nella scatola
const QUANTI = { 4: ['yzhk', 7, 5], 5: ['yzbgp', 7, 5], 6: ['yzbghk', 8, 6], 7: ['yzbbggp', 9, 6], 8: ['yzbbgghk', 10, 6] };
const SEGNI = { a: ['🍅', 'pomodoro'], s: ['🧀', 'formaggio'], c: ['🌿', 'basilico'], m: ['🧄', 'aglio'] };

const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a0f12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
// tipo: w una polpetta che si tira, r solo per rispondere, wr e ar tutti e due, a si gioca e si butta, p resta davanti a te. Il segno, quante copie. \u00AD: dove il nome va a capo
const CARTE = {
  ga: ['Polpetta', P.po[1], 'w', 'a', 18, 'Tira una <b>polpetta</b> a chi è a portata: perde una vita'],
  pl: ['Cerbot\u00ADtana', '🎋', 'wr', 'm', 5, 'Una <b>polpetta</b> a chi è a <b>un posto</b> da te. Oppure <b>la schivi</b>, quando la tirano a te'],
  tu: ['Schivata', '🤸', 'r', 'a', 7, '<b>Schivi</b> una polpetta, o una carta con 🧀 giocata contro di te'],
  ri: ['Boome\u00ADrang', '🪃', 'r', 'c', 2, '<b>Schivi</b>, e la polpetta <b>torna a chi l\'ha tirata</b>, da qualsiasi distanza'],
  bu: ['Strofi\u00ADnaccio', svg('<path d="M18 22h64v44H18z" fill="#fff8ef"/><path d="M18 37h64M18 51h64" stroke="#e8341f"/><path d="M26 66v10M42 66v10M58 66v10M74 66v10"/>'), 'ar', 's', 4, '<b>Schivi</b> una polpetta. Oppure, nel tuo turno, <b>butti una carta 📌</b> di chi vuoi'],
  oc: ['Occhiali', '👓', 'p', 'a', 3, 'Le tue polpette arrivano <b>un posto più lontano</b>'],
  om: ['Nuvola di vapore', '💨', 'p', 'c', 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  po: ['Peperon\u00ADcino', '🌶️', 'p', 'a', 3, 'Le tue polpette tolgono <b>una vita in più</b>'],
  sa: ['Tarallo', svg('<circle cx="50" cy="50" r="27" fill="none" stroke-width="30"/><circle cx="50" cy="50" r="27" fill="none" stroke="#e0a04a" stroke-width="19"/><path d="M50 21v2M71 31l1 1M78 54v2M64 75l1 1M39 77l1 0M23 62l0 1M23 38l1 0M35 26l0 1" stroke="#fff3d6" stroke-width="6"/>'), 'p', 'c', 4, 'Ci galleggi: lo butti al posto di <b>una vita</b> persa per una polpetta'],
  me: ['Dispensa', '🧺', 'a', 'a', 3, 'Peschi <b>due carte</b>'],
  bf: ['Buffet', '🍽️', 'a', 'a', 2, 'Si gira <b>una carta a testa</b>: ognuno ne prende una, cominci tu'],
  so: ['Facciamo a metà', '🤝', 'a', 's', 2, 'Uno, anche tu, dà <b>una vita</b> a chi dici tu. Mai l\'ultima'],
  da: ['Dammi qua!', '🧲', 'a', 's', 2, 'Prendi <b>una carta 📌</b> di un altro: adesso è davanti a te'],
  ma: ['Mano lunga', '🤏', 'a', 's', 3, '<b>Rubi una carta</b> a caso dalla mano di uno a portata'],
  co: ['Il polpo', '🐙', 'a', 's', 2, 'Strizza chi vuoi, anche lontano: <b>due vite</b> in meno'],
  on: ['Si gira il sugo', '🥄', 'a', 's', 2, 'Tutti insieme: ognuno <b>passa una carta</b> a chi viene dopo'],
  or: ['Tiraglie\u00ADla tu!', '👉', 'a', 's', 2, 'Scegli uno: tira <b>lui</b> una polpetta, <b>a chi dici tu</b>. Se affonda qualcuno, il pane è tuo'],
  te: ['Fuoco alto', '🔥', 'a', 's', 1, 'Tutti gli altri buttano una carta con <b>🍅</b>, o perdono una vita'],
  ap: ['Duello', '🤺', 'a', 'm', 2, 'Sfidi uno: a turno buttate una carta con <b>🍅</b>, comincia lui. Chi smette perde <b>una vita</b>'],
  ve: ['La vespa', '🐝', 'a', 'm', 2, 'Peschi una carta e mandi <b>la vespa</b> su una barca']
};
const MAZZO = Object.entries(CARTE).flatMap(([k, c]) => Array.from({ length: c[4] }, (_, i) => k + i));

// le barche: nome, disegno, 🍖 di quanto spinge il polpettone quando affonda, 🎯 fin dove arriva, 🧆 quante polpette a turno, ❤️ vite, cosa fa
const NAVI = {
  canotto: ['Insalatiera', '🥗', 2, 1, 1, 4, 'Peschi <b>tre carte</b> invece di due'],
  unicorno: ['Ciotola', '🥣', 2, 2, 2, 4, ''],
  fenicottero: ['Padella', '🍳', 1, 3, 2, 2, 'Le polpette tolgono <b>una vita in più</b>'],
  ciambella: ['Ciambella', '🍩', 1, 2, 2, 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  veliero: ['Cartoccio di patatine', '🍟', 2, 3, 1, 4, 'Butta due carte: <b>una polpetta in più</b>. Quante volte vuoi'],
  balena: ['Pentolone', '🥘', 2, 2, 1, 5, ''],
  papera: ['Tazzina', '☕', 1, 1, 3, 3, ''],
  materassino: ['Tramez\u00ADzino', '🥪', 1, 2, 1, 3, 'Una volta per turno butta una carta e <b>riprendi una vita</b>'],
  tartaruga: ['Panino', '🍔', 2, 1, 2, 4, ''],
  avocado: ['Avocado', '🥑', 1, 2, 1, 4, 'A fine turno tieni <b>sette carte</b> invece di cinque'],
  cigno: ['Foglia d\'insalata', '🥬', 2, 3, 2, 3, ''],
  banana: ['Banana', '🍌', 2, 2, 3, 3, ''],
  pizza: ['Fetta di pizza', '🍕', 1, 2, 2, 3, 'Quando ci sali <b>peschi due carte</b>'],
  isola: ['Ananas', '🍍', 3, 2, 2, 5, 'Qui <b>la vespa</b> non ci viene']
};
// la ciurma: nome, disegno, con quale barca cominci, cosa sai fare. Sono gli invitati di Guerra di polpette. Pizza e ananas non sono di nessuno: si trovano a bordo pentola
const TIPI = {
  bomba: ['Il Cannoniere', '💪', 'canotto', 'Tira <b>una polpetta in più</b> per turno, e la seconda toglie <b>una vita in più</b>'],
  crema: ['La Sposa', '👰', 'avocado', 'Contro di lei <b>le carte 📌 degli altri</b> non valgono'],
  tuffi: ['Il Giocoliere', '🤹', 'cigno', 'Butta <b>due carte</b> qualsiasi, e valgono una <b>Polpetta</b>'],
  barba: ['Zia Assunta', '👵', 'veliero', 'Quando perde vite <b>pesca una carta</b>, una volta nel turno di ognuno'],
  bagnina: ['Lo Schizzi\u00ADnoso', '🤢', 'ciambella', 'Le carte con <b>🧀</b> degli altri non gli fanno niente'],
  squalo: ['Occhio di falco', '🦅', 'balena', 'Una volta per turno butta <b>due carte</b>: uno a portata perde una vita e <b>non può schivare</b>'],
  offesa: ['La Vendica\u00ADtiva', '😾', 'unicorno', 'Quando affonda tira subito <b>una polpetta</b> a chi vuole'],
  goloso: ['Il Goloso', '😋', 'papera', 'Ogni volta che prende una fetta di pane <b>pesca due carte</b>'],
  sdraio: ['Il Ritardatario', '⏰', 'materassino', 'Se nel suo turno non tira polpette, alla fine <b>pesca una carta</b>'],
  polmoni: ['Lo Zio Grosso', '🐻', 'tartaruga', 'Le sue barche hanno <b>una vita in più</b>'],
  lontra: ['Il Cuginetto', '👦', 'fenicottero', 'Quando colpisce uno con una polpetta <b>gli ruba una carta</b>'],
  vicino: ['La Vicina', '🧐', 'banana', 'Le sue polpette arrivano <b>un posto più lontano</b>']
};
T.data.pirati = { RUOLI, QUANTI, SEGNI, CARTE, MAZZO, NAVI, TIPI };
}
