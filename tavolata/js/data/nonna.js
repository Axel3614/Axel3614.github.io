{
// Non svegliare la nonna: le carte, le espansioni e i disegni. Quali scatole vere ricalcano: docs/espansioni.md.
// i tipi di carta: ognuno ha il suo colore, così si capisce a colpo d'occhio
const TIPI = {
  salva: ['Ti salva', 'lemon'], salta: ['Non peschi', 'mint'], pesca: ['Peschi in un altro modo', 'mint'], attacca: ['Turni in più a un altro', 'orange'],
  guarda: ['Guardi le carte', 'sky'], mazzo: ['Cambi il mazzo', 'lilac'], ruba: ['Prendi carte', 'pink'], blocca: ['Dispetti', 'coral'], dolce: ['Dolci: servono due uguali', 'sand']
};
// ogni carta: nome (dice cosa fa), la spiegazione, il tipo
const CARTE = {
  camomilla: ['Camomilla', 'Tienila! Se peschi la nonna si usa da sola e ti salva.', 'salva'],
  minestra: ['Minestra', 'Tienila! Ti salva dalla nonna e fa rientrare uno che è fuori.', 'salva'],
  buona: ['Zia buona', 'Vale come la carta che vuoi tu. E se serve ti salva dalla nonna.', 'salva'],
  armadio: ['Armadio', 'Tienilo in segreto: se peschi una nonna la nascondi qui e non succede niente.', 'salva'],
  piedi: ['Salta', 'Finisci il turno senza pescare.', 'salta'],
  basta: ['Salta tutto', 'Finisci tutti i tuoi turni senza pescare.', 'salta'],
  giro: ['Inverti', 'Finisci senza pescare, e si gioca nell\'altro verso.', 'salta'],
  spinta: ['Attacca', 'Finisci senza pescare. Il prossimo deve fare due turni.', 'attacca'],
  contro: ['Inverti e attacca', 'Si gira nell\'altro verso, e il nuovo prossimo fa due turni.', 'attacca'],
  indica: ['Attacca chi vuoi', 'Finisci senza pescare. Scegli tu chi fa due turni.', 'attacca'],
  indica3: ['Attacca ×3', 'Finisci senza pescare. Scegli tu chi fa tre turni.', 'attacca'],
  tre: ['Tre turni a me', 'Fai tre turni di fila. Se poi attacchi, li passi al prossimo.', 'attacca'],
  tifo: ['Attacco dei fuori', 'Il prossimo fa tre turni per ogni persona che è fuori.', 'attacca'],
  sbircia: ['Guarda 3', 'Vedi solo tu le prossime tre carte del mazzo.', 'guarda'],
  sbircia5: ['Guarda 5', 'Vedi solo tu le prossime cinque carte del mazzo.', 'guarda'],
  occhiata: ['Guarda 1', 'Vedi la prossima carta. Poi la lasci lì o la metti in fondo.', 'guarda'],
  guardafondo: ['Guarda sotto', 'Vedi l\'ultima carta. Poi la lasci lì o la metti in cima.', 'guarda'],
  svela: ['Mostra 3', 'Le prossime tre carte le vedono tutti.', 'guarda'],
  indue: ['Riordina e mostra', 'Metti in ordine le prossime tre, poi le fai vedere al prossimo.', 'guarda'],
  radar: ['Trova la nonna', 'Sai quante carte mancano alla prossima nonna.', 'guarda'],
  mano: ['Guarda la mano', 'Vedi tutte le carte di uno.', 'guarda'],
  sistema: ['Riordina 3', 'Vedi le prossime tre carte e le metti nell\'ordine che vuoi.', 'mazzo'],
  sistemaora: ['Riordina subito', 'Come Riordina 3, ma la giochi anche quando non tocca a te.', 'mazzo'],
  sistema5: ['Riordina 5', 'Vedi le prossime cinque carte e le metti nell\'ordine che vuoi.', 'mazzo'],
  mescola: ['Mescola', 'Mescoli il mazzo: nessuno sa più dov\'è la nonna.', 'mazzo'],
  mescolaora: ['Mescola subito', 'Come Mescola, ma la giochi anche quando non tocca a te.', 'mazzo'],
  finta: ['Finta mescolata', 'Gli altri credono che mescoli. Invece in cima va una carta a caso.', 'mazzo'],
  rovescia: ['Capovolgi', 'Il mazzo si capovolge: l\'ultima carta diventa la prima.', 'mazzo'],
  sotto: ['Scambia', 'La prima e l\'ultima carta del mazzo si scambiano.', 'mazzo'],
  tutte: ['Nonne in cima', 'Tutte le nonne vanno in cima al mazzo, e tu finisci senza pescare.', 'mazzo'],
  fondo: ['Pesca sotto', 'Peschi l\'ultima carta del mazzo invece della prima.', 'pesca'],
  dove: ['Pesca dove vuoi', 'Peschi, ma scegli tu da che punto del mazzo.', 'pesca'],
  scava: ['Pesca o cambia', 'Guardi la carta che peschi: la tieni, o la rimetti e prendi la seconda.', 'pesca'],
  sopra: ['Sotto o in cima', 'Prendi l\'ultima carta: la tieni, o la metti in cima per il prossimo.', 'pesca'],
  rimetti: ['Pesca e rimetti', 'Peschi, e la rimetti nel mazzo dove vuoi. Anche se è la nonna!', 'pesca'],
  piacere: ['Favore', 'Scegli uno: deve darti una carta. La decide lui.', 'ruba'],
  tasca: ['Ruba', 'Rubi una carta a caso a chi vuoi.', 'ruba'],
  mia: ['La tua è mia', 'Scegli uno: la prossima carta che pesca va a te.', 'ruba'],
  scopri: ['Mostrane due', 'Uno sceglie due sue carte e te le mostra: ne prendi una.', 'ruba'],
  scegli: ['Scegli il male', 'Uno decide: butta due carte, o si fa rubare una carta a caso.', 'ruba'],
  tesoro: ['Tutto in fondo', 'Una carta a caso di ogni altro finisce in fondo al mazzo.', 'ruba'],
  pulizie: ['Rimettete', 'Ognuno rimette una carta nel mazzo, poi si mescola.', 'mazzo'],
  ognuno: ['Una a testa', 'Ognuno mette una sua carta in cima al mazzo.', 'mazzo'],
  insieme: ['Pesca o butta', 'Ognuno sceglie: pesca una carta o ne butta una. Tu per ultimo, e hai finito.', 'mazzo'],
  merenda: ['Merenda', 'Tutti danno una carta a uno che è fuori. Anche quando non tocca a te.', 'ruba'],
  restituite: ['Ridate tutto', 'Chi è fuori rimette una carta nel mazzo.', 'mazzo'],
  buio: ['Luce spenta', 'Scegli uno: non vede più le sue carte finché non pesca.', 'blocca'],
  sorte: ['Solo pesca', 'Il prossimo non può giocare carte: pesca e basta, da dove vuole.', 'blocca'],
  quattro: ['Blocca 4', 'Finisci senza pescare. Quattro carte del prossimo restano bloccate.', 'blocca'],
  dispetto: ['Blocca 2', 'Scegli uno: due sue carte restano bloccate finché non pesca.', 'blocca'],
  vetrina: ['In vetrina', 'Scegli uno: una sua carta a caso resta scoperta per tutti.', 'blocca'],
  cane: ['Il cane', 'Chi ha l\'altro cane deve usare la camomilla, o è fuori.', 'blocca'],
  cestino: ['Cestino', 'Sei carte di scorta: chi ti ruba prende da lì, non dalle tue.', 'salva'],
  copione: ['Copia', 'Fa la stessa cosa dell\'ultima carta giocata. O fa coppia con un dolce.', 'ruba'],
  litigio: ['Lite tra zie', 'Tu e un altro: uno prende la zia buona, l\'altro la zia cattiva.', 'blocca'],
  moneta: ['Testa o croce', 'Tu o un altro, a sorte, pesca una carta in più.', 'blocca'],
  corno: ['Cornetto', 'Per tre turni vedi sempre la prossima carta.', 'guarda'],
  quadrifoglio: ['Fortuna', 'La prossima nonna che peschi non ti fa niente.', 'salva'],
  gufo: ['Gufo', 'Scegli uno: per tre turni tiene al massimo quattro carte.', 'blocca'],
  gatto: ['Gatto nero', 'Scegli uno: per tre turni niente Annulla e niente coppie.', 'blocca'],
  sale: ['Sale', 'Togli a te gufo, gatto nero, blocchi e luce spenta.', 'salva'],
  silenzio: ['Annulla', 'Tienila! Quando un altro gioca una carta, la annulli. Anche un altro Annulla.', 'salva'],
  occhio: ['Occhio lungo', 'Quando uno rimette la nonna nel mazzo, vedi dove la mette.', 'guarda'],
  lascia: ['Faccio io', 'Quando uno si salva dalla nonna, decidi tu dove rimetterla.', 'mazzo'],
  trappola: ['Trappola', 'Tienila! È marmellata: chi te la ruba deve usare la camomilla, o è fuori.', 'blocca'],
  nonna: ['La nonna', 'È chiusa nell\'armadio. Se perdi l\'armadio, si sveglia!', 'blocca'],
  biscotto: ['Biscotto', '', 'dolce'], torta: ['Torta', '', 'dolce'], gelato: ['Gelato', '', 'dolce'], ciambella: ['Ciambella', '', 'dolce'], caramella: ['Caramella', '', 'dolce'],
  misto: ['Vassoio', 'Vale come un dolce qualsiasi.', 'dolce']
};
// quante di ogni tipo, come nella scatola
const BASE = { piedi: 4, spinta: 4, piacere: 4, mescola: 4, sbircia: 5, silenzio: 5, biscotto: 4, torta: 4, gelato: 4, ciambella: 4, caramella: 4 };
// I mazzi: la scatola classica e le quattro che si giocano anche da sole (hanno il nome dell'espansione), da 2 a 5 persone. Le quantità sono quelle
// contate sui fogli delle regole (docs/espansioni.md), tranne Malocchio e fortuna, che non le dice: lì sono nostre. Nonne e camomille le mette il gioco
const MAZZI = {
  classico: ['Peschi, e speri', BASE],
  ritorno: ['Chi è fuori tiene le carte, e la minestra lo fa rientrare', { spinta: 2, tifo: 3, silenzio: 5, piedi: 3, basta: 2, sbircia: 4, mescolaora: 2, merenda: 2, copione: 3, restituite: 1, piacere: 3, scava: 4, occhio: 2, biscotto: 4, torta: 4, gelato: 4, ciambella: 4 }],
  zie: ['Una zia vale qualsiasi carta, l\'altra ti manda fuori', { litigio: 3, spinta: 2, indica: 2, piacere: 4, sopra: 2, svela: 3, mescola: 2, silenzio: 5, biscotto: 4, torta: 4, gelato: 4, ciambella: 4, misto: 4 }],
  ciabatta: ['Il più cattivo: si ruba e si attacca di continuo', { sistemaora: 4, insieme: 2, scopri: 4, scegli: 4, silenzio: 6, trappola: 4, mescola: 3, spinta: 4, contro: 4, biscotto: 5, torta: 5, gelato: 5, ciambella: 5 }],
  fortuna: ['Carte che durano tre turni. A ogni partita se ne aggiunge una', { piedi: 4, spinta: 4, piacere: 4, mescola: 3, sbircia: 2, silenzio: 5, occhiata: 4, biscotto: 4, torta: 4, gelato: 4, ciambella: 4 }]
};
// Chi esce torna in 2: solo le carte con la zampa. In 3 solo le altre
const ZAMPA = { spinta: 2, silenzio: 2, piedi: 1, basta: 1, sbircia: 2, mescolaora: 1, copione: 1, piacere: 1, scava: 2, occhio: 1, biscotto: 2, torta: 2, gelato: 2, ciambella: 2 };
// chiave: nome, cosa cambia, le carte in più
const ESPANSIONI = {
  nonno: ['Arriva il nonno', 'Una nonna diventa il nonno: la seconda volta non c\'è camomilla che tenga. Aggiunge una persona', { sistema: 4, fondo: 4, misto: 4, giro: 4, indica: 3 }],
  armadio: ['Roba nascosta', 'Una nonna in più, e un armadio dove nasconderla. Aggiunge una persona', { armadio: 1, sistema5: 1, sbircia5: 1, tutte: 1, buio: 2, pulizie: 1, vetrina: 3, basta: 1, sotto: 3 }],
  cane: ['Il cane', 'Due cani che si cercano, un cestino e tante carte rubate. Aggiunge una persona', { cane: 2, sistemaora: 2, rimetti: 2, mia: 4, tre: 4, ognuno: 2, indue: 2, basta: 1, cestino: 1 }],
  ritorno: ['Chi esce torna', 'Chi è fuori tiene le carte e può rientrare con la minestra. Aggiunge quattro persone', { tifo: 3, occhio: 2, copione: 3, scava: 4, merenda: 2, restituite: 1, mescolaora: 2 }],
  zie: ['Le due zie', 'Una zia vale qualsiasi carta, l\'altra ti manda fuori', { litigio: 3, sopra: 2, svela: 3, misto: 4, indica: 2 }],
  bassi: ['Colpi bassi', 'Turni in più, carte sepolte, nonne spostate', { basta: 2, sistema: 3, contro: 4, tesoro: 1, lascia: 1 }],
  notte: ['Di notte', 'Si guarda sotto, si blocca e si pesca a occhi chiusi', { guardafondo: 2, dove: 1, sorte: 1, fondo: 2, mescola: 1, quattro: 4 }],
  ciabatta: ['La ciabatta', 'Chi ce l\'ha la passa a un altro e gli ruba una carta', { trappola: 4, insieme: 2, scopri: 4, scegli: 4, contro: 4, sistemaora: 4 }],
  fortuna: ['Malocchio e fortuna', 'Carte che durano tre turni. A ogni partita se ne aggiunge una', { occhiata: 3 }],
  rare: ['Carte rare', 'Finte, monete, dispetti e un radar', { indica3: 2, dispetto: 2, rovescia: 1, radar: 1, finta: 1, tasca: 4, moneta: 2, mano: 2 }]
};
// Malocchio e fortuna: due all'inizio, poi una a ogni partita (le buste)
const BUSTE = ['corno', 'gatto', 'quadrifoglio', 'gufo', 'sale'];

// ---- i disegni: contorno spesso, colori pieni
const X = '#2a0f14', svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${X}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const occhiali = '<circle cx="37" cy="54" r="10" fill="#fff"/><circle cx="63" cy="54" r="10" fill="#fff"/><path d="M47 54h6" fill="none"/>';
const VISO = (capelli, f) => `<path d="M15 60c0-26 13-38 35-38s35 12 35 38c0 6-4 8-8 6H23c-4 2-8 0-8-6z" fill="${capelli}"/><path d="M23 56c0-17 10-23 27-23s27 6 27 23c0 22-12 36-27 36S23 78 23 56z" fill="#f6c9a0"/>${f}`;
const NONNA = f => `<circle cx="50" cy="15" r="11" fill="#d9d4e3"/>${VISO('#d9d4e3', f)}`;
const OCCHI = `<circle cx="38" cy="54" r="4" fill="${X}"/><circle cx="62" cy="54" r="4" fill="${X}"/>`;
const scritta = (t, x, y, m) => `<text x="${x}" y="${y}" font-size="${m}" font-weight="800" text-anchor="middle" fill="${X}" stroke="none">${t}</text>`;
const LUCCHETTO = n => `<path d="M30 46V32c0-26 40-26 40 0v14" fill="none" stroke-width="10"/><path d="M18 44h64v44H18z" fill="#ffd23f"/>${scritta(n, 50, 78, 34)}`;
const occhio = (y, c) => `<path d="M14 ${y}c10-14 22-20 36-20s26 6 36 20c-10 14-22 20-36 20s-26-6-36-20z" fill="#fff"/><circle cx="50" cy="${y}" r="11" fill="${c}"/>`;
const D = {
  dorme: NONNA('<path d="M29 54q7 6 14 0M57 54q7 6 14 0M44 75q6 4 12 0" fill="none"/><path d="M76 8h12L76 22h12" fill="none" stroke="#5ec8f2"/>'),
  nonna: NONNA(`${occhiali}<circle cx="39" cy="55" r="3" fill="${X}"/><circle cx="61" cy="55" r="3" fill="${X}"/><path d="M26 39l16 5M74 39l-16 5" fill="none"/><ellipse cx="50" cy="77" rx="10" ry="8" fill="#e0263c"/>`),
  nonno: `<path d="M22 58c-10 0-12-18-2-18zM78 58c10 0 12-18 2-18z" fill="#f6c9a0"/><path d="M20 54c0-26 12-40 30-40s30 14 30 40c0 24-13 38-30 38S20 78 20 54z" fill="#f6c9a0"/><path d="M20 46c-4-10 0-20 6-24l2 22zM80 46c4-10 0-20-6-24l-2 22z" fill="#d9d4e3"/>${occhiali}<circle cx="39" cy="55" r="3" fill="${X}"/><circle cx="61" cy="55" r="3" fill="${X}"/><path d="M26 38l17 6M74 38l-17 6" fill="none"/><path d="M50 70c-6-6-20-4-24 6 8 4 18 4 24-1 6 5 16 5 24 1-4-10-18-12-24-6z" fill="#d9d4e3"/>`,
  buona: `${VISO('#ffb04d', `${OCCHI}<path d="M38 70q12 12 24 0" fill="none"/>`)}<ellipse cx="50" cy="11" rx="24" ry="7" fill="#ffd23f"/>`,
  cattiva: `<path d="M24 34L16 6l24 16zM76 34l8-28-24 16z" fill="#e0263c"/>${VISO('#6b2a4d', `${OCCHI}<path d="M28 42l14 6M72 42l-14 6M40 78q10-10 20 0" fill="none"/>`)}`,
  piacere: `<path d="M50 88C20 66 10 48 14 32c5-16 26-18 36-1 10-17 31-15 36 1 4 16-6 34-36 56z" fill="#ff8fc7"/><circle cx="38" cy="44" r="4" fill="${X}"/><circle cx="62" cy="44" r="4" fill="${X}"/><path d="M42 58q8 7 16 0" fill="none"/>`,
  fondo: '<path d="M22 12h56v12H22zM22 28h56v12H22z" fill="#fff"/><path d="M22 44h56v12H22z" fill="#7fdba0"/><path d="M50 62v26M36 76l14 14 14-14" fill="none"/>',
  sopra: '<path d="M22 62h56v12H22zM22 78h56v12H22z" fill="#fff"/><path d="M50 52V12M34 28l16-16 16 16" fill="none" stroke-width="17"/><path d="M50 52V12M34 28l16-16 16 16" fill="none" stroke="#7fdba0" stroke-width="8"/>',
  indica: '<circle cx="50" cy="50" r="40" fill="#ff6b57"/><circle cx="50" cy="50" r="26" fill="#fff"/><circle cx="50" cy="50" r="11" fill="#ff6b57"/>',
  giro: '<path d="M36 28h26a22 22 0 0 1 0 44H26" fill="none" stroke-width="19"/><path d="M36 28h26a22 22 0 0 1 0 44H26" fill="none" stroke="#fff" stroke-width="9"/><path d="M32 54L10 72l22 18z" fill="#fff"/>',
  sistema: '<path d="M8 30h24v42H8z" fill="#fff"/><path d="M38 20h24v42H38z" fill="#ffd23f"/><path d="M68 30h24v42H68z" fill="#fff"/><path d="M20 84h58M70 76l10 8-10 8" fill="none"/>',
  sotto: '<path d="M32 86V24M68 14v62" fill="none" stroke-width="17"/><path d="M32 86V30M68 14v56" fill="none" stroke="#fff" stroke-width="7"/><path d="M14 34l18-24 18 24zM50 66l18 24 18-24z" fill="#fff"/>',
  biscotto: '<path d="M50 12c4 12 12 16 22 14 2 10 6 14 16 16 2 26-14 46-38 46S12 72 12 50s16-38 38-38z" fill="#d99a5b"/><path d="M36 36v.1M56 46v.1M34 60v.1M54 70v.1M72 58v.1" fill="none" stroke-width="11"/>',
  torta: '<circle cx="70" cy="18" r="8" fill="#e0263c"/><path d="M10 46L68 26c14 2 22 10 22 20z" fill="#fff"/><path d="M10 46h80v36H10z" fill="#f2c48d"/><path d="M10 60h80v8H10z" fill="#ff6b57"/>',
  gelato: '<path d="M28 48h44L50 94z" fill="#f2c48d"/><path d="M40 60l14 20M60 60L46 80" fill="none"/><path d="M24 48c-4-24 10-40 26-40s30 16 26 40c-6 6-10 0-14 0s-6 6-12 6-8-6-12-6-8 6-14 0z" fill="#ff8fc7"/>',
  ciambella: '<circle cx="50" cy="50" r="39" fill="#f2c48d"/><path d="M50 17c20 0 34 14 33 32-4 9-11 3-16 8s-12 3-18 8-13-2-18 1-14-7-14-17c0-18 13-32 33-32z" fill="#ff8fc7"/><circle cx="50" cy="48" r="11" fill="#fff"/><path d="M33 33l5 5M61 27l-3 6M73 44l-6 1" fill="none" stroke="#fff"/>',
  caramella: '<path d="M28 50L8 32v36zM72 50l20-18v36z" fill="#5ec8f2"/><circle cx="50" cy="50" r="26" fill="#ff6b57"/><path d="M38 38c6 8 6 16 0 24M56 32c8 12 8 24 0 36" fill="none" stroke="#fff"/>',
  misto: '<circle cx="28" cy="48" r="16" fill="#ff8fc7"/><path d="M50 62V34h32v28z" fill="#ffd23f"/><path d="M50 46h32" fill="none"/><circle cx="66" cy="26" r="7" fill="#e0263c"/><path d="M6 64h88L82 84H18z" fill="#d9d4e3"/>',
  camomilla: '<path d="M36 10q-6 8 0 16M54 10q-6 8 0 16" fill="none" stroke="#fff"/><path d="M72 46h8a11 11 0 0 1 0 24h-9" fill="none"/><path d="M14 36h60v24c0 16-10 26-24 26H38C24 86 14 76 14 60z" fill="#fff"/><path d="M14 46h60v-8H14z" fill="#ffd23f"/><circle cx="44" cy="64" r="6" fill="#ffd23f"/>',
  minestra: '<path d="M34 10q-6 9 0 18M50 6q-6 10 0 20M66 10q-6 9 0 18" fill="none" stroke="#fff"/><path d="M8 44h84c0 26-16 42-42 42S8 70 8 44z" fill="#ff9f1c"/><path d="M8 44h84v8H9z" fill="#fff"/><path d="M34 86h32v8H34z" fill="#ff9f1c"/>',
  piedi: '<path d="M34 10h30v42l22 14c8 6 4 22-8 22H52c-12 0-18-8-18-18z" fill="#7fdba0"/><path d="M34 10h30v14H34z" fill="#fff"/><path d="M36 74c8-4 14 2 14 12M70 58c-4 6-2 12 6 14" fill="none"/>',
  basta: '<path d="M26 56V28a6 6 0 0 1 12 0v16V16a6 6 0 0 1 12 0v26V18a6 6 0 0 1 12 0v26V28a6 6 0 0 1 12 0v32c0 20-10 32-26 32-12 0-19-6-25-17L12 58c3-7 10-7 14-2z" fill="#f6c9a0"/>',
  spinta: '<path d="M10 40h44V20l36 30-36 30V60H10z" fill="#ff9f1c"/><path d="M20 50h22" fill="none" stroke="#fff"/>',
  tre: `<circle cx="50" cy="50" r="40" fill="#ffd23f"/>${scritta('×3', 50, 65, 44)}`,
  tifo: '<path d="M30 58l6 32h14l-6-28z" fill="#fff"/><path d="M12 38h22l42-26v74L34 60H12z" fill="#ff6b57"/><path d="M86 34q10 14 0 28" fill="none"/>',
  sbircia: '<path d="M6 50c12-20 26-30 44-30s32 10 44 30c-12 20-26 30-44 30S18 70 6 50z" fill="#fff"/><circle cx="50" cy="50" r="17" fill="#5ec8f2"/><circle cx="50" cy="50" r="6" fill="#2a0f14"/>',
  indue: `${occhio(28, '#5ec8f2')}${occhio(72, '#ff6b57')}`,
  svela: '<path d="M32 28h36v52H32z" fill="#ffd23f"/><path d="M50 6v8M16 18l8 8M84 18l-8 8M8 54h10M82 54h10M42 54h16M50 46v16" fill="none"/>',
  radar: '<circle cx="50" cy="50" r="41" fill="#7fdba0"/><circle cx="50" cy="50" r="22" fill="none"/><path d="M50 50L79 21" fill="none"/><circle cx="66" cy="64" r="8" fill="#e0263c"/>',
  mano: '<path d="M16 36l22-12 18 54-22 8z" fill="#fff"/><path d="M38 14h26v62H38z" fill="#5ec8f2"/><path d="M66 22l22 12-20 52-20-8z" fill="#fff"/>',
  mescola: '<path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#2a0f14" stroke-width="17"/><path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#b9a6ff" stroke-width="8"/><path d="M76 12l16 14-16 14zM76 58l16 14-16 14z" fill="#b9a6ff"/>',
  rovescia: '<path d="M18 12h64L50 50zM18 88h64L50 50z" fill="#fff"/><path d="M34 88h32L50 68z" fill="#b9a6ff"/><path d="M14 12h72M14 88h72" fill="none" stroke-width="9"/>',
  tutte: '<circle cx="24" cy="66" r="19" fill="#d9d4e3"/><circle cx="76" cy="66" r="19" fill="#d9d4e3"/><circle cx="50" cy="70" r="21" fill="#fff"/><path d="M50 40V8M36 22L50 8l14 14" fill="none" stroke-width="9"/><path d="M42 68v.1M58 68v.1" fill="none" stroke-width="8"/>',
  tasca: '<circle cx="50" cy="28" r="20" fill="#f2c48d"/><circle cx="43" cy="22" r="2" fill="#2a0f14"/><circle cx="57" cy="26" r="2" fill="#2a0f14"/><path d="M14 38h72v24c0 18-16 28-36 32-20-4-36-14-36-32z" fill="#ff8fc7"/><path d="M14 38h72v12H14z" fill="#fff"/>',
  dove: '<path d="M8 14h24v44H8zM38 14h24v44H38zM68 14h24v44H68z" fill="#fff"/><path d="M38 14h24v44H38z" fill="#7fdba0"/><path d="M50 92V68M38 80l12-12 12 12" fill="none" stroke-width="7"/>',
  scava: `<path d="M8 20h36v56H8z" fill="#fff"/><path d="M56 20h36v56H56z" fill="#7fdba0"/>${scritta('1', 26, 60, 34)}${scritta('2', 74, 60, 34)}`,
  rimetti: '<path d="M34 6h32v44H34z" fill="#fff"/><path d="M50 14v22M40 28l10 10 10-10" fill="none"/><path d="M10 50h80v40H10z" fill="#d99a5b"/><path d="M40 68h20" fill="none" stroke-width="8"/>',
  mia: '<path d="M24 8v84" fill="none" stroke-width="10"/><path d="M24 12h60L68 32l16 20H24z" fill="#ff6b57"/>',
  scopri: '<path d="M8 18h38v60H8z" fill="#fff"/><path d="M54 18h38v60H54z" fill="#fff"/><circle cx="27" cy="48" r="10" fill="#5ec8f2"/><path d="M73 36l11 20H62z" fill="#ff6b57"/>',
  scegli: '<path d="M50 10v78M28 90h44M16 26h68" fill="none"/><path d="M16 26L6 54h22zM84 26L72 54h22z" fill="none" stroke-width="3"/><path d="M4 54h26c0 12-6 16-13 16S4 66 4 54zM70 54h26c0 12-6 16-13 16s-13-4-13-16z" fill="#ffd23f"/>',
  tesoro: '<path d="M12 46c0-22 8-32 20-32h36c12 0 20 10 20 32z" fill="#d99a5b"/><path d="M12 46h76v40H12z" fill="#ff9f1c"/><path d="M42 38h16v20H42z" fill="#ffd23f"/>',
  pulizie: '<path d="M78 6L52 50" fill="none" stroke-width="11"/><path d="M36 42l32 18-14 34H12z" fill="#ffd23f"/><path d="M36 62l-8 30M50 68l-8 26" fill="none"/>',
  ognuno: '<path d="M50 34c28 0 44 10 44 24S78 86 50 86 6 74 6 58s16-24 44-24z" fill="#d99a5b"/><path d="M42 14h18v26H42zM16 44h16v22H16zM68 44h16v22H68z" fill="#fff"/>',
  insieme: '<circle cx="50" cy="50" r="40" fill="#ffd23f"/><path d="M50 50V10a40 40 0 0 1 35 60z" fill="#ff6b57"/><path d="M50 50L15 70" fill="none"/>',
  merenda: '<path d="M12 44c0-20 16-30 38-30s38 10 38 30z" fill="#f2c48d"/><path d="M8 48h84v12H8z" fill="#7fdba0"/><path d="M12 64h76v8c0 10-6 14-14 14H26c-8 0-14-4-14-14z" fill="#f2c48d"/>',
  restituite: '<path d="M50 6v26M38 22l12 12 12-12" fill="none" stroke-width="7"/><path d="M18 52L6 38h34l10 14zM82 52l12-14H60L50 52z" fill="#fff"/><path d="M18 52h64v38H18z" fill="#f2c48d"/>',
  buio: `<path d="M50 8c20 0 32 14 32 30 0 13-8 19-13 28H31c-5-9-13-15-13-28C18 22 30 8 50 8z" fill="#8d7f9c"/><path d="M36 76h28M40 88h20M40 34l20 20M60 34L40 54" fill="none"/>`,
  sorte: `<circle cx="50" cy="50" r="40" fill="#f6c9a0"/><path d="M10 34h80v22H10z" fill="#ff6b57"/><path d="M40 76q10 6 20 0" fill="none"/>`,
  quattro: LUCCHETTO(4), dispetto: LUCCHETTO(2),
  vetrina: '<path d="M22 8h56v68H22z" fill="#fff"/><path d="M50 20l7 14 16 2-12 11 4 16-15-8-15 8 4-16-12-11 16-2z" fill="#ffd23f"/><path d="M10 90h80" fill="none" stroke-width="9"/>',
  cane: `<path d="M26 26C10 22 6 44 10 62c10 2 16-6 18-14zM74 26c16-4 20 18 16 36-10 2-16-6-18-14z" fill="#8a5a33"/><path d="M26 28c6-14 42-14 48 0 6 20 6 36-4 50-8 12-32 12-40 0-10-14-10-30-4-50z" fill="#d99a5b"/><circle cx="39" cy="44" r="4" fill="${X}"/><circle cx="61" cy="44" r="4" fill="${X}"/><path d="M41 58h18l-9 10z" fill="${X}"/><path d="M50 68v6M38 74q12 10 24 0" fill="none"/>`,
  cestino: '<path d="M28 44c0-44 44-44 44 0" fill="none" stroke-width="8"/><path d="M8 42h84L80 90H20z" fill="#d99a5b"/><path d="M34 54v24M50 54v24M66 54v24" fill="none"/>',
  copione: '<path d="M10 10h48v62H10z" fill="#b9a6ff"/><path d="M40 28h50v62H40z" fill="#fff"/><path d="M52 59h26M65 46v26" fill="none" stroke-width="7"/>',
  litigio: '<path d="M6 10h52v34H34L18 58V44H6z" fill="#fff"/><path d="M94 46H46v32h22l16 14V78h10z" fill="#ff6b57"/><path d="M18 27h28M58 62h24" fill="none"/>',
  moneta: '<circle cx="50" cy="50" r="40" fill="#ffd23f"/><circle cx="50" cy="50" r="28" fill="none" stroke-width="4"/><path d="M50 34l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#fff"/>',
  corno: '<path d="M34 20h32c8 28-4 56-36 72 12-22 10-46 4-72z" fill="#e0263c"/><path d="M30 8h40v14H30z" fill="#ffd23f"/>',
  quadrifoglio: '<path d="M52 56c2 16 8 26 20 34" fill="none" stroke-width="8"/><circle cx="34" cy="34" r="19" fill="#4fbf7a"/><circle cx="66" cy="34" r="19" fill="#4fbf7a"/><circle cx="34" cy="62" r="19" fill="#4fbf7a"/><circle cx="66" cy="62" r="19" fill="#4fbf7a"/>',
  gufo: `<path d="M18 12l18 10h28l18-10v44c0 22-14 36-32 36S18 78 18 56z" fill="#8a5a33"/><circle cx="36" cy="44" r="14" fill="#fff"/><circle cx="64" cy="44" r="14" fill="#fff"/><circle cx="37" cy="45" r="5" fill="${X}"/><circle cx="63" cy="45" r="5" fill="${X}"/><path d="M43 60h14l-7 12z" fill="#ffd23f"/>`,
  gatto: '<path d="M16 10l22 16h24l22-16v46c0 22-14 36-34 36S16 78 16 56z" fill="#4a3f55"/><path d="M36 42v12M64 42v12" fill="none" stroke="#ffd23f" stroke-width="10"/><path d="M44 66h12l-6 7z" fill="#ff8fc7"/>',
  sale: `<path d="M30 34h40l10 56H20z" fill="#fff"/><path d="M30 34c0-34 40-34 40 0z" fill="#d9d4e3"/><path d="M42 24v.1M50 18v.1M58 24v.1" fill="none" stroke-width="7"/>${scritta('S', 50, 76, 32)}`,
  silenzio: '<path d="M12 50c10-14 24-16 38-8 14-8 28-6 38 8-10 18-24 24-38 24S22 68 12 50z" fill="#ff6b57"/><path d="M12 50h76" fill="none"/><path d="M43 92V24a7 7 0 0 1 14 0v68z" fill="#f6c9a0"/>',
  occhio: '<path d="M62 62l28 28" fill="none" stroke-width="15"/><circle cx="40" cy="40" r="31" fill="#5ec8f2"/><path d="M22 38q4-16 18-17" fill="none" stroke="#fff"/>',
  lascia: '<path d="M8 50h20v40H8z" fill="#ff9f1c"/><path d="M28 54l18-22V14c0-8 14-8 14 4v24h22c10 0 10 14 2 16 6 4 4 14-3 15 3 6-1 13-7 13H42l-14-6z" fill="#f6c9a0"/>',
  trappola: '<path d="M26 24h48c10 8 14 18 14 32v24c0 6-4 10-10 10H22c-6 0-10-4-10-10V56c0-14 4-24 14-32z" fill="#e0263c"/><path d="M22 8h56v16H22z" fill="#ffd23f"/><path d="M26 46h48v30H26z" fill="#fff"/><path d="M36 54l10 10M46 54L36 64M56 54l10 10M66 54L56 64" fill="none" stroke-width="4"/>',
  armadio: '<path d="M24 86v8M76 86v8" fill="none" stroke-width="8"/><path d="M14 8h72v78H14z" fill="#d99a5b"/><path d="M50 8v78" fill="none"/><path d="M41 44v10M59 44v10" fill="none" stroke-width="7"/>',
  ciabatta: '<path d="M8 62c-2-24 20-38 40-28 12 6 20 12 34 14 14 2 14 26 2 28H18c-6 0-10-6-10-14z" fill="#ff8fc7"/><path d="M8 62c14-14 30-12 40 14" fill="none"/><path d="M12 82h74" fill="none" stroke-width="9"/><circle cx="34" cy="42" r="7" fill="#fff"/>'
};
// le varianti: lo stesso disegno con un segno (un numero, o il fulmine di «subito»)
const bollo = (c, t) => D[c] + `<circle cx="76" cy="76" r="20" fill="#ffd23f"/>${scritta(t, 76, 86, 28)}`, lampo = c => D[c] + '<path d="M80 50L58 78h14l-8 20 28-30H78z" fill="#ffd23f"/>';
Object.assign(D, {
  sbircia5: bollo('sbircia', 5), sistema5: bollo('sistema', 5), occhiata: bollo('sbircia', 1), guardafondo: bollo('sbircia', '↓'), indica3: bollo('indica', 3), contro: bollo('giro', 2), finta: bollo('mescola', '?'),
  sistemaora: lampo('sistema'), mescolaora: lampo('mescola')
});
T.data.nonna = { TIPI, CARTE, BASE, MAZZI, ZAMPA, ESPANSIONI, BUSTE, DISEGNI: Object.fromEntries(Object.entries(D).map(([k, d]) => [k, svg(d)])) };
}
