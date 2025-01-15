import { OnboardingFlow } from '@/components/auth/onboarding-flow'
import MaxWidthWrapper from '@/components/shared/max-widthwrapper'
import React from 'react'

export default function Auth() {
  return (
    <div>
        <MaxWidthWrapper className='container flex items-center justify-center min-h-screen'>
        <OnboardingFlow/>
        </MaxWidthWrapper>
    </div>
  )
}
