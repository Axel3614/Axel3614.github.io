// Il palazzo dei mostri: le carte. Meccanica di Munchkin (docs/espansioni.md); nomi, testi e numeri nostri, coi mazzi grandi come nella scatola: 95 porte e 73 tesori.
// I testi delle carte li scrive il gioco leggendo questi numeri (games/palazzo.js, dice), così quello che c'è scritto è sempre quello che succede.
T.data.palazzo = {
GIOCO: {
  id: 'palazzo', name: 'Il palazzo dei mostri', color: 'purple', meta: 'Da 3 a 6 · mostri, tesori e dispetti',
  icon: '<path d="M20 92V26L50 8l30 18v66z"/><path d="M42 92V72q8-10 16 0v20z" fill="var(--c)"/><path d="M32 36h12v14H32zM56 36h12v14H56z" fill="var(--c)"/>'
},
// chi sa fare cosa: queste le usano anche gli altri giochi della famiglia, con altri nomi
SA: { pari: ['cacciatore'], spinta: ['cacciatore'], sgambetto: ['ladro'], ruba: ['ladro'], fuga: ['vampiro'], alleato: ['vampiro'], forzuto: ['gigante'], mano: ['gigante'], scendo: ['licantropo'], dieci: ['licantropo'], notte: ['medium'], incanta: ['strega'] },
ESEMPI: ['topo', 'arrabbiato', '', 'elmetto', 'petardo'],
PRONTI: [['palazzo:porta', 'Classico', 'come nella scatola', []], ['palazzo:musicista', 'Palazzo pieno', 'più mostri, razze, mestieri e cavalcature', ['vicini', 'inquilini', 'scuderia']], ['palazzo:chiamata', 'Tutto strano', 'c\'è dentro tutto, tranne il grattacielo', ['vicini', 'inquilini', 'scuderia', 'pianerottoli', 'imbrogli']], ['palazzo:palazzo', 'Il grattacielo', 'venti piani, per chi ha tempo', ['vicini', 'inquilini', 'grattacielo']]],
// da dove vieni, e che mestiere fai: [nome, cosa fa, quante carte, plurale, di che espansione è]
RAZZE: {
  vampiro: ['Vampiro', 'Scappi con <b>+1</b>. Se aiuti a battere un mostro, <b>sali di un piano</b> anche tu.', 3, 'Vampiri'],
  gigante: ['Gigante', 'Porti <b>quanti oggetti grandi</b> vuoi e a fine turno tieni in mano <b>6 carte</b>.', 3, 'Giganti'],
  folletto: ['Folletto', 'A ogni turno vendi <b>un oggetto al doppio</b>. Se non riesci a scappare, butti una carta e <b>ritiri</b>.', 3, 'Folletti'],
  licantropo: ['Licantropo', 'Al posto di una sfortuna puoi <b>scendere di un piano</b>. Se vinci con più di <b>10</b> di scarto, sali di <b>un piano in più</b>.', 3, 'Licantropi', 'inquilini'],
  gnomo: ['Gnomo da giardino', 'I ladri <b>non ti rubano</b> niente. Una volta per lotta, un mostro della tua mano di forza <b>6 o meno</b> combatte per te.', 3, 'Gnomi', 'inquilini']
},
CLASSI: {
  cacciatore: ['Cacciamostri', 'In parità <b>vinci tu</b>. In lotta puoi buttare fino a 3 carte: <b>+1</b> l\'una.', 3, 'Cacciamostri'],
  strega: ['Strega', 'Se scappi, ogni carta che butti vale <b>+1</b> sul dado, fino a 3. O butti tutta la mano, almeno 3 carte, e <b>mandi via</b> un mostro: prendi i tesori ma non sali.', 3, 'Streghe'],
  medium: ['Medium', 'Contro gli spettri butti fino a 3 carte: <b>+3</b> l\'una. Invece di aprire una porta nuova, butti una carta e <b>riapri l\'ultima</b> degli scarti.', 3, 'Medium'],
  ladro: ['Ladro', 'Butti una carta: <b>−2</b> a uno che combatte. O butti una carta e tiri il dado: con <b>4 o più</b> rubi un oggetto piccolo, se no scendi di un piano.', 3, 'Ladri'],
  musicista: ['Musicista', 'Butti una carta e tiri il dado: chi sta a quel piano, o più in basso, <b>ti aiuta gratis</b>. Quando vinci peschi <b>un tesoro in più</b> e poi ne butti uno.', 3, 'Musicisti', 'inquilini'],
  domatore: ['Domatore', 'Butti tutta la mano, almeno 3 carte, e un mostro diventa la tua <b>cavalcatura</b>: vale quanti tesori aveva.', 3, 'Domatori', 'inquilini']
},
// carte che si attaccano a quello che sei
EXTRA: {
  doppio: ['Doppio lavoro', 'Puoi fare <b>due mestieri</b> insieme. Se ne hai uno solo, ne hai i vantaggi e nessuno svantaggio.', 2],
  mezzo: ['Mezzo e mezzo', 'Puoi essere <b>due razze</b> insieme. Se ne hai una sola, ne hai i vantaggi e nessuno svantaggio.', 2],
  esperto: ['Diploma con lode', 'Se hai un mestiere: <b>+3</b> in ogni lotta.', 2, 'inquilini'],
  antico: ['Antica famiglia', 'Se hai una razza: <b>+3</b> in ogni lotta.', 1, 'inquilini'],
  tuttofare: ['Tuttofare', 'Hai <b>tutti i mestieri</b> insieme, e nessuno svantaggio.', 1, 'imbrogli'],
  mutaforma: ['Mutaforma', 'Sei <b>tutte le razze</b> insieme, senza nessuno svantaggio.', 1, 'imbrogli'],
  turbo: ['Motorino truccato', 'Si monta su una cavalcatura: <b>+2</b> in lotta e <b>+1</b> per scappare.', 2, 'scuderia']
},
// i mostri: [nome, forza, tesori, { v: chi gli sta antipatico, fuga: più facile o difficile scappare, calmo: non insegue fino a quel piano, sempre: si scappa sempre, mai: non si scappa col dado,
//   spettro, solo: niente aiuto, nolivello: il piano non conta, piani: quanti se ne salgono, comunque: succede anche a chi scappa, pace: [chi può mandarlo via, 1 se prende i tesori] }, se ti prende]
MOSTRI: {
  topo: ['Il topo di cantina', 1, 1, { v: { medium: 3 } }, [['liv', 1]]],
  pianta: ['La pianta del pianerottolo', 1, 1, { sempre: 1 }, []],
  macchia: ['La macchia sul tappeto', 1, 1, { v: { vampiro: 4 } }, [['o', ['piedi'], ['liv', 1]]]],
  calzini: ['I calzini spaiati', 1, 1, { fuga: 1 }, [['liv', 1]]],
  ragno: ['Il ragno nell\'armadio', 1, 1, { mai: 1 }, [['o', ['corpo'], ['liv', 1]]]],
  portinaio: ['Il portinaio', 2, 1, { spettro: 1, comunque: 1 }, [['liv', 2]]],
  pipistrelli: ['I pipistrelli del sottotetto', 2, 1, { fuga: -1 }, [['liv', 2]]],
  polvere: ['La polvere sotto al letto', 2, 1, { fuga: 1 }, [['o', ['grandi'], ['liv', 1]]]],
  cane: ['Il cane a due teste', 2, 1, { v: { folletto: 3 } }, [['liv', 2]]],
  corvo: ['Il corvo del cornicione', 2, 1, { v: { ladro: 3 } }, [['liv', 1]]],
  gemelle: ['Le gemelle del quarto piano', 4, 2, { spettro: 1, v: { strega: 5 } }, [['liv', 2]]],
  lavatrice: ['La lavatrice impazzita', 4, 2, { v: { vampiro: 5 } }, [['lati']]],
  lumache: ['Le lumache del lavandino', 4, 2, { fuga: -2 }, [['dadocarte']]],
  cavallo: ['Il cavallo a dondolo stregato', 4, 2, { spettro: 1, v: { gigante: 5 } }, [['liv', 2]]],
  vasca: ['Occupato!', 6, 2, { v: { strega: 6 } }, [['scelta', ['manocarte'], ['liv', 2]]]],
  suona: ['Quello che suona di notte', 6, 2, { v: { cacciatore: 6 } }, [['classe'], ['razza']]],
  amministratore: ['L\'amministratore', 6, 2, { pace: ['ladro', 0] }, [['spolpa']]],
  quadro: ['Il quadro che ti guarda', 6, 2, { v: { umano: 3 } }, [['testa'], ['liv', 1]]],
  fantasma: ['Il fantasma dell\'ascensore', 8, 2, { spettro: 1, calmo: 4 }, [['ultimo']]],
  armatura: ['L\'armatura vuota', 8, 2, { solo: 1 }, [['liv', 3]]],
  vicina: ['La vicina che sente tutto', 8, 2, { v: { vampiro: 6 } }, [['testa'], ['liv', 1]]],
  padrona: ['La padrona di casa', 8, 2, { v: { folletto: 4 } }, [['o', ['classe'], ['liv', 3]]]],
  occhio: ['L\'occhio nel lampadario', 10, 3, { fuga: 1 }, [['liv', 3]]],
  festaioli: ['Quelli della festa di sopra', 10, 3, { v: { gigante: 6 } }, [['dadomorte']]],
  troll: ['Il troll del citofono', 10, 3, {}, [['alto']]],
  babau: ['Il babau sotto al letto', 12, 3, { pace: ['medium', 1] }, [['liv', 3]]],
  cassetta: ['La cassetta della posta affamata', 12, 3, { v: { medium: 4 } }, [['oggetto', 2]]],
  scarico: ['L\'orrore nello scarico', 14, 4, { v: { cacciatore: 4 } }, [['morte']]],
  venditore: ['Il venditore porta a porta', 14, 4, { nolivello: 1 }, [['mille']]],
  bestione: ['Il bestione del garage', 14, 4, { v: { gigante: 3, folletto: 3 } }, [['testa'], ['oggetto', 1]]],
  sposa: ['La sposa dell\'attico', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['tutto'], ['manocarte']]],
  fratelli: ['I fratelli della soffitta', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['uno']]],
  golem: ['Il golem di mattoni', 16, 4, { calmo: 4, piani: 2 }, [['morte']]],
  pianoforte: ['Il pianoforte che morde', 16, 4, { calmo: 3, piani: 2 }, [['vicini']]],
  cisterna: ['La cosa nella cisterna', 18, 4, { calmo: 4, piani: 2, v: { vampiro: 4 } }, [['morte']]],
  drago: ['Il drago della caldaia', 18, 5, { calmo: 5, piani: 2 }, [['morte']]],
  palazzo: ['Il palazzo in persona', 20, 5, { calmo: 5, piani: 2 }, [['morte']]]
},
MOSTRI2: {   // Altri vicini
  attaccapanni: ['L\'attaccapanni zoppo', 1, 1, { fuga: 1 }, [['testa']]],
  zanzare: ['Le zanzare del cortile', 2, 1, { mai: 1 }, [['liv', 1]]],
  gatti: ['Sette gatti sul tetto', 4, 2, { v: { medium: 4 } }, [['carte', 2]]],
  statua: ['La statua dell\'atrio', 6, 2, { calmo: 2, v: { ladro: 6 } }, [['piedi'], ['liv', 1]]],
  specchiera: ['Quello nello specchio', 8, 2, { spettro: 1, solo: 1 }, [['classe'], ['liv', 1]]],
  tubi: ['Il serpente dei tubi', 10, 3, { fuga: -1 }, [['liv', 3]]],
  orologio: ['La pendola di mezzanotte', 12, 3, { spettro: 1 }, [['razza'], ['liv', 2]]],
  cuoco: ['La muffa della cantina', 14, 4, { v: { umano: 3 } }, [['corpo'], ['liv', 2]]],
  ragnona: ['La regina dei ragni', 16, 4, { calmo: 3, piani: 2 }, [['morte']]],
  carrozza: ['La carrozza senza cavalli', 18, 5, { spettro: 1, calmo: 4, piani: 2 }, [['uno']]]
},
// le sfortune: [nome, cosa succede]. Le ultime restano addosso (MALI)
SFORTUNE: {
  ascensore: ['Ascensore guasto', [['liv', 1]]], gradino: ['Il gradino che manca', [['liv', 1]]], botola: ['Botola nel corridoio', [['liv', 2]]],
  tarme: ['Le tarme', [['corpo']]], vento: ['Corrente d\'aria', [['testa']]], cera: ['Cera sul pavimento', [['piedi']]],
  licenziato: ['Licenziamento', [['o', ['classe'], ['liv', 1]]]], normale: ['Torni normale', [['razza']]], trasloco: ['Trasloco forzato', [['grande']]], tasca: ['Tasca bucata', [['piccolo']]], gazza: ['La gazza alla finestra', [['piccolo']]],
  tombino: ['Nel tombino', [['carte', 2]]], bolletta: ['La bolletta', [['caro']]], sfratto: ['Sfratto', [['migliore']]], cambioc: ['Cambio di lavoro', [['cambioc']]], cambior: ['Cambio di pelle', [['cambior']]],
  specchio: ['Lo specchio maligno', [['male']]], singhiozzo: ['Il singhiozzo', [['male']]], gatto: ['Un gatto nero in testa', [['male']]]
},
SFORTUNE2: { allagamento: ['Allagamento', [['piedi'], ['liv', 1]]], sonnambulo: ['Sonnambulismo', [['liv', 2]]], corto: ['Corto circuito', [['oggetto', 1]]], pettegolezzi: ['Pettegolezzi', [['classe'], ['carte', 1]]] },
MALI: { specchio: 'Nella prossima lotta i tuoi oggetti <b>non contano</b>, tranne l\'armatura.', singhiozzo: 'Nella prossima lotta hai <b>−5</b>.', gatto: 'Finché resta lì scappi con <b>−1</b>. Se perdi il copricapo se ne va.' },
// si danno a un mostro in lotta: [nome, forza, tesori]
PIU: { arrabbiato: ['Furioso', 5, 1], vecchissimo: ['Vecchio come il palazzo', 10, 2], gigantesco: ['Gigantesco', 10, 2], furbo: ['Furbissimo', 5, 1], cucciolo: ['È solo un cucciolo', -5, -1], gemello: ['Il gemello', 0, 0] },
// altre porte: [nome, cosa fa, quante, espansione]
PORTE: {
  errante: ['Visita a sorpresa', 'In una lotta: aggiungi un <b>mostro</b> dalla tua mano.', 3],
  uscito: ['È uscito un attimo', 'In una lotta: i mostri <b>se ne vanno</b>. Chi combatteva pesca <b>2 tesori</b> e non sale.', 1],
  ombra: ['Era solo un\'ombra', 'In una lotta: scambi il mostro più forte con <b>uno della tua mano</b>.', 1],
  prestito: ['Prestamelo!', 'Se stai perdendo: prendi un <b>oggetto</b> a qualcuno, se con quello vinci.', 1],
  imbroglio: ['Imbroglio!', 'Mettilo su un tuo oggetto: lo usi <b>comunque</b>, e non occupa posto.', 1],
  spiriti: ['La notte degli spiriti', 'Tutti i <b>Medium</b> salgono di un piano. Subito.', 1],
  chiamata: ['L\'ascensore', 'Si cambia <b>pianerottolo</b>.', 6, 'pianerottoli']
},
// gli oggetti: [nome, forza, monete, dove si porta (testa, corpo, piedi, mano, mani: due, niente), { solo, non: per chi è, grande, fuga: per scappare, spettri: in più contro di loro, se: in più per qualcuno,
//   scudo: niente sfortune dietro le porte, esca: si butta per scappare da un mostro fino a 8 }]
COSE: {
  elmetto: ['Casco con la torcia', 1, 200, 'testa'], puntuto: ['Cappello a punta', 3, 400, 'testa', { solo: 'strega' }], bandana: ['Bandana da duri', 3, 400, 'testa', { solo: 'umano' }], cuffie: ['Cuffie antirumore', 2, 400, 'testa'], corna: ['Elmo con le corna', 1, 600, 'testa', { se: { vampiro: 2 } }], maschera: ['Maschera da saldatore', 2, 300, 'testa', { non: 'medium' }],
  giubbotto: ['Giubbotto di pelle', 1, 200, 'corpo'], vestaglia: ['Vestaglia ignifuga', 2, 400, 'corpo'], corazza: ['Armatura di latta', 3, 600, 'corpo', { grande: 1, non: 'strega' }], panciotto: ['Panciotto enorme', 3, 400, 'corpo', { solo: 'gigante' }], coperta: ['Coperta con le maniche', 1, 300, 'corpo', { fuga: 1 }],
  stivali: ['Stivali a molla', 2, 400, 'piedi'], pantofole: ['Pantofole con le ali', 0, 700, 'piedi', { fuga: 2 }], zoccoli: ['Zoccoli portafortuna', 0, 700, 'piedi', { scudo: 1 }], calzettoni: ['Calzettoni antiscivolo', 1, 400, 'piedi', { fuga: 1 }],
  scopa: ['Scopa da battaglia', 2, 400, 'mano'], ombrello: ['Ombrello a scatto', 2, 400, 'mano'], scudone: ['Scudo da cacciamostri', 4, 600, 'mano', { solo: 'cacciatore', grande: 1 }], grimaldello: ['Grimaldello affilato', 3, 400, 'mano', { solo: 'ladro' }], campanella: ['Campanella d\'argento', 4, 600, 'mano', { solo: 'medium' }], bacchetta: ['Bacchetta a pile', 5, 800, 'mano', { solo: 'strega' }],
  fioretto: ['Fioretto da salotto', 3, 600, 'mano', { solo: 'vampiro' }], mazza: ['Martello di gomma', 4, 600, 'mano', { solo: 'gigante' }], esca: ['Topo finto sul bastone', 1, 0, 'mano', { esca: 1 }], torcia: ['Torcia a mille watt', 1, 500, 'mano', { spettri: 3 }], specchietto: ['Specchietto', 1, 300, 'mano', { spettri: 2 }],
  spadone: ['Spada da parete', 3, 600, 'mani', { grande: 1 }], palo: ['Bastone della tenda', 1, 200, 'mani'], fionda: ['Fionda gigante', 4, 800, 'mani', { solo: 'vampiro' }], attrezzo: ['Attrezzo dodici usi', 4, 600, 'mani', { solo: 'umano', grande: 1 }], gargolla: ['Testa di gargolla', 3, 0, 'mani', { grande: 1 }],
  targa: ['Targhetta col tuo nome', 3, 0, ''], ginocchiere: ['Ginocchiere', 1, 200, ''], scaletta: ['Scaletta a pioli', 3, 400, '', { solo: 'folletto', grande: 1 }], mantello: ['Mantello da notte', 4, 600, '', { solo: 'ladro' }], chiavi: ['Mazzo di chiavi', 3, 600, '', { non: 'cacciatore' }], amuleto: ['Amuleto storto', 2, 400, '', { non: 'ladro' }], cintura: ['Cintura degli attrezzi', 2, 300, '']
},
COSE2: {
  cilindro: ['Cilindro da mago', 2, 400, 'testa', { se: { strega: 1 } }], accappatoio: ['Accappatoio regale', 3, 600, 'corpo', { grande: 1 }], pattini: ['Pattini a razzo', 1, 600, 'piedi', { fuga: 2 }], racchetta: ['Acchiappazanzare', 2, 300, 'mano'], tromba: ['Tromba da caccia', 3, 500, 'mani', { se: { musicista: 2 } }], pappagallino: ['Pappagallo da spalla', 2, 400, '', { spettri: 1 }]
},
// le cavalcature stanno tra le porte, gli aiutanti tra i tesori. porta: quanti oggetti grandi in più
CAVALLI: {
  aspirapolvere: ['Aspirapolvere da corsa', 2, 600, 'cavallo', { fuga: 1 }], divano: ['Divano a rotelle', 3, 500, 'cavallo', { fuga: -1 }], armadio: ['Armadio con le gambe', 2, 500, 'cavallo', { porta: 1 }], carrello: ['Carrello dei bagagli', 1, 400, 'cavallo', { porta: 2 }], ragnone: ['Ragno da sella', 4, 700, 'cavallo'], poltrona: ['Poltrona volante', 1, 600, 'cavallo', { fuga: 2 }], draghetto: ['Draghetto', 5, 1000, 'cavallo', { fuga: -2 }]
},
AIUTI: {
  facchino: ['Il facchino', 1, { porta: 1 }], maggiordomo: ['Il maggiordomo', 2, {}, 'scuderia'], gargoglia: ['La gargolla portaborse', 1, { porta: 2 }, 'scuderia'], fifone: ['Il gatto fifone', 0, { fuga: 2 }, 'scuderia'], robottino: ['Il robot aspirabriciole', 3, {}, 'scuderia'], pittrice: ['L\'imbianchina', 1, { fuga: 1 }, 'scuderia']
},
// si usano una volta: [nome, che cosa, monete, quante]. Un numero: forza in più, a chi si vuole
USA: {
  puzza: ['Puzza in bottiglia', 2, 100], saponata: ['Acqua saponata', 2, 100], cuscinata: ['Cuscino in faccia', 2, 100], ragnatela: ['Ragnatela finta', 2, 200], coriandoli: ['Coriandoli', 2, 100], petardo: ['Petardo', 3, 200], prurito: ['Polvere che pizzica', 3, 200], sveglia: ['Sveglia impazzita', 3, 200], secchio: ['Secchio sulla porta', 3, 200], colla: ['Colla istantanea', 3, 300],
  palloncini: ['Palloncini', 5, 0], fulmine: ['Fulmine in barattolo', 5, 300], urlo: ['Urlo registrato', 5, 300],
  sosia: ['Il sosia', 'sosia', 300], fiori: ['Mazzo di fiori', 'amici', 200], lenzuolo: ['Lenzuolo bianco', 'scappa', 200], dado: ['Dado truccato', 'dado', 300], lampada: ['Lampada col genio', 'lampada', 500], pappagallo: ['Pozione pappagallo', 'via', 1300], citofono: ['Ha sbagliato citofono', 'scambio', 300], quadrifoglio: ['Quadrifoglio', 'desiderio', 500, 2], calamita: ['Calamita', 'scarti', 1100]
},
COSAFA: {
  sosia: 'In lotta, se sei senza aiuto: la tua forza vale <b>doppia</b>.', amici: 'In lotta: i mostri fanno <b>pace</b> e vanno via. Niente tesori, ma puoi frugare.', scappa: 'Mentre scappi: un mostro <b>non ti vede</b>.', dado: 'Mentre scappi: il dado fa <b>6</b>.', lampada: 'Nella tua lotta: un mostro <b>sparisce</b>. Se era solo prendi i tesori, ma non sali.',
  via: 'In lotta: un mostro diventa un <b>pappagallo</b> e vola via, lasciando i suoi tesori.', scambio: 'Nella tua lotta: il mostro se lo prende <b>un altro</b>.', desiderio: 'Annulla una <b>sfortuna</b>.', scarti: 'Prendi una carta <b>qualsiasi</b> dagli scarti.'
},
LIVELLI: { antincendio: 'Scala antincendio', servizio: 'Ascensore di servizio', grondaia: 'Su per la grondaia', spintarella: 'Una spintarella', camino: 'Scorciatoia nel camino', mongolfiera: 'Mongolfiera sul balcone', razzo: 'Razzo dal cortile', trampolino: 'Trampolino', liane: 'Lenzuola annodate' },
ALTRI: { cassaforte: ['Cassaforte aperta', 'Peschi <b>3 tesori</b>.'], targhette: ['Scambio di targhette', 'Uno scende di un piano, e tu <b>sali</b>.'] },
// i pianerottoli: valgono per tutti finché non si cambia
PIANI: {
  buio: ['Luce fulminata', 'I mostri hanno <b>+2</b>.'], terrazza: ['Terrazza panoramica', 'Tutti scappano con <b>+1</b>.'], cerato: ['Pavimento cerato', 'Tutti scappano con <b>−1</b>.'], mercatino: ['Mercatino', 'Per salire di un piano bastano <b>800 monete</b>.'], infermeria: ['Infermeria', 'Nessuno muore: si scende di <b>3 piani</b>.'], biblioteca: ['Biblioteca', 'A fine turno tutti tengono <b>2 carte in più</b>.'],
  palestra: ['Palestra', 'Chi non ha un mestiere ha <b>+3</b> in lotta.'], cimitero: ['Cimitero sul tetto', 'Gli spettri hanno <b>+3</b> e un tesoro in più.'], caveau: ['Caveau', 'Ogni mostro lascia <b>un tesoro in più</b>.'], specchi: ['Sala degli specchi', 'In parità <b>vincete voi</b>.'], salagiochi: ['Sala giochi', 'Se il dado per scappare fa <b>1</b>, si ritira.'], infinito: ['Corridoio infinito', 'Chi fruga pesca <b>2 carte</b>.']
},
// ogni espansione: [nome, cosa cambia, figura, quanto è difficile]
ESPANSIONI: {
  vicini: ['Altri vicini', 'Venti carte nuove: <b>10 mostri</b>, 4 sfortune e 6 oggetti', 'orologio', 1],
  inquilini: ['Nuovi inquilini', 'Licantropi, gnomi da giardino, <b>musicisti</b> e domatori', 'musicista', 2],
  scuderia: ['Cavalcature e aiutanti', 'Si cavalca di tutto, e c\'è chi vi <b>porta le cose</b>', 'aspirapolvere', 2],
  pianerottoli: ['Pianerottoli strani', 'Una <b>regola che vale per tutti</b>, e l\'ascensore la cambia', 'chiamata', 1],
  imbrogli: ['Più imbrogli', 'Tre imbrogli in più, tutti i <b>mestieri</b> o tutte le razze insieme', 'imbroglio', 1],
  grattacielo: ['Il grattacielo', 'I piani sono <b>venti</b>, e dal decimo avete poteri in più', 'palazzo', 3],
  veloce: ['Partita veloce', 'Una <b>carta in più</b> a ogni turno, e chi vi aiuta a vincere vince con voi', 'razzo', 1]
},
// Il grattacielo: cosa si fa in più dal decimo piano
EPICO: {
  umano: '<b>+3</b> in ogni lotta', vampiro: 'due volte per turno butti una carta: <b>−2</b> a chi vuoi in una lotta degli altri', gigante: 'nessun <b>limite</b> alle carte in mano', folletto: 'vendi <b>due</b> oggetti al doppio', licantropo: 'i mostri di forza 1 e 2 li batti <b>subito</b>', gnomo: 'se scappi peschi <b>un tesoro</b>',
  cacciatore: 'le cose a due mani ne occupano <b>una</b>, e porti un oggetto grande in più', strega: 'butti una carta e tiri il dado: con <b>5 o 6</b> schivi una sfortuna', medium: 'una volta per turno butti 2 carte e peschi un <b>tesoro</b>', ladro: 'una volta per turno butti una carta e ne <b>rubi una</b> dalla mano di un altro', musicista: 'quando vinci peschi <b>due</b> tesori in più e ne butti due', domatore: 'per domare un mostro basta <b>una carta</b>'
}
};
