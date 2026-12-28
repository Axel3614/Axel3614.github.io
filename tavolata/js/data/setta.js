// La setta della cantina: le carte. Lo stesso palazzo, ma dal basso sale qualcosa, e chi diventa adepto non torna indietro. Meccanica di Munchkin Cthulhu (docs/espansioni.md),
// con le follie (Call of Cowthulhu, Unspeakable Vault, Sanity Check) da aggiungere; nomi, testi e numeri nostri. Il motore è quello del palazzo (games/palazzo.js).
{
const P = T.data.palazzo;
// le follie restano addosso, e sono mezze buone e mezze cattive: [nome, cosa cambia (come nei poteri di «I mostri siamo noi»), il testo]
const FOLLIE = {
  spavaldo: ['Non hai paura di niente', { f: 3, fuga: -2 }, '<b>+3</b> in ogni lotta, ma scappi con <b>−2</b>.'],
  paurone: ['Hai paura di tutto', { fuga: 3, f: -2 }, 'Scappi con <b>+3</b>, ma hai <b>−2</b> in ogni lotta.'],
  tremani: ['Credi di avere tre mani', { mani: 1, fuga: -1 }, 'Tieni <b>una cosa in più</b> in mano, ma scappi con <b>−1</b>.'],
  accumuli: ['Non butti via niente', { mano: 3, f: -1 }, 'A fine turno tieni <b>3 carte in più</b>, ma hai <b>−1</b> in ogni lotta.'],
  gigantone: ['Credi di essere un gigante', { grandi: 2, mano: -1 }, 'Porti <b>due oggetti grandi</b> in più, ma a fine turno tieni <b>una carta in meno</b>.'],
  curiosone: ['Devi guardare dappertutto', { fruga: 1, f: -2 }, 'Quando frughi peschi <b>una carta in più</b>, ma hai <b>−2</b> in ogni lotta.'],
  amuleti: ['Credi nei portafortuna', { scudo: 1, f: -1 }, 'Le sfortune dietro le porte <b>non ti toccano</b>, ma hai <b>−1</b> in ogni lotta.'],
  pigiamone: ['Cammini nel sonno', { premio: 1, mano: -1 }, 'Se scappi peschi <b>un tesoro</b>, ma a fine turno tieni <b>una carta in meno</b>.'],
  buione: ['Vuoi stare al buio', { spettri: 5, f: -1 }, '<b>+5</b> contro i tentacoli, ma <b>−1</b> in ogni lotta.'],
  cucitone: ['Ti sei cucito i vestiti addosso', { vestiti: 1, fuga: -1 }, 'Copricapo, armatura e scarpe <b>non te li toglie nessuno</b>, ma scappi con <b>−1</b>.']
};
T.data.setta = {
GIOCO: {
  id: 'setta', name: 'La setta della cantina', color: 'blu', meta: 'Da 3 a 6 · mostri, indizi e adepti',
  icon: '<path d="M50 6C22 6 14 34 14 60v32h72V60C86 34 78 6 50 6z"/><path d="M50 26c-15 0-21 14-21 28s8 24 21 24 21-10 21-24-6-28-21-28z" fill="var(--c)"/><path d="M34 54q16-15 32 0-16 15-32 0z"/><circle cx="50" cy="54" r="5" fill="var(--c)"/>'
},
STORIA: 'In cantina c\'è una <b>setta</b>, e ha svegliato qualcosa. Scappate su, fino all\'attico! Ma chi diventa <b>adepto</b> non torna indietro.',
PAROLE: [
  [/chi sei, che mestiere fai, i tuoi oggetti/g, 'che mestiere fai, i tuoi oggetti', 'norazze'], [/razza, mestiere e /g, 'mestiere e ', 'norazze'], [/il piano, la razza e il mestiere/g, 'il piano e il mestiere', 'norazze'],
  [/\bgli spettri\b/g, 'i tentacoli', 'carte'], [/\bai <b>(Adepti|Investigatori)/g, 'agli <b>$1', 'sempre'], [/\bUmani\b/g, 'chi non ha un mestiere', 'norazze'],
  [/\bIncanta\b/g, 'Fai lezione', 'nostrega'], [/ incanta \*/g, ' fa addormentare *', 'nostrega']
],
// chi ne chiama altri dalla mano di tutti: MOSTRI, spettro 1 e 2. Quelli del gruppo UNO ne chiamano uno solo, e quello che arriva non ne chiama altri
GRUPPI: ['Un <b>tentacolo</b>', 'Uno di quelli in <b>-oth</b>'], UNO: 2,
ESEMPI: ['spugnoth', 'incappucciato', '', 'lentona', 'gong'],
CHIEDE: { invito: 'Chi diventa adepto?', quadrifoglio: 'Quale ti passa?' },
// chi sa fare cosa
SA: { pari: ['cacciatore'], spinta: ['cacciatore'], sbircia: ['investigatore'], fuga: ['investigatore'], incanta: ['professore'], mano: ['professore'], notte: ['adepto'] },
RAZZE: {},
CLASSI: {
  investigatore: ['Investigatore', 'Prima di aprire una porta <b>sbirci</b> cosa c\'è dietro. Se non ti piace butti una carta e <b>cambi porta</b>. Scappi con <b>+1</b>.', 3, 'Investigatori'],
  cacciatore: P.CLASSI.cacciatore,
  professore: ['Professore', 'In lotta butti tutta la mano, almeno 3 carte, e fai lezione: un mostro <b>si addormenta</b>. Prendi i suoi tesori, ma non sali. A fine turno tieni <b>6 carte</b>.', 3, 'Professori'],
  adepto: ['Adepto', '<b>+2</b> in lotta per <b>ogni altro adepto</b>. Una volta per lotta butti una carta e <b>canti</b>: il dado è forza tua, ma con 1 o 2 va al mostro. Dalla setta <b>non si esce</b>.', 6, 'Adepti']
},
EXTRA: { doppio: P.EXTRA.doppio },
// i mostri. spettro: 1 i tentacoli, 2 quelli in -oth
MOSTRI: {
  spugnoth: ['Spugnoth', 1, 1, { spettro: 2, v: { cacciatore: 3 } }, [['liv', 1]]],
  ditino: ['Il tentacolo appena nato', 1, 1, { spettro: 1, sempre: 1 }, []],
  talpa: ['La talpa che ha sbagliato buco', 1, 1, { v: { professore: 4 } }, [['o', ['piedi'], ['liv', 1]]]],
  goccia: ['La goccia che cade', 1, 1, { mai: 1 }, [['o', ['testa'], ['liv', 1]]]],
  novellino: ['L\'adepto in prova', 1, 1, { fuga: 1 }, [['setta']]],
  calzinoth: ['Calzinoth', 2, 1, { spettro: 2 }, [['o', ['piedi'], ['liv', 1]]]],
  rubinetto: ['Il tentacolo del rubinetto', 2, 1, { spettro: 1, fuga: -1 }, [['liv', 2]]],
  lampadina: ['La lampadina che sfarfalla', 2, 1, { v: { investigatore: 3 } }, [['liv', 1]]],
  scatolone: ['Lo scatolone che si muove', 2, 1, { comunque: 1 }, [['liv', 1]]],
  topino: ['Il topo incappucciato', 2, 1, { v: { cacciatore: 3 } }, [['setta']]],
  ragnetto: ['Il ragno che fa la maglia', 2, 1, { fuga: 1 }, [['o', ['corpo'], ['liv', 1]]]],
  polveroth: ['Polveroth', 4, 2, { spettro: 2, v: { professore: 4 } }, [['liv', 2]]],
  lavandino: ['Il tentacolo del lavandino', 4, 2, { spettro: 1 }, [['lati']]],
  coro: ['Il coro stonato', 4, 2, { v: { investigatore: 5 } }, [['setta']]],
  bici: ['La bicicletta arrugginita', 4, 2, { fuga: -2 }, [['dadocarte']]],
  manichino: ['Il manichino che si gira', 4, 2, { v: { cacciatore: 5 } }, [['liv', 2]]],
  scaffaloth: ['Scaffaloth', 6, 2, { spettro: 2, v: { investigatore: 4 } }, [['oggetto', 1]]],
  secchiaio: ['Il tentacolo nel secchio', 6, 2, { spettro: 1, v: { professore: 6 } }, [['piedi'], ['liv', 1]]],
  tesoriera: ['La tesoriera della setta', 6, 2, { pace: ['adepto', 0] }, [['caro']]],
  contatore: ['Il contatore del gas', 6, 2, { v: { umano: 3 } }, [['scelta', ['manocarte'], ['liv', 2]]]],
  pozza: ['La pozzanghera senza fondo', 6, 2, {}, [['spolpa']]],
  tuboth: ['Tuboth', 8, 2, { spettro: 2, calmo: 4 }, [['ultimo']]],
  pugile: ['Il tentacolo coi guantoni', 8, 2, { spettro: 1, v: { cacciatore: 4 } }, [['liv', 3]]],
  doppione: ['Il tuo doppione incappucciato', 8, 2, { solo: 1 }, [['setta'], ['liv', 1]]],
  gufo: ['Il gufo che sa tutto', 8, 2, { v: { professore: 6 } }, [['testa'], ['liv', 1]]],
  armadione: ['L\'armadio senza fondo', 8, 2, { v: { investigatore: 4 } }, [['o', ['classe'], ['liv', 3]]]],
  bottoth: ['Bottoth', 10, 3, { spettro: 2, fuga: 1 }, [['liv', 3]]],
  polpo: ['Il polpo bibliotecario', 10, 3, { spettro: 1, v: { professore: 5 } }, [['carte', 3]]],
  solista: ['La solista del coro', 10, 3, { v: { cacciatore: 4 } }, [['setta'], ['liv', 1]]],
  pesce: ['Il pesce delle fogne', 10, 3, {}, [['alto']]],
  congeloth: ['Congeloth', 12, 3, { spettro: 2 }, [['oggetto', 2]]],
  guardiano: ['Il guardiano del cancello', 12, 3, { pace: ['adepto', 1] }, [['liv', 3]]],
  damigiana: ['La cosa nella damigiana', 12, 3, { v: { investigatore: 4 } }, [['dadomorte']]],
  statuona: ['La statua con troppi occhi', 14, 4, { nolivello: 1 }, [['mille']]],
  talpona: ['La talpa gigante', 14, 4, { v: { cacciatore: 4 } }, [['morte']]],
  vice: ['Il vice gran maestro', 14, 4, { v: { umano: 3, professore: 3 } }, [['setta'], ['oggetto', 1]]],
  maestra: ['La gran maestra', 16, 4, { calmo: 3, piani: 2 }, [['setta'], ['tutto']]],
  caldaioth: ['Caldaioth', 16, 4, { spettro: 2, calmo: 3, piani: 2 }, [['tutto'], ['manocarte']]],
  groviglio: ['Il groviglio', 16, 4, { spettro: 1, calmo: 4, piani: 2 }, [['vicini']]],
  portale: ['La porta che ieri non c\'era', 18, 4, { calmo: 4, piani: 2 }, [['uno']]],
  tuttoth: ['Tuttoth', 18, 5, { spettro: 2, calmo: 5, piani: 2 }, [['morte']]],
  pozzo: ['La cosa nel pozzo', 20, 5, { spettro: 1, calmo: 5, piani: 2 }, [['morte']]],
  // sotto la cantina
  lombrico: ['Il lombrico in giacca', 2, 1, {}, [['o', ['corpo'], ['liv', 1]]], 'sotto'],
  fungoth: ['Fungoth', 4, 2, { spettro: 2 }, [['liv', 2]], 'sotto'],
  minatore: ['Il minatore che non ha mai smesso', 6, 2, { v: { professore: 4 } }, [['testa'], ['liv', 1]], 'sotto'],
  mucca: ['La mucca di sotto', 6, 2, { v: { cacciatore: 4 } }, [['carte', 2]], 'sotto'],
  vagonetto: ['Il vagonetto senza freni', 8, 2, { fuga: -2 }, [['piedi'], ['liv', 1]], 'sotto'],
  cristallo: ['Il cristallo che canta', 10, 3, { v: { investigatore: 4 } }, [['setta'], ['carte', 1]], 'sotto'],
  pantofolaio: ['Il tentacolo in pantofole', 12, 3, { spettro: 1, fuga: 1 }, [['liv', 3]], 'sotto'],
  fossile: ['Il fossile di cattivo umore', 14, 4, { v: { professore: 4 } }, [['corpo'], ['liv', 2]], 'sotto'],
  laghetto: ['Il mostro del laghetto', 16, 4, { spettro: 1, calmo: 3, piani: 2 }, [['morte']], 'sotto'],
  profondoth: ['Profondoth', 18, 5, { spettro: 2, calmo: 4, piani: 2 }, [['uno']], 'sotto']
},
SFORTUNE: {
  ...Object.fromEntries(['ascensore', 'gradino', 'botola', 'tarme', 'vento', 'cera', 'licenziato', 'trasloco', 'tasca', 'gazza', 'tombino', 'bolletta', 'sfratto', 'cambioc', 'specchio', 'singhiozzo', 'gatto'].map(k => [k, P.SFORTUNE[k]])),
  tunica: ['Una tunica della tua taglia', [['setta']]], canzone: ['Una canzone che non va via', [['setta']]], sussurri: ['I sussurri nel muro', [['scelta', ['setta'], ['liv', 2]]]],
  gocce: ['Acqua dal soffitto', [['testa'], ['liv', 1]], 'sotto'], spento: ['Si spegne la torcia', [['liv', 2]], 'sotto'], chiusi: ['Chiusi dentro', [['oggetto', 1]], 'sotto'], eco: ['L\'eco dice i tuoi segreti', [['classe'], ['carte', 1]], 'sotto'],
  ...Object.fromEntries(Object.entries(FOLLIE).map(([k, [n]]) => [k, [n, [['male']], 'follie']]))
},
MALI: { ...P.MALI, ...Object.fromEntries(Object.entries(FOLLIE).map(([k, x]) => [k, x[2]])) },
FOLLIE,
PIU: { incappucciato: ['Ha messo il cappuccio', 5, 1], occhietti: ['Ha troppi occhi', 5, 1], antichissimo: ['Ha mille anni', 10, 2], gigantesco: P.PIU.gigantesco, assonnato: ['Si è appena svegliato', -5, -1], gemello: P.PIU.gemello },
PORTE: { ...P.PORTE, spiriti: ['Riunione della setta', 'Tutti gli <b>Adepti</b> salgono di un piano. Subito.', 1], invito: ['Porta un amico', 'Dai un <b>Adepto</b> che hai in mano a chi vuoi tu.', 2] },
// gli oggetti: [nome, forza, monete, posto, opzioni, espansione]
COSE: {
  boccia: ['Boccia dei pesci in testa', 1, 200, 'testa'], tocco: ['Tocco da laureato', 3, 400, 'testa', { solo: 'professore' }], visiera: ['Berretto a due visiere', 3, 400, 'testa', { solo: 'investigatore' }], cerchietto: ['Cerchietto con le antenne', 2, 400, 'testa'], cappuccione: ['Cappuccio della setta', 1, 600, 'testa', { se: { adepto: 2 } }], subacqueo: ['Maschera da sub', 2, 300, 'testa', { non: 'adepto' }],
  impermeabile: ['Impermeabile giallo', 1, 200, 'corpo'], muta: ['Muta da sub', 2, 400, 'corpo'], materassino: ['Corazza di materassini', 3, 600, 'corpo', { grande: 1, non: 'professore' }], toga: ['Tunica ricamata', 3, 400, 'corpo', { solo: 'adepto' }], salvagente: ['Giubbotto salvagente', 1, 300, 'corpo', { fuga: 1 }],
  galosce: ['Stivali di gomma', 2, 400, 'piedi'], trampoli: ['Trampoli', 0, 700, 'piedi', { fuga: 2 }], ferrati: ['Scarpe col ferro di cavallo', 0, 700, 'piedi', { scudo: 1 }], scattanti: ['Scarpe da corsa', 1, 400, 'piedi', { fuga: 1 }],
  candelona: ['Candela gigante', 2, 400, 'mano'], piccone: ['Piccone', 2, 400, 'mano'], lentona: ['Lente gigante', 4, 600, 'mano', { solo: 'investigatore' }], taccuino: ['Taccuino degli indizi', 3, 400, 'mano', { solo: 'investigatore' }], bacchettona: ['Bacchetta da lavagna', 4, 600, 'mano', { solo: 'professore' }], librone: ['Il libro che morde', 5, 800, 'mano', { solo: 'professore' }], guantoni: ['Guantone a molla', 4, 600, 'mano', { solo: 'cacciatore' }], campanone: ['Campanello della setta', 3, 600, 'mano', { solo: 'adepto' }], chiavona: ['Chiave inglese', 3, 400, 'mano', { non: 'investigatore' }], pescefinto: ['Pesce finto', 1, 0, 'mano', { esca: 1 }], sturalavandini: ['Sturalavandini', 1, 500, 'mano', { spettri: 3 }],
  idrante: ['Tubo dell\'acqua', 3, 600, 'mani', { grande: 1 }], canna: ['Canna da pesca', 1, 200, 'mani'], sparatappi: ['Sparatappi', 4, 800, 'mani', { solo: 'cacciatore' }], estintore: ['Estintore', 4, 600, 'mani', { solo: 'umano', grande: 1 }], idolo: ['Idolo di pietra', 3, 0, 'mani', { grande: 1 }],
  tessera: ['Tessera numero uno', 3, 0, ''], tappi: ['Tappi per le orecchie', 1, 200, ''], lavagna: ['Lavagna a rotelle', 3, 400, '', { solo: 'professore', grande: 1 }], fascicolo: ['Fascicolo segreto', 4, 600, '', { solo: 'investigatore' }], zainone: ['Zaino pieno di tutto', 3, 600, '', { non: 'adepto' }], ciondolo: ['Ciondolo con l\'occhio', 2, 400, '', { non: 'cacciatore' }], corda: ['Corda lunghissima', 2, 300, ''],
  frontale: ['Torcia da fronte', 2, 400, 'testa', { se: { investigatore: 1 } }, 'sotto'], paracadute: ['Paracadute', 2, 500, 'corpo', { fuga: 1 }, 'sotto'], ramponi: ['Ramponi', 1, 600, 'piedi', { fuga: 2 }, 'sotto'], trivella: ['Trivella', 3, 500, 'mani', { se: { cacciatore: 2 } }, 'sotto'], gommone: ['Gommone', 3, 600, '', { grande: 1 }, 'sotto'], quaderno: ['Quaderno delle creature', 2, 400, '', { spettri: 1 }, 'sotto']
},
AIUTI: { talpetta: ['La talpa portaborse', 1, { porta: 1 }] },
USA: {
  secchiata: ['Secchiata d\'acqua', 2, 100], gessetti: ['Gessetti colorati', 2, 100], saponetta: ['Saponetta sul pavimento', 2, 100], fiala: ['Fiala che bolle', 2, 200], zufolo: ['Fischietto per talpe', 2, 100], bolle: ['Bolle giganti', 3, 200], vernice: ['Barattolo di vernice', 3, 200], polverina: ['Polverina magica', 3, 200], sirena: ['Sirena d\'allarme', 3, 200], cuscinetto: ['Cuscino che fa rumore', 3, 300],
  registrato: ['Coro registrato', 5, 0], soletto: ['Raggio di sole in scatola', 5, 300], gong: ['Colpo di gong', 5, 300],
  sosia: P.USA.sosia, fiori: P.USA.fiori, lenzuolo: P.USA.lenzuolo, dado: P.USA.dado, lampada: P.USA.lampada, pappagallo: P.USA.pappagallo, citofono: P.USA.citofono, quadrifoglio: P.USA.quadrifoglio, calamita: P.USA.calamita,
  doccia: ['Doccia gelata', 'sana', 200, 2, 'follie']
},
COSAFA: { ...P.COSAFA, sana: 'Ti passano <b>tutte le follie</b>.' },
LIVELLI: P.LIVELLI, ALTRI: P.ALTRI,
PIANI: Object.fromEntries(['buio', 'terrazza', 'cerato', 'mercatino', 'infermeria', 'biblioteca', 'palestra', 'caveau', 'specchi', 'salagiochi', 'infinito'].map(k => [k, P.PIANI[k]])),
ESPANSIONI: {
  follie: ['Follie', 'Dieci follie che <b>restano addosso</b>: un vantaggio e un guaio insieme', 'spavaldo', 2],
  sotto: ['Sotto la cantina', 'Venti carte nuove: <b>10 mostri</b>, 4 sfortune e 6 oggetti', 'vagonetto', 1],
  pianerottoli: ['Pianerottoli strani', 'Una <b>regola che vale per tutti</b>, e l\'ascensore la cambia', 'chiamata', 1],
  veloce: ['Partita veloce', 'Una <b>carta in più</b> a ogni turno, e chi vi aiuta a vincere vince con voi', 'razzo', 1]
},
PRONTI: [['setta:adepto', 'Classico', 'come nella scatola', []], ['setta:spavaldo', 'Tutti matti', 'con le follie', ['follie']], ['setta:profondoth', 'Tutto insieme', 'più mostri, follie e pianerottoli', ['follie', 'sotto', 'pianerottoli']]],
REGOLE: (e, tutto = true) => `${tutto ? `<h4>La setta</h4><ol><li>Più adepti ci sono, più sono <b>forti</b>. Ma una volta dentro <b>non si esce</b>.</li><li>C'è scritto «diventi <b>adepto</b>»? Prendi un Adepto tra quelli già buttati. Se non ce ne sono, ti salvi.</li><li>Se c'è <b>un adepto solo</b>, niente gli toglie il mestiere.</li>
  <li>Se fuori dalla setta resta <b>uno solo</b>, sale di un piano. Anche sull'ultimo!</li><li>Se ci entrate <b>tutti</b> la partita finisce subito: vince chi sta più in alto.</li></ol>
  <h4>Quelli in -oth</h4><p>Ognuno ne chiama <b>un altro</b>, dalla mano di chiunque. Uno solo, però.</p>` : ''}${e.follie ? '<h4>Le follie</h4><p>Restano addosso finché non te le fai passare: con una <b>Doccia gelata</b> o un <b>Quadrifoglio</b>.</p>' : ''}`
};
}
