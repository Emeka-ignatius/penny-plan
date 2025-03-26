"use client";

import { getMonthlyExpenses } from "@/actions/stats";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function Analytics({ className }: React.ComponentProps<"div">) {
  const [data, setData] = useState<{ name: string; total: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const {data: session, status} = useSession();

  useEffect(() => {
    async function fetchData() {
      if(status === "loading") return;
      if(!session?.user.id){
        console.error("No userId found")
        setLoading(false);
        return;
      }

      const userId = session.user.id;
      const response = await getMonthlyExpenses(userId);
      if (response.success && response.data) {
        setData(response.data);
      } else {
        console.error(response.error);
      }
      setLoading(false);
    }
    fetchData();
  }, [status, session]);

  return (
    <Card className={cn("max-w-full", className)}>
      <CardHeader>
        <CardTitle>Monthly Expenses</CardTitle>
        <CardDescription>Your expense trend over the past year.</CardDescription>
      </CardHeader>
      <CardContent className="max-w-full p-4">
        {loading ? (
          <div className="w-full h-[350px] flex flex-col justify-end">
                       {/* Skeleton for the chart area */}
                       <div className="flex items-end h-[300px] space-x-4">
                         {/* Simulate 12 bars for 12 months */}
                         {Array.from({ length: 12 }).map((_, index) => (
                          <Skeleton
                            key={index}
                            className={cn(
                              "w-8 rounded-t-md",
                              // Vary the height to mimic a bar chart
                              index % 2 === 0 ? "h-40" : index % 3 === 0 ? "h-60" : "h-20"
                            )}
                          />
                        ))}
                      </div>
                      {/* Skeleton for X-axis labels */}
                      <div className="flex justify-between mt-2">
                        {Array.from({ length: 12 }).map((_, index) => (
                          <Skeleton key={index} className="w-8 h-4" />
                        ))}
                      </div>
                      {/* Skeleton for Y-axis (on the left) */}
                      <div className="absolute left-0 top-0 h-[300px] flex flex-col justify-between">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Skeleton key={index} className="w-6 h-3" />
                        ))}
                      </div>
                    </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#888888" fontSize={12}  tickLine={false} axisLine={false} angle={-45} height={60} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₦${value}`}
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
