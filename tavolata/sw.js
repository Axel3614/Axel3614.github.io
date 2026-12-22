// Tavolata funziona anche senza rete: al primo avvio salva tutti i file,
// poi li prende dalla copia e intanto controlla se ce n'è una nuova.
// Cambia VERSIONE a ogni pubblicazione (lo fa scripts/versione.mjs).
const VERSIONE = 'tavolata-0.29.0';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/core.js', 'js/qr.js', 'js/rete.js', 'js/scena.js', 'js/compleanno.js', 'js/data/compleanno.js', 'js/main.js', 'js/vostre.js',
  'js/mazzi.js', 'js/data/parole.js', 'js/data/parole2.js', 'js/data/catena.js', 'js/data/edizioni.js', 'js/data/quiz.js', 'js/data/scrivi.js', 'js/data/numeri.js', 'js/data/sinono.js', 'js/data/canzoni.js', 'js/data/smorfia.js', 'js/data/ruoli.js', 'js/data/carte1.js', 'js/data/carte2.js',
  'js/games/impostore.js', 'js/games/carte.js', 'js/games/ruota.js', 'js/games/bomba.js', 'js/games/psicologo.js',
  'js/games/chisono.js', 'js/games/proibita.js', 'js/games/spia.js', 'js/games/festa.js', 'js/games/lupi.js', 'js/games/disegno.js', 'js/games/indovina.js', 'js/games/quiz.js', 'js/games/scrivi.js', 'js/games/nomicose.js', 'js/games/numeri.js', 'js/games/fiera.js', 'js/games/impiccato.js', 'js/games/dubito.js', 'js/games/battaglia.js', 'js/games/canzoni.js', 'js/games/lettere.js', 'js/games/altobasso.js', 'js/games/sfide.js', 'js/games/tombola.js', 'js/games/oca.js', 'js/games/otto.js', 'js/games/briscola.js', 'js/games/scopa.js', 'js/games/cucu.js', 'js/games/dadi.js', 'js/games/cappello.js', 'js/games/quadratini.js', 'js/games/sinono.js', 'js/games/occhiolino.js', 'js/games/strumenti.js', 'js/games/banca.js',
  'icone/icona.svg', 'icone/icona-192.png', 'icone/icona-512.png',
  'fonti/fredoka.woff2', 'fonti/nunito.woff2'
];
self.addEventListener('install', e => {
  // cache: 'reload' = presi dalla rete, non dalla memoria del browser (se no una
  // versione nuova potrebbe salvarsi con dentro qualche file vecchio)
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // le stanze di Firebase (in diretta) non passano di qui
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(salvato => {
    const rete = fetch(e.request).then(r => {
      const u = new URL(e.request.url);
      // l'APK (4 MB) si scarica e basta: non va nella copia offline
      if (r.ok && u.origin === location.origin && !u.pathname.endsWith('.apk')) caches.open(VERSIONE).then(c => c.put(e.request, r.clone()));
      return r;
    }).catch(() => salvato);
    return salvato || rete;
  }));
});
