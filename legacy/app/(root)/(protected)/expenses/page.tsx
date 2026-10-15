import { fetchRecentExpenses } from "@/actions/expenses";
import { auth } from "@/auth";
import { AddExpenseForm } from "@/components/pages/expenses/add-expenses-form";
import { RecentExpensesTable } from "@/components/pages/expenses/recent-expenses-table";
import { TopCategoriesSummary } from "@/components/pages/expenses/top-categories-summary";
import MaxWidthWrapper from "@/components/shared/max-widthwrapper";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "General Expenses | Penny Plan",
  description: "View platform-wide expense activities and summaries.",
};

export default async function GeneralExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ budgetId?: string; category?: string }>;
}) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return redirect("/login");
  }
  const resolvedSearchParams = await searchParams;
  const budgetId = resolvedSearchParams.budgetId;
  const preSelectedCategory = resolvedSearchParams.category;

  const recentExpenses = await fetchRecentExpenses(userId);
  const isLoading = !recentExpenses;

  return (
    <div className="px-4 max-w-full bg-muted/50 py-10 ">
      <MaxWidthWrapper>
      <h1 className="font-bold text-primary text-xl md:px-0 px-2 md:text-2xl mb-8">
        General Expenses Overview
      </h1>
      <div className="grid gap-2 max-w-full md:gap-8 ">
        <div className="grid w-full md:flex gap-2 md:gap-8 ">
          <div className="w-full max-w-full">
            <AddExpenseForm userId={userId} preSelectedCategory={preSelectedCategory} budgetId={budgetId}/>
          </div>
          <div className="w-full max-w-full overflow-x-hidden">
            <SkeletonWrapper isLoading={isLoading}>
              <RecentExpensesTable expenses={recentExpenses} />
            </SkeletonWrapper>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-8 overflow-x-hidden">
          <TopCategoriesSummary userId={userId} />
        </div>
      </div>
      </MaxWidthWrapper>
    </div>
  );
}