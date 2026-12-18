// Same minimal service worker as the original (../sw.js), scoped to /ui-rebuild/ so the
// rebuilt UI can be installed as an app. It does not cache anything: users always get the
// latest version and live data.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
