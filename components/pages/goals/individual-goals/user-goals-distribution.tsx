"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const data = [
  { name: 'Health', value: 3 },
  { name: 'Career', value: 2 },
  { name: 'Personal', value: 4 },
  { name: 'Finance', value: 1 },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export function UserGoalsDistribution({ userId }: { userId: string }) {
  return (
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
  )
}

