{
// In punta di piedi: le caselle, i passi e le carte (games/punta.js). La scatola vera è in docs/espansioni.md, punto 1: 64 carte e 21 dischetti, contati sul foglio ufficiale
const svg = d => `<svg viewBox="0 0 100 100" fill="none" stroke="#2a0f14" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const LAMPADA = '<path d="M50 8c-20 0-32 14-32 30 0 12 7 18 12 26v8h40v-8c5-8 12-14 12-26 0-16-12-30-32-30z" fill="#ffd23f"/><path d="M34 82h32M40 93h20"/>';
T.data.punta = {
  // le caselle da 1 a 18, poi il letto. Un numero: quante carte si pescano; N: ci si sveglia la nonna. Al buio è il lato calmo della scatola vera
  // (contato sulla foto del foglio); con la luce è nostro, perché quel lato non si legge: più nonne e meno carte
  BUIO: [4, 3, 2, 3, 4, 'N', 3, 2, 2, 2, 3, 'N', 3, 2, 1, 'N', 1, 0], LUCE: [2, 3, 'N', 2, 1, 3, 'N', 1, 2, 'N', 1, 2, 0, 'N', 2, 1, 'N', 0],
  LETTO: 19, TORNA: 10,   // chi passa il letto senza fermarsi riparte da qui
  // i passi: un numero; o3: tre passi oppure la luce; g2: prima la luce, poi due passi; sorpasso; gatto (dieci, fuori dal mazzetto finché non si giocano)
  PASSI: ['1', '2', '3', '4', '5', 'o1', 'o3', 'o5', 'g2', 'g4', 'sorpasso'], GATTI: 10,
  PIGIAMI: ['orange', 'mint', 'sky', 'coral', 'pink', 'lemon'],   // orso, rana, panda, volpe, coniglio, tigre
  // nome, cosa fa, colore, quante (i disegni: js/disegni/nonna.js)
  CARTE: {
    camomilla: ['Camomilla', 'Tienila! Se finisci dalla nonna ti salva, e resti dove sei.', 'lemon', 2],
    silenzio: ['Annulla', 'Tienila! Quando un altro gioca una carta, la annulli. Anche un altro Annulla.', 'lemon', 5],
    passetto: ['Un passetto', 'Vai avanti di uno, invece di girare un passo.', 'mint', 4],
    doppio: ['Doppio passo', 'Giri due passi e li sommi. Il resto che c\'è scritto non conta.', 'mint', 3],
    scatto: ['Scatto', 'Giri passi finché esce un 4 o un 5. Fai solo quello.', 'mint', 2],
    piano: ['Piano piano', 'Giri un passo: se è 1, 2 o 3 lo fai, e giochi un altro turno. Se no resti fermo.', 'mint', 2],
    fondo: ['Passo dal fondo', 'Giri l\'ultimo passo del mazzetto invece del primo.', 'mint', 2],
    rifallo: ['Rifallo', 'Fai anche tu l\'ultimo passo uscito, invece di girarne uno.', 'mint', 4],
    fermo: ['Fermo lì', 'Non ti muovi: peschi tre carte e hai finito.', 'orange', 2],
    cinque: ['Fino a cinque', 'Peschi carte finché ne hai cinque in mano.', 'orange', 2],
    scopri: ['Scopri 1', 'Il prossimo passo si gira, e lo vedono tutti.', 'sky', 2],
    scopri3: ['Scopri 3', 'I prossimi tre passi si girano, e li vedono tutti.', 'sky', 4],
    ordina: ['Riordina 2', 'Vedi solo tu i prossimi due passi, e decidi quale viene prima. Anche quando non tocca a te.', 'lilac', 4],
    luce: ['Luce', 'Accendi o spegni la luce: cambiano tutte le caselle. Anche quando non tocca a te.', 'lilac', 4],
    mescola: ['Mescola', 'Mescoli i passi. Anche quando non tocca a te.', 'lilac', 2],
    sotto: ['Scambia', 'Il primo e l\'ultimo passo si scambiano. Anche quando non tocca a te.', 'lilac', 2],
    gatto: ['Metti il gatto', 'Nascondi un gatto tra i passi, dove vuoi. Chi lo gira finisce dalla nonna. Anche quando non tocca a te.', 'coral', 6],
    biscotto: ['Biscotto', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4], torta: ['Torta', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4], gelato: ['Gelato', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4]
  },
  LAMPADA: svg(LAMPADA)
};
}
