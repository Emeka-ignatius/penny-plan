"use client"

import { getBudgetDetails } from "@/actions/budget"
import { getTopExpenseCategories } from "@/actions/expenses"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

type budget = {
name: string;
expenseCount: number
};

export function PersonalBudgetOverview({ userId, budgetId }: { userId: string; budgetId: string,}) {
  const [budgetDetails, setBudgetDetails ] = useState<{name: string; expenseCount: number} | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const budget = await getBudgetDetails(budgetId)
        setBudgetDetails(budget);
        
        console.log('Budget Name',budget?.name)

        const categories = await getTopExpenseCategories(userId);

        setCategories(categories);
        console.log("Categories:", categories)
      } catch (error) {
        console.error("Error fetching budget overview data:", error);
      } finally {
        setLoading(false);
      }
    }
   fetchData() 
  }, [userId, budgetId]);


  return (
    <SkeletonWrapper isLoading={loading}>
    <Card>
      <CardHeader>
        <CardTitle>Personal Budget Overview</CardTitle>
      </CardHeader>
      <CardContent>
      <div className="mb-4">
          <p><strong>Budget Name:</strong> {budgetDetails?.name}</p>
          <p><strong>Total Expenses:</strong> {budgetDetails?.expenseCount}</p>
        </div>
       
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categories}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
               {categories.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
    </SkeletonWrapper>
  )
}

