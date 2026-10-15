'use client'
import { getAllBudgetStats } from "@/actions/stats"
import { Card, CardContent } from "@/components/ui/card"
import { Target, Clock, CheckCircle, HourglassIcon } from 'lucide-react'
import { useEffect, useState } from "react"


export function UserGoalsOverview({ userId }: { userId: string }) {
  const [statstics, setStatistics] = useState([
    { title: "Total Goals 🔒", value: 0, icon: Target },
    { title: "Ongoing 🔒", value: 0, icon: Clock },
    { title: "Completed 🔒", value: 0, icon: CheckCircle },
    { title: "Pending 🔒", value: 0, icon: HourglassIcon },
  ])

 

  useEffect(() => {
    async function loadTopBudgets() {
      const response = await getAllBudgetStats(userId)
      if (response.success) {
        setStatistics([
          {title: 'Total Goals 🎯', value: response.data?.totalGoals ?? 0 ,icon: Target},
          {title: 'Completed 🎉', value: response.data?.completedGoals ?? 0 ,icon: CheckCircle},
          {title: 'Ongoing 🚀', value: response.data?.ongoingGoals ?? 0 ,icon: Clock},
          {title: 'Pending 🔒', value: response.data?.pendingGoals ?? 0 ,icon: HourglassIcon},
        ]);
      } else {
        console.error(response.message)
      }
    }
    loadTopBudgets();

   
  }, [userId]);

  return (
    <div className="grid gap-2 md:gap-4 px-4  md:grid-cols-4 mb-8">
      
      {statstics.map((stat) => (
        <Card key={stat.title} className="max-w-full">
          <CardContent className="flex flex-col items-center justify-center p-4 md:p-6">
            <stat.icon className="h-8 w-8 dark:text-orange-700 mb-2" />
            <h3 className="text-xl font-medium text-muted-foreground mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
      
    </div>
  )
}

