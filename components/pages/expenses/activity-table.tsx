'use client'
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
  import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useEffect, useState } from "react";
import { getRecentActivities } from "@/actions/activity";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";
  

  
  export function ActivityTable() {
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

    fetchActivities();
  }, []);
    return (
      <>
      <SkeletonWrapper isLoading={loading}>  
      <Card className="max-w-full">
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
            {activities.map((activity, index) => (
              <TableRow key={index}>
                <TableCell className="truncate">{activity.user}</TableCell>
                <TableCell className="truncate">{activity.description}</TableCell>
                <TableCell className="truncate">{activity.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
    </SkeletonWrapper>
    </>
    
    )
  }
  
  