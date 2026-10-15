import { sendPushNotifications } from "@/actions/push-notifications";

export async function handlePushNotifications() {
  try {
    console.log("🔔 Sending push notifications...");
    await sendPushNotifications();
    console.log("✅ Push notifications sent successfully!");
  } catch (error) {
    console.error("❌ Error sending push notifications:", error);
    process.exit(1);
  }
}
