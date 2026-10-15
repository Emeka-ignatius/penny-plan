'use client'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getAllBudgetStats } from "@/actions/stats"
import { CheckCircle, Clock, Target } from 'lucide-react'
import { useEffect, useState } from "react"


export function GoalsOverview({userId}: {userId: string}) {
  const [stats, setStats] = useState([
    { title: "Total Goals", value: 0, icon: Target },
    { title: "Ongoing Goals", value: 0, icon: Clock },
    { title: "Completed Goals", value: 0, icon: CheckCircle },
  ])

  useEffect(() => {
    async function loadTopGoals() {
      const response = await getAllBudgetStats(userId)
      if(response.success) {
        setStats([
          {title: 'Total Goals', value: response.data?.totalGoals ?? 0, icon: Target },
          {title: 'Ongoing Goals', value: response.data?.ongoingGoals ?? 0, icon: Clock },
          {title: 'Completed Goals', value: response.data?.completedGoals ?? 0, icon: CheckCircle },
        ]);
      } else {
        console.error(response.message)
      }
    }
    loadTopGoals();
  }, [userId]);

  return (
    <div className="grid gap-2 md:gap-4 max-w-full md:grid-cols-3 mb-8">
      {stats.map((stat) => (
        <Card key={stat.title} className="max-w-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xl font-medium text-muted-foreground mb-1">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-8 w-8 dark:text-orange-700 mb-2 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

