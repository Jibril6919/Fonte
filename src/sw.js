// Service worker de FONTE (généré au build par vite-plugin-pwa).
// - met en cache tous les fichiers de l'app (fonctionne hors connexion)
// - se met à jour tout seul à chaque nouvelle version, plus besoin de changer un numéro à la main
// - ne touche jamais aux appels Supabase (toujours en direct)
import {
  precacheAndRoute,
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
} from 'workbox-precaching';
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
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => /^fonte-v\d+$/.test(k)).map((k) => caches.delete(k))),
      ),
  );
});

// --- Notifications (Web Push) ---
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data && event.data.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'FONTE', {
      body: data.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: data.tag,
      data: { url: data.url || './' },
    }),
  );
});

// toucher la notification ouvre FONTE (ou la ramène au premier plan)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || './', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if (c.url.startsWith(self.registration.scope)) return c.focus();
      return self.clients.openWindow(url);
    }),
  );
});
