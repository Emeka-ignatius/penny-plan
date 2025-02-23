import LoginForm from '@/components/auth/login-form'
import MaxWidthWrapper from '@/components/shared/max-widthwrapper'
import React from 'react'

export default function Login() {
  return (
    <div>
        <MaxWidthWrapper >
    <div className="md:w-[400px]  w-full justify-center container mx-auto  grid items-center min-h-screen">
            <LoginForm/>
            </div>
        </MaxWidthWrapper>
    </div>
  )
}
