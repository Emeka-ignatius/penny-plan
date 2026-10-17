/*
 * PennyPlan service worker: lets the diary OPEN with no signal. It never touches entries (those live in IndexedDB and
 * go through the outbox) and never caches anything from /api, /auth or any non-GET call.
 *
 *  - /_next/static/*  : hashed files that never change -> cache first
 *  - the /app page    : network first, falling back to the last good copy. It holds no personal data: the screen loads
 *                       your diary from the phone after it opens.
 *  - signing out      : clears the saved page copy
 */
const VERSION = "v1";
const STATIC = `pennyplan-static-${VERSION}`;
const PAGES = `pennyplan-pages-${VERSION}`;
const NETWORK_WAIT_MS = 3000;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC, PAGES]);
      for (const name of await caches.keys()) if (name.startsWith("pennyplan-") && !keep.has(name)) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), ms));

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await Promise.race([fetch(request), timeout(NETWORK_WAIT_MS)]);
    // Only a real page: not a redirect to sign-in, not an error page.
    if (response.ok && !response.redirected && response.type === "basic") await cache.put("/app", response.clone());
    return response;
  } catch {
    const copy = await cache.match("/app");
    if (copy) return copy;
    return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>PennyPlan</title><body style='font-family:system-ui;padding:24px'><h1>No connection</h1><p>Open PennyPlan once with a connection, and it will open here next time.</p>", { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === "/auth/logout") {
    event.waitUntil(caches.delete(PAGES));
    return;
  }
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;
  if (url.pathname.startsWith("/_next/static/")) return event.respondWith(cacheFirst(request));
  if (request.mode === "navigate" && url.pathname === "/app") return event.respondWith(networkFirstPage(request));
});
