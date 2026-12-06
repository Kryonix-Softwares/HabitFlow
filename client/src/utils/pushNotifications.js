
import api from '../api';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

const withTimeout = (promise, message, ms = 15000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), ms);
    })
  ]);
};

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);

  return Uint8Array.from(
    [...rawData].map(char => char.charCodeAt(0))
  );
}

// Register and activate service worker

export async function registerPushServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    throw new Error('Service workers are not supported.');
  }

  if (!window.isSecureContext) {
    throw new Error('HTTPS is required for push notifications.');
  }

  // Registration is managed by vite-plugin-pwa.
  // Do not manually register /sw.js here.
  return await withTimeout(
    navigator.serviceWorker.ready,
    'Service worker is not ready. Please refresh HabitFlow.',
    15000
  );
}


// Enable push notifications
export async function enablePushNotifications() {
  if (!VAPID_PUBLIC_KEY) {
    throw new Error('VITE_VAPID_PUBLIC_KEY is missing.');
  }

  if (!('PushManager' in window)) {
    throw new Error('Push notifications are not supported.');
  }

  if (!('Notification' in window)) {
    throw new Error('Notifications are not supported.');
  }

  const permission = await Notification.requestPermission();

  if (permission !== 'granted') {
    throw new Error('Please allow notifications in browser settings.');
  }

  const registration = await registerPushServiceWorker();

  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await withTimeout(
      registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          VAPID_PUBLIC_KEY.trim()
        )
      }),
      'Push subscription timed out.',
      15000
    );
  }

  await withTimeout(
    api.post('/push/subscribe', {
      subscription: subscription.toJSON(),
      device: 'android'
    }, {
      timeout: 15000
    }),
    'Backend subscription request timed out. Please try again.',
    17000
  );

  return subscription;
}

// Disable push notifications
export async function disablePushNotifications() {
  const registration = await registerPushServiceWorker();

  const subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    return true;
  }

  await api.post('/push/unsubscribe', {
    endpoint: subscription.endpoint
  }, {
    timeout: 15000
  });

  await subscription.unsubscribe();

  return true;
}

// Send test notification
export async function sendTestPushNotification() {
  return api.post('/push/test', {}, {
    timeout: 15000
  });
}
