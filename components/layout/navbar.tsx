import Link from "next/link";
import Image from "next/image";
import { navItems } from "@/lib/const";
import { Button } from "@/components/ui/button";
import BaseDropNav from "@/components/shared/base-drop-nav";
import { auth0 } from "@/lib/auth0";

// Plain links, not <Link>: these are handled by the sign-in middleware, so they must not be prefetched.
async function AuthButtons() {
  const session = await auth0.getSession();
  if (session) {
    return (
      <Button asChild className="w-auto bg-[#C2410C] hover:bg-[#C2410C] text-white rounded-lg lg:w-32">
        <a href="/app">My diary</a>
      </Button>
    );
  }
  return (
    <>
      <Button
        asChild
        variant="outline"
        size="lg"
        className="w-auto bg-white hover:bg-white hover:text-black text-black rounded-lg lg:w-32"
      >
        <a href="/auth/login?screen_hint=signup&returnTo=/app">Sign Up</a>
      </Button>
      <Button
        asChild
        className="w-auto bg-[#C2410C] hover:bg-[#C2410C]  text-white rounded-lg lg:w-32"
      >
        <a href="/auth/login?returnTo=/app">Login</a>
      </Button>
    </>
  );
}

export function Navbar() {
  return (
    <nav className="sticky top-0 z-40 h-18 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full py-4 items-center gap-2 px-[30px] md:px-[70px]  justify-between">
        <Link href="/" className=" flex shrink-0">
          <Image
            width={100}
            height={100}
            src="/assets/penny-plan-trans.png"
            alt=""
            className="w-auto h-8"
          />
        </Link>
        <div className=" flex-row-reverse flex items-center">
          <BaseDropNav>
            <div className="flex h-full flex-col gap-[20px] space-x-0 md:space-x-4">
              {navItems.map((link, i) => (
                <Link
                  key={i}
                  href={link.href}
                  className="text-base hover:text-foreground"
                >
                  {link.name}
                </Link>
              ))}
              <AuthButtons />
            </div>
          </BaseDropNav>
        </div>

        <div className="lg:flex h-full hidden  items-center space-x-0 md:space-x-4">
          {navItems.map((link, i) => (
            <Link
              key={i}
              href={link.href}
              className="text-base hover:text-foreground"
            >
              {link.name}
            </Link>
          ))}
          <AuthButtons />
        </div>
      </div>
    </nav>
  );
}
