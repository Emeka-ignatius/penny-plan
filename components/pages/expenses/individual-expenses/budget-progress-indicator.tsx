"use client"

import { fetchBudgetProgressDataForAnExpense } from "@/actions/expenses"
import FormError from "@/components/shared/form-erorr"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {useState, useEffect} from 'react'
import { toast } from "sonner"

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const progress = await fetchBudgetProgressDataForAnExpense(userId)
        if(!progress || !progress.success) {
          toast.error(progress.message ||  'Failed to fetch budget data' )
        }
        setBudgetData(progress);
        console.log('ProgressStats:', progress)

      } catch (error) {
        setError ((error as Error).message)
        console.error("Error fetching budget overview data:", error);
      } finally{
        setLoading(false);
      }
    }
    fetchData()
  },[userId]);

  if (error) return <FormError className="w-full mx-auto" message={error} />;


  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Progress</CardTitle>
      </CardHeader>
      <CardContent>
      {budgetData ? (
            <>
              <div className="relative">
                <Progress
                  value={budgetData.progressPercentage ?? 0}
                  className={`w-full ${
                    budgetData.progressPercentage! <= 50
                      ? "bg-green-500"
                      : budgetData.progressPercentage! <= 80
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                />
                <div className="absolute top-0 left-0 text-xs px-2 py-3 text-white">
                  {budgetData.progressPercentage?.toFixed() ?? 0}%
                </div>
              </div>
              <div className="space-y-4">
                <p className="mt-2 py-6 text-sm text-white">
                  <strong>Spent:</strong> ₦{budgetData.spentExpenses?.toFixed(2) ?? "0.00"} / ₦
                  {budgetData.totalBudget?.toFixed(2) ?? "0.00"}
                </p>
              </div>
              <p
                className={` text-sm ${
                  budgetData.remainingAmount! >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                <strong>
                  {budgetData.remainingAmount! >= 0 ? "Remaining" : "Exceeded Budget by"}:
                </strong>{" "}
                ₦{Math.abs(budgetData.remainingAmount ?? 0).toFixed(2)}
              </p>
              <p className="mt-1 text-sm text-blue-600">
                {budgetData.daysRemaining?.toFixed() ?? 0} days remaining in this budget cycle.
              </p>
            </>
          ) : (
            
            <p className="text-sm text-gray-500">No budget data available.</p>
          )}
        </CardContent>
    </Card>
  )
}

