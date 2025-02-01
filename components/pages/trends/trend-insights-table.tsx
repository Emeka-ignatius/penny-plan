"use client"

import { getTrendInsights } from "@/actions/trends"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useEffect, useState } from "react"


export function TrendInsightsTable() {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const [insights, setInsights] = useState<
    { user: string; category: string; progress: string; insight: string }[]
  >([])


  useEffect(() => {
    async function fetchInsights(){
      const data = await getTrendInsights()
      setInsights(data ?? [])
    }
    fetchInsights()
  },[])
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Trend Insights</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User/Category</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Insights</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {insights.map((insight, index) => (
            <TableRow
              key={index}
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

