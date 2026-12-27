// Chi è la mummia? (Saboteur): le carte. Regole vere e cosa è deciso da noi in docs/espansioni.md
// GALLERIE: [uscite, quante, cosa ha]. Le uscite vicine sono collegate fra loro, la | le separa: 'N|S' è un vicolo cieco, 'NS|EO' un ponte. Si scende da N (l'ingresso) a S
T.data.mummia = {
  GALLERIE: {
    ns: ['NS', 3], eo: ['EO', 4], ne: ['NE', 5], es: ['ES', 4], nso: ['NSO', 5], eso: ['ESO', 5], neso: ['NESO', 5],
    xn: ['N', 1, 'chiusa'], xe: ['E', 1, 'chiusa'], xns: ['N|S', 1, 'chiusa'], xeo: ['E|O', 1, 'chiusa'], xne: ['N|E', 1, 'chiusa'], xes: ['E|S', 1, 'chiusa'], xnso: ['N|S|O', 1, 'chiusa'], xeso: ['E|S|O', 1, 'chiusa'], xneso: ['N|E|S|O', 1, 'chiusa']
  },
  // Due spedizioni: 30 gallerie in più
  GALLERIE2: {
    ponte: ['NS|EO', 2, 'ponte'], curva1: ['NE|SO', 1, 'ponte'], curva2: ['NO|ES', 1, 'ponte'],
    scalan: ['N', 1, 'scala'], scalae: ['E', 1, 'scala'], scalane: ['NE', 1, 'scala'], scalaes: ['ES', 1, 'scala'],
    blu1: ['NS', 1, 'blu'], blu2: ['EO', 1, 'blu'], blu3: ['NSO', 1, 'blu'], verde1: ['NS', 1, 'verde'], verde2: ['EO', 1, 'verde'], verde3: ['NSO', 1, 'verde'],
    sns: ['NS', 1, 'scarabeo'], seo: ['EO', 1, 'scarabeo'], sne: ['NE', 1, 'scarabeo'], ses: ['ES', 1, 'scarabeo'], snso: ['NSO', 1, 'scarabeo'], seso: ['ESO', 1, 'scarabeo'], sneso: ['NESO', 2, 'scarabeo'], sxns: ['N|S', 1, 'scarabeo'], sxeso: ['E|S|O', 1, 'scarabeo'],
    mns: ['NS|E', 1, 'mista'], meo: ['EO|N', 1, 'mista'], mne: ['NE|S', 1, 'mista'], mes: ['ES|N', 1, 'mista'], mnseo: ['NS|E|O', 1, 'mista'], meons: ['EO|N|S', 1, 'mista']
  },
  COSE: {
    '': ['Galleria', 'Mettila attaccata a una strada che parte dall\'<b>ingresso</b>. Le strade devono combaciare'], chiusa: ['Galleria crollata', 'Da qui <b>non si passa</b>: la strada si ferma'],
    ponte: ['Due strade', 'Due strade che <b>non si toccano</b>: dall\'una non si va nell\'altra'], scala: ['Passaggio segreto', 'È collegato all\'<b>ingresso</b> e agli altri passaggi, ovunque lo metti. Non accanto a una stanza'],
    blu: ['Porta blu', 'Per il tesoro ci passa la spedizione <b>blu</b>, la verde no'], verde: ['Porta verde', 'Per il tesoro ci passa la spedizione <b>verde</b>, la blu no'], scarabeo: ['Galleria con scarabeo', 'Una galleria come le altre. Lo scarabeo vale oro per il <b>Collezionista</b>'], mista: ['Galleria a metà', 'Una strada passa, l\'altra è <b>crollata</b>']
  },
  // azioni: [nome, cosa fa, quante, di che gruppo]
  AZIONI: {
    notorcia: ['Torcia rotta', 'Finché non la ripara, una persona <b>non può scavare</b>', 3], nopiccone: ['Piccone rotto', 'Finché non lo ripara, una persona <b>non può scavare</b>', 3], nocorda: ['Corda spezzata', 'Finché non la ripara, una persona <b>non può scavare</b>', 3],
    torcia: ['Torcia nuova', 'Ripara una <b>torcia</b>, tua o di un altro', 2], piccone: ['Piccone nuovo', 'Ripara un <b>piccone</b>, tuo o di un altro', 2], corda: ['Corda nuova', 'Ripara una <b>corda</b>, tua o di un altro', 2],
    torciacorda: ['Torcia o corda', 'Ripara una <b>torcia</b> o una <b>corda</b>, non tutte e due', 1], torciapiccone: ['Torcia o piccone', 'Ripara una <b>torcia</b> o un <b>piccone</b>, non tutti e due', 1], picconecorda: ['Piccone o corda', 'Ripara un <b>piccone</b> o una <b>corda</b>, non tutti e due', 1],
    papiro: ['Papiro', 'Guardi <b>di nascosto</b> cosa c\'è in una stanza', 6], crollo: ['Crollo', 'Togli una <b>galleria</b> già scavata', 3],
    scimmia: ['Scimmietta ladra', 'A fine giro ruba <b>1 pepita</b> per te', 4, 'spedizioni'], banana: ['Casco di banane', 'Una <b>scimmietta</b> molla tutto e se ne va', 3, 'spedizioni'], botola: ['Botola', 'Chi ci cade <b>non scava</b> e a fine giro <b>non prende niente</b>', 3, 'spedizioni'], salva: ['Una mano', 'Tiri fuori qualcuno da una <b>botola</b>, anche te', 4, 'spedizioni'],
    lente: ['Occhio di falco', 'Guardi di nascosto <b>chi è</b> una persona', 2, 'spedizioni'], cappelli: ['Cambio di cappello', 'Una persona, anche tu, prende <b>un personaggio nuovo</b>', 2, 'spedizioni'], zaini: ['Scambio di zaini', 'Scambi <b>tutte le carte</b> con un altro', 2, 'spedizioni'],
    scambio: ['Stanze girevoli', 'Scegli due stanze coperte: le <b>scambi</b> o fai finta', 1, 'rare'], scavo: ['Tra le macerie', 'Guardi le ultime <b>5 carte buttate</b> e ne prendi una', 1, 'rare'], veto: ['Maledizione!', 'Quando un altro gioca una carta, la <b>blocchi</b>. Si gioca nel turno degli altri', 1, 'rare'], dietro: ['Dietrofront', 'Da adesso si gioca <b>al contrario</b>', 1, 'rare'],
    cassetta: ['Cassetta degli attrezzi', 'Ripara <b>un attrezzo</b> qualsiasi, tuo o di un altro', 1, 'rare'], doppia: ['Doppio scavo', 'Giochi <b>due gallerie</b> in questo turno', 1, 'rare'], sposta: ['Muro scorrevole', 'Sposti <b>l\'ultima galleria</b> messa in un altro posto', 1, 'rare']
  },
  ATTREZZI: { torcia: ['la torcia', 'notorcia'], piccone: ['il piccone', 'nopiccone'], corda: ['la corda', 'nocorda'] },
  // chi siete: [nome, cosa vuole, disegno]
  RUOLI: {
    esploratore: ['Esploratore', 'Arrivate al <b>tesoro</b>. Occhio alle mummie!'], mummia: ['Mummia travestita', 'Non farti scoprire: al tesoro <b>non deve arrivare nessuno</b>'], cacciatore: ['Cacciatore di tesori', 'Vinci solo se al tesoro ci arrivi <b>tu</b>: 4 pepite, e agli altri niente'],
    blu: ['Spedizione blu', 'Al tesoro deve arrivare la spedizione <b>blu</b>. Le porte verdi ti fermano'], verde: ['Spedizione verde', 'Al tesoro deve arrivare la spedizione <b>verde</b>. Le porte blu ti fermano'],
    capo: ['La Professoressa', 'Vinci con la spedizione che trova il tesoro, <b>blu o verde</b>. Prendi 1 pepita in meno'], mercante: ['Il Mercante', 'Vinci <b>con chi vince</b>, mummie comprese. Prendi 2 pepite in meno'], collezionista: ['Il Collezionista', 'Il tesoro non ti interessa: prendi 1 pepita per ogni <b>scarabeo</b> che si vede']
  },
  // le stanze in fondo: [uscite, nome, cosa succede]
  STANZE: { tesoro: ['NESO', 'Il tesoro!', 'La camera del faraone'], vuota1: ['NE', 'Stanza vuota', 'Solo ragnatele'], vuota2: ['NO', 'Stanza vuota', 'Solo ragnatele'], vuota3: ['NESO', 'Stanza vuota', 'Solo ragnatele'], sacco1: ['NESO', 'Sacchetto d\'oro', 'Chi arriva prende 1 pepita'], sacco1b: ['NESO', 'Sacchetto d\'oro', 'Chi arriva prende 1 pepita'], sacco2: ['NESO', 'Sacco d\'oro', 'Chi arriva prende 2 pepite'], cobra: ['NESO', 'Il cobra', 'Chi arriva perde 1 pepita, se ce l\'ha'], scorpione: ['NESO', 'Lo scorpione gigante', 'Il giro finisce: vincono le mummie'] },
  // le gallerie coperte coi forzieri sotto, e cosa c'è dentro: [nome, cosa succede]
  SOPRA: ['neso', 'neso', 'neso', 'nso', 'nso', 'eso', 'eso'],
  FORZIERI: { oro: ['Una pepita!', 'La prende chi ci arriva'], nomappe: ['Papiri bruciati', 'In questo giro i papiri non mostrano più le stanze'], nopesca: ['Tasca bucata', 'Chi ci arriva non pesca'], piu: ['Provviste', 'Chi ci arriva pesca una carta in più'], spinta: ['Meccanismo antico', 'Una stanza coperta si allontana di un posto'], ruba: ['Mano di pietra', 'Chi ci arriva prende una carta a un altro, invece di pescare'], tre: ['Bella scelta', 'Chi ci arriva guarda tre carte e ne tiene una'], spia: ['Specchio magico', 'Chi ci arriva guarda chi è un\'altra persona'], detriti: ['Mucchio di macerie', 'Chi ci arriva prende una fra cinque carte buttate'], sabbia: ['Clessidra rotta', 'Si buttano cinque carte del mazzo'] },
  // quante mummie e quanti esploratori secondo quanti siete (uno avanza coperto); al torneo: mummie, esploratori, cacciatori
  QUANTI: { 3: [1, 3], 4: [1, 4], 5: [2, 4], 6: [2, 5], 7: [3, 5], 8: [3, 6], 9: [3, 7], 10: [4, 7] }, TORNEO: { 5: [1, 3, 1], 6: [2, 3, 1], 7: [2, 3, 2], 8: [3, 3, 2], 9: [3, 4, 2] },
  SPEDIZIONI: { blu: 4, verde: 4, mummia: 3, capo: 1, mercante: 1, collezionista: 2 },
  PEPITE: [[1, 16], [2, 8], [3, 4]],
  ESPANSIONI: {
    spedizioni: ['Due spedizioni', 'Una <b>blu</b> e una <b>verde</b>, e il tesoro è di una sola. Porte, scimmiette, botole e cinque personaggi nuovi. Da 2 a 12', 'blu'], stanze: ['Stanze in più', 'Cinque stanze invece di tre: <b>sacchi d\'oro</b>, un cobra e uno <b>scorpione gigante</b>', 'scorpione'], forzieri: ['I forzieri', 'Quattro <b>forzieri</b> lungo la strada, belli e brutti', 'forziere'],
    guardaroba: ['Il guardaroba', 'Chi ci arriva per primo <b>cambia personaggio</b>', 'guardaroba'], festa: ['Festa nella tomba', 'Quando ci si arriva, i personaggi di tutti si <b>rimescolano</b>', 'festa'], pedaggio: ['Le sfingi', 'Butti una carta e metti una <b>sfinge</b> su un passaggio: chi vuole passare ti paga 1 pepita', 'sfinge'],
    rare: ['Carte rare', 'Sette carte speciali e il <b>Cacciatore di tesori</b>, che vuole l\'oro tutto per sé', 'veto'], rotti: ['Chi è rotto non prende', 'Chi a fine giro ha un <b>attrezzo rotto</b> non prende oro. Non vale con le due spedizioni', 'nopiccone'], torneo: ['Torneo', 'Oro uguale per tutti, 3 a chi arriva e 2 agli altri, e i <b>Cacciatori di tesori</b>. Da 5 a 9', 'tesoro']
  }
};
