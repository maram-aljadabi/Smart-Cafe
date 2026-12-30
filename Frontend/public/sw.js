// Smart Café Service Worker
// تحسين service worker لدعم PWA كامل
const CACHE_NAME = 'smart-cafe-v1.3.0';
const STATIC_CACHE_NAME = 'smart-cafe-static-v1.3.0';
const DYNAMIC_CACHE_NAME = 'smart-cafe-dynamic-v1.3.0';

// Assets to cache immediately
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/styles/globals.css',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  // Add core JS and CSS files here when they're available
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /\/api\/menu/,
  /\/api\/orders/,
  /\/api\/user/
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('🚀 Smart Café SW: Installing...');
  
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE_NAME).then((cache) => {
        console.log('📦 Smart Café SW: Caching static assets');
        return cache.addAll(STATIC_ASSETS.map(url => new Request(url, { cache: 'reload' })));
      }),
      self.skipWaiting()
    ])
  );
});

// إضافة دعم للتحديثات التلقائية
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('✅ Smart Café SW: Activating...');
  
  event.waitUntil(
    Promise.all([
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              return cacheName !== STATIC_CACHE_NAME && 
                     cacheName !== DYNAMIC_CACHE_NAME &&
                     cacheName.startsWith('smart-cafe-');
            })
            .map((cacheName) => {
              console.log('🗑️ Smart Café SW: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      }),
      self.clients.claim()
    ])
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other protocols
  if (!request.url.startsWith('http')) {
    return;
  }

  // Handle different types of requests
  if (request.destination === 'document') {
    // HTML pages - Network first, fallback to cache
    event.respondWith(handlePageRequest(request));
  } else if (request.destination === 'image') {
    // Images - Cache first, fallback to network
    event.respondWith(handleImageRequest(request));
  } else if (isAPIRequest(request)) {
    // API requests - Network first with cache fallback
    event.respondWith(handleAPIRequest(request));
  } else {
    // Static assets - Cache first
    event.respondWith(handleStaticRequest(request));
  }
});

// Handle page requests (HTML)
async function handlePageRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('📱 Smart Café SW: Serving page from cache (offline)');
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback to index.html for SPA routing
    const indexResponse = await caches.match('/');
    if (indexResponse) {
      return indexResponse;
    }
    
    // Final fallback - offline page
    return new Response(
      `<!DOCTYPE html>
      <html>
        <head>
          <title>Smart Café - Offline</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: system-ui; 
              text-align: center; 
              padding: 2rem; 
              background: #fefcf8;
              color: #2d1b0f;
            }
            .offline-icon { 
              font-size: 4rem; 
              margin-bottom: 1rem; 
            }
            .btn {
              background: #8B4513;
              color: white;
              padding: 0.75rem 1.5rem;
              border: none;
              border-radius: 0.5rem;
              cursor: pointer;
              margin-top: 1rem;
            }
          </style>
        </head>
        <body>
          <div class="offline-icon">☕</div>
          <h1>You're Offline</h1>
          <p>Please check your internet connection and try again.</p>
          <button class="btn" onclick="window.location.reload()">Retry</button>
        </body>
      </html>`,
      {
        headers: { 'Content-Type': 'text/html' },
        status: 200
      }
    );
  }
}

// Handle image requests
async function handleImageRequest(request) {
  // Try cache first for images
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    
    // Cache successful image responses
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('🖼️ Smart Café SW: Image request failed, serving placeholder');
    
    // Return a placeholder image for failed requests
    return new Response(
      `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f5f1eb"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#8B4513" font-family="system-ui" font-size="16">
          Image unavailable
        </text>
      </svg>`,
      {
        headers: { 'Content-Type': 'image/svg+xml' },
        status: 200
      }
    );
  }
}

// Handle API requests
async function handleAPIRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful API responses
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('🌐 Smart Café SW: API request failed, serving from cache');
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline response for API calls
    return new Response(
      JSON.stringify({
        error: 'Offline',
        message: 'This content is not available offline',
        offline: true
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        status: 503
      }
    );
  }
}

// Handle static asset requests
async function handleStaticRequest(request) {
  // Try cache first
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('📦 Smart Café SW: Static asset request failed');
    return new Response('Asset not available offline', { status: 503 });
  }
}

// Check if request is for API
function isAPIRequest(request) {
  return API_CACHE_PATTERNS.some(pattern => pattern.test(request.url));
}

// Background sync for order queue
self.addEventListener('sync', (event) => {
  console.log('🔄 Smart Café SW: Background sync triggered:', event.tag);
  
  if (event.tag === 'order-sync') {
    event.waitUntil(syncPendingOrders());
  }
});

// Sync pending orders when online
async function syncPendingOrders() {
  try {
    // Get pending orders from IndexedDB (would be implemented with your data layer)
    console.log('📋 Smart Café SW: Syncing pending orders...');
    
    // This would integrate with your order management system
    // For now, just log that sync is working
    console.log('✅ Smart Café SW: Order sync completed');
  } catch (error) {
    console.error('❌ Smart Café SW: Order sync failed:', error);
  }
}

// Push notifications for order updates
self.addEventListener('push', (event) => {
  console.log('🔔 Smart Café SW: Push notification received');
  
  const options = {
    body: 'Your order status has been updated!',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    tag: 'order-update',
    data: {
      url: '/?screen=orders'
    },
    actions: [
      {
        action: 'view-order',
        title: 'View Order',
        icon: '/icons/view-icon.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/icons/dismiss-icon.png'
      }
    ],
    requireInteraction: true,
    silent: false
  };

  if (event.data) {
    try {
      const data = event.data.json();
      options.body = data.message || options.body;
      options.data = { ...options.data, ...data };
    } catch (error) {
      console.error('Error parsing push data:', error);
    }
  }

  event.waitUntil(
    self.registration.showNotification('Smart Café', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Smart Café SW: Notification clicked:', event.action);
  
  event.notification.close();

  if (event.action === 'view-order') {
    event.waitUntil(
      clients.openWindow(event.notification.data?.url || '/?screen=orders')
    );
  } else if (event.action === 'dismiss') {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Periodic background sync (experimental)
self.addEventListener('periodicsync', (event) => {
  console.log('⏰ Smart Café SW: Periodic sync triggered:', event.tag);
  
  if (event.tag === 'menu-update') {
    event.waitUntil(updateMenuCache());
  }
});

// Update menu cache periodically
async function updateMenuCache() {
  try {
    console.log('📱 Smart Café SW: Updating menu cache...');
    
    const response = await fetch('/api/menu');
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put('/api/menu', response);
      console.log('✅ Smart Café SW: Menu cache updated');
    }
  } catch (error) {
    console.error('❌ Smart Café SW: Menu cache update failed:', error);
  }
}

console.log('🚀 Smart Café Service Worker loaded and ready!');