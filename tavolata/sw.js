// Tavolata funziona anche senza rete: al primo avvio salva tutti i file,
// poi li prende dalla copia e intanto controlla se ce n'è una nuova.
// Cambia VERSIONE a ogni pubblicazione (lo fa scripts/versione.mjs).
const VERSIONE = 'tavolata-0.2.0';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/core.js', 'js/main.js',
  'js/data/parole.js', 'js/data/parole2.js', 'js/data/carte1.js', 'js/data/carte2.js', 'js/data/carte3.js', 'js/data/carte4.js',
  'js/games/impostore.js', 'js/games/carte.js', 'js/games/ruota.js', 'js/games/bomba.js', 'js/games/psicologo.js',
  'js/games/chisono.js', 'js/games/proibita.js', 'js/games/spia.js', 'js/games/festa.js',
  'icone/icona.svg', 'icone/icona-192.png', 'icone/icona-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(salvato => {
    const rete = fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(VERSIONE).then(c => c.put(e.request, r.clone()));
      return r;
    }).catch(() => salvato);
    return salvato || rete;
  }));
});
