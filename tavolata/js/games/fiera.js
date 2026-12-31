{
// Le carte di Natale (0.27.0), a scena: Mercante in fiera e Sette e mezzo. Sono giochi tradizionali;
// le figure della fiera sono le nostre. Le monete sono finte: servono solo a vedere chi vince.
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
const monete = n => `${n} ${Math.abs(n) === 1 ? 'moneta' : 'monete'}`;

// ================= Mercante in fiera =================
const FIGURE = T.righe(`L'albero
La stella
Il regalo
La campana
Il pupazzo
La sciarpa
La renna
Il biscotto
L'arancia
Il brindisi
La corona
La maschera
Il cilindro
Il violino
Il tamburo
Il gufo
Il gallo
L'elefante
La tartaruga
Il pesce
La rosa
Il fungo
La luna
La barca
L'ancora
Il palloncino
La ruota
La giostra
Il diamante
Il castello
L'ombrello
La chiave
Il quadrifoglio
Il gatto
Il treno
Il formaggio
La torta
La chitarra
Il girasole
La coccinella`);
const INIZIO = 20, POSTA = 10;
const fig = c => `<i class="fg" role="img" aria-label="${FIGURE[c]}">${T.fig('varie', 'f' + c)}</i>`;
const mf = {
  id: 'fiera', min: 2, max: 16, name: 'Mercante in fiera', color: 'coral', meta: 'Da 2 a 16 · chi ha le tre carte giuste?',
  icon: T.icon('<path d="M10 40l8-24h64l8 24zM14 46h72v44H14z" opacity=".45"/><path d="M10 40h16a8 8 0 0 1-16 0zM26 40h16a8 8 0 0 1-16 0zM42 40h16a8 8 0 0 1-16 0zM58 40h16a8 8 0 0 1-16 0zM74 40h16a8 8 0 0 1-16 0zM40 60h20v30H40z"/>'),
  rules: '<ol><li>Ognuno ha le sue <b>figure</b> e 10 monete. Le altre 10 vanno nel montepremi.</li><li>Il mercante gira le carte una alla volta: la figura girata <b>esce</b> dal gioco.</li><li>Tocca una tua figura per <b>venderla</b>: gli altri la comprano con le monete.</li><li>Le ultime <b>3 figure</b> vincono i premi. Vince chi ha più monete.</li></ol>',
  cosa: 'vedono, vendono e comprano dal loro'
};
mf.righe = c => `<div class="blk"><span>Figure a testa<small>In tanti sono di meno: ce ne sono 40</small></span>${T.seg('c', [[4, '4'], [6, '6'], [10, '10']], c.c || 6)}</div>`;
mf.leggi = () => ({ c: +(T.segv('c') || 6) });
mf.inizia = (cfg, nomi) => {
  // tutti con lo stesso numero di figure; in due con quattro a testa ne restano 5 da girare
  const q = Math.min(cfg.c, Math.floor(FIGURE.length / nomi.length)), l = T.shuffle(FIGURE.map((_, i) => i)).slice(0, q * nomi.length);
  return { cfg, nomi, di: Object.fromEntries(l.map((c, i) => [c, i % nomi.length])), vendi: {}, monete: nomi.map(() => INIZIO - POSTA), piatto: POSTA * nomi.length,
    fase: 'gira', gira: l.length - 3, ultima: -1, era: -1, log: 'Il mercante gira la prima carta', premi: [], segreto: { l: T.shuffle(l) } };
};
// i premi: metà al primo, poi il 30 e il 20 per cento (dal terzo, che esce prima)
const premio = (st, k) => { const t = Math.round(st.piatto * .2), s = Math.round(st.piatto * .3); return [t, s, st.piatto - t - s][k]; };
mf.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  if (x === 'gira') {
    if (!capo) return;
    const c = st.segreto.l.pop(), k = st.di[c];
    st.ultima = c; st.era = k; st.suono = 'tic';
    delete st.vendi[c];
    if (st.fase === 'gira') {
      delete st.di[c]; st.gira--;
      st.log = `*${FIGURE[c]}* di ${st.nomi[k]}: fuori!`;
      if (!st.gira) st.fase = 'premi', st.vendi = {};
      return true;
    }
    const n = premio(st, st.premi.length);
    st.premi.push([c, k, n]); st.monete[k] += n; st.suono = 'si';
    st.log = `*${FIGURE[c]}*: ${st.nomi[k]} vince ${monete(n)}!`;
    if (st.premi.length === 3) { st.fase = 'fine'; st.finita = true; st.suono = 'vince'; }
    return true;
  }
  if (st.fase !== 'gira') return;
  const [, v, p] = /^vendi (\d+) (\d+)$/.exec(x) || [], di = c => c in st.di && (j === null || st.di[c] === j);
  if (v) { if (!di(v) || +p < 1 || +p > 50) return; st.vendi[v] = +p; st.suono = 'tic'; return 'resta'; }
  const [, r] = /^ritira (\d+)$/.exec(x) || [];
  if (r) { if (!di(r)) return; delete st.vendi[r]; return 'resta'; }
  // compra: col telefono solo si dice anche chi
  const [, c, chi] = /^compra (\d+)(?: (\d+))?$/.exec(x) || [], k = j === null ? +chi : j;
  if (!c || !(c in st.vendi) || !(k < st.nomi.length) || st.di[c] === k || st.monete[k] < st.vendi[c]) return;
  const da = st.di[c], n = st.vendi[c];
  st.monete[k] -= n; st.monete[da] += n; st.di[c] = k; delete st.vendi[c];
  st.log = `${st.nomi[k]} compra *${FIGURE[c]}* da ${st.nomi[da]} per ${monete(n)}`; st.suono = 'si';
  return 'resta';
};
mf.scena = (st, j, capo) => {
  const fine = st.fase === 'fine', top = Math.max(...st.monete), w = st.nomi.filter((_, k) => st.monete[k] === top);
  const mie = k => Object.keys(st.di).filter(c => st.di[c] === k);
  const tasto = c => { const mia = st.fase === 'gira' && (j === null || st.di[c] === j); return `<button class="fgb${c in st.vendi ? ' vende' : ''}" data-c="${c}"${mia || c in st.vendi ? '' : ' disabled'} aria-label="${FIGURE[c]}">${fig(c)}${c in st.vendi ? `<b>${st.vendi[c]}</b>` : ''}</button>`; };
  const cima = fine ? `<div class="who corto"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(T.esc))}</p><p>con ${monete(top)}</p></div>`
    : `<div class="banco">${st.ultima < 0 ? '<div class="fcarta coperta">?</div>' : `<div class="fcarta">${fig(st.ultima)}</div>`}<div data-vivo><p class="frase">${T.detto(st.log)}</p><p class="nota">${st.fase === 'gira' ? `Da girare: <b>${st.gira}</b>` : 'Restano <b>le 3 vincenti</b>'}<br>Montepremi: <b>${st.piatto}</b></p></div></div>`;
  const podio = st.premi.length ? `<ul class="res colonna">${st.premi.map(([c, k, n], i) => `<li${i === 2 ? ' class="y"' : ''}><span>${3 - i}° premio: ${fig(c)} ${T.esc(st.nomi[k])}</span><b>+${n}</b></li>`).join('')}</ul>` : '';
  const vende = st.fase === 'gira' ? Object.keys(st.vendi).map(c => `<button class="compra" data-c="${c}"${st.di[c] === j || j !== null && st.monete[j] < st.vendi[c] ? ' disabled' : ''}>${fig(c)}<span>${st.di[c] === j ? 'La vendi' : `Compra da ${T.esc(st.nomi[st.di[c]])}`}</span><b>${st.vendi[c]}</b></button>`).join('') : '';
  return [`${cima}${podio}
    ${j !== null && !fine ? `<div class="mf-mie" data-vivo><p class="lead">Le tue figure${st.fase === 'gira' && mie(j).length ? ': toccane una per venderla' : ''}</p><div>${mie(j).map(tasto).join('') || `<p class="nota">Finite!${st.fase === 'gira' ? ' Comprane una' : ''}</p>`}</div></div>` : ''}
    <div data-vivo class="vetrina">${vende}</div>
    ${fine ? T.punteggi(st, st.monete, st.monete.indexOf(top)) : `<ul class="banchi${st.nomi.length > 4 ? ' tanti' : ''}" data-vivo>${st.nomi.map((x, k) => `<li class="${k === j ? 'io' : ''}"><p><b>${T.esc(x)}</b><span aria-label="${monete(st.monete[k])}">${st.nomi.length > 4 ? st.monete[k] : monete(st.monete[k])}</span></p><div>${j === null ? mie(k).map(tasto).join('') : mie(k).map(fig).join('')}</div></li>`).join('')}</ul>`}`,
  fine ? T.fineTasti(capo) : capo ? `<button class="btn big" id="gira" data-x="gira">${st.fase === 'gira' ? 'Gira una carta' : `Scopri il ${['terzo', 'secondo', 'primo'][st.premi.length]} premio`}</button>` : '<p class="tocca">Le carte le gira chi ha aperto la stanza</p>',
  (el, tocca) => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelector('.stage').addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b || b.disabled) return;
      const v = T.scena.vista(), st = v && v.st, c = b.dataset.c;   // lo stato di adesso, non quello di quando si è disegnato
      if (!st || !(c in st.di)) return;
      const mia = j === null ? !b.classList.contains('compra') : st.di[c] === j, nome = FIGURE[c];
      if (mia && !(j === null && c in st.vendi)) return T.sheet(`<h3>${fig(c)} ${nome}</h3><p class="lead">A quanto la vendi?</p><div class="prezzi">${[1, 2, 3, 5, 8, 10, 15, 20].map(p => `<button class="btn alt" data-p="${p}">${p}</button>`).join('')}</div>${c in st.vendi ? '<button class="btn" id="tieni">Non la vendo più</button>' : '<button class="btn" data-close>Lascia stare</button>'}`, nome, s => {
        s.querySelectorAll('[data-p]').forEach(q => q.onclick = () => { T.closeSheet(); tocca(`vendi ${c} ${q.dataset.p}`); });
        const t = s.querySelector('#tieni'); if (t) t.onclick = () => { T.closeSheet(); tocca('ritira ' + c); };
      });
      if (j !== null) return tocca('compra ' + c);
      T.sheet(`<h3>${fig(c)} ${nome}</h3><p class="lead">Chi la compra per ${monete(st.vendi[c])}?</p><div class="prezzi nomi">${st.nomi.map((x, k) => k === st.di[c] ? '' : `<button class="btn alt" data-k="${k}"${st.monete[k] < st.vendi[c] ? ' disabled' : ''}>${T.esc(x)}</button>`).join('')}</div><button class="btn" id="tieni">Non la vende più</button>`, nome, s => {
        s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => { T.closeSheet(); tocca(`compra ${c} ${q.dataset.k}`); });
        s.querySelector('#tieni').onclick = () => { T.closeSheet(); tocca('ritira ' + c); };
      });
    });
  }];
};
T.scena.gioco(mf);

// ================= Sette e mezzo =================
const MATTA = 'Rd', MEZZO = 7.5;
const punti = k => 'FCR'.includes(k[0]) ? .5 : k[0] === 'A' ? 1 : +k[0];
const senza = l => l.filter(k => k !== MATTA).reduce((n, k) => n + punti(k), 0);
// il re di denari è la matta: vale quello che serve di più. Coi due mazzi (in più di 8) in mano ne possono capitare due
const somma = l => {
  let v = [senza(l)];
  l.forEach(k => { if (k === MATTA) v = v.flatMap(s => [.5, 1, 2, 3, 4, 5, 6, 7].map(x => s + x)); });
  const buone = v.filter(s => s <= MEZZO);
  return buone.length ? Math.max(...buone) : Math.min(...v);
};
const dice = n => n === .5 ? '½' : String(n).replace('.5', ' e ½');
// quanto vale la matta va scritto: 3 e il re di denari fanno 7, e senza dirlo sembrava un conto sbagliato (l'utente, 31/12/2026)
const matta = l => { const n = l.filter(k => k === MATTA).length; return n && somma(l) <= MEZZO ? `${n > 1 ? 'le matte valgono' : 'la matta vale'} <b>${dice(somma(l) - senza(l))}</b>` : ''; };
// sette e mezzo con due carte sole vince su tutto il resto e paga doppio
const forza = l => somma(l) > MEZZO ? -1 : somma(l) === MEZZO && l.length === 2 ? 8 : somma(l);
const sm = {
  id: 'settemezzo', min: 2, max: 16, name: 'Sette e mezzo', color: 'mint', meta: 'Da 2 a 16 · carta o sto?',
  icon: T.icon('<rect x="14" y="20" width="44" height="64" rx="7" transform="rotate(-10 36 52)" opacity=".45"/><path d="M44 16h38a7 7 0 0 1 7 7v54a7 7 0 0 1-7 7H44a7 7 0 0 1-7-7V23a7 7 0 0 1 7-7zm5 16v8h16L52 70h9l14-32v-6z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Hai una carta <b>coperta</b>: guardala e scegli quanto puntare.</li><li><b>Carta</b> per averne un\'altra, <b>Sto</b> per fermarti. Dal 1 al 7 valgono il loro numero, le figure <b>mezzo</b>. Oltre 7 e mezzo hai perso.</li><li>Il <b>re di denari</b> è la matta: vale quello che ti serve.</li><li>Vinci se fai più del <b>banco</b>. Pari vince il banco. 7 e mezzo con due carte paga <b>doppio</b>.</li></ol>',
  cosa: 'vedono la carta coperta sul loro'
};
sm.righe = c => `<div class="blk"><span>Chi fa il banco?</span>${T.seg('b', [['t', 'Il telefono'], ['u', 'A turno']], c.b || 't')}</div>
  ${T.segAuto('Quante mani?', 'mani', [[5, '5'], [10, '10'], [15, '15']], c.mani)}`;
sm.auto = { mani: [[0, 10], [6, 7], [10, 5], [14, 4]] };
sm.leggi = () => ({ b: T.segv('b') || 't', mani: +(T.segv('mani') || 10) });
// in più di 8 un mazzo solo finisce a metà mano: due, come al tavolo
const mazzo = st => T.shuffle(st.nomi.length > 8 ? [...T.nap.tutte, ...T.nap.tutte] : T.nap.tutte);
const pesca = st => {
  // finito il mazzo si rimescola quello che non è in tavola
  if (!st.segreto.mazzo.length) { const fuori = new Set([...st.segreto.c, st.segreto.cb, ...st.carte.flat(), ...st.cb]); st.segreto.mazzo = mazzo(st).filter(k => !fuori.has(k)); }
  return st.segreto.mazzo.pop();
};
const mano = st => {
  // chi è uscito dalla stanza sta fermo un giro
  const qui = st.nomi.map((_, k) => k).filter(k => !(st.via || []).includes(k)), n = qui.length, da = st.mano++ + st.da;
  const b = st.cfg.b === 'u' ? da % n : -1;
  st.banco = b < 0 ? -1 : qui[b];
  st.carte = st.nomi.map(() => []); st.cb = []; st.fatto = st.nomi.map((_, k) => qui.includes(k) ? '' : 'dopo'); st.viste7 = null; st.esiti = null;
  st.punta = st.nomi.map((_, k) => (st.punta || [])[k] || 2);
  st.segreto = { mazzo: mazzo(st), c: [], cb: null };
  st.segreto.c = st.nomi.map(() => st.segreto.mazzo.pop()); if (st.banco < 0) st.segreto.cb = st.segreto.mazzo.pop();
  st.ordine = qui.map((_, i) => qui[((b < 0 ? da : b + 1) + i) % n]);   // il banco è ultimo
  st.tocca = st.ordine[0]; st.fase = 'copri'; st.log = st.banco < 0 ? 'Il banco è il telefono' : `Il banco è ${st.nomi[st.banco]}`;
  return true;
};
sm.inizia = (cfg, nomi) => { const st = { cfg, nomi, monete: nomi.map(() => 20), mano: 0, da: T.rnd(nomi.length) }; mano(st); return st; };
// chi arriva a metà gioca dalla mano dopo
sm.aggiungi = (st, nome) => { st.nomi.push(nome); st.monete.push(20); st.punta.push(2); st.carte.push([]); st.fatto.push('dopo'); st.segreto.c.push(null); };
sm.privato = (st, j) => st.segreto.c[j === null ? st.tocca : j] || null;
const tutte = (st, k) => [st.segreto.c[k], ...st.carte[k]];
const conti = st => {
  if (st.banco < 0) {
    // il telefono si ferma a 5, come fanno tanti; se hanno sballato tutti non tira
    const vivi = st.nomi.some((_, k) => st.fatto[k] === 'sta');
    while (vivi && somma([st.segreto.cb, ...st.cb]) < 5) st.cb.push(pesca(st));
  }
  const b = st.banco < 0 ? [st.segreto.cb, ...st.cb] : tutte(st, st.banco), fb = forza(b);
  st.esiti = st.nomi.map((_, k) => {
    if (k === st.banco || st.fatto[k] === 'dopo') return 0;
    const f = forza(tutte(st, k)), p = st.punta[k];
    return f < 0 ? -p : f > fb ? f === 8 ? 2 * p : p : -p;
  });
  if (st.banco >= 0) st.esiti[st.banco] = -st.esiti.reduce((a, b) => a + b, 0) || 0;
  st.esiti.forEach((n, k) => { st.monete[k] += n; });
  st.viste7 = { c: st.nomi.map((_, k) => st.fatto[k] === 'dopo' ? null : tutte(st, k)), b };
  st.tocca = undefined; st.fase = 'conti'; st.suono = st.esiti.some(n => n > 0) ? 'si' : 'no';
  return true;
};
const avanti = st => {
  const k = st.ordine[st.ordine.indexOf(st.tocca) + 1];
  if (k === undefined || k === st.banco && !st.nomi.some((_, q) => q !== k && st.fatto[q] === 'sta')) return conti(st);
  st.tocca = k; st.fase = 'copri';
  return true;
};
sm.mossa = (st, j, x, capo) => {
  if (st.fase === 'conti') {
    if (x !== 'ok' || !capo) return;
    if (st.mano < st.cfg.mani) return mano(st);
    st.fase = 'fine'; st.finita = true; st.suono = 'vince';
    return true;
  }
  if (st.fase === 'fine') return;
  const k = st.tocca, nome = st.nomi[k];
  if (x === 'salta') { st.fatto[k] = 'sta'; st.log = `${nome} sta`; return avanti(st); }
  if (!T.tua(st, j)) return;
  if (x === 'vedi') { if (j !== null) return; st.fase = 'mano'; return true; }
  if (j === null && st.fase !== 'mano') return;
  const [, p] = /^p (1|2|5|10)$/.exec(x) || [];
  if (p) { if (st.carte[k].length || k === st.banco) return; st.punta[k] = +p; return 'resta'; }
  if (x === 'sto') { st.fatto[k] = 'sta'; st.log = `${nome} sta con ${st.carte[k].length + 1} ${st.carte[k].length ? 'carte' : 'carta'}`; st.suono = 'tic'; return avanti(st); }
  if (x !== 'carta') return;
  st.carte[k].push(pesca(st)); st.suono = 'tic';
  const s = somma(tutte(st, k));
  if (s > MEZZO) { st.fatto[k] = 'no'; st.log = `${nome} ha *sballato* con ${dice(s)}`; st.suono = 'no'; return avanti(st); }
  if (s === MEZZO) { st.fatto[k] = 'sta'; st.log = `${nome} sta con ${st.carte[k].length + 1} carte`; return avanti(st); }
  st.log = `${nome} chiede carta`;
  return true;
};
const carta = (k, w = 40, c = '') => `<span class="oc np${c}" style="--w:${w}px" role="img" aria-label="${T.nap.nome(k)}">${T.nap.svg(k)}</span>`;
const dorso = (w = 40) => `<span class="oc np dorso" style="--w:${w}px" role="img" aria-label="Carta coperta"></span>`;
sm.scena = (st, j, capo) => {
  const n = st.nomi.length, testa = `<p class="fase giorno">Mano ${st.mano} di ${st.cfg.mani}</p>`;
  if (st.fase === 'fine') {
    const top = Math.max(...st.monete), w = st.nomi.filter((_, k) => st.monete[k] === top);
    return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(T.esc))}</p><p>con ${monete(top)}</p></div>${T.punteggi(st, st.monete, st.monete.indexOf(top))}`, T.fineTasti(capo)];
  }
  if (st.fase === 'conti') {
    const riga = (nome, l, d, tot) => `<li${d > 0 ? ' class="y"' : ''}><p><b>${nome}</b><span>${somma(l) > MEZZO ? 'sballato' : forza(l) === 8 ? '7 e ½ doppio!' : dice(somma(l))}</span></p><div>${l.map(k => carta(k, 28)).join('')}${matta(l) ? `<span class="mt">${matta(l)}</span>` : ''}</div>${d === null ? '' : `<p class="num"><b>${d > 0 ? '+' : ''}${d}</b><span>ne ha ${tot}</span></p>`}</li>`;
    return [`${testa}<ul class="sm-conti">${st.banco < 0 ? riga('Il banco', st.viste7.b, null) : ''}${st.nomi.map((x, k) => st.viste7.c[k] ? riga(T.esc(x) + (k === st.banco ? ' (banco)' : ''), st.viste7.c[k], st.esiti[k], st.monete[k]) : '').join('')}</ul>`,
      capo ? `<button class="btn big" id="ok" data-x="ok">${st.mano < st.cfg.mani ? 'Un\'altra mano' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', el => { el.querySelector('.stage').classList.add('alto'); }];
  }
  const k = j === null ? st.tocca : j, mia = T.tua(st, j), banco = k === st.banco;
  const tavolo = `<ul class="sm-tav${n > 4 ? ' tanti' : ''}">${st.ordine.filter(q => q !== j || !mia).map(q => `<li class="${q === st.tocca ? 'ora' : ''}${st.fatto[q] === 'no' ? ' no' : ''}"><p><b>${T.esc(st.nomi[q])}</b>${q === st.banco ? '<span>banco</span>' : st.fatto[q] || st.carte[q].length ? `<span>punta ${st.punta[q]}</span>` : ''}</p><div>${dorso(26)}${st.carte[q].map(c => carta(c, 26)).join('')}</div></li>`).join('')}</ul>`;
  if (j === null && st.fase === 'copri') return [`${testa}${tavolo}<p class="frase">${T.detto(st.log)}</p><div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${T.esc(st.nomi[k])}</p></div>`,
    `<button class="btn big" id="vedi" data-x="vedi">Vedi la tua carta</button>`, el => { el.querySelector('.stage').classList.add('alto'); }];
  if (st.fatto[k] === 'dopo') return [`${testa}<div class="who"><p class="n">Entri dalla prossima mano</p></div>${tavolo}`, T.toccaRiga(st)];
  const l = [st.mio, ...st.carte[k]], tot = somma(l), w = l.length > 3 ? 62 : 84;
  return [`${testa}<p class="frase">${T.detto(st.log)}</p>
    <div class="sm-mia">${carta(l[0], w, ' cop')}${l.slice(1).map((c, i) => carta(c, w, i === l.length - 2 && mia ? ' nuova' : '')).join('')}</div>
    <p class="sm-tot">${tot > MEZZO ? 'Hai sballato' : `Hai <b>${dice(tot)}</b>`}</p>${matta(l) ? `<p class="nota">Re di denari: ${matta(l)}</p>` : ''}
    ${banco ? '<p class="nota">Fai tu il <b>banco</b>: a pari vinci tu</p>' : !mia ? '' : `<div class="sm-punta" data-vivo><span>Quanto scommetti?</span>${[1, 2, 5, 10].map(p => `<button data-x="p ${p}" aria-pressed="${st.punta[k] === p}"${mia && !st.carte[k].length ? '' : ' disabled'}>${p}</button>`).join('')}</div>`}${j === null ? '' : tavolo}`,
  mia ? '<div class="duo2"><button class="btn big" id="carta" data-x="carta">Carta</button><button class="btn big alt" id="sto" data-x="sto">Sto</button></div>' : T.toccaRiga(st),
  el => { el.querySelector('.stage').classList.add('alto'); }];
};
T.scena.gioco(sm);
}
