// Caches only the offline page and fingerprinted assets. Never pages or /api:
// children's records must not be left behind on a shared phone.
// Bump VERSION when this file's behaviour changes; every deploy's assets have new names anyway.
const VERSION = 2;
const CACHE = `salah40-v${VERSION}`;
const OFFLINE = "/offline.html";
const MAX_ASSETS = 80; // a few deploys' worth; older ones are dropped so phones don't fill up
// Time to the first byte of a page. A stalled mobile connection shows the offline page, with
// "Try again", instead of a blank screen that never finishes.
const PAGE_WAIT_MS = 15_000;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    // Never preload navigations: the browser would send a page this worker leaves alone (such as
    // Google's one-time sign-in return under /api) twice, and the second would be refused.
    await self.registration.navigationPreload?.disable();
    await self.clients.claim();
  })());
});

async function trim(cache) {
  const keys = await cache.keys();
  const assets = keys.filter((r) => new URL(r.url).pathname.startsWith("/_next/static/"));
  await Promise.all(assets.slice(0, Math.max(assets.length - MAX_ASSETS, 0)).map((r) => cache.delete(r)));
}

async function asset(event) {
  const cached = await caches.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    event.waitUntil(cache.put(event.request, response.clone()).then(() => trim(cache)));
  }
  return response;
}

async function page(event) {
  const timeout = new Promise((_, reject) => { setTimeout(() => reject(new Error("timeout")), PAGE_WAIT_MS); });
  try {
    return await Promise.race([fetch(event.request), timeout]);
  } catch {
    return (await caches.match(OFFLINE)) ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api")) return;
  if (event.request.mode === "navigate") event.respondWith(page(event));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(asset(event));
});
