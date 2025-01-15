"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ChevronDown, ChevronUp, Edit, Trash2, Plus } from 'lucide-react'

type Goal = {
  id: string
  title: string
  category: string
  progress: number
  targetDate: string
  status: "ongoing" | "completed" | "pending"
}

const dummyGoals: Goal[] = [
  {
    id: "1",
    title: "Lose 10 pounds",
    category: "Health",
    progress: 60,
    targetDate: "2023-07-01",
    status: "ongoing",
  },
  {
    id: "2",
    title: "Learn React",
    category: "Career",
    progress: 80,
    targetDate: "2023-06-15",
    status: "ongoing",
  },
  {
    id: "3",
    title: "Save $5000",
    category: "Finance",
    progress: 100,
    targetDate: "2023-12-31",
    status: "completed",
  },
]

export function UserGoalsList({ userId }: { userId: string }) {
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null)

  const toggleGoal = (goalId: string) => {
    setExpandedGoal(expandedGoal === goalId ? null : goalId)
  }

  return (
    <div className="space-y-4">
      {dummyGoals.map((goal) => (
        <Card key={goal.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {goal.title}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleGoal(goal.id)}
            >
              {expandedGoal === goal.id ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">{goal.category}</span>
              <span className="text-sm font-medium">{goal.status}</span>
            </div>
            <Progress value={goal.progress} className="mb-2" />
            <div className="flex justify-between items-center text-sm">
              <span>{goal.progress}% complete</span>
              <span>Target: {goal.targetDate}</span>
            </div>
            {expandedGoal === goal.id && (
              <div className="mt-4 space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  <Edit className="mr-2 h-4 w-4" /> Edit Goal
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="mr-2 h-4 w-4" /> Update Progress
                </Button>
                <Button variant="destructive" size="sm" className="w-full">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete Goal
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

