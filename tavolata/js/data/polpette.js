{
// Canaglie dello spazio (fino alla 0.71.0 era Guerra di saette: le chiavi sono quelle di allora): ruoli, carte, personaggi ed eventi. Meccanica e quantità come nella scatola vera (docs/espansioni.md,
// punto 3); ambientazione, nomi, testi e disegni nostri. Una carta è tipo (due lettere) + seme (c q f p) + valore (2-14).
// i ruoli: nome, disegno, cosa deve fare
const RUOLI = {
  f: ['Comandante', '🧑‍✈️', 'Elimina le <b>Canaglie</b> e il <b>Traditore</b>. Sanno tutti chi sei'],
  a: ['Guardia', '🛡️', 'Proteggi il <b>Comandante</b>, senza dire chi sei. Vinci con lui'],
  i: ['Canaglia', '👾', 'Elimina il <b>Comandante</b>, insieme alle altre Canaglie'],
  g: ['Traditore', '😈', 'Resta <b>l\'ultimo</b>. Prima via tutti gli altri, poi il Comandante']
};
// quanti di ogni ruolo, come nella scatola (in 3 è una variante a parte)
const QUANTI = { 4: 'fgii', 5: 'fgiia', 6: 'fgiiia', 7: 'fgiiiaa', 8: 'fggiiiaa' };
const SEMI = { c: ['♥', 'cuori'], q: ['♦', 'quadri'], f: ['♣', 'fiori'], p: ['♠', 'picche'] };

// \u00AD nei nomi: dove vanno a capo se non ci stanno
// tipo: m si gioca e si butta, b resta davanti, a arma (resta davanti: quanto lontano arriva), v si prepara: vale dal turno dopo
const CARTE = {
  po: ['Saetta', '⚡', 'm', 'Sparala a uno <b>a portata</b>: se non la schiva perde una vita. Una sola per turno'],
  sc: ['Schivata', '🤸', 'm', 'Ti sparano? Con questa la <b>schivi</b>. Si gioca quando serve'],
  to: ['Medicina', '💊', 'm', 'Riprendi <b>una vita</b>. Se stai per uscire si usa da sola. In due non vale'],
  ru: ['Calamita', '🧲', 'm', '<b>Ruba una carta</b> a uno a distanza 1'],
  sp: ['Sabotaggio', '🔧', 'm', 'Fai <b>buttare una carta</b> a chi vuoi'],
  di: ['Scorta', '📦', 'm', 'Pesca <b>due</b> carte'],
  fr: ['Scorta grossa', '🚚', 'm', 'Pesca <b>tre</b> carte'],
  pi: ['Pioggia di saette', '🌩️', 'm', 'Una saetta a <b>tutti gli altri</b>'],
  du: ['Duello', '🤺', 'm', 'Sfida chi vuoi: una saetta a testa, a turno. Chi non ne ha più <b>perde una vita</b>'],
  na: ['Arrivano i robot', '🤖', 'm', 'Tutti gli altri buttano una <b>saetta</b>, o perdono una vita'],
  bu: ['Bottino', '💰', 'm', 'Una carta a testa sul tavolo: <b>ognuno ne sceglie una</b>, cominci tu'],
  br: ['Bar della stazione', '🍹', 'm', '<b>Tutti</b> riprendono una vita'],
  om: ['Asteroide', '🪨', 'b', 'Ti ripara: quando ti sparano si gira una carta, e col <b>♥ è schivata</b>'],
  bo: ['Bomba a tempo', '💣', 'b', 'Passa di mano a ogni turno. Se esce un <b>♠ da 2 a 9</b> scoppia: tre vite in meno'],
  ba: ['In cella', '🔒', 'b', 'Mettila davanti a uno: senza un <b>♥</b> salta il turno. Non al Comandante'],
  se: ['Nebulosa', '🌫️', 'b', 'Gli altri ti vedono <b>più lontano di 1</b>'],
  oc: ['Telescopio', '🔭', 'b', 'Tu vedi gli altri <b>più vicini di 1</b>'],
  ca: ['Pistola veloce', '🔫', 'a', 'Arriva a <b>1</b>, ma spari <b>quante saette vuoi</b>', 1],
  cu: ['Pistola laser', '🔫', 'a', 'Le tue saette arrivano a distanza <b>2</b>', 2],
  fi: ['Fucile laser', '🔫', 'a', 'Le tue saette arrivano a distanza <b>3</b>', 3],
  rc: ['Cannone a ioni', '📡', 'a', 'Le tue saette arrivano a distanza <b>4</b>', 4],
  ct: ['Cannone lunare', '🌙', 'a', 'Le tue saette arrivano a distanza <b>5</b>', 5],
  // Nuovi mondi
  ss: ['Schivata con stile', '🕺', 'm', 'Schivi, e <b>peschi una carta</b>. Si gioca quando serve'],
  tf: ['Pugno spaziale', '👊', 'm', 'Colpisce uno a distanza <b>1</b>. Non conta come saetta del turno'],
  bi: ['Radar', '📡', 'b', 'Tu vedi gli altri <b>più vicini di 1</b>'],
  st: ['Dietro la luna', '🌘', 'b', 'Gli altri ti vedono <b>più lontano di 1</b>'],
  ll: ['Colpo lungo', '🎯', 'm', 'Butti anche un\'altra carta: colpisce <b>chi vuoi</b>, a ogni distanza'],
  tt: ['Tempesta solare', '🌞', 'm', 'Butti anche un\'altra carta: <b>tutti gli altri</b> ne perdono una'],
  ml: ['Calamita gigante', '🧲', 'm', 'Butti anche un\'altra carta: ne <b>rubi una a chi vuoi</b>'],
  bt: ['Doppia dose', '💉', 'm', 'Butti anche un\'altra carta: riprendi <b>due vite</b>'],
  oi: ['Offro io', '🥤', 'm', 'Butti anche un\'altra carta: <b>chi vuoi</b> riprende una vita, anche tu'],
  vl: ['Corazza a specchio', '🪞', 'v', 'Schivi, e <b>peschi una carta</b>'],
  fg: ['Saetta infallibile', '🎯', 'v', 'Colpisce <b>chi vuoi</b>, a ogni distanza'],
  ga: ['Cagnolino robot', '🐶', 'v', 'Fai <b>buttare una carta</b> a chi vuoi'],
  ge: ['Borraccia', '🧴', 'v', 'Riprendi <b>una vita</b>'],
  cr: ['Raggio traente', '🛸', 'v', '<b>Ruba una carta</b> a chi vuoi'],
  ce: ['Pistola da taschino', '🔫', 'v', 'Colpisce uno a distanza <b>1</b>, e peschi una carta'],
  fo: ['Esplosione stellare', '💥', 'v', 'Colpisce <b>tutti gli altri</b>'],
  pa: ['Corazza', '🛡️', 'v', '<b>Schivi</b>'],
  pl: ['Chiave inglese', '🔧', 'v', 'Colpisce uno a distanza <b>1</b>'],
  pe: ['Pistola tripla', '🔫', 'v', 'Colpisce uno <b>a portata</b>. Non conta come saetta del turno'],
  co: ['Razzo postale', '🚀', 'v', 'Pesca <b>tre</b> carte'],
  cp: ['Casco da astronauta', '👨‍🚀', 'v', '<b>Schivi</b>'],
  cc: ['Casco d\'oro', '👑', 'v', '<b>Schivi</b>'],
  // Il lato oscuro
  sf: ['Saetta doppia', '⚡', 'm', 'Colpisce uno a portata <b>e uno accanto a lui</b>. Conta come saetta del turno'],
  mi: ['Saettone', '🌩️', 'm', 'Giocalo insieme a una <b>Saetta</b>: se colpisce toglie <b>due vite</b>'],
  th: ['Disco volante', '🛸', 'm', 'Colpisce uno fino a distanza <b>2</b>. Non conta come saetta del turno'],
  bd: ['Tassa galattica', '💶', 'm', 'Tutti gli altri buttano <b>due carte</b>, o perdono una vita'],
  pk: ['Carte in tavola', '🃏', 'm', 'Tutti gli altri buttano una carta. Se non c\'è <b>nessun asso</b>, ne prendi due'],
  tr: ['Buco nero', '🕳️', 'm', 'Ognuno butta una carta e <b>ne pesca due</b>. Anche tu'],
  ug: ['Tubetto di pappa', '🧴', 'm', 'Riprendi <b>una vita</b>. Vale anche in due'],
  rf: ['Specchio', '🪞', 'm', 'Schivi, e la saetta <b>torna a chi l\'ha sparata</b>. Si gioca quando serve'],
  fu: ['Tele\u00ADtrasporto', '🌀', 'm', 'Scappi da una carta che ti colpisce, ma <b>non da una Saetta</b>. Si gioca quando serve'],
  sv: ['Ti salvo io', '🦸', 'm', 'Un altro perde una vita? <b>Gliela salvi</b>, e peschi due carte. Si gioca quando serve'],
  fn: ['Ologramma', '👻', 'b', 'Mettila davanti a uno che è <b>fuori</b>: rientra in gioco, ma <b>senza vite</b>'],
  tg: ['Taglia sulla testa', '🪧', 'b', 'Mettila su uno: chi lo colpisce con una Saetta <b>pesca una carta</b>'],
  sn: ['Medusa spaziale', '🪼', 'b', 'Mettila davanti a uno: a ogni suo turno si gira una carta, col <b>♠ perde una vita</b>'],
  sg: ['Frusta elettrica', '⚡', 'a', 'Arriva a <b>1</b>. Chi colpisci <b>butta anche una carta</b>', 1],
  lm: ['Guanto potente', '🧤', 'a', 'Arriva a <b>1</b>, ma <b>ogni tua carta</b> vale come una Saetta', 1],
  // Marchingegni a pile
  pq: ['Pistola al plasma', '🔫', 'a', 'Arriva a <b>2</b>. Chi schiva la tua Saetta <b>butta una carta</b>', 2],
  sk: ['Spara-stelle', '🌟', 'a', 'Arriva a <b>1</b>. Le tue Saette di <b>♦ non si schivano</b>', 1],
  yo: ['Disco rotante', '💿', 'a', 'Arriva a <b>3</b>. La Saetta che spari <b>ti torna in mano</b>', 3],
  dn: ['Drone', '🚁', 'a', 'Arriva a <b>6</b>. Contro la tua Saetta non valgono <b>carte davanti e bravure</b>', 6],
  rb: ['Robottino impazzito', '🤖', 'b', 'Mettilo davanti a uno. A ogni turno si gira una carta: ♥ ♦ passa a un altro, ♠ ♣ perde due pile. A zero <b>scoppia: due vite</b>'],
  nt: ['Turbo', '⏩', 'b', 'Una pila: puoi sparare <b>un\'altra Saetta</b>. Una volta per turno'],
  te: ['Portale tascabile', '🌀', 'b', 'Una pila: con la prossima carta <b>sono tutti a distanza 1</b>'],
  sd: ['Scudo elettrico', '🛡️', 'b', 'Due pile: <b>schivi</b>. Si usa quando serve'],
  mv: ['Macchina del tempo', '⏮️', 'b', 'Si gira una carta per te e va male? Una pila, e <b>se ne gira un\'altra</b>. Fa da sola'],
  bk: ['Braccio robot', '🦾', 'b', 'Tre pile: <b>rubi una carta dalla mano</b> di chi vuoi'],
  as: ['Aspira\u00ADtutto', '🌪️', 'b', 'Tre pile: fai buttare <b>una carta davanti</b> a chi vuoi'],
  dc: ['Stampante', '🖨️', 'b', 'Due pile: <b>peschi una carta</b>'],
  mg: ['Robot dottore', '🩺', 'b', 'Tre pile: riprendi <b>una vita</b>'],
  cq: ['Corto\u00ADcircuito', '⚡', 'm', 'Togli <b>una pila</b> a ogni marchingegno e a ogni persona. Le prendi tu'],
  sq: ['Sequestro', '👮', 'm', 'Fai buttare <b>una carta davanti</b> a chi vuoi. Con <b>due pile</b> la prendi tu'],
  nd: ['Un robot', '🤖', 'm', 'Uno a scelta butta una <b>saetta</b>, o perde una vita. Con <b>una pila</b> ne colpisci un altro'],
  rz: ['Saetta che rimbalza', '↪️', 'm', 'Colpisce uno <b>a portata</b>, e non conta come saetta del turno. Se la schiva, con <b>due pile</b> la riprendi'],
  rq: ['Raffica', '💨', 'm', 'Colpisce uno <b>a portata</b>, e non conta come saetta del turno. Con <b>una pila</b> ne colpisci un altro'],
  zu: ['Cura elettrica', '🔋', 'm', 'Riprendi <b>una vita</b>. Con <b>tre pile</b> ne riprendi un\'altra'],
  cz: ['Carico pieno', '📦', 'm', 'Pesca <b>due</b> carte. Con <b>due pile</b> ne peschi un\'altra'],
  pp: ['Pacco di pile', '🔋', 'm', 'Prendi <b>tre pile</b>'],
  kp: ['Capriola', '🤾', 'm', '<b>Schivi</b>. Con <b>due pile</b> la riprendi in mano. Si gioca quando serve'],
  // Il convoglio stellare
  pv: ['Presa al volo', '🤲', 'm', 'Schivi, e la carta che ti hanno sparato <b>te la tieni</b>. Si gioca quando serve'],
  gr: ['Cactus di Marte', '🌵', 'm', 'Schivi, poi si gira una carta: con <b>♥ o ♦ riprendi una vita</b>. Si gioca quando serve'],
  tv: ['A tutta velocità', '💨', 'm', 'Il convoglio va <b>dritto al capolinea</b>. Scegli tu: non succede niente, o succede <b>due volte</b>'],
  el: ['Saetta con l\'elastico', '➰', 'm', 'Conta come saetta del turno. Poi si gira una carta: con <b>J, Q, K o A</b> ti torna in mano'],
  nu: ['Ancora quella', '🔂', 'm', 'Vale come <b>l\'ultima carta buttata</b>, saltando quelle 📌 e ⏳'],
  gu: ['Pioggia di meteoriti', '☄️', 'm', 'Per ognuno si gira una carta, anche per te: con <b>♠ perde una vita</b>'],
  pf: ['Prossima fermata', '🚏', 'm', 'Il convoglio va avanti di una fermata, e <b>peschi una carta</b>'],
  sb: ['Scambio di rotta', '🔀', 'm', 'Scambi <b>una tua carta 📌</b> con una davanti a un altro'],
  ax: ['Arrembaggio', '⚔️', 'm', 'Conta come saetta del turno. Per ogni carta che ha davanti, uno sceglie: <b>la butta o si becca una saetta</b>'],
  bg: ['Biglietto omaggio', '🎟️', 'm', 'Prendi un vagone fermo <b>senza pagare</b>. Non conta come vagone del turno'],
  mp: ['Mappa stellare', '🗺️', 'b', 'Prima di pescare guardi <b>le prossime due carte</b>: una la puoi buttare'],
  cs: ['Cassaforte', '🔐', 'b', 'Quando finisci il turno <b>peschi una carta</b>'],
  rm: ['Assicura\u00ADzione', '💳', 'b', 'Un altro ti prende o ti fa buttare una carta? <b>Ne peschi una</b>'],
  dg: ['Spara-saette', '🔫', 'a', 'Arriva a <b>2</b>, e nel tuo turno spari <b>una saetta in più</b>', 2],
  // i vagoni che restano
  wu: ['Ultimo vagone', '🚃', 'b', 'Per schivare puoi buttare <b>un\'altra tua carta 📌</b>'],
  wl: ['Vagone letto', '🛏️', 'b', 'Una volta per turno <b>un\'altra tua carta 📌</b> vale come una Saetta'],
  wr: ['Vagone mensa', '🍲', 'b', 'All\'inizio del tuo turno si gira una carta: col <b>♥ riprendi una vita</b>'],
  wf: ['Vagone fantasma', '🕯️', 'b', 'Davanti a chi vuoi, tranne il Comandante. Chi ce l\'ha <b>resta in gioco anche senza vite</b>'],
  wp: ['Vagone lento', '🐌', 'b', 'Davanti a chi vuoi: vede tutti <b>più lontani di 1</b>'],
  wo: ['Vagone con vista', '🌌', 'b', 'Vedi gli altri <b>più vicini di 1</b>, e loro ti vedono <b>più lontano di 1</b>'],
  wc: ['Vagone blindato', '🔒', 'b', 'I <b>Duelli</b> e i <b>robot</b> degli altri non ti fanno niente'],
  wv: ['Vagone privato', '🤫', 'b', 'Se <b>non hai carte in mano</b> nessuno ti può sparare una Saetta'],
  // i vagoni da buttare
  wb: ['Vagone bagagli', '🧳', 'b', 'Buttalo: vale come <b>Schivata</b>, <b>Calamita</b>, <b>Sabotaggio</b> o una saetta in più'],
  wm: ['Vagone dei rottami', '⚙️', 'b', 'Buttalo: prendi una delle <b>ultime tre carte buttate</b>'],
  ws: ['Vagone dei mostri', '👹', 'b', 'Buttalo: tutti gli altri buttano <b>una carta che hanno davanti</b>'],
  wn: ['Vagone motore', '🔥', 'b', 'Buttalo: peschi una carta e <b>fai buttare un vagone</b> a uno'],
  we: ['Vagone espresso', '🚄', 'b', 'Buttalo con tutte le carte che hai in mano: <b>giochi un altro turno</b>'],
  wa: ['Vagone gemello', '🚃', 'b', 'Buttalo: escono <b>due vagoni</b>. Uno lo tieni, l\'altro lo dai a chi vuoi'],
  wt: ['Vagone postale', '📮', 'b', 'Buttalo: peschi <b>tre carte</b> e ne dai una a chi vuoi'],
  wg: ['Vagone passeggeri', '🚶', 'b', 'Buttalo: <b>prendi una carta</b> a chi vuoi']
};
// i vagoni non hanno seme né numero (x0) e non vanno mai in mano. VAGONI_USA: quelli che si buttano per usarli
const VAGONI = 'wu wl wr wf wp wo wc wv wb wm ws wn we wa wt wg'.split(' '), VAGONI_USA = 'wb wm ws wn we wa wt wg'.split(' ');
// le fermate: nome, disegno, quanto si paga, lo stesso in breve
const FERMATE = {
  cucina: ['Poligono', '🎯', 'una Saetta', 'Saetta'], ripostiglio: ['Officina', '🔧', 'una Calamita o un Sabotaggio', '🧲 o 🔧'], cantina: ['Miniera', '⛏️', 'una carta di ♠', '♠'],
  torta: ['Ospedale lunare', '🏥', 'una Medicina', 'Medicina'], soggiorno: ['Dogana', '🛂', 'una carta 📌', '📌'], pista: ['Campo di asteroidi', '☄️', 'una Schivata', 'Schivata'],
  terrazzo: ['Osservatorio', '🔭', 'una carta dal 10 all\'asso', 'da 10 ad A'], giardino: ['Serra', '🌱', 'una carta di ♣', '♣'], salotto: ['Mercato', '⚖️', 'una carta di ♦', '♦'],
  cameretta: ['Pianeta azzurro', '🌍', 'una carta di ♥', '♥'], infermeria: ['Zona radioattiva', '☢️', 'una vita, mai l\'ultima', 'una vita'], ingresso: ['Porto spaziale', '🚀', 'due carte qualsiasi', '2 carte'], corridoio: ['Cintura di rottami', '🛰️', 'una carta da 2 a 9', 'da 2 a 9']
};
// la locomotiva: a ogni giro cambia faccia. Cosa succede quando arriva al capolinea
const LOCO = { a: ['La Cometa', 'una saetta a tutti'], b: ['La Generosa', 'un Bottino per tutti'] };
// i marchingegni: entrano con tre pile, al massimo quattro. A zero si buttano
const APILE = 'pq sk yo dn rb nt te sd mv bk as dc mg'.split(' ');
// 'q2-14' = quadri dal 2 all'asso
const carte = t => t.trim().split(/\s+/).reduce((l, x) => {
  if (x.endsWith(':')) return [...l, x.slice(0, 2)];
  const id = l.findLast(y => y.length === 2), [a, b = a] = x.slice(1).split('-').map(Number);
  for (let n = a; n <= b; n++) l.push(id + x[0] + n);
  return l;
}, []).filter(x => x.length > 2);
// 80 carte
const MAZZO = carte(`po: p14 q2-14 f2-9 c12-14  sc: f10-14 p2-8  to: c6-11  ru: c11-12 c14 q8  sp: c13 q9-11  di: p9 p9  fr: c3  pi: c10
  du: q12 p11 f8  na: q13-14  bu: f9 p12  br: c5  om: p12-13  bo: c2  ba: p10-11 c4  se: c8-9  oc: p14
  ca: p10 f10  cu: f11-12 p13  fi: f13  rc: f14  ct: p8`);
// 40 carte
const DOPPIA = carte(`po: p8 f5-6 f13  sc: q8  ss: q7 c13  to: c6 p6  om: f14  bo: f10  se: c5  fi: q6  rc: p5  bu: p14  na: q5  sp: f8  ru: c11
  tf: p10  bi: q10  st: q13  ll: p13  tt: p11  ml: c9  bt: c12  oi: f9
  vl: c10  fg: f12  ga: f11  ge: c7  cr: q9  ce: p7  fo: p9  pa: q14 p12  pl: c8  pe: f7  co: q12  cp: f7  cc: q11`);
// 16 carte
// 28 carte (i semi sono nostri)
const GIOCATTOLI = carte(`pq: f12  sk: p11  yo: q8  dn: f14  rb: p3  nt: q7  te: p12  sd: c7  mv: f6  bk: q10  as: f5  dc: p7  mg: c8
  cq: p10  sq: q9  nd: q13  rz: f4  rq: p6  zu: c9  cz: c12  pp: q3  kp: f11  po: p5 p10 f11 c11  sp: q12  sc: p9`);
// 16 carte (semi e doppioni nostri: quali carte sono doppie non si trova)
const TRENINO = carte(`pv: f3  gr: q6  tv: c10  el: p7  nu: q11  gu: f9  pf: c5 p13  sb: q4  ax: p12  bg: c8 f13  mp: q9  cs: f6  rm: p8  dg: q14`);
const BUIO = carte('sf: p2  mi: f6  th: q14  bd: q12  pk: c11  tr: f14  ug: q8  rf: f12  fu: c3  sv: c5  fn: p9-10  tg: f9  sn: c7  sg: p13  lm: q4');

// la bottega: nome, disegno, quanto costa (gemme), quanti ce ne sono, s vale subito o r resta davanti, cosa fa
const OGGETTI = {
  bic: ['Bibita', '🥤', 1, 3, 's', '<b>Chi vuoi</b> riprende una vita, anche tu'],
  bot: ['Scatola misteriosa', '🎁', 2, 3, 's', 'Vale come una <b>Saetta</b>, una <b>Medicina</b> o una <b>Calamita</b>: scegli tu'],
  com: ['Complice', '🤝', 2, 3, 's', 'Vale come un <b>Duello</b>, un <b>Bottino</b> o un <b>Sabotaggio</b>: scegli tu'],
  rum: ['Cocktail di pianeti', '🍹', 3, 2, 's', 'Si girano quattro carte: una vita per ogni <b>seme diverso</b>'],
  uni: ['Astronave cargo', '🚀', 4, 1, 's', 'Pesca <b>quattro</b> carte'],
  oro: ['Viaggio nel tempo', '⏳', 5, 1, 's', 'Finisci il turno, riprendi <b>tutte le vite</b> e ne giochi <b>un altro</b>'],
  ric: ['Foto del ricercato', '📸', 2, 3, 'r', 'Mettila su uno: chi lo elimina pesca <b>due carte</b> e prende una gemma'],
  cin: ['Cintura attrezzi', '🧰', 2, 1, 'r', 'A fine turno puoi tenere fino a <b>otto carte</b>'],
  fer: ['Quadrifoglio marziano', '🍀', 2, 1, 'r', 'Quando si gira una carta per te se ne gira <b>una in più</b>, e vale la migliore'],
  cal: ['Tuta protettiva', '🥼', 3, 1, 'r', 'Le carte di <b>♦</b> degli altri non ti fanno niente'],
  set: ['Setaccio', '🪣', 3, 1, 'r', 'Una gemma: <b>peschi una carta</b>. Due volte per turno'],
  sti: ['Stivali a molla', '🥾', 3, 1, 'r', 'Per ogni vita che perdi <b>peschi una carta</b>'],
  tal: ['Talismano', '🔮', 3, 1, 'r', 'Per ogni vita che perdi <b>prendi una gemma</b>'],
  zai: ['Zaino', '🎒', 3, 1, 'r', 'Due gemme: riprendi <b>una vita</b>. Anche quando stai per uscire'],
  pic: ['Trivella', '⛏️', 4, 1, 'r', 'Peschi <b>una carta in più</b> all\'inizio del turno']
};

// i personaggi: nome, disegno, vite, cosa sa fare
const TIPI = {
  assunta: ['Capitana Cica\u00ADtrice', '🧑‍🚀', 4, 'Per ogni vita che perde <b>pesca una carta</b>'],
  fortunato: ['Il Pilota Fortunato', '🍀', 4, 'Mostra la seconda carta che pesca: se è <b>♥ o ♦ ne pesca un\'altra</b>'],
  gemella: ['La Due Teste', '👯', 4, 'Usa le saette come schivate, e le <b>schivate come saette</b>'],
  dispetto: ['Il Folletto di Marte', '👽', 3, 'Chi gli toglie una vita <b>gli dà una carta</b> a caso'],
  cuginetto: ['Il Ladrun\u00ADcolo', '🦝', 4, 'La prima carta la può <b>prendere dalla mano</b> di un altro'],
  ombrellaio: ['Il Roccioso', '🪨', 4, 'È come se avesse sempre un <b>Asteroide</b> davanti'],
  cuoco: ['Il Naviga\u00ADtore', '🧭', 4, 'Guarda <b>tre carte</b> e ne tiene due'],
  lotto: ['L\'Indovina', '🔮', 4, 'Quando si gira una carta ne gira <b>due</b>, e vale la migliore'],
  timida: ['La Traspa\u00ADrente', '🫥', 3, 'Gli altri la vedono sempre <b>più lontana di 1</b>'],
  spazzino: ['Il Robot Spazzino', '🤖', 4, 'La prima carta la può prendere <b>dagli scarti</b>'],
  vicina: ['La Vedetta', '🔭', 4, 'Vede gli altri sempre <b>più vicini di 1</b>'],
  goloso: ['Il Rattop\u00ADpato', '🩹', 4, 'Butta <b>due carte</b> e riprende una vita'],
  cannone: ['Il Canno\u00ADniere', '💪', 4, 'Per schivare le sue saette servono <b>due schivate</b>'],
  sprecona: ['La Speri\u00ADcolata', '🏍️', 4, 'Quando resta <b>senza carte</b> ne pesca una'],
  erede: ['Il Rotta\u00ADmaio', '🔧', 4, 'Quando uno esce, <b>prende tutte le sue carte</b>'],
  bambino: ['Il Quattro Braccia', '👾', 4, 'Spara <b>quante saette vuole</b>']
};
const TIPI2 = {
  schizzinoso: ['Il Gelati\u00ADnoso', '🫠', 3, 'Le carte di <b>♦</b> degli altri non gli fanno niente'],
  sposa: ['La Hacker', '💻', 4, 'Nel suo turno le carte <b>davanti agli altri</b> non valgono'],
  disperato: ['Il Naufrago', '🆘', 4, 'Pesca una carta, più <b>una per ogni vita persa</b>'],
  stuntman: ['Lo Scavez\u00ADzacollo', '🤕', 4, 'Perde una vita e <b>pesca due carte</b>, quando vuole nel suo turno'],
  giocoliere: ['Il Gioco\u00ADliere', '🤹', 4, 'Una volta per turno butta <b>due carte</b>: valgono una saetta in più'],
  ballerina: ['L\'Acrobata Lunare', '🤸', 3, '<b>Qualunque carta</b> le vale come schivata'],
  dottoressa: ['La Dottoressa', '🩺', 4, 'Ogni volta che uno esce riprende <b>due vite</b>'],
  cassiere: ['L\'Assicu\u00ADratore', '🧾', 4, 'Ogni volta che uno esce pesca <b>due carte</b>'],
  rigattiere: ['Il Rigat\u00ADtiere', '🧳', 4, 'Butta una carta <b>che resta davanti</b> e ne pesca due. Due volte per turno'],
  pronta: ['La Fulminea', '⚡', 4, 'Quando risponde fuori dal suo turno <b>pesca una carta</b>'],
  cameriere: ['Mister Tentacoli', '🐙', 4, 'Invece di pescare può prendere <b>una carta davanti a uno</b>'],
  ghiottone: ['Il Bocca\u00ADlarga', '😮', 3, 'Pesca <b>tre carte</b> invece di due'],
  formica: ['La Formica Spaziale', '🐜', 3, 'A fine turno può tenere fino a <b>dieci carte</b>'],
  pasticciere: ['Il Farma\u00ADcista', '💊', 4, 'Con la Medicina riprende <b>due vite</b>'],
  imitatore: ['Il Muta\u00ADforma', '🎭', 3, 'A ogni turno sceglie uno e <b>fa quello che sa fare lui</b>'],
  zione: ['Il Cercatore', '⛏️', 4, 'Una volta per turno una carta qualsiasi gli vale come <b>Bottino</b>'],
  esclusivo: ['L\'Originale', '🕶️', 4, 'Quando mette una carta 📌, <b>quelle uguali</b> davanti agli altri si buttano'],
  babbo: ['Il Postino Stellare', '📦', 3, 'Pesca una carta per ognuno e ne <b>regala una a testa</b>. Due le tiene lui']
};
// Il lato oscuro
const TIPI3 = {
  fioraia: ['La Botanica', '🌱', 4, 'Una volta per turno una carta di <b>♣</b> le vale una saetta in più'],
  falco: ['Occhio Unico', '👁️', 4, 'Quando spara una Saetta gira una carta: col <b>♠ non si può schivare</b>'],
  batterista: ['Il Robot Batterista', '🥁', 4, 'Una volta per turno spara una Saetta <b>a tutti gli altri</b>'],
  sportiva: ['L\'Atleta Lunare', '🏐', 4, 'Può pescare meno carte: per ognuna <b>spara una saetta</b> a uno diverso'],
  geloso: ['Lo Spinoso', '🦔', 4, 'Chi gli prende o gli fa buttare una carta <b>si becca una saetta</b>'],
  limonaia: ['La Sangui\u00ADsuga', '🧛‍♀️', 4, 'Quando un altro usa una Medicina può <b>buttare una carta</b> e riprendere una vita'],
  avvocato: ['Lo Sgusciante', '🐍', 4, 'Con una <b>Schivata</b> evita anche le altre carte giocate contro di lui'],
  spoglio: ['Il Monaco Stellare', '🧘', 4, 'Se non ha carte 📌 davanti pesca <b>due carte in più</b>']
};
// La bottega
const TIPI4 = {
  nottambulo: ['Il Nottambulo', '🦉', 4, 'A fine turno gira una carta: se è <b>♥ o ♦ gioca un altro turno</b>'],
  venditore: ['Il Venditore', '🤑', 4, 'Delle carte che pesca ne butta una e <b>prende una gemma</b>'],
  riccone: ['Il Riccone', '💎', 4, 'Due gemme: spara <b>una saetta in più</b>. Quante volte vuole'],
  curioso: ['Il Contrab\u00ADbandiere', '🕵️', 4, 'Due gemme: prende <b>il primo oggetto coperto</b>'],
  buongustaia: ['L\'Infer\u00ADmiera', '👩‍⚕️', 4, 'Ogni volta che si usa una Medicina <b>pesca una carta</b>'],
  sconti: ['La Regina degli Sconti', '👸', 4, 'Una volta per turno un oggetto le costa <b>una gemma in meno</b>'],
  furbetto: ['Il Volpino', '🦊', 4, 'Una gemma: <b>pesca una carta</b>. Due volte per turno'],
  piagnone: ['Il Piagnone', '😭', 4, 'Per ogni vita che perde <b>prende una gemma</b>']
};
// Spazio pazzo
const TIPI5 = {
  grosso: ['Il Colosso di Giove', '🐻', 9, 'Ha <b>nove vite</b>, ma comincia con cinque carte e non può usare la carta Schivata'],
  mercante: ['Il Mercante', '🐪', 4, 'Una volta per turno dà una carta a uno e <b>gliene prende due</b> a caso'],
  raccatta: ['Il Raccatta-rottami', '🦝', 5, 'Prende le carte che gli altri <b>buttano a fine turno</b>'],
  attore: ['Il Due Facce', '🎭', 4, 'Fa <b>due personaggi insieme</b>. A ogni turno può cambiarli'],
  collezionista: ['Il Magnetico', '🧲', 4, 'Se ha meno di sei carte <b>prende quelle che si girano</b>'],
  pappagallo: ['Il Pappa\u00ADgallo Robot', '🦜', 4, 'Butta una Saetta e <b>ripete l\'ultima carta</b> che ha giocato'],
  gatto: ['Il Gatto Cosmo\u00ADnauta', '🐱', 3, 'Se sta per uscire gira una carta: se non è <b>♠ resta con una vita</b>'],
  invidioso: ['L\'Esattore', '💰', 4, 'Prima di pescare, chi ha più carte di lui <b>gliene dà una</b>']
};

// Marchingegni a pile
const TIPI6 = {
  collaudatore: ['Il Collaudatore', '🧪', 4, 'Un altro mette una carta 📌? Se ha due pile <b>addosso</b> le usa e <b>pesca una carta</b>'],
  elettricista: ['L\'Elettricista', '🔌', 4, 'Una volta per turno butta una carta e <b>prende due pile</b>'],
  testarda: ['La Testarda', '🐏', 4, 'Quando le schivano una Saetta <b>pesca una carta</b>'],
  ladropile: ['Il Ladro di pile', '🧛', 4, 'Una volta per turno <b>ruba una pila</b> a chi vuole'],
  vendicativa: ['La Vendicativa', '😾', 4, 'Chi le toglie una vita gira una carta: con <b>♥ o ♦ si becca una saetta</b>'],
  tecnologico: ['Il Cyborg', '🦾', 4, 'Una volta per turno, con due pile, spara <b>una saetta in più</b>'],
  snob: ['La Princi\u00ADpessa Cometa', '💅', 4, 'Le carte <b>J, Q, K e A</b> giocate solo contro di lei non le fanno niente'],
  previdente: ['Il Previdente', '🧑‍🚀', 5, 'Comincia con <b>quattro pile</b>. A ogni turno ne sposta due sui suoi marchingegni']
};
// Il convoglio stellare (le vite non si trovano: quattro a testa)
const TIPI7 = {
  ferroviere: ['Il Dirot\u00ADtatore', '🥷', 4, 'Nel suo turno prende <b>quanti vagoni vuole</b>, pagandoli'],
  scaricabarile: ['Lo Scaricabarile', '🤷', 4, 'Gli sparano una Saetta? Butta una carta <b>dello stesso seme</b> e la manda a chi gli sta accanto'],
  ritardatario: ['Il Ritardatario', '⏰', 4, 'Quando finisce il turno <b>pesca una carta</b>'],
  capostazione: ['La Capostazione', '👩‍✈️', 4, 'Quando il convoglio arriva al capolinea <b>pesca due carte</b>'],
  scroccone: ['Il Clande\u00ADstino', '🙃', 4, 'Una volta per turno prende un vagone <b>senza pagare</b>'],
  pendolare: ['Il Pendolare', '🧑‍💼', 4, 'Il convoglio si muove nel turno di un altro? Può <b>cambiare una carta</b>'],
  paciera: ['La Paciera', '🕊️', 4, 'Con le carte contro tutti può <b>lasciare in pace uno</b>'],
  macchinista: ['Il Macchinista', '🧑‍🔧', 4, 'Una volta per turno fa andare avanti il convoglio <b>di una fermata</b>']
};

// Leggende dello spazio: cosa sa fare ognuno dei sedici quando diventa una leggenda (al posto di quello che sapeva fare prima)
const LEGGENDE = {
  assunta: 'Per ogni vita che perde pesca <b>due carte</b>',
  fortunato: 'Pesca una carta dopo l\'altra <b>finché supera 21</b>, e le tiene tutte',
  gemella: '<b>Qualunque carta</b> le vale come Saetta o come Schivata',
  dispetto: 'Chi lo colpisce gli dà una carta a caso, e lui si prende <b>anche quella che l\'ha colpito</b>',
  cuginetto: 'Guarda le carte di uno e <b>si prende quella che vuole</b>. Poi pesca',
  ombrellaio: 'Giocano una carta contro di lui? Ne gira una: con <b>J, Q, K o A</b> non gli fa niente',
  cuoco: 'Pesca <b>tre carte</b>, e se vuole ne regala una',
  lotto: 'Se una carta fa girare una carta, a chiunque, ne gira due e <b>sceglie lei</b>. Nel suo turno se la tiene',
  timida: 'Gli altri la vedono più lontana di 1, e per spararle una Saetta <b>buttano anche un\'altra carta</b>',
  spazzino: 'Pesca due carte <b>più quella degli scarti</b>',
  vicina: 'Per lei sono <b>tutti a distanza 1</b>. Una volta per turno una carta 📌 le vale come Calamita',
  goloso: 'Butta due carte e riprende una vita. Se riprende una vita spara <b>una saetta gratis</b>, una volta per turno',
  cannone: 'Le sue Saette <b>non si schivano</b>. Con un\'impresa può togliere anche l\'ultima vita',
  sprecona: 'Quando resta con meno di due carte <b>torna a due</b>',
  erede: 'Prende le carte di chi esce. Se deve uscire lui <b>resta con quattro vite</b>, ma non è più una leggenda',
  bambino: 'Spara quante saette vuole. Invece di un\'impresa può sparare <b>una saetta gratis</b>'
};
// le imprese: nome, disegno, cosa bisogna fare nel proprio turno (in breve e per intero). Quelle con 1 si fanno quando si vuole, dal loro foglio.
// Le prime undici sono quelle della scatola, le altre cinque nostre (le vere non si trovano)
const IMPRESE = {
  gira: ['La mano del destino', '🎴', 'Gira una carta', 'Nel tuo turno si deve <b>girare una carta</b>: Asteroide, Bomba o Cella'],
  mano: ['A mani vuote', '🫳', 'Butta tutta la mano', 'Butta <b>tutta la mano</b>. Vale anche se non hai carte', 1],
  copia: ['Due gocce d\'acqua', '🪞', 'Butta una uguale', 'Butta una carta <b>uguale</b> all\'ultima che hai giocato', 1],
  blu: ['Via dal tavolo', '🧽', 'Via una carta 📌', 'Butta una carta 📌 <b>già in tavola</b>, tua o di un altro', 1],
  rinuncia: ['Faccio da solo', '🙅', 'Pesca una in meno', 'Quando peschi, <b>rinuncia a una carta</b>'],
  lontano: ['Da un altro pianeta', '🌠', 'Spara a distanza 2', 'Spara una Saetta a uno a <b>distanza 2 o più</b>'],
  schivata: ['Per un pelo', '😤', 'Fatti schivare', 'Un altro <b>schiva</b> una tua Saetta'],
  vita: ['Che botta!', '🤕', 'Perdi una vita', '<b>Perdi una vita</b> e resta in gioco'],
  arma: ['Caccia alle armi', '🔫', 'Prendi un\'arma', 'Prendi o fai buttare <b>un\'arma</b>: Pistola laser, Fucile laser o Cannone a ioni'],
  due: ['Due in un colpo', '✌️', 'Colpisci due persone', 'Togli una vita a <b>due persone</b> nello stesso turno'],
  torta: ['Che spreco', '💊', 'Butta una medicina', 'Butta una <b>Medicina</b>', 1],
  cura: ['Come nuovo', '💪', 'Riprendi una vita', 'Riprendi <b>una vita</b>'],
  tante: ['Chi si ferma è perduto', '🏃', 'Gioca quattro carte', 'Gioca <b>quattro carte</b> in un turno'],
  nuda: ['Petto in fuori', '🦸', 'Butta una Schivata', 'Butta una <b>Schivata</b>', 1],
  tavola: ['Tutto pronto', '🧰', 'Metti due carte 📌', 'Metti in tavola <b>due carte 📌</b> in un turno'],
  ruba: ['Mani veloci', '🧲', 'Ruba una carta', '<b>Prendi una carta</b> a un altro']
};

// gli eventi: uno per giro, vale per tutti finché non esce il prossimo. L'ultimo resta fino alla fine
const SERATA = {
  cuori: ['Tutto a cuori', '♥️', 'Ogni carta vale come <b>♥</b>'],
  picche: ['Tutto a picche', '♠️', 'Ogni carta vale come <b>♠</b>'],
  fantasmi: ['Torna chi è uscito', '👻', 'Chi è uscito gioca il suo turno con <b>tre carte</b>, poi se ne va'],
  contrario: ['Si gira al contrario', '🔄', 'I turni vanno <b>al contrario</b>'],
  piatti: ['Che botta!', '☄️', 'Chi ha carte davanti ne <b>butta una</b>'],
  dottore: ['Arriva il dottore', '🩺', 'Chi ha meno vite ne <b>riprende una</b>'],
  dieta: ['Medicine finite', '🚱', 'La <b>Medicina</b> non si può usare'],
  pizze: ['Arrivano le scorte', '📦', 'Si pesca <b>una carta in più</b>'],
  vuota: ['Stiva vuota', '🕸️', 'Si pesca <b>una carta sola</b>'],
  spumante: ['Gravità zero', '🥴', 'Nessuno sa più fare quello che <b>sa fare</b>'],
  discorso: ['Tregua', '🕊️', 'Nel proprio turno <b>niente saette</b>'],
  razione: ['Doppia carica', '🔋', 'Si possono sparare <b>due saette</b>'],
  vestito: ['Cambio di tuta', '🧑‍🚀', 'Puoi diventare <b>un altro personaggio</b>, con due vite'],
  seme: ['Un seme solo', '☝️', 'Pesca, poi scegli un seme: giochi <b>solo quello</b>']
};
const SCENA = {
  vicini: ['Tutti vicini', '🪐', 'Sono tutti a <b>distanza 1</b>'],
  mira: ['Mira doppia', '🎯', 'Due saette insieme: per schivarle servono <b>due schivate</b>'],
  ritorno: ['Il ritorno', '🚪', 'Il primo che è uscito <b>rientra</b> con due vite e due carte'],
  mangia: ['Prendi la mia', '🫴', 'All\'inizio del turno puoi <b>dare una vita</b> a un altro'],
  pieno: ['Stiva piena', '🚫', 'Non si possono mettere carte <b>davanti</b>'],
  scivola: ['Tutto spento', '🔌', 'Le carte davanti <b>non valgono</b>'],
  quella: ['Si gioca quella', '☝️', 'La seconda carta che peschi si vede, e <b>va giocata</b> se si può'],
  bicchierino: ['Un respiro', '🫧', 'Puoi <b>non pescare</b> e riprendere una vita'],
  avanzi: ['Si ricicla', '♻️', 'Si pesca <b>dagli scarti</b>'],
  rossonero: ['Rosso o nero', '🎲', 'Invece di pescare <b>indovina il colore</b>: finché ci prendi, continui'],
  cambio: ['Cambio mano', '🔁', 'Dopo aver pescato puoi <b>cambiare le carte</b> che vuoi'],
  rimbalzo: ['Di rimbalzo', '🏀', 'Puoi sparare una saetta <b>a una carta</b> davanti a uno'],
  giro: ['Giro di schivate', '🎡', 'A turno ognuno butta una schivata: il primo che non può <b>perde due vite</b>'],
  ancora: ['Ancora uno', '⏪', 'A fine turno si gira una carta: col <b>♥</b> giochi un altro turno']
};
const FINALI = {
  mezzanotte: ['Finisce l\'ossigeno', '🫁', 'Ognuno all\'inizio del turno <b>perde una vita</b>. Fino alla fine'],
  quante: ['Quante ne hai', '🎒', 'All\'inizio del turno ti arriva <b>una saetta per ogni carta</b> che hai in mano. Fino alla fine']
};
// Spazio pazzo: cambia quando uno gioca Scorta o Scorta grossa. L'ultimo resta fino alla fine
const SHOW = {
  gag: ['Il gioco del silenzio', '🤫', 'Chi parla <b>perde una vita</b>. Lo dice chi è di turno'],
  orto: ['Rientrano tutti', '🧟', 'Chi era fuori <b>rientra con una vita</b> e un ruolo nuovo'],
  valentina: ['Mano nuova', '💝', 'All\'inizio del turno <b>cambi tutte le carte</b> che hai in mano'],
  dorotea: ['Comando io', '📣', 'Una volta per turno <b>fai giocare una carta</b> a un altro'],
  elena: ['Cambio di parte', '🎭', 'Si gira una carta: se è <b>♥ o ♦</b> i ruoli segreti si rimescolano'],
  rosa: ['Cambio di posto', '💺', 'Puoi <b>scambiarti di posto</b> con chi ti sta prima: lui salta un turno'],
  susanna: ['Tre carte o niente', '🥉', 'Nel tuo turno giochi <b>almeno tre carte</b>, o perdi una vita'],
  scoperte: ['Carte scoperte', '👀', 'Si gioca a <b>carte scoperte</b>: tocca una persona per vederle'],
  sfida: ['Vale tutto', '🥊', 'Ogni carta vale come <b>Saetta</b>, e le Saette anche come <b>Schivate</b>'],
  ultimo: ['Ognuno per sé', '🏆', 'I ruoli non contano più: vince <b>l\'ultimo che resta</b>']
};
const EVENTI = { ...SERATA, ...SCENA, ...FINALI, ...SHOW };

const ESPANSIONI = {
  doppia: ['Nuovi mondi', 'Quaranta carte e diciotto personaggi in più. Porta il gioco a 8 persone'],
  serata: ['Allarme rosso', 'A ogni giro succede qualcosa che vale per tutti. Alla fine manca l\'ossigeno'],
  scena: ['Colpi di scena', 'Altri quindici eventi, più cattivi'],
  buio: ['Il lato oscuro', 'Sedici carte e otto personaggi: ologrammi, meduse e fughe'],
  negozio: ['La bottega spaziale', 'Chi toglie una vita prende una gemma, e compra oggetti'],
  show: ['Spazio pazzo', 'Dieci eventi pazzi e otto personaggi. Alla fine ognuno per sé'],
  pile: ['Marchingegni a pile', 'Ventotto carte e otto personaggi: aggeggi fortissimi, finché durano le pile'],
  treno: ['Il convoglio stellare', 'Un convoglio gira fra i pianeti: a ogni fermata si paga e si prende un vagone. Con otto personaggi'],
  ombre: ['Chi esce torna', 'Chi è fuori torna a ogni suo turno con due carte, per dare fastidio'],
  leggende: ['Leggende dello spazio', 'Fai le imprese e diventi una leggenda, con poteri fortissimi. Giocano solo i sedici personaggi del Classico']
};
T.data.polpette = { RUOLI, QUANTI, SEMI, CARTE, MAZZO, DOPPIA, BUIO, GIOCATTOLI, APILE, TRENINO, VAGONI, VAGONI_USA, FERMATE, LOCO, OGGETTI, TIPI, TIPI2, TIPI3, TIPI4, TIPI5, TIPI6, TIPI7, SERATA, SCENA, FINALI, SHOW, EVENTI, ESPANSIONI, LEGGENDE, IMPRESE };
}
