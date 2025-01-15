"use client"

import { useState } from "react"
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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Expense = {
  id: string
  amount: number
  category: string
  date: string
  notes: string
}

const dummyExpenses: Expense[] = [
  { id: "1", amount: 40, category: "Transport", date: "2023-05-01", notes: "Bus fare" },
  { id: "2", amount: 25, category: "Food", date: "2023-05-02", notes: "Lunch" },
  { id: "3", amount: 100, category: "Utilities", date: "2023-05-03", notes: "Electricity bill" },
  { id: "4", amount: 60, category: "Entertainment", date: "2023-05-04", notes: "Movie tickets" },
  { id: "5", amount: 75, category: "Other", date: "2023-05-05", notes: "Gift for friend" },
]

export function ExpenseHistoryTable({ userId }: { userId: string }) {
  const [expenses] = useState<Expense[]>(dummyExpenses)
  const [sortBy, setSortBy] = useState<keyof Expense>("date")
  const [filterCategory, setFilterCategory] = useState<string>("all")

  const sortedExpenses = [...expenses].sort((a, b) => {
    if (a[sortBy] < b[sortBy]) return -1
    if (a[sortBy] > b[sortBy]) return 1
    return 0
  })

  const filteredExpenses = filterCategory === "all"
    ? sortedExpenses
    : sortedExpenses.filter(expense => expense.category === filterCategory)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expense History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex space-x-2 mb-4">
          <Select onValueChange={(value) => setSortBy(value as keyof Expense)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="amount">Amount</SelectItem>
              <SelectItem value="category">Category</SelectItem>
            </SelectContent>
          </Select>
          <Select onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Transport">Transport</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Utilities">Utilities</SelectItem>
              <SelectItem value="Entertainment">Entertainment</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
            {filteredExpenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>${expense.amount.toFixed(2)}</TableCell>
                <TableCell>{expense.category}</TableCell>
                <TableCell>{expense.date}</TableCell>
                <TableCell>{expense.notes}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

