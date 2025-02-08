'use client'
import React, { useState, useTransition } from 'react'
import Link from "next/link";
import FormError from "../shared/form-erorr";
import FormSuccess from "../shared/form-success";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { z } from "zod";
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Login } from '@/actions/login';
import Social from './socials';
import { LoginSchema } from '@/schemas';
import { Icons } from '../ui/icons';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';





export default function LoginForm() {
    const searchParams = useSearchParams()
    const urlError = searchParams.get('error') === "OAuthAccountNotLinked" 
    ? "Email already in use! Try Another one.."
    : "";
    const callBackUrl = searchParams.get('callBackUrl') ?? undefined
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  

    const form = useForm<z.infer<typeof LoginSchema>>({
        resolver: zodResolver(LoginSchema),
        defaultValues: {
            email: "",
            password: "",
        }
    });

    const onSubmit = (values: z.infer<typeof LoginSchema>)=> {
        setError("");
        setSuccess("");

        startTransition(() => {
            Login(values, callBackUrl)
            .then((data) => {
                if(data?.error) {
                    setError(data?.error)
                    toast.error('Invalid Credentials!', {
                        description: 'Kindly check your email or password'
                    })
                } else if(data?.success){
                    setSuccess(data?.success)
                      toast.success("Successfully Logged In!");
                    form.reset();
                }
            })
        });
    };

    const togglePassword = (field: 'password') => {
        if(field === 'password' ){
            setShowPassword(!showPassword)
        } else {
            setShowConfirmPassword(!showConfirmPassword)
        }
    }
    
  return (
    <div className="space-y-6">
        <Form {...form}>
            <form 
            onSubmit={form.handleSubmit(( onSubmit))}
            className='space-y-4'
            >
                <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                        <Input
                        {...field}
                        disabled={isPending}
                        placeholder='email@example.com'
                        type='email'
                        />
                    </FormControl>
                    <FormMessage/>
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                        <div className='relative flex items-center mt-2'>
                        <Input
                        {...field}
                        disabled={isPending}
                        placeholder='Enter a secure password'
                        type={showPassword ? 'text' : 'password'}
                        />
                        <Button type='button'
                        variant='ghost'
                        size='sm'
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => togglePassword('password')}
                        >
                            {showPassword ? (
                                <EyeOff className='h-4 w-4 text-muted-foreground'/>
                            ): (
                                <Eye className='h-4 w-4 text-muted-foreground'/>
                            )}
                        </Button>
                        </div>
                    </FormControl>
                    <Button asChild size="sm" variant="link" className='px-0 font-normal'>
                        <Link href='reset'>
                        Forgot password?
                        </Link>
                    </Button>
                    <FormMessage/>
                    </FormItem>
                )}
                />
                <FormError className='w-full' message={error || urlError}/>
                <FormSuccess message={success}/>
                <Button 
                type='submit'
                className='w-full '
                disabled={isPending}
                >
                    {isPending && (
                        <Icons.spinner className='mr-2 h-4 w-4 animate-spin'/>
                    )}
                
                {`Login`}
                </Button>
                <Button variant='link' asChild size='sm' className='font-normal w-full'>
                    <Link href='/onboarding'>
                    {`Don't have an account? Sign-Up`}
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
