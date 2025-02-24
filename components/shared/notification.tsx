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

  useEffect(() => {
    async function fetchUserId() {
      try {
        const response = await fetch("/api/session");
        const data = await response.json();
        if (data.userId) {
          setUserId(data.userId);
        }
      } catch (error) {
        console.error("Error fetching user ID:", error);
      }
    }
    fetchUserId();
  }, []);

  const handleSubscribe = async () => {
    if (!userId) {
      console.error("User ID is not available.")
      return;
    }
    await subscribeUser(userId);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 5000)

    return () => clearTimeout(timer)
  }, [])

  if (!isVisible) return null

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
            setIsVisible(false); 
          }}
          variant="default"
        >
          Enable
        </Button>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            unsubscribeUser();
            setIsVisible(false);
          }}
          variant="destructive"
        >
          Disable
        </Button>
      </CardFooter>
    </Card>
  )
}
