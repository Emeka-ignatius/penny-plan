'use client'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"
  import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
  import { Badge } from "@/components/ui/badge"
  import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
  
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
 

export function RecentGoalsTable({goals, className }: { goals: Goal[]; className?: string }) {
  const pathname = usePathname();

  return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle>Recent Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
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
                <TableRow key={goal.id} >
                  <TableCell className="font-medium">{goal.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{goal.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={goal.progress} 
                        className="w-[60px]"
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
                  <div
                    
                    className=" w-full text-center"
                  >
                    No results.
                  </div>
              )}
            </TableBody>
          </Table>
        </CardContent>
          {pathname === '/dashboard' && (

        <CardFooter className="">
        <Button type="button" asChild className=" bottom-0 md:translate-y-48 w-full">
          <Link href='/goals'>Create a budget</Link>
        </Button>
        </CardFooter>
          )}
    </Card>
  )
}