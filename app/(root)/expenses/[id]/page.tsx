import { AddExpenseForm } from "@/components/pages/expenses/add-expenses-form"
import { BudgetProgressIndicator } from "@/components/pages/expenses/individual-expenses/budget-progress-indicator"
import { ExpenseCategoriesManagement } from "@/components/pages/expenses/individual-expenses/expense-categries-management"
import { ExpenseHistoryTable } from "@/components/pages/expenses/individual-expenses/expsense-history-table"
import { PersonalBudgetOverview } from "@/components/pages/expenses/individual-expenses/personal-budget-overview"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { getUserById } from "@/data/user"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "User Dashboard | Penny Plan",
  description: "Manage your personal expenses and budget.",
}


export default async function UserDashboardPage({
  params,
}: {
  params: {id: string}
}) {

  const userId = params.id;

  if(!userId) {
    return <p>Error: userid is required</p>
  }
  // console.log('PARAMS ID:',userId)

  const user = await getUserById(userId);

  if (!user) {
    return <p>Error: User not found</p>;
  }

  return (
    <div className="container mx-auto py-10">
        <MaxWidthWrapper>
      <h1 className="text-4xl font-bold mb-8">Dashboard for {user.name}</h1>
      <div className="grid gap-8">
        <div className="grid md:grid-cols-2 gap-8">
          <PersonalBudgetOverview userId={user.id} />
          <BudgetProgressIndicator userId={user.id} />
        </div>
        <AddExpenseForm userId={user.id} />
        <ExpenseCategoriesManagement userId={user.id} />
        <ExpenseHistoryTable userId={user.id} />
      </div>
      </MaxWidthWrapper>
    </div>
  )
}

