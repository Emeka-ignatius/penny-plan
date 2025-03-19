import { db } from "@/lib/db";

export async function cleanCategories() {
  const budgets = await db.budget.findMany();
  for (const budget of budgets) {
    const trimmedTitle = budget.title.trim();
    if (trimmedTitle !== budget.title) {
      await db.budget.update({
        where: { id: budget.id },
        data: { title: trimmedTitle },
      });
      console.log(`Updated budget ${budget.id}: "${budget.title}" -> "${trimmedTitle}"`);
    }
  }
  console.log("Finished cleaning categories");
}

cleanCategories().catch((error) => {
  console.error("Error cleaning categories:", error);
  process.exit(1);
});