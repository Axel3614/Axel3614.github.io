{
// Alto o basso: la prossima carta sarà più alta o più bassa? Con i nomi è a
// rischio: ogni risposta giusta fa salire il piatto, e si può rischiare ancora
// o incassare e passare il telefono; una sbagliata fa perdere il piatto. Vince
// chi arriva prima al traguardo. Senza nomi si gioca tutti insieme: la serie
// più lunga, con il record che resta sul telefono.
const VALORI = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const nuovoMazzo = () => T.shuffle([...'pcfq'].flatMap(s => VALORI.map((v, i) => ({ v, n: i + 1, s }))));
const carta = (k, cls = '') => `<div class="carta ${cls}" role="img" aria-label="${T.fra.nome(k.v, k.s)}">${T.fra.svg(k.v, k.s)}</div>`;
const dorso = '<div class="carta dorso" role="img" aria-label="Il mazzo"></div>';

const g = {
  id: 'altobasso', min: 2, max: 30, name: 'Alto o basso', color: 'mint', meta: 'Da 2 · con le carte: rischia o incassa',
  icon: T.icon('<rect x="12" y="24" width="42" height="60" rx="7" transform="rotate(-12 33 54)"/><rect x="46" y="14" width="42" height="60" rx="7" transform="rotate(10 67 44)"/>'),
  rules: '<ol><li>Guarda la carta: la prossima sarà <b>più alta</b> o <b>più bassa</b>? L\'asso vale 1, il re 13.</li><li>Giusto? Il <b>piatto</b> sale di un punto: rischia ancora o <b>incassa</b> e passa il telefono.</li><li>Sbagliato? Il piatto <b>si perde</b> e tocca al prossimo. Carta uguale: ti salvi.</li><li>Vince chi arriva per primo al traguardo. Senza i nomi si gioca tutti insieme: fate la serie più lunga!</li></ol>'
};

g.auto = { fino: [[0, 15], [6, 10], [10, 6]] };
g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ fino: -1 }, T.get('altobasso', {}));
  const p = T.players(), conNomi = p.length >= 2;
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}${T.rete.riga(c.tel, '', 'Tutti vedono le carte, chi tocca sceglie dal suo')}
    <div class="${conNomi ? '' : 'con-tel'}">${T.segAuto('Punti per vincere', 'fino', [[10, '10'], [15, '15'], [20, '20']], c.fino)}</div>
    ${conNomi ? '' : '<div class="blk senza-tel"><span>Tutti insieme<small>Senza nomi si fa una serie sola: quante ne indovinate di fila? Il record resta sul telefono.</small></span></div>'}
  </div>`, '<button class="btn big" id="go">Inizia</button>'), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { fino: +(T.segv('fino') || 15) }, tel = T.on('tel');
      T.set('altobasso', { ...cfg, tel });
      tel ? T.scena.apri(g, cfg) : conNomi ? T.scena.solo(g, g.inizia(cfg, p)) : insieme();
    };
  });
};

// pesca la prossima carta (finito il mazzo se ne mescola uno nuovo)
const pescatore = () => {
  let m = nuovoMazzo();
  return () => { if (!m.length) m = nuovoMazzo(); return m.pop(); };
};
// confronto: 1 giusto, 0 uguale, -1 sbagliato
const confronta = (prima, dopo, su) => dopo.n === prima.n ? 0 : (dopo.n > prima.n) === su ? 1 : -1;
const suono = e => {
  if (e > 0) { T.tone(660, .1); setTimeout(() => T.tone(880, .14), 90); T.buzz(30); }
  else if (e < 0) { T.tone(170, .4, 'sawtooth', .13); T.buzz([100, 60, 100]); }
  else T.tone(500, .15);
};
// il tavolo: a sinistra la carta di prima (o il mazzo), a destra quella da battere
const tavolo = (prima, ora, e) => `<div class="tavolo">${prima ? carta(prima, 'vecchia' + (e == null ? '' : ' nuova')) : dorso}${carta(ora, e == null ? '' : 'nuova ' + (e > 0 ? 'si' : e < 0 ? 'no' : 'pari'))}</div>`;
const scelta = `<div class="pair"><button class="btn su" id="su" data-x="su">▲ Più alta</button><button class="btn giu" id="giu" data-x="giu">▼ Più bassa</button></div>`;

// ---- con i nomi: a turno, col piatto (anche ognuno col suo telefono). Nello stato una carta è un numero da 0 a 51
const dal = i => { i = Math.abs(+i | 0) % 52; return { v: VALORI[i % 13], n: i % 13 + 1, s: 'pcfq'[Math.floor(i / 13)] }; };
const pescaDa = st => { if (!st.segreto.mazzo.length) st.segreto.mazzo = T.shuffle([...Array(52).keys()]); return st.segreto.mazzo.pop(); };
g.inizia = (cfg, nomi) => {
  const st = { cfg, nomi, punti: nomi.map(() => 0), tocca: T.rnd(nomi.length), piatto: 0, prima: null, e: null, msg: '', perso: false, segreto: { mazzo: [] } };
  st.ora = pescaDa(st);
  return st;
};
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); };
g.mossa = (st, j, x) => {
  const avanti = msg => { st.tocca = T.dopo(st, st.tocca); st.piatto = 0; st.perso = false; st.prima = st.e = null; st.msg = msg; return true; };
  if (x === 'salta') return avanti('');
  if (st.perso) return x === 'ok' && avanti('');
  if (!T.tua(st, j)) return;
  const nome = st.nomi[st.tocca];
  if (x === 'inc' && st.piatto) {
    st.punti[st.tocca] += st.piatto;
    if (st.punti[st.tocca] >= st.cfg.fino) { st.finita = true; st.suono = 'vince'; return true; }
    st.suono = 'si';
    return avanti(`${nome} incassa *${st.piatto}*: ora tocca a te`);
  }
  if (x !== 'su' && x !== 'giu') return;
  const nuova = pescaDa(st);
  st.e = confronta(dal(st.ora), dal(nuova), x === 'su');
  st.prima = st.ora; st.ora = nuova;
  if (st.e > 0) { st.piatto++; st.msg = `Giusto! Piatto: *${st.piatto}*`; st.suono = 'si'; }
  else if (st.e === 0) { st.msg = `Uguale: ti salvi! Piatto: *${st.piatto}*`; st.suono = 'tic'; }
  else { st.msg = st.piatto ? `Il piatto di *${st.piatto}* è perso` : 'Il piatto era vuoto'; st.piatto = 0; st.perso = true; st.suono = 'no'; }
  return true;
};
g.scena = (st, j, capo) => {
  const chi = T.esc(st.nomi[st.tocca]), mia = T.tua(st, j), tanti = st.nomi.length > 6;
  if (st.finita) return [`<div class="who"><p class="lead">Arriva a ${st.punti[st.tocca]} punti e vince</p><p class="n">${chi}</p></div>${T.punteggi(st, st.punti, st.tocca)}`, T.fineTasti(capo)];
  const dopo = st.nomi[T.dopo(st, st.tocca)];
  return [`${T.punteggi(st, st.punti, st.tocca)}
    <div class="turn${tanti ? ' riga' : ''}">${st.perso ? '<span>Sbagliato!</span>' : `<span>Tocca ${T.ad(st.nomi[st.tocca])}</span>`}<b>${chi}</b></div>
    ${tavolo(st.prima === null ? null : dal(st.prima), dal(st.ora), st.e)}
    <p class="piatto" aria-live="polite">${T.detto(st.msg) || `Piatto: <b>${st.piatto}</b>`}</p>`,
  st.perso ? `<button class="btn big" id="ok" data-x="ok">Tocca ${T.ad(dopo)} ${T.esc(dopo)}</button>`
    : mia ? `${scelta}<button class="btn alt" id="inc" data-x="inc"${st.piatto ? '' : ' disabled'}>${st.piatto ? `Incassa ${st.piatto} e passa` : 'Incassa e passa'}</button>` : T.toccaRiga(st),
  el => { el.querySelector('.stage').classList.add('alto'); }];
};

// ---- senza nomi: tutti insieme, la serie più lunga
const insieme = () => {
  const pesca = pescatore();
  let ora = pesca(), prima = null, e = null, serie = 0, msg = '', finita = false;
  T.inCorso = true;
  const vista = () => {
    const record = T.get('altobasso:record', 0);
    T.view(T.screen(g.name, `<div class="score"><span><b class="num">${serie}</b>di fila</span><span><b class="num">${record}</b>record</span></div>
      ${tavolo(prima, ora, e)}
      <p class="piatto" aria-live="polite">${msg || 'La prossima sarà più alta o più bassa?'}</p>`,
    finita ? `<button class="btn big" id="ok">Ricominciamo</button>` : scelta), el => {
      el.querySelector('.stage').classList.add('alto');
      if (finita) { el.querySelector('#ok').onclick = () => { finita = false; serie = 0; msg = ''; prima = null; e = null; vista(); }; return; }
      const gioca = su => {
        const dopo = pesca();
        e = confronta(ora, dopo, su); suono(e);
        prima = ora; ora = dopo;
        if (e > 0) {
          serie++; msg = 'Giusto!';
          if (serie > record) { T.set('altobasso:record', serie); if (record) msg = 'Giusto! <b>Nuovo record!</b>'; }
        }
        else if (e === 0) msg = 'Uguale: vi salvate!';
        else { msg = `Sbagliato! Serie finita a <b>${serie}</b>`; finita = true; }
        vista();
      };
      el.querySelector('#su').onclick = () => gioca(true);
      el.querySelector('#giu').onclick = () => gioca(false);
    });
  };
  vista();
};

T.scena.gioco(g);
}
