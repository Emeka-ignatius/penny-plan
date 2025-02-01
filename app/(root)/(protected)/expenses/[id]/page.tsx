import { getExpenseById } from "@/actions/expenses"
import { auth } from "@/auth"
// import { AddExpenseForm } from "@/components/pages/expenses/add-expenses-form"
import { BudgetProgressIndicator } from "@/components/pages/expenses/individual-expenses/budget-progress-indicator"
import { ExpenseDetailsForm } from "@/components/pages/expenses/individual-expenses/expense-details-form"
import { ExpenseHistoryTable } from "@/components/pages/expenses/individual-expenses/expsense-history-table"
import { PersonalBudgetOverview } from "@/components/pages/expenses/individual-expenses/personal-budget-overview"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = {
	title: "User Dashboard | Penny Plan",
	description: "Manage your personal expenses and budget.",
}


export default async function SingleExpensePage({
	params,
}: {
	params: Promise<{id: string}>
}) {
const expenseId = (await params).id
if (!expenseId) return notFound()

	const session = await auth();
	const userId = session?.user.id
	if(!userId) {
		return redirect('/login')
	}
	const expense = await getExpenseById(expenseId)
	if (!expense) return notFound()
  
  	const budgetId = expense.budgetId
	const isLoading = !budgetId;

	return (
		<div className="px-6 mx-auto py-10">
			<MaxWidthWrapper>
			<h1 className="text-primary text-xl md:text-2xl font-bold mb-8">Dashboard for {session.user.name}</h1>
			<div className="grid gap-8">
				<div className="grid md:grid-cols-2 gap-8">
					<PersonalBudgetOverview userId={userId} budgetId={budgetId!}/>
					<BudgetProgressIndicator userId={budgetId!} />
				</div>
				<div className="grid md:grid-cols-2 gap-8">
				<ExpenseDetailsForm userId={userId} expense={expense}/>
				<ExpenseHistoryTable userId={userId} expense={expense} />
				</div>
			</div>
			</MaxWidthWrapper>
		</div>
	)
}

