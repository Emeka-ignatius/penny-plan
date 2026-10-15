import { z } from "zod";

export const SignInSchema = z.object({
  name: z.string({
    message: 'Please enter your fullname'
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string()
  .min(8, {
    message: "Password must be at least 8 characters long.",
    
  })
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Password must contain at least one uppercase letter, one lowercase letter, and one number"
  ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
export const LoginSchema = z.object({
	email: z.string().email({
		message: 'Email is required',
	}),
    password: z.string().min(8, {
        message: "Password must be at least 8 characters long.",
      })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
})
export const expensesFormSchema = z.object({
  title: z.string({
    required_error: 'Please enter a title.',
  }).min(1, 'Title must not be empty.'),
  category: z.string({
    required_error: "Please select a category.",
  }),
  amount: z.coerce.number().positive({
    message: "Amount must be a positive number.",
  }),
  transactionDate: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  budgetId: z.string().optional(),
})
export const goalFormSchema = z.object({
  title: z.string().min(2, {
    message: "Category must be at least 2 characters.",
  }),
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  totalAmount: z.coerce.number().positive({
    message: "Amount must be a positive number.",
  }),
  limit: z.coerce.number().positive({
    message: "Limit must be a positive number.",
  }),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Start date must be a valid date.",
  }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "End date must be a valid date.",
  }),
});
// export const formDashboardSchema = z.object({
//   title: z.string().optional(),
//   category: z.string({
//     required_error: "Please select a category.",
//   }),
//   amount: z.coerce
//     .number()
//     .min(0.01, { message: "Amount must be greater than 0." }),
//   date: z.date({
//     required_error: "A date of expense is required.",
//   }),
//   description: z.string().optional(),
//   budgetId: z.string().optional(),
// })