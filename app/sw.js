// GiSquare Veicoli — copia dell'app nel browser per l'uso senza Internet.
// I file del programma restano sul dispositivo; nessun dato viene inviato all'autore.
const CACHE = 'gisquare-veicoli-0.10.0-mx50f1hy';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((chiavi) => Promise.all(chiavi.filter((k) => k.startsWith('gisquare-veicoli-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Pagina: prima la rete (per avere gli aggiornamenti), poi la copia locale. Altri file: prima la copia locale.
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((risposta) => {
          const copia = risposta.clone();
          caches.open(CACHE).then((c) => c.put('index.html', copia));
          return risposta;
        })
        .catch(() => caches.match('index.html')),
    );
    return;
  }
  e.respondWith(caches.match(r).then((x) => x || fetch(r)));
});
