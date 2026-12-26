// Eroi della domenica (0.62.0): le carte. Meccanica di Here to Slay (docs/espansioni.md, punto 5); nomi, testi e ambiente nostri.
// Dalla 0.71.0 è tutto fantasy (prima era gente del paese): gli identificativi sono rimasti quelli di allora, per non toccare gioco e prove.
// Ogni effetto è una fila di passi [nome, …] che games/eroi.js fa uno dopo l'altro (OP).
T.data.eroi = {
  // le classi: nome, disegno, colore, il capo (nome, disegno, potere)
  CLASSI: {
    c: { n: 'Cavalieri', u: 'cavaliere', i: '⚔️', c: 'red', capo: ['Il Re Attaccabrighe', '🤴', '<b>+2</b> ogni volta che tiri per una <b>sfida</b>.'] },
    b: { n: 'Bardi', u: 'bardo', i: '🎵', c: 'pink', capo: ['La Regina delle Ballate', '🎼', '<b>+1</b> ogni volta che tiri per l\'effetto di un <b>eroe</b>.'] },
    n: { n: 'Nani', u: 'nano', i: '🔨', c: 'lilac', capo: ['Re Barba di Ferro', '🧔', 'Ogni <b>spinta</b> che giochi vale <b>1 in più</b>, in su o in giù.'] },
    p: { n: 'Elfi', u: 'elfo', i: '🏹', c: 'mint', capo: ['La Regina del Bosco', '🧝‍♀️', '<b>+1</b> ogni volta che attacchi un <b>mostro</b>.'] },
    f: { n: 'Goblin', u: 'goblin', i: '💰', c: 'orange', capo: ['Il Gran Goblin', '👺', 'Una volta per turno, con <b>1 azione</b>, peschi una carta dalla <b>mano di un altro</b>.'] },
    m: { n: 'Maghi', u: 'mago', i: '🪄', c: 'sky', capo: ['Il Mago Merlotto', '🧙', 'Ogni volta che giochi una <b>magia</b>, peschi una carta.'] }
  },
  // eroi: classe, nome, disegno, tiro, cosa fa, passi
  EROI: {
    macellaio: ['c', 'Ser Spacca\u00ADtutto', '⚔️', 8, 'Mandi a casa <b>un eroe</b> di un altro.', [['rompi']]],
    pina: ['c', 'Dama Lancia\u00ADlunga', '🐴', 7, 'Peschi dalla mano di un altro. Se è un <b>eroe</b>, ne peschi un\'altra.', [['chi', 'mano'], ['ancora', 'eroe']]],
    chef: ['c', 'Il Paladino Splen\u00ADdente', '✨', 7, 'Tutti gli altri <b>scartano una carta</b>. Una la prendi tu.', [['ognuno', 'scarta'], ['raccogli']]],
    toni: ['c', 'Ser Testa\u00ADcalda', '🔥', 5, 'Peschi dalla mano di un altro. Se è una <b>sfida</b>, ne peschi un\'altra.', [['chi', 'mano'], ['ancora', 'sfida']]],
    piatti: ['c', 'La Spadac\u00ADcina', '🤺', 5, 'Scegli uno: <b>scarta due carte</b>.', [['chi', 'mano'], ['scartaLui', 2]]],
    padella: ['c', 'Ser Guanto di Sfida', '🧤', 8, 'Peschi <b>due carte</b>. Se c\'è una sfida, mandi a casa <b>un eroe</b>.', [['pescaSfida']]],
    pizza: ['c', 'Ser Trespade', '🗡️', 10, 'Scarti fino a <b>tre carte</b>: per ognuna mandi a casa un eroe.', [['scartaPer', 3]]],
    gelato: ['c', 'Il Cava\u00ADliere Geloso', '😒', 4, 'Chi ha un <b>cavaliere</b> scarta una carta.', [['ognuno', 'scarta', 'c']]],

    zio: ['b', 'Il Giullare', '🃏', 9, 'Scambi <b>tutta la mano</b> con un altro.', [['chi', 'tutti'], ['scambio']]],
    rocco: ['b', 'Corno di Guerra', '📯', 8, 'Peschi una carta, poi puoi giocare subito <b>un eroe</b>.', [['pesca', 1], ['daMano', 'eroe']]],
    tenore: ['b', 'La Sirena', '🧜‍♀️', 8, 'Tutti gli altri <b>ti danno una carta</b>.', [['ognuno', 'dai']]],
    lella: ['b', 'Viola Incan\u00ADtatrice', '🎻', 7, 'Peschi dalla mano di un altro. Se è un <b>eroe</b>, puoi giocarlo subito.', [['chi', 'mano'], ['ruba1', 'eroe']]],
    nino: ['b', 'Nino Man\u00ADdolino', '🪕', 7, 'Peschi una carta. Se è un <b>eroe</b>, puoi giocarlo subito.', [['pescaSe', 'eroe']]],
    basso: ['b', 'Il Bardo Stonato', '🙉', 2, 'Non fa <b>niente</b>. Però è un bardo.', []],
    maria: ['b', 'Rulla Tam\u00ADburina', '🥁', 7, 'Peschi <b>due carte</b>.', [['pesca', 2]]],
    dj: ['b', 'Il Piffe\u00ADraio Magico', '🐀', 6, 'Prendi <b>un eroe</b> a qualcuno, ma il pifferaio passa con lui.', [['chi', 'eroi'], ['prendiDa'], ['passa']]],

    ninna: ['n', 'Nano Cate\u00ADnaccio', '🔒', 9, 'Fino al tuo prossimo turno i tuoi eroi <b>non si rubano</b>.', [['scudo', 'r']]],
    memoria: ['n', 'Il Nano Minatore', '⛏️', 7, 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
    malocchio: ['n', 'Brunilde Spezza\u00ADrune', '🔨', 5, 'Togli <b>un dispetto</b> a un tuo eroe: la carta è tua.', [['togliDispetto']]],
    ciabatta: ['n', 'Nano Muso Duro', '😠', 8, 'Per questo turno <b>nessuno può sfidare</b> le tue carte.', [['sicuro']]],
    scialle: ['n', 'Scudo di Granito', '🛡️', 8, 'Fino al tuo prossimo turno i tuoi eroi <b>non vanno a casa</b>.', [['scudo', 'd']]],
    rosario: ['n', 'Il Fabbro delle Rune', '⚒️', 6, 'Riprendi <b>una spinta</b> dagli scarti.', [['dagliScarti', 'spinta']]],
    tombola: ['n', 'Nano Colpo Grosso', '💎', 9, '<b>+5</b> a tutti i tuoi tiri, per questo turno.', [['piu', 5]]],
    brodo: ['n', 'Il Nano Locan\u00ADdiere', '🍺', 6, '<b>+3</b> a tutti i tuoi tiri, per questo turno.', [['piu', 3]]],

    lente: ['p', 'L\'Elfa Vedetta', '🔭', 7, 'Guardi le <b>prime tre carte</b> del mazzo: una è tua, le altre tornano su come vuoi.', [['cima']]],
    corriere: ['p', 'Elfo Passo\u00ADlesto', '💨', 6, 'Puoi giocare subito <b>un oggetto</b>, poi peschi una carta.', [['daMano', 'oggetto'], ['pesca', 1]]],
    stagista: ['p', 'Elfa Trova\u00ADtutto', '🧺', 5, 'Riprendi <b>un oggetto</b> dagli scarti.', [['dagliScarti', 'oggetto']]],
    furgone: ['p', 'Il Cavalca\u00ADcervi', '🦌', 8, 'Peschi <b>due carte</b>. Se c\'è un oggetto, puoi giocarlo subito.', [['pesca2Se', 'oggetto']]],
    posta: ['p', 'Freccia Infal\u00ADlibile', '🏹', 9, 'Mandi a casa <b>un eroe</b> e peschi una carta.', [['rompi'], ['pesca', 1]]],
    portinaia: ['p', 'L\'Elfo Ficcanaso', '👀', 5, 'Guardi <b>la mano</b> di un altro.', [['chi', 'mano'], ['guarda']]],
    pacco: ['p', 'Elfa Tre Frecce', '🎯', 8, 'Peschi <b>tre carte</b> e ne scarti una.', [['pesca', 3], ['scarta', 1]]],
    sacco: ['p', 'Faretra Piena', '🎒', 10, 'Peschi finché ne hai <b>sette</b>.', [['finoA', 7]]],

    convince: ['f', 'Goblin Acchiappa\u00ADeroi', '🥅', 9, '<b>Prendi un eroe</b> a un altro.', [['ruba']]],
    cugino: ['f', 'Goblin Piglia\u00ADtutto', '💰', 10, '<b>Prendi un eroe</b> a un altro, e anche una carta dalla sua mano.', [['chi', 'eroi'], ['prendiDa'], ['rubaMano', 1]]],
    prestito: ['f', 'Il Goblin Ban\u00ADchiere', '🪙', 6, 'Peschi <b>due carte</b> dalla mano di un altro. Lui ne pesca una.', [['chi', 'mano'], ['rubaMano', 2], ['luiPesca']]],
    rigattiere: ['f', 'Goblin Smonta\u00ADtutto', '🔧', 9, 'Mandi a casa <b>un eroe</b>. Se aveva un oggetto, è tuo.', [['rompi', 1]]],
    velluto: ['f', 'Goblin Borseg\u00ADgiatore', '👝', 8, 'Guardi la mano di un altro e <b>scegli una carta</b>.', [['chi', 'mano'], ['scegli']]],
    dita: ['f', 'Goblin Mani Bucate', '🤲', 6, 'Peschi <b>due carte</b> dalla mano di un altro e ne scarti una.', [['chi', 'mano'], ['rubaMano', 2, 1]]],
    gazza: ['f', 'Il Goblin Spione', '👁️', 7, 'Peschi una carta da chi ha un <b>goblin</b>.', [['daOgnuno', 'f']]],
    taschino: ['f', 'Goblin Scassi\u00ADnatore', '🗝️', 6, 'Peschi dalla mano di un altro. Se è un <b>oggetto</b>, puoi giocarlo subito.', [['chi', 'mano'], ['ruba1', 'oggetto']]],

    colomba: ['m', 'La Maga Copiona', '🪞', 6, 'Peschi dalla mano di un altro. Se è una <b>magia</b>, puoi giocarla subito.', [['chi', 'mano'], ['ruba1', 'magia']]],
    coniglio: ['m', 'Il Mago dei Libri', '📚', 5, 'Riprendi <b>una magia</b> dagli scarti.', [['dagliScarti', 'magia']]],
    puff: ['m', 'Il Mago Fulmine', '⚡', 10, 'Mandi a casa <b>due eroi</b>.', [['rompi'], ['rompi']]],
    ipnotista: ['m', 'Il Mago Ipno\u00ADtista', '🌀', 7, 'Scegli uno: deve <b>mandare a casa</b> un suo eroe.', [['chi', 'eroi'], ['sacrificaLui']]],
    fazzoletto: ['m', 'L\'Apprendista Maga', '🌟', 6, 'Peschi una carta. Se è una <b>magia</b>, puoi giocarla subito e ne peschi un\'altra.', [['pescaSe', 'magia', 1]]],
    meta: ['m', 'Maga Meteora', '☄️', 10, 'Tutti gli altri <b>mandano a casa</b> un loro eroe.', [['ognuno', 'sacrifica']]],
    baffo: ['m', 'Il Mago dei Portali', '🕳️', 11, '<b>Prendi un eroe</b> e ne mandi a casa un altro.', [['ruba'], ['rompi']]],
    ventriloquo: ['m', 'La Maga Buratti\u00ADnaia', '🪆', 10, '<b>Prendi un eroe</b> e tiri subito per il suo effetto.', [['ruba', 1]]]
  },
  // magie: copie, nome, disegno, cosa fa, passi
  MAGIE: {
    rivede: [1, 'Chi si rivede!', '👋', 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
    caffe: [2, 'Pozione doppia', '🧪', 'Peschi <b>tre carte</b> e ne scarti una.', [['pesca', 3], ['scarta', 1]]],
    fuori: [2, 'In catapulta!', '🪨', 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['scarta', 1], ['rompi']]],
    fortuna: [2, 'Quadrifoglio incantato', '🍀', '<b>+2</b> a tutti i tuoi tiri, per questo turno.', [['piu', 2]]],
    offerta: [2, 'Forziere d\'oro', '💰', 'Scarti due carte e <b>prendi un eroe</b> a un altro.', [['scarta', 2], ['ruba']]],
    cambio: [1, 'Scambio di corpi', '🔁', '<b>Prendi un eroe</b> a uno, e gliene dai uno dei tuoi.', [['chi', 'eroi'], ['prendiDa'], ['dallaMia']]],
    vento: [1, 'Soffio di drago', '🐲', 'Tutti gli <b>oggetti</b> sugli eroi tornano in mano.', [['oggettiVia']]],
    ridammelo: [2, 'Calamita incantata', '🧲', '<b>Un oggetto</b> torna in mano a chi ce l\'ha davanti. Poi peschi una carta.', [['unOggetto'], ['pesca', 1]]]
  },
  // oggetti: copie, nome, disegno, cosa fa, dispetto (si dà agli altri), costume (la classe che dà)
  OGGETTI: {
    bambola: [1, 'Lo Spaventapasseri', '🎃', 'Se l\'eroe deve andare a casa, <b>ci va lo spaventapasseri</b>.'],
    medaglia: [2, 'Spada quasi magica', '🗡️', '<b>+2</b> quando tiri per l\'effetto di questo eroe.'],
    gettone: [2, 'Anello di consolazione', '💍', 'Se il suo tiro <b>non riesce</b>, peschi una carta.'],
    scarpe: [2, 'Elmo troppo grande', '🪖', '<b>−2</b> quando si tira per l\'effetto di questo eroe.', 1],
    febbre: [1, 'Trasformato in rospo', '🐸', 'L\'effetto di questo eroe <b>non si può usare</b>.', 1],
    multa: [1, 'Borsa bucata', '👝', 'Quando il suo tiro <b>riesce</b>, si scarta una carta.', 1]
  },
  // le spinte: copie, valori
  SPINTE: { su4: [4, [4]], su3: [4, [3, -1]], due: [9, [2, -2]], giu3: [4, [1, -3]], giu4: [4, [-4]] },
  SFIDE: 14,
  // i mostri: nome, disegno, quanti eroi servono, di che classe uno di loro, si vince da, si perde fino a, pena (m: eroi a casa, c: carte), premio.
  // giu: al contrario, si vince tirando basso
  MOSTRI: {
    zanzare: ['La Strega della Palude', '🧙‍♀️', 2, '', 8, 5, 'm1', 'Quando un altro dà una spinta a un tuo tiro, <b>+1</b> per te.'],
    minestrone: ['Il Calderone Vivente', '🫕', 3, '', 7, 6, 'm1', '<b>+1</b> a tutti i tuoi tiri.'],
    caprone: ['Il Mino\u00ADtauro Smarrito', '🐂', 1, '', 10, 6, 'm1', 'Quando riesce l\'effetto di un tuo eroe, <b>peschi una carta</b>.'],
    pipistrello: ['Il Vampiro Dormi\u00ADglione', '🧛', 2, '', 9, 6, 'm1', 'Chi ti sfida <b>scarta una carta</b>.'],
    gattone: ['Il Grifone Rapace', '🦅', 3, '', 9, 6, 'm1', 'Quando mandi a casa un eroe, puoi <b>prenderlo tu</b>.'],
    biscia: ['L\'Idra Indecisa', '🐍', 2, '', 10, 7, 'm1', 'Ogni volta che qualcuno gioca una <b>spinta</b>, peschi una carta.'],
    drago: ['Il Drago Raffred\u00ADdato', '🐉', 2, 'b', 8, 4, 'c2', '<b>+1</b> quando tiri per l\'effetto di un eroe.'],
    geco: ['Lo Gnomo Furioso', '🍄', 1, '', 5, 8, 'm1', 'Quando ti mandano a casa un eroe, <b>peschi una carta</b>.', 1],
    mammut: ['Il Baule Mangione', '🧰', 2, 'p', 8, 4, 'c2', 'Quando peschi un <b>oggetto</b>, puoi giocarlo subito.'],
    gelatina: ['La Melma Gigante', '🟢', 4, '', 8, 7, 'm2', 'Hai <b>un\'azione in più</b> a ogni turno.'],
    gufo: ['La Sfinge Enig\u00ADmista', '🦁', 2, 'm', 8, 4, 'c2', 'Quando peschi una <b>magia</b>, puoi giocarla subito.'],
    dinosauro: ['Il Golem di Pietra', '🗿', 2, 'n', 8, 4, 'c2', 'Quando peschi una <b>spinta</b>, ne peschi un\'altra.'],
    tartaruga: ['La Tarta\u00ADruga Castello', '🐢', 1, '', 11, 7, 'm1', 'I tuoi eroi <b>non vanno a casa</b> per colpa degli altri.'],
    pollo: ['Il Basi\u00ADlisco Strabico', '🐓', 2, 'c', 8, 4, 'c2', '<b>+1</b> quando tiri per una sfida.'],
    orso: ['Il Troll del Ponte', '🌉', 2, 'f', 8, 4, 'c2', 'I tuoi <b>oggetti</b> non si possono sfidare.']
  },
  // ---- le espansioni (0.63.0), spente di partenza: docs/espansioni.md dice quali effetti sono quelli veri e quali nostri.
  // Eroi: un numero sotto zero vuol dire «o meno»; l'ultimo 1 vuol dire che porta due oggetti. Mostri: l'ultima cosa è quello che si scarta per attaccarli
  PIU: {
    pg: {
      n: 'Barbari e druidi', d: 'I barbari portano <b>due oggetti</b>, i druidi vogliono numeri <b>bassi</b>',
      CLASSI: {
        v: { n: 'Barbari', u: 'barbaro', i: '🪓', c: 'blu', capo: ['Il Capotribù', '🐂', '<b>+1</b> a tutti i tuoi tiri per ogni <b>oggetto</b> sui tuoi eroi.'] },
        g: { n: 'Druidi', u: 'druido', i: '🌿', c: 'lime', capo: ['Il Grande Druido', '🌳', 'Una volta in ogni turno, anche in quello degli altri, <b>togli 1</b> a un tiro.'] }
      },
      EROI: {
        scala: ['v', 'Barbaro a Due Mani', '🪓', 7, 'Puoi giocare subito fino a <b>due oggetti</b>.', [['daMano', 'oggetto'], ['daMano', 'oggetto']]],
        idrante: ['v', 'La Saccheg\u00ADgiatrice', '💰', 8, 'Scegli uno: i suoi <b>oggetti</b> vengono in mano a te.', [['chi', 'oggetti'], ['prendiOggetti']]],
        accetta: ['v', 'Ascia Bipenne', '🪓', 6, '<b>+4</b> contro i mostri, per questo turno.', [['piuM', 4]], 1],
        elmetto: ['v', 'Elmo Cornuto', '🐂', 9, 'Peschi una carta per ogni <b>mostro</b> battuto dagli altri.', [['pescaPer', 'mostri']]],
        sirena: ['v', 'Barbara Tutte\u00ADarmi', '⚔️', 5, 'Peschi una carta per ogni <b>oggetto</b> sui tuoi eroi.', [['pescaPer', 'oggetti']], 1],
        estintore: ['v', 'Il Barbaro Gentile', '🌼', 6, 'Per questo turno, ogni volta che mandi a casa un eroe, ne <b>riprendi uno</b> dagli scarti.', [['recupero']], 1],
        capoturno: ['v', 'Il Barbaro Famoso', '💪', 8, '<b>Prendi un eroe</b> agli altri per ogni mostro che hai battuto.', [['rubaPer']]],
        completo: ['v', 'Urlo di Batta\u00ADglia', '📣', 5, '<b>+1</b> a tutti i tuoi tiri per ogni altro eroe in squadra, per questo turno.', [['piuEroi']], 1],

        talpa: ['g', 'Il Druido Talpa', '🕳️', -8, 'Attacchi subito <b>un mostro</b>, senza spendere azioni.', [['attaccoGratis']]],
        ortolano: ['g', 'La Druida delle Bestie', '🐿️', -6, 'Guardi la mano di un altro: se ha un <b>eroe</b>, uno viene in squadra con te.', [['chi', 'mano'], ['eroeDaMano']]],
        foglia: ['g', 'Il Druido d\'Autunno', '🍂', -7, 'Mandi a casa un tuo eroe, poi peschi finché ne hai <b>sette</b>.', [['paga', 'eroe', [['finoA', 7]]]]],
        fungo: ['g', 'Il Druido dei Funghi', '🍄', -7, 'Peschi una carta per ogni <b>druido</b> in squadra, capo compreso.', [['pescaPer', 'g']]],
        serra: ['g', 'La Druida delle Radici', '🌱', -7, 'Fino al tuo prossimo turno, i tuoi eroi che vanno a casa <b>ti tornano in mano</b>.', [['scudo', 'm']]],
        bulbo: ['g', 'La Druida di Prima\u00ADvera', '🌷', -5, 'Riprendi <b>un eroe</b> dagli scarti e lo giochi subito.', [['dagliScartiGioca', 'eroe']]],
        girasole: ['g', 'Druido Sole e Luna', '🌓', -7, 'Mandi a casa un tuo eroe. Fino al tuo prossimo turno ogni tuo tiro cambia di <b>5</b>, dalla parte che ti serve.', [['paga', 'eroe', [['opz', [5, -5]]]]]],
        siepe: ['g', 'Muro di Rovi', '🥀', -8, 'Per questo turno gli altri <b>non possono dare spinte</b>.', [['zitti']]]
      },
      MAGIE: {
        richiamo: [1, 'Altri mostri, grazie', '📯', 'I <b>mostri</b> sul tavolo cambiano, e hai <b>un\'azione in più</b>.', [['cambiaMostri'], ['azione', 1]]],
        dacapo: [1, 'Incantesimo sbagliato', '💥', 'Scarti <b>tutta la mano</b> e peschi cinque carte.', [['tuttaNuova', 5]]]
      },
      OGGETTI: {
        borsone: [1, 'Stivali delle sette leghe', '👢', 'Questo eroe si può usare <b>più volte</b> nello stesso turno.'],
        latta: [1, 'La Spada Parlante', '🗣️', '<b>+3</b> quando tiri per l\'effetto di questo eroe.'],
        clessidra: [1, 'Clessidra magica', '⏳', 'Una volta per turno, se il suo tiro non riesce, <b>l\'azione ti torna</b>.'],
        colla: [1, 'Filtro d\'amore', '💘', 'Se qualcuno prende un altro eroe della squadra, <b>questo va con lui</b>.', 1],
        filo: [1, 'Catena incantata', '⛓️', 'Se un altro eroe della squadra va a casa, <b>ci va anche questo</b>.', 1]
      },
      SPINTE: { tre: [4, [3, -3]] },
      MOSTRI: {
        istrice: ['Lo Spirito del Bosco', '🦌', 2, 'g', 9, 6, 'm1', 'Ogni volta che qualcuno <b>rinuncia</b> a una carta della sua squadra, peschi una carta.'],
        pianta: ['La Pianta Carni\u00ADvora', '🪴', 3, '', 10, 7, 'm1', 'Una volta per turno peschi una carta <b>gratis</b>.']
      }
    },
    tf: {
      n: 'Orchi e non morti', d: 'Gli orchi picchiano forte, i non morti riescono spesso ma <b>vogliono qualcosa in cambio</b>',
      CLASSI: {
        t: { n: 'Orchi', u: 'orco', i: '👹', c: 'prato', capo: ['Il Gran Capo Orco', '👹', 'Ogni volta che <b>batti un mostro</b>, peschi due carte.'] },
        o: { n: 'Non morti', u: 'non morto', i: '💀', c: 'nebbia', capo: ['La Mummia del Re', '⚱️', 'Una volta per turno, con <b>2 azioni</b>, prendi una carta qualsiasi dagli <b>scarti</b>.'] }
      },
      EROI: {
        fumogeno: ['t', 'L\'Orco Bombarolo', '💣', 9, 'Mandi a casa <b>un eroe</b>. Se hai già battuto un mostro, un altro ancora.', [['rompi'], ['seMostro']]],
        coro: ['t', 'L\'Orco Rissoso', '👊', 6, 'Riprendi <b>una sfida</b> dagli scarti.', [['dagliScarti', 'sfida']]],
        trasferta: ['t', 'L\'Orco Cavalcalupi', '🐺', 8, '<b>+2</b> contro i mostri per questo turno, e <b>un\'azione in più</b>.', [['piuM', 2], ['azione', 1]], 1],
        maglia: ['t', 'Orco Tutto\u00ADmuscoli', '💪', 6, 'Rinunci a <b>una carta</b> della tua squadra: <b>+5</b> a tutti i tuoi tiri, per questo turno.', [['paga', 'roba', [['piu', 5]]]]],
        rissa: ['t', 'Due Orchi in Rissa', '😤', 6, 'Rinunci a quante carte vuoi della tua squadra: per ognuna ne <b>mandi via una</b> degli altri.', [['rissa']]],
        steward: ['t', 'L\'Orco Vendicativo', '😡', 7, 'Fino al tuo prossimo turno, chi ti manda a casa un eroe <b>ne perde uno anche lui</b>.', [['scudo', 'v']], 1],
        scatenata: ['t', 'L\'Orchessa Scatenata', '🤯', 9, 'Mandi a casa <b>un eroe</b>. Se era un orco, hai <b>un\'azione in più</b>.', [['rompi', 0, 't']]],
        gol: ['t', 'Orco Colpo Secco', '🔨', 12, 'Batti <b>un mostro qualsiasi</b>, poi il tuo turno finisce.', [['batti'], ['fineTurno']], 1],

        lenzuolo: ['o', 'Il Fantasma Scoccia\u00ADtore', '👻', 7, 'Scarti una carta: tutti gli altri ne <b>scartano due</b>.', [['paga', 'mano', [['ognuno', 'scarta2']]]]],
        soffitta: ['o', 'Lo Zombi Becchino', '⚰️', 5, 'Mandi a casa un tuo eroe. Riprendi <b>un eroe o un oggetto</b> dagli scarti e lo giochi subito.', [['paga', 'eroe', [['dagliScartiGioca', 'eroe', 'oggetto']]]]],
        ossa: ['o', 'Lo Sche\u00ADletro a Pezzi', '🦴', 6, 'Butti un oggetto della tua squadra. Riprendi <b>un eroe</b> dagli scarti e lo giochi subito.', [['paga', 'oggetto', [['dagliScartiGioca', 'eroe']]]]],
        zucca: ['o', 'Testa di Zucca', '🎃', 6, 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['paga', 'mano', [['rompi']]]]],
        cagnolino: ['o', 'Il Cagno\u00ADlino Fantasma', '🐶', 4, 'Questo eroe va a casa e peschi <b>tre carte</b>.', [['paga', 'me', [['pesca', 3]]]]],
        candela: ['o', 'La Candela Stregata', '🕯️', 6, 'Scarti una carta. Riprendi <b>una magia</b> dagli scarti e la giochi subito.', [['paga', 'mano', [['dagliScartiGioca', 'magia']]]]],
        vaso: ['o', 'Lo Zombi Abbrac\u00ADcione', '🧟', 4, 'Questo eroe va a casa e <b>prendi un eroe</b> a un altro.', [['paga', 'me', [['ruba']]]]],
        nebbia: ['o', 'Nebbia dell\'Oltre­tomba', '🌫️', 5, 'Scarti una spinta: per questo turno gli altri <b>non possono darne</b>.', [['paga', 'spinta', [['zitti']]]]]
      },
      MAGIE: {
        invasione: [2, 'Carica!', '🐎', 'Mandi a casa un tuo eroe e <b>un eroe</b> di un altro.', [['paga', 'eroe', [['rompi']]]]],
        seduta: [2, 'Seduta spiritica', '🔮', 'Scarti una carta e ne prendi <b>una qualsiasi</b> dagli scarti.', [['scarta', 1], ['dagliScarti', '*']]]
      },
      OGGETTI: {
        oro: [1, 'Spada leggendaria', '⚔️', 'Quando tiri per questo eroe puoi scartare <b>fino a tre carte</b>: +2 per ognuna.'],
        modulo: [1, 'Armatura pesantissima', '🐌', 'Usare questo eroe costa <b>due azioni</b>.', 1],
        latte: [1, 'Pozione scaduta', '🧪', 'Se il suo tiro non riesce, <b>un eroe della squadra va a casa</b>.', 1]
      },
      SPINTE: { su41: [2, [4, -1]], giu41: [2, [1, -4]] },
      MOSTRI: {
        coccodrillo: ['Il Ciclope col Monocolo', '👁️', 2, 't', 7, 4, 'm2', '<b>+2</b> ogni volta che attacchi un <b>mostro</b>.'],
        bolletta: ['Il Re Sche\u00ADletro', '💀', 2, 'o', 8, 4, 'h', 'Ogni volta che <b>rinunci</b> a una carta della tua squadra, ne prendi una dagli <b>scarti</b>.']
      }
    },
    as: {
      n: 'Le fate', d: 'Una classe sola, piena di <b>incantesimi strani</b>, e due spinte da sei',
      CLASSI: { s: { n: 'Fate', u: 'fata', i: '🧚', c: 'acqua', capo: ['La Fata Madrina', '🧚', 'Ogni volta che tiri puoi <b>scartare una carta</b>: +1.'] } },
      EROI: {
        bilancia: ['s', 'La Fata dei Denti', '🦷', 8, 'Riprendi <b>un oggetto</b> dagli scarti e lo giochi subito.', [['dagliScartiGioca', 'oggetto']]],
        ariete: ['s', 'La Fata Porta\u00ADfortuna', '🍀', 7, 'Scarti <b>una spinta</b>: vale per tutti i tuoi tiri di questo turno, quando ti serve.', [['scegliSpinta']]],
        gemelli: ['s', 'Le Fate Gemelle', '👯', 7, 'Tiri subito per <b>un altro tuo eroe</b>, con +3.', [['ripeti', 3]]],
        acquario: ['s', 'La Fata Dispet\u00ADtosa', '😜', 7, 'Prendi <b>un oggetto</b> a un altro e lo metti su un tuo eroe.', [['rubaOggetto']]],
        capricorno: ['s', 'La Fata Scambia­corone', '👑', 10, 'Scambi il <b>capo</b> con un altro.', [['chi', 'capo'], ['scambiaCapi']]],
        leone: ['s', 'La Fata Prepo\u00ADtente', '😤', 7, 'Le <b>altre fate</b> di tutte le squadre tornano in mano.', [['tornaClasse', 's']]],
        scorpione: ['s', 'La Fata di Mezza\u00ADnotte', '🕛', 7, 'Prendi <b>un eroe</b> dagli scarti, tiri subito per lui, poi torna a casa.', [['resuscita']]],
        toro: ['s', 'La Fata Polve\u00ADrina', '✨', 8, 'Peschi <b>due carte</b>. Se c\'è una magia, hai <b>un\'azione in più</b>.', [['pesca2Az', 'magia']]],
        pesci: ['s', 'La Fata del Lago', '💧', 7, 'Peschi dalla mano di un altro. Se è una <b>spinta</b>, lui manda a casa un eroe.', [['chi', 'mano'], ['ancoraSac', 'spinta']]]
      },
      MAGIE: { oroscopo: [1, 'Pioggia di polverina', '🌠', 'Scarti una carta, poi ne peschi una <b>dalla mano di ognuno</b>.', [['scarta', 1], ['daOgnuno', '']]] },
      SPINTE: { su6: [1, [6], 1], giu6: [1, [-6], 1] },
      MOSTRI: { lupo: ['Il Lupo Mannaro', '🐺', 2, 's', 8, 4, 'c2', 'Quando peschi una <b>sfida</b>, puoi buttarla e pescare due carte.'] }
    },
    mo: {
      n: 'Altri mostri', d: 'Tredici mostri in più. Per qualcuno devi <b>scartare una carta</b> prima di attaccare',
      MOSTRI: {
        piccione: ['La Chimera Liti\u00ADgiosa', '🐐', 3, 'bm', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, prendi un eroe a un altro.'],
        terribili: ['Il Gigante a Due Teste', '👥', 5, '', 7, 6, 'm1', 'Vale come <b>due mostri</b>.'],
        fenice: ['La Fenice', '🔥', 1, '', 13, 8, 'm1', 'Quando un tuo eroe va a casa, puoi giocarne subito un altro. <b>+2</b> per attaccarla per ogni eroe oltre al primo.'],
        statua: ['Il Leone di Pietra', '🗿', 1, '', 7, 4, 'm1', 'Ogni volta che giochi una <b>magia</b>, peschi una carta.', 0, 'magia'],
        peluche: ['L\'Orsetto Stregato', '🧸', 1, '', 7, 4, 'm1', 'Ogni volta che giochi una <b>sfida</b>, peschi una carta.', 0, 'sfida'],
        serpentone: ['Il Mostro del Lago', '🦕', 1, '', 7, 4, 'm1', 'Ogni volta che giochi un <b>oggetto</b>, peschi una carta.', 0, 'oggetto'],
        bestione: ['Il Gigante di Ghiaccio', '❄️', 1, '', 10, 6, 'm1', 'Quando un tuo eroe va a casa, <b>peschi una carta</b>. <b>+1</b> per attaccarlo per ogni eroe oltre al primo.'],
        vespa: ['L\'Arpia Urlante', '🪶', 1, '', 7, 6, 'm1', 'Quando un tuo eroe deve andare a casa, puoi <b>scartare due carte</b> e salvarlo.', 0, 2],
        squalo: ['Lo Squalo Volante', '🦈', 1, '', 9, 6, 'm1', '<b>+1</b> ogni volta che attacchi un <b>mostro</b>.', 0, 1],
        ragno: ['Il Ragno Tessi\u00ADtore', '🕷️', 3, 'cf', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, ne peschi due dalla mano di un altro.'],
        diavolo: ['Il Diavo\u00ADletto', '😈', 2, '', 8, 5, 'm1', 'Quando peschi una carta, ne peschi <b>due e ne scarti una</b>.'],
        cinghiale: ['Il Cin\u00ADghiale Coraz\u00ADzato', '🐗', 3, 'np', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, ne peschi tre.'],
        polpo: ['Il Kraken', '🐙', 1, '', 6, 9, 'm1', 'Quando il tiro di un tuo eroe non riesce, <b>peschi una carta</b>.', 1]
      }
    },
    ba: {
      n: 'Le bandiere', d: 'Chi ha <b>tre</b> eroi della stessa classe prende la bandiera. Con tre bandiere si vince',
      EROI: {
        masterchef: ['cn', 'Il Nano in Armatura', '🛡️', 9, 'Mandi a casa <b>un eroe</b>. I tuoi non ci vanno fino al tuo prossimo turno.', [['rompi'], ['scudo', 'd']]],
        stonato: ['bm', 'Il Mago Cante\u00ADrino', '🎵', 7, 'Riprendi <b>una magia</b> dagli scarti e la giochi subito.', [['dagliScartiGioca', 'magia']]],
        distratto: ['fp', 'Il Goblin Finto Elfo', '🥸', 7, 'Prendi <b>un oggetto</b> a un altro e lo metti su un tuo eroe.', [['rubaOggetto']]],
        cameriere: ['cb', 'Il Cava\u00ADliere Cante\u00ADrino', '🎤', 8, 'Tutti gli altri <b>scartano una carta</b>. Tu ne peschi una.', [['ognuno', 'scarta'], ['pesca', 1]]],
        briscola: ['nf', 'Il Goblin Barbuto', '🧔', 6, 'Peschi <b>due carte</b> dalla mano di un altro e gliene dai una.', [['chi', 'mano'], ['rubaMano', 2], ['dai1']]],
        paccomagico: ['pm', 'L\'Elfa Incantatrice', '✨', 6, 'Guardi le <b>prime tre carte</b> del mazzo: una è tua.', [['cima']]],
        karaoke: ['bn', 'Il Nano Tenore', '🎶', 7, 'Peschi una carta, e <b>+2</b> a tutti i tuoi tiri per questo turno.', [['pesca', 1], ['piu', 2]]],
        rider: ['cp', 'L\'Elfa Cavaliera', '🐎', 9, 'Peschi una carta e hai <b>un\'azione in più</b>.', [['pesca', 1], ['azione', 1]]],
        baro: ['fm', 'Il Goblin Stregone', '🎲', 7, 'Tiri subito per <b>un altro tuo eroe</b>, con +2.', [['ripeti', 2]]],
        fornelli: ['cm', 'La Maga Guer\u00ADriera', '⚔️', 7, 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['paga', 'mano', [['rompi']]]]]
      },
      MAGIE: {
        sventola: [2, 'Sventola!', '🚩', 'Per questo turno usi ogni tua <b>bandiera due volte</b>.', [['doppie']]],
        unione: [2, 'L\'unione fa la forza', '🤜', '<b>+1</b> a tutti i tuoi tiri per ogni eroe della classe del tuo capo, per questo turno.', [['piuClasse']]]
      },
      OGGETTI: {
        arcobaleno: [3, 'Maschera arcobaleno', '🌈', 'Scegli tu di che <b>classe</b> diventa questo eroe.'],
        vuota: [2, 'Maschera vuota', '😶', 'Questo eroe <b>non ha più una classe</b>.', 1],
        sbagliata: [3, 'Maschera sbagliata', '🤡', 'Scegli tu di che <b>classe</b> diventa questo eroe.', 1]
      },
      MOSTRI: {
        scarabeo: ['Lo Scarabeo d\'Oro', '🪲', 2, '', 9, 6, 'm1', '<b>−1</b> agli altri quando attaccano un <b>mostro</b>.'],
        lingua: ['Il Rospo Gigante', '👅', 2, '', 8, 5, 'c2', 'Ogni volta che un altro <b>scarta</b>, peschi una carta.']
      }
    },
    na: {
      n: 'Natale al castello', d: 'Si aprono <b>regali</b>, belli e brutti: vince chi ne ha <b>tre belli</b>. Fino a 4',
      EROI: {
        babbo: ['c', 'Ser Babbo Natale', '🎅', 7, 'Peschi <b>due carte</b>. Se c\'è una sfida, <b>apri un regalo</b>.', [['pescaRegalo']]],
        panettiere: ['c', 'Il Cava\u00ADliere Impac\u00ADchettato', '🎁', 10, '<b>Apri un regalo</b>.', [['regalo']]],
        campane: ['b', 'Il Bardo delle Campane', '🔔', 6, 'Peschi una carta per ogni <b>tuo regalo</b>, bello o brutto.', [['pescaPer', 'regali']]],
        zampogna: ['b', 'Lo Zampo\u00ADgnaro', '🐑', 7, 'Peschi una carta, poi puoi giocare subito <b>un eroe</b>.', [['pesca', 1], ['daMano', 'eroe']]],
        nasorosso: ['n', 'Nano Naso Rosso', '🔴', 7, '<b>+1</b> contro i mostri per ogni <b>tuo regalo</b>, per questo turno.', [['piuRegali']]],
        befana: ['n', 'Il Nano del Carbone', '🪨', 8, 'Dai un tuo regalo <b>brutto</b> a un altro.', [['befana']]],
        letterina: ['p', 'L\'Elfo delle Letterine', '💌', 6, 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
        slitta: ['p', 'L\'Elfa in Slitta', '🛷', 8, 'Hai <b>un\'azione in più</b> e <b>+1</b> a tutti i tiri di questo turno.', [['azione', 1], ['piu', 1]]],
        ladro: ['f', 'Il Goblin Ruba\u00ADregali', '🧦', 9, '<b>Scambi</b> un tuo regalo con uno di un altro.', [['cambiaRegalo']]],
        anticipo: ['f', 'Il Goblin Impa\u00ADziente', '🎀', 10, '<b>Apri un regalo</b>.', [['regalo']]],
        elfo: ['m', 'La Befana', '🧹', 7, 'Butti via un tuo regalo <b>brutto</b>.', [['buttaRegalo']]],
        pupazzo: ['m', 'Il Mago di Neve', '⛄', 8, 'Prendi <b>una magia</b> dagli scarti e la giochi subito.', [['dagliScartiGioca', 'magia']]]
      },
      OGGETTI: {
        biscotti: [1, 'Latte e biscotti', '🍪', 'Quando il suo tiro <b>riesce</b>, puoi <b>scambiare un regalo</b> con un altro.'],
        pattini: [1, 'Pattini affilati', '⛸️', 'Quando il suo tiro <b>non riesce</b>, puoi <b>scambiare un regalo</b> con un altro.']
      },
      MAGIE: { sottoalbero: [2, 'Tutti sotto l\'albero', '🎄', '<b>Ognuno apre un regalo</b>, cominciando da te.', [['sottoAlbero']]] },
      // il capo vestito a festa: uno a testa, a caso
      FESTE: {
        cappello: ['Cappello di Babbo Natale', '🎅', 'Se nel tuo turno fai <b>doppio</b>, peschi una carta.'],
        corna: ['Corna da renna', '🦌', '<b>+1</b> quando attacchi un mostro.'],
        orecchie: ['Orecchie da elfo', '🧝', 'Quando apri un regalo, peschi una carta.'],
        lucine: ['Lucine addosso', '💡', '<b>+1</b> quando tiri per una sfida.']
      },
      SFIDE: { sfbelli: [2, 'Sfida coi fiocchi', '🎁', 'Una sfida con <b>+1</b> per ogni tuo regalo <b>bello</b>.', 'belli'], sfbrutti: [2, 'Sfida col carbone', '🪨', 'Una sfida con <b>+1</b> per ogni tuo regalo <b>brutto</b>.', 'brutti'] },
      // i regali: quanti, nome, disegno, cosa fa a chi ce l'ha, brutto?
      REGALI: {
        calzini: [5, 'Calzini caldi', '🧦', '<b>+1</b> quando tiri per l\'effetto di un eroe.'],
        sacco: [1, 'Il sacco di Babbo Natale', '🎅', 'A inizio turno <b>peschi una carta</b>.'],
        cioccolata: [1, 'Cioccolata calda', '🍫', 'Ogni volta che giochi una <b>magia</b>, peschi una carta.'],
        mistero: [1, 'Il pacco misterioso', '🎁', '<b>+1</b> quando attacchi un <b>mostro</b>.'],
        renna: [1, 'Il naso della renna', '🦌', '<b>+2</b> quando un altro ti <b>sfida</b>.'],
        neve: [1, 'La palla di neve', '❄️', 'Una volta per turno peschi una carta <b>gratis</b>.'],
        petardi: [1, 'I petardi', '🎆', 'Quando mandi a casa un eroe, <b>peschi una carta</b>.'],
        carbone: [2, 'Il carbone', '🪨', '<b>−1</b> a tutti i tuoi tiri.', 1],
        guanti: [1, 'Guanti spaiati', '🧤', '<b>−1</b> quando attacchi un <b>mostro</b>.', 1],
        panettone: [1, 'Panettone dell\'anno scorso', '🍞', 'Quando il tiro di un tuo eroe non riesce, <b>scarti una carta</b>.', 1],
        maglione: [1, 'Il maglione che pizzica', '🧶', '<b>−1</b> quando tiri per l\'effetto di un eroe.', 1],
        amuleto: [1, 'L\'amuleto guardone', '🧿', 'Se nel tuo turno fai <b>11 o più</b>, rinunci a una carta della tua squadra.', 1],
        riciclato: [3, 'Il regalo riciclato', '🐘', 'A fine turno <b>lo passi</b> a chi viene dopo.', 1],
        strati: [2, 'Dieci strati di carta', '📦', 'Ogni volta che apri un regalo, <b>scarti una carta</b>.', 1]
      }
    }
  },
  // le bandiere: cosa fanno, una volta per turno, a chi ce l'ha
  BANDIERE: {
    c: ['Scarti una carta: un altro ne <b>scarta due</b>.', [['paga', 'mano', [['chi', 'mano'], ['scartaLui', 2]]]]],
    b: ['Scarti una carta e <b>tiri per un tuo eroe</b>, anche se ha già tirato.', [['paga', 'mano', [['ripeti', 0]]]]],
    n: ['Scarti una carta e riprendi <b>una spinta</b> dagli scarti.', [['paga', 'mano', [['dagliScarti', 'spinta']]]]],
    p: ['Peschi <b>una carta</b>.', [['pesca', 1]]],
    f: ['Peschi una carta dalla <b>mano di un altro</b>, poi gliene dai una.', [['chi', 'mano'], ['unaDa'], ['dai1']]],
    m: ['Scarti una carta e riprendi <b>una magia</b> dagli scarti.', [['paga', 'mano', [['dagliScarti', 'magia']]]]],
    v: ['Scarti una carta e riprendi <b>un oggetto</b> dagli scarti.', [['paga', 'mano', [['dagliScarti', 'oggetto']]]]],
    g: ['Scarti una carta e ne peschi <b>due</b>.', [['paga', 'mano', [['pesca', 2]]]]],
    t: ['Scarti una carta: <b>+2</b> contro i mostri, per questo turno.', [['paga', 'mano', [['piuM', 2]]]]],
    o: ['Mandi a casa un tuo eroe e peschi <b>tre carte</b>.', [['paga', 'eroe', [['pesca', 3]]]]]
  }
};
