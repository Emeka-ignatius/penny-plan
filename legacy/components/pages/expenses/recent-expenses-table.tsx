'use client'
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";


  export function RecentExpensesTable({expenses}: {expenses: any[]}) {

    const router = useRouter();

    const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Adjust this as needed
  const totalPages = Math.ceil(expenses.length / itemsPerPage);
  
  // Slice the goals based on currentPage
  const paginatedGoals = expenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handlers for pagination buttons
  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };
  
  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
    if(!expenses.length) {
      return(
      <div className="justify-center grid items-center ">
        <p className="font-normal text-center  text-xl">No recent expenses found.</p>
      </div> 

      )
    }

    return (
      <>
      <Card className="max-w-full">
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent className="max-w-full p-2">
          <Table className="overflow-x-auto">
            <TableCaption>Your list of recent expenses.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedGoals.map((expense) => (
                <TableRow key={expense.id} className="cursor-pointer" 
                onClick={() => router.push(`/expenses/${expense.id}`)}>
                  <TableCell className="truncate">{expense.title}</TableCell>
                  <TableCell className="truncate">₦{expense.amount.toFixed(2)}</TableCell>
                  <TableCell className="truncate">{expense.category}</TableCell>
                  <TableCell className="truncate">{format(new Date(expense.date), 'yyyy-MM-dd HH:mm:ss')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <div className="space-x-1 py-4 max-w-full">
          <div className=" flex  items-end space-x-1">
          <Button variant='outline' size='sm' disabled={currentPage === 1} onClick={handlePrevious}>
            Previous
          </Button>
          <Button variant='outline' size='sm' disabled={currentPage === totalPages || totalPages === 0} onClick={handleNext}>
            Next
          </Button>
        </div>
        </div>
          </Table>
        </CardContent>
      </Card>
      </>
    )
  }
  
  