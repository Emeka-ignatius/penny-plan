"use client"

import { fetchExpenseByCategory } from "@/actions/expenses"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useEffect, useState } from "react"

type Expense = {
  id: string
  amount: number
  category: string
  date: Date
  description: string
}


export function ExpenseHistoryTable({
   userId, 
   expense, 
  }: {
     userId: string
     expense: Expense  
    }) {
  const [expenses, setExpenses] = useState<Expense[]>([expense])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>("all")

  
     useEffect(() => {
      async function loadExpenses() {
        try{
           const result = await fetchExpenseByCategory(expenses[0].id, filterCategory);

           const validateData: Expense[] = result.expenses.map((expense) => ({
            id: expense.id,
            category: expense.category as Expense['category'],
            amount: expense.amount,
            date:  expense.date,
            description: expense.description,
           }));

           setExpenses(validateData)
        } catch (error) {
          setError("failed to fetch expenses")
        } finally {
          setLoading(false)
        }
      }
      loadExpenses
     }, [expenses, filterCategory])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expense History</CardTitle>
      </CardHeader>
      <CardContent>
          <Table>
            <TableCaption>A list of your recent expenses.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((expense) => (   
                  <TableRow key={expense.id}>
                  <TableCell>₦{expense.amount.toFixed(2)}</TableCell>
                  <TableCell>{expense.category}</TableCell>
                  <TableCell>{expense.date.toISOString().split("T")[0]}</TableCell>
                  <TableCell>{expense.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </CardContent>
    </Card>
  )
}

