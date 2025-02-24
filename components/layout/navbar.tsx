import Link from "next/link"
import MaxWidthWrapper from "../shared/max-widthwrapper"
import { Icons } from "../ui/icons"
import ProfileButton from "./profile-button"
import { auth } from "@/auth"
import { navItems } from "@/lib/const"
import { Button } from "../ui/button"
import Image from "next/image"



export async function Navbar() {
	const session = await auth()
	const user = session?.user;

	return (
		<nav className="sticky top-0 z-40 h-18 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="flex h-full py-4 items-center gap-2 px-2  justify-between">
				<Link href="/" className=" flex shrink-0">
					<Image
					width={100}
					height={100}
					src='/assets/penny-plan-trans.png'
					alt=""
					className="w-auto h-8"
					/>
				</Link>
				<div className="flex h-full  items-center space-x-0 md:space-x-4">
					{navItems.map((link, i) => (
						<Link key={i} href={link.href} className="text-base hover:text-foreground">
						{link.name}
						</Link>
					))}
					{user ? (
					<>
					<Button asChild className="w-auto rounded-lg md:w-32">
						<Link href={"/dashboard"}>Dashboard</Link>
						</Button>
						{user && <ProfileButton session={session} />}
					</>
						) : (
					<>
					<Button asChild variant='outline' size='lg' className="w-auto rounded-lg lg:w-32">
						<Link href="/onboarding">Sign Up</Link>
						</Button>
						<Button asChild className="w-auto rounded-lg lg:w-32">
							<Link href="/login">Login</Link>
						</Button>
						</>
					)}

		</div>
		</div>
		</nav>
	)
}

