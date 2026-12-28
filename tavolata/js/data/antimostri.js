// Squadra antimostri: le carte. Sempre il palazzo, ma stavolta l'amministratore ha chiamato la ditta che i mostri li manda via, e si sono svegliate tutte le cose con la spina.
// Meccanica di Star Munchkin (docs/espansioni.md, punto 10): aiutanti e attrezzi che si agganciano. Da aggiungere: gli stili di lotta e i mercenari (Munchkin Fu), le stanze e i pezzi
// (Star 2), i furgoni (Space Ships e Star 3). Nomi, testi e numeri nostri. Il motore è quello del palazzo (games/palazzo.js).
{
const P = T.data.palazzo, prese = (o, l) => Object.fromEntries(l.map(k => [k, o[k]]));
T.data.antimostri = {
GIOCO: {
  id: 'antimostri', name: 'Squadra antimostri', color: 'orange', meta: 'Da 3 a 6 · mostri, attrezzi e aiutanti', fissi: 1,
  icon: '<path d="M10 58C10 30 26 12 50 12s40 18 40 46z"/><path d="M4 58h92v14H4z"/><path d="M42 12h16v30H42z" fill="var(--c)"/><circle cx="34" cy="84" r="7"/><circle cx="66" cy="84" r="7"/>'
},
STILI: 1, FLOTTA: 1,
STORIA: 'Nel palazzo si è svegliata ogni cosa con la <b>spina</b>, e non solo quelle. Per fortuna c\'è la vostra ditta. Per sfortuna siete <b>voi</b>.',
PAROLE: [
  [/\bun (<b>)?potere\b/g, 'uno $1stile', 'stili'], [/\bil (<b>)?potere\b/g, 'lo $1stile', 'stili'], [/\bpotere\b/g, 'stile', 'stili'], [/\bpoteri\b/g, 'stili', 'stili'],
  [/\bla (<b>)?cavalcatura\b/g, 'il $1furgone', 'furgoni'], [/\buna (<b>)?cavalcatura\b/g, 'un $1furgone', 'furgoni'], [/\bcavalcatura\b/g, 'furgone', 'furgoni'],
  [/\bgli spettri\b/g, 'quelli con la spina', 'carte'], [/\bai <b>(Acchiappamostri|Inventori|Esploratori)/g, 'agli <b>$1', 'sempre'], [/\bai <b>Piante/g, 'alle <b>Piante', 'sempre']
],
// chi ne chiama altri dalla mano di tutti
GRUPPI: ['Un mostro <b>con la spina</b>,'],
ESEMPI: ['tostapane', 'pilenuove', '', 'caschetto', 'schiumogeno'],
// chi sa fare cosa
SA: {
  forzuto: ['robot'], bara: ['robot'], fiuto: ['segugio'], fuga: ['segugio', 'esploratore'], tremani: ['mutante'], callo: ['mutante'], scarpe: ['millepiedi'], scendo: ['millepiedi'], rami: ['pianta'], nudo: ['pianta'],
  pari: ['acchiappa'], taglia: ['acchiappa'], aggiusta: ['inventore'], aggancia: ['inventore'], sbircia: ['sensitivo'], rimanda: ['sensitivo'], dueaiuti: ['venditore'], saldi: ['venditore'],
  duestili: ['maestro'], spinta: ['maestro'], esplora: ['esploratore'], parcheggia: ['parcheggiatore'], scudo: ['parcheggiatore'], notte: ['inventore']
},
RAZZE: {
  robot: ['Robot', 'Porti <b>quanti oggetti grandi</b> vuoi. Se ci resti secco, i tuoi oggetti <b>li tieni</b>.', 3, 'Robot'],
  segugio: ['Segugio', 'Quando frughi peschi <b>una carta in più</b>. Scappi con <b>+1</b>.', 3, 'Segugi'],
  mutante: ['Mutante', 'Hai <b>tre mani</b>. Ogni sfortuna che ti capita ti fa pescare <b>una porta</b>.', 3, 'Mutanti'],
  millepiedi: ['Millepiedi', 'Ti metti <b>due paia di scarpe</b>. Al posto di una sfortuna puoi <b>scendere di un piano</b>.', 3, 'Millepiedi', 'stanze'],
  pianta: ['Pianta', 'Tieni in mano <b>quante cose vuoi</b>. Ma niente copricapo, armatura e scarpe.', 3, 'Piante', 'furgoni']
},
CLASSI: {
  acchiappa: ['Acchiappamostri', 'In parità <b>vinci tu</b>. Se vinci senza aiuto prendi <b>un tesoro in più</b>.', 3, 'Acchiappamostri'],
  inventore: ['Inventore', 'Una volta per turno butti due carte e <b>riprendi un oggetto</b> dagli scarti. I tuoi attrezzi che si agganciano valgono <b>+1</b> l\'uno.', 3, 'Inventori'],
  sensitivo: ['Sensitivo', 'Prima di aprire una porta <b>sbirci</b> cosa c\'è dietro. Se non ti piace butti una carta e <b>cambi porta</b>. Se ti mandano una sfortuna butti una carta e <b>la rimandi indietro</b>.', 3, 'Sensitivi'],
  venditore: ['Venditore', 'Usi <b>due aiutanti</b>, non uno. A ogni turno vendi un oggetto al <b>doppio</b>.', 3, 'Venditori'],
  maestro: ['Maestro', 'Tieni <b>due stili</b> di lotta insieme. In lotta puoi buttare fino a 3 carte: <b>+1</b> l\'una.', 3, 'Maestri', 'arti'],
  esploratore: ['Esploratore', 'Ogni volta che entri in una stanza strana peschi <b>un tesoro</b>. Scappi con <b>+1</b>.', 3, 'Esploratori', 'stanze'],
  parcheggiatore: ['Parcheggiatore', 'Il tuo furgone non lo usi, ma usi quelli di <b>chi ti sta accanto</b>. Le sfortune dietro le porte <b>non ti toccano</b>.', 3, 'Parcheggiatori', 'furgoni']
},
EXTRA: { mezzo: P.EXTRA.mezzo, doppio: P.EXTRA.doppio, cintura: ['Cintura nera', 'Tieni <b>uno stile in più</b>. Se ci resti secco la perdi.', 2, 'arti', { gradi: 1 }] },
// gli stili di lotta: uno alla volta. [nome, 1, cosa cambia, il testo, quante carte, espansione]
POT: {
  stile: ['Stile della scopa', 1, { duemani: 3 }, '<b>+3</b> se tieni una cosa con <b>due mani</b>.', 1, 'arti'],
  mosca: ['Stile della mosca', 1, { fuga: 2 }, 'Scappi con <b>+2</b>.', 1, 'arti'],
  nude: ['Stile delle mani vuote', 1, { nude: 4 }, '<b>+4</b> se non tieni <b>niente in mano</b>.', 1, 'arti'],
  scalzo: ['Stile del piede scalzo', 1, { scalzo: 3 }, '<b>+3</b> se non porti le <b>scarpe</b>.', 1, 'arti'],
  orso: ['Stile dell\'orso', 1, { dasolo: 3 }, '<b>+3</b> se combatti <b>senza aiuto</b>.', 1, 'arti'],
  formica: ['Stile della formica', 1, { spalla: 5 }, '<b>+5</b> quando <b>aiuti</b> un altro.', 1, 'arti'],
  polpo: ['Stile del polpo', 1, { mani: 1 }, 'Tieni <b>una cosa in più</b> in mano.', 1, 'arti'],
  urlo: ['Stile dell\'urlo', 1, {}, 'Una volta per lotta butti una carta: <b>+5</b>.', 1, 'arti'],
  tartaruga: ['Stile della tartaruga', 1, { scudo: 1, f: 1 }, '<b>+1</b> in ogni lotta, e le sfortune dietro le porte <b>non ti toccano</b>.', 1, 'arti'],
  formichiere: ['Stile del formichiere', 1, { fruga: 1 }, 'Quando frughi peschi <b>una carta in più</b>.', 1, 'arti'],
  bradipo: ['Stile del bradipo', 1, { f: 4, fuga: -1 }, '<b>+4</b> in ogni lotta, ma scappi con <b>−1</b>.', 1, 'arti'],
  trottola: ['Stile della trottola', 1, { folla: 6 }, '<b>+6</b> se i mostri sono <b>due o più</b>.', 1, 'arti']
},
// i mostri. spettro 1: quelli con la spina, che si chiamano tra loro
MOSTRI: {
  tostapane: ['Il tostapane coi denti', 1, 1, { spettro: 1, v: { robot: 3 } }, [['liv', 1]]],
  palloncino: ['Il palloncino triste', 1, 1, { sempre: 1 }, []],
  tarlo: ['Il tarlo', 1, 1, { mai: 1 }, [['o', ['piedi'], ['liv', 1]]]],
  pila: ['La pila scarica', 1, 1, { spettro: 1, fuga: 1 }, [['carte', 1]]],
  gommino: ['La gomma sotto il tavolo', 1, 1, { fuga: -1 }, [['o', ['piedi'], ['liv', 1]]]],
  phon: ['Il phon raffreddato', 2, 1, { spettro: 1 }, [['o', ['testa'], ['liv', 1]]]],
  piccioni: ['Due piccioni in un cappotto', 2, 1, { comunque: 1 }, [['liv', 1]]],
  telecomandino: ['Il telecomando che decide lui', 2, 1, { v: { venditore: 3 } }, [['liv', 1]]],
  zaino: ['Lo zaino dimenticato', 2, 1, { v: { segugio: 3 } }, [['piccolo']]],
  pesciolino: ['Il pesce che ti fissa', 2, 1, { v: { sensitivo: 4 } }, [['liv', 1]]],
  ventilatore: ['Il ventilatore arrabbiato', 4, 2, { spettro: 1 }, [['lati']]],
  stampante: ['La stampante inceppata', 4, 2, { spettro: 1, v: { inventore: 4 } }, [['carte', 2]]],
  bilancia: ['La bilancia che urla i numeri', 4, 2, { v: { robot: 5 } }, [['o', ['grandi'], ['liv', 2]]]],
  tende: ['Le tende che abbracciano', 4, 2, { v: { mutante: 5 } }, [['o', ['corpo'], ['liv', 1]]]],
  microonde: ['Il microonde che conta', 6, 2, { spettro: 1 }, [['liv', 2]]],
  frullatore: ['Il frullatore senza coperchio', 6, 2, { spettro: 1, v: { segugio: 4 } }, [['testa'], ['liv', 1]]],
  bidone: ['Il bidone della differenziata', 6, 2, { v: { umano: 3 } }, [['oggetto', 1]]],
  orsetto: ['L\'orsetto parlante', 6, 2, { v: { sensitivo: 4 } }, [['spolpa']]],
  foglietti: ['Quattrocento foglietti gialli', 6, 2, { fuga: -1 }, [['carte', 3]]],
  televisore: ['Il televisore che cambia canale', 8, 2, { spettro: 1 }, [['cambior'], ['cambioc']]],
  distributore: ['Il distributore che si tiene il resto', 8, 2, { spettro: 1, v: { venditore: 5 } }, [['caro']]],
  materasso: ['Il materasso affamato', 8, 2, { solo: 1 }, [['liv', 3]]],
  scatola: ['La scatola con la molla', 8, 2, { fuga: -1, v: { acchiappa: 4 } }, [['dadocarte'], ['liv', 1]]],
  condizionatore: ['Il condizionatore a meno venti', 10, 3, { spettro: 1 }, [['corpo'], ['liv', 2]]],
  scheletro: ['Lo scheletro dell\'aula di scienze', 10, 3, { pace: ['segugio', 1] }, [['liv', 3]]],
  ombrelli: ['Il mostro degli ombrelli persi', 10, 3, { v: { inventore: 4 } }, [['alto']]],
  fotocopiatrice: ['La fotocopiatrice', 12, 3, { spettro: 1, v: { mutante: 4 } }, [['oggetto', 2]]],
  yeti: ['Lo yeti della cella frigorifera', 12, 3, { v: { robot: 5 } }, [['manocarte'], ['liv', 1]]],
  impastatrice: ['Il robot da cucina in rivolta', 14, 4, { spettro: 1 }, [['testa'], ['corpo'], ['piedi']]],
  marziani: ['I marziani sull\'antenna', 14, 4, { v: { mutante: 4 } }, [['razza'], ['classe']]],
  cabinato: ['Il videogioco stregato', 14, 4, { spettro: 1, nolivello: 1 }, [['uno']]],
  frigo: ['Il frigorifero che cammina', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['morte']]],
  melma: ['La melma del laboratorio', 16, 4, { calmo: 3, piani: 2, fuga: 1 }, [['tutto']]],
  satellite: ['Il satellite caduto in cortile', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['mille']]],
  idra: ['L\'idra delle prolunghe', 16, 4, { spettro: 1, calmo: 4, piani: 2, v: { inventore: 4 } }, [['dadomorte']]],
  dinosauro: ['Il dinosauro del museo', 18, 4, { calmo: 4, piani: 2, v: { segugio: 4 } }, [['morte']]],
  cervellone: ['Il cervellone del seminterrato', 18, 5, { spettro: 1, calmo: 5, piani: 2, v: { robot: 4 } }, [['morte']]],
  astronave: ['L\'astronave sul tetto', 20, 5, { calmo: 5, piani: 2 }, [['morte']]],
  // arti marziali
  bamboccio: ['Il pupazzo che torna su', 4, 2, { fuga: -1 }, [['liv', 2]], 'arti'],
  ninja: ['Il ninja che si è perso', 6, 2, { mai: 1 }, [['o', ['potere'], ['liv', 1]]], 'arti'],
  sacco: ['Il sacco che restituisce i pugni', 8, 2, { v: { maestro: 4 } }, [['liv', 3]], 'arti'],
  sumo: ['Il lottatore a molla', 12, 3, { solo: 1 }, [['o', ['potere'], ['liv', 3]]], 'arti'],
  dragone: ['Il drago di carta', 16, 4, { calmo: 3, piani: 2 }, [['morte']], 'arti'],
  // stanze strane
  maniglia: ['La maniglia che scotta', 1, 1, { v: { millepiedi: 3 } }, [['carte', 1]], 'stanze'],
  eco: ['L\'eco che risponde male', 4, 2, { comunque: 1 }, [['carte', 1]], 'stanze'],
  lampadaio: ['La lampada che ti segue', 6, 2, { spettro: 1, v: { esploratore: 4 } }, [['liv', 2]], 'stanze'],
  toro: ['Il toro del corridoio', 12, 3, { fuga: -1 }, [['liv', 3]], 'stanze'],
  muro: ['Il muro che si avvicina', 14, 4, { fuga: 2 }, [['morte']], 'stanze'],
  // i furgoni della ditta
  cono: ['Il cono stradale', 1, 1, { v: { parcheggiatore: 3 } }, [['liv', 1]], 'furgoni'],
  clacson: ['Il clacson che non smette', 4, 2, { spettro: 1 }, [['o', ['testa'], ['liv', 2]]], 'furgoni'],
  semaforo: ['Il semaforo sempre rosso', 8, 2, { spettro: 1, mai: 1 }, [['liv', 2]], 'furgoni'],
  autogru: ['Il carro attrezzi affamato', 12, 3, { v: { parcheggiatore: 5 } }, [['o', ['cavallo'], ['liv', 3]]], 'furgoni']
},
SFORTUNE: {
  ...prese(P.SFORTUNE, ['ascensore', 'gradino', 'botola', 'tarme', 'vento', 'cera', 'licenziato', 'trasloco', 'tasca', 'tombino', 'bolletta', 'cambioc', 'specchio', 'singhiozzo']),
  blackout: ['Salta la corrente', [['o', ['agganci'], ['liv', 1]]]], dimissioni: ['L\'aiutante si licenzia', [['o', ['aiuto'], ['liv', 1]]]], raggio: ['Raggio sbagliato', [['cambior']]], reset: ['Reset di fabbrica', [['razza']]],
  strappo: ['Lo strappo', [['o', ['potere'], ['liv', 1]]], 'arti'], bianca: ['Torni cintura bianca', [['liv', 2]], 'arti'], persi: ['Ti sei perso', [['liv', 1], ['carte', 1]], 'stanze'],
  rimozione: ['Rimozione forzata', [['o', ['cavallo'], ['liv', 1]]], 'furgoni'], multa: ['La multa', [['carte', 2]], 'furgoni']
},
MALI: P.MALI,
PIU: { massimo: ['Al massimo', 5, 1], pilenuove: ['Pile nuove', 5, 1], aggiornato: ['Appena aggiornato', 10, 2], gigantesco: P.PIU.gigantesco, quasiscarico: ['Quasi scarico', -5, -1], gemello: P.PIU.gemello },
PORTE: { ...P.PORTE, spiriti: ['Premio inventori', 'Tutti gli <b>Inventori</b> salgono di un piano. Subito.', 1] },
// le stanze: [nome, cosa fa, { f: forza ai mostri, tes: tesori, piani, fuga, tesoro: subito, mostro: subito, solo: niente aiuto, niente: il posto che non conta, sempre: si scappa sempre, come: vale come quel pianerottolo }]
STANZE: {
  magazzino: ['Il magazzino', 'Chi entra pesca <b>un tesoro</b>.', { tesoro: 1 }], cella: ['La cella frigorifera', 'I mostri hanno <b>−3</b>.', { f: -3 }], tana: ['La tana', 'Dentro c\'è <b>un mostro in più</b>.', { mostro: 1 }],
  ripostiglio: ['Il ripostiglio', 'Non ci si sta: <b>niente aiuto</b>.', { solo: 1 }], sauna: ['La sauna', 'Fa caldo: le <b>armature</b> non contano.', { niente: 'corpo' }], ballo: ['La sala da ballo', 'In parità <b>vincete voi</b>.', { come: 'specchi' }],
  camera: ['La camera blindata', 'Ogni mostro lascia <b>due tesori in più</b>.', { tes: 2 }], soppalco: ['Il soppalco', 'Se vincete salite di <b>un piano in più</b>.', { piani: 1 }], scatoloni: ['Il labirinto di scatoloni', 'Si scappa con <b>−2</b>.', { fuga: -2 }], cuscini: ['La stanza dei cuscini', 'Da qui si scappa <b>sempre</b>.', { sempre: 1 }]
},
// si attaccano a un oggetto, o a un furgone (cavallo), e non si staccano più: [nome, forza, monete, opzioni, espansione]
GIUNTE: {
  adesivo: ['Adesivo con le fiamme', 2, 300, {}, 'stanze'], manico: ['Manico allungabile', 2, 200, {}, 'stanze'], brillantini: ['Brillantini', 3, 400, {}, 'stanze'], elica: ['Elica da attaccare', 1, 400, { fuga: 1 }, 'stanze'],
  sirena: ['Sirena sul tetto', 3, 300, { cavallo: 1 }, 'furgoni'], ruote: ['Ruote da trattore', 1, 300, { cavallo: 1, fuga: 1 }, 'furgoni'], dadoni: ['Dadi di peluche', 2, 200, { cavallo: 1 }, 'furgoni']
},
// gli oggetti: [nome, forza, monete, posto, opzioni, espansione]. aggancia: a due mani, ma tutti insieme contano come uno
COSE: {
  elmetto: ['Casco con la torcia', 1, 200, 'testa'], cuffie: ['Cuffie antirumore', 2, 300, 'testa'], caschetto: ['Casco della ditta', 2, 400, 'testa'], maschera: ['Maschera da saldatore', 3, 400, 'testa', { solo: 'inventore' }], visore: ['Visore da mostri', 3, 400, 'testa', { solo: 'sensitivo' }], antennina: ['Cappello con l\'antenna', 1, 400, 'testa', { se: { robot: 2 } }],
  tuta: ['Tuta della ditta', 1, 200, 'corpo'], gommata: ['Tuta di gomma', 3, 400, 'corpo', { non: 'robot' }], pettorina: ['Pettorina luminosa', 2, 400, 'corpo'], cartonata: ['Armatura di cartone', 1, 300, 'corpo', { fuga: 1 }], imbracatura: ['Imbracatura da scalata', 3, 600, 'corpo', { grande: 1 }],
  gomma: ['Stivali di gomma', 1, 400, 'piedi', { spettri: 2 }], ventose: ['Scarpe a ventosa', 1, 400, 'piedi', { fuga: 1 }], rotelle: ['Scarpe con le rotelle', 0, 700, 'piedi', { fuga: 2 }], copriscarpe: ['Copriscarpe', 0, 700, 'piedi', { scudo: 1 }],
  pistola: ['Pistola ad acqua', 2, 400, 'mano'], spruzzino: ['Spruzzino', 1, 0, 'mano', { esca: 1 }], retino: ['Retino da mostri', 4, 600, 'mano', { solo: 'acchiappa' }], cacciavite: ['Cacciavite gigante', 4, 600, 'mano', { solo: 'inventore' }], pendolino: ['Pendolino', 4, 600, 'mano', { solo: 'sensitivo' }], paletta: ['Paletta schiacciamosche', 2, 300, 'mano'], megafono: ['Megafono', 3, 400, 'mano', { non: 'segugio' }],
  sturalavandini: ['Sturalavandini gigante', 3, 600, 'mani', { grande: 1 }], idrante: ['Idrante', 5, 800, 'mani', { solo: 'mutante', grande: 1 }], portone: ['Porta usata come scudo', 4, 600, 'mani', { grande: 1 }],
  aspiratutto: ['Aspiratutto', 2, 300, 'mani', { aggancia: 1 }], soffione: ['Phon da battaglia', 3, 400, 'mani', { aggancia: 1 }], lampadone: ['Torcia con l\'attacco', 1, 200, 'mani', { aggancia: 1 }], trapano: ['Trapano a molla', 2, 300, 'mani', { aggancia: 1 }], ventola: ['Ventola da braccio', 2, 300, 'mani', { aggancia: 1 }],
  tesserino: ['Tesserino della ditta', 3, 400, '', { solo: 'umano' }], valigetta: ['Valigetta dei campioni', 1, 400, '', { se: { venditore: 2 } }], ricetrasmittente: ['Ricetrasmittente', 2, 300, ''], cinturone: ['Cintura degli attrezzi', 1, 500, '', { porta: 1 }],
  mestoli: ['Due bastoni e una catena', 4, 600, 'mano', { solo: 'maestro' }, 'arti'], fascia: ['Fascia da combattimento', 2, 400, 'testa', {}, 'arti'], kimono: ['Accappatoio da combattimento', 2, 400, 'corpo', {}, 'arti'], ventaglio: ['Ventaglio di ferro', 2, 500, 'mano', { fuga: 1 }, 'arti']
},
// i furgoni: uno a testa. Come scappa il furgone, scappi tu
CAVALLI: {
  furgone: ['Furgone della ditta', 2, 600, 'cavallo', { porta: 1 }], treruote: ['Tre ruote', 1, 400, 'cavallo', { fuga: 1 }], camper: ['Camper', 3, 700, 'cavallo', { fuga: -1, porta: 2 }], pulmino: ['Pulmino della scuola', 3, 600, 'cavallo'], betoniera: ['Betoniera', 5, 1000, 'cavallo', { fuga: -2 }], sidecar: ['Moto col sidecar', 1, 700, 'cavallo', { fuga: 2 }]
},
// chi lavora con voi: uno a testa, si butta per scappare da tutti, si scambia solo se ha un prezzo. potenzia: i mercenari, che si rinforzano come i mostri
AIUTI: {
  stagista: ['Lo stagista', 1, { porta: 1 }], dronino: ['Il drone portaborse', 1, { fuga: 1, prezzo: 400 }], tosaerba: ['Il tosaerba guerriero', 3, { prezzo: 600 }], nipote: ['Il nipote che sa usare il computer', 2, {}], geometra: ['Il geometra', 0, { fuga: 2 }], cugino: ['Il cugino forzuto', 2, { porta: 1 }],
  buttafuori: ['Il buttafuori', 2, { potenzia: 1, porta: 1 }, 'arti'], lottatore: ['Il lottatore in affitto', 3, { potenzia: 1 }, 'arti'], ninjetto: ['Il ninja a ore', 1, { potenzia: 1, fuga: 1 }, 'arti'], controfigura: ['La controfigura', 2, { potenzia: 1 }, 'arti']
},
USA: {
  schiumogeno: ['Schiuma da estintore', 2, 100], biglie: ['Biglie sul pavimento', 2, 100], nastro: ['Nastro adesivo', 2, 100], spinta: ['Scarica elettrica', 2, 200], ...prese(P.USA, ['petardo', 'sveglia', 'colla']), fischione: ['Fischietto a ultrasuoni', 3, 200], cassetta: ['Cassetta degli attrezzi in testa', 3, 300],
  staccalaspina: ['Stacca la spina', 5, 300], tappeto: ['Tappeto tirato via', 5, 0], ...prese(P.USA, ['fulmine']),
  ...prese(P.USA, ['sosia', 'fiori', 'lenzuolo', 'dado', 'lampada', 'pappagallo', 'citofono', 'quadrifoglio', 'calamita'])
},
COSAFA: P.COSAFA, LIVELLI: P.LIVELLI, ALTRI: P.ALTRI,
PIANI: prese(P.PIANI, ['buio', 'terrazza', 'cerato', 'mercatino', 'infermeria', 'biblioteca', 'palestra', 'caveau', 'specchi', 'salagiochi', 'infinito']),
ESPANSIONI: {
  arti: ['Arti marziali', '<b>12 stili di lotta</b>, i maestri, e i mercenari da rinforzare', 'stile', 2],
  stanze: ['Stanze strane', 'Dieci stanze che <b>cambiano il turno</b>, esploratori, millepiedi, e pezzi da attaccare agli oggetti', 'cella', 2],
  furgoni: ['I furgoni della ditta', 'Un <b>furgone</b> a testa coi suoi pezzi, i parcheggiatori e le piante', 'furgone', 2],
  pianerottoli: ['Pianerottoli strani', 'Una <b>regola che vale per tutti</b>, e l\'ascensore la cambia', 'chiamata', 1],
  veloce: ['Partita veloce', 'Una <b>carta in più</b> a ogni turno, e chi vi aiuta a vincere vince con voi', 'razzo', 1]
},
PRONTI: [['antimostri:stagista', 'Classico', 'come nella scatola', []], ['antimostri:stile', 'Arti marziali', 'stili di lotta e mercenari', ['arti']], ['antimostri:furgone', 'Tutto insieme', 'per chi ha già giocato', ['arti', 'stanze', 'furgoni', 'pianerottoli']]],
REGOLE: (e, tutto = true) => {   // tutto: c'è il gioco intero, e non solo un suo pacchetto in un altro palazzo
  const D = T.data.antimostri, G = l => `<div class="tv-guida pz-guida">${l.map(([f, n, t]) => `<div><div class="pz-c">${T.fig('antimostri', f)}</div><p><strong>${n}</strong>${t}</p></div>`).join('')}</div>`;
  return `${tutto ? `<h4>La vostra ditta</h4>${G([['stagista', 'Gli aiutanti', 'Ne usi <b>uno</b>. Lo chiami quando vuoi, anche in lotta. Se perdi lo lasci lì, e scappi da <b>tutti</b> i mostri senza dado.'], ['aggancio', 'Gli attrezzi che si agganciano', 'Vogliono due mani, ma <b>tutti insieme</b> contano come uno: le forze si sommano.'], ['tostapane', 'Quelli con la spina', 'Si chiamano tra loro: durante la lotta ne può arrivare <b>un altro</b>, dalla mano di chiunque.']])}` : ''}
  ${e.arti ? `<h4>Gli stili di lotta</h4><p>Se ne tiene <b>uno</b>. Quello nuovo prende il posto di quello vecchio, anche in mezzo a una lotta.</p>${G(Object.entries(D.POT).map(([k, x]) => [k, x[0], x[3]]))}<h4>I mercenari</h4><p>Sono aiutanti. Nel tuo turno gli puoi dare <b>una</b> carta che rinforza i mostri, e se la tengono.</p>` : ''}
  ${e.stanze ? `<h4>Le stanze strane</h4><p>Dietro la porta c'è una stanza? Vale <b>per tutto il turno</b>. Se ce l'hai in mano la giochi quando qualcuno apre una porta. Una per turno.</p>${G(Object.entries(D.STANZE).map(([k, x]) => [k, x[0], x[1]]))}` : ''}
  ${e.furgoni ? `<h4>I furgoni</h4><p>Uno a testa. Si scappa <b>come scappa il furgone</b>: scarpe e oggetti non contano più. Se va piano lo puoi <b>mollare lì</b> prima di tirare il dado.</p>` : ''}
  ${e.stanze || e.furgoni ? '<h4>I pezzi</h4><p>Si attaccano a un oggetto o a un furgone, e <b>non si staccano più</b>.</p>' : ''}`;
}
};
}
