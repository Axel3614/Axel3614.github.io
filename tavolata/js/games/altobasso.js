{
// Alto o basso: la prossima carta sarà più alta o più bassa? Con i nomi è a
// rischio: ogni risposta giusta fa salire il piatto, e si può rischiare ancora
// o incassare e passare il telefono; una sbagliata fa perdere il piatto. Vince
// chi arriva prima al traguardo. Senza nomi si gioca tutti insieme: la serie
// più lunga, con il record che resta sul telefono.
const SEMI = [['♠', 'n', 'picche'], ['♥', 'r', 'cuori'], ['♦', 'r', 'quadri'], ['♣', 'n', 'fiori']];
const VALORI = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NOMI = { A: 'Asso', J: 'Fante', Q: 'Donna', K: 'Re' };
// \uFE0E: il seme resta un carattere, non diventa un'emoji colorata
const nuovoMazzo = () => T.shuffle(SEMI.flatMap(([s, c, nome]) => VALORI.map((v, i) => ({ v, n: i + 1, s: s + '\uFE0E', c, nome: `${NOMI[v] || v} di ${nome}` }))));
const carta = (k, cls = '') => `<div class="carta ${k.c} ${cls}" role="img" aria-label="${k.nome}"><span class="ang" aria-hidden="true">${k.v}<br>${k.s}</span><span class="mid" aria-hidden="true"><b>${k.v}</b><i>${k.s}</i></span><span class="ang sotto" aria-hidden="true">${k.v}<br>${k.s}</span></div>`;
const dorso = '<div class="carta dorso" role="img" aria-label="Il mazzo"></div>';

const g = {
  id: 'altobasso', name: 'Alto o basso', color: 'mint', meta: 'Da 2 · con le carte: rischia o incassa',
  icon: T.icon('<rect x="12" y="24" width="42" height="60" rx="7" transform="rotate(-12 33 54)"/><rect x="46" y="14" width="42" height="60" rx="7" transform="rotate(10 67 44)"/>'),
  rules: '<ol><li>Guarda la carta: la prossima sarà <b>più alta</b> o <b>più bassa</b>? L\'asso vale 1, il re 13.</li><li>Giusto? Il <b>piatto</b> sale di un punto: rischia ancora o <b>incassa</b> e passa il telefono.</li><li>Sbagliato? Il piatto <b>si perde</b> e tocca al prossimo. Carta uguale: ti salvi.</li><li>Vince chi arriva per primo al traguardo. Senza i nomi si gioca tutti insieme: fate la serie più lunga!</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ fino: 15 }, T.get('altobasso', {}));
  const p = T.players(), conNomi = p.length >= 2;
  T.view(T.screen(g.name, `<div class="set">
    ${conNomi ? `<div class="blk"><span>Giocate in ${p.length}<small>${p.map(T.esc).join(', ')}</small></span></div>
      <div class="blk"><span>Punti per vincere</span>${T.seg('fino', [[10, '10'], [15, '15'], [20, '20']], c.fino)}</div>`
      : `<div class="blk"><span>Tutti insieme<small>Senza i nomi dei giocatori si fa una serie sola: quante ne indovinate di fila? Il record resta sul telefono.</small></span></div>`}
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      if (!conNomi) return insieme();
      const cfg = { fino: +(T.segv('fino') || 15) };
      T.set('altobasso', cfg); sfida(cfg, p);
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
const scelta = `<div class="pair"><button class="btn su" id="su">▲ Più alta</button><button class="btn giu" id="giu">▼ Più bassa</button></div>`;

// ---- con i nomi: a turno, col piatto
const sfida = (cfg, nomi) => {
  const pesca = pescatore(), punti = nomi.map(() => 0);
  let cur = T.rnd(nomi.length), piatto = 0, ora = pesca(), prima = null, e = null, msg = '', perso = false;
  T.inCorso = true;
  const tabella = () => `<ul class="res${nomi.length > 6 ? ' tanti' : ''}">${nomi.map((x, j) => `<li class="${j === cur ? 'y' : ''}">${T.esc(x)} <b class="num">${punti[j]}</b></li>`).join('')}</ul>`;
  const vista = () => T.view(T.screen(g.name, `${tabella()}
    <div class="turn${nomi.length > 6 ? ' riga' : ''}">${perso ? `<span>Sbagliato!</span><b>${T.esc(nomi[cur])}</b>` : `<span>Tocca ${T.ad(nomi[cur])}</span><b>${T.esc(nomi[cur])}</b>`}</div>
    ${tavolo(prima, ora, e)}
    <p class="piatto" aria-live="polite">${msg || `Piatto: <b>${piatto}</b>`}</p>`,
  perso ? `<button class="btn big" id="ok">Tocca ${T.ad(nomi[(cur + 1) % nomi.length])} ${T.esc(nomi[(cur + 1) % nomi.length])}</button>`
    : `${scelta}<button class="btn alt" id="inc"${piatto ? '' : ' disabled'}>${piatto ? `Incassa ${piatto} e passa` : 'Incassa e passa'}</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    if (perso) {
      el.querySelector('#ok').onclick = () => { perso = false; msg = ''; prima = null; e = null; cur = (cur + 1) % nomi.length; vista(); };
      return;
    }
    const gioca = su => {
      const dopo = pesca();
      e = confronta(ora, dopo, su); suono(e);
      prima = ora; ora = dopo;
      if (e > 0) { piatto++; msg = `Giusto! Piatto: <b>${piatto}</b>`; }
      else if (e === 0) msg = `Uguale: ti salvi! Piatto: <b>${piatto}</b>`;
      else { msg = piatto ? `Il piatto di <b>${piatto}</b> è perso` : 'Il piatto era vuoto'; piatto = 0; perso = true; }
      vista();
    };
    el.querySelector('#su').onclick = () => gioca(true);
    el.querySelector('#giu').onclick = () => gioca(false);
    el.querySelector('#inc').onclick = () => {
      if (!piatto) return;
      punti[cur] += piatto;
      T.tone(784, .1); setTimeout(() => T.tone(1046, .16), 100);
      if (punti[cur] >= cfg.fino) return vince(cur);
      msg = `${T.esc(nomi[cur])} incassa <b>${piatto}</b>: ora tocca a te`;
      piatto = 0; prima = null; e = null; cur = (cur + 1) % nomi.length;
      vista();
    };
  });
  const vince = j => {
    T.inCorso = null;
    [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110));
    T.view(T.screen(g.name, `<div class="who"><p class="lead">Arriva a ${punti[j]} punti e vince</p><p class="n">${T.esc(nomi[j])}</p></div>${tabella()}`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => sfida(cfg, nomi);
      el.querySelector('#set').onclick = g.start;
    });
  };
  vista();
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

T.add(g);
}
