"use client"

import { getTopBudgetCategories } from "@/actions/budget"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export function UserGoalsDistribution({ userId }: { userId: string }) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter()

  useEffect(() => {
    async function fetchTopcategories() {
      try{
        setLoading(true);
        const result = await getTopBudgetCategories(userId)
        setData(result);
        router.refresh()
      }catch(error) {
      setError((error as Error).message);
    } finally {
    setLoading(false)
    }
  }
  fetchTopcategories();
}, [userId, router])
  return (
    <div className="md:px-0 px-6 ">
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Goals Distribution</CardTitle>
      </CardHeader>
      <CardContent>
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
    </div>
  )
}

