// Asini volanti: le espansioni (0.65.0). Le carte vere sono quelle di Unicorns of Legend (palio), Dragons (oche), Rainbow Apocalypse (finimondo), Adventures (gita)
// e Christmas Special (natale): chi è chi in docs/espansioni.md, punto 6. Nomi, testi e ambiente nostri, sempre con gli asini.
// Come in asini.js. In più: u 1 = si può usare all'inizio del turno (anche un asino); u 2 = all'inizio del turno succede da solo; o 1 = è una carta con l'oca; a 1 = un Ih‑oh! che non ferma le carte, si gioca in un altro momento
// ANCHE: un'altra copia di una carta del mazzo base
{
const ico = d => `<svg viewBox="0 0 100 100" aria-hidden="true" style="width:1.1em;height:1.1em;display:inline-block;vertical-align:-.18em"><g stroke="#2a0f12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const OCA = ico('<path d="M34 20q-14-10-22 4-2 8 8 10l10-1q2 14-6 26-10 22 14 28 26 8 44-10 10-12 10-30-14 10-34 8-10-2-10-14 2-14-14-21z" fill="#fff"/><path d="M13 22 2 31l17 4z" fill="#ff9a1f"/><path d="M46 64q14 8 28-4" fill="none"/><path d="M44 86v9M60 85v9" stroke="#ff9a1f"/><circle cx="25" cy="24" r="3" fill="#2a0f12" stroke="none"/>');
const PIUMA = ico('<path d="M20 86Q22 34 78 12q12 40-22 60-14 8-28 6z" fill="#fff"/><path d="M12 94Q30 60 66 28M42 58l22-4M34 70l20 1" fill="none"/>');
const DOVE = 'Quando arriva', INIZIO = 'All\'inizio del turno';
const finimondo = chi => `Mandi via <b>tutti i tuoi asini</b> e ne cacci <b>uno da ogni stalla</b>. Poi dal mazzo arriva da te <b>${chi}</b>.`;
T.data.asini.OCA = OCA;
T.data.asini.PIU = {
  palio: {
    n: 'Il palio', d: 'cavalieri, stregoni e Ih‑oh! coi titoli', i: 'asini:cavaliere',
    PICCOLI: ['Paggetto', 'Giullarino', 'Scudierino', 'Trombetta'],
    SOMARI: { sguardia: ['Somaro di guardia', '💂', 3], sfabbro: ['Somaro fabbro', '⚒️', 3], soste: ['Somaro oste', '🍺', 3], snobile: ['Somaro nobile', '🧐', 3] },
    SPECIALI: {
      furioso: ['Asino furioso', '😤', 1, `${DOVE}, <b>cacci un asino</b>. Se cacciano lui, mandi via <b>un altro tuo asino</b>.`, [['caccia', 1]]],
      cantastorie: ['Asino canta\u00ADstorie', '🪕', 1, `${INIZIO} puoi mandarlo <b>nella stalla di un altro</b>: gli <b>prendi un asino</b> e peschi una carta.`, [['bardo']], { u: 1 }],
      eremita: ['Asino eremita', '🕯️', 1, `${INIZIO} puoi mandare via <b>lui</b>: guardi le prime <b>quattro carte</b> del mazzo e ne tieni <b>due</b>.`, [['lui', ['cima', 4, 2]]], { u: 1 }],
      falegname: ['Asino falegname', '🪚', 1, `${DOVE}, puoi scartare una carta: <b>una comodità</b> dal mazzo va subito nella tua stalla.`, [['paga', 1, ['daMazzo', 'comodo', 1]]]],
      stregone: ['Asino stregone', '☠️', 1, `${DOVE}, puoi mandare via <b>quante tue carte vuoi</b> dalla stalla: ne mandi via <b>altrettante degli altri</b>.`, [['altrettante', 0]]],
      vedetta: ['Asino vedetta', '🗼', 1, `${DOVE}, guardi le prime <b>tre carte</b> del mazzo e le rimetti <b>nell'ordine che vuoi</b>.`, [['ordina', 3]]],
      ladro: ['Asino ladro', '🗝️', 1, `${DOVE}, puoi scartare due carte e <b>prendere una carta</b> dalla stalla di un altro.`, [['paga', 2, ['prendiCarta']]]],
      cavaliere: ['Asino cavaliere', '🛡️', 1, `${DOVE}, puoi mandare via <b>una carta</b> di un altro. Finché ce l'hai <b>non puoi prendere niente</b> dalle stalle degli altri.`, [['toglie', 1, 0]]],
      alchimista: ['Asino alchimista', '⚗️', 1, `${DOVE}, puoi scartare una carta: cerchi <b>una mossa</b> nel mazzo e <b>la giochi subito</b>.`, [['paga', 1, ['giocaMossa']]]],
      mercante: ['Asino mercante', '💰', 1, `${DOVE}, puoi dare a uno <b>una tua comodità o un tuo guaio</b>, e prendergliene <b>un'altra</b>.`, [['baratto']]],
      pastore: ['Asino pastore', '🐑', 1, `${INIZIO} puoi <b>non pescare</b>: arriva <b>un asinello</b> dal recinto.`, [['saltaPesca']], { u: 1 }]
    },
    MOSSE: {
      ariete: ['L\'ariete', '🐏', 3, 'Rompi <b>una comodità</b> di un altro, o togli <b>un tuo guaio</b>.', [['spacca', 1]]],
      bandiera: ['Cambio di bandiera', '🚩', 2, 'Scarti <b>due carte</b> e <b>prendi un asino</b> di un altro.', [['scarta', 2], ['prendiAsino']]],
      bando: ['Il bando', '📜', 2, 'Scarti <b>una o due carte</b>: altrettante persone mandano via <b>un loro asino</b>.', [['bando']]],
      fuochi: ['Fuochi d\'artificio', '🎆', 1, '<b>Tutti</b> mandano via un loro asino. Anche tu.', [['tuttiVia']]],
      catena: ['Reazione a catena', '⛓️', 2, 'Cacci <b>un asino</b> di un altro. Chi lo perde può <b>cacciarne uno</b> a sua volta.', [['catena']]],
      cambioguardia: ['Cambio della guardia', '🔔', 1, 'Mandi via <b>un tuo asino</b>: al posto suo ne arriva uno <b>dagli scarti</b>.', [['nero', 1]]]
    },
    IHOH: {
      messere: ['Ih‑oh, messere!', '🎩', 2, 'Fermi la carta che uno sta giocando. Con tutto il rispetto: in cambio <b>pesca una carta</b>.'],
      bifolco: ['Ih‑oh, bifolco!', '🐖', 2, 'Fermi la carta che uno sta giocando. E <b>ne scarta un\'altra</b>.'],
      furfante: ['Ih‑oh, furfante!', '🦝', 2, 'Fermi la carta che <b>uno sta giocando</b>. Vale anche contro un altro Ih‑oh!']
    },
    COMODI: {
      maestro: ['Colpo da maestro', '🎯', 2, 'Quando giochi una mossa, puoi buttare questa e <b>rigiocarla subito</b>.'],
      bisaccia: ['La bisaccia', '👜', 1, 'A fine turno puoi tenere <b>tre carte in più</b>.'],
      ponte: ['Il ponte levatoio', '🏰', 1, 'Se uno caccia un tuo asino, <b>gli peschi una carta</b> dalla mano.']
    },
    GUAI: {
      siesta: ['La siesta', '🛌', 2, 'I tuoi asini speciali <b>non fanno niente</b>.'],
      tregua: ['La tregua', '🕊️', 2, 'Con le tue carte non puoi <b>cacciare né mandare via</b> quelle degli altri.'],
      malocchio: ['Il malocchio', '🧿', 2, `${INIZIO} <b>non peschi</b>. Se finisci il turno senza carte in mano, lo passi a un altro.`]
    }
  },
  oche: {
    n: 'Arrivano le oche', d: 'le carte con l\'oca si cercano e si aiutano tra loro', i: OCA,
    PICCOLI: ['Piumetta', 'Ovetto', 'Beccuccio', 'Pulcino', 'Quaquà', 'Ciuffo'],
    SOMARI: { apprendista: ['Somaro apprendista', '📚', 3], travestito: ['Somaro vestito da oca', '🎭', 3, '', [], { o: 1 }], tatuato: ['Somaro con l\'oca tatuata', '💪', 3, '', [], { o: 1 }], fortunato: ['Somaro fortunato', '🎲', 3] },
    SPECIALI: {
      ocafuriosa: ['Asinoca furiosa', '💥', 1, `${DOVE}, <b>tutti</b> scartano una carta. Anche tu.`, [['tuttiScartano']], { o: 1 }],
      ocagentile: ['Asinoca gentile', '🌼', 1, `${DOVE}, <b>tutti</b> pescano una carta. Anche tu.`, [['tuttiPescano']], { o: 1 }],
      cavalcaoca: ['Asino cavalca\u00ADoca', '🏇', 1, `${DOVE}, puoi spostare <b>una comodità o un guaio</b> da una stalla a un'altra.`, [['trasloco', 0]], { o: 1 }],
      scacciaoche: ['Asino scaccia\u00ADoche', '📯', 1, 'Le carte con l\'oca degli altri <b>non toccano i tuoi asini</b>.', [], { o: 1 }],
      chiamaoche: ['Asino chiama\u00ADoche', '🗣️', 1, `${DOVE}, puoi riprendere dagli scarti <b>una carta con l'oca</b>.`, [['riprendi', 'oca']], { o: 1 }],
      domaoche: ['Asino doma\u00ADoche', '🎪', 1, `${DOVE}, puoi cercare nel mazzo <b>una carta con l'oca</b>.`, [['cerca', 'oca']], { o: 1 }],
      ochetta: ['Asino con l\'ochetta', '🐣', 1, `${DOVE}, <b>peschi una carta</b>.`, [['pesca', 1]], { o: 1 }],
      ocaguardia: ['Asinoca di guardia', '🚨', 1, 'Se lascia la tua stalla, puoi <b>cacciare un asino</b>.', [], { o: 1 }],
      studioso: ['Asino studioso', '📖', 1, `${DOVE}, puoi cercare nel mazzo <b>una mossa</b>.`, [['cerca', 'mossa']]],
      pennuto: ['Pennuto volante', '🐓', 1, `${DOVE}, <b>tutti</b> mandano via una carta dalla loro stalla. Se lo mandano via, <b>ti torna in mano</b>.`, [['tuttiCarta']], { r: 1 }]
    },
    MOSSE: {
      baciooca: ['Bacio dell\'oca', '💞', 3, 'Cerchi <b>una mossa</b> nel mazzo e <b>la giochi subito</b>.', [['giocaMossa']], { o: 1 }],
      piume: ['Oche dapper\u00ADtutto', PIUMA, 2, 'Via <b>tutte le comodità e i guai</b>, di tutti.', [['stallaNuova']], { o: 1 }],
      soffio: ['Soffio dell\'oca', '💨', 3, 'Cacci <b>un asino</b> di un altro.', [['caccia', 1]], { o: 1 }],
      beccata: ['Beccata dell\'oca', '✂️', 3, 'Rompi <b>una comodità</b> di un altro, o togli <b>un tuo guaio</b>.', [['spacca', 1]], { o: 1 }]
    },
    IHOH: { bestiaccia: ['Ih‑oh, bestiaccia!', '👺', 3, 'Fermi la carta che <b>uno sta giocando</b>. Vale anche contro un altro Ih‑oh!'] },
    COMODI: {
      sentinella: ['L\'oca da guardia', '🛎️', 2, 'Gli asini e le comodità degli altri <b>non toccano i tuoi asini</b>. Le mosse sì.', [], { o: 1 }],
      piuma: ['La piuma d\'oca', PIUMA, 3, 'Porta fortuna: i guai nella tua stalla <b>non fanno niente</b>.', [], { o: 1 }],
      uovo: ['L\'uovo d\'oca', '🥚', 2, `${INIZIO} puoi buttarlo: dopo questo turno <b>ne fai un altro</b>.`, [['lui', ['ancora']]], { u: 1, o: 1 }]
    },
    GUAI: {
      stormo: ['Stormo di oche', '🌩️', 2, `${INIZIO} <b>un tuo asino</b> finisce nel mazzo. Poi peschi una carta.`, [['stormo'], ['pesca', 1]], { u: 2, o: 1 }],
      maledizione: ['Male\u00ADdizione dell\'oca', '🕸️', 2, `${INIZIO} <b>scarti una carta</b>.`, [['scarta', 1]], { u: 2, o: 1 }],
      ocadispetto: ['L\'oca dispet\u00ADtosa', '🤪', 1, `${INIZIO} rimetti <b>una carta della mano</b> nel mazzo.`, [['rimetti']], { u: 2, o: 1 }]
    }
  },
  finimondo: {
    n: 'Coccole e finimondo', d: 'asini dolcissimi, e mosse che spazzano via tutto', i: 'asini:totale',
    PICCOLI: ['Margherita', 'Stellina'], ANCHE: ['uragano', 'raffreddato', 'strega', 'cocciuto'],
    SOMARI: { gelato: ['Somaro col gelato', '🍦', 3], coniglio: ['Somaro coniglietto', '🐰', 3] },
    SPECIALI: {
      coccolone: ['Coccolone volante', '🥰', 1, `${DOVE}, <b>tutti</b> mandano via una carta dalla loro stalla. Se lo mandano via, <b>ti torna in mano</b>.`, [['tuttiCarta']], { r: 1 }],
      angelo: ['Asino angelo', '😇', 1, `${INIZIO} puoi mandare via <b>lui</b>: un asino <b>dagli scarti</b> entra nella tua stalla.`, [['lui', ['rinasce']]], { u: 1 }],
      zucchero: ['Asino zucchero\u00ADfilato', '🍭', 1, `${DOVE}, <b>tutti</b> mandano via un loro asino e <b>pescano una carta</b>. Anche tu.`, [['tuttiVia'], ['tuttiPescano']]],
      balia: ['Asino balia', '🧷', 1, `${INIZIO} puoi scartare una carta: arriva <b>un asinello</b> dal recinto.`, [['paga', 1, ['asinello']]], { u: 1 }],
      brillante: ['Asino coi brillan\u00ADtini', '💫', 1, `${DOVE}, puoi mettere subito <b>una comodità</b> dalla mano.`, [['ospite', 'comodo']]],
      girotondo: ['Asino girotondo', '🎠', 1, `${DOVE}, ognuno passa <b>una carta</b> della mano a chi gioca <b>dopo</b>.`, [['girotondo']]],
      minuscolo: ['Asino minuscolo', '🐜', 1, 'Lo possono cacciare <b>solo le mosse</b>.', []],
      becchino: ['Asino becchino', '⚰️', 1, `${INIZIO} puoi mandare via <b>un tuo asino</b> per <b>cacciarne uno</b>.`, [['rinunciaAsino', 0, ['caccia', 1]]], { u: 1 }],
      carestia: ['Asino affamato', '🥣', 1, 'Finché ce l\'hai, a fine turno <b>nessuno</b> può tenere più di <b>due carte</b>. Nemmeno tu.', []],
      pidocchi: ['Asino coi pidocchi', '🦟', 1, `${DOVE}, <b>tutti</b> scartano <b>tutta la mano</b>. Anche tu.`, [['tuttiVuoti']]],
      guerra: ['Asino della guerra', '⚔️', 1, `${DOVE}, scegli chi vuoi: cacci <b>un asino a ognuno</b>. Poi ognuno di loro può <b>cacciarne uno a te</b>.`, [['guerra']]],
      principessa: ['L\'asina prin\u00ADcipessa', '👸', 1, `${DOVE}, scegli chi vuoi: pescano <b>una carta</b> a testa, e tu <b>una per ognuno</b>.`, [['principessa']]],
      zombi: ['Asino zombi', '🧟', 1, `${INIZIO} puoi scartare <b>un asino</b> dalla mano: uno <b>dagli scarti</b> entra nella tua stalla, e il tuo turno finisce.`, [['zombi']], { u: 1 }]
    },
    MOSSE: {
      coccole: ['Attacco di coccole', '🤗', 3, 'Scegli uno: fino a <b>tre suoi asini</b> diventano <b>asinelli</b>.', [['chi', 'asini'], ['coccole']]],
      fiamme: ['Fiamme e scintille', '🔥', 1, finimondo('l\'asino cocciuto'), [['finimondo', 'cocciuto']]],
      luce: ['Pioggia di luce', '🌠', 1, finimondo('l\'asino angelo'), [['finimondo', 'angelo']]],
      starnuti: ['Tempesta di starnuti', '💦', 1, finimondo('l\'asino raffreddato'), [['finimondo', 'raffreddato']]],
      pannolini: ['Invasione di pannolini', '🧺', 1, finimondo('l\'asino balia'), [['finimondo', 'balia']]],
      bufera: ['Bufera di magia', '🔮', 1, finimondo('l\'asino della strega'), [['finimondo', 'strega']]],
      totale: ['Finimondo totale', '☄️', 1, finimondo('l\'asino uragano'), [['finimondo', 'uragano']]],
      nottezombi: ['La notte degli zombi', '🌑', 1, finimondo('l\'asino zombi'), [['finimondo', 'zombi']]],
      occhio: ['Occhio per occhio', '👁️', 2, 'Mandi via <b>quante tue carte vuoi</b> dalla stalla: ne mandi via <b>altrettante degli altri</b>.', [['altrettante', 1]]],
      incomune: ['Asini in comune', '🎁', 2, '<b>Un asino da ogni stalla</b>, lo scegli tu: si mescolano e si ridanno <b>a caso</b>.', [['incomune']]],
      ninna: ['Ninna nanna', '🌛', 3, 'Uno, chi vuoi tu, <b>salta il prossimo turno</b>.', [['chi', 'tutti'], ['ninna']]],
      quattro: ['I quattro del finimondo', '🌋', 1, 'Mandi via <b>quattro tuoi asini</b>: dal mazzo ne prendi <b>quattro</b> per la tua stalla.', [['quattro']]]
    },
    IHOH: { grazie: ['Ih‑oh, grazie!', '🙏', 3, 'Fermi la carta che uno sta giocando. Poi <b>pescate una carta tutti e due</b>.'] },
    COMODI: {
      dolcetti: ['Dolcetti per tutti', '🧁', 1, 'Le tue comodità <b>valgono per tutti</b>.'],
      zuccherini: ['Gli zuccherini', '🍬', 3, `${INIZIO} puoi pescare <b>tre carte</b>. Poi però il tuo turno finisce.`, [['zuccherini']], { u: 1 }],
      consegna: ['Consegna speciale', '📮', 2, `${INIZIO} puoi far arrivare <b>un asinello</b> dal recinto. Poi però <b>non giochi</b>.`, [['consegna']], { u: 1 }]
    },
    GUAI: { zoccoli: ['Zoccoli piccoli', '👣', 2, 'A fine turno puoi tenere al massimo <b>tre carte</b>.'] }
  },
  gita: {
    n: 'In gita', d: 'campeggio e mare: carte a due scelte, canna da pesca, retino e razzo', i: 'asini:campeggio',
    PICCOLI: ['Girino', 'Ghianda', 'Mozzo', 'Savana'],
    SOMARI: { entusiasta: ['Somaro entusiasta', '🤩', 3], campeggio: ['Somaro in campeggio', '⛺', 3], palestra: ['Somaro da palestra', '🧗', 3], marinaio: ['Somaro marinaio', '⚓', 3] },
    SPECIALI: {
      elastico: ['Asino con l\'elastico', '🤸', 1, 'Se lo mandano via, scegli: togli <b>un tuo guaio</b>, o lui <b>ti torna in mano</b>.', []],
      capitano: ['Asino capitano', '⛵', 1, `${DOVE}, scegli: prendi <b>un asinello</b> di un altro, o metti <b>un somaro</b> dagli scarti.`, [['bivio', 0]]],
      spericolato: ['Asino spericolato', '🚵', 1, `${INIZIO} <b>peschi una carta</b>. Ma i somari <b>non entrano</b> nella tua stalla.`, [['pesca', 1]], { u: 2 }],
      senzapaura: ['Asino senza paura', '🦁', 1, 'Se lo mandano via, puoi riprendere <b>un Ih‑oh!</b> dagli scarti.', []],
      sirena: ['Asino sirenetto', '🧜', 1, 'Se lo mandano via, scegli: peschi <b>due carte</b>, o metti <b>un somaro</b> dalla mano.', []],
      lenza: ['Asino con la lenza', '🐟', 1, `${DOVE}, puoi guardare la mano di uno e <b>prendere una carta</b>.`, [['chi', 'mano', 0], ['sbircia']]],
      baro: ['Asino baro', '🃏', 1, `${DOVE}, scegli: scarti la mano e peschi <b>tre carte</b>, o <b>scambi la mano</b> con uno.`, [['bivio', 0]]],
      corsaro: ['Asino corsaro', '🦜', 1, `${DOVE}, scegli: prendi <b>una comodità</b> di un altro, o gli dai <b>un tuo guaio</b>.`, [['bivio', 0]]],
      lupomare: ['Asino lupo di mare', '🌊', 1, `${DOVE}, scegli: gli altri scartano <b>una carta</b>, o tu <b>ne peschi una</b>.`, [['bivio', 0]]],
      clandestino: ['Asino clande\u00ADstino', '🧳', 1, `${DOVE}, puoi pescare una carta e farla vedere: se è un asino, una comodità o un guaio, <b>va nella tua stalla</b>.`, [['clandestino']]],
      esploratore: ['Asino esplora\u00ADtore', '🧭', 1, `${INIZIO} puoi scartare una carta e togliere <b>un tuo guaio</b>.`, [['paga', 1, ['viaGuaio']]], { u: 1 }],
      vagabondo: ['Asino vagabondo', '🥾', 1, `${INIZIO} puoi scartare una carta e <b>pescarne una</b> dalla mano di un altro.`, [['paga', 1, ['daMano']]], { u: 1 }]
    },
    MOSSE: {
      lampada: ['La torcia', '🔦', 2, 'Scegli: mandi via <b>una tua carta e una degli altri</b>, o una carta <b>dagli scarti</b> va nella tua stalla.', [['bivio', 1]]],
      metal: ['Il metal detector', '🧲', 2, 'Scegli: peschi <b>tre carte</b> e ne scarti una, o <b>ne riprendi una</b> dagli scarti.', [['bivio', 1]]],
      mappa: ['La mappa', '🗺️', 2, 'Scegli: scarti <b>tre carte</b> e giochi ancora, o <b>scambi un asino</b> con uno.', [['bivio', 1]]],
      parlantina: ['La parlantina', '💬', 2, 'Scegli: <b>vedi le mani</b> di tutti, o ognuno <b>ti dà una carta</b>.', [['bivio', 1]]],
      colpo: ['Colpo al recinto', '🕵️', 1, 'Scarti <b>due carte</b>: arrivano <b>due asinelli</b> dal recinto.', [['scarta', 2], ['asinello'], ['asinello']]],
      pala: ['La pala', '⛏️', 2, 'Scegli: <b>un asino dagli scarti</b> entra nella tua stalla, o ne riprendi <b>due in mano</b>.', [['bivio', 1]]]
    },
    IHOH: {
      capitan: ['Ih‑oh, capitano!', '🚢', 2, 'Fermi la carta che <b>uno sta giocando</b>. Vale anche contro un altro Ih‑oh!'],
      canna: ['La canna da pesca', '🎣', 2, 'Quando uno prende una carta <b>dalla stalla di un altro</b>, la prendi tu.', [], { a: 1 }],
      retino: ['Il retino', '🥅', 2, 'Quando una carta sta per <b>andare via da una stalla</b>, la prendi in mano tu.', [], { a: 1 }],
      razzo: ['Il razzo', '🎇', 1, 'Nel tuo turno, senza che ti costi niente: uno, al suo prossimo turno, <b>salta l\'inizio e non pesca</b>.', [['chi', 'tutti'], ['razzo']], { a: 1 }]
    },
    COMODI: {
      falo: ['Il falò', '🏕️', 1, `${INIZIO} puoi mandare via <b>un tuo asino</b> e pescare <b>tre carte</b>.`, [['rinunciaAsino', 0, ['pesca', 3]]], { u: 1 }],
      buca: ['La buca', '🕳️', 1, `${INIZIO} puoi buttarla e <b>prendere un asino</b> di un altro.`, [['lui', ['prendiAsino']]], { u: 1 }],
      stivali: ['Gli stivali', '👢', 1, `${INIZIO} puoi pescare <b>dalla mano di un altro</b> invece che dal mazzo.`, [['stivali']], { u: 1 }],
      soccorso: ['Il pronto soccorso', '⛑️', 1, 'Se un tuo asino sta per andare via, puoi scartare <b>due carte</b>: resta.']
    },
    GUAI: {
      sveglia: ['La sveglia rotta', '⏰', 1, 'Non puoi usare quello che si usa <b>all\'inizio del turno</b>.'],
      zaino: ['Lo zaino bucato', '🎒', 1, 'Ogni volta che <b>peschi</b>, scarti una carta. Se finisci il turno senza carte in mano, lo passi a un altro.'],
      macchia: ['La macchia nera', '⚫', 1, 'Finché hai <b>un somaro</b> nella stalla non puoi vincere.'],
      inmare: ['Asino in mare!', '🆘', 1, 'Ogni volta che un tuo asino <b>va via</b>, scarti una carta.']
    }
  },
  natale: {
    n: 'Natale nella stalla', d: 'regali, maglioni e un panettone che non vuole nessuno', i: 'asini:babbo',
    PICCOLI: ['Zenzero', 'Pacchetto', 'Campanello'],
    SOMARI: { maglione: ['Somaro col maglione', '🧶', 2], karaoke: ['Somaro al karaoke', '🎤', 2], infreddolito: ['Somaro infred\u00ADdolito', '🥶', 2], abbuffato: ['Somaro abbuffato', '🍫', 2] },
    SPECIALI: {
      festoso: ['Festoso volante', '🎉', 1, `${DOVE}, puoi pescare <b>una carta</b> dalla mano di un altro. Se lo mandano via, <b>ti torna in mano</b>.`, [['daMano']], { r: 1 }],
      babau: ['Babau volante', '👹', 1, `${DOVE}, puoi prendere <b>un asinello</b> di un altro. Se lo mandano via, <b>ti torna in mano</b>.`, [['prendiPiccolo']], { r: 1 }],
      neve: ['Asino di neve', '☃️', 1, `${INIZIO} <b>peschi una carta</b>. Se cacci o prendi una carta di un altro, <b>si scioglie</b>.`, [['pesca', 1]], { u: 2 }],
      spiaregali: ['Asino spia\u00ADregali', '🎀', 1, `${INIZIO} puoi guardare le prime <b>due carte</b> del mazzo e rimetterle <b>nell'ordine che vuoi</b>.`, [['ordina', 2]], { u: 1 }],
      folletto: ['Asino folletto', '🧝', 1, `${INIZIO}, se hai al massimo <b>quattro asini</b>, <b>peschi una carta</b>.`, [['pesca', 1]], { u: 2 }],
      babbo: ['Asino Babbo Natale', '🎅', 1, `${DOVE}, guardi le prime <b>due carte</b> del mazzo: una la tieni, l'altra <b>la regali</b>.`, [['babbo']]],
      schiaccianoci: ['Asino schiaccia\u00ADnoci', '🥜', 1, 'I tuoi <b>asinelli</b> non si possono cacciare, prendere né mandare via.', []],
      ritardatario: ['Asino ritarda\u00ADtario', '🛍️', 1, `${DOVE}, puoi scartare una carta: guardi le prime <b>tre</b> del mazzo, <b>ne tieni una</b> e scarti le altre.`, [['paga', 1, ['cima', 3, 1]]]],
      riciclone: ['Asino riciclone', '♻️', 1, `${DOVE}, puoi spostare <b>un tuo guaio</b> nella stalla di un altro.`, [['riciclo']]],
      innevato: ['Asino innevato', '❄️', 1, 'Ogni volta che <b>una comodità</b> entra nella tua stalla, peschi una carta.', []],
      zampognaro: ['Asino zampo\u00ADgnaro', '🎶', 1, 'Chi ti dice <b>Ih‑oh!</b> ti dà <b>una carta</b> dalla mano.', []]
    },
    MOSSE: {
      scontrino: ['Lo scontrino del regalo', '🧾', 2, 'Dai a uno <b>una carta della tua stalla</b>, e gli peschi <b>una carta</b> dalla mano.', [['scontrino']]],
      brindisi: ['Il brindisi', '🥂', 2, 'Scarti <b>quante carte vuoi</b>, ne peschi altrettante e <b>giochi ancora</b>.', [['brindisi'], ['ancora']]],
      sfortuna: ['Fortuna nella sfortuna', '🌟', 2, 'Mandi via <b>una tua carta</b>: <b>una comodità</b> dagli scarti va nella tua stalla.', [['rinuncia', 1, ['rinasce', 'comodo']]]]
    },
    IHOH: { auguri: ['Ih‑oh, auguri!', '🔔', 2, 'Fermi la carta che uno sta giocando, e <b>peschi una carta</b>.'] },
    COMODI: {
      zenzero: ['Stalla di pan di zenzero', '🍪', 1, 'Ogni volta che <b>un asino</b> entra nella tua stalla, peschi una carta.'],
      maglionenonna: ['Il maglione della nonna', '🧥', 1, 'I tuoi asini <b>non si possono prendere</b>.']
    },
    GUAI: {
      rovinata: ['Festa rovinata', '🚫', 1, 'Nella tua stalla <b>non entrano</b> asini speciali.'],
      cattivi: ['La lista dei cattivi', '📝', 1, 'Ogni volta che cacci o prendi una carta di un altro, <b>scarti una carta</b>.'],
      corna: ['Corna da renna', '🦌', 1, 'I tuoi asini sembrano renne: <b>non puoi vincere</b>, ma le carte che parlano di asini non li toccano.'],
      panettone: ['Il panettone avanzato', '🍞', 1, 'Finché ce l\'hai <b>non puoi vincere</b>.']
    }
  }
};
}
