const CACHE_NAME = 'litoral-v5';
const APP_ASSETS = [
    '/js/site.js',
    '/css/site.css',
    '/lib/jspdf.umd.min.js',
    '/lib/bootstrap/dist/css/bootstrap.min.css',
    '/lib/bootstrap/dist/js/bootstrap.bundle.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await Promise.all(APP_ASSETS.map(async asset => {
            try { await cache.add(asset); } catch (error) { console.warn('Asset indisponível para cache:', asset); }
        }));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith('litoral-') && key !== CACHE_NAME).map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        try {
            const response = await fetch(request);
            if (response.ok && (request.destination === 'script' || request.destination === 'style' || APP_ASSETS.includes(url.pathname))) {
                await cache.put(request, response.clone());
            }
            return response;
        } catch (error) {
            if (cached) return cached;
            throw error;
        }
    })());
});
