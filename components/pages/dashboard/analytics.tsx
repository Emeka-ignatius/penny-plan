"use client";

import { getMonthlyExpenses } from "@/actions/stats";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function Analytics({ className }: React.ComponentProps<"div">) {
  const [data, setData] = useState<{ name: string; total: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const response = await getMonthlyExpenses();
      if (response.success && response.data) {
        setData(response.data);
      } else {
        console.error(response.error);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <Card className={cn("max-w-full", className)}>
      <CardHeader>
        <CardTitle>Monthly Expenses</CardTitle>
        <CardDescription>Your expense trend over the past year.</CardDescription>
      </CardHeader>
      <CardContent className="max-w-full p-4">
        {loading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#888888" fontSize={12}  tickLine={false} axisLine={false} angle={-45} height={60} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip cursor={{ fill: "rgba(0, 0, 0, 0.1)" }} contentStyle={{ background: "white", border: "1px solid #ccc" }} labelStyle={{ color: 'blue', fontWeight: "bold" }} />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
