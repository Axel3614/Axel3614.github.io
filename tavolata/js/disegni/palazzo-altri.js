// I due giochi a sé del Palazzo dei mostri che mancano (Munchkin Cthulhu, Star/Fu): le prime carte, da far vedere. Non ancora nell'app
{
const M = T.matite, { K, F, L, S, G, O, el, scuro, chiaro, mix, stella, tela, CAP, PELLE, persona, viso, occhio, lampi, goccia } = M;
const TE = '#2f6f73', VI = '#5b3f8c', BO = '#8a3346', LE = '#8c5a34', ORO = '#ffd23f', RO = '#e5484d', NE = '#2a1a38', FE = '#9aa6b8', ZO = '#a9cf8a', AR = '#ff9a3c';
const D = T.disegni.altri = {};
const scr = (x, y, t, n, c = K, r = 0) => `<text x="${x}" y="${y}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''} text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${n}" fill="${c}">${t}</text>`;
const corridoio = (c, s) => tela(c, L([10, 50, 90, 130, 170].map(x => `M${x} 0V122`).join(''), chiaro(c, .1), 18) + F('M0 118H200V162H0z', scuro(LE, .2)) + F('M0 114H200V122H0z', chiaro(LE, .15)) + L('M8 130H56V154H8zM72 130H128V154H72zM144 130H192V154H144z', scuro(LE, .5), 3) + F('M0 160H200V200H0z', '#e8dcc4') + F('M0 160H34L22 178H-8zM70 160H104L100 178H62zM140 160H172L182 178H140zM22 178H62L52 200H4zM100 178H140L142 200H96zM182 178H206V200H192z', '#5a4660') + F('M0 158H200V163H0z', scuro(LE, .55)) + s);
const cantina = s => tela('#4a3d5c', L('M0 34H200M0 74H200M0 114H200M50 0V34M130 0V34M20 34V74M100 34V74M180 34V74M60 74V114M150 74V114M10 114V150M108 114V150M186 114V150', scuro('#4a3d5c', .35), 3.4) + F('M0 150H200V200H0z', '#2f2540') + s);
const tentacolo = (d, c, w = 17) => L(d, K, w + 7) + L(d, scuro(c, .24), w) + `<g transform="translate(-2 -2)">${L(d, c, w * .7)}</g>`;
const ventose = (l, c) => l.map(([x, y, r = 3.4]) => F(el(x, y, r), chiaro(c, .5))).join('');

Object.assign(D, {
  // ============ La setta della cantina: chi ci entra non ne esce, e quando ci sono entrati tutti la partita è finita
  // il mestiere che nessuno sceglie
  adepto: () => cantina(F(el(100, 92, 66), '#7a5fb0', .4) + S(el(100, 178, 80, 15), '#3d2f58', { dx: 0, dy: 0, w: 0 }) + L('M20 178Q100 150 180 178Q100 206 20 178z', '#cbb7f0', 4)
    + persona({ x: 100, y: 108, k: .94, pelle: PELLE.chiara, c: '#5b2f7d', veste: 'corto', scarpe: '#ff8fb0', pant: '#8fcfe8', petto: S(el(101, 128, 11), ORO, { dx: 2, dy: 2, w: 3.2 }) + occhio(101, 128, 6, 7, {}, ORO), mani: [[46, 122, -100], [152, 116, -70]], su: [1, 1], ogg: [[() => G(0, -16, 0, 1, S('M-8-14H8V16H-8z', '#fff3d8', { dx: 3, dy: 0, w: 3.4 }) + S('M0-42C10-32 9-19 0-19C-9-19-10-32 0-42z', AR, { dx: 0, dy: 0, w: 3.2 }) + F(el(0, -25, 3, 5), ORO)), 1, 0, 0], ''],
      t: { occhi: 'sorpresi', bocca: 'ghigno', capelli: ['basette', '#5a3420'], cap: [{ b: S('M-46 34C-62-30-30-62 4-66 38-62 66-30 52 34 30 44-26 44-46 34z', '#4a2468', { dx: 7, dy: 5 }), d: S('M-44 30C-58-30-28-60 4-66 38-60 64-30 50 30 44 36 38 34 36 26 44-6 34-34 4-36-26-34-38-6-30 26-32 34-38 36-44 30z', '#6b3a94', { dx: 5, dy: 4 }) }] } })
    + [[24, 186], [176, 186]].map(([x, y]) => S(`M${x - 6} ${y - 18}H${x + 6}V${y + 6}H${x - 6}z`, '#fff3d8', { dx: 2, dy: 2, w: 3.2 }) + S(`M${x} ${y - 38}C${x + 8} ${y - 30} ${x + 7} ${y - 20} ${x} ${y - 20}C${x - 7} ${y - 20} ${x - 8} ${y - 30} ${x} ${y - 38}z`, AR, { dx: 0, dy: 0, w: 3 }) + F(el(x, y - 25, 2.6, 4), ORO)).join('')),
  // livello 20: meglio non svegliarlo
  pozzo: () => { const P = '#3f9e8c'; return cantina(F(el(100, 84, 88, 74), '#7cf0c8', .2) + tentacolo('M48 150C14 138 8 96 30 72 42 60 56 70 48 82', P, 20) + ventose([[20, 126, 4], [15, 108, 4], [20, 90, 4], [30, 78, 3.6]], P) + tentacolo('M154 150C190 132 194 96 172 78 160 70 150 80 158 90', P, 20) + ventose([[182, 128, 4], [185, 110, 4], [180, 94, 4]], P)
    + S('M38 158C24 88 54 38 100 38S176 88 162 158z', P, { dx: 11, dy: 7 }) + ventose([[60, 74, 6], [74, 58, 4], [140, 72, 5], [148, 90, 4]], P)
    + S(el(100, 104, 42, 36), '#fffbe0', { dx: 4, dy: 4 }) + F(el(100, 112, 22, 23), '#ffb52e') + F(el(100, 114, 8, 19), K) + F(el(93, 103, 5), '#fff') + S('M56 104C56 58 144 58 144 104 122 92 78 92 56 104z', scuro(P, .12), { dx: 0, dy: 4 }) + L('M66 86Q100 70 134 86', scuro(P, .4), 3)
    + G(104, 40, 8, 1, S('M-34 8C-30-18-8-36 20-34 44-32 56-14 58 6 44-2 38-2 34 6 14-4-14-2-34 8z', '#c9485a', { dx: 6, dy: 5 }) + L('M-14-14L-2 2M6-28L22-2M30-30L40-6', '#fff', 6) + S('M-38 4Q0-14 38 2L38 14Q0-2-36 16z', '#fff', { dx: 0, dy: 3 }) + S(el(58, 12, 9), '#fff', { dx: 2, dy: 3 }))
    + S('M20 144H180V164H20z', FE, { dx: 6, dy: 5 }) + S('M30 164H170V206H30z', '#7d889c', { dx: 8, dy: 0 }) + L('M30 184H170M64 164V184M104 164V184M142 164V184M48 184V204M86 184V204M124 184V204M156 184V204M60 144V164M100 144V164M140 144V164', K, 3)
    + tentacolo('M76 146C74 156 72 168 82 176 90 180 94 172 90 168', P, 13) + ventose([[76, 160, 2.6], [81, 170, 2.6]], P) + scr(40, 46, 'z', 30, '#fff', 10) + scr(20, 28, 'z', 21, '#fff', 10)); },
  // un tesoro che solo il Professore sa tenere chiuso
  librone: () => cantina(F(el(100, 100, 80), '#8a5fd0', .4) + L('M12 190H188', K, 20) + L('M12 188H188', LE, 13) + G(100, 104, -5, 1, S('M-58-54H70V74H-58z', '#6a2f4a', { dx: 6, dy: 5 }) + S('M-56-48H64V66H-56z', '#fff6d8', { dx: 0, dy: 0, w: 3.4 }) + L('M-50 58H60M-50 63H60M59-40V60', '#c9b48a', 2.6)
    + S('M-66-64H50Q58-64 58-56V46Q58 54 50 54H-66Q-74 54-74 46V-54Q-74-64-66-64z', '#8a3d5e', { dx: 8, dy: 6 }) + L('M-58-62V52', scuro('#8a3d5e', .45), 5) + S('M38-64H50Q58-64 58-56V-42zM38 54H50Q58 54 58 46V32z', ORO, { dx: 0, dy: 2, w: 3.4 })
    + S('M-46-6Q-2-18 46-6 54 14 46 32 0 20-46 32-54 14-46-6z', '#2a0a1c', { dx: 0, dy: 0 }) + F('M-44-6L-35 8-26-10-16 6-6-13 4 6 13-13 23 6 32-10 40 6 46-6zM-44 31L-36 15-27 28-17 12-8 25 2 11 11 25 21 12 30 28 38 15 45 31z', '#fff') + L('M-44-6L-35 8-26-10-16 6-6-13 4 6 13-13 23 6 32-10 40 6 46-6M-44 31L-36 15-27 28-17 12-8 25 2 11 11 25 21 12 30 28 38 15 45 31', K, 2.8)
    + S('M-14 20C0 14 22 16 26 26 30 42 26 60 12 62 0 62-6 48-14 34z', '#ff6f91', { dx: 3, dy: 3, w: 3.6 }) + L('M4 26Q12 38 11 50', scuro('#ff6f91', .3), 3) + S(el(-2, -36, 20, 16), '#fff6d8', { dx: 3, dy: 3 }) + F(el(0, -35, 10, 11), '#7cc46a') + F(el(1, -35, 4, 9), K) + F(el(-3, -40, 3), '#fff') + S('M-24-39Q-2-64 21-39Q-2-51-24-39z', '#a8567a', { dx: 0, dy: 2, w: 3.4 }))
    + lampi([[20, 34, 8], [180, 30, 7], [16, 140, 6]], '#cbb7f0')),

  // ============ Squadra antimostri: la ditta che il palazzo ha chiamato per liberarsi di voi… no, di loro
  // un attrezzo che si aggancia: aspirapolvere + phon + torcia fanno un attrezzo solo
  aggancio: () => tela('#2f8f86', M.raggi(100, 84, 14, chiaro('#2f8f86', .14)) + G(92, 88, -10, .98, F('M78-30L150-62V78L78 34z', '#fff6c2', .8) + S('M-88-20H-34V24H-88Q-94 24-94 18V-14Q-94-20-88-20z', RO, { dx: 6, dy: 6 }) + S('M-76 24H-54V52H-76z', NE, { dx: 4, dy: 0 }) + S(el(-64, 2, 13), '#fff', { dx: 3, dy: 3, w: 3.6 }) + L('M-64 2L-58-6', RO, 4) + S('M-34-13H-24V17H-34z', FE, { dx: 0, dy: 4, w: 3.6 })
    + S('M-24-26H22V30H-24z', '#ff8fb0', { dx: 5, dy: 6 }) + L('M-14-14V18M-4-14V18M6-14V18', scuro('#ff8fb0', .45), 4.4) + S('M-12 30H8V58H-12z', '#d9607f', { dx: 4, dy: 0 }) + S('M22-13H32V17H22z', FE, { dx: 0, dy: 4, w: 3.6 })
    + S('M32-17H54L74-34V38L54 21H32z', ORO, { dx: 5, dy: 6 }) + S(el(74, 2, 9, 36), '#fffbe0', { dx: 0, dy: 0 }) + S('M37-25H49V-17H37z', RO, { dx: 0, dy: 0, w: 3.2 })) + L('M60 58l-5-16M50 63l-12-9M116 48l-2-17M128 50l8-14', '#fff', 5)
    + [[34, '+2', RO], [92, '+3', '#ff8fb0'], [150, '+1', ORO]].map(([x, t, c]) => S(`M${x - 22} 156H${x + 22}Q${x + 28} 156 ${x + 28} 162V184Q${x + 28} 190 ${x + 22} 190H${x - 22}Q${x - 28} 190 ${x - 28} 184V162Q${x - 28} 156 ${x - 22} 156z`, c, { dx: 4, dy: 4 }) + scr(x, 182, t, 26, K)).join('')),
  // l'aiutante: se perdete, scappate voi e resta lì lui
  stagista: () => corridoio(TE, persona({ x: 100, y: 108, pelle: PELLE.rosa, c: AR, pant: '#3b5fa8', scarpe: '#2a1a38', mani: [[60, 167, 20], [142, 167, 160]], su: [1, 1], tra: G(101, 146, 0, 1, G(-16, -26, -8, 1, O('lanterna', 0, 0, .86)) + G(20, -24, 14, 1, S('M-5-20H5V20H-5z', '#7fd0a0', { dx: 2, dy: 0, w: 3.2 }) + S('M-8-26H8V-16H-8z', '#fff', { dx: 0, dy: 0, w: 3 })) + S('M-42-10H42V32H-42z', '#d9a868', { dx: 6, dy: 5 }) + F('M-7-8H7V-1H-7z', '#f3dcae') + scr(0, 13, 'FRAGILE', 14, '#6a3f1c')),
      t: { occhi: 'sorpresi', bocca: 'denti', capelli: ['ciuffo', '#c9713a'], cap: [CAP.sudore(), S('M-42-14C-44-50-18-62 4-62 30-62 52-48 48-14Q4-28-42-14z', ORO, { dx: 6, dy: 5 }) + S('M-50-12Q4-32 56-12L56-4Q4-22-50-4z', '#e0a81e', { dx: 0, dy: 2, w: 3.6 }) + L('M-8-60Q-10-42-8-26M16-60Q20-42 18-26', '#e0a81e', 5)] } })
    + L('M34 60q-8 6-4 16M170 60q8 6 4 16', '#fff', 4, .8)),
  // uno stile di lotta: se ne sa uno solo alla volta
  stile: () => corridoio(BO, F(el(100, 94, 74), chiaro(BO, .22)) + persona({ x: 94, y: 104, pelle: PELLE.bruna, c: AR, pant: '#3b5fa8', scarpe: '#2a1a38', guanto: ORO, polso: '#fff', s: F('M66 140H138V152H66z', '#fff'), petto: S('M94 140H108V154H94z', '#fff', { dx: 0, dy: 0, w: 3 }) + S('M96 153L86 170 95 172 103 155zM104 154L110 171 118 167 109 153z', '#fff', { dx: 0, dy: 0, w: 3 }), mani: [[40, 108, 190], [156, 116, -80]], su: [1, 1], piedi: [[92, 178], [146, 156, -35]],
      ogg: ['', [() => G(0, 6, 8, .96, S('M-4-72H4V44H-4z', '#e0b070', { dx: 2, dy: 0, w: 3.4 }) + S('M-8-74H8L20-104Q0-114-20-104z', '#f0c04a', { dx: 4, dy: 3, w: 3.6 }) + L('M-6-82L-11-103M0-82V-107M6-82L11-103', '#b9852a', 2.6) + S('M-10-78H10V-68H-10z', RO, { dx: 0, dy: 2, w: 3.4 })), 1, 0, 0]], t: { occhi: 'cattivo', bocca: 'piatta', capelli: ['chignon', '#1f1a22'], cap: [S('M-37-22Q3-42 42-24L41-12Q3-30-36-10z', '#fff', { dx: 0, dy: 2, w: 3.4 })] } })
    + L('M14 84q-8 16 0 32M24 80q3-6 8-9', '#fff', 4.4)),
});
}
