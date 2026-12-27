{
// Tavolata dal PC (0.49.0; l'utente, 2026-12-24: «su PC c'è molto più spazio, puoi metterci le cose più grandi, più comprensibili»).
// Lo stesso sito e le stesse stanze del telefono: qui solo quello che cambia con uno schermo largo. Lo stile è in css/pc.css.
const largo = matchMedia('(min-width:1000px)'), app = document.getElementById('app'), sheet = document.getElementById('sheet');
T.pc = () => largo.matches;

// ---- due colonne: chi ha un tabellone sempre (lui grande a sinistra), gli altri quando non ci stanno in altezza; poi ci restano, se no a ogni
// mossa ballerebbe tutto
const TAB = '.tris,.quattro,.ribalta,.mulino,.mare:not(.piccolo),.dama,.qd,.oca,.pu-tab,.pa-tab,.pd-tav,.bg-tav,.to-svg,.af-tav,.mr-tab,.mu-w,.mm-tav,.pz-tab';
const semplice = s => !s || s.querySelector('.set,.entrano,#nomi');
const adatta = () => {
  const s = app.querySelector(':scope>.stage'), a = app.querySelector(':scope>.actions'); app.classList.remove('duecol', 'tabella');
  if (!T.pc() || !T.cur || app.hidden || semplice(s)) return;
  const t = s.querySelector(TAB), b = t && !s.querySelector('.crolla') && [...s.children].find(c => c.contains(t));   // la torre caduta: conta chi ha perso
  if (b) { b.classList.add('pc-tab'); return app.classList.add('duecol', 'tabella'); }
  if (s.querySelector('.tv-turno') && document.documentElement.scrollHeight > innerHeight + 4) T.cur.largo = true;
  app.classList.toggle('duecol', !!T.cur.largo && !!a);
};
const { view, home } = T;
// il tasto grande non resta mai sotto lo schermo (con le due colonne non è appiccicato in fondo): si scorre quel tanto che basta
const inVista = () => { const a = T.pc() && app.classList.contains('duecol') && app.querySelector(':scope>.actions'), b = a && a.getBoundingClientRect(); if (b && a.querySelector('.btn') && b.bottom > innerHeight) scrollBy(0, Math.max(0, Math.min(b.bottom - innerHeight + 12, b.top - 12))); };
app.addEventListener('click', () => requestAnimationFrame(inVista));
T.view = (html, mount) => { app.classList.remove('duecol', 'tabella'); view(html, mount); adatta(); inVista(); };
addEventListener('resize', adatta);

// ---- la home: c'è sempre un gruppo aperto, e il QR per aprirla sul telefono
let chiede = null;   // Chrome e Edge: «installa come app»
addEventListener('beforeinstallprompt', e => { e.preventDefault(); chiede = e; if (T.pc() && app.hidden) casaPc(); });
const casaPc = () => {
  const casa = document.getElementById('casa'), h = casa.querySelector('.hero .wrap'); if (!h) return;
  if (!casa.querySelector('.grp[open]:not([hidden])')) { const d = casa.querySelector('.grp:not([hidden])'); if (d) { d.open = true; T.set('aperto', d.dataset.grp); } }
  h.querySelector('p').textContent = `${T.games.filter(g => !g.tool).length} giochi per stare insieme: tutti allo stesso tavolo, o ognuno da casa sua, dal PC o dal telefono.`;
  if (!h.querySelector('.pc-tel')) h.insertAdjacentHTML('beforeend', `<div class="pc-tel"><p><b>Sul telefono?</b>Inquadra qui</p><div class="qr">${T.qr(T.sito)}</div></div>`);
  if (chiede && !h.querySelector('#installa')) {
    h.querySelector('.chips').insertAdjacentHTML('beforeend', '<button class="chip" id="installa">Installa sul PC</button>');
    h.querySelector('#installa').onclick = async () => { const c = chiede; chiede = null; c.prompt(); await c.userChoice; h.querySelector('#installa').remove(); };
  }
};
T.home = () => { home(); if (T.pc()) casaPc(); };
// il gruppo aperto non si chiude: se no a destra resta vuoto
document.addEventListener('click', e => { const s = T.pc() && e.target.closest('.home:not(.filtrata) .grp[open]>summary'); if (s) { e.preventDefault(); e.stopPropagation(); } }, true);

// ---- la tastiera: Invio il tasto grande, le lettere dove c'è la tastiera sullo schermo (Esc chiude i fogli: core.js)
// (dopo un clic col mouse Invio non ripreme il tasto cliccato: vale il tasto grande. Chi gira con Tab invece preme quello dov'è)
let mouse = false; document.addEventListener('pointerdown', () => { mouse = true; }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') mouse = false;
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  const vivo = b => b && b.offsetParent && !b.disabled, foglio = !sheet.hidden;
  if (/^[a-z]$/i.test(e.key) && !foglio) {
    const b = [...document.querySelectorAll('.tastiera button')].find(x => x.textContent.trim().toUpperCase() === e.key.toUpperCase());
    if (vivo(b)) { e.preventDefault(); b.click(); }
  } else if (e.key === 'Enter' && (mouse || !/^(BUTTON|SUMMARY|A)$/.test(e.target.tagName))) {
    const b = [...(foglio ? sheet : document).querySelectorAll(foglio ? '.btn:not(.alt)' : '.actions .btn:not(.alt)')].find(vivo);
    if (b) { e.preventDefault(); b.click(); }
  }
});
}
