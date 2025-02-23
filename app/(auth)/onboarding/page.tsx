import { OnboardingFlow } from '@/components/auth/onboarding-flow'
import MaxWidthWrapper from '@/components/shared/max-widthwrapper'
import React from 'react'

export default function Auth() {
  return (
    <div>
        <MaxWidthWrapper className='w-full justify-center container mx-auto  grid items-center min-h-screen'>
        <OnboardingFlow/>
        </MaxWidthWrapper>
    </div>
  )
}
