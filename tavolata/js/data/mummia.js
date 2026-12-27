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
  // Due nella piramide (The Duel): gallerie con l'oro, con la sfinge, e un passaggio segreto per colore. Cosa ha: oro1 = una pepita
  GALLERIE3: {
    ons: ['NS', 1, 'oro1'], oeo: ['EO', 1, 'oro1'], one: ['NE', 1, 'oro1'], oes: ['ES', 1, 'oro1'], oneso: ['NESO', 1, 'oro1'],
    sfns: ['NS', 1, 'sfinge'], sfeo: ['EO', 1, 'sfinge'], sfneso: ['NESO', 1, 'sfinge'], pblu: ['ES', 1, 'pblu'], pverde: ['ES', 1, 'pverde']
  },
  // le 18 stanze in fondo, sei a giro: quattro porte per colore. blu2 = porta blu con due pepite
  METE: {
    'm-a': ['NESO', 1, 'vuota'], 'm-b': ['NE', 1, 'vuota'], 'm-c': ['ESO', 1, 'vuota'], 'm-d': ['NE', 1, 'oro1'], 'm-e': ['ES', 1, 'oro1'], 'm-f': ['NSO', 1, 'oro1'], 'm-g': ['NESO', 1, 'oro2'], 'm-h': ['ESO', 1, 'oro2'], 'm-i': ['NE', 1, 'oro3'], 'm-l': ['NSO', 1, 'oro3'],
    'm-b1': ['NSO', 1, 'blu1'], 'm-b2': ['NE', 1, 'blu2'], 'm-b3': ['NESO', 1, 'blu2'], 'm-b4': ['ES', 1, 'blu3'], 'm-v1': ['NSO', 1, 'verde1'], 'm-v2': ['NE', 1, 'verde2'], 'm-v3': ['NESO', 1, 'verde2'], 'm-v4': ['ES', 1, 'verde3']
  },
  // il mazzo della sfida in due: 34 gallerie e 18 azioni, come nella scatola
  DUE: { ns: 2, eo: 2, ne: 2, es: 2, nso: 1, eso: 1, neso: 1, xns: 1, xeso: 1, xneso: 1, ponte: 2, curva1: 1, curva2: 1, blu1: 1, blu2: 1, blu3: 1, verde1: 1, verde2: 1, verde3: 1, ons: 1, oeo: 1, one: 1, oes: 1, oneso: 1, sfns: 1, sfeo: 1, sfneso: 1, pblu: 1, pverde: 1,
    notorcia: 2, nopiccone: 2, nocorda: 2, torcia: 1, piccone: 1, corda: 1, torciacorda: 1, torciapiccone: 1, picconecorda: 1, papiro: 2, crollo: 2, chiave: 2 },
  // Le tombe perdute (The Lost Mines): si cammina nel deserto. Le 40 piste, contate dal ventaglio di carte del regolamento: 26 normali, 5 col cammello, 4 strette e 5 con un ostacolo
  PISTE: {
    'd-ns': ['NS', 3, 'pista'], 'd-eo': ['EO', 3, 'pista'], 'd-ne': ['NE', 3, 'pista'], 'd-es': ['ES', 2, 'pista'], 'd-nso': ['NSO', 5, 'pista'], 'd-eso': ['ESO', 5, 'pista'], 'd-neso': ['NESO', 5, 'pista'],
    'd-cns': ['NS', 1, 'cammello'], 'd-ceo': ['EO', 1, 'cammello'], 'd-cne': ['NE', 1, 'cammello'], 'd-cnso': ['NSO', 1, 'cammello'], 'd-ceso': ['ESO', 1, 'cammello'], 'd-gns': ['NS', 1, 'gola'], 'd-geo': ['EO', 1, 'gola'], 'd-gne': ['NE', 1, 'gola'], 'd-gnso': ['NSO', 1, 'gola'],
    'd-pns': ['NS', 1, 'palma'], 'd-peso': ['ESO', 1, 'palma'], 'd-lns': ['NS', 1, 'lago'], 'd-lnso': ['NSO', 1, 'lago'], 'd-kneso': ['NESO', 1, 'crepa']
  },
  // le due tende da cui si parte e le quattro tombe
  LUOGHI: { 'd-blu': ['NESO', 1, 'tenda'], 'd-verde': ['NESO', 1, 'tenda'], 'd-gemme': ['ESO', 1, 'gemme'], 'd-oro': ['NSO', 1, 'oro'], 'd-argento': ['ESO', 1, 'argento'], 'd-maledetta': ['NSO', 1, 'maledetta'] },
  // Fuga dalla piramide (The Dark Cave): 50 gallerie in tre mazzi. Il numero dopo la f dice quanti passi ci vogliono per attraversarle (0: le porte in fondo e la partenza); la | separa due strade che non si toccano.
  // Quante sono quelle speciali (9 buche, 4 scale, 4 passerelle, 5 cunicoli, 2 vene d'oro) lo dice il regolamento; forme e mazzo li abbiamo decisi noi
  CORRIDOI: {
    'f1-ns': ['NS', 1, 'via1'], 'f1-eo': ['EO', 2, 'via1'], 'f1-ne': ['NE', 1, 'via1'], 'f1-es': ['ES', 1, 'via1'], 'f1-nso': ['NSO', 2, 'via1'], 'f1-eso': ['ESO', 2, 'via1'], 'f1-neso': ['NESO', 2, 'via1'],
    'f1-bneso': ['NESO', 1, 'buca'], 'f1-bnso': ['NSO', 1, 'buca'], 'f1-beso': ['ESO', 1, 'buca'], 'f1-beo': ['EO', 1, 'buca'], 'f1-ses': ['ES', 1, 'scaletta'], 'f1-snso': ['NSO', 1, 'scaletta'], 'f1-c1': ['NE|SO', 1, 'cunicolo'], 'f1-c2': ['NO|ES', 1, 'cunicolo'],
    'f2-ns': ['NS', 1, 'via2'], 'f2-eo': ['EO', 1, 'via2'], 'f2-ne': ['NE', 1, 'via2'], 'f2-es': ['ES', 1, 'via2'], 'f2-nso': ['NSO', 1, 'via2'], 'f2-eso': ['ESO', 1, 'via2'],
    'f2-bneso': ['NESO', 1, 'buca'], 'f2-bes': ['ES', 1, 'buca'], 'f2-seso': ['ESO', 1, 'scaletta'], 'f2-ponte': ['NS|EO', 4, 'passerella'], 'f2-c1': ['NE|SO', 2, 'cunicolo'], 'f2-c2': ['NO|ES', 1, 'cunicolo'], 'f2-vnso': ['NSO', 1, 'vena'],
    'f3-ns': ['NS', 1, 'via3'], 'f3-eo': ['EO', 1, 'via3'], 'f3-ne': ['NE', 1, 'via3'], 'f3-es': ['ES', 1, 'via3'], 'f3-nso': ['NSO', 2, 'via3'], 'f3-eso': ['ESO', 1, 'via3'], 'f3-neso': ['NESO', 2, 'via3'],
    'f3-beso': ['ESO', 1, 'buca'], 'f3-bnso': ['NSO', 1, 'buca'], 'f3-bne': ['NE', 1, 'buca'], 'f3-sne': ['NE', 1, 'scaletta'], 'f3-veso': ['ESO', 1, 'vena']
  },
  PORTE: { 'f0-partenza': ['NESO', 1, 'partenza'], 'f0-uscita': ['ES', 1, 'uscita'], 'f0-buca': ['NE', 1, 'buca'], 'f0-scala': ['ES', 1, 'scaletta'], 'f0-vena': ['NE', 1, 'vena'] },
  // le 32 azioni della fuga, divise nei tre mazzi
  AZIONIFUGA: [{ spiata: 3, sandali: 2, fiaccola: 2, scarabei: 2, tela: 1 }, { spiata: 1, franata: 1, baratto: 1, tela: 1, sandali: 1, fiaccola: 1, scarabei: 1, serpente: 2, ladra: 1 }, { spiata: 1, franata: 2, baratto: 1, tela: 1, scarabei: 2, serpente: 2, ladra: 3 }],
  // i dodici tesori: quanto valgono. In gioco ce ne sono tanti quanti siete
  TESORI: { gemme: [4, 4, 5], oro: [3, 3, 4, 4], argento: [2, 2, 2, 3, 3] },
  COSE: {
    pista: ['Pista', 'Mettila attaccata a una strada <b>qualsiasi</b>. Le strade devono combaciare'], cammello: ['Il cammello', 'Chi <b>parte</b> da qui fa fino a <b>5 passi</b>, invece di 3'], gola: ['Passaggio stretto', 'Ci sta <b>una persona</b> alla volta, e gli altri non passano'],
    palma: ['Palma caduta', 'Non passa <b>nessuno</b> finché uno non usa l\'<b>accetta</b>'], lago: ['Il lago', 'Non passa <b>nessuno</b> finché uno non usa la <b>barca</b>'], crepa: ['Il crepaccio', 'Non passa <b>nessuno</b> finché uno non usa la <b>fune</b>'],
    tenda: ['La tenda', 'Da qui parte la spedizione'], gemme: ['La tomba delle gemme', 'Chi finisce qui il suo turno prende una <b>gemma</b>, se ce ne sono ancora'], oro: ['La tomba d\'oro', 'Chi finisce qui il suo turno prende un <b>tesoro d\'oro</b>, se ce ne sono ancora'], argento: ['La tomba d\'argento', 'Chi finisce qui il suo turno prende un <b>tesoro d\'argento</b>, se ce ne sono ancora'], maledetta: ['La tomba maledetta', 'Il primo che ci entra si prende la <b>maledizione</b>: 2 punti in meno. Poi si passa e basta'],
    '': ['Galleria', 'Mettila attaccata a una strada che parte dall\'<b>ingresso</b>. Le strade devono combaciare'], chiusa: ['Galleria crollata', 'Da qui <b>non si passa</b>: la strada si ferma'],
    ponte: ['Due strade', 'Due strade che <b>non si toccano</b>: dall\'una non si va nell\'altra'], scala: ['Passaggio segreto', 'È collegato all\'<b>ingresso</b> e agli altri passaggi, ovunque lo metti. Non accanto a una stanza'],
    blu: ['Porta blu', 'Per il tesoro ci passa la spedizione <b>blu</b>, la verde no'], verde: ['Porta verde', 'Per il tesoro ci passa la spedizione <b>verde</b>, la blu no'], scarabeo: ['Galleria con scarabeo', 'Una galleria come le altre. Lo scarabeo vale oro per il <b>Collezionista</b>'], mista: ['Galleria a metà', 'Una strada passa, l\'altra è <b>crollata</b>'],
    oro1: ['Galleria d\'oro', 'C\'è <b>1 pepita</b>: la prende chi ci arriva per primo dal suo ingresso'], oro2: ['Due pepite', 'Le prende chi ci arriva per primo dal <b>suo</b> ingresso'], oro3: ['Tre pepite', 'Le prende chi ci arriva per primo dal <b>suo</b> ingresso'], vuota: ['Stanza vuota', 'Solo ragnatele: qui <b>non c\'è oro</b>'],
    via1: ['Galleria', 'Si attraversa con <b>un passo</b>'], via2: ['Galleria con la sabbia', 'Ci vogliono <b>2 passi</b> per attraversarla'], via3: ['Galleria piena di sabbia', 'Ci vogliono <b>3 passi</b> per attraversarla'],
    buca: ['La buca', 'Da qui escono le <b>bestie</b>: scarabei, cobra e scimmiette'], scaletta: ['La scala', 'Tutte le scale sono <b>collegate</b>: dall\'una all\'altra è un passo solo'], passerella: ['La passerella', 'Due strade che non si toccano. Chi passa sul <b>legno</b> perde <b>una carta</b>'], cunicolo: ['Il cunicolo', 'Unisce le due strade, ma chi ci entra lascia <b>una pepita</b>'], vena: ['Vena d\'oro', 'Chi si ferma qui prende <b>una pepita</b>, ma fa vedere a tutti <b>chi è</b>'],
    partenza: ['La partenza', 'Siete partiti da qui. La <b>scala</b> porta a tutte le altre scale'], uscita: ['L\'uscita!', 'Chi arriva sulla scala è <b>salvo</b>, con tutto il suo oro'],
    sfinge: ['La sfinge', 'Non fa passare <b>nessuno</b> finché uno dei due non la paga: costa 1 pepita a fine giro'], pblu: ['Passaggio blu', 'È collegato all\'<b>ingresso blu</b>, ovunque lo metti. Non accanto alle stanze o all\'oro'], pverde: ['Passaggio verde', 'È collegato all\'<b>ingresso verde</b>, ovunque lo metti. Non accanto alle stanze o all\'oro'],
    ...Object.fromEntries([['blu', 'blu'], ['verde', 'verde']].flatMap(([c, n]) => [1, 2, 3].map(x => [c + x, [`Porta ${n}`, `Ci sono <b>${x === 1 ? '1 pepita' : x + ' pepite'}</b>, ma ci entra solo chi è <b>${n}</b>. All'altro serve la chiave`]])))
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
    cassetta: ['Cassetta degli attrezzi', 'Ripara <b>un attrezzo</b> qualsiasi, tuo o di un altro', 1, 'rare'], doppia: ['Doppio scavo', 'Giochi <b>due gallerie</b> in questo turno', 1, 'rare'], sposta: ['Muro scorrevole', 'Sposti <b>l\'ultima galleria</b> messa in un altro posto', 1, 'rare'],
    chiave: ['La chiave', 'Apri una <b>porta</b> dell\'altro colore: resta aperta per tutti e due', 2, 'due'],
    accetta: ['L\'accetta', 'Taglia una <b>palma caduta</b>: da lì si passa, uno alla volta', 3, 'tombe'], barca: ['La barca', 'Con questa si passa un <b>lago</b>, uno alla volta', 3, 'tombe'], fune: ['La fune', 'Con questa si passa un <b>crepaccio</b>, uno alla volta', 3, 'tombe'],
    personatomba: ['Persona o tomba', 'Guardi di nascosto <b>chi è</b> uno di voi, o cosa c\'è in una <b>tomba</b>', 2, 'tombe'], tesoropersona: ['Tesoro o persona', 'Guardi di nascosto quanto vale un <b>tesoro</b>, o <b>chi è</b> uno di voi', 2, 'tombe'], tombatesoro: ['Tomba o tesoro', 'Guardi di nascosto cosa c\'è in una <b>tomba</b>, o quanto vale un <b>tesoro</b>', 2, 'tombe'],
    sabbie: ['Sabbie mobili', 'Mettile su una strada: chi ci passa perde <b>una carta</b>', 2, 'tombe'], cocco: ['Il coccodrillo', 'Mettilo su una strada: di lì non passa <b>nessuno</b>, fino al tuo prossimo turno', 3, 'tombe'], tempesta: ['Tempesta di sabbia', 'Cancella una <b>pista</b> dove non c\'è nessuno', 3, 'tombe'],
    spiata: ['Persona o porta', 'Guardi di nascosto <b>chi è</b> uno di voi, o cosa c\'è dietro una <b>porta</b>', 5, 'fuga'], franata: ['Il soffitto cade', 'Togli una <b>galleria</b> dove non c\'è nessuno', 3, 'fuga'], baratto: ['Scambio di zaini', 'Scambi <b>tutte le carte</b> con un altro. Poi pesca lui, non tu', 2, 'fuga'],
    tela: ['La ragnatela', 'Mettila su una strada: non passa <b>nessuno</b> per due turni', 3, 'fuga'], sandali: ['Sandali veloci', 'Chi li ha fa <b>un passo in più</b> a ogni turno', 3, 'fuga'], fiaccola: ['La fiaccola', 'Brucia una <b>ragnatela</b> o fa scappare una <b>bestia</b>. Poi è finita', 3, 'fuga'],
    scarabei: ['Gli scarabei', 'Escono da una buca e fanno <b>3 passi</b>. Chi incontrano perde <b>una carta</b>', 5, 'fuga'], serpente: ['Il cobra', 'Esce da una buca e fa <b>4 passi</b>. Chi incontra resta <b>fermo un turno</b>', 4, 'fuga'], ladra: ['La scimmietta ladra', 'Esce da una buca e fa <b>5 passi</b>. A chi incontra ruba <b>una pepita</b>', 4, 'fuga']
  },
  ATTREZZI: { torcia: ['la torcia', 'notorcia'], piccone: ['il piccone', 'nopiccone'], corda: ['la corda', 'nocorda'] },
  // chi siete: [nome, cosa vuole, disegno]
  RUOLI: {
    esploratore: ['Esploratore', 'Arrivate al <b>tesoro</b>. Occhio alle mummie!'], mummia: ['Mummia travestita', 'Non farti scoprire: al tesoro <b>non deve arrivare nessuno</b>'], cacciatore: ['Cacciatore di tesori', 'Vinci solo se al tesoro ci arrivi <b>tu</b>: 4 pepite, e agli altri niente'],
    blu: ['Spedizione blu', 'Al tesoro deve arrivare la spedizione <b>blu</b>. Le porte verdi ti fermano'], verde: ['Spedizione verde', 'Al tesoro deve arrivare la spedizione <b>verde</b>. Le porte blu ti fermano'],
    capo: ['La Professoressa', 'Vinci con la spedizione che trova il tesoro, <b>blu o verde</b>. Prendi 1 pepita in meno'], mercante: ['Il Mercante', 'Vinci <b>con chi vince</b>, mummie comprese. Prendi 2 pepite in meno'], collezionista: ['Il Collezionista', 'Il tesoro non ti interessa: prendi 1 pepita per ogni <b>scarabeo</b> che si vede']
  },
  // chi siete nel deserto: tre per spedizione. Con pochi giocatori si tolgono dei leali
  CHISIETE: { leale: ['Leale', 'I tuoi tesori vanno alla <b>tua</b> spedizione, e i punti si dividono'], avido: ['Avido', 'Quello che trovi lo tieni <b>tutto per te</b>. Ma dagli altri non prendi niente'], spia: ['Spia', 'Lavori di nascosto per <b>l\'altra</b> spedizione: i tuoi tesori vanno a loro, e dividi con loro'] },
  // le stanze in fondo: [uscite, nome, cosa succede]
  STANZE: { tesoro: ['NESO', 'Il tesoro!', 'La camera del faraone'], vuota1: ['NE', 'Stanza vuota', 'Solo ragnatele'], vuota2: ['NO', 'Stanza vuota', 'Solo ragnatele'], vuota3: ['NESO', 'Stanza vuota', 'Solo ragnatele'], sacco1: ['NESO', 'Sacchetto d\'oro', 'Chi arriva prende 1 pepita'], sacco1b: ['NESO', 'Sacchetto d\'oro', 'Chi arriva prende 1 pepita'], sacco2: ['NESO', 'Sacco d\'oro', 'Chi arriva prende 2 pepite'], cobra: ['NESO', 'Il cobra', 'Chi arriva perde 1 pepita, se ce l\'ha'], scorpione: ['NESO', 'Lo scorpione gigante', 'Il giro finisce: vincono le mummie'] },
  // le gallerie coperte coi forzieri sotto, e cosa c'è dentro: [nome, cosa succede]
  SOPRA: ['neso', 'neso', 'neso', 'nso', 'nso', 'eso', 'eso'],
  FORZIERI: { oro: ['Una pepita!', 'La prende chi ci arriva'], nomappe: ['Papiri bruciati', 'In questo giro i papiri non mostrano più le stanze'], nopesca: ['Tasca bucata', 'Chi ci arriva non pesca'], piu: ['Provviste', 'Chi ci arriva pesca una carta in più'], spinta: ['Meccanismo antico', 'Una stanza coperta si allontana di un posto'], ruba: ['Mano di pietra', 'Chi ci arriva prende una carta a un altro, invece di pescare'], tre: ['Bella scelta', 'Chi ci arriva guarda tre carte e ne tiene una'], spia: ['Specchio magico', 'Chi ci arriva guarda chi è un\'altra persona'], detriti: ['Mucchio di macerie', 'Chi ci arriva prende una fra cinque carte buttate'], sabbia: ['Clessidra rotta', 'Si buttano cinque carte del mazzo'] },
  // quante mummie e quanti esploratori secondo quanti siete (uno avanza coperto); al torneo: mummie, esploratori, cacciatori
  QUANTI: { 3: [1, 3], 4: [1, 4], 5: [2, 4], 6: [2, 5], 7: [3, 5], 8: [3, 6], 9: [3, 7], 10: [4, 7], 11: [4, 8], 12: [4, 9] }, TORNEO: { 3: [1, 1, 1], 4: [1, 2, 1], 5: [1, 3, 1], 6: [2, 3, 1], 7: [2, 3, 2], 8: [3, 3, 2], 9: [3, 4, 2], 10: [4, 4, 2], 11: [4, 5, 2], 12: [5, 5, 2] },
  SPEDIZIONI: { blu: 4, verde: 4, mummia: 3, capo: 1, mercante: 1, collezionista: 2 },
  PEPITE: [[1, 16], [2, 8], [3, 4]],
  ESPANSIONI: {
    spedizioni: ['Due spedizioni', 'Una <b>blu</b> e una <b>verde</b>, e il tesoro è di una sola. Porte, scimmiette, botole e cinque personaggi nuovi. Da 2 a 12', 'blu'], stanze: ['Stanze in più', 'Cinque stanze invece di tre: <b>sacchi d\'oro</b>, un cobra e uno <b>scorpione gigante</b>', 'scorpione'], forzieri: ['I forzieri', 'Quattro <b>forzieri</b> lungo la strada, belli e brutti', 'forziere'],
    guardaroba: ['Il guardaroba', 'Chi ci arriva per primo <b>cambia personaggio</b>', 'guardaroba'], festa: ['Festa nella tomba', 'Quando ci si arriva, i personaggi di tutti si <b>rimescolano</b>', 'festa'], pedaggio: ['Le sfingi', 'Butti una carta e metti una <b>sfinge</b> su un passaggio: chi vuole passare ti paga 1 pepita', 'sfinge'],
    rare: ['Carte rare', 'Sette carte speciali e il <b>Cacciatore di tesori</b>, che vuole l\'oro tutto per sé', 'veto'], rotti: ['Chi è rotto non prende', 'Chi a fine giro ha un <b>attrezzo rotto</b> non prende oro', 'nopiccone'], torneo: ['Torneo', 'Oro uguale per tutti, 3 a chi arriva e 2 agli altri, e i <b>Cacciatori di tesori</b>', 'tesoro']
  }
};
