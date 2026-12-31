// Tavolata funziona anche senza rete: al primo avvio salva tutti i file,
// poi li prende dalla copia. Una versione nuova si scarica tutta e poi prende il posto della vecchia.
// Cambia VERSIONE a ogni pubblicazione (lo fa scripts/versione.mjs).
const VERSIONE = 'tavolata-0.90.3';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/pc.css', 'js/pc.js',
  'js/core.js', 'js/conta.js', 'js/diario.js', 'js/qr.js', 'js/rete.js', 'js/scena.js', 'js/main.js', 'js/giro.js', 'js/guida.js', 'js/disegni/guida.js', 'js/vostre.js',
  'js/mazzi.js', 'js/tavolo.js', 'js/data/veri.js', 'js/data/sistemati.js', 'js/data/parole.js', 'js/data/parole2.js', 'js/data/catena.js', 'js/data/edizioni.js', 'js/data/quiz.js', 'js/data/scrivi.js', 'js/data/numeri.js', 'js/data/sinono.js', 'js/data/insieme.js', 'js/data/gruppo.js', 'js/data/scatola.js', 'js/data/nonna.js', 'js/data/punta.js', 'js/data/nomicose.js', 'js/data/ultima.js', 'js/data/polpette.js', 'js/data/poldadi.js', 'js/data/cuscini.js', 'js/data/isola.js', 'js/data/museo.js', 'js/data/sommersa.js', 'js/data/mummia.js', 'js/data/palazzo.js', 'js/data/noi.js', 'js/data/setta.js', 'js/data/antimostri.js', 'js/data/duello.js', 'js/data/pirati.js', 'js/data/paese.js', 'js/data/paese-modi.js', 'js/data/canzoni.js', 'js/data/smorfia.js', 'js/data/ruoli.js', 'js/data/carte1.js', 'js/data/carte2.js',
  'js/games/impostore.js', 'js/games/carte.js', 'js/games/ruota.js', 'js/games/bomba.js', 'js/games/psicologo.js',
  'js/games/chisono.js', 'js/games/proibita.js', 'js/games/spia.js', 'js/games/festa.js', 'js/games/lupi.js', 'js/games/disegno.js', 'js/games/indovina.js', 'js/games/quiz.js', 'js/games/scrivi.js', 'js/games/nomicose.js', 'js/games/numeri.js', 'js/games/fiera.js', 'js/games/impiccato.js', 'js/games/dubito.js', 'js/games/battaglia.js', 'js/games/canzoni.js', 'js/games/lettere.js', 'js/games/altobasso.js', 'js/games/sfide.js', 'js/games/tombola.js', 'js/games/oca.js', 'js/games/otto.js', 'js/games/briscola.js', 'js/games/scopa.js', 'js/games/prese.js', 'js/games/coppie.js', 'js/games/domino.js', 'js/games/pedine.js', 'js/games/backgammon.js', 'js/games/ramini.js', 'js/games/poker.js', 'js/games/torre.js', 'js/data/frasacce.js', 'js/games/frasacce.js', 'js/games/cucu.js', 'js/games/dadi.js', 'js/games/cappello.js', 'js/games/quadratini.js', 'js/games/sinono.js', 'js/games/insieme.js', 'js/games/gruppo.js', 'js/games/nonna.js', 'js/games/punta.js', 'js/games/ultima.js', 'js/games/quasizero.js', 'js/games/ultimedue.js', 'js/games/torneo.js', 'js/games/polpette.js', 'js/games/poldadi.js', 'js/games/cuscini.js', 'js/games/isola.js', 'js/games/museo.js', 'js/games/sommersa.js', 'js/data/filo.js', 'js/games/filo.js', 'js/data/guasta.js', 'js/games/guasta-compiti.js', 'js/games/guasta.js', 'js/disegni/guasta.js', 'js/games/mummia.js', 'js/games/piramide.js', 'js/games/tombe.js', 'js/games/fuga.js', 'js/games/palazzo.js', 'js/games/duello.js', 'js/games/pirati.js', 'js/games/paese.js', 'js/games/paese-modi.js', 'js/games/paese-imbrogli.js', 'js/games/affari.js', 'js/games/asta.js', 'js/games/maresciallo.js', 'js/data/eroi.js', 'js/games/eroi.js', 'js/data/asini.js', 'js/data/asini-esp.js', 'js/games/asini.js', 'js/games/asini-esp.js', 'js/matite.js', 'js/matite-cose.js', 'js/matite-gente.js', 'js/disegni/asini.js', 'js/disegni/isola.js', 'js/disegni/museo.js', 'js/disegni/sommersa.js', 'js/disegni/filo.js', 'js/disegni/mummia.js', 'js/disegni/tombe.js', 'js/disegni/piramide-fuga.js', 'js/disegni/palazzo.js', 'js/disegni/noi.js', 'js/disegni/setta.js', 'js/disegni/antimostri.js', 'js/disegni/eroi.js', 'js/disegni/nonna.js', 'js/disegni/spazio.js', 'js/disegni/paese.js', 'js/disegni/ultima.js', 'js/disegni/varie.js', 'js/games/occhiolino.js', 'js/games/strumenti.js', 'js/games/banca.js',
  'icone/icona.svg', 'icone/icona-192.png', 'icone/icona-512.png',
  'fonti/fredoka.woff2', 'fonti/nunito.woff2'
];
// i disegni dei ruoli dei Lupi hanno una copia loro: non si riscaricano a ogni versione. Ridisegnati? Si cambia il numero
const FIGURE = 'tavolata-figure-1';
const RUOLI = ('abitante apprendista assassino aura cacciatore capobranco cucciolo cupido dispettoso gatto gemello giullare guardia guardiacaccia incubo inquisitore investigatore ladro licantropo lupo lupoveggente medico medium nonna ombra pacifista piromane pistolero presidente principe sacerdote saggio scienziato setta signora sindaco solitario strega stregone taglie tiratore tonto tosto ubriaco veggente vigilante').split(' ').map(x => `ruoli/${x}.webp`);
// con poca rete o una VPN qualche file si perde o resta appeso: si riprova quello, e quelli già presi restano anche per il tentativo
// dopo (prima bastava un file perso e si ricominciava da capo). Otto alla volta, se no i 20 secondi scadono a quelli in coda
const prendi = async (c, f) => {
  if (await c.match(f)) return;
  for (let i = 0; ; i++) {
    try {
      // presi dalla rete, non dalla memoria del browser (cache: 'reload') né da quella del sito (?v=): se no una versione nuova
      // potrebbe salvarsi con dentro qualche file vecchio, e resterebbe così fino alla prossima
      const r = await fetch(`${f}?v=${VERSIONE}`, { cache: 'reload', signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
      if (!r.ok) throw Error(f);
      return await c.put(f, r);
    } catch (e) { if (i > 3) throw e; await new Promise(s => setTimeout(s, 500 * 2 ** i)); }
  }
};
// a che punto è: lo mostra index.html se l'app non è riuscita a partire
const dillo = fatti => self.clients.matchAll({ includeUncontrolled: true }).then(l => l.forEach(x => x.postMessage({ fatti, tutti: FILE.length })));
const tutti = async () => {
  const c = await caches.open(VERSIONE), coda = [...FILE]; let fatti = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { for (let f; f = coda.shift();) { await prendi(c, f); dillo(++fatti); } }));
  self.skipWaiting();
};
self.addEventListener('install', e => {
  const app = tutti(); e.waitUntil(app);
  // i disegni dei ruoli dopo il resto. Se uno non arriva si va avanti lo stesso: lo si riprende quando serve
  app.then(() => caches.open(FIGURE)).then(c => Promise.all(RUOLI.map(f => c.match(f).then(x => x || c.add(f)).catch(() => {})))).catch(() => {});
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('tavolata-') && n !== VERSIONE && n !== FIGURE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // le stanze di Firebase (in diretta) non passano di qui
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(salvato => {
    // quello che c'è già non si tocca: la versione nuova arriva tutta insieme (install). Rinfrescando un file alla volta, chi apriva
    // mentre se ne pubblicava una si ritrovava metà app vecchia e metà nuova (visto nella diagnosi, 25/12, «T.vero is not a function»)
    if (salvato) return salvato;
    const figura = e.request.url.includes('/ruoli/');
    return fetch(e.request).then(r => {
      const u = new URL(e.request.url);
      // l'APK (4 MB) si scarica e basta: non va nella copia offline
      if (r.ok && u.origin === location.origin && !u.pathname.endsWith('.apk')) { const copia = r.clone(); caches.open(figura ? FIGURE : VERSIONE).then(c => c.put(e.request, copia)); }
      return r;
    });
  }));
});
