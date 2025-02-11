'use client'
import { logout } from '@/actions/main'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { navItems, sidebarItems } from '@/lib/const'
import { getInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar'
import { Session } from 'next-auth'
import Link from 'next/link'
import { ModeToggle } from '../toggle-mode'
import { Skeleton } from '../ui/skeleton'
import LogInButton from './login-button'

interface ProfileButtonClientProps {
  session: Session | null;
}
export default function ProfileButton({session}: ProfileButtonClientProps) {
 const user = session?.user

 if(session?.user?.role === "loading") {
  return (
    <Skeleton className="h-10 w-36 animate-pulse rounded bg-primary/30 text-primary-foreground" />
  )
}

if (!user) {
  return <LogInButton session={session} />;
}

  return (
    
    <div>
      
         <DropdownMenu>
          
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
                  <Avatar>
                    <AvatarImage
                    
                    src={user?.image ?? ''}
                    alt={user?.name ?? 'PennyPlan User' }
                    
                    />
                    <AvatarFallback>
                        {getInitials(
                            user?.name || 'PennyPlan User'
                        )}
                       
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className='space-y-3' >
                    <Avatar>
                        <AvatarImage className='rounded-full h-8 w-8' 
                        src={user?.image ?? ''}
                        alt={user?.name ?? 'PennyPlan User'}
                        />
                        <AvatarFallback>
                        {getInitials(
                            user?.name || 'PennyPlan User'
                          )}
                    </AvatarFallback>
                    </Avatar>
                    <div
							className='flex flex-col space-y-1'>
							<p className='text-sm font-medium leading-none'>
								{user?.name }
							</p>
							<p className='text-xs leading-none text-muted-foreground'>
								{user?.email }
                
							</p>
              
					</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator/>
                {(user.role?.toLowerCase() === 'user' 
              ? sidebarItems 
            : navItems).map((link, i) => (
              <DropdownMenuItem className='md:hidden' asChild key={i}>
                <Link href={link.href}>
                  {link.name}
                 {/* <DropdownMenuShortcut className='h-4 w-4'>
                   {link.icon}
                 </DropdownMenuShortcut> */}
                </Link>
              </DropdownMenuItem>
            ))}
                <DropdownMenuSeparator />
                {(user?.role === 'USER') && (
                        <DropdownMenuItem asChild>
                    <Link href={user.role === 'USER' ? '/profile' : '/'}>
                    
                        Profile
                    </Link>
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator/>
                {(user?.role === 'USER') && (

                  <DropdownMenuItem asChild>
                    <Link href={user.role === 'USER'? '/settings' : '/'}>
                    
                    Settings
                    </Link>
                </DropdownMenuItem>
                )}
                <DropdownMenuSeparator/>
                <DropdownMenuItem onClick={async () => logout()}>
                    Log out
                </DropdownMenuItem>
                <div className="md:hidden">
                         <DropdownMenuSeparator />
                         <ModeToggle />
                    </div>
              </DropdownMenuContent>
            </DropdownMenu>
    </div>
  )
}
