{
// Canaglie ai dadi (0.49.0): le facce, i dadi, i personaggi e i ruoli con la sorpresa. I ruoli di base sono quelli di Canaglie dello spazio.
const palla = '⚡';
// faccia: [disegno, nome, cosa fa]
const FACCE = {
  v: ['🪼', 'Medusa', 'Prendi subito una medusa dal branco. Se era <b>l\'ultima</b> pungono tutte: una vita in meno per ogni medusa che hai'],
  b: ['💣', 'Bomba', 'Non si ritira. Con <b>tre</b> scoppia: smetti di tirare e perdi una vita'],
  1: [palla, 'Saetta 1', 'Una vita in meno a chi ti sta <b>accanto</b>'],
  2: [palla, 'Saetta 2', 'Una vita in meno a chi sta <b>due posti più in là</b>'],
  t: ['💊', 'Medicina', 'Una vita in più a <b>chi vuoi</b>, anche a te'],
  p: ['🌩️', 'Tempesta', 'Con <b>tre</b> piovono saette: una vita in meno a tutti gli altri, e butti le tue meduse'],
  11: [palla, 'Due saette 1', 'Vale due Saette 1'], 22: [palla, 'Due saette 2', 'Vale due Saette 2'], tt: ['💊', 'Due medicine', 'Vale due Medicine'], pp: ['🌩️', 'Due tempeste', 'Vale due Tempeste'],
  w: ['⚡', 'Scossa', 'Cacci via subito <b>una medusa</b>, a chi vuoi'], x: ['🤕', 'Inciampo', 'Perdi subito <b>una vita</b>'],
  d: ['🥊', 'Sfida', 'Sfidi uno: tira questo dado. Se non fa 🥊 perde una vita e prende un <b>livido</b>. Se la fa, tocca a te'],
  c: ['☕', 'Caffè', 'Una vita in più a te, e ti passa un livido. Se non ne hai peschi una <b>carta Rivincita</b>']
};
// i dadi: b quello normale, s il Fanfarone, f il Fifone, n quello nero delle sfide
const DADI = { b: ['v', 'b', '1', '2', 't', 'p'], s: ['v', 'b', '11', '22', 'pp', 'x'], f: ['v', 'b', '1', 't', 'tt', 'w'], n: ['v', 'b', 'd', 'd', 'c', 'p'] };
// personaggi: [nome, faccia, vite, cosa sa fare]
const BASE = {
  assunta: ['Capitana Cica\u00ADtrice', '🧑‍🚀', 8, 'Se la colpiscono può <b>prendere una medusa</b> invece di perdere una vita'],
  fortunato: ['Il Pilota Fortunato', '🍀', 8, 'Può ritirare anche le <b>bombe</b>, finché non sono tre'],
  gemella: ['La Due Teste', '👯', 8, 'Usa le <b>saette 1 come 2</b>, e le 2 come 1'],
  dispetto: ['Il Folletto di Marte', '👽', 7, 'Chi gli toglie vite <b>si prende una medusa</b>'],
  cuginetto: ['Il Ladrun\u00ADcolo', '🦝', 9, 'Con 4 vite o meno, ogni <b>medicina che si dà</b> vale doppio'],
  ombrellaio: ['Il Roccioso', '🪨', 7, 'Quando le meduse pungono perde al massimo <b>una vita</b>'],
  cuoco: ['Il Naviga\u00ADtore', '🧭', 7, 'Ogni <b>tempesta</b> che tira caccia via una medusa, a chi vuole'],
  lotto: ['L\'Indovina', '🔮', 8, 'Può tirare i dadi <b>una volta in più</b>'],
  timida: ['La Traspa\u00ADrente', '🫥', 9, 'La <b>pioggia di saette</b> non le fa niente'],
  spazzino: ['Il Robot Spazzino', '🤖', 8, 'Per ogni vita che perde <b>butta una medusa</b>'],
  vicina: ['La Vedetta', '🔭', 9, 'Le sue saette arrivano anche <b>un posto più in là</b>'],
  goloso: ['Il Rattop\u00ADpato', '🩹', 8, 'A inizio turno dà <b>una vita</b> a chi vuole, anche a sé'],
  cannone: ['Il Canno\u00ADniere', '💪', 8, 'Una volta per turno usa una medicina per <b>raddoppiare</b> una saetta'],
  sprecona: ['La Speri\u00ADcolata', '🏍️', 8, 'Se non tira nemmeno una saetta riprende <b>due vite</b>'],
  erede: ['Il Rotta\u00ADmaio', '🔧', 9, 'Ogni volta che un altro esce riprende <b>due vite</b>'],
  bambino: ['Il Quattro Braccia', '👾', 8, 'Gli bastano <b>due tempeste</b> per la pioggia di saette']
};
const TRUCCATI = {
  smargiasso: ['Lo Smargiasso', '😤', 7, 'Il dado dello <b>Fanfarone</b> lo tira in più: sei dadi'],
  prudente: ['Il Prudente', '🦺', 7, 'Il dado del <b>Fifone</b> lo tira in più: sei dadi'],
  apicoltore: ['Il Domatore di Meduse', '🎪', 9, 'Quando tira una medusa può <b>rubare la Regina</b> a un altro'],
  calmo: ['L\'Imperturbabile', '😐', 9, 'Prende le meduse solo <b>dopo l\'ultimo tiro</b>'],
  generosa: ['La Generosa', '🎁', 7, 'Quando tira delle meduse può <b>darne una</b> a chi vuole'],
  portiere: ['Lo Scudo Umano', '🛡️', 7, 'Quando gli tirano saette perde <b>una vita in meno</b>'],
  bomber: ['Il Bomber', '💥', 8, 'Se tira <b>tre saette</b> in un turno riprende due vite'],
  guardia: ['La Guardia del corpo', '🕴️', 8, 'Può <b>perdere le vite al posto</b> di un altro']
};
const SFIDE = {
  barista: ['La Barista', '🍹', 8, 'Dopo ogni tiro può cambiare una <b>bomba in tempesta</b>'],
  prestigiatore: ['Il Menta\u00ADlista', '🌀', 8, 'Una volta per turno paga una vita e <b>gira un dado</b> come vuole'],
  nottambulo: ['Il Nottambulo', '🦉', 7, 'Ogni <b>caffè</b> gli vale doppio'],
  cattivone: ['Il Cattivone', '😡', 8, 'Chi nel suo turno perde due vite prende anche un <b>livido</b>'],
  suggeritrice: ['La Suggeritrice', '🤫', 8, 'A inizio turno può <b>spostare una carta Rivincita</b> da uno a un altro'],
  permalosa: ['La Permalosa', '😾', 9, 'Quando pesca una carta Rivincita ne vede due e <b>ne tiene una</b>'],
  infermiere: ['L\'Infermiere', '🧑‍⚕️', 7, 'Ogni volta che <b>sfida</b> uno dà una vita a chi vuole'],
  giocatore: ['Il Giocatore', '🃏', 8, 'Una volta per turno ritira <b>un dado nero</b> in più']
};
// quattro nostri
const NOSTRI = {
  nonna: ['La Guari\u00ADtrice', '💚', 8, 'Quando dà la medicina a un altro, <b>una vita anche a lei</b>'],
  piccoletto: ['Il Piccoletto', '🐭', 8, 'Le <b>saette 2</b> gli passano sopra la testa'],
  ipnotista: ['L\'Ipnotista', '🌀', 8, 'Con la pioggia le sue meduse non le butta: <b>le dà a uno</b>'],
  sonnambula: ['La Sonnambula', '😴', 8, 'Se si ferma <b>al primo tiro</b> riprende una vita']
};
// i ruoli con la sorpresa: [ruolo, nome, faccia, quando e cosa]. Si usano una volta sola, rivelandosi
const SPECIALI = {
  re: ['f', 'Il Grande Comandante', '👑', 'Cominci con <b>tre vite in più</b>, invece di due'],
  sosia: ['a', 'Il Sosia', '🪞', 'Prima di tirare i tuoi dadi: <b>diventi tu il Comandante</b>, e lui diventa Guardia'],
  mago: ['a', 'Il Mago', '🎩', 'Dopo un tiro di chiunque: <b>giri un dado</b> come vuoi'],
  buttafuori: ['a', 'Il Guardiano', '✋', 'Quando un altro si rivela: la sua sorpresa <b>non vale</b>'],
  baro: ['i', 'L\'Imbroglione', '🎲', 'Dopo l\'ultimo tiro di un altro: <b>deve ritirare tutto</b>, e tenersi quello che viene'],
  traslocatore: ['i', 'Il Traslocatore', '📦', 'Prima di tirare i tuoi dadi: <b>scambi le meduse</b> di due persone'],
  ingordo: ['i', 'L\'Ingordo', '🤤', 'Quando un altro riprende delle vite: <b>non le riprende</b>'],
  scatenato: ['g', 'Lo Scatenato', '🔥', 'Nel tuo turno: dopo ne giochi <b>subito un altro</b>'],
  angelo: ['g', 'L\'Angelo custode', '😇', 'Quando uno sta per uscire: <b>resta con due vite</b> e senza meduse']
};
// diciotto carte Rivincita: i simboli si aggiungono ai dadi del turno dopo
const RABBIA = ['1', '1', '1', '2', '2', '2', 't', 't', 'p', 'p', '12', '1tb', '2tb', '1pb', '2pb', '11v', '22v', 'ppv'].map(x => x.split(''));
const LIVIDI = [...'ttt', ...'11111', ...'22222', ...'bb'];   // t, 1, 2: ne annulla uno; b: conta come una bomba
const RINTOCCHI = [0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2];   // le mani di zombi sulle undici carte
const ESPANSIONI = {
  truccati: ['Dadi truccati', 'Il Fanfarone, il Fifone, la Medusa regina e otto personaggi'],
  sfide: ['Sfide e rivincite', 'Due dadi neri per sfidarsi, lividi, carte Rivincita e otto personaggi'],
  speciali: ['Ruoli con la sorpresa', 'Ogni ruolo ha un colpo segreto, da usare una volta sola'],
  fantasma: ['Il fantasma', 'Da cinque in su: il primo che esce resta e dà fastidio'],
  nostri: ['Quattro in più', 'Quattro personaggi inventati da noi'],
  zombi: ['Gli zombi', 'Chi è fuori può tornare, tutti insieme: da lì sono vivi contro zombi'],
  eredita: ['Una partita dopo l\'altra', 'Chi elimina il Comandante, alla prossima è lui il Comandante']
};
T.data.poldadi = { FACCE, DADI, BASE, TRUCCATI, SFIDE, NOSTRI, SPECIALI, RABBIA, LIVIDI, RINTOCCHI, ESPANSIONI };
}
