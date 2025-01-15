"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function BudgetProgressIndicator({ userId }: { userId: string }) {
  // In a real application, you would fetch this data based on the userId
  const totalBudget = 1000
  const spentAmount = 750

  const progressPercentage = (spentAmount / totalBudget) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <Progress value={progressPercentage} className="w-full" />
        <p className="mt-2 text-sm text-gray-600">
          ${spentAmount.toFixed(2)} spent out of ${totalBudget.toFixed(2)}
        </p>
      </CardContent>
    </Card>
  )
}

