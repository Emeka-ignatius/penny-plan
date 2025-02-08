import Link from "next/link"
import MaxWidthWrapper from "../shared/max-widthwrapper"
import { Icons } from "../ui/icons"
import ProfileButton from "./profile-button"
import { auth } from "@/auth"
import { navItems } from "@/lib/const"
import { Button } from "../ui/button"



export async function Navbar() {
	const session = await auth()
	const user = session?.user;

	return (
		<nav className="sticky mx-auto shrink-0 top-0 z-40 pr-0 md:pr-5 h-16 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<MaxWidthWrapper >
			<div className="flex h-full py-4 items-center gap-1 px-2 md:px-0 justify-between">
				<Link href="/" className="w-52 flex shrink-0 px-5">
					<Icons.logo className="h-6 w-6" />
					<span className="hidden font-bold sm:inline-block">
						Penny Plan
					</span>
				</Link>
				<div className="flex h-full w-full justify-end  items-center space-x-4">
					{navItems.map((link, i) => (
						<Link key={i} href={link.href} className="text-base hover:text-foreground">
						{link.name}
						</Link>
					))}
        {user ? (
          <>
          <Button asChild className="w-full rounded-lg md:w-32">
            <Link href={"/dashboard"}>Dashboard</Link>
            </Button>
            {user && <ProfileButton session={session} />}
          </>
            ) : (
          <>
          <Button asChild variant='outline' size='lg' className="w-full rounded-lg lg:w-32">
            <Link href="/onboarding">Sign Up</Link>
              </Button>
              <Button asChild className="w-full rounded-lg lg:w-32">
                <Link href="/login">Login</Link>
            </Button>
            </>
          )}

		</div>
		</div>
		</MaxWidthWrapper>
		</nav>
	)
}

