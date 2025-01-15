import { logout } from '@/actions/main'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { getInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar'
import Link from 'next/link'
import { ModeToggle } from '../toggle-mode'
import { User } from '@prisma/client'

export default function ({user}: {user?: User | null}) {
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
                <DropdownMenuLabel>
                    <Avatar>
                        <AvatarImage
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
				<ModeToggle />

              </DropdownMenuContent>
            </DropdownMenu>
    </div>
  )
}
