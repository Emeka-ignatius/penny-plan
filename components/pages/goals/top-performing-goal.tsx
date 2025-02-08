"use client"

import { fetchTopPerformingBudget } from "@/actions/budget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface Goal {
  id: string;
  name: string;
  completionRate: number;
}


export function TopPerformingGoals( {userId}: {userId: string}) {
  const [data, setData] = useState<Goal[]>([]);

  useEffect(() => {
    async function loadTopGoals() {
      const response = await fetchTopPerformingBudget(userId);
    if(response.success){
      setData(response.data);
    } else {
      console.error(response.message)
    }
    }
    loadTopGoals();
  }, [userId]);

  return (
    <div className="px-6 md:px-0">
    <Card>
      <CardHeader>
        <CardTitle>Top-Performing Goals</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[0, 100]} />
            <YAxis dataKey="name" type="category" />
            <Tooltip />
            <Bar dataKey="completionRate" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
    </div>
  )
}

