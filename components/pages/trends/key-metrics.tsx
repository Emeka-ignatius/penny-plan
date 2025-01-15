import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Award, BarChart2 } from 'lucide-react'

const metrics = [
  {
    title: "Total Trends Tracked",
    value: "1,234",
    icon: TrendingUp,
    color: "text-blue-500",
  },
  {
    title: "Best-Performing Category",
    value: "Health",
    icon: Award,
    color: "text-green-500",
  },
  {
    title: "Recent Growth",
    value: "+15%",
    icon: BarChart2,
    color: "text-purple-500",
  },
]

export function KeyMetrics() {
  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {metric.title}
            </CardTitle>
            <metric.icon className={`h-4 w-4 ${metric.color}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${metric.color}`}>{metric.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

