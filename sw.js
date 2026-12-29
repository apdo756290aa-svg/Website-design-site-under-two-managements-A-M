self.addEventListener('install', function (event) {
  self.skipWaiting();
});
self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  var title = data.title || 'MA Code';
  var options = {
    body: data.body || '',
    icon: data.icon || '/Website-design-site-under-two-managements-A-M/icons/logo-192.png',
    badge: '/Website-design-site-under-two-managements-A-M/icons/logo-96.png',
    data: { url: data.url || '/Website-design-site-under-two-managements-A-M/' },
    tag: data.tag || ('ma-' + Date.now())
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || '/Website-design-site-under-two-managements-A-M/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) { try { list[i].navigate(url); } catch (e) {} return list[i].focus(); }
      }
      return self.clients.openWindow(url);
    })
  );
});
