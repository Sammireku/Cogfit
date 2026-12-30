// Service Worker for Cogfit Brain Training
// Handles Offline App Shell Caching & Background Sync for Cognitive Trial Logs & BPI Updates

const CACHE_NAME = 'cogfit-cache-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/icon.svg',
  '/manifest.webmanifest'
];

// Install: Cache core static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.debug('[SW] Pre-caching non-fatal asset issue:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up old caches & take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Broadcast message helper to all window clients
async function notifyClientsToSync(triggerSource = 'sw-background-sync') {
  try {
    const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    for (const client of clients) {
      client.postMessage({
        type: 'EXECUTE_BACKGROUND_FIREBASE_SYNC',
        source: triggerSource,
        timestamp: Date.now(),
      });
    }
  } catch (err) {
    console.error('[SW] Failed to notify clients of background sync:', err);
  }
}

// Background Sync API: triggered by browser when network connectivity is restored
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-trial-results' || event.tag === 'bpi-sync') {
    console.log('[SW] Background sync triggered for tag:', event.tag);
    event.waitUntil(notifyClientsToSync(event.tag));
  }
});

// Periodic Background Sync (if supported in Chromium/Android PWAs)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'periodic-trial-sync') {
    event.waitUntil(notifyClientsToSync('periodic-sync'));
  }
});

// Listen for messages from foreground app
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'QUEUE_TRIAL' || event.data.type === 'QUEUE_TRIAL_SYNC') {
    // Attempt to register a background sync event with the browser
    if ('sync' in self.registration) {
      self.registration.sync.register('sync-trial-results').catch((err) => {
        console.debug('[SW] Background sync registration notice:', err);
      });
    }
  } else if (event.data.type === 'REQUEST_SW_STATUS') {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage({
        status: 'active',
        version: '2.0.0',
        backgroundSyncSupported: 'sync' in self.registration,
      });
    }
  } else if (event.data.type === 'FORCE_FIREBASE_SYNC_BROADCAST') {
    notifyClientsToSync('manual-broadcast');
  }
});

// Network-First with Offline Cache Fallback for navigation and local assets
self.addEventListener('fetch', (event) => {
  // Do not intercept non-GET requests or Firebase Firestore/Google Auth URLs
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('firebaseapp.com') ||
    url.hostname.includes('googleapis.com')
  ) {
    return;
  }

  // Handle standard app shell and static resources
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Clone and cache valid responses
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Network failed (offline), check cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // If request was for a page navigation, return root index.html
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return new Response('Offline: Resource unavailable without internet connection.', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain' }),
          });
        });
      })
  );
});
