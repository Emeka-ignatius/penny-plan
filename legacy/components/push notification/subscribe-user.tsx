
export default async function   subscribeUser(userId: string) {
 if(!("serviceWorker" in navigator) || !("PushManager" in window)){
    console.error("Push notifications are not supported in this browser.");
      return;
 }

 try {
    const registration = await navigator.serviceWorker.register("/sw.js");
    const permission = await Notification.requestPermission();
      
    if(permission !== 'granted') {
      console.error("Notification permission denied.");
      return;
    }
    
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    });
    console.log("Subscription Object:", subscription);

    const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/subscription`, { 
        method: "POST",
        body: JSON.stringify({subscription, userId}),
        headers: {"Content-Type" : "application/json"},
    });

    if(response.ok) {
      const result = await response.json();
      console.log("Subscription response:", result);
    } else {
      console.error("Failed to save subscription on server:", await response.text());
    }
 } catch (error) {
    console.error("Error subscribing to notifications:", error);
    throw error;
  }
}
