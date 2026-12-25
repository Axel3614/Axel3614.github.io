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
    febbre: [1, 'Raffreddore', '🤧', 'L\'effetto di questo eroe <b>non si può usare</b>.', 1],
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
  }
};
