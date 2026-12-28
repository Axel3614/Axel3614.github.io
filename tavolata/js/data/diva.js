// La diva (meccanica di Love Letter, docs/espansioni.md): chi lavora in teatro, i mazzi e le partite pronte. Il biglietto per la diva passa di mano in mano:
// chi tieni in mano è chi lo porta. Nomi e testi sono nostri; quante copie, come nelle scatole. I numeri sono quelli del 2019 (la diva è il 9): nelle scatole
// vecchie dal 6 in su sono più bassi di uno, l'ordine è lo stesso, e così ogni carta sta in ogni mazzo.
T.data.diva = {
  // id: [numero, nome, cosa fa, in due parole, c commedia o t tragedia, 1: porta iella]. numero null: non ne ha
  CARTE: {
    giornalista: [0, 'La giornalista', 'Non fa niente subito. A fine mano, se tra chi è ancora dentro sei <b>solo tu</b> ad averla giocata, prendi <b>una rosa</b> in più', 'una rosa in più, se sei solo tu', 'c'],
    maschera: [1, 'La maschera', 'Scegli una persona e di\' un <b>numero</b>, ma non l\'1. Se ce l\'ha in mano, <b>esce</b>', 'indovina il numero', 't'],
    suggeritore: [2, 'Il suggeritore', 'Guarda <b>di nascosto</b> la carta di una persona', 'guarda una carta', 't'],
    baritono: [3, 'Il baritono', 'Gara di acuti con una persona: confrontate le carte di nascosto, e chi ha il numero <b>più basso esce</b>', 'esce il più basso', 't'],
    truccatrice: [4, 'La truccatrice', 'Ti chiudi in camerino: fino al tuo prossimo turno <b>nessuno può sceglierti</b>', 'nessuno ti può scegliere', 't'],
    costumista: [5, 'La costumista', 'Scegli una persona, anche te: <b>butta la sua carta</b> e ne pesca un\'altra', 'fa cambiare carta', 'c'],
    regista: [6, 'Il regista', 'Fai i provini: peschi <b>2 carte</b>, ne tieni una sola e rimetti le altre <b>in fondo al mazzo</b>', 'peschi 2 carte e ne tieni una', 'c'],
    sosia: [7, 'Il sosia', '<b>Scambia</b> la tua carta con quella di una persona', 'scambia le carte', 'c'],
    rivale: [8, 'La rivale', 'Non fa niente. Ma se in mano hai anche <b>la costumista</b> o <b>il sosia</b>, devi giocare lei', 'a volte devi giocarla per forza', 't'],
    diva: [9, 'La diva', 'Se la giochi o la butti, per qualsiasi motivo, <b>esci dalla mano</b>', 'se la butti esci', 't'],
    // quelli della scatola per tanti (Premium)
    imbucato: [0, 'L\'imbucato', 'Tienilo in mano: se <b>una maschera</b> sceglie te, esce lei. Poi lo butti e peschi un\'altra carta', 'frega le maschere', 'c'],
    bagarino: [0, 'Il bagarino', 'Punta su <b>un\'altra persona</b>: se vince lei la mano, prendi <b>una rosa</b> anche tu', 'punta su chi vince', 'c'],
    coreografo: [2, 'Il coreografo', 'Scegli <b>due persone</b>, anche te: si scambiano le carte. Poi guardi una delle due', 'fa scambiare due persone', 'c'],
    signora: [3, 'La signora del palco', 'Col binocolo guarda di nascosto le carte di <b>una o due persone</b>', 'guarda due carte', 't'],
    elettricista: [4, 'L\'elettricista', 'Punta il faro su una persona, anche te: se la prossima carta giocata sceglie qualcuno, deve scegliere <b>lei</b>. Se non può, non succede niente', 'decide chi si sceglie dopo', 'c'],
    ammiratore: [5, 'L\'ammiratore', 'Quando a fine mano si scoprono le carte, la tua vale <b>uno in più</b>', 'uno in più alla fine', 't'],
    comparsa: [7, 'La comparsa', 'Se dopo averla giocata <b>esci dalla mano</b>, prendi <b>una rosa</b>', 'una rosa se esci', 'c'],
    gloria: [8, 'La vecchia gloria', 'Confronta la tua carta con quella di una persona, di nascosto: chi ha il numero <b>più alto esce</b>', 'esce il più alto', 't'],
    direttore: [10, 'Il direttore d\'orchestra', 'Scegli una persona e di\' un <b>numero</b>: se lo indovini prendi <b>una rosa</b>, e lei può cambiare carta. A fine mano perde solo contro la diva', 'indovina e prende una rosa', 't'],
    // una carta sola da altre scatole
    loggione: [null, 'Il loggione', 'Fischia chi ha il numero <b>più basso</b>, zero escluso: <b>esce</b>. Non ha numero: a fine mano perde sempre', 'esce il più basso di tutti', 't'],
    parrucca: [0, 'La parrucca', 'Non fa niente, e durante la mano vale 0. Ma a fine mano <b>vale 8</b>', 'alla fine vale 8', 'c'],
    gemella: [6, 'Una delle gemelle', 'Peschi <b>2 carte</b>, ne tieni una e rimetti le altre in fondo. A fine mano, se un\'altra persona ha giocato <b>l\'altra gemella</b> e siete dentro tutti e due, una rosa a testa', 'peschi 2 carte, in coppia una rosa', 'c'],
    // l'ospite segreto (Archer): conta la carta messa da parte
    critico: [2, 'Il critico', 'Di\' che numero ha <b>l\'ospite segreto</b>, poi guardalo: se hai indovinato <b>vinci la mano</b>', 'indovina l\'ospite segreto', 't'],
    sarta: [4, 'La sarta curiosa', 'A scelta: fino al tuo prossimo turno <b>nessuno può sceglierti</b>, oppure <b>guardi</b> l\'ospite segreto', 'si nasconde o guarda l\'ospite', 'c'],
    portiere: [7, 'Il portiere', 'Scegli una persona, anche te: butta la sua carta e prende <b>l\'ospite segreto</b>. Il nuovo ospite è la prima carta del mazzo', 'fa entrare l\'ospite segreto', 't'],
    trovarobe: [8, 'Il trovarobe', 'Che pasticcio: raccoglie <b>le carte di tutti e l\'ospite segreto</b>, le mescola e le ridà a caso', 'rimescola le carte di tutti', 'c'],
    // tragedia contro commedia (il palazzo di Jabba)
    pulcinella: [0, 'Pulcinella', 'Non fa niente. Ma se a fine mano ce l\'hai <b>ancora in mano</b>, prendi <b>una rosa</b> in più', 'una rosa se lo tieni', 'c'],
    balanzone: [1, 'Balanzone', 'Scegli una persona e di\' un <b>numero</b>: se ce l\'ha, esce. Se sbagli, lei dice un numero <b>a te</b>', 'indovina, ma poi tocca a lei', 'c'],
    colombina: [2, 'Colombina', 'Guarda di nascosto la carta di una persona, oppure quella <b>messa da parte</b>', 'guarda una carta', 'c'],
    capitano: [3, 'Capitan Spaventa', 'Scegli una persona: se ha una carta di <b>tragedia</b> dal 4 in giù, <b>esce</b>', 'contro la tragedia, fino al 4', 'c'],
    brighella: [4, 'Brighella', 'Guarda la carta di una persona. Poi, se vuoi, la <b>scambi</b> con la tua', 'guarda, e scambia se vuole', 'c'],
    ladro: [5, 'Il ladro di scena', 'Una persona mette la sua carta <b>scoperta davanti a te</b>, e ne pesca un\'altra', 'si prende la carta di un altro', 't'],
    arlecchino: [7, 'Arlecchino', 'Scegli una persona: se ha una carta di <b>tragedia</b>, <b>esce</b>', 'contro la tragedia', 'c'],
    tiranno: [8, 'Il tiranno', 'Scegli una persona: se ha una carta di <b>commedia</b>, <b>esce</b>', 'contro la commedia', 't'],
    // la iella (Lovecraft Letter): cose che a teatro portano male. Hanno due facce: la seconda si può usare solo se si è già iellati
    fischio: [1, 'Il fischio', 'Scegli una persona e di\' un <b>numero</b>, ma non l\'1. Se ce l\'ha in mano, <b>esce</b>', 'indovina il numero', 't', 'Scegli una persona: se ha un <b>1</b> esce. Se no, dici un altro numero'],
    candele: [2, 'Le tre candele', 'Guarda <b>di nascosto</b> la carta di una persona', 'guarda una carta', 't', 'Guarda la carta di una persona, poi <b>peschi e giochi</b> un\'altra carta'],
    penna: [3, 'La penna di pavone', 'Confronta la tua carta con quella di una persona: chi ha il numero <b>più basso esce</b>', 'esce il più basso', 'c', 'Scegli una persona: se <b>non è iellata, esce</b>'],
    mantello: [4, 'Il mantello viola', 'Fino al tuo prossimo turno <b>nessuno può sceglierti</b>', 'nessuno ti può scegliere', 't', 'Fino a fine mano <b>niente ti può far uscire</b>'],
    specchio: [5, 'Lo specchio rotto', 'Scegli una persona, anche te: <b>butta la sua carta</b> e ne pesca un\'altra', 'fa cambiare carta', 'c', 'Prendi la carta di una persona e le dai <b>il teschio</b>. Poi giochi un\'altra carta'],
    copione: [7, 'Il copione stregato', '<b>Scambia</b> la tua carta con quella di una persona', 'scambia le carte', 't', 'Raccogli le carte di <b>tutti gli altri</b>, le guardi e le ridai come vuoi tu'],
    lampadario: [8, 'Il lampadario', 'Non fa niente. Ma se in mano hai anche una carta <b>dal 5 in su</b>, devi giocare lui', 'a volte devi giocarlo per forza', 'c', 'Se in mano hai anche una carta <b>dal 5 in su, vinci la mano</b>'],
    tragedia: [9, 'La tragedia innominabile', 'Se la giochi o la butti, per qualsiasi motivo, <b>esci dalla mano</b>', 'se la butti esci', 't', 'Se hai già giocato <b>due carte che portano iella, vinci tutta la partita</b>. Se no esci'],
    teschio: [0, 'Il teschio di scena', 'Te lo rifila lo specchio rotto. Se lo giochi, <b>esci dalla mano</b>', 'se lo giochi esci', 't', 'Se lo giochi, <b>esci dalla mano</b>']
  },
  // id: [nome, com'è, quante copie di ogni carta, numeri diversi dal solito, carte che lì fanno una cosa un po' diversa]
  MAZZI: {
    nuovo: ['Il teatro', '21 carte, quello di partenza', { giornalista: 2, maschera: 6, suggeritore: 2, baritono: 2, truccatrice: 2, costumista: 2, regista: 2, sosia: 1, rivale: 1, diva: 1 }],
    classico: ['Il primo biglietto', '16 carte, senza la giornalista e il regista: il gioco com\'è nato', { maschera: 5, suggeritore: 2, baritono: 2, truccatrice: 2, costumista: 2, sosia: 1, rivale: 1, diva: 1 }],
    iella: ['La iella', 'Certe carte portano male: ti danno poteri fortissimi, ma a ogni turno rischi di uscire. Si vince con 2 rose rosse o con 3 viola', { maschera: 5, suggeritore: 2, baritono: 2, truccatrice: 2, costumista: 2, sosia: 1, rivale: 1, diva: 1, fischio: 1, candele: 1, penna: 1, mantello: 1, specchio: 1, copione: 1, lampadario: 1, tragedia: 1 }, {}, { rivale: 'Non fa niente. Ma se in mano hai anche una carta <b>dal 5 in su</b>, devi giocare lei' }],
    maschere: ['Tragedia e commedia', 'Le maschere della commedia contro i cattivi della tragedia, e a ogni partita si vince in un modo diverso', { pulcinella: 1, maschera: 2, balanzone: 1, suggeritore: 2, colombina: 1, baritono: 2, capitano: 1, truccatrice: 2, brighella: 1, ladro: 2, regista: 1, loggione: 1, arlecchino: 1, tiranno: 1 }, { regista: 5, loggione: 6 }, { maschera: 'Scegli una persona e di\' un <b>numero</b>. Se ce l\'ha in mano, <b>esce</b>', loggione: 'Fischia chi ha il numero <b>più basso</b>, zero escluso: <b>esce</b>' }],
    ospite: ['L\'ospite segreto', 'La carta messa da parte è un ospite segreto: chi lo indovina vince la mano', { maschera: 5, critico: 2, baritono: 2, sarta: 2, costumista: 2, portiere: 1, trovarobe: 1, diva: 1 }, {}, { maschera: 'Scegli una persona, di\' un <b>numero</b> ma non l\'1, poi <b>guarda</b> la sua carta. Se hai indovinato, <b>esce</b>' }]
  },
  // le carte da aggiungere, una per una: quante copie. Ogni cinque carte in più entra anche una maschera, come nella scatola per tanti
  IN_PIU: { imbucato: 1, bagarino: 1, coreografo: 2, signora: 2, elettricista: 2, ammiratore: 2, comparsa: 1, gloria: 1, direttore: 1, loggione: 1, parrucca: 1, gemella: 2 },
  TANTI: ['imbucato', 'bagarino', 'coreografo', 'signora', 'elettricista', 'ammiratore', 'comparsa', 'gloria', 'direttore'],
  REGOLE: {
    mancia: ['La mancia', 'Se fai uscire qualcuno con <b>una maschera</b> prendi <b>una rosa</b>, tranne se era un 4. Per vincere ne servono di più'],
    copioni: ['Un finale a sorpresa', 'All\'inizio della partita esce a caso <b>come si vince la mano</b>, tra quattro modi']
  },
  // come si vince la mano quando finisce il mazzo
  FINALI: {
    alta: ['Il gran finale', 'Vince chi ha in mano il numero <b>più alto</b>'],
    due: ['Tragicommedia', 'Vincono in due: chi ha in mano la <b>commedia</b> più alta e chi ha la <b>tragedia</b> più alta'],
    lacrime: ['Tutto lacrime', 'Contano le carte <b>giocate</b>: vince chi somma di più con quelle di <b>tragedia</b>'],
    risate: ['Tutto risate', 'Contano le carte <b>giocate</b>: vince chi ne ha di più di <b>commedia</b>']
  }
};
