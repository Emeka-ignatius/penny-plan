"use client"

import { getTopExpenseCategories } from "@/actions/expenses"
import FormError from "@/components/shared/form-erorr"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export function TopCategoriesSummary({ userId }: { userId: string }) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter()

  useEffect(() => {
    async function fetchTopcategories() {
      try{
        setLoading(true);
        const result = await getTopExpenseCategories(userId)
        setData(result);
        router.refresh()
      }catch(error) {
      setError((error as Error).message);
    } finally {
    setLoading(false)
    }
  }
  fetchTopcategories();
}, [router, userId])
if(error) return <FormError className="w-full mx-auto" message={error}/>
  return (
    <>
    <SkeletonWrapper isLoading={loading}>
    <Card className="max-w-full">
      <CardHeader>
        <CardTitle>Top Expense Categories</CardTitle>
      </CardHeader>
      <CardContent className="max-w-full">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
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
    </>
  )
}

