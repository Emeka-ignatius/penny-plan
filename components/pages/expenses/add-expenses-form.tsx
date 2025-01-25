"use client"

import { addExpense } from "@/actions/expenses"
import { fetchUserCategories } from "@/actions/stats"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { expensesFormSchema } from "@/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"



export function AddExpenseForm({ userId }: { userId: string }) {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();
  const [categories, setCategories] = useState<{ id: string; category: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect (() => {
    const fetchCategories = async () => {
      const result = await fetchUserCategories(userId);
      if(result.success && result.titles) {
        const formattedCategpories = result.titles.map((budget) => ({
          id: budget.id,
          category: budget.title,
        }))
        setCategories(formattedCategpories);
      } else {
        console.error(result.error);
      }
      setIsLoading(false);
    };
    fetchCategories();
  }, [userId]);

  const form = useForm<z.infer<typeof expensesFormSchema>>({
    resolver: zodResolver(expensesFormSchema),
    defaultValues: {
      title: '',
      category: "",
      amount: 0,
      notes: "",
    },
  })

  const onSubmit = (values: z.infer<typeof expensesFormSchema>) => {
    setError("")
    setSuccess("")

    const selectedCategory  = categories.find((cat) => cat.category === values.category);
    const expenseData = {
      id: crypto.randomUUID(),
      title: values.title,
      category: values.category,
      description: values.notes || '',
      amount: values.amount,
      userId,
      budgetId: selectedCategory?.id,
      tags: undefined,
    };

    console.log("Expense data to be submitted:", expenseData);
    startTransition(async () => {
      const result = await addExpense(expenseData!);
      if(result.success){
        setSuccess("Expense added successfully!");
        toast.success('Expense created successfully!')
        setTimeout(() => {
          form.reset();
        }, 1000);
      } else {
        setError(result.error || "Failed to add expense!")
        toast.error(`${result.error}`)
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Enter expense title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoading ? (
                        <SelectItem value="loading" disabled>Loading categories..</SelectItem>
                      ) : categories.length > 0 ? (
                        categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.category}>
                         {cat.category}
                         </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no_categories" disabled>No categories available</SelectItem>
                      )}
                      
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Add any additional details..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isPending}>
              {isPending ? "Adding..." : "Add Expense"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

