import { getBudgetInsight } from "@/actions/insight";

export async function BudgetInsight({ userId, budgetId }: { userId: string; budgetId: string }) {
  const { success, insight } = await getBudgetInsight(userId, budgetId);

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-primary mb-2">Budget Insight</h2>
      {success ? (
        <p className="text-muted-foreground">{insight}</p>
      ) : (
        <p className="text-muted-foreground text-red-500">{insight}</p>
      )}
    </div>
  );
}