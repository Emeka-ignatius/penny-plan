"use client"

import { getTopBudgetCategories } from "@/actions/budget"
import { getOverallTrendProgression, getTrendsComparison } from "@/actions/trends"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { PieChart, Pie, Cell } from 'recharts'
import { BarChart, Bar, Legend } from 'recharts'

const lineData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
  { name: 'Jun', value: 700 },
]

const pieData = [
  { name: 'Health', value: 400 },
  { name: 'Career', value: 300 },
  { name: 'Finance', value: 300 },
  { name: 'Personal', value: 200 },
]

const barData = [
  { name: 'Group A', health: 400, career: 300, finance: 200 },
  { name: 'Group B', health: 300, career: 400, finance: 300 },
  { name: 'Group C', health: 200, career: 300, finance: 400 },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export function DataVisualization() {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallTrend, setOverallTrend] = useState<{ name: string; value: number }[]>([])
  const [trendsComparison, setTrendsComparison] = useState<{ name: string; value: number }[]>([])
  const [error, setError] = useState("");
  const router = useRouter()

  useEffect(() => {
    async function fetchData() {
      const trendData = await getOverallTrendProgression()
      const comparisonData = await getTrendsComparison()
      setOverallTrend(trendData)
      setTrendsComparison(comparisonData)
    }
    fetchData()
  }, [])


  useEffect(() => {
    async function fetchTopcategories() {
      try {
        setLoading(true)
        const response = await getTopBudgetCategories()
        setData(response);
        router.refresh()
      }catch(error) {
      setError((error as Error).message);
    } finally {
    setLoading(false)
      }
      
    }
    fetchTopcategories();
  }, [router])
  return (
    <div className="grid gap-8 md:grid-cols-2 mb-8">
      <Card>
        <CardHeader>
          <CardTitle>Overall Trend Progression</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendsComparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Category Distribution</CardTitle>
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
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Trends Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
          <BarChart data={trendsComparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

