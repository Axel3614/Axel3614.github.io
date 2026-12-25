{
// In punta di piedi: le caselle, i passi e le carte (games/punta.js). La scatola vera è in docs/espansioni.md, punto 1: 64 carte e 21 dischetti, contati sul foglio ufficiale
const D = T.data.nonna.DISEGNI, svg = d => `<svg viewBox="0 0 100 100" fill="none" stroke="#2a0f14" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const piede = (x, y, c, m = 1) => `<g transform="translate(${x} ${y}) scale(${m})" stroke-width="${6 / m}"><path d="M-15-2c0-26 30-26 30 0 0 11-5 14-5 26 0 16-20 16-20 0 0-12-5-15-5-26z" fill="${c}"/></g>`;
const scritta = (t, x, y, m) => `<text x="${x}" y="${y}" font-size="${m}" font-weight="800" text-anchor="middle" fill="#2a0f14" stroke="none">${t}</text>`;
const LAMPADA = '<path d="M50 8c-20 0-32 14-32 30 0 12 7 18 12 26v8h40v-8c5-8 12-14 12-26 0-16-12-30-32-30z" fill="#ffd23f"/><path d="M34 82h32M40 93h20"/>';
const GATTO = '<path d="M18 44V14l18 14h28l18-14v30c0 26-14 42-32 42S18 70 18 44z" fill="#6b5bd0"/><circle cx="37" cy="48" r="6" fill="#ffd23f"/><circle cx="63" cy="48" r="6" fill="#ffd23f"/><path d="M50 60v6M40 72q5 4 10-6 5 10 10 6M8 56l14 2M8 70l14-3M92 56l-14 2M92 70l-14-3"/>';
T.data.punta = {
  // le caselle da 1 a 18, poi il letto. Un numero: quante carte si pescano; N: ci si sveglia la nonna. Al buio è il lato calmo della scatola vera
  // (contato sulla foto del foglio); con la luce è nostro, perché quel lato non si legge: più nonne e meno carte
  BUIO: [4, 3, 2, 3, 4, 'N', 3, 2, 2, 2, 3, 'N', 3, 2, 1, 'N', 1, 0], LUCE: [2, 3, 'N', 2, 1, 3, 'N', 1, 2, 'N', 1, 2, 0, 'N', 2, 1, 'N', 0],
  LETTO: 19, TORNA: 10,   // chi passa il letto senza fermarsi riparte da qui
  // i passi: un numero; o3: tre passi oppure la luce; g2: prima la luce, poi due passi; sorpasso; gatto (dieci, fuori dal mazzetto finché non si giocano)
  PASSI: ['1', '2', '3', '4', '5', 'o1', 'o3', 'o5', 'g2', 'g4', 'sorpasso'], GATTI: 10,
  PIGIAMI: [['🐻', 'orange'], ['🐸', 'mint'], ['🐼', 'sky'], ['🦊', 'coral'], ['🐰', 'pink'], ['🐯', 'lemon']],
  // nome, cosa fa, colore, quante, disegno
  CARTE: {
    camomilla: ['Camomilla', 'Tienila! Se finisci dalla nonna ti salva, e resti dove sei.', 'lemon', 2, D.camomilla],
    silenzio: ['Annulla', 'Tienila! Quando un altro gioca una carta, la annulli. Anche un altro Annulla.', 'lemon', 5, D.silenzio],
    passetto: ['Un passetto', 'Vai avanti di uno, invece di girare un passo.', 'mint', 4, svg(piede(50, 38, '#fff8ef', 1.7) + scritta('1', 50, 52, 38))],
    doppio: ['Doppio passo', 'Giri due passi e li sommi. Il resto che c\'è scritto non conta.', 'mint', 3, svg(piede(26, 32, '#fff8ef', 1.35) + piede(74, 46, '#fff8ef', 1.35) + scritta('+', 50, 62, 40))],
    scatto: ['Scatto', 'Giri passi finché esce un 4 o un 5. Fai solo quello.', 'mint', 2, svg('<path d="M58 6L20 56h24l-8 38 42-54H52z" fill="#ffd23f"/>')],
    piano: ['Piano piano', 'Giri un passo: se è 1, 2 o 3 lo fai, e giochi un altro turno. Se no resti fermo.', 'mint', 2, svg('<path d="M10 78h76c6 0 8-6 4-10l-8-8" /><circle cx="46" cy="50" r="28" fill="#ff9f43"/><path d="M46 50m-14 0a14 14 0 1 1 14 14M84 58V34M84 34l-6-12M84 34l8-12"/>')],
    fondo: ['Passo dal fondo', 'Giri l\'ultimo passo del mazzetto invece del primo.', 'mint', 2, D.fondo],
    rifallo: ['Rifallo', 'Fai anche tu l\'ultimo passo uscito, invece di girarne uno.', 'mint', 4, D.copione],
    fermo: ['Fermo lì', 'Non ti muovi: peschi tre carte e hai finito.', 'orange', 2, D.piedi],
    cinque: ['Fino a cinque', 'Peschi carte finché ne hai cinque in mano.', 'orange', 2, svg('<rect x="14" y="22" width="40" height="58" rx="7" fill="#fff8ef" transform="rotate(-12 34 50)"/><rect x="40" y="20" width="42" height="60" rx="7" fill="#ff9f43"/>' + scritta('5', 61, 64, 40))],
    scopri: ['Scopri 1', 'Il prossimo passo si gira, e lo vedono tutti.', 'sky', 2, D.occhiata],
    scopri3: ['Scopri 3', 'I prossimi tre passi si girano, e li vedono tutti.', 'sky', 4, D.svela],
    ordina: ['Riordina 2', 'Vedi solo tu i prossimi due passi, e decidi quale viene prima. Anche quando non tocca a te.', 'lilac', 4, D.sistemaora],
    luce: ['Luce', 'Accendi o spegni la luce: cambiano tutte le caselle. Anche quando non tocca a te.', 'lilac', 4, svg(LAMPADA)],
    mescola: ['Mescola', 'Mescoli i passi. Anche quando non tocca a te.', 'lilac', 2, D.mescolaora],
    sotto: ['Scambia', 'Il primo e l\'ultimo passo si scambiano. Anche quando non tocca a te.', 'lilac', 2, D.sotto],
    gatto: ['Metti il gatto', 'Nascondi un gatto tra i passi, dove vuoi. Chi lo gira finisce dalla nonna. Anche quando non tocca a te.', 'coral', 6, svg(GATTO)],
    biscotto: ['Biscotto', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4, D.biscotto], torta: ['Torta', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4, D.torta], gelato: ['Gelato', 'Due uguali: scegli uno e gli rubi una carta a caso.', 'sand', 4, D.gelato]
  },
  NONNA: D.nonna, DORME: D.dorme, GATTO: svg(GATTO), LAMPADA: svg(LAMPADA)
};
}
