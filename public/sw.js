/*
 * PennyPlan service worker: lets the diary OPEN with no signal. It never touches entries (those live in IndexedDB and
 * go through the outbox) and never caches anything from /api or any non-GET call.
 *
 *  - /_next/static/*  : hashed files that never change -> cache first
 *  - the /app page    : network first, falling back to the last good copy. It holds no personal data: the screen loads
 *                       your diary from the phone after it opens.
 *  - signing out      : clears the saved page copy
 */
const VERSION = "v3";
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

  if (url.pathname === "/sign-out") {
    event.waitUntil(caches.delete(PAGES));
    return;
  }
  if (url.pathname.startsWith("/api/") || url.pathname === "/sign-in") return;
  if (url.pathname.startsWith("/_next/static/")) return event.respondWith(cacheFirst(request));
  if (request.mode === "navigate" && url.pathname === "/app") return event.respondWith(networkFirstPage(request));
});

/*
 * Notifications from PennyPlan (reminders, budget alerts, the weekly summary). The server sends a small JSON message:
 * { title, body, url, tag }. Nothing private is in it beyond what the person chose to be told, and a tap only ever opens
 * a page INSIDE this app: an address from outside is ignored, whatever the message says.
 */
const safeAppPath = (value) => (typeof value === "string" && /^\/app(?:[/?#]|$)/.test(value) ? value : "/app");

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    // not our JSON: show a plain notice rather than nothing (a push with no visible notice can get the permission revoked)
  }
  const title = typeof message.title === "string" && message.title ? message.title.slice(0, 80) : "PennyPlan";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: typeof message.body === "string" ? message.body.slice(0, 200) : "",
      icon: "/android-chrome-192x192.png",
      badge: "/favicon-32x32.png",
      tag: typeof message.tag === "string" ? message.tag : "pennyplan",
      renotify: true, // a newer notice of the same kind replaces the old one and alerts again
      vibrate: [120, 60, 120], // a short buzz: phones that allow "pop on screen" use it to show the notice at the top
      data: { url: safeAppPath(message.url) },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(safeAppPath(event.notification.data && event.notification.data.url), self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // If PennyPlan is already open, bring it forward and go to the page; otherwise open it.
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin && "focus" in client) {
          await client.focus();
          if ("navigate" in client) await client.navigate(target).catch(() => undefined);
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
