{
// Duello stellare (fino alla 0.71.0 era Duello di polpette): carte e personaggi. Meccanica come nella scatola vera, due mazzi da quaranta carte e dodici personaggi a testa, più i
// traditori (docs/espansioni.md, punto 3). Nomi, persone e disegni sono quelli di Canaglie dello spazio: stessa famiglia. Una carta è
// tipo (due lettere) + segno (q p z e) + numero + mazzo. Le chiavi sono quelle della prima versione: le partite salvate continuano.
const LATI = {
  n: { nome: 'Guardie', icona: '🛡️', vince: 'Vincono le Guardie!', via: 'in infermeria', colore: 'lilac' },
  p: { nome: 'Canaglie', icona: '👾', vince: 'Vincono le Canaglie!', via: 'in prigione', colore: 'orange' },
  z: { nome: 'Traditori', icona: '😈', vince: 'Vincono i Traditori!', via: 'nello spazio', colore: 'mint' }
};
// quando si gira una carta: 🍀 tre volte su otto, 🛡️ e 🪼 una su quattro, 💥 una su otto
const SEGNI = { q: '🍀', p: '🛡️', z: '🪼', e: '💥' };
// tipo: r uno sparo (uno per turno), m un'azione, b un oggetto che resta, v una sorpresa: resta e si usa dal turno dopo.
// In fondo: c è un colpo, s è una schivata, a vale anche da dietro, t si può cambiare quando a uno resta un personaggio solo. \u00AD: dove va a capo
const CARTE = {
  ga: ['Saetta', '⚡', 'r', '', 'c'],
  bt: ['Cannone a ioni', '📡', 'r', 'Se lo schivano, fai buttare <b>un oggetto</b> 📌 a uno che sta davanti', 'c'],
  ci: ['Pistola tripla', '🔫', 'r', 'Se la schivano, devono buttare <b>un\'altra carta</b>', 'c'],
  pr: ['Raffica', '💨', 'r', 'Un colpo <b>per ogni oggetto</b> 📌 che ha chi la prende', 'c'],
  bo: ['Fucile laser', '🔫', 'r', 'Se lo schivano <b>peschi una carta</b>', 'c'],
  to: ['Pistola laser', '🔫', 'r', 'Se la schivano, chi hai davanti riprende <b>un cuore</b>', 'c'],
  pi: ['Onda d\'urto', '🌊', 'r', 'Se la schivano, <b>si scambiano di posto</b> i tuoi o i loro', 'c'],
  me: ['Cannone lunare', '🌙', 'r', 'Arriva anche a <b>chi sta dietro</b>', 'c'],
  pe: ['Chiave inglese', '🔧', 'm', 'Un colpo che <b>non conta</b> come sparo', 'c'],
  pz: ['Pistola da taschino', '🔫', 'm', 'Un colpo che non conta come sparo, ma si schiva buttando <b>una carta qualunque</b>', 'c'],
  tu: ['Pioggia di saette', '🌩️', 'm', 'Un colpo <b>a tutti</b>, tranne a chi hai davanti', 'c'],
  sp: ['Spostati!', '🔄', 'm', '<b>Si scambiano di posto</b> i tuoi due, o i loro', 't'],
  sc: ['Schivata', '🤸', 'm', 'Arriva un colpo? <b>Lo schivi</b>. Si gioca quando serve', 's'],
  om: ['Specchio', '🪞', 'm', 'Schivi il colpo, e <b>torna</b> a chi sta davanti dagli altri', 's'],
  mr: ['Medicina', '💊', 'm', 'I tuoi due riprendono <b>un cuore</b> a testa', ''],
  ca: ['Pasticca verde', '🟢', 'm', 'Uno va a <b>tre cuori</b>, che ne abbia di più o di meno', ''],
  bf: ['Duello', '🤺', 'm', 'A turno si butta <b>un colpo</b>. Il primo che non può perde un cuore', ''],
  cn: ['Arrivano i robot!', '🤖', 'm', 'Per ognuno, tranne chi hai davanti: si butta <b>un colpo</b>, o perde un cuore', ''],
  ba: ['Bottino', '💰', 'm', 'Quattro carte scoperte: ne prendete <b>una a testa</b>, due volte', ''],
  di: ['Calamita', '🧲', 'm', 'Rubi una carta a caso <b>dalla mano</b>, o fai buttare <b>un oggetto</b> 📌', ''],
  sq: ['Seque\u00ADstrato!', '✋', 'm', 'Prendi in mano <b>un oggetto</b> 📌, loro o tuo', ''],
  bs: ['Scorta', '📦', 'm', 'Guardi tre carte e <b>ne tieni due</b>', ''],
  pn: ['Tessera d\'oro', '💳', 'b', 'Chi ce l\'ha sta davanti? Peschi <b>una carta in più</b> a turno', ''],
  po: ['Asteroide', '🪨', 'b', 'Arriva un colpo? Si gira una carta: con 🛡️ è <b>schivato</b>', ''],
  sn: ['Radio di bordo', '📻', 'b', 'Quando gli altri si scambiano di posto <b>peschi una carta</b>. Vale anche da dietro', 'at'],
  bi: ['Bomba a tempo', '💣', 'b', 'A inizio turno si gira una carta: con 💥 scoppia, <b>tre cuori</b> in meno. Se no passa a chi sta dietro dagli altri', 'a'],
  za: ['Medusa spaziale', '🪼', 'b', 'A inizio turno si gira una carta: con 🪼 chi ce l\'ha perde <b>un cuore</b>. Vale anche da dietro', 'a'],
  do: ['Porta girevole', '🌀', 'b', 'A ogni inizio turno i due <b>si scambiano di posto</b>', 'at'],
  ma: ['Pistola veloce', '🔫', 'b', 'Chi ce l\'ha sta davanti? Fai <b>quanti spari vuoi</b>', ''],
  cp: ['Casco d\'oro', '👑', 'b', 'Arriva un colpo? <b>Butti il casco</b> e lo schivi, anche da dietro', ''],
  bn: ['Telescopio', '🔭', 'b', 'Chi ce l\'ha sta davanti? I tuoi colpi arrivano anche a <b>chi sta dietro</b>', 't'],
  // i traditori
  cr: ['Capriola', '🤾', 'm', 'Schivi il colpo e <b>peschi una carta</b>', 's'],
  pv: ['Presa al volo', '🤲', 'm', 'Schivi il colpo. Se era uno sparo, <b>la carta è tua</b>', 's'],
  ra: ['Pugno spaziale', '👊', 'm', 'Vale come <b>colpo</b> o come <b>schivata</b>. Non conta come sparo', 'cs'],
  pu: ['Sabotag\u00ADgio', '🔧', 'm', 'Fai buttare un oggetto 📌 <b>a chi hai davanti</b>, uno a chi sta davanti <b>dagli altri</b>, o tutti e due', ''],
  gt: ['Un robot!', '🤖', 'm', 'Per ognuno <b>dei loro</b>: buttano un colpo, o perde un cuore', ''],
  pt: ['Palla di fuoco', '🔥', 'm', 'A turno si butta <b>una schivata</b>. Il primo che non può perde un cuore', ''],
  st: ['Starnuto stellare', '🤧', 'm', 'Fai volare via <b>un oggetto</b> 📌 di uno che sta davanti, <b>una carta</b> dalla mano degli altri, o tutti e due', ''],
  qu: ['Gravità zero', '🥴', 'm', 'Si scambiano di posto <b>i tuoi, i loro o tutti</b>', 't'],
  pg: ['Pacco spaziale', '🎁', 'm', 'Peschi <b>due carte</b>, dal tuo mazzo o da quello degli altri', ''],
  fr: ['Disco volante', '🛸', 'r', '<b>Peschi subito</b> una carta', 'c'],
  av: ['Saetta gelata', '❄️', 'r', 'Chi la prende non può usare <b>né gli oggetti né la sua dote</b>', 'c'],
  an: ['Saettone', '🌩️', 'r', 'Toglie <b>due cuori</b> a chi ne ha quattro o più', 'c'],
  pa: ['Saettina', '✨', 'r', 'Dopo puoi fare <b>un altro sparo</b>', 'c'],
  yo: ['Saetta con l\'elastico', '➰', 'r', 'Se la schivano <b>ti torna in mano</b>', 'c'],
  pl: ['Saetta doppia', '⚡', 'r', 'Si schiva solo buttando <b>un altro colpo</b>', 'c'],
  cg: ['Cagnolino robot', '🐶', 'b', 'Quando chi ce l\'ha passa davanti, <b>morde</b>: un colpo che si schiva con una carta qualunque', ''],
  sa: ['Dietro la luna', '🌘', 'b', 'Se non hai carte in mano, <b>nessun colpo</b> prende chi ce l\'ha', ''],
  cc: ['Saetta infallibile', '🎯', 'v', 'Un colpo, anche a <b>chi sta dietro</b>. E peschi una carta', 'c'],
  dg: ['Doppio colpo', '✌️', 'v', 'Un colpo. Se lo schivano, <b>va anche all\'altro</b>', 'c'],
  bb: ['Esplosione stellare', '💥', 'v', 'Un colpo. Se va a segno, perdono un cuore <b>tutti e due</b>', 'c'],
  mo: ['Corazza a specchio', '🪞', 'v', 'Arriva un colpo? <b>Lo schivi</b>, e peschi una carta', 's'],
  re: ['Rottami', '⚙️', 'v', 'Prendi <b>l\'ultima carta</b> buttata', ''],
  am: ['Borraccia', '🧴', 'v', 'Si gira una carta: chi hai davanti riprende <b>un cuore</b>, con 🍀 due', '']
};
// quante copie. I segni: su otto carte tre 🍀, due 🛡️, due 🪼, una 💥
let giro = 0; const mazzo = (l, x) => Object.entries(l).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => k + 'qpqzqpze'[giro++ % 8] + i + x));
const MAZZI = {
  n: mazzo({ ga: 1, bt: 2, ci: 2, pr: 2, pi: 2, me: 2, pz: 4, tu: 1, sp: 4, sc: 5, om: 1, ca: 1, bf: 1, cn: 1, ba: 1, sq: 2, bs: 2, pn: 1, po: 1, do: 1, ma: 1, cp: 1, bn: 1 }, 'n'),
  p: mazzo({ ga: 5, bt: 1, bo: 2, to: 2, pi: 2, pe: 3, sp: 1, sc: 7, mr: 1, bf: 1, cn: 1, ba: 1, di: 4, bs: 1, po: 1, sn: 2, bi: 1, za: 1, ma: 1, cp: 1, bn: 1 }, 'p'),
  zn: mazzo({ cr: 2, pv: 1, ra: 1, mo: 1, fr: 1, av: 1, pl: 1, an: 1, cc: 1, dg: 1, pu: 1, gt: 1, qu: 1, pg: 1, am: 1, re: 1, cg: 1, sa: 1, pt: 1 }, 'x'),
  zp: mazzo({ cr: 1, pv: 1, ra: 2, mo: 1, pa: 2, yo: 2, an: 1, fr: 1, bb: 1, st: 1, gt: 1, qu: 1, pg: 1, am: 1, re: 1, cg: 1, pt: 1 }, 'y')
};

// nome, disegno, cuori, cosa sa fare; 1: vale anche da dietro
const PERS = {
  n: {
    spina: ['La Vendi\u00ADcativa', '😾', 4, 'Quando perde un cuore, ma non l\'ultimo, parte <b>un colpo</b> contro chi sta davanti dagli altri'],
    giocoliera: ['La Due Teste', '👯', 5, 'I colpi le valgono come <b>schivate</b>, e le schivate come <b>saette</b>'],
    cartomante: ['L\'Indovina', '🔮', 4, 'Quando si gira una carta <b>se ne girano due</b>: vale la migliore per te', 1],
    ficcanaso: ['L\'Assicu\u00ADratore', '🧾', 4, 'Quando un altro esce dal gioco <b>peschi due carte</b>'],
    coccole: ['Mamma Robot', '🤗', 5, 'Può perdere i cuori <b>al posto dell\'altro</b>, mai l\'ultimo', 1],
    roccia: ['Capitana Cica\u00ADtrice', '🧑‍🚀', 4, 'Quando gli altri le tolgono un cuore <b>peschi una carta</b>'],
    spiona: ['La Vedetta', '🔭', 4, 'Quando gli altri si scambiano di posto <b>peschi una carta</b>'],
    fortuna: ['Il Pilota Fortunato', '🍀', 5, 'La seconda carta che peschi si vede: con 🍀 <b>ne peschi una</b> anche dal mazzo degli altri'],
    mira: ['Il Canno\u00ADniere', '💪', 4, 'Per schivare i suoi spari bisogna buttare anche <b>un\'altra carta</b>'],
    sprint: ['L\'Atleta Lunare', '🏐', 4, 'Fai <b>uno sparo in più</b> per turno', 1],
    gelosa: ['Lo Spinoso', '🦔', 4, 'Ti toccano la mano o i suoi oggetti? Parte <b>un colpo</b> contro chi hanno davanti'],
    testarda: ['La Testarda', '🐏', 4, 'Quando schivano un suo colpo <b>peschi una carta</b>']
  },
  p: {
    spendaccione: ['La Speri\u00ADcolata', '🏍️', 4, 'Una volta per turno, se non hai carte in mano, <b>ne peschi due</b>'],
    pigliatutto: ['Il Rotta\u00ADmaio', '🔧', 4, 'Quando uno esce dal gioco ti prendi <b>due carte</b>: dalla sua mano o fra i suoi oggetti'],
    collezionista: ['Il Rigat\u00ADtiere', '🧳', 4, 'Una volta per turno butta un suo oggetto 📌 e <b>peschi due carte</b>'],
    gemelli: ['Il Bocca\u00ADlarga', '😮', 4, 'Peschi <b>tre carte</b> invece di due'],
    spilungone: ['Lo Spilungone', '🦒', 4, 'Le tue carte arrivano <b>a tutti</b>, anche a chi sta dietro'],
    copiona: ['Il Pappa\u00ADgallo Robot', '🦜', 4, 'Una volta per turno butti una carta e <b>rifai l\'azione</b> in cima agli scarti'],
    ninja: ['Il Roccioso', '🪨', 4, 'A ogni colpo gira una carta del mazzo degli altri: con 🛡️ lo schiva e <b>lo rimanda indietro</b>'],
    rancorosa: ['Il Folletto di Marte', '👽', 4, 'Quando gli altri gli tolgono un cuore, <b>perdono una carta</b> a caso dalla mano'],
    curioso: ['Il Contrab\u00ADbandiere', '🕵️', 4, 'Una volta per turno butti una carta, ne guardi due, una tua e una degli altri, e <b>ne tieni una</b>'],
    terremoto: ['Il Terremoto', '🌪️', 4, 'Può sparare <b>ogni carta</b> come se fosse una saetta'],
    razzo: ['Il Razzo', '🚀', 4, 'Quando passa davanti, parte <b>un colpo</b> contro chi sta dietro dagli altri'],
    peste: ['Il Quattro Braccia', '👾', 4, 'Fai <b>quanti spari vuoi</b>']
  },
  zn: {
    faidate: ['Il Collau\u00ADdatore', '🧪', 3, 'Una volta per turno, quando usi una sorpresa ⏳, <b>peschi una carta</b>', 1],
    tirchio: ['Il Tirchio', '💰', 3, 'Quando gli altri ti fanno buttare o ti prendono una carta, <b>ne peschi una</b>'],
    fretta: ['La Fulminea', '⚡', 3, 'Una volta per turno usa una sorpresa ⏳ <b>appena messa</b>'],
    maga: ['Il Gioco\u00ADliere', '🤹', 3, 'Butta un suo oggetto 📌: vale come <b>saetta</b> o come <b>schivata</b>, e peschi una carta'],
    mercatino: ['Mister Tentacoli', '🐙', 3, 'Invece di pescare può prendere <b>un oggetto</b> 📌 di chi sta davanti'],
    regalo: ['Il Postino Stellare', '📦', 3, 'Quando entra in gioco <b>peschi tre carte</b>, dai mazzi che vuoi', 1]
  },
  zp: {
    tasche: ['La Formica Spaziale', '🐜', 3, 'A fine turno puoi tenere <b>sei carte</b>', 1],
    schizzinoso: ['Il Gelati\u00ADnoso', '🫠', 3, 'Guardi ogni carta che peschi: se non ti piace <b>la butti e prendi l\'altra</b>', 1],
    cuffie: ['La Princi\u00ADpessa Cometa', '💅', 3, 'Se hai carte in mano, le <b>azioni</b> degli altri non le fanno niente'],
    ballerina: ['L\'Acrobata Lunare', '🤸', 3, 'Quando i tuoi si scambiano di posto, puoi far <b>scambiare anche i loro</b>', 1],
    casque: ['L\'Acrobata Volante', '🕺', 4, 'Come l\'Acrobata Lunare, ma solo <b>quando passa davanti lui</b>'],
    bis: ['Il Muta\u00ADforma', '🎭', 3, 'Una volta per turno, usata una sorpresa ⏳, butti un\'altra carta e <b>la rifai</b>']
  }
};
T.data.duello = { LATI, SEGNI, CARTE, MAZZI, PERS };
}
