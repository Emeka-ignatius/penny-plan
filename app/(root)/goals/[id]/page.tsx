import { CreateGoalButton } from "@/components/pages/goals/individual-goals/create-goal-button"
import { UserGoalsDistribution } from "@/components/pages/goals/individual-goals/user-goals-distribution"
import { UserGoalsList } from "@/components/pages/goals/individual-goals/user-goals-list"
import { UserGoalsOverview } from "@/components/pages/goals/individual-goals/user-goals-overview"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Your Goals | Penny Plan",
  description: "Manage your personal goals and track your progress.",
}


export default function SingleBudgetPage({ params }: { params: { userId: string } }) {
const user = (params.userId)
  

  return (
    <div className="container mx-auto py-10">
        <MaxWidthWrapper>
      <h1 className="text-4xl font-bold mb-8">Hi {user}, welcome to your goal tracker!</h1>
      <UserGoalsOverview userId={user} />
      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <UserGoalsList userId={user} />
        </div>
        <div>
          <UserGoalsDistribution userId={user} />
          <CreateGoalButton userId={user} />
        </div>
      </div>
      </MaxWidthWrapper>
    </div>
  )
}

