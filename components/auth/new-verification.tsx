'use client'

import { useSearchParams, useRouter } from "next/navigation";
import { BeatLoader } from 'react-spinners';
import { useCallback, useEffect, useState } from "react";

import { newVerification } from "@/actions/new-verification";
import FormSuccess from "../shared/form-success";
import FormError from "../shared/form-erorr";
import { Card, CardFooter, CardHeader } from "../ui/card";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import Link from "next/link";

export default function NewVerificationForm() {

  const [error, setError] = useState<string | undefined> ();
  const [success, setSuccess] = useState<string | undefined> ();

  const searchParams = useSearchParams();
  const router = useRouter(); 
  const token = searchParams.get("token");

  const onSubmit = useCallback(() => {
    if (success || error) return;

    if (!token) {
    setError("Missing Token")
    return;
    }
    newVerification(token)
    .then((data) => {
      if (data.success) {
        setSuccess(data.success);
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else{
        setError(data.error || "Verification failed!")
      }
    })
  }, [token, success, error, router]);

  useEffect(() =>{
    onSubmit();
  }, [onSubmit]);
  
    return (
        <Card className='w-[350px] shadow-md '>
            <CardHeader>
            <div className='w-full flex flex-col gap-y-4 items-center justify-center'>
            <h1 className={cn("text-2xl font-semibold")}>
            Confirming your verification
            </h1>
            </div>
			</CardHeader>
            
        <div className="flex items-center w-full justify-center">
          {!success && !error && <BeatLoader/> }
          {success &&  <FormSuccess message={success}/> }
          {!success && <FormError className="w-full" message={error}/>}
          </div>
          <CardFooter>
				<Button
                variant='link'
                className='font-normal w-full'
                size='sm'
                asChild>
					<Link href='/login'>
                    back to login
                    </Link>
                </Button>
			</CardFooter>
        </Card>
     
    )
  }