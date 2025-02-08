"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import MaxWidthWrapper from "@/components/shared/max-widthwrapper";

export default function NotificationSettings() {
  const [isSubscribed, setIsSubscribed] = useState(false);

  async function subscribeUser() {
    const res = await fetch("/api/subscription", { method: "POST" });
    if (res.ok) setIsSubscribed(true);
  }

  async function unsubscribeUser() {
    const res = await fetch("/api/remove-subscription", { method: "POST" });
    if (res.ok) setIsSubscribed(false);
  }

  return (
    <div className="md:px-6 mx-auto  py-10">
    <MaxWidthWrapper>
    <div className=" p-4 border rounded-lg shadow-md">
      <h2 className="text-lg font-semibold mb-2">Receive Notifications</h2>
      {!isSubscribed ? (
        <Button onClick={(e) => {
          e.stopPropagation(); 
          subscribeUser(); 
        }}variant="default">
          Enable Notifications
        </Button>
      ) : (
        <Button onClick={(e) => {
          e.stopPropagation();
          unsubscribeUser();
        }} variant="destructive">
          Disable Notifications
        </Button>
      )}
    </div>
    </MaxWidthWrapper>
    </div>
  );
}
