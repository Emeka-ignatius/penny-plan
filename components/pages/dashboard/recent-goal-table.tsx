'use client'
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { usePathname, useRouter } from "next/navigation"
import { CreateGoalButton } from "../goals/individual-goals/create-goal-button"
  
type Goal = {
  id: string
  title: string
  category: string
  targetAmount: number
  currentAmount: number
  amountLeft: number
  progress: number
  deadline: string
}
 

export function RecentGoalsTable({goals, className, userId }: { goals: Goal[]; className?: string, userId: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
      <Card className={cn("max-w-full overflow-hidden", className)}>
        <CardHeader>
          <CardTitle>Recent Budget</CardTitle>
        </CardHeader>
        <CardContent className="max-w-full">
          <Table className="overflow-x-auto">
            <TableHeader>
              <TableRow>
                <TableHead>Goal</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Amount Left</TableHead>
                <TableHead className="text-right">Target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody >
            
              {goals.length ? (
              goals.map((goal) => (
                <TableRow key={goal.id}  className="cursor-pointer transition" onClick={() => router.push(`/goals/${goal.id}`)}>
                  <TableCell className="font-medium max-w-full truncate">{goal.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{goal.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={goal.progress} 
                        className="w-full max-w-[60px] md:w-[60px]"
                      />
                      <span className="text-sm text-muted-foreground">
                      {goal.progress}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                  ₦{goal.amountLeft.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                  ₦{goal.targetAmount.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))): (
                <>
                {Array.from({length: 3}).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-10 w-full"/>
                    </TableCell>
                  </TableRow>
                ))}
                </>
              )}
            </TableBody>
          </Table>
        </CardContent>
          {pathname === '/dashboard' && (

        <CardFooter className=" h-10svh">
        <Button type="button" asChild className="  w-full">
          <CreateGoalButton userId={userId} />
        </Button>
        </CardFooter>
          )}
    </Card>
  )
}