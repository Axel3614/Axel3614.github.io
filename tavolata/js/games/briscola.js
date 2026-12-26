{
// Briscola: il gioco di carte tradizionale (di nessuno), con le 40 carte
// napoletane disegnate da noi (T.nap, in mazzi.js). Tre carte a testa; la carta scoperta sotto il mazzo fa la briscola, il
// seme che batte tutti gli altri. Non serve rispondere al seme: prende la più
// forte del seme di chi ha cominciato, o la briscola più forte. Su 120 punti
// vince chi ne fa più di 60. In 4 a coppie (il 1° col 3°), in 3 si toglie un 2.
// Un telefono solo come in Otto matto (le carte si vedono dopo "Vedi le tue
// carte") o ognuno col suo (rete.js). La partita resta salvata (tavolata:briscola).
const { kk, nome, seme, carta } = T.nap;
const { COL, coppie, sq, chi, dopo, nomeSq } = T.coppie;
const FORZA = '24567FCR3A'; // dalla più debole alla più forte
const PUNTI = { A: 11, 3: 10, R: 4, C: 3, F: 2 };
const val = k => k[0], sem = k => k[1];
const forte = k => FORZA.indexOf(val(k));
// in mano: per seme, dalla più debole alla più forte
const ordine = k => 'cdbs'.indexOf(sem(k)) * 10 + forte(k);
const punti = l => l.reduce((t, k) => t + (PUNTI[val(k)] || 0), 0);
// chi prende: la più forte del seme di chi ha cominciato, o la briscola più forte
const vince = (presa, br) => presa.reduce((w, p) => (sem(p.k) === sem(w.k) ? forte(p.k) > forte(w.k) : sem(p.k) === br) ? p : w).j;

const g = {
  id: 'briscola', min: 2, max: 4, squadre: 4, telefoni: true, name: 'Briscola', color: 'lilac', meta: 'Da 2 a 4 · carte napoletane, in 4 a coppie',
  icon: T.icon('<path d="M50 2l8 14v48H42V16zM26 64h48v10H26zM44 74h12v12H44zM43 91a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"/>'),
  rules: '<ol><li>Tre carte a testa. La carta sotto il mazzo fa la <b>briscola</b>: il suo seme batte tutti gli altri.</li><li>A turno ognuno gioca una carta, <b>quella che vuole</b>: non serve rispondere al seme.</li><li>Prende la <b>più forte del seme di chi ha cominciato</b>, o la <b>briscola più forte</b>. Dalla più forte: <b>asso, 3, re (10), cavallo (9), fante (8)</b>, 7, 6, 5, 4, 2. Chi prende pesca per primo e comincia.</li><li>Finite le carte si contano i punti: <b>asso 11, tre 10, re 4, cavallo 3, fante 2</b>. Su 120 vince chi ne fa <b>più di 60</b>.</li></ol><p>In 4 si gioca a coppie (il 1° col 3°); in 3 si toglie un 2.</p>'
};
const salva = s => { if (!T.rete.ospite(s)) T.set('briscola', s); };
const piano = matchMedia('(prefers-reduced-motion: reduce)');

g.start = () => {
  const s = T.get('briscola');
  if (!s || !s.nomi || s.fase === 'fine') return setup();
  // il telefono può essere in altre mani: prima la copertina, poi le carte
  T.riprendi(g, s, () => { s.fase = 'copri'; mostra(s); }, setup);
};
// chi ha aperto la stanza e ha ricaricato la pagina: dritto alle carte (T.rete.torna)
g.riprendi = () => { const s = T.get('briscola'); if (s && s.rete) mostra(s); else g.start(); };

const setup = () => {
  const c = T.get('briscola:opz', {});
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${T.quanti('n', Math.max(2, Math.min(4, c.n || 2)), 2, 4)}${T.rete.riga(c.tel)}
  </div><p class="nota">Tre carte a testa. <span class="un-tel">In 4 si gioca a coppie: <span data-coppie>${T.coppie.testo()}</span>.</span></p>`,
  `<button class="btn big" id="go">Inizia</button>`), el => {
    T.rete.tasto(el, '#go', 'Inizia');   // con l'interruttore acceso il tasto dice «Apri la stanza»
    el.querySelector('#go').onclick = () => {
      const n = T.num('n'), tel = T.on('tel');
      T.set('briscola:opz', { n, tel });
      if (tel) T.rete.apri(g, 2, (nomi, ids, io, stanza) => mostra({ ...mano(nomi), rete: { stanza, ids } })); else mostra(mano(T.names(n)));
    };
  });
};

const mano = (nomi, vinte = nomi.map(() => 0), primo = T.rnd(nomi.length)) => {
  // in 3 si toglie un 2 (39 carte, 13 giri): il 2 non vale punti
  const m = T.shuffle(T.nap.tutte.filter(k => nomi.length !== 3 || k !== '2c'));
  const mani = nomi.map(() => m.splice(-3));
  // la briscola: scoperta sotto il mazzo, è l'ultima che si pesca
  const bri = m.pop(); m.unshift(bri);
  return { nomi, mani, mazzo: m, bri, seme: sem(bri), tocca: primo, primo, presa: [], ultima: null, prese: nomi.map(() => []), nuove: nomi.map(() => null), fase: 'copri', log: `Si comincia: la briscola è [${bri}]`, vinte };
};

const gioca = (s, k) => {
  const j = s.tocca, m = s.mani[j];
  m.splice(m.indexOf(k), 1); s.nuove[j] = null; s.ultima = null;
  s.presa.push({ k, j });
  s.log = `@${j} gioca [${k}]`;
  if (s.presa.length < s.nomi.length) { s.tocca = dopo(s); s.fase = 'copri'; return; }
  // giro finito: chi prende si porta via le carte, pesca per primo e comincia il giro dopo
  const w = vince(s.presa, s.seme), pt = punti(s.presa.map(p => p.k));
  s.prese[w].push(...s.presa.map(p => p.k));
  s.log = `@${w} prende con [${s.presa.find(p => p.j === w).k}]${pt ? `: *${pt} punti*` : ''}`;
  s.ultima = { presa: s.presa, w }; s.presa = [];
  for (let i = 0, x = w; i < s.nomi.length && s.mazzo.length; i++, x = dopo(s, x)) { const c = s.mazzo.pop(); s.mani[x].push(c); s.nuove[x] = c; }
  s.tocca = w;
  if (s.mani[w].length) s.fase = 'copri'; else chiudi(s);
};

// fine della mano: i punti di ognuno (in 4 di ogni coppia); pari se in testa sono in più d'uno
const chiudi = s => {
  s.punti = Array.from({ length: T.coppie.lati(s) }, (_, q) => s.prese.reduce((t, l, j) => t + (sq(s, j) === q ? punti(l) : 0), 0));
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
  const mossa = m => { g.mossa(s, m); mostra(s, true); };
  if (s.rete) return T.rete.partita(g, s, mossa);
  if (s.fase === 'copri') return copri(s, nuova);
  g.disegna(s, s.tocca, mossa);
};
g.disegna = (s, j, mossa) => s.fase === 'fine' ? fine(s) : turno(s, j, mossa);
// la mossa è il posto della carta nella mano; agli altri non si dice che carta hai pescato
g.mossa = (s, m) => { const k = s.mani[s.tocca][m]; if (k) gioca(s, k); };
g.caso = s => T.rnd(s.mani[s.tocca].length);   // per chi non risponde (T.rete.partita)
g.nascondi = (s, j) => ({ nuove: s.nuove.map((k, i) => i === j ? k : null) });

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
    : `<p class="otto-seme bri-seme">Briscola<b>${seme(s.seme)}</b>${T.nap.semi[s.seme]}</p>`;
  return `<div class="bri-tav">${mazzo}</div><div class="bri-giro">${giro.map(x => {
    const p = presa.find(q => q.j === x), ultima = p && p === presa[presa.length - 1];
    return `<figure${fatto && x === s.ultima.w ? ' class="prende"' : ''} style="--c:var(--${COL[sq(s, x)]})">${p ? carta(p.k, nuova && ultima && !piano.matches ? ' nuova' : '') : `<div class="oc vuota${x === s.tocca && !fatto ? ' ora' : ''}"></div>`}<figcaption>${T.esc(s.nomi[x])}</figcaption></figure>`;
  }).join('')}</div>`;
};

// la copertina tra un turno e l'altro: si vede cos'è successo, non le carte
const copri = (s, nuova) => T.view(T.screen(g.name, `${tavolo(s, nuova, true)}
  <p class="otto-log" aria-live="polite">${T.frase(s.log, s.nomi, kk)}</p>
  <div class="who corto"><p class="lead">Passa il telefono ${T.ad(s.nomi[s.tocca])}</p><p class="n">${T.esc(s.nomi[s.tocca])}</p></div>`,
  `<button class="btn big" id="vedi">Vedi le tue carte</button>`), el => {
  el.querySelector('.stage').classList.add('otto', 'bri');
  el.querySelector('#vedi').onclick = () => { s.fase = 'mano'; mostra(s); };
});

// le carte di j. Ognuno col suo telefono la mano si vede sempre, e si gioca solo quando tocca
const turno = (s, j, mossa) => {
  const tel = T.rete.tel(s), mio = j === s.tocca;
  const m = s.mani[j].slice().sort((a, b) => ordine(a) - ordine(b));
  let sel = null;
  const nota = () => {
    if (tel && !(mio && s.presa.length)) return T.frase(s.log, s.nomi, kk);
    if (!s.presa.length) return 'Cominci tu: gioca la carta che vuoi';
    const w = vince(s.presa, s.seme), k = s.presa.find(p => p.j === w).k;
    return `Per ora prende ${chi(s, w)}${coppie(s) && sq(s, w) === sq(s, s.tocca) ? ' (in coppia con te)' : ''} con ${kk(k)}`;
  };
  const vai = () => sel ? `<button class="btn big" id="gioca">Gioca ${kk(sel)}</button>` : tel ? T.rete.tocca(s, j) : '<button class="btn big" id="gioca" disabled>Tocca una carta</button>';
  T.view(T.screen(g.name, `${tavolo(s, tel, tel)}
    <p class="otto-nota" aria-live="polite">${nota()}</p>
    <div class="otto-mano bri-mano">${m.map(k => `<button class="oc np${k === s.nuove[j] ? ' pescata' : ''}" data-k="${k}" aria-label="${nome(k)}" ${mio ? 'aria-pressed="false"' : 'disabled'}>${T.nap.svg(k)}</button>`).join('')}</div>`,
    `<div id="az">${vai()}</div>`), el => {
    el.querySelector('.stage').classList.add('otto', 'bri');
    if (!mio) return;
    const az = el.querySelector('#az');
    const gioc = k => { suona(s, k); mossa(s.mani[j].indexOf(k)); };
    const fai = () => { const b = az.querySelector('#gioca'); if (b) b.onclick = () => { if (sel) gioc(sel); }; };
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
  T.rete.ospite(s) ? '<p class="tocca">Aspetta la prossima mano</p>' : `<button class="btn big" id="ancora">Un'altra mano</button><button class="btn alt" id="set">Cambia giocatori</button>`), el => {
    if (T.rete.ospite(s)) return;
    // l'altra mano la comincia il vicino di chi ha cominciato questa
    el.querySelector('#ancora').onclick = () => mostra({ ...mano(s.nomi, s.vinte, (s.primo + 1) % s.nomi.length), rete: s.rete });
    el.querySelector('#set').onclick = setup;
  });
};

T.add(g);
}
