import { fetchGoalsTableData, fetchRecentBudgets } from "@/actions/budget"
import { auth } from "@/auth"
import TestButton from "@/components/cron-test-button"
import { BudgetForm } from "@/components/pages/dashboard/budget-form"
import { RecentGoalsTable } from "@/components/pages/dashboard/recent-goal-table"
import { GoalsFilter } from "@/components/pages/goals/goals-filter"
import { GoalsOverview } from "@/components/pages/goals/goals-overview"
import { GoalsTable } from "@/components/pages/goals/goals-table"
import { TopPerformingGoals } from "@/components/pages/goals/top-performing-goal"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Status } from "@prisma/client"
import { Metadata } from "next"
import { redirect } from "next/navigation"
export const metadata: Metadata = {
	title: "Goals Overview | Penny Plan",
	description: "View and manage goals across the platform.",
}

export default async function BudgetPage() {

	const session = await auth();
	const userId = session?.user.id;

	if(!userId) {
		return redirect('/login')
	}
  const recentBudgets = await fetchRecentBudgets(userId)
  const recentGoalsTable = (await fetchGoalsTableData(userId)).map((goal) => ({
    ...goal,
    status: goal.status as Status
   }));

	return (
		<div className="md:px-6 mx-auto bg-muted/50 py-10">
			<MaxWidthWrapper>
			<h1 className="font-bold text-primary text-xl md:px-0 px-6 md:text-2xl mb-8"><span className="text-orange-700">{session?.user.name}</span> Goals Overview</h1>
			<GoalsOverview userId={userId}/>
			<div className="grid w-full gap-8 md:grid-cols-3  lg:grid-cols-4">
				<div className="md:flex grid w-full gap-3 col-span-1 md:col-span-4">
			<BudgetForm className="" userId={userId} />
			<RecentGoalsTable goals={recentBudgets} userId={userId}/>
			</div>
				<div className="md:col-span-2  lg:col-span-3">
					<GoalsFilter />
					<GoalsTable goals={recentGoalsTable} />
				</div>
				<div className="md:col-span-1">
					<TopPerformingGoals userId={userId}/>
					{/* <TestButton/> */}
				</div>
			</div>
			</MaxWidthWrapper>
		</div>
	)
}

