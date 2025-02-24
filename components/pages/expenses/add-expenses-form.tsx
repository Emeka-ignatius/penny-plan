"use client"

import { fetchRemainingBudget } from "@/actions/budget"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { expensesFormSchema } from "@/schemas"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { FaBackward } from "react-icons/fa6"
import { toast } from "sonner"
import * as z from "zod"



export function AddExpenseForm({ userId }: { userId: string }) {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();
  const [categories, setCategories] = useState<{ id: string; category: string }[]>([]);
  const [remainingLimit, setRemainingLimit] = useState<number | null>(null);
  const [isFetchingLimit, setIsFetchingLimit] = useState(false);  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter()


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

 const handleCategoryChange = async (category: string) =>  {
  setIsFetchingLimit(true);
  setRemainingLimit(null);
  const selectedCategory = categories.find((cat) => cat.category === category);
  if (selectedCategory) {
    const result = await fetchRemainingBudget(selectedCategory.id);
    if(result.success && result.remainingLimit) {
      setRemainingLimit(result.remainingLimit);
    } else {
      console.error(result.error);
    }
  }
  setIsFetchingLimit(false)
 };

  const form = useForm<z.infer<typeof expensesFormSchema>>({
    resolver: zodResolver(expensesFormSchema),
    defaultValues: {
      title: '',
      category: "",
      amount: 0,
      notes: "",
      transactionDate: "",
    },
  })

  const onSubmit = (values: z.infer<typeof expensesFormSchema>) => {
    setError("")
    setSuccess("")

    const selectedCategory  = categories.find((cat) => cat.category === values.category);
    if(!selectedCategory?.id) {
      toast.warning("Invalid budget category selected");
      return;
    }

    const expenseData = {
      id: crypto.randomUUID(),
      title: values.title,
      category: values.category,
      description: values.notes || '',
      amount: values.amount,
      userId,
      transactionDate: values.transactionDate,
      budgetId: selectedCategory?.id,
      tags: undefined,
    };

    console.log("Expense data to be submitted:", expenseData);
    startTransition(async () => {
      const result = await addExpense(expenseData!);
      if(result.success){
        setSuccess("Expense added successfully!");
        toast.success('Expense created successfully!')
          form.reset();
          router.refresh()
      } else {
        setError(result.error || "Failed to add expense!")
        toast.error(result.error)
      }
    });
  };

  return (
    <>
    <Card className="max-w-full">
      <CardHeader>
        <CardTitle>Add New Expense</CardTitle>
      </CardHeader>
      <CardContent className="max-w-full">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="items-center w-full justify-center gap-2 space-y-8 grid grid-cols-1 md:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input className="h-12" placeholder="Enter expense title" {...field} />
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
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    handleCategoryChange(value);
                  }} 
                  
                  defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12">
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
                    <Input className="h-12" type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
              <FormItem>
               <FormLabel>Amount left to spend on budget</FormLabel>
              {isFetchingLimit ? (
                 <Skeleton className="h-10 w-full" />
               ) : (
                 <Input className="h-12" type="text" value={remainingLimit !== null ? remainingLimit : "-"} disabled />
               )}
             </FormItem>
            <FormField
              control={form.control}
              name="transactionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Expense Day (Optional)</FormLabel>
                  <FormControl>
                    <Input className="h-12" type="date" {...field} placeholder="Enter the date you made this expense" />
                   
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
             <PlusIcon/> {isPending ? "Adding..." : "Add Expense"}
            </Button>
            
            <Button type="button" variant='outline' className="" asChild>
              <Link href={`/dashboard`}>
             <FaBackward/>  Go Back
             </Link>
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
 </>
  )
}

