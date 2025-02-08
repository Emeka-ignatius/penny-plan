"use client"

import { OnBoarding } from "@/actions/onboarding"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Icons } from "@/components/ui/icons"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import FormError from "../shared/form-erorr"
import FormSuccess from "../shared/form-success"
import Social from "./socials"
import { SignInSchema } from "@/schemas"
import Link from "next/link"
import { toast } from "sonner"
import { redirect } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"


export function SignIn() {
  const [error, setError] = useState<string | undefined>('');
	const [success, setSuccess] = useState<string | undefined>('');
	const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const form = useForm<z.infer<typeof SignInSchema>>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })
  

  const onSubmit = (values: z.infer<typeof SignInSchema>) => {
    setError('');
		setSuccess('');

    startTransition(() => {
      OnBoarding(values).then((data) => {
        setSuccess(data.success);
        if(data.success){
          toast.success( 'Account Created! Check Your Mail To Verify')
          form.reset();
          redirect('/login')
        } else setError(data.error);
        toast.error( 'Something Went Wrong! Try Again!')
      });
    });
 };

 const togglePassword = (field: 'password' | 'confirmPassword') => {
  if (field === 'password') {
    setShowPassword(!showPassword)
  } else {
    setShowConfirmPassword(!showConfirmPassword)
  }
}

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Fullname</FormLabel>
									<FormControl>
										<Input
											{...field}
                      type="text"
											disabled={isPending}
											placeholder='adam perce'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="m@example.com" {...field} disabled={isPending} type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative flex items-center mt-2">
                  <Input type={showPassword ? 'text' : 'password'}
                  {...field} disabled={isPending} placeholder="Enter a secure password"/>
                   <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePassword('password')}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                      </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <div className="relative flex items-center mt-2">
                  <Input type={showConfirmPassword ? 'text' : 'password'} {...field} disabled={isPending}
                  placeholder="Re-type secure password"/>
                  <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePassword('confirmPassword')}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                        
                      </Button>
                      </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormError className="w-full" message={error} />
					<FormSuccess message={success} />
          <Button className="w-full" type="submit" disabled={isPending}>
            {isPending && (
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
            )}
            Sign Up
          </Button>
          <Button variant='link' asChild size='sm' className='font-normal w-full'>
                    <Link href='/login'>
                    {`Already have an account? Login`}
                    </Link>
                </Button>
        </form>
      </Form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
     <Social/>
    </div>
  )
}

