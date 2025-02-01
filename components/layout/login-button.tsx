'use client'
import { login } from '@/actions/main';
import { Session } from 'next-auth';
import { Button } from '../ui/button';
import ProfileButton from './profile-button';

interface LoginButtonProps {
  session: Session | null
}
export default function LogInButton({session}: LoginButtonProps) {

  const user = session?.user

  if (user) {
    return <ProfileButton session={session} />;
  } 
 
  return <Button onClick={async () => await login()}>Login</Button>;
  
}
