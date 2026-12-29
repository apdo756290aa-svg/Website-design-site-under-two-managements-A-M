/* Service worker: استقبال إشعارات الموبايل */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

/* وجود معالج fetch مطلوب عشان كروم يعتبر الموقع قابل للتثبيت.
   مش بنعدّل أي طلب: بنسيبه يمشي زي ما هو. */
self.addEventListener('fetch', function (event) { /* network as-is */ });

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: 'إشعار', body: event.data ? event.data.text() : '' }; }
  var title = data.title || 'إشعار جديد';
  var body = data.body || '';
  var icon = 'https://qmvnobnkzdqgasollkzv.supabase.co/storage/v1/object/public/brand/logo-192.png';
  event.waitUntil((async function () {
    await self.registration.showNotification(title, {
      body: body,
      icon: icon,
      badge: icon,
      tag: data.tag || undefined,
      dir: 'rtl',
      lang: 'ar',
      data: { url: data.url || '/' },
      vibrate: [120, 60, 120]
    });
    var clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    clients.forEach(function (c) { c.postMessage({ type: 'instinct-push', payload: data }); });
  })());
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async function () {
    var all = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    for (var i = 0; i < all.length; i++) {
      if (all[i].url.indexOf(target.split('#')[0]) === 0) { all[i].focus(); return; }
    }
    await self.clients.openWindow(target);
  })());
});
