self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open("pennyplan-cache").then((cache) => {
            return cache.addAll([
                "/",
                "/manifest.ts",
                "/android-chrome-192x192.png",
                "/android-chrome-512x512.png",
            ]);
        })
    );
});

self.addEventListener("fetch", (event) => {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  });

self.addEventListener('push', function (event){
    if(event.data) {
        
        const data = event.data.json()
        const options = {
            body: data.body || 'You have a new update.',
            icon: data.icon || "/assets/penny-plan-favicon.png",
            badge: '/assets/penny-plan-favicon.png',
            vibrate: [100, 50, 100],
            data: {
                dateOfArrival: Date.now(),
                primaryKey: '2',
            },
        }
        event.waitUntil(self.registration.showNotification(data.title, options))
    }
})

self.addEventListener('notificationclick', function (event){
    console.log('Notification click received.')
    event.notification.close()
    event.waitUntil(clients.openWindow('https://www.pennyplan.com.ng/'))
})