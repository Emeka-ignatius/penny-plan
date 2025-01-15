"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"

const insights = [
  { id: 1, user: "John Doe", category: "Health", progress: "75%", insight: "Improved by 30% this month" },
  { id: 2, user: "Jane Smith", category: "Career", progress: "60%", insight: "Consistent growth over 3 months" },
  { id: 3, user: "Bob Johnson", category: "Finance", progress: "90%", insight: "Exceeded savings goal by 15%" },
  { id: 4, user: "Alice Brown", category: "Personal", progress: "40%", insight: "Slight decline in activity" },
  { id: 5, user: "Charlie Wilson", category: "Health", progress: "80%", insight: "Achieved personal best this week" },
]

export function TrendInsightsTable() {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Trend Insights</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User/Category</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Insights</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {insights.map((insight, index) => (
            <TableRow
              key={insight.id}
              className={index % 2 === 0 ? "bg-muted/50" : ""}
              onMouseEnter={() => setHoveredRow(index)}
              onMouseLeave={() => setHoveredRow(null)}
            >
              <TableCell>
                <div>{insight.user}</div>
                <div className="text-sm text-muted-foreground">{insight.category}</div>
              </TableCell>
              <TableCell>{insight.progress}</TableCell>
              <TableCell>{insight.insight}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  className={`transition-opacity duration-200 ${
                    hoveredRow === index ? "opacity-100" : "opacity-0"
                  }`}
                >
                  View Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

