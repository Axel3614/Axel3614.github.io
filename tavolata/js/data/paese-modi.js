{
// I quattro modi di «Mezzo paese è mio» (0.59.0): la ruota, la galera, tutto in vendita, gli imbrogli. Regole e numeri dai fogli ufficiali
// (docs/espansioni.md, punto 4); i testi sono nostri, e dove il foglio non elenca le carte lo sono anche gli effetti.
const riga = s => s.trim().split('\n').map(x => x.trim().split('|').map(y => y.trim()));

// chiave: disegno | nome | cosa fa | le regole in più che non ci stanno insieme | in due parole, per le partite pronte
const MODI = {
  jackpot: ['paese:ungiro', 'La ruota della fortuna', 'Tutti i soldi vanno nel malloppo. Si gira la ruota e c\'è l\'Ape d\'oro, che non paga niente', ['casa', 'borsa'], 'il malloppo e l\'Ape d\'oro'],
  galera: ['paese:dentro', 'Tutti dentro', 'In gattabuia si prendono le furbate: carte per fregare gli altri. E c\'è la supergattabuia', ['borsa'], 'chi va dentro ci guadagna'],
  tutto: ['paese:compra', 'Tutto in vendita', 'Si comprano anche il Via, la gattabuia e le tasse. In vetrina, venti carte: alcune fanno vincere subito', ['casa', 'borsa'], 'si compra anche il Via'],
  imbrogli: ['paese:zitto', 'Paese di imbroglioni', 'Imbrogli di nascosto. Se nessuno se ne accorge vinci un premio, se ti beccano paghi', ['casa', 'turbo', 'borsa', 'grande'], 'chi non si fa beccare vince']
};

// ---- gli atti delle caselle che di solito non si comprano: aff per 1, 2, 3, 4 angoli; le tasse per una o due
const SPECIALI = {
  Kvia: { t: 'posto', g: 'k', n: 'Il Via', i: '🏁', p: 125, aff: [200, 400, 600, 1000] },
  Kdentro: { t: 'posto', g: 'k', n: 'La gattabuia', i: '🚔', p: 125, aff: [40, 78, 120, 300] },
  Kparco: { t: 'posto', g: 'k', n: 'Il parco', i: '🌳', p: 125, aff: [90, 156, 240, 600] },
  Kvai: { t: 'posto', g: 'k', n: 'Il maresciallo', i: '👮', p: 125, aff: [120, 225, 380, 850] },
  Ktasse: { t: 'posto', g: 'x', n: 'Le tasse', i: '🧾', p: 200, aff: [25, 50] },
  Kmulta: { t: 'posto', g: 'x', n: 'La multa', i: '🚫', p: 200, aff: [100, 200] },
  Kposta: { t: 'posto', g: 'c', n: 'La posta', i: '✉️', p: 50 },
  Ksorpresa: { t: 'posto', g: 'c', n: 'La sorpresa', i: '🎁', p: 50 }
};

// ---- la ruota: gli otto spicchi, in ordine
const RUOTA = [['casa', '🏠', 'Una casa gratis!'], ['-150', '', 'Paghi 150 €'], ['compra', '🛍️', 'Compri una bottega libera, quella che vuoi!'], ['-50', '', 'Paghi 50 €'],
  ['malloppo', '💰', 'Il malloppo è tuo!'], ['-100', '', 'Paghi 100 €'], ['ape', '🛺', 'Sali sull\'Ape d\'oro!'], ['-200', '', 'Paghi 200 €']];
// id | quante | disegno | nome | cosa fa | quando (tira: solo prima dei dadi; passi: muove la pedina)
const BONUS = Object.fromEntries(riga(`
  rifai|2|🔁|Ripensaci|Gira la ruota <b>due volte</b>: vale la migliore.|
  casa|2|🏠|Casa in regalo|Metti <b>una casa gratis</b> su una tua bottega, anche se non hai tutto il colore.|
  bottega|2|🎁|Bottega in regalo|Prendi <b>gratis</b> una bottega libera, quella che vuoi.|
  verde|2|🍀|Solo verde|Gira la ruota: <b>esce per forza un verde</b>.|
  semaforo|2|🚦|Semaforo verde|Dopo questo tiro <b>tiri ancora</b>.|tira
  freno|2|🛑|Il freno|Niente dadi: vai avanti <b>da 1 a 6 caselle</b>, scegli tu.|tira
  malloppo|2|💰|Tutto mio|Prendi <b>tutto il malloppo</b>.|
  retro|2|⏪|Retromarcia|Tiri i dadi e vai <b>all'indietro</b>.|tira
  ruota|2|🎡|Un giro|Gira la <b>ruota</b>.|
  scorciatoia|5|🧭|La scorciatoia|Vai subito <b>su una bottega</b>, quella che vuoi.|passi
  due|2|🎢|Due giri|Gira la ruota <b>due volte</b>.|
  baratto|2|🔄|Facciamo a cambio|Scambi <b>una tua bottega</b> con una di un altro. Quelle dei colori completi non si toccano.|
  ape|3|🛺|L'Ape d'oro|Sali <b>sull'Ape d'oro</b>: le botteghe libere sono gratis e l'affitto non lo paghi.|
  vroom|2|💨|A tutto gas|Vai alla <b>prossima bottega libera</b>: è tua, gratis.|passi
`).map(([id, q, i, n, d, w]) => [id, { q: +q, i, n, d, w }]));

// ---- la galera. Il dado della fuga (la sorpresa) e quello del colpo (la posta): 0 è il maresciallo
const FUGA = [1, 1, 2, 0, 0, 0], COLPO = [100, 200, 50, 50, 0, 0];
const FURBATE = Object.fromEntries(riga(`
  cambio|4|🔄|Lo scambio furbo|Scambi <b>una tua bottega</b> con una di un altro. Quelle dei colori completi non si toccano.
  sottobanco|4|🤝|Sottobanco|Compri una bottega libera, quella che vuoi, a <b>50 €</b>.
  frode|4|🖋️|La firma falsa|Compri la bottega di un altro a <b>metà prezzo</b>. Quelle dei colori completi no.
  spinta|4|🚨|È stato lui!|Mandi qualcuno in <b>supergattabuia</b>.
  mancia|4|💶|La mancia|Qualcuno ti dà <b>100 €</b>.
  fuga|4|🗝️|Il tunnel|Sei in gattabuia? <b>Esci subito</b>, senza pagare.
  mani|4|🧤|Mani svelte|Rubi <b>una furbata a caso</b> a qualcuno.
  cantiere|4|🏠|Di notte|Metti <b>una casa gratis</b> su una tua bottega.
`).map(([id, q, i, n, d]) => [id, { q: +q, i, n, d }]));
const SUPER = Object.fromEntries(riga(`
  doppio|2|🔀|Doppio scambio|Scambi <b>due tue botteghe</b> con due di un altro. Quelle dei colori completi non si toccano.
  colore|2|🌈|Tutto il colore|Compri <b>un colore intero</b> da un altro per <b>500 €</b>.
  ricatto|2|📸|Il ricatto|Ognuno ti dà <b>50 €</b>, o uno solo te ne dà <b>150</b>.
  retata|2|🚓|La retata|<b>Tutti gli altri</b> finiscono in gattabuia.
  colpaccio|2|💎|Il colpaccio|Prendi <b>400 €</b> dalla banca.
  sfratto|2|📦|Lo sfratto|La bottega di un altro diventa <b>tua</b>, gratis. Quelle dei colori completi no.
`).map(([id, q, i, n, d]) => [id, { q: +q, i, n, d, s: 1 }]));

// ---- la vetrina: tipo V vinci subito, S sempre (finché ce l'hai), U una volta. id | tipo | prezzo | disegno | nome | cosa fa
const VETRINA = Object.fromEntries(riga(`
  corsa|V|200|🏁|Dritto al Via|Ti fermi <b>sul Via</b>? Hai vinto.
  castello|V|325|🏰|Il re del castello|<b>Il castello</b> è tuo e ha un palazzo? Hai vinto.
  mezzi|V|225|🚂|Tutti in viaggio|Hai <b>tutti e quattro i mezzi</b>? Hai vinto.
  otto|V|400|🎱|Otto in tasca|Hai <b>otto atti</b>? Hai vinto.
  raccolta|V|250|🧺|Un po' di tutto|Hai <b>un mezzo, una bolletta, un angolo e una casella delle tasse</b>? Hai vinto.
  atti|S|375|📜|Tutti gli atti|Chi compra dalla banca <b>paga te</b>. Per te è <b>gratis</b>.
  case|S|350|🏘️|Tutti i mattoni|Chi costruisce <b>paga te</b>. Per te è <b>gratis</b>, ma le case non le rivendi.
  banca|S|500|🏦|La banca è tua|Quello che devi pagare lo mette <b>la banca</b>. Tu incassi e basta.
  sette|S|150|7️⃣|Il numero sette|Coi dadi fai <b>7</b>? Vai <b>dove vuoi</b>.
  casco|S|200|👷|Il casco d'oro|Costruisci a <b>metà prezzo</b>.
  cassaforte|S|175|🔐|La cassaforte|Dal Via prendi <b>400 €</b> e non 200.
  dado|S|150|🎲|Il dado truccato|Il dado degli affari ti fa <b>sempre comprare</b>.
  ombrello|S|75|☂️|L'ombrello|Le tasse e la multa <b>non le paghi</b>.
  casa|U|25|🏠|Casa in regalo|Metti <b>una casa gratis</b> su una tua bottega, anche se non hai tutto il colore.
  razzo|U|150|🚀|Il razzo|Niente dadi: vai <b>dove vuoi</b>.
  arraffa|U|200|🦝|Arraffa|Prendi <b>gratis</b> una bottega libera, quella che vuoi.
  completo|U|300|🌈|Colore completo|Ti manca <b>una sola</b> bottega per un colore? La prendi, anche a un altro.
  asta|U|50|🔨|Asta subito|Metti <b>all'asta</b> quello che vuoi, tra le cose libere.
  cinquanta|U|75|💶|Cinquanta a testa|Ognuno ti dà <b>50 €</b>.
  denuncia|U|100|🚨|La denuncia|Mandi qualcuno <b>in gattabuia</b>.
`).map(([id, t, p, i, n, d]) => [id, { t, p: +p, i, n, d }]));
const TIPI = { V: ['Vinci subito', 'prato'], S: ['Vale sempre', 'lemon'], U: ['Una volta', 'coral'] };

// ---- gli imbrogli: 32 caselle, due botteghe per colore, quattro fermate che non si comprano, niente bollette e niente tasse
const GIROIMB = 'via m1 posta m2 t1 a1 sorpresa a3 dentro r2 posta r3 t2 o1 sorpresa o3 parco s1 posta s3 t3 g1 sorpresa g3 vai v1 posta v3 t4 b1 sorpresa b2'.split(' ');
// tre prezzi «sbagliati»; la gelateria ha già il palazzo
const PREZZIIMB = { r2: 20, g1: 130, v3: 0 };
// id | disegno | nome | cosa fai | se nessuno se ne accorge | se ti beccano
const IMBROGLI = Object.fromEntries(riga(`
  via|🏁|La mancia del Via|Sei passato dal Via? Prendi <b>100 € in più</b>.|Te li tieni.|Rendi tutti i soldi del Via e dai 50 € a ognuno.
  manette|🗝️|Via le manette|Sei in gattabuia? <b>Esci</b> zitto zitto.|Vai alla prossima bottega libera: è tua, gratis.|Torni dentro e dai 100 € a chi ti ha beccato.
  atto|📜|Mano lesta|Ti prendi <b>una bottega</b>, libera o di un altro.|È tua, e ci metti un palazzo gratis.|La rendi, dai 100 € a chi ti ha beccato e vai in gattabuia.
  meno|🪙|Il resto sbagliato|Hai pagato l'affitto? <b>Riprenditi metà</b> dei soldi.|La banca ti dà altri 100 €.|Paghi quello che manca e vai in gattabuia.
  dipiu|📈|Il conto gonfiato|Ti hanno pagato l'affitto? Prendi <b>metà in più</b>.|Su quella bottega metti un palazzo gratis.|Rendi i soldi in più e vai in gattabuia. Da lì non incassi.
  scambio|🔀|Scambio al volo|Scambi <b>una tua bottega</b> con un'altra, libera o di un altro.|Resta tua, e ci metti un palazzo gratis.|Le perdi tutte e due: vanno a chi ti ha beccato.
  pedina|♟️|Pedina sbagliata|Coi tuoi dadi muovi <b>la pedina di un altro</b>.|Restate lì, e l'altro ti dà 100 €.|L'altro torna indietro, e la tua pedina la mette dove vuole.
  palazzo|🏨|Palazzo abusivo|Metti <b>un palazzo</b> su una tua bottega, senza pagare.|Resta lì.|Lo togli e paghi 100 €.
  carta|🃏|La carta girata|Peschi una sorpresa? <b>Fai un'altra cosa</b>.|Va bene così.|Dai 200 € a chi ti ha beccato.
  banca|🏦|Mano nella cassa|Prendi <b>dei soldi</b> dalla banca.|Ognuno ti dà anche 100 €.|Li rendi, dai 100 € a ognuno e vai in gattabuia.
  gratis|🙈|Chi, io?|Hai pagato l'affitto? <b>Riprenditi tutto</b>.|La bottega diventa tua.|Paghi il doppio e vai in gattabuia.
  altrui|🎩|L'esattore finto|Uno ha pagato l'affitto a un altro? <b>Lo prendi tu</b>.|Anche la bottega diventa tua.|Rendi l'affitto, dai al padrone il prezzo della bottega e vai in gattabuia.
  dadi|🎲|Dadi truccati|Ti muovi di <b>quanti passi vuoi</b>.|Resti lì, e la banca ti dà 200 €.|Torni dove dovevi andare e dai 200 € a chi ti ha beccato.
  borsa|👛|Il borseggio|Prendi dei soldi <b>a qualcuno</b>.|Puoi comprare subito la bottega libera che costa meno.|Li rendi, con la tua bottega che vale meno.
  demolisci|🧨|Demolizione|Fai sparire <b>il palazzo</b> di un altro.|Lo rimetti su una tua bottega.|Lo rimetti a posto, dai 100 € a chi ti ha beccato e vai in gattabuia.
`).map(([id, i, n, d, si, no]) => [id, { i, n, d, si, no }]));
// le carte del paese degli imbroglioni. In più: alibi (si tiene: se ti beccano non paghi), palazzo (gratis), tavolo (cambiano i cinque imbrogli)
const SORPRESEIMB = riga(`
  + 200|Hai venduto ai turisti <b>i biglietti per vedere il mare</b>. Prendi 200 €.
  + 100|Dici a tutti che è il tuo compleanno. <b>Non lo è</b>. Prendi 100 €.
  + 50|Alla sagra hai fatto la fila <b>due volte</b>. Prendi 50 €.
  datutti 25|Fai pagare <b>il biglietto del parco</b>, che è gratis. Ognuno ti dà 25 €.
  dagli 50|Hai scommesso sulla partita e hai perso. Dai <b>50 € a ognuno</b>.
  - 100|Il barista ha ricontato il resto. Rendi <b>100 €</b>.
  - 50|Hai barato a briscola coi carabinieri. Paghi <b>50 €</b>.
  dentro|Ti hanno visto copiare il compito dal cane. <b>In gattabuia!</b>
  esci|<b>Il maresciallo ti deve un favore.</b> Tieni questa carta: esci gratis di gattabuia.
  alibi|<b>«Era con me!»</b> dice il barista. Tieni questa carta: la prima volta che ti beccano non paghi.
  palazzo|Il geometra ti deve un favore. Metti <b>un palazzo gratis</b> su una tua bottega.
  tavolo|Tutti hanno imparato i trucchi. <b>Cambiano i cinque imbrogli</b> sul tavolo.
  vai b2|Ti imbuchi a una festa <b>al castello</b>.
  vai via|Hai detto «torno subito». Vai <b>al Via</b> e prendi 200 €.
  vai o3|Hai detto «ci penso io alla macchina». Corri <b>dal meccanico</b>.
  indietro 3|Hai visto uno a cui devi dei soldi. Torna <b>indietro di 3 caselle</b>.
`);
const LETTEREIMB = riga(`
  + 200|La banca ha sbagliato i conti e <b>tu zitto</b>. Prendi 200 €.
  + 100|Hai vinto la gara di pesca con un pesce <b>comprato</b>. Prendi 100 €.
  + 50|Hai trovato un portafoglio. Il padrone ti dà <b>50 €</b> di mancia.
  + 25|Hai rivenduto un regalo di compleanno. Prendi <b>25 €</b>.
  datutti 50|Raccogli i soldi per un regalo <b>che non fai</b>. Ognuno ti dà 50 €.
  dagli 25|Ti hanno scoperto con le carte nella manica. Dai <b>25 € a ognuno</b>.
  - 150|Multa: la macchina sul marciapiede era <b>tua</b>. Paghi 150 €.
  - 50|Il dentista si ricorda di te. Paghi <b>50 €</b>.
  dentro|Hai suonato i campanelli di tutta la via. <b>In gattabuia!</b>
  esci|<b>Il maresciallo ha perso la scommessa.</b> Tieni questa carta: esci gratis di gattabuia.
  alibi|<b>«Io dormivo!»</b> e ti credono. Tieni questa carta: la prima volta che ti beccano non paghi.
  palazzo|Il permesso l'hai scritto tu. Metti <b>un palazzo gratis</b> su una tua bottega.
  tavolo|Il maresciallo ha letto le regole. <b>Cambiano i cinque imbrogli</b> sul tavolo.
  vai via|Ti rincorrono in tre. Scappa <b>al Via</b> e prendi 200 €.
  vai m1|Una bibita al volo <b>al chiosco</b>.
  vai v1|Stasera si gioca <b>al bowling</b>.
`);
Object.assign(T.data.paese, { MODI, SPECIALI, RUOTA, BONUS, FUGA, COLPO, FURBATE, SUPER, VETRINA, TIPI, GIROIMB, PREZZIIMB, IMBROGLI, SORPRESEIMB, LETTEREIMB });
}
