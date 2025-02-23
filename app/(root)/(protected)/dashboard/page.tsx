import { fetchRecentBudgets } from "@/actions/budget"
import { auth } from "@/auth"
import { Analytics } from "@/components/pages/dashboard/analytics"
import { DashboardShell } from "@/components/pages/dashboard/dashboard"
import { ExpenseList } from "@/components/pages/dashboard/expense-list"
import { RecentGoalsTable } from "@/components/pages/dashboard/recent-goal-table"
import { UserGoalsOverview } from "@/components/pages/goals/individual-goals/user-goals-overview"
import { DashboardHeader } from "@/components/shared/dashboard-header"
import { Notification } from "@/components/shared/notification"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Dashboard | Expense Tracker",
  description: "Manage your expenses and financial goals with ease.",
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if(!userId) {
		return redirect('/login')
	}
  const recentBudgets = await fetchRecentBudgets(userId)
  return (
    <DashboardShell className="bg-muted/50 overflow-hidden">
      <DashboardHeader
          heading={`Hi ${session?.user.name}👋`}
          text="Manage your expenses and financial goals with ease.🧾"
        />
        <UserGoalsOverview  userId={userId}/>
      <div className="grid md:px-0 px-6 mx-auto w-full gap-4 md:grid-cols-2 lg:grid-cols-7">
        <RecentGoalsTable userId={userId} goals={recentBudgets} className="col-span-full md:col-span-1 lg:col-span-3" />
        <ExpenseList className="col-span-full md:col-span-1 lg:col-span-4"  userId={userId}/>
        <Analytics className="col-span-full md:col-span-1 lg:col-span-4" />
      </div>
      <Notification />
    </DashboardShell>
  )
}

