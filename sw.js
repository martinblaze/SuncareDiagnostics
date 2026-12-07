/* Service Worker — Suncare Medical Diagnostics push notifications */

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
      icon: '/assets/favicon-32.png',
      badge: '/assets/favicon-32.png',
      tag: data.tag || 'smd-notification',
      data: { url: data.url || '/app/dashboard.html' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/app/dashboard.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('/app/') && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
