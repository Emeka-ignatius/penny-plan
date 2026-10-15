"use client";

import { getTrendInsights } from "@/actions/trends";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function TrendInsightsTable({ className }: React.ComponentProps<"div">) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [insights, setInsights] = useState<
    { user: string; progress: string; insight: string; financialStatus?: string; remainingBalance?: string }[]
  >([]);

  useEffect(() => {
    async function fetchInsights() {
      const data = await getTrendInsights();
      setInsights(data ?? []);
    }
    fetchInsights();
  }, []);

  // Define color classes based on progress
  const getProgressColorClass = (progress: string) => {
    switch (progress) {
      case "High":
        return "bg-green-100 text-green-800 border-green-300"; // Green for success
      case "Critical":
        return "bg-red-100 text-red-800 border-red-300"; // Red for critical
      case "Low":
        return "bg-yellow-200 text-yellow-800 border-yellow-300"; // Light yellow for low
      case "Moderate":
        return "bg-blue-100 text-blue-800 border-blue-300"; // Blue for moderate (optional, for clarity)
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"; // Default for unknown states
    }
  };

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Trend Insights</h2>
      <Table className={cn("max-w-full", className)}>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Financial Status</TableHead>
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
              </TableCell>
              <TableCell>{insight.financialStatus || "N/A"}</TableCell>
              <TableCell
                className={cn(
                  "  p-2 font-medium",
                  getProgressColorClass(insight.progress)
                )}
              >
                {insight.progress}
              </TableCell>
              <TableCell>{insight.insight}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}