self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  self.clients.claim();
});

self.addEventListener('sync', async (event) => {
  if (event.tag === 'remora-sync') {
    event.waitUntil((async () => {
      const all = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
      for (const c of all) c.postMessage({ type: 'sync:run' });
      if (Notification && Notification.permission === 'granted') {
        self.registration.showNotification('Remora', { body: 'Background sync complete' });
      }
    })());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/'));
});


