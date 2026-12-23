{
// L'impiccato (0.28.0), a scena: una lettera a testa. La parola la sceglie il telefono (con la
// memoria di tutti i giochi di parole, T.parole) o uno di voi a turno, scrivendola di nascosto.
const QWERTY = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], ERRORI = 7;
const nuda = c => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const lettera = c => /^[A-Z]$/.test(nuda(c));
const uguale = (a, b) => [...a].map(nuda).join('').replace(/[^A-Z0-9]/g, '') === [...b].map(nuda).join('').replace(/[^A-Z0-9]/g, '');
const elenco = l => l.join(', ').replace(/, ([^,]+)$/, ' e $1');
// la forca c'è sempre, il resto un pezzo per errore
const PEZZI = ['<circle cx="70" cy="34" r="10"/>', '<path d="M70 44v26"/>', '<path d="M70 50L57 60"/>', '<path d="M70 50l13 10"/>', '<path d="M70 70L60 86"/>', '<path d="M70 70l10 16"/>', '<path d="M66 31l3 3m0-3l-3 3M72 31l3 3m0-3l-3 3" stroke-width="1.6"/>'];
const disegno = n => `<svg class="forca" viewBox="0 0 110 100" role="img" aria-label="Errori: ${n} su ${ERRORI}"><path d="M8 95h50M22 95V8h48v16M22 26L40 8" opacity=".45"/>${PEZZI.slice(0, n).map((p, k) => k === n - 1 ? p.replace('/>', ' class="ultimo"/>') : p).join('')}</svg>`;

const g = {
  id: 'impiccato', min: 2, max: 16, name: 'L\'impiccato', color: 'sky', meta: 'Da 2 a 16 · una lettera a testa',
  icon: T.icon('<path d="M10 92h46v-8H30V22L42 14h22v10h8V6H22v78H10z" opacity=".5"/><circle cx="68" cy="36" r="12"/><path d="M64 48h8v24h-8z"/><path d="M66 50l-16 12M70 50l16 12M66 70L54 88M70 70l12 18" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'),
  rules: '<ol><li>C\'è una <b>parola nascosta</b>. A turno dite una lettera.</li><li>Se c\'è, prendi <b>1 punto</b> per ogni volta che compare e tocca ancora a te. Se non c\'è, si aggiunge un pezzo al disegno.</li><li>Sai la parola? <b>Dilla tutta</b>: vale 1 punto per ogni lettera che manca, più 2.</li><li>Al settimo errore avete perso: <b>5 punti</b> a chi l\'ha scelta.</li></ol>',
  cosa: 'dicono le lettere dal loro'
};
g.righe = c => `<div class="blk"><span>Chi sceglie la parola?</span>${T.seg('chi', [['t', 'Il telefono'], ['u', 'A turno voi']], c.chi || 't')}</div>
  <div class="blk"><span>Quante parole?</span>${T.seg('giri', [[3, '3'], [5, '5'], [10, '10']], c.giri || 5)}</div>${T.catRiga()}`;
g.leggi = () => ({ chi: T.segv('chi') || 't', giri: +(T.segv('giri') || 5) });

const gioca = (st, p, cat) => {
  st.segreto = { p }; st.cat = cat; st.m = [...p].map(c => lettera(c) || /\d/.test(c) ? null : c);
  // i numeri non sono sulla tastiera: si vedono subito
  [...p].forEach((c, i) => { if (/\d/.test(c)) st.m[i] = c; });
  st.dette = {}; st.err = 0; st.fase = 'gioca'; st.log = ''; st.parola = null;
  if (st.tocca === undefined) st.tocca = st.boia >= 0 ? T.dopo(st, st.boia) : T.dopo(st, st.giro - 2 + st.da);
  return true;
};
const nuova = st => {
  st.giro++; st.tocca = undefined; st.boia = -1;
  if (st.cfg.chi === 'u') {
    st.boia = T.dopo(st, (st.giro - 2 + st.da + st.nomi.length) % st.nomi.length);
    Object.assign(st, { fase: 'scrivi', aperto: false, segreto: {}, tocca: st.boia });
    return true;
  }
  const mazzo = T.parole();
  let c;
  do c = mazzo.next(); while (c[1].length > 18);   // più lunga non ci sta e non finisce mai

  return gioca(st, c[1], c[0]);
};
g.inizia = (cfg, nomi) => { const st = { cfg, nomi, punti: nomi.map(() => 0), giro: 0, da: T.rnd(nomi.length) }; nuova(st); return st; };
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); };

const finita = (st, vinta) => {
  st.parola = st.segreto.p; st.vinta = vinta; st.fase = 'fatto'; st.suono = vinta ? 'si' : 'tempo'; st.viste = [['parole', [st.cat, st.parola]]];
  if (st.boia >= 0) { st.viste = null; if (!vinta) st.punti[st.boia] += 5; }
  st.chiude = st.tocca; st.tocca = undefined;
  return true;
};
// chi indovina la parola non è mai chi l'ha scelta
const passa = st => { st.tocca = T.dopo(st, st.tocca, k => k !== st.boia); return true; };
const sbaglia = (st, che) => {
  st.err++; st.suono = 'no'; st.log = che;
  return st.err >= ERRORI ? finita(st, false) : passa(st);
};
g.mossa = (st, j, x, capo) => {
  if (st.fase === 'fatto') {
    if (x !== 'ok' || !capo) return;
    if (st.giro < st.cfg.giri) return nuova(st);
    st.fase = 'fine'; st.finita = true; st.suono = 'vince';
    return true;
  }
  if (st.fase === 'scrivi') {
    if (x === 'salta') { st.giro--; st.da++; return nuova(st); }
    if (!T.tua(st, j)) return;
    if (x === 'io') { if (j !== null) return; st.aperto = true; return true; }
    if (!Array.isArray(x) || x[0] !== 'p') return;
    const p = String(x[1] || '').replace(/\s+/g, ' ').trim().slice(0, 24), cat = String(x[2] || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if ([...p].filter(lettera).length < 3) return;
    st.tocca = undefined; st.suono = 'si';
    return gioca(st, p[0].toUpperCase() + p.slice(1), cat || `La parola di ${st.nomi[st.boia]}`);
  }
  if (st.fase !== 'gioca') return;
  if (x === 'salta') return passa(st);
  if (!T.tua(st, j)) return;
  const nome = st.nomi[st.tocca], P = [...st.segreto.p];
  if (Array.isArray(x)) {
    if (x[0] !== 's' || typeof x[1] !== 'string') return;
    const t = x[1].trim().slice(0, 30);
    if (!t) return;
    if (!uguale(t, st.segreto.p)) return sbaglia(st, `${nome} dice «${t}»: no!`);
    const n = st.m.filter(c => c === null).length + 2;
    st.punti[st.tocca] += n; st.m = P; st.log = `${nome} indovina: +${n}`;
    return finita(st, true);
  }
  if (!/^[A-Z]$/.test(x) || x in st.dette) return;
  const l = P.flatMap((c, i) => st.m[i] === null && nuda(c) === x ? [i] : []);
  st.dette[x] = l.length ? 1 : 0;
  if (!l.length) return sbaglia(st, `${nome}: *${x}* non c'è`);
  l.forEach(i => { st.m[i] = P[i]; });
  st.punti[st.tocca] += l.length; st.suono = 'tic'; st.log = `${nome}: *${x}* +${l.length}`;
  return st.m.every(c => c !== null) ? finita(st, true) : true;
};

const parola = m => {
  // le parole intere: non si spezzano a metà andando a capo
  const l = []; let ora = [];
  m.forEach(c => { if (c === ' ') { l.push(ora); ora = []; } else ora.push(c); }); l.push(ora);
  const n = Math.max(...l.map(x => x.length));
  return `<div class="nascosta" style="--n:${Math.max(8, n)}" role="img" aria-label="${m.map(c => c === null ? 'trattino' : c === ' ' ? 'spazio' : c).join(' ')}">${l.map(p => `<span>${p.map(c => c === null ? '<i></i>' : `<i class="${lettera(c) ? 'c' : 's'}">${T.esc(c.toUpperCase())}</i>`).join('')}</span>`).join('')}</div>`;
};
g.scena = (st, j, capo) => {
  const alto = el => { el.querySelector('.stage').classList.add('alto'); };
  if (st.fase === 'fine') {
    const top = Math.max(...st.punti), w = st.nomi.filter((_, k) => st.punti[k] === top);
    return [`<div class="who"><p class="lead">${w.length > 1 ? 'Vincono' : 'Vince'}</p><p class="n">${elenco(w.map(T.esc))}</p></div>${T.punteggi(st, st.punti, st.punti.indexOf(top))}`, T.fineTasti(capo)];
  }
  const testa = `<p class="fase giorno">Parola ${st.giro} di ${st.cfg.giri}</p>`, b = st.nomi[st.boia];
  if (st.fase === 'scrivi') {
    if (j !== null && j !== st.boia) return [`${testa}<div class="who"><p class="lead">Sceglie la parola</p><p class="n">${T.esc(b)}</p></div>${T.punteggi(st)}`, '<p class="tocca">Un attimo…</p>'];
    if (j === null && !st.aperto) return [`${testa}<div class="who"><p class="lead">Passa il telefono ${T.ad(b)}</p><p class="n">${T.esc(b)}</p><p>Scrivi una parola senza far vedere</p></div>`, '<button class="btn big" id="io" data-x="io">Sono io</button>'];
    return [`${testa}<label class="blk scrivo"><span>La parola da indovinare</span><input class="campo" id="p" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Anche due parole"></label>
      <label class="blk scrivo"><span>Un indizio, se vuoi</span><input class="campo" id="c" maxlength="30" autocomplete="off" placeholder="Per esempio: animali"></label>`,
    '<button class="btn big" id="ok" disabled>Fatto</button>', (el, tocca) => {
      const p = el.querySelector('#p'), ok = el.querySelector('#ok');
      p.oninput = () => { ok.disabled = [...p.value].filter(lettera).length < 3; };
      ok.onclick = () => { ok.disabled = true; ok.dataset.fermo = 1; tocca(['p', p.value, el.querySelector('#c').value]); };
      alto(el);
    }];
  }
  if (st.fase === 'fatto') return [`${testa}<div class="imp-testa">${disegno(st.err)}<div><p class="lead">${T.esc(st.cat)}</p><p class="frase">${st.vinta ? T.detto(st.log) : `Avete perso!${st.boia >= 0 ? ` 5 punti ${T.ad(b)} ${T.esc(b)}` : ''}`}</p></div></div>
    ${parola([...st.parola])}${T.punteggi(st, st.punti, st.vinta ? st.chiude : st.boia)}`,
  capo ? `<button class="btn big" id="ok" data-x="ok">${st.giro < st.cfg.giri ? 'Un\'altra parola' : 'Chi ha vinto?'}</button>` : '<p class="tocca">Va avanti chi ha aperto la stanza</p>', alto];
  const mia = T.tua(st, j);
  return [`<div class="imp-testa">${disegno(st.err)}<div><p class="lead">${T.esc(st.cat)}</p><p class="frase">${st.log ? T.detto(st.log) : `Parola ${st.giro} di ${st.cfg.giri}`}</p></div></div>
    ${parola(st.m)}
    ${mia ? `<p class="frase">Tocca ${j === null ? `${T.ad(st.nomi[st.tocca])} <b>${T.esc(st.nomi[st.tocca])}</b>` : '<b>a te</b>'}: di’ una lettera</p>` : ''}
    ${j === st.boia ? `<p class="nota">La parola è tua: guarda e zitto</p>` : `<div class="tastiera${mia ? '' : ' spenta'}">${QWERTY.map(r => `<div>${[...r].map(l => `<button data-x="${l}" class="${l in st.dette ? st.dette[l] ? 'si' : 'no' : ''}"${mia && !(l in st.dette) ? '' : ' disabled'}>${l}</button>`).join('')}</div>`).join('')}</div>`}
    <p class="nota">${st.nomi.map((x, k) => `<span class="unito">${T.esc(x)} <b>${st.punti[k]}</b>${k < st.nomi.length - 1 ? ' ·' : ''}</span>`).join(' ')}</p>`,
  mia ? `<button class="btn alt" id="so">So la parola!</button>` : T.toccaRiga(st),
  (el, tocca) => {
    alto(el);
    const so = el.querySelector('#so');
    if (so) so.onclick = () => T.sheet('<h3>Qual è la parola?</h3><input class="campo" id="sol" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="La parola"><p class="nota">Se sbagli conta come un errore</p><button class="btn" id="dico" disabled>Dico questa</button><button class="btn alt" data-close>Ci ripenso</button>', 'Qual è la parola?', s => {
      const c = s.querySelector('#sol'), b = s.querySelector('#dico');
      c.oninput = () => { b.disabled = !c.value.trim(); };
      c.onkeydown = e => { if (e.key === 'Enter') b.click(); };
      b.onclick = () => { const t = c.value; T.closeSheet(); tocca(['s', t]); };
      setTimeout(() => c.focus(), 300);
    });
  }];
};
T.scena.gioco(g);
}
