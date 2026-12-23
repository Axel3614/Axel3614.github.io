{
// Né sì né no (0.29.0), a scena: uno risponde senza mai dire sì o no, gli altri lo mettono in trappola
const g = {
  id: 'sinono', min: 2, max: 20, name: 'Né sì né no', color: 'mint', meta: 'Da 2 in su · rispondi senza dire sì o no',
  icon: T.icon('<path d="M12 12h76a8 8 0 0 1 8 8v46a8 8 0 0 1-8 8H56L36 92V74H12a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8zM30 28l14 15-14 15 8 7 13-14 13 14 8-7-14-15 14-15-8-7-13 14-13-14z" fill-rule="evenodd"/>'),
  rules: '<ol><li>Uno sta <b>sotto torchio</b>: gli altri gli fanno domande a raffica, l\'app vi dà le idee.</li><li>Lui deve rispondere subito e per davvero, ma senza dire mai <b>«sì»</b> o <b>«no»</b>. Non vale nemmeno muovere la testa o stare zitto.</li><li>Se gli scappa, toccate <b>«L\'ha detto!»</b>. Prende un punto per ogni secondo che ha resistito.</li><li>Poi tocca a un altro. Vince chi ha <b>più punti</b>.</li></ol>',
  cosa: 'le domande arrivano a tutti tranne a chi risponde'
};
g.righe = c => `${T.segAuto('Quanto deve resistere?', 't', [[30, '30 secondi'], [60, '1 minuto'], [90, '1 minuto e mezzo']], c.t)}
  <div class="blk"><span>Quante volte a testa?</span>${T.seg('v', [[1, '1'], [2, '2'], [3, '3']], c.v || 1)}</div>`;
g.auto = { t: [[0, 60], [9, 45], [13, 30]] };
g.leggi = () => ({ t: +(T.segv('t') || 60), v: +(T.segv('v') || 1) });
g.inizia = (cfg, nomi) => ({ cfg, nomi, punti: nomi.map(() => 0), fatte: nomi.map(() => 0), tocca: T.rnd(nomi.length), fase: 'pronto', segreto: { c: '', v: [] } });
g.aggiungi = (st, nome) => { st.nomi.push(nome); st.punti.push(0); st.fatte.push(Math.min(...st.fatte)); };
g.privato = (st, j) => j !== null && j === st.tocca ? '' : st.segreto.c;
// le domande uscite si dicono a tutti solo a turno finito: chi risponde non deve riceverle prima
const domanda = st => { st.segreto.c = T.deck('sinono', T.data.sinono).next(); st.segreto.v.push(['sinono', st.segreto.c]); };
const prossimo = st => {
  st.fatte[st.tocca]++;
  const min = Math.min(...st.fatte.filter((_, k) => !(st.via || []).includes(k)));
  if (min >= st.cfg.v) { st.fase = 'fine'; st.finita = true; st.tocca = undefined; st.suono = 'vince'; return true; }
  st.tocca = T.dopo(st, st.tocca, k => st.fatte[k] === min); st.fase = 'pronto';
  return true;
};
g.mossa = (st, j, x, capo) => {
  if (st.finita) return;
  const sotto = j !== null && j === st.tocca;
  if (st.fase === 'pronto') {
    if (x === 'salta') return prossimo(st);
    if (x !== 'via') return;
    st.fase = 'gioca'; st.dura = st.cfg.t * 1000; st.fine = Date.now() + st.dura; domanda(st);
    return true;
  }
  if (st.fase === 'gioca') {
    if (x === 'altra') { if (sotto) return; domanda(st); st.suono = 'tic'; return true; }
    if (x !== 'tempo' && (x !== 'detto' || sotto)) return;
    st.secondi = x === 'tempo' ? st.cfg.t : Math.max(0, Math.min(st.cfg.t, Math.floor((st.dura - (st.fine - Date.now())) / 1000)));
    st.salvo = x === 'tempo'; st.punti[st.tocca] += st.secondi; st.viste = st.segreto.v; st.segreto.v = []; st.fine = null; st.fase = 'esito'; st.suono = st.salvo ? 'vince' : 'no';
    return true;
  }
  return (x === 'avanti' || x === 'salta') && prossimo(st);
};
g.scena = (st, j, capo) => {
  if (st.finita) { const top = Math.max(...st.punti); return [`<div class="who"><p class="lead">Vince</p><p class="n">${st.nomi.filter((_, k) => st.punti[k] === top).map(T.esc).join(' e ')}</p><p>con ${top} secondi</p></div>${T.punteggi(st, st.punti, st.punti.indexOf(top))}`, T.fineTasti(capo)]; }
  const nome = T.esc(st.nomi[st.tocca]), sotto = j !== null && j === st.tocca;
  if (st.fase === 'pronto') return [`${T.punteggi(st, st.punti, st.tocca)}<div class="who"><p class="lead">Sotto torchio</p><p class="n">${sotto ? 'Ci sei tu!' : nome}</p><p>${sotto ? 'Rispondi a tutto, ma mai <b>sì</b> e mai <b>no</b>.' : j === null ? `Il telefono lo tiene un altro: ${nome} non deve vedere le domande.` : 'Fategli domande senza dargli tregua.'}</p></div>`, '<button class="btn big" id="via" data-x="via">Via!</button>'];
  if (st.fase === 'gioca') return [`<div class="timer" id="tm" data-fine></div>${sotto ? '<div class="who"><p class="lead">Rispondi subito, senza dire</p><p class="n">sì e no</p><p>Vale «certo», «forse», «può darsi»…</p></div>' : `<p class="fase giorno">Chiedete a ${nome}</p><div class="spot" data-vivo><div class="reveal" style="--c:var(--mint)"><p class="w lunga">${T.esc(st.mio)}</p></div></div>`}`,
    sotto ? '' : '<button class="btn alt big" id="altra" data-x="altra">Altra domanda</button><button class="btn big vieta" id="detto" data-x="detto">L\'ha detto!</button>'];
  return [`<div class="who"><p class="lead">${st.salvo ? `Ce l'ha fatta ${nome}!` : `È scappato ${T.ad(st.nomi[st.tocca])} ${nome}!`}</p><p class="n">+${st.secondi}</p><p>${st.salvo ? 'Ha resistito fino alla fine' : st.secondi === 1 ? 'Un secondo di resistenza' : `${st.secondi} secondi di resistenza`}</p></div>${T.punteggi(st, st.punti, st.tocca)}`, '<button class="btn big" id="nx" data-x="avanti">Avanti</button>'];
};
T.scena.gioco(g);
}
