{
// Arriva il maresciallo! (0.61.0), a scena: dadi, si tira finché si osa. Regole e valori dei quartieri dal foglio ufficiale 42787 (Monopoly Express;
// docs/espansioni.md, punto 4): undici dadi, tre col maresciallo su due facce, sette coi quartieri, uno con le casette. Nostro dove il foglio tace: quali
// quartieri stanno su quale dado, e le facce del dado delle casette. Le casette sono quattro in tutto e restano di chi le ha.
// quanti dadi | valore di un dado, se il quartiere non è finito | quartiere completo
const LUOGHI = { m: [2, 50, 600], a: [3, 100, 1000], r: [3, 150, 1500], o: [3, 200, 1800], s: [3, 250, 2200], g: [3, 300, 2700], v: [3, 400, 3000], b: [3, 500, 3500], t: [4, 200, 2500], u: [2, 100, 800] };
const DADI = ['artmgb', 'aromsv', 'aotugv', 'rotms?', 'artuvb', 'romug?', 'aotusb'].map(x => [...x]), LEGGE = [['P', 'P', 'V', '', '', ''], ['P', 'P', '', '', '', ''], ['P', 'P', '', '', '', '']], CASA = ['casa', 'casa', 'rotta', 'hotel', 'grazia', 'grazia'];
const { COL } = T.affari, { turno, spiega, dentro } = T.tavolo, FILA = Object.keys(LUOGHI), punti = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), CASETTE = 4;
const lui = (st, k) => `*${st.nomi[k]}*`, quanti = (l, c) => l.filter(x => x[1] === c).length, pieno = (l, c) => quanti(l, c) >= LUOGHI[c][0], fatto = l => FILA.some(c => pieno(l, c));
const liberi = st => st.dadi.flatMap((f, i) => i > 2 && f && !st.messi.some(x => x[0] === i) ? [i] : []), prese = st => st.pol.filter(Boolean).length;

const g = {
  id: 'maresciallo', aiuti: 'Ti dico quanto rischi a tirare ancora', min: 2, max: 4, name: 'Arriva il maresciallo!', color: 'sky', meta: 'Da 2 a 4 · dadi: tiri finché hai coraggio',
  icon: T.icon('<path d="M14 50C14 30 30 18 50 18s36 12 36 32l-6 8H20z"/><path d="M12 62h76c2 9-6 16-14 17-16-4-32-4-48 0-8-1-16-8-14-17z"/><circle cx="50" cy="40" r="9" fill="currentColor"/>'),
  get rules() {
    return `<ol><li>Tiri <b>dieci dadi</b>. Su sette ci sono i quartieri: metti sul tabellone quelli che vuoi. <b>Poi non si tolgono più</b>.</li><li>Tiri ancora quelli rimasti, o ti <b>fermi e segni</b>.</li>
      <li>Su tre dadi c'è il <b>maresciallo</b> 👮. Quelli che escono restano lì: <b>al terzo perdi tutto il turno</b>.</li></ol><div class="mr-pol esempio">${[1, 1, 1].map(() => `<i class="su">${disegno('P')}</i>`).join('')}</div>
      <ol start="4"><li>Vince chi arriva per primo al <b>traguardo</b>.</li></ol><h3>Quanto valgono</h3><div class="mr-tab guida">${FILA.map(c => luogo(c, [])).join('')}</div>
      <p>Se ti fermi, dei quartieri <b>non finiti ne conta uno solo</b>, il migliore: ogni suo dado vale poco.</p>
      <h3>Le altre facce</h3><div class="mr-guida"><p><i>${disegno('?')}</i><span>Il jolly: vale un dado di un quartiere che scegli tu. Uno per quartiere.</span></p><p><i>${disegno('V')}</i><span>Passi dal Via: <b>200</b> punti.</span></p>
      <p><i>${T.paeseFig('casa')}</i><span>Finito un quartiere, si tira anche il dado delle casette. Ogni casetta sono <b>1.000 punti a ogni turno</b> in cui segni. Ce ne sono quattro per tutti.</span></p><p><i>${T.paeseFig('casarotta')}</i><span>Perdi una casetta.</span></p><p><i>${T.paeseFig('albergo')}</i><span>L'albergo: <b>5.000</b> punti, ma solo se hai tutte e quattro le casette.</span></p><p><i>${T.paeseFig('chiavi')}</i><span>Un maresciallo se ne va.</span></p></div>`;
  },
  cosa: 'tirano i dadi dal loro'
};
g.righe = c => T.segAuto('Fino a quanto?', 'goal', [[10000, '10.000'], [15000, '15.000'], [25000, '25.000']], c.goal);
g.auto = { goal: [[0, 15000], [4, 10000]] };
g.leggi = () => ({ goal: +T.segv('goal'), tel: T.on('tel') });

g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, st = { nomi, cfg, punti: nomi.map(() => 0), case: nomi.map(() => 0), vinte: prima ? prima.vinte : nomi.map(() => 0), log: '' };
  st.tocca = st.primoDi = prima ? (prima.primoDi + 1) % n : T.rnd(n);
  return pulisci(st);
};
g.aggiungi = (st, x) => { st.nomi.push(x); for (const y of ['punti', 'case', 'vinte']) st[y].push(0); };
const pulisci = st => Object.assign(st, { di: st.tocca, fase: 'tiro', lancio: 0, dadi: Array(10).fill(null), casa: null, pol: [false, false, false], messi: [], passaggi: 0, hotel: 0, esito: null });

// ---- i conti: i quartieri finiti, il migliore di quelli a metà, le casette, il Via, l'albergo. [[cosa, punti]…]
const conti = (st, l = st.messi) => {
  const pieni = FILA.filter(c => pieno(l, c)), meta = FILA.filter(c => !pieno(l, c)).map(c => [c, l.filter(x => x[1] === c && !x[2]).length * LUOGHI[c][1]]).reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]), k = st.di;
  return [...pieni.map(c => [COL[c].n, LUOGHI[c][2]]), ...meta[1] ? [[`un pezzo di ${COL[meta[0]].n}`, meta[1]]] : [], ...st.case[k] ? [[st.case[k] > 1 ? `${st.case[k]} casette` : 'una casetta', st.case[k] * 1000]] : [], ...st.passaggi ? [['il Via', st.passaggi * 200]] : [], ...st.hotel ? [['l\'albergo', st.hotel * 5000]] : []];
};
const somma = l => l.reduce((a, x) => a + x[1], 0);
// chi si ferma mette tutto quello che può: prima i dadi col colore, poi i jolly dove rendono di più
const tutto = st => {
  const l = [...st.messi], jolly = [];
  liberi(st).forEach(i => { const f = st.dadi[i]; if (f === '?') jolly.push(i); else if (!pieno(l, f)) l.push([i, f, 0]); });
  const prova = (l, r) => !r.length ? l : [prova(l, r.slice(1)), ...FILA.filter(c => !pieno(l, c) && !l.some(x => x[1] === c && x[2])).map(c => prova([...l, [r[0], c, 1]], r.slice(1)))].reduce((a, b) => somma(conti(st, b)) > somma(conti(st, a)) ? b : a);
  return prova(l, jolly);
};
const puo = (st, l, i, c) => { const f = st.dadi[i]; return !!LUOGHI[c] && !pieno(l, c) && (f === '?' ? !l.some(x => x[1] === c && x[2]) : f === c); };

const tira = st => {
  st.lancio++; st.casa = null; st.suono = 'tic'; const k = st.di, dice = [];
  st.dadi = st.dadi.map((_, i) => i < 3 ? st.pol[i] ? 'P' : LEGGE[i][T.rnd(6)] : st.messi.some(x => x[0] === i) ? null : DADI[i - 3][T.rnd(6)]);
  if (st.dadi[0] === 'V') { st.passaggi++; dice.push('Passi dal *Via*: 200 punti.'); }
  const prima = prese(st); st.pol = st.pol.map((p, i) => p || st.dadi[i] === 'P');
  if (prese(st) > 2) return fine(st, 0, true);
  if (prese(st) > prima) st.suono = 'no';
  if (fatto(st.messi)) {
    st.casa = CASA[T.rnd(6)];
    ({
      casa: () => { const c = st.case.reduce((a, b) => a + b) < CASETTE; if (c) { st.case[k]++; st.suono = 'si'; } dice.push(c ? 'Una *casetta*: 1.000 punti a ogni turno.' : 'Una casetta, ma *sono finite*.'); },
      rotta: () => { dice.push(st.case[k] ? 'Crolla una *casetta*.' : 'Casetta rotta, ma non ne hai.'); if (st.case[k]) { st.case[k]--; st.suono = 'no'; } },
      hotel: () => { const c = st.case[k] >= CASETTE; if (c) { st.hotel++; st.suono = 'si'; } dice.push(c ? 'L\'*albergo*: 5.000 punti!' : 'L\'albergo, ma servono *quattro casette*.'); },
      grazia: () => { const i = st.pol.indexOf(true); if (i >= 0) { st.pol[i] = false; st.dadi[i] = ''; st.suono = 'si'; } dice.push(i >= 0 ? 'Un *maresciallo se ne va*.' : 'La chiave, ma non serviva.'); }
    })[st.casa]();
  }
  st.log = dice.join(' ');
  return true;
};
const fine = (st, p, preso) => {
  const k = st.di; st.punti[k] += p; st.fase = 'fatto';
  st.esito = { p, preso, l: preso ? [] : conti(st) }; st.suono = preso ? 'boom' : 'si';
  if (st.punti[k] >= st.cfg.goal) return T.tavolo.finita(st, [k]);
  st.tocca = T.dopo(st, k);
  return true;
};
const ferma = st => { st.messi = tutto(st); return fine(st, somma(conti(st)), false); };

g.mossa = (st, j, x) => {
  if (st.fase === 'fine') return;
  if (x === 'salta') { if (st.fase === 'tiro' && st.lancio) return ferma(st); st.tocca = T.dopo(st, st.tocca); if (st.fase === 'tiro') pulisci(st); return true; }
  if (!T.tua(st, j)) return;
  const [che, put = []] = Array.isArray(x) ? x : [x];
  if (che === 'fermo') return st.fase === 'tiro' && st.lancio ? ferma(st) : undefined;
  if (che !== 'tira' || !Array.isArray(put) || put.length > 7) return;
  if (st.fase === 'fatto') { pulisci(st); return tira(st); }
  const l = [...st.messi], ok = liberi(st);
  for (const p of put) { if (!Array.isArray(p) || !ok.includes(p[0]) || l.some(y => y[0] === p[0]) || !puo(st, l, p[0], p[1])) return; l.push([p[0], p[1], st.dadi[p[0]] === '?' ? 1 : 0]); }
  st.messi = l;
  return tira(st);
};

// ---- come si vede
const nomeH = (st, k) => T.esc(st.nomi[k]), disegno = f => f ? T.paeseFig({ '?': 'jolly', V: 'dadovia', P: 'maresciallo' }[f] || COL[f].l[0]) : '', chiama = f => f === '?' ? 'jolly' : f === 'V' ? 'il Via' : f === 'P' ? 'maresciallo' : f ? COL[f].n : 'vuoto';
// un quartiere sul tabellone: una casella per dado. nuovi: quelli appena scelti, ancora da confermare
const luogo = (c, l, nuovi = []) => {
  const [n, , v] = LUOGHI[c], qui = [...l, ...nuovi.map(x => [...x, 'n'])].filter(x => x[1] === c);
  return `<div class="mr-l${qui.length >= n ? ' ok' : ''}" style="--c:var(--${COL[c].c})" aria-label="${COL[c].n}: ${qui.length} su ${n}, vale ${punti(v)}"><span>${Array.from({ length: n }, (_, i) => `<s class="${qui[i] ? qui[i][3] ? 'su n' : 'su' : ''}">${disegno(qui[i] && qui[i][2] ? '?' : c)}</s>`).join('')}</span><b>${punti(v)}</b></div>`;
};
const tabellone = (st, nuovi) => FILA.map(c => luogo(c, st.messi, nuovi)).join('');
const classifica = st => `<ul class="res mr-res" data-vivo>${st.nomi.map((x, k) => `<li class="${k === st.tocca ? 'y' : ''}"><span>${T.esc(x)}</span>${st.case[k] ? `<i>${'🏠'.repeat(st.case[k])}</i>` : ''}<b>${punti(st.punti[k])}</b></li>`).join('')}</ul>`;
const legge = st => `<div class="mr-pol">${[0, 1, 2].map(i => `<i class="${st.pol[i] ? 'su' : ''}${st.lancio && st.dadi[i] !== null && !st.pol[i] ? ' tirato' : ''}" aria-label="${st.pol[i] ? 'maresciallo' : chiama(st.dadi[i])}">${disegno(st.pol[i] ? 'P' : st.dadi[i])}</i>`).join('')}<p>${st.casa ? `<i class="casa">${T.paeseFig({ rotta: 'casarotta', hotel: 'albergo', grazia: 'chiavi' }[st.casa] || st.casa)}</i>` : ''}<span>${prese(st) ? `${prese(st)} su 3` : 'Al terzo 👮 perdi tutto'}</span></p></div>`;
let scelta = { n: '', l: [] };   // i dadi scelti e non ancora confermati: restano anche se lo schermo si rifà

g.scena = (st, j, capo) => {
  const alto = el => el.querySelector('.stage').classList.add('alto');
  if (st.fase === 'fine') { const [a, b, m] = T.tavolo.vinta(st, `<p class="nota">con <b>${punti(st.punti[st.vince[0]])}</b> punti</p>${classifica(st)}<div class="mr-tab">${tabellone(st)}</div>`, capo); return [a, b, m]; }
  const mia = T.tua(st, j), io = mia && j !== null, e = st.esito, chi = nomeH(st, st.tocca), tocca = io ? 'Tocca a te!' : `Tocca ${T.ad(st.nomi[st.tocca])} ${chi}`;
  if (e) return [`${turno(io, tocca, `si vince a ${punti(st.cfg.goal)}`)}<div class="mr-esito${e.preso ? ' preso' : ''}"><b>${e.preso ? '👮 Arriva il maresciallo!' : `${nomeH(st, st.di)}: +${punti(e.p)}`}</b><p>${e.preso ? `${nomeH(st, st.di)} perde tutto il turno.` : e.l.map(([x, v]) => `${x} <u>${punti(v)}</u>`).join(' · ') || 'Niente da segnare.'}</p></div>${legge(st)}<div class="mr-tab">${tabellone(st)}</div>${classifica(st)}`,
    mia ? '<button class="btn big" id="tira" data-x="tira">Tira i dadi</button>' : T.toccaRiga(st), alto];
  const lib = liberi(st), chiave = `${st.r}-${st.di}-${st.lancio}-${st.punti.join()}`, restano = 3 - prese(st);
  if (scelta.n !== chiave) scelta = { n: chiave, l: [] };
  const rischio = T.opz.aiuti ? `Se tiri ancora rischi <b>${restano > 2 ? 'pochissimo' : restano > 1 ? '1 su 9' : '1 su 3'}</b>.` : '';
  const dadi = st.lancio ? `<div class="mr-dadi" data-l="${st.lancio}">${lib.map(i => { const f = st.dadi[i]; return `<button data-i="${i}" style="--c:var(--${f === '?' ? 'ink' : COL[f].c})" aria-pressed="false" aria-label="${chiama(f)}"${mia ? '' : ' disabled'}>${disegno(f)}</button>`; }).join('') || '<p class="nota">I dadi dei quartieri sono tutti sul tabellone</p>'}</div>` : '';
  return [`${turno(io, tocca, st.lancio ? `lancio ${st.lancio}` : `si vince a ${punti(st.cfg.goal)}`)}${legge(st)}${dadi}<div class="mr-tab">${tabellone(st)}</div>${classifica(st)}`,
    !mia ? `${st.log ? `<p class="nota">${T.detto(st.log)}</p>` : ''}${T.toccaRiga(st)}` : st.lancio ? `${spiega('')}<button class="btn big" id="tira">Tira ancora</button><button class="btn alt" id="fermo" data-x="fermo">Fermati: +${punti(somma(conti(st, tutto(st))))}</button>` : `${spiega('Tiri dieci dadi. Metti sul tabellone quelli che ti servono, e decidi se tirare ancora.')}<button class="btn big" id="tira" data-x="tira">Tira i dadi</button>`,
    (el, manda, nuovo) => {
      alto(el);
      const l = [...el.querySelectorAll('.mr-dadi button')], sp = el.querySelector('.tv-spiega'), tab = el.querySelector('.mr-tab'), b = el.querySelector('#tira');
      if (nuovo && st.lancio && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.querySelectorAll('.mr-dadi button,.mr-pol .tirato,.mr-pol .casa').forEach(q => q.classList.add('gira'));
      if (!mia || !st.lancio) return;
      const con = () => scelta.l.map(([i, c]) => [i, c, st.dadi[i] === '?' ? 1 : 0]), segna = dado => {
        l.forEach(q => q.setAttribute('aria-pressed', scelta.l.some(x => x[0] === +q.dataset.i))); tab.innerHTML = tabellone(st, con());
        sp.innerHTML = dentro(dado ? `Le sue facce: ${DADI[dado - 3].map(f => `<span class="mr-f">${disegno(f)}</span>`).join('')}` : `${st.log ? T.detto(st.log) : lib.length ? 'Tocca i dadi da <b>mettere</b>.' : ''} ${rischio}`);
        b.textContent = scelta.l.length ? `Metti ${scelta.l.length > 1 ? `questi ${scelta.l.length}` : 'questo'} e tira ancora` : 'Tira ancora';
      };
      l.forEach(q => q.onclick = () => {
        const i = +q.dataset.i, f = st.dadi[i], c0 = [...st.messi, ...con()], su = scelta.l.some(x => x[0] === i); T.tone(520, .05);
        if (su) { scelta.l = scelta.l.filter(x => x[0] !== i); return segna(i); }
        if (f !== '?') { if (!puo(st, c0, i, f)) { segna(i); sp.innerHTML = dentro(`<b>${COL[f].n}</b> è già pieno: questo dado si ritira.`); return; } scelta.l.push([i, f]); return segna(i); }
        T.sheet(`<h3>Il jolly: in quale quartiere?</h3><div class="mr-tab scegli">${FILA.filter(c => puo(st, c0, i, c)).map(c => `<button data-c="${c}">${luogo(c, c0)}</button>`).join('')}</div><button class="btn alt" data-close>Lascia stare</button>`, 'Il jolly', s => s.querySelectorAll('[data-c]').forEach(y => y.onclick = () => { T.closeSheet(); scelta.l.push([i, y.dataset.c]); segna(i); }));
      });
      b.onclick = () => { el.querySelectorAll('.actions button').forEach(y => { y.disabled = true; y.dataset.fermo = 1; }); manda(['tira', scelta.l]); };
      segna();
    }];
};
T.maresciallo = { LUOGHI, DADI, LEGGE, CASA, conti, somma, tutto, puo, liberi, prese, pulisci, pieno };   // per le prove
T.scena.gioco(g);
}
