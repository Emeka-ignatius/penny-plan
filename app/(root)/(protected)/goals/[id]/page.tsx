import { fetchGoalsTableData, getBudgetById, updateBudget } from "@/actions/budget"
import { auth } from "@/auth"
import { CreateGoalButton } from "@/components/pages/goals/individual-goals/create-goal-button"
import { UserGoalsDistribution } from "@/components/pages/goals/individual-goals/user-goals-distribution"
import { UserGoalsList } from "@/components/pages/goals/individual-goals/user-goals-list"
import { UserGoalsOverview } from "@/components/pages/goals/individual-goals/user-goals-overview"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Your Goals | Penny Plan",
  description: "Manage your personal goals and track your progress.",
}


export default async function SingleBudgetPage({params}: {params: Promise<{id: string}>}) {

  const budgetId = (await params).id;
  if (!budgetId) return notFound();

  const session = await auth();
  const userId = session?.user.id;

  if (!userId) {
    return redirect('/login');
  }

  const goals = await fetchGoalsTableData(userId, { take: 10 , skip: 0}, ['title', 'progress', 'status'])
  
  const filteredGoals = goals?.filter(goal => goal.id === budgetId);
  if (!filteredGoals || filteredGoals.length === 0) return notFound();


  return (
    <div className="mx-auto  px-6 py-10">
        <MaxWidthWrapper>
      <h1 className="text-primary text-xl md:text-2xl font-bold mb-8">Hi <span className="text-orange-700">{session?.user.name}</span>, welcome to your goal tracker!</h1>
      <UserGoalsOverview userId={userId} />
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <UserGoalsList   userId={userId!} goals={filteredGoals!} />
        </div>
        <div>
          <UserGoalsDistribution userId={userId!} />
        </div>
      </div>
      </MaxWidthWrapper>
    </div>
  )
}

