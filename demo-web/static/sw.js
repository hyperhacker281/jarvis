/* Public demo: do not cache assistant content or persist any records. */
self.addEventListener('fetch', event => {
  event.respondWith(fetch(event.request));
});
