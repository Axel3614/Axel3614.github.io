{
// L'isola dei guai: naufraghi, guai e carte. Meccanica e totali come nella scatola vera (53 carte numero, 16 istantanee, 28 guai; altre 50 carte per giocare in 5 o 6);
// i tratti di capitano, turista, esploratrice e macchinista e i numeri di sasso, falò, altalena, stella, cannocchiale e machete sono quelli del regolamento; quante copie di ognuna,
// gli altri numeri, Arco, Cannone e gli altri due naufraghi li abbiamo decisi noi (docs/espansioni.md, punto 7). Ambientazione, nomi, testi e disegni nostri.
// n la natura, b le bestie, u l'umore, v il vulcano (vale come il tipo peggiore), f un giorno fortunato (espansione nostra): [nome, colore, con l'articolo]
const TIPI = { n: ['Natura', 'blu', 'la natura'], b: ['Bestie', 'mint', 'le bestie'], u: ['Umore', 'viola', 'l\'umore'], v: ['Tutti e tre i tipi', 'coral', 'il vulcano'], f: ['Giorno fortunato', 'lemon', ''] };
// nome, contro cosa fa uno in più, contro cosa fa uno in meno
const NAUFRAGHI = {
  capitano: ['Il capitano', 'v', ''], turista: ['La turista', 'u', 'n'], musicista: ['Il musicista', 'u', 'b'],
  esploratrice: ['L\'esploratrice', 'b', 'u'], macchinista: ['Il macchinista', 'n', 'b'], pescatrice: ['La pescatrice', 'b', 'n']
};
const GUAI = {
  onda: ['Onda gigante', 'n'], acquazzone: ['Piove solo su di te', 'n'], fulmine: ['Fulmine sulla palma', 'n'], uragano: ['Uragano', 'n'],
  sabbie: ['Sabbie mobili', 'n'], sole: ['Sole che spacca', 'n'], terremoto: ['Terremoto', 'n'], frana: ['Frana', 'n'],
  scimmie: ['Scimmia ladra', 'b'], squalo: ['Squalo affamato', 'b'], granchio: ['Granchio al piede', 'b'], zanzare: ['Zanzara gigante', 'b'],
  serpente: ['Serpente sul ramo', 'b'], medusa: ['Medusa elettrica', 'b'], polpo: ['Polpo dispettoso', 'b'], cinghiale: ['Cinghiale furioso', 'b'],
  cocco: ['Parli col cocco', 'u'], nostalgia: ['Nostalgia di casa', 'u'], noia: ['Noia mortale', 'u'], lite: ['Litigio', 'u'],
  buio: ['Paura del buio', 'u'], capelli: ['Capelli impazziti', 'u'], russa: ['Qualcuno russa', 'u'], figuraccia: ['In mutande', 'u'],
  vulcano: ['Il vulcano!', 'v']
};
const VULCANI = [4, 2];   // quanti nella scatola, quanti in più in 5 o 6
// nome, numero (null: istantanea), cosa fa, quante copie, quante in più in 5 o 6. \u00AD: dove il nome va a capo
const CARTE = {
  n0: ['Rametto', 0, '', 2, 1], n1: ['Conchiglia', 1, '', 3, 1], n2: ['Ciabatta', 2, '', 3, 1], n3: ['Corda', 3, '', 3, 2], n4: ['Secchio bucato', 4, '', 3, 2],
  n5: ['Ascia di pietra', 5, '', 3, 2], n6: ['Lancia', 6, '', 3, 2], n7: ['Fionda di bambù', 7, '', 4, 1], n8: ['Guscio di tartaruga', 8, '', 3, 2], n9: ['Ancora', 9, '', 2, 1],
  sasso: ['Sasso amico', 0, 'Puoi buttare <b>un\'altra carta numero</b>: il suo numero si aggiunge', 2, 1],
  frullato: ['Frullato', 2, 'Puoi buttare una carta numero <b>con un effetto</b>: il suo numero si aggiunge', 2, 1],
  canna: ['Canna da pesca', 3, 'Guardi le carte di uno e <b>gliene prendi una</b>', 2, 1],
  pianta: ['Pianta carnivora', 3, 'Puoi scambiare le carte giocate da <b>altri due</b>', 2, 1],
  liana: ['Liana', 4, 'Puoi scambiare la tua carta con quella di <b>chi ti sta accanto</b>', 2, 1],
  falo: ['Falò', 4, 'Butti <b>fino a tre carte</b> che non ti piacciono', 2, 1],
  altalena: ['Altalena', 5, 'Il <b>più alto</b> e il <b>più basso</b> si scambiano i punti', 2, 1],
  stella: ['Stella marina', 6, 'In questo giro i <b>+2</b> e i <b>−2</b> valgono il doppio', 2, 1],
  arco: ['Arco', 6, 'Uno che scegli tu fa <b>2 in meno</b>', 2, 1],
  binocolo: ['Cannoc\u00ADchiale', 7, 'Guardi due carte del mazzo e <b>ne prendi una</b>, l\'altra si butta', 2, 1],
  cannone: ['Cannone', 8, 'Che botto: <b>butti tutte le carte</b> che hai in mano', 2, 1],
  machete: ['Machete', 9, 'Gli effetti di <b>tutte le altre carte</b> non valgono', 2, 1],
  vento: ['Vento in poppa', null, '<b>+2</b> a chi vuoi, anche a te', 5, 3],
  buccia: ['Buccia di banana', null, '<b>−2</b> a chi vuoi', 5, 3],
  sottosopra: ['Sotto\u00ADsopra', null, 'Il <b>più alto</b> e il <b>più basso</b> si scambiano i punti', 2, 1],
  salvagente: ['Salva\u00ADgente', null, 'Se il guaio tocca a te, <b>non lo prendi</b>', 2, 1],
  bottiglia: ['Messaggio in bottiglia', null, 'Se il guaio tocca a te, <b>lo mandi a un altro</b>', 2, 1]
};
// un giorno fortunato esce al posto del guaio: nessuno prende niente di brutto
const FORTUNA = {
  nave: ['Una nave!', 'Chi fa di più avanza <b>del doppio</b>'], arcobaleno: ['Arcobaleno', 'Avanzano <b>tutti</b>, ognuno dei suoi punti'],
  forziere: ['Forziere', 'Chi fa di meno pesca <b>due carte in più</b>'], delfino: ['Delfino amico', 'Chi fa di meno butta via <b>un suo guaio</b>']
};
const ESPANSIONI = {
  fortuna: ['Giorni fortunati', 'Ogni tanto, al posto del guaio, esce una cosa bella'],
  acciacchi: ['Acciacchi', 'Chi prende un guaio fa 1 in meno, finché non avanza coi suoi punti']
};
T.data.isola = { TIPI, NAUFRAGHI, GUAI, VULCANI, CARTE, FORTUNA, ESPANSIONI };
}
