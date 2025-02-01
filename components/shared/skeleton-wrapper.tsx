import React from 'react'
import { Skeleton } from '../ui/skeleton';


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
  return <Skeleton className='h-full w-full'/>
  }
  return<>{children}</>
}
