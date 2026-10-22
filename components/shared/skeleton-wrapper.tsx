import React from 'react'
import { Skeleton } from '@/components/ui/skeleton';


interface IWithSkeletonProps {
    isLoading: boolean;
    children: React.ReactNode;
}


export default function SkeletonWrapper({
    isLoading,
    children,
}: IWithSkeletonProps ) {
    if(isLoading)
    {
  return <Skeleton className='h-10 w-full'/>
  }
  return<>{children}</>
}
