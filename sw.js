// Lưu sẵn khung app để mở nhanh và mở được khi mất sóng. Dữ liệu do Firebase tự đồng bộ.
const V = "sohang-v41";
const SHELL = ["./", "index.html", "style.css", "app.js", "qh-opho.js", "store.js", "config.js", "icon.svg", "icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // Mạng trước, mất mạng thì dùng bản đã lưu — để sửa code là máy nhận bản mới ngay.
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
