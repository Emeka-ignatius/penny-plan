import { fetchRecentExpenses } from "@/actions/expenses"
import { auth } from "@/auth"
import { ActivityTable } from "@/components/pages/expenses/activity-table"
import { AddExpenseForm } from "@/components/pages/expenses/add-expenses-form"
import { RecentExpensesTable } from "@/components/pages/expenses/recent-expenses-table"
import { TopCategoriesSummary } from "@/components/pages/expenses/top-categories-summary"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "General Expenses | Penny Plan",
  description: "View platform-wide expense activities and summaries.",
}


export default  async function GeneralExpensesPage() {

  const session = await auth();
  const userId = session?.user?.id;

  if(!userId) {
		return redirect('/login')
	}
  const recentExpenses = await fetchRecentExpenses(userId);
  const isLoading = !recentExpenses;
 
  return (
    <div className="md:px-6 bg-muted/50 px-0 mx-auto py-10">
        <MaxWidthWrapper>
      <h1 className="font-bold text-primary text-xl md:px-0 px-6 md:text-2xl mb-8">General Expenses Overview</h1>
      <div className="grid w-full  gap-8">
        <div className=" grid w-full md:flex gap-8">
          <div className="md:w-1/2 w-full">
        <AddExpenseForm userId={userId} />
        </div>
        <div className="md:w-1/2 w-full">
        <SkeletonWrapper isLoading={isLoading}>
            <RecentExpensesTable expenses={recentExpenses} />
            </SkeletonWrapper>
          </div>

          </div>
        <div className="grid md:grid-cols-2 gap-8">
          <TopCategoriesSummary userId={userId} />
        <ActivityTable />
        </div>
      </div>
      </MaxWidthWrapper>
    </div>
  )
}

