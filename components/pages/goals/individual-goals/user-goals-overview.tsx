import { Card, CardContent } from "@/components/ui/card"
import { Target, Clock, CheckCircle, HourglassIcon } from 'lucide-react'

const stats = [
  { title: "Total Goals", value: 10, icon: Target },
  { title: "Ongoing", value: 5, icon: Clock },
  { title: "Completed", value: 3, icon: CheckCircle },
  { title: "Pending", value: 2, icon: HourglassIcon },
]

export function UserGoalsOverview({ userId }: { userId: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-4 mb-8">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <stat.icon className="h-8 w-8 text-primary mb-2" />
            <h3 className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

