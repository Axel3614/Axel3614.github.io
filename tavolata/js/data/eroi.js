// Eroi della domenica (0.62.0): le carte. Meccanica di Here to Slay (docs/espansioni.md, punto 5); nomi, testi e ambiente nostri.
// Ogni effetto è una fila di passi [nome, …] che games/eroi.js fa uno dopo l'altro (OP).
T.data.eroi = {
  // le classi: nome, disegno, colore, il capo (nome, disegno, potere)
  CLASSI: {
    c: { n: 'Cuochi', u: 'cuoco', i: '🍳', c: 'red', capo: ['Lo Chef Furioso', '👨‍🍳', '<b>+2</b> ogni volta che tiri per una <b>sfida</b>.'] },
    b: { n: 'Musicisti', u: 'musicista', i: '🎺', c: 'pink', capo: ['Il Maestro della Banda', '🎼', '<b>+1</b> ogni volta che tiri per l\'effetto di un <b>eroe</b>.'] },
    n: { n: 'Nonne', u: 'nonna', i: '👵', c: 'lilac', capo: ['La Nonna Generale', '👵', 'Ogni <b>spinta</b> che giochi vale <b>1 in più</b>, in su o in giù.'] },
    p: { n: 'Postini', u: 'postino', i: '📬', c: 'mint', capo: ['Il Capo delle Poste', '📯', '<b>+1</b> ogni volta che attacchi un <b>mostro</b>.'] },
    f: { n: 'Furbetti', u: 'furbetto', i: '🦊', c: 'orange', capo: ['Il Volpone', '🦊', 'Una volta per turno, con <b>1 azione</b>, peschi una carta dalla <b>mano di un altro</b>.'] },
    m: { n: 'Prestigiatori', u: 'prestigiatore', i: '🎩', c: 'sky', capo: ['Il Mago Merlotto', '🧙', 'Ogni volta che giochi una <b>magia</b>, peschi una carta.'] }
  },
  // eroi: classe, nome, disegno, tiro, cosa fa, passi
  EROI: {
    macellaio: ['c', 'Il Macellaio', '🔪', 8, 'Mandi a casa <b>un eroe</b> di un altro.', [['rompi']]],
    pina: ['c', 'Pina Forchetta', '🍴', 7, 'Peschi dalla mano di un altro. Se è un <b>eroe</b>, ne peschi un\'altra.', [['chi', 'mano'], ['ancora', 'eroe']]],
    chef: ['c', 'Lo Chef Stellato', '⭐', 7, 'Tutti gli altri <b>scartano una carta</b>. Una la prendi tu.', [['ognuno', 'scarta'], ['raccogli']]],
    toni: ['c', 'Toni Peperon\u00ADcino', '🌶️', 5, 'Peschi dalla mano di un altro. Se è una <b>sfida</b>, ne peschi un\'altra.', [['chi', 'mano'], ['ancora', 'sfida']]],
    piatti: ['c', 'La Lavapiatti', '🍽️', 5, 'Scegli uno: <b>scarta due carte</b>.', [['chi', 'mano'], ['scartaLui', 2]]],
    padella: ['c', 'Ugo Padella', '🍳', 8, 'Peschi <b>due carte</b>. Se c\'è una sfida, mandi a casa <b>un eroe</b>.', [['pescaSfida']]],
    pizza: ['c', 'Il Pizzaiolo', '🍕', 10, 'Scarti fino a <b>tre carte</b>: per ognuna mandi a casa un eroe.', [['scartaPer', 3]]],
    gelato: ['c', 'Il Gelataio Geloso', '🍦', 4, 'Chi ha un <b>cuoco</b> scarta una carta.', [['ognuno', 'scarta', 'c']]],

    zio: ['b', 'Zio Fisar\u00ADmonica', '🎶', 9, 'Scambi <b>tutta la mano</b> con un altro.', [['chi', 'tutti'], ['scambio']]],
    rocco: ['b', 'Rocco Trombone', '🎷', 8, 'Peschi una carta, poi puoi giocare subito <b>un eroe</b>.', [['pesca', 1], ['daMano', 'eroe']]],
    tenore: ['b', 'Il Tenore', '🎤', 8, 'Tutti gli altri <b>ti danno una carta</b>.', [['ognuno', 'dai']]],
    lella: ['b', 'Lella Violino', '🎻', 7, 'Peschi dalla mano di un altro. Se è un <b>eroe</b>, puoi giocarlo subito.', [['chi', 'mano'], ['ruba1', 'eroe']]],
    nino: ['b', 'Nino Chitarra', '🎸', 7, 'Peschi una carta. Se è un <b>eroe</b>, puoi giocarlo subito.', [['pescaSe', 'eroe']]],
    basso: ['b', 'Il Bassista', '😴', 2, 'Non fa <b>niente</b>. Però è un musicista.', []],
    maria: ['b', 'Maria Tamburo', '🥁', 7, 'Peschi <b>due carte</b>.', [['pesca', 2]]],
    dj: ['b', 'DJ Carmelo', '🎧', 6, 'Prendi <b>un eroe</b> a qualcuno, ma il DJ passa con lui.', [['chi', 'eroi'], ['prendiDa'], ['passa']]],

    ninna: ['n', 'Nonna Ninna Nanna', '🌙', 9, 'Fino al tuo prossimo turno i tuoi eroi <b>non si rubano</b>.', [['scudo', 'r']]],
    memoria: ['n', 'Nonna Memoria', '📷', 7, 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
    malocchio: ['n', 'Nonna Malocchio', '🧿', 5, 'Togli <b>un dispetto</b> a un tuo eroe: la carta è tua.', [['togliDispetto']]],
    ciabatta: ['n', 'Nonna Ciabatta', '🥿', 8, 'Per questo turno <b>nessuno può sfidare</b> le tue carte.', [['sicuro']]],
    scialle: ['n', 'Nonna Scialle', '🧣', 8, 'Fino al tuo prossimo turno i tuoi eroi <b>non vanno a casa</b>.', [['scudo', 'd']]],
    rosario: ['n', 'Nonna Rosario', '📿', 6, 'Riprendi <b>una spinta</b> dagli scarti.', [['dagliScarti', 'spinta']]],
    tombola: ['n', 'Nonna Tombola', '🎱', 9, '<b>+5</b> a tutti i tuoi tiri, per questo turno.', [['piu', 5]]],
    brodo: ['n', 'Nonna Brodo', '🍲', 6, '<b>+3</b> a tutti i tuoi tiri, per questo turno.', [['piu', 3]]],

    lente: ['p', 'Ispettrice Lente', '🔎', 7, 'Guardi le <b>prime tre carte</b> del mazzo: una è tua, le altre tornano su come vuoi.', [['cima']]],
    corriere: ['p', 'Corriere Espresso', '📦', 6, 'Puoi giocare subito <b>un oggetto</b>, poi peschi una carta.', [['daMano', 'oggetto'], ['pesca', 1]]],
    stagista: ['p', 'Lo Stagista', '🗑️', 5, 'Riprendi <b>un oggetto</b> dagli scarti.', [['dagliScarti', 'oggetto']]],
    furgone: ['p', 'Gino Furgone', '🚚', 8, 'Peschi <b>due carte</b>. Se c\'è un oggetto, puoi giocarlo subito.', [['pesca2Se', 'oggetto']]],
    posta: ['p', 'Raccoman\u00ADdata Urgente', '✉️', 9, 'Mandi a casa <b>un eroe</b> e peschi una carta.', [['rompi'], ['pesca', 1]]],
    portinaia: ['p', 'La Portinaia', '👀', 5, 'Guardi <b>la mano</b> di un altro.', [['chi', 'mano'], ['guarda']]],
    pacco: ['p', 'Pacco Sorpresa', '🎁', 8, 'Peschi <b>tre carte</b> e ne scarti una.', [['pesca', 3], ['scarta', 1]]],
    sacco: ['p', 'Postino Sacco Pieno', '🎒', 10, 'Peschi finché ne hai <b>sette</b>.', [['finoA', 7]]],

    convince: ['f', 'Lo Zio Convincente', '🤝', 9, '<b>Prendi un eroe</b> a un altro.', [['ruba']]],
    cugino: ['f', 'Il Cugino Furbo', '😏', 10, '<b>Prendi un eroe</b> a un altro, e anche una carta dalla sua mano.', [['chi', 'eroi'], ['prendiDa'], ['rubaMano', 1]]],
    prestito: ['f', 'Quello del Prestito', '💸', 6, 'Peschi <b>due carte</b> dalla mano di un altro. Lui ne pesca una.', [['chi', 'mano'], ['rubaMano', 2], ['luiPesca']]],
    rigattiere: ['f', 'Il Rigattiere', '🛋️', 9, 'Mandi a casa <b>un eroe</b>. Se aveva un oggetto, è tuo.', [['rompi', 1]]],
    velluto: ['f', 'Mano di Velluto', '🧤', 8, 'Guardi la mano di un altro e <b>scegli una carta</b>.', [['chi', 'mano'], ['scegli']]],
    dita: ['f', 'Dita Unte', '🍟', 6, 'Peschi <b>due carte</b> dalla mano di un altro e ne scarti una.', [['chi', 'mano'], ['rubaMano', 2, 1]]],
    gazza: ['f', 'La Gazza Ladra', '💍', 7, 'Peschi una carta da chi ha un <b>furbetto</b>.', [['daOgnuno', 'f']]],
    taschino: ['f', 'Taschino Vuoto', '👖', 6, 'Peschi dalla mano di un altro. Se è un <b>oggetto</b>, puoi giocarlo subito.', [['chi', 'mano'], ['ruba1', 'oggetto']]],

    colomba: ['m', 'Carlo Colomba', '🕊️', 6, 'Peschi dalla mano di un altro. Se è una <b>magia</b>, puoi giocarla subito.', [['chi', 'mano'], ['ruba1', 'magia']]],
    coniglio: ['m', 'Coniglio nel Cilindro', '🐰', 5, 'Riprendi <b>una magia</b> dagli scarti.', [['dagliScarti', 'magia']]],
    puff: ['m', 'Il Mago Puff', '💨', 10, 'Mandi a casa <b>due eroi</b>.', [['rompi'], ['rompi']]],
    ipnotista: ['m', 'L\'Ipnotista', '🌀', 7, 'Scegli uno: deve <b>mandare a casa</b> un suo eroe.', [['chi', 'eroi'], ['sacrificaLui']]],
    fazzoletto: ['m', 'Fazzoletto Infinito', '🎀', 6, 'Peschi una carta. Se è una <b>magia</b>, puoi giocarla subito e ne peschi un\'altra.', [['pescaSe', 'magia', 1]]],
    meta: ['m', 'La Donna a Metà', '✂️', 10, 'Tutti gli altri <b>mandano a casa</b> un loro eroe.', [['ognuno', 'sacrifica']]],
    baffo: ['m', 'Il Grande Baffo', '🧔', 11, '<b>Prendi un eroe</b> e ne mandi a casa un altro.', [['ruba'], ['rompi']]],
    ventriloquo: ['m', 'Il Ventriloquo', '🎭', 10, '<b>Prendi un eroe</b> e tiri subito per il suo effetto.', [['ruba', 1]]]
  },
  // magie: copie, nome, disegno, cosa fa, passi
  MAGIE: {
    rivede: [1, 'Chi si rivede!', '👋', 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
    caffe: [2, 'Caffè doppio', '☕', 'Peschi <b>tre carte</b> e ne scarti una.', [['pesca', 3], ['scarta', 1]]],
    fuori: [2, 'Fuori di qui!', '🚪', 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['scarta', 1], ['rompi']]],
    fortuna: [2, 'Portafortuna', '🍀', '<b>+2</b> a tutti i tuoi tiri, per questo turno.', [['piu', 2]]],
    offerta: [2, 'Offerta irresistibile', '🍰', 'Scarti due carte e <b>prendi un eroe</b> a un altro.', [['scarta', 2], ['ruba']]],
    cambio: [1, 'Facciamo cambio', '🔁', '<b>Prendi un eroe</b> a uno, e gliene dai uno dei tuoi.', [['chi', 'eroi'], ['prendiDa'], ['dallaMia']]],
    vento: [1, 'Colpo di vento', '🌬️', 'Tutti gli <b>oggetti</b> sugli eroi tornano in mano.', [['oggettiVia']]],
    ridammelo: [2, 'Ridammelo!', '🧲', '<b>Un oggetto</b> torna in mano a chi ce l\'ha davanti. Poi peschi una carta.', [['unOggetto'], ['pesca', 1]]]
  },
  // oggetti: copie, nome, disegno, cosa fa, dispetto (si dà agli altri), costume (la classe che dà)
  OGGETTI: {
    bambola: [1, 'Il Manichino', '🧍', 'Se l\'eroe deve andare a casa, <b>ci va il manichino</b>.'],
    medaglia: [2, 'Medaglia di cartone', '🏅', '<b>+2</b> quando tiri per l\'effetto di questo eroe.'],
    gettone: [2, 'Gettone del carrello', '🛒', 'Se il suo tiro <b>non riesce</b>, peschi una carta.'],
    scarpe: [2, 'Scarpe strette', '👞', '<b>−2</b> quando si tira per l\'effetto di questo eroe.', 1],
    febbre: [1, 'Raffred­dore', '🤧', 'L\'effetto di questo eroe <b>non si può usare</b>.', 1],
    multa: [1, 'La multa', '🧾', 'Quando il suo tiro <b>riesce</b>, si scarta una carta.', 1]
  },
  // le spinte: copie, valori
  SPINTE: { su4: [4, [4]], su3: [4, [3, -1]], due: [9, [2, -2]], giu3: [4, [1, -3]], giu4: [4, [-4]] },
  SFIDE: 14,
  // i mostri: nome, disegno, quanti eroi servono, di che classe uno di loro, si vince da, si perde fino a, pena (m: eroi a casa, c: carte), premio.
  // giu: al contrario, si vince tirando basso
  MOSTRI: {
    zanzare: ['La Regina delle Zanzare', '🦟', 2, '', 8, 5, 'm1', 'Quando un altro dà una spinta a un tuo tiro, <b>+1</b> per te.'],
    minestrone: ['Il Minestrone Vivente', '🥘', 3, '', 7, 6, 'm1', '<b>+1</b> a tutti i tuoi tiri.'],
    caprone: ['Il Caprone del Freezer', '🐐', 1, '', 10, 6, 'm1', 'Quando riesce l\'effetto di un tuo eroe, <b>peschi una carta</b>.'],
    pipistrello: ['Il Pipistrello in Cantina', '🦇', 2, '', 9, 6, 'm1', 'Chi ti sfida <b>scarta una carta</b>.'],
    gattone: ['Il Gattone dei Tetti', '🐈', 3, '', 9, 6, 'm1', 'Quando mandi a casa un eroe, puoi <b>prenderlo tu</b>.'],
    biscia: ['La Biscia dello Scarico', '🐍', 2, '', 10, 7, 'm1', 'Ogni volta che qualcuno gioca una <b>spinta</b>, peschi una carta.'],
    drago: ['Il Drago della Caldaia', '🐉', 2, 'b', 8, 4, 'c2', '<b>+1</b> quando tiri per l\'effetto di un eroe.'],
    geco: ['Il Geco Dispettoso', '🦎', 1, '', 5, 8, 'm1', 'Quando ti mandano a casa un eroe, <b>peschi una carta</b>.', 1],
    mammut: ['Il Mammut nel Garage', '🐘', 2, 'p', 8, 4, 'c2', 'Quando peschi un <b>oggetto</b>, puoi giocarlo subito.'],
    gelatina: ['La Gelatina Gigante', '🍮', 4, '', 8, 7, 'm2', 'Hai <b>un\'azione in più</b> a ogni turno.'],
    gufo: ['Il Gufo del Campanile', '🦉', 2, 'm', 8, 4, 'c2', 'Quando peschi una <b>magia</b>, puoi giocarla subito.'],
    dinosauro: ['Il Dinosauro del Museo', '🦖', 2, 'n', 8, 4, 'c2', 'Quando peschi una <b>spinta</b>, ne peschi un\'altra.'],
    tartaruga: ['La Tartaruga in Fontana', '🐢', 1, '', 11, 7, 'm1', 'I tuoi eroi <b>non vanno a casa</b> per colpa degli altri.'],
    pollo: ['Il Pollo Gigante', '🐔', 2, 'c', 8, 4, 'c2', '<b>+1</b> quando tiri per una sfida.'],
    orso: ['L\'Orso del Parcheggio', '🐻', 2, 'f', 8, 4, 'c2', 'I tuoi <b>oggetti</b> non si possono sfidare.']
  },
  // ---- le espansioni (0.63.0), spente di partenza: docs/espansioni.md dice quali effetti sono quelli veri e quali nostri.
  // Eroi: un numero sotto zero vuol dire «o meno»; l'ultimo 1 vuol dire che porta due oggetti. Mostri: l'ultima cosa è quello che si scarta per attaccarli
  PIU: {
    pg: {
      n: 'Pompieri e giardinieri', d: 'I pompieri portano <b>due oggetti</b>, i giardinieri vogliono numeri <b>bassi</b>',
      CLASSI: {
        v: { n: 'Pompieri', u: 'pompiere', i: '🚒', c: 'blu', capo: ['Il Comandante Pompa', '🧑‍🚒', '<b>+1</b> a tutti i tuoi tiri per ogni <b>oggetto</b> sui tuoi eroi.'] },
        g: { n: 'Giardinieri', u: 'giardiniere', i: '🌻', c: 'lime', capo: ['Il Giardiniere Capo', '🧑‍🌾', 'Una volta in ogni turno, anche in quello degli altri, <b>togli 1</b> a un tiro.'] }
      },
      EROI: {
        scala: ['v', 'Toni Autoscala', '🚧', 7, 'Puoi giocare subito fino a <b>due oggetti</b>.', [['daMano', 'oggetto'], ['daMano', 'oggetto']]],
        idrante: ['v', 'Gina Idrante', '💦', 8, 'Scegli uno: i suoi <b>oggetti</b> vengono in mano a te.', [['chi', 'oggetti'], ['prendiOggetti']]],
        accetta: ['v', 'Accetta Benedetta', '🔨', 6, '<b>+4</b> contro i mostri, per questo turno.', [['piuM', 4]], 1],
        elmetto: ['v', 'Elmetto Lucido', '⛑️', 9, 'Peschi una carta per ogni <b>mostro</b> battuto dagli altri.', [['pescaPer', 'mostri']]],
        sirena: ['v', 'Sirena Spiegata', '🚨', 5, 'Peschi una carta per ogni <b>oggetto</b> sui tuoi eroi.', [['pescaPer', 'oggetti']], 1],
        estintore: ['v', 'L\'Estintore', '🧯', 6, 'Per questo turno, ogni volta che mandi a casa un eroe, ne <b>riprendi uno</b> dagli scarti.', [['recupero']], 1],
        capoturno: ['v', 'Il Capoturno', '💪', 8, '<b>Prendi un eroe</b> agli altri per ogni mostro che hai battuto.', [['rubaPer']]],
        completo: ['v', 'Squadra al Completo', '🧑‍🚒', 5, '<b>+1</b> a tutti i tuoi tiri per ogni altro eroe in squadra, per questo turno.', [['piuEroi']], 1],

        talpa: ['g', 'La Talpa', '🕳️', -8, 'Attacchi subito <b>un mostro</b>, senza spendere azioni.', [['attaccoGratis']]],
        ortolano: ['g', 'L\'Ortolano', '🥕', -6, 'Guardi la mano di un altro: se ha un <b>eroe</b>, uno viene in squadra con te.', [['chi', 'mano'], ['eroeDaMano']]],
        foglia: ['g', 'Foglia d\'Autunno', '🍂', -7, 'Mandi a casa un tuo eroe, poi peschi finché ne hai <b>sette</b>.', [['paga', 'eroe', [['finoA', 7]]]]],
        fungo: ['g', 'Il Fungaiolo', '🍄', -7, 'Peschi una carta per ogni <b>giardiniere</b> in squadra, capo compreso.', [['pescaPer', 'g']]],
        serra: ['g', 'La Serra', '🌱', -7, 'Fino al tuo prossimo turno, i tuoi eroi che vanno a casa <b>ti tornano in mano</b>.', [['scudo', 'm']]],
        bulbo: ['g', 'Bulbo Addor\u00ADmentato', '🌷', -5, 'Riprendi <b>un eroe</b> dagli scarti e lo giochi subito.', [['dagliScartiGioca', 'eroe']]],
        girasole: ['g', 'Il Girasole', '🌻', -7, 'Mandi a casa un tuo eroe. Fino al tuo prossimo turno ogni tuo tiro cambia di <b>5</b>, dalla parte che ti serve.', [['paga', 'eroe', [['opz', [5, -5]]]]]],
        siepe: ['g', 'La Siepe Alta', '🌳', -8, 'Per questo turno gli altri <b>non possono dare spinte</b>.', [['zitti']]]
      },
      MAGIE: {
        richiamo: [1, 'Altri mostri, grazie', '📢', 'I <b>mostri</b> sul tavolo cambiano, e hai <b>un\'azione in più</b>.', [['cambiaMostri'], ['azione', 1]]],
        dacapo: [1, 'Tutto da capo', '🧼', 'Scarti <b>tutta la mano</b> e peschi cinque carte.', [['tuttaNuova', 5]]]
      },
      OGGETTI: {
        borsone: [1, 'Borsone senza fondo', '👜', 'Questo eroe si può usare <b>più volte</b> nello stesso turno.'],
        latta: [1, 'Medaglia di latta', '🎖️', '<b>+3</b> quando tiri per l\'effetto di questo eroe.'],
        clessidra: [1, 'La clessidra', '⏳', 'Una volta per turno, se il suo tiro non riesce, <b>l\'azione ti torna</b>.'],
        colla: [1, 'Mani di colla', '🧴', 'Se qualcuno prende un altro eroe della squadra, <b>questo va con lui</b>.', 1],
        filo: [1, 'Legati con lo spago', '🧵', 'Se un altro eroe della squadra va a casa, <b>ci va anche questo</b>.', 1]
      },
      SPINTE: { tre: [4, [3, -3]] },
      MOSTRI: {
        istrice: ['L\'Istrice dell\'Orto', '🦔', 2, 'g', 9, 6, 'm1', 'Ogni volta che qualcuno <b>rinuncia</b> a una carta della sua squadra, peschi una carta.'],
        pianta: ['La Pianta Carnivora', '🌵', 3, '', 10, 7, 'm1', 'Una volta per turno peschi una carta <b>gratis</b>.']
      }
    },
    tf: {
      n: 'Tifosi e fantasmi', d: 'I tifosi picchiano forte, i fantasmi riescono spesso ma <b>vogliono qualcosa in cambio</b>',
      CLASSI: {
        t: { n: 'Tifosi', u: 'tifoso', i: '📣', c: 'prato', capo: ['Il Capocurva', '🏟️', 'Ogni volta che <b>batti un mostro</b>, peschi due carte.'] },
        o: { n: 'Fantasmi', u: 'fantasma', i: '👻', c: 'nebbia', capo: ['Il Fantasma del Castello', '🏰', 'Una volta per turno, con <b>2 azioni</b>, prendi una carta qualsiasi dagli <b>scarti</b>.'] }
      },
      EROI: {
        fumogeno: ['t', 'Fumogeno Acceso', '🧨', 9, 'Mandi a casa <b>un eroe</b>. Se hai già battuto un mostro, un altro ancora.', [['rompi'], ['seMostro']]],
        coro: ['t', 'Il Coro', '🙌', 6, 'Riprendi <b>una sfida</b> dagli scarti.', [['dagliScarti', 'sfida']]],
        trasferta: ['t', 'Sempre in Trasferta', '🚌', 8, '<b>+2</b> contro i mostri per questo turno, e <b>un\'azione in più</b>.', [['piuM', 2], ['azione', 1]], 1],
        maglia: ['t', 'Maglia Sudata', '👕', 6, 'Rinunci a <b>una carta</b> della tua squadra: <b>+5</b> a tutti i tuoi tiri, per questo turno.', [['paga', 'roba', [['piu', 5]]]]],
        rissa: ['t', 'Quello che Litiga', '😤', 6, 'Rinunci a quante carte vuoi della tua squadra: per ognuna ne <b>mandi via una</b> degli altri.', [['rissa']]],
        steward: ['t', 'Lo Steward', '🚷', 7, 'Fino al tuo prossimo turno, chi ti manda a casa un eroe <b>ne perde uno anche lui</b>.', [['scudo', 'v']], 1],
        scatenata: ['t', 'Tifosa Scatenata', '🤯', 9, 'Mandi a casa <b>un eroe</b>. Se era un tifoso, hai <b>un\'azione in più</b>.', [['rompi', 0, 't']]],
        gol: ['t', 'Gol al Novan\u00ADtesimo', '⚽', 12, 'Batti <b>un mostro qualsiasi</b>, poi il tuo turno finisce.', [['batti'], ['fineTurno']], 1],

        lenzuolo: ['o', 'Lenzuolo Volante', '👻', 7, 'Scarti una carta: tutti gli altri ne <b>scartano due</b>.', [['paga', 'mano', [['ognuno', 'scarta2']]]]],
        soffitta: ['o', 'Rumori in Soffitta', '🚪', 5, 'Mandi a casa un tuo eroe. Riprendi <b>un eroe o un oggetto</b> dagli scarti e lo giochi subito.', [['paga', 'eroe', [['dagliScartiGioca', 'eroe', 'oggetto']]]]],
        ossa: ['o', 'Quattro Ossa', '🦴', 6, 'Butti un oggetto della tua squadra. Riprendi <b>un eroe</b> dagli scarti e lo giochi subito.', [['paga', 'oggetto', [['dagliScartiGioca', 'eroe']]]]],
        zucca: ['o', 'Testa di Zucca', '🎃', 6, 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['paga', 'mano', [['rompi']]]]],
        cagnolino: ['o', 'Il Cagnolino Invisibile', '🐶', 4, 'Questo eroe va a casa e peschi <b>tre carte</b>.', [['paga', 'me', [['pesca', 3]]]]],
        candela: ['o', 'Candela Tremolante', '🕯️', 6, 'Scarti una carta. Riprendi <b>una magia</b> dagli scarti e la giochi subito.', [['paga', 'mano', [['dagliScartiGioca', 'magia']]]]],
        vaso: ['o', 'Il Vaso della Zia', '⚱️', 4, 'Questo eroe va a casa e <b>prendi un eroe</b> a un altro.', [['paga', 'me', [['ruba']]]]],
        nebbia: ['o', 'Nebbia in Corridoio', '🌫️', 5, 'Scarti una spinta: per questo turno gli altri <b>non possono darne</b>.', [['paga', 'spinta', [['zitti']]]]]
      },
      MAGIE: {
        invasione: [2, 'Invasione di campo', '🏃', 'Mandi a casa un tuo eroe e <b>un eroe</b> di un altro.', [['paga', 'eroe', [['rompi']]]]],
        seduta: [2, 'Seduta spiritica', '🔔', 'Scarti una carta e ne prendi <b>una qualsiasi</b> dagli scarti.', [['scarta', 1], ['dagliScarti', '*']]]
      },
      OGGETTI: {
        oro: [1, 'Medaglia d\'oro', '🥇', 'Quando tiri per questo eroe puoi scartare <b>fino a tre carte</b>: +2 per ognuna.'],
        modulo: [1, 'Il modulo da compilare', '📋', 'Usare questo eroe costa <b>due azioni</b>.', 1],
        latte: [1, 'Latte scaduto', '🥛', 'Se il suo tiro non riesce, <b>un eroe della squadra va a casa</b>.', 1]
      },
      SPINTE: { su41: [2, [4, -1]], giu41: [2, [1, -4]] },
      MOSTRI: {
        coccodrillo: ['Il Coccodrillo delle Fogne', '🐊', 2, 't', 7, 4, 'm2', '<b>+2</b> ogni volta che attacchi un <b>mostro</b>.'],
        bolletta: ['Lo Spettro della Bolletta', '💀', 2, 'o', 8, 4, 'h', 'Ogni volta che <b>rinunci</b> a una carta della tua squadra, ne prendi una dagli <b>scarti</b>.']
      }
    },
    as: {
      n: 'Gli astrologi', d: 'Una classe sola, tutta di <b>segni zodiacali</b>, e due spinte da sei',
      CLASSI: { s: { n: 'Astrologi', u: 'astrologo', i: '🔮', c: 'acqua', capo: ['La Maga delle Stelle', '🌟', 'Ogni volta che tiri puoi <b>scartare una carta</b>: +1.'] } },
      EROI: {
        bilancia: ['s', 'La Bilancia', '⚖️', 8, 'Riprendi <b>un oggetto</b> dagli scarti e lo giochi subito.', [['dagliScartiGioca', 'oggetto']]],
        ariete: ['s', 'L\'Ariete', '🐏', 7, 'Scarti <b>una spinta</b>: vale per tutti i tuoi tiri di questo turno, quando ti serve.', [['scegliSpinta']]],
        gemelli: ['s', 'I Gemelli', '👯', 7, 'Tiri subito per <b>un altro tuo eroe</b>, con +3.', [['ripeti', 3]]],
        acquario: ['s', 'L\'Acquario', '🏺', 7, 'Prendi <b>un oggetto</b> a un altro e lo metti su un tuo eroe.', [['rubaOggetto']]],
        capricorno: ['s', 'Il Capricorno', '🐐', 10, 'Scambi il <b>capo</b> con un altro.', [['chi', 'capo'], ['scambiaCapi']]],
        leone: ['s', 'Il Leone', '🦁', 7, 'Gli <b>altri astrologi</b> di tutte le squadre tornano in mano.', [['tornaClasse', 's']]],
        scorpione: ['s', 'Lo Scorpione', '🦂', 7, 'Prendi <b>un eroe</b> dagli scarti, tiri subito per lui, poi torna a casa.', [['resuscita']]],
        toro: ['s', 'Il Toro', '🐂', 8, 'Peschi <b>due carte</b>. Se c\'è una magia, hai <b>un\'azione in più</b>.', [['pesca2Az', 'magia']]],
        pesci: ['s', 'I Pesci', '🐟', 7, 'Peschi dalla mano di un altro. Se è una <b>spinta</b>, lui manda a casa un eroe.', [['chi', 'mano'], ['ancoraSac', 'spinta']]]
      },
      MAGIE: { oroscopo: [1, 'L\'oroscopo', '🌠', 'Scarti una carta, poi ne peschi una <b>dalla mano di ognuno</b>.', [['scarta', 1], ['daOgnuno', '']]] },
      SPINTE: { su6: [1, [6], 1], giu6: [1, [-6], 1] },
      MOSTRI: { lupo: ['Il Lupo della Luna Piena', '🐺', 2, 's', 8, 4, 'c2', 'Quando peschi una <b>sfida</b>, puoi buttarla e pescare due carte.'] }
    },
    mo: {
      n: 'Altri mostri', d: 'Tredici mostri in più. Per qualcuno devi <b>scartare una carta</b> prima di attaccare',
      MOSTRI: {
        piccione: ['Il Piccione Imperiale', '🐦', 3, 'bm', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, prendi un eroe a un altro.'],
        terribili: ['I Gemelli Terribili', '👭', 5, '', 7, 6, 'm1', 'Valgono come <b>due mostri</b>.'],
        fenice: ['La Fenice del Barbecue', '🔥', 1, '', 13, 8, 'm1', 'Quando un tuo eroe va a casa, puoi giocarne subito un altro. <b>+2</b> per attaccarla per ogni eroe oltre al primo.'],
        statua: ['La Statua che Ruggisce', '🗿', 1, '', 7, 4, 'm1', 'Ogni volta che giochi una <b>magia</b>, peschi una carta.', 0, 'magia'],
        peluche: ['Il Peluche Posseduto', '🧸', 1, '', 7, 4, 'm1', 'Ogni volta che giochi una <b>sfida</b>, peschi una carta.', 0, 'sfida'],
        serpentone: ['Il Serpentone del Lago', '🦕', 1, '', 7, 4, 'm1', 'Ogni volta che giochi un <b>oggetto</b>, peschi una carta.', 0, 'oggetto'],
        bestione: ['Il Bestione del Cantiere', '🦣', 1, '', 10, 6, 'm1', 'Quando un tuo eroe va a casa, <b>peschi una carta</b>. <b>+1</b> per attaccarlo per ogni eroe oltre al primo.'],
        vespa: ['La Vespa Gigante', '🐝', 1, '', 7, 6, 'm1', 'Quando un tuo eroe deve andare a casa, puoi <b>scartare due carte</b> e salvarlo.', 0, 2],
        squalo: ['Lo Squalo in Piscina', '🦈', 1, '', 9, 6, 'm1', '<b>+1</b> ogni volta che attacchi un <b>mostro</b>.', 0, 1],
        ragno: ['Il Ragno del Ripostiglio', '🕷️', 3, 'cf', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, ne peschi due dalla mano di un altro.'],
        diavolo: ['Il Diavoletto', '👹', 2, '', 8, 5, 'm1', 'Quando peschi una carta, ne peschi <b>due e ne scarti una</b>.'],
        cinghiale: ['Il Cinghiale del Parcheggio', '🐗', 3, 'np', 9, 6, 'm1', 'Se finisci il turno <b>senza carte in mano</b>, ne peschi tre.'],
        polpo: ['Il Polpo del Porto', '🐙', 1, '', 6, 9, 'm1', 'Quando il tiro di un tuo eroe non riesce, <b>peschi una carta</b>.', 1]
      }
    },
    ba: {
      n: 'Le bandiere', d: 'Chi ha <b>tre</b> eroi della stessa classe prende la bandiera. Con tre bandiere si vince',
      EROI: {
        masterchef: ['cn', 'Nonna Masterchef', '🥟', 9, 'Mandi a casa <b>un eroe</b>. I tuoi non ci vanno fino al tuo prossimo turno.', [['rompi'], ['scudo', 'd']]],
        stonato: ['bm', 'Il Mago Stonato', '🎵', 7, 'Riprendi <b>una magia</b> dagli scarti e la giochi subito.', [['dagliScartiGioca', 'magia']]],
        distratto: ['fp', 'Il Postino Distratto', '📫', 7, 'Prendi <b>un oggetto</b> a un altro e lo metti su un tuo eroe.', [['rubaOggetto']]],
        cameriere: ['cb', 'Il Cameriere Canterino', '🍷', 8, 'Tutti gli altri <b>scartano una carta</b>. Tu ne peschi una.', [['ognuno', 'scarta'], ['pesca', 1]]],
        briscola: ['nf', 'Nonna Briscola', '🃏', 6, 'Peschi <b>due carte</b> dalla mano di un altro e gliene dai una.', [['chi', 'mano'], ['rubaMano', 2], ['dai1']]],
        paccomagico: ['pm', 'Il Pacco Magico', '🧳', 6, 'Guardi le <b>prime tre carte</b> del mazzo: una è tua.', [['cima']]],
        karaoke: ['bn', 'Nonna Karaoke', '🎙️', 7, 'Peschi una carta, e <b>+2</b> a tutti i tuoi tiri per questo turno.', [['pesca', 1], ['piu', 2]]],
        rider: ['cp', 'Il Rider', '🛵', 9, 'Peschi una carta e hai <b>un\'azione in più</b>.', [['pesca', 1], ['azione', 1]]],
        baro: ['fm', 'Il Baro', '🎲', 7, 'Tiri subito per <b>un altro tuo eroe</b>, con +2.', [['ripeti', 2]]],
        fornelli: ['cm', 'Il Mago dei Fornelli', '🥄', 7, 'Scarti una carta e mandi a casa <b>un eroe</b>.', [['paga', 'mano', [['rompi']]]]]
      },
      MAGIE: {
        sventola: [2, 'Sventola!', '🎌', 'Per questo turno usi ogni tua <b>bandiera due volte</b>.', [['doppie']]],
        unione: [2, 'L\'unione fa la forza', '🤜', '<b>+1</b> a tutti i tuoi tiri per ogni eroe della classe del tuo capo, per questo turno.', [['piuClasse']]]
      },
      OGGETTI: {
        arcobaleno: [3, 'Maschera arcobaleno', '🌈', 'Scegli tu di che <b>classe</b> diventa questo eroe.'],
        vuota: [2, 'Maschera vuota', '😶', 'Questo eroe <b>non ha più una classe</b>.', 1],
        sbagliata: [3, 'Maschera sbagliata', '🤡', 'Scegli tu di che <b>classe</b> diventa questo eroe.', 1]
      },
      MOSTRI: {
        scarabeo: ['Lo Scarabeo Corazzato', '🐞', 2, '', 9, 6, 'm1', '<b>−1</b> agli altri quando attaccano un <b>mostro</b>.'],
        lingua: ['La Lingua Lunga', '👅', 2, '', 8, 5, 'c2', 'Ogni volta che un altro <b>scarta</b>, peschi una carta.']
      }
    },
    na: {
      n: 'Natale in paese', d: 'Si aprono <b>regali</b>, belli e brutti: vince chi ne ha <b>tre belli</b>. Fino a 4',
      EROI: {
        babbo: ['c', 'Zio Babbo Natale', '🎅', 7, 'Peschi <b>due carte</b>. Se c\'è una sfida, <b>apri un regalo</b>.', [['pescaRegalo']]],
        panettiere: ['c', 'Il Re del Panettone', '🍰', 10, '<b>Apri un regalo</b>.', [['regalo']]],
        campane: ['b', 'Il Coro di Natale', '🔔', 6, 'Peschi una carta per ogni <b>tuo regalo</b>, bello o brutto.', [['pescaPer', 'regali']]],
        zampogna: ['b', 'Lo Zampo\u00ADgnaro', '🐑', 7, 'Peschi una carta, poi puoi giocare subito <b>un eroe</b>.', [['pesca', 1], ['daMano', 'eroe']]],
        nasorosso: ['n', 'Nonna Naso Rosso', '🔴', 7, '<b>+1</b> contro i mostri per ogni <b>tuo regalo</b>, per questo turno.', [['piuRegali']]],
        befana: ['n', 'La Befana', '🧹', 8, 'Dai un tuo regalo <b>brutto</b> a un altro.', [['befana']]],
        letterina: ['p', 'Il Postino delle Letterine', '💌', 6, 'Riprendi <b>un eroe</b> dagli scarti.', [['dagliScarti', 'eroe']]],
        slitta: ['p', 'Il Corriere in Slitta', '🛷', 8, 'Hai <b>un\'azione in più</b> e <b>+1</b> a tutti i tiri di questo turno.', [['azione', 1], ['piu', 1]]],
        ladro: ['f', 'Il Ladro di Regali', '🧦', 9, '<b>Scambi</b> un tuo regalo con uno di un altro.', [['cambiaRegalo']]],
        anticipo: ['f', 'Chi Apre in Anticipo', '🎀', 10, '<b>Apri un regalo</b>.', [['regalo']]],
        elfo: ['m', 'L\'Elfo Stanco', '🧝', 7, 'Butti via un tuo regalo <b>brutto</b>.', [['buttaRegalo']]],
        pupazzo: ['m', 'Il Pupazzo di Neve', '⛄', 8, 'Prendi <b>una magia</b> dagli scarti e la giochi subito.', [['dagliScartiGioca', 'magia']]]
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
