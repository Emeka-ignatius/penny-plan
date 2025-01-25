"use client"

import { fetchBudgetProgressDataForAnExpense } from "@/actions/expenses"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {useState, useEffect} from 'react'

type BudgetData = {
  success: boolean;
  message?: string;
  totalBudget?: number;
  spentExpenses?: number;
  progressPercentage?: number;
  daysRemaining?: number;
  remainingAmount?: number;
};

export function BudgetProgressIndicator({ userId }: { userId: string }) {
  const [budgetData, setBudgetData] = useState<BudgetData | undefined>(undefined)

  useEffect(() => {
    async function fetchData() {
      try {
        const progress = await fetchBudgetProgressDataForAnExpense(userId)
        setBudgetData(progress);
        console.log('ProgressStats:', progress)

      } catch (error) {
        console.error("Error fetching budget overview data:", error);
      }
    }
    fetchData()
  },[userId]);

  if(!budgetData) return <div>Loading....</div>;
  const {
    totalBudget = 0,
    spentExpenses = 0,
    progressPercentage = 0,
    daysRemaining = 0,
    remainingAmount = 0,
  } = budgetData;

  
  const progressColor =
  progressPercentage <= 50
    ? "bg-green-500"
    : progressPercentage <= 80
    ? "bg-yellow-500"
    : "bg-red-500";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Progress</CardTitle>
      </CardHeader>
      <CardContent>
      <div className="relative">
          <Progress value={progressPercentage} className={`w-full ${progressColor}`} />
          <div className="absolute top-0 left-0 text-xs px-2 py-3 text-white">
            {progressPercentage.toFixed(1)}%
          </div>
      </div>
      <div className="space-y-4">
        <p className="mt-2 py-6 text-sm text-white">
          <strong>Spent:</strong> ₦{spentExpenses.toFixed(2)} / ₦{totalBudget.toFixed(2)}
        </p>
        </div>
        <p className={` text-sm ${remainingAmount >= 0 ? "text-green-600" : "text-red-600"}`}>
          <strong>
            {remainingAmount >= 0 ? "Remaining" : "Exceeded Budget by"}:
          </strong>{" "}
          ₦{Math.abs(remainingAmount).toFixed(2)}
        </p>
        <p className="mt-1 text-sm text-blue-600">{daysRemaining} days remaining in this budget cycle.</p>
      </CardContent>
    </Card>
  )
}

