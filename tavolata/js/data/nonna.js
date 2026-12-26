{
// Non svegliare la nonna: le carte e le espansioni (i disegni: js/disegni/nonna.js). Quali scatole vere ricalcano: docs/espansioni.md.
// i tipi di carta: ognuno ha il suo colore, così si capisce a colpo d'occhio
const TIPI = {
  salva: ['Ti salva', 'lemon'], salta: ['Non peschi', 'mint'], pesca: ['Peschi in un altro modo', 'mint'], attacca: ['Turni in più a un altro', 'orange'],
  guarda: ['Guardi le carte', 'sky'], mazzo: ['Cambi il mazzo', 'lilac'], ruba: ['Prendi carte', 'pink'], blocca: ['Dispetti', 'coral'], dolce: ['Dolci: servono due uguali', 'sand']
};
// ogni carta: nome (dice cosa fa), la spiegazione, il tipo
const CARTE = {
  camomilla: ['Camomilla', 'Tienila! Se peschi la nonna si usa da sola e ti salva.', 'salva'],
  minestra: ['Minestra', 'Tienila! Ti salva dalla nonna e fa rientrare uno che è fuori.', 'salva'],
  buona: ['Zia buona', 'Vale come la carta che vuoi tu. E se serve ti salva dalla nonna.', 'salva'],
  armadio: ['Armadio', 'Tienilo in segreto: se peschi una nonna la nascondi qui e non succede niente.', 'salva'],
  piedi: ['Salta', 'Finisci il turno senza pescare.', 'salta'],
  basta: ['Salta tutto', 'Finisci tutti i tuoi turni senza pescare.', 'salta'],
  giro: ['Inverti', 'Finisci senza pescare, e si gioca nell\'altro verso.', 'salta'],
  spinta: ['Attacca', 'Finisci senza pescare. Il prossimo deve fare due turni.', 'attacca'],
  contro: ['Inverti e attacca', 'Si gira nell\'altro verso, e il nuovo prossimo fa due turni.', 'attacca'],
  indica: ['Attacca chi vuoi', 'Finisci senza pescare. Scegli tu chi fa due turni.', 'attacca'],
  indica3: ['Attacca ×3', 'Finisci senza pescare. Scegli tu chi fa tre turni.', 'attacca'],
  tre: ['Tre turni a me', 'Fai tre turni di fila. Se poi attacchi, li passi al prossimo.', 'attacca'],
  tifo: ['Attacco dei fuori', 'Il prossimo fa tre turni per ogni persona che è fuori.', 'attacca'],
  sbircia: ['Guarda 3', 'Vedi solo tu le prossime tre carte del mazzo.', 'guarda'],
  sbircia5: ['Guarda 5', 'Vedi solo tu le prossime cinque carte del mazzo.', 'guarda'],
  occhiata: ['Guarda 1', 'Vedi la prossima carta. Poi la lasci lì o la metti in fondo.', 'guarda'],
  guardafondo: ['Guarda sotto', 'Vedi l\'ultima carta. Poi la lasci lì o la metti in cima.', 'guarda'],
  svela: ['Mostra 3', 'Le prossime tre carte le vedono tutti.', 'guarda'],
  indue: ['Riordina e mostra', 'Metti in ordine le prossime tre, poi le fai vedere al prossimo.', 'guarda'],
  radar: ['Trova la nonna', 'Sai quante carte mancano alla prossima nonna.', 'guarda'],
  mano: ['Guarda la mano', 'Vedi tutte le carte di uno.', 'guarda'],
  sistema: ['Riordina 3', 'Vedi le prossime tre carte e le metti nell\'ordine che vuoi.', 'mazzo'],
  sistemaora: ['Riordina subito', 'Come Riordina 3, ma la giochi anche quando non tocca a te.', 'mazzo'],
  sistema5: ['Riordina 5', 'Vedi le prossime cinque carte e le metti nell\'ordine che vuoi.', 'mazzo'],
  mescola: ['Mescola', 'Mescoli il mazzo: nessuno sa più dov\'è la nonna.', 'mazzo'],
  mescolaora: ['Mescola subito', 'Come Mescola, ma la giochi anche quando non tocca a te.', 'mazzo'],
  finta: ['Finta mescolata', 'Gli altri credono che mescoli. Invece in cima va una carta a caso.', 'mazzo'],
  rovescia: ['Capovolgi', 'Il mazzo si capovolge: l\'ultima carta diventa la prima.', 'mazzo'],
  sotto: ['Scambia', 'La prima e l\'ultima carta del mazzo si scambiano.', 'mazzo'],
  tutte: ['Nonne in cima', 'Tutte le nonne vanno in cima al mazzo, e tu finisci senza pescare.', 'mazzo'],
  fondo: ['Pesca sotto', 'Peschi l\'ultima carta del mazzo invece della prima.', 'pesca'],
  dove: ['Pesca dove vuoi', 'Peschi, ma scegli tu da che punto del mazzo.', 'pesca'],
  scava: ['Pesca o cambia', 'Guardi la carta che peschi: la tieni, o la rimetti e prendi la seconda.', 'pesca'],
  sopra: ['Sotto o in cima', 'Prendi l\'ultima carta: la tieni, o la metti in cima per il prossimo.', 'pesca'],
  rimetti: ['Pesca e rimetti', 'Peschi, e la rimetti nel mazzo dove vuoi. Anche se è la nonna!', 'pesca'],
  piacere: ['Favore', 'Scegli uno: deve darti una carta. La decide lui.', 'ruba'],
  tasca: ['Ruba', 'Rubi una carta a caso a chi vuoi.', 'ruba'],
  mia: ['La tua è mia', 'Scegli uno: la prossima carta che pesca va a te.', 'ruba'],
  scopri: ['Mostrane due', 'Uno sceglie due sue carte e te le mostra: ne prendi una.', 'ruba'],
  scegli: ['Scegli il male', 'Uno decide: butta due carte, o si fa rubare una carta a caso.', 'ruba'],
  tesoro: ['Tutto in fondo', 'Una carta a caso di ogni altro finisce in fondo al mazzo.', 'ruba'],
  pulizie: ['Rimettete', 'Ognuno rimette una carta nel mazzo, poi si mescola.', 'mazzo'],
  ognuno: ['Una a testa', 'Ognuno mette una sua carta in cima al mazzo.', 'mazzo'],
  insieme: ['Pesca o butta', 'Ognuno sceglie: pesca una carta o ne butta una. Tu per ultimo, e hai finito.', 'mazzo'],
  merenda: ['Merenda', 'Tutti danno una carta a uno che è fuori. Anche quando non tocca a te.', 'ruba'],
  restituite: ['Ridate tutto', 'Chi è fuori rimette una carta nel mazzo.', 'mazzo'],
  buio: ['Luce spenta', 'Scegli uno: non vede più le sue carte finché non pesca.', 'blocca'],
  sorte: ['Solo pesca', 'Il prossimo non può giocare carte: pesca e basta, da dove vuole.', 'blocca'],
  quattro: ['Blocca 4', 'Finisci senza pescare. Quattro carte del prossimo restano bloccate.', 'blocca'],
  dispetto: ['Blocca 2', 'Scegli uno: due sue carte restano bloccate finché non pesca.', 'blocca'],
  vetrina: ['In vetrina', 'Scegli uno: una sua carta a caso resta scoperta per tutti.', 'blocca'],
  cane: ['Il cane', 'Chi ha l\'altro cane deve usare la camomilla, o è fuori.', 'blocca'],
  cestino: ['Cestino', 'Sei carte di scorta: chi ti ruba prende da lì, non dalle tue.', 'salva'],
  copione: ['Copia', 'Fa la stessa cosa dell\'ultima carta giocata. O fa coppia con un dolce.', 'ruba'],
  litigio: ['Lite tra zie', 'Tu e un altro: uno prende la zia buona, l\'altro la zia cattiva.', 'blocca'],
  moneta: ['Testa o croce', 'Tu o un altro, a sorte, pesca una carta in più.', 'blocca'],
  corno: ['Cornetto', 'Per tre turni vedi sempre la prossima carta.', 'guarda'],
  quadrifoglio: ['Fortuna', 'La prossima nonna che peschi non ti fa niente.', 'salva'],
  gufo: ['Gufo', 'Scegli uno: per tre turni tiene al massimo quattro carte.', 'blocca'],
  gatto: ['Gatto nero', 'Scegli uno: per tre turni niente Annulla e niente coppie.', 'blocca'],
  sale: ['Sale', 'Togli a te gufo, gatto nero, blocchi e luce spenta.', 'salva'],
  silenzio: ['Annulla', 'Tienila! Quando un altro gioca una carta, la annulli. Anche un altro Annulla.', 'salva'],
  occhio: ['Occhio lungo', 'Quando uno rimette la nonna nel mazzo, vedi dove la mette.', 'guarda'],
  lascia: ['Faccio io', 'Quando uno si salva dalla nonna, decidi tu dove rimetterla.', 'mazzo'],
  trappola: ['Trappola', 'Tienila! È marmellata: chi te la ruba deve usare la camomilla, o è fuori.', 'blocca'],
  nonna: ['La nonna', 'È chiusa nell\'armadio. Se perdi l\'armadio, si sveglia!', 'blocca'],
  biscotto: ['Biscotto', '', 'dolce'], torta: ['Torta', '', 'dolce'], gelato: ['Gelato', '', 'dolce'], ciambella: ['Ciambella', '', 'dolce'], caramella: ['Caramella', '', 'dolce'],
  misto: ['Vassoio', 'Vale come un dolce qualsiasi.', 'dolce']
};
// quante di ogni tipo, come nella scatola
const BASE = { piedi: 4, spinta: 4, piacere: 4, mescola: 4, sbircia: 5, silenzio: 5, biscotto: 4, torta: 4, gelato: 4, ciambella: 4, caramella: 4 };
// I mazzi: la scatola classica e le quattro che si giocano anche da sole (hanno il nome dell'espansione), da 2 a 5 persone. Le quantità sono quelle
// contate sui fogli delle regole (docs/espansioni.md), tranne Malocchio e fortuna, che non le dice: lì sono nostre. Nonne e camomille le mette il gioco
const MAZZI = {
  classico: ['Peschi, e speri', BASE],
  ritorno: ['Chi è fuori tiene le carte, e la minestra lo fa rientrare', { spinta: 2, tifo: 3, silenzio: 5, piedi: 3, basta: 2, sbircia: 4, mescolaora: 2, merenda: 2, copione: 3, restituite: 1, piacere: 3, scava: 4, occhio: 2, biscotto: 4, torta: 4, gelato: 4, ciambella: 4 }],
  zie: ['Una zia vale qualsiasi carta, l\'altra ti manda fuori', { litigio: 3, spinta: 2, indica: 2, piacere: 4, sopra: 2, svela: 3, mescola: 2, silenzio: 5, biscotto: 4, torta: 4, gelato: 4, ciambella: 4, misto: 4 }],
  ciabatta: ['Il più cattivo: si ruba e si attacca di continuo', { sistemaora: 4, insieme: 2, scopri: 4, scegli: 4, silenzio: 6, trappola: 4, mescola: 3, spinta: 4, contro: 4, biscotto: 5, torta: 5, gelato: 5, ciambella: 5 }],
  fortuna: ['Carte che durano tre turni. A ogni partita se ne aggiunge una', { piedi: 4, spinta: 4, piacere: 4, mescola: 3, sbircia: 2, silenzio: 5, occhiata: 4, biscotto: 4, torta: 4, gelato: 4, ciambella: 4 }]
};
// Chi esce torna in 2: solo le carte con la zampa. In 3 solo le altre
const ZAMPA = { spinta: 2, silenzio: 2, piedi: 1, basta: 1, sbircia: 2, mescolaora: 1, copione: 1, piacere: 1, scava: 2, occhio: 1, biscotto: 2, torta: 2, gelato: 2, ciambella: 2 };
// chiave: nome, cosa cambia, le carte in più
const ESPANSIONI = {
  nonno: ['Arriva il nonno', 'Una nonna diventa il nonno: la seconda volta non c\'è camomilla che tenga. Aggiunge una persona', { sistema: 4, fondo: 4, misto: 4, giro: 4, indica: 3 }],
  armadio: ['Roba nascosta', 'Una nonna in più, e un armadio dove nasconderla. Aggiunge una persona', { armadio: 1, sistema5: 1, sbircia5: 1, tutte: 1, buio: 2, pulizie: 1, vetrina: 3, basta: 1, sotto: 3 }],
  cane: ['Il cane', 'Due cani che si cercano, un cestino e tante carte rubate. Aggiunge una persona', { cane: 2, sistemaora: 2, rimetti: 2, mia: 4, tre: 4, ognuno: 2, indue: 2, basta: 1, cestino: 1 }],
  ritorno: ['Chi esce torna', 'Chi è fuori tiene le carte e può rientrare con la minestra. Aggiunge quattro persone', { tifo: 3, occhio: 2, copione: 3, scava: 4, merenda: 2, restituite: 1, mescolaora: 2 }],
  zie: ['Le due zie', 'Una zia vale qualsiasi carta, l\'altra ti manda fuori', { litigio: 3, sopra: 2, svela: 3, misto: 4, indica: 2 }],
  bassi: ['Colpi bassi', 'Turni in più, carte sepolte, nonne spostate', { basta: 2, sistema: 3, contro: 4, tesoro: 1, lascia: 1 }],
  notte: ['Di notte', 'Si guarda sotto, si blocca e si pesca a occhi chiusi', { guardafondo: 2, dove: 1, sorte: 1, fondo: 2, mescola: 1, quattro: 4 }],
  ciabatta: ['La ciabatta', 'Chi ce l\'ha la passa a un altro e gli ruba una carta', { trappola: 4, insieme: 2, scopri: 4, scegli: 4, contro: 4, sistemaora: 4 }],
  fortuna: ['Malocchio e fortuna', 'Carte che durano tre turni. A ogni partita se ne aggiunge una', { occhiata: 3 }],
  rare: ['Carte rare', 'Finte, monete, dispetti e un radar', { indica3: 2, dispetto: 2, rovescia: 1, radar: 1, finta: 1, tasca: 4, moneta: 2, mano: 2 }]
};
// Malocchio e fortuna: due all'inizio, poi una a ogni partita (le buste)
const BUSTE = ['corno', 'gatto', 'quadrifoglio', 'gufo', 'sale'];
T.data.nonna = { TIPI, CARTE, BASE, MAZZI, ZAMPA, ESPANSIONI, BUSTE };
}
