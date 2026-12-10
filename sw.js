/* Service Worker für die Startseite OAK Tools (Wurzel /oak-tools/).
   WICHTIG: Er gilt für den ganzen Ordner /oak-tools/, behandelt aber NUR die Startseite selbst.
   Alle anderen Anfragen (Tools in Unterordnern) gehen unberührt durch – sonst würde er deren Seiten
   als Startseite zwischenspeichern. Bei jeder Änderung CACHE und APP_VERSION in OAK_Start.html hochzählen. */
const CACHE = "oak-start-v1";
const BASIS = new URL("./", self.registration.scope).pathname;           // z. B. /oak-tools/
const EIGENE = [BASIS, BASIS + "index.html", BASIS + "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./manifest.webmanifest"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("oak-start") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || !EIGENE.includes(url.pathname)) return;
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok && !url.search) { const k = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname === BASIS + "manifest.webmanifest" ? "./manifest.webmanifest" : "./", k)); }
    return res;
  }).catch(() => caches.match(url.pathname.endsWith("manifest.webmanifest") ? "./manifest.webmanifest" : "./")));
});
