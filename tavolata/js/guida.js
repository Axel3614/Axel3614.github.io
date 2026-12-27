// «Come funziona»: la guida di tutta l'app (l'utente, 2026-12-27: «un tutorial in generale per tutta l'app, su come funziona, entrare»).
// Un passo per schermata: un disegno grande, un titolo e una frase. Si apre da sola la prima volta in assoluto, poi col «?» della home.
// I passi stanno in fila e si scorrono anche col dito. Le scenette: js/disegni/guida.js
{
const PASSI = () => [
  ['scegli', 'Scegli un gioco', 'Cercalo per nome, o tocca <b>Scegli tu!</b> e ne esce uno a caso.'],
  ['uno', 'Basta un telefono', 'Ve lo passate: lo schermo dice <b>a chi tocca</b>. I nomi si scrivono in <b>Giocatori</b>.'],
  ['ognuno', 'O ognuno col suo', 'Prima di cominciare accendi <b>Ognuno col suo telefono</b>: esce un QR.'],
  ['entra', 'Gli altri entrano così', 'Inquadrano il <b>QR</b> con la fotocamera, o toccano <b>Entra con un codice</b>.'],
  ['pacchetti', 'Le espansioni le scegli tu', 'Tutte, qualcuna o <b>nessuna</b>. Si toccano una per una prima di cominciare.'],
  ['tasti', 'I due tasti in alto', '<b>?</b> per le regole, e per farti aiutare. <b>←</b> per uscire: la partita <b>ti aspetta</b>.'],
  ...{ android: [['casa', 'Mettila sul telefono', 'Nel menu <b>⋮</b> del browser tocca <b>Aggiungi a schermata Home</b>.']], iphone: [['casa', 'Mettila sul telefono', 'In Safari tocca <b>Condividi</b>, poi <b>Aggiungi alla schermata Home</b>.']] }[T.installabile()] || []
];
const scena = n => T.matite && T.disegni && T.disegni.guida ? `<img src="${URL.createObjectURL(new Blob([T.matite.foglio(T.disegni.guida[n]())], { type: 'image/svg+xml' }))}" alt="">` : '';
const pagina = () => {
  const P = PASSI(), fine = P.length - 1; let i = 0; T.cur = null;
  T.casa(T.screen('Come funziona', `<div class="gu" tabindex="0" aria-label="I passi, uno per volta">${P.map(([n, t, x]) => `<section>${scena(n)}<h3>${t}</h3><p>${x}</p></section>`).join('')}</div><div class="gu-p" aria-hidden="true">${P.map(() => '<i></i>').join('')}</div>`,
    '<button class="btn big" id="av">Avanti</button><button class="btn alt" id="salta" data-act="back">Salta</button>', false), el => {
    const gu = el.querySelector('.gu'), av = el.querySelector('#av'), punti = el.querySelectorAll('.gu-p i'), fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const segna = () => { punti.forEach((p, k) => p.classList.toggle('ora', k === i)); av.textContent = i < fine ? 'Avanti' : 'Si gioca!'; el.querySelector('#salta').style.visibility = i < fine ? '' : 'hidden'; };
    gu.onscroll = () => { const k = Math.round(gu.scrollLeft / gu.clientWidth); if (k !== i) { i = k; segna(); } };
    av.onclick = () => { if (i === fine) return T.indietro(); T.tone(520, .05); gu.scrollTo({ left: (i + 1) * gu.clientWidth, behavior: fermo ? 'auto' : 'smooth' }); };
    segna();
  });
};
T.guida = {
  apri: () => { T.set('guida', 1); T.dentro(); pagina(); },
  // la prima volta in assoluto, dopo la home. I disegni arrivano per ultimi (defer): si aspettano
  seServe: () => { if (!T.guida.prima || T.get('guida') || location.hash) return; const via = () => { if (document.querySelector('main.home')) T.guida.apri(); }; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', via) : via(); }
};
}
