import { auth } from '@/auth'
import { Navbar } from '@/components/layout/navbar'
import Sidebar from '@/components/shared/sidebar'
import React from 'react'

export default async function LayoutDashboard({
    children,
}: {
    children: React.ReactNode
}) {

    const session = await auth()

  return (
    <div>
        <div className="">
            <Sidebar session={session}/>
            <div className={`${session ? "md:ml-52" : ""}`}>
                {children}
            </div>
        </div>
    </div>
  )
}
