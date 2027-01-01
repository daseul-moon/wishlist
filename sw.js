// 알림을 받아 보여주고, 누르면 그 글을 엽니다. 화면 파일은 저장해 두지 않습니다.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { /* 내용이 없으면 기본 문구를 씁니다 */ }
  e.waitUntil(self.registration.showNotification(d.title || '오늘 다시 볼 글', { body: d.body || '위시리스트를 열어보세요.', icon: 'icon-180.png', tag: 'today', renotify: true, data: { note: d.note || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const note = e.notification.data?.note || '';
  e.waitUntil((async () => {
    const [c] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (c) { await c.focus(); if (note) c.postMessage({ note }); return; }
    await self.clients.openWindow('./' + (note ? '?note=' + encodeURIComponent(note) : ''));
  })());
});
