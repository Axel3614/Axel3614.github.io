// Asini volanti (0.64.0): le carte. Meccanica di Unstable Unicorns, l'edizione coi diamanti (docs/espansioni.md, punto 6); nomi, testi e ambiente nostri.
// carta: nome, disegno, quante, cosa fa, passi (games/asini.js, OP). Gli asini in più hanno: s 1 = mulo; r 1 = volante (torna in mano)
T.data.asini = {
  // gli asinelli: uno a testa all'inizio, gli altri nel recinto. Non stanno mai in mano né negli scarti
  PICCOLI: ['Briciola', 'Nocciola', 'Fagiolo', 'Pulce', 'Biscotto', 'Zucchina', 'Oliva', 'Cannella', 'Ravanello', 'Popcorn', 'Gnocco', 'Lenticchia', 'Mirtillo'],
  // i somari: non fanno niente, ma occupano un posto
  SOMARI: {
    pigro: ['Somaro pigro', '😴', 3], goloso: ['Somaro goloso', '🍏', 3], curioso: ['Somaro curioso', '🔍', 3], peloso: ['Somaro peloso', '🧸', 3], furbo: ['Somaro furbo', '😏', 3], timido: ['Somaro timido', '🙈', 3], canterino: ['Somaro canterino', '🎵', 3],
    mulo: ['Il mulo', '🧱', 1, '', [], { s: 1 }]
  },
  // gli asini speciali: fanno qualcosa quando arrivano, o finché stanno nella stalla
  SPECIALI: {
    ruffiano: ['Mulo ruffiano', '💋', 1, 'Quando arriva, puoi prendere <b>una comodità</b> di un altro.', [['prendiComodo']], { s: 1 }],
    ficcanaso: ['Asino ficcanaso', '👃', 1, 'Quando arriva, puoi pescare <b>una carta</b> dalla mano di un altro.', [['daMano']]],
    dispetto: ['Dispettoso volante', '😈', 1, 'Quando arriva, puoi far scartare <b>una carta</b> a uno. Se lo mandano via, <b>ti torna in mano</b>.', [['faiScartare', 1]], { r: 1 }],
    guardiano: ['Asino guardiano', '🛡️', 1, 'Se cacciano un tuo asino, puoi mandare via <b>lui al posto suo</b>.', []],
    mangiatutto: ['Asino mangia\u00ADtutto', '🍽️', 1, 'Quando arriva, puoi rompere <b>una comodità</b> di un altro, o togliere <b>un tuo guaio</b>.', [['spacca', 0]]],
    elegante: ['Mulo elegante', '🎩', 1, 'Quando arriva, puoi cercare nel mazzo <b>una comodità</b>.', [['cerca', 'comodo']], { s: 1 }],
    nero: ['Asino di mezza\u00ADnotte', '🌙', 1, 'Quando arriva, puoi mandare via <b>un tuo asino</b>: al posto suo ne arriva uno <b>dagli scarti</b>.', [['nero']]],
    uragano: ['Asino uragano', '🌪️', 1, 'Quando arriva, <b>tutti</b> mandano via un loro asino. Anche tu.', [['tuttiVia']]],
    asinone: ['Asinone', '🍔', 1, 'Vale <b>due asini</b>. Finché ce l\'hai non puoi dire <b>Ih‑oh!</b>', []],
    ingordo: ['Ingordo volante', '🍗', 1, 'Quando arriva, <b>peschi una carta</b>. Se lo mandano via, <b>ti torna in mano</b>.', [['pesca', 1]], { r: 1 }],
    raffreddato: ['Asino raffred\u00ADdato', '🤧', 1, 'Quando arriva, <b>tutti</b> scartano una carta. Anche tu.', [['tuttiScartano']]],
    mago: ['Mago volante', '✨', 1, 'Quando arriva, puoi riprendere <b>una mossa</b> dagli scarti. Se lo mandano via, <b>ti torna in mano</b>.', [['riprendi', 'mossa']], { r: 1 }],
    strega: ['Asino della strega', '🧙', 1, 'Nessuna <b>mossa</b> può cacciarlo.', []],
    reale: ['Generale volante', '🎖️', 1, 'Quando arriva, puoi riprendere <b>un asino</b> dagli scarti. Se lo mandano via, <b>ti torna in mano</b>.', [['riprendi', 'asino']], { r: 1 }],
    mamma: ['Mamma asina', '🍼', 1, 'Quando arriva, porta con sé <b>un asinello</b> dal recinto.', [['asinello']]],
    pescatore: ['Asino pescatore', '🎣', 1, 'Quando arriva, puoi far tornare in mano <b>una carta</b> dalla stalla di un altro.', [['inMano', 0]]],
    igienista: ['Mulo pulito', '🧼', 1, 'Quando arriva, manda via <b>tutti i tuoi guai</b>.', [['viaGuai']], { s: 1 }],
    fantasma: ['Asino fantasma', '👻', 1, 'Quando arriva, puoi scartare <b>due asini</b> dalla mano: uno <b>dagli scarti</b> entra nella tua stalla.', [['fantasma']]],
    regina: ['La regina asina', '👑', 1, 'Finché ce l\'hai, i <b>somari</b> non entrano nelle stalle degli altri.', []],
    ospite: ['Asino ospitale', '🌈', 1, 'Quando arriva, puoi mettere subito <b>un somaro</b> dalla mano.', [['ospite']]],
    bullo: ['Asino prepotente', '🥊', 1, 'All\'inizio del turno puoi <b>cacciare un asino</b>. Poi però il tuo turno finisce.', []],
    rubacuori: ['Asino rubacuori', '💘', 1, 'Quando arriva, puoi scartare una carta e <b>prendere un asino</b> di un altro. Se lui va via, quello torna a casa.', [['paga', 1, ['prendiAsino', 'cuore']]]],
    guastafeste: ['Mulo combina\u00ADguai', '💣', 1, 'Quando arriva, puoi cercare nel mazzo <b>un guaio</b>.', [['cerca', 'guaio']], { s: 1 }],
    squalo: ['Asino squalo', '🦈', 1, 'Quando arriva, puoi mandare via <b>lui</b> per <b>cacciare un asino</b>.', [['squalo']]],
    vendetta: ['Asino vendicativo', '💢', 1, 'Se lo mandano via, puoi <b>cacciare un asino</b>.', []],
    lampo: ['Lampo volante', '⚡', 1, 'Quando arriva, puoi riprendere <b>un Ih‑oh!</b> dagli scarti. Se lo mandano via, <b>ti torna in mano</b>.', [['riprendi', 'ihoh']], { r: 1 }],
    gran: ['Il gran mulo', '🏔️', 1, 'Quando arriva, puoi cercare nel mazzo <b>un mulo</b>.', [['cerca', 'mulo']], { s: 1 }],
    pannocchia: ['Asino pannocchia', '🌽', 1, 'Quando arriva, peschi <b>due carte</b> e ne scarti <b>una</b>.', [['pesca', 2], ['scarta', 1]]],
    indovino: ['Asino indovino', '🔮', 1, 'Quando arriva, guardi le prime <b>tre carte</b> del mazzo e ne tieni una.', [['indovino']]],
    cocciuto: ['Asino cocciuto', '✊', 1, 'Se lo mandano via, puoi scartare <b>una carta</b>: lui resta.', []]
  },
  // gli asini d'oro: stanno sul podio, li muove il dado. Non si cacciano, non si mandano via, non tornano in mano: si possono solo rubare
  ORO: {
    oro: ['Asino d\'oro', '🥇', 1, 'Quando arriva, puoi scartare una carta e <b>pescarne tre</b>.', [['paga', 1, ['pesca', 3]]]],
    rubino: ['Asino di rubino', '🌹', 1, 'Quando arriva, puoi riprendere <b>una carta</b> dagli scarti.', [['riprendi', '*']]],
    zaffiro: ['Asino di zaffiro', '💎', 1, 'Quando arriva, puoi pescare <b>una carta</b> dalla mano di un altro.', [['daMano']]],
    smeraldo: ['Asino di smeraldo', '💚', 1, 'Quando arriva, puoi far scartare <b>due carte</b> a uno.', [['faiScartare', 2]]]
  },
  MOSSE: {
    calcio: ['Calcio all\'indietro', '🦵', 3, '<b>Una carta</b> dalla stalla di un altro gli torna in mano. Poi lui ne <b>scarta una</b>.', [['inMano', 1, 1]]],
    sbircia: ['Sbirciatina', '👀', 1, 'Guardi la mano di uno e <b>prendi una carta</b>.', [['chi', 'mano'], ['sbircia']]],
    fortuna: ['Colpo di fortuna', '🍀', 2, 'Peschi <b>due carte</b>, ne scarti <b>tre</b>, e poi <b>giochi ancora</b>.', [['pesca', 2], ['scarta', 3], ['ancora']]],
    folata: ['Folata di vento', '🍃', 2, '<b>Una carta da ogni stalla</b>, anche dalla tua, torna in mano. Le scegli tu.', [['folata']]],
    fieno: ['Fieno fresco', '🌾', 1, 'Peschi <b>tre carte</b> e ne scarti <b>una</b>.', [['pesca', 3], ['scarta', 1]]],
    bacio: ['Bacio sul muso', '😘', 1, '<b>Un asino dagli scarti</b> entra nella tua stalla.', [['rinasce']]],
    pulizie: ['Grandi pulizie', '🧹', 1, 'Tutti scartano <b>una carta</b>. Gli scarti tornano <b>nel mazzo</b>.', [['tuttiScartano'], ['rimescola']]],
    trasloco: ['Il trasloco', '📦', 2, 'Sposti <b>una comodità o un guaio</b> da una stalla a un\'altra.', [['trasloco']]],
    nuova: ['Stalla nuova', '🏠', 1, 'Via <b>tutte le comodità e i guai</b>, di tutti. Gli scarti tornano <b>nel mazzo</b>.', [['stallaNuova'], ['rimescola']]],
    daCapo: ['Tutto da capo', '🔄', 1, 'La tua mano e gli scarti tornano nel mazzo. Peschi <b>cinque carte</b>.', [['daCapo']]],
    martello: ['Colpo di martello', '🔨', 1, 'Rompi <b>una comodità</b> di un altro, o togli <b>un tuo guaio</b>.', [['spacca', 1]]],
    due: ['Due per uno', '⚖️', 2, 'Mandi via <b>una tua carta</b> dalla stalla: ne mandi via <b>due degli altri</b>.', [['rinuncia', 1, ['toglie', 2]]]],
    cambio: ['Facciamo cambio', '🤝', 2, 'Scambi <b>tutta la mano</b> con un altro.', [['chi', 'tutti'], ['cambio']]],
    fuori: ['Fuori dalla stalla!', '🚪', 3, 'Cacci <b>un asino</b> di un altro.', [['caccia', 1]]],
    scambio: ['Scambio di asini', '🔁', 2, 'Dai un tuo asino a uno e <b>ne prendi uno suo</b>.', [['chi', 'scambio'], ['scambio']]]
  },
  // si giocano fuori turno, contro qualsiasi carta
  IHOH: {
    ihoh: ['Ih‑oh!', '📢', 14, 'Un raglio, e fermi la carta che <b>uno sta giocando</b>. Vale anche contro un altro Ih‑oh!'],
    granraglio: ['Il gran raglio', '🎺', 1, 'Come Ih‑oh!, ma <b>nessuno può fermarlo</b>.']
  },
  // comodità e guai restano nella stalla. u: si usa all'inizio del turno
  COMODI: {
    mele: ['Il sacco di mele', '🍎', 1, 'All\'inizio del turno puoi mandare via <b>una tua carta</b> dalla stalla e <b>pescarne due</b>.', [['rinuncia', 0, ['pesca', 2]]], { u: 1 }],
    carote: ['Le carote', '🥕', 3, 'All\'inizio del turno puoi scartare una carta e <b>pescarne una</b>.', [['paga', 1, ['pesca', 1]]], { u: 1 }],
    piani: ['Stalla a due piani', '🏘️', 1, 'Nel tuo turno puoi giocare <b>due carte</b>.'],
    petardo: ['Il petardo', '🧨', 2, 'All\'inizio del turno puoi mandare via <b>una tua carta</b> dalla stalla e <b>una degli altri</b>.', [['rinuncia', 0, ['toglie', 1]]], { u: 1 }],
    coperta: ['La coperta', '🧣', 1, 'I tuoi asini <b>non si possono cacciare</b>.'],
    lazo: ['Il lazo', '🤠', 1, 'All\'inizio del turno puoi scartare <b>tre carte</b> e <b>prendere un asino</b> di un altro.', [['paga', 3, ['prendiAsino']]], { u: 1 }],
    letame: ['Cannone di letame', '💩', 3, 'All\'inizio del turno puoi scartare <b>due carte</b> e <b>cacciare un asino</b>.', [['paga', 2, ['caccia', 1]]], { u: 1 }],
    tappi: ['Tappi nelle orecchie', '🙉', 2, 'Le carte che giochi <b>non si fermano</b> con Ih‑oh!']
  },
  GUAI: {
    ortiche: ['Le ortiche', '🌿', 1, 'Ogni volta che un asino <b>entra o esce</b> dalla tua stalla, scarti una carta.'],
    letargo: ['Il pisolino', '💤', 1, 'I tuoi asini speciali <b>non fanno niente</b>.'],
    tetto: ['Il tetto che perde', '☔', 1, 'Non puoi giocare <b>comodità</b>.'],
    telecamera: ['La telecamera', '📹', 1, '<b>Tutti vedono</b> le carte che hai in mano.'],
    zebra: ['Vestiti da zebra', '🦓', 1, 'I tuoi asini sembrano zebre: <b>non puoi vincere</b>, ma le carte che parlano di asini non li toccano.'],
    veterinario: ['Il veterinario', '💉', 1, 'All\'inizio del turno mandi via <b>un tuo asino</b> e peschi una carta.'],
    gola: ['Il mal di gola', '🤒', 1, 'Non puoi dire <b>Ih‑oh!</b>'],
    stretta: ['Stalla stretta', '📏', 1, 'Ci stanno al massimo <b>cinque asini</b>.']
  }
};
