import { notifyFastSpending } from "@/actions/push-notifications";

export async function handleFastSpendingNotifications() {
  try {
    console.log("💰 Checking for fast spenders...");
    await notifyFastSpending();
    console.log("✅ Fast spending notifications sent successfully!");
  } catch (error) {
    console.error("❌ Error notifying fast spenders:", error);
    process.exit(1);
  }
}
