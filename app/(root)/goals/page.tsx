import { fetchGoalsTableData, fetchRecentBudgets } from "@/actions/budget"
import { auth } from "@/auth"
import { BudgetForm } from "@/components/pages/dashboard/goal-settings"
import { RecentGoalsTable } from "@/components/pages/dashboard/recent-goal-table"
import { GoalsFilter } from "@/components/pages/goals/goals-filter"
import { GoalsOverview } from "@/components/pages/goals/goals-overview"
import { GoalsTable } from "@/components/pages/goals/goals-table"
import { TopPerformingGoals } from "@/components/pages/goals/top-performing-goal"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { $Enums, Status } from "@prisma/client"
import { Metadata } from "next"
export const metadata: Metadata = {
	title: "Goals Overview | Penny Plan",
	description: "View and manage goals across the platform.",
}

export default async function GoalsPage() {

	const session = await auth();
	const userId = session?.user.id;

	if(!userId) {
		return (
			<div className="justify-center mx-auto flex items-center">
				<p className="font-normal text-center text-xl">Error: User not found.</p>
			</div>
		);
	}
  const recentBudgets = await fetchRecentBudgets(userId)
  const recentGoalsTable = (await fetchGoalsTableData(userId)).map((goal) => ({
    ...goal,
    status: goal.status as Status
   }));

	// console.log('user information:', user)
	return (
		<div className="container mx-auto py-10">
			<MaxWidthWrapper>
			<h1 className="text-primary text-xl md:text-2xl font-bold mb-8">{session.user.name} Goals Overview</h1>
			<GoalsOverview userId={userId}/>
			<div className="grid gap-8 md:grid-cols-3 lg:grid-cols-4">
				<div className="flex gap-3 col-span-2 md:col-span-4">
			<BudgetForm className="" userId={userId} />
			<RecentGoalsTable goals={recentBudgets}/>
			</div>
				<div className="md:col-span-2 lg:col-span-3">
					<GoalsFilter />
					<GoalsTable goals={recentGoalsTable} />
				</div>
				<div className="md:col-span-1">
					<TopPerformingGoals userId={userId}/>
				</div>
			</div>
			</MaxWidthWrapper>
		</div>
	)
}

