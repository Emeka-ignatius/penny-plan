"use client"

import { getTopBudgetCategories } from "@/actions/budget"
import { getOverallTrendProgression, getTrendsComparison } from "@/actions/trends"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { PieChart, Pie, Cell } from 'recharts'
import { BarChart, Bar, Legend } from 'recharts'
import { toast } from "sonner"


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export function DataVisualization() {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallTrend, setOverallTrend] = useState<{ name: string; value: number }[]>([])
  const [trendsComparison, setTrendsComparison] = useState<{ name: string; value: number }[]>([])
  const [error, setError] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTrends, setLoadingTrends] = useState(true);
  const [errorCategories, setErrorCategories] = useState<string | null>(null);
  const [errorTrends, setErrorTrends] = useState<string | null>(null);

  const router = useRouter()

  useEffect(() => {
    async function fetchTrendsData() {
      try {
        setLoadingTrends(true);
        const [trendData, comparisonData] = await Promise.all([
          getOverallTrendProgression(),
          getTrendsComparison(),
        ]);
        setOverallTrend(trendData);
        setTrendsComparison(comparisonData);

        // Check for errors (empty data might indicate a failure)
        if (trendData.length === 0 && comparisonData.length === 0) {
          setErrorTrends("Failed to load trend data. Please try again later.");
          toast.error("Failed to load trend data.");
        }
      } catch (error) {
        console.error("Error fetching trends data:", error);
        setErrorTrends("Failed to load trend data. Please try again later.");
        toast.error("Failed to load trend data.");
      } finally {
        setLoadingTrends(false);
      }
    }

    fetchTrendsData();
  }, []);


  useEffect(() => {
    async function fetchTopCategories() {
      try {
        setLoadingCategories(true);
        const response = await getTopBudgetCategories();
        setData(response);
        if (response.length === 0) {
          setErrorCategories("No budget categories available.");
        }
        router.refresh();
      } catch (error) {
        console.error("Error fetching top categories:", error);
        setErrorCategories("Failed to load budget categories. Please try again later.");
        toast.error("Failed to load budget categories.");
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchTopCategories();
  }, [router]);

  return (
    <div className="grid gap-8 md:grid-cols-2 mb-8">
      {/* Overall Trend Progression (Line Chart) */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Trend Progression</CardTitle>
        </CardHeader>
        <CardContent>
          <SkeletonWrapper isLoading={loadingTrends}>
            {errorTrends ? (
              <div className="text-red-500 text-center">{errorTrends}</div>
            ) : overallTrend.length === 0 ? (
              <div className="text-muted-foreground text-center">No trend data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={overallTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </SkeletonWrapper>
        </CardContent>
      </Card>

      {/* Category Distribution (Pie Chart) */}
      <Card>
        <CardHeader>
          <CardTitle>Category Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <SkeletonWrapper isLoading={loadingCategories}>
            {errorCategories ? (
              <div className="text-red-500 text-center">{errorCategories}</div>
            ) : data.length === 0 ? (
              <div className="text-muted-foreground text-center">No categories available.</div>
            ) : (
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
            )}
          </SkeletonWrapper>
        </CardContent>
      </Card>

      {/* Trends Comparison (Bar Chart) */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Trends Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <SkeletonWrapper isLoading={loadingTrends}>
            {errorTrends ? (
              <div className="text-red-500 text-center">{errorTrends}</div>
            ) : trendsComparison.length === 0 ? (
              <div className="text-muted-foreground text-center">No spending data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trendsComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0088FE" name="Total Spending" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </SkeletonWrapper>
        </CardContent>
      </Card>
    </div>
  );
}

