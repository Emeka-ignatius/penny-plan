"use client"

import { useState, useEffect } from "react"
import { Bell } from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function Notification() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Simulate a notification after 5 seconds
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
          <CardTitle className="text-lg">Notification</CardTitle>
          <CardDescription>You're approaching your spending limit!</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <p>You've spent 80% of your monthly budget. Consider reducing expenses.</p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => setIsVisible(false)}>Dismiss</Button>
        <Button>View Details</Button>
      </CardFooter>
    </Card>
  )
}

