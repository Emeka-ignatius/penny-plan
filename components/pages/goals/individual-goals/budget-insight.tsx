import { fetchRemainingBudget } from "@/actions/budget";
import { fetchExpenseHistory } from "@/actions/expenses";
import { getBudgetInsight } from "@/actions/insight";
import BudgetInsightChart from "@/components/ui/graph-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Suspense } from "react";

export async function BudgetInsight({ userId, budgetId }: { userId: string; budgetId: string }) {
  const { success: insightSuccess, insight } = await getBudgetInsight(userId, budgetId);

  const {success: historySuccess , expenses} = await fetchExpenseHistory(userId, budgetId);
  const {success: budgetSuccess, remainingLimit } = await fetchRemainingBudget( budgetId);

  const spent = historySuccess && expenses ? expenses?.reduce((sum, exp) => sum + exp.amount, 0): 0;
  const limit = budgetSuccess && remainingLimit !== undefined ? spent + remainingLimit : 1500;
 

  return (
    <div className="mb-8 px-4">
      <h2 className="text-lg font-semibold text-primary mb-2">Budget Insight</h2>
      {insightSuccess && <Skeleton className="h-full w-full"/> ? (
        <p className="text-muted-foreground">{insight}</p>
      ) : (
        <p className="text-muted-foreground text-red-500">{insight}</p>
      )}
      <Suspense fallback={<Skeleton className="h-full w-full" />}>
       <BudgetInsightChart spent={spent} limit={limit} />
      </Suspense>
    </div>
  );
}