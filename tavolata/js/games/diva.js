{
// Un biglietto per la diva: una carta sola in mano, se ne pesca una e se ne gioca una delle due. Si fanno uscire gli altri, o si resta fino alla fine del mazzo
// col numero più alto: la mano vale una rosa. La meccanica è quella di Love Letter, con tutti i suoi mazzi (docs/espansioni.md); teatro, nomi e testi nostri.
// Motore come nella città sommersa: st.coda sono le cose da fare in fila; FA[f] ne fa una e torna true se aspetta qualcuno (st.ora, chi: uno solo),
// RISP[f] legge la risposta, PIGRO[f] risponde per chi non c'è. Una carta è «personaggio.copia». Le mani, il mazzo e la carta da parte stanno in st.segreto.
const { CARTE, MAZZI, IN_PIU, TANTI, REGOLE, FINALI } = T.data.diva;
const ed = c => c.split('.')[0], nomeC = c => CARTE[ed(c)][1], lato = c => CARTE[ed(c)][4], porta = c => !!CARTE[ed(c)][5];
const minu = s => /^(Il |La |Lo |Le |L'|Una )/.test(s) ? s[0].toLowerCase() + s.slice(1) : s, corto = c => { const n = nomeC(c).replace(/^(Il |La |Lo |Le |L'|Una delle )/, ''); return n[0].toUpperCase() + n.slice(1); };
// quante persone regge la scatola di quel mazzo: oltre entrano da sole le carte per tanti, come nella scatola da 5 a 8
const LIMITE = { classico: 4, nuovo: 6, iella: 6, maschere: 6, ospite: 4 };
// quante rose per vincere, da 2 a 8 persone; nella iella sono quelle rosse, e di viola ne serve una in più
const PUNTI = { classico: [7, 5, 4, 4, 4, 4, 4], nuovo: [6, 5, 4, 3, 3, 3, 3], maschere: [6, 5, 4, 3, 3, 3, 3], ospite: [6, 4, 3, 3, 3, 3, 3], iella: [2, 2, 2, 2, 2, 2, 2] };
const SCOPERTE = { classico: 3, nuovo: 3, maschere: 3, ospite: 0, iella: 5 };   // in due, quante carte scoperte fuori dal mazzo

const g = {
  id: 'diva', aiuti: 'Dice quante copie di ogni carta non si sono ancora viste', min: 2, max: 8, name: 'Un biglietto per la diva', color: 'coral', meta: 'Da 2 a 8 · una carta sola in mano',
  icon: T.icon('<path d="M12 26h76v50H12z" opacity=".6"/><path d="M12 26l38 30 38-30z"/><path d="M50 50c-6-10-20-4-14 6 3 6 14 12 14 12s11-6 14-12c6-10-8-16-14-6z"/>'),
  cosa: 'tengono la loro carta sul telefono'
};
const mazzoOra = () => { const m = T.get('diva-mazzo'); return MAZZI[m] ? m : 'nuovo'; }, FIN = ['alta', 'due', 'lacrime', 'risate'], SUOI = 'Personaggi in più', MODI = 'Come si vince la mano';
const VOLTI = { nuovo: 'diva', classico: 'maschera', iella: 'lampadario', maschere: 'arlecchino', ospite: 'critico' };
const OPZIONI = [...Object.keys(IN_PIU).map(k => [k, nomeC(k), CARTE[k][2]]), ['mancia', ...REGOLE.mancia], ...FIN.map(k => ['f_' + k, ...FINALI[k]]), ['copioni', ...REGOLE.copioni]];
const ESP = T.scena.espansioni(g, OPZIONI, {
  pronti: [...Object.entries(MAZZI).map(([k, [n, d]]) => ['diva:' + VOLTI[k], n, d + '.', [], k]), ['diva:direttore', 'Serata di gala', 'Le carte del primo biglietto più altre sedici: per 5 o più persone.', TANTI, 'classico'], ['diva:loggione', 'Tutti in scena', 'Il teatro con dentro tutti i personaggi in più.', Object.keys(IN_PIU), 'nuovo']],
  titoli: [SUOI, 'Regole', MODI], liv: Object.fromEntries(OPZIONI.map(([k]) => [k, IN_PIU[k] ? SUOI : k === 'mancia' ? 'Regole' : MODI])),
  img: (k, uno) => `<em>${T.fig('diva', uno ? VOLTI[k] : IN_PIU[k] ? k : { mancia: 'maschera', f_alta: 'diva', f_due: 'arlecchino', f_lacrime: 'tiranno', f_risate: 'pulcinella', copioni: 'copione' }[k])}</em>`,
  contro: Object.fromEntries([...FIN.map(k => 'f_' + k), 'copioni'].map((k, i, l) => [k, l.filter(x => x !== k)])),
  mazzo: { base: 'nuovo', altro: 'In più', ora: mazzoOra, metti: k => T.set('diva-mazzo', k), voci: Object.entries(MAZZI).map(([k, x]) => [k, x[0], x[1]]), nascondi: (m, k) => m === 'maschere' ? k === 'loggione' || k === 'copioni' : k === 'f_alta' }
});
g.righe = c => ESP.riga() + `<div class="blk"><span>Quante rose per vincere?<small>Auto: quelle della scatola, più siete meno ne servono</small></span>${T.seg('rose', [[-1, 'Auto'], [2, '2'], [3, '3'], [5, '5'], [7, '7']], c.rose ?? -1)}</div>`;
g.leggi = () => ({ rose: +(T.segv('rose') ?? -1), tel: T.on('tel'), mazzo: mazzoOra(), ...ESP.leggi() });

// ---- il mazzo: quante copie di ogni carta. Ogni cinque carte in più, una maschera in più
const composto = (cfg, n) => {
  const m = { ...MAZZI[cfg.mazzo][2] }, su = Object.keys(IN_PIU).filter(k => !m[k] && (cfg[k] || n > LIMITE[cfg.mazzo] && TANTI.includes(k))); let quante = 0;
  if (su.includes('gemella') && m.regista === 2) { delete m.regista; quante -= 2; }
  su.forEach(k => { m[k] = IN_PIU[k]; quante += IN_PIU[k]; }); m.maschera += Math.round(quante / 5); return m;
};
const numK = (mz, k) => (MAZZI[mz][3] || {})[k] ?? CARTE[k][0], num = (st, c) => c ? numK(st.cfg.mazzo, ed(c)) : null, cosaK = (mz, k) => (MAZZI[mz][4] || {})[k] || CARTE[k][2];
const numeri = conta => [...new Set(Object.keys(conta).map(k => conta[k][0]))].filter(n => n !== null).sort((a, b) => a - b);
// ---- chi c'è
const nome = (st, q) => T.esc(st.nomi[q]), lui = (st, q) => `*${st.nomi[q]}*`, alui = (st, q) => `${T.ad(st.nomi[q])} ${lui(st, q)}`, di = (st, q) => `di ${lui(st, q)}`;
const andato = (st, q) => (st.via || []).includes(q), tutti = st => st.nomi.map((_, q) => q), vivi = st => tutti(st).filter(q => !st.out[q]);
const inIella = (st, q) => st.buttate[q].filter(porta).length, iellato = (st, q) => st.cfg.mazzo === 'iella' && inIella(st, q) > 0;
const dillo = (st, t) => { st.diario[st.diario.length - 1].push(t); }, minuC = c => `*${minu(nomeC(c))}*`;
const vinto = (st, q) => st.rose[q] >= st.meta || st.cfg.mazzo === 'iella' && st.viole[q] >= st.meta + 1, arrivati = st => tutti(st).filter(q => vinto(st, q));
const dai = (st, q, perche) => { st[iellato(st, q) ? 'viole' : 'rose'][q]++; st.premi.push([q, perche]); };
const conteggio = st => { st.mazzo = st.segreto.mazzo.length; };
const chiedi = (st, t) => { const q = t.chi[0]; st.ora = t; st.tocca = q; st.fase = st.cfg.tel || st.ha === q ? t.f : 'copri'; return true; };
const mano = (st, q) => st.segreto.mani[q], sua = (st, q) => mano(st, q)[0];
// l'ultima carta, se il mazzo è finito, è quella messa da parte
const pesca = (st, q) => { const S = st.segreto, c = S.mazzo.pop() || S.parte; if (c === S.parte) S.parte = null; if (c) S.mani[q].push(c); };
// si vede in segreto: a chi gioca subito, agli altri la prossima volta che guardano la loro carta
const mostra = (st, q, l, testo) => { const x = l.filter(y => y.c); if (x.length) st.coda.push({ f: 'visto', chi: [q], testo, vede: x.length }), st.segreto.visti.push(x); };
const avvisa = (st, q, testo, c) => { if (c) st.segreto.note[q].push({ testo, c }); };
const elimina = (st, q, testo) => {
  if (st.out[q]) return false;
  if (st.scudo[q]) { dillo(st, `${testo}, ma ha addosso il *mantello viola* e resta`); return false; }
  const comparsa = st.buttate[q].some(c => ed(c) === 'comparsa'), m = mano(st, q).splice(0); st.out[q] = true; st.suono = 'no'; st.buttate[q].push(...m);
  dillo(st, `${testo}${m.length ? `. Aveva ${T.elenco(m.map(minuC))}` : ''}`); if (comparsa) { dai(st, q, 'la comparsa'); dillo(st, `Ma ha giocato *la comparsa*: una rosa ${alui(st, q)}`); } return true;
};
// butta la carta che ha in mano, senza che faccia niente; ma la diva è la diva. true: è ancora dentro
const butta = (st, q) => { const c = mano(st, q).shift(); if (!c) return true; st.buttate[q].push(c); dillo(st, `${lui(st, q)} butta ${minuC(c)}`); return !(['diva', 'tragedia'].includes(ed(c)) && elimina(st, q, `${lui(st, q)} *esce*`)); };

// ---- cosa serve per giocare una carta. p: quante persone (max: fino a), io: anche se stessi, n: un numero, v: di quale delle due si guarda la carta, s: una scelta, parte: anche la carta da parte
const ALTRO = { p: 1 }, ANCHE = { p: 1, io: 1 }, INDOVINA = { p: 1, n: 1 };
const SERVE = { maschera: INDOVINA, fischio: INDOVINA, balanzone: INDOVINA, direttore: INDOVINA, critico: { n: 1 }, sarta: { s: 1 }, colombina: { p: 1, parte: 1 }, signora: { p: 1, max: 2 }, coreografo: { p: 2, io: 1, v: 1 }, costumista: ANCHE, portiere: ANCHE, elettricista: ANCHE, specchio: ANCHE };
['suggeritore', 'candele', 'baritono', 'penna', 'gloria', 'sosia', 'copione', 'capitano', 'arlecchino', 'tiranno', 'brighella', 'ladro', 'bagarino'].forEach(k => { SERVE[k] = ALTRO; });
const serve = (c, v) => { const k = ed(c); return v && k === 'copione' ? {} : v && k === 'specchio' ? ALTRO : SERVE[k] || {}; };
// perché q non può scegliere k, o ''. Il faro dell'elettricista: o lei, o nessuno
const perchePersona = (st, q, s, k) => st.out[k] ? 'È già fuori' : k === q && !s.io ? 'Non puoi scegliere te' : k !== q && st.protetti[k] ? `${st.nomi[k]} è in camerino: non si può scegliere` : s.p < 2 && !s.max && fari(st) && st.faro !== k ? `Il faro è su ${st.nomi[st.faro]}` : '';
const fari = st => st.faro !== null && !st.out[st.faro];
const bersagli = (st, q, s) => { const l = tutti(st).filter(k => !perchePersona(st, q, s, k)); return fari(st) && !l.includes(st.faro) ? [] : l; };
const vietato1 = (st, c) => ed(c) === 'fischio' || ed(c) === 'maschera' && st.cfg.mazzo !== 'maschere';
// le carte che adesso è obbligato a giocare
const obbligo = (st, m, iella) => m.filter((c, i) => { const x = m[1 - i], k = ed(c); return x && (k === 'rivale' ? st.cfg.mazzo === 'iella' ? num(st, x) >= 5 : ['costumista', 'sosia', 'loggione'].includes(ed(x)) : k === 'lampadario' && !iella && num(st, x) >= 5); });
// perché non si può giocare c così, o ''. p: le persone; n: il numero; z: il resto
const perche = (st, q, m, c, v, p, n, z) => {
  const s = serve(c, v), l = bersagli(st, q, s), ob = obbligo(st, m, iellato(st, q)), si = l.length >= (s.p || 0);
  if (!m.includes(c)) return 'Non hai quella carta'; if (ob.length && !ob.includes(c)) return `Devi giocare ${minu(nomeC(ob[0]))}`;
  if (v && !(porta(c) && iellato(st, q))) return 'La iella si usa solo se hai già giocato una carta che porta iella';
  if (s.s) return ['copri', 'guarda'].includes(z) ? '' : 'Cosa fa?'; if (s.parte && z === 'parte') return '';
  if (s.p) {
    if (!si) return p.length ? 'Non puoi scegliere nessuno' : '';
    if (p.length < s.p || p.length > (s.max || s.p) || new Set(p).size < p.length || !p.every(k => l.includes(k))) return s.p > 1 ? 'Scegli due persone' : 'Scegli una persona';
    if (fari(st) && !p.includes(st.faro)) return `Il faro è su ${st.nomi[st.faro]}: ci deve essere`; if (s.v && !p.includes(z)) return 'Di chi guardi la carta?';
  }
  return s.n && !(st.numeri.includes(n) && !(n === 1 && vietato1(st, c))) ? 'Scegli un numero' : '';
};

// ---- cosa fa ogni carta. o: { q: chi gioca, k: la persona scelta, p: tutte, n: il numero, z: il resto, prima: quante carte iellate aveva già }
const pesca2 = (st, o) => { const S = st.segreto, l = S.mazzo.splice(-2); dillo(st, l.length ? `${lui(st, o.q)} fa i provini: pesca *${l.length === 1 ? 'una carta' : '2 carte'}* e ne rimette altrettante in fondo` : 'Ma il mazzo è finito: niente provini'); if (l.length) { mano(st, o.q).push(...l.reverse()); st.coda.push({ f: 'provini', chi: [o.q] }); } };
const scambia = (st, a, b) => { const M = st.segreto.mani; [M[a], M[b]] = [M[b], M[a]]; };
const nuova = (st, q) => { if (!st.cfg.tel && sua(st, q)) mostra(st, q, [{ k: q, c: sua(st, q) }], 'Adesso hai questa'); };
// due carte a confronto, di nascosto: esce la più bassa (alto: la più alta)
const gara = alto => (st, { q, k }) => {
  const a = sua(st, q), b = sua(st, k), x = num(st, a), y = num(st, b), inizio = `${lui(st, q)} e ${lui(st, k)} ${alto ? 'si confrontano' : 'fanno a gara di acuti'}`;
  const vede = () => { if (!st.out[k]) mostra(st, q, [{ k, c: b }], ''); if (!st.out[q]) avvisa(st, k, `La carta di *${st.nomi[q]}*, nella gara, era`, a); };
  if (x === null || y === null || x === y) { dillo(st, `${inizio}: *non esce nessuno*`); return vede(); }
  elimina(st, (x < y) !== alto ? q : k, `${inizio}: ${lui(st, (x < y) !== alto ? q : k)} *esce*`); vede();
};
const seE = (prova, detto) => (st, { q, k }) => { const c = sua(st, k); if (c && prova(st, c)) elimina(st, k, `${lui(st, k)} ha una carta di ${detto} e *esce*`); else dillo(st, `${lui(st, k)} si salva`); };
const cambia = (st, { k }) => { if (butta(st, k)) pesca(st, k); };
const indovina = (st, o) => {
  const { q, k, n } = o, c = sua(st, k), si = num(st, c) === n; o.si = si;
  if (si) { elimina(st, k, `${lui(st, q)} dice *${n}* ${alui(st, k)}: indovinato, *esce*`); if (st.cfg.mancia && n !== 4) { dai(st, q, 'la mancia'); dillo(st, `Una rosa di mancia ${alui(st, q)}`); } } else dillo(st, `${lui(st, q)} dice *${n}* ${alui(st, k)}: no`);
};
const EFF = {
  maschera: (st, o) => {
    const { q, k } = o; if (ed(sua(st, k) || 'x.0') === 'imbucato') { elimina(st, q, `${lui(st, k)} aveva *l'imbucato*: ${lui(st, q)} *esce*`); if (butta(st, k)) pesca(st, k); return; }
    const c = sua(st, k); indovina(st, o); if (st.cfg.mazzo === 'ospite' && !st.out[k]) mostra(st, q, [{ k, c }], '');
  },
  balanzone: (st, o) => { indovina(st, o); if (!o.si && !st.out[o.k]) st.coda.push({ f: 'ribatte', chi: [o.k], su: o.q }); },
  fischio: indovina, suggeritore: (st, { q, k }) => mostra(st, q, [{ k, c: sua(st, k) }], ''), baritono: gara(false), gloria: gara(true),
  truccatrice: (st, { q }) => { st.protetti[q] = true; dillo(st, `Fino al suo prossimo turno nessuno può scegliere ${lui(st, q)}`); },
  costumista: cambia, regista: pesca2, gemella: pesca2,
  sosia: (st, { q, k }) => { scambia(st, q, k); dillo(st, `${lui(st, q)} e ${lui(st, k)} si scambiano le carte`); nuova(st, q); },
  diva: (st, { q }) => elimina(st, q, `La diva si offende: ${lui(st, q)} *esce*`), teschio: (st, { q }) => elimina(st, q, `Il teschio porta male: ${lui(st, q)} *esce*`), tragedia: (st, { q }) => elimina(st, q, `Non si doveva nominare: ${lui(st, q)} *esce*`),
  bagarino: (st, { q, k }) => { st.puntate.push([q, k]); dillo(st, `Punta su ${lui(st, k)}`); },
  coreografo: (st, { q, p, z }) => { scambia(st, ...p); dillo(st, `${lui(st, p[0])} e ${lui(st, p[1])} si scambiano le carte`); mostra(st, q, [{ k: z, c: sua(st, z) }], ''); },
  signora: (st, { q, p }) => mostra(st, q, p.map(k => ({ k, c: sua(st, k) })), ''),
  elettricista: (st, { k }) => { st.faro = k; dillo(st, `Il faro è su ${lui(st, k)}`); },
  direttore: (st, { q, k, n }) => { if (num(st, sua(st, k)) !== n) return dillo(st, `${lui(st, q)} dice *${n}* ${alui(st, k)}: no`); dillo(st, `${lui(st, q)} dice *${n}* ${alui(st, k)}: indovinato, *una rosa*`); st.suono = 'si'; dai(st, q, 'il direttore d\'orchestra'); if (!arrivati(st).length) st.coda.push({ f: 'cambi', chi: [k] }); },
  loggione: st => { const v = vivi(st).map(k => [k, num(st, sua(st, k))]).filter(([, n]) => n), m = Math.min(...v.map(x => x[1])), l = v.filter(x => x[1] === m).map(x => x[0]); if (!l.length) return dillo(st, 'Il loggione non fischia nessuno'); l.forEach(k => elimina(st, k, `Il loggione fischia il numero *${m}*: ${lui(st, k)} *esce*`)); },
  critico: (st, { q, n }) => { const c = st.segreto.parte; if (!c) return dillo(st, 'Ma l\'ospite segreto non c\'è più'); if (num(st, c) === n) { st.subito = q; st.suono = 'si'; return dillo(st, `${lui(st, q)} dice *${n}*: l'ospite segreto è proprio ${minuC(c)}!`); } dillo(st, `${lui(st, q)} dice *${n}*: l'ospite segreto è un altro`); mostra(st, q, [{ k: -1, c }], ''); },
  sarta: (st, { q, z }) => { if (z === 'copri') return EFF.truccatrice(st, { q }); dillo(st, `${lui(st, q)} guarda l'ospite segreto`); mostra(st, q, [{ k: -1, c: st.segreto.parte }], ''); },
  portiere: (st, { k }) => { const S = st.segreto; if (!butta(st, k)) return; if (S.parte) S.mani[k].push(S.parte); S.parte = S.mazzo.pop() || null; if (!S.mani[k].length) pesca(st, k); dillo(st, `${lui(st, k)} prende *l'ospite segreto*`); },
  trovarobe: (st, { q }) => { const S = st.segreto, v = vivi(st), l = T.shuffle([...v.flatMap(k => S.mani[k].splice(0)), S.parte].filter(Boolean)); v.forEach(k => { const c = l.pop(); if (c) S.mani[k].push(c); }); S.parte = l.pop() || null; dillo(st, 'Tutte le carte si mescolano, anche l\'ospite segreto'); nuova(st, q); },
  colombina: (st, { q, k, z }) => z === 'parte' ? (dillo(st, `${lui(st, q)} guarda la carta messa da parte`), mostra(st, q, [{ k: -1, c: st.segreto.parte }], '')) : mostra(st, q, [{ k, c: sua(st, k) }], ''),
  capitano: seE((st, c) => lato(c) === 't' && num(st, c) !== null && num(st, c) <= 4, 'tragedia, dal 4 in giù,'), arlecchino: seE((st, c) => lato(c) === 't', 'tragedia'), tiranno: seE((st, c) => lato(c) === 'c', 'commedia'),
  brighella: (st, { q, k }) => { if (sua(st, k)) st.coda.push({ f: 'brighella', chi: [q], su: k }); },
  ladro: (st, { q, k }) => { const c = mano(st, k).shift(); if (!c) return; st.buttate[q].push(c); dillo(st, `${lui(st, q)} si prende ${minuC(c)} ${di(st, k)}, che pesca un'altra carta`); pesca(st, k); },
  candele: (st, { q, k }) => mostra(st, q, [{ k, c: sua(st, k) }], ''), penna: gara(false), specchio: cambia, copione: (st, o) => EFF.sosia(st, o), mantello: (st, o) => EFF.truccatrice(st, o)
};
// la seconda faccia, per chi è già iellato
const IELLA = {
  fischio: (st, o) => num(st, sua(st, o.k)) === 1 ? elimina(st, o.k, `${lui(st, o.k)} aveva un *1* e *esce*`) : indovina(st, o),
  candele: (st, o) => { EFF.candele(st, o); st.coda.push({ f: 'ancora', chi: [o.q], pesca: 1 }); },
  penna: (st, { k }) => iellato(st, k) ? dillo(st, `${lui(st, k)} porta già iella, e si salva`) : elimina(st, k, `${lui(st, k)} non porta iella, e *esce*`),
  mantello: (st, { q }) => { st.scudo[q] = true; dillo(st, `Fino a fine mano niente può far uscire ${lui(st, q)}`); },
  specchio: (st, { q, k }) => { mano(st, q).push(...mano(st, k).splice(0)); mano(st, k).push('teschio.0'); dillo(st, `${lui(st, q)} si prende la carta ${di(st, k)} e le lascia *il teschio di scena*`); st.coda.push({ f: 'ancora', chi: [q] }); },
  copione: (st, { q }) => { const l = vivi(st).filter(k => k !== q && sua(st, k)); if (l.length) { dillo(st, `${lui(st, q)} guarda le carte di tutti gli altri e le ridà come vuole`); st.coda.push({ f: 'copione', chi: [q], l }); } },
  lampadario: (st, { q }) => { if (num(st, sua(st, q)) >= 5) { st.subito = q; st.suono = 'si'; dillo(st, `Cade il lampadario: ${lui(st, q)} aveva anche ${minuC(sua(st, q))} e *vince la mano*`); } },
  tragedia: (st, o) => { if (o.prima < 2) return EFF.tragedia(st, o); st.partita = o.q; dillo(st, `La terza carta che porta iella: ${lui(st, o.q)} *vince tutto*`); }
};

// ---- come finisce la mano
const alla = (st, q) => { const c = sua(st, q), n = num(st, c); return !c || n === null ? -1 : (ed(c) === 'parrucca' ? 8 : n) + st.buttate[q].filter(x => ed(x) === 'ammiratore').length; };
const valori = st => { const v = Object.fromEntries(vivi(st).map(q => [q, alla(st, q)])), d = vivi(st).find(q => ed(sua(st, q) || 'x.0') === 'diva'); if (d !== undefined) vivi(st).forEach(q => { if (ed(sua(st, q) || 'x.0') === 'direttore') v[q] = Math.min(v[q], v[d] - .5); }); return v; };
const primi = (l, f) => { const m = Math.max(...l.map(f)); return l.filter(q => f(q) === m); }, sommaB = (st, q, si = () => true) => st.buttate[q].filter(si).reduce((s, c) => s + (num(st, c) || 0), 0);
const FINE = {
  alta: st => {
    const v = valori(st); let l = vivi(st); if (st.cfg.mazzo === 'iella') { l = l.filter(q => l.filter(k => v[k] === v[q]).length < 2); return l.length ? primi(l, q => v[q]) : []; }   // a pari numero la iella li fa uscire tutti
    l = primi(l, q => v[q]); return st.cfg.mazzo === 'classico' ? primi(l, q => sommaB(st, q)) : l;
  },
  due: st => { const v = valori(st); return ['c', 't'].flatMap(x => { const l = vivi(st).filter(q => sua(st, q) && lato(sua(st, q)) === x); return l.length ? primi(l, q => v[q]) : []; }); },
  lacrime: st => primi(vivi(st), q => sommaB(st, q, c => lato(c) === 't')), risate: st => primi(vivi(st), q => st.buttate[q].filter(c => lato(c) === 'c').length)
};
const haButtato = (st, q, k) => st.buttate[q].some(c => ed(c) === k), chiudi = (st, l) => { st.ora = null; st.scoperta = st.segreto.mani.map(m => m.slice()); T.tavolo.finita(st, l); return true; };
const FA = {
  mano: st => {
    const S = st.segreto, l = st.spareggio || tutti(st), z = f => st.nomi.map(f); st.mano++; st.ha = null; st.premi = []; st.vincono = []; st.scoperta = null; st.subito = st.partita = st.faro = null; st.puntate = []; st.diario = [[]];
    Object.assign(st, { buttate: z(() => []), out: z((_, q) => !l.includes(q)), protetti: z(() => false), scudo: z(() => false) }); S.visti = []; S.note = z(() => []);
    S.mazzo = T.shuffle(Object.keys(st.conta).flatMap(k => Array.from({ length: st.conta[k][1] }, (_, i) => `${k}.${i}`))); S.parte = S.mazzo.pop(); st.scoperte = l.length === 2 ? S.mazzo.splice(0, SCOPERTE[st.cfg.mazzo]) : [];
    S.mani = z((_, q) => l.includes(q) ? [S.mazzo.pop()] : []); const q = l.includes(st.comincia) ? st.comincia : T.pick(l); st.turno = q; dillo(st, `Comincia ${lui(st, q)}`); st.coda.push({ f: 'inizio', q });
  },
  giro: st => {
    if (st.partita !== null) return chiudi(st, [st.partita]);
    if (st.subito !== null || vivi(st).length < 2 || !st.segreto.mazzo.length) { st.coda.push({ f: 'finemano' }); return; }
    const l = arrivati(st); if (l.length && !st.spareggio) return chiudi(st, l);
    let q = st.turno; do q = (q + 1) % st.nomi.length; while (st.out[q]); st.coda.push({ f: 'inizio', q });
  },
  inizio: (st, { q }) => {
    const S = st.segreto, k = st.cfg.mazzo === 'iella' ? inIella(st, q) : 0, viste = []; st.turno = q; st.protetti[q] = false; if (st.mano === 1 || st.diario[st.diario.length - 1].length) st.diario.push([]); if (st.diario.length > 40) st.diario.shift();
    // chi porta iella scopre tante carte quante sono le sue: se ne esce una che porta iella, è fuori
    for (let i = 0; i < k; i++) {
      const c = S.mazzo.pop(); if (!c) { dillo(st, 'Il mazzo è finito'); st.coda.push({ f: 'finemano' }); return; }
      viste.push(c); st.scoperte.push(c); if ((porta(c) || ed(c) === 'diva') && elimina(st, q, `${lui(st, q)} scopre ${T.elenco(viste.map(minuC))}: che iella, *esce*`)) return;
    }
    if (k) dillo(st, `${lui(st, q)} porta iella e scopre ${T.elenco(viste.map(minuC))}: resta`);
    if (!S.mazzo.length) { st.coda.push({ f: 'finemano' }); return; }
    pesca(st, q); st.coda.push({ f: 'turno', chi: [q] });
  },
  ancora: (st, t) => { const q = t.chi[0]; if (st.out[q]) return; if (t.pesca) { if (!st.segreto.mazzo.length) return; pesca(st, q); } if (mano(st, q).length > 1) st.coda.unshift({ f: 'turno', chi: [q], bis: 1 }); },
  turno: (st, t) => !st.out[t.chi[0]] && chiedi(st, t), visto: chiedi, ribatte: (st, t) => !st.out[t.su] && !st.out[t.chi[0]] && chiedi(st, t), provini: (st, t) => !st.out[t.chi[0]] && chiedi(st, t), brighella: chiedi, copione: chiedi, cambi: (st, t) => !st.out[t.chi[0]] && chiedi(st, t),
  finemano: st => {
    const v = vivi(st), l = [...new Set(st.subito !== null ? [st.subito] : v.length < 2 ? v : FINE[st.finale](st))]; st.scoperta = st.segreto.mani.map(m => m.slice()); st.vincono = l; st.comincia = l.length ? T.pick(l) : undefined; st.suono = 'si';
    l.forEach(q => dai(st, q, 'vince la mano'));
    const spie = v.filter(q => haButtato(st, q, 'giornalista')), gem = v.filter(q => haButtato(st, q, 'gemella')); if (spie.length === 1) dai(st, spie[0], 'la giornalista'); if (gem.length > 1) gem.forEach(q => dai(st, q, 'le gemelle'));
    v.filter(q => ed(sua(st, q) || 'x.0') === 'pulcinella').forEach(q => dai(st, q, 'Pulcinella')); st.puntate.filter(([, k]) => l.includes(k)).forEach(([q]) => dai(st, q, 'il bagarino'));
    // più di uno arrivato insieme: nelle scatole vecchie si fa un'altra mano solo tra loro, in quelle nuove si vince insieme
    const a = st.spareggio ? l : arrivati(st); if (st.spareggio && l.length === 1 || a.length && !st.spareggio && (a.length < 2 || st.cfg.mazzo !== 'classico')) return chiudi(st, a);
    if (a.length > 1) st.spareggio = a; st.ora = { f: 'conti', chi: [] }; st.fase = 'conti'; st.tocca = undefined; return true;
  }
};
const RISP = {
  turno: (st, t, q, x) => {
    if (!Array.isArray(x) || x[0] !== 'gioca' || typeof x[1] !== 'string') return; const [, c, w, pp, n, z] = x, m = mano(st, q), v = w ? 1 : 0, p = Array.isArray(pp) ? pp : []; if (!m.includes(c) || perche(st, q, m, c, v, p, n, z)) return;
    const s = serve(c, v), prima = inIella(st, q), vuoto = s.p && !p.length && z !== 'parte'; m.splice(m.indexOf(c), 1); st.buttate[q].push(c); st.faro = null; st.segreto.note[q] = []; st.suono = 'tic'; st.ultima = { q, c, v };
    const su = p.filter(k => k !== q).map(k => alui(st, k)); dillo(st, `${lui(st, q)} gioca ${minuC(c)}${v ? ' *con la iella*' : ''}${['suggeritore', 'signora', 'candele', 'brighella', 'colombina'].includes(ed(c)) && su.length ? ` e guarda la carta ${T.elenco(p.map(k => di(st, k)))}` : ''}`);
    if (vuoto) { dillo(st, 'Ma non può scegliere nessuno'); return true; } const f = v ? IELLA[ed(c)] : EFF[ed(c)]; if (f) f(st, { q, k: p[0], p, n, z, prima }); return true;
  },
  visto: (st, t, q, x) => { if (x !== 'ok') return; st.segreto.visti.shift(); return true; },
  ribatte: (st, t, q, x) => { const n = Array.isArray(x) && x[0] === 'n' ? x[1] : null; if (!st.numeri.includes(n)) return; if (num(st, sua(st, t.su)) === n) elimina(st, t.su, `${lui(st, q)} risponde *${n}*: indovinato, ${lui(st, t.su)} *esce*`); else dillo(st, `${lui(st, q)} risponde *${n}*: no`); return true; },
  provini: (st, t, q, x) => { const m = mano(st, q); if (!Array.isArray(x) || x[0] !== 'c' || !m.includes(x[1])) return; const l = m.filter(c => c !== x[1]); if (l[0] === x[2]) l.reverse(); m.splice(0, 9, x[1]); st.segreto.mazzo.unshift(...l.reverse()); return true; },   // l'ultima detta va proprio sotto a tutte
  brighella: (st, t, q, x) => { if (x !== 'si' && x !== 'no') return; if (x === 'si') { scambia(st, q, t.su); dillo(st, `${lui(st, q)} e ${lui(st, t.su)} si scambiano le carte`); } return true; },
  copione: (st, t, q, x) => { const M = st.segreto.mani; if (!Array.isArray(x) || x[0] !== 'd' || !Array.isArray(x[1]) || x[1].length !== t.l.length || x[1].slice().sort().join() !== t.l.map(k => M[k][0]).sort().join()) return; t.l.forEach((k, i) => { M[k] = [x[1][i]]; }); return true; },
  cambi: (st, t, q, x) => { if (x !== 'si' && x !== 'no') return; if (x === 'si') cambia(st, { k: q }); return true; }
};
// una mossa buona a caso: per chi non c'è, e per le prove
const acaso = (st, q) => {
  const m = mano(st, q), brutte = ['diva', 'tragedia', 'teschio'], ob = obbligo(st, m, iellato(st, q)), c = T.shuffle(ob.length ? ob : m.slice()).sort((a, b) => brutte.includes(ed(a)) - brutte.includes(ed(b)))[0], v = porta(c) && iellato(st, q) && T.rnd(3) ? 1 : 0;
  const s = serve(c, v), l = T.shuffle(bersagli(st, q, s)), nn = st.numeri.filter(n => n !== 1 || !vietato1(st, c)); let p = l.length < (s.p || 0) ? [] : l.slice(0, s.max ? 1 + T.rnd(2) : s.p || 0);
  if (p.length && fari(st) && !p.includes(st.faro)) p[0] = st.faro; return ['gioca', c, v, p, s.n ? T.pick(nn) : 0, s.s ? T.pick(['copri', 'guarda']) : s.v && p.length ? T.pick(p) : s.parte && !p.length ? 'parte' : 0];
};
const PIGRO = { turno: (st, t, q) => acaso(st, q), visto: () => 'ok', ribatte: st => ['n', T.pick(st.numeri)], provini: (st, t, q) => ['c', T.shuffle(mano(st, q).filter(c => ed(c) !== 'teschio'))[0]], brighella: () => T.pick(['si', 'no']), copione: (st, t) => ['d', t.l.map(k => sua(st, k))], cambi: () => 'no' };
const avanti = st => {
  st.ora = null; st.tocca = undefined;
  for (let i = 0; i < 4000 && !st.finita; i++) {
    const t = st.coda.shift() || { f: 'giro' }, ferma = FA[t.f](st, t); conteggio(st); if (!ferma || st.finita || st.fase === 'conti') { if (ferma) return true; continue; }
    const q = t.chi[0]; if (!andato(st, q)) return true; st.ora = null; RISP[t.f](st, t, q, PIGRO[t.f](st, t, q));
  }
  return true;
};
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, z = () => nomi.map(() => 0), c = { ...cfg, mazzo: MAZZI[cfg.mazzo] ? cfg.mazzo : 'nuovo' }, copie = composto(c, n), scelto = FIN.find(k => c['f_' + k]);
  const conta = Object.fromEntries(Object.keys(copie).map(k => [k, [numK(c.mazzo, k), copie[k]]]));   // carta: [numero, quante copie]
  const st = { cfg: c, nomi, conta, numeri: numeri(c.mazzo === 'iella' ? { ...conta, teschio: [0, 1] } : conta), finale: c.mazzo === 'maschere' ? scelto || T.pick(FIN) : c.copioni ? T.pick(FIN) : scelto && scelto !== 'alta' ? scelto : 'alta', meta: c.rose > 0 ? c.rose : c.mancia ? c.mazzo === 'iella' ? 4 : 7 : PUNTI[c.mazzo][n - 2], rose: z(), viole: z(), mano: 0, spareggio: null,
    diario: [[]], coda: [{ f: 'mano' }], ora: null, vinte: prima && prima.vinte && prima.vinte.length === n ? prima.vinte.slice() : z(), segreto: { mazzo: [], mani: [], parte: null, visti: [], note: [] } };
  avanti(st); return st;
};
g.privato = (st, j) => {
  const q = j === null ? st.tocca : j, S = st.segreto, t = st.ora; if (q === undefined || q === null || !S.mani[q]) return { m: [], note: [], vede: [] };
  const io = t && t.chi && t.chi.includes(q);
  return { m: S.mani[q].slice(), note: S.note[q].slice(), vede: !io ? [] : t.f === 'visto' ? S.visti[0].slice() : t.f === 'brighella' ? [{ k: t.su, c: sua(st, t.su) }] : t.f === 'copione' ? t.l.map(k => ({ k, c: sua(st, k) })) : [] };
};
g.mancano = st => st.ora && st.ora.chi || [];
g.mossa = (st, j, x, capo) => {
  const t = st.ora; if (st.finita || !t || x === 'tempo') return;
  if (st.fase === 'conti') { if (x !== 'avanti' || !(j === null || capo)) return; st.coda = [{ f: 'mano' }]; st.fase = 'mano'; return avanti(st); }
  if (x === 'vedi') { if (st.fase !== 'copri' || j !== null) return; st.ha = st.tocca; st.fase = t.f; return true; }
  if (x === 'salta') { if (j !== -1) return; RISP[t.f](st, t, t.chi[0], PIGRO[t.f](st, t, t.chi[0])); return avanti(st); }
  if (st.fase === 'copri') return;
  const q = j === null ? t.chi[0] : j; if (!t.chi.includes(q) || !RISP[t.f](st, t, q, x)) return;
  return avanti(st);
};
g.prova = { ed, num, serve, bersagli, perche, obbligo, composto, acaso, PIGRO, avanti, FINE, vivi, iellato, CARTE, MAZZI, elimina };

// ---- le schermate
const { turno: riga, spiega, tocchi } = T.tavolo;
const fig = id => T.fig('diva', id), col = c => porta(c) ? 'lilac' : lato(c) === 'c' ? 'sky' : 'coral', LATI = { c: 'Commedia', t: 'Tragedia' }, FANNO = ['lacrime', 'risate', 'due'];
const cifra = n => n === null ? '★' : n, conLati = st => st.cfg.mazzo === 'maschere' || FANNO.includes(st.finale);
const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const ROSA = v => `<svg class="dv-rosa${v ? ' v' : ''}" viewBox="0 0 24 24" aria-label="${v ? 'rose viola' : 'rose'}"><path d="M12 13v10M12 19c3 0 5-1 6-4-3 0-5 1-6 4z" fill="none" stroke="#5fd28b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12" cy="8" r="7"/><path d="M8.5 7.5a3.6 3.6 0 0 1 7 0 3 3 0 0 1-5.4 1.8 2 2 0 0 1 3-1.8" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const rose = (st, q) => `${ROSA()}<b>${st.rose[q]}</b>${st.cfg.mazzo === 'iella' ? `${ROSA(1)}<b>${st.viole[q]}</b>` : ''}`;
const carta = (st, c, o = {}) => T.tavolo.carta(corto(c), `<s class="is-v">${cifra(num(st, c))}</s>${conLati(st) ? `<s class="dv-lato ${lato(c)}">${LATI[lato(c)]}</s>` : ''}${fig(ed(c))}`, col(c), { c, classe: 'is so dv', ...o });
const testo = (st, c, tutta = true) => { const k = ed(c); return `${cosaK(st.cfg.mazzo, k)}.${porta(c) && tutta ? `<br><b class="dv-v">Con la iella:</b> ${minu(CARTE[k][5])}.` : ''}`; };
const griglia = h => `<div class="tv-mano so-mano dv-mano">${h}</div>`, gettone = (st, c) => `<i class="${porta(c) ? 'v' : ''}${conLati(st) ? ' ' + lato(c) : ''}">${cifra(num(st, c))}</i>`;
const stato = (st, q) => st.out[q] ? 'fuori' : [st.protetti[q] && 'in camerino', st.scudo[q] && 'mantello viola', st.faro === q && 'sotto il faro'].filter(Boolean).join(', ');
// chi c'è: le rose, e i numeri delle carte che ha davanti
const gente = st => `<ul class="dv-gente">${st.nomi.map((_, q) => `<li><button data-chi="${q}" class="${st.out[q] ? 'x' : st.turno === q ? 'y' : ''}"><span>${nome(st, q)}</span><em>${rose(st, q)}</em><div>${st.buttate[q].map(c => gettone(st, c)).join('')}${stato(st, q) ? `<u>${stato(st, q)}</u>` : ''}</div></button></li>`).join('')}</ul>`;
const banco = st => `<button class="dv-banco" data-mazzo><b class="tv-q">${st.mazzo}</b><span>${st.mazzo === 1 ? 'carta' : 'carte'} nel mazzo${st.finale !== 'alta' ? `<small>${FINALI[st.finale][0]}</small>` : ''}</span>${st.scoperte.length ? `<div>${st.scoperte.map(c => gettone(st, c)).join('')}</div>` : ''}</button>`;
const frase = l => l.map(x => `${T.detto(x)}.`).join(' ').replace(/([!?])\./g, '$1'), ultimo = (st, n = 4) => { const d = st.diario.filter(l => l.length), l = d[d.length - 1] || []; return l.length ? `<button class="pp-ultimo" data-storia>${frase(l.slice(-n))}</button>` : ''; };
const foglio = (titolo, dentro, mount) => T.sheet(`<h3>${titolo}</h3>${dentro}`, titolo, mount), CHIUDI = '<button class="btn" data-close>Chiudi</button>';
const scheda = (st, c) => `<div class="pp-scheda"><i>${fig(ed(c))}</i><div><small>Numero ${cifra(num(st, c))}${conLati(st) ? ` · ${LATI[lato(c)]}` : ''}</small><b>${nomeC(c)}</b><p>${testo(st, c)}</p></div></div>`;
// tutte le carte della partita, come il cartoncino della scatola. Con «Aiutami» dice anche quante non si sono ancora viste
const elencoMazzo = (st, mio) => {
  const viste = [...st.buttate.flat(), ...st.scoperte, ...(mio && mio.m || [])], l = Object.keys(st.conta).sort((a, b) => (st.conta[a][0] ?? 99) - (st.conta[b][0] ?? 99));
  return l.map(k => { const n = st.conta[k][1], r = n - viste.filter(c => ed(c) === k).length; return `<div class="dv-voce"><b class="is-v">${cifra(st.conta[k][0])}</b><span><b>${nomeC(k)}</b>${testo(st, k)}</span><em>×${n}${T.opz.aiuti ? `<small>${r ? `${r} non ${r > 1 ? 'viste' : 'vista'}` : 'viste tutte'}</small>` : ''}</em></div>`; }).join('');
};
const ascolta = (el, st) => el.querySelector('.stage').addEventListener('click', e => {
  const v = T.scena.vista(), s = v && v.st && v.st.buttate ? v.st : st, c = e.target.closest('[data-chi]'), i = e.target.closest('[data-nota]');
  if (c) { const q = +c.dataset.chi, l = s.buttate[q]; foglio(nome(s, q), `<p>${stato(s, q) ? `${stato(s, q)[0].toUpperCase()}${stato(s, q).slice(1)}. ` : ''}${l.length ? 'Le carte che ha davanti, dalla prima:' : 'Non ha ancora giocato carte.'}</p>${l.map(x => scheda(s, x)).join('')}${CHIUDI}`); }
  else if (i) foglio(nomeC(i.dataset.nota), scheda(s, i.dataset.nota) + CHIUDI);
  else if (e.target.closest('[data-mazzo]')) foglio('Le carte della partita', `${s.finale !== 'alta' ? `<p><b>${FINALI[s.finale][0]}.</b> ${FINALI[s.finale][1]}.</p>` : ''}<div class="dv-elenco">${elencoMazzo(s, s.mio)}</div>${CHIUDI}`);
  else if (e.target.closest('[data-storia]')) foglio('Cosa è successo', `<div class="pp-storia">${s.diario.filter(l => l.length).reverse().map(l => `<p>${frase(l)}</p>`).join('')}</div>${CHIUDI}`);
});
// ---- scegliere: le persone, il numero e il resto in un foglio solo, e un tasto che dice cosa stai per fare
const tasto = (dato, dentro, classe = '') => `<button class="btn alt ${classe}" aria-pressed="false" ${dato}>${dentro}</button>`;
const tastiN = st => `<div class="dv-numeri">${st.numeri.map(n => tasto(`data-n="${n}"`, `<b>${n}</b><small>${[...Object.keys(st.conta).filter(k => st.conta[k][0] === n), ...(n === 0 && st.cfg.mazzo === 'iella' ? ['teschio'] : [])].map(corto).join(', ')}</small>`)).join('')}</div>`;
const decidi = (st, q, m, c, v, via) => {
  const s = serve(c, v), l = bersagli(st, q, s), vai = (p, n, z) => via(['gioca', c, v, p, n, z]), esce = ['diva', 'teschio', 'tragedia'].includes(ed(c)) && !(v && ed(c) === 'tragedia' && inIella(st, q) > 1);
  const sicuro = (titolo, dice) => foglio(titolo, `<p>${dice}</p><div class="pp-lista"><button class="btn big" id="dv-ok">La gioco lo stesso</button><button class="btn alt" data-close>Torno indietro</button></div>`, f => { f.querySelector('#dv-ok').onclick = e => { e.target.disabled = true; vai([], 0, 0); }; });
  if (esce) return sicuro(nomeC(c), 'Se la giochi <b>esci dalla mano</b>.'); if (!s.p && !s.n && !s.s) return vai([], 0, 0);
  if (s.p && l.length < s.p && !s.parte) return sicuro('Non puoi scegliere nessuno', `La carta va sul tavolo e <b>non fa niente</b>.`);
  const gente = s.p ? `<div class="dv-chi">${st.nomi.map((_, k) => st.out[k] || k === q && !s.io ? '' : tasto(`data-k="${k}"`, k === q ? 'Io' : nome(st, k))).join('')}${s.parte ? tasto('data-z="parte"', 'La carta messa da parte', 'larga') : ''}</div>` : '';
  const altro = s.s ? `<div class="dv-chi">${tasto('data-z="copri"', 'Mi chiudo in camerino', 'larga')}${tasto('data-z="guarda"', 'Guardo l\'ospite segreto', 'larga')}</div>` : s.v ? '<div id="dv-di" hidden><p>Di chi guardi la carta, dopo lo scambio?</p><div class="dv-chi"></div></div>' : '';
  foglio(nomeC(c), `<p>${v ? CARTE[ed(c)][5] : cosaK(st.cfg.mazzo, ed(c))}.</p>${gente}${s.n ? tastiN(st) : ''}${altro}<div class="so-ok"><button class="btn big" id="dv-ok" disabled></button></div>`, f => {
    const ok = f.querySelector('#dv-ok'), chi = k => k === q ? 'me' : nome(st, k); let p = [], n = null, z = 0;
    const su = () => {
      f.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', p.includes(+b.dataset.k))); f.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', n === +b.dataset.n)); f.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === String(z)));
      const no = perche(st, q, m, c, v, p, n, z), d = s.p && !p.length && z !== 'parte' && (s.p > 1 ? 'Scegli due persone' : s.max ? 'Scegli una o due persone' : 'Scegli una persona');
      ok.disabled = !!(d || no); ok.innerHTML = d || no || (s.n ? `Dico ${n}${p.length ? ` ${T.ad(st.nomi[p[0]])} ${chi(p[0])}` : ''}` : z === 'copri' ? 'Mi chiudo in camerino' : z === 'guarda' ? 'Guardo l\'ospite' : z === 'parte' ? 'Guardo quella da parte' : `Scelgo ${T.elenco(p.map(chi))}`);
    };
    const dueDi = () => { const d = f.querySelector('#dv-di'); if (!d) return; d.hidden = p.length < 2; z = 0; d.querySelector('.dv-chi').innerHTML = p.map(k => tasto(`data-z="${k}"`, k === q ? 'La mia' : `${nome(st, k)}`)).join(''); leggi(); };
    const leggi = () => f.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { z = /^\d+$/.test(b.dataset.z) ? +b.dataset.z : b.dataset.z; if (z === 'parte') p = []; T.tone(520, .05); su(); });
    f.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k, no = perchePersona(st, q, s, k), max = s.max || s.p; if (no) return T.vieta(no); if (z === 'parte') z = 0; if (p.includes(k)) p = p.filter(x => x !== k); else p = [...p.slice(0, max > 1 ? max - 1 : 0), k]; T.tone(520, .05); dueDi(); su(); });
    f.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const k = +b.dataset.n; if (k === 1 && vietato1(st, c)) return T.vieta('L\'1 non si può dire'); n = k; T.tone(520, .05); su(); });
    ok.onclick = () => { ok.disabled = true; vai(p, n || 0, z); }; leggi(); su();
  });
};
const note = (st, mio) => mio.note.map(x => `<button class="dv-nota" data-nota="${x.c}"><i>${fig(ed(x.c)) || cifra(num(st, x.c))}</i><span>${T.detto(x.testo)}<b>${nomeC(x.c)}</b></span></button>`).join('');
const diChi = (st, k) => k < 0 ? st.cfg.mazzo === 'ospite' ? 'L\'ospite segreto' : 'La carta messa da parte' : `La carta di ${nome(st, k)}`;
const mie = (st, m, tasti = true) => griglia(m.map(c => carta(st, c, { tasto: tasti, si: true })).join('')), descrivi = st => c => [testo(st, c), nomeC(c), col(c)];
// [il titolo per chi risponde, cosa leggono gli altri dopo il suo nome, la schermata]
const COMPITI = {
  turno: [t => t.bis ? 'Giocane un\'altra' : 'Tocca a te!', '', (st, t, mio, q) => [`${note(st, mio)}${mie(st, mio.m)}`, `${spiega('Una la <b>giochi</b>, l\'altra la <b>tieni</b>. Toccale per sapere cosa fanno.')}<div class="dv-duo"><button class="btn big" id="ok" disabled>Gioca</button><button class="btn big" id="iella" hidden>Con la iella</button></div>`, (el, manda) => {
    const via = x => { T.closeSheet(); manda(x); }, b = el.querySelector('#ok'), i = el.querySelector('#iella'); let s = null;
    tocchi(el, descrivi(st), c => { s = c; b.disabled = !c; i.hidden = !(c && porta(c) && iellato(st, q)); b.textContent = !c ? 'Gioca' : i.hidden ? `Gioca ${minu(nomeC(c))}` : 'Normale'; });
    const va = v => { const ob = obbligo(st, mio.m, iellato(st, q)); if (ob.length && !ob.includes(s)) return T.vieta(`Con quella in mano devi giocare ${minu(nomeC(ob[0]))}`); decidi(st, q, mio.m, s, v, via); }; b.onclick = () => va(0); i.onclick = () => va(1);
  }]],
  visto: ['Guarda bene', 'guarda una carta', (st, t, mio) => [`<div class="dv-vede">${mio.vede.map(x => `<figure>${carta(st, x.c)}<figcaption>${t.testo || diChi(st, x.k)}</figcaption></figure>`).join('')}</div>`, `${mio.vede.length === 1 ? spiega(testo(st, mio.vede[0].c), nomeC(mio.vede[0].c), col(mio.vede[0].c)) : ''}<button class="btn big" id="ok" data-x="ok">Ho visto</button>`]],
  ribatte: ['Adesso dillo tu', 'risponde con un numero', (st, t) => [`<p class="nota"><b>${nome(st, t.su)}</b> ha sbagliato. Che numero ha in mano?</p>${tastiN(st)}`, '<button class="btn big" id="ok" disabled>Scegli un numero</button>', (el, manda) => {
    const b = el.querySelector('#ok'); let n = null; el.querySelectorAll('[data-n]').forEach(x => x.onclick = () => { n = +x.dataset.n; T.tone(520, .05); el.querySelectorAll('[data-n]').forEach(y => y.setAttribute('aria-pressed', y === x)); b.disabled = false; b.textContent = `Dico ${n}`; }); b.onclick = () => { b.disabled = true; manda(['n', n]); };
  }]],
  provini: ['Quale tieni?', 'fa i provini', (st, t, mio) => [mie(st, mio.m), `${spiega('Tocca quella che <b>tieni</b>. Le altre vanno in fondo al mazzo: se vuoi, tocca anche quella che va <b>sotto a tutte</b>.')}<button class="btn big" id="ok" disabled>Quale tieni?</button>`, (el, manda) => {
    const b = el.querySelector('#ok'), s = [], tasti = [...el.querySelectorAll('.tv-mano button')], dice = el.querySelector('.tv-spiega');
    tasti.forEach(x => x.onclick = () => { const c = x.dataset.c; if (s.includes(c)) s.splice(s.indexOf(c), 1); else { if (s.length > 1) s.pop(); s.push(c); } T.tone(520, .05); tasti.forEach(y => { y.setAttribute('aria-pressed', y.dataset.c === s[0]); y.classList.toggle('butto', y.dataset.c === s[1]); }); b.disabled = !s.length; b.textContent = s.length ? `Tengo ${minu(nomeC(s[0]))}` : 'Quale tieni?'; dice.innerHTML = T.tavolo.dentro(testo(st, c), `${nomeC(c)}${c === s[0] ? ': la tieni' : c === s[1] ? ': sotto a tutte' : ''}`); });
    b.onclick = () => { b.disabled = true; manda(['c', ...s]); };
  }]],
  brighella: ['Vuoi scambiare?', 'decide se scambiare la carta', (st, t, mio) => [`<div class="dv-vede"><figure>${carta(st, mio.vede[0].c)}<figcaption>${diChi(st, t.su)}</figcaption></figure><figure>${mio.m.map(c => carta(st, c)).join('')}<figcaption>La tua</figcaption></figure></div>`, '<div class="duo2"><button class="btn big" data-x="si">Scambio</button><button class="btn big" data-x="no">Tengo la mia</button></div>']],
  copione: ['Ridai le carte', 'ridà le carte a tutti', (st, t, mio) => [`<div class="tv-mano dv-ridai">${mio.vede.map((x, i) => `<figure><span data-posto="${i}">${carta(st, x.c, { tasto: true, si: true })}</span><figcaption>${nome(st, x.k)}</figcaption></figure>`).join('')}</div>`, `${spiega('Tocca due carte per <b>scambiarle</b> di posto.')}<button class="btn big" id="ok">Le lascio così</button>`, (el, manda) => {
    const l = mio.vede.map(x => x.c), b = el.querySelector('#ok'); let su = null;
    el.querySelector('.dv-ridai').onclick = e => { const p = e.target.closest('[data-posto]'); if (!p) return; const i = +p.dataset.posto; T.tone(520, .05); if (su === null || su === i) { su = su === i ? null : i; } else { [l[su], l[i]] = [l[i], l[su]]; su = null; b.textContent = 'Le ridò così'; } el.querySelectorAll('[data-posto]').forEach((x, k) => { x.innerHTML = carta(st, l[k], { tasto: true, si: true }); x.firstChild.setAttribute('aria-pressed', k === su); }); el.querySelector('.tv-spiega').innerHTML = T.tavolo.dentro(testo(st, l[i]), nomeC(l[i])); };
    b.onclick = () => { b.disabled = true; manda(['d', l]); };
  }]],
  cambi: ['Hanno indovinato!', 'può cambiare la carta', (st, t, mio) => [mie(st, mio.m, false), `${spiega('Ormai lo sanno tutti. Se vuoi la butti e ne <b>peschi un\'altra</b>.')}<div class="duo2"><button class="btn big" data-x="si">La cambio</button><button class="btn big" data-x="no">La tengo</button></div>`]]
};
const titolo = t => typeof COMPITI[t.f][0] === 'function' ? COMPITI[t.f][0](t) : COMPITI[t.f][0];
// a mano finita: le carte di chi è rimasto, e a chi vanno le rose
const conti = st => { const l = tutti(st).sort((a, b) => st.vincono.includes(b) - st.vincono.includes(a) || st.out[a] - st.out[b]); return `<ul class="dv-conti">${l.map(q => { const c = st.scoperta[q][0], p = st.premi.filter(x => x[0] === q); return `<li class="${st.vincono.includes(q) ? 'y' : st.out[q] ? 'x' : ''}"><i>${c ? `${fig(ed(c))}<s class="is-v">${cifra(num(st, c))}</s>` : ''}</i><span><b>${nome(st, q)}</b>${c ? nomeC(c) : st.out[q] ? 'Fuori' : ''}</span><em>${rose(st, q)}</em>${p.length ? `<u>${p.map(x => `+1 ${x[1]}`).join(' · ')}</u>` : ''}</li>`; }).join('')}</ul>`; };
g.scena = (st, j, capo) => {
  const t = st.ora, mia = t && t.chi.length && (st.cfg.tel ? t.chi.includes(j) : true), mio = st.mio || { m: [], note: [], vede: [] }, k = st.tocca, chi = k === undefined || k === null ? '' : nome(st, k), q = j === null ? k : j;
  const m = f => (el, manda, nuovo) => { alto(el); ascolta(el, st); if (f) f(el, manda, nuovo); }, nota = `mano ${st.mano}`, sotto = `<div class="dv-sotto" data-vivo>${banco(st)}${gente(st)}</div>`;
  if (st.fase === 'fine') { const [a, b, f] = T.tavolo.vinta(st, `${st.partita !== null ? `<p class="nota">${frase(st.diario[st.diario.length - 1].slice(-1))}</p>` : ''}${conti(st)}`, capo); return [a, b, (el, manda, nuovo) => { f(el, manda, nuovo); ascolta(el, st); }]; }
  if (st.fase === 'conti') return [`<div class="who corto"><p class="lead">${st.vincono.length > 1 ? 'Vincono la mano' : 'Vince la mano'}</p><p class="n">${T.elenco(st.vincono.map(x => nome(st, x))) || 'Nessuno'}</p></div>${ultimo(st)}${conti(st)}`, `${spiega(st.spareggio ? `Siete pari: la prossima mano è solo tra <b>${T.elenco(st.spareggio.map(x => nome(st, x)))}</b>.` : st.cfg.mazzo === 'iella' ? `Per vincere servono <b>${st.meta} rose rosse</b> o <b>${st.meta + 1} viola</b>.` : `Per vincere servono <b>${st.meta} rose</b>.`)}${j === null || capo ? '<button class="btn big" id="ok" data-x="avanti">Prossima mano</button>' : '<p class="tocca">Aspettate la prossima mano</p>'}`, m()];
  if (st.fase === 'copri') return [`<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${t.f === 'turno' ? '' : `<p>${titolo(t)}</p>`}</div>${ultimo(st)}${sotto}`, '<button class="btn big" id="vedi" data-x="vedi">Vedi la tua carta</button>', m()];
  if (mia) { const [mezzo, basso, mount] = COMPITI[t.f][2](st, t, mio, q); return [`${riga(true, titolo(t), j === null ? chi : nota)}${t.f === 'turno' && !t.bis ? ultimo(st) : ''}${mezzo}${sotto}`, basso, m(mount)]; }
  return [`${riga(false, t.f === 'turno' ? `Tocca ${T.ad(st.nomi[k])} ${chi}` : `${chi} ${COMPITI[t.f][1]}`, nota)}${ultimo(st)}${note(st, mio)}${sotto}${mio.m.length ? mie(st, mio.m) : ''}`, mio.m.length ? spiega('Questa è <b>la tua carta</b>. Toccala per sapere cosa fa.') : spiega(st.out[q] ? 'Sei fuori da questa mano. Guarda chi vince: <b>la prossima</b> rientri.' : ''), m(el => tocchi(el, descrivi(st)))];
};
Object.defineProperty(g, 'rules', { get: () => {
  const v = T.scena.vista(), s = v && v.g === g && v.st, e = s ? s.cfg : { mazzo: mazzoOra(), ...ESP.leggi() }, copie = composto(e, s ? s.nomi.length : 2), mz = e.mazzo, l = Object.keys(copie).sort((a, b) => (numK(mz, a) ?? 99) - (numK(mz, b) ?? 99)); if (mz === 'iella') l.push('teschio');
  const finto = { cfg: e, finale: 'alta' };
  return `<ol><li>Hai <b>una carta sola</b> in mano: è chi porta il tuo biglietto alla diva.</li><li>Al tuo turno ne peschi una e <b>ne giochi una delle due</b>. Succede quello che c'è scritto.</li><li>Fai <b>uscire</b> gli altri, oppure resta fino all'ultimo: quando il mazzo finisce, vince il <b>numero più alto</b>.</li><li>Chi vince la mano prende <b>una rosa</b>. Vince la partita chi arriva per primo alle rose che servono.</li></ol>
    ${mz === 'iella' ? '<h4>La iella</h4><ol><li>Se davanti hai una carta <b>viola</b>, porti iella. Da lì in poi delle carte viola puoi usare la <b>seconda faccia</b>.</li><li>Però a ogni tuo turno, prima di pescare, scopri tante carte del mazzo quante sono le tue viola: se ne esce <b>una viola, sei fuori</b>.</li><li>Chi vince la mano portando iella prende una rosa <b>viola</b>. Si vince con 2 rosse o 3 viola.</li><li>A fine mano, chi ha lo stesso numero <b>esce</b>.</li></ol>' : ''}
    ${mz === 'maschere' || e.copioni || FIN.some(k => k !== 'alta' && e['f_' + k]) ? `<h4>Come si vince la mano</h4><ul class="so-cosa">${Object.values(FINALI).map(x => `<li><b>${x[0]}</b> ${x[1]}</li>`).join('')}</ul>` : ''}
    <h4>Le carte</h4><div class="pp-ruoli">${l.map(k => scheda(finto, k)).join('')}</div>
    <h4>Da sapere</h4><ol><li>All'inizio di ogni mano <b>una carta va da parte</b>, e nessuno sa qual è.</li><li>Chi è <b>in camerino</b> non si può scegliere. Se non puoi scegliere nessuno, la carta non fa niente.</li><li>Quando esci, la tua carta si <b>scopre</b> e non fa niente.</li>${e.mancia ? `<li>${REGOLE.mancia[1]}.</li>` : ''}<li>Se siete in tanti, entrano da sole altre carte: se no il mazzo finisce subito.</li></ol>`;
} });
T.scena.gioco(g);
}
