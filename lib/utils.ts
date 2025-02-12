import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import webpush from "web-push";
import { db } from "./db";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY!;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY!;

webpush.setVapidDetails(
  `mailto:info@websync.com.ng`,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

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
      const today = new Date().getDay();

      const users = await db.pushSubscription.findMany({
        where: {isUnsubscribed: false},
        select: {userId: true, endpoint: true, authKey: true, p256dhKey: true},
      });

      if(users.length === 0) {
        console.log("No users to notify");
        return;
      }

      const payload = JSON.stringify({
        title: "💰 Budget Reminder",
        body: "Don't forget to log your expenses today!",
       // Ensure this icon exists in public folder
      });

      for (const user of users) {
        try {
          await webpush.sendNotification(
            {
              endpoint: user.endpoint,
              keys: { auth: user.authKey, p256dh: user.p256dhKey },
            },
            payload
          );
          console.log(`✅ Notification sent to user ${user.userId}`);
        } catch (err) {
          console.error(`❌ Failed to send notification to user ${user.userId}`, err);
        }
      }
    } catch (error) {
      console.error("Error sending push notifications:", error);
  }
  }