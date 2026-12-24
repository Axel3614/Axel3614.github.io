{
// Lettera dopo lettera: a turno ognuno aggiunge una lettera in fondo. Le
// lettere devono sempre poter diventare una parola vera; chi completa una
// parola (di almeno 4 lettere) perde una vita. Chi non ci crede sfida chi ha
// messo l'ultima lettera: se non sa dire una parola che comincia così, perde
// lui. La lettera si tocca, si vede, e poi si mette: messa, non si toglie più (l'utente, 2026-12-24: qualcuno tornava
// indietro apposta per cambiare parola). L'ultimo con delle vite vince. Il telefono non conosce le parole: decide
// il gruppo.
const QWERTY = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']; // come la tastiera del telefono: l'hanno chiesta giocando
const MINIMO = 4;
const cuori = n => '♥'.repeat(n) || '—';

const g = {
  id: 'lettere', min: 2, max: 16, name: 'Lettera dopo lettera', color: 'sky', meta: 'Da 2 · non finire tu la parola',
  icon: T.icon('<rect x="6" y="30" width="26" height="40" rx="6"/><rect x="37" y="30" width="26" height="40" rx="6"/><rect x="68" y="30" width="26" height="40" rx="6" opacity=".45"/>'),
  rules: '<ol><li>A turno, ognuno aggiunge <b>una lettera</b> in fondo. Deve sempre poter venire fuori una parola vera.</li><li>Chi <b>finisce una parola</b> di almeno 4 lettere perde una vita.</li><li>Non sai come continuare? <b>Bluffa</b>: metti una lettera qualsiasi e fai finta di niente.</li><li>Oppure <b>sfida</b> chi ha messo l\'ultima lettera: se non sa dire una parola che comincia così, perde lui. Se la sa, perdi tu.</li><li>Senza vite si è fuori. L\'ultimo rimasto vince.</li></ol>'
};

g.righe = c => T.segAuto('Vite a testa', 'vite', [[1, '1'], [2, '2'], [3, '3']], c.vite);
g.cosa = 'giocano le lettere dal loro';
g.auto = { vite: [[0, 3], [6, 2], [10, 1]] };
g.leggi = () => ({ vite: +(T.segv('vite') || 3) });
g.inizia = (cfg, nomi) => ({ cfg, nomi, vite: nomi.map(() => cfg.vite), parola: '', mani: [], tocca: T.rnd(nomi.length), fase: 'turno', frase: '', perde: -1 });
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.vite.push(st.cfg.vite); };

const ultimo = st => st.mani.length ? st.mani[st.mani.length - 1] : -1;
const dopo = (st, j) => T.dopo(st, j, x => st.vite[x] > 0);
// chi decide se la parola c'è: ognuno col suo telefono, tutti tranne chi è in ballo (in due, chi ha sfidato)
const parti = st => st.fase === 'sfida' ? [st.tocca, ultimo(st)] : [ultimo(st)];
const giudica = (st, j) => j === null || !parti(st).includes(j) || (st.fase === 'sfida' && st.nomi.length === 2 && j === st.tocca);

const perde = (st, j, frase) => {
  st.vite[j]--; st.perde = j; st.frase = frase; st.suono = 'no';
  const vivi = st.vite.flatMap((v, x) => v > 0 ? [x] : []);
  if (vivi.length <= 1) { st.fase = 'fine'; st.finita = true; st.vince = vivi[0]; st.suono = 'vince'; return true; }
  // si riparte da capo: comincia chi ha perso (se è ancora in gioco)
  st.scritta = st.parola; st.parola = ''; st.mani = []; st.tocca = st.vite[j] > 0 ? j : dopo(st, j); st.fase = 'perso';
  return true;
};
g.mossa = (st, j, x) => {
  if (st.fase === 'turno') {
    // chi non risponde si salta: la parola resta a chi viene dopo
    if (x === 'salta') { st.tocca = dopo(st, st.tocca); return true; }
    // «parola finita» la può dire chiunque, tranne chi ha messo l'ultima lettera
    if (x === 'finita' && st.parola.length >= MINIMO && (j === null || j !== ultimo(st))) { st.fase = 'finita'; return true; }
    if (!T.tua(st, j)) return;
    if (x === 'sfida' && st.mani.length) { st.fase = 'sfida'; return true; }
    if (/^[A-Z]$/.test(x) && st.parola.length < 40) { st.parola += x; st.mani.push(st.tocca); st.tocca = dopo(st, st.tocca); st.suono = 'tic'; return true; }
    return;
  }
  if (st.fase === 'perso') { if (x === 'ok' || x === 'salta') { st.fase = 'turno'; return true; } return; }
  if (!giudica(st, j) && x !== 'salta') return;
  const u = ultimo(st), nome = st.nomi[u];
  if (x === 'torna' || x === 'salta' || (st.fase === 'finita' && x === 'no')) { st.fase = 'turno'; return true; }
  if (st.fase === 'finita' && x === 'si') { st.uscite = [...(st.uscite || []), st.parola].slice(-30); return perde(st, u, `«${st.parola}» è una parola: l'ha finita ${nome}`); }
  if (st.fase === 'sfida' && x === 'si') return perde(st, st.tocca, `${nome} aveva la parola: la sfida è persa`);
  if (st.fase === 'sfida' && x === 'no') return perde(st, u, `Nessuna parola comincia con «${st.parola}»`);
};

g.scena = (st, j, capo) => {
  const n = st.nomi.length, u = ultimo(st), nome = k => T.esc(st.nomi[k]), mia = T.tua(st, j);
  const tabella = `<ul class="res vite${n > 6 ? ' tanti' : ''}">${st.nomi.map((x, k) => `<li class="${k === (st.fase === 'fine' ? st.vince : st.tocca) ? 'y' : ''}${st.vite[k] ? '' : ' x'}">${T.esc(x)} <b>${cuori(st.vite[k])}</b></li>`).join('')}</ul>`;
  const lettere = st.parola ? [...st.parola].map((l, k) => `<span style="--k:${k}">${l}</span>`).join('') : `<em>${mia ? 'Scegli la prima lettera' : 'Aspetta la prima lettera'}</em>`;
  const fram = `<div class="fram piccola" style="--n:${st.parola.length}">${lettere}</div>`;
  if (st.fase === 'fine') return [`<p class="nota">${T.detto(st.frase)}. <b>${nome(st.perde)}</b> è fuori.</p><div class="who"><p class="lead">Vince</p><p class="n">${nome(st.vince)}</p></div>${tabella}`, T.fineTasti(capo)];
  if (st.fase === 'perso') return [`<div class="who"><p class="lead">${T.detto(st.frase)}</p><p class="n">${nome(st.perde)}</p>
      <p>${st.vite[st.perde] > 0 ? `perde una vita: ne ${st.vite[st.perde] === 1 ? 'resta' : 'restano'} <b>${st.vite[st.perde]}</b>` : '<b>è fuori!</b>'}</p></div>${tabella}`,
  `<button class="btn big" id="ok" data-x="ok">Parola nuova: comincia ${nome(st.tocca)}</button>`];
  if (st.fase === 'sfida') return [`<div class="who"><p class="lead">${nome(st.tocca)} sfida</p><p class="n">${nome(u)}</p>
      <p>Dì una parola vera che comincia con</p>${fram}${(l => l.length ? `<p>Già uscita, non vale: <b>${l.join(', ')}</b></p>` : '')((st.uscite || []).filter(p => p.startsWith(st.parola)))}</div>`,
  giudica(st, j) ? `<div class="pair"><button class="btn" id="si" data-x="si">L'ha detta</button><button class="btn alt" id="no" data-x="no">Non c'è</button></div><button class="btn alt" id="torna" data-x="torna">Torna al gioco</button>`
    : `<p class="tocca${j === u ? ' io' : ''}">${j === u ? 'Dilla ad alta voce!' : 'Decidono gli altri'}</p>`];
  if (st.fase === 'finita') return [`<div class="who"><p class="lead">${nome(u)} ha messo l'ultima lettera</p>${fram}
      <p>È una parola vera, finita, di almeno ${MINIMO} lettere?</p></div>`,
  giudica(st, j) ? '<div class="pair"><button class="btn" id="si" data-x="si">Sì, è finita</button><button class="btn alt" id="no" data-x="no">No, si va avanti</button></div>' : '<p class="tocca">Decidono gli altri</p>'];
  // il turno: la parola fin qui, la tastiera per chi tocca, sfida o parola finita
  const finita = j === null || j !== u;
  // in tanti i nomi vanno sotto: se no la tastiera esce dallo schermo
  return [`${n > 6 ? '' : tabella}
    <div class="turn${n > 6 ? ' riga' : ''}"><span>Tocca ${T.ad(st.nomi[st.tocca])}</span><b>${nome(st.tocca)}</b></div>
    <div class="framr"><div class="fram" style="--n:${st.parola.length}" aria-live="polite">${lettere}</div></div>
    ${mia ? `<div class="tastiera">${QWERTY.map(r => `<div>${[...r].map(l => `<button data-l="${l}" aria-pressed="false">${l}</button>`).join('')}</div>`).join('')}</div>${st.parola ? '<p class="nota">Non sai continuare? <b>Bluffa</b> o <b>sfida</b>!</p>' : ''}` : ''}${n > 6 ? tabella : ''}`,
  (mia ? '<button class="btn big" id="metti" hidden></button>' : '') + (st.parola && (mia || finita) ? `<div id="altro" class="${mia ? 'pair' : 'gruppo'}">${mia ? `<button class="btn alt" id="sfida" data-x="sfida">Sfida ${nome(u)}</button>` : ''}${finita ? `<button class="btn alt" id="finita" data-x="finita"${st.parola.length < MINIMO ? ' disabled' : ''}>Parola finita!</button>` : ''}</div>` : '') + (mia ? '' : T.toccaRiga(st)),
  (el, tocca) => {
    if (!mia) return;
    el.querySelector('.stage').classList.add('alto');
    const metti = el.querySelector('#metti'), altro = el.querySelector('#altro'), fram = el.querySelector('.fram'), l = [...el.querySelectorAll('.tastiera button')], prima = fram.innerHTML;
    let su = '';
    // toccata la lettera si vede solo qui, in fondo alla parola; ritoccata, si toglie
    l.forEach(b => b.onclick = () => {
      if (metti.dataset.fermo) return;
      su = su === b.dataset.l ? '' : b.dataset.l; T.tone(520, .05); T.buzz(12);
      l.forEach(y => y.setAttribute('aria-pressed', y.dataset.l === su));
      fram.innerHTML = su ? `${st.parola ? prima : ''}<span class="forse">${su}</span>` : prima;
      metti.textContent = `Metti ${su}`; metti.hidden = !su; if (altro) altro.hidden = !!su;
    });
    metti.onclick = () => { if (!su || metti.dataset.fermo) return; metti.disabled = true; metti.dataset.fermo = 1; tocca(su); };
  }];
};

T.scena.gioco(g);
}
