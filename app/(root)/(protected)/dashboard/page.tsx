import { getRecentActivities } from "@/actions/activity"
import { fetchRecentBudgets } from "@/actions/budget"
import { auth } from "@/auth"
import { Analytics } from "@/components/pages/dashboard/analytics"
import BudgetCreationModal from "@/components/pages/dashboard/budget-creation-modal"
import { DashboardShell } from "@/components/pages/dashboard/dashboard"
import { ExpenseList } from "@/components/pages/dashboard/expense-list"
import { RecentGoalsTable } from "@/components/pages/dashboard/recent-goal-table"
import { ActivityTable } from "@/components/pages/expenses/activity-table"
import { UserGoalsOverview } from "@/components/pages/goals/individual-goals/user-goals-overview"
import { DashboardHeader } from "@/components/shared/dashboard-header"
import { Notification } from "@/components/shared/notification"
import { db } from "@/lib/db"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Dashboard | PennyPlan",
  description: "Manage your expenses and financial goals with ease.",
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if(!userId) {
		return redirect('/login')
	}
  const activities = await getRecentActivities();
  const recentBudgets = await fetchRecentBudgets(userId);

  const budgets = await db.budget.findMany({
    where: {userId},
    select: {id: true},
  });
  
  const isNewUser = budgets?.length === 0;
  
  const currentHour = new Date().getHours();
  let greeting = "Good morning"; 
  let emoji = "☀️👋";

  if (currentHour >= 12 && currentHour < 17) {
    greeting = "Good afternoon";
    emoji = "🌞😎"
  } else if (currentHour >= 17 && currentHour < 22) {
    greeting = "Good evening";
    emoji = "🌆🌙"
  } else if (currentHour >= 22 && currentHour <= 23) {
    greeting = "Goodnight";
    emoji = "🌙💤"
  }

  return (
    <DashboardShell className="bg-muted/50">
      <DashboardHeader
          heading={`${greeting}, ${session?.user.name} ${emoji}`}
          text="Manage your expenses and financial goals with ease.🧾"
        />
        <UserGoalsOverview  userId={userId}/>
        {isNewUser && <BudgetCreationModal userId={userId} isNewUser={isNewUser}/>}
      <div className="grid px-4 max-w-full grid-cols-1 gap-2 md:gap-4 md:grid-cols-2 lg:grid-cols-7">
        <RecentGoalsTable userId={userId} goals={recentBudgets} className="col-span-full md:col-span-1 lg:col-span-3" />
        <ExpenseList className="col-span-full md:col-span-1 lg:col-span-4"  userId={userId}/>
        <Analytics className="col-span-full md:col-span-1 lg:col-span-3" />
        <ActivityTable className="col-span-full md:col-span-1 lg:col-span-4" initialActivities={activities} />
      </div>
      
      <Notification />
    </DashboardShell>
  )
}

