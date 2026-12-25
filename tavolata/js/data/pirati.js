{
// Pirati in piscina: ruoli, carte, gonfiabili e bagnanti. Meccanica e totali come nella scatola vera (72 carte, 14 navi, 12 capitani, 9 ruoli);
// cosa dice il regolamento e cosa è nostro: docs/espansioni.md, punto 3. Ambientazione, nomi, testi e disegni nostri. Una carta è tipo (due lettere) + un numero.
const RUOLI = {
  y: ['Capo dei Gialli', '👑', 'Vinci se il cocomero arriva alla <b>riva gialla</b>. Sanno tutti chi sei: hai <b>un\'aria in più</b>, due se siete almeno in sette. Se ti sgonfi il cocomero si sposta di <b>uno in più</b>'],
  g: ['Giallo', '💛', 'Sei coi Gialli: il cocomero deve arrivare alla <b>riva gialla</b>'],
  z: ['Capo dei Blu', '🔱', 'Vinci se il cocomero arriva alla <b>riva blu</b>. Se ti sgonfi il cocomero si sposta di <b>uno in più</b>'],
  b: ['Blu', '💙', 'Sei coi Blu: il cocomero deve arrivare alla <b>riva blu</b>'],
  p: ['Pirata', '🏴‍☠️', 'Giochi <b>da solo</b>. Vinci con <b>quattro gelati</b>, o se alla fine il cocomero è <b>al centro</b>'],
  h: ['Pirata giallo', '🐥', 'Sembri un Giallo ma giochi <b>da solo</b>. Vinci con <b>quattro gelati</b>, o se alla fine il cocomero è <b>al centro</b>'],
  k: ['Pirata blu', '🐬', 'Sembri un Blu ma giochi <b>da solo</b>. Vinci con <b>quattro gelati</b>, o se alla fine il cocomero è <b>al centro</b>']
};
// chi c'è, quanti gelati al bar e a quanti passi sono le rive, come nella scatola
const QUANTI = { 4: ['yzhk', 7, 5], 5: ['yzbgp', 7, 5], 6: ['yzbghk', 8, 6], 7: ['yzbbggp', 9, 6], 8: ['yzbbgghk', 10, 6] };
const SEGNI = { a: ['💧', 'goccia'], s: ['☀️', 'sole'], c: ['🐚', 'conchiglia'], m: ['⭐', 'stella'] };

const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2a0f12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
// tipo: w un gavettone, r solo per rispondere, wr e ar tutti e due, a si gioca e si butta, p resta davanti a te. Il segno, quante copie. \u00AD: dove il nome va a capo
const CARTE = {
  ga: ['Gavet\u00ADtone', '💦', 'w', 'a', 18, 'Tira un <b>gavettone</b> a chi è a portata: perde un\'aria'],
  pl: ['Pistola ad acqua', '🔫', 'wr', 'm', 5, 'Un <b>gavettone</b> a chi è a <b>un posto</b> da te. Oppure <b>lo schivi</b>, quando lo tirano a te'],
  tu: ['Tuffo', '🤿', 'r', 'a', 7, '<b>Schivi</b> un gavettone, o una carta con ☀️ giocata contro di te'],
  ri: ['Palla da spiaggia', '🏐', 'r', 'c', 2, '<b>Schivi</b>, e il gavettone <b>torna a chi l\'ha tirato</b>, da qualsiasi distanza'],
  bu: ['Asciuga\u00ADmano', svg('<path d="M18 22h64v44H18z" fill="#fff8ef"/><path d="M18 37h64M18 51h64" stroke="#e8341f"/><path d="M26 66v10M42 66v10M58 66v10M74 66v10"/>'), 'ar', 's', 4, '<b>Schivi</b> un gavettone. Oppure, nel tuo turno, <b>butti una carta 📌</b> di chi vuoi'],
  oc: ['Occhialini', '🥽', 'p', 'a', 3, 'I tuoi gavettoni arrivano <b>un posto più lontano</b>'],
  om: ['Ombrel\u00ADlone', '⛱️', 'p', 'c', 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  po: ['Palloncini giganti', '🎈', 'p', 'a', 3, 'I tuoi gavettoni tolgono <b>un\'aria in più</b>'],
  sa: ['Salva\u00ADgente', svg('<circle cx="50" cy="50" r="27" fill="none" stroke-width="28"/><circle cx="50" cy="50" r="27" fill="none" stroke="#fff8ef" stroke-width="17"/><path d="M50 14v18M50 68v18M14 50h18M68 50h18" stroke="#e8341f" stroke-width="15" stroke-linecap="butt"/>'), 'p', 'c', 4, 'Lo butti al posto di <b>un\'aria</b> persa per un gavettone'],
  me: ['Merenda', '🥪', 'a', 'a', 3, 'Peschi <b>due carte</b>'],
  bf: ['Buffet', '🍓', 'a', 'a', 2, 'Si gira <b>una carta a testa</b>: ognuno ne prende una, cominci tu'],
  so: ['Un soffio di qua', '🌬️', 'a', 's', 2, 'Uno, anche tu, dà <b>un\'aria</b> a chi dici tu. Mai l\'ultima'],
  da: ['Dammi qua!', '🧲', 'a', 's', 2, 'Prendi <b>una carta 📌</b> di un altro: adesso è davanti a te'],
  ma: ['Mani bagnate', '🖐️', 'a', 's', 3, '<b>Rubi una carta</b> a caso dalla mano di uno a portata'],
  co: ['Il cocco\u00ADdrillo', '🐊', 'a', 's', 2, 'Morde chi vuoi, anche lontano: <b>due arie</b> in meno'],
  on: ['Onda gigante', '🌊', 'a', 's', 2, 'Tutti insieme: ognuno <b>passa una carta</b> a chi viene dopo'],
  or: ['Tiraglielo tu!', '👉', 'a', 's', 2, 'Scegli uno: tira <b>lui</b> un gavettone, <b>a chi dici tu</b>. Se si sgonfia, il gelato è tuo'],
  te: ['Tempo\u00ADrale', '⛈️', 'a', 's', 1, 'Tutti gli altri buttano una carta con <b>💧</b>, o perdono un\'aria'],
  ap: ['Gara di apnea', '😤', 'a', 'm', 2, 'Sfidi uno: a turno buttate una carta con <b>💧</b>, comincia lui. Chi smette perde <b>un\'aria</b>'],
  ve: ['La vespa', '🐝', 'a', 'm', 2, 'Peschi una carta e mandi <b>la vespa</b> su un gonfiabile']
};
const MAZZO = Object.entries(CARTE).flatMap(([k, c]) => Array.from({ length: c[4] }, (_, i) => k + i));

// i gonfiabili: nome, disegno, 🍉 di quanto spinge il cocomero quando si sgonfia, 🎯 fin dove arriva, 💦 quanti gavettoni a turno, 💨 aria, cosa fa
const NAVI = {
  canotto: ['Canotto', '🛶', 2, 1, 1, 4, 'Peschi <b>tre carte</b> invece di due'],
  unicorno: ['Unicorno', '🦄', 2, 2, 2, 4, ''],
  fenicottero: ['Fenicot\u00ADtero', '🦩', 1, 3, 2, 2, 'I gavettoni tolgono <b>un\'aria in più</b>'],
  ciambella: ['Ciambella', '🍩', 1, 2, 2, 3, 'Per gli altri sei <b>un posto più lontano</b>'],
  veliero: ['Veliero', '⛵', 2, 3, 1, 4, 'Butta due carte: <b>un gavettone in più</b>. Quante volte vuoi'],
  balena: ['Balena', '🐋', 2, 2, 1, 5, ''],
  papera: ['Papera', '🦆', 1, 1, 3, 3, ''],
  materassino: ['Materas\u00ADsino', svg('<rect x="12" y="24" width="76" height="52" rx="12" fill="#5aa9ff"/><path d="M34 26v48M50 26v48M66 26v48" stroke="#2c6fc0"/>'), 1, 2, 1, 3, 'Una volta per turno butta una carta e <b>riprendi un\'aria</b>'],
  tartaruga: ['Tartaruga', '🐢', 2, 1, 2, 4, ''],
  avocado: ['Avocado', '🥑', 1, 2, 1, 4, 'A fine turno tieni <b>sette carte</b> invece di cinque'],
  cigno: ['Cigno', '🦢', 2, 3, 2, 3, ''],
  banana: ['Banana', '🍌', 2, 2, 3, 3, ''],
  pizza: ['Fetta di pizza', '🍕', 1, 2, 2, 3, 'Quando ci sali <b>peschi due carte</b>'],
  isola: ['Isola con la palma', '🏝️', 3, 2, 2, 5, 'Qui <b>la vespa</b> non ci viene']
};
// chi sei: nome, disegno, con quale gonfiabile cominci, cosa sai fare. Pizza e isola non sono di nessuno: si trovano a bordo vasca
const TIPI = {
  bomba: ['Zio Bomba', '💣', 'canotto', 'Tira <b>un gavettone in più</b> per turno, e il secondo toglie <b>un\'aria in più</b>'],
  crema: ['Zia Crema solare', '🧴', 'avocado', 'È tutta scivolosa: contro di lei <b>le carte 📌 degli altri</b> non valgono'],
  tuffi: ['Il Cugino dei tuffi', '🤸', 'cigno', 'Butta <b>due carte</b> qualsiasi, e valgono un <b>Gavettone</b>'],
  barba: ['Nonno Barbablù', '🧔', 'veliero', 'Quando perde aria <b>pesca una carta</b>, una volta nel turno di ognuno'],
  bagnina: ['L\'Ex bagnina', '🥇', 'ciambella', 'Le carte con <b>☀️</b> degli altri non le fanno niente'],
  squalo: ['Il Cognato squalo', '🦈', 'balena', 'Una volta per turno butta <b>due carte</b>: uno a portata perde un\'aria e <b>non può schivare</b>'],
  offesa: ['La Nipote offesa', '😠', 'unicorno', 'Quando si sgonfia tira subito <b>un gavettone</b> a chi vuole'],
  goloso: ['Il Goloso', '🍦', 'papera', 'Ogni volta che prende un gelato <b>pesca due carte</b>'],
  sdraio: ['Nonna Sdraio', '👵', 'materassino', 'Se nel suo turno non tira gavettoni, alla fine <b>pesca una carta</b>'],
  polmoni: ['Zio Polmoni', '😮', 'tartaruga', 'I suoi gonfiabili hanno <b>un\'aria in più</b>'],
  lontra: ['La Cugina lontra', '🦦', 'fenicottero', 'Quando colpisce uno con un gavettone <b>gli ruba una carta</b>'],
  vicino: ['Il Vicino curioso', '🔭', 'banana', 'I suoi gavettoni arrivano <b>un posto più lontano</b>']
};
T.data.pirati = { RUOLI, QUANTI, SEGNI, CARTE, MAZZO, NAVI, TIPI };
}
