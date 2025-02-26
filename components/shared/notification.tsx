"use client"

import { useState, useEffect } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import subscribeUser from "../push notification/subscribe-user"
import unsubscribeUser from "../push notification/unsubscribe-user"

export function Notification() {
  const [isVisible, setIsVisible] = useState(false)
  const [userId, setUserId] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    async function fetchUserId() {
      try {
        const response = await fetch("/api/session");
        const data = await response.json();
        if (data.userId) {
          setUserId(data.userId);

          const subStatus = await fetch(`/api/user-subscription-status?userId=${data.userId}`)
          const subData = await subStatus.json();
          setIsSubscribed(subData.isSubscribed || false);
          if(subData.isSubscribed) {
            localStorage.setItem("pushSubscribed", "true");
          } else {
            localStorage.removeItem("pushSubscribed");
          }
        }
      } catch (error) {
        console.error("Error fetching user ID:", error);
      }
    }
    fetchUserId();
  }, []);

  /**
   * Check subscription status on mount and periodically (e.g., every 24 hours)
   */
  useEffect(() => {
    let intervalid: NodeJS.Timeout;
    
    async function checkSubscription() {
      if(!userId || !("serviceWorker" in navigator) || !("PushManager" in window)) return;

      try{
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if(subscription) {
          /**
           *  Subscription exists—check if it’s valid (e.g., not expired)
           */
          const isValid = await verifySubscription(subscription);
          setIsSubscribed(isValid);
          if(isValid) {
            /**
             * Store subscription status locally to avoid showing the banner
             */
            localStorage.setItem("pushSubscribed", "true");
          } else {
            localStorage.removeItem("pushSubscribed");
            /**
             * Show banner if subscription expired
             */
            setIsVisible(true)
          }
        } else {
          /**
           * No subscription—show banner
           */
          localStorage.removeItem("pushSubscribed");
          setIsVisible(true);
        }
      } catch (error) {
        console.error("Error checking subscription:", error);
        /**
         * Show banner if there’s an error
         */
        setIsVisible(true);
      }
    }
    /**
     * Initial check
     */
    checkSubscription();

    /**
     * Periodic check (e.g., every 24 hours)
     */
    intervalid = setInterval(checkSubscription, 24 * 60 * 60 * 1000);

    /**
     * Cleanup
     */
    return () => {
      if (intervalid) clearInterval(intervalid);
    };
  }, [userId]);

  async function verifySubscription(subscription: PushSubscription) {
    try {
      const response = await fetch(`/api/check-subscription?endpoint=${subscription.endpoint}`, {
        method: "GET",
      });
      return response.ok;
    } catch (error) {
      console.error("Error verifying subscription:", error);
      return false;
    }
  }

  const handleSubscribe = async () => {
    if (!userId) {
      console.error("User ID is not available.")
      return;
    }
    await subscribeUser(userId);
    setIsSubscribed(true);
    setIsVisible(false);
    localStorage.setItem("pushSubscribed", "true");
  };

  const handleUnsubscribe = async () => {
    await unsubscribeUser();
    setIsSubscribed(false);
      setIsVisible(false);
      localStorage.removeItem("pushSubscribed");
  };

  if(!userId || isSubscribed || localStorage.getItem("pushSubscribed") === "true") return null;

  return (
    <Card className="fixed bottom-4 right-4 w-80 animate-in">
      <CardHeader className="flex flex-row items-center gap-2">
        <Bell className="h-4 w-4" />
        <div>
          <CardTitle className="text-lg font-normal">Notification</CardTitle>
          <CardDescription>Get real-time updates on your activities.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <p>{`Keep track of every penny you spend! Enable notification, let's keep you updated.`}</p>
      </CardContent>
      <CardFooter className="flex justify-between max-w-full">
        <Button
          onClick={(e) => {
            e.stopPropagation(); 
            handleSubscribe()
          }}
          variant="default"
        >
          Enable
        </Button>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleUnsubscribe();
          }}
          variant="destructive"
        >
          Disable
        </Button>
      </CardFooter>
    </Card>
  )
}
