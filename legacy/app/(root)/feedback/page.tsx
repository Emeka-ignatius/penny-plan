import { auth } from '@/auth';
import { FeedbackForm } from '@/components/feedbackform'
import { redirect } from 'next/navigation';
import React from 'react'

export default async function FeedbackPage() {
    const session = await auth();
    if(!session || !session?.user.id) {
        return redirect('/login');
    }

    const userId = session.user.id;


  return (
    <div>
    <FeedbackForm userId={userId!}/>
    </div>
  )
}
