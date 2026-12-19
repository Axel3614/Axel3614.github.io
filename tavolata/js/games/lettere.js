{
// Lettera dopo lettera: a turno ognuno aggiunge una lettera in fondo. Le
// lettere devono sempre poter diventare una parola vera; chi completa una
// parola (di almeno 4 lettere) perde una vita. Chi non ci crede sfida chi ha
// messo l'ultima lettera: se non sa dire una parola che comincia così, perde
// lui. L'ultimo con delle vite vince. Il telefono non conosce le parole: decide
// il gruppo.
const QWERTY = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']; // come la tastiera del telefono: l'hanno chiesta giocando
const MINIMO = 4;
const cuori = n => '♥'.repeat(n) || '—';

const g = {
  id: 'lettere', min: 2, max: 10, name: 'Lettera dopo lettera', color: 'sky', meta: 'Da 2 · non finire tu la parola',
  icon: T.icon('<rect x="6" y="30" width="26" height="40" rx="6"/><rect x="37" y="30" width="26" height="40" rx="6"/><rect x="68" y="30" width="26" height="40" rx="6" opacity=".45"/>'),
  rules: '<ol><li>A turno, ognuno aggiunge <b>una lettera</b> in fondo. Deve sempre poter venire fuori una parola vera.</li><li>Chi <b>finisce una parola</b> di almeno 4 lettere perde una vita.</li><li>Non ci credi? <b>Sfida</b> chi ha messo l\'ultima lettera: se non sa dire una parola che comincia così, perde lui. Se la sa, perdi tu.</li><li>Senza vite si è fuori. L\'ultimo rimasto vince.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ n: 4, vite: 3 }, T.get('lettere', {}));
  const p = T.players(), conNomi = p.length >= 2;
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}
    ${conNomi ? '' : `<div class="row"><span>Quanti siete?</span>${T.stepper('n', Math.max(2, Math.min(10, c.n)), 2, 10)}</div>`}
    <div class="blk"><span>Vite a testa</span>${T.seg('vite', [[1, '1'], [2, '2'], [3, '3']], c.vite)}</div>
  </div>`, `<button class="btn big" id="go">Inizia</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const cfg = { n: conNomi ? p.length : T.num('n'), vite: +(T.segv('vite') || 3) };
      T.set('lettere', cfg); partita(cfg);
    };
  });
};

const partita = cfg => {
  const nomi = T.names(cfg.n), vite = nomi.map(() => cfg.vite);
  let parola = '', cur = T.rnd(cfg.n), ultimo = -1, mani = [];
  T.inCorso = true;
  const vivi = () => vite.map((v, j) => v > 0 ? j : -1).filter(j => j >= 0);
  const dopo = j => { do { j = (j + 1) % cfg.n; } while (vite[j] <= 0); return j; };
  const tabella = () => `<ul class="res vite${cfg.n > 6 ? ' tanti' : ''}">${nomi.map((x, j) => `<li class="${j === cur ? 'y' : ''}${vite[j] ? '' : ' x'}">${T.esc(x)} <b>${cuori(vite[j])}</b></li>`).join('')}</ul>`;
  const lettere = () => parola ? [...parola].map((l, k) => `<span style="--k:${k}">${l}</span>`).join('') : '<em>Scegli la prima lettera</em>';

  // ---- il turno: la parola fin qui, la tastiera, sfida o parola finita
  const turno = () => T.view(T.screen(g.name, `${tabella()}
    <div class="turn${cfg.n > 6 ? ' riga' : ''}"><span>Tocca ${T.ad(nomi[cur])}</span><b>${T.esc(nomi[cur])}</b></div>
    <div class="framr"><div class="fram" style="--n:${parola.length}" aria-live="polite">${lettere()}</div>${parola ? '<button class="ib" id="togli" aria-label="Togli l\'ultima lettera (tocco sbagliato)">↶</button>' : ''}</div>
    <div class="tastiera">${QWERTY.map(r => `<div>${[...r].map(l => `<button data-l="${l}">${l}</button>`).join('')}</div>`).join('')}</div>`,
  parola ? `<div class="pair"><button class="btn alt" id="sfida">Sfida ${T.esc(nomi[ultimo])}</button><button class="btn alt" id="finita"${parola.length < MINIMO ? ' disabled' : ''}>Parola finita!</button></div>` : ''), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelectorAll('.tastiera button').forEach(b => b.onclick = () => {
      parola += b.dataset.l; mani.push(cur); ultimo = cur; cur = dopo(cur);
      T.tone(520 + parola.length * 40, .08); T.buzz(20);
      turno();
    });
    const s = el.querySelector('#sfida'), f = el.querySelector('#finita'), t = el.querySelector('#togli');
    // tocco sbagliato: la lettera torna a chi l'aveva messa
    if (t) t.onclick = () => { parola = parola.slice(0, -1); cur = mani.pop(); ultimo = mani.length ? mani[mani.length - 1] : -1; turno(); };
    if (s) s.onclick = sfida;
    if (f) f.onclick = finita;
  });

  // chi ha messo l'ultima lettera deve dire una parola che comincia così
  const sfida = () => T.view(T.screen(g.name, `<div class="who"><p class="lead">${T.esc(nomi[cur])} sfida</p><p class="n">${T.esc(nomi[ultimo])}</p>
    <p>Dì una parola vera che comincia con</p><div class="fram piccola" style="--n:${parola.length}">${lettere()}</div></div>`,
  `<div class="pair"><button class="btn" id="si">L'ha detta</button><button class="btn alt" id="no">Non c'è</button></div><button class="btn alt" id="torna">Torna al gioco</button>`), el => {
    el.querySelector('#si').onclick = () => perde(cur, `${T.esc(nomi[ultimo])} aveva la parola: la sfida è persa`);
    el.querySelector('#no').onclick = () => perde(ultimo, `Nessuna parola comincia con «${parola}»`);
    el.querySelector('#torna').onclick = turno;
  });

  // chi ha messo l'ultima lettera ha finito una parola?
  const finita = () => T.view(T.screen(g.name, `<div class="who"><p class="lead">${T.esc(nomi[ultimo])} ha messo l'ultima lettera</p><div class="fram piccola" style="--n:${parola.length}">${lettere()}</div>
    <p>È una parola vera, finita, di almeno ${MINIMO} lettere?</p></div>`,
  `<div class="pair"><button class="btn" id="si">Sì, è finita</button><button class="btn alt" id="no">No, si va avanti</button></div>`), el => {
    el.querySelector('#si').onclick = () => perde(ultimo, `«${parola}» è una parola: l'ha finita ${T.esc(nomi[ultimo])}`);
    el.querySelector('#no').onclick = turno;
  });

  const perde = (j, perche) => {
    vite[j]--;
    T.tone(180, .4, 'sawtooth', .14); T.buzz([120, 60, 120]);
    const rimasti = vivi();
    if (rimasti.length <= 1) return vince(rimasti[0], `${perche}. <b>${T.esc(nomi[j])}</b> è fuori.`);
    // si riparte da capo: comincia chi ha perso (se è ancora in gioco)
    parola = ''; ultimo = -1; mani = []; cur = vite[j] > 0 ? j : dopo(j);
    T.view(T.screen(g.name, `<div class="who"><p class="lead">${perche}</p><p class="n">${T.esc(nomi[j])}</p>
      <p>${vite[j] > 0 ? `perde una vita: ne ${vite[j] === 1 ? 'resta' : 'restano'} <b>${vite[j]}</b>` : '<b>è fuori!</b>'}</p></div>${tabella()}`,
    `<button class="btn big" id="ok">Parola nuova: comincia ${T.esc(nomi[cur])}</button>`), el => {
      el.querySelector('#ok').onclick = turno;
    });
  };

  const vince = (j, perche) => {
    T.inCorso = null;
    [523, 659, 784, 1046].forEach((f, k) => setTimeout(() => T.tone(f, .15), k * 110));
    T.view(T.screen(g.name, `<p class="nota">${perche}</p><div class="who"><p class="lead">Vince</p><p class="n">${T.esc(nomi[j])}</p></div>${tabella()}`,
    `<button class="btn big" id="again">Nuova partita</button><button class="btn alt" id="set">Impostazioni</button>`), el => {
      el.querySelector('#again').onclick = () => partita(cfg);
      el.querySelector('#set').onclick = g.start;
    });
  };

  turno();
};

T.add(g);
}
