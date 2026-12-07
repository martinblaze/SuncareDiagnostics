/* Service Worker — Suncare Medical Diagnostics push notifications */

// Derive base path from SW scope (works on GitHub Pages subdirectory)
const BASE = self.registration.scope;

self.addEventListener('push', (event) => {
  let data = { title: 'Suncare Medical Diagnostics', body: 'You have a new notification.' };
  try {
    if (event.data) data = event.data.json();
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'Suncare Medical Diagnostics', {
      body: data.body || '',
      icon: BASE + 'assets/favicon-32.png',
      badge: BASE + 'assets/favicon-32.png',
      tag: data.tag || 'smd-notification',
      data: { url: data.url || BASE },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || BASE;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ('focus' in client) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
