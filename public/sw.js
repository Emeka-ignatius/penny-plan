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