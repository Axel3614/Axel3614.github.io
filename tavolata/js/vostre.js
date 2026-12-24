{
// Le vostre carte: carte scritte dal gruppo, salvate su questo telefono
// (tavolata:mie:<mazzo>). Si mescolano con le altre ed escono più spesso
// finché non sono uscite (T.mazzo in core.js); sulla carta c'è "scritta da voi".
// Le parole dell'Impostore diventano la categoria "Le vostre parole" (anche in
// Chi sono) quando sono almeno 5.
const pulito = s => s.trim().replace(/\s+/g, ' ');
const via = (s, re) => s.replace(re, '').trim();
const conFine = (s, fine, re) => s && !re.test(s) ? s + fine : s;
const MAZZI = [
  { k: 'propenso', nome: 'Propenso', spiega: 'Finite la frase <b>«Chi è più propenso a…»</b>', esempio: 'perdere le chiavi in vacanza',
    pulisci: s => via(via(via(pulito(s), /^chi [eè] pi[uù] propens[oa] a\s*/i), /^(…|\.\.\.)/), /[?.!]+$/) },
  { k: 'nonho', nome: 'Non ho mai', spiega: 'Finite la frase <b>«Non ho mai…»</b>', esempio: 'cantato al karaoke da sobrio',
    pulisci: s => via(via(via(pulito(s), /^non ho mai\s*/i), /^(…|\.\.\.)/), /[.!]+$/) },
  { k: 'verita', nome: 'Verità', spiega: 'Una <b>domanda</b> a cui si risponde sinceramente', esempio: 'Chi ti piaceva alle medie?',
    pulisci: s => conFine(pulito(s), '?', /[?]$/) },
  { k: 'obblighi', nome: 'Obblighi', spiega: 'Una cosa da <b>fare stando seduti</b>', esempio: 'Canta il ritornello della tua canzone preferita.',
    pulisci: s => conFine(pulito(s), '.', /[.!?]$/) },
  { k: 'questa', nome: 'Questa o quella', spiega: 'Due cose tra cui <b>scegliere</b>', esempio: ['Perdere il telefono', 'Perdere la voce'], due: true,
    pulisci: s => { s = pulito(s); return s.charAt(0).toUpperCase() + s.slice(1); } },
  { k: 'frasacce', nome: 'Frasi col buco', spiega: 'Una frase per <b>Frasacce</b>. Dove va il buco mettete <b>tre puntini</b>', esempio: 'Marco è arrivato in ritardo per…',
    pulisci: s => { s = pulito(s); if (!s) return ''; s = s.replace(/…|\.{3,}|_{2,}/, '___'); return s.includes('___') ? s : s.replace(/[.!?]+$/, '') + ' ___.'; } },
  { k: 'rispostacce', nome: 'Rispostacce', spiega: 'Una <b>risposta scema</b> per riempire il buco in Frasacce', esempio: 'la macchina di Marco',
    pulisci: s => via(pulito(s), /[.!]+$/) },
  { k: 'catena', nome: 'Catena', spiega: 'Frasi da disegnare per il <b>Telefono senza fili disegnato</b>', esempio: 'Un criceto in palestra',
    pulisci: s => { s = via(pulito(s), /[.!]+$/); return s.charAt(0).toUpperCase() + s.slice(1); } },
  { k: 'ultimo', nome: 'Ultima!', spiega: 'Per la carta <b>Regola vostra</b> di Ultima!: chi fa così pesca due carte', esempio: 'L\'ultimo che dice «mozzarella»',
    pulisci: s => { s = via(pulito(s), /[.!]+$/); return s.charAt(0).toUpperCase() + s.slice(1); } },
  { k: 'personaggi', nome: 'Personaggi', spiega: 'Personaggi per <b>Indovina chi sono</b>: con 3 nasce l\'edizione «I vostri personaggi»', esempio: 'Il prof di matematica',
    gia: () => T.data.edizioni.flatMap(e => e.chi), soglia: 3, nasce: "l'edizione",
    pulisci: s => { s = via(pulito(s), /[.!?]+$/); return s.charAt(0).toUpperCase() + s.slice(1); } },
  { k: 'impostore', nome: 'Impostore', spiega: 'Parole per <b>Impostore</b>, <b>Chi sono</b> e <b>Scarabocchi</b>: con 5 parole nasce la categoria «Le vostre parole»', esempio: 'La pizza della nonna',
    gia: () => Object.values(T.data.cat).flat(), soglia: 5, nasce: 'la categoria',
    pulisci: s => { s = pulito(s); return s.charAt(0).toUpperCase() + s.slice(1); } }
];
const chiave = c => (Array.isArray(c) ? c.join(' o ') : c).toLowerCase();

// quante carte vostre ci sono in tutto (per il tasto nelle impostazioni)
T.quanteVostre = () => MAZZI.reduce((n, m) => n + T.mie(m.k).length, 0);

T.vostre = (k, msg = '', focus = false) => {
  T.cur = null; T.dentro();
  const m = MAZZI.find(x => x.k === (k || T.get('vostre-ultimo'))) || MAZZI[0];
  T.set('vostre-ultimo', m.k);
  const lista = T.mie(m.k);
  const testo = c => m.due ? `${T.esc(c[0])} <i>o</i> ${T.esc(c[1])}` : T.esc(c);
  const campo = (id, max, esempio) => `<input type="text" id="${id}" maxlength="${max}" placeholder="${T.esc(esempio)}" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" aria-describedby="msg">`;
  T.casa(T.screen('Le vostre carte', `<div class="set">
    <div class="blk"><span>Per quale gioco?</span>${T.seg('mazzo', MAZZI.map(x => [x.k, x.nome]), m.k)}</div>
    <p class="spiega">${m.spiega}</p>
    <form class="field${m.due ? ' due' : ''}" id="f">${m.due ? campo('a', 40, m.esempio[0]) + '<i>o</i>' + campo('b', 40, m.esempio[1]) : campo('a', 140, m.esempio)}<button class="btn">Aggiungi</button></form>
    <p class="msg" id="msg" role="status">${msg}</p>
    ${lista.length
      ? `<ol class="mie">${lista.map((c, i) => `<li><span>${testo(c)}</span><button data-x="${i}" aria-label="Togli questa carta">×</button></li>`).join('')}</ol>`
      : '<p class="empty">Ancora nessuna. Scrivete quelle che fanno ridere solo voi.</p>'}
  </div>`, `<button class="btn" data-act="back">Fatto</button>`, false), el => {
    const a = el.querySelector('#a'), b = el.querySelector('#b');
    if (focus) a.focus();
    el.querySelector('[data-seg="mazzo"]').addEventListener('change', () => T.vostre(T.segv('mazzo')));
    el.querySelector('#f').onsubmit = e => {
      e.preventDefault();
      const scrivi = t => { el.querySelector('#msg').textContent = t; };
      const c = m.due ? [m.pulisci(a.value), m.pulisci(b.value)] : m.pulisci(a.value);
      if (m.due ? !c[0] || !c[1] : !c) { scrivi(m.due ? 'Scrivete tutte e due le cose.' : 'Scrivete qualcosa prima di aggiungere.'); (m.due && c[0] ? b : a).focus(); return; }
      // doppioni: né tra le vostre né tra quelle che ci sono già
      const gia = [...(m.gia ? m.gia() : T.data[m.k]), ...lista].some(x => chiave(x) === chiave(c));
      if (gia) { scrivi('Questa c\'è già: scrivetene un\'altra.'); a.select(); return; }
      lista.push(c); T.set('mie:' + m.k, lista);
      T.tone(660, .06);
      const n = lista.length;
      T.vostre(m.k, m.soglia && n < m.soglia ? `Aggiunta! Ancora ${m.soglia - n} e nasce ${m.nasce}.` : `Aggiunta! Ora ne avete ${n}.`, true);
    };
    el.querySelectorAll('[data-x]').forEach(x => x.onclick = () => T.togli(x.parentNode, () => {
      lista.splice(+x.dataset.x, 1); T.set('mie:' + m.k, lista);
      T.vostre(m.k, 'Tolta.');
    }));
  });
};
}
