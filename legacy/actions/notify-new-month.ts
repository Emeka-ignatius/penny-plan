import {sendNewMonthNotifications} from '@/actions/push-notifications'

export async function handleNewMonthPushNotifications() {
  try {
    console.log("⏳ Checking for active user...");
    await sendNewMonthNotifications();
    console.log("✅ New Month notifications sent successfully!");
  } catch (error) {
    console.error("❌ Error notifying new month user:", error);
    process.exit(1);
  }
}
