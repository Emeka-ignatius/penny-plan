
export default async  function unsubscribeUser() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        console.error("Push notifications are not supported in this browser.");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if(!registration) {
            console.error("Service worker not found.");
        return;
        }

        const subscription = await registration.pushManager.getSubscription();
        if (!subscription) {
            console.log("No active subscription found.");
            return;
          }

          const isUnsubscribed = await subscription.unsubscribe();
          if (isUnsubscribed) {
            console.log("User unsubscribed successfully.");
            
            await fetch("/api/unsubscribe", {
                method: "POST",
                body: JSON.stringify({ endpoint: subscription.endpoint }),
                headers: { "Content-Type": "application/json" },
            });
            console.log("Subscription removed from server.");

            localStorage.removeItem("pushSubscribed");
        }
      } catch (error) {
        console.error("Error unsubscribing from notifications:", error);
        throw error;
      }
      
}
