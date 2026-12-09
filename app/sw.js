// © 2026 مِداد | الشاب المسلم — جميع الحقوق محفوظة. يُمنع نسخ هذا الكود أو تعديله أو إعادة نشره أو بيعه بدون إذن كتابي من صاحب مِداد.
// يجعل مِداد يعمل بدون إنترنت. غيّر رقم النسخة عند كل تحديث.
const V = 'midad-1.1.10';
const SHELL = ['./', 'index.html', 'styles.css', 'data.js', 'prayer.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // الخطوط: من الكاش أولًا ثم تحديث
  if (u.hostname.includes('fonts.g')) {
    e.respondWith(caches.open(V + '-fonts').then(async c => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  // ملفات التطبيق: الشبكة أولًا (لتصل التحديثات) ثم الكاش لو مفيش إنترنت
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
