"use client"
import { fetchRemainingBudget } from "@/actions/budget"
import { categorizeExpense } from "@/actions/categorize-expense"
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
import { useCallback, useEffect, useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { FaBackward } from "react-icons/fa6"
import { toast } from "sonner"
import debounce from "lodash/debounce";
import * as z from "zod"
import { logFeedback } from "@/actions/feedback"
import { suggestAmounts } from "@/actions/suggest-amount"



export function AddExpenseForm({ userId,preSelectedCategory,budgetId }: { userId: string, preSelectedCategory?: string, budgetId?: string }) {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();
  const [categories, setCategories] = useState<{ id: string; category: string }[]>([]);
  const [remainingLimit, setRemainingLimit] = useState<number | null>(null);
  const [isFetchingLimit, setIsFetchingLimit] = useState(false);  
  const [isLoading, setIsLoading] = useState(true);
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedAmounts, setSuggestedAmounts] = useState<number[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const router = useRouter()

  const form = useForm<z.infer<typeof expensesFormSchema>>({
    resolver: zodResolver(expensesFormSchema),
    defaultValues: {
      title: '',
      category: preSelectedCategory || "",
      amount: 0,
      notes: "",
      transactionDate: "",
    },
  })

  useEffect (() => {
    const fetchCategories = async () => {
      const result = await fetchUserCategories(userId);
      if(result.success && result.titles) {
        const formattedCategpories = result.titles.map((budget) => ({
          id: budget.id,
          category: budget.title,
        }))
        setCategories(formattedCategpories);

        if(preSelectedCategory && budgetId) {
          const selectedCategory = formattedCategpories.find(
            (cat) => cat.category === preSelectedCategory
          );
          if(selectedCategory) {
            form.setValue("category", preSelectedCategory, {shouldValidate: true, shouldDirty: true})
            setIsFetchingLimit(true);
            const result = await fetchRemainingBudget(budgetId);
            if (result.success && result.remainingLimit !== undefined) {
              setRemainingLimit(result.remainingLimit);
            } else {
              toast.error("Failed to fetch remaining budget limit");
            }
            setIsFetchingLimit(false);

            setIsFetchingSuggestions(true);
            const amountSuggestions = await suggestAmounts(userId, preSelectedCategory);
            if (amountSuggestions.success) {
              setSuggestedAmounts(amountSuggestions.suggestions);
            } else {
              setSuggestedAmounts([]);
            }
            setIsFetchingSuggestions(false);
          }

        }
      }
      setIsLoading(false);
    };
    fetchCategories();
  }, [userId,preSelectedCategory, budgetId, form]);

  
  const handleCategoryChange = async (category: string) =>  {
  setIsFetchingLimit(true);
  setRemainingLimit(null);
  const selectedCategory = categories.find((cat) => cat.category === category);
  if (selectedCategory) {
    const result = await fetchRemainingBudget(selectedCategory.id);
    if(result.success && result.remainingLimit) {
      setRemainingLimit(result.remainingLimit);
    } else {
        toast.error("Failed to fetch remaining budget limit");
    }

    setIsFetchingSuggestions(true);
      const amountSuggestions = await suggestAmounts(userId, category);
      if (amountSuggestions.success) {
        setSuggestedAmounts(amountSuggestions.suggestions);
      } else {
        setSuggestedAmounts([]);
      }
      setIsFetchingSuggestions(false)
  }
  setIsFetchingLimit(false)
 };


 

  const suggestCategory = useCallback(
    debounce(async (description: string) => {
      console.log("Suggesting category for:", description);
      if (description.trim().length < 3) {
        setSuggestedCategory(null)
        return;
      }
      setIsSuggesting(true);
        const category = await categorizeExpense(description, userId);
        setIsSuggesting(false);
        if (category.includes("API request failed") || category === "No budget with category name. Create One!") {
          setSuggestedCategory("Unable to suggest a category");
        } else {
        setSuggestedCategory(category);
        // Auto-set category if it matches a user-defined category
        // if (categories.find((cat) => cat.category === category)) {
        //   form.setValue("category", category);
        // }
      }
    }, 500), // 500ms delay
    [categories, form, userId] 
  );


  const handleFeedback = async (suggestedCategory: string, isCorrect: boolean) => {
    const description = form.getValues("title") || form.getValues("notes") || "Feedback description";
    await logFeedback(description, suggestedCategory, isCorrect, userId);
    toast.success("Thank you for your feedback!");

    if(isCorrect) {

      if (categories.some((cat) => cat.category.toLowerCase()  === suggestedCategory.toLowerCase())) {
        form.setValue("category", suggestedCategory, {shouldValidate: true, shouldDirty: true});
        await handleCategoryChange(suggestedCategory);
      } else {
        toast.warning("Suggested category not found in your budget categories");
      }
    } else {
      form.setValue("category", "", {shouldValidate: true, shouldDirty: true});
      setRemainingLimit(null);
      setSuggestedAmounts([])
      toast.info("Please select a category manually");
    }
  };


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
          form.reset({
            title: "",
            category: "",
            amount: 0,
            notes: "",
            transactionDate: "",
          });
          setRemainingLimit(null);
          setSuggestedCategory(null);
          setSuggestedAmounts([]);
          setIsSuggesting(false);
          setIsFetchingSuggestions(false);
          router.refresh();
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
                  <Input className="h-12" placeholder="Enter expense title" {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    suggestCategory(e.target.value); 
                    
                  }}
                  />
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
                  
                  value={field.value}>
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
                  {isSuggesting ? (
                    <p className="text-sm text-muted-foreground">Suggesting...</p>
                  ) : suggestedCategory && !isSuggesting && (
                    <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium">
                        AI Suggestion: {suggestedCategory}
                      </span>
                    </p>
                    <button
                    type="button"
                      onClick={() => handleFeedback(suggestedCategory, true)}
                      className="text-green-500 m-0 bg-transparent hover:bg-inherit hover:text-green-700"
                    >
                      👍
                    </button>
                    <button
                    type="button"

                      onClick={() => handleFeedback(suggestedCategory, false)}
                      className="text-red-500 m-0 bg-transparent hover:bg-inherit hover:text-red-700"
                    >
                      👎
                    </button>
                  </div>
                  )}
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
                    <Input className="h-12" 
                     type="number"
                     placeholder="0.00" 
                    {...field}
                    />
                  </FormControl>
                  {form.getValues("category") && (
                    <div className="mt-2">
                      <p className="text-sm text-muted-foreground mb-1">Suggested Amounts:</p>
                      {isFetchingSuggestions ? (
                        <div className="flex gap-2">
                          <Skeleton className="h-8 w-16 rounded-full" />
                          <Skeleton className="h-8 w-16 rounded-full" />
                          <Skeleton className="h-8 w-16 rounded-full" />
                        </div>
                      ) : suggestedAmounts.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {suggestedAmounts.map((amount, index) => (
                            <button
                              key={index}
                              type="button"
                              className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium hover:bg-blue-200 transition-colors"
                              onClick={() => {
                                form.setValue("amount", amount, { shouldValidate: true, shouldDirty: true });
                              }}
                            >
                              ₦{amount.toFixed(2)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No suggestions available.</p>
                      )}
                    </div>
                  )}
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
                    <Textarea placeholder="Add any additional details..." {...field} 
                    onChange={(e) => {
                      field.onChange(e);
                      suggestCategory(e.target.value); 
                    }}
                    />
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

