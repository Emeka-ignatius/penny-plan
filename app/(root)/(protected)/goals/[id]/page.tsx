import { fetchGoalsTableData } from "@/actions/budget"
import { auth } from "@/auth"
import { BudgetInsight } from "@/components/pages/goals/individual-goals/budget-insight"
import { UserGoalsDistribution } from "@/components/pages/goals/individual-goals/user-goals-distribution"
import { UserGoalsList } from "@/components/pages/goals/individual-goals/user-goals-list"
import { UserGoalsOverview } from "@/components/pages/goals/individual-goals/user-goals-overview"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Metadata } from "next"

import { notFound, redirect } from "next/navigation"


type SingleBudgetPageProps = {
  params: Promise<{id: string}>;
}

export const metadata: Metadata = {
  title: "Your Goals | Penny Plan",
  description: "Manage your personal goals and track your progress.",
}


export default async function SingleBudgetPage({params }: SingleBudgetPageProps) {
  
  const budgetId = (await params).id;
  if (!budgetId) return notFound();

  const session = await auth();
  const userId = session?.user.id;

  if (!userId) {
    return redirect('/login');
  }

  const goals = await fetchGoalsTableData(userId, ['title', 'progress', 'status'])


  const filteredGoals = goals?.filter(goal => goal.id === budgetId);
  if (!filteredGoals || filteredGoals.length === 0) return notFound();


  return (
    <div className="mx-auto  md:px-6 bg-muted/50 py-10">
        <MaxWidthWrapper>
      <h1 className="font-bold text-primary text-xl md:px-0 px-6 md:text-2xl mb-8">Hi <span className="text-orange-700">{session?.user.name}</span>, welcome to your goal tracker!</h1>
      <UserGoalsOverview userId={userId} />
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 col gap-3">
          <UserGoalsList   userId={userId!} goals={filteredGoals!} />
      <BudgetInsight userId={userId} budgetId={budgetId}/>
        </div>
        <div>
          <UserGoalsDistribution userId={userId!} />
        </div>
      </div>
      </MaxWidthWrapper>
    </div>
  )
}

