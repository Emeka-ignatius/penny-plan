import { fetchRecentBudgets } from "@/actions/budget"
import { auth } from "@/auth"
import { Analytics } from "@/components/pages/dashboard/analytics"
import { DashboardShell } from "@/components/pages/dashboard/dashboard"
import { ExpenseList } from "@/components/pages/dashboard/expense-list"
import { RecentGoalsTable } from "@/components/pages/dashboard/recent-goal-table"
import { DashboardHeader } from "@/components/shared/dashboard-header"
import { Notification } from "@/components/shared/notification"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard | Expense Tracker",
  description: "Manage your expenses and financial goals with ease.",
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if(!userId) {
		return (
			<div className="justify-center mx-auto flex items-center">
				<p className="font-normal text-center text-xl">Error: User not found.</p>
			</div>
		);
	}

  const recentBudgets = await fetchRecentBudgets(userId)
  return (
    <DashboardShell>
      <DashboardHeader
          heading={`Hi ${session?.user.name}👋`}
          text="Manage your expenses and financial goals with ease.🧾"
        />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* <ExpenseForm className="col-span-full lg:col-span-3"  userId={userId!}/> */}
        <ExpenseList className="col-span-full lg:col-span-4"  userId={userId!}/>
        <RecentGoalsTable goals={recentBudgets} className="col-span-full md:col-span-1 lg:col-span-3" />
        <Analytics className="col-span-full md:col-span-1 lg:col-span-4" />
      </div>
      <Notification />
    </DashboardShell>
  )
}

