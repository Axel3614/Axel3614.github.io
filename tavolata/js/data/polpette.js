{
// Guerra di polpette: ruoli, carte, invitati ed eventi. Meccanica e quantità come nella scatola vera (docs/espansioni.md,
// punto 3); ambientazione, nomi, testi e disegni nostri. Una carta è tipo (due lettere) + seme (c q f p) + valore (2-14).
// i ruoli: nome, disegno, cosa deve fare
const RUOLI = {
  f: ['Festeggiato', '🥳', 'Manda via gli <b>Imbucati</b> e il <b>Guastafeste</b>. Sanno tutti chi sei'],
  a: ['Amico', '🤝', 'Proteggi il <b>Festeggiato</b>, senza dire chi sei. Vinci con lui'],
  i: ['Imbucato', '🥷', 'Manda via il <b>Festeggiato</b>, insieme agli altri Imbucati'],
  g: ['Guastafeste', '😈', 'Resta <b>l\'ultimo</b>. Prima via tutti gli altri, poi il Festeggiato']
};
// quanti di ogni ruolo: da 4 a 8 come nella scatola, fino a 16 con le stesse proporzioni
const QUANTI = { 4: 'fgii', 5: 'fgiia', 6: 'fgiiia', 7: 'fgiiiaa', 8: 'fggiiiaa', 9: 'fggiiiiaa', 10: 'fggiiiiaaa', 11: 'fggiiiiiaaa', 12: 'fggiiiiiaaaa', 13: 'fggiiiiiiaaaa', 14: 'fgggiiiiiiaaaa', 15: 'fgggiiiiiiaaaaa', 16: 'fgggiiiiiiiaaaaa' };
const SEMI = { c: ['♥', 'cuori'], q: ['♦', 'quadri'], f: ['♣', 'fiori'], p: ['♠', 'picche'] };

const palla = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8622f" stroke="#2a0f12" stroke-width="6"/><circle cx="${x - r * .35}" cy="${y - r * .3}" r="${r * .16}" fill="#7a3f1b"/><circle cx="${x + r * .3}" cy="${y + r * .1}" r="${r * .19}" fill="#7a3f1b"/><circle cx="${x - r * .2}" cy="${y + r * .45}" r="${r * .14}" fill="#7a3f1b"/><path d="M${x + r * .1} ${y - r * .6}q${r * .4} ${r * .05} ${r * .5} ${r * .42}" stroke="#e0a26b" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const svg = x => `<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`;
// tipo: m si gioca e si butta, b resta davanti, a arma (resta davanti: quanto lontano arriva), v si prepara: vale dal turno dopo
const CARTE = {
  po: ['Polpetta', svg(palla(50, 50, 42)), 'm', 'Tirala a uno <b>a portata</b>: se non la schiva perde una vita. Una sola per turno'],
  sc: ['Schivata', '🤸', 'm', 'Ti tirano qualcosa? Con questa la <b>schivi</b>. Si gioca quando serve'],
  to: ['Fetta di torta', '🍰', 'm', 'Riprendi <b>una vita</b>. Se stai per uscire si usa da sola. In due non vale'],
  ru: ['Mano lunga', '🤏', 'm', '<b>Ruba una carta</b> a uno a distanza 1'],
  sp: ['Sparecchia', '🧹', 'm', 'Fai <b>buttare una carta</b> a chi vuoi'],
  di: ['Dispensa', '🧺', 'm', 'Pesca <b>due</b> carte'],
  fr: ['Spesa grossa', '🛒', 'm', 'Pesca <b>tre</b> carte'],
  pi: ['Pioggia di polpette', svg(palla(30, 30, 23) + palla(70, 46, 23) + palla(36, 74, 21)), 'm', 'Una polpetta a <b>tutti gli altri</b>'],
  du: ['Duello', '🤺', 'm', 'Sfida chi vuoi: una polpetta a testa, a turno. Chi non ne ha più <b>perde una vita</b>'],
  na: ['Arrivano i nipotini', '👧', 'm', 'Tutti gli altri buttano una <b>polpetta</b>, o perdono una vita'],
  bu: ['Buffet', '🍽️', 'm', 'Una carta a testa in tavola: <b>ognuno ne sceglie una</b>, cominci tu'],
  br: ['Brindisi', '🥂', 'm', '<b>Tutti</b> riprendono una vita'],
  om: ['Ombrello', '☂️', 'b', 'Quando ti tirano qualcosa si gira una carta: col <b>♥ è schivata</b>'],
  bo: ['Bottiglia agitata', '🍾', 'b', 'Passa di mano a ogni turno. Se esce un <b>♠ da 2 a 9</b> scoppia: tre vite in meno'],
  ba: ['Chiuso in bagno', '🚪', 'b', 'Mettila davanti a uno: senza un <b>♥</b> salta il turno. Non al Festeggiato'],
  se: ['Sedia lontana', '🪑', 'b', 'Gli altri ti vedono <b>più lontano di 1</b>'],
  oc: ['Occhiali', '👓', 'b', 'Tu vedi gli altri <b>più vicini di 1</b>'],
  ca: ['Cannuccia', '🥤', 'a', 'Arriva a <b>1</b>, ma tiri <b>quante polpette vuoi</b>', 1],
  cu: ['Cucchiaio', '🥄', 'a', 'Le tue polpette arrivano a distanza <b>2</b>', 2],
  fi: ['Fionda', '🏹', 'a', 'Le tue polpette arrivano a distanza <b>3</b>', 3],
  rc: ['Racchetta', '🏓', 'a', 'Le tue polpette arrivano a distanza <b>4</b>', 4],
  ct: ['Catapulta', '🚀', 'a', 'Le tue polpette arrivano a distanza <b>5</b>', 5],
  // Doppia porzione
  ss: ['Schivata con stile', '🕺', 'm', 'Schivi, e <b>peschi una carta</b>. Si gioca quando serve'],
  tf: ['Torta in faccia', '🥧', 'm', 'Colpisce uno a distanza <b>1</b>. Non conta come polpetta del turno'],
  bi: ['Binocolo', '🔭', 'b', 'Tu vedi gli altri <b>più vicini di 1</b>'],
  st: ['Sotto il tavolo', '🙈', 'b', 'Gli altri ti vedono <b>più lontano di 1</b>'],
  ll: ['Lancio lungo', '🏈', 'm', 'Butti anche un\'altra carta: colpisce <b>chi vuoi</b>, a ogni distanza'],
  tt: ['Tovaglia tirata', '🪄', 'm', 'Butti anche un\'altra carta: <b>tutti gli altri</b> ne perdono una'],
  ml: ['Mano lunghissima', '🦾', 'm', 'Butti anche un\'altra carta: ne <b>rubi una a chi vuoi</b>'],
  bt: ['Bis di torta', '🎂', 'm', 'Butti anche un\'altra carta: riprendi <b>due vite</b>'],
  oi: ['Offro io', '🍨', 'm', 'Butti anche un\'altra carta: <b>chi vuoi</b> riprende una vita, anche tu'],
  vl: ['Vassoio lucido', '🪞', 'v', 'Schivi, e <b>peschi una carta</b>'],
  fg: ['Fionda gigante', '🎯', 'v', 'Colpisce <b>chi vuoi</b>, a ogni distanza'],
  ga: ['Gatto di casa', '🐈', 'v', 'Fai <b>buttare una carta</b> a chi vuoi'],
  ge: ['Gelato da parte', '🍦', 'v', 'Riprendi <b>una vita</b>'],
  cr: ['Carrello dei dolci', '🛎️', 'v', '<b>Ruba una carta</b> a chi vuoi'],
  ce: ['Cerbottana', '🎋', 'v', 'Colpisce uno a distanza <b>1</b>, e peschi una carta'],
  fo: ['Fontana di cioccolato', '🍫', 'v', 'Colpisce <b>tutti gli altri</b>'],
  pa: ['Padella', '🍳', 'v', '<b>Schivi</b>'],
  pl: ['Paletta', '🍴', 'v', 'Colpisce uno a distanza <b>1</b>'],
  pe: ['Pepiera', '🌶️', 'v', 'Colpisce uno <b>a portata</b>. Non conta come polpetta del turno'],
  co: ['Consegna a domicilio', '🛵', 'v', 'Pesca <b>tre</b> carte'],
  cp: ['Cappello di carta', '👒', 'v', '<b>Schivi</b>'],
  cc: ['Cappello da cuoco', '👨‍🍳', 'v', '<b>Schivi</b>']
};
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

// gli invitati: nome, disegno, vite, cosa sa fare
const TIPI = {
  assunta: ['Zia Assunta', '👵', 4, 'Per ogni vita che perde <b>pesca una carta</b>'],
  fortunato: ['Nonno Fortunato', '👴', 4, 'Mostra la seconda carta che pesca: se è <b>♥ o ♦ ne pesca un\'altra</b>'],
  gemella: ['La Gemella', '👯', 4, 'Usa le polpette come schivate, e le <b>schivate come polpette</b>'],
  dispetto: ['Il Dispettoso', '👺', 3, 'Chi gli toglie una vita <b>gli dà una carta</b> a caso'],
  cuginetto: ['Il Cuginetto', '👦', 4, 'La prima carta la può <b>prendere dalla mano</b> di un altro'],
  ombrellaio: ['L\'Ombrellaio', '🌂', 4, 'È come se avesse sempre un <b>Ombrello</b>'],
  cuoco: ['Il Cuoco', '🧑‍🍳', 4, 'Guarda <b>tre carte</b> e ne tiene due'],
  lotto: ['La Zia del lotto', '🎰', 4, 'Quando si gira una carta ne gira <b>due</b>, e vale la migliore'],
  timida: ['La Timida', '🫣', 3, 'Gli altri la vedono sempre <b>più lontana di 1</b>'],
  spazzino: ['Lo Spazzino', '🗑️', 4, 'La prima carta la può prendere <b>dagli scarti</b>'],
  vicina: ['La Vicina', '🧐', 4, 'Vede gli altri sempre <b>più vicini di 1</b>'],
  goloso: ['Il Goloso', '😋', 4, 'Butta <b>due carte</b> e riprende una vita'],
  cannone: ['Il Cannoniere', '💪', 4, 'Per schivare le sue polpette servono <b>due schivate</b>'],
  sprecona: ['La Sprecona', '💸', 4, 'Quando resta <b>senza carte</b> ne pesca una'],
  erede: ['L\'Erede', '🎩', 4, 'Quando uno esce, <b>prende tutte le sue carte</b>'],
  bambino: ['Il Bambino', '👶', 4, 'Tira <b>quante polpette vuole</b>']
};
const TIPI2 = {
  schizzinoso: ['Lo Schizzinoso', '🤢', 3, 'Le carte di <b>♦</b> degli altri non gli fanno niente'],
  sposa: ['La Sposa', '👰', 4, 'Nel suo turno le carte <b>davanti agli altri</b> non valgono'],
  disperato: ['Il Disperato', '😩', 4, 'Pesca una carta, più <b>una per ogni vita persa</b>'],
  stuntman: ['Lo Stuntman', '🤕', 4, 'Perde una vita e <b>pesca due carte</b>, quando vuole nel suo turno'],
  giocoliere: ['Il Giocoliere', '🤹', 4, 'Una volta per turno butta <b>due carte</b>: valgono una polpetta in più'],
  ballerina: ['La Ballerina', '💃', 3, '<b>Qualunque carta</b> le vale come schivata'],
  dottoressa: ['La Dottoressa', '🩺', 4, 'Ogni volta che uno esce riprende <b>due vite</b>'],
  cassiere: ['Il Cassiere', '🧾', 4, 'Ogni volta che uno esce pesca <b>due carte</b>'],
  rigattiere: ['Il Rigattiere', '🧳', 4, 'Butta una carta <b>che resta davanti</b> e ne pesca due. Due volte per turno'],
  pronta: ['La Pronta', '⚡', 4, 'Quando risponde fuori dal suo turno <b>pesca una carta</b>'],
  cameriere: ['Il Cameriere', '🤵', 4, 'Invece di pescare può prendere <b>una carta davanti a uno</b>'],
  ghiottone: ['Il Ghiottone', '🐷', 3, 'Pesca <b>tre carte</b> invece di due'],
  formica: ['La Formica', '🐜', 3, 'A fine turno può tenere fino a <b>dieci carte</b>'],
  pasticciere: ['Il Pasticciere', '🧁', 4, 'Con la Fetta di torta riprende <b>due vite</b>'],
  imitatore: ['L\'Imitatore', '🎭', 3, 'A ogni turno sceglie uno e <b>fa quello che sa fare lui</b>']
};

// gli eventi: uno per giro, vale per tutti finché non esce il prossimo. L'ultimo resta fino alla fine
const SERATA = {
  cuori: ['Tutto a cuori', '♥️', 'Ogni carta vale come <b>♥</b>'],
  picche: ['Tutto a picche', '♠️', 'Ogni carta vale come <b>♠</b>'],
  fantasmi: ['Torna chi è uscito', '👻', 'Chi è uscito gioca il suo turno con <b>tre carte</b>, poi se ne va'],
  contrario: ['Si gira al contrario', '🔄', 'I turni vanno <b>al contrario</b>'],
  piatti: ['Cadono i piatti', '🍽️', 'Chi ha carte davanti ne <b>butta una</b>'],
  dottore: ['Arriva il dottore', '👨‍⚕️', 'Chi ha meno vite ne <b>riprende una</b>'],
  dieta: ['Tutti a dieta', '🥗', 'La <b>Fetta di torta</b> non si può usare'],
  pizze: ['Arrivano le pizze', '🍕', 'Si pesca <b>una carta in più</b>'],
  vuota: ['Dispensa vuota', '🕸️', 'Si pesca <b>una carta sola</b>'],
  spumante: ['Troppo spumante', '🥴', 'Nessuno sa più fare quello che <b>sa fare</b>'],
  discorso: ['Discorso dello zio', '🎤', 'Nel proprio turno <b>niente polpette</b>'],
  razione: ['Doppia razione', '🍝', 'Si possono tirare <b>due polpette</b>'],
  vestito: ['Cambio di vestito', '👗', 'Puoi diventare <b>un altro invitato</b>, con due vite'],
  seme: ['Un seme solo', '☝️', 'Pesca, poi scegli un seme: giochi <b>solo quello</b>']
};
const SCENA = {
  vicini: ['Tutti vicini', '🫂', 'Sono tutti a <b>distanza 1</b>'],
  mira: ['Mira doppia', '🎯', 'Due polpette insieme: per schivarle servono <b>due schivate</b>'],
  ritorno: ['Il ritorno', '🚪', 'Il primo che è uscito <b>rientra</b> con due vite e due carte'],
  mangia: ['Mangia tu', '🫴', 'All\'inizio del turno puoi <b>dare una vita</b> a un altro'],
  pieno: ['Tavolo pieno', '🚫', 'Non si possono mettere carte <b>davanti</b>'],
  scivola: ['Tovaglia scivolosa', '🧈', 'Le carte davanti <b>non valgono</b>'],
  quella: ['Si gioca quella', '☝️', 'La seconda carta che peschi si vede, e <b>va giocata</b> se si può'],
  bicchierino: ['Un bicchierino', '🥃', 'Puoi <b>non pescare</b> e riprendere una vita'],
  avanzi: ['Gli avanzi', '♻️', 'Si pesca <b>dagli scarti</b>'],
  rossonero: ['Rosso o nero', '🎲', 'Invece di pescare <b>indovina il colore</b>: finché ci prendi, continui'],
  cambio: ['Cambio mano', '🔁', 'Dopo aver pescato puoi <b>cambiare le carte</b> che vuoi'],
  rimbalzo: ['Di rimbalzo', '🏀', 'Puoi tirare una polpetta <b>a una carta</b> davanti a uno'],
  giro: ['Giro di schivate', '🎡', 'A turno ognuno butta una schivata: il primo che non può <b>perde due vite</b>'],
  ancora: ['Ancora uno', '⏪', 'A fine turno si gira una carta: col <b>♥</b> giochi un altro turno']
};
const FINALI = {
  mezzanotte: ['È mezzanotte', '🕛', 'Ognuno all\'inizio del turno <b>perde una vita</b>. Fino alla fine'],
  quante: ['Quante ne hai', '🧺', 'All\'inizio del turno ti arriva <b>una polpetta per ogni carta</b> che hai in mano. Fino alla fine']
};
const EVENTI = { ...SERATA, ...SCENA, ...FINALI };

const ESPANSIONI = {
  doppia: ['Doppia porzione', 'Quaranta carte e quindici invitati in più'],
  serata: ['Serata movimentata', 'A ogni giro succede qualcosa che vale per tutti. Alla fine suona mezzanotte'],
  scena: ['Colpi di scena', 'Altri quindici eventi, più cattivi']
};
T.data.polpette = { RUOLI, QUANTI, SEMI, CARTE, MAZZO, DOPPIA, TIPI, TIPI2, SERATA, SCENA, FINALI, EVENTI, ESPANSIONI };
}
