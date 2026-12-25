{
// Dubito (0.28.0), a scena, con le 40 carte napoletane: carte coperte, un numero detto ad alta
// voce (vero o no), e chi non ci crede dice «Dubito!». Il numero resta lo stesso finché uno dubita.
const VAL = ['A', '2', '3', '4', '5', '6', '7', 'F', 'C', 'R'], DETTI = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Fante', 'Cavallo', 'Re'];
const ordina = m => m.sort((a, b) => VAL.indexOf(a[0]) - VAL.indexOf(b[0]) || a[1].localeCompare(b[1]));
const carte = n => n === 1 ? '1 carta' : `${n} carte`;
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
const cartina = (k, w) => `<span class="oc np" style="--w:${w}px" role="img" aria-label="${T.nap.nome(k)}">${T.nap.svg(k)}</span>`;

const g = {
  id: 'dubito', min: 3, max: 8, name: 'Dubito', color: 'coral', meta: 'Da 3 a 8 · carte coperte e facce toste',
  icon: T.icon('<rect x="10" y="22" width="46" height="66" rx="8" opacity=".45"/><path d="M44 12h40a8 8 0 0 1 8 8v50a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8zm20 12c-9 0-15 5-15 13h8c0-4 3-6 7-6s7 2 7 5-2 5-6 8c-3 3-5 5-5 9v2h8v-1c0-3 2-4 5-7 4-3 6-6 6-11 0-7-6-12-15-12zm-4 36v8h8v-8z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Vince chi <b>finisce le carte</b> per primo.</li><li>Il primo mette giù una o più carte <b>coperte</b> e dice un numero, per esempio «due Re». Gli altri, a turno, continuano con lo <b>stesso numero</b>.</li><li>Si può <b>mentire</b>! Chi non ci crede dice <b>Dubito</b> e si girano le ultime carte.</li><li>Era una bugia? Il mucchio va <b>a chi ha mentito</b>. Era vero? Va <b>a chi ha dubitato</b>.</li></ol>',
  cosa: 'tengono le carte sul loro'
};
g.inizia = (cfg, nomi, prima) => {
  const m = T.shuffle(T.nap.tutte), n = nomi.length, mani = nomi.map(() => []);
  m.forEach((k, i) => mani[i % n].push(k));   // qualcuno può averne una in più, come al tavolo
  mani.forEach(ordina);
  const st = { cfg, nomi, tocca: T.rnd(n), fase: 'copri', num: -1, ultima: null, mucchio: 0, esito: null, vinte: prima ? prima.vinte : nomi.map(() => 0), segreto: { mani, giu: [], ultime: [] } };
  st.log = `Comincia ${nomi[st.tocca]}`;
  return conta(st);
};
const conta = st => { st.quante = st.segreto.mani.map(m => m.length); st.mucchio = st.segreto.giu.length; return st; };
g.privato = (st, j) => st.segreto.mani[j === null ? st.tocca : j] || [];
const vince = (st, k) => { st.fase = 'fine'; st.finita = true; st.vince = k; st.vinte[k]++; st.suono = 'vince'; st.tocca = undefined; return true; };
// chi ha giocato per ultimo ha finito le carte: o si dubita, o ha vinto
const ultimaCarta = st => !!st.ultima && !st.quante[st.ultima.j];
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fine') return;
  const S = st.segreto;
  if (st.fase === 'dubbio') {
    if (x !== 'salta' && (x !== 'ok' || !capo && !T.tua(st, j))) return;
    st.fase = 'copri'; st.esito = null; st.log = `Il numero lo sceglie ${st.nomi[st.tocca]}`;
    return true;
  }
  if (x === 'salta') { if (ultimaCarta(st)) return vince(st, st.ultima.j); st.log = `${st.nomi[st.tocca]} salta`; st.tocca = T.dopo(st, st.tocca); st.fase = 'copri'; return true; }
  if (typeof x === 'string' && x.startsWith('dubito')) {
    // col telefono solo si dice chi dubita: può essere chiunque
    const k = j === null ? +x.slice(7) : j, u = st.ultima;
    if (!u || !(k < st.nomi.length) || k === u.j || j !== null && x !== 'dubito') return;
    const vero = S.ultime.every(c => c[0] === VAL[st.num]), prende = vero ? k : u.j;
    st.esito = { chi: k, di: u.j, vero, carte: S.ultime, prende, n: S.giu.length };
    S.mani[prende] = ordina([...S.mani[prende], ...S.giu]); S.giu = []; S.ultime = [];
    conta(st);
    st.ultima = null; st.suono = vero ? 'no' : 'si'; st.detto = st.num; st.num = -1;
    if (vero && !st.quante[u.j]) return vince(st, u.j);
    st.tocca = vero ? u.j : k; st.fase = 'dubbio';   // comincia chi aveva ragione
    return true;
  }
  if (!T.tua(st, j)) return;
  if (x === 'credo') return ultimaCarta(st) && vince(st, st.ultima.j);
  if (x === 'vedi') { if (j !== null || ultimaCarta(st)) return; st.fase = 'mano'; return true; }
  if (j === null && st.fase !== 'mano' || !Array.isArray(x) || x[0] !== 'g' || !Array.isArray(x[1]) || ultimaCarta(st)) return;
  const l = [...new Set(x[1])], m = S.mani[st.tocca];
  if (!l.length || l.length > 4 || !l.every(k => m.includes(k))) return;
  if (st.num < 0) { if (!(Number.isInteger(x[2]) && x[2] >= 0 && x[2] < 10)) return; st.num = x[2]; }
  S.mani[st.tocca] = m.filter(k => !l.includes(k)); S.giu.push(...l); S.ultime = l;
  conta(st);
  st.ultima = { j: st.tocca, n: l.length }; st.suono = 'tic';
  st.log = `${st.nomi[st.tocca]}: ${carte(l.length)}, *${DETTI[st.num]}*`;
  st.tocca = T.dopo(st, st.tocca); st.fase = 'copri';
  return true;
};

// si dubita finché il prossimo non gioca: tra un dubbio e una giocata, o tra due dubbi, vale chi ha toccato prima (scena.js)
g.gara = (st, j) => st.ultima && st.fase !== 'dubbio' ? st.nomi.flatMap((_, k) => k !== j && k !== st.ultima.j ? [k] : []) : [];

const alto = el => { el.querySelector('.stage').classList.add('alto'); };
g.scena = (st, j, capo) => {
  if (st.fase === 'fine') return [`<div class="who"><p class="lead">Ha finito le carte</p><p class="n">${T.esc(st.nomi[st.vince])}</p></div>${st.esito ? `<p class="frase">${T.esc(st.nomi[st.esito.chi])} ha dubitato, ma era vero!</p>` : ''}
    <ul class="res">${st.nomi.map((x, k) => `<li class="${k === st.vince ? 'y' : ''}">${T.esc(x)} <b>${st.quante[k] ? carte(st.quante[k]) : 'finite!'}</b></li>`).join('')}</ul>${Math.max(...st.vinte) > 1 || st.vinte.reduce((a, b) => a + b) > 1 ? `<p class="nota">Partite vinte: ${st.nomi.map((x, k) => `${T.esc(x)} <b>${st.vinte[k]}</b>`).join(' · ')}</p>` : ''}`, T.fineTasti(capo)];
  if (st.fase === 'dubbio') {
    const e = st.esito, mia = T.tua(st, j);
    return [`<p class="frase">${T.esc(st.nomi[e.chi])} dubita di ${T.esc(st.nomi[e.di])}</p>
      <p class="nota">Aveva detto <b>${DETTI[st.detto]}</b>. Erano:</p>
      <div class="sm-mia">${e.carte.map(k => cartina(k, 74)).join('')}</div>
      <div class="who corto"><p class="n">${e.vero ? 'Era vero!' : 'Bugia!'}</p><p>${T.esc(st.nomi[e.prende])} prende ${carte(e.n)}</p></div>`,
    mia || capo ? `<button class="btn big" id="ok" data-x="ok">Tocca ${T.ad(st.nomi[st.tocca])} ${T.esc(st.nomi[st.tocca])}</button>` : T.toccaRiga(st), alto];
  }
  const u = st.ultima, ultima = ultimaCarta(st), mia = T.tua(st, j);
  const tavolo = `${T.tavolo.tocca(st, j)}${T.tavolo.gente(st)}<div class="tv-tappeto dub">${st.mucchio ? `<div class="oc np dorso" style="--w:62px" role="img" aria-label="Il mucchio: ${st.mucchio} carte"><span>${st.mucchio}</span></div>` : '<div class="tv-scarti"><div class="tv-vuoto"></div></div>'}
    <div>${u ? `<p class="frase">${T.esc(st.nomi[u.j])} dice</p><p class="dub-n">${carte(u.n)}: <b>${DETTI[st.num]}</b></p>` : `<p class="frase">${T.detto(st.log)}</p>${st.num >= 0 ? `<p class="dub-n">Il numero è <b>${DETTI[st.num]}</b></p>` : ''}`}${ultima ? '<p class="nota"><b>Erano le ultime!</b> Se nessuno dubita, vince</p>' : ''}</div></div>`;
  if (j === null && st.fase === 'copri') return [`${tavolo}${ultima ? '' : `<div class="who corto"><p class="lead">Passa il telefono ${T.ad(st.nomi[st.tocca])}</p><p class="n">${T.esc(st.nomi[st.tocca])}</p></div>`}`,
    `${ultima ? `<button class="btn big" id="credo" data-x="credo">Nessuno dubita: vince ${T.esc(st.nomi[u.j])}</button>` : '<button class="btn big" id="vedi" data-x="vedi">Vedi le tue carte</button>'}${u ? '<button class="btn alt" id="dub">Qualcuno dubita!</button>' : ''}`,
    (el, tocca) => {
      alto(el);
      const d = el.querySelector('#dub');
      if (d) d.onclick = () => T.sheet(`<h3>Chi dubita di ${T.esc(st.nomi[u.j])}?</h3><div class="prezzi nomi">${st.nomi.map((x, k) => k === u.j ? '' : `<button class="btn alt" data-k="${k}">${T.esc(x)}</button>`).join('')}</div><button class="btn" data-close>Nessuno</button>`, 'Chi dubita?', s =>
        s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { T.closeSheet(); tocca('dubito ' + b.dataset.k); }));
    }];
  const m = st.mio || [], posso = u && u.j !== j;
  // la mano si vede sempre; si gioca solo quando tocca
  return [`${tavolo}<div class="dub-mano${m.length > 14 ? ' tante' : ''}">${m.map(k => `<button class="oc np" data-k="${k}" aria-label="${T.nap.nome(k)}" aria-pressed="false"${mia && !ultima ? '' : ' disabled'}>${T.nap.svg(k)}</button>`).join('') || '<p class="nota">Hai finito le carte!</p>'}</div>`,
    `${!mia ? T.toccaRiga(st) : ultima ? '<button class="btn big" id="credo" data-x="credo">Ci credo: ha vinto</button>' : '<button class="btn big" id="gioca" disabled>Tocca le carte</button>'}${posso && j !== null ? '<button class="btn alt vieta" id="dub" data-x="dubito">Dubito!</button>' : ''}`,
    (el, tocca) => {
      alto(el);
      const b = el.querySelector('#gioca');
      if (!b) return;
      const sel = [], l = [...el.querySelectorAll('.dub-mano .oc')];
      const nota = () => { b.disabled = !sel.length; b.textContent = !sel.length ? 'Tocca le carte' : st.num < 0 ? `Gioca ${carte(sel.length)}: che dici?` : `Gioca ${carte(sel.length)}: «${DETTI[st.num]}»`; };
      l.forEach(c => c.onclick = () => {
        const i = sel.indexOf(c.dataset.k);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < 4) sel.push(c.dataset.k); else return T.avviso('Al massimo <b>4 carte</b>');
        c.setAttribute('aria-pressed', i < 0); c.classList.toggle('sel', i < 0); T.tone(520, .05); nota();
      });
      const manda = n => { b.disabled = true; b.dataset.fermo = 1; tocca(['g', sel, n]); };
      b.onclick = () => st.num >= 0 ? manda(st.num) : T.sheet(`<h3>Cosa dici che sono?</h3><div class="prezzi nomi">${DETTI.map((x, n) => `<button class="btn alt" data-n="${n}">${x}${n > 6 ? ` (${n + 1})` : ''}</button>`).join('')}</div>`, 'Cosa dici che sono?', s =>
        s.querySelectorAll('[data-n]').forEach(q => q.onclick = () => { T.closeSheet(); manda(+q.dataset.n); }));
    }];
};
T.scena.gioco(g);
}
