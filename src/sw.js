// Service worker de FONTE (généré au build par vite-plugin-pwa).
// - met en cache tous les fichiers de l'app (fonctionne hors connexion)
// - se met à jour tout seul à chaque nouvelle version, plus besoin de changer un numéro à la main
// - ne touche jamais aux appels Supabase (toujours en direct)
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { clientsClaim } from 'workbox-core';

self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// toute navigation (ouverture de l'app) -> index.html, même hors connexion
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

// supprime les anciens caches faits à la main (fonte-v1 … fonte-v174)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => /^fonte-v\d+$/.test(k)).map((k) => caches.delete(k)))),
  );
});
