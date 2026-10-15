import { sendBudgetCompletionNotifications } from "./push-notifications";

export async function runBudgetCompletionNotifications() {
  try {
    console.log("⏳ Starting GitHub Action to send budget completion notifications...");
    await sendBudgetCompletionNotifications();
    console.log("✅ Budget completion notifications sent successfully!");
  } catch (error) {
    console.error("❌ Error sending budget completion notifications:", error);
    process.exit(1);
  }
}
