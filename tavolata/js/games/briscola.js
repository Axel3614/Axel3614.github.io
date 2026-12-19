{
// Briscola: il gioco di carte tradizionale (di nessuno), con le 40 carte
// napoletane disegnate da noi: coppe, denari, bastoni e spade, un colore per
// seme. Tre carte a testa; la carta scoperta sotto il mazzo fa la briscola, il
// seme che batte tutti gli altri. Non serve rispondere al seme: prende la più
// forte del seme di chi ha cominciato, o la briscola più forte. Su 120 punti
// vince chi ne fa più di 60. In 4 a coppie (il 1° col 3°), in 3 si toglie un 2.
// Un telefono solo come in Otto matto: le carte si vedono dopo "Vedi le tue
// carte". La partita resta salvata (tavolata:briscola).
const SEMI = { c: 'coppe', d: 'denari', b: 'bastoni', s: 'spade' };
const VAL = ['A', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'];
const NOMI = { A: 'asso', F: 'fante', C: 'cavallo', R: 're' };
const FORZA = '24567FCR3A'; // dalla più debole alla più forte
const PUNTI = { A: 11, 3: 10, R: 4, C: 3, F: 2 };
const COL = ['lemon', 'sky', 'pink', 'mint'];
// i semi, disegnati da noi in 100x100: coppa, moneta, bastone, spada
const ICONA = {
  c: 'M18 12h64c0 27-12 43-25 47v17h15v12H28V76h15V59C30 55 18 39 18 12z',
  d: 'M50 6a44 44 0 1 1 0 88a44 44 0 1 1 0-88zm0 16a28 28 0 1 0 0 56a28 28 0 1 0 0-56zm0 16a12 12 0 1 1 0 24a12 12 0 1 1 0-24z',
  b: 'M45 94l-1-58c-7-4-10-14-4-22 6-9 20-9 25 1 4 8 1 17-6 21l-4 58zM38 58a4 4 0 1 0 8 0a4 4 0 1 0-8 0zM54 74a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
  s: 'M50 2l8 14v48H42V16zM26 64h48v10H26zM44 74h12v12H44zM43 91a7 7 0 1 0 14 0a7 7 0 1 0-14 0z'
};
const val = k => k[0], sem = k => k[1];
const nome = k => `${NOMI[val(k)] || val(k)} di ${SEMI[sem(k)]}`;
// la moneta ha i buchi (evenodd); il bastone no, se no i nodi bucano il bastone
const icona = x => `<svg viewBox="0 0 100 100" aria-hidden="true"><path${x === 'd' ? ' fill-rule="evenodd"' : ''} d="${ICONA[x]}"/></svg>`;
const faccia = k => `<b aria-hidden="true">${val(k)}</b>${icona(sem(k))}`;
// la carta piccola dentro le frasi e quella disegnata
const kk = k => `<b class="kk np s-${sem(k)}" role="img" aria-label="${nome(k)}">${val(k)}${icona(sem(k))}</b>`;
const carta = (k, cl = '') => `<div class="oc np s-${sem(k)}${cl}" role="img" aria-label="${nome(k)}">${faccia(k)}</div>`;
const forte = k => FORZA.indexOf(val(k));
// in mano: per seme, dalla più debole alla più forte
const ordine = k => 'cdbs'.indexOf(sem(k)) * 10 + forte(k);
const punti = l => l.reduce((t, k) => t + (PUNTI[val(k)] || 0), 0);
const coppie = s => s.nomi.length === 4;
// in 4 la coppia è 0 (1° e 3°) o 1 (2° e 4°); se no ognuno per sé
const sq = (s, j) => coppie(s) ? j % 2 : j;
const chi = (s, j = s.tocca) => `<b>${T.esc(s.nomi[j])}</b>`;
const dopo = (s, j = s.tocca) => (j + 1) % s.nomi.length;
const nomeSq = (s, q) => coppie(s) ? `${T.esc(s.nomi[q])} e ${T.esc(s.nomi[q + 2])}` : T.esc(s.nomi[q]);
// chi prende: la più forte del seme di chi ha cominciato, o la briscola più forte
const vince = (presa, br) => presa.reduce((w, p) => (sem(p.k) === sem(w.k) ? forte(p.k) > forte(w.k) : sem(p.k) === br) ? p : w).j;

const g = {
  id: 'briscola', min: 2, max: 4, squadre: 4, name: 'Briscola', color: 'lilac', meta: 'Da 2 a 4 · carte napoletane, in 4 a coppie',
  icon: T.icon(`<path d="${ICONA.s}"/>`),
  rules: '<ol><li>Tre carte a testa. La carta sotto il mazzo fa la <b>briscola</b>: il suo seme batte tutti gli altri.</li><li>A turno ognuno gioca una carta, <b>quella che vuole</b>: non serve rispondere al seme.</li><li>Prende la <b>più forte del seme di chi ha cominciato</b>, o la <b>briscola più forte</b>. Dalla più forte: <b>asso, 3, re, cavallo, fante</b>, 7, 6, 5, 4, 2. Chi prende pesca per primo e comincia.</li><li>Finite le carte si contano i punti: <b>asso 11, tre 10, re 4, cavallo 3, fante 2</b>. Su 120 vince chi ne fa <b>più di 60</b>.</li></ol><p>Sulle carte: <b>F</b> fante, <b>C</b> cavallo, <b>R</b> re. In 4 si gioca a coppie (il 1° col 3°); in 3 si toglie un 2.</p>'
};
const salva = s => T.set('briscola', s);
const piano = matchMedia('(prefers-reduced-motion: reduce)');

g.start = () => {
  const s = T.get('briscola');
  if (!s || !s.nomi || s.fase === 'fine') return setup();
  T.view(T.screen(g.name, `<div class="who"><p class="lead">C'è una partita a metà</p><p class="n">${s.nomi.map(T.esc).join(', ')}</p><p>Riprendete da dove eravate?</p></div>`,
    `<button class="btn big" id="via">Continua la partita</button><button class="btn alt" id="nuova">Nuova partita</button>`), el => {
    // il telefono può essere in altre mani: prima la copertina, poi le carte
    el.querySelector('#via').onclick = () => { s.fase = 'copri'; mostra(s); };
    el.querySelector('#nuova').onclick = setup;
  });
};

const setup = () => {
  const c = T.get('briscola:opz', {}), p = T.players();
  const coppia = p.length === 4 ? `<b>${T.esc(p[0])} e ${T.esc(p[2])}</b> contro <b>${T.esc(p[1])} e ${T.esc(p[3])}</b>` : 'il 1° col 3°, il 2° col 4°';
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(4, c.n || 2)), 2, 4)}
  </div><p class="nota">Tre carte a testa. In 4 si gioca a coppie: ${coppia}.</p>`,
  `<button class="btn big" id="go">Distribuisci</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const n = T.num('n');
      T.set('briscola:opz', { n });
      mostra(mano(T.names(n)));
    };
  });
};

const mano = (nomi, vinte = nomi.map(() => 0), primo = T.rnd(nomi.length)) => {
  // in 3 si toglie un 2 (39 carte, 13 giri): il 2 non vale punti
  const m = T.shuffle(Object.keys(SEMI).flatMap(x => VAL.map(v => v + x)).filter(k => nomi.length !== 3 || k !== '2c'));
  const mani = nomi.map(() => m.splice(-3));
  // la briscola: scoperta sotto il mazzo, è l'ultima che si pesca
  const bri = m.pop(); m.unshift(bri);
  return { nomi, mani, mazzo: m, bri, seme: sem(bri), tocca: primo, primo, presa: [], ultima: null, prese: nomi.map(() => []), nuove: nomi.map(() => null), fase: 'copri', log: `Si comincia: la briscola è ${kk(bri)}`, vinte };
};

const gioca = (s, k) => {
  const j = s.tocca, m = s.mani[j];
  m.splice(m.indexOf(k), 1); s.nuove[j] = null; s.ultima = null;
  s.presa.push({ k, j });
  s.log = `${chi(s)} gioca ${kk(k)}`;
  if (s.presa.length < s.nomi.length) { s.tocca = dopo(s); s.fase = 'copri'; return; }
  // giro finito: chi prende si porta via le carte, pesca per primo e comincia il giro dopo
  const w = vince(s.presa, s.seme), pt = punti(s.presa.map(p => p.k));
  s.prese[w].push(...s.presa.map(p => p.k));
  s.log = `${chi(s, w)} prende con ${kk(s.presa.find(p => p.j === w).k)}${pt ? `: <b>${pt} punti</b>` : ''}`;
  s.ultima = { presa: s.presa, w }; s.presa = [];
  for (let i = 0, x = w; i < s.nomi.length && s.mazzo.length; i++, x = dopo(s, x)) { const c = s.mazzo.pop(); s.mani[x].push(c); s.nuove[x] = c; }
  s.tocca = w;
  if (s.mani[w].length) s.fase = 'copri'; else chiudi(s);
};

// fine della mano: i punti di ognuno (in 4 di ogni coppia); pari se in testa sono in più d'uno
const chiudi = s => {
  s.punti = Array.from({ length: coppie(s) ? 2 : s.nomi.length }, (_, q) => s.prese.reduce((t, l, j) => t + (sq(s, j) === q ? punti(l) : 0), 0));
  const max = Math.max(...s.punti);
  s.vince = s.punti.filter(x => x === max).length > 1 ? -1 : s.punti.indexOf(max);
  s.nomi.forEach((_, j) => { if (sq(s, j) === s.vince) s.vinte[j]++; });
  s.fase = 'fine';
};

const suona = (s, k) => {
  if (sem(k) === s.seme) { T.tone(523, .08); setTimeout(() => T.tone(784, .1), 80); }
  else T.tone(587, .07);
  T.buzz(15);
};

const mostra = (s, nuova) => {
  salva(s);
  if (s.fase === 'fine') return fine(s);
  if (s.fase === 'copri') return copri(s, nuova);
  return turno(s);
};

// in mezzo: il mazzo con la briscola (finito il mazzo resta il seme) e il giro, con
// le carte giocate e il nome sotto, un posto vuoto per chi deve ancora giocare.
// I nomi hanno il colore di ognuno (in 4 della coppia), il posto di chi tocca è
// pieno: niente riga dei giocatori in cima, in 4 andava a capo. Sulla copertina, appena finito un giro, si vede quello con chi prende cerchiato
const tavolo = (s, nuova, finito) => {
  const fatto = finito && !s.presa.length && s.ultima, presa = fatto ? s.ultima.presa : s.presa;
  const giro = [];
  for (let i = 0, x = presa.length ? presa[0].j : s.tocca; i < s.nomi.length; i++, x = dopo(s, x)) giro.push(x);
  const mazzo = s.mazzo.length
    ? `<figure><div class="oc dorso" role="img" aria-label="Mazzo: ${s.mazzo.length} carte"><span>${s.mazzo.length}</span></div><figcaption>Mazzo</figcaption></figure><figure>${carta(s.bri)}<figcaption>Briscola</figcaption></figure>`
    : `<p class="otto-seme bri-seme s-${s.seme}">Briscola<b>${icona(s.seme)}</b>${SEMI[s.seme]}</p>`;
  return `<div class="bri-tav">${mazzo}</div><div class="bri-giro">${giro.map(x => {
    const p = presa.find(q => q.j === x), ultima = p && p === presa[presa.length - 1];
    return `<figure${fatto && x === s.ultima.w ? ' class="prende"' : ''} style="--c:var(--${COL[sq(s, x)]})">${p ? carta(p.k, nuova && ultima && !piano.matches ? ' nuova' : '') : `<div class="oc vuota${x === s.tocca && !fatto ? ' ora' : ''}"></div>`}<figcaption>${T.esc(s.nomi[x])}</figcaption></figure>`;
  }).join('')}</div>`;
};

// la copertina tra un turno e l'altro: si vede cos'è successo, non le carte
const copri = (s, nuova) => T.view(T.screen(g.name, `${tavolo(s, nuova, true)}
  <p class="otto-log" aria-live="polite">${s.log}</p>
  <div class="who corto"><p class="lead">Passa il telefono ${T.ad(s.nomi[s.tocca])}</p><p class="n">${T.esc(s.nomi[s.tocca])}</p></div>`,
  `<button class="btn big" id="vedi">Vedi le tue carte</button>`), el => {
  el.querySelector('.stage').classList.add('otto', 'bri');
  el.querySelector('#vedi').onclick = () => { s.fase = 'mano'; mostra(s); };
});

const turno = s => {
  const m = s.mani[s.tocca].slice().sort((a, b) => ordine(a) - ordine(b));
  let sel = null;
  const nota = () => {
    if (!s.presa.length) return 'Cominci tu: gioca la carta che vuoi';
    const w = vince(s.presa, s.seme), k = s.presa.find(p => p.j === w).k;
    return `Per ora prende ${chi(s, w)}${coppie(s) && sq(s, w) === sq(s, s.tocca) ? ' (in coppia con te)' : ''} con ${kk(k)}`;
  };
  const vai = () => sel ? `<button class="btn big" id="gioca">Gioca ${kk(sel)}</button>` : '<button class="btn big" id="gioca" disabled>Tocca una carta</button>';
  T.view(T.screen(g.name, `${tavolo(s)}
    <p class="otto-nota" aria-live="polite">${nota()}</p>
    <div class="otto-mano bri-mano">${m.map(k => `<button class="oc np s-${sem(k)}${k === s.nuove[s.tocca] ? ' pescata' : ''}" data-k="${k}" aria-label="${nome(k)}" aria-pressed="false">${faccia(k)}</button>`).join('')}</div>`,
    `<div id="az">${vai()}</div>`), el => {
    el.querySelector('.stage').classList.add('otto', 'bri');
    const az = el.querySelector('#az');
    const gioc = k => { suona(s, k); gioca(s, k); mostra(s, true); };
    const fai = () => { az.querySelector('#gioca').onclick = () => { if (sel) gioc(sel); }; };
    fai();
    el.querySelectorAll('.bri-mano .oc').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      // toccata due volte: si gioca
      if (sel === k) return gioc(k);
      sel = k; T.tone(660, .03);
      el.querySelectorAll('.bri-mano .oc').forEach(x => { const su = x.dataset.k === k; x.classList.toggle('sel', su); x.setAttribute('aria-pressed', su); });
      az.innerHTML = vai(); fai();
    });
  });
};

const fine = s => {
  if (!s.suonato) { [523, 659, 784, 1046].forEach((f, q) => setTimeout(() => T.tone(f, .15), q * 110)); T.buzz([40, 40, 80]); s.suonato = true; salva(s); }
  const pari = s.vince < 0, tante = s.punti.reduce((t, _, q) => t + s.vinte[q], 0) > 1;
  T.view(T.screen(g.name, `<div class="who"><p class="lead">${pari ? 'Stessi punti' : `${s.punti[s.vince]} punti su 120`}</p>
    <p class="n vince" style="--c:var(--${pari ? 'ink' : COL[s.vince]})">${pari ? 'Pari!' : nomeSq(s, s.vince)}</p><p>${pari ? 'Nessuno vince la mano' : coppie(s) ? 'Hanno vinto la mano' : 'Ha vinto la mano'}</p></div>
    <ul class="res">${s.punti.map((x, q) => `<li class="${q === s.vince ? 'y' : ''}">${nomeSq(s, q)} <b class="num">${x}</b></li>`).join('')}</ul>
    ${tante ? `<p class="nota">Mani vinte: ${s.punti.map((_, q) => `${nomeSq(s, q)} <b>${s.vinte[q]}</b>`).join(' · ')}</p>` : ''}`,
  `<button class="btn big" id="ancora">Un'altra mano</button><button class="btn alt" id="set">Cambia giocatori</button>`), el => {
    // l'altra mano la comincia il vicino di chi ha cominciato questa
    el.querySelector('#ancora').onclick = () => mostra(mano(s.nomi, s.vinte, (s.primo + 1) % s.nomi.length));
    el.querySelector('#set').onclick = setup;
  });
};

T.add(g);
}
