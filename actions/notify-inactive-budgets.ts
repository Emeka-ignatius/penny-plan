import {notifyInactiveBudgets} from '@/actions/push-notifications'

export async function handleInactiveNotifications() {
  try {
    console.log("⏳ Checking for inactive budgets...");
    await notifyInactiveBudgets();
    console.log("✅ Inactive budget notifications sent successfully!");
  } catch (error) {
    console.error("❌ Error notifying inactive budgets:", error);
    process.exit(1);
  }
}
