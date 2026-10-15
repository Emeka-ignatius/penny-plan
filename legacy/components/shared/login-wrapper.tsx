import { auth } from "@/auth";
import LogInButton from "../layout/login-button";

export async function LoginWrapper(){
    const session = await auth();
    return <LogInButton session={session}/>
}