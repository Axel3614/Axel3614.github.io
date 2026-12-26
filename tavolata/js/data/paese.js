{
// «Mezzo paese è mio» (0.42.0): il gioco col tabellone, i terreni e gli affitti. Numeri e regole sono quelli della scatola
// (docs/espansioni.md, punto 4); il paese, le botteghe, i nomi e i testi delle carte sono nostri.
const riga = s => s.trim().split('\n').map(x => x.trim().split('|').map(y => y.trim()));

// i colori: nome, colore, quanto costa una casa
const GRUPPI = { m: ['Strada', 'pa-m', 50], a: ['Merenda', 'sky', 50], r: ['Bellezza', 'pink', 100], o: ['Mestieri', 'orange', 100], s: ['Passioni', 'red', 150], g: ['Sport', 'lemon', 150], v: ['Serata', 'prato', 200], b: ['Lusso', 'blu', 200] };
// id | nome | disegno | prezzo | affitto: da sola, 1 2 3 4 case, palazzo, grattacielo. Gli id col 4 (m3 e b3 per i gruppi da tre): solo nel Paese grande
const BOTTEGHE = Object.fromEntries(riga(`
  m1|Il chiosco|🥤|60|2 10 30 90 160 250 750
  m2|L'edicola|📰|60|4 20 60 180 320 450 950
  m3|Il barbiere|💈|80|5 30 80 240 360 500 1000
  a1|Il bar|☕|100|6 30 90 270 400 550 1050
  a2|La pizzeria|🍕|100|6 30 90 270 400 550 1050
  a3|La gelateria|🍦|120|8 40 100 300 450 600 1100
  a4|La pasticceria|🧁|100|6 30 90 270 400 550 1050
  r1|La sartoria|🧵|140|10 50 150 450 625 750 1250
  r2|Il fioraio|💐|140|10 50 150 450 625 750 1250
  r3|La profumeria|🧴|160|12 60 180 500 700 900 1400
  r4|Il parrucchiere|💇|140|10 50 150 450 625 750 1250
  o1|Il falegname|🪚|180|14 70 200 550 750 950 1450
  o2|Il ciabattino|👞|180|14 70 200 550 750 950 1450
  o3|Il meccanico|🔧|200|16 80 220 600 800 1000 1500
  o4|La ferramenta|🔩|200|16 80 220 600 800 1000 1500
  s1|La libreria|📚|220|18 90 250 700 875 1050 2050
  s2|Il giocattolaio|🧸|220|18 90 250 700 875 1050 2050
  s3|Il liutaio|🎸|240|20 100 300 750 925 1100 2100
  s4|La fumetteria|🦸|240|20 100 300 750 925 1100 2100
  g1|La piscina|🏊|260|22 110 330 800 975 1150 2150
  g2|La palestra|🏋️|260|22 110 330 800 975 1150 2150
  g3|Lo stadio|🏟️|280|24 120 360 850 1025 1200 2200
  g4|Il maneggio|🐴|280|24 120 360 850 1025 1200 2200
  v1|Il bowling|🎳|300|26 130 390 900 1100 1275 2275
  v2|Il cinema|🎬|300|26 130 390 900 1100 1275 2275
  v3|Il teatro|🎭|320|28 150 450 1000 1200 1400 2400
  v4|La discoteca|🪩|300|26 130 390 900 1100 1275 2275
  b1|Le terme|🧖|350|35 175 500 1100 1300 1500 2500
  b2|Il castello|🏰|400|50 200 600 1400 1700 2000 3000
  b3|La villa|🏡|350|35 175 500 1100 1300 1500 2500
`).map(([id, n, i, p, aff]) => [id, { t: 'bottega', g: id[0], n, i, p: +p, aff: aff.split(' ').map(Number) }]));
// i mezzi (25, 50, 100, 200) e le bollette (4, 10, 20 volte i dadi)
const ALTRE = Object.fromEntries(riga(`
  t1|L'autobus|🚌|200
  t2|Il trenino|🚂|200
  t3|Il traghetto|⛴️|200
  t4|La funivia|🚡|200
  u1|La luce|💡|150
  u2|L'acqua|🚰|150
  u3|Il gas|🔥|150
`).map(([id, n, i, p]) => [id, { t: id[0] === 't' ? 'mezzo' : 'bolletta', g: id[0], n, i, p: +p }]));
// le altre caselle: non si comprano
const POSTI = {
  via: { n: 'Il Via', i: '🏁' }, dentro: { n: 'La gattabuia', i: '🚔' }, parco: { n: 'Il parco', i: '🌳' }, vai: { n: 'Il maresciallo', i: '👮' },
  posta: { n: 'La posta', i: '✉️' }, sorpresa: { n: 'La sorpresa', i: '🎁' }, tasse: { n: 'Le tasse', i: '🧾', x: 200 }, multa: { n: 'La multa', i: '🚫', x: 100 },
  asta: { n: "L'asta", i: '🔨' }, biglietto: { n: 'Il biglietto', i: '🎫' }, festa: { n: 'Il compleanno', i: '🎂' }
};
// il giro: 40 caselle, o 52 col Paese grande
const GIRO = 'via m1 posta m2 tasse t1 a1 sorpresa a2 a3 dentro r1 u1 r2 r3 t2 o1 posta o2 o3 parco s1 sorpresa s2 s3 t3 g1 g2 u2 g3 vai v1 v2 posta v3 t4 sorpresa b1 multa b2'.split(' ');
const GRANDE = 'via m1 posta m2 m3 tasse t1 a4 a1 sorpresa u3 a2 a3 dentro asta r4 r1 u1 r2 r3 t2 o1 posta o2 o3 o4 parco s1 sorpresa s2 s3 s4 biglietto t3 g1 g2 u2 g3 g4 vai v1 v4 v2 posta v3 t4 sorpresa festa b3 b1 multa b2'.split(' ');

// le carte: cosa succede | testo. vai X, mezzo (il più vicino, affitto doppio), bolletta (la più vicina, dadi per 10), + e − soldi,
// dagli e datutti (a ognuno), case (per casa e per palazzo), indietro 3, dentro, esci
const SORPRESE = riga(`
  vai b2|Ti invitano a cena <b>al castello</b>. Vai subito!
  vai via|Hai dimenticato le chiavi a casa. Torna al <b>Via</b> e prendi 200 €.
  vai s3|La tua chitarra è pronta! Corri <b>dal liutaio</b>.
  vai r1|Ti si è scucito il pantalone. Vai <b>in sartoria</b>.
  mezzo|Sei in ritardo! Sali sul <b>primo mezzo</b> che trovi. Se è di qualcuno, paghi il doppio.
  mezzo|Ti si è rotto il motorino. Vai al <b>primo mezzo</b> che trovi. Se è di qualcuno, paghi il doppio.
  bolletta|È andata via la corrente. Vai alla <b>prima bolletta</b>. Se è di qualcuno, paghi 10 volte i dadi.
  + 50|Trovi <b>50 €</b> nella giacca dell'anno scorso.
  esci|<b>Il maresciallo è tuo cugino.</b> Tieni questa carta: esci gratis di gattabuia.
  indietro 3|Hai lasciato il telefono al bar. Torna <b>indietro di 3 caselle</b>.
  dentro|Hai cantato sotto le finestre alle tre di notte. <b>In gattabuia!</b>
  case 25 100|Piove in tutte le tue case. Paghi <b>25 €</b> per ogni casa e <b>100 €</b> per ogni palazzo.
  - 15|Hai parcheggiato sul marciapiede. Paghi <b>15 €</b>.
  vai t1|Oggi si va al mare. Prendi <b>l'autobus</b>.
  dagli 50|Ti eleggono sindaco! Offri da bere: <b>50 €</b> a ognuno.
  + 150|La lotteria del paese! Vinci <b>150 €</b>.
`);
const LETTERE = riga(`
  vai via|Una cartolina da casa. Torna al <b>Via</b> e prendi 200 €.
  + 200|La banca ha sbagliato i conti, a tuo favore. Prendi <b>200 €</b>.
  - 50|Il conto del dentista. Paghi <b>50 €</b>.
  + 50|Hai venduto il vecchio divano. Prendi <b>50 €</b>.
  esci|<b>Il maresciallo ha perso la scommessa.</b> Tieni questa carta: esci gratis di gattabuia.
  dentro|Ti hanno visto rubare le ciliegie. <b>In gattabuia!</b>
  + 100|Il salvadanaio dell'estate è pieno. Prendi <b>100 €</b>.
  + 20|Il comune ti ridà <b>20 €</b> di tasse.
  datutti 10|È il tuo compleanno! Ognuno ti regala <b>10 €</b>.
  + 100|Un parente lontano si ricorda di te. Prendi <b>100 €</b>.
  - 100|Il veterinario del gatto. Paghi <b>100 €</b>.
  - 50|La gita scolastica. Paghi <b>50 €</b>.
  + 25|Hai fatto le ripetizioni al vicino. Prendi <b>25 €</b>.
  case 40 115|Si rifà la strada. Paghi <b>40 €</b> per ogni casa e <b>115 €</b> per ogni palazzo.
  + 10|Secondo posto al torneo di bocce. Prendi <b>10 €</b>.
  + 100|Hai trovato un quadro in soffitta. Prendi <b>100 €</b>.
`);

// La borsa: sei società, cinque quote ognuna. nome | disegno | prezzo. La quota rende un decimo del prezzo, per il quadrato di quante ne hai
const SOCIETA = riga(`
  Il gruppo WhatsApp|📱|100
  Le barche del porto|⛵|110
  L'orto comunale|🍅|120
  Radio Paese|📻|130
  Le bici a noleggio|🚲|140
  I motorini truccati|🛵|150
`).map(([n, i, p]) => ({ t: 'quota', g: 'q', n, i, p: +p }));

const ESPANSIONI = {
  casa: ['Regole di casa', 'Al parco si vincono le tasse di tutti. Chi si ferma sul Via prende il doppio'],
  turbo: ['Dado turbo', 'Un terzo dado: più passi, il fiuto per le botteghe libere, scegli dove andare'],
  borsa: ['La borsa', 'Al posto del parco: compri quote di sei società e incassi a ogni visita'],
  grande: ['Paese grande', '52 caselle, 8 botteghe in più, grattacieli, depositi, aste e biglietti']
};
// le pedine: disegno, il nome della squadra, colore
const PEDINE = [['motorino', 'Il Motorino', 'coral'], ['gallina', 'La Gallina', 'sky'], ['limone', 'Il Limone', 'prato'], ['polpo', 'Il Polpo', 'viola'], ['chitarra', 'La Chitarra', 'orange'], ['cactus', 'Il Cactus', 'mint'], ['fantasma', 'Il Fantasma', 'lilac'], ['pallone', 'Il Pallone', 'sand']];
T.data = T.data || {};
T.data.paese = { GRUPPI, BOTTEGHE, ALTRE, POSTI, GIRO, GRANDE, SORPRESE, LETTERE, SOCIETA, ESPANSIONI, PEDINE };
}
