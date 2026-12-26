// Ultima!: le carte, i mazzi e le aggiunte (docs/espansioni.md). Una carta si scrive col colore (j = jolly) e cosa fa: r5, vS, j4.
// Un terzo segno è un bollino (r5* gira la ruota); dopo la / c'è l'altra faccia (r5/wE); dopo il # quello che ci avete scritto
// voi (Coi nomi): i posti delle persone (rV#2, rY#03) o quante tacche (rM#3).
{
const X = '#2a0f14', svg = d => `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="${X}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
// i segni del circo, quattro di giorno e quattro di notte: i colori si distinguono anche senza vederli
const COLORI = {
  r: ['rosso', 'red', svg('<path d="M20 29c-2 3 2 5 0 9" fill="none"/><path d="M20 3c8 0 13 6 13 13S26 29 20 29 7 23 7 16 12 3 20 3z" fill="#ff8a78"/>')],
  l: ['giallo', 'lemon', svg('<path d="M20 4l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ffe680"/>')],
  v: ['verde', 'prato', svg('<path d="M16 37c0-9-6-11-5-19 1-9 5-15 9-15s8 6 9 15c1 8-5 10-5 19z" fill="#8fe06a"/><path d="M12 14h16M11 21h18" fill="none"/>')],
  b: ['blu', 'blu', svg('<path d="M8 21h24v15H8z" fill="#7fa4ff"/><path d="M20 4c3 7 9 11 17 13l-2 6H5l-2-6C11 15 17 11 20 4z" fill="#b5caff"/><path d="M16 36v-6c0-4 8-4 8 0v6z" fill="#2a0f14"/>')],
  p: ['rosa', 'pink', svg('<path d="M20 20L6 10c-3 6-3 14 0 20zM20 20l14-10c3 6 3 14 0 20z" fill="#ffc2e0"/><circle cx="20" cy="20" r="5" fill="#ffc2e0"/>')],
  t: ['turchese', 'acqua', svg('<path d="M27 5a16 16 0 1 0 8 23A14 14 0 0 1 27 5z" fill="#7ff0e8"/>')],
  a: ['arancione', 'orange', svg('<path d="M20 37C7 37 5 25 11 17c2 4 3 5 6 5-2-9 1-15 8-19-1 8 9 12 9 22 0 8-6 12-14 12z" fill="#ffc46b"/>')],
  w: ['viola', 'viola', svg('<path d="M10 30V6h20v24z" fill="#cf9bff"/><path d="M10 21h20" fill="none"/><path d="M3 29h34v6H3z" fill="#cf9bff"/>')]
};
// segno sulla carta, nome, cosa fa, cosa si sceglie giocandola (oltre al colore dei jolly)
const CARTE = {
  S: ['stop', 'Stop', 'Il prossimo salta il turno.'],
  G: ['inverti', 'Inverti', 'Si gioca nell\'altro verso.'],
  '+': ['+2', 'Pesca 2', 'Il prossimo pesca due carte e salta il turno.'],
  jC: ['', 'Jolly', 'Va sempre. Scegli tu il colore.'],
  j4: ['+4', 'Pesca 4', 'Va sempre: scegli il colore, e il prossimo ne pesca quattro. Se hai il colore di prima è un bluff!'],
  jM: ['mischia', 'Mischia le mani', 'Va sempre. Le carte di tutti si mescolano e si ridanno.'],
  jU: ['regola', 'Regola vostra', 'Va sempre. Esce una regola a sorpresa: qualcuno pesca due carte.'],
  // carte pazze (nostre)
  X: ['scopa', 'Butta il colore', 'Butti insieme tutte le tue carte di questo colore.'],
  A: ['salto', 'Saltano tutti', 'Saltano tutti: giochi di nuovo tu.'],
  T: ['pioggia', 'Una a tutti', 'Tutti gli altri pescano una carta.'],
  jD: ['dado', 'Dado', 'Va sempre. Il prossimo pesca quello che dice il dado.'],
  jW: ['scambia', 'Scambia', 'Va sempre. Scambi tutte le tue carte con chi vuoi.', 'chi'],
  jR: ['rimanda', 'Rimanda', 'Va sempre. Se devi pescare, pesca chi te l\'ha tirata. Se no si gira al contrario.'],
  jQ: ['regalo', 'Regala 2', 'Va sempre. Dai due carte a caso a chi vuoi.', 'chi'],
  // Senza pietà
  F: ['+4', 'Pesca 4', 'Il prossimo pesca quattro carte e salta il turno.'],
  jV: ['+4', 'Inverti e pesca 4', 'Va sempre. Si gira al contrario, e chi viene adesso ne pesca quattro.'],
  j6: ['+6', 'Pesca 6', 'Va sempre. Il prossimo ne pesca sei.'],
  jT: ['+10', 'Pesca 10', 'Va sempre. Il prossimo ne pesca dieci.'],
  jL: ['ruota', 'Roulette', 'Va sempre. Il prossimo sceglie un colore e pesca finché non esce.'],
  D: ['10', 'Dieci', 'Giochi ancora tu.'],
  jx: ['scopa', 'Butta un colore', 'Va sempre. Scegli un colore: butti tutte le tue carte di quel colore.', 'butta'],
  j8: ['+8', 'Inverti e pesca 8', 'Va sempre. Si gira al contrario, e chi viene adesso ne pesca otto.'],
  ja: ['attacco', 'Attacco finale', 'Va sempre. Il prossimo pesca una carta per ogni carta speciale che ti resta. Con sette o più ne pesca 25, e gli altri cinque.'],
  js: ['valanga', 'Tutti a 24', 'Va sempre. Tutti pescano fino ad avere 24 carte: a 25 si è fuori.'],
  // Due facce
  u: ['+1', 'Pesca 1', 'Il prossimo pesca una carta e salta il turno.'],
  E: ['+5', 'Pesca 5', 'Il prossimo pesca cinque carte e salta il turno.'],
  Z: ['giornonotte', 'Gira tutto', 'Si girano tutte le carte: dal giorno alla notte, o al contrario.'],
  j2: ['+2', 'Jolly pesca 2', 'Va sempre: scegli il colore, e il prossimo ne pesca due.'],
  jB: ['notte', 'Fino al colore', 'Va sempre: scegli il colore, e il prossimo pesca finché non esce. Se hai il colore di prima è un bluff!'],
  // Tutto jolly
  jS: ['stop', 'Stop', 'Il prossimo salta il turno.'],
  jG: ['inverti', 'Inverti', 'Si gioca nell\'altro verso.'],
  jJ: ['stopdoppio', 'Doppio Stop', 'Saltano i prossimi due.'],
  jt: ['bersaglio', 'Due a chi vuoi', 'Va sempre. Chi vuoi tu pesca due carte.', 'chi'],
  // Sparacarte
  H: ['cannone', 'Due spari', 'Il prossimo si becca due spari dello sparacarte e salta il turno.'],
  f: ['cannonefuoco', 'Finché spara', 'Il prossimo preme lo sparacarte finché esce qualcosa, e salta il turno.'],
  h: ['scambia', 'Scambia', 'Scambi tutte le tue carte con chi vuoi.', 'chi'],
  jK: ['cannonemira', 'Spara a chi vuoi', 'Va sempre. Due spari dello sparacarte a chi vuoi.', 'chi'],
  jH: ['botti', 'Spara a tutti', 'Va sempre. Uno sparo a tutti gli altri.'],
  // Due colori
  jY: ['fulmine', 'Gira i fulmini', 'Va sempre. Chi aveva il fulmine lo perde, chi non l\'aveva lo riprende.'],
  // Festa
  I: ['indica', 'Tutti indicano', 'Tutti indicano qualcuno, insieme. Peschi una carta per ogni dito puntato, al massimo cinque.'],
  jm: ['mucchio', 'Mucchio', 'Va sempre. A turno si mette una carta del colore che esce: chi non ce l\'ha prende tutto il mucchio.'],
  jl: ['legati', 'Legati', 'Va sempre. Leghi due persone: quando pesca una, pesca anche l\'altra. Finché non esce «Tutti indicano».', 'due'],
  // Sfide
  d: ['sfida', 'Sfida', 'Il prossimo fa la sfida, o pesca due carte. E salta il turno.'],
  jd: ['sfida', 'Jolly sfida', 'Va sempre. Il prossimo fa la sfida, o pesca due carte.'],
  // Tre mucchi
  c: ['due', 'Butta 2', 'Puoi buttare insieme un\'altra carta di questo colore.', 'altra'],
  jO: ['svuota', 'Svuota', 'Va sempre. Il mucchio torna verde: non scoppia più.'],
  jX: ['scoppio', 'Scoppio agli altri', 'Va sempre. Se il mucchio scoppia, le carte le pescano gli altri.'],
  // Quattro torri
  O: ['torri', 'Prendi 2 torri', 'Prendi due torri a chi le ha.'],
  jZ: ['torre', 'Prendi una torre', 'Va sempre. Prendi una torre a chi ce l\'ha.'],
  // Nemici
  jn: ['nemico', 'Nemico giurato', 'Va sempre. Scegli un nemico: quando pesca per colpa tua, ne pesca due in più.', 'chi'],
  jp: ['dispetto', 'Dispetto', 'Va sempre. Chi vuoi tu ne pesca tre. Se devi pescare, li pesca chi te l\'ha tirata.', 'chi'],
  je: ['viajolly', 'Via i jolly', 'Va sempre. Tutti gli altri buttano i loro jolly.'],
  ji: ['zizzania', 'Semina zizzania', 'Va sempre. Dai da pescare a chi vuoi: da una a quattro carte a testa.', 'dividi'],
  // Rimbalzi
  R: ['invertidue', 'Inverti e pesca 2', 'Va anche sugli Inverti e sui Pesca 2. Si gira, e chi viene adesso ne pesca due.'],
  K: ['invertistop', 'Inverti e Stop', 'Va anche sugli Inverti e sugli Stop. Si gira, e chi viene adesso salta.'],
  jP: ['forza', 'Giochi ancora', 'Va sempre. Scegli il colore e giochi di nuovo tu.'],
  // Pila
  P: ['+1', 'Pila 1', 'Va su ogni carta che fa pescare: una in più, e passa al prossimo.'],
  Q: ['+2', 'Pila 2', 'Va su ogni carta che fa pescare: due in più, e passa al prossimo.'],
  j3: ['+3', 'Pila 3', 'Va sempre, anche quando devi pescare: tre in più, e passa al prossimo.'],
  jN: ['+?', 'Pila a sorpresa', 'Va sempre, anche quando devi pescare. Il numero lo decide il mazzo.'],
  // Scambi
  s: ['scambiauna', 'Scambia una', 'Prendi una carta a caso a chi vuoi, e gliene dai una tu.', 'chi'],
  n: ['manonuova', 'Mano nuova', 'Rimetti via tutte le tue carte e ne peschi altrettante.'],
  jF: ['trapezio', 'Scambio forzato', 'Va sempre. Due persone si scambiano tutte le carte. Puoi sceglierti anche tu.', 'due'],
  jo: ['giostra', 'Girano le mani', 'Va sempre. Ognuno passa tutte le sue carte al prossimo.'],
  // Di corsa
  jv: ['veloci', 'Più veloci', 'Va sempre. Da adesso si giocano due carte in più per turno.'],
  // Regole di casa
  jI: ['cambiaregola', 'Cambia regola', 'Va sempre. Cambi una delle regole che avete inventato.'],
  // Jolly speciali: le idee dei mazzi a tema
  j0: ['vernice', 'Tutti fino al colore', 'Va sempre. Tutti gli altri pescano finché non esce il colore che scegli.'],
  j1: ['pesca', 'Uno fino al colore', 'Va sempre. Chi vuoi tu pesca finché non esce il colore che scegli.', 'chi'],
  jj: ['temporale', 'Due a tutti', 'Va sempre. Tutti gli altri pescano due carte.'],
  j5: ['scala', 'A salire', 'Va sempre. Il prossimo ne pesca una, quello dopo due, poi tre, poi sempre quattro.'],
  j7: ['torte', 'Tre da dividere', 'Va sempre. Hai tre carte da far pescare: a uno, o divise.', 'dividi'],
  j9: ['sipario', 'Mostra il colore', 'Va sempre. Chi non ha il colore che scegli pesca due carte.'],
  jb: ['numero', 'Via un numero', 'Va sempre. Di\' un numero: gli altri ne buttano uno, chi non ce l\'ha pesca tre carte.', 'numero'],
  jc: ['pulce', 'Troppo poche', 'Va sempre. Chi ha meno carte ne pesca quattro.'],
  jf: ['fiori', 'Regala il colore', 'Va sempre. Dai le tue carte di un colore agli altri, una a testa.', 'butta'],
  jh: ['vicino', 'Una al vicino', 'Va sempre. Ognuno passa una carta al prossimo.'],
  jk: ['cappelli', 'Mischia in due', 'Va sempre. Mescoli le tue carte con quelle di uno e le dividete.', 'chi'],
  jq: ['lente', 'Scegli e scambia', 'Va sempre. Guardi le carte di uno, ne prendi una e gliene dai una tua.', 'chi'],
  jr: ['occhi', 'Sbircia', 'Va sempre. Guardi le carte di chi vuoi.', 'chi'],
  jz: ['scudo', 'Scudo', 'Va sempre. Se devi pescare, non peschi niente.'],
  ju: ['duello', 'Duello', 'Va sempre. Tu e un altro mettete giù una carta: il numero più basso se le prende tutte e due.', 'chi'],
  jw: ['lucchetto', 'Solo questo colore', 'Va sempre. Finché non tocca di nuovo a te vale solo il colore che scegli.'],
  jy: ['tamburo', 'Mano sul tavolo', 'Va sempre. Tutti battono la mano sul tavolo: l\'ultimo ne pesca quattro.'],
  jE: ['11', 'Fino a undici', 'Va sempre. Chi vuoi tu pesca finché i numeri fanno undici.', 'chi'],
  // Pietà a raffica
  'j!': ['tasto', 'Tasto rosso', 'Va sempre. Il prossimo tiene premuto il tasto rosso quanto vuole. Se si carica del tutto, spara una valanga di carte.'],
  'j?': ['duellotasto', 'Duello rosso', 'Va sempre. Scegli uno: premete il tasto rosso a turno, finché spara. Chi si salva sceglie il colore.', 'chi'],
  // A coppie
  jA: ['noi', 'Tocca a noi', 'Va sempre. Scegli il colore, e tocca subito a chi gioca con te. Se non può giocare, peschi due carte tu.'],
  jg: ['+2', 'Due e due', 'Va sempre. Il prossimo pesca due carte e salta il turno, e ne pesca due anche chi gioca con lui.'],
  // Bugie
  'j%': ['sinceri', 'Tutti sinceri?', 'Va sempre. Scegli un colore: gli altri mettono giù una carta coperta e dicono che è di quel colore. Tu accusi, uno alla volta. Chi mente se la riprende e pesca una carta; al primo sincero ti fermi.'],
  // Coi nomi: il nome lo scrivete voi
  M: ['+', 'Più a tacche', 'Il prossimo pesca una carta per ogni tacca, e salta il turno.'],
  V: ['corri', 'Corri da', 'Tocca subito a chi ha il nome sulla carta.'],
  W: ['lettera', 'Regalo per', 'Chi la pesca la dà subito a chi ha il nome sulla carta.'],
  B: ['scudo', 'Scudo di', 'Se devi pescare, non peschi. Col tuo nome para tutto, se no solo le carte del suo colore.'],
  Y: ['+2', 'Due a', 'Pesca due carte chi ha il nome sulla carta. Se i nomi sono due, scegli tu.'],
  jà: ['tavolozza', 'Colore a', 'Va sempre. Il colore lo sceglie chi ha il nome sulla carta.'],
  jé: ['+4', 'Quattro a', 'Va sempre: scegli il colore, e ne pesca quattro chi ha il nome sulla carta. Se hai il colore di prima è un bluff!'],
  jì: ['matita', 'Una tacca in più', 'Aggiungi una tacca a un Più a tacche. Poi questa si butta.'],
  jò: ['matita', 'Un nome sul +2', 'Aggiungi un secondo nome a un «Due a». Poi questa si butta.'],
  jù: ['matita', 'Un nome sul +4', 'Aggiungi un secondo nome a un «Quattro a». Poi questa si butta.'],
  // Con gli artisti
  q: ['megafono', 'Richiama', 'Un artista che hai già chiamato torna nel tuo mazzetto.'],
  'j=': ['stella', 'Jolly artista', 'Va sempre: scegli il colore, e puoi chiamare un artista di quel colore.'],
  jè: ['megafono', 'Richiama 3', 'Va sempre. Fino a tre artisti che hai già chiamato tornano nel tuo mazzetto.']
};
// i bollini sulle carte coi numeri
const BOLLINI = {
  '*': ['ruota', 'Ruota', 'Il prossimo gira la ruota al posto di giocare.'],
  '~': ['fulmine', 'Fulmine', 'Col fulmine acceso questa carta può fare di più.'],
  '^': ['veloci', 'Più veloci', 'Da adesso si gioca una carta in più per turno.'],
  '»': ['scambiauna', 'Una a testa', 'Tu e chi gioca con te vi passate una carta a testa.'],
  '?': ['bugia', 'Coperta', 'La giochi coperta e dici cos\'è: puoi mentire. Chi non ci crede ti scopre.'],
  '=': ['stella', 'Stella', 'Puoi chiamare uno dei tuoi artisti in tavola, se è dello stesso colore.'],
  '°': ['cambiaregola', 'Inventa una regola', 'Inventi una regola per questo numero: da adesso vale per tutti.'],
  1: ['torrerossa', 'Torre rossa', 'Prendi la torre rossa: contro i Pesca 1.'],
  2: ['torreblu', 'Torre blu', 'Prendi la torre blu: contro i Pesca 2.'],
  3: ['torreverde', 'Torre verde', 'Prendi la torre verde: contro i Pesca 4.'],
  4: ['torregialla', 'Torre gialla', 'Prendi la torre gialla: contro gli Stop.']
};
// quante carte: colorate per ogni colore, e jolly in tutto
const giri = (s, k) => [...s].map(x => k + x), tutti = (s, f = giri) => [...'rlvb'].flatMap(k => f(s, k)), jolly = o => Object.entries(o).flatMap(([c, n]) => Array(n).fill('j' + c));
const NUMERI = '0112233445566778899', SU = '112233445566778899';
const LUCE = [...tutti(SU + 'uuSSGGZZ'), ...jolly({ C: 4, 2: 4 })], BUIO = [...[...'ptaw'].flatMap(k => giri(SU + 'EEAAGGZZ', k)), ...jolly({ C: 4, B: 4 })];
const bollo = (n, b) => tutti(n, (s, k) => [...s].map((x, i) => k + x + (typeof b === 'string' ? b : b(k, i))));
const CATTIVE = tutti('00112233445566778899+++FFSSSAAGGGXXX'), PIETA = [...CATTIVE, ...jolly({ V: 8, 6: 4, T: 4, L: 8 })];
// Coi nomi: le carte da scrivere, che entrano nel mazzo un po' per mano (nella scatola sono 56 e l'elenco non c'è: quante di ognuna è nostro)
const DASCRIVERE = [...tutti('VVWWBBY'), ...jolly({ à: 10, é: 2, ì: 10, ò: 4, ù: 2 })];
// nome, com'è in una riga, fino a quanti si gioca (la scatola vera), le carte, e in quanti di preciso se non va da due in su.
// Oltre si gioca con Festa
const MAZZI = {
  classico: ['Classico', 'Quello che conoscete tutti', 10, [...tutti(NUMERI + 'SSGG++'), ...jolly({ C: 4, 4: 4, M: 1, U: 3 })]],
  pieta: ['Senza pietà', 'Pesca 6, Pesca 10, si somma tutto. A 25 carte sei fuori', 10, PIETA],
  pieta2: ['Nessuna pietà', 'Ancora più cattivo: Pesca 8, attacco finale e una moneta a testa', 10, [...PIETA, ...tutti('DD'), ...jolly({ x: 8, 8: 4, a: 2, s: 2 })]],
  pieta3: ['Pietà a raffica', 'Senza pietà con lo sparacarte, e un tasto rosso che può sommergerti', 6, [...CATTIVE, ...jolly({ V: 8, 6: 4, '!': 8, '?': 4 })]],
  facce: ['Due facce', 'Le carte hanno due lati: quando si girano, di notte si pesca di più', 10, LUCE],
  jolly: ['Tutto jolly', 'Va sempre tutto: conta solo cosa fanno le carte', 10, jolly({ C: 54, 2: 10, S: 14, G: 14, J: 6, t: 4, 4: 6, W: 4 })],
  spara: ['Sparacarte', 'Invece di pescare si preme lo sparacarte: ne escono zero, o dodici', 10, [...tutti(SU + 'SSGGHHXXfh'), ...jolly({ C: 4, K: 4, H: 2 })]],
  fulmini: ['Due colori', 'Alcune carte hanno due colori: per usare il secondo si spende il fulmine', 8, [...tutti('12345678+SG'), ...bollo('12345678', (k, i) => 'rlvb'['rlvb'.indexOf(k) + 1 + i % 3 & 3]), ...bollo('+SG', '~'), ...Array(8).fill('jC~'), ...Array(2).fill('j4~'), ...jolly({ Y: 6 })]],
  festa: ['Festa', 'In tanti: si indica qualcuno, ci si lega, e la carta uguale si butta al volo', 16, [...tutti(SU + SU + '+++SSSGGGIII'), ...jolly({ C: 7, 4: 6, m: 8, l: 8 })]],
  sfide: ['Sfide', 'Al posto dei Pesca 2 e Pesca 4 c\'è una sfida da fare', 10, [...tutti(NUMERI + 'SSGGdd'), ...jolly({ C: 4, d: 4 })]],
  ruota: ['La ruota', 'Certi numeri fanno girare la ruota: può andare benissimo o malissimo', 10, [...tutti('01234567896789SSGG++'), ...bollo('12345', '*'), ...jolly({ C: 4, 4: 4 })]],
  mucchi: ['Tre mucchi', 'Tre mucchi invece di uno. Quello troppo pieno scoppia in mano a qualcuno', 6, [...tutti(NUMERI + 'SSGGcc'), ...jolly({ C: 4, O: 4, X: 4 })]],
  torri: ['Quattro torri', 'Le torri ti proteggono, e si rubano. Chi le ha tutte resta con una carta', 6, [...tutti('56789' + '12345' + 'uu++SSGO'), ...bollo('1234', (k, i) => i + 1), ...bollo('6789', (k, i) => i + 1), ...jolly({ Z: 4, 4: 4 })]],
  coppie: ['A coppie', 'Giocate in due contro due: si vince solo quando avete finito le carte tutti e due', 8, [...tutti('1234566778899+' + '+SSGG'), ...bollo('12345', '»'), ...jolly({ C: 4, A: 8, g: 4 })], [4, 6, 8]],
  bugie: ['Bugie', 'Metà delle carte si gioca coperta: dici cos\'è, e puoi mentire', 6, [...tutti('0123456789'), ...bollo('0123456789++SSGG', '?'), ...jolly({ '4?': 2, '%': 6 })]],
  parenti: ['Con gli artisti', 'Ognuno ha otto artisti pronti a dargli una mano: li chiami con le carte che hanno la stella', 7, [...tutti('0123345566789qqq'), ...bollo('124789', '='), ...jolly({ '=': 18, è: 6 })]],
  nomi: ['Coi nomi', 'A ogni mano scrivete i vostri nomi su carte nuove, e il mazzo diventa vostro', 6, [...tutti('123456789SGG'), ...bollo('M', '#1'), ...jolly({ C: 4 })], [3, 4, 5, 6]]
};
// le aggiunte: nome, in una riga, le carte (o niente, se è solo una regola)
const AGGIUNTE = {
  somma: ['I più si sommano', 'A un +2 si risponde con un +2 o un +4: paga chi non ne ha più'],
  sette: ['Sette e zero', 'Col 7 scambi le carte con chi vuoi, con lo 0 girano tutte'],
  volo: ['Al volo', 'Hai la carta identica? Giocala anche se non tocca a te. Solo coi telefoni di tutti'],
  finche: ['Pesca finché va', 'Se non puoi giocare peschi finché esce una carta buona'],
  pazze: ['Carte pazze', 'Butta il colore, Saltano tutti, Una a tutti, Dado, Scambia, Rimanda, Regala 2', [...tutti('XAT'), ...jolly({ D: 2, W: 2, R: 2, Q: 2 })]],
  nemici: ['Nemici', 'Un nemico giurato, i dispetti e la zizzania', jolly({ n: 4, p: 4, e: 4, i: 4 })],
  rimbalzi: ['Rimbalzi', 'Quello che ti tirano torna indietro', [...tutti('RK'), ...jolly({ P: 4, R: 4 })]],
  pila: ['Pila', 'Carte fatte per rispondere a chi ti fa pescare', [...tutti('PQ'), ...jolly({ 3: 4, N: 4 })]],
  scambi: ['Scambi', 'Le carte cambiano mano di continuo', [...tutti('sn'), ...jolly({ F: 4, o: 4 })]],
  sorprese: ['Regole a sorpresa', 'A ogni mano valgono due regole diverse, pescate a caso tra dodici'],
  scelti: ['Artisti a scelta', 'Solo col mazzo «Con gli artisti»: prima di giocare ve li scegliete, uno alla volta'],
  corsa: ['Di corsa', 'Si giocano due, tre, quattro carte per turno', [...['l1', 'l2', 'l3', 'r3', 'r4', 'r5', 'b5', 'b6', 'b7', 'v7', 'v8', 'v9'].map(c => c + '^'), ...jolly({ v: 4 })]],
  casa: ['Regole di casa', 'Inventate una regola per un numero: chi la sbaglia pesca', [...bollo('12345', '°'), ...jolly({ I: 4 })]],
  speciali: ['Jolly speciali', 'Venti jolly tutti diversi', jolly({ 0: 1, 1: 1, j: 1, 5: 1, 7: 1, 9: 1, b: 1, c: 1, x: 1, f: 1, h: 1, k: 1, q: 1, r: 1, z: 1, u: 1, w: 1, y: 1, E: 1, o: 1 })]
};
// la ruota: segno, cosa succede a chi la gira
const RUOTA = {
  quasi: ['quasi', 'Quasi Ultima!', 'Ti restano solo due carte'],
  numero: ['numero', 'Via un numero', 'Butti le carte del numero che hai di più'],
  colore: ['scopa', 'Via un colore', 'Butti le carte del colore che hai di più'],
  rosso: ['pallarossa', 'Pesca un rosso', 'Peschi finché esce un rosso'],
  blu: ['pallablu', 'Pesca un blu', 'Peschi finché esce un blu'],
  mostra: ['occhi', 'Carte in tavola', 'Tutti vedono le tue carte'],
  gira: ['giostra', 'Girano le mani', 'Ognuno passa le sue carte al prossimo'],
  guerra: ['duello', 'Guerra', 'Chi ha il numero più alto butta quella carta'],
  urlo: ['megafono', 'Il primo che urla', 'Il primo che urla «Ultima!» butta una carta']
};
// Con gli artisti: il segno di quello che sanno fare, e com'è detto (al prossimo; ! a chi vuoi; * a tutti gli altri)
const POTERI = {
  '+': ['+', 'Il prossimo pesca', 'Chi vuoi tu pesca', 'Tutti gli altri pescano'],
  S: ['stop', 'Il prossimo salta il turno', 'Chi vuoi tu salta il turno', 'Saltano tutti gli altri'],
  G: ['inverti', 'Si gira al contrario'],
  A: ['forza', 'Giochi ancora tu'],
  o: ['occhi', '', 'Guardi le carte di chi vuoi'],
  s: ['scambiauna', '', 'Prendi una carta a caso a chi vuoi, e gliene dai una'],
  M: ['scambia', '', 'Scambi tutte le carte con chi vuoi'],
  C: ['scopa', 'Butti tutte le tue carte del suo colore'],
  b: ['cestino', 'Il prossimo butta una carta', 'Chi vuoi tu butta una carta', 'Tutti gli altri buttano una carta'],
  c: ['manonuova', 'Riprendi in mano una carta già giocata'],
  B: ['porta', 'Il prossimo manda via un suo artista', 'Chi vuoi tu manda via un suo artista', 'Tutti gli altri mandano via un artista'],
  r: ['megafono', 'Richiami un artista che era andato via'],
  X: ['lucchetto', 'Blocchi un artista di un altro, finché non tocca di nuovo a te'],
  '?': ['sfera', '', 'Guardi il prossimo artista di chi vuoi, e puoi mandarlo in fondo']
};
// gli artisti (nella scatola sono 56 più 4 speciali; quali poteri ha ognuno è nostro): nome, disegno, colori, poteri uno dopo l'altro
const PARENTI = [
  ['Il mangiafuoco', 'ilmangiafuoco', 'r', ['+3*']], ['Lady Coltello', 'ladycoltello', 'r', ['+2!', '+2!']], ['L\'uomo razzo', 'luomocannone', 'r', ['+2', 'S']], ['Il fuochista', 'ilfuochista', 'r', ['+3']],
  ['Il mimo', 'ilmimo', 'r', ['S*']], ['Il prestigiatore', 'ilprestigiatore', 'r', ['s!']], ['L\'acrobata', 'lacrobata', 'r', ['G', '+1']], ['La chiromante', 'lachiromante', 'r', ['o!', '+1!']],
  ['Il monociclista', 'ilmonociclista', 'r', ['A']], ['L\'inserviente', 'linserviente', 'r', ['C']], ['Il buttafuori', 'ilbuttafuori', 'r', ['B*']], ['Il cowboy', 'ilcowboy', 'r', ['X', 'S']],
  ['L\'imbonitore', 'limbonitore', 'r', ['r', 'A']], ['Il coniglio', 'ilconiglio', 'r', ['?!', '+2']],
  ['Clown Pallino', 'clownpallino', 'l', ['+1*', 'A']], ['Clown Pepe', 'clowndispetto', 'l', ['+2!', 'S!']], ['La giocoliera', 'lagiocoliera', 'l', ['b', 'A']], ['La contorsionista', 'lacontorsionista', 'l', ['G', 'S']],
  ['Il trasformista', 'iltrasformista', 'l', ['M!']], ['Clown Gocce', 'clownspruzzo', 'l', ['+2', '+1!']], ['La maga', 'lamaga', 'l', ['c', 'A']], ['L\'ipnotista', 'lipnotista', 'l', ['S!', 'o!']],
  ['La cannoniera', 'ladonnacannone', 'l', ['+3!']], ['Il baro', 'ilbaro', 'l', ['s!', 'A']], ['Lo scenografo', 'loscenografo', 'l', ['C']], ['Il bigliettaio', 'ilbigliettaio', 'l', ['B!', '+2']],
  ['L\'escapologo', 'lescapologo', 'l', ['X', 'A']], ['Il barboncino', 'ilbarboncino', 'l', ['r', '+2']],
  ['La sonnambula', 'lasonnambula', 'v', ['S*']], ['Il trampoliere', 'iltrampoliere', 'v', ['+2', 'G']], ['Il tamburino', 'iltamburino', 'v', ['+2*']], ['L\'uomo statua', 'luomostatua', 'v', ['S', 'S']],
  ['La mascherata', 'ladamamascherata', 'v', ['M!']], ['L\'arciere', 'larciere', 'v', ['+3!', 'o!']], ['La cantante', 'lacantante', 'v', ['r', '+1!']], ['Mago Zarù', 'magozaru', 'v', ['?!', 'S']],
  ['Clown Pulcina', 'clownpulcina', 'v', ['b*', 'A']], ['Il giocoliere', 'ilgiocoliere', 'v', ['s!', '+1!']], ['La sarta', 'lasarta', 'v', ['C']], ['Il pompiere', 'ilpompiere', 'v', ['B', 'S']],
  ['La lottatrice', 'lalottatrice', 'v', ['X', '+2']], ['Il pappagallo', 'ilpappagallo', 'v', ['o!', 'A']],
  ['La trapezista', 'latrapezista', 'b', ['+2', 'A']], ['Il forzuto', 'ilforzuto', 'b', ['+3']], ['La cavallerizza', 'lacavallerizza', 'b', ['S!', '+1']], ['Il saltimbanco', 'ilsaltimbanco', 'b', ['G', '+2!']],
  ['L\'illusionista', 'lillusionista', 'b', ['M!']], ['La ballerina', 'laballerina', 'b', ['+1*', 'G']], ['Il tecnico luci', 'iltecnicoluci', 'b', ['C']], ['Clown Torta', 'clowntorta', 'b', ['+1!', '+1!', '+1!']],
  ['L\'equilibrista', 'lequilibrista', 'b', ['A', '?!']], ['La funambola', 'lafunambola', 'b', ['s!', 'S!']], ['Il ventriloquo', 'ilventriloquo', 'b', ['c', '+2']], ['Il guardiano', 'ilguardiano', 'b', ['B!', 'B!']],
  ['La direttrice', 'ladirettrice', 'b', ['X', 'o!']], ['La pulce', 'lapulce', 'b', ['r', 'S']],
  ['Il gigante', 'ilgigantebuono', 'vb', ['+3!', 'A']], ['La diva', 'ladiva', 'rl', ['+2*', 'S']], ['Il direttore', 'ildirettore', 'rlvb', ['o!', 's!', 'A']], ['Il giullare', 'ilgiullare', 'rlvb', ['+2!', 'S*']]
];
const TORRI = [['torrerossa', 'rossa', 'Pesca 1'], ['torreblu', 'blu', 'Pesca 2'], ['torreverde', 'verde', 'Pesca 4'], ['torregialla', 'gialla', 'Stop']];
// le dodici regole a sorpresa (le usa anche il torneo, torneo.js): numero o segno della carta (n: tutti i numeri) → nome, cosa fa,
// disegno, e com'è detto quando si tocca la carta
const SORPRESE = {
  0: ['Giro di carte', 'Esce uno <b>0</b>: ognuno passa tutte le sue carte al vicino', 'giostra', 'ognuno passa tutte le sue carte al vicino'],
  1: ['Una per una', 'Con un <b>1</b> prendi una carta a caso a chi vuoi, e gliene dai una tua', 'scambiauna', 'prendi una carta a caso a chi vuoi, e gliene dai una'],
  2: ['Due pigliatutto', 'I <b>2</b> vanno sempre, e scegli il colore', 'jolly', 'va sempre, e scegli il colore'],
  4: ['Gomitate', 'Esce un <b>4</b>: chi sta di qua e di là da chi l\'ha giocato pesca una carta', 'forza', 'chi ti sta accanto, di qua e di là, pesca una carta'],
  5: ['Cinque al volo', 'Hai un <b>5</b> del colore in mezzo? Giocalo anche se non tocca a te', 'fulmine', 'se è del colore giusto va anche quando non tocca a te'],
  6: ['Batti la mano', 'Esce un <b>6</b>: battete tutti, l\'ultimo pesca una carta', 'tamburo', 'battete tutti, l\'ultimo pesca una carta'],
  7: ['Scambio', 'Con un <b>7</b> scambi le carte con chi vuoi', 'scambia', 'scambi le carte con chi vuoi'],
  G: ['Inverti e pesca', 'Si gira, e il prossimo pesca anche una carta', 'invertidue', 'il prossimo pesca anche una carta'],
  S: ['Stop doppio', 'Con uno Stop saltano in due', 'stopdoppio', 'saltano in due'],
  '+': ['Pesca 3', 'Col Pesca 2 se ne pescano tre', '+3', 'ne pesca tre'],
  j4: ['Quattro da dividere', 'Col Pesca 4 dai due carte a testa a due persone, o quattro a una. Non salta nessuno', 'bersaglio', 'le dividi tra due persone o le dai tutte a una, e non salta nessuno'],
  n: ['Tutti i gemelli', 'Giochi un numero? Butti insieme tutte le tue carte con quel numero', 'gemelli', 'puoi buttare insieme tutte quelle con lo stesso numero']
};
T.data.ultima = { COLORI, CARTE, BOLLINI, MAZZI, BUIO, DASCRIVERE, AGGIUNTE, RUOTA, TORRI, SORPRESE, POTERI, PARENTI };
// Sfide: brevi, da fare seduti a tavola
T.data.sfidine = T.righe(`
Imita una gallina per cinque secondi
Canta il ritornello di una canzone a scelta degli altri
Parla solo in rima fino al tuo prossimo turno
Fai un complimento vero a chi hai di fronte
Racconta una barzelletta
Imita qualcuno seduto a questo tavolo: devono capire chi è
Resta immobile finché non tocca di nuovo a te
Di' tre città con la P in cinque secondi
Fai il verso di tre animali di fila
Non ridere per dieci secondi mentre gli altri ci provano
Di' il tuo nome al contrario
Parla con un accento diverso fino al prossimo turno
Tieniti il naso mentre dici una frase scelta dagli altri
Fai la faccia più brutta che ti viene
Di' l'alfabeto al contrario partendo dalla G
Balla da seduto per dieci secondi
Di' cinque frutti in cinque secondi
Annuncia la prossima carta come un telecronista
Conta da venti a zero di tre in tre
Fai finta di piangere per una carta
Di' uno scioglilingua senza sbagliare
Chiudi gli occhi e tocca il naso di chi hai accanto
Fai un discorso di ringraziamento come se avessi vinto
Sussurra tutto quello che dici fino al prossimo turno
Imita il suono di un telefono finché qualcuno risponde
Di' una cosa che nessuno a tavola sa di te
Tieni una mano in testa fino al prossimo turno
Fai la statua famosa: gli altri indovinano quale
Di' tre cose che stanno in frigo, cantando
Fatti venire un singhiozzo finto molto credibile
Batti il cinque a tutti prima di dieci secondi
Descrivi il tuo piatto preferito come in un ristorante di lusso
Guarda qualcuno negli occhi per dieci secondi senza ridere
Di' sì a tutto quello che ti chiedono fino al prossimo turno
Fai l'imitazione di un robot che gioca a carte
Di' cinque nomi di persona con la stessa iniziale
Applaudi ogni volta che qualcuno gioca, per un giro
Racconta la tua giornata in dieci parole esatte
Fai il rumore della pioggia con le dita sul tavolo
Mima il tuo film preferito: devono indovinarlo
`);
// Regole di casa: cosa si fa quando esce quel numero. L'ultimo pesca una carta
T.data.gesti = T.righe(`
Tutti una mano in testa
Tutti si toccano il naso
Tutti battono le mani una volta
Tutti si alzano in piedi
Tutti fanno un muggito
Tutti toccano il tavolo con un gomito
Tutti dicono il proprio nome
Tutti incrociano le braccia
Tutti fanno la linguaccia
Tutti indicano chi sta vincendo
Tutti chiudono gli occhi
Tutti alzano il mignolo
Tutti fanno finta di dormire
Tutti dicono «presente!»
Tutti danno il cinque a chi hanno accanto
Tutti si coprono le orecchie
Tutti fanno un inchino
Tutti gridano un numero a caso
Tutti si toccano un ginocchio
Tutti fanno il segno della vittoria
`);
}
