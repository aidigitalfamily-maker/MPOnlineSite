// Minimal service worker so the site can be installed as an app.
// It does not cache anything, so users always get the latest version and live data.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
