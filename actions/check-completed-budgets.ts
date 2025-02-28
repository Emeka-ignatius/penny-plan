import { testCronJob } from "@/actions/test-cron";

export async function runCheckCompletedBudgets() {
  try {
    console.log("⏳ Starting GitHub Action to check completed budgets...");
    const result = await testCronJob();
    console.log(`✅ ${result}`);
  } catch (error) {
    console.error("❌ Error in GitHub Action for checking completed budgets:", error);
    process.exit(1); // Exit with failure status to fail the GitHub Action
  }
}