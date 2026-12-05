// El sitio en Next.js registraba un service worker de next-pwa (Workbox) que
// guarda en caché los bundles viejos. Este reemplazo se instala en su lugar,
// borra esas cachés, se da de baja y recarga las pestañas abiertas una vez.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      for (const client of clients) client.navigate(client.url);
    })(),
  );
});
