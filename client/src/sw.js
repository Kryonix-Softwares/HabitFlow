
import { precacheAndRoute } from 'workbox-precaching';

// Cache the built application files
precacheAndRoute(self.__WB_MANIFEST);

// Receive push notifications from the server
self.addEventListener('push', (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: 'HabitFlow Reminder',
      body: event.data?.text() || 'You have a reminder.'
    };
  }

  const title = data.title || 'HabitFlow Reminder';

  const options = {
    body: data.body || 'Time to check your habits and tasks.',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/'
    },
    tag: data.tag || 'habitflow-reminder',
    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Open the relevant page when notification is tapped
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || '/',
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
