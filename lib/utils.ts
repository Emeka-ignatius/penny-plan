import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { db } from "./db";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string): string {
  const words = name.trim().split(" ");

  if (words.length >= 2) {
       const firstInitial = words[0].charAt(0);
       const secondInitial = words[1].charAt(0);
       return `${firstInitial}${secondInitial}`;
  }

  return words[0].charAt(0);
}

export async function sendPushNotifications() {
  try {
    const users = await db.pushSubscription.findMany({
      where: {isUnsubscribed: false},
      select: {userId: true, endpoint: true},
    });

    if(users.length === 0) {
      console.log("No users to notify");
      return;
    }

    const title = "Budget Reminder";
    const message = "Don't forget to log your expenses today!";

    for (const user of users) {
      await fetch(user.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          message,
        }),
      });
      console.log(`Notification sent to ${user.userId}`);
    }
  } catch (error) {
    console.error("Error sending push notifications:", error);
}
}