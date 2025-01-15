// "use client"

// import { useState, useTransition } from "react"
// import { zodResolver } from "@hookform/resolvers/zod"
// import { useForm } from "react-hook-form"
// import * as z from "zod"
// import { CalendarIcon, DollarSign } from 'lucide-react'
// import { cn } from "@/lib/utils"
// import { Button } from "@/components/ui/button"
// import { Calendar } from "@/components/ui/calendar"
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card"
// import {
//   Form,
//   FormControl,
//   FormDescription,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from "@/components/ui/form"
// import { Input } from "@/components/ui/input"
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import { Textarea } from "@/components/ui/textarea"
// import { toast } from "sonner"
// import { formDashboardSchema } from "@/schemas"
// import { addExpense } from "@/actions/expenses"



// export function ExpenseForm({ className, userId }: {userId: string; className?: string}) {

//   const [error, setError] = useState<string | undefined>("");
//   const [success, setSuccess] = useState<string | undefined>("");
//   const [isPending, startTransition] = useTransition();

//   const form = useForm<z.infer<typeof formDashboardSchema>>({
//     resolver: zodResolver(formDashboardSchema),
//     defaultValues: {
//       category: "",
//       amount: 0,
//       date: new Date(),
//       description: "",
//     },
//   })

//   function onSubmit(values: z.infer<typeof formDashboardSchema>) {
//     setError("")
//     setSuccess("")

//     const expenseData = {
//       id: crypto.randomUUID(),
//       category: values.category,
//       description: values.description || '',
//       amount: values.amount,
//       userId,
//       date: values.date.toISOString().split("T")[0],
//       budgetId: undefined,
//       tags: undefined,
//     }

//     console.log("Expense data to be submitted:", expenseData);

//     startTransition(async () => {
//       const result = await addExpense(expenseData!)
//     })
//     // toast({
//     //   title: "Expense added",
//     //   description: (
//     //     <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
//     //       <code className="text-white">{JSON.stringify(values, null, 2)}</code>
//     //     </pre>
//     //   ),
//     // })
//     // form.reset()
//   }

//   return (
//     <Card className={cn("w-full", className)}>
//       <CardHeader>
//         <CardTitle>Add New Expense</CardTitle>
//         <CardDescription>Enter the details of your new expense.</CardDescription>
//       </CardHeader>
//       <CardContent>
//         <Form {...form}>
//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
//             <FormField
//               control={form.control}
//               name="category"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Category</FormLabel>
//                   <Select onValueChange={field.onChange} defaultValue={field.value}>
//                     <FormControl>
//                       <SelectTrigger>
//                         <SelectValue placeholder="Select a category" />
//                       </SelectTrigger>
//                     </FormControl>
//                     <SelectContent>
//                       <SelectItem value="food">Food</SelectItem>
//                       <SelectItem value="transport">Transport</SelectItem>
//                       <SelectItem value="entertainment">Entertainment</SelectItem>
//                       <SelectItem value="utilities">Utilities</SelectItem>
//                       <SelectItem value="other">Other</SelectItem>
//                     </SelectContent>
//                   </Select>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <FormField
//               control={form.control}
//               name="amount"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Amount</FormLabel>
//                   <FormControl>
//                     <div className="relative">
//                       <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
//                       <Input placeholder="0.00" {...field} className="pl-8" />
//                     </div>
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <FormField
//               control={form.control}
//               name="date"
//               render={({ field }) => (
//                 <FormItem className="flex flex-col">
//                   <FormLabel>Date of expense</FormLabel>
//                   <Popover>
//                     <PopoverTrigger asChild>
//                       <FormControl>
//                         <Button
//                           variant={"outline"}
//                           className={cn(
//                             "w-full pl-3 text-left font-normal",
//                             !field.value && "text-muted-foreground"
//                           )}
//                         >
//                           {field.value ? (
//                             field.value.toLocaleDateString()
//                           ) : (
//                             <span>Pick a date</span>
//                           )}
//                           <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
//                         </Button>
//                       </FormControl>
//                     </PopoverTrigger>
//                     <PopoverContent className="w-auto p-0" align="start">
//                       <Calendar
//                         mode="single"
//                         selected={field.value}
//                         onSelect={field.onChange}
//                         disabled={(date) =>
//                           date > new Date() || date < new Date("1900-01-01")
//                         }
//                         initialFocus
//                       />
//                     </PopoverContent>
//                   </Popover>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <FormField
//               control={form.control}
//               name="description"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>Description</FormLabel>
//                   <FormControl>
//                     <Textarea
//                       placeholder="Add any additional details about the expense"
//                       className="resize-none"
//                       {...field}
//                     />
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//             <Button type="submit" className="w-full">Add Expense</Button>
//           </form>
//         </Form>
//       </CardContent>
//     </Card>
//   )
// }

