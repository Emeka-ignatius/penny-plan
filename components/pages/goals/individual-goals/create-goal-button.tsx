"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { goalFormSchema } from "@/schemas"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { createBudget } from "@/actions/budget"
import { toast } from "sonner"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Icons } from "@/components/ui/icons"

export function CreateGoalButton({ userId, className }: {userId: string; className?: string}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter()

  const form = useForm<z.infer<typeof goalFormSchema>>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      title: "",
      name: "",
      limit: 0,
      startDate: '',
      endDate: '',
      totalAmount: 0,
    },
  });

  const  onSubmit = (values: z.infer<typeof goalFormSchema>) => {
    setError("")
    setSuccess("")

    const budgetData = {
      id: crypto.randomUUID(),
      title: values.title,
      name: values.name,
      totalAmount: values.totalAmount,
      limit: values.limit,
      startDate: new Date(values.startDate).toISOString(),
      endDate: new Date(values.endDate).toISOString(),
      userId,
    };
      startTransition(async () => {
      const response = await createBudget(budgetData!);
        if (response.success) {
          setSuccess("Budget created successfully!")
          toast.success('Success', {
            description: response.message,
        });
        } else {
          setError(typeof response.error || "Failed to create budget!"),
          toast.error(`${error} Error`,{
            description: response.message || "An error occurred while creating the budget.",
          })
        }
      toast.success("Budget added",{
        description: `Budget for ${values.name} (${values.title}) with a limit of ₦${values.limit} has been added.`,
      });
      form.reset();
      router.refresh()
      
    }
  )}

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">Create New Goal</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Goal</DialogTitle>
          <DialogDescription>
            Set a new goal to track your progress and achievements.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 ">
            <div className="md:grid-cols-2 gap-3 grid">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Monthly Expenses" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter the category for your budget.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Personal Budget" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter a name for your budget.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
         
            <FormField
              control={form.control}
              name="totalAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Budget</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="5000"  {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter the budget limit in dollars.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="limit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Spending Limit</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="5000" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter the budget limit in dollars.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
           
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                  <Input type="date" value={field.value} onChange={(event) => field.onChange(event.target.value)}/>
                  </FormControl>
                  <FormDescription>
                    Select the start date for your goal.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date</FormLabel>
                  <FormControl>
                  <Input type="date" value={field.value} onChange={(event) => field.onChange(event.target.value)}/>
                  </FormControl>
                  <FormDescription>
                    Select the end date for your goal.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            </div>
            <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && (<Icons.spinner className='mr-2 h-4 w-4 animate-spin'/>)} {`Create Goal`}
            </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

