// I mostri siamo noi: le carte. Lo stesso palazzo visto dall'altra parte: chi gioca è un mostro, e a bussare è la gente normale. Meccanica di Munchkin Zombies (docs/espansioni.md),
// con Munchkin Bites (notte di luna piena) e Super Munchkin (superpoteri) da aggiungere; nomi, testi e numeri nostri. Il motore è quello del palazzo (games/palazzo.js).
{
const P = T.data.palazzo;
T.data.noi = {
GIOCO: {
  id: 'noi', name: 'I mostri siamo noi', color: 'green', meta: 'Da 3 a 6 · poteri, intrusi e dispetti', fissi: 1,
  icon: '<path d="M22 90V44q0-32 28-32t28 32v46z"/><path d="M8 30l14 10M92 30L78 40" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="39" cy="42" r="8" fill="var(--c)"/><circle cx="61" cy="42" r="8" fill="var(--c)"/><path d="M34 62h32l-6 10-5-6-5 6-5-6-5 6z" fill="var(--c)"/>'
},
STORIA: 'Stavolta i mos\u00adtri siete <b>voi</b>. Il palazzo è casa vostra, e a bussare è la gente: cacciatela!',
// le parole di questo gioco, nelle frasi scritte per il palazzo. La terza dice quando valgono ancora se è mescolato agli altri palazzi (mescola, in games/palazzo.js): casa se è lui il gioco scelto, carte sulle sue carte, sempre
PAROLE: [
  [/chi sei, che mestiere fai, i tuoi oggetti/g, 'chi sei, che poteri hai, i tuoi oggetti', 'nomestieri'], [/razza, mestiere e /g, 'specie, poteri e ', 'nomestieri'], [/la razza e il mestiere/g, 'la specie e i poteri', 'nomestieri'],
  [/\bil (<b>)?mostro\b/g, 'l\'$1intruso', 'casa'], [/\bIl (<b>)?mostro\b/g, 'L\'$1intruso', 'casa'], [/\b([Aa]|[Dd]e|[Dd]a|[Ss]u|[Nn]e)l (<b>)?mostro\b/g, '$1ll\'$2intruso', 'casa'], [/\bi (<b>)?mostri\b/g, 'gli $1intrusi', 'casa'], [/\bI (<b>)?mostri\b/g, 'Gli $1intrusi', 'casa'], [/\b([Aa]|[Dd]e|[Dd]a|[Ss]u|[Nn]e)i (<b>)?mostri\b/g, '$1gli $2intrusi', 'casa'],
  [/\bmostro\b/g, 'intruso', 'casa'], [/\bmostri\b/g, 'intrusi', 'casa'], [/\brazz[ae]\b/g, 'specie', 'casa'], [/\bgli spettri\b/g, 'gli operai', 'carte'], [/\bè (<b>)?umano\b/g, 'è un $1mostriciattolo', 'casa'], [/\bUmano\b/g, 'Mostriciattolo', 'casa'], [/\bumano\b/g, 'mostriciattolo', 'casa'], [/\bUmani\b/g, 'Mostriciattoli', 'casa']
],
// chi ne chiama altri dalla mano di tutti: MOSTRI, spettro 1 e 2
GRUPPI: ['Un <b>operaio</b>', 'Un <b>bambino in maschera</b>'],
ESEMPI: ['volantini', 'caffe', 'manone', 'secchiello', 'gelatina'],
// chi sa fare cosa: specie o poteri
SA: { pari: ['zombi'], porta: ['zombi'], notte: ['zombi'], fuga: ['fantasma'], sgambetto: ['fantasma'], forzuto: ['cucito'], spinta: ['cucito'], alleato: ['vampiro'], scendo: ['licantropo'], dieci: ['licantropo'], mano: ['mutaforma'], tiene: ['mutaforma'], ruba: ['furto'], sbircia: ['testa'] },
RAZZE: {
  zombi: ['Zombi', 'In parità <b>vinci tu</b>. Quando batti un mostro peschi anche <b>una porta</b>.', 3, 'Zombi'],
  fantasma: ['Fantasma', 'Scappi con <b>+1</b>. In una lotta butti una carta: <b>−2</b> a uno che combatte.', 3, 'Fantasmi'],
  cucito: ['Rattoppato', 'Porti <b>quanti oggetti grandi</b> vuoi. In lotta puoi buttare fino a 3 carte: <b>+1</b> l\'una.', 3, 'Rattoppati'],
  vampiro: ['Vampiro', 'Se aiuti a battere un mostro, <b>sali di un piano</b> anche tu.', 3, 'Vampiri', 'luna'],
  licantropo: ['Licantropo', 'Al posto di una sfortuna puoi <b>scendere di un piano</b>. Se vinci con più di <b>10</b> di scarto, sali di <b>un piano in più</b>.', 3, 'Licantropi', 'luna'],
  mutaforma: ['Mutaforma', 'A fine turno tieni in mano <b>6 carte</b>, e i poteri <b>non li perdi</b> se scendi di piano.', 3, 'Mutaforma', 'luna']
},
// carte che si attaccano a quello che sei: [nome, cosa fa, quante, espansione, { gradi: poteri in più }]
EXTRA: {
  mezzo: ['Mezzo e mezzo', 'Puoi essere <b>due specie</b> insieme. Se ne hai una sola, ne hai i vantaggi e nessuno svantaggio.', 2],
  esperimento: ['Esperimento riuscito male', 'Tieni poteri per <b>3 gradi in più</b>. Se ci resti secco lo perdi.', 2, 'super', { gradi: 3 }],
  pentolone: ['Caduto nel pentolone', 'Tieni poteri per <b>2 gradi in più</b>. Se ci resti secco lo perdi.', 2, 'super', { gradi: 2 }],
  segreta: ['Doppia vita', 'Quando ti capita una sfortuna tiri il dado: con <b>1, 2 o 3</b> non succede niente. Con <b>6</b> perdi questa carta.', 2, 'super'],
  covo: ['Covo segreto', 'A fine turno tieni in mano <b>una carta in più</b>.', 2, 'super']
},
// i poteri: [nome, grado, { f: forza, fuga, mano: carte in mano, grandi, mani, spettri: contro gli operai, solo: per chi è… }, cosa fa, quante carte, espansione]
POT: {
  testa: ['La testa staccabile', 2, {}, 'Prima di aprire una porta <b>sbirci</b> cosa c\'è dietro. Se non ti piace butti una carta e <b>cambi porta</b>.', 3],
  zampe: ['Zampe leste', 2, { fuga: 2 }, 'Scappi con <b>+2</b>.', 3],
  cervelli: ['Due cervelli', 2, { mano: 2 }, 'A fine turno tieni in mano <b>2 carte in più</b>.', 2],
  manone: ['Le manone', 3, { f: 2, grandi: 2 }, '<b>+2</b> in ogni lotta, e porti <b>due oggetti grandi</b> in più.', 3],
  passamuri: ['Passi nei muri', 3, {}, 'Se il dado non basta per scappare, butti una carta e <b>scappi lo stesso</b>.', 2],
  urlo: ['L\'urlo che gela', 4, {}, 'Una volta per lotta butti una carta: <b>+5</b>.', 2],
  denti: ['Denti aguzzi', 1, { f: 1 }, '<b>+1</b> in ogni lotta.', 2, 'luna'],
  nebbia: ['Diventi nebbia', 2, { fuga: 3, solo: 'vampiro' }, 'Scappi con <b>+3</b>.', 1, 'luna'],
  succhia: ['Un sorso e via', 3, { solo: 'vampiro' }, 'Una volta per turno butti due carte: uno <b>scende</b> di un piano e tu <b>sali</b>.', 1, 'luna'],
  ululato: ['Ululato alla luna', 3, { solo: 'licantropo' }, 'In lotta butti una carta: uno che sta <b>più in basso</b> di te ti aiuta gratis.', 1, 'luna'],
  pelliccia: ['Pelliccia folta', 1, { vestiti: 1 }, 'Copricapo, armatura e scarpe <b>non te li toglie nessuno</b>.', 1, 'luna'],
  ipnosi: ['Occhi ipnotici', 3, {}, 'In lotta butti due carte e un mostro <b>se ne va</b>. Niente tesori, e non sali.', 1, 'luna'],
  faccia: ['Faccia in prestito', 2, { solo: 'mutaforma' }, 'In lotta butti un mostro dalla mano: il tuo piano vale la <b>sua forza</b>.', 1, 'luna'],
  taglia: ['Taglia unica', 1, { tutto: 1 }, 'Usi anche gli oggetti <b>vietati</b> a te.', 1, 'luna'],
  bara: ['Bara di scorta', 3, { bara: 1 }, 'Se ci resti secco perdi solo le carte in mano: <b>gli oggetti li tieni</b>.', 1, 'luna'],
  gufo: ['Vedi al buio', 2, { fruga: 1 }, 'Quando frughi peschi <b>una carta in più</b>.', 2, 'luna'],
  elastico: ['Braccia elastiche', 2, { mani: 1 }, 'Tieni <b>una cosa in più</b> in mano: tre mani, non due.', 2, 'super'],
  raggi: ['Raggi dagli occhi', 3, {}, 'Una volta per turno butti una carta: <b>+3</b> a chi vuoi, anche nelle lotte degli altri.', 1, 'super'],
  fulmineo: ['Veloce come il vento', 2, { fuga: 1, premio: 1 }, 'Scappi con <b>+1</b>. Se scappi peschi <b>un tesoro</b>.', 1, 'super'],
  colosso: ['Diventi enorme', 3, { f: 4, fuga: -1 }, '<b>+4</b> in ogni lotta, ma scappi con <b>−1</b>.', 1, 'super'],
  minuscolo: ['Diventi minuscolo', 1, { f: -1, fuga: 3 }, 'Scappi con <b>+3</b>, ma hai <b>−1</b> in lotta.', 1, 'super'],
  gelo: ['Fiato gelato', 1, { spettri: 4 }, '<b>+4</b> contro gli operai.', 1, 'super'],
  volo: ['Voli davvero', 1, { morbido: 1 }, 'Quando scendi di due piani o più, ne scendi <b>uno in meno</b>.', 1, 'super'],
  furto: ['Dita appiccicose', 2, {}, 'Nel tuo turno butti una carta e tiri il dado: con <b>4 o più</b> rubi un oggetto piccolo, se no scendi di un piano.', 2, 'super'],
  sdoppio: ['Ti fai in due', 3, {}, 'In lotta, se sei senza aiuto, butti due carte: la tua forza vale <b>doppia</b>.', 1, 'super'],
  ferro: ['Pelle di ferro', 2, { scudo: 1, f: 1 }, 'Le sfortune dietro le porte <b>non ti toccano</b>, e hai <b>+1</b> in ogni lotta.', 1, 'super']
},
// gli intrusi. spettro: 1 gli operai, 2 i bambini di Halloween: uno chiama l'altro
MOSTRI: {
  volantini: ['Quello dei volantini', 1, 1, { v: { zombi: 3 } }, [['liv', 1]]],
  ospite: ['L\'ospite che ha sbagliato piano', 1, 1, { sempre: 1 }, []],
  pizza: ['Il ragazzo delle pizze', 1, 1, { v: { fantasma: 4 } }, [['o', ['testa'], ['liv', 1]]]],
  monopattino: ['Il bambino in monopattino', 1, 1, { fuga: -1 }, [['liv', 1]]],
  sondaggio: ['Quella del sondaggio', 1, 1, { mai: 1 }, [['o', ['corpo'], ['liv', 1]]]],
  antennista: ['L\'antennista', 2, 1, { spettro: 1, v: { fantasma: 3 } }, [['liv', 2]]],
  postina: ['La postina', 2, 1, { comunque: 1 }, [['liv', 1]]],
  turista: ['Il turista che fotografa', 2, 1, { fuga: 1 }, [['testa']]],
  coppietta: ['La coppietta sul divano', 2, 1, { v: { cucito: 3 } }, [['liv', 2]]],
  giardiniere: ['Il giardiniere', 2, 1, { spettro: 1 }, [['o', ['piedi'], ['liv', 1]]]],
  idraulica: ['L\'idraulica', 4, 2, { spettro: 1, v: { zombi: 4 } }, [['liv', 2]]],
  elettricista: ['L\'elettricista', 4, 2, { spettro: 1, v: { cucito: 5 } }, [['o', ['potere'], ['liv', 1]]]],
  yoga: ['La maestra di yoga', 4, 2, { fuga: -2 }, [['dadocarte']]],
  scout: ['Lo scout coi biscotti', 4, 2, { v: { fantasma: 5 } }, [['lati']]],
  vigile: ['La vigile', 6, 2, { v: { cucito: 6 } }, [['caro']]],
  parrucchiere: ['Il parrucchiere', 6, 2, { v: { umano: 3 } }, [['testa'], ['liv', 1]]],
  riunione: ['Quello della riunione', 6, 2, { pace: ['fantasma', 0] }, [['spolpa']]],
  diretta: ['Quella che fa le dirette', 6, 2, { v: { zombi: 6 } }, [['scelta', ['manocarte'], ['liv', 2]]]],
  muratore: ['Il muratore', 6, 2, { spettro: 1 }, [['piedi'], ['liv', 1]]],
  agente: ['L\'agente immobiliare', 8, 2, { v: { fantasma: 6 } }, [['ultimo']]],
  dentista: ['La dentista', 8, 2, { solo: 1 }, [['liv', 3]]],
  prof: ['La professoressa', 8, 2, { v: { cucito: 4 } }, [['carte', 3]]],
  dietologo: ['Il dietologo', 8, 2, { v: { zombi: 4 } }, [['o', ['potere'], ['liv', 3]]]],
  allenatore: ['L\'allenatore', 10, 3, { fuga: -1 }, [['liv', 3]]],
  sposini: ['Gli sposini che cercano casa', 10, 3, { v: { cucito: 4 } }, [['alto']]],
  capocantiere: ['Il capocantiere', 10, 3, { spettro: 1 }, [['o', ['grandi'], ['liv', 3]]]],
  scienziata: ['La scienziata col retino', 12, 3, { v: { cucito: 4 } }, [['razza'], ['potere']]],
  ufficiale: ['Quello che pignora', 12, 3, { pace: ['zombi', 1] }, [['oggetto', 2]]],
  acchiappa: ['La cacciatrice di fantasmi', 14, 4, { v: { fantasma: 4 } }, [['morte']]],
  critico: ['Il critico d\'alberghi', 14, 4, { nolivello: 1 }, [['mille']]],
  troupe: ['La troupe del telegiornale', 14, 4, { v: { zombi: 3, fantasma: 3 } }, [['testa'], ['oggetto', 1]]],
  demolizione: ['La squadra demolizioni', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['tutto'], ['manocarte']]],
  miliardaria: ['La miliardaria', 16, 4, { calmo: 3, piani: 2 }, [['dadomorte']]],
  gita: ['La gita scolastica', 16, 4, { calmo: 4, piani: 2 }, [['vicini']]],
  regista: ['Il regista di film horror', 16, 4, { calmo: 3, piani: 2 }, [['uno']]],
  architetto: ['L\'architetto', 18, 4, { calmo: 4, piani: 2, v: { cucito: 4 } }, [['morte']]],
  folla: ['La folla coi forconi', 18, 5, { calmo: 5, piani: 2 }, [['morte']]],
  ruspa: ['La ruspa', 20, 5, { spettro: 1, calmo: 5, piani: 2 }, [['morte']]],
  // notte di luna piena
  zucca: ['Il bambino zucca', 1, 1, { spettro: 2 }, [['liv', 1]], 'luna'],
  lenzuolino: ['La bambina col lenzuolo', 2, 1, { spettro: 2, v: { umano: 2 } }, [['carte', 1]], 'luna'],
  scheletrino: ['Il bambino scheletro', 4, 2, { spettro: 2 }, [['carte', 2]], 'luna'],
  metronotte: ['Il guardiano notturno', 6, 2, { fuga: -1 }, [['liv', 2]], 'luna'],
  astronoma: ['L\'astronoma', 8, 2, { v: { licantropo: 5 } }, [['liv', 2]], 'luna'],
  aglio: ['Il venditore d\'aglio', 10, 3, { v: { vampiro: 6 } }, [['o', ['potere'], ['liv', 3]]], 'luna'],
  veterinario: ['Il veterinario', 12, 3, { v: { licantropo: 5 } }, [['razza'], ['liv', 1]], 'luna'],
  ritratti: ['La pittrice di ritratti', 12, 3, { v: { mutaforma: 5 } }, [['razza'], ['carte', 2]], 'luna'],
  lampade: ['Quello delle lampade', 14, 4, { v: { vampiro: 4 } }, [['morte']], 'luna'],
  // superpoteri: arrivano gli eroi a salvare il quartiere
  mantellino: ['L\'eroe alle prime armi', 4, 2, { fuga: 1 }, [['liv', 1]], 'super'],
  ghiacciolo: ['Il Signor Ghiacciolo', 8, 2, {}, [['piedi'], ['liv', 1]], 'super'],
  invisibile: ['Quella che non si vede', 10, 3, { mai: 1 }, [['piccolo'], ['liv', 1]], 'super'],
  magnete: ['Miss Calamita', 12, 3, {}, [['oggetto', 2]], 'super'],
  capitano: ['Capitan Mantello', 16, 4, { calmo: 3, piani: 2 }, [['potereg'], ['liv', 3]], 'super']
},
SFORTUNE: {
  ascensore: P.SFORTUNE.ascensore, gradino: P.SFORTUNE.gradino, botola: P.SFORTUNE.botola, tarme: P.SFORTUNE.tarme, vento: P.SFORTUNE.vento, cera: P.SFORTUNE.cera, trasloco: P.SFORTUNE.trasloco, tasca: P.SFORTUNE.tasca, tombino: P.SFORTUNE.tombino, bolletta: P.SFORTUNE.bolletta,
  shampoo: ['Shampoo alla fragola', [['o', ['potere'], ['liv', 1]]]], carino: ['Ti trovano carino', [['potereg']]], sole: ['Sole di mezzogiorno', [['o', ['potere'], ['liv', 2]]]], crisi: ['Crisi d\'identità', [['razza']]], cambior: ['Cambio di specie', [['cambior']]], bucato: ['Giorno di bucato', [['migliore']]],
  specchio: ['Lo specchio maligno', [['male']]], singhiozzo: ['Il singhiozzo', [['male']]], gatto: ['Un gatto nero in testa', [['male']]],
  alba: ['L\'alba', [['liv', 2]], 'luna'], zuppa: ['Zuppa d\'aglio', [['potere'], ['carte', 1]], 'luna'], smascherato: ['Smascherato!', [['potereg'], ['liv', 1]], 'super']
},
MALI: P.MALI,
PIU: { caffe: ['Tre caffè di fila', 5, 1], nera: ['Cintura nera', 5, 1], capo: ['È il capo di tutti', 10, 2], arrabbiatissimo: ['Ha chiamato la mamma', 10, 2], primogiorno: ['Primo giorno di lavoro', -5, -1], gemello: ['Il fratello gemello', 0, 0] },
PORTE: { ...P.PORTE, spiriti: ['La marcia degli zombi', 'Tutti gli <b>Zombi</b> salgono di un piano. Subito.', 1] },
// gli oggetti: [nome, forza, monete, posto, opzioni, espansione]
COSE: {
  secchiello: ['Secchio in testa', 1, 200, 'testa'], bulloni: ['Elettrodi da testa', 3, 400, 'testa', { solo: 'cucito' }], lampadario: ['Lampadario in testa', 3, 400, 'testa', { non: 'fantasma' }], ragnatele: ['Corona di ragnatele', 1, 600, 'testa', { se: { zombi: 2 } }], parrucca: ['Parrucca elettrica', 2, 400, 'testa'], fiocco: ['Fiocco gigante', 3, 400, 'testa', { solo: 'umano' }],
  stracci: ['Stracci eleganti', 1, 200, 'corpo'], lenzuolone: ['Lenzuolo della festa', 3, 400, 'corpo', { solo: 'fantasma' }], catenaccio: ['Corazza di lucchetti', 3, 600, 'corpo', { grande: 1, non: 'fantasma' }], pigiama: ['Pigiama coi teschi', 2, 400, 'corpo'], alette: ['Mantello da pipistrello', 1, 300, 'corpo', { fuga: 1 }],
  scarponi: ['Scarponi di piombo', 2, 400, 'piedi'], dentone: ['Ciabatte coi denti', 2, 400, 'piedi', { se: { cucito: 1 } }], ciabatte: ['Ciabatte silenziose', 0, 700, 'piedi', { fuga: 2 }], papera: ['Piedi di papera', 1, 400, 'piedi', { fuga: 1 }], calzini: ['Calzini portafortuna', 0, 700, 'piedi', { scudo: 1 }],
  catena: ['Catena rumorosa', 4, 600, 'mano', { solo: 'fantasma' }], osso: ['Osso gigante', 4, 600, 'mano', { solo: 'zombi' }], braccio: ['Braccio di ricambio', 4, 600, 'mano', { solo: 'cucito' }], candelabro: ['Candelabro', 2, 400, 'mano'], clava: ['Clava di gomma', 2, 400, 'mano'], tazza: ['Tazza che urla', 2, 300, 'mano'], artiglio: ['Guanto coi graffi', 3, 400, 'mano', { non: 'zombi' }], rana: ['Ranocchio a molla', 1, 0, 'mano', { esca: 1 }], fischietto: ['Fischietto del cantiere', 1, 500, 'mano', { spettri: 3 }],
  lapide: ['Lapide portatile', 3, 600, 'mani', { grande: 1 }], remo: ['Remo da palude', 1, 200, 'mani'], orsone: ['Orso impagliato', 4, 600, 'mani', { grande: 1 }], falce: ['Falce da giardino', 4, 800, 'mani', { solo: 'fantasma' }], colonna: ['Colonna dell\'atrio', 5, 800, 'mani', { solo: 'cucito', grande: 1 }], sacco: ['Sacco del babau', 4, 600, 'mani', { solo: 'umano', grande: 1 }],
  cartello: ['Attenti al mostro', 3, 0, ''], unghie: ['Unghie finte', 2, 300, ''], cicatrice: ['Cicatrice disegnata', 1, 200, ''], occhio: ['Occhio di riserva', 2, 300, ''], dentiera: ['Dentiera a molla', 2, 400, '', { non: 'cucito' }], cassa: ['Cassa a rotelle', 3, 600, '', { solo: 'zombi', grande: 1 }],
  imbottita: ['Bara imbottita', 4, 600, '', { solo: 'vampiro', grande: 1 }, 'luna'], collare: ['Collare con le punte', 3, 400, 'corpo', { solo: 'licantropo' }, 'luna'], barattoli: ['Barattolo di facce', 3, 400, 'testa', { solo: 'mutaforma' }, 'luna'], crema: ['Crema da luna', 1, 300, '', { fuga: 1 }, 'luna'],
  mantellone: ['Mantello rubato', 2, 500, 'corpo', { fuga: 1 }, 'super'], mascherina: ['Maschera da cattivo', 2, 300, 'testa', {}, 'super'], razzi: ['Stivali a razzo', 1, 600, 'piedi', { fuga: 2 }, 'super'], telecomando: ['Telecomando del disastro', 3, 500, 'mano', {}, 'super']
},
// gli scagnozzi: uno a testa, non si scambiano, e si buttano per scappare da tutti
AIUTI: {
  gobbetto: ['Lo scagnozzo fedele', 1, { porta: 1 }], cameriere: ['Il pipistrello cameriere', 2, {}, 'luna'], segretario: ['Il topo segretario', 0, { fuga: 2 }, 'luna'], carnivora: ['La pianta carnivora', 3, {}, 'luna'], cattivello: ['Il cattivo in prova', 2, { fuga: 1 }, 'super']
},
USA: {
  gelatina: ['Gelatina verde', 2, 100], sciroppo: ['Sciroppo scaduto', 2, 100], fango: ['Palla di fango', 2, 100], minestra: ['Minestra che si muove', 2, 200], fumo: ['Fumo viola', 3, 200], risata: ['Risata in scatola', 3, 200], vermi: ['Vermi gommosi', 3, 200], pupazzo: ['Pupazzo a molla', 3, 200], zampilli: ['Fontanella di bava', 3, 300],
  lunetta: ['Luna piena tascabile', 5, 300], tuono: ['Tuono in bottiglia', 5, 300], torta: ['Torta in faccia', 5, 0],
  sosia: P.USA.sosia, fiori: P.USA.fiori, lenzuolo: ['Mantello invisibile', 'scappa', 200], dado: P.USA.dado, lampada: P.USA.lampada, pappagallo: ['Pozione ranocchio', 'via', 1300], citofono: P.USA.citofono, quadrifoglio: P.USA.quadrifoglio, calamita: P.USA.calamita
},
COSAFA: { ...P.COSAFA, via: 'In lotta: un mostro diventa un <b>ranocchio</b> e salta via, lasciando i suoi tesori.' },
LIVELLI: P.LIVELLI, ALTRI: P.ALTRI,
PIANI: Object.fromEntries(['buio', 'terrazza', 'cerato', 'mercatino', 'infermeria', 'biblioteca', 'caveau', 'specchi', 'salagiochi', 'infinito'].map(k => [k, P.PIANI[k]])),
ESPANSIONI: {
  luna: ['Notte di luna piena', 'Vampiri, licantropi e mutaforma, <b>12 poteri</b>, scagnozzi e bambini in maschera', 'vampiro', 2],
  super: ['Superpoteri', '<b>12 poteri</b> più strani, covi segreti, doppie vite, e gli eroi che vi danno la caccia', 'raggi', 2],
  pianerottoli: ['Pianerottoli strani', 'Una <b>regola che vale per tutti</b>, e l\'ascensore la cambia', 'chiamata', 1],
  veloce: ['Partita veloce', 'Una <b>carta in più</b> a ogni turno, e chi vi aiuta a vincere vince con voi', 'razzo', 1]
},
PRONTI: [['noi:testa', 'Classico', 'come nella scatola', []], ['noi:vampiro', 'Luna piena', 'più specie e più poteri', ['luna']], ['noi:raggi', 'Tutto insieme', 'poteri dappertutto, per chi ha già giocato', ['luna', 'super', 'pianerottoli']]]
};
}
