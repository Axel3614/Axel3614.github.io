{
// Polpette ai dadi (0.49.0): le facce, i dadi, gli invitati e i ruoli con la sorpresa. I ruoli di base sono quelli di Guerra di polpette.
const palla = T.data.polpette.CARTE.po[1];
// faccia: [disegno, nome, cosa fa]
const FACCE = {
  v: ['🐝', 'Vespa', 'Prendi subito una vespa dal nido. Se era <b>l\'ultima</b> pungono tutti: una vita in meno per ogni vespa che hai'],
  b: ['🍾', 'Bottiglia', 'Non si ritira. Con <b>tre</b> scoppia: smetti di tirare e perdi una vita'],
  1: [palla, 'Polpetta 1', 'Una vita in meno a chi ti sta <b>accanto</b>'],
  2: [palla, 'Polpetta 2', 'Una vita in meno a chi sta <b>due posti più in là</b>'],
  t: ['🍰', 'Fetta di torta', 'Una vita in più a <b>chi vuoi</b>, anche a te'],
  p: ['🌧️', 'Nuvola', 'Con <b>tre</b> piovono polpette: una vita in meno a tutti gli altri, e butti le tue vespe'],
  11: [palla, 'Due polpette 1', 'Vale due Polpette 1'], 22: [palla, 'Due polpette 2', 'Vale due Polpette 2'], tt: ['🍰', 'Due fette', 'Vale due Fette di torta'], pp: ['🌧️', 'Due nuvole', 'Vale due Nuvole'],
  w: ['💨', 'Soffio', 'Cacci via subito <b>una vespa</b>, a chi vuoi'], x: ['🤕', 'Inciampo', 'Perdi subito <b>una vita</b>'],
  d: ['🥊', 'Sfida', 'Sfidi uno: tira questo dado. Se non fa 🥊 perde una vita e prende un <b>livido</b>. Se la fa, tocca a te'],
  c: ['☕', 'Caffè', 'Una vita in più a te, e ti passa un livido. Se non ne hai peschi una <b>carta Rivincita</b>']
};
// i dadi: b quello normale, s il Fanfarone, f il Fifone, n quello nero delle sfide
const DADI = { b: ['v', 'b', '1', '2', 't', 'p'], s: ['v', 'b', '11', '22', 'pp', 'x'], f: ['v', 'b', '1', 't', 'tt', 'w'], n: ['v', 'b', 'd', 'd', 'c', 'p'] };
// invitati: [nome, faccia, vite, cosa sa fare]
const BASE = {
  assunta: ['Zia Assunta', '👵', 8, 'Se la colpiscono può <b>prendere una vespa</b> invece di perdere una vita'],
  fortunato: ['Nonno Fortunato', '👴', 8, 'Può ritirare anche le <b>bottiglie</b>, finché non sono tre'],
  gemella: ['La Gemella', '👯', 8, 'Usa le <b>polpette 1 come 2</b>, e le 2 come 1'],
  dispetto: ['Il Dispettoso', '👺', 7, 'Chi gli toglie vite <b>si prende una vespa</b>'],
  cuginetto: ['Il Cuginetto', '👦', 9, 'Con 4 vite o meno, ogni <b>torta che si dà</b> vale doppio'],
  ombrellaio: ['L\'Ombrellaio', '🌂', 7, 'Quando le vespe pungono perde al massimo <b>una vita</b>'],
  cuoco: ['Il Cuoco', '🧑‍🍳', 7, 'Ogni <b>nuvola</b> che tira caccia via una vespa, a chi vuole'],
  lotto: ['La Zia del lotto', '🎰', 8, 'Può tirare i dadi <b>una volta in più</b>'],
  timida: ['La Timida', '🫣', 9, 'La <b>pioggia di polpette</b> non le fa niente'],
  spazzino: ['Lo Spazzino', '🗑️', 8, 'Per ogni vita che perde <b>butta una vespa</b>'],
  vicina: ['La Vicina', '🧐', 9, 'Le sue polpette arrivano anche <b>un posto più in là</b>'],
  goloso: ['Il Goloso', '😋', 8, 'A inizio turno dà <b>una vita</b> a chi vuole, anche a sé'],
  cannone: ['Il Cannoniere', '💪', 8, 'Una volta per turno usa una torta per <b>raddoppiare</b> una polpetta'],
  sprecona: ['La Sprecona', '💸', 8, 'Se non tira nemmeno una polpetta riprende <b>due vite</b>'],
  erede: ['L\'Erede', '🎩', 9, 'Ogni volta che un altro esce riprende <b>due vite</b>'],
  bambino: ['Il Bambino', '👶', 8, 'Gli bastano <b>due nuvole</b> per la pioggia di polpette']
};
const TRUCCATI = {
  smargiasso: ['Lo Smargiasso', '😤', 7, 'Il dado dello <b>Fanfarone</b> lo tira in più: sei dadi'],
  prudente: ['Il Prudente', '🦺', 7, 'Il dado del <b>Fifone</b> lo tira in più: sei dadi'],
  apicoltore: ['L\'Apicoltore', '🧑‍🌾', 9, 'Quando tira una vespa può <b>rubare la Regina</b> a un altro'],
  calmo: ['L\'Imperturbabile', '😐', 9, 'Prende le vespe solo <b>dopo l\'ultimo tiro</b>'],
  generosa: ['La Generosa', '🎁', 7, 'Quando tira delle vespe può <b>darne una</b> a chi vuole'],
  portiere: ['Il Portiere', '🧤', 7, 'Quando gli tirano polpette perde <b>una vita in meno</b>'],
  bomber: ['Il Bomber', '⚽', 8, 'Se tira <b>tre polpette</b> in un turno riprende due vite'],
  guardia: ['La Guardia del corpo', '🕴️', 8, 'Può <b>perdere le vite al posto</b> di un altro']
};
const SFIDE = {
  barista: ['La Barista', '🍹', 8, 'Dopo ogni tiro può cambiare una <b>bottiglia in nuvola</b>'],
  prestigiatore: ['Il Prestigiatore', '🪄', 8, 'Una volta per turno paga una vita e <b>gira un dado</b> come vuole'],
  nottambulo: ['Il Nottambulo', '🦉', 7, 'Ogni <b>caffè</b> gli vale doppio'],
  cattivone: ['Il Cattivone', '😡', 8, 'Chi nel suo turno perde due vite prende anche un <b>livido</b>'],
  suggeritrice: ['La Suggeritrice', '🤫', 8, 'A inizio turno può <b>spostare una carta Rivincita</b> da uno a un altro'],
  permalosa: ['La Permalosa', '😾', 9, 'Quando pesca una carta Rivincita ne vede due e <b>ne tiene una</b>'],
  infermiere: ['L\'Infermiere', '🧑‍⚕️', 7, 'Ogni volta che <b>sfida</b> uno dà una vita a chi vuole'],
  giocatore: ['Il Giocatore', '🃏', 8, 'Una volta per turno ritira <b>un dado nero</b> in più']
};
// quattro nostri
const NOSTRI = {
  nonna: ['La Nonna', '🧓', 8, 'Quando dà la torta a un altro, <b>una vita anche a lei</b>'],
  piccoletto: ['Il Piccoletto', '🐭', 8, 'Le <b>polpette 2</b> gli passano sopra la testa'],
  ipnotista: ['L\'Ipnotista', '🌀', 8, 'Con la pioggia le sue vespe non le butta: <b>le dà a uno</b>'],
  sonnambula: ['La Sonnambula', '😴', 8, 'Se si ferma <b>al primo tiro</b> riprende una vita']
};
// i ruoli con la sorpresa: [ruolo, nome, faccia, quando e cosa]. Si usano una volta sola, rivelandosi
const SPECIALI = {
  re: ['f', 'Il Re della festa', '👑', 'Cominci con <b>tre vite in più</b>, invece di due'],
  sosia: ['a', 'Il Sosia', '🪞', 'Prima di tirare i tuoi dadi: <b>diventi tu il Festeggiato</b>, e lui diventa Amico'],
  mago: ['a', 'Il Mago', '🎩', 'Dopo un tiro di chiunque: <b>giri un dado</b> come vuoi'],
  buttafuori: ['a', 'Il Buttafuori', '✋', 'Quando un altro si rivela: la sua sorpresa <b>non vale</b>'],
  baro: ['i', 'L\'Imbroglione', '🎲', 'Dopo l\'ultimo tiro di un altro: <b>deve ritirare tutto</b>, e tenersi quello che viene'],
  traslocatore: ['i', 'Il Traslocatore', '📦', 'Prima di tirare i tuoi dadi: <b>scambi le vespe</b> di due persone'],
  ingordo: ['i', 'L\'Ingordo', '🤤', 'Quando un altro riprende delle vite: <b>non le riprende</b>'],
  scatenato: ['g', 'Lo Scatenato', '🕺', 'Nel tuo turno: dopo ne giochi <b>subito un altro</b>'],
  angelo: ['g', 'L\'Angelo custode', '😇', 'Quando uno sta per uscire: <b>resta con due vite</b> e senza vespe']
};
// diciotto carte Rivincita: i simboli si aggiungono ai dadi del turno dopo
const RABBIA = ['1', '1', '1', '2', '2', '2', 't', 't', 'p', 'p', '12', '1tb', '2tb', '1pb', '2pb', '11v', '22v', 'ppv'].map(x => x.split(''));
const LIVIDI = [...'ttt', ...'11111', ...'22222', ...'bb'];   // t, 1, 2: ne annulla uno; b: conta come una bottiglia
const RINTOCCHI = [0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2];   // le mani di zombi sulle undici carte
const ESPANSIONI = {
  truccati: ['Dadi truccati', 'Il Fanfarone, il Fifone, la Vespa regina e otto invitati'],
  sfide: ['Sfide e rivincite', 'Due dadi neri per sfidarsi, lividi, carte Rivincita e otto invitati'],
  speciali: ['Ruoli con la sorpresa', 'Ogni ruolo ha un colpo segreto, da usare una volta sola'],
  fantasma: ['Il fantasma', 'Da cinque in su: il primo che esce resta e dà fastidio'],
  nostri: ['Quattro in più', 'Quattro invitati inventati da noi'],
  zombi: ['Gli zombi', 'Chi è fuori può tornare, tutti insieme: da lì sono vivi contro zombi'],
  eredita: ['Una partita dopo l\'altra', 'Chi manda via il Festeggiato, alla prossima è lui il Festeggiato']
};
T.data.poldadi = { FACCE, DADI, BASE, TRUCCATI, SFIDE, NOSTRI, SPECIALI, RABBIA, LIVIDI, RINTOCCHI, ESPANSIONI };
}
