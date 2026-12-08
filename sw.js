// Athena — service worker (PWA). Κρατά την εφαρμογή στη συσκευή ώστε να ανοίγει και χωρίς σύνδεση.
// Δεν αποθηκεύει ούτε στέλνει δεδομένα: τα δεδομένα μένουν στον browser και στο Athena.xlsx.
const VERSION = '1.17';
const CACHE = 'athena-' + VERSION + '-ui-c44f601';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/athena.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  // Η νέα έκδοση περιμένει μέχρι ο χρήστης να πατήσει «Ενημέρωση».
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('athena-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'skip') self.skipWaiting();
  if (e.data === 'version' && e.ports[0]) e.ports[0].postMessage(VERSION);
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(caches.match('./index.html').then(m => m || fetch(r))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r)));
});
