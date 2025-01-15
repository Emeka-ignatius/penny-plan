"use client";

import { startTransition, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { goalFormSchema } from "@/schemas";
import DatePicker from "react-datepicker";
import { createBudget } from "@/actions/budget";
import { Icons } from "@/components/ui/icons";
import { Calendar } from "@/components/ui/calendar";
import { FaCalendar } from "react-icons/fa6";



export function BudgetForm({ userId, className }: {userId: string; className?: string}) {

  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();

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
      startDate: values.startDate,
      endDate: values.endDate,
      userId,
    };
      startTransition(async () => {
      const response = await createBudget(budgetData!);
        if (response.success) {
          setSuccess("Budget created successfully!")
          toast('Success', {
            description: response.message,
        });
        } else {
          setError(typeof response.error || "Failed to create budget!"),
          toast(`${error} Error`,{
            description: response.message || "An error occurred while creating the budget.",
          })
        }
      toast("Budget added",{
        description: `Budget for ${values.name} (${values.title}) with a limit of $${values.limit} has been added.`,
      });
      form.reset();
    }
  )}
  function CustomDatePicker({ value, onClick }: { value?: string; onClick?: () => void }) {
    return (
      <div className="relative">
        <Input
          placeholder="Select date"
          value={value}
          onClick={onClick}
          readOnly
          className="pr-10" // Add padding for the icon
        />
        <FaCalendar
          className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 cursor-pointer text-gray-400"
          onClick={onClick}
        />
      </div>
    );
  }
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle>Create Budget</CardTitle>
        <CardDescription>Plan and manage your budgets effectively.</CardDescription>
      </CardHeader>
      <CardContent>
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
                    <DatePicker 
                    selected={field.value ? new Date(field.value) : null} 
                    onChange={(date) => field.onChange(date?.toISOString() || '')} 
                    customInput={<CustomDatePicker/>}
                    />
                  </FormControl>
                  <FormDescription>
                    Select the start date for your budget.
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
                  <DatePicker selected={field.value ? new Date(field.value) : null} 
                  onChange={(date) => field.onChange(date?.toISOString() || '')} 
                  customInput={<CustomDatePicker/>}
                  />
                  </FormControl>
                  <FormDescription>
                    Select the end date for your budget.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            </div>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && (<Icons.spinner className='mr-2 h-4 w-4 animate-spin'/>)} {`Add Budget`}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

