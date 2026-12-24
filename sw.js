/* Watch Tracker companion service worker: shows under-market deal notifications.
   Same-origin static file, no backend, no caching/fetch interception. */
'use strict';

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', function (event) {
  var msg = event.data || {};
  if (msg.type === 'SHOW_DEAL_NOTIFICATION' && msg.title) {
    var opts = msg.options || {};
    event.waitUntil(self.registration.showNotification(String(msg.title), opts).then(function () {
      if (event.source && event.source.postMessage) event.source.postMessage({ type: 'DEAL_NOTIFICATION_SHOWN', tag: opts.tag || null });
    }).catch(function (e) {
      if (event.source && event.source.postMessage) event.source.postMessage({ type: 'DEAL_NOTIFICATION_FAILED', error: String(e && e.message || e) });
    }));
  }
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = event.notification.data && event.notification.data.url;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    if (url && /^https?:/i.test(url)) {
      return self.clients.openWindow ? self.clients.openWindow(url) : null;
    }
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) return list[i].focus();
    }
    return self.clients.openWindow ? self.clients.openWindow('./') : null;
  }));
});
