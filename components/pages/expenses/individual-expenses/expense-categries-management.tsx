"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Category = {
  id: string
  name: string
}

export function ExpenseCategoriesManagement({ userId }: { userId: string }) {
  const [categories, setCategories] = useState<Category[]>([
    { id: "1", name: "Food" },
    { id: "2", name: "Transport" },
    { id: "3", name: "Entertainment" },
    { id: "4", name: "Utilities" },
  ])
  const [newCategory, setNewCategory] = useState("")

  const addCategory = () => {
    if (newCategory.trim() !== "") {
      setCategories([...categories, { id: String(categories.length + 1), name: newCategory }])
      setNewCategory("")
    }
  }

  const deleteCategory = (id: string) => {
    setCategories(categories.filter(category => category.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expense Categories Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex space-x-2 mb-4">
          <Input
            placeholder="New category name"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <Button onClick={addCategory}>Add Category</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category Name</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>{category.name}</TableCell>
                <TableCell>
                  <Button variant="destructive" onClick={() => deleteCategory(category.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

