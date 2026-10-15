'use client'
import { fetchTrendMetrics } from "@/actions/trends";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Award, BarChart2 } from 'lucide-react'
import { useEffect, useState } from "react";

type MetricsData = {
  totalTrendsTracked: number;
  bestPerformingCategory: string;
  recentGrowth: string;
}


export function KeyMetrics() {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    async function getMetrics() {
      try {
        const data = await fetchTrendMetrics();
        setMetrics(data);
      } catch (error) {
        console.error("Error fetching trend metrics:", error);
      } finally {
        setLoading(false);
      }
    }

    getMetrics();
  }, []);

  const metricItems = [
    {
      title: "Total Trends Tracked",
      value: metrics?.totalTrendsTracked.toLocaleString() || "0",
      icon: TrendingUp,
      color: "text-blue-500",
    },
    {
      title: "Best-Performing Category",
      value: metrics?.bestPerformingCategory || "N/A",
      icon: Award,
      color: "text-green-500",
    },
    {
      title: "Recent Growth",
      value: `${metrics?.recentGrowth}%`,
      icon: BarChart2,
      color: "text-purple-500",
    },
  ];
  
  return (
    <>
    <h1 className="text-primary text-xl md:text-2xl font-bold mb-8">Trends Overview</h1>
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      {metricItems.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {metric.title}
            </CardTitle>
            <metric.icon className={`h-4 w-4 ${metric.color}`} />
          </CardHeader>
          <CardContent>
          <SkeletonWrapper isLoading={loading}>
            <div className={`text-2xl font-bold ${metric.color}`}>{metric.value}</div>
        </SkeletonWrapper>
          </CardContent>
        </Card>
      ))}
    </div>
      </>
  )
}

