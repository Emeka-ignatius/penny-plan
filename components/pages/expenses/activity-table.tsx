"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getRecentActivities } from "@/actions/activity";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";

export function ActivityTable({
  className,
  initialActivities,
}: {
  className: string;
  initialActivities?: { user: string; description: string; date: string }[];
}) {
  const [activities, setActivities] = useState<
    { user: string; description: string; date: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchActivities() {
      try {
        setLoading(true);
        const result = await getRecentActivities();
        setActivities(result);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }

    if (initialActivities) {
      setActivities(initialActivities);
      setLoading(false);
    } else {
      fetchActivities();
    }
  }, [initialActivities]);

  return (
    <>
      <Card className={cn("max-w-full", className)}>
        <CardHeader>
          <CardTitle>Recent Platform Activity</CardTitle>
        </CardHeader>
        <CardContent className="max-w-full">
          <Table className="overflow-x-auto">
            <TableCaption>A list of recent platform activities.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Show actual data or "No recent activities" when not loading */}
              {!loading && activities.length > 0 ? (
                activities.map((activity, index) => (
                  <TableRow key={index}>
                    <TableCell className="truncate">{activity.user}</TableCell>
                    <TableCell className="truncate">
                      {activity.description}
                    </TableCell>
                    <TableCell className="truncate">{activity.date}</TableCell>
                  </TableRow>
                ))
              ) : !loading ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center text-muted-foreground"
                  >
                    No recent activities.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {error && <p className="text-red-500 text-center">{error}</p>}
    </>
  );
}