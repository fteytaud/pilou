// Hors ligne : on sert le réseau en priorité (pour avoir les mises à jour),
// et le cache quand il n'y a pas de connexion.
const CACHE = 'pilou-v33';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'css/style.css', 'audio/manifest.json',
  'js/app.js', 'js/data.js', 'js/recorder.js', 'fonts/PlaywriteFRTrad.ttf', 'js/runner.js', 'js/sound.js', 'js/speech.js', 'js/storage.js', 'js/ui.js',
  'js/activities/additions.js', 'js/activities/bataille.js', 'js/activities/chasse-formes.js', 'js/activities/chemin.js', 'js/activities/comptine.js', 'js/activities/construire.js', 'js/activities/compter.js', 'js/activities/couleurs.js', 'js/activities/dix-et.js', 'js/activities/donne.js', 'js/activities/formes.js', 'js/activities/fusee.js', 'js/activities/familles.js',
  'js/activities/grand-petit.js', 'js/activities/imagier.js', 'js/activities/index.js', 'js/activities/intrus.js', 'js/activities/jours-saisons.js', 'js/activities/lettres.js',
  'js/activities/lire.js', 'js/activities/loto.js', 'js/activities/manque.js', 'js/activities/memory.js', 'js/activities/memory-nombres.js', 'js/activities/mots-jumeaux.js', 'js/activities/nombres.js', 'js/activities/oie.js', 'js/activities/ombres.js',
  'js/activities/ouest.js', 'js/activities/parcours.js', 'js/activities/petits-nombres.js', 'js/activities/plus-moins.js', 'js/activities/problemes.js', 'js/activities/rang.js', 'js/activities/rimes.js', 'js/activities/son-initial.js', 'js/activities/son-lettres.js',
  'js/activities/sound-match.js', 'js/activities/suites.js', 'js/activities/sudoku.js', 'js/activities/syllabes.js', 'js/activities/tracer.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
