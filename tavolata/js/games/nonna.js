{
// Non svegliare la nonna (0.35.0), a scena: il primo dei giochi ispirati a quelli in scatola. La meccanica è quella
// del «pesca e spera» (chi pesca la carta brutta è fuori); ambientazione, carte, testi e disegni sono nostri.
// La nonna dorme e si ruba dalla dispensa: a turno si giocano le carte che si vogliono, poi si pesca. Nel mazzo ci
// sono tante nonne quanti siete meno uno. Con la camomilla ci si salva, e la nonna torna nel mazzo dove si vuole.
// Il mazzo e le mani restano da chi apre (st.segreto); in fondo alla lista del mazzo c'è la prima carta da pescare.
const CARTE = {
  camomilla: ['Camomilla', 'Ti salva, da sola', 'lemon'],
  piedi: ['Punta di piedi', 'Finisci senza pescare', 'mint'],
  spinta: ['Vai avanti tu', 'Il prossimo fa due turni', 'orange'],
  sbircia: ['Sbircia', 'Vedi le prossime tre', 'sky'],
  mescola: ['Rimescola', 'Mescoli il mazzo', 'lilac'],
  tasca: ['Mani in tasca', 'Rubi una carta', 'pink'],
  silenzio: ['Silenzio!', 'Annulli una carta', 'coral']
};
const ORDINE = Object.keys(CARTE), ATTESA = 4000;
// quante di ogni tipo: col telefono solo niente «Silenzio!», le carte in mano degli altri non si vedono
const GIRO = ['piedi', 'spinta', 'sbircia', 'sbircia', 'mescola', 'tasca', 'tasca', 'silenzio', 'silenzio'];

// ---- i disegni: contorno spesso, colori pieni
const X = '#2a0f14', svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${X}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const occhiali = '<circle cx="37" cy="54" r="10" fill="#fff"/><circle cx="63" cy="54" r="10" fill="#fff"/><path d="M47 54h6" fill="none"/>';
const NONNA = f => `<circle cx="50" cy="15" r="11" fill="#d9d4e3"/><path d="M15 60c0-26 13-38 35-38s35 12 35 38c0 6-4 8-8 6H23c-4 2-8 0-8-6z" fill="#d9d4e3"/><path d="M23 56c0-17 10-23 27-23s27 6 27 23c0 22-12 36-27 36S23 78 23 56z" fill="#f6c9a0"/>${f}`;
const DISEGNI = {
  dorme: svg(NONNA('<path d="M29 54q7 6 14 0M57 54q7 6 14 0M44 75q6 4 12 0" fill="none"/><path d="M76 8h12L76 22h12" fill="none" stroke="#5ec8f2"/>')),
  nonna: svg(NONNA(`${occhiali}<circle cx="39" cy="55" r="3" fill="${X}"/><circle cx="61" cy="55" r="3" fill="${X}"/><path d="M26 39l16 5M74 39l-16 5" fill="none"/><ellipse cx="50" cy="77" rx="10" ry="8" fill="#e0263c"/>`)),
  camomilla: svg('<path d="M36 10q-6 8 0 16M54 10q-6 8 0 16" fill="none" stroke="#fff"/><path d="M72 46h8a11 11 0 0 1 0 24h-9" fill="none"/><path d="M14 36h60v24c0 16-10 26-24 26H38C24 86 14 76 14 60z" fill="#fff"/><path d="M14 46h60v-8H14z" fill="#ffd23f"/><circle cx="44" cy="64" r="6" fill="#ffd23f"/>'),
  piedi: svg('<path d="M34 10h30v42l22 14c8 6 4 22-8 22H52c-12 0-18-8-18-18z" fill="#7fdba0"/><path d="M34 10h30v14H34z" fill="#fff"/><path d="M36 74c8-4 14 2 14 12M70 58c-4 6-2 12 6 14" fill="none"/>'),
  spinta: svg('<path d="M10 40h44V20l36 30-36 30V60H10z" fill="#ff9f1c"/><path d="M20 50h22" fill="none" stroke="#fff"/>'),
  sbircia: svg('<path d="M6 50c12-20 26-30 44-30s32 10 44 30c-12 20-26 30-44 30S18 70 6 50z" fill="#fff"/><circle cx="50" cy="50" r="17" fill="#5ec8f2"/><circle cx="50" cy="50" r="6" fill="#2a0f14"/>'),
  mescola: svg('<path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#2a0f14" stroke-width="17"/><path d="M14 26h14c20 0 26 46 46 46h4M14 72h14c8 0 13-7 18-16M56 42c5-9 10-16 18-16h4" fill="none" stroke="#b9a6ff" stroke-width="8"/><path d="M76 12l16 14-16 14zM76 58l16 14-16 14z" fill="#b9a6ff"/>'),
  tasca: svg('<circle cx="50" cy="28" r="20" fill="#f2c48d"/><circle cx="43" cy="22" r="2" fill="#2a0f14"/><circle cx="57" cy="26" r="2" fill="#2a0f14"/><path d="M14 38h72v24c0 18-16 28-36 32-20-4-36-14-36-32z" fill="#ff8fc7"/><path d="M14 38h72v12H14z" fill="#fff"/>'),
  silenzio: svg('<path d="M12 50c10-14 24-16 38-8 14-8 28-6 38 8-10 18-24 24-38 24S22 68 12 50z" fill="#ff6b57"/><path d="M12 50h76" fill="none"/><path d="M43 92V24a7 7 0 0 1 14 0v68z" fill="#f6c9a0"/>')
};

const g = {
  id: 'nonna', min: 2, max: 16, name: 'Non svegliare la nonna', color: 'lilac', meta: 'Da 2 a 16 · pesca e spera: chi la sveglia è fuori',
  icon: T.icon('<circle cx="46" cy="18" r="11"/><path d="M12 62c0-24 12-34 34-34s34 10 34 34c0 20-14 30-34 30S12 82 12 62z" opacity=".55"/><path d="M26 58q7 6 14 0M52 58q7 6 14 0" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M76 6h16L76 24h16" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  rules: '<ol><li>La nonna dorme e voi le svuotate la dispensa. Al tuo turno giochi <b>le carte che vuoi</b>, anche nessuna, poi <b>peschi</b>.</li><li>Peschi <b>la nonna</b>? Si è svegliata: sei <b>fuori</b>!</li><li>Se hai la <b>camomilla</b> ti salvi. E rimetti la nonna nel mazzo <b>dove vuoi tu</b>, in segreto.</li><li>Vince <b>l\'ultimo</b> che resta.</li></ol><p>Tutti partono con una camomilla e quattro carte. Cosa fa ogni carta c\'è scritto sopra.</p>',
  cosa: 'tengono le carte sul loro'
};
g.auto = { carte: [[0, 6], [6, 4], [10, 3]] };
g.righe = c => T.segAuto('Quanto dura?', 'carte', [[3, 'Poco'], [4, 'Il giusto'], [6, 'Tanto']], c.carte);
g.leggi = () => ({ carte: +(T.segv('carte') || 4), tel: T.on('tel') });

const via = (st, k) => (st.via || []).includes(k);
const nome = (st, k) => T.esc(st.nomi[k]);
const vivi = st => st.nomi.map((_, k) => k).filter(k => st.vivi[k] && !via(st, k));
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.mazzo = st.segreto.mazzo.length; return true; };
g.inizia = (cfg, nomi, prima) => {
  const n = nomi.length, giro = GIRO.filter(c => cfg.tel || c !== 'silenzio');
  const m = T.shuffle(Array.from({ length: n * (4 + cfg.carte) }, (_, i) => giro[i % giro.length])), mani = nomi.map(() => ['camomilla', ...m.splice(0, 4)]);
  const mazzo = T.shuffle([...m, ...Array(Math.max(1, Math.round(n / 4))).fill('camomilla'), ...Array(n - 1).fill('nonna')]);
  const st = { cfg, nomi, vivi: nomi.map(() => true), nonne: n - 1, tocca: T.rnd(n), turni: 1, fase: cfg.tel ? 'turno' : 'copri', att: null, vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { mazzo, mani, nuova: null } };
  st.log = `La nonna dorme. Comincia *${nomi[st.tocca]}*`;
  conta(st);
  return st;
};
// m: la mano; s: le tre carte sbirciate; u: l'ultima pescata
g.privato = (st, j) => {
  const k = j === null ? st.tocca : j, { mazzo, mani, nuova } = st.segreto;
  return { m: (mani[k] || []).slice().sort((a, b) => ORDINE.indexOf(a) - ORDINE.indexOf(b)), s: st.fase === 'sbircia' && k === st.tocca ? mazzo.slice(-3).reverse() : null, u: nuova && nuova[0] === k ? nuova[1] : null };
};
const passa = (st, turni) => { st.tocca = T.dopo(st, st.tocca, k => st.vivi[k]); st.turni = turni; st.fase = st.cfg.tel ? 'turno' : 'copri'; return conta(st); };
const fineTurno = st => { if (st.turni < 2) return passa(st, 1); st.turni--; st.fase = 'turno'; return conta(st); };
// resta uno solo al tavolo (gli altri sono fuori o sono usciti dalla stanza): vince
const resta = (st, l = vivi(st)) => { if (l.length > 1) return; st.fase = 'fine'; st.finita = true; st.att = st.fine = null; st.vince = l.length ? l[0] : st.tocca; st.vivi[st.vince] = true; st.vinte[st.vince]++; st.tocca = undefined; st.suono = 'vince'; return conta(st); };
const scarta = (st, k, c) => { const m = st.segreto.mani[k], i = m.indexOf(c); if (i < 0) return false; m.splice(i, 1); return true; };
// la carta giocata succede davvero (nessuno ha detto «Silenzio!», o si sono annullati tra loro)
const succede = st => {
  const { c, su, no } = st.att, k = st.tocca, S = st.segreto, chi = st.nomi[k];
  st.att = null; st.fine = null; st.fase = 'turno';
  if (no) { st.log = `*${CARTE[c][0]}* annullata: tocca ancora ${T.ad(chi)} ${chi}`; return conta(st); }
  if (c === 'piedi') { st.log = `*${chi}* se ne va in punta di piedi`; return fineTurno(st); }
  if (c === 'spinta') { const t = (st.turni > 1 ? st.turni : 0) + 2; passa(st, t); st.log = `*${chi}* manda avanti *${st.nomi[st.tocca]}*: ${t} turni`; return true; }
  if (c === 'sbircia') { st.fase = 'sbircia'; st.log = `*${chi}* sbircia le prossime carte`; }
  if (c === 'mescola') { S.mazzo = T.shuffle(S.mazzo); st.log = `*${chi}* rimescola il mazzo`; }
  if (c === 'tasca') { const m = S.mani[su], x = m.splice(T.rnd(m.length), 1)[0]; if (x) { S.mani[k].push(x); S.nuova = [k, x]; } st.log = `*${chi}* ruba una carta ${T.ad(st.nomi[su])} *${st.nomi[su]}*`; }
  return conta(st);
};
const pesca = st => {
  const S = st.segreto, k = st.tocca, chi = st.nomi[k], c = S.mazzo.pop();
  S.nuova = null;
  if (c !== 'nonna') {
    S.mani[k].push(c); S.nuova = [k, c]; st.log = `*${chi}* pesca: tutto tranquillo`; st.suono = 'tic';
    if (st.cfg.tel) return fineTurno(st);
    st.fase = 'preso';
    return conta(st);
  }
  if (scarta(st, k, 'camomilla')) { st.fase = 'nonna'; st.suono = 'tempo'; return conta(st); }
  st.vivi[k] = false; st.nonne--; S.mani[k] = []; st.fase = 'fuori'; st.suono = 'boom';
  return conta(st);
};
// la nonna torna nel mazzo: quante carte ha sopra
const POSTI = [['In cima', () => 0], ['Seconda', () => 1], ['Terza', () => 2], ['A metà', n => n >> 1], ['In fondo', n => n], ['A caso', n => T.rnd(n + 1)]];
const rimette = (st, q) => { const m = st.segreto.mazzo; m.splice(m.length - Math.min(m.length, POSTI[q][1](m.length)), 0, 'nonna'); st.log = `*${st.nomi[st.tocca]}* ha riaddormentato la nonna. Dov'è finita?`; };
g.mossa = (st, j, x, capo) => {
  const S = st.segreto, k = st.tocca, mia = T.tua(st, j);
  if (!['fine', 'fuori'].includes(st.fase) && vivi(st).length < 2) return resta(st);
  if (st.fase === 'attesa') {
    if (x === 'tempo') return succede(st);
    if (x !== 'silenzio' || j === null || !st.vivi[j] || j === st.att.u || !scarta(st, j, 'silenzio')) return;
    st.att.no = !st.att.no; st.att.u = j; st.fine = Date.now() + ATTESA; st.suono = 'no';
    return conta(st);
  }
  if (st.fase === 'fine') return;
  if (st.fase === 'fuori') return (x === 'ok' && (mia || capo) || x === 'salta') && (resta(st) || passa(st, 1));
  // chi è uscito dalla stanza: si va avanti senza
  if (x === 'salta') { if (st.fase === 'nonna') rimette(st, 5); else st.log = `*${st.nomi[k]}* non c'è: si va avanti`; if (via(st, k)) st.vivi[k] = false; return resta(st) || passa(st, 1); }
  if (!mia) return;
  if (st.fase === 'copri') return x === 'vedi' && (st.fase = 'turno', true);
  if (st.fase === 'preso') return x === 'ok' && fineTurno(st);
  if (st.fase === 'sbircia') return x === 'ok' && (st.fase = 'turno', true);
  if (st.fase === 'nonna') { const [, q] = /^metti ([0-5])$/.exec(x) || []; if (!q) return; rimette(st, +q); return fineTurno(st); }
  if (x === 'pesca') return pesca(st);
  if (!Array.isArray(x) || x[0] !== 'g' || !CARTE[x[1]] || ['camomilla', 'silenzio'].includes(x[1])) return;
  const [, c, su = -1] = x;
  if (c === 'tasca' && !(Number.isInteger(su) && su !== k && st.vivi[su] && S.mani[su].length)) return;
  if (!scarta(st, k, c)) return;
  st.att = { c, su, u: k, no: false }; st.suono = 'tic'; S.nuova = null;
  if (!st.cfg.tel) return succede(st);
  st.fase = 'attesa'; st.dura = ATTESA; st.fine = Date.now() + ATTESA;
  return conta(st);
};

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
const figura = (c, sotto = '') => `<div class="nn-carta" style="--c:var(--${CARTE[c][2]})">${DISEGNI[c]}<b>${CARTE[c][0]}</b>${sotto}</div>`;
g.scena = (st, j, capo) => {
  const k = st.tocca, chi = k === undefined ? '' : nome(st, k), mia = T.tua(st, j), mio = st.mio || { m: [] };
  const gente = `<ul class="res${st.nomi.length > 6 ? ' tanti' : ''}">${st.nomi.map((x, q) => `<li class="${st.vivi[q] ? q === k ? 'y' : '' : 'x'}">${T.esc(x)} <b>${st.vivi[q] ? st.quante[q] : 'fuori'}</b></li>`).join('')}</ul>`;
  if (st.fase === 'fine') return [`<div class="nn-grande">${DISEGNI.dorme}</div><div class="who corto"><p class="lead">La dispensa è tutta di</p><p class="n">${nome(st, st.vince)}</p><p>e la nonna non lo saprà mai</p></div>${st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="fase giorno">Partite vinte</p>${T.punteggi(st, st.vinte, st.vince)}` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'fuori') return [`<div class="nn-grande sveglia">${DISEGNI.nonna}</div><div class="who corto falso"><p class="lead">La nonna ha beccato</p><p class="n">${chi}</p><p>${j === k ? 'Sei fuori! Adesso fai il tifo' : 'Niente camomilla: è fuori!'}</p></div>${gente}`,
    mia || capo ? '<button class="btn big" id="ok" data-x="ok">Si va avanti</button>' : T.toccaRiga(st), alto];
  if (st.fase === 'nonna') return [`<div class="nn-grande sveglia">${DISEGNI.nonna}</div><div class="who corto"><p class="lead">La nonna si è svegliata!</p><p class="n">${chi}</p><p>le dà la camomilla e si salva</p></div>
    ${mia ? `<p class="nota">Dove la rimetti nel mazzo? <b>È un segreto</b></p><div class="scelte">${POSTI.map(([t], q) => `<button data-x="metti ${q}">${t}</button>`).join('')}</div>` : gente}`, mia ? '' : `<p class="tocca">${chi} la rimette nel mazzo</p>`, alto];
  if (st.fase === 'preso') return [`<div class="who corto"><p class="lead">Hai pescato</p></div>${mio.u ? figura(mio.u, `<small>${CARTE[mio.u][1]}</small>`) : ''}`, '<button class="btn big" id="ok" data-x="ok">Fatto, nascondi</button>'];
  if (st.fase === 'sbircia' && mia) return [`<p class="say piccolo">Le prossime carte</p><div class="nn-tre">${(mio.s || []).map((c, i) => `<div><span>${i ? `${i + 1}ª` : 'La prima'}</span>${c === 'nonna' ? `<div class="nn-carta brutta">${DISEGNI.nonna}<b>La nonna!</b></div>` : figura(c)}</div>`).join('')}</div>`, '<button class="btn big" id="ok" data-x="ok">Ho visto</button>'];
  const rischio = Math.max(1, Math.round(st.mazzo / Math.max(1, st.nonne)));
  const tavolo = `<div class="dub nn"><div class="nn-mazzo" role="img" aria-label="Il mazzo: ${st.mazzo} carte">${DISEGNI.dorme}<b>${st.mazzo}</b></div><div><p class="frase">${T.detto(st.log)}</p><p class="nota">Nonne nel mazzo: <b>${st.nonne}</b> · una carta su <b>${rischio}</b></p></div></div>`;
  if (st.fase === 'copri') return [`${tavolo}${gente}<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[k])}</p><p class="n">${chi}</p>${st.turni > 1 ? `<p>Deve fare <b>${st.turni} turni</b></p>` : ''}</div>`, '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>', alto];
  const tipi = [...new Set(mio.m)], attesa = st.fase === 'attesa', a = st.att, gioca = mia && st.fase === 'turno';
  const posso = attesa && j !== null && st.vivi[j] && j !== a.u && mio.m.includes('silenzio');
  const mano = `<div class="nn-mano">${tipi.map(c => { const n = mio.m.filter(y => y === c).length; return `<button data-c="${c}" style="--c:var(--${CARTE[c][2]})" class="${mio.u === c ? 'nuova' : ''}" aria-pressed="false"${gioca && !['camomilla', 'silenzio'].includes(c) ? '' : ' disabled'}><i>${DISEGNI[c]}</i><span><b>${CARTE[c][0]}${n > 1 ? ` ×${n}` : ''}</b><small>${CARTE[c][1]}</small></span></button>`; }).join('')}</div>`;
  const sopra = attesa ? `<div class="card scheda nn-att${a.no ? ' no' : ''}" style="--c:var(--${CARTE[a.c][2]})"><span class="k">${chi} gioca</span><span class="t">${CARTE[a.c][0]}${a.su >= 0 ? ` ${T.ad(st.nomi[a.su])} ${nome(st, a.su)}` : ''}</span><span class="k">${a.u !== k || a.no ? `${nome(st, a.u)}: Silenzio! ${a.no ? 'Annullata' : 'Vale di nuovo'}` : 'Qualcuno dice «Silenzio!»?'}</span><p class="barra" data-p aria-hidden="true"></p></div>` : tavolo;
  const fuori = j !== null && !st.vivi[j];
  // prima le proprie carte: in tanti i nomi le spingerebbero sotto
  return [`${sopra}${fuori ? '<p class="nota"><b>Sei fuori.</b> Guarda chi la sveglia!</p>' : mano}${gente}`,
    posso ? '<button class="btn big vieta" id="sil" data-x="silenzio">Silenzio!</button>' : attesa ? '<p class="tocca">Un attimo…</p>' : gioca ? '<button class="btn big" id="ok"></button>' : st.fase === 'sbircia' ? `<p class="tocca">${chi} sta sbirciando</p>` : T.toccaRiga(st), (el, tocca) => {
      alto(el);
      const b = el.querySelector('#ok');
      if (!gioca || !b) return;
      let scelta = null;
      const l = [...el.querySelectorAll('.nn-mano button')], testo = () => { b.textContent = scelta ? `Gioca «${CARTE[scelta][0]}»` : st.turni > 1 ? `Pesca (ancora ${st.turni} turni)` : 'Pesca!'; };
      l.forEach(c => c.onclick = () => { scelta = scelta === c.dataset.c ? null : c.dataset.c; l.forEach(y => y.setAttribute('aria-pressed', y.dataset.c === scelta)); T.tone(520, .05); testo(); });
      const manda = x => { b.disabled = true; b.dataset.fermo = 1; tocca(x); };
      b.onclick = () => {
        if (!scelta) return manda('pesca');
        if (scelta !== 'tasca') return manda(['g', scelta]);
        const altri = st.nomi.map((_, q) => q).filter(q => q !== k && st.vivi[q] && st.quante[q]);
        if (!altri.length) return T.avviso('Nessuno ha carte da rubare');
        T.sheet(`<h3>A chi rubi una carta?</h3><div class="prezzi nomi">${altri.map(q => `<button class="btn alt" data-k="${q}">${nome(st, q)} (${st.quante[q]})</button>`).join('')}</div><button class="btn" data-close>Lascia stare</button>`, 'A chi rubi?', s =>
          s.querySelectorAll('[data-k]').forEach(q => q.onclick = () => { T.closeSheet(); manda(['g', 'tasca', +q.dataset.k]); }));
      };
      testo();
    }];
};
T.scena.gioco(g);
}
