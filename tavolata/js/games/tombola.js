{
// Tombola, il gioco di Natale. Due modi, sullo stesso telefono o su telefoni
// diversi (non si parlano: ognuno segna quello che sente):
// - il tabellone, per chi estrae: numero grande con la smorfia, gli ultimi
//   usciti, i 90 numeri, il premio per cui si gioca, "Controlla" per chi
//   dice di aver vinto;
// - le cartelle, per chi gioca: una serie vera (le 6 cartelle insieme hanno
//   tutti i 90 numeri), si segnano col dito, i premi li riconosce da solo.
// - ognuno col suo telefono (0.16.0): chi apre la stanza tiene il tabellone,
//   gli altri hanno le cartelle sul loro. Ognuno segna i suoi e grida «Ambo!» col tasto (0.76.0), o si segnano da sole.
// Tutto resta salvato: si può uscire, rispondere al telefono e tornare.
const PREMI = ['Ambo', 'Terno', 'Quaterna', 'Cinquina', 'Tombola'];
const smorfia = n => T.data.smorfia[n] || '';

const g = {
  id: 'tombola', aiuti: 'Con le cartelle ti dico io quando fai ambo', min: 2, max: 30, telefoni: true, name: 'Tombola', color: 'red', meta: 'Da 2 · il tabellone e le cartelle, con la smorfia',
  icon: T.icon('<rect x="8" y="8" width="84" height="84" rx="14" opacity=".4"/><circle cx="32" cy="32" r="13"/><circle cx="68" cy="32" r="13"/><circle cx="32" cy="68" r="13"/><circle cx="68" cy="68" r="13"/>'),
  rules: '<ol><li>Chi tiene il <b>tabellone</b> tocca "Estrai" e legge il numero ad alta voce, con la smorfia.</li><li>Gli altri segnano i numeri sulle <b>cartelle</b>: di carta o su Tavolata, anche sul proprio telefono.</li><li>Due numeri sulla stessa riga: <b>ambo</b>! Poi terno, quaterna e cinquina.</li><li>Tutti i 15 numeri della cartella: <b>tombola</b>!</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const est = T.get('tombola:estratti', []), car = T.get('tombola:cartelle');
  T.view(T.screen(g.name, `<div class="modi">
    <button class="modo" id="tab" style="--c:var(--red)"><b>Il tabellone</b><span>Per chi estrae i numeri${est.length ? ` · ${est.length} già usciti` : ''}</span></button>
    <button class="modo" id="car" style="--c:var(--lemon)"><b>Le cartelle</b><span>Per chi gioca: segni tu i numeri che senti${car ? ` · ${car.c.length} in gioco` : ''}</span></button>
    <button class="modo" id="tutti" style="--c:var(--sky)"><b>Ognuno col suo telefono</b><span>Tu estrai, gli altri hanno le cartelle sul loro</span></button>
  </div>`), el => {
    el.querySelector('#tab').onclick = () => tabellone();
    el.querySelector('#tutti').onclick = tutti;
    el.querySelector('#car').onclick = () => T.get('tombola:cartelle') ? cartelle() : prendi();
  });
};

// ================= il tabellone =================
const tabellone = (gira = false) => {
  gira = gira === true;
  const est = T.get('tombola:estratti', []), vinti = T.get('tombola:premi', []);
  const ultimo = est[est.length - 1], usciti = new Set(est);
  const ora = PREMI.findIndex((_, i) => !vinti.includes(i));
  T.inCorso = null;
  T.view(T.screen(g.name, `<div class="premi" role="group" aria-label="Premi: toccate quelli già vinti">${PREMI.map((p, i) => `<button data-p="${i}" class="${vinti.includes(i) ? 'fatto' : i === ora ? 'ora' : ''}" aria-pressed="${vinti.includes(i)}">${p}</button>`).join('')}</div>
    <div class="estratto">
      <div class="pallina${gira ? ' gira' : ''}${ultimo ? '' : ' vuota'}" aria-live="polite">${ultimo || '?'}</div>
      <div class="smorfia">${ultimo ? `<b>${T.esc(smorfia(ultimo))}</b><span>${est.length}° numero estratto</span>` : '<b>Si comincia!</b><span>Toccate «Estrai» qui sotto</span>'}${est.length > 1 ? `<span class="ultimi">Prima: ${est.slice(-6, -1).reverse().join(' · ')}</span>` : ''}</div>
    </div>
    <p class="pergioco">${ora < 0 ? '<b>Tombola fatta!</b> Partita finita' : `Si gioca per: <b>${PREMI[ora]}</b>`}</p>
    <div class="tabellone" aria-label="Il tabellone: ${est.length} numeri usciti su 90">${Array.from({ length: 90 }, (_, i) => `<span class="${i + 1 === ultimo ? 'ult' : usciti.has(i + 1) ? 'si' : ''}">${i + 1}</span>`).join('')}</div>`,
  `<button class="btn big" id="estrai"${est.length >= 90 ? ' disabled' : ''}>${est.length >= 90 ? 'Numeri finiti' : est.length ? 'Estrai il prossimo' : 'Estrai il primo numero'}</button>
   <div class="pair"><button class="btn alt" id="contr"${est.length ? '' : ' disabled'}>Controlla</button><button class="btn alt" id="nuova">Tieni premuto: nuova</button></div>`), el => {
    el.querySelector('.stage').classList.add('alto', 'tomb');
    const b = el.querySelector('#estrai');
    // appena estratto il tasto aspetta un attimo: un doppio tocco non fa uscire due numeri
    if (gira && est.length < 90) { b.disabled = true; setTimeout(() => { b.disabled = false; }, 700); }
    const rete = stanza();
    if (rete && rete.m) senti(rete);
    b.onclick = () => {
      const resto = Array.from({ length: 90 }, (_, i) => i + 1).filter(n => !usciti.has(n));
      if (!resto.length || b.disabled) return;
      const n = T.pick(resto);
      T.set('tombola:estratti', [...est, n]);
      T.tone(520, .07); setTimeout(() => T.tone(780, .12), 80); T.buzz(25);
      // con la stanza chi vince lo vede il telefono: lo dice qui e sui telefoni di tutti
      if (rete) { (rete.m ? [] : vince(rete)).forEach((p, k) => setTimeout(() => { T.avviso(`<b>${PREMI[p]}!</b> ${T.esc(T.get('tombola:chi', {})[p] || '')}`); fanfara(p); }, 600 + k * 700)); annuncia(rete); }
      tabellone(true);
    };
    el.querySelectorAll('.premi button').forEach(x => x.onclick = () => {
      const i = +x.dataset.p, v = T.get('tombola:premi', []);
      T.set('tombola:premi', v.includes(i) ? v.filter(k => k !== i) : [...v, i]);
      if (!v.includes(i)) { T.tone(659, .1); setTimeout(() => T.tone(988, .15), 100); }
      if (rete) annuncia(rete);
      tabellone();
    });
    el.querySelector('#contr').onclick = controlla;
    T.hold(el.querySelector('#nuova'), () => {
      T.set('tombola:estratti', []); T.set('tombola:premi', []); T.set('tombola:chi', {}); T.set('tombola:quando', {});
      // con la stanza: cartelle nuove a tutti
      if (rete) { rete.r = Date.now(); Object.keys(rete.c).forEach(id => { rete.c[id] = serie().slice(0, rete.k); }); T.set('tombola:rete', rete); manda(rete); }
      tabellone(); T.avviso(rete ? 'Partita nuova: cartelle nuove a tutti' : 'Partita nuova: tabellone vuoto');
    });
  });
};

// chi grida "ambo!" detta i numeri della sua riga: si vede quali sono usciti
const controlla = () => {
  const usciti = new Set(T.get('tombola:estratti', []));
  T.sheet(`<h3>Controlla</h3><p>Scrivete i numeri della riga (o della cartella) di chi dice di aver vinto.</p>
    <div class="field"><input id="cn" inputmode="numeric" autocomplete="off" placeholder="Per esempio 7 23 45" aria-label="Numeri da controllare"><button class="btn" id="cv">Vedi</button></div>
    <div id="cr" aria-live="polite"></div><button class="btn alt" data-close>Chiudi</button>`, 'Controlla', s => {
    const inp = s.querySelector('#cn'), out = s.querySelector('#cr');
    const vedi = () => {
      const nn = [...new Set((inp.value.match(/\d+/g) || []).map(Number).filter(n => n >= 1 && n <= 90))];
      if (!nn.length) { out.innerHTML = ''; return; }
      const no = nn.filter(n => !usciti.has(n));
      out.innerHTML = `<ul class="res">${nn.map(n => `<li class="${usciti.has(n) ? 'y' : 'x'}">${n}</li>`).join('')}</ul><p class="verdetto">${no.length ? `${nn.length - no.length} su ${nn.length} usciti: ${no.length === 1 ? 'manca il' : 'mancano'} <b>${no.join(', ')}</b>` : `<b>Tutti usciti!</b> ${nn.length >= 2 && nn.length <= 5 ? PREMI[nn.length - 2] + ' buono' : nn.length === 15 ? 'Tombola buona' : 'Va bene'}`}</p>`;
      T.tone(no.length ? 220 : 880, .15);
    };
    s.querySelector('#cv').onclick = vedi;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') vedi(); });
    inp.focus({ preventScroll: true });
  });
};

// ================= ognuno col suo telefono (0.16.0) =================
// Le cartelle le fa chi apre (così sa chi vince) e le manda con T.rete.tavolo; a
// ogni numero scrive in bacheca i numeri usciti e i premi già vinti, con chi li ha
// fatti. Chi ha le cartelle non manda niente: il suo telefono segna da solo.
const ORE6 = 6 * 3600e3;
const stanza = () => { const x = T.get('tombola:rete'); return x && Date.now() - x.r < ORE6 ? x : null; };
const codifica = c => c.flat(2).map(n => String(n).padStart(2, '0')).join('');
// arriva da fuori: solo coppie di cifre, 27 caselle (3 righe da 9) a cartella, al massimo 6
const decodifica = t => {
  const n = (/^(\d\d)+$/.test(t) ? t.match(/\d\d/g) : []).map(Number).map(x => x <= 90 ? x : 0);
  return Array.from({ length: Math.min(6, Math.floor(n.length / 27)) }, (_, k) => [0, 1, 2].map(r => n.slice(k * 27 + r * 9, k * 27 + r * 9 + 9)));
};
const fanfara = p => {
  [523, 659, 784, 1046].slice(0, p === 4 ? 4 : 2).forEach((f, k) => setTimeout(() => T.tone(f, .14), k * 110));
  T.buzz(p === 4 ? [80, 50, 80, 50, 160] : [40, 40, 40]);
};
const corti = l => l.slice(0, 4).map(x => [...x].slice(0, 14).join('')).join(', ') + (l.length > 4 ? ' e altri' : '');
// i premi vinti con l'ultimo numero, in fila: lo stesso numero ne può dare più d'uno
const vince = rete => {
  const usciti = new Set(T.get('tombola:estratti', [])), premi = T.get('tombola:premi', []), chi = T.get('tombola:chi', {}), nuovi = [];
  const top = rete.ids.map(id => rete.c[id] ? Math.max(...rete.c[id].map(c => premio(c, usciti))) : -1);
  for (let p = 0; p < PREMI.length; p++) {
    if (premi.includes(p)) continue;
    const w = rete.nomi.filter((_, j) => top[j] >= p);
    if (!w.length) break;
    premi.push(p); chi[p] = corti(w); nuovi.push(p);
  }
  T.set('tombola:premi', premi); T.set('tombola:chi', chi);
  return nuovi;
};
// a mano: chi ha fatto ambo lo grida col tasto (a/v<posto>_0). Si ricontrolla, e chi grida sullo stesso numero divide il premio
let orecchio = null;
const senti = rete => {
  if (orecchio && orecchio.r === rete.r) return;
  if (orecchio) orecchio.stop();
  const uditi = new Set();
  orecchio = { r: rete.r, stop: T.rete.pezzi(rete.s, 'v', v => {
    const x = stanza(); if (!x || x.r !== rete.r) { if (orecchio) orecchio.stop(); orecchio = null; return; }
    for (const k of Object.keys(v)) {
      const i = +(k.match(/^v(\d+)_0$/) || [])[1], t = T.rete.intero(v, `v${i}_`, x.r);
      if (t === null || uditi.has(k + t) || !x.nomi[i]) continue;
      uditi.add(k + t);
      const p = parseInt(t, 10), est = T.get('tombola:estratti', []), usciti = new Set(est), premi = T.get('tombola:premi', []), chi = T.get('tombola:chi', {}), quando = T.get('tombola:quando', {});
      if (!PREMI[p] || !(x.c[x.ids[i]] || []).some(c => premio(c, usciti) >= p)) continue;
      const gia = quando[p] || [0, []], ora = PREMI.findIndex((_, q) => !premi.includes(q));
      if (premi.includes(p) ? gia[0] !== est.length || gia[1].includes(i) : p !== ora) continue;
      quando[p] = [est.length, [...gia[1], i]]; chi[p] = corti(quando[p][1].map(q => x.nomi[q]));
      T.set('tombola:quando', quando); T.set('tombola:chi', chi); if (!premi.includes(p)) T.set('tombola:premi', [...premi, p]);
      T.avviso(`<b>${PREMI[p]}!</b> ${T.esc(chi[p])}`); fanfara(p); annuncia(x);
      if (document.querySelector('#estrai')) tabellone();
    }
  }) };
};
const annuncia = rete => {
  const premi = [...T.get('tombola:premi', [])].sort((a, b) => a - b), chi = T.get('tombola:chi', {});
  T.rete.bacheca(rete.r, JSON.stringify({ e: T.get('tombola:estratti', []).map(n => String(n).padStart(2, '0')).join(''), v: premi.map(p => [p, chi[p] || '']) }));
};
const perLui = (rete, j) => ({ r: rete.r, c: codifica(rete.c[rete.ids[j]] || []), ...(rete.m ? { m: 1, i: j, n: rete.nomi[j] } : {}) });
const manda = rete => {
  T.rete.tavolo(g, rete.ids, j => perLui(rete, j));
  annuncia(rete);
};
const tutti = () => {
  const v = stanza(), est = T.get('tombola:estratti', []), resta = v && est.length > 0;
  T.view(T.screen(g.name, resta
    ? `<div class="who"><p class="lead">C'è una partita a metà</p><p class="n">${est.length} numeri usciti</p><p>Riapro la stanza: chi rientra ritrova le sue cartelle.</p></div>`
    : `<div class="set"><div class="row"><span>Cartelle a testa<small>Arrivano sul telefono di ognuno</small></span>${T.stepper('n', T.get('tombola:quante', 2), 1, 6)}</div>
      <label class="row" for="sole"><span>Si segnano da sole<small>Spento: ognuno segna i suoi numeri e grida «Ambo!»</small></span>${T.sw('sole', T.get('tombola:sole', false))}</label></div>`,
  resta ? '<button class="btn big" id="go">Continua la partita</button><button class="btn alt" id="nuova">Nuova partita</button>' : '<button class="btn big" id="go">Apri la stanza</button>'), el => {
    const apri = vecchia => {
      const k = vecchia ? vecchia.k : T.num('n'), m = vecchia ? vecchia.m : !T.on('sole');
      if (!vecchia) { T.set('tombola:quante', k); T.set('tombola:sole', !m); }
      T.rete.apri(g, 2, (nomi, ids, mio, s) => {
        const c = {};
        ids.forEach((id, j) => { if (j !== mio) c[id] = (vecchia && vecchia.c[id]) || serie().slice(0, k); });
        if (!vecchia) { T.set('tombola:estratti', []); T.set('tombola:premi', []); T.set('tombola:chi', {}); T.set('tombola:quando', {}); }
        const rete = { r: vecchia ? vecchia.r : Date.now(), k, ids, nomi, c, m, s };
        if (orecchio) { orecchio.stop(); orecchio = null; }
        T.set('tombola:rete', rete); T.rete.ricorda(g); manda(rete); tabellone();
      });
    };
    el.querySelector('#go').onclick = () => apri(resta ? v : null);
    if (resta) el.querySelector('#nuova').onclick = () => { T.set('tombola:rete', null); T.set('tombola:estratti', []); tutti(); };
  });
};
// chi apre e ha ricaricato la pagina: cartelle e numeri sono salvati
g.riprendi = () => stanza() ? tabellone() : g.start();
// chi arriva a partita avviata prende le sue cartelle, come a tavola: i numeri già usciti si segnano da soli
g.arriva = (id, nome) => {
  const v = stanza();
  if (!v) return false;
  v.ids.push(id); v.nomi.push(nome); v.c[id] = serie().slice(0, v.k);
  T.set('tombola:rete', v);
  T.rete.tavolo(g, [id], () => perLui(v, v.ids.length - 1));
  return true;
};
// chi entra: le sue cartelle; i numeri e i premi arrivano dalla bacheca
g.tavolo = (d, s) => {
  const c = decodifica(String(d.c || '')), r = +d.r || 0;
  if (!c.length) return T.avviso('Non sono arrivate le cartelle: chiedi una partita nuova');
  let primo = true, detti = 0, quanti = 0, visti = [];
  // a mano: i suoi segni restano anche se ricarica
  const mano = !!d.m, miei = T.get('tombola:miei', {}), segni = new Set(miei.r === r ? miei.l : []), gridati = new Set(); let usciti = new Set(), ora = 0, stessa = -1;   // stessa: il premio appena gridato da un altro, che sullo stesso numero si divide
  T.view(T.screen(g.name, `<div class="estratto"><div class="pallina vuota" id="pal">?</div><div class="smorfia" id="smo"><b>Si comincia!</b><span>${mano ? 'I numeri arrivano qui: <b>segnali tu</b>' : 'I numeri arrivano qui e si segnano da soli'}</span></div></div>
    <p class="pergioco" id="per">Si gioca per: <b>Ambo</b></p>
    <div class="cartelle">${c.map((cart, i) => `<div class="ctit"><b>Cartella ${i + 1}</b><span class="vinto"></span></div><div class="cartella">${cart.map(riga => riga.map(n => !n ? '<span></span>' : mano ? `<button data-n="${n}" class="${segni.has(n) ? 'si' : ''}" aria-pressed="${segni.has(n)}">${n}</button>` : `<b data-n="${n}">${n}</b>`).join('')).join('')}</div>`).join('')}</div>`, mano ? '<button class="btn big" id="grido">Ambo!</button>' : ''), el => {
    el.querySelector('.stage').classList.add('alto');
    const grido = el.querySelector('#grido'), bloccato = () => !!grido.dataset.no;
    if (mano) {
      el.querySelectorAll('.cartella button').forEach(b => b.onclick = () => {
        const n = +b.dataset.n, si = !segni.has(n); segni[si ? 'add' : 'delete'](n);
        b.classList.toggle('si', si); b.setAttribute('aria-pressed', si); T.tone(si ? 600 : 300, .05); T.set('tombola:miei', { r, l: [...segni] });
      });
      // vale solo quello che hai segnato, se è uscito davvero; se sbagli il tasto si ferma dieci secondi
      grido.onclick = () => {
        const veri = new Set([...segni].filter(n => usciti.has(n)));
        const p = [ora, stessa].find(p => p >= 0 && !gridati.has(p) && c.some(cart => premio(cart, veri) >= p));
        if (p !== undefined) {
          gridati.add(p); grido.disabled = true;
          return T.rete.pezzo(s, `v${d.i | 0}`, r, `${p} ${Date.now().toString(36)}`).then(() => setTimeout(() => { if (!bloccato()) grido.disabled = false; }, 2500), () => { gridati.delete(p); T.avviso('Niente internet: riprova'); grido.disabled = false; });
        }
        T.tone(170, .3, 'sawtooth', .13); T.buzz([100, 60, 100]); T.avviso(`Non è <b>${PREMI[stessa < 0 ? ora : stessa].toLowerCase()}</b>: ricontrolla, il tasto torna fra 10 secondi`);
        grido.disabled = true; grido.dataset.no = 1; setTimeout(() => { delete grido.dataset.no; grido.disabled = false; }, 10000);
      };
    }
    const pal = el.querySelector('#pal'), vinto = el.querySelectorAll('.ctit .vinto'), carte = el.querySelectorAll('.cartella');
    return T.rete.leggiBacheca(s, (n, t) => {
      if (n !== r) return;
      let b = null;
      try { b = JSON.parse(t); } catch (e) {}
      if (!b || typeof b !== 'object') return;
      const est = (String(b.e || '').match(/\d\d/g) || []).map(Number).filter(x => x >= 1 && x <= 90), ult = est[est.length - 1];
      usciti = new Set(est);
      if (!mano) el.querySelectorAll('.cartella [data-n]').forEach(x => x.classList.toggle('si', usciti.has(+x.dataset.n)));
      const mio = mano ? -1 : Math.max(-1, ...c.map((cart, i) => { const p = premio(cart, usciti); vinto[i].textContent = p >= 0 ? PREMI[p] + '!' : ''; carte[i].classList.toggle('piena', p === 4); return p; }));
      if (ult) {
        pal.textContent = ult; pal.classList.remove('vuota');
        if (!primo && est.length !== quanti) { pal.classList.remove('gira'); void pal.offsetWidth; pal.classList.add('gira'); T.tone(520, .07); T.buzz(20); }
        el.querySelector('#smo').innerHTML = `<b>${T.esc(smorfia(ult))}</b><span>${mano && est.length > 1 ? `Prima: ${est.slice(-5, -1).reverse().join(' · ')}` : `${est.length}° numero estratto`}</span>`;
      }
      if (est.length !== quanti) stessa = -1;
      quanti = est.length;
      const v = (Array.isArray(b.v) ? b.v : []).filter(x => Array.isArray(x) && PREMI[x[0]]).map(x => [x[0] | 0, String(x[1] || '')]);
      const vinti = new Set(v.map(x => x[0])); ora = PREMI.findIndex((_, i) => !vinti.has(i));
      if (mano) {
        if (!primo && v.length > detti) stessa = v[v.length - 1][0];
        const anche = stessa >= 0 && !gridati.has(stessa);
        grido.textContent = anche ? `${PREMI[stessa]} anch'io!` : ora < 0 ? 'Finita!' : PREMI[ora] + '!';
        if (!bloccato()) grido.disabled = ora < 0 && !anche;
      }
      el.querySelector('#per').innerHTML = ora < 0 ? '<b>Tombola fatta!</b> Partita finita' : `Si gioca per: <b>${PREMI[ora]}</b>`;
      // i premi nuovi (chi entra a metà non sente quelli vecchi): forte se l'hai fatto tu
      const suo = (p, chi) => mano ? gridati.has(p) && chi.split(', ').includes(corti([String(d.n || '')])) : mio >= p;
      if (!primo) v.slice(detti).forEach(([p, chi], k) => setTimeout(() => {
        T.avviso(`<b>${PREMI[p]}!</b> ${suo(p, chi) ? 'Hai vinto' + (chi.includes(',') ? ` anche tu: ${T.esc(chi)}` : ' tu!') : T.esc(chi)}`);
        if (suo(p, chi)) fanfara(p); else T.tone(659, .1);
      }, 600 + k * 700));
      // gridato sullo stesso numero di un altro: il premio c'era già, adesso è anche suo
      if (!primo) v.slice(0, detti).forEach(([p, chi], k) => { if (chi !== visti[k] && suo(p, chi)) { T.avviso(`<b>${PREMI[p]}!</b> Hai vinto anche tu: ${T.esc(chi)}`); fanfara(p); } });
      visti = v.map(x => x[1]); detti = v.length; primo = false;
    });
  });
};

// ================= le cartelle =================
// quante cartelle: una serie vera, ne prendete da 1 a 6
const prendi = () => {
  T.inCorso = null;
  const n = T.get('tombola:quante', 2);
  T.view(T.screen(g.name, `<div class="set">
    <div class="row"><span>Quante cartelle?<small>Fino a 6: insieme hanno tutti i 90 numeri, senza doppioni</small></span>${T.stepper('n', n, 1, 6)}</div>
  </div>`, `<button class="btn big" id="go">Prendi le cartelle</button>`), el => {
    el.querySelector('#go').onclick = () => {
      const k = T.num('n'), s = serie();
      T.set('tombola:quante', k);
      T.set('tombola:cartelle', { c: s.slice(0, k), segnati: [], detto: -1 });
      cartelle();
    };
  });
};

// una serie di 6 cartelle: 3 righe da 5 numeri, in ogni colonna da 1 a 3
// numeri della sua decina (1-9, 10-19, …, 80-90), tutti i 90 una volta sola
const COLONNE = [9, 10, 10, 10, 10, 10, 10, 10, 11];
const serie = () => {
  for (let t = 0; t < 500; t++) {
    // quanti numeri ha ogni cartella in ogni colonna (almeno 1, al massimo 3)
    const k = Array.from({ length: 6 }, () => Array(9).fill(1)), manca = Array(6).fill(6);
    let ok = true;
    for (const c of T.shuffle([...Array(9).keys()])) {
      for (let x = 0; x < COLONNE[c] - 6 && ok; x++) {
        const cand = [0, 1, 2, 3, 4, 5].filter(r => manca[r] > 0 && k[r][c] < 3);
        if (!cand.length) { ok = false; break; }
        const piu = Math.max(...cand.map(r => manca[r])), r = T.pick(cand.filter(r => manca[r] === piu));
        k[r][c]++; manca[r]--;
      }
    }
    if (!ok || manca.some(Boolean)) continue;
    const numeri = COLONNE.map((q, c) => T.shuffle(Array.from({ length: q }, (_, i) => c ? c * 10 + i : i + 1)));
    const carte = k.map(kc => {
      const posto = righe(kc), cart = [0, 1, 2].map(() => Array(9).fill(0));
      kc.forEach((q, c) => numeri[c].splice(0, q).sort((a, b) => a - b).forEach((n, j) => { cart[posto[c][j]][c] = n; }));
      return cart;
    });
    return carte;
  }
};
// in quali righe vanno i numeri di ogni colonna, perché ogni riga ne abbia 5
const righe = kc => {
  for (;;) {
    const resto = [5, 5, 5], posto = [];
    const ordine = [...Array(9).keys()].sort((a, b) => kc[b] - kc[a] || Math.random() - .5);
    for (const c of ordine) {
      posto[c] = [0, 1, 2].filter(r => resto[r] > 0).sort((a, b) => resto[b] - resto[a] || Math.random() - .5).slice(0, kc[c]).sort((a, b) => a - b);
      posto[c].forEach(r => resto[r]--);
    }
    if (resto.every(x => x === 0) && posto.every((p, c) => p.length === kc[c])) return posto;
  }
};

// il premio più alto di ogni cartella: 0 ambo … 3 cinquina, 4 tombola, -1 niente
const premio = (cart, segnati) => {
  const su = cart.map(r => r.filter(n => n && segnati.has(n)).length);
  if (su.reduce((a, b) => a + b, 0) === 15) return 4;
  return Math.max(...su) - 2;
};

const cartelle = () => {
  const st = T.get('tombola:cartelle');
  if (!st) return prendi();
  const segnati = new Set(st.segnati);
  T.inCorso = null;
  T.view(T.screen(g.name, `<p class="nota">${T.opz.aiuti ? 'Toccate i numeri che escono: i premi li vedo io.' : 'Toccate i numeri che escono. Ambo? <b>Accorgetevene voi!</b>'}</p>
    <div class="cartelle">${st.c.map((cart, i) => {
      const p = premio(cart, segnati);
      return `<div class="ctit"><b>Cartella ${i + 1}</b>${p >= 0 && T.opz.aiuti ? `<span class="vinto">${PREMI[p]}!</span>` : ''}</div>
      <div class="cartella${p === 4 && T.opz.aiuti ? ' piena' : ''}">${cart.map(r => r.map(n => n ? `<button data-n="${n}" class="${segnati.has(n) ? 'si' : ''}" aria-pressed="${segnati.has(n)}">${n}</button>` : '<span></span>').join('')).join('')}</div>`;
    }).join('')}</div>`,
  `<button class="btn alt" id="nuove">Tieni premuto: cartelle nuove</button>`), el => {
    el.querySelector('.stage').classList.add('alto');
    el.querySelectorAll('.cartella button').forEach(b => b.onclick = () => {
      const n = +b.dataset.n, s = T.get('tombola:cartelle');
      const set = new Set(s.segnati);
      if (set.has(n)) set.delete(n); else set.add(n);
      s.segnati = [...set];
      // un premio nuovo (più alto di quelli già detti): si festeggia
      const top = Math.max(...s.c.map(c => premio(c, set)));
      if (top > s.detto && T.opz.aiuti) {
        s.detto = top;
        T.avviso(`<b>${PREMI[top]}!</b> Ditelo forte: «${PREMI[top].toLowerCase()}!»`);
        [523, 659, 784, 1046].slice(0, top === 4 ? 4 : 2).forEach((f, k) => setTimeout(() => T.tone(f, .14), k * 110));
        T.buzz(top === 4 ? [80, 50, 80, 50, 160] : [40, 40, 40]);
      } else T.tone(set.has(n) ? 600 : 300, .05);
      T.set('tombola:cartelle', s);
      const y = scrollY; cartelle(); scrollTo(0, y);
    });
    T.hold(el.querySelector('#nuove'), () => { T.set('tombola:cartelle', null); prendi(); });
  });
};

T.add(g);
}
